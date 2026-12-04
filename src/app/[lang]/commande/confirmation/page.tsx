import type { Metadata } from "next";
import { Suspense } from "react";
import { Confirmation } from "@/components/checkout/confirmation";
import { getBootstrap } from "@/server/catalog";

export const metadata: Metadata = { title: "Confirmation", robots: { index: false, follow: false } };

export default async function ConfirmationPage() {
  const boot = await getBootstrap();
  return (
    <div className="container-x pb-24 pt-[calc(var(--header-h)+4rem)]">
      <Suspense fallback={<div className="skeleton mx-auto h-80 max-w-2xl" />}>
        <Confirmation whatsapp={boot.settings.whatsapp} />
      </Suspense>
    </div>
  );
}
