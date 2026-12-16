import type { L10n } from "./i18n/config";

export type CategorySlug =
  | "refrigerateurs"
  | "congelateurs"
  | "machines-a-laver"
  | "lave-vaisselle"
  | "fours-electriques"
  | "plaques-de-cuisson"
  | "air-fryers"
  | "grills-panineuses"
  | "robots-petrins"
  | "blenders-mixeurs"
  | "petit-electromenager"
  | "climatiseurs"
  | "chauffages"
  | "ventilateurs"
  /** Demo catalogue only: split into climatiseurs / chauffages / ventilateurs in the real one. */
  | "chauffage-climatisation"
  | "chauffe-eau"
  | "tv-multimedia"
  | "entretien-maison";

/** Filterable attribute keys. Each category declares which ones apply. */
export type AttributeKey = "capacityL" | "capacityKg" | "powerW" | "screenIn" | "places" | "energyClass" | "btu";

export type Category = {
  slug: CategorySlug;
  name: L10n;
  tagline: L10n;
  description: L10n;
  /** Words customers type: French, Arabic and Moroccan Darija (Latin & Arabic script). */
  synonyms: string[];
  image: string;
  filters: AttributeKey[];
  order: number;
  /** Buying advice under the product list. Markdown-lite: blank-line paragraphs, "## " headings. */
  guide?: L10n;
};

export type Brand = {
  slug: string;
  name: string;
  origin: L10n;
  description: L10n;
  demo: boolean;
};

export type ProductImage = {
  src: string;
  alt: L10n;
  kind: "studio" | "lifestyle" | "detail" | "dimensions";
  width: number;
  height: number;
};

/** Procedural (built-in parametric) or uploaded GLB/GLTF model. */
export type Model3D =
  | {
      type: "procedural";
      preset: AppliancePreset;
      finish: Finish;
      /** Only verified models are shown: geometry must match the real product. */
      verified: boolean;
      animatedParts: ("doors" | "drawer" | "lid" | "basket")[];
    }
  | {
      type: "glb";
      url: string;
      verified: boolean;
      draco?: boolean;
      animatedParts: ("doors" | "drawer" | "lid" | "basket")[];
      /** GLTF animation clip names mapped to open/close controls. */
      clips?: string[];
    };

export type AppliancePreset =
  | "fridge-french"
  | "fridge-combi"
  | "fridge-single"
  | "freezer-chest"
  | "freezer-upright"
  | "washer"
  | "washer-dryer"
  | "dishwasher"
  | "oven-builtin"
  | "oven-countertop"
  | "airfryer"
  | "airfryer-dual"
  | "kettle"
  | "coffee"
  | "blender"
  | "mixer"
  | "toaster"
  | "ac-split"
  | "heater-oil"
  | "heater-fan"
  | "water-heater"
  | "water-heater-gas"
  | "tv"
  | "soundbar";

export type Finish = "inox" | "black" | "white" | "forest" | "champagne" | "graphite";

export type Hotspot = {
  id: string;
  /** Position in model space (metres), used by the 3D viewer. */
  position: [number, number, number];
  /** Position on the studio image, in % of width/height, used without WebGL. */
  imagePos: [number, number];
  title: L10n;
  text: L10n;
};

export type Spec = { group: L10n; label: L10n; value: L10n };

export type Variant = {
  sku: string;
  finish: Finish;
  label: L10n;
  /** Price difference against the base price (MAD). */
  priceDelta: number;
  stock: number;
};

export type Faq = { q: L10n; a: L10n };

export type Product = {
  id: string;
  slug: string;
  sku: string;
  modelRef: string;
  brand: string;
  category: CategorySlug;
  name: L10n;
  short: L10n;
  description: L10n;
  price: number;
  /** Previous price, only when a genuine, documented discount exists. */
  compareAtPrice?: number | null;
  stock: number;
  status: "active" | "draft" | "archived";
  isNew?: boolean;
  bestSeller?: boolean;
  featured?: boolean;
  collections?: string[];
  attributes: Partial<Record<AttributeKey, number | string>>;
  dimensions?: { widthMm: number; heightMm: number; depthMm: number; weightKg?: number };
  warrantyMonths: number;
  specs: Spec[];
  variants: Variant[];
  images: ProductImage[];
  video?: { src: string; poster: string; title: L10n } | null;
  /** 360° sequence: ordered frames, rendered in the gallery's rotation mode. */
  spin?: string[] | null;
  model3d?: Model3D | null;
  hotspots: Hotspot[];
  faq: Faq[];
  seo?: { title?: L10n; description?: L10n; canonical?: string | null };
  demo: boolean;
  updatedAt: number;
};

export type DeliveryZone = {
  id: string;
  city: L10n;
  fee: number;
  freeFrom?: number | null;
  days: L10n;
  cod: boolean;
  active: boolean;
};

export type BlogPost = {
  slug: string;
  title: L10n;
  excerpt: L10n;
  cover: string;
  category: CategorySlug | null;
  readingMinutes: number;
  /** Markdown-lite body: paragraphs separated by blank lines, "## " headings. */
  body: L10n;
  publishedAt: number;
  status: "published" | "draft";
};

export type Collection = {
  slug: string;
  title: L10n;
  text: L10n;
  image: string;
  season: "ete" | "hiver" | "ramadan" | "rentree" | "permanent";
};

export type HomeSection = {
  key: string;
  enabled: boolean;
  order: number;
  title?: L10n;
  subtitle?: L10n;
};

export type SiteSettings = {
  whatsapp: string;
  phone: string;
  email: string;
  codEnabled: boolean;
  whatsappOrderEnabled: boolean;
  bankTransferEnabled: boolean;
  defaultWarrantyMonths: number;
  announcement: L10n;
  analytics: { ga4?: string; gtm?: string; metaPixel?: string; gscVerification?: string };
};

export type CartLine = { productId: string; sku: string; qty: number };

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "returned";
