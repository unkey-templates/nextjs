import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";

import {
  addComment,
  createProject,
  createTask,
  createWorkspace,
  getWorkspaceAccess,
  moveTask,
} from "@/db/boards";
import { getDb } from "@/db";
import { account, user, workspaces } from "@/db/schema";
import { healthStatus } from "@/lib/health";

const email = `it-${crypto.randomUUID()}@boards.test`;
let userId = "";
let slug = "";

describe("boards against postgres", () => {
  afterAll(async () => {
    const db = getDb();
    if (slug) await db.delete(workspaces).where(eq(workspaces.slug, slug));
    if (userId) {
      await db.delete(account).where(eq(account.userId, userId));
      await db.delete(user).where(eq(user.id, userId));
    }
  });

  it("reports a connected database", async () => {
    const health = await healthStatus();
    expect(health.status).toBe("ok");
    expect(health.database).toBe("connected");
  });

  it("creates a workspace, moves a task, and stores a comment", async () => {
    const db = getDb();
    userId = crypto.randomUUID();
    const now = new Date();
    await db.insert(user).values({
      id: userId,
      name: "Integration Tester",
      email,
      emailVerified: true,
      createdAt: now,
      updatedAt: now,
    });

    const workspace = await createWorkspace(userId, `Lab ${userId.slice(0, 8)}`);
    slug = workspace.slug;
    const access = await getWorkspaceAccess(userId, slug);
    expect(access?.role).toBe("owner");

    const stranger = await getWorkspaceAccess(crypto.randomUUID(), slug);
    expect(stranger).toBeNull();

    const project = await createProject({
      workspaceId: workspace.id,
      actorId: userId,
      name: "Launch",
      key: "lch",
      description: null,
    });
    const task = await createTask({
      projectId: project.id,
      actorId: userId,
      title: "Ship onboarding",
      description: "First task",
      priority: "high",
      status: "backlog",
    });
    const moved = await moveTask({ taskId: task.id, actorId: userId, status: "in_progress" });
    expect(moved?.detail.status).toBe("in_progress");
    const comment = await addComment({
      taskId: task.id,
      actorId: userId,
      body: "Looks good",
    });
    expect(comment.id).toBeTruthy();
  });
});
