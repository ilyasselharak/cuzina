import type { NextRequest } from "next/server";
import { getProduct } from "@/server/catalog";

/** Full products by slug (wishlist, comparison). Max 100 slugs. */
export async function GET(req: NextRequest) {
  const slugs = (req.nextUrl.searchParams.get("slugs") ?? "").split(",").map((s) => s.trim()).filter((s) => /^[a-z0-9-]{1,140}$/.test(s)).slice(0, 100);
  const data = await Promise.all(slugs.map((s) => getProduct(s)));
  return Response.json(data.filter(Boolean).map((d) => d!.product));
}
