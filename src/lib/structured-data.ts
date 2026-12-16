import type { Locale } from "./i18n/config";
import { isRealPhone } from "./contact";
import { localePath } from "./i18n/config";
import { absoluteUrl, SITE } from "./site";
import type { Brand, Product } from "./types";

export function organizationLd(settings: { phone: string; email: string; whatsapp: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE.url}/#organization`,
    name: SITE.name,
    url: SITE.url,
    logo: absoluteUrl("/icon.svg"),
    slogan: SITE.slogan.fr,
    email: settings.email,
    ...(isRealPhone(settings.phone) ? { contactPoint: [{ "@type": "ContactPoint", telephone: settings.phone, contactType: "customer service", areaServed: "MA", availableLanguage: ["fr", "ar"] }] } : {}),
    address: { "@type": "PostalAddress", addressLocality: "Casablanca", addressCountry: "MA" },
  };
}

export function websiteLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE.url}/#website`,
    url: absoluteUrl(localePath(locale, "/")),
    name: SITE.name,
    inLanguage: locale === "ar" ? "ar-MA" : "fr-MA",
    publisher: { "@id": `${SITE.url}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${absoluteUrl(localePath(locale, "/recherche"))}?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbLd(items: { name: string; path: string }[], locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(localePath(locale, it.path)) })),
  };
}

/** ItemList of the products shown on a category or brand page (names and URLs only). */
export function itemListLd(name: string, products: Product[], locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name[locale], url: absoluteUrl(localePath(locale, `/produit/${p.slug}`)) })),
  };
}

/**
 * `delivery.fee` is the highest zone fee: the markup covers the whole country, so it must never
 * announce less than what checkout can charge.
 * Product + Offer. AggregateRating is emitted ONLY from real, approved reviews.
 */
export function productLd(p: Product, brand: Brand | null, locale: Locale, reviews: { rating: number; author: string; text: string }[], delivery: { fee: number }, categoryName?: string) {
  const url = absoluteUrl(localePath(locale, `/produit/${p.slug}`));
  const offers = (p.variants.length ? p.variants : [{ sku: p.sku, priceDelta: 0, stock: p.stock, label: null }]).map((v) => ({
    "@type": "Offer",
    url,
    sku: v.sku,
    priceCurrency: "MAD",
    price: (p.price + v.priceDelta).toFixed(2),
    availability: v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@id": `${SITE.url}/#organization` },
    shippingDetails: {
      "@type": "OfferShippingDetails",
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "MA" },
      shippingRate: { "@type": "MonetaryAmount", value: delivery.fee.toFixed(2), currency: "MAD" },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
        transitTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 6, unitCode: "DAY" },
      },
    },
  }));
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: p.name[locale],
    description: p.short[locale] || p.description[locale],
    sku: p.sku,
    mpn: p.modelRef || undefined,
    image: p.images.map((i) => absoluteUrl(i.src)),
    brand: brand ? { "@type": "Brand", name: brand.name } : undefined,
    category: categoryName || p.category,
    url,
    offers: offers.length === 1 ? offers[0] : { "@type": "AggregateOffer", priceCurrency: "MAD", lowPrice: Math.min(...offers.map((o) => Number(o.price))).toFixed(2), highPrice: Math.max(...offers.map((o) => Number(o.price))).toFixed(2), offerCount: offers.length, offers },
  };
  if (p.dimensions) {
    data.width = { "@type": "QuantitativeValue", value: p.dimensions.widthMm / 10, unitCode: "CMT" };
    data.height = { "@type": "QuantitativeValue", value: p.dimensions.heightMm / 10, unitCode: "CMT" };
    data.depth = { "@type": "QuantitativeValue", value: p.dimensions.depthMm / 10, unitCode: "CMT" };
  }
  if (reviews.length > 0) {
    data.aggregateRating = { "@type": "AggregateRating", ratingValue: (reviews.reduce((n, r) => n + r.rating, 0) / reviews.length).toFixed(1), reviewCount: reviews.length };
    data.review = reviews.slice(0, 5).map((r) => ({ "@type": "Review", author: { "@type": "Person", name: r.author }, reviewRating: { "@type": "Rating", ratingValue: r.rating }, reviewBody: r.text }));
  }
  return data;
}
