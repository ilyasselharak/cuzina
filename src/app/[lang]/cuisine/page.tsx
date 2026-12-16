import type { Metadata } from "next";
import { InteractiveKitchen } from "@/components/home/interactive-kitchen";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { parseKitchenItems, type KitchenSlotKey, type SceneProduct } from "@/lib/kitchen";
import { pageMetadata } from "@/server/metadata";
import { getBootstrap, getProduct } from "@/server/catalog";
import { getLocale } from "@/server/locale";

export async function generateMetadata({ params }: PageProps<"/[lang]/cuisine">): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  return pageMetadata({ locale, path: "/cuisine", title: locale === "ar" ? "مطبخ تفاعلي: اكتشف الأجهزة وأثمنتها" : "Cuisine interactive : appareils et prix", description: locale === "ar" ? "تجول في مطبخ تفاعلي واضغط على النقاط لرؤية الثلاجة والفرن وغسالة الأواني والعجانة وأثمنتها في المغرب." : "Parcourez une cuisine interactive et touchez un point pour voir le réfrigérateur, le four, le lave-vaisselle ou le pétrin, avec son prix au Maroc." });
}

export default async function KitchenPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const boot = await getBootstrap();
  const items = parseKitchenItems(boot.homeSections.find((s) => s.key === "kitchen")?.items ?? []);
  const entries = await Promise.all(
    Object.entries(items).map(async ([k, slug]) => {
      const p = slug ? (await getProduct(slug))?.product : null;
      const sp: SceneProduct | null = p ? { slug: p.slug, name: p.name, price: p.price, image: p.images[0]?.src ?? "", model3d: p.model3d?.verified ? p.model3d : null, dimensions: p.dimensions ?? null } : null;
      return [k, sp] as const;
    }),
  );
  const slots = Object.fromEntries(entries) as Partial<Record<KitchenSlotKey, SceneProduct | null>>;
  return (
    <div className="pt-[var(--header-h)]">
      <div className="container-x py-12">
        <p className="eyebrow">{dict.home.kitchen}</p>
        <h1 className="mt-4 text-headline font-medium text-forest">{dict.home.kitchenTitle}</h1>
        <p className="mt-4 max-w-lg text-ink-600">{dict.home.kitchenText}</p>
      </div>
      <InteractiveKitchen slots={slots} tall />
    </div>
  );
}
