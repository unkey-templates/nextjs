import type { ActivityEntry } from "@/components/activity-feed";
import type { MemberRow } from "@/components/member-list";
import type { LabelChip, Person, TaskDetail } from "@/db/boards";
import { DEMO_OWNER, DEMO_USERS } from "@/db/demo";
import { DEMO_ACTIVITY, DEMO_LABELS, DEMO_PROJECTS, DEMO_TASKS } from "@/db/demo-board";
import type { TaskPriority, TaskStatus } from "@/lib/domain";

/**
 * In-browser state for the public demo. It mirrors what the server actions do
 * to Postgres (column order, task numbers, activity lines) without a database.
 */
export type DemoState = {
  tasks: TaskDetail[];
  activity: ActivityEntry[];
};

export type DemoAction =
  | { type: "move"; at: string; taskId: string; status: TaskStatus }
  | {
      type: "update";
      at: string;
      taskId: string;
      title: string;
      description: string | null;
      priority: TaskPriority;
      assigneeId: string | null;
      labelIds: string[];
    }
  | { type: "comment"; at: string; taskId: string; body: string }
  | {
      type: "create";
      at: string;
      projectId: string;
      title: string;
      description: string | null;
      priority: TaskPriority;
      status: TaskStatus;
    }
  | { type: "reset"; at: string };

export const demoPeople: Person[] = DEMO_USERS.map(({ name, email }) => ({ id: email, name, email }));
export const demoMembers: MemberRow[] = DEMO_USERS.map((person) => ({ id: person.email, ...person }));
export const demoLabels: LabelChip[] = DEMO_LABELS.map((label) => ({ id: label.name, ...label }));
export const demoProjects = DEMO_PROJECTS.map((project) => ({ id: project.key, ...project }));

const findPerson = (id: string | null) => demoPeople.find((person) => person.id === id) ?? null;
const findLabels = (ids: readonly string[]) => demoLabels.filter((label) => ids.includes(label.id));

export function createDemoState(now: string): DemoState {
  const start = new Date(now).getTime();
  const minutesAgo = (minutes: number) => new Date(start - minutes * 60_000).toISOString();

  return {
    tasks: DEMO_TASKS.map((task, index) => {
      const id = `${task.project}-${task.number}`;
      return {
        id,
        projectId: task.project,
        number: task.number,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        position: index + 1,
        assignee: findPerson(task.assignee),
        labels: findLabels(task.labels),
        createdAt: now,
        updatedAt: now,
        comments: (task.comments ?? []).map((comment, commentIndex) => ({
          id: `${id}-comment-${commentIndex + 1}`,
          body: comment.body,
          createdAt: minutesAgo(comment.minutesAgo),
          author: findPerson(comment.author),
        })),
      };
    }),
    activity: DEMO_ACTIVITY.map((entry, index) => ({
      id: `activity-${DEMO_ACTIVITY.length - index}`,
      summary: entry.summary,
      actorName: findPerson(entry.actor)?.name ?? null,
      createdAt: minutesAgo(entry.minutesAgo),
    })),
  };
}

function nextPosition(tasks: TaskDetail[]) {
  return Math.max(0, ...tasks.map((task) => task.position)) + 1;
}

function record(state: DemoState, at: string, summary: string): ActivityEntry[] {
  return [
    { id: `activity-${state.activity.length + 1}`, summary, actorName: DEMO_OWNER.name, createdAt: at },
    ...state.activity,
  ];
}

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  if (action.type === "reset") return createDemoState(action.at);

  if (action.type === "create") {
    const { at, projectId, title, description, priority, status } = action;
    const number = Math.max(0, ...state.tasks.filter((t) => t.projectId === projectId).map((t) => t.number)) + 1;
    const id = `${projectId}-${number}`;
    const task: TaskDetail = {
      id,
      projectId,
      number,
      title,
      description,
      status,
      priority,
      position: nextPosition(state.tasks),
      assignee: null,
      labels: [],
      createdAt: at,
      updatedAt: at,
      comments: [],
    };
    return { tasks: [...state.tasks, task], activity: record(state, at, `Created ${id} ${title}`) };
  }

  const current = state.tasks.find((task) => task.id === action.taskId);
  if (!current) return state;

  const replaceTask = (changes: Partial<TaskDetail>) =>
    state.tasks
      .map((task) => (task === current ? { ...task, ...changes, updatedAt: action.at } : task))
      .sort((a, b) => a.position - b.position);

  switch (action.type) {
    case "move":
      if (current.status === action.status) return state;
      return {
        tasks: replaceTask({ status: action.status, position: nextPosition(state.tasks) }),
        activity: record(state, action.at, `Moved ${current.id} to ${action.status.replaceAll("_", " ")}`),
      };
    case "update":
      return {
        tasks: replaceTask({
          title: action.title,
          description: action.description,
          priority: action.priority,
          assignee: findPerson(action.assigneeId),
          labels: findLabels(action.labelIds),
        }),
        activity: record(state, action.at, `Updated ${current.id} ${action.title}`),
      };
    case "comment":
      return {
        tasks: replaceTask({
          comments: [
            ...current.comments,
            {
              id: `${current.id}-comment-${current.comments.length + 1}`,
              body: action.body,
              createdAt: action.at,
              author: findPerson(DEMO_OWNER.email),
            },
          ],
        }),
        activity: record(state, action.at, `Commented on ${current.id}`),
      };
  }
}
