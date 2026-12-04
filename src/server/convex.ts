import "server-only";
import { convexBetterAuthNextJs } from "@convex-dev/better-auth/nextjs";

const clean = (value: string | undefined) => value?.trim().replace(/\/+$/, "") || undefined;

export const convexUrl = clean(process.env.NEXT_PUBLIC_CONVEX_URL);
const siteFromEnv = clean(process.env.NEXT_PUBLIC_CONVEX_SITE_URL);
export const convexSiteUrl = siteFromEnv?.endsWith(".convex.site") ? siteFromEnv : convexUrl?.replace(/\.convex\.cloud$/, ".convex.site");

/** True when the storefront is connected to its Convex deployment. */
export const hasConvex = Boolean(convexUrl);

const auth = convexUrl && convexSiteUrl ? convexBetterAuthNextJs({ convexUrl, convexSiteUrl }) : null;

export const authHandler = auth?.handler ?? null;
export const fetchAuthQuery = auth?.fetchAuthQuery;
export const fetchAuthMutation = auth?.fetchAuthMutation;
export const getToken = auth?.getToken;
