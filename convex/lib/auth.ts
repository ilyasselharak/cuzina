import type { GenericCtx } from "@convex-dev/better-auth/utils";
import { ConvexError } from "convex/values";
import type { DataModel } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { authComponent } from "../betterAuth/auth";

export type Role = "admin" | "manager" | "editor" | "customer";
export const STAFF_ROLES: Role[] = ["admin", "manager", "editor"];

export type Permission =
  | "orders"
  | "catalog"
  | "inventory"
  | "customers"
  | "promotions"
  | "delivery"
  | "content"
  | "analytics"
  | "reviews"
  | "users"
  | "settings"
  | "import"
  | "audit";

/** Role → permissions. Enforced on every admin query and mutation. */
export const PERMISSIONS: Record<Permission, Role[]> = {
  orders: ["admin", "manager"],
  catalog: ["admin", "manager", "editor"],
  inventory: ["admin", "manager"],
  customers: ["admin", "manager"],
  promotions: ["admin", "manager"],
  delivery: ["admin", "manager"],
  content: ["admin", "manager", "editor"],
  analytics: ["admin", "manager"],
  reviews: ["admin", "manager", "editor"],
  users: ["admin"],
  settings: ["admin"],
  import: ["admin"],
  audit: ["admin"],
};

export type Viewer = { id: string; name: string; email: string; role: Role };

export async function getViewer(ctx: GenericCtx<DataModel>): Promise<Viewer | null> {
  const u = await authComponent.safeGetAuthUser(ctx);
  if (!u) return null;
  const role = (["admin", "manager", "editor"].includes(u.role ?? "") ? u.role : "customer") as Role;
  return { id: u._id, name: u.name, email: u.email, role };
}

export const can = (role: Role, perm: Permission) => PERMISSIONS[perm].includes(role);

export async function requirePermission(ctx: GenericCtx<DataModel>, perm: Permission): Promise<Viewer> {
  const viewer = await getViewer(ctx);
  if (!viewer) throw new ConvexError("Authentification requise");
  if (!can(viewer.role, perm)) throw new ConvexError("Accès refusé");
  return viewer;
}

export async function audit(ctx: MutationCtx, viewer: Viewer, action: string, entity: string, entityId?: string, details?: unknown) {
  await ctx.db.insert("auditLogs", {
    at: Date.now(),
    actorId: viewer.id,
    actorEmail: viewer.email,
    action,
    entity,
    entityId,
    details: details === undefined ? undefined : JSON.stringify(details).slice(0, 2000),
  });
}
