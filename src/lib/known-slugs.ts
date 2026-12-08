/**
 * Existence check for detail routes, run in Proxy before rendering (CUZ-026).
 *
 * With Cache Components the prerendered shell (and its 200 status) is sent before a request-time
 * `notFound()` inside the page can run, so an unknown slug would answer "200 + noindex" (soft 404).
 * Proxy runs before rendering, so it can answer a real 404 for slugs that do not exist.
 * See node_modules/next/dist/docs/app/api-reference/file-conventions/loading.md, "Status codes".
 */

export type DetailKind = "categorie" | "marques" | "guides" | "produit";
export type KnownSlugs = Record<DetailKind, ReadonlySet<string>>;

const DETAIL = /^\/(categorie|marques|guides|produit)\/([^/]+)\/?$/;

/** `/categorie/fours` → { kind: "categorie", slug: "fours" }; any other path → null. Path is locale-neutral (no /fr). */
export function detailRoute(path: string): { kind: DetailKind; slug: string } | null {
  const m = DETAIL.exec(path);
  if (!m) return null;
  let slug = m[2];
  try {
    slug = decodeURIComponent(slug);
  } catch {
    // Malformed escape: keep the raw segment (it will not match a known slug).
  }
  return { kind: m[1] as DetailKind, slug };
}

/** True only when the slug list for that kind is loaded and the slug is not in it. */
export function isUnknownSlug(known: KnownSlugs | null, route: { kind: DetailKind; slug: string }): boolean {
  if (!known) return false;
  return !known[route.kind].has(route.slug);
}
