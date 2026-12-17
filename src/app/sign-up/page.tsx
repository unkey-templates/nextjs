import type { Metadata } from "next";

import { AuthScreen } from "@/components/auth-screen";

import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a Boards account, then start a workspace for your team.",
};

export default function SignUpPage() {
  return (
    <AuthScreen
      title="Create your account"
      subtitle="Email and a password. You can open a workspace as soon as you are in."
      alternate={{ href: "/sign-in", label: "Already have an account? Sign in" }}
    >
      <SignUpForm />
    </AuthScreen>
  );
}
