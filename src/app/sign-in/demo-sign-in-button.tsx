"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { safeNextPath } from "@/lib/utils";

export function DemoSignInButton({
  email,
  password,
  nextPath,
}: {
  email: string;
  password: string;
  nextPath?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="mt-3 w-full"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          setError(null);
          const result = await authClient.signIn.email({ email, password });
          setPending(false);
          if (result.error) {
            setError(result.error.message ?? "Could not open the demo account.");
            return;
          }
          router.push(safeNextPath(nextPath));
          router.refresh();
        }}
      >
        {pending ? "Opening..." : "Use demo account"}
      </Button>
      {error ? <p className="mt-2 text-xs text-destructive">{error}</p> : null}
    </>
  );
}
