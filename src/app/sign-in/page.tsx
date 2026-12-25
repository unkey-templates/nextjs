import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthScreen } from "@/components/auth-screen";

import { DemoAccount } from "./demo-account";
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
      <Suspense fallback={null}>
        <DemoAccount nextPath={params.next} />
      </Suspense>
    </AuthScreen>
  );
}
