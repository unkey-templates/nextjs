import type { TaskPriority, TaskStatus } from "@/lib/domain";

import { DEMO_USERS } from "./demo";

const [AVERY, JORDAN, SAM] = DEMO_USERS.map((person) => person.email) as [string, string, string];

/**
 * The Northwind sample data. `npm run db:seed` writes it to Postgres and the
 * public demo loads it in the browser, so both show the same board.
 */
export const DEMO_LABELS = [
  { name: "Bug", color: "#9f2d2d" },
  { name: "Feature", color: "#2f6f4e" },
  { name: "Design", color: "#6d4c7d" },
  { name: "Docs", color: "#3d4f73" },
  { name: "Infra", color: "#28616e" },
  { name: "Performance", color: "#87591a" },
] as const;

export const DEMO_PROJECTS = [
  { key: "PLT", name: "Platform", description: "The API, workers, and product surface the team ships every week." },
  { key: "WEB", name: "Website", description: "Marketing pages, docs, and the public changelog." },
] as const;

export type DemoTaskSeed = {
  project: (typeof DEMO_PROJECTS)[number]["key"];
  number: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string | null;
  labels: (typeof DEMO_LABELS)[number]["name"][];
  comments?: { author: string; body: string; minutesAgo: number }[];
};

/** Listed in board order: a task's place in this array is its place in the column. */
export const DEMO_TASKS: DemoTaskSeed[] = [
  {
    project: "PLT",
    number: 131,
    title: "Rotate webhook signing secrets without downtime",
    description:
      "Accept the previous secret for 24 hours after a rotation so receivers can roll over on their own schedule.\n\nDone when both signatures are sent during the overlap and the old one stops on time.",
    status: "backlog",
    priority: "high",
    assignee: SAM,
    labels: ["Feature", "Infra"],
    comments: [
      { author: JORDAN, body: "Two customers asked for this last week. Both rotate quarterly.", minutesAgo: 1510 },
    ],
  },
  {
    project: "PLT",
    number: 132,
    title: "Load long columns in pages",
    description: "Boards with more than 500 tasks take over a second to paint. Load each column 50 cards at a time.",
    status: "backlog",
    priority: "medium",
    assignee: JORDAN,
    labels: ["Performance"],
  },
  {
    project: "PLT",
    number: 133,
    title: "Edit labels on several tasks at once",
    description: "Select cards with shift-click, then add or remove a label for all of them.",
    status: "backlog",
    priority: "medium",
    assignee: AVERY,
    labels: ["Feature", "Design"],
  },
  {
    project: "PLT",
    number: 134,
    title: "Document the job retry policy",
    description: "Cover the backoff schedule, the dead letter queue, and how to replay a failed job.",
    status: "backlog",
    priority: "low",
    assignee: null,
    labels: ["Docs"],
  },
  {
    project: "PLT",
    number: 124,
    title: "Duplicate invoices when a webhook retries",
    description:
      "The billing provider retries after a 10 second timeout and the handler creates a second invoice.\n\nStore the event id with a unique constraint and return 200 when it has already been processed.",
    status: "in_progress",
    priority: "urgent",
    assignee: SAM,
    labels: ["Bug", "Infra"],
    comments: [
      { author: AVERY, body: "Support has 6 affected accounts. I am refunding them by hand today.", minutesAgo: 190 },
      { author: SAM, body: "Reproduced locally. The unique constraint fixes it, now writing the backfill.", minutesAgo: 48 },
    ],
  },
  {
    project: "PLT",
    number: 128,
    title: "Bring API cold starts under 200 ms",
    description: "Most of the time goes to loading the PDF renderer. Import it on first use instead of at startup.",
    status: "in_progress",
    priority: "high",
    assignee: JORDAN,
    labels: ["Performance"],
    comments: [{ author: JORDAN, body: "Down from 840 ms to 310 ms with the lazy import.", minutesAgo: 95 }],
  },
  {
    project: "PLT",
    number: 129,
    title: "Move cards with the keyboard",
    description: "Arrow keys move focus between cards. Shift and an arrow key moves the card to the next column.",
    status: "in_progress",
    priority: "medium",
    assignee: AVERY,
    labels: ["Feature", "Design"],
  },
  {
    project: "PLT",
    number: 122,
    title: "Session expires during a long edit",
    description: "Saving a description after 60 idle minutes loses the text. Refresh the session and keep the draft.",
    status: "in_review",
    priority: "high",
    assignee: AVERY,
    labels: ["Bug"],
    comments: [
      { author: SAM, body: "Works for me. Can we add a test for the expired cookie path?", minutesAgo: 130 },
      { author: AVERY, body: "Added. Ready for another look.", minutesAgo: 72 },
    ],
  },
  {
    project: "PLT",
    number: 126,
    title: "Serve the activity feed from a read replica",
    description: "The feed is a third of primary reads. A few seconds of replica lag is fine here.",
    status: "in_review",
    priority: "medium",
    assignee: JORDAN,
    labels: ["Infra", "Performance"],
  },
  {
    project: "PLT",
    number: 127,
    title: "Empty states for new workspaces",
    description: "A new workspace should say what a project is and offer one button to create it.",
    status: "in_review",
    priority: "low",
    assignee: SAM,
    labels: ["Design"],
  },
  {
    project: "PLT",
    number: 117,
    title: "Pool Postgres connections with PgBouncer",
    description: "Route runtime queries through the pooled port and keep migrations on the direct one.",
    status: "done",
    priority: "high",
    assignee: SAM,
    labels: ["Infra"],
  },
  {
    project: "PLT",
    number: 119,
    title: "CSV export drops the last row",
    description: "The stream closed before the final chunk was flushed.",
    status: "done",
    priority: "medium",
    assignee: JORDAN,
    labels: ["Bug"],
  },
  {
    project: "PLT",
    number: 120,
    title: "Dark mode contrast pass",
    description: "Every text and background pair now meets WCAG AA.",
    status: "done",
    priority: "medium",
    assignee: AVERY,
    labels: ["Design"],
  },
  {
    project: "PLT",
    number: 121,
    title: "Record status changes in the activity feed",
    description: "Every move between columns writes a line in the workspace feed.",
    status: "done",
    priority: "low",
    assignee: JORDAN,
    labels: ["Feature"],
  },
  {
    project: "WEB",
    number: 42,
    title: "Redirect old docs URLs",
    description: "Search still sends people to the previous docs paths. Map the top 40 to their new pages.",
    status: "backlog",
    priority: "medium",
    assignee: SAM,
    labels: ["Docs", "Infra"],
  },
  {
    project: "WEB",
    number: 43,
    title: "Add an RSS feed to the changelog",
    description: "One entry per release, with the full text included.",
    status: "backlog",
    priority: "low",
    assignee: null,
    labels: ["Feature"],
  },
  {
    project: "WEB",
    number: 40,
    title: "Pricing page for annual plans",
    description: "Show monthly and annual prices side by side, with the yearly total spelled out.",
    status: "in_progress",
    priority: "high",
    assignee: AVERY,
    labels: ["Design", "Feature"],
  },
  {
    project: "WEB",
    number: 39,
    title: "Compress the homepage images",
    description: "The hero image is 1.8 MB. Serve AVIF and set explicit dimensions to stop the layout shift.",
    status: "in_review",
    priority: "medium",
    assignee: JORDAN,
    labels: ["Performance"],
  },
  {
    project: "WEB",
    number: 37,
    title: "Quickstart for new teams",
    description: "From sign up to a first task on the board in five steps.",
    status: "done",
    priority: "medium",
    assignee: AVERY,
    labels: ["Docs"],
  },
];

export const DEMO_ACTIVITY: { actor: string; type: string; summary: string; minutesAgo: number }[] = [
  { actor: SAM, type: "comment.created", summary: "Commented on PLT-124", minutesAgo: 48 },
  { actor: AVERY, type: "comment.created", summary: "Commented on PLT-122", minutesAgo: 72 },
  { actor: JORDAN, type: "comment.created", summary: "Commented on PLT-128", minutesAgo: 95 },
  { actor: SAM, type: "comment.created", summary: "Commented on PLT-122", minutesAgo: 130 },
  { actor: AVERY, type: "task.status_changed", summary: "Moved PLT-122 to in review", minutesAgo: 145 },
  { actor: AVERY, type: "comment.created", summary: "Commented on PLT-124", minutesAgo: 190 },
  { actor: SAM, type: "task.status_changed", summary: "Moved PLT-124 to in progress", minutesAgo: 205 },
  { actor: JORDAN, type: "task.status_changed", summary: "Moved PLT-121 to done", minutesAgo: 320 },
  { actor: JORDAN, type: "comment.created", summary: "Commented on PLT-131", minutesAgo: 1510 },
  {
    actor: SAM,
    type: "task.created",
    summary: "Created PLT-131 Rotate webhook signing secrets without downtime",
    minutesAgo: 1560,
  },
  { actor: AVERY, type: "member.joined", summary: "Added Sam Okonkwo to the workspace", minutesAgo: 20100 },
  { actor: AVERY, type: "member.joined", summary: "Added Jordan Hale to the workspace", minutesAgo: 20110 },
  { actor: AVERY, type: "project.created", summary: "Created project Website", minutesAgo: 20150 },
  { actor: AVERY, type: "project.created", summary: "Created project Platform", minutesAgo: 20155 },
  { actor: AVERY, type: "workspace.created", summary: "Created the Northwind workspace", minutesAgo: 20160 },
];
