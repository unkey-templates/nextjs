"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addMemberAction } from "@/lib/actions/workspaces";

export function MemberForm({ workspaceSlug }: { workspaceSlug: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-[1fr_auto] sm:items-end"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const email = String(new FormData(form).get("email") ?? "");
        setError(null);
        startTransition(async () => {
          const result = await addMemberAction({ workspaceSlug, email });
          if (!result.ok) {
            setError(result.fieldErrors?.email?.[0] ?? result.error);
            toast.error(result.error);
            return;
          }
          form.reset();
          toast.success("Member added");
          router.refresh();
        });
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="member-email">Email</Label>
        <Input id="member-email" name="email" type="email" placeholder="teammate@company.com" required />
        {error ? <p className="text-xs text-destructive">{error}</p> : null}
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Adding..." : "Add member"}
      </Button>
    </form>
  );
}
