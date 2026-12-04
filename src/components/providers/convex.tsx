"use client";

import { ConvexBetterAuthProvider } from "@convex-dev/better-auth/react";
import { ConvexReactClient } from "convex/react";
import { authClient } from "@/lib/auth-client";

const url = process.env.NEXT_PUBLIC_CONVEX_URL;
const client = url ? new ConvexReactClient(url, { expectAuth: false }) : null;

/** Real-time Convex client with Better Auth session (only when a deployment is configured). */
export function ConvexProvider({ children, initialToken }: { children: React.ReactNode; initialToken?: string | null }) {
  if (!client) return <>{children}</>;
  return (
    <ConvexBetterAuthProvider client={client} authClient={authClient} initialToken={initialToken}>
      {children}
    </ConvexBetterAuthProvider>
  );
}

export const convexConfigured = Boolean(client);
