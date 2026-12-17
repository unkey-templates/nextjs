import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";

describe("home page", () => {
  it("renders the heading and health check link", () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain("Next.js on Unkey");
    expect(html).toContain('href="/healthz"');
  });
});
