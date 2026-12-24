
import { and, desc, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { candidates, memoryItems, runs } from "@/db/schema";
import { runCouncil } from "@/lib/agents";
import { fetchLiveJobs } from "@/lib/feeds";
import { ENGINE } from "@/lib/llm";
import { findMatchingMemoryFacts, getStorageMode, listLocalRuns, saveLocalRun } from "@/lib/run-store";
import type {
  CandidateInput,
  Chunk,
  MemoryFact,
  TraceStep,
} from "@/lib/roles";
import { CAREER_FOCUSES } from "@/lib/roles";

export const dynamic = "force-dynamic";

/* GET — return the latest 24 runs */
export async function GET() {
  if (!db) {
    let rows: Awaited<ReturnType<typeof listLocalRuns>>;
    try {
      rows = await listLocalRuns();
    } catch {
      return NextResponse.json({ error: "run history storage is unavailable", storage: getStorageMode() }, { status: 503 });
    }

    return NextResponse.json(
      {
        runs: rows.slice(0, 24).map((run) => ({
          id: run.id,
          createdAt: run.createdAt,
          targetRole: run.input.targetRole,
          name: run.input.name,
          score: run.plan.verdict.score,
          tier: run.plan.verdict.tier,
        })),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  const rows = await db
    .select({
      id: runs.id,
      createdAt: runs.createdAt,
      input: runs.input,
      plan: runs.plan,
    })
    .from(runs)
    .orderBy(desc(runs.createdAt))
    .limit(24);

  const shaped = rows.map((r) => {
    const input = r.input as unknown as CandidateInput;
    const plan = r.plan as unknown as {
      verdict: { score: number; tier: string };
    };

    return {
      id: r.id,
      createdAt: r.createdAt,
      targetRole: input?.targetRole ?? "—",
      name: input?.name ?? "—",
      score: plan?.verdict?.score ?? 0,
      tier: plan?.verdict?.tier ?? "—",
    };
  });

  return NextResponse.json(
    { runs: shaped },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/* POST — run the career council and persist the result */
export async function POST(req: Request) {
  const database = db;
  const contentLength = Number(req.headers.get("content-length"));

  if (Number.isFinite(contentLength) && contentLength > 16_384) {
    return NextResponse.json(
      { error: "request body too large" },
      { status: 413 },
    );
  }

  let body: Record<string, unknown>;

  try {
    const parsed: unknown = await req.json();

    if (
      !parsed ||
      typeof parsed !== "object" ||
      Array.isArray(parsed)
    ) {
      return NextResponse.json(
        { error: "request must be a JSON object" },
        { status: 400 },
      );
    }

    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "invalid json" },
      { status: 400 },
    );
  }

  const readText = (
    key: string,
    fallback: string,
    maxLength: number,
  ) => {
    const value = body[key];

    if (value === undefined || value === null) return fallback;
    if (typeof value !== "string") return null;

    return value.trim().slice(0, maxLength);
  };

  const name = readText("name", "", 80);
  const currentRole = readText("currentRole", "Engineer", 90);
  const targetRole = readText("targetRole", "", 90);
  const years = readText("years", "3", 2);
  const stack = readText("stack", "", 320);
  const focus = readText("focus", "internal promotion", 60);
  const notes = readText("notes", "", 600);
  const specialization = readText("specialization", "", 120);
  const course = readText("course", "", 60);
  const academicYear = readText("academicYear", "", 40);
  const graduationYear = readText("graduationYear", "", 4);
  const cgpa = readText("cgpa", "", 12);
  const backlogs = readText("backlogs", "", 4);
  const projects = readText("projects", "", 2000);
  const certifications = readText("certifications", "", 1200);
  const placementStage = readText("placementStage", "", 80);
  const preferredWorkMode = readText("preferredWorkMode", "Any", 40);

  if (
    name === null ||
    currentRole === null ||
    targetRole === null ||
    years === null ||
    stack === null ||
    focus === null ||
    notes === null ||
    specialization === null ||
    course === null ||
    academicYear === null ||
    graduationYear === null ||
    cgpa === null ||
    backlogs === null ||
    projects === null ||
    certifications === null ||
    placementStage === null ||
    preferredWorkMode === null
  ) {
    return NextResponse.json(
      { error: "all candidate fields must be strings" },
      { status: 400 },
    );
  }

  if (!name || /^your name$/i.test(name) || !course || !targetRole || !stack) {
    return NextResponse.json(
      { error: "student name, course, target role and at least one skill are required" },
      { status: 400 },
    );
  }

  if (!/^\d{1,2}$/.test(years) || Number(years) > 60) {
    return NextResponse.json(
      { error: "years must be a whole number between 0 and 60" },
      { status: 400 },
    );
  }

  if (!CAREER_FOCUSES.includes(
    focus as (typeof CAREER_FOCUSES)[number],
  )) {
    return NextResponse.json(
      { error: "unsupported career focus" },
      { status: 400 },
    );
  }

  const input: CandidateInput = {
    name,
    currentRole: currentRole || `${course} student`,
    targetRole,
    years,
    stack,
    focus,
    notes,
    course,
    specialization,
    academicYear,
    graduationYear,
    cgpa,
    backlogs,
    projects,
    certifications,
    placementStage,
    preferredWorkMode,
  };

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        try {
          controller.enqueue(
            encoder.encode(
              `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`,
            ),
          );
        } catch {
          // Client disconnected.
        }
      };

      try {
        send("engine", ENGINE);

        // Fetch live job listings.
        const live = await fetchLiveJobs(
          `${input.targetRole} ${input.stack} ${Number(input.years) <= 1 ? "fresher internship junior graduate trainee entry level" : ""}`.trim(),
          6,
        );

        // Retrieve memory for the same candidate profile.
        let episodic: MemoryFact[] = [];

        if (database) {
          const prior = await database
            .select({
              label: memoryItems.label,
              value: memoryItems.value,
              source: memoryItems.source,
              score: memoryItems.score,
            })
            .from(memoryItems)
            .innerJoin(runs, eq(memoryItems.runId, runs.id))
            .where(
              and(
                sql`lower(${runs.input} ->> 'targetRole') = lower(${input.targetRole})`,
                sql`lower(${runs.input} ->> 'name') = lower(${input.name})`,
                sql`lower(${runs.input} ->> 'currentRole') = lower(${input.currentRole})`,
                sql`lower(coalesce(${runs.input} ->> 'years', '')) = lower(${input.years})`,
                sql`lower(coalesce(${runs.input} ->> 'stack', '')) = lower(${input.stack})`,
                sql`lower(coalesce(${runs.input} ->> 'focus', '')) = lower(${input.focus})`,
              ),
            )
            .orderBy(desc(memoryItems.id))
            .limit(40);

          episodic = prior
            .filter(
              (p) =>
                !p.label.includes("#") &&
                p.source !== "memory:prior" &&
                p.value.length > 3,
            )
            .slice(0, 4)
            .map((p) => ({
              label: `prior:${p.label}`,
              value: p.value,
              source: "memory:prior",
              score: Number(p.score) || 0.6,
            }));
        } else {
          episodic = await findMatchingMemoryFacts(input);
        }

        send("feed", {
          live: live.live,
          fetchedAt: live.fetchedAt,
          sources: live.sources,
          jobs: live.jobs.length,
          episodic: episodic.length,
          facts: episodic,
        });

        const streamedSteps: TraceStep[] = [];
        const streamedChunks: Chunk[] = [];

        const { trace, chunks, plan } = await runCouncil(input, {
          live,
          episodic,
          paceMs: ENGINE.kind === "llm" ? 40 : 300,
          persistenceLabel: database ? "postgres" : getStorageMode() === "mongodb" ? "MongoDB" : "local file",
          emit: (step) => {
            streamedSteps.push(step);
            send("step", step);
          },
          onChunk: (chunk) => {
            streamedChunks.push(chunk);
            send("chunk", chunk);
          },
        });

        // Persist the candidate, run, and memory facts.
        let id: string;
        let createdAt: Date | string;

        if (database) {
          const row = await database.transaction(async (tx) => {
            const [candidate] = await tx
              .insert(candidates)
              .values({
                name: input.name,
                currentRole: input.currentRole,
                targetRole: input.targetRole,
                years: input.years,
                stack: input.stack,
                focus: input.focus,
                notes: input.notes,
              })
              .returning({ id: candidates.id });

            const [savedRun] = await tx
              .insert(runs)
              .values({
                candidateId: candidate.id,
                input,
                trace,
                chunks,
                plan,
              })
              .returning({
                id: runs.id,
                createdAt: runs.createdAt,
              });

            const factsToStore = plan.facts.filter(
              (fact) => fact.source !== "memory:prior",
            );

            if (factsToStore.length) {
              await tx.insert(memoryItems).values(
                factsToStore.map((fact) => ({
                  runId: savedRun.id,
                  label: fact.label,
                  value: fact.value,
                  source: fact.source,
                  score: fact.score.toFixed(3),
                })),
              );
            }

            return savedRun;
          });

          id = row.id;
          createdAt = row.createdAt;
        } else {
          const row = await saveLocalRun({
            input,
            trace,
            chunks,
            plan,
          });

          id = row.id;
          createdAt = row.createdAt;
        }

        // Emit the completed plan only after persistence succeeds.
        send("plan", {
          id,
          createdAt,
          input,
          trace: streamedSteps.length ? streamedSteps : trace,
          chunks: streamedChunks.length ? streamedChunks : chunks,
          plan,
        });
      } catch (error) {
        send("error", {
          message:
            error instanceof Error ? error.message : "council failed",
        });
      } finally {
        try {
          controller.close();
        } catch {
          // Stream already closed.
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
      "x-accel-buffering": "no",
    },
  });
}
