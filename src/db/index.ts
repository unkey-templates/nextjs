import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;

type Pool = {
  client: ReturnType<typeof postgres>;
  database: Database;
};

// `next dev` re-evaluates server modules on every hot update. Without a cache
// that survives reloads each edit would open another pool and leak connections.
const globalForDb = globalThis as typeof globalThis & { boardsPool?: Pool };

export function getDb(): Database {
  if (globalForDb.boardsPool) return globalForDb.boardsPool.database;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }

  const client = postgres(url, {
    prepare: false,
    max: 10,
    idle_timeout: 20,
  });
  globalForDb.boardsPool = { client, database: drizzle(client, { schema }) };
  return globalForDb.boardsPool.database;
}

export async function closeDb() {
  const pool = globalForDb.boardsPool;
  globalForDb.boardsPool = undefined;
  if (pool) {
    await pool.client.end({ timeout: 5 });
  }
}
