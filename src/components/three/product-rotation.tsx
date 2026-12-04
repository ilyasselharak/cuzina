"use client";

import { MoveHorizontal } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * ProductRotation: 360° image sequence. Drag, swipe or use the arrow keys / slider.
 * Frames are preloaded progressively; works without WebGL.
 */
export function ProductRotation({ frames, alt, hint, className, autoplay = false }: { frames: string[]; alt: string; hint: string; className?: string; autoplay?: boolean }) {
  const [i, setI] = useState(0);
  const [loaded, setLoaded] = useState(1);
  const drag = useRef<{ x: number; start: number } | null>(null);
  const el = useRef<HTMLDivElement>(null);
  const n = frames.length;

  useEffect(() => {
    let cancelled = false;
    frames.forEach((src, k) => {
      const img = new window.Image();
      img.onload = () => !cancelled && setLoaded((v) => v + 1);
      img.src = `/_next/image?url=${encodeURIComponent(src)}&w=828&q=70`;
      void k;
    });
    return () => {
      cancelled = true;
    };
  }, [frames]);

  useEffect(() => {
    if (!autoplay || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = el.current;
    let timer: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(() => setI((v) => (drag.current ? v : (v + 1) % n)), 140);
    });
    if (node) io.observe(node);
    return () => {
      clearInterval(timer);
      io.disconnect();
    };
  }, [autoplay, n]);

  const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
  return (
    <div
      ref={el}
      className={cn("relative touch-pan-y select-none bg-[#eee8dc]", className)}
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, start: i };
        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const dx = (e.clientX - drag.current.x) * (rtl ? -1 : 1);
        const step = Math.round(dx / 14);
        setI(((drag.current.start - step) % n + n) % n);
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      style={{ cursor: "grab" }}
    >
      {frames.map((src, k) => (
        <Image key={src} src={src} alt={k === i ? alt : ""} aria-hidden={k !== i} fill sizes="(max-width: 768px) 100vw, 50vw" quality={70} draggable={false} className={cn("object-cover", k === i ? "opacity-100" : "opacity-0")} loading={k === 0 ? "eager" : "lazy"} />
      ))}
      <div className="absolute inset-x-0 bottom-4 flex flex-col items-center gap-2 px-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-ivory/85 px-3 py-1.5 text-[0.72rem] font-semibold text-forest backdrop-blur">
          <MoveHorizontal className="h-3.5 w-3.5" /> {hint} {loaded < n && <span className="tabular-nums opacity-60">{Math.round((loaded / n) * 100)}%</span>}
        </span>
        <input type="range" min={0} max={n - 1} value={i} onChange={(e) => setI(Number(e.target.value))} aria-label={`360° — ${alt}`} className="w-full max-w-xs accent-forest" />
      </div>
    </div>
  );
}
