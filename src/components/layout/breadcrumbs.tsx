import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { localePath, type Locale } from "@/lib/i18n/config";
import { breadcrumbLd } from "@/lib/structured-data";

export function Breadcrumbs({ locale, items, label }: { locale: Locale; items: { name: string; path: string }[]; label: string }) {
  return (
    <>
      <nav aria-label={label} className="text-[0.78rem] text-ink-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          {items.map((it, i) => (
            <li key={it.path} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="h-3 w-3 rtl:rotate-180" aria-hidden />}
              {i === items.length - 1 ? (
                <span aria-current="page" className="text-ink-600">{it.name}</span>
              ) : (
                <Link href={localePath(locale, it.path)} className="hover:text-forest hover:underline">
                  {it.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbLd(items, locale)} />
    </>
  );
}
