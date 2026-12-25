// The hosted demo's BETTER_AUTH_URL is its Unkey hostname, but the demo is
// published on a custom domain. Forks never match this host, so their own URL is used.
const DEMO_DEPLOYMENT_HOST = "nextjs-web-grok-bot.unkey.app";
const DEMO_PUBLIC_URL = "https://nextjs.unkeytemplates.com";

/** Base URL for canonical links and social images. Not used for auth. */
export function resolveMetadataBase(configuredUrl: string | undefined): URL {
  const url = new URL(configuredUrl || "http://localhost:3000");
  return url.hostname === DEMO_DEPLOYMENT_HOST ? new URL(DEMO_PUBLIC_URL) : url;
}
