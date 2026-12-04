import type { Metadata } from "next";
import { WishlistView } from "@/components/account/saved-lists";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getBootstrap } from "@/server/catalog";
import { getLocale } from "@/server/locale";

export const metadata: Metadata = { title: "Favoris", robots: { index: false, follow: false } };

export default async function WishlistPage() {
  const dict = getDictionary(await getLocale());
  const boot = await getBootstrap();
  return (
    <div className="container-x pb-24 pt-[calc(var(--header-h)+3rem)]">
      <h1 className="mb-12 text-headline font-medium text-forest">{dict.wishlist.title}</h1>
      <WishlistView brands={boot.brands} whatsapp={boot.settings.whatsapp} />
    </div>
  );
}
