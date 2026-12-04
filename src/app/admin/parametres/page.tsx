"use client";

import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../../../convex/_generated/api";
import { Btn, Card, Check, L10nField, PageHeader, TableSkeleton, TextInput, useSave } from "@/components/admin/ui";
import type { SiteSettings } from "@/lib/types";

export default function Settings() {
  const data = useQuery(api.admin.system.settings, {});
  if (!data) return <TableSkeleton />;
  return <SettingsForm initial={data} />;
}

function SettingsForm({ initial }: { initial: SiteSettings }) {
  const save = useMutation(api.admin.system.saveSettings);
  const { run, busy } = useSave();
  const [s, setS] = useState<SiteSettings>(initial);
  const a = s.analytics;
  return (
    <>
      <PageHeader title="Paramètres" actions={<Btn disabled={busy} onClick={() => run(() => save({ ...s, analytics: { ga4: a.ga4 || undefined, gtm: a.gtm || undefined, metaPixel: a.metaPixel || undefined, gscVerification: a.gscVerification || undefined } }))}>Enregistrer</Btn>} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Contact">
          <div className="grid gap-4 sm:grid-cols-3">
            <TextInput label="WhatsApp" hint="212XXXXXXXXX" value={s.whatsapp} onChange={(e) => setS({ ...s, whatsapp: e.target.value.replace(/\D/g, "") })} />
            <TextInput label="Téléphone affiché" value={s.phone} onChange={(e) => setS({ ...s, phone: e.target.value })} />
            <TextInput label="E-mail" value={s.email} onChange={(e) => setS({ ...s, email: e.target.value })} />
          </div>
        </Card>
        <Card title="Paiement">
          <div className="flex flex-col gap-3">
            <Check label="Paiement à la livraison (selon la ville)" checked={s.codEnabled} onChange={(codEnabled) => setS({ ...s, codEnabled })} />
            <Check label="Virement bancaire" checked={s.bankTransferEnabled} onChange={(bankTransferEnabled) => setS({ ...s, bankTransferEnabled })} />
            <Check label="Commande WhatsApp" checked={s.whatsappOrderEnabled} onChange={(whatsappOrderEnabled) => setS({ ...s, whatsappOrderEnabled })} />
            <TextInput label="Garantie par défaut (mois)" type="number" value={s.defaultWarrantyMonths} onChange={(e) => setS({ ...s, defaultWarrantyMonths: Number(e.target.value) })} />
          </div>
        </Card>
        <Card title="Suivi & intégrations">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="Google Analytics 4" placeholder="G-XXXXXXX" value={a.ga4 ?? ""} onChange={(e) => setS({ ...s, analytics: { ...a, ga4: e.target.value.trim() } })} />
            <TextInput label="Google Tag Manager" placeholder="GTM-XXXXXX" value={a.gtm ?? ""} onChange={(e) => setS({ ...s, analytics: { ...a, gtm: e.target.value.trim() } })} />
            <TextInput label="Meta Pixel" placeholder="1234567890" value={a.metaPixel ?? ""} onChange={(e) => setS({ ...s, analytics: { ...a, metaPixel: e.target.value.trim() } })} />
            <TextInput label="Search Console (jeton)" value={a.gscVerification ?? ""} onChange={(e) => setS({ ...s, analytics: { ...a, gscVerification: e.target.value.trim() } })} />
          </div>
          <p className="mt-3 text-xs text-ink-500">Si GTM est défini, GA4 doit être configuré dans GTM (pas de double comptage). Flux Merchant Center : /feeds/google-merchant.xml (produits de démonstration exclus).</p>
        </Card>
        <Card title="Bandeau">
          <L10nField label="Annonce" value={s.announcement} multiline rows={2} onChange={(announcement) => setS({ ...s, announcement })} />
        </Card>
      </div>
    </>
  );
}
