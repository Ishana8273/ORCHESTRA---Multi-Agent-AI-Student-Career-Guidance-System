import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { runs } from "@/db/schema";
import { listLocalRuns } from "@/lib/run-store";
import type { CandidateInput, Plan } from "@/lib/roles";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ExportRun = { id: string; createdAt: Date | string; input: CandidateInput; plan: Plan };

function csvCell(value: unknown): string {
  let text = value == null ? "" : String(value);
  // Reduce spreadsheet formula-injection risk for exported user-controlled text.
  if (/^[\t\r ]*[=+@-]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}
function readableList(values: unknown): string {
  if (!Array.isArray(values)) return "";
  return values.map((v) => typeof v === "string" ? v : JSON.stringify(v)).join(" | ");
}
function toCsv(rows: ExportRun[]): string {
  const headers = ["Run ID", "Created At", "Candidate", "Current Role", "Target Role", "Experience (Years)", "Career Focus", "Declared Stack", "Verdict Score", "Tier", "Skill Gaps", "Job Targets", "Interview Roadmap", "Quarterly Roadmap", "Vacancy Sources and Links", "Vacancy Evidence"];
  const lines = [headers, ...rows.map((r) => [
    r.id, r.createdAt, r.input?.name, r.input?.currentRole, r.input?.targetRole, r.input?.years, r.input?.focus, r.input?.stack, r.plan?.verdict?.score, r.plan?.verdict?.tier,
    readableList(r.plan?.skills?.map((s) => `${s.name} (${s.severity}) — ${s.action}`)),
    readableList(r.plan?.jobs?.map((j) => `${j.title} @ ${j.org}${j.location ? ` (${j.location})` : ""}`)),
    readableList(r.plan?.ladder?.map((w) => `${w.week}: ${w.phase} — ${w.drill}; ${w.rep}`)),
    readableList(r.plan?.quarters?.map((q) => `${q.q}: ${q.title} — ${q.goal}; ${q.actions?.join("; ")}`)),
    readableList(r.plan?.jobs?.filter((job) => job.live && job.url).map((job) => `${job.title} | ${job.source} | ${job.url}`)),
    r.plan?.facts?.find((fact) => fact.label === "vacancy.evidence")?.value ?? "",
  ])].map((row) => row.map(csvCell).join(","));
  return "\uFEFF" + lines.join("\r\n");
}
async function writeLog(message: string, level: "INFO" | "ERROR" = "INFO") {
  const dir = path.join(process.cwd(), "automation", "logs");
  await mkdir(dir, { recursive: true });
  await appendFile(path.join(dir, "export.log"), `[${new Date().toISOString()}] ${level} ${message}\n`, "utf8");
}

export async function POST(request: Request) {
  let runId: string | undefined;
  try {
    const body: unknown = await request.json().catch(() => null);
    if (body === null) {
      await writeLog("Invalid JSON request body", "ERROR");
      return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }
    if (body && typeof body === "object" && !Array.isArray(body) && typeof (body as {runId?: unknown}).runId === "string") {
      runId = ((body as {runId: string}).runId).trim() || undefined;
    }
    let records: ExportRun[];
    if (db) {
      const dbRows = await db.select({ id: runs.id, createdAt: runs.createdAt, input: runs.input, plan: runs.plan }).from(runs).orderBy(desc(runs.createdAt)).limit(500);
      records = dbRows.map((r) => ({ id: r.id, createdAt: r.createdAt, input: r.input as unknown as CandidateInput, plan: r.plan as unknown as Plan }));
    } else {
      records = await listLocalRuns();
    }
    if (runId) records = records.filter((r) => r.id === runId);
    records = records.filter((r) => Boolean(r?.id && r?.input && r?.plan));
    if (!records.length) {
      const message = runId ? `No run found for ID ${runId}` : "No saved career runs available to export";
      await writeLog(message, "ERROR");
      return NextResponse.json({ error: message }, { status: 404 });
    }
    const csv = toCsv(records);
    const filename = `orchestra-career-report-${new Date().toISOString().replaceAll(":", "-")}.csv`;
    await writeLog(`Export generated for ${records.length} run(s); file ${filename}`);
    return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename=\"${filename}\"`, "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown export failure";
    try { await writeLog(message, "ERROR"); } catch { /* logging should not mask original error */ }
    return NextResponse.json({ error: "Report export failed. Check automation/logs/export.log." }, { status: 500 });
  }
}
