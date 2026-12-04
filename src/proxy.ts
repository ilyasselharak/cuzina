import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api";

/**
 * Locale routing: Arabic is served at the root (rewritten internally to /ar), French lives
 * under /fr. /ar/* is never public and 308-redirects to the root URL (one URL per page).
 */

type Rule = { to: string; statusCode: number };
const TTL = 60_000;
let cache: { at: number; rules: Map<string, Rule> } | null = null;

async function redirects(): Promise<Map<string, Rule>> {
  if (cache && Date.now() - cache.at < TTL) return cache.rules;
  try {
    const url = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!url) return new Map();
    const list = await new ConvexHttpClient(url).query(api.catalog.redirectMap, {});
    cache = { at: Date.now(), rules: new Map(list.map((r) => [r.from, { to: r.to, statusCode: r.statusCode }])) };
  } catch {
    // Fail open: a Convex hiccup must never take the storefront down.
    cache = { at: Date.now(), rules: cache?.rules ?? new Map() };
  }
  return cache.rules;
}

const PRIVATE = /^\/(compte)(\/|$)/;
const FILTERABLE = /^\/(boutique|categorie\/[^/]+|marques\/[^/]+)$/;

export async function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  if (pathname === "/ar" || pathname.startsWith("/ar/")) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  // Back office: optimistic gate (real authorisation is enforced by Convex on every call).
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!getSessionCookie(req)) {
      const url = req.nextUrl.clone();
      url.pathname = "/fr/connexion";
      url.search = `?next=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  const isFr = pathname === "/fr" || pathname.startsWith("/fr/");
  const path = isFr ? pathname.slice(3) || "/" : pathname;

  if (req.method === "GET") {
    const rule = (await redirects()).get(pathname);
    if (rule) return NextResponse.redirect(new URL(rule.to, req.url), rule.statusCode);
  }

  if (PRIVATE.test(path) && !getSessionCookie(req)) {
    const url = req.nextUrl.clone();
    url.pathname = `${isFr ? "/fr" : ""}/connexion`;
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  let res: NextResponse;
  if (isFr) res = NextResponse.next();
  else {
    const url = req.nextUrl.clone();
    url.pathname = `/ar${pathname === "/" ? "" : pathname}`;
    res = NextResponse.rewrite(url);
  }

  // Filtered/sorted listing URLs are crawlable for links but never indexed (duplicate content).
  const hasFilters = [...searchParams.keys()].some((k) => k !== "page");
  if ((FILTERABLE.test(path) && hasFilters) || path.startsWith("/recherche")) res.headers.set("X-Robots-Tag", "noindex, follow");
  if (/^\/(panier|commande|compte|connexion|favoris|comparer)(\/|$)/.test(path)) res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = {
  matcher: ["/((?!api|_next|studio|images|models|draco|basis|icon|apple-icon|opengraph-image|favicon|manifest|robots.txt|sitemap|feeds|.*\\.[a-z0-9]{2,5}$).*)"],
};
