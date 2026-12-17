// Unkey's health check probes this. Keep it cheap: check the process, not your database.
export const dynamic = "force-dynamic";

export function GET(): Response {
  return Response.json({ status: "ok" });
}
