import "server-only";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { applySeoOverride, findSeoOverride, fitTitle, pagedTitle } from "@/lib/seo-text";
import { getSeoOverrides } from "./catalog";

type MetaInput = Parameters<typeof buildMetadata>[0];

/**
 * buildMetadata + the admin SEO overrides (Admin → SEO, table `seoMeta`, keyed by the
 * locale-neutral path). Override fields win; empty ones fall back to the page's own values.
 * On a paginated listing (page ≥ 2) the title gets "– page N" after the override is applied.
 * The store suffix " · CUZINA" is dropped when the rendered title would exceed 60 characters (CUZ-028).
 */
export async function pageMetadata(input: MetaInput): Promise<Metadata> {
  const override = findSeoOverride(await getSeoOverrides(), input.path);
  const fields = applySeoOverride(
    { title: input.title, description: input.description, noindex: input.noindex, absoluteTitle: input.absoluteTitle },
    override,
    input.locale,
  );
  const title = fitTitle(pagedTitle(fields.title, input.page ?? 1, input.locale), fields.absoluteTitle);
  return buildMetadata({ ...input, ...fields, ...title });
}
