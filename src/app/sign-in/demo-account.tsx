import { connection } from "next/server";

import { hasDemoOwner } from "@/db/boards";
import { DEMO_OWNER, DEMO_PASSWORD } from "@/db/demo";

import { DemoSignInButton } from "./demo-sign-in-button";

/**
 * Shows the demo login only when this database was seeded with it, so a
 * deployment without the sample data never advertises an account it lacks.
 */
export async function DemoAccount({ nextPath }: { nextPath?: string }) {
  await connection();

  let seeded = false;
  try {
    seeded = await hasDemoOwner();
  } catch (error) {
    // The sign-in form still has to render when the database is unreachable.
    console.error("Could not look up the demo account", error);
  }
  if (!seeded) return null;

  return (
    <section aria-labelledby="demo-account" className="mt-6 rounded-xl border border-border bg-card p-4">
      <h2 id="demo-account" className="text-sm font-medium">
        Demo account
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        A shared login for the sample Northwind workspace. Other visitors can see what you change.
      </p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
        <dt className="text-muted-foreground">Email</dt>
        <dd className="font-mono">{DEMO_OWNER.email}</dd>
        <dt className="text-muted-foreground">Password</dt>
        <dd className="font-mono">{DEMO_PASSWORD}</dd>
      </dl>
      <DemoSignInButton email={DEMO_OWNER.email} password={DEMO_PASSWORD} nextPath={nextPath} />
    </section>
  );
}
