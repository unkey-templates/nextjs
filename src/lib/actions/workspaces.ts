"use server";

import { revalidatePath } from "next/cache";

import { addMember, createWorkspace, getWorkspaceAccess } from "@/db/boards";
import { BoardError } from "@/db/boards";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { canManageMembers } from "@/lib/domain";
import { getSession } from "@/lib/session";
import { addMemberSchema, createWorkspaceSchema, fieldErrors } from "@/lib/validators";

export async function createWorkspaceAction(input: {
  name: string;
}): Promise<ActionResult<{ slug: string }>> {
  const parsed = createWorkspaceSchema.safeParse(input);
  if (!parsed.success) return fail("Check the workspace name.", fieldErrors(parsed.error));

  const session = await getSession();
  if (!session) return fail("Sign in to continue.");

  try {
    const workspace = await createWorkspace(session.user.id, parsed.data.name);
    revalidatePath("/w");
    return ok({ slug: workspace.slug });
  } catch (error) {
    if (error instanceof BoardError) return fail(error.message);
    console.error(error);
    return fail("Could not create the workspace.");
  }
}

export async function addMemberAction(input: {
  workspaceSlug: string;
  email: string;
}): Promise<ActionResult<{ userId: string }>> {
  const parsed = addMemberSchema.safeParse(input);
  if (!parsed.success) return fail("Check the email address.", fieldErrors(parsed.error));

  const session = await getSession();
  if (!session) return fail("Sign in to continue.");

  const access = await getWorkspaceAccess(session.user.id, parsed.data.workspaceSlug);
  if (!access) return fail("You do not have access to this workspace.");
  if (!canManageMembers(access.role)) return fail("Only workspace owners can add members.");

  try {
    const member = await addMember({
      workspaceId: access.workspace.id,
      actorId: session.user.id,
      email: parsed.data.email,
    });
    revalidatePath(`/w/${access.workspace.slug}/members`);
    revalidatePath(`/w/${access.workspace.slug}/activity`);
    return ok(member);
  } catch (error) {
    if (error instanceof BoardError) return fail(error.message);
    console.error(error);
    return fail("Could not add that member.");
  }
}
