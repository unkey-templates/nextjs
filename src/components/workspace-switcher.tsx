"use client";

import Link from "next/link";
import { ChevronsUpDown } from "lucide-react";
import { useState } from "react";

import { CreateWorkspaceForm } from "@/components/create-workspace-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function WorkspaceSwitcher({
  current,
  memberships,
}: {
  current: { name: string; slug: string; role: string };
  memberships: { name: string; slug: string; role: string }[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="h-auto w-full justify-between px-2.5 py-2 text-left">
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{current.name}</span>
              <span className="block text-xs capitalize text-muted-foreground">{current.role}</span>
            </span>
            <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
          {memberships.map((membership) => (
            <DropdownMenuItem key={membership.slug} asChild>
              <Link href={`/w/${membership.slug}`}>{membership.name}</Link>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setOpen(true)}>New workspace</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New workspace</DialogTitle>
            <DialogDescription>You become the owner. Invite teammates after it exists.</DialogDescription>
          </DialogHeader>
          <CreateWorkspaceForm onCreated={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
