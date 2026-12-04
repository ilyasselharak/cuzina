import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { vL10n } from "../lib/validators";
import { audit, requirePermission } from "../lib/auth";

const ALLOWED: Record<string, "image" | "video" | "model"> = {
  "image/webp": "image",
  "image/avif": "image",
  "image/jpeg": "image",
  "image/png": "image",
  "video/mp4": "video",
  "video/webm": "video",
  "model/gltf-binary": "model",
  "model/gltf+json": "model",
  "application/octet-stream": "model",
};
const MAX = { image: 8 * 1024 * 1024, video: 60 * 1024 * 1024, model: 40 * 1024 * 1024 };

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "content");
    return ctx.storage.generateUploadUrl();
  },
});

export const save = mutation({
  args: { storageId: v.id("_storage"), name: v.string(), alt: v.optional(vL10n) },
  handler: async (ctx, { storageId, name, alt }) => {
    const viewer = await requirePermission(ctx, "content");
    const meta = await ctx.db.system.get(storageId);
    if (!meta) throw new ConvexError("Fichier introuvable");
    const type = meta.contentType ?? "application/octet-stream";
    const isGlb = /\.(glb|gltf)$/i.test(name);
    const kind = ALLOWED[type] ?? (isGlb ? "model" : undefined);
    if (!kind || (type === "application/octet-stream" && !isGlb)) {
      await ctx.storage.delete(storageId);
      throw new ConvexError("Type de fichier non autorisé");
    }
    if (meta.size > MAX[kind]) {
      await ctx.storage.delete(storageId);
      throw new ConvexError("Fichier trop volumineux");
    }
    const id = await ctx.db.insert("media", { storageId, name: name.slice(0, 160), contentType: type, size: meta.size, alt, kind, createdAt: Date.now() });
    await audit(ctx, viewer, "media.upload", "media", id, { name, size: meta.size });
    return { id, url: await ctx.storage.getUrl(storageId) };
  },
});

export const list = query({
  args: { kind: v.optional(v.string()) },
  handler: async (ctx, { kind }) => {
    await requirePermission(ctx, "content");
    const rows = await ctx.db.query("media").withIndex("by_created").order("desc").take(300);
    return Promise.all(rows.filter((r) => !kind || r.kind === kind).map(async (r) => ({ ...r, url: await ctx.storage.getUrl(r.storageId) })));
  },
});

export const remove = mutation({
  args: { id: v.id("media") },
  handler: async (ctx, { id }) => {
    const viewer = await requirePermission(ctx, "content");
    const row = await ctx.db.get(id);
    if (!row) return;
    await ctx.storage.delete(row.storageId);
    await ctx.db.delete(id);
    await audit(ctx, viewer, "media.delete", "media", id, row.name);
  },
});
