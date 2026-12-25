import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";

import { getDb } from "@/db";
import { DEMO_OWNER } from "@/db/demo";
import {
  activity,
  comments,
  labels,
  projects,
  taskLabels,
  tasks,
  user,
  workspaceMembers,
  workspaces,
} from "@/db/schema";
import {
  canTransitionStatus,
  slugify,
  type MemberRole,
  type TaskPriority,
  type TaskStatus,
} from "@/lib/domain";

export class BoardError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BoardError";
  }
}

function newId() {
  return crypto.randomUUID();
}

function isUniqueViolation(error: unknown) {
  const seen = new Set<unknown>();
  let current: unknown = error;
  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    if ("code" in current && (current as { code?: string }).code === "23505") return true;
    current = "cause" in current ? (current as { cause?: unknown }).cause : undefined;
  }
  return false;
}

export async function listMemberships(userId: string) {
  const db = getDb();
  return db
    .select({
      role: workspaceMembers.role,
      workspaceId: workspaces.id,
      name: workspaces.name,
      slug: workspaces.slug,
    })
    .from(workspaceMembers)
    .innerJoin(workspaces, eq(workspaceMembers.workspaceId, workspaces.id))
    .where(eq(workspaceMembers.userId, userId))
    .orderBy(asc(workspaces.name));
}

export async function getWorkspaceAccess(userId: string, slug: string) {
  const db = getDb();
  const rows = await db
    .select({
      role: workspaceMembers.role,
      workspace: workspaces,
    })
    .from(workspaceMembers)
    .innerJoin(workspaces, eq(workspaceMembers.workspaceId, workspaces.id))
    .where(and(eq(workspaceMembers.userId, userId), eq(workspaces.slug, slug)))
    .limit(1);
  return rows[0] ?? null;
}

async function uniqueSlug(name: string) {
  const db = getDb();
  const root = slugify(name) || "workspace";
  const stem = root.slice(0, 44);
  let candidate = root;
  for (let attempt = 2; attempt < 50; attempt += 1) {
    const existing = await db
      .select({ id: workspaces.id })
      .from(workspaces)
      .where(eq(workspaces.slug, candidate))
      .limit(1);
    if (!existing[0]) return candidate;
    candidate = `${stem}-${attempt}`;
  }
  return `${stem}-${newId().slice(0, 8)}`;
}

export async function createWorkspace(userId: string, name: string) {
  const db = getDb();
  const slug = await uniqueSlug(name);
  const id = newId();
  try {
    await db.transaction(async (tx) => {
      await tx.insert(workspaces).values({ id, name, slug });
      await tx.insert(workspaceMembers).values({
        id: newId(),
        workspaceId: id,
        userId,
        role: "owner",
      });
      await tx.insert(activity).values({
        id: newId(),
        workspaceId: id,
        actorId: userId,
        type: "workspace.created",
        summary: `Created the ${name} workspace`,
      });
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new BoardError("A workspace with that name already exists. Try another name.");
    }
    throw error;
  }
  return { id, slug };
}

export async function listProjects(workspaceId: string) {
  const db = getDb();
  const projectRows = await db
    .select()
    .from(projects)
    .where(eq(projects.workspaceId, workspaceId))
    .orderBy(asc(projects.name));

  if (projectRows.length === 0) return [];

  const counts = await db
    .select({
      projectId: tasks.projectId,
      status: tasks.status,
      count: sql<number>`count(*)::int`,
    })
    .from(tasks)
    .where(
      inArray(
        tasks.projectId,
        projectRows.map((project) => project.id),
      ),
    )
    .groupBy(tasks.projectId, tasks.status);

  return projectRows.map((project) => {
    const byStatus = {
      backlog: 0,
      in_progress: 0,
      in_review: 0,
      done: 0,
    };
    for (const row of counts) {
      if (row.projectId === project.id) byStatus[row.status] = Number(row.count);
    }
    const total = byStatus.backlog + byStatus.in_progress + byStatus.in_review + byStatus.done;
    return { ...project, counts: byStatus, total };
  });
}

export async function createProject(input: {
  workspaceId: string;
  actorId: string;
  name: string;
  key: string;
  description: string | null;
}) {
  const db = getDb();
  const id = newId();
  const key = input.key.toUpperCase();
  try {
    await db.transaction(async (tx) => {
      await tx.insert(projects).values({
        id,
        workspaceId: input.workspaceId,
        name: input.name,
        key,
        description: input.description,
      });
      await tx.insert(activity).values({
        id: newId(),
        workspaceId: input.workspaceId,
        actorId: input.actorId,
        projectId: id,
        type: "project.created",
        summary: `Created project ${input.name}`,
      });
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new BoardError("That project key is already used in this workspace.");
    }
    throw error;
  }
  return { id, key };
}

export async function getProject(workspaceId: string, projectId: string) {
  const db = getDb();
  const rows = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.workspaceId, workspaceId)))
    .limit(1);
  return rows[0] ?? null;
}

export type Person = {
  id: string;
  name: string;
  email: string;
};

export type LabelChip = {
  id: string;
  name: string;
  color: string;
};

export type TaskCard = {
  id: string;
  number: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  position: number;
  assignee: Person | null;
  labels: LabelChip[];
  createdAt: string;
  updatedAt: string;
};

function person(id: string | null, name: string | null, email: string | null): Person | null {
  if (!id || !name || !email) return null;
  return { id, name, email };
}

export async function listTasks(projectId: string): Promise<TaskCard[]> {
  const db = getDb();
  const taskRows = await db
    .select({
      id: tasks.id,
      number: tasks.number,
      title: tasks.title,
      description: tasks.description,
      status: tasks.status,
      priority: tasks.priority,
      position: tasks.position,
      createdAt: tasks.createdAt,
      updatedAt: tasks.updatedAt,
      assigneeId: user.id,
      assigneeName: user.name,
      assigneeEmail: user.email,
    })
    .from(tasks)
    .leftJoin(user, eq(tasks.assigneeId, user.id))
    .where(eq(tasks.projectId, projectId))
    .orderBy(asc(tasks.position), asc(tasks.number));

  const labelRows =
    taskRows.length === 0
      ? []
      : await db
          .select({
            taskId: taskLabels.taskId,
            id: labels.id,
            name: labels.name,
            color: labels.color,
          })
          .from(taskLabels)
          .innerJoin(labels, eq(taskLabels.labelId, labels.id))
          .where(
            inArray(
              taskLabels.taskId,
              taskRows.map((task) => task.id),
            ),
          );

  return taskRows.map((task) => ({
    id: task.id,
    number: task.number,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    position: task.position,
    assignee: person(task.assigneeId, task.assigneeName, task.assigneeEmail),
    labels: labelRows
      .filter((label) => label.taskId === task.id)
      .map(({ id, name, color }) => ({ id, name, color })),
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  }));
}

export type CommentItem = {
  id: string;
  body: string;
  createdAt: string;
  author: Person | null;
};

export type TaskDetail = TaskCard & {
  projectId: string;
  comments: CommentItem[];
};

export async function getTask(taskId: string) {
  const db = getDb();
  const rows = await db
    .select({
      task: tasks,
      project: projects,
      workspace: workspaces,
      assigneeId: user.id,
      assigneeName: user.name,
      assigneeEmail: user.email,
    })
    .from(tasks)
    .innerJoin(projects, eq(tasks.projectId, projects.id))
    .innerJoin(workspaces, eq(projects.workspaceId, workspaces.id))
    .leftJoin(user, eq(tasks.assigneeId, user.id))
    .where(eq(tasks.id, taskId))
    .limit(1);
  const row = rows[0];
  if (!row) return null;

  const [labelRows, commentRows] = await Promise.all([
    db
      .select({ id: labels.id, name: labels.name, color: labels.color })
      .from(taskLabels)
      .innerJoin(labels, eq(taskLabels.labelId, labels.id))
      .where(eq(taskLabels.taskId, taskId)),
    db
      .select({
        id: comments.id,
        body: comments.body,
        createdAt: comments.createdAt,
        authorId: user.id,
        authorName: user.name,
        authorEmail: user.email,
      })
      .from(comments)
      .leftJoin(user, eq(comments.authorId, user.id))
      .where(eq(comments.taskId, taskId))
      .orderBy(asc(comments.createdAt)),
  ]);

  const detail: TaskDetail = {
    id: row.task.id,
    projectId: row.project.id,
    number: row.task.number,
    title: row.task.title,
    description: row.task.description,
    status: row.task.status,
    priority: row.task.priority,
    position: row.task.position,
    assignee: person(row.assigneeId, row.assigneeName, row.assigneeEmail),
    labels: labelRows,
    createdAt: row.task.createdAt.toISOString(),
    updatedAt: row.task.updatedAt.toISOString(),
    comments: commentRows.map((comment) => ({
      id: comment.id,
      body: comment.body,
      createdAt: comment.createdAt.toISOString(),
      author: person(comment.authorId, comment.authorName, comment.authorEmail),
    })),
  };

  return { detail, project: row.project, workspace: row.workspace };
}

async function assertAssignee(workspaceId: string, assigneeId: string | null) {
  if (!assigneeId) return;
  const db = getDb();
  const rows = await db
    .select({ id: workspaceMembers.id })
    .from(workspaceMembers)
    .where(and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.userId, assigneeId)))
    .limit(1);
  if (!rows[0]) throw new BoardError("Assignee must be a member of this workspace.");
}

async function assertLabels(workspaceId: string, labelIds: string[]) {
  if (labelIds.length === 0) return;
  const db = getDb();
  const rows = await db
    .select({ id: labels.id })
    .from(labels)
    .where(and(eq(labels.workspaceId, workspaceId), inArray(labels.id, labelIds)));
  if (rows.length !== new Set(labelIds).size) {
    throw new BoardError("One of those labels is not in this workspace.");
  }
}

export async function createTask(input: {
  projectId: string;
  actorId: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
}) {
  const db = getDb();
  const project = await db
    .select({
      id: projects.id,
      key: projects.key,
      workspaceId: projects.workspaceId,
    })
    .from(projects)
    .where(eq(projects.id, input.projectId))
    .limit(1);
  const found = project[0];
  if (!found) throw new BoardError("That project no longer exists.");

  const id = newId();
  await db.transaction(async (tx) => {
    const numbered = await tx
      .select({ maxNumber: sql<number>`coalesce(max(${tasks.number}), 0)` })
      .from(tasks)
      .where(eq(tasks.projectId, found.id));
    const number = Number(numbered[0]?.maxNumber ?? 0) + 1;
    const positioned = await tx
      .select({ maxPosition: sql<number>`coalesce(max(${tasks.position}), 0)` })
      .from(tasks)
      .where(and(eq(tasks.projectId, found.id), eq(tasks.status, input.status)));
    const position = Number(positioned[0]?.maxPosition ?? 0) + 1;
    await tx.insert(tasks).values({
      id,
      projectId: found.id,
      number,
      title: input.title,
      description: input.description,
      priority: input.priority,
      status: input.status,
      createdById: input.actorId,
      position,
    });
    await tx.insert(activity).values({
      id: newId(),
      workspaceId: found.workspaceId,
      actorId: input.actorId,
      projectId: found.id,
      taskId: id,
      type: "task.created",
      summary: `Created ${found.key}-${number} ${input.title}`,
    });
  });
  return { id };
}

export async function moveTask(input: { taskId: string; actorId: string; status: TaskStatus }) {
  const loaded = await getTask(input.taskId);
  if (!loaded) throw new BoardError("That task no longer exists.");
  if (loaded.detail.status === input.status) return loaded;
  if (!canTransitionStatus(loaded.detail.status, input.status)) {
    throw new BoardError("That status change is not allowed.");
  }

  const db = getDb();
  await db.transaction(async (tx) => {
    const positioned = await tx
      .select({ maxPosition: sql<number>`coalesce(max(${tasks.position}), 0)` })
      .from(tasks)
      .where(and(eq(tasks.projectId, loaded.project.id), eq(tasks.status, input.status)));
    await tx
      .update(tasks)
      .set({
        status: input.status,
        position: Number(positioned[0]?.maxPosition ?? 0) + 1,
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, input.taskId));
    await tx.insert(activity).values({
      id: newId(),
      workspaceId: loaded.workspace.id,
      actorId: input.actorId,
      projectId: loaded.project.id,
      taskId: input.taskId,
      type: "task.status_changed",
      summary: `Moved ${loaded.project.key}-${loaded.detail.number} to ${input.status.replaceAll("_", " ")}`,
    });
  });
  return getTask(input.taskId);
}

export async function updateTask(input: {
  taskId: string;
  actorId: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  assigneeId: string | null;
  labelIds: string[];
}) {
  const loaded = await getTask(input.taskId);
  if (!loaded) throw new BoardError("That task no longer exists.");
  await assertAssignee(loaded.workspace.id, input.assigneeId);
  await assertLabels(loaded.workspace.id, input.labelIds);

  const db = getDb();
  await db.transaction(async (tx) => {
    await tx
      .update(tasks)
      .set({
        title: input.title,
        description: input.description,
        priority: input.priority,
        assigneeId: input.assigneeId,
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, input.taskId));
    await tx.delete(taskLabels).where(eq(taskLabels.taskId, input.taskId));
    if (input.labelIds.length > 0) {
      await tx.insert(taskLabels).values(
        input.labelIds.map((labelId) => ({
          taskId: input.taskId,
          labelId,
        })),
      );
    }
    await tx.insert(activity).values({
      id: newId(),
      workspaceId: loaded.workspace.id,
      actorId: input.actorId,
      projectId: loaded.project.id,
      taskId: input.taskId,
      type: "task.updated",
      summary: `Updated ${loaded.project.key}-${loaded.detail.number} ${input.title}`,
    });
  });
  return getTask(input.taskId);
}

export async function addComment(input: { taskId: string; actorId: string; body: string }) {
  const loaded = await getTask(input.taskId);
  if (!loaded) throw new BoardError("That task no longer exists.");
  const db = getDb();
  const id = newId();
  await db.transaction(async (tx) => {
    await tx.insert(comments).values({
      id,
      taskId: input.taskId,
      authorId: input.actorId,
      body: input.body,
    });
    await tx.insert(activity).values({
      id: newId(),
      workspaceId: loaded.workspace.id,
      actorId: input.actorId,
      projectId: loaded.project.id,
      taskId: input.taskId,
      type: "comment.created",
      summary: `Commented on ${loaded.project.key}-${loaded.detail.number}`,
    });
  });
  return { id };
}

export async function listMembers(workspaceId: string) {
  const db = getDb();
  return db
    .select({
      id: workspaceMembers.id,
      role: workspaceMembers.role,
      userId: user.id,
      name: user.name,
      email: user.email,
      createdAt: workspaceMembers.createdAt,
    })
    .from(workspaceMembers)
    .innerJoin(user, eq(workspaceMembers.userId, user.id))
    .where(eq(workspaceMembers.workspaceId, workspaceId))
    .orderBy(asc(user.name));
}

export async function addMember(input: {
  workspaceId: string;
  actorId: string;
  email: string;
  role?: MemberRole;
}) {
  const db = getDb();
  const found = await db
    .select({ id: user.id, name: user.name })
    .from(user)
    .where(sql`lower(${user.email}) = ${input.email.toLowerCase()}`)
    .limit(1);
  const member = found[0];
  if (!member) throw new BoardError("No account uses that email yet.");

  const existing = await db
    .select({ id: workspaceMembers.id })
    .from(workspaceMembers)
    .where(and(eq(workspaceMembers.workspaceId, input.workspaceId), eq(workspaceMembers.userId, member.id)))
    .limit(1);
  if (existing[0]) throw new BoardError("That person is already in the workspace.");

  await db.transaction(async (tx) => {
    await tx.insert(workspaceMembers).values({
      id: newId(),
      workspaceId: input.workspaceId,
      userId: member.id,
      role: input.role ?? "member",
    });
    await tx.insert(activity).values({
      id: newId(),
      workspaceId: input.workspaceId,
      actorId: input.actorId,
      type: "member.joined",
      summary: `Added ${member.name} to the workspace`,
    });
  });
  return { userId: member.id };
}

export async function listLabels(workspaceId: string) {
  const db = getDb();
  return db
    .select({ id: labels.id, name: labels.name, color: labels.color })
    .from(labels)
    .where(eq(labels.workspaceId, workspaceId))
    .orderBy(asc(labels.name));
}

export async function listActivity(workspaceId: string) {
  const db = getDb();
  const rows = await db
    .select({
      id: activity.id,
      type: activity.type,
      summary: activity.summary,
      createdAt: activity.createdAt,
      projectId: activity.projectId,
      taskId: activity.taskId,
      actorName: user.name,
    })
    .from(activity)
    .leftJoin(user, eq(activity.actorId, user.id))
    .where(eq(activity.workspaceId, workspaceId))
    .orderBy(desc(activity.createdAt))
    .limit(80);
  return rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
  }));
}

/** Whether `npm run db:seed` has created the demo owner in this database. */
export async function hasDemoOwner() {
  const rows = await getDb()
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, DEMO_OWNER.email))
    .limit(1);
  return rows.length > 0;
}
