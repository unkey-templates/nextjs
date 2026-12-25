import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";

import { MemberForm } from "@/components/member-form";
import { MemberList } from "@/components/member-list";
import { getWorkspaceAccess, listMembers } from "@/db/boards";
import { canManageMembers } from "@/lib/domain";
import { getSession } from "@/lib/session";
import { signInPath } from "@/lib/utils";

export const instant = false;

export const metadata: Metadata = {
  title: "Members",
  description: "People in this workspace and their owner or member role.",
};

export default async function MembersPage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const session = await getSession();
  if (!session) redirect(signInPath(`/w/${slug}/members`));
  const access = await getWorkspaceAccess(session.user.id, slug);
  if (!access) notFound();
  const members = await listMembers(access.workspace.id);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
      <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Members</p>
      <h1 className="mb-6 font-display text-4xl">{access.workspace.name}</h1>
      {canManageMembers(access.role) ? (
        <div className="mb-6 max-w-xl">
          <MemberForm workspaceSlug={slug} />
          <p className="mt-2 text-xs text-muted-foreground">
            The person needs a Boards account first. New members join as members.
          </p>
        </div>
      ) : null}
      <MemberList members={members} />
    </div>
  );
}
