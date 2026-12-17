import type { Metadata } from "next";
import Link from "next/link";

import { Logo } from "@/components/logo";
import { DEMO_PASSWORD, DEMO_USERS } from "@/db/demo";

import { SignInForm } from "./sign-in-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Boards to open your workspaces and project boards.",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return (
    <AuthScreen
      title="Sign in"
      subtitle="Open the workspace your team is already moving work through."
      alternate={{ href: "/sign-up", label: "Need an account? Create one" }}
    >
      <SignInForm nextPath={params.next} />
      {process.env.NODE_ENV !== "production" ? (
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          After seeding, try {DEMO_USERS[0]?.email} / {DEMO_PASSWORD}.
        </p>
      ) : null}
    </AuthScreen>
  );
}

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
