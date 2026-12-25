"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Timestamp } from "@/components/timestamp";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CommentItem, LabelChip, Person, TaskDetail } from "@/db/boards";
import type { ActionResult } from "@/lib/action-result";
import { PRIORITIES, PRIORITY_LABEL, TASK_STATUSES, TASK_STATUS_LABEL, type TaskStatus } from "@/lib/domain";
import { initials } from "@/lib/utils";

export type TaskEdit = {
  title: string;
  description: string;
  priority: TaskDetail["priority"];
  assigneeId: string;
  labelIds: string[];
};

export type TaskHandlers = {
  onSave: (edit: TaskEdit) => Promise<ActionResult<unknown>>;
  onStatusChange: (status: TaskStatus) => Promise<ActionResult<unknown>>;
  onComment: (body: string) => Promise<ActionResult<unknown>>;
};

/** Task fields and comments, without any data access of its own. */
export function TaskDetailForm({
  task,
  projectKey,
  members,
  labels,
  fullPageHref,
  onSave,
  onStatusChange,
  onComment,
}: {
  task: TaskDetail;
  projectKey: string;
  members: Person[];
  labels: LabelChip[];
  fullPageHref?: string;
} & TaskHandlers) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [priority, setPriority] = useState(task.priority);
  const [assigneeId, setAssigneeId] = useState(task.assignee?.id ?? "");
  const [selectedLabels, setSelectedLabels] = useState(task.labels.map((label) => label.id));
  const [comment, setComment] = useState("");
  const [pending, startTransition] = useTransition();
  const [commentPending, startComment] = useTransition();

  function save() {
    startTransition(async () => {
      const result = await onSave({ title, description, priority, assigneeId, labelIds: selectedLabels });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Task saved");
    });
  }

  function changeStatus(status: TaskStatus) {
    startTransition(async () => {
      const result = await onStatusChange(status);
      if (!result.ok) toast.error(result.error);
    });
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-6 py-5 pr-12">
        <p className="font-mono text-xs text-muted-foreground">
          {projectKey}-{task.number}
        </p>
        <Input
          aria-label="Title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="mt-2 border-transparent bg-transparent px-0 font-display text-2xl shadow-none focus-visible:ring-0"
        />
        {fullPageHref ? (
          <Link href={fullPageHref} className="text-xs text-primary hover:underline">
            Open full page
          </Link>
        ) : null}
      </div>
      <div className="grid gap-4 overflow-y-auto px-6 py-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor={`status-${task.id}`}>Status</Label>
            <select
              id={`status-${task.id}`}
              aria-label="Status"
              value={task.status}
              onChange={(event) => changeStatus(event.target.value as TaskStatus)}
              className="h-10 rounded-md border border-input bg-card px-3 text-sm"
            >
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {TASK_STATUS_LABEL[status]}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor={`priority-${task.id}`}>Priority</Label>
            <select
              id={`priority-${task.id}`}
              aria-label="Priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value as TaskDetail["priority"])}
              className="h-10 rounded-md border border-input bg-card px-3 text-sm"
            >
              {PRIORITIES.map((item) => (
                <option key={item} value={item}>
                  {PRIORITY_LABEL[item]}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor={`assignee-${task.id}`}>Assignee</Label>
            <select
              id={`assignee-${task.id}`}
              aria-label="Assignee"
              value={assigneeId}
              onChange={(event) => setAssigneeId(event.target.value)}
              className="h-10 rounded-md border border-input bg-card px-3 text-sm"
            >
              <option value="">Unassigned</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={`description-${task.id}`}>Description</Label>
          <Textarea
            id={`description-${task.id}`}
            aria-label="Description"
            className="field-sizing-content"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add context for the next person who picks this up"
          />
        </div>
        <div className="grid gap-2">
          <p className="text-sm font-medium">Labels</p>
          <div className="flex flex-wrap gap-2">
            {labels.length === 0 ? <p className="text-sm text-muted-foreground">No labels in this workspace.</p> : null}
            {labels.map((label) => {
              const active = selectedLabels.includes(label.id);
              return (
                <button
                  key={label.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setSelectedLabels((current) =>
                      current.includes(label.id)
                        ? current.filter((id) => id !== label.id)
                        : [...current, label.id],
                    )
                  }
                  className="rounded-full"
                >
                  <Badge
                    className="border-transparent text-white"
                    style={{ backgroundColor: label.color, opacity: active ? 1 : 0.45 }}
                  >
                    {label.name}
                  </Badge>
                </button>
              );
            })}
          </div>
        </div>
        <Button type="button" onClick={save} disabled={pending} className="justify-self-start">
          {pending ? "Saving..." : "Save changes"}
        </Button>
        <section className="grid gap-3 border-t border-border pt-4">
          <h2 className="text-sm font-medium">Comments</h2>
          <ul className="grid gap-3">
            {task.comments.map((item) => (
              <CommentRow key={item.id} comment={item} />
            ))}
            {task.comments.length === 0 ? (
              <li className="text-sm text-muted-foreground">No comments yet.</li>
            ) : null}
          </ul>
          <form
            className="grid gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const body = comment;
              startComment(async () => {
                const result = await onComment(body);
                if (!result.ok) {
                  toast.error(result.error);
                  return;
                }
                setComment("");
              });
            }}
          >
            <Label htmlFor={`comment-${task.id}`}>Comment</Label>
            <Textarea
              id={`comment-${task.id}`}
              aria-label="Comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Leave a note for the assignee"
            />
            <Button type="submit" variant="secondary" disabled={commentPending} className="justify-self-start">
              {commentPending ? "Adding..." : "Add comment"}
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
}

function CommentRow({ comment }: { comment: CommentItem }) {
  return (
    <li className="flex gap-2">
      <Avatar>
        <AvatarFallback>{initials(comment.author?.name ?? "Someone")}</AvatarFallback>
      </Avatar>
      <div>
        <p className="text-sm">
          <span className="font-medium">{comment.author?.name ?? "Former member"}</span>
          <span className="ml-2 text-xs text-muted-foreground">
            <Timestamp value={comment.createdAt} />
          </span>
        </p>
        <p className="text-sm text-foreground/90">{comment.body}</p>
      </div>
    </li>
  );
}
