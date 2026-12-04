import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountPanel } from "@/components/account/auth-form";
import { MyOrders } from "@/components/account/my-orders";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/server/locale";

export const metadata: Metadata = { title: "Compte", robots: { index: false, follow: false } };

export default async function AccountPage() {
  const dict = getDictionary(await getLocale());
  return (
    <div className="container-x max-w-3xl pb-24 pt-[calc(var(--header-h)+3rem)]">
      <h1 className="mb-10 text-headline font-medium text-forest">{dict.account.title}</h1>
      <Suspense>
        <AccountPanel />
      </Suspense>
      {process.env.NEXT_PUBLIC_CONVEX_URL && <MyOrders />}
    </div>
  );
}
