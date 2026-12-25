"use client";

import { Activity, RotateCcw, SquareKanban, Users } from "lucide-react";
import Link from "next/link";
import { useReducer, useState } from "react";
import { toast } from "sonner";

import { ActivityFeed } from "@/components/activity-feed";
import { BoardColumns } from "@/components/board-columns";
import { Logo } from "@/components/logo";
import { MemberList } from "@/components/member-list";
import { NewTaskDialog, type NewTask } from "@/components/new-task-dialog";
import { TaskDetailForm } from "@/components/task-detail-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { DEMO_OWNER, DEMO_WORKSPACE } from "@/db/demo";
import { fail, ok } from "@/lib/action-result";
import {
  createDemoState,
  demoLabels,
  demoMembers,
  demoPeople,
  demoProjects,
  demoReducer,
} from "@/lib/demo-state";
import { cn } from "@/lib/utils";
import { commentSchema, createTaskSchema, fieldErrors, updateTaskSchema } from "@/lib/validators";

const timestamp = () => new Date().toISOString();

const views = [
  ...demoProjects.map((project) => ({ id: project.id, label: project.name, icon: SquareKanban })),
  { id: "activity", label: "Activity", icon: Activity },
  { id: "members", label: "Members", icon: Users },
];

export function DemoWorkspace({ now }: { now: string }) {
  const [state, dispatch] = useReducer(demoReducer, now, createDemoState);
  const [view, setView] = useState(demoProjects[0]!.id as string);
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);

  const project = demoProjects.find((item) => item.id === view);
  const openTask = state.tasks.find((task) => task.id === openTaskId);

  async function createTask(projectId: string, input: NewTask) {
    const parsed = createTaskSchema.safeParse({ projectId, ...input });
    if (!parsed.success) return fail("Check the task details.", fieldErrors(parsed.error));
    dispatch({ type: "create", at: timestamp(), ...parsed.data });
    return ok(null);
  }

  const nav = views.map(({ id, label, icon: Icon }) => (
    <button
      key={id}
      type="button"
      aria-current={view === id ? "page" : undefined}
      onClick={() => setView(id)}
      className={cn(
        "flex shrink-0 items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm text-foreground/80 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        view === id && "bg-card font-medium text-foreground shadow-sm",
      )}
    >
      <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
      {label}
    </button>
  ));

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      <aside
        aria-label="Live demo"
        className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 py-1.5 text-xs"
      >
        <p className="flex min-w-0 items-center gap-2">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[#2f6f4e] dark:bg-[#6fb892]" />
          <span className="font-medium">Live demo</span>
          <span className="hidden truncate text-muted-foreground lg:inline">
            Drag a card, open a task, leave a comment. Changes stay in this tab and are not saved.
          </span>
        </p>
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild>
            <Link href="/about">About</Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/sign-in">Sign in</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/sign-up">Create account</Link>
          </Button>
        </div>
      </aside>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <div className="flex shrink-0 flex-col border-b border-border bg-sidebar px-3 py-2 md:w-[220px] md:border-b-0 md:border-r md:py-4">
          <div className="flex items-center justify-between px-1 md:mb-4">
            <Logo className="text-sm" />
            <ThemeToggle />
          </div>
          <div className="hidden rounded-md border border-border bg-card px-2.5 py-2 md:block">
            <p className="truncate text-sm font-medium">{DEMO_WORKSPACE.name}</p>
            <p className="text-xs text-muted-foreground">Demo workspace</p>
          </div>
          <nav aria-label="Workspace" className="mt-2 flex gap-1 overflow-x-auto md:mt-4 md:grid">
            {nav}
          </nav>
          <div className="mt-auto hidden border-t border-border pt-3 md:block">
            <p className="truncate px-1 text-sm font-medium">{DEMO_OWNER.name}</p>
            <p className="truncate px-1 text-xs text-muted-foreground">{DEMO_OWNER.email}</p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mt-2"
              onClick={() => {
                dispatch({ type: "reset", at: timestamp() });
                toast.success("Demo reset");
              }}
            >
              <RotateCcw aria-hidden="true" className="size-3.5" />
              Reset demo
            </Button>
          </div>
        </div>

        <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {project ? (
            <div className="flex min-h-0 flex-1 flex-col px-4 py-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">{DEMO_WORKSPACE.name}</p>
                  <div className="flex items-baseline gap-2">
                    <h1 className="font-display text-3xl">{project.name}</h1>
                    <span className="font-mono text-xs text-muted-foreground">{project.key}</span>
                  </div>
                </div>
                <NewTaskDialog onCreate={(input) => createTask(project.id, input)} />
              </div>
              <BoardColumns
                tasks={state.tasks.filter((task) => task.projectId === project.id)}
                projectKey={project.key}
                onMove={(taskId, status) => dispatch({ type: "move", at: timestamp(), taskId, status })}
                onOpen={setOpenTaskId}
              />
            </div>
          ) : (
            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
              <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                {view === "activity" ? "Activity" : "Members"}
              </p>
              <h1 className="mb-6 font-display text-4xl">{DEMO_WORKSPACE.name}</h1>
              {view === "activity" ? (
                <ActivityFeed entries={state.activity} />
              ) : (
                <MemberList members={demoMembers} />
              )}
            </div>
          )}
        </main>
      </div>

      <Sheet
        open={Boolean(openTask)}
        onOpenChange={(open) => {
          if (!open) setOpenTaskId(null);
        }}
      >
        <SheetContent>
          {openTask ? (
            <>
              <SheetTitle className="sr-only">{openTask.title}</SheetTitle>
              <SheetDescription className="sr-only">Task details, status, and comments.</SheetDescription>
              <TaskDetailForm
                key={openTask.id}
                task={openTask}
                projectKey={openTask.projectId}
                members={demoPeople}
                labels={demoLabels}
                onSave={async (edit) => {
                  const parsed = updateTaskSchema.safeParse({ taskId: openTask.id, ...edit });
                  if (!parsed.success) return fail("Check the task details.", fieldErrors(parsed.error));
                  dispatch({ type: "update", at: timestamp(), ...parsed.data });
                  return ok(null);
                }}
                onStatusChange={async (status) => {
                  dispatch({ type: "move", at: timestamp(), taskId: openTask.id, status });
                  return ok(null);
                }}
                onComment={async (body) => {
                  const parsed = commentSchema.safeParse({ taskId: openTask.id, body });
                  if (!parsed.success) return fail("Write a comment first.", fieldErrors(parsed.error));
                  dispatch({ type: "comment", at: timestamp(), ...parsed.data });
                  return ok(null);
                }}
              />
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
