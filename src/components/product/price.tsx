import { cn } from "@/lib/utils";
import { formatMAD, genuineDiscount } from "@/lib/money";
import type { Locale } from "@/lib/i18n/config";

export function Price({ price, compareAt, locale, size = "md", className, previousLabel }: { price: number; compareAt?: number | null; locale: Locale; size?: "sm" | "md" | "lg"; className?: string; previousLabel: string }) {
  const d = genuineDiscount(price, compareAt);
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2.5 gap-y-1", className)}>
      <span className={cn("font-semibold tabular-nums tracking-tight text-forest", size === "lg" ? "text-[1.9rem]" : size === "md" ? "text-[1.02rem]" : "text-[0.92rem]")}>{formatMAD(price, locale)}</span>
      {d && (
        <>
          <span className={cn("tabular-nums text-ink-500 line-through decoration-1", size === "lg" ? "text-base" : "text-[0.82rem]")}>
            <span className="sr-only">{previousLabel} : </span>
            {formatMAD(d.compareAt, locale)}
          </span>
          <span className="text-[0.75rem] font-bold text-champagne-800">−{d.pct}%</span>
        </>
      )}
    </div>
  );
}

export function StockStatus({ stock, labels, className }: { stock: number; labels: { inStock: string; lowStock: string; outOfStock: string }; className?: string }) {
  const state = stock <= 0 ? "out" : stock <= 3 ? "low" : "in";
  return (
    <span className={cn("inline-flex items-center gap-2 text-[0.78rem] font-medium", state === "out" ? "text-ink-500" : state === "low" ? "text-champagne-800" : "text-success", className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", state === "out" ? "bg-ink-500/50" : state === "low" ? "bg-champagne" : "bg-success")} aria-hidden />
      {state === "out" ? labels.outOfStock : state === "low" ? labels.lowStock.replace("{n}", String(stock)) : labels.inStock}
    </span>
  );
}
