"use server";

import { revalidatePath } from "next/cache";

import { BoardError, createProject, getWorkspaceAccess } from "@/db/boards";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { canWriteProject } from "@/lib/domain";
import { getSession } from "@/lib/session";
import { createProjectSchema, fieldErrors } from "@/lib/validators";

export async function createProjectAction(input: {
  workspaceSlug: string;
  name: string;
  key: string;
  description?: string;
}): Promise<ActionResult<{ id: string }>> {
  const parsed = createProjectSchema.safeParse({
    ...input,
    description: input.description ?? "",
  });
  if (!parsed.success) return fail("Check the project details.", fieldErrors(parsed.error));

  const session = await getSession();
  if (!session) return fail("Sign in to continue.");

  const access = await getWorkspaceAccess(session.user.id, parsed.data.workspaceSlug);
  if (!access) return fail("You do not have access to this workspace.");
  if (!canWriteProject(access.role)) return fail("You cannot create projects in this workspace.");

  try {
    const project = await createProject({
      workspaceId: access.workspace.id,
      actorId: session.user.id,
      name: parsed.data.name,
      key: parsed.data.key,
      description: parsed.data.description,
    });
    revalidatePath(`/w/${access.workspace.slug}`);
    revalidatePath(`/w/${access.workspace.slug}/activity`);
    return ok({ id: project.id });
  } catch (error) {
    if (error instanceof BoardError) return fail(error.message);
    console.error(error);
    return fail("Could not create the project.");
  }
}
