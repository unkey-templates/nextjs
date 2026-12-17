export interface RuntimeInfo {
  region: string;
  deploymentId: string | null;
  renderedAt: string;
}

/** Reads the variables Unkey injects into every instance. Falls back to local values in development. */
export function getRuntimeInfo(env: Readonly<Record<string, string | undefined>> = process.env, now: Date = new Date()): RuntimeInfo {
  return {
    region: env.UNKEY_REGION ?? "local",
    deploymentId: env.UNKEY_DEPLOYMENT_ID ?? null,
    renderedAt: now.toISOString(),
  };
}
