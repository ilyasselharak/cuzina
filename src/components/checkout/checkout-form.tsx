"use client";

import { useMutation, useQuery } from "convex/react";
import { ConvexError } from "convex/values";
import { Lock, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { api } from "../../../convex/_generated/api";
import { WhatsAppIcon } from "@/components/product/actions";
import { convexConfigured } from "@/components/providers/convex";
import { useI18n } from "@/components/providers/i18n";
import { buttonClass } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { track } from "@/lib/analytics";
import { formatMAD } from "@/lib/money";
import { normalizeMoroccanPhone } from "@/lib/phone";
import { useCart, useHydrated, type CartItem } from "@/lib/stores";
import { cn } from "@/lib/utils";
import type { DeliveryZone, SiteSettings } from "@/lib/types";
import { isRealPhone } from "@/lib/contact";
import { whatsappLink } from "@/lib/whatsapp";

type Props = { zones: DeliveryZone[]; settings: SiteSettings };

export function Checkout(props: Props) {
  const { dict, href } = useI18n();
  const hydrated = useHydrated();
  const items = useCart((s) => s.items);
  if (!hydrated) return <div className="skeleton h-[480px]" aria-busy="true" />;
  if (!items.length)
    return (
      <div className="flex flex-col items-center py-24 text-center">
        <ShoppingBag className="h-8 w-8 text-champagne-800" strokeWidth={1.3} />
        <p className="mt-5 text-xl font-medium text-forest">{dict.cart.empty}</p>
        <Link href={href("/boutique")} className={buttonClass("primary", "md", "mt-8")}>{dict.cart.emptyCta}</Link>
      </div>
    );
  return convexConfigured ? <ConnectedCheckout {...props} items={items} /> : <CheckoutForm {...props} items={items} quote={null} submit={null} />;
}

function ConnectedCheckout(props: Props & { items: CartItem[] }) {
  const [zoneId, setZoneId] = useState("");
  const [coupon, setCoupon] = useState<string | undefined>();
  const lines = props.items.map((i) => ({ productId: i.productId, sku: i.sku, qty: i.qty }));
  const quote = useQuery(api.orders.quote, { lines, zoneId: zoneId || undefined, couponCode: coupon });
  const create = useMutation(api.orders.create);
  return <CheckoutForm {...props} quote={quote && !("error" in quote) ? quote : null} quoteError={quote && "error" in quote ? quote.error : null} submit={create} zoneId={zoneId} setZoneId={setZoneId} coupon={coupon} setCoupon={setCoupon} />;
}

type Quote = { subtotal: number; discount: number; deliveryFee: number; total: number; couponError?: string | null; couponLabel: string | null; codAvailable: boolean; transferAvailable: boolean; unavailable: string[] };
type Submit = ReturnType<typeof useMutation<typeof api.orders.create>>;

function CheckoutForm({
  zones,
  settings,
  items,
  quote,
  quoteError,
  submit,
  zoneId: zoneIdProp,
  setZoneId: setZoneIdProp,
  coupon,
  setCoupon,
}: Props & { items: CartItem[]; quote: Quote | null; quoteError?: string | null; submit: Submit | null; zoneId?: string; setZoneId?: (v: string) => void; coupon?: string; setCoupon?: (v: string | undefined) => void }) {
  const { dict, locale, href, t } = useI18n();
  const router = useRouter();
  const clear = useCart((s) => s.clear);
  const [localZone, setLocalZone] = useState("");
  const zoneId = zoneIdProp ?? localZone;
  const setZoneId = setZoneIdProp ?? setLocalZone;
  const [form, setForm] = useState({ name: "", phone: "", address: "", notes: "", website: "" });
  const [payment, setPayment] = useState<"cod" | "transfer">("cod");
  const [couponInput, setCouponInput] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const zone = zones.find((z) => z.id === zoneId);
  const clientSubtotal = items.reduce((n, i) => n + i.unitPrice * i.qty, 0);
  const fallbackFee = zone ? (zone.freeFrom != null && clientSubtotal >= zone.freeFrom ? 0 : zone.fee) : 0;
  const totals = quote ?? { subtotal: clientSubtotal, discount: 0, deliveryFee: fallbackFee, total: clientSubtotal + fallbackFee };
  const codAvailable = quote ? quote.codAvailable : settings.codEnabled && Boolean(zone?.cod ?? true);
  const transferAvailable = quote ? quote.transferAvailable : settings.bankTransferEnabled;

  // Effective method follows what the chosen city allows.
  const method: "cod" | "transfer" = payment === "transfer" && transferAvailable ? "transfer" : codAvailable || !transferAvailable ? "cod" : "transfer";

  const waLink = useMemo(() => whatsappLink(settings.whatsapp, items.map((i) => ({ name: t(i.name), sku: i.sku, qty: i.qty, price: i.unitPrice })), locale), [items, settings.whatsapp, locale, t]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = dict.checkout.errors.name;
    if (!normalizeMoroccanPhone(form.phone)) e.phone = dict.checkout.errors.phone;
    if (!zoneId) e.city = dict.checkout.errors.city;
    if (form.address.trim().length < 5) e.address = dict.checkout.errors.address;
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) document.getElementById(`co-${first}`)?.focus();
    return !first;
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setServerError(null);
    if (!validate()) return;
    if (!submit) {
      setServerError(dict.checkout.errors.offline);
      return;
    }
    if (method === "cod" && !codAvailable) return;
    setState("sending");
    try {
      const res = await submit({
        locale,
        customer: { name: form.name, phone: form.phone, zoneId, address: form.address, notes: form.notes || undefined },
        lines: items.map((i) => ({ productId: i.productId, sku: i.sku, qty: i.qty })),
        couponCode: coupon,
        paymentMethod: method,
        website: form.website || undefined,
      });
      // Purchase is keyed by order number: a refresh can never count it twice.
      track(
        "purchase",
        { transaction_id: res.number, value: res.total, shipping: totals.deliveryFee, coupon, items: items.map((i) => ({ item_id: i.sku, item_name: i.name.fr, price: i.unitPrice, quantity: i.qty })) },
        res.number,
      );
      clear();
      router.push(`${href("/commande/confirmation")}?n=${encodeURIComponent(res.number)}&t=${res.token}`);
    } catch (err) {
      setState("error");
      setServerError(err instanceof ConvexError ? String(err.data) : dict.checkout.errors.generic);
    }
  };

  const err = (k: string) => (errors[k] ? { "aria-invalid": true, "aria-describedby": `co-${k}-error` } : {});
  const radio = (checked: boolean, disabled?: boolean) => cn("flex cursor-pointer gap-4 border p-5 transition", checked ? "border-forest bg-white/60" : "border-line-strong hover:border-forest/50", disabled && "cursor-not-allowed opacity-50");

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
      <div className="space-y-12">
        <section aria-labelledby="co-contact">
          <h2 id="co-contact" className="text-title font-medium text-forest">{dict.checkout.contact}</h2>
          <p className="mt-2 text-sm text-ink-500">{dict.checkout.guest}</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <Field label={dict.checkout.name} htmlFor="co-name" error={errors.name} className="sm:col-span-2">
              <Input id="co-name" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} {...err("name")} />
            </Field>
            <Field label={dict.checkout.phone} htmlFor="co-phone" error={errors.phone} hint={dict.checkout.phoneHint}>
              <Input id="co-phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="06 12 34 56 78" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} {...err("phone")} className="rtl:text-right" />
            </Field>
            <Field label={dict.checkout.city} htmlFor="co-city" error={errors.city}>
              <Select id="co-city" value={zoneId} onChange={(e) => setZoneId(e.target.value)} {...err("city")}>
                <option value="">{dict.checkout.chooseCity}</option>
                {zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.city[locale]} — {z.fee === 0 ? dict.checkout.free : formatMAD(z.fee, locale)} · {z.days[locale]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={dict.checkout.address} htmlFor="co-address" error={errors.address} hint={dict.checkout.addressHint} className="sm:col-span-2">
              <Textarea id="co-address" autoComplete="street-address" rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} {...err("address")} />
            </Field>
            <Field label={dict.checkout.notes} htmlFor="co-notes" className="sm:col-span-2">
              <Textarea id="co-notes" rows={2} maxLength={500} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </Field>
            <div className="hidden" aria-hidden>
              <label htmlFor="co-website">Website</label>
              <input id="co-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
            </div>
          </div>
        </section>

        <section aria-labelledby="co-pay">
          <h2 id="co-pay" className="text-title font-medium text-forest">{dict.checkout.payment}</h2>
          <div className="mt-6 grid gap-3" role="radiogroup" aria-labelledby="co-pay">
            <label className={radio(method === "cod", !codAvailable)}>
              <input type="radio" name="payment" value="cod" className="mt-1 accent-forest" checked={method === "cod"} disabled={!codAvailable} onChange={() => setPayment("cod")} />
              <span>
                <span className="block font-semibold text-forest">{dict.checkout.cod}</span>
                <span className="mt-1 block text-sm text-ink-600">{codAvailable ? dict.checkout.codText : dict.checkout.codUnavailable}</span>
              </span>
            </label>
            {transferAvailable && (
              <label className={radio(method === "transfer")}>
                <input type="radio" name="payment" value="transfer" className="mt-1 accent-forest" checked={method === "transfer"} onChange={() => setPayment("transfer")} />
                <span>
                  <span className="block font-semibold text-forest">{dict.checkout.transfer}</span>
                  <span className="mt-1 block text-sm text-ink-600">{dict.checkout.transferText}</span>
                </span>
              </label>
            )}
          </div>
        </section>
      </div>

      <aside className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start" aria-labelledby="co-summary">
        <div className="bg-ivory-200 p-6 sm:p-8">
          <h2 id="co-summary" className="text-lg font-semibold text-forest">{dict.checkout.summary}</h2>
          <ul className="mt-6 divide-y divide-line">
            {items.map((i) => (
              <li key={i.sku} className={cn("flex gap-4 py-4", quote?.unavailable.includes(i.sku) && "opacity-60")}>
                <span className="relative h-20 w-16 shrink-0 overflow-hidden bg-[#eee8dc]">
                  {i.image && <Image src={i.image} alt="" fill sizes="64px" className="object-cover" />}
                  <span className="absolute end-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-forest px-1 text-[0.65rem] font-bold text-ivory">{i.qty}</span>
                </span>
                <span className="min-w-0 flex-1 text-[0.88rem] font-medium leading-snug text-forest">
                  {t(i.name)}
                  {quote?.unavailable.includes(i.sku) && <span className="mt-1 block text-xs text-danger">{dict.product.outOfStock}</span>}
                </span>
                <span className="text-[0.9rem] font-semibold tabular-nums text-forest">{formatMAD(i.unitPrice * i.qty, locale)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex gap-2 border-t border-line pt-5">
            <label htmlFor="co-coupon" className="sr-only">{dict.checkout.coupon}</label>
            <input id="co-coupon" value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} placeholder={dict.checkout.coupon} className="h-11 min-w-0 flex-1 border border-line-strong bg-white/60 px-3 text-sm uppercase focus:border-forest focus:outline-none" dir="ltr" />
            <button type="button" disabled={!submit || !couponInput.trim()} onClick={() => setCoupon?.(couponInput.trim() || undefined)} className="h-11 border border-forest px-4 text-sm font-semibold text-forest hover:bg-forest hover:text-ivory disabled:opacity-40">
              {dict.checkout.applyCoupon}
            </button>
          </div>
          {coupon && quote?.couponError && <p className="mt-2 text-xs text-danger" role="alert">{locale === "ar" ? "رمز غير صالح" : "Code non valide"}{quote.couponError === "minimum" ? (locale === "ar" ? " (الحد الأدنى غير مستوفى)" : " (minimum non atteint)") : ""}</p>}

          <dl className="mt-5 space-y-2.5 text-[0.92rem]">
            <div className="flex justify-between"><dt className="text-ink-600">{dict.cart.subtotal}</dt><dd className="tabular-nums">{formatMAD(totals.subtotal, locale)}</dd></div>
            {totals.discount > 0 && <div className="flex justify-between text-champagne-800"><dt>{dict.checkout.discount}{quote?.couponLabel ? ` · ${quote.couponLabel}` : ""}</dt><dd className="tabular-nums">−{formatMAD(totals.discount, locale)}</dd></div>}
            <div className="flex justify-between"><dt className="text-ink-600">{dict.checkout.deliveryFee}</dt><dd className="tabular-nums">{!zone ? "—" : totals.deliveryFee === 0 ? dict.checkout.free : formatMAD(totals.deliveryFee, locale)}</dd></div>
            <div className="flex items-baseline justify-between border-t border-line pt-4"><dt className="font-semibold text-forest">{dict.checkout.total}</dt><dd className="text-2xl font-semibold tabular-nums text-forest">{formatMAD(totals.total, locale)}</dd></div>
          </dl>

          {(serverError || quoteError) && <p className="mt-5 border border-danger/30 bg-danger/5 p-3 text-sm text-danger" role="alert">{serverError ?? quoteError}</p>}

          <button type="submit" disabled={state === "sending" || (method === "cod" && !codAvailable && Boolean(zone))} className={buttonClass("primary", "lg", "mt-6 w-full")}>
            <Lock className="h-4 w-4" strokeWidth={1.8} />
            {state === "sending" ? dict.checkout.placing : `${dict.checkout.place} · ${formatMAD(totals.total, locale)}`}
          </button>
          {settings.whatsappOrderEnabled && isRealPhone(settings.whatsapp) && (
            <a href={waLink} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_click", { value: totals.total, context: "checkout" })} className={buttonClass("whatsapp", "md", "mt-3 w-full")}>
              <WhatsAppIcon className="h-[18px] w-[18px]" /> {dict.checkout.orWhatsapp}
            </a>
          )}
          <p className="mt-5 text-center text-xs text-ink-500">{dict.checkout.secure}</p>
        </div>
      </aside>
    </form>
  );
}
