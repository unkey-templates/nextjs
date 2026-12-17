import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { CreateTaskDialog } from "@/components/create-task-dialog";
import { KanbanBoard } from "@/components/kanban-board";
import { getProject, getTask, getWorkspaceAccess, listLabels, listMembers, listTasks } from "@/db/boards";
import { getSession } from "@/lib/session";
import { signInPath } from "@/lib/utils";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; projectId: string }>;
}): Promise<Metadata> {
  await connection();
  const { slug, projectId } = await params;
  const session = await getSession();
  if (!session) return { title: "Project" };
  const access = await getWorkspaceAccess(session.user.id, slug);
  if (!access) return { title: "Project" };
  const project = await getProject(access.workspace.id, projectId);
  if (!project) return { title: "Project" };
  return {
    title: project.name,
    description: project.description ?? `${project.name} kanban board in ${access.workspace.name}.`,
  };
}

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; projectId: string }>;
  searchParams: Promise<{ task?: string }>;
}) {
  await connection();
  const { slug, projectId } = await params;
  const { task: taskId } = await searchParams;
  const session = await getSession();
  if (!session) redirect(signInPath(`/w/${slug}/projects/${projectId}`));
  const access = await getWorkspaceAccess(session.user.id, slug);
  if (!access) notFound();
  const project = await getProject(access.workspace.id, projectId);
  if (!project) notFound();

  const [taskRows, members, labels, active] = await Promise.all([
    listTasks(project.id),
    listMembers(access.workspace.id),
    listLabels(access.workspace.id),
    taskId ? getTask(taskId) : Promise.resolve(null),
  ]);

  const activeTask =
    active && active.workspace.id === access.workspace.id && active.project.id === project.id ? active.detail : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col px-4 py-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <Link href={`/w/${slug}`} className="text-xs text-muted-foreground hover:text-foreground">
            {access.workspace.name}
          </Link>
          <div className="flex items-baseline gap-2">
            <h1 className="font-display text-3xl">{project.name}</h1>
            <span className="font-mono text-xs text-muted-foreground">{project.key}</span>
          </div>
        </div>
        <CreateTaskDialog projectId={project.id} />
      </div>
      <KanbanBoard
        tasks={taskRows}
        projectKey={project.key}
        activeTask={activeTask}
        members={members.map((member) => ({
          id: member.userId,
          name: member.name,
          email: member.email,
        }))}
        labels={labels}
        workspaceSlug={slug}
        projectId={project.id}
      />
    </div>
  );
}
