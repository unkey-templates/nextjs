import { describe, expect, it } from "vitest";

import { formatTimestamp, initials, safeNextPath, signInPath } from "@/lib/utils";

describe("safeNextPath", () => {
  it("keeps an in-app path", () => {
    expect(safeNextPath("/w/northwind")).toBe("/w/northwind");
    expect(safeNextPath("/w/northwind/projects/abc?task=1")).toBe("/w/northwind/projects/abc?task=1");
  });

  it("falls back when there is nothing to return to", () => {
    expect(safeNextPath(undefined)).toBe("/w");
    expect(safeNextPath("")).toBe("/w");
  });

  it("rejects absolute and scheme-relative targets", () => {
    expect(safeNextPath("https://evil.example")).toBe("/w");
    expect(safeNextPath("//evil.example")).toBe("/w");
    expect(safeNextPath("javascript:alert(1)")).toBe("/w");
  });

  it("rejects targets a URL parser would read as scheme-relative", () => {
    // A backslash is read as a slash, so this would resolve to //evil.example.
    expect(safeNextPath("/\\evil.example")).toBe("/w");
    // Tabs and newlines are stripped before parsing, leaving //evil.example.
    expect(safeNextPath("/\t/evil.example")).toBe("/w");
    expect(safeNextPath("/\n/evil.example")).toBe("/w");
    expect(safeNextPath("/\r\\evil.example")).toBe("/w");
  });

  it("round-trips through signInPath", () => {
    const next = "/w/north&wind/projects/a b";
    const encoded = signInPath(next);
    expect(encoded).toBe("/sign-in?next=%2Fw%2Fnorth%26wind%2Fprojects%2Fa%20b");
    const parsed = new URL(encoded, "https://boards.test").searchParams.get("next") ?? undefined;
    expect(safeNextPath(parsed)).toBe(next);
  });
});

describe("formatting helpers", () => {
  it("formats a timestamp in the requested time zone", () => {
    const value = "2026-03-04T09:30:00.000Z";
    expect(formatTimestamp(value, "UTC")).toBe("Mar 4, 9:30 AM");
    expect(formatTimestamp(new Date(value), "UTC")).toBe("Mar 4, 9:30 AM");
  });

  it("builds initials from one or two names", () => {
    expect(initials("Avery Chen")).toBe("AC");
    expect(initials("avery")).toBe("A");
    expect(initials("  ")).toBe("?");
  });
});
