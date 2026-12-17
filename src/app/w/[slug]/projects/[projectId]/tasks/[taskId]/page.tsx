import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { TaskDetailView } from "@/components/task-detail";
import { getTask, getWorkspaceAccess, listLabels, listMembers } from "@/db/boards";
import { getSession } from "@/lib/session";
import { signInPath } from "@/lib/utils";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; projectId: string; taskId: string }>;
}): Promise<Metadata> {
  await connection();
  const { slug, projectId, taskId } = await params;
  const session = await getSession();
  if (!session) return { title: "Task" };
  const access = await getWorkspaceAccess(session.user.id, slug);
  if (!access) return { title: "Task" };
  const loaded = await getTask(taskId);
  if (!loaded || loaded.workspace.id !== access.workspace.id || loaded.project.id !== projectId) {
    return { title: "Task" };
  }
  return {
    title: loaded.detail.title,
    description: loaded.detail.description ?? `${loaded.project.key}-${loaded.detail.number}`,
  };
}

export default async function TaskPage({
  params,
}: {
  params: Promise<{ slug: string; projectId: string; taskId: string }>;
}) {
  await connection();
  const { slug, projectId, taskId } = await params;
  const session = await getSession();
  if (!session) redirect(signInPath(`/w/${slug}/projects/${projectId}/tasks/${taskId}`));
  const access = await getWorkspaceAccess(session.user.id, slug);
  if (!access) notFound();
  const loaded = await getTask(taskId);
  if (!loaded || loaded.workspace.id !== access.workspace.id || loaded.project.id !== projectId) notFound();

  const [members, labels] = await Promise.all([
    listMembers(access.workspace.id),
    listLabels(access.workspace.id),
  ]);

  return (
    <div className="min-h-0 flex-1 overflow-hidden">
      <div className="border-b border-border px-6 py-3">
        <Link href={`/w/${slug}/projects/${projectId}`} className="text-sm text-muted-foreground hover:text-foreground">
          Back to {loaded.project.name}
        </Link>
      </div>
      <TaskDetailView
        task={loaded.detail}
        projectKey={loaded.project.key}
        members={members.map((member) => ({
          id: member.userId,
          name: member.name,
          email: member.email,
        }))}
        labels={labels}
      />
    </div>
  );
}
