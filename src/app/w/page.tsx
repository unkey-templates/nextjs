import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";

import { CreateWorkspaceForm } from "@/components/create-workspace-form";
import { Logo } from "@/components/logo";
import { listMemberships } from "@/db/boards";
import { getSession } from "@/lib/session";
import { signInPath } from "@/lib/utils";

export const instant = false;

export const metadata: Metadata = {
  title: "Workspaces",
  description: "Choose a workspace or create one.",
};

export default async function WorkspacesPage() {
  await connection();
  const session = await getSession();
  if (!session) redirect(signInPath("/w"));

  const memberships = await listMemberships(session.user.id);
  if (memberships.length === 1 && memberships[0]) {
    redirect(`/w/${memberships[0].slug}`);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center px-6 py-16">
      <Logo />
      <h1 className="mt-8 font-display text-4xl">Your workspaces</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Pick a team space, or create one if you are starting fresh.
      </p>
      {memberships.length > 0 ? (
        <ul className="mt-6 grid gap-2">
          {memberships.map((membership) => (
            <li key={membership.workspaceId}>
              <Link
                href={`/w/${membership.slug}`}
                className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 hover:bg-accent"
              >
                <span className="font-medium">{membership.name}</span>
                <span className="text-xs capitalize text-muted-foreground">{membership.role}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-sm text-muted-foreground">You are not in a workspace yet.</p>
      )}
      <div className="mt-8 rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 font-medium">Create a workspace</h2>
        <CreateWorkspaceForm />
      </div>
    </main>
  );
}
