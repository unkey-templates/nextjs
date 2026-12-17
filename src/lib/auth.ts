import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";

import { getDb } from "@/db";
import * as schema from "@/db/schema";

function createAuth() {
  const authUrl = process.env.BETTER_AUTH_URL;

  return betterAuth({
    appName: "Boards",
    baseURL: authUrl,
    secret: process.env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema,
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      autoSignIn: true,
    },
    trustedOrigins: authUrl ? [authUrl] : undefined,
    advanced: {
      useSecureCookies: authUrl?.startsWith("https://") ?? false,
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
export type Session = Auth["$Infer"]["Session"];

let instance: Auth | undefined;

/**
 * Build the Better Auth instance on first use, not at module load.
 *
 * `next build` evaluates every route module to collect its configuration, and
 * `DATABASE_URL` is a runtime variable on Unkey. Opening the database eagerly
 * would fail the build on any deployment that only sets it at runtime.
 */
export function getAuth(): Auth {
  if (!instance) {
    instance = createAuth();
  }
  return instance;
}
