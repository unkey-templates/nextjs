import { describe, expect, it } from "vitest";

import { DEMO_LABELS, DEMO_PROJECTS, DEMO_TASKS } from "@/db/demo-board";
import { TASK_STATUSES } from "@/lib/domain";

import { createDemoState, demoReducer } from "./demo-state";

const now = "2026-01-15T12:00:00.000Z";
const at = "2026-01-15T12:05:00.000Z";
const initial = createDemoState(now);
const find = (state: typeof initial, id: string) => state.tasks.find((task) => task.id === id);

describe("demo sample data", () => {
  it("has unique ids, known labels, and cards in every column", () => {
    expect(new Set(initial.tasks.map((task) => task.id)).size).toBe(DEMO_TASKS.length);
    for (const [index, task] of initial.tasks.entries()) {
      expect(task.labels).toHaveLength(DEMO_TASKS[index]!.labels.length);
      expect(task.assignee?.email ?? null).toBe(DEMO_TASKS[index]!.assignee);
    }
    for (const project of DEMO_PROJECTS) {
      const statuses = initial.tasks.filter((task) => task.projectId === project.key).map((task) => task.status);
      expect(new Set(statuses)).toEqual(new Set(TASK_STATUSES));
    }
  });
});

describe("demoReducer", () => {
  it("moves a task to the end of a column and records it", () => {
    const next = demoReducer(initial, { type: "move", at, taskId: "PLT-131", status: "in_review" });
    const column = next.tasks.filter((task) => task.projectId === "PLT" && task.status === "in_review");
    expect(column.at(-1)?.id).toBe("PLT-131");
    expect(next.activity[0]).toMatchObject({ summary: "Moved PLT-131 to in review", createdAt: at });
    expect(find(initial, "PLT-131")?.status).toBe("backlog");
  });

  it("ignores a move to the same column or of an unknown task", () => {
    expect(demoReducer(initial, { type: "move", at, taskId: "PLT-131", status: "backlog" })).toBe(initial);
    expect(demoReducer(initial, { type: "move", at, taskId: "PLT-999", status: "done" })).toBe(initial);
  });

  it("creates a task with the next number in its project", () => {
    const next = demoReducer(initial, {
      type: "create",
      at,
      projectId: "WEB",
      title: "Ship it",
      description: null,
      priority: "low",
      status: "backlog",
    });
    expect(find(next, "WEB-44")).toMatchObject({ title: "Ship it", status: "backlog", assignee: null });
  });

  it("updates fields and resolves the assignee and labels", () => {
    const label = DEMO_LABELS[0].name;
    const next = demoReducer(initial, {
      type: "update",
      at,
      taskId: "PLT-134",
      title: "Retry docs",
      description: null,
      priority: "high",
      assigneeId: "sam@northwind.dev",
      labelIds: [label],
    });
    const task = find(next, "PLT-134");
    expect(task).toMatchObject({ title: "Retry docs", priority: "high", assignee: { name: "Sam Okonkwo" } });
    expect(task?.labels.map((item) => item.name)).toEqual([label]);
  });

  it("adds a comment and resets to the sample data", () => {
    const next = demoReducer(initial, { type: "comment", at, taskId: "PLT-124", body: "On it" });
    expect(find(next, "PLT-124")?.comments.at(-1)).toMatchObject({ body: "On it", author: { name: "Avery Chen" } });
    expect(demoReducer(next, { type: "reset", at: now })).toEqual(initial);
  });
});
