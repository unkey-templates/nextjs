import { config } from "dotenv";

config({ path: ".env" });

async function main() {
  const { hashPassword } = await import("better-auth/crypto");
  const { and, eq } = await import("drizzle-orm");
  const { getDb } = await import("./index");
  const { account, activity, labels, projects, taskLabels, tasks, user, workspaceMembers, workspaces, comments } =
    await import("./schema");
  const { DEMO_PASSWORD, DEMO_USERS, DEMO_WORKSPACE } = await import("./demo");
  const { DEMO_ACTIVITY, DEMO_LABELS, DEMO_PROJECTS, DEMO_TASKS } = await import("./demo-board");

  const db = getDb();
  const now = new Date();
  const minutesAgo = (minutes: number) => new Date(now.getTime() - minutes * 60_000);

  async function ensureUser(person: { name: string; email: string }) {
    const existing = await db.select().from(user).where(eq(user.email, person.email)).limit(1);
    if (existing[0]) return existing[0];
    const id = crypto.randomUUID();
    await db.insert(user).values({
      id,
      name: person.name,
      email: person.email,
      emailVerified: true,
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(account).values({
      id: crypto.randomUUID(),
      accountId: id,
      providerId: "credential",
      userId: id,
      password: await hashPassword(DEMO_PASSWORD),
      createdAt: now,
      updatedAt: now,
    });
    const created = await db.select().from(user).where(eq(user.id, id)).limit(1);
    if (!created[0]) throw new Error(`Could not create ${person.email}`);
    return created[0];
  }

  const people = new Map<string, { id: string; name: string; email: string }>();
  for (const person of DEMO_USERS) {
    const row = await ensureUser(person);
    people.set(person.email, row);
  }

  const owner = people.get(DEMO_USERS[0]!.email);
  if (!owner) throw new Error("Missing demo owner");

  let workspace = (
    await db.select().from(workspaces).where(eq(workspaces.slug, DEMO_WORKSPACE.slug)).limit(1)
  )[0];

  if (!workspace) {
    const id = crypto.randomUUID();
    await db.insert(workspaces).values({
      id,
      name: DEMO_WORKSPACE.name,
      slug: DEMO_WORKSPACE.slug,
    });
    workspace = (await db.select().from(workspaces).where(eq(workspaces.id, id)).limit(1))[0];
  }
  if (!workspace) throw new Error("Missing demo workspace");

  for (const person of DEMO_USERS) {
    const row = people.get(person.email);
    if (!row) continue;
    const existing = await db
      .select({ id: workspaceMembers.id })
      .from(workspaceMembers)
      .where(and(eq(workspaceMembers.workspaceId, workspace.id), eq(workspaceMembers.userId, row.id)))
      .limit(1);
    if (existing[0]) continue;
    await db.insert(workspaceMembers).values({
      id: crypto.randomUUID(),
      workspaceId: workspace.id,
      userId: row.id,
      role: person.role,
    });
  }

  await db.delete(activity).where(eq(activity.workspaceId, workspace.id));
  await db.delete(projects).where(eq(projects.workspaceId, workspace.id));
  await db.delete(labels).where(eq(labels.workspaceId, workspace.id));

  function personId(email: string) {
    const row = people.get(email);
    if (!row) throw new Error(`Missing demo member ${email}`);
    return row.id;
  }

  const labelIds = new Map<string, string>();
  for (const label of DEMO_LABELS) {
    const id = crypto.randomUUID();
    labelIds.set(label.name, id);
    await db.insert(labels).values({ id, workspaceId: workspace.id, name: label.name, color: label.color });
  }

  const projectIds = new Map<string, string>();
  for (const project of DEMO_PROJECTS) {
    const id = crypto.randomUUID();
    projectIds.set(project.key, id);
    await db.insert(projects).values({ id, workspaceId: workspace.id, ...project });
  }

  for (const [index, task] of DEMO_TASKS.entries()) {
    const id = crypto.randomUUID();
    await db.insert(tasks).values({
      id,
      projectId: projectIds.get(task.project)!,
      number: task.number,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      assigneeId: task.assignee ? personId(task.assignee) : null,
      createdById: owner.id,
      position: index + 1,
    });
    await db.insert(taskLabels).values(
      task.labels.map((name) => ({
        taskId: id,
        labelId: labelIds.get(name)!,
      })),
    );
    for (const comment of task.comments ?? []) {
      await db.insert(comments).values({
        id: crypto.randomUUID(),
        taskId: id,
        authorId: personId(comment.author),
        body: comment.body,
        createdAt: minutesAgo(comment.minutesAgo),
      });
    }
  }

  for (const entry of DEMO_ACTIVITY) {
    await db.insert(activity).values({
      id: crypto.randomUUID(),
      workspaceId: workspace.id,
      actorId: personId(entry.actor),
      type: entry.type,
      summary: entry.summary,
      createdAt: minutesAgo(entry.minutesAgo),
    });
  }

  console.log(`Seeded ${DEMO_WORKSPACE.slug} for ${owner.email}`);
}

main()
  .then(async () => {
    const { closeDb } = await import("./index");
    await closeDb();
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
