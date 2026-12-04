import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

const PRIVATE = ["/admin", "/api/", "/studio", "/panier", "/commande", "/compte", "/connexion", "/favoris", "/comparer", "/recherche", "/fr/commande", "/fr/compte", "/fr/connexion", "/fr/favoris", "/fr/comparer", "/fr/recherche", "/*?*sort=", "/*?*brand=", "/*?*min=", "/*?*max=", "/*?*a_", "/*?*view="];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Search and AI-search crawlers may read every public product page.
      { userAgent: ["Googlebot", "Bingbot", "OAI-SearchBot"], allow: "/", disallow: PRIVATE },
      { userAgent: "*", allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
