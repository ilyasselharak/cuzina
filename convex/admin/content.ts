import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";
import { vL10n } from "../lib/validators";
import { audit, requirePermission } from "../lib/auth";

// Homepage visual editor ------------------------------------------------------------------------

export const homeSections = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "content");
    return (await ctx.db.query("homeSections").collect()).sort((a, b) => a.order - b.order);
  },
});

export const saveHomeSections = mutation({
  args: {
    sections: v.array(v.object({ key: v.string(), enabled: v.boolean(), order: v.number(), title: v.optional(vL10n), subtitle: v.optional(vL10n), items: v.optional(v.array(v.string())) })),
  },
  handler: async (ctx, { sections }) => {
    const viewer = await requirePermission(ctx, "content");
    for (const s of sections) {
      const row = await ctx.db.query("homeSections").withIndex("by_key", (q) => q.eq("key", s.key)).first();
      if (row) await ctx.db.patch(row._id, s);
      else await ctx.db.insert("homeSections", s);
    }
    await audit(ctx, viewer, "home.save", "homeSections");
  },
});

export const collections = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "content");
    return (await ctx.db.query("collections").collect()).sort((a, b) => a.order - b.order);
  },
});

export const saveCollection = mutation({
  args: { id: v.optional(v.id("collections")), slug: v.string(), title: vL10n, text: vL10n, image: v.string(), season: v.string(), active: v.boolean(), order: v.number() },
  handler: async (ctx, { id, ...c }) => {
    const viewer = await requirePermission(ctx, "content");
    if (!/^[a-z0-9-]{2,40}$/.test(c.slug)) throw new ConvexError("Slug invalide");
    if (id) await ctx.db.patch(id, c);
    else id = await ctx.db.insert("collections", c);
    await audit(ctx, viewer, "collection.save", "collection", c.slug);
    return id;
  },
});

// Blog ----------------------------------------------------------------------------------------

export const posts = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "content");
    return (await ctx.db.query("posts").collect()).sort((a, b) => b.publishedAt - a.publishedAt);
  },
});

export const savePost = mutation({
  args: {
    id: v.optional(v.id("posts")),
    slug: v.string(),
    title: vL10n,
    excerpt: vL10n,
    cover: v.string(),
    category: v.union(v.string(), v.null()),
    readingMinutes: v.number(),
    body: vL10n,
    publishedAt: v.number(),
    status: v.union(v.literal("published"), v.literal("draft")),
  },
  handler: async (ctx, { id, ...p }) => {
    const viewer = await requirePermission(ctx, "content");
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)) throw new ConvexError("Slug invalide");
    if (p.title.fr.trim().length < 3) throw new ConvexError("Titre requis");
    const owner = await ctx.db.query("posts").withIndex("by_slug", (q) => q.eq("slug", p.slug)).first();
    if (owner && owner._id !== id) throw new ConvexError("Slug déjà utilisé");
    if (id) await ctx.db.patch(id, { ...p, updatedAt: Date.now() });
    else id = await ctx.db.insert("posts", { ...p, updatedAt: Date.now() });
    await audit(ctx, viewer, "post.save", "post", p.slug);
    return id;
  },
});

// SEO ------------------------------------------------------------------------------------------

export const seo = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "content");
    return { meta: await ctx.db.query("seoMeta").collect(), redirects: await ctx.db.query("redirects").collect() };
  },
});

export const saveSeo = mutation({
  args: { id: v.optional(v.id("seoMeta")), path: v.string(), title: v.optional(vL10n), description: v.optional(vL10n), noindex: v.boolean() },
  handler: async (ctx, { id, ...m }) => {
    const viewer = await requirePermission(ctx, "content");
    if (!m.path.startsWith("/")) throw new ConvexError("Le chemin doit commencer par /");
    if (m.title && (m.title.fr.length > 70 || m.title.ar.length > 70)) throw new ConvexError("Titre SEO : 70 caractères max");
    if (m.description && (m.description.fr.length > 170 || m.description.ar.length > 170)) throw new ConvexError("Description : 170 caractères max");
    if (id) await ctx.db.patch(id, { ...m, updatedAt: Date.now() });
    else id = await ctx.db.insert("seoMeta", { ...m, updatedAt: Date.now() });
    await audit(ctx, viewer, "seo.save", "seoMeta", m.path);
    return id;
  },
});

export const saveRedirect = mutation({
  args: { id: v.optional(v.id("redirects")), from: v.string(), to: v.string(), statusCode: v.union(v.literal(301), v.literal(308), v.literal(302)) },
  handler: async (ctx, { id, ...r }) => {
    const viewer = await requirePermission(ctx, "content");
    if (!r.from.startsWith("/") || !(r.to.startsWith("/") || r.to.startsWith("https://"))) throw new ConvexError("Chemins invalides");
    if (r.from === r.to) throw new ConvexError("Redirection en boucle");
    if (id) await ctx.db.patch(id, r);
    else id = await ctx.db.insert("redirects", r);
    await audit(ctx, viewer, "redirect.save", "redirect", r.from, r);
    return id;
  },
});

export const removeRedirect = mutation({
  args: { id: v.id("redirects") },
  handler: async (ctx, { id }) => {
    const viewer = await requirePermission(ctx, "content");
    await ctx.db.delete(id);
    await audit(ctx, viewer, "redirect.delete", "redirect", id);
  },
});

// Reviews moderation ---------------------------------------------------------------------------

export const reviews = query({
  args: { status: v.optional(v.union(v.literal("pending"), v.literal("approved"), v.literal("rejected"))) },
  handler: async (ctx, { status }) => {
    await requirePermission(ctx, "reviews");
    return ctx.db.query("reviews").withIndex("by_status", (q) => q.eq("status", status ?? "pending")).order("desc").take(200);
  },
});

export const moderateReview = mutation({
  args: { id: v.id("reviews"), status: v.union(v.literal("approved"), v.literal("rejected")) },
  handler: async (ctx, { id, status }) => {
    const viewer = await requirePermission(ctx, "reviews");
    await ctx.db.patch(id, { status });
    await audit(ctx, viewer, "review.moderate", "review", id, status);
  },
});
