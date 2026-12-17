import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";

import { getDb } from "@/db";
import * as schema from "@/db/schema";

const authUrl = process.env.BETTER_AUTH_URL;

export const auth = betterAuth({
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

export type Session = typeof auth.$Infer.Session;
