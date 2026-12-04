"use client";

import { Bounds, Html, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import * as THREE from "three";
import type { Hotspot, Model3D, Product } from "@/lib/types";
import { ModelLoadingFallback } from "./model-loading-fallback";
import { ProductModel } from "./product-model";
import { Backdrop, StudioEnvironment } from "./scene-kit";

type Dims = NonNullable<Product["dimensions"]>;

/** ProductHotspots: feature markers anchored in model space. */
export function ProductHotspots({ hotspots, active, onSelect, t }: { hotspots: Hotspot[]; active: string | null; onSelect: (id: string | null) => void; t: (v: Hotspot["title"]) => string }) {
  return (
    <>
      {hotspots.map((h, i) => (
        <Html key={h.id} position={h.position} center zIndexRange={[30, 0]}>
          <div className="relative">
            <button
              type="button"
              onClick={() => onSelect(active === h.id ? null : h.id)}
              aria-expanded={active === h.id}
              aria-label={t(h.title)}
              className={`grid h-8 w-8 place-items-center rounded-full border text-[0.7rem] font-bold shadow-sm backdrop-blur transition ${active === h.id ? "border-forest bg-forest text-ivory" : "border-forest/20 bg-ivory/90 text-forest hover:bg-white"}`}
            >
              {i + 1}
            </button>
            {active === h.id && (
              <div role="tooltip" className="absolute start-10 top-1/2 w-56 -translate-y-1/2 bg-ivory p-4 text-start shadow-[var(--shadow-lift)]">
                <p className="text-[0.85rem] font-semibold text-forest">{t(h.title)}</p>
                <p className="mt-1 text-[0.78rem] leading-relaxed text-ink-600">{t(h.text)}</p>
              </div>
            )}
          </div>
        </Html>
      ))}
    </>
  );
}

/** ProductScene: the lit studio set around one appliance. */
export function ProductScene({ model, dims, open, children }: { model: Model3D; dims: Dims; open: number; children?: React.ReactNode }) {
  const w = dims.widthMm / 1000;
  return (
    <>
      <StudioEnvironment />
      <Backdrop color="#ede7db" shadowScale={Math.max(2, w * 3)} />
      <Bounds fit clip observe margin={1.25}>
        <ProductModel model={model} dims={dims} open={open} />
      </Bounds>
      {children}
    </>
  );
}

/** ProductViewer3D: rotatable, zoomable verified model. Renders on demand only. */
export default function ProductViewer3D({
  model,
  dims,
  open,
  hotspots,
  showHotspots,
  activeHotspot,
  onHotspot,
  t,
  resetKey,
}: {
  model: Model3D;
  dims: Dims;
  open: number;
  hotspots: Hotspot[];
  showHotspots: boolean;
  activeHotspot: string | null;
  onHotspot: (id: string | null) => void;
  t: (v: Hotspot["title"]) => string;
  resetKey: number;
}) {
  const h = dims.heightMm / 1000;
  const r = 0.5 * Math.hypot(dims.widthMm, dims.heightMm, dims.depthMm) / 1000;
  return (
    <Canvas
      key={resetKey}
      dpr={[1, 1.75]}
      frameloop="demand"
      gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, preserveDrawingBuffer: false }}
      camera={{ fov: 30, position: [r * 2.2, h * 0.75, r * 3.4], near: 0.01, far: 80 }}
      style={{ touchAction: "none" }}
    >
      <Suspense fallback={<ModelLoadingFallback />}>
        <ProductScene model={model} dims={dims} open={open}>
          {showHotspots && <ProductHotspots hotspots={hotspots} active={activeHotspot} onSelect={onHotspot} t={t} />}
        </ProductScene>
      </Suspense>
      <OrbitControls makeDefault target={[0, h / 2, 0]} enablePan={false} enableDamping minDistance={r * 1.1} maxDistance={r * 5} minPolarAngle={0.2} maxPolarAngle={Math.PI / 2.02} />
    </Canvas>
  );
}
