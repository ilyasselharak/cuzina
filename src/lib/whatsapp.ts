import type { Locale } from "./i18n/config";
import { formatMAD } from "./money";

/** wa.me link with a pre-filled order message. Contains product data only, never customer data. */
export function whatsappLink(number: string, lines: { name: string; sku: string; qty: number; price: number }[], locale: Locale, url?: string) {
  const intro = locale === "ar" ? "السلام عليكم، أود طلب:" : "Bonjour CUZINA, je souhaite commander :";
  const body = lines.map((l) => `• ${l.name} (${l.sku}) × ${l.qty} — ${formatMAD(l.price * l.qty, locale)}`).join("\n");
  const total = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const totalLine = lines.length > 1 ? `\n${locale === "ar" ? "المجموع" : "Total"} : ${formatMAD(total, locale)}` : "";
  const text = `${intro}\n${body}${totalLine}${url ? `\n${url}` : ""}`;
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
