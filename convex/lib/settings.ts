import type { MutationCtx, QueryCtx } from "../_generated/server";
import { settings as defaults } from "../../src/data/demo-catalog";
import type { SiteSettings } from "../../src/lib/types";

export async function getSettings(ctx: QueryCtx | MutationCtx): Promise<SiteSettings> {
  const row = await ctx.db
    .query("settings")
    .withIndex("by_key", (q) => q.eq("key", "site"))
    .first();
  return { ...defaults, ...(row?.value as Partial<SiteSettings> | undefined) };
}
