import { notFound } from "next/navigation";
import { products } from "@/data/demo-catalog";

/** Development-only: the list of products the render script must photograph. */
export async function GET() {
  if (process.env.NODE_ENV === "production") notFound();
  return Response.json({
    products: products.map((p) => ({ slug: p.slug, spin: Boolean(p.spin) })),
    categoryHero: {
      refrigerateurs: "nordvik-refrigerateur-multiportes-nf640-inox",
      congelateurs: "nordvik-congelateur-coffre-nc300-blanc",
      "machines-a-laver": "aurel-lave-linge-hublot-aw9-blanc",
      "lave-vaisselle": "aurel-lave-vaisselle-ad14-inox",
      "fours-electriques": "maison-volta-four-encastrable-mv72-noir",
      "air-fryers": "sora-air-fryer-sf55-noir",
      "petit-electromenager": "maison-volta-robot-patissier-mr55-vert-foret",
      "chauffage-climatisation": "atlas-home-radiateur-bain-huile-ah25",
      "chauffe-eau": "kelvio-chauffe-eau-electrique-ke80",
      "tv-multimedia": "sora-televiseur-4k-st55",
    },
    collectionHero: {
      ete: "kelvio-climatiseur-inverter-kc12-blanc",
      hiver: "atlas-home-radiateur-bain-huile-ah25",
      ramadan: "maison-volta-four-encastrable-mv72-noir",
    },
  });
}
