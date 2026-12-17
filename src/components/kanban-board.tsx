"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { TaskDetailView } from "@/components/task-detail";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import type { LabelChip, Person, TaskCard, TaskDetail } from "@/db/boards";
import { moveTaskAction } from "@/lib/actions/tasks";
import { PRIORITY_LABEL, TASK_STATUSES, TASK_STATUS_LABEL, type TaskStatus } from "@/lib/domain";
import { cn, initials } from "@/lib/utils";

const priorityTone: Record<TaskCard["priority"], string> = {
  low: "bg-muted-foreground/50",
  medium: "bg-[#3d4f73]",
  high: "bg-[#a37b2c]",
  urgent: "bg-[#9f2d2d]",
};

export function KanbanBoard({
  tasks,
  projectKey,
  activeTask,
  members,
  labels,
  workspaceSlug,
  projectId,
}: {
  tasks: TaskCard[];
  projectKey: string;
  activeTask: TaskDetail | null;
  members: Person[];
  labels: LabelChip[];
  workspaceSlug: string;
  projectId: string;
}) {
  const router = useRouter();
  const [dragging, setDragging] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function move(taskId: string, status: TaskStatus) {
    const task = tasks.find((item) => item.id === taskId);
    if (!task || task.status === status) return;
    startTransition(async () => {
      const result = await moveTaskAction({ taskId, status });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <>
      <div className="grid min-h-0 flex-1 grid-cols-4 gap-3">
        {TASK_STATUSES.map((status) => {
          const columnTasks = tasks.filter((task) => task.status === status);
          return (
            <section
              key={status}
              data-testid={`column-${status}`}
              className="flex min-h-0 flex-col rounded-xl bg-secondary/70"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const taskId = event.dataTransfer.getData("text/task-id");
                if (taskId) move(taskId, status);
                setDragging(null);
              }}
            >
              <header className="flex items-center justify-between px-3 py-2.5">
                <h2 className="text-sm font-medium">{TASK_STATUS_LABEL[status]}</h2>
                <span className="text-xs text-muted-foreground">{columnTasks.length}</span>
              </header>
              <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2">
                {columnTasks.map((task) => (
                  <Link
                    key={task.id}
                    href={`/w/${workspaceSlug}/projects/${projectId}?task=${task.id}`}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData("text/task-id", task.id);
                      event.dataTransfer.effectAllowed = "move";
                      setDragging(task.id);
                    }}
                    onDragEnd={() => setDragging(null)}
                    className={cn(
                      "block rounded-lg border border-border bg-card p-3 shadow-sm transition hover:-translate-y-px hover:shadow",
                      dragging === task.id && "opacity-60",
                    )}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {projectKey}-{task.number}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <span className={cn("size-1.5 rounded-full", priorityTone[task.priority])} />
                        {PRIORITY_LABEL[task.priority]}
                      </span>
                    </div>
                    <p className="text-sm font-medium leading-snug">{task.title}</p>
                    {task.labels.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {task.labels.map((label) => (
                          <span
                            key={label.id}
                            className="rounded-full px-1.5 py-0.5 text-[10px] font-medium text-white"
                            style={{ backgroundColor: label.color }}
                          >
                            {label.name}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    {task.assignee ? (
                      <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Avatar className="size-5">
                          <AvatarFallback>{initials(task.assignee.name)}</AvatarFallback>
                        </Avatar>
                        {task.assignee.name}
                      </div>
                    ) : null}
                  </Link>
                ))}
                {columnTasks.length === 0 ? (
                  <p className="px-2 py-6 text-center text-xs text-muted-foreground">Nothing here</p>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>
      <Sheet
        open={Boolean(activeTask)}
        onOpenChange={(open) => {
          if (!open) router.push(`/w/${workspaceSlug}/projects/${projectId}`);
        }}
      >
        <SheetContent>
          {activeTask ? (
            <>
              <SheetTitle className="sr-only">{activeTask.title}</SheetTitle>
              <SheetDescription className="sr-only">Task details, status, and comments.</SheetDescription>
              <TaskDetailView
                key={activeTask.id}
                task={activeTask}
                projectKey={projectKey}
                members={members}
                labels={labels}
                fullPageHref={`/w/${workspaceSlug}/projects/${projectId}/tasks/${activeTask.id}`}
              />
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
