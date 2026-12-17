import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;

let database: Database | undefined;
let client: ReturnType<typeof postgres> | undefined;

export function getDb(): Database {
  if (database) return database;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }

  client = postgres(url, {
    prepare: false,
    max: 10,
    idle_timeout: 20,
  });
  database = drizzle(client, { schema });
  return database;
}

export async function closeDb() {
  if (client) {
    await client.end({ timeout: 5 });
  }
  client = undefined;
  database = undefined;
}
