import { describe, expect, it } from "vitest";

import {
  canManageMembers,
  canTransitionStatus,
  canWriteProject,
  slugify,
} from "@/lib/domain";

describe("domain rules", () => {
  it("slugifies names into url segments", () => {
    expect(slugify("Northwind Lab")).toBe("northwind-lab");
    expect(slugify("  Café Boards! ")).toBe("cafe-boards");
    expect(slugify("***")).toBe("");
  });

  it("lets owners manage members and both roles write tasks", () => {
    expect(canManageMembers("owner")).toBe(true);
    expect(canManageMembers("member")).toBe(false);
    expect(canWriteProject("member")).toBe(true);
    expect(canWriteProject("owner")).toBe(true);
  });

  it("allows a move between different columns", () => {
    expect(canTransitionStatus("backlog", "in_progress")).toBe(true);
    expect(canTransitionStatus("in_review", "done")).toBe(true);
    expect(canTransitionStatus("done", "done")).toBe(false);
  });
});
