import { cn } from "@/lib/utils";

const tones = {
  forest: "bg-forest text-ivory",
  champagne: "bg-champagne text-forest-950",
  outline: "border border-forest/25 text-forest bg-ivory/80 backdrop-blur",
  demo: "border border-dashed border-champagne-800/50 text-champagne-800 bg-ivory/90",
} as const;

export function Badge({ tone = "outline", className, children }: { tone?: keyof typeof tones; className?: string; children: React.ReactNode }) {
  return <span className={cn("inline-flex h-6 items-center px-2.5 text-[0.66rem] font-bold uppercase tracking-[0.14em] rtl:tracking-normal", tones[tone], className)}>{children}</span>;
}
