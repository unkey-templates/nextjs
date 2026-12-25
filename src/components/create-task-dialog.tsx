"use client";

import { useRouter } from "next/navigation";

import { NewTaskDialog } from "@/components/new-task-dialog";
import { createTaskAction } from "@/lib/actions/tasks";

export function CreateTaskDialog({ projectId }: { projectId: string }) {
  const router = useRouter();

  return (
    <NewTaskDialog
      onCreate={async (task) => {
        const result = await createTaskAction({ projectId, ...task });
        if (result.ok) router.refresh();
        return result;
      }}
    />
  );
}
