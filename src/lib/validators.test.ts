import { describe, expect, it } from "vitest";

import {
  commentSchema,
  createTaskSchema,
  createWorkspaceSchema,
  moveTaskSchema,
  updateTaskSchema,
} from "@/lib/validators";

describe("validators", () => {
  it("rejects a short workspace name", () => {
    const result = createWorkspaceSchema.safeParse({ name: "A" });
    expect(result.success).toBe(false);
  });

  it("accepts a task with a default priority", () => {
    const result = createTaskSchema.safeParse({
      projectId: "project",
      title: "Ship onboarding",
      description: "",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.priority).toBe("medium");
      expect(result.data.status).toBe("backlog");
      expect(result.data.description).toBeNull();
    }
  });

  it("rejects an unknown status move", () => {
    const result = moveTaskSchema.safeParse({ taskId: "task", status: "later" });
    expect(result.success).toBe(false);
  });

  it("rejects an empty comment", () => {
    const result = commentSchema.safeParse({ taskId: "task", body: "   " });
    expect(result.success).toBe(false);
  });

  it("drops repeated label ids so the join table stays insertable", () => {
    const result = updateTaskSchema.safeParse({
      taskId: "task",
      title: "Ship onboarding",
      description: "",
      priority: "high",
      assigneeId: "",
      labelIds: ["bug", "bug", "docs"],
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.labelIds).toEqual(["bug", "docs"]);
      expect(result.data.assigneeId).toBeNull();
    }
  });
});
