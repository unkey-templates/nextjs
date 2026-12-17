import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { getWorkspaceAccess, listMemberships } from "@/db/boards";
import { getSession } from "@/lib/session";
import { signInPath } from "@/lib/utils";

export const instant = false;

export default async function WorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const session = await getSession();
  if (!session) redirect(signInPath(`/w/${slug}`));

  const access = await getWorkspaceAccess(session.user.id, slug);
  if (!access) notFound();

  const memberships = await listMemberships(session.user.id);

  return (
    <AppShell
      current={{ name: access.workspace.name, slug: access.workspace.slug, role: access.role }}
      memberships={memberships.map((membership) => ({
        name: membership.name,
        slug: membership.slug,
        role: membership.role,
      }))}
      user={{ name: session.user.name, email: session.user.email }}
    >
      {children}
    </AppShell>
  );
}
