import Link from "next/link";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export function AuthScreen({
  title,
  subtitle,
  alternate,
  children,
}: {
  title: string;
  subtitle: string;
  alternate: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-16">
      <Link href="/" className="mb-8">
        <Logo />
      </Link>
      <h1 className="font-display text-4xl">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
      <Button variant="outline" size="lg" className="mt-6" asChild>
        <Link href="/demo">
          Try live demo
          <span className="font-normal text-muted-foreground">No account needed</span>
        </Link>
      </Button>
      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        or continue with email
        <span className="h-px flex-1 bg-border" />
      </div>
      <div>{children}</div>
      <Link href={alternate.href} className="mt-4 text-sm text-primary hover:underline">
        {alternate.label}
      </Link>
    </main>
  );
}
