"use client";

import { useQuery } from "convex/react";
import { CheckCircle2, Circle } from "lucide-react";
import { useState } from "react";
import { api } from "../../../../convex/_generated/api";
import { RevenueChart } from "@/components/admin/charts";
import { Card, PageHeader, mad } from "@/components/admin/ui";

const EVENTS = ["view_item", "view_item_list", "select_item", "add_to_cart", "remove_from_cart", "begin_checkout", "purchase", "search", "whatsapp_click"];

export default function Analytics() {
  const [now] = useState(() => Math.floor(Date.now() / 3_600_000) * 3_600_000);
  const s = useQuery(api.admin.dashboard.stats, { days: 90, now });
  const settings = useQuery(api.admin.system.settings, {});
  const integrations = [
    ["Google Analytics 4", settings?.analytics.ga4],
    ["Google Tag Manager", settings?.analytics.gtm],
    ["Meta Pixel", settings?.analytics.metaPixel],
    ["Search Console", settings?.analytics.gscVerification],
  ] as const;
  return (
    <>
      <PageHeader title="Analytique" subtitle="Ventes sur 90 jours et état des intégrations de suivi." />
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card title="Ventes — 90 jours">{s ? <><p className="mb-2 text-sm text-ink-600">{mad(s.revenue)} · {s.orders} commandes · panier moyen {mad(s.averageBasket)}</p><RevenueChart series={s.series} /></> : <div className="skeleton h-64" />}</Card>
        <div className="space-y-6">
          <Card title="Intégrations">
            <ul className="space-y-3 text-sm">
              {integrations.map(([name, id]) => (
                <li key={name} className="flex items-center gap-3">{id ? <CheckCircle2 className="h-4 w-4 text-success" /> : <Circle className="h-4 w-4 text-ink-500" />}<span className="flex-1">{name}</span><span className="text-xs text-ink-500">{id || "non configuré"}</span></li>
              ))}
              <li className="flex items-center gap-3"><CheckCircle2 className="h-4 w-4 text-success" /><span className="flex-1">Flux Google Merchant</span><a href="/feeds/google-merchant.xml" className="text-xs font-semibold text-forest underline">ouvrir</a></li>
            </ul>
            <p className="mt-4 text-xs text-ink-500">Les identifiants se règlent dans Paramètres. Les scripts ne se chargent qu&apos;après consentement du visiteur.</p>
          </Card>
          <Card title="Événements suivis">
            <ul className="flex flex-wrap gap-1.5">{EVENTS.map((e) => <li key={e} className="bg-forest/10 px-2 py-1 font-mono text-xs text-forest">{e}</li>)}</ul>
            <p className="mt-4 text-xs text-ink-500">Dédoublonnés par session ; « purchase » est indexé sur le numéro de commande. Aucune donnée personnelle (nom, téléphone, adresse) n&apos;est envoyée.</p>
          </Card>
        </div>
      </div>
    </>
  );
}
