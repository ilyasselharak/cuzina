"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/components/providers/i18n";
import { useCompare, useHydrated } from "@/lib/stores";

export function CompareBar() {
  const { dict, href } = useI18n();
  const ids = useCompare((s) => s.ids);
  const clear = useCompare((s) => s.clear);
  const hydrated = useHydrated();
  const pathname = usePathname();
  const show = hydrated && ids.length > 0 && !pathname.includes("/comparer") && !pathname.includes("/commande") && !pathname.includes("/produit/");
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }} transition={{ ease: [0.16, 1, 0.3, 1], duration: 0.5 }} className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
          <div className="flex items-center gap-4 rounded-full bg-forest py-2 pe-2 ps-6 text-ivory shadow-[var(--shadow-lift)]">
            <span className="text-sm font-medium">{dict.compare.bar.replace("{n}", String(ids.length))}</span>
            <button type="button" onClick={clear} className="text-xs text-ivory/70 underline-offset-2 hover:underline">
              {dict.compare.clear}
            </button>
            <Link href={href("/comparer")} className="rounded-full bg-champagne px-5 py-2.5 text-sm font-semibold text-forest-950">
              {dict.compare.go}
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
