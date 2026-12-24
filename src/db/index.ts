import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;
const provider = process.env.STORAGE_PROVIDER?.toLowerCase();
const usePostgres = provider === "postgres" || (!provider && !process.env.MONGODB_URI && Boolean(databaseUrl));
const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

export const pool = usePostgres && databaseUrl
  ? globalForDb.__arenaNextJsPostgresqlPool ?? new Pool({ connectionString: databaseUrl })
  : undefined;

if (pool && process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const isDbConfigured = Boolean(usePostgres && databaseUrl);
export const db = isDbConfigured && pool ? drizzle(pool) : null;
