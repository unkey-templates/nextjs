import { connection } from "next/server";

import { healthStatus } from "@/lib/health";

export async function GET() {
  await connection();
  const body = await healthStatus();
  return Response.json(body);
}
