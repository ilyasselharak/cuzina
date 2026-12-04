import { z } from "zod";

const l10n = (max = 300, min = 0) => z.object({ fr: z.string().trim().min(min).max(max), ar: z.string().trim().max(max) });
const finish = z.enum(["inox", "black", "white", "forest", "champagne", "graphite"]);
const parts = z.array(z.enum(["doors", "drawer", "lid", "basket"]));
const url = z
  .string()
  .trim()
  .max(1000)
  .refine((s) => s.startsWith("/") || /^https:\/\//.test(s), "URL invalide");

/** Server-side validation of the admin product editor payload. */
export const productInput = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug : lettres minuscules, chiffres et tirets"),
  sku: z.string().trim().min(2).max(60),
  modelRef: z.string().trim().max(60),
  brand: z.string().trim().min(1).max(60),
  category: z.string().trim().min(1).max(60),
  name: l10n(160, 2),
  short: l10n(300),
  description: l10n(8000),
  price: z.number().int().min(0).max(1_000_000),
  compareAtPrice: z.number().int().min(0).max(1_000_000).nullable().optional(),
  stock: z.number().int().min(0).max(100_000),
  status: z.enum(["active", "draft", "archived"]),
  isNew: z.boolean().optional(),
  bestSeller: z.boolean().optional(),
  featured: z.boolean().optional(),
  collections: z.array(z.string().max(40)).max(10).default([]),
  attributes: z.record(z.string(), z.union([z.number(), z.string().max(20)])).default({}),
  dimensions: z
    .object({ widthMm: z.number().positive().max(5000), heightMm: z.number().positive().max(5000), depthMm: z.number().positive().max(5000), weightKg: z.number().positive().max(1000).optional() })
    .optional(),
  warrantyMonths: z.number().int().min(0).max(120),
  specs: z.array(z.object({ group: l10n(60), label: l10n(80, 1), value: l10n(160, 1) })).max(80),
  variants: z.array(z.object({ sku: z.string().trim().min(2).max(60), finish, label: l10n(40), priceDelta: z.number().int().min(-100_000).max(100_000), stock: z.number().int().min(0) })).max(12),
  images: z.array(z.object({ src: url, alt: l10n(200, 3), kind: z.enum(["studio", "lifestyle", "detail", "dimensions"]), width: z.number().int().positive(), height: z.number().int().positive() })).max(30),
  video: z.object({ src: url, poster: url, title: l10n(120) }).nullable().optional(),
  spin: z.array(url).max(72).nullable().optional(),
  model3d: z
    .union([
      z.object({ type: z.literal("procedural"), preset: z.string().max(40), finish, verified: z.boolean(), animatedParts: parts }),
      z.object({ type: z.literal("glb"), url, verified: z.boolean(), draco: z.boolean().optional(), animatedParts: parts, clips: z.array(z.string().max(60)).max(10).optional() }),
    ])
    .nullable()
    .optional(),
  hotspots: z
    .array(
      z.object({
        id: z.string().max(40),
        position: z.tuple([z.number(), z.number(), z.number()]),
        imagePos: z.tuple([z.number().min(0).max(100), z.number().min(0).max(100)]),
        title: l10n(80, 1),
        text: l10n(240),
      }),
    )
    .max(12),
  faq: z.array(z.object({ q: l10n(200, 3), a: l10n(1500, 3) })).max(20),
  seo: z.object({ title: l10n(70).optional(), description: l10n(170).optional(), canonical: z.string().max(500).nullable().optional() }).optional(),
});

export type ProductInput = z.infer<typeof productInput>;
