/* ------------------------------------------------------------------ *
 * LIVE JOB FEEDS — real HTTP calls to keyless public job APIs.
 * Results are relevance-ranked against the candidate's target-role query
 * and cached in-process for five minutes.
 * ------------------------------------------------------------------ */

export interface LiveJob {
  title: string;
  company: string;
  location: string;
  url: string;
  source: "remotive" | "arbeitnow" | "himalayas" | "greenhouse";
  tags: string[];
  postedAt: string;
  remote: boolean;
}

export interface FeedStatus {
  source: string;
  count: number;
  matched: number;
  ms: number;
  ok: boolean;
  error?: string;
}

export interface FeedResult {
  jobs: LiveJob[];
  sources: FeedStatus[];
  fetchedAt: string;
  live: boolean;
}

const TTL = 5 * 60 * 1000;
const cache = new Map<string, { at: number; value: FeedResult }>();

const STOP_WORDS = new Set([
  "and", "the", "for", "with", "from", "role", "jobs", "job", "work",
  "engineer", "engineering", "developer", "development", "software",
  "senior", "remote", "hybrid", "full", "stack",
]);

const terms = (q: string) =>
  [...new Set(
    q.toLowerCase().split(/[^a-z0-9+#]+/).filter((t) => t.length > 2 && !STOP_WORDS.has(t)),
  )];

function safeJobUrl(value: unknown): string {
  try {
    const url = new URL(String(value ?? ""));
    return url.protocol === "https:" ? url.toString() : "";
  } catch {
    return "";
  }
}

async function getJson(url: string, ms = 7000): Promise<unknown> {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(ms),
    headers: { accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`http ${res.status}`);
  return res.json();
}

// Match complete terms so Java cannot match JavaScript and C++ keeps its suffix.
export function mentions(text: string, term: string): boolean {
  const tokens = (value: string) => value.toLowerCase().match(/[a-z0-9+#]+/g) ?? [];
  const query = tokens(term).join(" ");
  return Boolean(query) && (" " + tokens(text).join(" ") + " ").includes(" " + query + " ");
}

export function entryLevelTitle(title: string): boolean {
  const senior = /\b(sr|senior|staff|principal|lead|manager|director|head|vp|chief|mid[- ]level|iii|iv)\b/i;
  return !senior.test(title) &&
    !/\b(?:[2-9]|\d{2,})\s*(?:\+\s*)?(?:years?|yrs?)\b/i.test(title) &&
    /\b(intern(ship)?|jr|junior|trainee|graduate|new grad|entry[- ]level|fresher|apprentice|associate (software|backend|frontend|data|cloud|developer|engineer))\b/i.test(title);
}

function rank(jobs: LiveJob[], q: string, limit: number): LiveJob[] {
  const queryTerms = terms(q);
  if (!queryTerms.length) queryTerms.push(...(q.toLowerCase().match(/software|engineering|engineer|developer/g) ?? []));

  return jobs
    .map((job) => {
      const title = job.title.toLowerCase();
      const tags = job.tags.join(" ").toLowerCase();
      let score = 0;
      const matched = new Set<string>();

      for (const term of queryTerms) {
        if (mentions(title, term)) {
          score += 4;
          matched.add(term);
        } else if (mentions(tags, term)) {
          score += 1.5;
          matched.add(term);
        }
      }

      // Reward jobs that match more than one meaningful query term.
      if (matched.size >= 2) score += 2;
      if (job.remote) score += 0.25;

      return { job, score, matched: matched.size };
    })
    .filter((item) => item.score > 0 && item.matched > 0)
    .sort((a, b) => b.score - a.score || b.matched - a.matched)
    .slice(0, limit)
    .map((item) => item.job);
}

export async function fetchLiveJobs(query: string, limit = 6, entryOnly = false): Promise<FeedResult> {
  const normalizedQuery = query.toLowerCase().trim();
  const safeLimit = Math.max(1, Math.min(20, Math.trunc(limit) || 6));
  const cacheKey = `${normalizedQuery}|${safeLimit}|${entryOnly}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.at < TTL) {
    return { ...cached.value, fetchedAt: new Date(cached.at).toISOString() };
  }

  async function remotive(): Promise<LiveJob[]> {
    const json = (await getJson("https://remotive.com/api/remote-jobs?limit=100")) as {
        jobs?: Record<string, unknown>[];
      };
      return (json.jobs ?? []).map((j) => ({
        title: String(j.title ?? ""),
        company: String(j.company_name ?? "—"),
        location: String(j.candidate_required_location ?? "remote"),
        url: safeJobUrl(j.url),
        source: "remotive" as const,
        tags: Array.isArray(j.tags)
          ? j.tags.filter((tag): tag is string => typeof tag === "string").slice(0, 10)
          : [],
        postedAt: String(j.publication_date ?? ""),
        remote: true,
      })).filter((j) => j.title && j.url);
  }

  async function arbeitnow(): Promise<LiveJob[]> {
    const json = (await getJson("https://www.arbeitnow.com/api/job-board-api")) as {
        data?: Record<string, unknown>[];
      };
      return (json.data ?? []).map((j) => ({
        title: String(j.title ?? ""),
        company: String(j.company_name ?? "—"),
        location: String(j.location ?? "—"),
        url: safeJobUrl(j.url),
        source: "arbeitnow" as const,
        tags: Array.isArray(j.tags)
          ? j.tags.filter((tag): tag is string => typeof tag === "string").slice(0, 10)
          : [],
        postedAt: String(j.created_at ?? ""),
        remote: Boolean(j.remote),
      })).filter((j) => j.title && j.url);
  }

  async function himalayas(): Promise<LiveJob[]> {
    const json = (await getJson("https://himalayas.app/jobs/api?limit=40&offset=0")) as {
        jobs?: Record<string, unknown>[];
      };
      return (json.jobs ?? []).map((j) => ({
        title: String(j.title ?? ""),
        company: String(j.company ?? j.companyName ?? "—"),
        location: Array.isArray(j.locationRestrictions) && j.locationRestrictions.length ? j.locationRestrictions.join(", ") : String(j.location ?? "See listing"),
        url: safeJobUrl(j.applicationLink ?? j.url),
        source: "himalayas" as const,
        tags: Array.isArray(j.categories ?? j.skills)
          ? ((j.categories ?? j.skills) as unknown[]).filter((tag): tag is string => typeof tag === "string").slice(0, 10)
          : [],
        postedAt: String(j.postedAt ?? j.publishedAt ?? ""),
        remote: true,
      })).filter((j) => j.title && j.url);
  }

  // The employer board lists currently published jobs. Its token is public.
  const board = (process.env.GREENHOUSE_BOARD_TOKEN ?? "enterpret").trim();
  async function greenhouse(): Promise<LiveJob[]> {
    if (!/^[a-z0-9_-]+$/i.test(board)) throw new Error("Invalid Greenhouse board token");
    const result = await getJson("https://boards-api.greenhouse.io/v1/boards/" + board + "/jobs") as {
      jobs: { title: string; absolute_url: string; location?: { name?: string }; first_published?: string }[]
    };
    return result.jobs.map((post) => ({
      title: post.title, company: board === "enterpret" ? "Enterpret" : board,
      location: post.location?.name || "See listing", url: safeJobUrl(post.absolute_url),
      postedAt: post.first_published || "", tags: [], source: "greenhouse" as const,
      remote: /\bremote\b/i.test(post.location?.name || ""),
    })).filter((job) => job.title && job.url);
  }

  const loaders = { remotive, arbeitnow, himalayas, ...(board && { greenhouse }) };
  const batches = await Promise.all(Object.entries(loaders).map(async ([source, load]) => {
    const start = Date.now();
    try {
      const all = await load();
      const pool = entryOnly ? all.filter((job) => entryLevelTitle(job.title)) : all;
      const jobs = rank(pool, normalizedQuery, pool.length);
      return { jobs, status: { source, count: all.length, matched: jobs.length, ok: true, ms: Date.now() - start } };
    } catch (e) {
      return { jobs: [], status: { source, count: 0, matched: 0, ok: false, ms: Date.now() - start,
        error: e instanceof Error ? e.message : String(e) } };
    }
  }));
  const ranked = rank(batches.flatMap((batch) => batch.jobs), normalizedQuery, Infinity);
  const seen = new Set<string>();
  const jobs = ranked.filter((job) => {
    const key = [job.company, job.title, job.location].map((value) => value.trim().toLowerCase()).join("|");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, safeLimit);
  const value: FeedResult = {
    jobs, sources: batches.map((batch) => batch.status),
    fetchedAt: new Date().toISOString(), live: batches.some((batch) => batch.status.ok),
  };
  if (cache.size >= 256) cache.delete(cache.keys().next().value!);
  cache.set(cacheKey, { at: Date.now(), value });
  return value;
}

export function invalidateFeed() {
  cache.clear();
}
