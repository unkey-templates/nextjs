import { describe, expect, it } from "vitest";

import { resolveMetadataBase } from "./metadata-base";

describe("resolveMetadataBase", () => {
  it("uses the custom domain for the hosted demo", () => {
    expect(resolveMetadataBase("https://nextjs-web-grok-bot.unkey.app").origin).toBe(
      "https://nextjs.unkeytemplates.com",
    );
  });

  it("keeps a fork's own URL", () => {
    expect(resolveMetadataBase("https://boards.example.com").origin).toBe("https://boards.example.com");
    expect(resolveMetadataBase("https://nextjs-web-acme.unkey.app").origin).toBe(
      "https://nextjs-web-acme.unkey.app",
    );
  });

  it("falls back to localhost when unset or empty", () => {
    expect(resolveMetadataBase(undefined).origin).toBe("http://localhost:3000");
    expect(resolveMetadataBase("").origin).toBe("http://localhost:3000");
  });
});
