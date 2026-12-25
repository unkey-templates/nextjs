"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { BoardColumns } from "@/components/board-columns";
import { TaskDetailView } from "@/components/task-detail";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import type { LabelChip, Person, TaskCard, TaskDetail } from "@/db/boards";
import { moveTaskAction } from "@/lib/actions/tasks";
import type { TaskStatus } from "@/lib/domain";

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
  const [, startTransition] = useTransition();

  function move(taskId: string, status: TaskStatus) {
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
      <BoardColumns
        tasks={tasks}
        projectKey={projectKey}
        onMove={move}
        cardHref={(task) => `/w/${workspaceSlug}/projects/${projectId}?task=${task.id}`}
      />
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
