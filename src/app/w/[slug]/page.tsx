import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { CreateProjectDialog } from "@/components/create-project-dialog";
import { getWorkspaceAccess, listProjects } from "@/db/boards";
import { TASK_STATUS_LABEL } from "@/lib/domain";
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
  const session = await getSession();
  if (!session) return { title: "Workspace" };
  const access = await getWorkspaceAccess(session.user.id, slug);
  if (!access) return { title: "Workspace" };
  return {
    title: access.workspace.name,
    description: `Projects in the ${access.workspace.name} workspace.`,
  };
}

export default async function WorkspacePage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const session = await getSession();
  if (!session) redirect(signInPath(`/w/${slug}`));
  const access = await getWorkspaceAccess(session.user.id, slug);
  if (!access) notFound();

  const projects = await listProjects(access.workspace.id);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-6">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Projects</p>
          <h1 className="font-display text-4xl">{access.workspace.name}</h1>
        </div>
        <CreateProjectDialog workspaceSlug={slug} />
      </div>
      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12">
          <h2 className="font-display text-2xl">No projects yet</h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Create a project to get a kanban board with backlog, in progress, in review, and done.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {projects.map((project) => (
            <li key={project.id}>
              <Link
                href={`/w/${slug}/projects/${project.id}`}
                className="block rounded-2xl border border-border bg-card p-4 hover:bg-accent"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-lg font-medium">{project.name}</h2>
                  <span className="font-mono text-xs text-muted-foreground">{project.key}</span>
                </div>
                {project.description ? (
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{project.description}</p>
                ) : null}
                <p className="mt-3 text-xs text-muted-foreground">
                  {project.total} tasks · {project.counts.in_progress} {TASK_STATUS_LABEL.in_progress.toLowerCase()} ·{" "}
                  {project.counts.in_review} in review
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
