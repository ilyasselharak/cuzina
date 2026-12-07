import type { Metadata } from "next";
import { GuidesSection } from "@/components/home/sections";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageMetadata } from "@/server/metadata";
import { getPosts } from "@/server/catalog";
import { getLocale } from "@/server/locale";
import { PageIntro } from "@/components/catalog/catalog-view";
import Link from "next/link";
import Image from "next/image";
import { localePath } from "@/lib/i18n/config";

export async function generateMetadata({ params }: PageProps<"/[lang]/guides">): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  return pageMetadata({
    locale,
    path: "/guides",
    title: locale === "ar" ? "أدلة شراء الأجهزة المنزلية" : "Guides d'achat électroménager",
    description: locale === "ar" ? "كيف تختار ثلاجتك وغسالتك ومكيفك وسخان الماء: نصائح واضحة." : "Comment choisir son frigo, sa machine à laver, son climatiseur ou son chauffe-eau : nos conseils clairs.",
  });
}

export default async function GuidesPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const posts = await getPosts();
  void GuidesSection;
  return (
    <div className="container-x pb-24 pt-[calc(var(--header-h)+3rem)]">
      <PageIntro eyebrow={dict.home.guides} title={dict.home.guidesTitle} />
      <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={localePath(locale, `/guides/${p.slug}`)} className="group block">
              <div className="relative aspect-[4/3] overflow-hidden bg-forest">
                <Image src={p.cover} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-[1400ms] group-hover:scale-105" />
              </div>
              <p className="mt-5 text-xs text-ink-500">{p.readingMinutes} {dict.home.minutes}</p>
              <h2 className="mt-2 text-[1.35rem] font-medium leading-snug tracking-tight text-forest group-hover:underline">{p.title[locale]}</h2>
              <p className="mt-2 text-[0.94rem] leading-relaxed text-ink-600">{p.excerpt[locale]}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
