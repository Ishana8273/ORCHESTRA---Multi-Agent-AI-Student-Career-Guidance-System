import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { CandidateInput, Chunk, MemoryFact, Plan, TraceStep } from "./roles";

export interface StoredRun {
  id: string;
  createdAt: string;
  input: CandidateInput;
  trace: TraceStep[];
  chunks: Chunk[];
  plan: Plan;
}

const dataDirectory = path.join(process.cwd(), "data");
const runsFile = path.join(dataDirectory, "runs.json");
let writeQueue: Promise<void> = Promise.resolve();
const globalForMongo = globalThis as typeof globalThis & {
  __orchestraMongoConnection?: Promise<unknown>;
};

/** MongoDB is the default persistent store. PostgreSQL is opt-in via STORAGE_PROVIDER=postgres. */
export const isMongoConfigured = Boolean(process.env.MONGODB_URI);

export function getStorageMode(): "postgres" | "mongodb" | "local-file" {
  const provider = process.env.STORAGE_PROVIDER?.toLowerCase();
  if (provider === "postgres") return process.env.DATABASE_URL ? "postgres" : "local-file";
  if (provider === "local-file") return "local-file";
  if (provider === "mongodb") return isMongoConfigured ? "mongodb" : "local-file";
  if (isMongoConfigured) return "mongodb";
  if (process.env.DATABASE_URL) return "postgres";
  return "local-file";
}

async function getMongoModel() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured");

  const mongoose = (await import("mongoose")).default;
  if (!globalForMongo.__orchestraMongoConnection) {
    globalForMongo.__orchestraMongoConnection = mongoose.connect(uri, {
      serverSelectionTimeoutMS: 7000,
      maxPoolSize: 10,
    }).catch((error: unknown) => {
      globalForMongo.__orchestraMongoConnection = undefined;
      throw error;
    });
  }
  await globalForMongo.__orchestraMongoConnection;

  const schema = new mongoose.Schema({
    id: { type: String, required: true, unique: true, index: true },
    createdAt: { type: String, required: true, index: true },
    input: { type: mongoose.Schema.Types.Mixed, required: true },
    trace: { type: [mongoose.Schema.Types.Mixed], required: true },
    chunks: { type: [mongoose.Schema.Types.Mixed], required: true },
    plan: { type: mongoose.Schema.Types.Mixed, required: true },
  }, { versionKey: false, collection: "career_runs" });
  schema.index({ "input.name": 1, "input.currentRole": 1, "input.targetRole": 1, createdAt: -1 });

  return mongoose.models.CareerRun || mongoose.model("CareerRun", schema);
}

export async function checkMongoConnection(): Promise<void> {
  const model = await getMongoModel();
  const nativeDb = model.db.db;
  if (!nativeDb) throw new Error("MongoDB connection is not ready");
  await nativeDb.admin().ping();
}

async function readRuns(): Promise<StoredRun[]> {
  try {
    const contents = await readFile(runsFile, "utf8");
    const parsed: unknown = JSON.parse(contents);
    if (!Array.isArray(parsed)) {
      throw new Error("Local run store must contain a JSON array");
    }
    return parsed as StoredRun[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function writeRuns(runs: StoredRun[]) {
  await mkdir(dataDirectory, { recursive: true });
  const temporaryFile = path.join(dataDirectory, `runs-${randomUUID()}.tmp`);
  try {
    await writeFile(temporaryFile, JSON.stringify(runs, null, 2), "utf8");
    await rename(temporaryFile, runsFile);
  } catch (error) {
    await rm(temporaryFile, { force: true });
    throw error;
  }
}

export async function listLocalRuns(): Promise<StoredRun[]> {
  if (getStorageMode() === "mongodb") {
    const model = await getMongoModel();
    const rows = await model.find({}).sort({ createdAt: -1 }).lean();
    return rows.map((row: any) => ({
      id: String(row.id), createdAt: String(row.createdAt), input: row.input,
      trace: row.trace, chunks: row.chunks, plan: row.plan,
    })) as StoredRun[];
  }
  await writeQueue;
  return readRuns();
}

export async function getLocalRun(id: string): Promise<StoredRun | undefined> {
  if (getStorageMode() === "mongodb") {
    const model = await getMongoModel();
    const row = (await model.findOne({ id }).lean().exec()) as unknown as {
      id: string;
      createdAt: string;
      input: CandidateInput;
      trace: TraceStep[];
      chunks: Chunk[];
      plan: Plan;
    } | null;
    if (!row) return undefined;
    return {
      id: String(row.id), createdAt: String(row.createdAt), input: row.input,
      trace: row.trace, chunks: row.chunks, plan: row.plan,
    };
  }
  const runs = await listLocalRuns();
  return runs.find((run) => run.id === id);
}

/** Retrieve reusable facts from earlier runs for the same candidate profile.
 * MongoDB stores facts inside each career run's plan; this gives MongoDB and
 * local-file mode the same episodic-memory behaviour as PostgreSQL.
 */
export async function findMatchingMemoryFacts(input: CandidateInput): Promise<MemoryFact[]> {
  const normalize = (value: string) => value.trim().toLowerCase();
  let priorRuns: StoredRun[];

  if (getStorageMode() === "mongodb") {
    const model = await getMongoModel();
    const rows = await model.find({
      "input.name": input.name,
      "input.currentRole": input.currentRole,
      "input.targetRole": input.targetRole,
      "input.years": input.years,
      "input.stack": input.stack,
      "input.focus": input.focus,
    }).sort({ createdAt: -1 }).limit(20).lean();
    priorRuns = rows.map((row: any) => ({
      id: String(row.id), createdAt: String(row.createdAt), input: row.input,
      trace: row.trace, chunks: row.chunks, plan: row.plan,
    })) as StoredRun[];
  } else {
    priorRuns = await listLocalRuns();
  }

  return priorRuns
    .filter((run) =>
      normalize(run.input.targetRole) === normalize(input.targetRole) &&
      normalize(run.input.name) === normalize(input.name) &&
      normalize(run.input.currentRole) === normalize(input.currentRole) &&
      normalize(run.input.years) === normalize(input.years) &&
      normalize(run.input.stack) === normalize(input.stack) &&
      normalize(run.input.focus) === normalize(input.focus),
    )
    .flatMap((run) => run.plan.facts ?? [])
    .filter((fact) => !fact.label.includes("#") && fact.source !== "memory:prior" && fact.value.length > 3)
    .slice(0, 4)
    .map((fact) => ({
      label: `prior:${fact.label}`,
      value: fact.value,
      source: "memory:prior",
      score: Number(fact.score) || 0.6,
    }));
}

export async function saveLocalRun(
  run: Omit<StoredRun, "id" | "createdAt">,
): Promise<StoredRun> {
  const saved: StoredRun = {
    ...run,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  };
  if (getStorageMode() === "mongodb") {
    const model = await getMongoModel();
    await model.create(saved);
    return saved;
  }

  const operation = writeQueue.then(async () => {
    const runs = await readRuns();
    await writeRuns([saved, ...runs]);
  });
  writeQueue = operation.then(
    () => undefined,
    () => undefined,
  );
  await operation;
  return saved;
}
