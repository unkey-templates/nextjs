import { describe, expect, it } from "vitest";
import { getRuntimeInfo } from "@/lib/runtime";

describe("getRuntimeInfo", () => {
  const now = new Date("2026-12-16T12:00:00.000Z");

  it("uses local defaults outside Unkey", () => {
    expect(getRuntimeInfo({}, now)).toEqual({ region: "local", deploymentId: null, renderedAt: now.toISOString() });
  });

  it("reads the variables Unkey injects", () => {
    const info = getRuntimeInfo({ UNKEY_REGION: "us-east-1", UNKEY_DEPLOYMENT_ID: "d_123" }, now);
    expect(info).toMatchObject({ region: "us-east-1", deploymentId: "d_123" });
  });
});
