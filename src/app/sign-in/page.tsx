import type { Metadata } from "next";

import { AuthScreen } from "@/components/auth-screen";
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
