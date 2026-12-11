import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api";
import { detailRoute, isUnknownSlug, type KnownSlugs } from "@/lib/known-slugs";
import { notFoundHtml, type CategoryLink } from "@/lib/not-found-html";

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

/**
 * Active category / brand / product slugs and published guide slugs (CUZ-026), from the same
 * Convex queries the pages read. Refreshed every minute in the background; a slug that is not in
 * the list triggers one blocking refresh (at most every 10 s) before answering 404, so an item
 * published a moment ago is never refused. Fails open: without data the page decides as before.
 */
const SLUG_TTL = 60_000;
const SLUG_MISS_REFRESH = 10_000;
let slugs: { at: number; known: KnownSlugs; categories: CategoryLink[] } | null = null;
let slugsLoading: Promise<void> | null = null;

function loadSlugs(): Promise<void> {
  slugsLoading ??= (async () => {
    try {
      const url = process.env.NEXT_PUBLIC_CONVEX_URL;
      if (!url) return;
      const client = new ConvexHttpClient(url);
      const [boot, posts, products] = await Promise.all([
        client.query(api.catalog.bootstrap, {}),
        client.query(api.catalog.posts, {}),
        client.query(api.catalog.searchIndex, {}),
      ]);
      slugs = {
        at: Date.now(),
        known: {
          categorie: new Set(boot.categories.map((c) => c.slug)),
          marques: new Set(boot.brands.map((b) => b.slug)),
          guides: new Set(posts.map((p) => p.slug)),
          produit: new Set(products.map((p) => p.slug)),
        },
        categories: boot.categories.map((c) => ({ slug: c.slug, name: c.name })),
      };
    } catch {
      // Fail open: keep the last good list (or none); the page still renders its not-found UI.
    } finally {
      slugsLoading = null;
    }
  })();
  return slugsLoading;
}

async function isUnknownDetail(route: NonNullable<ReturnType<typeof detailRoute>>): Promise<boolean> {
  if (!slugs) await loadSlugs();
  else if (Date.now() - slugs.at > SLUG_TTL) void loadSlugs();
  if (!isUnknownSlug(slugs?.known ?? null, route)) return false;
  if (slugs && Date.now() - slugs.at > SLUG_MISS_REFRESH) {
    await loadSlugs();
    return isUnknownSlug(slugs?.known ?? null, route);
  }
  return true;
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

  // Unknown category / brand / guide / product slug: real 404 before any HTML is streamed (CUZ-026).
  // CUZ-027: answered here as a complete HTML document (title, lang/dir, h1, links, one noindex),
  // because a rewrite to a page that calls notFound() serves Next's empty error shell. See
  // src/lib/not-found-html.ts. /introuvable (the former rewrite target) gets the same 404.
  const detail = req.method === "GET" || req.method === "HEAD" ? detailRoute(path) : null;
  if (path === "/introuvable" || (detail && (await isUnknownDetail(detail)))) {
    return new NextResponse(notFoundHtml(isFr ? "fr" : "ar", slugs?.categories), {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-cache, no-store, max-age=0, must-revalidate" },
    });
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
