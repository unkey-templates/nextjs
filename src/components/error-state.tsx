"use client";

import { Button } from "@/components/ui/button";

export function ErrorState({
  reset,
  title = "Something went wrong",
}: {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
}) {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-start justify-center gap-4 px-6">
      <h1 className="font-display text-4xl">{title}</h1>
      <p className="text-muted-foreground">
        The page could not be loaded. Try again, or head back and pick up the board from the workspace.
      </p>
      <Button type="button" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
