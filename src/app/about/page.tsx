import Link from "next/link";

import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { DEMO_TASKS } from "@/db/demo-board";
import { TASK_STATUSES, TASK_STATUS_LABEL } from "@/lib/domain";

const preview = TASK_STATUSES.map((status) => ({
  name: TASK_STATUS_LABEL[status],
  cards: DEMO_TASKS.filter((task) => task.project === "PLT" && task.status === status)
    .slice(0, 2)
    .map((task) => task.title),
}));

export const metadata = {
  title: "About",
  description:
    "Boards is a team project and issue tracker. Create a workspace, run projects on a kanban board, and keep an activity feed of what changed.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="ghost" asChild>
            <Link href="/sign-in">Sign in</Link>
          </Button>
          <Button asChild>
            <Link href="/sign-up">Get started</Link>
          </Button>
        </div>
      </header>
      <main className="mx-auto grid w-full max-w-6xl gap-14 px-6 pb-20 pt-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <section>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Team issue tracking</p>
          <h1 className="mt-4 max-w-xl font-display text-5xl leading-[1.05] sm:text-6xl">
            Keep the work, the status, and the conversation on one board.
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">
            Boards gives a team a workspace, projects inside it, a kanban with backlog through done, and an
            activity feed of who moved what. Task details hold priority, assignee, labels, and comments.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link href="/demo">Try live demo</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/sign-up">Create a workspace</Link>
            </Button>
          </div>
        </section>
        <Link
          href="/demo"
          aria-label="Open the live demo board"
          className="block rounded-2xl border border-border bg-sidebar p-3 shadow-[0_24px_60px_-36px_rgba(60,32,16,0.45)] transition hover:-translate-y-0.5"
        >
          <div className="mb-3 flex items-center justify-between px-2">
            <div>
              <p className="font-mono text-[11px] text-muted-foreground">PLT</p>
              <p className="text-sm font-medium">Platform</p>
            </div>
            <span className="rounded-full bg-card px-2 py-1 text-[11px] text-muted-foreground">Northwind</span>
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {preview.map((column) => (
              <div key={column.name} className="rounded-xl bg-background/80 p-2">
                <p className="px-1 pb-2 text-[11px] font-medium text-muted-foreground">{column.name}</p>
                <div className="grid gap-2">
                  {column.cards.map((card) => (
                    <div key={card} className="rounded-lg border border-border bg-card px-2 py-2 text-[11px] leading-snug">
                      {card}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Link>
      </main>
      <section className="mx-auto grid w-full max-w-6xl gap-4 px-6 pb-20 md:grid-cols-3">
        {[
          {
            title: "Workspaces",
            body: "Start a workspace, switch between the ones you belong to, and invite members as owner or member.",
          },
          {
            title: "Kanban",
            body: "Each project is a board: Backlog, In progress, In review, and Done. Drag a card or change its status.",
          },
          {
            title: "Activity",
            body: "Creates, status moves, comments, and new members land in one feed so the team can see the trail.",
          },
        ].map((feature) => (
          <article key={feature.title} className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-display text-2xl">{feature.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
