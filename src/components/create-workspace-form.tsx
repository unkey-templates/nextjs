"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createWorkspaceAction } from "@/lib/actions/workspaces";

export function CreateWorkspaceForm({
  onCreated,
  submitLabel = "Create workspace",
}: {
  onCreated?: () => void;
  submitLabel?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const name = String(form.get("name") ?? "");
        setError(null);
        startTransition(async () => {
          const result = await createWorkspaceAction({ name });
          if (!result.ok) {
            setError(result.fieldErrors?.name?.[0] ?? result.error);
            toast.error(result.error);
            return;
          }
          onCreated?.();
          router.push(`/w/${result.data.slug}`);
          router.refresh();
        });
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="workspace-name">Workspace name</Label>
        <Input id="workspace-name" name="name" placeholder="Northwind" required minLength={2} />
        {error ? <p className="text-xs text-destructive">{error}</p> : null}
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Creating..." : submitLabel}
      </Button>
    </form>
  );
}
