import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";

import { MemberForm } from "@/components/member-form";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getWorkspaceAccess, listMembers } from "@/db/boards";
import { canManageMembers } from "@/lib/domain";
import { getSession } from "@/lib/session";
import { initials, signInPath } from "@/lib/utils";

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
      <ul className="grid max-w-2xl gap-2">
        {members.map((member) => (
          <li
            key={member.id}
            className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2"
          >
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarFallback>{initials(member.name)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">{member.name}</p>
                <p className="text-xs text-muted-foreground">{member.email}</p>
              </div>
            </div>
            <Badge variant="outline" className="capitalize">
              {member.role}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}
