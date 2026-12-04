"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";
import { useI18n } from "@/components/providers/i18n";

const subscribe = (cb: () => void) => {
  window.addEventListener("cz-consent", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("cz-consent", cb);
    window.removeEventListener("storage", cb);
  };
};
function readConsent(): "granted" | "denied" | null {
  try {
    const v = localStorage.getItem("cz-consent");
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

/**
 * Loads GTM / GA4 / Meta Pixel only when configured AND after the visitor consents.
 * Scripts load lazily so they never compete with the LCP.
 */
export function AnalyticsScripts({ ga4, gtm, metaPixel }: { ga4?: string; gtm?: string; metaPixel?: string }) {
  const { locale } = useI18n();
  const consent = useSyncExternalStore(subscribe, readConsent, () => "unknown" as const);
  const configured = Boolean(ga4 || gtm || metaPixel);
  const decide = (v: "granted" | "denied") => {
    try {
      localStorage.setItem("cz-consent", v);
    } catch {}
    window.dispatchEvent(new Event("cz-consent"));
  };
  if (!configured) return null;
  return (
    <>
      {consent === null && configured && (
        <div role="region" aria-label="Cookies" className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-xl border border-line bg-ivory p-5 shadow-[var(--shadow-lift)] sm:inset-x-auto sm:end-6 sm:bottom-6">
          <p className="text-sm text-ink-600">
            {locale === "ar"
              ? "نستعمل ملفات تعريف الارتباط لقياس الزيارات وتحسين المتجر. لا تتم مشاركة أي معلومات شخصية."
              : "Nous utilisons des cookies de mesure d'audience pour améliorer la boutique. Aucune donnée personnelle n'est partagée."}
          </p>
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={() => decide("granted")} className="h-10 bg-forest px-5 text-sm font-semibold text-ivory">
              {locale === "ar" ? "قبول" : "Accepter"}
            </button>
            <button type="button" onClick={() => decide("denied")} className="h-10 border border-line-strong px-5 text-sm font-semibold text-forest">
              {locale === "ar" ? "رفض" : "Refuser"}
            </button>
          </div>
        </div>
      )}
      {consent === "granted" && (
        <>
          {gtm && (
            <Script id="gtm" strategy="lazyOnload">
              {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}
            </Script>
          )}
          {ga4 && !gtm && (
            <>
              <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`} strategy="lazyOnload" />
              <Script id="ga4" strategy="lazyOnload">
                {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga4}',{anonymize_ip:true});`}
              </Script>
            </>
          )}
          {metaPixel && (
            <Script id="meta-pixel" strategy="lazyOnload">
              {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixel}');fbq('track','PageView');`}
            </Script>
          )}
        </>
      )}
    </>
  );
}
