import { withoutDemo } from "@/lib/demo";
import { absoluteUrl } from "@/lib/site";
import { getBootstrap, getProduct, getProducts } from "@/server/catalog";

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);

/**
 * Google Merchant Center product feed (RSS 2.0, French, MAD).
 * Demo products are excluded: only real catalogue items may be submitted.
 */
export async function GET() {
  const [boot, products] = await Promise.all([getBootstrap(), getProducts()]);
  const brand = new Map(boot.brands.map((b) => [b.slug, b.name]));
  const cats = new Map(boot.categories.map((c) => [c.slug, c.name.fr]));
  const fee = Math.max(0, ...boot.deliveryZones.map((z) => z.fee));
  const real = withoutDemo(products);
  const items = await Promise.all(
    real.map(async (card) => {
      const p = (await getProduct(card.slug))?.product ?? card;
      const sale = p.compareAtPrice && p.compareAtPrice > p.price;
      return `<item>
<g:id>${esc(p.sku)}</g:id>
<g:title>${esc(p.name.fr)}</g:title>
<g:description>${esc(p.short.fr || p.description.fr)}</g:description>
<g:link>${absoluteUrl(`/fr/produit/${p.slug}`)}</g:link>
<g:image_link>${absoluteUrl(p.images[0]?.src ?? "")}</g:image_link>
${p.images.slice(1, 6).map((i) => `<g:additional_image_link>${absoluteUrl(i.src)}</g:additional_image_link>`).join("\n")}
<g:availability>${p.stock > 0 ? "in_stock" : "out_of_stock"}</g:availability>
<g:price>${(sale ? p.compareAtPrice! : p.price).toFixed(2)} MAD</g:price>
${sale ? `<g:sale_price>${p.price.toFixed(2)} MAD</g:sale_price>` : ""}
<g:brand>${esc(brand.get(p.brand) ?? p.brand)}</g:brand>
${p.modelRef ? `<g:mpn>${esc(p.modelRef)}</g:mpn>` : ""}
<g:condition>new</g:condition>
<g:product_type>${esc(cats.get(p.category) ?? p.category)}</g:product_type>
<g:shipping><g:country>MA</g:country><g:price>${fee.toFixed(2)} MAD</g:price></g:shipping>
</item>`;
    }),
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>CUZINA</title>
<link>${absoluteUrl("/fr")}</link>
<description>CUZINA — catalogue produits</description>
${items.join("\n")}
</channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=900" } });
}
