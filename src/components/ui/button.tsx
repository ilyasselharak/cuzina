import { cn } from "@/lib/utils";
import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "outline" | "ghost" | "light" | "champagne" | "whatsapp" | "link";
type Size = "sm" | "md" | "lg" | "icon";

const base =
  "group/btn relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-semibold transition-[background-color,color,border-color,transform,box-shadow] duration-300 ease-[var(--ease-out-expo)] disabled:pointer-events-none disabled:opacity-45 active:scale-[0.985]";

const variants: Record<Variant, string> = {
  primary: "bg-forest text-ivory hover:bg-forest-800 shadow-[inset_0_-1px_0_rgb(0_0_0/0.2)]",
  outline: "border border-forest/30 text-forest hover:border-forest hover:bg-forest hover:text-ivory",
  ghost: "text-forest hover:bg-forest/[0.06]",
  light: "bg-ivory text-forest hover:bg-white",
  champagne: "bg-champagne text-forest-950 hover:bg-[#d2ab7e]",
  whatsapp: "border border-[#1f7a4d]/35 text-[#14593a] hover:border-[#1f7a4d] hover:bg-[#1f7a4d] hover:text-white",
  link: "text-forest underline-offset-4 hover:underline px-0",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[0.8rem] rounded-[2px]",
  md: "h-12 px-6 text-[0.88rem] rounded-[2px]",
  lg: "h-14 px-8 text-[0.95rem] rounded-[2px]",
  icon: "h-11 w-11 rounded-full",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], variant === "link" ? "h-auto" : sizes[size], className);
}

export function Button({ variant, size, className, ...props }: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button type="button" className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
