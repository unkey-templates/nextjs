import { cacheLife } from "next/cache";

import { DemoWorkspace } from "./demo-workspace";

/**
 * Cached so the page stays static. The sample timestamps are relative to the
 * time the cache entry was made, which keeps them recent without a client clock.
 */
export async function DemoBoard() {
  "use cache";
  cacheLife("hours");

  return <DemoWorkspace now={new Date().toISOString()} />;
}
