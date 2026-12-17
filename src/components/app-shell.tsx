import Link from "next/link";

import { Logo } from "@/components/logo";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { WorkspaceSwitcher } from "@/components/workspace-switcher";
import { cn } from "@/lib/utils";

export function AppShell({
  current,
  memberships,
  user,
  children,
}: {
  current: { name: string; slug: string; role: string };
  memberships: { name: string; slug: string; role: string }[];
  user: { name: string; email: string };
  children: React.ReactNode;
}) {
  const item = (href: string, label: string) => (
    <Link
      href={href}
      className={cn(
        "rounded-md px-2.5 py-1.5 text-sm text-foreground/80 hover:bg-accent hover:text-foreground",
      )}
    >
      {label}
    </Link>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className="flex w-[220px] shrink-0 flex-col border-r border-border bg-sidebar px-3 py-4">
        <div className="mb-4 flex items-center justify-between px-1">
          <Link href={`/w/${current.slug}`} className="text-sm">
            <Logo />
          </Link>
          <ThemeToggle />
        </div>
        <WorkspaceSwitcher current={current} memberships={memberships} />
        <nav className="mt-4 grid gap-1">
          {item(`/w/${current.slug}`, "Projects")}
          {item(`/w/${current.slug}/activity`, "Activity")}
          {item(`/w/${current.slug}/members`, "Members")}
        </nav>
        <div className="mt-auto border-t border-border pt-3">
          <p className="truncate px-1 text-sm font-medium">{user.name}</p>
          <p className="truncate px-1 text-xs text-muted-foreground">{user.email}</p>
          <div className="mt-2">
            <SignOutButton />
          </div>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">{children}</div>
    </div>
  );
}
