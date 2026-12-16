import type { Metadata } from "next";
import { PageIntro } from "@/components/catalog/catalog-view";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatMAD } from "@/lib/money";
import { pageMetadata } from "@/server/metadata";
import { getBootstrap } from "@/server/catalog";
import { getLocale } from "@/server/locale";

export async function generateMetadata({ params }: PageProps<"/[lang]/livraison-garantie">): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  return pageMetadata({
    locale,
    path: "/livraison-garantie",
    title: locale === "ar" ? "التوصيل والضمان في المغرب" : "Livraison et garantie au Maroc",
    description: locale === "ar" ? "رسوم ومدة التوصيل لكل مدينة مغربية، شروط الدفع عند الاستلام، الضمان وما يجب فحصه عند استلام جهازك من كوزينا." : "Frais et délais de livraison ville par ville, paiement à la réception, garantie et points à vérifier quand votre appareil arrive.",
  });
}

export default async function DeliveryPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const boot = await getBootstrap();
  const ar = locale === "ar";
  return (
    <div className="container-x pb-24 pt-[calc(var(--header-h)+3rem)]">
      <PageIntro eyebrow={dict.home.services} title={dict.footer.delivery} text={ar ? "رسوم واضحة قبل التأكيد، والدفع عند الاستلام في المدن المشمولة." : "Des frais affichés avant validation et le paiement à la livraison dans les villes desservies."} />
      <div className="grid gap-16 lg:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="zones">
          <h2 id="zones" className="text-title font-medium text-forest">{ar ? "المدن والرسوم" : "Villes et frais"}</h2>
          <table className="mt-6 w-full text-sm">
            <thead>
              <tr className="border-b border-line-strong text-start text-xs uppercase tracking-wider text-ink-500">
                <th className="py-3 text-start font-semibold">{dict.checkout.city}</th>
                <th className="py-3 text-start font-semibold">{dict.checkout.deliveryFee}</th>
                <th className="py-3 text-start font-semibold">{ar ? "المدة" : "Délai"}</th>
                <th className="py-3 text-start font-semibold">{dict.checkout.cod}</th>
              </tr>
            </thead>
            <tbody>
              {boot.deliveryZones.map((z) => (
                <tr key={z.id} className="border-b border-line">
                  <td className="py-3 font-medium text-forest">{z.city[locale]}</td>
                  <td className="py-3 tabular-nums">
                    {z.fee === 0 ? dict.checkout.free : formatMAD(z.fee, locale)}
                    {z.freeFrom ? <span className="block text-xs text-ink-500">{ar ? "مجاني ابتداءً من" : "Offerte dès"} {formatMAD(z.freeFrom, locale)}</span> : null}
                  </td>
                  <td className="py-3">{z.days[locale]}</td>
                  <td className="py-3">{z.cod ? "✓" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="space-y-8">
          <div>
            <h2 className="text-title font-medium text-forest">{ar ? "الضمان" : "Garantie"}</h2>
            <p className="mt-4 leading-relaxed text-ink-600">
              {ar
                ? "عندما يكون المنتج مضموناً تجدون المدة في صفحته. احتفظوا بالفاتورة والعلبة، واتصلوا بنا لأي طلب خدمة ما بعد البيع."
                : "Quand un produit est garanti, la durée est indiquée sur sa fiche. Conservez la facture et l'emballage, et contactez-nous pour toute demande de service après-vente."}
            </p>
          </div>
          <div>
            <h2 className="text-title font-medium text-forest">{ar ? "الاستلام" : "À la réception"}</h2>
            <p className="mt-4 leading-relaxed text-ink-600">
              {ar ? "افحصوا الجهاز أمام المُوصّل قبل التوقيع. أي ضرر ظاهر يُسجّل فوراً." : "Vérifiez l'appareil devant le livreur avant de signer. Tout dommage visible est noté immédiatement."}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
