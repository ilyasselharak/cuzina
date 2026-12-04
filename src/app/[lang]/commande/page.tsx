import type { Metadata } from "next";
import { Checkout } from "@/components/checkout/checkout-form";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getBootstrap } from "@/server/catalog";
import { getLocale } from "@/server/locale";

export const metadata: Metadata = { title: "Commande", robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const boot = await getBootstrap();
  return (
    <div className="container-x pb-24 pt-[calc(var(--header-h)+3rem)]">
      <h1 className="mb-12 text-headline font-medium text-forest">{dict.checkout.title}</h1>
      <Checkout zones={boot.deliveryZones} settings={boot.settings} />
    </div>
  );
}
