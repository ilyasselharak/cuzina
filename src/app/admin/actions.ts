"use server";

import { updateTag } from "next/cache";
import { api } from "../../../convex/_generated/api";
import { fetchAuthQuery } from "@/server/convex";

/** Refreshes the storefront cache after an admin save. Staff only. */
export async function refreshStore() {
  if (!fetchAuthQuery) return { ok: false };
  const me = await fetchAuthQuery(api.admin.system.me, {});
  if (!me || me.role === "customer") return { ok: false };
  updateTag("catalog");
  return { ok: true };
}
