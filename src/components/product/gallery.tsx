"use client";

import { ChevronLeft, ChevronRight, DoorOpen, Expand, Maximize2, RotateCcw, ScanSearch, Sparkles, X } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "@/components/providers/i18n";
import { ProductRotation } from "@/components/three/product-rotation";
import { use3DCapability } from "@/components/three/use-3d";
import { cn } from "@/lib/utils";
import { isRenderedImage, mediaFit } from "@/lib/media";
import type { Product, ProductImage } from "@/lib/types";

const Viewer3D = dynamic(() => import("@/components/three/product-viewer-3d"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center" role="status">
      <span className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-forest/60">3D…</span>
    </div>
  ),
});

type Mode = "studio" | "model" | "spin" | "lifestyle" | "dimensions" | "video";

export function ProductGallery({ product }: { product: Product }) {
  const { dict, t } = useI18n();
  const cap = use3DCapability();
  const rendered = isRenderedImage(product.images[0]?.src);
  // Real products show every photo in one gallery; only the demo renders split studio / in-situ.
  const shots = product.images.filter((i) => i.kind === "studio" || i.kind === "detail");
  const studio = rendered && shots.length ? shots : product.images;
  const lifestyle = rendered ? product.images.filter((i) => i.kind === "lifestyle") : [];
  const has3D = Boolean(product.model3d?.verified && product.dimensions);
  const modes: Mode[] = [
    "studio",
    ...(has3D ? (["model"] as const) : []),
    ...(product.spin?.length ? (["spin"] as const) : []),
    ...(lifestyle.length ? (["lifestyle"] as const) : []),
    ...(product.dimensions ? (["dimensions"] as const) : []),
    ...(product.video ? (["video"] as const) : []),
  ];
  const [mode, setMode] = useState<Mode>("studio");
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [open, setOpen] = useState(0);
  const [showHotspots, setShowHotspots] = useState(true);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [visited3D, setVisited3D] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const images = mode === "lifestyle" ? lifestyle : studio;
  const current = images[index] ?? images[0];
  const can3D = cap.ready && cap.webgl;
  const labels: Record<Mode, string> = { ...dict.product.gallery, ...(rendered ? {} : { studio: dict.product.gallery.photos }) };



  const fullscreen = () => {
    const el = stage.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.().catch(() => {});
  };

  return (
    <div className="lg:sticky lg:top-[calc(var(--header-h)+1rem)]">
      <div role="tablist" aria-label="Galerie" className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto">
        {modes.map((m) => (
          <button
            key={m}
            role="tab"
            type="button"
            aria-selected={mode === m}
            onClick={() => {
              setMode(m);
              setIndex(0);
              if (m === "model") setVisited3D(true);
            }}
            className={cn(
              modes.length < 2 && "hidden",
              "h-9 shrink-0 rounded-full px-4 text-[0.78rem] font-semibold transition",
              mode === m ? "bg-forest text-ivory" : "border border-line-strong text-forest hover:border-forest",
            )}
          >
            {labels[m]}
          </button>
        ))}
      </div>

      <div ref={stage} className={cn("relative overflow-hidden [&:fullscreen]:aspect-auto", rendered ? "aspect-[4/5] bg-[#eee8dc]" : "aspect-square bg-white")} role="tabpanel">
        {(mode === "studio" || mode === "lifestyle") && current && (
          <ZoomImage image={current} alt={t(current.alt)} onOpen={() => setLightbox(index)} priority={index === 0}>
            {mode === "studio" && index === 0 && showHotspots && (
              <ImageHotspots product={product} active={activeHotspot} onSelect={setActiveHotspot} />
            )}
          </ZoomImage>
        )}

        {(mode === "model" || visited3D) && product.model3d && product.dimensions && (
          // Kept mounted once opened (hidden when inactive): instant return, no WebGL teardown.
          <div className={cn("absolute inset-0", mode !== "model" && "hidden")}>
            {can3D ? (
              <Viewer3D
                model={product.model3d}
                dims={product.dimensions}
                open={open}
                hotspots={product.hotspots}
                showHotspots={showHotspots && mode === "model"}
                activeHotspot={activeHotspot}
                onHotspot={setActiveHotspot}
                t={t}
                resetKey={resetKey}
              />
            ) : (
              <ZoomImage image={studio[1] ?? studio[0]} alt={t((studio[1] ?? studio[0]).alt)} onOpen={() => setLightbox(1)} />
            )}
            <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-center gap-2">
              {can3D && product.model3d.animatedParts.length > 0 && (
                <ToolButton onClick={() => setOpen((v) => (v ? 0 : 1))} pressed={open === 1}>
                  <DoorOpen className="h-4 w-4" strokeWidth={1.6} />
                  {open ? dict.product.closeParts : dict.product.open}
                </ToolButton>
              )}
              {product.hotspots.length > 0 && (
                <ToolButton onClick={() => setShowHotspots((v) => !v)} pressed={showHotspots}>
                  <Sparkles className="h-4 w-4" strokeWidth={1.6} />
                  {dict.product.features}
                </ToolButton>
              )}
              {can3D && (
                <ToolButton onClick={() => setResetKey((k) => k + 1)} label="Reset">
                  <RotateCcw className="h-4 w-4" strokeWidth={1.6} />
                </ToolButton>
              )}
              <ToolButton onClick={fullscreen} label={dict.product.fullscreen}>
                <Maximize2 className="h-4 w-4" strokeWidth={1.6} />
              </ToolButton>
            </div>
            {can3D && <p className="pointer-events-none absolute inset-x-0 top-4 text-center text-[0.72rem] font-medium text-ink-500">{dict.product.rotateHint}</p>}
          </div>
        )}

        {mode === "spin" && product.spin && <ProductRotation frames={product.spin} alt={t(product.name)} hint={dict.product.rotateHint.split("·")[0]} className="absolute inset-0" />}

        {mode === "dimensions" && product.dimensions && <Dimensions dims={product.dimensions} />}

        {mode === "video" && product.video && (
          <video className="absolute inset-0 h-full w-full object-cover" controls preload="none" poster={product.video.poster} playsInline>
            <source src={product.video.src} />
          </video>
        )}

        {(mode === "studio" || mode === "lifestyle") && (
          <div className="absolute end-3 top-3 flex gap-2">
            {mode === "studio" && product.hotspots.length > 0 && index === 0 && (
              <ToolButton onClick={() => setShowHotspots((v) => !v)} pressed={showHotspots} label={dict.product.features}>
                <Sparkles className="h-4 w-4" strokeWidth={1.6} />
              </ToolButton>
            )}
            <ToolButton onClick={() => setLightbox(index)} label={dict.product.fullscreen}>
              <Expand className="h-4 w-4" strokeWidth={1.6} />
            </ToolButton>
          </div>
        )}
      </div>

      {(mode === "studio" || mode === "lifestyle") && images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2" aria-label="Miniatures">
          {images.map((im, i) => (
            <li key={im.src}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={t(im.alt)}
                aria-current={i === index}
                className={cn("relative block w-full overflow-hidden outline-offset-2 transition", rendered ? "aspect-[4/5] bg-[#eee8dc]" : "aspect-square bg-white", i === index ? "ring-1 ring-forest" : "opacity-70 hover:opacity-100")}
              >
                <Image src={im.src} alt="" fill sizes="120px" className={mediaFit(im.src)} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {lightbox !== null && <Lightbox images={images} start={lightbox} onClose={() => setLightbox(null)} t={t} />}
    </div>
  );
}

function ToolButton({ children, onClick, pressed, label }: { children: React.ReactNode; onClick: () => void; pressed?: boolean; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-full px-3 text-[0.78rem] font-semibold shadow-sm backdrop-blur transition",
        pressed ? "bg-forest text-ivory" : "bg-ivory/90 text-forest hover:bg-white",
      )}
    >
      {children}
    </button>
  );
}

/** Hover-to-zoom on desktop (follows the cursor), tap opens the full-screen gallery. */
function ZoomImage({ image, alt, onOpen, priority, children }: { image: ProductImage; alt: string; onOpen: () => void; priority?: boolean; children?: React.ReactNode }) {
  const { dict } = useI18n();
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  return (
    <div
      className="absolute inset-0"
      onMouseMove={(e) => {
        if (window.matchMedia("(hover: none)").matches) return;
        const r = e.currentTarget.getBoundingClientRect();
        setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
      }}
      onMouseLeave={() => setZoom(null)}
    >
      <button type="button" onClick={onOpen} className="absolute inset-0 cursor-zoom-in" aria-label={`${dict.product.zoom} — ${alt}`}>
        <Image
          src={image.src}
          alt={alt}
          fill
          priority={priority}
          quality={90}
          sizes="(max-width: 1024px) 100vw, 58vw"
          className={cn("transition-transform duration-300 ease-out", mediaFit(image.src))}
          style={zoom ? { transform: "scale(1.9)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
        />
      </button>
      {!zoom && children}
      <span className="pointer-events-none absolute bottom-3 start-3 hidden items-center gap-1.5 text-[0.7rem] font-medium text-ink-500 md:inline-flex">
        <ScanSearch className="h-3.5 w-3.5" /> {dict.product.zoom}
      </span>
    </div>
  );
}

/** Feature hotspots on the studio photo (no WebGL needed). */
function ImageHotspots({ product, active, onSelect }: { product: Product; active: string | null; onSelect: (id: string | null) => void }) {
  const { t } = useI18n();
  return (
    <>
      {product.hotspots.map((h, i) => {
        const [x, y] = h.imagePos;
        const right = x > 60;
        return (
          <div key={h.id} className="absolute z-10" style={{ left: `${x}%`, top: `${y}%` }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(active === h.id ? null : h.id);
              }}
              aria-expanded={active === h.id}
              aria-label={t(h.title)}
              className={cn(
                "grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-[0.7rem] font-bold shadow-sm backdrop-blur transition",
                active === h.id ? "border-forest bg-forest text-ivory" : "border-forest/20 bg-ivory/90 text-forest hover:scale-110 hover:bg-white",
              )}
            >
              {i + 1}
            </button>
            {active === h.id && (
              <div role="tooltip" className={cn("absolute top-0 w-56 -translate-y-1/2 bg-ivory p-4 shadow-[var(--shadow-lift)]", right ? "right-6" : "left-6")}>
                <p className="text-[0.85rem] font-semibold text-forest">{t(h.title)}</p>
                <p className="mt-1 text-[0.78rem] leading-relaxed text-ink-600">{t(h.text)}</p>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

function Dimensions({ dims }: { dims: NonNullable<Product["dimensions"]> }) {
  const { dict, locale } = useI18n();
  const cm = (mm: number) => `${(mm / 10).toLocaleString(locale === "ar" ? "ar-MA-u-nu-latn" : "fr-MA")} ${locale === "ar" ? "سم" : "cm"}`;
  const max = Math.max(dims.widthMm + dims.depthMm * 0.55, dims.heightMm + dims.depthMm * 0.35);
  const s = 240 / max;
  const W = dims.widthMm * s;
  const H = dims.heightMm * s;
  const D = dims.depthMm * s * 0.55;
  const ox = 50;
  const oy = 30 + D * 0.6;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
      <svg direction="ltr" viewBox="0 0 340 340" className="h-auto w-full max-w-md" role="img" aria-label={`${dict.product.dimensions.width} ${cm(dims.widthMm)}, ${dict.product.dimensions.height} ${cm(dims.heightMm)}, ${dict.product.dimensions.depth} ${cm(dims.depthMm)}`}>
        <g fill="none" stroke="#142D26" strokeWidth="1.2">
          <rect x={ox} y={oy} width={W} height={H} fill="#F5F1E8" />
          <path d={`M${ox} ${oy} l${D} ${-D * 0.6} h${W} v${H} l${-D} ${D * 0.6}`} fill="#ede7da" />
          <path d={`M${ox + W} ${oy} l${D} ${-D * 0.6}`} />
        </g>
        <g stroke="#A87F52" strokeWidth="1" fill="#7D5A33" fontSize="11" fontFamily="var(--font-manrope)">
          <line x1={ox} y1={oy + H + 18} x2={ox + W} y2={oy + H + 18} />
          <line x1={ox} y1={oy + H + 13} x2={ox} y2={oy + H + 23} />
          <line x1={ox + W} y1={oy + H + 13} x2={ox + W} y2={oy + H + 23} />
          <text x={ox + W / 2} y={oy + H + 34} textAnchor="middle" stroke="none">{cm(dims.widthMm)}</text>
          <line x1={ox - 18} y1={oy} x2={ox - 18} y2={oy + H} />
          <line x1={ox - 23} y1={oy} x2={ox - 13} y2={oy} />
          <line x1={ox - 23} y1={oy + H} x2={ox - 13} y2={oy + H} />
          <text x={ox - 24} y={oy + H / 2} textAnchor="middle" stroke="none" transform={`rotate(-90 ${ox - 24} ${oy + H / 2})`} dy="-4">{cm(dims.heightMm)}</text>
          <line x1={ox + W + 14} y1={oy + H} x2={ox + W + 14 + D} y2={oy + H - D * 0.6} />
          <text x={ox + W + 18 + D} y={oy + H - D * 0.6 + 14} stroke="none">{cm(dims.depthMm)}</text>
        </g>
      </svg>
      <dl className="mt-6 grid w-full max-w-md grid-cols-3 border-y border-line py-4 text-center">
        {[
          [dict.product.dimensions.width, dims.widthMm],
          [dict.product.dimensions.height, dims.heightMm],
          [dict.product.dimensions.depth, dims.depthMm],
        ].map(([l, v]) => (
          <div key={l as string}>
            <dt className="text-[0.7rem] uppercase tracking-wider text-ink-500">{l}</dt>
            <dd className="mt-1 font-semibold tabular-nums text-forest">{cm(v as number)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 max-w-md text-center text-[0.72rem] leading-relaxed text-ink-500">{dict.product.dimensions.note}</p>
    </div>
  );
}

function Lightbox({ images, start, onClose, t }: { images: ProductImage[]; start: number; onClose: () => void; t: (v: ProductImage["alt"]) => string }) {
  const [i, setI] = useState(start);
  const touch = useRef<number | null>(null);
  const n = images.length;
  const go = useCallback((d: number) => setI((v) => (v + d + n) % n), [n]);
  useEffect(() => {
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const rtl = document.documentElement.dir === "rtl";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(rtl ? -1 : 1);
      if (e.key === "ArrowLeft") go(rtl ? 1 : -1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [go, onClose]);
  const img = images[i];
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t(img.alt)}
      className={cn("fixed inset-0 z-[95]", isRenderedImage(img.src) ? "bg-[#ebe5d9]" : "bg-white")}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      <Image src={img.src} alt={t(img.alt)} fill sizes="100vw" quality={90} className="object-contain" />
      <button type="button" onClick={onClose} autoFocus className="absolute end-4 top-4 grid h-12 w-12 place-items-center rounded-full bg-ivory text-forest shadow" aria-label="Fermer">
        <X className="h-5 w-5" />
      </button>
      {n > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} className="absolute start-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-ivory text-forest shadow" aria-label="Précédent">
            <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
          </button>
          <button type="button" onClick={() => go(1)} className="absolute end-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-ivory text-forest shadow" aria-label="Suivant">
            <ChevronRight className="h-5 w-5 rtl:rotate-180" />
          </button>
          <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-sm font-semibold tabular-nums text-forest" dir="ltr">
            {i + 1} / {n}
          </p>
        </>
      )}
    </div>,
    document.body,
  );
}
