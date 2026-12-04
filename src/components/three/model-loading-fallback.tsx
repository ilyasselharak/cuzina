"use client";

import { Html, useProgress } from "@react-three/drei";

/** In-canvas loader shown while a GLB downloads (procedural models are instant). */
export function ModelLoadingFallback({ label = "Chargement du modèle 3D" }: { label?: string }) {
  const { progress } = useProgress();
  return (
    <Html center>
      <div role="status" className="flex flex-col items-center gap-3 text-forest">
        <span className="h-px w-28 overflow-hidden bg-forest/15">
          <span className="block h-full bg-forest transition-[width]" style={{ width: `${Math.max(8, progress)}%` }} />
        </span>
        <span className="text-[0.7rem] font-semibold uppercase tracking-[0.2em]">{label}</span>
      </div>
    </Html>
  );
}
