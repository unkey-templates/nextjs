import Link from "next/link";

import { Logo } from "@/components/logo";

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
      <div className="mt-6">{children}</div>
      <Link href={alternate.href} className="mt-4 text-sm text-primary hover:underline">
        {alternate.label}
      </Link>
    </main>
  );
}
