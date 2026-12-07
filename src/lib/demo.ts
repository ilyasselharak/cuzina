/**
 * Demo catalogue items (`demo: true` on products and brands) are fictional. They stay visible to
 * visitors but must never be indexed, listed in the sitemap, sent to Merchant Center, or described
 * with Product/Offer structured data. Real items (`demo: false`) are unaffected.
 */
export const isDemo = (item: { demo?: boolean | null }) => item.demo === true;

/** Keeps only real (non-demo) items. */
export const withoutDemo = <T extends { demo?: boolean | null }>(items: T[]): T[] => items.filter((i) => !isDemo(i));
