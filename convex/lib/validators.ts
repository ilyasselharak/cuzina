import { v } from "convex/values";

export const vL10n = v.object({ fr: v.string(), ar: v.string() });

const vParts = v.array(v.union(v.literal("doors"), v.literal("drawer"), v.literal("lid"), v.literal("basket")));

export const vModel3D = v.union(
  v.object({ type: v.literal("procedural"), preset: v.string(), finish: v.string(), verified: v.boolean(), animatedParts: vParts }),
  v.object({
    type: v.literal("glb"),
    url: v.string(),
    verified: v.boolean(),
    draco: v.optional(v.boolean()),
    animatedParts: vParts,
    clips: v.optional(v.array(v.string())),
  }),
);

export const vCard = v.object({
  name: vL10n,
  short: vL10n,
  images: v.array(v.object({ src: v.string(), alt: vL10n, width: v.number(), height: v.number() })),
  stock: v.number(),
  finishes: v.array(v.string()),
  hasModel: v.boolean(),
});
