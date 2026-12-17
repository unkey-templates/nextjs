import { z } from "zod";

import { PRIORITIES, TASK_STATUSES } from "@/lib/domain";

const emptyToNull = z
  .string()
  .trim()
  .transform((value) => (value.length === 0 ? null : value));

export const createWorkspaceSchema = z.object({
  name: z.string().trim().min(2, "Use at least 2 characters").max(60),
});

export const createProjectSchema = z.object({
  workspaceSlug: z.string().trim().min(1),
  name: z.string().trim().min(2, "Use at least 2 characters").max(80),
  key: z
    .string()
    .trim()
    .min(2, "Use 2 to 6 letters")
    .max(6, "Use 2 to 6 letters")
    .regex(/^[A-Za-z]+$/, "Use letters only"),
  description: emptyToNull.pipe(z.string().max(2000).nullable()),
});

export const createTaskSchema = z.object({
  projectId: z.string().trim().min(1),
  title: z.string().trim().min(1, "Add a title").max(140),
  description: emptyToNull.pipe(z.string().max(8000).nullable()),
  priority: z.enum(PRIORITIES).default("medium"),
  status: z.enum(TASK_STATUSES).default("backlog"),
});

export const updateTaskSchema = z.object({
  taskId: z.string().trim().min(1),
  title: z.string().trim().min(1, "Add a title").max(140),
  description: emptyToNull.pipe(z.string().max(8000).nullable()),
  priority: z.enum(PRIORITIES),
  assigneeId: z
    .string()
    .trim()
    .transform((value) => (value.length === 0 ? null : value)),
  labelIds: z
    .array(z.string().trim().min(1))
    .max(12)
    .transform((ids) => [...new Set(ids)]),
});

export const moveTaskSchema = z.object({
  taskId: z.string().trim().min(1),
  status: z.enum(TASK_STATUSES),
});

export const commentSchema = z.object({
  taskId: z.string().trim().min(1),
  body: z.string().trim().min(1, "Write a comment").max(4000),
});

export const addMemberSchema = z.object({
  workspaceSlug: z.string().trim().min(1),
  email: z.string().trim().email("Enter a valid email"),
});

export function fieldErrors(error: z.ZodError) {
  const flattened = error.flatten().fieldErrors as Record<string, string[] | undefined>;
  const result: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(flattened)) {
    if (value && value.length > 0) result[key] = value;
  }
  return result;
}
