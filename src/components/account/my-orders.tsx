"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useI18n } from "@/components/providers/i18n";
import { formatMAD } from "@/lib/money";

export function MyOrders() {
  const { dict, locale } = useI18n();
  const orders = useQuery(api.orders.mine, {});
  if (!orders?.length) return null;
  return (
    <section className="mt-16">
      <h2 className="text-title font-medium text-forest">{dict.account.orders}</h2>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {orders.map((o) => (
          <li key={o.number} className="flex flex-wrap items-center justify-between gap-2 py-4 text-sm">
            <span className="font-semibold text-forest" dir="ltr">{o.number}</span>
            <span className="text-ink-600">{new Date(o.createdAt).toLocaleDateString(locale === "ar" ? "ar-MA" : "fr-MA")}</span>
            <span className="uppercase tracking-wider text-champagne-800">{o.status}</span>
            <span className="font-semibold tabular-nums">{formatMAD(o.total, locale)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
