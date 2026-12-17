import { getRuntimeInfo } from "@/lib/runtime";

// Render on every request, so the page proves a live server answered and not a cached build.
export const dynamic = "force-dynamic";

export default function Home() {
  const info = getRuntimeInfo();
  return (
    <main>
      <h1>Next.js on Unkey</h1>
      <p>
        This page was rendered on the server at <code>{info.renderedAt}</code>.
      </p>
      <ul>
        <li>
          Region: <code>{info.region}</code>
        </li>
        <li>
          Deployment: <code>{info.deploymentId ?? "local"}</code>
        </li>
        <li>
          Health check: <a href="/healthz">/healthz</a>
        </li>
      </ul>
    </main>
  );
}
