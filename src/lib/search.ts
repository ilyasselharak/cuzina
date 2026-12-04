/**
 * Instant, typo-tolerant catalogue search in French, Arabic and Moroccan Darija.
 * Runs on the client over a compact index so results appear as the customer types.
 */
import type { CategorySlug } from "./types";

export type SearchDoc = {
  id: string;
  slug: string;
  name: { fr: string; ar: string };
  brand: string;
  category: CategorySlug;
  price: number;
  image: string;
  sku: string;
  inStock: boolean;
  /** Pre-normalized searchable text (names, brand, category names and synonyms). */
  text: string;
};

const AR_DIACRITICS = /[ً-ٰٟـ]/g;

/** Lowercase, strip accents & Arabic diacritics, unify Arabic letter variants. */
export function normalize(input: string) {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(AR_DIACRITICS, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[’'`´]/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Strips the Arabic definite article so "الثلاجة" matches "ثلاجة". */
const stripArticle = (w: string) => (w.length > 3 && w.startsWith("ال") ? w.slice(2) : w);

export function tokens(input: string) {
  return normalize(input).split(" ").filter(Boolean).map(stripArticle);
}

/** Damerau-free Levenshtein, capped, for short tokens. */
function distance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

function tokenScore(q: string, words: string[]) {
  let best = 0;
  for (const w of words) {
    if (w === q) return 10;
    if (w.startsWith(q)) best = Math.max(best, q.length >= 2 ? 7 : 3);
    else if (q.length >= 4 && w.includes(q)) best = Math.max(best, 5);
    else if (q.length >= 4) {
      const max = q.length >= 7 ? 2 : 1;
      if (distance(q, w.slice(0, q.length + 1), max) <= max) best = Math.max(best, 3);
    }
  }
  return best;
}

export function searchDocs(docs: SearchDoc[], query: string, limit = 24) {
  const q = tokens(query);
  if (!q.length) return [];
  const scored: { doc: SearchDoc; score: number }[] = [];
  for (const doc of docs) {
    const words = doc.text.split(" ").map(stripArticle);
    let score = 0;
    let matched = 0;
    for (const t of q) {
      const s = tokenScore(t, words);
      if (s > 0) matched++;
      score += s;
    }
    // Every query word must match something (AND), except one miss allowed on long queries.
    if (matched === q.length || (q.length >= 3 && matched >= q.length - 1)) {
      if (doc.inStock) score += 1;
      scored.push({ doc, score });
    }
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.doc);
}
