import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { vCard, vL10n, vModel3D } from "./lib/validators";

/**
 * CUZINA data model. Products are normalised: translations, media, specs, variants, hotspots,
 * FAQ and inventory live in their own tables, so each can be edited and audited independently.
 */
export default defineSchema({
  categories: defineTable({
    slug: v.string(),
    name: vL10n,
    tagline: vL10n,
    description: vL10n,
    guide: v.optional(vL10n),
    synonyms: v.array(v.string()),
    image: v.string(),
    filters: v.array(v.string()),
    order: v.number(),
    active: v.boolean(),
  }).index("by_slug", ["slug"]),

  brands: defineTable({
    slug: v.string(),
    name: v.string(),
    origin: vL10n,
    description: vL10n,
    logo: v.optional(v.string()),
    demo: v.boolean(),
    active: v.boolean(),
  }).index("by_slug", ["slug"]),

  products: defineTable({
    slug: v.string(),
    sku: v.string(),
    modelRef: v.string(),
    brand: v.string(),
    category: v.string(),
    price: v.number(),
    compareAtPrice: v.optional(v.union(v.number(), v.null())),
    status: v.union(v.literal("active"), v.literal("draft"), v.literal("archived")),
    isNew: v.optional(v.boolean()),
    bestSeller: v.optional(v.boolean()),
    featured: v.optional(v.boolean()),
    collections: v.array(v.string()),
    attributes: v.record(v.string(), v.union(v.number(), v.string())),
    dimensions: v.optional(v.object({ widthMm: v.number(), heightMm: v.number(), depthMm: v.number(), weightKg: v.optional(v.number()) })),
    warrantyMonths: v.number(),
    spin: v.optional(v.union(v.array(v.string()), v.null())),
    canonical: v.optional(v.union(v.string(), v.null())),
    demo: v.boolean(),
    /** Normalised FR/AR/Darija text used by search. */
    searchText: v.string(),
    /** Denormalised read model for listings, rebuilt on every product write. */
    card: v.optional(vCard),
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_sku", ["sku"])
    .index("by_status", ["status"])
    .index("by_category_status", ["category", "status"])
    .index("by_brand_status", ["brand", "status"]),

  productTranslations: defineTable({
    productId: v.id("products"),
    locale: v.union(v.literal("fr"), v.literal("ar")),
    name: v.string(),
    short: v.string(),
    description: v.string(),
    seoTitle: v.optional(v.string()),
    metaDescription: v.optional(v.string()),
  }).index("by_product_locale", ["productId", "locale"]),

  productImages: defineTable({
    productId: v.id("products"),
    src: v.string(),
    storageId: v.optional(v.id("_storage")),
    kind: v.union(v.literal("studio"), v.literal("lifestyle"), v.literal("detail"), v.literal("dimensions")),
    alt: vL10n,
    width: v.number(),
    height: v.number(),
    order: v.number(),
  }).index("by_product", ["productId", "order"]),

  productVideos: defineTable({
    productId: v.id("products"),
    src: v.string(),
    poster: v.string(),
    title: vL10n,
  }).index("by_product", ["productId"]),

  models3d: defineTable({
    productId: v.id("products"),
    model: vModel3D,
    storageId: v.optional(v.id("_storage")),
  }).index("by_product", ["productId"]),

  productHotspots: defineTable({
    productId: v.id("products"),
    key: v.string(),
    position: v.array(v.number()),
    imagePos: v.array(v.number()),
    title: vL10n,
    text: vL10n,
    order: v.number(),
  }).index("by_product", ["productId", "order"]),

  productSpecs: defineTable({
    productId: v.id("products"),
    group: vL10n,
    label: vL10n,
    value: vL10n,
    order: v.number(),
  }).index("by_product", ["productId", "order"]),

  productVariants: defineTable({
    productId: v.id("products"),
    sku: v.string(),
    finish: v.string(),
    label: vL10n,
    priceDelta: v.number(),
    order: v.number(),
  })
    .index("by_product", ["productId", "order"])
    .index("by_sku", ["sku"]),

  productFaqs: defineTable({
    productId: v.id("products"),
    q: vL10n,
    a: vL10n,
    order: v.number(),
  }).index("by_product", ["productId", "order"]),

  inventory: defineTable({
    productId: v.id("products"),
    sku: v.string(),
    stock: v.number(),
    lowStockThreshold: v.number(),
    updatedAt: v.number(),
  })
    .index("by_sku", ["sku"])
    .index("by_product", ["productId"]),

  orders: defineTable({
    number: v.string(),
    /** Random secret: the confirmation page needs number + token (no enumeration). */
    token: v.string(),
    customer: v.object({ name: v.string(), phone: v.string(), city: v.string(), zoneId: v.string(), address: v.string(), notes: v.optional(v.string()) }),
    customerId: v.optional(v.id("customers")),
    userId: v.optional(v.string()),
    locale: v.union(v.literal("fr"), v.literal("ar")),
    items: v.array(
      v.object({ productId: v.id("products"), sku: v.string(), slug: v.string(), name: v.string(), finish: v.optional(v.string()), unitPrice: v.number(), qty: v.number(), image: v.string() }),
    ),
    subtotal: v.number(),
    discount: v.number(),
    deliveryFee: v.number(),
    total: v.number(),
    couponCode: v.optional(v.string()),
    paymentMethod: v.union(v.literal("cod"), v.literal("transfer"), v.literal("whatsapp")),
    status: v.union(v.literal("pending"), v.literal("confirmed"), v.literal("shipped"), v.literal("delivered"), v.literal("cancelled"), v.literal("returned")),
    history: v.array(v.object({ status: v.string(), at: v.number(), by: v.optional(v.string()), note: v.optional(v.string()) })),
    source: v.union(v.literal("web"), v.literal("whatsapp"), v.literal("admin")),
    createdAt: v.number(),
  })
    .index("by_number", ["number"])
    .index("by_status", ["status", "createdAt"])
    .index("by_created", ["createdAt"])
    .index("by_customer", ["customerId", "createdAt"])
    .index("by_user", ["userId", "createdAt"]),

  customers: defineTable({
    phone: v.string(),
    name: v.string(),
    city: v.string(),
    address: v.string(),
    userId: v.optional(v.string()),
    orders: v.number(),
    totalSpent: v.number(),
    createdAt: v.number(),
    lastOrderAt: v.number(),
    note: v.optional(v.string()),
  })
    .index("by_phone", ["phone"])
    .index("by_last_order", ["lastOrderAt"]),

  wishlists: defineTable({
    userId: v.string(),
    productIds: v.array(v.string()),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  reviews: defineTable({
    productId: v.id("products"),
    author: v.string(),
    rating: v.number(),
    text: v.string(),
    locale: v.union(v.literal("fr"), v.literal("ar")),
    /** Only moderated, genuine reviews are published. Linked order = verified purchase. */
    status: v.union(v.literal("pending"), v.literal("approved"), v.literal("rejected")),
    orderId: v.optional(v.id("orders")),
    createdAt: v.number(),
  })
    .index("by_product_status", ["productId", "status"])
    .index("by_status", ["status", "createdAt"]),

  coupons: defineTable({
    code: v.string(),
    type: v.union(v.literal("percent"), v.literal("fixed")),
    value: v.number(),
    minSubtotal: v.number(),
    startsAt: v.optional(v.number()),
    endsAt: v.optional(v.number()),
    maxUses: v.optional(v.number()),
    uses: v.number(),
    active: v.boolean(),
    label: v.optional(v.string()),
  }).index("by_code", ["code"]),

  deliveryZones: defineTable({
    zoneId: v.string(),
    city: vL10n,
    fee: v.number(),
    freeFrom: v.optional(v.union(v.number(), v.null())),
    days: vL10n,
    cod: v.boolean(),
    active: v.boolean(),
    order: v.number(),
  }).index("by_zone", ["zoneId"]),

  collections: defineTable({
    slug: v.string(),
    title: vL10n,
    text: vL10n,
    image: v.string(),
    season: v.string(),
    active: v.boolean(),
    order: v.number(),
  }).index("by_slug", ["slug"]),

  homeSections: defineTable({
    key: v.string(),
    enabled: v.boolean(),
    order: v.number(),
    title: v.optional(vL10n),
    subtitle: v.optional(vL10n),
    /** Product slugs pinned to the section (featured, kitchen slots…). */
    items: v.optional(v.array(v.string())),
    config: v.optional(v.record(v.string(), v.string())),
  }).index("by_key", ["key"]),

  posts: defineTable({
    slug: v.string(),
    title: vL10n,
    excerpt: vL10n,
    cover: v.string(),
    category: v.union(v.string(), v.null()),
    readingMinutes: v.number(),
    body: vL10n,
    publishedAt: v.number(),
    status: v.union(v.literal("published"), v.literal("draft")),
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_status", ["status", "publishedAt"]),

  seoMeta: defineTable({
    path: v.string(),
    title: v.optional(vL10n),
    description: v.optional(vL10n),
    noindex: v.boolean(),
    updatedAt: v.number(),
  }).index("by_path", ["path"]),

  redirects: defineTable({
    from: v.string(),
    to: v.string(),
    statusCode: v.union(v.literal(301), v.literal(308), v.literal(302)),
  }).index("by_from", ["from"]),

  settings: defineTable({
    key: v.string(),
    value: v.any(),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  media: defineTable({
    storageId: v.id("_storage"),
    name: v.string(),
    contentType: v.string(),
    size: v.number(),
    alt: v.optional(vL10n),
    kind: v.union(v.literal("image"), v.literal("video"), v.literal("model"), v.literal("other")),
    createdAt: v.number(),
  }).index("by_created", ["createdAt"]),

  newsletter: defineTable({
    email: v.string(),
    locale: v.string(),
    createdAt: v.number(),
  }).index("by_email", ["email"]),

  counters: defineTable({ name: v.string(), value: v.number() }).index("by_name", ["name"]),

  auditLogs: defineTable({
    at: v.number(),
    actorId: v.string(),
    actorEmail: v.string(),
    action: v.string(),
    entity: v.string(),
    entityId: v.optional(v.string()),
    details: v.optional(v.string()),
  })
    .index("by_at", ["at"])
    .index("by_entity", ["entity", "at"]),
});
