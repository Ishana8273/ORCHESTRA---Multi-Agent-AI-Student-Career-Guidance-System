import type { AgentId, Chunk } from "./roles";

export interface Doc {
  entry?: boolean;
  ref: string;
  collection: string;
  kind: AgentId;
  text: string;
}

/* ------------------------------------------------------------------ *
 * RAG CORPUS — four collections, embedded offline as raw text.
 * Retrieval is bag-of-terms cosine over a shared vocabulary.
 * ------------------------------------------------------------------ */

export const CORPUS: Doc[] = [
  {"kind":"resume","collection":"resume-bank","ref":"resume-bank#entry-1","text":"Student project portfolio: explain your own contribution, link the repository, give setup instructions and show one reproducible test.","entry":true},
  {"kind":"resume","collection":"resume-bank","ref":"resume-bank#entry-2","text":"Internship or coursework resume: describe a Java, Python or web project with its purpose, implemented feature and a verified result.","entry":true},
  {"kind":"skills","collection":"skill-graph","ref":"skill-graph#entry-3","text":"Entry-level backend practice: build a Java or Node REST API, validate input, use SQL joins and test an error case.","entry":true},
  {"kind":"skills","collection":"skill-graph","ref":"skill-graph#entry-4","text":"Student frontend practice: build an accessible HTML form, handle JavaScript events and test loading, success and error states.","entry":true},
  {"kind":"skills","collection":"skill-graph","ref":"skill-graph#entry-5","text":"Graduate data analyst practice: clean a public dataset with Python or SQL, check missing values and explain one chart.","entry":true},
  {"kind":"skills","collection":"skill-graph","ref":"skill-graph#entry-6","text":"Entry-level cloud and ML practice: document how to reproduce a deployment or a model evaluation, including inputs, configuration and limitations.","entry":true},
  {"kind":"job","collection":"job-feed","ref":"job-feed#entry-7","text":"Graduate and internship screening: open the employer listing and check the location, degree, graduation date, work authorization and application deadline before applying.","entry":true},
  {"kind":"job","collection":"job-feed","ref":"job-feed#entry-8","text":"First job search: compare a junior role's required skills with coursework and project evidence. Keep the employer link and date checked in an application tracker.","entry":true},
  {"kind":"interview","collection":"interview-bank","ref":"interview-bank#entry-9","text":"Student interview practice: explain one real project, describe a bug, reproduce it and show how you tested the fix.","entry":true},
  {"kind":"interview","collection":"interview-bank","ref":"interview-bank#entry-10","text":"Junior software interview: trace an array or string example, explain time complexity and write a SQL join on two small tables.","entry":true},
  // ---- resume-bank: calibrated achievement bullets -----------------
  { ref: "resume-bank#01", collection: "resume-bank", kind: "resume", text: "Cut p99 checkout latency from 840ms to 190ms by rewriting the payment aggregation path and adding per-tenant circuit breakers." },
  { ref: "resume-bank#02", collection: "resume-bank", kind: "resume", text: "Owned the migration of 46 services from sidecar VMs to Kubernetes, rolling out progressively with automated canary analysis and zero customer-visible incidents." },
  { ref: "resume-bank#03", collection: "resume-bank", kind: "resume", text: "Led a four-engineer pod through a quarter-long replatform; shipped 3 weeks early and raised deployment frequency from weekly to 18x per day." },
  { ref: "resume-bank#04", collection: "resume-bank", kind: "resume", text: "Recovered $2.1M annualised infrastructure spend by profiling cold query paths in Postgres, adding covering indexes and retiring 12 unused read replicas." },
  { ref: "resume-bank#05", collection: "resume-bank", kind: "resume", text: "Designed an event-driven ingestion pipeline on Kafka handling 40k events per second at sub-second end-to-end latency with exactly-once semantics." },
  { ref: "resume-bank#06", collection: "resume-bank", kind: "resume", text: "Wrote the RFC and drove consensus across platform, security and SRE for a zero-trust service identity rollout covering 200 internal endpoints." },
  { ref: "resume-bank#07", collection: "resume-bank", kind: "resume", text: "Mentored three junior engineers to independent on-call within two quarters, running weekly design-review clinics and a documented onboarding ladder." },
  { ref: "resume-bank#08", collection: "resume-bank", kind: "resume", text: "Shipped a customer-facing analytics surface that lifted weekly active usage 34 percent and became the top-cited reason in renewal conversations." },
  { ref: "resume-bank#09", collection: "resume-bank", kind: "resume", text: "Introduced contract testing across six teams, cutting cross-service integration regressions by 71 percent and removing the nightly manual QA gate." },
  { ref: "resume-bank#10", collection: "resume-bank", kind: "resume", text: "Reduced mean time to detection from 22 minutes to 90 seconds by instrumenting golden signals and shipping SLO-backed alert routing in PagerDuty." },
  { ref: "resume-bank#11", collection: "resume-bank", kind: "resume", text: "Presented quarterly technical health reviews to the board-level engineering committee, translating architecture risk into a costed remediation backlog." },
  { ref: "resume-bank#12", collection: "resume-bank", kind: "resume", text: "Deprecated a hand-rolled ORM in favour of a query builder with typed SQL, dropping N-plus-one query incidents to zero over three release cycles." },
  { ref: "resume-bank#13", collection: "resume-bank", kind: "resume", text: "Built an internal feature-flag platform adopted by 60 engineers, enabling trunk-based development and cutting average pull request size by half." },
  { ref: "resume-bank#14", collection: "resume-bank", kind: "resume", text: "Reverse-engineered a failing vendor integration and shipped a deterministic replay harness that isolated the fault in 48 hours instead of 3 weeks." },
  { ref: "resume-bank#15", collection: "resume-bank", kind: "resume", text: "Owned accessibility conformance to WCAG 2.2 AA across a 400-component design system, raising automated coverage from 31 to 96 percent." },
  { ref: "resume-bank#16", collection: "resume-bank", kind: "resume", text: "Led incident command for a SEV1 payment outage, drove the blameless review, and landed six corrective actions that eliminated the recurrence class." },

  // ---- skill-graph: capability taxonomy with market demand ----------
  { ref: "skill-graph#01", collection: "skill-graph", kind: "skills", text: "Systems design and distributed trade-offs: partitioning, consensus, idempotency, backpressure. Interview demand very high for senior and staff bands." },
  { ref: "skill-graph#02", collection: "skill-graph", kind: "skills", text: "Kubernetes and container orchestration: workload identity, HPA, admission policy, GitOps reconciliation. Demand high, supply saturated at junior level." },
  { ref: "skill-graph#03", collection: "skill-graph", kind: "skills", text: "Observability: OpenTelemetry traces, exemplar-linked metrics, SLO error budgets, structured logging. Rising demand, thin senior supply." },
  { ref: "skill-graph#04", collection: "skill-graph", kind: "skills", text: "Postgres performance: execution plans, partial and covering indexes, vacuum and bloat control, connection pooling with PgBouncer." },
  { ref: "skill-graph#05", collection: "skill-graph", kind: "skills", text: "Event streaming with Kafka: consumer lag management, schema registry, exactly-once semantics, partition key design." },
  { ref: "skill-graph#06", collection: "skill-graph", kind: "skills", text: "Infrastructure as code: Terraform modules, state separation, policy as code with OpenPolicyAgent, drift detection pipelines." },
  { ref: "skill-graph#07", collection: "skill-graph", kind: "skills", text: "TypeScript at scale: generics, variance, branded types, type-level tests, module boundaries and compile-time enforcement." },
  { ref: "skill-graph#08", collection: "skill-graph", kind: "skills", text: "Web performance: Core Web Vitals, render blocking paths, streaming server rendering, bundle budgets enforced in CI." },
  { ref: "skill-graph#09", collection: "skill-graph", kind: "skills", text: "Design systems and component architecture: token pipelines, headless primitives, versioning and codemod-driven migration." },
  { ref: "skill-graph#10", collection: "skill-graph", kind: "skills", text: "Accessibility: WCAG 2.2 AA, screen reader verification, focus order, axe-core automation and manual audit discipline." },
  { ref: "skill-graph#11", collection: "skill-graph", kind: "skills", text: "Test strategy: contract testing, property-based testing, Playwright end-to-end, flake quarantine and deterministic fixtures." },
  { ref: "skill-graph#12", collection: "skill-graph", kind: "skills", text: "Applied LLM engineering: retrieval augmented generation, chunking strategy, evaluation harnesses, guardrails and prompt versioning." },
  { ref: "skill-graph#13", collection: "skill-graph", kind: "skills", text: "Vector search: HNSW and IVF indexes, embedding model selection, hybrid BM25 plus dense retrieval, reranking." },
  { ref: "skill-graph#14", collection: "skill-graph", kind: "skills", text: "Data modelling and SQL analytics: dimensional models, window functions, dbt transformations, contract-tested pipelines." },
  { ref: "skill-graph#15", collection: "skill-graph", kind: "skills", text: "Technical leadership: RFC authorship, design review facilitation, roadmap negotiation, stakeholder risk translation." },
  { ref: "skill-graph#16", collection: "skill-graph", kind: "skills", text: "Security engineering: threat modelling, least privilege, secret rotation, supply chain signing with SLSA provenance." },
  { ref: "skill-graph#17", collection: "skill-graph", kind: "skills", text: "Machine learning operations: feature stores, model registry, drift monitoring, offline and online parity checks." },
  { ref: "skill-graph#18", collection: "skill-graph", kind: "skills", text: "Messaging and API design: gRPC and protobuf, REST versioning, pagination contracts, idempotency keys, rate limiting." },

  // ---- job-feed: live role specifications --------------------------
  { ref: "job-feed#01", collection: "job-feed", kind: "job", text: "Staff Backend Engineer, payments platform. Own ledger correctness, high-throughput services, Postgres at scale, on-call for money movement. Requires systems design depth and incident command." },
  { ref: "job-feed#02", collection: "job-feed", kind: "job", text: "Senior Platform Engineer, developer experience. Kubernetes, Terraform, GitOps, internal golden paths, paved road tooling, DORA metrics reporting." },
  { ref: "job-feed#03", collection: "job-feed", kind: "job", text: "Senior Frontend Engineer, design systems. TypeScript, React, accessibility conformance, token pipelines, performance budgets, component API design." },
  { ref: "job-feed#04", collection: "job-feed", kind: "job", text: "Senior Software Engineer, search and relevance. Vector retrieval, BM25 plus dense hybrid, evaluation harnesses, LLM assisted ranking." },
  { ref: "job-feed#05", collection: "job-feed", kind: "job", text: "Lead Engineer, data platform. Streaming ingestion, Kafka, warehouse modelling, contract-tested pipelines, cost governance." },
  { ref: "job-feed#06", collection: "job-feed", kind: "job", text: "Senior Site Reliability Engineer. SLOs, error budgets, OpenTelemetry, capacity planning, chaos experiments, blameless postmortems." },
  { ref: "job-feed#07", collection: "job-feed", kind: "job", text: "Machine Learning Engineer, applied LLM. Retrieval augmented generation, evaluation, guardrails, prompt and model versioning, latency budgets." },
  { ref: "job-feed#08", collection: "job-feed", kind: "job", text: "Engineering Manager, product squad. Hiring, coaching, roadmap ownership, cross-functional partnership with product and design." },
  { ref: "job-feed#09", collection: "job-feed", kind: "job", text: "Principal Engineer, architecture. Org-wide technical strategy, RFC stewardship, deprecation programmes, executive communication." },
  { ref: "job-feed#10", collection: "job-feed", kind: "job", text: "Senior Full Stack Engineer, B2B SaaS. TypeScript end to end, Postgres, multi-tenancy, billing integrations, pragmatic product sense." },
  { ref: "job-feed#11", collection: "job-feed", kind: "job", text: "Security Engineer, product security. Threat modelling, SAST and SCA pipelines, dependency hygiene, secure SDLC enablement." },
  { ref: "job-feed#12", collection: "job-feed", kind: "job", text: "Forward deployed engineer, enterprise. Customer integration, rapid prototyping, API design, translating messy requirements into platform primitives." },

  // ---- interview-bank: question ladders ----------------------------
  { ref: "interview-bank#01", collection: "interview-bank", kind: "interview", text: "Behavioural: tell me about a time you disagreed with a technical decision and how you resolved it. Scored on conflict handling and evidence of influence without authority." },
  { ref: "interview-bank#02", collection: "interview-bank", kind: "interview", text: "System design: design a rate limiter for a public API. Expect token bucket versus sliding window, distributed counters, failure modes and a measured capacity estimate." },
  { ref: "interview-bank#03", collection: "interview-bank", kind: "interview", text: "System design: design a job scheduling service. Expect lease semantics, exactly-once execution, backoff, poison queues and observability." },
  { ref: "interview-bank#04", collection: "interview-bank", kind: "interview", text: "Coding: given a stream of events, compute a rolling window aggregation. Expect streaming correctness, boundary conditions and a complexity argument." },
  { ref: "interview-bank#05", collection: "interview-bank", kind: "interview", text: "Coding: implement an LRU cache with O1 operations. Expect doubly linked list plus hash map, then a discussion of concurrency and sharding." },
  { ref: "interview-bank#06", collection: "interview-bank", kind: "interview", text: "Deep dive: walk me through the hardest incident you led. Use situation, action, measurable result, and what you changed in the system afterwards." },
  { ref: "interview-bank#07", collection: "interview-bank", kind: "interview", text: "Deep dive: explain a trade-off you made that you would now reverse. Signals judgement and learning rate rather than correctness." },
  { ref: "interview-bank#08", collection: "interview-bank", kind: "interview", text: "Leadership: how do you raise the technical bar of a team that is behind? Expect concrete mechanisms: reviews, ladders, tooling, pairing, not aspirations." },
  { ref: "interview-bank#09", collection: "interview-bank", kind: "interview", text: "Product sense: how would you measure success for a feature you shipped? Expect leading and lagging indicators, guardrail metrics and a rollback threshold." },
  { ref: "interview-bank#10", collection: "interview-bank", kind: "interview", text: "Domain: how would you backfill a derived column across 200 million rows without downtime? Expect batching, dual write, verification and a rollback plan." },
  { ref: "interview-bank#11", collection: "interview-bank", kind: "interview", text: "Domain: explain idempotency keys and where they break. Expect at-least-once delivery, deduplication windows, storage TTL and client retry policy." },
  { ref: "interview-bank#12", collection: "interview-bank", kind: "interview", text: "Closing: what questions do you have for us? Prepare three calibrated questions on roadmap, on-call load, and how success is measured in the first six months." },
];

/* ------------------------------ retrieval ------------------------------ */

const STOP_WORDS = new Set([
  "about",
  "after",
  "again",
  "all",
  "also",
  "am",
  "an",
  "and",
  "any",
  "are",
  "as",
  "at",
  "be",
  "because",
  "been",
  "before",
  "being",
  "between",
  "both",
  "but",
  "by",
  "can",
  "could",
  "did",
  "do",
  "does",
  "doing",
  "down",
  "during",
  "each",
  "few",
  "for",
  "first",
  "from",
  "further",
  "had",
  "has",
  "have",
  "having",
  "he",
  "her",
  "here",
  "hers",
  "him",
  "his",
  "how",
  "help",
  "i",
  "if",
  "in",
  "into",
  "is",
  "it",
  "its",
  "just",
  "me",
  "more",
  "most",
  "need",
  "next",
  "my",
  "no",
  "nor",
  "not",
  "now",
  "of",
  "off",
  "on",
  "once",
  "only",
  "or",
  "other",
  "our",
  "ours",
  "out",
  "over",
  "own",
  "same",
  "she",
  "should",
  "so",
  "some",
  "such",
  "than",
  "that",
  "the",
  "their",
  "theirs",
  "them",
  "then",
  "there",
  "these",
  "they",
  "tell",
  "this",
  "those",
  "through",
  "to",
  "too",
  "under",
  "until",
  "up",
  "very",
  "was",
  "we",
  "were",
  "what",
  "when",
  "where",
  "which",
  "while",
  "who",
  "whom",
  "why",
  "will",
  "with",
  "want",
  "would",
  "you",
  "your",
  "yours",
]);

const tokenize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9+#. ]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP_WORDS.has(t));

export function cosineSimilarity(left: string, right: string): number {
  const leftTerms = new Map<string, number>();
  const rightTerms = new Map<string, number>();
  for (const token of tokenize(left)) {
    leftTerms.set(token, (leftTerms.get(token) ?? 0) + 1);
  }
  for (const token of tokenize(right)) {
    rightTerms.set(token, (rightTerms.get(token) ?? 0) + 1);
  }
  if (!leftTerms.size || !rightTerms.size) return 0;

  let dot = 0;
  for (const [token, count] of leftTerms) {
    dot += count * (rightTerms.get(token) ?? 0);
  }
  const leftNorm = Math.sqrt(
    Array.from(leftTerms.values()).reduce((sum, count) => sum + count ** 2, 0),
  );
  const rightNorm = Math.sqrt(
    Array.from(rightTerms.values()).reduce(
      (sum, count) => sum + count ** 2,
      0,
    ),
  );
  return dot / (leftNorm * rightNorm);
}

const docTerms = CORPUS.map((d) => {
  const tf = new Map<string, number>();
  for (const t of tokenize(d.text)) tf.set(t, (tf.get(t) ?? 0) + 1);
  const norm = Math.sqrt(
    Array.from(tf.values()).reduce((a, b) => a + b * b, 0) || 1,
  );
  return { tf, norm };
});

export function retrieve(query: string, perKind: number, k: number, entry = false): Chunk[] {
  const qtf = new Map<string, number>();
  for (const t of tokenize(query)) qtf.set(t, (qtf.get(t) ?? 0) + 1);
  const qnorm = Math.sqrt(
    Array.from(qtf.values()).reduce((a, b) => a + b * b, 0) || 1,
  );

  const scored = CORPUS.map((d, i) => {
    const { tf, norm } = docTerms[i];
    let dot = 0;
    for (const [term, w] of qtf) {
      const dw = tf.get(term);
      if (dw) dot += w * dw;
    }
    const cos = dot / (qnorm * norm);
    return { d, score: cos };
  })
    .filter((s) => s.score > 0 && Boolean(s.d.entry) === entry)
    .sort((a, b) => b.score - a.score);

  const out: Chunk[] = [];
  const seen = new Set<string>();
  for (const kind of ["resume", "skills", "job", "interview"] as AgentId[]) {
    let n = 0;
    for (const s of scored) {
      if (n >= perKind) break;
      if (s.d.kind !== kind || seen.has(s.d.ref)) continue;
      seen.add(s.d.ref);
      out.push({
        ref: s.d.ref,
        collection: s.d.collection,
        kind,
        text: s.d.text,
        score: Number(s.score.toFixed(3)),
        agent: kind,
      });
      n++;
    }
  }
  // interleave so the rail fills in agent order, capped at k
  return out.slice(0, k);
}

export function retrieveTop(query: string, k = 6, entry = false): Chunk[] {
  const qtf = new Map<string, number>();
  for (const token of tokenize(query)) {
    qtf.set(token, (qtf.get(token) ?? 0) + 1);
  }
  const qnorm = Math.sqrt(
    Array.from(qtf.values()).reduce((sum, weight) => sum + weight * weight, 0) ||
      1,
  );

  return CORPUS.map((doc, index) => {
    const { tf, norm } = docTerms[index];
    let dot = 0;
    for (const [term, weight] of qtf) {
      dot += weight * (tf.get(term) ?? 0);
    }
    return { doc, score: dot / (qnorm * norm) };
  })
    .filter(({ doc, score }) => score > 0 && Boolean(doc.entry) === entry)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(0, Math.min(12, Math.trunc(k))))
    .map(({ doc, score }) => ({
      ref: doc.ref,
      collection: doc.collection,
      kind: doc.kind,
      text: doc.text,
      score: Number(score.toFixed(3)),
      agent: doc.kind,
    }));
}
