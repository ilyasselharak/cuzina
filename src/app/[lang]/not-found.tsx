import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x grid min-h-[80vh] place-items-center pt-[var(--header-h)] text-center">
      <div>
        <p className="font-mono text-sm text-champagne-800">404</p>
        <h1 className="mt-4 text-headline font-medium text-forest">Page introuvable · الصفحة غير موجودة</h1>
        <p className="mx-auto mt-4 max-w-md text-ink-600">Cette page n&apos;existe pas ou a été déplacée.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="bg-forest px-6 py-3 text-sm font-semibold text-ivory">الرئيسية</Link>
          <Link href="/fr" className="border border-forest px-6 py-3 text-sm font-semibold text-forest">Accueil</Link>
        </div>
      </div>
    </div>
  );
}
