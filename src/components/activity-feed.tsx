import { Timestamp } from "@/components/timestamp";

export type ActivityEntry = {
  id: string;
  summary: string;
  actorName: string | null;
  createdAt: string;
};

export function ActivityFeed({ entries }: { entries: ActivityEntry[] }) {
  return (
    <ol className="mt-6 grid gap-3">
      {entries.map((entry) => (
        <li key={entry.id} className="grid grid-cols-[auto_1fr] gap-3">
          <span className="mt-1.5 size-2 rounded-full bg-primary" />
          <div>
            <p className="text-sm">{entry.summary}</p>
            <p className="text-xs text-muted-foreground">
              {entry.actorName ?? "Someone"} · <Timestamp value={entry.createdAt} />
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
