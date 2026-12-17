import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <span className="grid grid-cols-2 gap-0.5" aria-hidden="true">
        <span className="size-2 rounded-[2px] bg-primary" />
        <span className="size-2 rounded-[2px] bg-primary/70" />
        <span className="size-2 rounded-[2px] bg-primary/45" />
        <span className="size-2 rounded-[2px] bg-foreground" />
      </span>
      Boards
    </span>
  );
}
