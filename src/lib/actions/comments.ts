"use server";

import { revalidatePath } from "next/cache";

import { addComment, BoardError, getTask, getWorkspaceAccess } from "@/db/boards";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { canWriteProject } from "@/lib/domain";
import { getSession } from "@/lib/session";
import { commentSchema, fieldErrors } from "@/lib/validators";

export async function addCommentAction(input: {
  taskId: string;
  body: string;
}): Promise<ActionResult<{ id: string }>> {
  const parsed = commentSchema.safeParse(input);
  if (!parsed.success) return fail("Check the comment.", fieldErrors(parsed.error));

  const session = await getSession();
  if (!session) return fail("Sign in to continue.");

  const loaded = await getTask(parsed.data.taskId);
  if (!loaded) return fail("That task no longer exists.");
  const access = await getWorkspaceAccess(session.user.id, loaded.workspace.slug);
  if (!access) return fail("You do not have access to this task.");
  if (!canWriteProject(access.role)) return fail("You cannot comment in this workspace.");

  try {
    const comment = await addComment({
      taskId: parsed.data.taskId,
      actorId: session.user.id,
      body: parsed.data.body,
    });
    revalidatePath(`/w/${loaded.workspace.slug}/activity`);
    revalidatePath(`/w/${loaded.workspace.slug}/projects/${loaded.project.id}`);
    revalidatePath(`/w/${loaded.workspace.slug}/projects/${loaded.project.id}/tasks/${parsed.data.taskId}`);
    return ok(comment);
  } catch (error) {
    if (error instanceof BoardError) return fail(error.message);
    console.error(error);
    return fail("Could not add the comment.");
  }
}
