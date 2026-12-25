"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResult } from "@/lib/action-result";
import { PRIORITIES, PRIORITY_LABEL } from "@/lib/domain";

export type NewTask = { title: string; description: string; priority: string };

/** The new task form, without any data access of its own. */
export function NewTaskDialog({ onCreate }: { onCreate: (task: NewTask) => Promise<ActionResult<unknown>> }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>New task</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New task</DialogTitle>
          <DialogDescription>It starts in Backlog. Move it across the board when work begins.</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(form);
            setError(null);
            startTransition(async () => {
              const result = await onCreate({
                title: String(data.get("title") ?? ""),
                description: String(data.get("description") ?? ""),
                priority: String(data.get("priority") ?? "medium"),
              });
              if (!result.ok) {
                setError(result.fieldErrors?.title?.[0] ?? result.error);
                toast.error(result.error);
                return;
              }
              form.reset();
              setOpen(false);
            });
          }}
        >
          <div className="grid gap-1.5">
            <Label htmlFor="task-title">Title</Label>
            <Input id="task-title" name="title" placeholder="Ship onboarding" required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="task-description">Description</Label>
            <Textarea id="task-description" name="description" placeholder="What done looks like" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="task-priority">Priority</Label>
            <select
              id="task-priority"
              name="priority"
              defaultValue="medium"
              className="h-10 rounded-md border border-input bg-card px-3 text-sm"
            >
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {PRIORITY_LABEL[priority]}
                </option>
              ))}
            </select>
          </div>
          {error ? <p className="text-xs text-destructive">{error}</p> : null}
          <Button type="submit" disabled={pending}>
            {pending ? "Creating..." : "Create task"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
