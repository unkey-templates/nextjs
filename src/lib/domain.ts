export const TASK_STATUSES = ["backlog", "in_progress", "in_review", "done"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  backlog: "Backlog",
  in_progress: "In progress",
  in_review: "In review",
  done: "Done",
};

export const PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export type TaskPriority = (typeof PRIORITIES)[number];

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

export const ROLES = ["owner", "member"] as const;
export type MemberRole = (typeof ROLES)[number];

export function isTaskStatus(value: string): value is TaskStatus {
  return (TASK_STATUSES as readonly string[]).includes(value);
}

export function slugify(value: string) {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return slug;
}

export function canManageMembers(role: MemberRole) {
  return role === "owner";
}

export function canEditWorkspace(role: MemberRole) {
  return role === "owner";
}

export function canWriteProject(role: MemberRole) {
  return role === "owner" || role === "member";
}

export function canTransitionStatus(from: TaskStatus, to: TaskStatus) {
  return from !== to && isTaskStatus(to);
}
