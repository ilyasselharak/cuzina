"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useI18n } from "@/components/providers/i18n";
import { buttonClass } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";

export function AuthForm() {
  const { dict, href } = useI18n();
  const sp = useSearchParams();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const next = sp.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : href("/compte");

  return (
    <form
      className="space-y-6"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        const res =
          mode === "in"
            ? await authClient.signIn.email({ email: form.email, password: form.password })
            : await authClient.signUp.email({ email: form.email, password: form.password, name: form.name });
        setBusy(false);
        if (res.error) setError(res.error.message ?? dict.account.error);
        // Full navigation: the session changed, so no prefetched (logged-out) route may be reused.
        else window.location.assign(safeNext);
      }}
    >
      <div role="tablist" className="grid grid-cols-2 border border-line-strong">
        {(["in", "up"] as const).map((m) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`h-11 text-sm font-semibold ${mode === m ? "bg-forest text-ivory" : "text-forest"}`}>
            {m === "in" ? dict.account.signIn : dict.account.signUp}
          </button>
        ))}
      </div>
      {mode === "up" && (
        <Field label={dict.account.name} htmlFor="au-name">
          <Input id="au-name" autoComplete="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
      )}
      <Field label={dict.account.email} htmlFor="au-email">
        <Input id="au-email" type="email" autoComplete="email" required dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </Field>
      <Field label={dict.account.password} htmlFor="au-password">
        <Input id="au-password" type="password" autoComplete={mode === "in" ? "current-password" : "new-password"} minLength={8} required dir="ltr" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      </Field>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button type="submit" disabled={busy} className={buttonClass("primary", "lg", "w-full")}>
        {busy ? dict.common.loading : mode === "in" ? dict.account.signIn : dict.account.signUp}
      </button>
      <p className="text-center text-xs text-ink-500">{dict.account.optional}</p>
    </form>
  );
}

export function AccountPanel() {
  const { dict, locale } = useI18n();
  const { data, isPending } = authClient.useSession();
  if (isPending) return <div className="skeleton h-40" />;
  if (!data) return <AuthForm />;
  const role = (data.user as { role?: string }).role;
  return (
    <div className="space-y-8">
      <p className="text-xl text-forest">
        {dict.account.welcome} <strong className="font-semibold">{data.user.name}</strong>
      </p>
      <p className="text-sm text-ink-600" dir="ltr">{data.user.email}</p>
      <div className="flex flex-wrap gap-3">
        {role && role !== "customer" && (
          <Link href="/admin" className={buttonClass("primary", "md")}>{locale === "ar" ? "لوحة الإدارة" : "Administration"}</Link>
        )}
        <button
          type="button"
          onClick={async () => {
            await authClient.signOut();
            window.location.assign(locale === "ar" ? "/" : "/fr");
          }}
          className={buttonClass("outline", "md")}
        >
          {dict.account.signOut}
        </button>
      </div>
    </div>
  );
}
