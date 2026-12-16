export const SITE = {
  name: "CUZINA",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, ""),
  slogan: { fr: "L'électroménager autrement.", ar: "تجربة جديدة لعالم الأجهزة المنزلية" },
  // Placeholder contact details: replace from Admin → Paramètres before launch.
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "212600000000",
  phoneDisplay: "+212 6 00 00 00 00",
  email: "contact@cuzina.ma",
  city: "Casablanca",
  currency: "MAD",
  country: "MA",
} as const;

/** Absolute URL of a site path; already absolute URLs (uploaded photos) are returned unchanged. */
export const absoluteUrl = (path = "/") => /^https?:\/\//.test(path) ? path : `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
