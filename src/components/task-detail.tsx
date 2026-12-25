"use client";

import { useRouter } from "next/navigation";

import { TaskDetailForm } from "@/components/task-detail-form";
import type { LabelChip, Person, TaskDetail } from "@/db/boards";
import type { ActionResult } from "@/lib/action-result";
import { addCommentAction } from "@/lib/actions/comments";
import { moveTaskAction, updateTaskAction } from "@/lib/actions/tasks";

export function TaskDetailView(props: {
  task: TaskDetail;
  projectKey: string;
  members: Person[];
  labels: LabelChip[];
  fullPageHref?: string;
}) {
  const router = useRouter();
  const taskId = props.task.id;

  async function refreshed<T>(action: Promise<ActionResult<T>>) {
    const result = await action;
    if (result.ok) router.refresh();
    return result;
  }

  return (
    <TaskDetailForm
      {...props}
      onSave={(edit) => refreshed(updateTaskAction({ taskId, ...edit }))}
      onStatusChange={(status) => refreshed(moveTaskAction({ taskId, status }))}
      onComment={(body) => refreshed(addCommentAction({ taskId, body }))}
    />
  );
}
