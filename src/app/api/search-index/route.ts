import { getSearchIndex } from "@/server/catalog";

/** Compact search index for instant client-side search (FR / AR / Darija). */
export async function GET() {
  const docs = await getSearchIndex();
  return Response.json(docs, { headers: { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600" } });
}
