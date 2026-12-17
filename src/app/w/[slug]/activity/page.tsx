import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";

import { getWorkspaceAccess, listActivity } from "@/db/boards";
import { getSession } from "@/lib/session";
import { formatTimestamp } from "@/lib/utils";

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
  if (!session) redirect(`/sign-in?next=/w/${slug}/activity`);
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
        <ol className="mt-6 grid gap-3">
          {entries.map((entry) => (
            <li key={entry.id} className="grid grid-cols-[auto_1fr] gap-3">
              <span className="mt-1.5 size-2 rounded-full bg-primary" />
              <div>
                <p className="text-sm">{entry.summary}</p>
                <p className="text-xs text-muted-foreground">
                  {entry.actorName ?? "Someone"} · {formatTimestamp(entry.createdAt)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
