import { sql } from "drizzle-orm";

import { getDb } from "@/db";

export type HealthBody = {
  status: "ok" | "error";
  database: "connected" | "not_configured" | "unreachable";
  service: "boards";
};

export async function healthStatus(): Promise<HealthBody> {
  if (!process.env.DATABASE_URL) {
    return { status: "ok", database: "not_configured", service: "boards" };
  }

  try {
    await getDb().execute(sql`select 1`);
    return { status: "ok", database: "connected", service: "boards" };
  } catch {
    return { status: "error", database: "unreachable", service: "boards" };
  }
}
