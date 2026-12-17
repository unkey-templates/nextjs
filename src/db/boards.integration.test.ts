import { eq, inArray } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";

import {
  addComment,
  BoardError,
  createProject,
  createTask,
  createWorkspace,
  getWorkspaceAccess,
  moveTask,
  updateTask,
} from "@/db/boards";
import { getDb } from "@/db";
import { account, labels, user, workspaces } from "@/db/schema";
import { healthStatus } from "@/lib/health";

const email = `it-${crypto.randomUUID()}@boards.test`;
let userId = "";
let outsiderId = "";
let slug = "";
let otherSlug = "";
let taskId = "";

describe("boards against postgres", () => {
  afterAll(async () => {
    const db = getDb();
    const slugs = [slug, otherSlug].filter(Boolean);
    if (slugs.length > 0) await db.delete(workspaces).where(inArray(workspaces.slug, slugs));
    const userIds = [userId, outsiderId].filter(Boolean);
    if (userIds.length > 0) {
      await db.delete(account).where(inArray(account.userId, userIds));
      await db.delete(user).where(inArray(user.id, userIds));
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
    taskId = task.id;
    const moved = await moveTask({ taskId: task.id, actorId: userId, status: "in_progress" });
    expect(moved?.detail.status).toBe("in_progress");
    const comment = await addComment({
      taskId: task.id,
      actorId: userId,
      body: "Looks good",
    });
    expect(comment.id).toBeTruthy();
  });

  it("keeps assignees and labels inside the task's workspace", async () => {
    const db = getDb();
    expect(taskId).toBeTruthy();

    outsiderId = crypto.randomUUID();
    const now = new Date();
    await db.insert(user).values({
      id: outsiderId,
      name: "Outside Reader",
      email: `outsider-${outsiderId}@boards.test`,
      emailVerified: true,
      createdAt: now,
      updatedAt: now,
    });

    const base = {
      taskId,
      actorId: userId,
      title: "Ship onboarding",
      description: "First task",
      priority: "high" as const,
    };

    await expect(
      updateTask({ ...base, assigneeId: outsiderId, labelIds: [] }),
    ).rejects.toThrow(BoardError);

    // A label that exists, but in a workspace the task does not belong to.
    const otherWorkspace = await createWorkspace(outsiderId, `Other ${outsiderId.slice(0, 8)}`);
    otherSlug = otherWorkspace.slug;
    const foreignLabelId = crypto.randomUUID();
    await db.insert(labels).values({
      id: foreignLabelId,
      workspaceId: otherWorkspace.id,
      name: "Bug",
      color: "#9f2d2d",
    });

    await expect(
      updateTask({ ...base, assigneeId: null, labelIds: [foreignLabelId] }),
    ).rejects.toThrow(/not in this workspace/);

    const ownLabelId = crypto.randomUUID();
    const workspace = await getWorkspaceAccess(userId, slug);
    expect(workspace).not.toBeNull();
    await db.insert(labels).values({
      id: ownLabelId,
      workspaceId: workspace!.workspace.id,
      name: "Docs",
      color: "#3d4f73",
    });

    const updated = await updateTask({
      ...base,
      assigneeId: userId,
      labelIds: [ownLabelId],
    });
    expect(updated?.detail.assignee?.id).toBe(userId);
    expect(updated?.detail.labels.map((label) => label.id)).toEqual([ownLabelId]);

    const cleared = await updateTask({ ...base, assigneeId: null, labelIds: [] });
    expect(cleared?.detail.assignee).toBeNull();
    expect(cleared?.detail.labels).toEqual([]);

    const labelRows = await db.select().from(labels).where(eq(labels.id, ownLabelId));
    expect(labelRows).toHaveLength(1);
  });
});
