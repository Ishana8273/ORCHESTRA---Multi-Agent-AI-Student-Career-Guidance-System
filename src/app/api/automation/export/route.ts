import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { runs } from "@/db/schema";
import { listLocalRuns, getStorageMode } from "@/lib/run-store";
import type { CandidateInput, Plan } from "@/lib/roles";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type ExportRow = { id: string; createdAt: string | Date; input: CandidateInput; plan: Plan };
const cell = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;

async function getRows(): Promise<ExportRow[]> {
  if (db) {
    const records = await db.select({ id: runs.id, createdAt: runs.createdAt, input: runs.input, plan: runs.plan })
      .from(runs).orderBy(desc(runs.createdAt)).limit(500);
    return records.map((r) => ({ id: String(r.id), createdAt: r.createdAt,
      input: r.input as unknown as CandidateInput, plan: r.plan as unknown as Plan }));
  }
  const records = await listLocalRuns();
  return records.slice(0, 500).map((r) => ({ id: r.id, createdAt: r.createdAt, input: r.input, plan: r.plan }));
}

export async function POST() {
  try {
    const rows = await getRows();
    if (!rows.length) return NextResponse.json({ error: "No saved career plans are available to export.", storage: getStorageMode() }, { status: 404 });
    const headers = ["Run ID", "Created At", "Candidate", "Course", "Specialization", "Target Role", "Skills", "Years Experience", "CGPA", "Backlogs", "Placement Stage", "Readiness Score", "Readiness Tier"];
    const lines = rows.map((r) => [r.id, r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
      r.input?.name, r.input?.course, r.input?.specialization, r.input?.targetRole, r.input?.stack,
      r.input?.years, r.input?.cgpa, r.input?.backlogs, r.input?.placementStage,
      r.plan?.verdict?.score, r.plan?.verdict?.tier].map(cell).join(","));
    const csv = [headers.map(cell).join(","), ...lines].join("\r\n") + "\r\n";
    return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="orchestra-career-plans.csv"',
      "Cache-Control": "no-store", "X-ORCHESTRA-Export-Count": String(rows.length) } });
  } catch (error) {
    console.error("ORCHESTRA automation export failed", error);
    return NextResponse.json({ error: "Could not read saved career plans for export.", storage: getStorageMode() }, { status: 503 });
  }
}
