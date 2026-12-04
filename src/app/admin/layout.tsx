import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "../globals.css";
import { AdminShell } from "@/components/admin/shell";
import { ConvexProvider } from "@/components/providers/convex";
import { I18nProvider } from "@/components/providers/i18n";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { SITE } from "@/lib/site";

const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope", display: "swap" });

export const metadata: Metadata = { metadataBase: new URL(SITE.url), title: { default: "Administration", template: "%s · CUZINA Admin" }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" dir="ltr" className={manrope.variable}>
      <body className="min-h-dvh bg-[#f3efe6] antialiased">
        <I18nProvider locale="fr" dict={getDictionary("fr")}>
          <ConvexProvider>
            <AdminShell>{children}</AdminShell>
          </ConvexProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
