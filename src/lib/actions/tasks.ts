"use server";

import { revalidatePath } from "next/cache";

import { BoardError, createTask, getTask, getWorkspaceAccess, moveTask, updateTask } from "@/db/boards";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { canTransitionStatus, canWriteProject, type TaskStatus } from "@/lib/domain";
import { getSession } from "@/lib/session";
import { createTaskSchema, fieldErrors, moveTaskSchema, updateTaskSchema } from "@/lib/validators";

async function accessForProject(userId: string, projectId: string) {
  const dbProject = await findProject(projectId);
  if (!dbProject) return null;
  const access = await getWorkspaceAccess(userId, dbProject.slug);
  if (!access) return null;
  return { access, project: dbProject };
}

async function findProject(projectId: string) {
  const { getDb } = await import("@/db");
  const { projects, workspaces } = await import("@/db/schema");
  const { eq } = await import("drizzle-orm");
  const rows = await getDb()
    .select({
      id: projects.id,
      workspaceId: projects.workspaceId,
      slug: workspaces.slug,
    })
    .from(projects)
    .innerJoin(workspaces, eq(projects.workspaceId, workspaces.id))
    .where(eq(projects.id, projectId))
    .limit(1);
  return rows[0] ?? null;
}

function refreshTaskPaths(slug: string, projectId: string, taskId?: string) {
  revalidatePath(`/w/${slug}`);
  revalidatePath(`/w/${slug}/activity`);
  revalidatePath(`/w/${slug}/projects/${projectId}`);
  if (taskId) revalidatePath(`/w/${slug}/projects/${projectId}/tasks/${taskId}`);
}

export async function createTaskAction(input: {
  projectId: string;
  title: string;
  description?: string;
  priority?: string;
  status?: string;
}): Promise<ActionResult<{ id: string }>> {
  const parsed = createTaskSchema.safeParse({
    ...input,
    description: input.description ?? "",
  });
  if (!parsed.success) return fail("Check the task details.", fieldErrors(parsed.error));

  const session = await getSession();
  if (!session) return fail("Sign in to continue.");

  const scoped = await accessForProject(session.user.id, parsed.data.projectId);
  if (!scoped) return fail("You do not have access to this project.");
  if (!canWriteProject(scoped.access.role)) return fail("You cannot add tasks in this workspace.");

  try {
    const task = await createTask({
      projectId: parsed.data.projectId,
      actorId: session.user.id,
      title: parsed.data.title,
      description: parsed.data.description,
      priority: parsed.data.priority,
      status: parsed.data.status,
    });
    refreshTaskPaths(scoped.access.workspace.slug, parsed.data.projectId, task.id);
    return ok(task);
  } catch (error) {
    if (error instanceof BoardError) return fail(error.message);
    console.error(error);
    return fail("Could not create the task.");
  }
}

export async function moveTaskAction(input: {
  taskId: string;
  status: string;
}): Promise<ActionResult<{ status: TaskStatus }>> {
  const parsed = moveTaskSchema.safeParse(input);
  if (!parsed.success) return fail("Choose a valid status.", fieldErrors(parsed.error));

  const session = await getSession();
  if (!session) return fail("Sign in to continue.");

  const loaded = await getTask(parsed.data.taskId);
  if (!loaded) return fail("That task no longer exists.");
  const access = await getWorkspaceAccess(session.user.id, loaded.workspace.slug);
  if (!access) return fail("You do not have access to this task.");
  if (!canWriteProject(access.role)) return fail("You cannot move tasks in this workspace.");
  if (
    loaded.detail.status !== parsed.data.status &&
    !canTransitionStatus(loaded.detail.status, parsed.data.status)
  ) {
    return fail("That status change is not allowed.");
  }

  try {
    await moveTask({
      taskId: parsed.data.taskId,
      actorId: session.user.id,
      status: parsed.data.status,
    });
    refreshTaskPaths(loaded.workspace.slug, loaded.project.id, parsed.data.taskId);
    return ok({ status: parsed.data.status });
  } catch (error) {
    if (error instanceof BoardError) return fail(error.message);
    console.error(error);
    return fail("Could not move the task.");
  }
}

export async function updateTaskAction(input: {
  taskId: string;
  title: string;
  description?: string;
  priority: string;
  assigneeId?: string | null;
  labelIds: string[];
}): Promise<ActionResult<{ id: string }>> {
  const parsed = updateTaskSchema.safeParse({
    ...input,
    description: input.description ?? "",
    assigneeId: input.assigneeId ?? "",
  });
  if (!parsed.success) return fail("Check the task details.", fieldErrors(parsed.error));

  const session = await getSession();
  if (!session) return fail("Sign in to continue.");

  const loaded = await getTask(parsed.data.taskId);
  if (!loaded) return fail("That task no longer exists.");
  const access = await getWorkspaceAccess(session.user.id, loaded.workspace.slug);
  if (!access) return fail("You do not have access to this task.");
  if (!canWriteProject(access.role)) return fail("You cannot edit tasks in this workspace.");

  try {
    await updateTask({
      taskId: parsed.data.taskId,
      actorId: session.user.id,
      title: parsed.data.title,
      description: parsed.data.description,
      priority: parsed.data.priority,
      assigneeId: parsed.data.assigneeId,
      labelIds: parsed.data.labelIds,
    });
    refreshTaskPaths(loaded.workspace.slug, loaded.project.id, parsed.data.taskId);
    return ok({ id: parsed.data.taskId });
  } catch (error) {
    if (error instanceof BoardError) return fail(error.message);
    console.error(error);
    return fail("Could not update the task.");
  }
}
