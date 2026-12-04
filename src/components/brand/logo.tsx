import { cn } from "@/lib/utils";

/**
 * CUZINA wordmark: wide-tracked capitals beside a keyhole arch, the Moroccan doorway that is also
 * the silhouette of an oven door. The inner arch is champagne.
 */
export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", tone === "light" ? "text-ivory" : "text-forest", className)} dir="ltr">
      <svg viewBox="0 0 26 30" className="h-[1.55em] w-auto shrink-0" aria-hidden>
        <path d="M2.5 29V13.2a10.5 10.5 0 0 1 21 0V29" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M8.2 29v-9.6a4.8 4.8 0 0 1 9.6 0V29" fill="none" stroke="#C49A6C" strokeWidth="1.7" />
        <path d="M1 29h24" stroke="currentColor" strokeWidth="1.7" />
      </svg>
      <span className="font-sans text-[1.06em] font-semibold leading-none tracking-[0.34em]">CUZINA</span>
    </span>
  );
}
