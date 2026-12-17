import Link from "next/link";

import { Button } from "@/components/ui/button";

export function LoadingState({ label }: { label: string }) {
  return (
    <div className="grid gap-4 p-6" aria-busy="true" aria-live="polite">
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="grid gap-3">
        <div className="h-8 w-48 animate-pulse rounded-md bg-secondary" />
        <div className="grid grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-64 animate-pulse rounded-xl bg-secondary" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function NotFoundState({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-start justify-center gap-4 px-6">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">404</p>
      <h1 className="font-display text-4xl">{title}</h1>
      <p className="text-muted-foreground">{body}</p>
      <Button asChild>
        <Link href="/">Back to Boards</Link>
      </Button>
    </div>
  );
}
