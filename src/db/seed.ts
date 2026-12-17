import { config } from "dotenv";

config({ path: ".env" });

async function main() {
  const { hashPassword } = await import("better-auth/crypto");
  const { and, eq } = await import("drizzle-orm");
  const { getDb } = await import("./index");
  const { account, activity, labels, projects, taskLabels, tasks, user, workspaceMembers, workspaces, comments } =
    await import("./schema");
  const { DEMO_PASSWORD, DEMO_USERS, DEMO_WORKSPACE } = await import("./demo");

  const db = getDb();
  const now = new Date();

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

  const labelDefs = [
    { name: "Bug", color: "#9f2d2d" },
    { name: "Feature", color: "#2f6f4e" },
    { name: "Design", color: "#6d4c7d" },
    { name: "Docs", color: "#3d4f73" },
  ];
  const labelIds = new Map<string, string>();
  for (const label of labelDefs) {
    const id = crypto.randomUUID();
    labelIds.set(label.name, id);
    await db.insert(labels).values({ id, workspaceId: workspace.id, name: label.name, color: label.color });
  }

  const jordan = people.get("jordan@northwind.dev");
  const sam = people.get("sam@northwind.dev");
  if (!jordan || !sam) throw new Error("Missing demo members");

  const platformId = crypto.randomUUID();
  const websiteId = crypto.randomUUID();
  await db.insert(projects).values([
    {
      id: platformId,
      workspaceId: workspace.id,
      name: "Platform",
      key: "PLT",
      description: "The product surface the team ships every week.",
    },
    {
      id: websiteId,
      workspaceId: workspace.id,
      name: "Website",
      key: "WEB",
      description: "Marketing pages and the public story.",
    },
  ]);

  type SeedTask = {
    id: string;
    projectId: string;
    number: number;
    title: string;
    description: string;
    status: "backlog" | "in_progress" | "in_review" | "done";
    priority: "low" | "medium" | "high" | "urgent";
    assigneeId: string | null;
    position: number;
    labels: string[];
    comments?: { authorId: string; body: string }[];
  };

  const seedTasks: SeedTask[] = [
    {
      id: crypto.randomUUID(),
      projectId: platformId,
      number: 1,
      title: "Write the rollout note",
      description: "Explain the workspace switch and what reviewers should look for.",
      status: "backlog",
      priority: "medium",
      assigneeId: null,
      position: 1,
      labels: ["Docs"],
    },
    {
      id: crypto.randomUUID(),
      projectId: platformId,
      number: 2,
      title: "Collect billing edge cases",
      description: "List the invoices that failed to attach a receipt last month.",
      status: "backlog",
      priority: "high",
      assigneeId: sam.id,
      position: 2,
      labels: ["Bug"],
    },
    {
      id: crypto.randomUUID(),
      projectId: platformId,
      number: 3,
      title: "Workspace switcher polish",
      description: "Tighten the menu spacing and keep the current workspace obvious.",
      status: "in_progress",
      priority: "high",
      assigneeId: owner.id,
      position: 1,
      labels: ["Design"],
      comments: [
        { authorId: jordan.id, body: "The current name should stay visible when the menu is closed." },
      ],
    },
    {
      id: crypto.randomUUID(),
      projectId: platformId,
      number: 4,
      title: "Keyboard path in the task drawer",
      description: "Status, assignee, and comment should be reachable without a pointer.",
      status: "in_progress",
      priority: "medium",
      assigneeId: jordan.id,
      position: 2,
      labels: ["Feature"],
    },
    {
      id: crypto.randomUUID(),
      projectId: platformId,
      number: 5,
      title: "Comment composer states",
      description: "Empty, pending, and error states for the comment box.",
      status: "in_review",
      priority: "medium",
      assigneeId: owner.id,
      position: 1,
      labels: ["Design"],
      comments: [{ authorId: owner.id, body: "Ready for a pass on the empty state copy." }],
    },
    {
      id: crypto.randomUUID(),
      projectId: platformId,
      number: 6,
      title: "Label colors for the board",
      description: "Bug, feature, design, and docs each have a distinct chip.",
      status: "done",
      priority: "low",
      assigneeId: sam.id,
      position: 1,
      labels: ["Design"],
    },
    {
      id: crypto.randomUUID(),
      projectId: platformId,
      number: 7,
      title: "Activity feed for status changes",
      description: "Every move between columns writes a line in the workspace feed.",
      status: "done",
      priority: "medium",
      assigneeId: jordan.id,
      position: 2,
      labels: ["Feature"],
    },
    {
      id: crypto.randomUUID(),
      projectId: websiteId,
      number: 1,
      title: "Homepage hero draft",
      description: "A short explanation of workspaces, boards, and the activity feed.",
      status: "in_review",
      priority: "medium",
      assigneeId: owner.id,
      position: 1,
      labels: ["Docs"],
    },
  ];

  for (const task of seedTasks) {
    await db.insert(tasks).values({
      id: task.id,
      projectId: task.projectId,
      number: task.number,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      assigneeId: task.assigneeId,
      createdById: owner.id,
      position: task.position,
    });
    if (task.labels.length > 0) {
      await db.insert(taskLabels).values(
        task.labels.map((name) => ({
          taskId: task.id,
          labelId: labelIds.get(name)!,
        })),
      );
    }
    for (const comment of task.comments ?? []) {
      await db.insert(comments).values({
        id: crypto.randomUUID(),
        taskId: task.id,
        authorId: comment.authorId,
        body: comment.body,
      });
    }
  }

  const feed = [
    { summary: `Created the ${DEMO_WORKSPACE.name} workspace`, type: "workspace.created", minutes: 400 },
    { summary: "Created project Platform", type: "project.created", minutes: 380 },
    { summary: "Created project Website", type: "project.created", minutes: 370 },
    { summary: "Added Jordan Hale to the workspace", type: "member.joined", minutes: 360 },
    { summary: "Added Sam Okonkwo to the workspace", type: "member.joined", minutes: 350 },
    { summary: "Created PLT-3 Workspace switcher polish", type: "task.created", minutes: 200 },
    { summary: "Moved PLT-5 to in review", type: "task.status_changed", minutes: 80 },
    { summary: "Commented on PLT-5", type: "comment.created", minutes: 40 },
  ];

  for (const entry of feed) {
    await db.insert(activity).values({
      id: crypto.randomUUID(),
      workspaceId: workspace.id,
      actorId: owner.id,
      type: entry.type,
      summary: entry.summary,
      createdAt: new Date(now.getTime() - entry.minutes * 60_000),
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
