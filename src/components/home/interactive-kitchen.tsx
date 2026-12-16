"use client";

import { AnimatePresence, motion } from "motion/react";
import { Box, X } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/components/providers/i18n";
import { use3DCapability } from "@/components/three/use-3d";
import { slotAnchor, type KitchenSlotKey, type SceneProduct } from "@/lib/kitchen";
import { mediaFit, mediaFrame } from "@/lib/media";
import { formatMAD } from "@/lib/money";
import { KITCHEN_CAMERAS, projectToImage } from "@/lib/project";
import { cn } from "@/lib/utils";

const Scene = dynamic(() => import("@/components/three/interactive-kitchen-scene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center bg-forest-950/30"><span className="h-px w-24 animate-pulse bg-ivory" /></div>,
});

/**
 * InteractiveKitchen: clickable hotspots on the kitchen render. Works without WebGL;
 * capable devices can switch to an orbitable 3D kitchen with the same hotspots.
 */
export function InteractiveKitchen({ slots, tall = false }: { slots: Partial<Record<KitchenSlotKey, SceneProduct | null>>; tall?: boolean }) {
  const { dict, locale, href, t } = useI18n();
  const cap = use3DCapability();
  const [selected, setSelected] = useState<KitchenSlotKey | null>(null);
  const [three, setThree] = useState(false);
  const keys = (Object.keys(slots) as KitchenSlotKey[]).filter((k) => slots[k]);
  const current = selected ? slots[selected] : null;
  const labels = Object.fromEntries(keys.map((k) => [k, t(slots[k]!.name)]));

  return (
    <div className={cn("relative overflow-hidden bg-forest-950", tall ? "h-[min(88vh,900px)]" : "aspect-[4/5] sm:aspect-[16/9]")}>
      {!three && (
        <>
          <Image src="/images/hero/kitchen.webp" alt={dict.home.kitchenTitle} fill sizes="100vw" className="hidden object-cover sm:block" />
          <Image src="/images/hero/kitchen-mobile.webp" alt={dict.home.kitchenTitle} fill sizes="100vw" className="object-cover sm:hidden" />
          {keys.map((k) => (
            <Hotspot key={k} k={k} product={slots[k]!} selected={selected === k} onSelect={setSelected} label={labels[k]} />
          ))}
        </>
      )}
      {three && <div className="absolute inset-0"><Scene slots={slots} selected={selected} onSelect={setSelected} labels={labels} /></div>}

      {cap.ready && cap.webgl && !cap.lowPower && (
        <button
          type="button"
          onClick={() => setThree((v) => !v)}
          className="absolute start-4 top-4 inline-flex h-10 items-center gap-2 rounded-full bg-ivory/90 px-4 text-[0.78rem] font-semibold text-forest backdrop-blur hover:bg-white"
          aria-pressed={three}
        >
          <Box className="h-4 w-4" strokeWidth={1.6} />
          {three ? (locale === "ar" ? "الصورة" : "Vue photo") : locale === "ar" ? "استكشف بالأبعاد الثلاثية" : "Explorer en 3D"}
        </button>
      )}

      <AnimatePresence>
        {current && selected && (
          <motion.aside
            key={selected}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-3 bottom-3 flex gap-4 bg-ivory p-3 shadow-[var(--shadow-lift)] sm:inset-x-auto sm:bottom-6 sm:end-6 sm:w-[380px]"
            aria-live="polite"
          >
            <div className={cn("relative h-28 w-24 shrink-0", mediaFrame(current.image))}>{current.image && <Image src={current.image} alt="" fill sizes="96px" className={mediaFit(current.image)} />}</div>
            <div className="flex min-w-0 flex-1 flex-col py-1">
              <p className="text-[0.95rem] font-medium leading-snug text-forest">{t(current.name)}</p>
              <p className="mt-1 text-[0.95rem] font-semibold tabular-nums text-forest">{formatMAD(current.price, locale)}</p>
              <Link href={href(`/produit/${current.slug}`)} className="mt-auto text-[0.82rem] font-semibold text-champagne-800 hover:underline">
                {dict.product.viewProduct} →
              </Link>
            </div>
            <button type="button" onClick={() => setSelected(null)} className="grid h-8 w-8 shrink-0 place-items-center text-ink-500 hover:text-forest" aria-label={dict.nav.close}>
              <X className="h-4 w-4" />
            </button>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}

function Hotspot({ k, product, selected, onSelect, label }: { k: KitchenSlotKey; product: SceneProduct; selected: boolean; onSelect: (k: KitchenSlotKey) => void; label: string }) {
  const anchor = slotAnchor(k, product);
  const [dx, dy] = projectToImage(anchor, KITCHEN_CAMERAS.desktop);
  const [mx, my] = projectToImage(anchor, KITCHEN_CAMERAS.mobile);
  return (
    <>
      {[
        { x: dx, y: dy, cls: "hidden sm:grid" },
        { x: mx, y: my, cls: "grid sm:hidden" },
      ].map(({ x, y, cls }) =>
        x > 2 && x < 98 && y > 2 && y < 98 ? (
          <button
            key={cls}
            type="button"
            onClick={() => onSelect(k)}
            aria-label={label}
            aria-pressed={selected}
            style={{ left: `${x}%`, top: `${y}%` }}
            className={cn("group absolute z-10 h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center", cls)}
          >
            <span className={cn("absolute inset-0 rounded-full border border-ivory/80 transition", selected ? "scale-100 bg-champagne" : "animate-ping bg-ivory/30 [animation-duration:2.4s]")} />
            <span className={cn("relative h-3 w-3 rounded-full transition", selected ? "bg-forest" : "bg-ivory group-hover:scale-125")} />
          </button>
        ) : null,
      )}
    </>
  );
}
