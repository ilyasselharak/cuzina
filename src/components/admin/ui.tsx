"use client";

import { ConvexError } from "convex/values";
import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useState } from "react";
import { refreshStore } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import { inputClass } from "@/components/ui/field";

// Toasts ---------------------------------------------------------------------------------------

type Toast = { id: number; text: string; tone: "ok" | "error" };
const ToastCtx = createContext<(text: string, tone?: Toast["tone"]) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex w-80 flex-col gap-2" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={cn("px-4 py-3 text-sm shadow-[var(--shadow-lift)]", t.tone === "ok" ? "bg-forest text-ivory" : "bg-danger text-white")} role={t.tone === "error" ? "alert" : "status"}>
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/** Wraps a mutation: busy state, error toast with the server message, storefront refresh. */
export function useSave() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const run = useCallback(
    async <T,>(fn: () => Promise<T>, okText = "Enregistré", opts: { refresh?: boolean } = { refresh: true }): Promise<T | undefined> => {
      setBusy(true);
      try {
        const r = await fn();
        if (opts.refresh !== false) await refreshStore().catch(() => {});
        toast(okText);
        return r;
      } catch (e) {
        toast(e instanceof ConvexError ? String(e.data) : e instanceof Error ? e.message.replace(/^.*Uncaught (ConvexError: )?/, "").split("\n")[0] : "Erreur", "error");
        return undefined;
      } finally {
        setBusy(false);
      }
    },
    [toast],
  );
  return { run, busy };
}

// Layout primitives ----------------------------------------------------------------------------

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[1.9rem] font-medium tracking-tight text-forest">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ title, children, className, actions }: { title?: string; children: React.ReactNode; className?: string; actions?: React.ReactNode }) {
  return (
    <section className={cn("border border-line bg-ivory p-6", className)}>
      {(title || actions) && (
        <div className="mb-5 flex items-center justify-between gap-3">
          {title && <h2 className="text-[0.95rem] font-semibold text-forest">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Btn({ tone = "primary", className, ...props }: React.ComponentProps<"button"> & { tone?: "primary" | "outline" | "ghost" | "danger" }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 px-4 text-[0.82rem] font-semibold transition disabled:opacity-40",
        tone === "primary" && "bg-forest text-ivory hover:bg-forest-800",
        tone === "outline" && "border border-line-strong text-forest hover:border-forest",
        tone === "ghost" && "text-forest hover:bg-forest/5",
        tone === "danger" && "border border-danger/40 text-danger hover:bg-danger hover:text-white",
        className,
      )}
      {...props}
    />
  );
}

export function Label({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <span className="mb-1.5 flex items-baseline justify-between gap-2 text-[0.75rem] font-semibold text-forest">
      {children}
      {hint && <span className="font-normal text-ink-500">{hint}</span>}
    </span>
  );
}

export function TextInput({ label, hint, className, ...props }: React.ComponentProps<"input"> & { label?: string; hint?: string }) {
  return (
    <label className={cn("block", className)}>
      {label && <Label hint={hint}>{label}</Label>}
      <input className={cn(inputClass, "h-10 text-sm")} {...props} />
    </label>
  );
}

export function TextArea({ label, hint, className, ...props }: React.ComponentProps<"textarea"> & { label?: string; hint?: string }) {
  return (
    <label className={cn("block", className)}>
      {label && <Label hint={hint}>{label}</Label>}
      <textarea className={cn(inputClass, "py-2.5 text-sm")} {...props} />
    </label>
  );
}

export function SelectInput({ label, className, children, ...props }: React.ComponentProps<"select"> & { label?: string }) {
  return (
    <label className={cn("block", className)}>
      {label && <Label>{label}</Label>}
      <select className={cn(inputClass, "h-10 text-sm")} {...props}>
        {children}
      </select>
    </label>
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink-600">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-forest" />
      {label}
    </label>
  );
}

/** French + Arabic side by side; Arabic in RTL with the Cairo font. */
export function L10nField({ label, value, onChange, multiline, rows = 3, max }: { label: string; value: { fr: string; ar: string }; onChange: (v: { fr: string; ar: string }) => void; multiline?: boolean; rows?: number; max?: number }) {
  const C = multiline ? "textarea" : "input";
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {(["fr", "ar"] as const).map((l) => (
        <label key={l} className="block">
          <Label hint={max ? `${value[l].length}/${max}` : undefined}>
            {label} · {l === "fr" ? "FR" : "AR"}
          </Label>
          <C
            dir={l === "ar" ? "rtl" : "ltr"}
            lang={l}
            rows={multiline ? rows : undefined}
            value={value[l]}
            maxLength={max}
            onChange={(e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => onChange({ ...value, [l]: e.target.value })}
            className={cn(inputClass, multiline ? "py-2.5 text-sm" : "h-10 text-sm", l === "ar" && "font-[family-name:var(--font-cairo)]", max && value[l].length > max * 0.95 && "border-champagne-600")}
          />
        </label>
      ))}
    </div>
  );
}

export const STATUS_LABEL: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  shipped: "Expédiée",
  delivered: "Livrée",
  cancelled: "Annulée",
  returned: "Retournée",
  active: "En ligne",
  draft: "Brouillon",
  archived: "Archivé",
};

export function StatusBadge({ status }: { status: string }) {
  const tone: Record<string, string> = {
    pending: "bg-champagne/25 text-champagne-800",
    confirmed: "bg-forest/10 text-forest",
    shipped: "bg-sky-100 text-sky-800",
    delivered: "bg-success/15 text-success",
    cancelled: "bg-danger/10 text-danger",
    returned: "bg-ink/10 text-ink-600",
    active: "bg-success/15 text-success",
    draft: "bg-champagne/25 text-champagne-800",
    archived: "bg-ink/10 text-ink-600",
  };
  return <span className={cn("inline-flex h-6 items-center px-2 text-[0.7rem] font-bold uppercase tracking-wider", tone[status] ?? "bg-ink/10")}>{STATUS_LABEL[status] ?? status}</span>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="border border-dashed border-line-strong px-6 py-12 text-center text-sm text-ink-500">{children}</p>;
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-2" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton h-12" />
      ))}
    </div>
  );
}

export const mad = (n: number) => `${new Intl.NumberFormat("fr-FR").format(Math.round(n))} DH`;
export const date = (t: number) => new Date(t).toLocaleString("fr-MA", { dateStyle: "short", timeStyle: "short" });
