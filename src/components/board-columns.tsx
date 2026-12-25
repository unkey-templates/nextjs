"use client";

import Link from "next/link";
import { useState } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { TaskCard } from "@/db/boards";
import { PRIORITY_LABEL, TASK_STATUSES, TASK_STATUS_LABEL, type TaskStatus } from "@/lib/domain";
import { cn, initials } from "@/lib/utils";

const priorityTone: Record<TaskCard["priority"], string> = {
  low: "bg-muted-foreground/50",
  medium: "bg-[#3d4f73] dark:bg-[#8ea3cf]",
  high: "bg-[#a37b2c] dark:bg-[#d9ac4f]",
  urgent: "bg-[#9f2d2d] dark:bg-[#e07a72]",
};

const statusTone: Record<TaskStatus, string> = {
  backlog: "border-muted-foreground/60",
  in_progress: "border-[#a37b2c] bg-[#a37b2c]/40 dark:border-[#d9ac4f] dark:bg-[#d9ac4f]/40",
  in_review: "border-[#6d4c7d] bg-[#6d4c7d]/40 dark:border-[#b795c8] dark:bg-[#b795c8]/40",
  done: "border-[#2f6f4e] bg-[#2f6f4e] dark:border-[#6fb892] dark:bg-[#6fb892]",
};

/**
 * The four columns and their cards. It holds no data access, so the workspace
 * board and the public demo share it and only differ in what `onMove` does.
 *
 * Pass `cardHref` to open a task by navigating, or `onOpen` to open it in place.
 */
export function BoardColumns({
  tasks,
  projectKey,
  onMove,
  cardHref,
  onOpen,
}: {
  tasks: TaskCard[];
  projectKey: string;
  onMove: (taskId: string, status: TaskStatus) => void;
  cardHref?: (task: TaskCard) => string;
  onOpen?: (taskId: string) => void;
}) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<TaskStatus | null>(null);

  function endDrag() {
    setDragging(null);
    setDropTarget(null);
  }

  function move(taskId: string, status: TaskStatus) {
    const task = tasks.find((item) => item.id === taskId);
    if (!task || task.status === status) return;
    onMove(taskId, status);
  }

  return (
    <div className="grid min-h-0 flex-1 auto-cols-[minmax(15rem,1fr)] grid-flow-col grid-rows-[minmax(0,1fr)] gap-3 overflow-x-auto">
      {TASK_STATUSES.map((status) => {
        const columnTasks = tasks.filter((task) => task.status === status);
        return (
          <section
            key={status}
            data-testid={`column-${status}`}
            className={cn(
              "flex min-h-0 flex-col rounded-xl bg-secondary/70 ring-inset ring-primary/50",
              dropTarget === status && "ring-2",
            )}
            onDragOver={(event) => {
              event.preventDefault();
              setDropTarget(status);
            }}
            onDrop={(event) => {
              event.preventDefault();
              const taskId = event.dataTransfer.getData("text/task-id");
              if (taskId) move(taskId, status);
              endDrag();
            }}
          >
            <header className="flex items-center justify-between px-3 py-2.5">
              <h2 className="flex items-center gap-2 text-sm font-medium">
                <span aria-hidden="true" className={cn("size-2 rounded-full border-[1.5px]", statusTone[status])} />
                {TASK_STATUS_LABEL[status]}
              </h2>
              <span className="text-xs text-muted-foreground">{columnTasks.length}</span>
            </header>
            <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2">
              {columnTasks.map((task) => (
                <BoardCard
                  key={task.id}
                  task={task}
                  projectKey={projectKey}
                  href={cardHref?.(task)}
                  onOpen={onOpen}
                  dragging={dragging === task.id}
                  onDragStart={setDragging}
                  onDragEnd={endDrag}
                />
              ))}
              {columnTasks.length === 0 ? (
                <p className="px-2 py-6 text-center text-xs text-muted-foreground">Nothing here</p>
              ) : null}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function BoardCard({
  task,
  projectKey,
  href,
  onOpen,
  dragging,
  onDragStart,
  onDragEnd,
}: {
  task: TaskCard;
  projectKey: string;
  href?: string;
  onOpen?: (taskId: string) => void;
  dragging: boolean;
  onDragStart: (taskId: string) => void;
  onDragEnd: () => void;
}) {
  const shared = {
    draggable: true,
    onDragStart: (event: React.DragEvent) => {
      event.dataTransfer.setData("text/task-id", task.id);
      event.dataTransfer.effectAllowed = "move";
      onDragStart(task.id);
    },
    onDragEnd,
    className: cn(
      "block cursor-pointer rounded-lg border border-border bg-card p-3 shadow-sm transition hover:-translate-y-px hover:shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      dragging && "opacity-60",
    ),
  };
  const content = (
    <>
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
    </>
  );

  if (href) {
    return (
      <Link href={href} {...shared}>
        {content}
      </Link>
    );
  }

  // Firefox does not start a drag from a <button>, so this is a div with the
  // button role and keyboard handling.
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen?.(task.id)}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onOpen?.(task.id);
      }}
      {...shared}
    >
      {content}
    </div>
  );
}
