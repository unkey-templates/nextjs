import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";

import { ActivityFeed } from "@/components/activity-feed";
import { getWorkspaceAccess, listActivity } from "@/db/boards";
import { getSession } from "@/lib/session";
import { signInPath } from "@/lib/utils";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  return { title: `Activity · ${slug}` };
}

export default async function ActivityPage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const session = await getSession();
  if (!session) redirect(signInPath(`/w/${slug}/activity`));
  const access = await getWorkspaceAccess(session.user.id, slug);
  if (!access) notFound();
  const entries = await listActivity(access.workspace.id);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
      <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Activity</p>
      <h1 className="font-display text-4xl">{access.workspace.name}</h1>
      {entries.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">Nothing has happened in this workspace yet.</p>
      ) : (
        <ActivityFeed entries={entries} />
      )}
    </div>
  );
}
