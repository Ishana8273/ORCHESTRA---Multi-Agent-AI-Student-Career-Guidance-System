import { db } from "@/db";
import { sql } from "drizzle-orm";
import { checkMongoConnection, getStorageMode } from "@/lib/run-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const storage = getStorageMode();
  if (storage === "local-file") {
    return Response.json({ ok: true, storage });
  }
  try {
    if (storage === "mongodb") await checkMongoConnection();
    else if (db) await db.execute(sql`select 1`);
    return Response.json({ ok: true, storage });
  } catch {
    return Response.json(
      { ok: false, storage, reason: `${storage} connection failed` },
      { status: 503 },
    );
  }
}
