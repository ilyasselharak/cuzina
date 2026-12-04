"use client";

import { Html, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { KITCHEN_CAMERAS } from "@/lib/project";
import { slotAnchor, type KitchenSlotKey, type SceneProduct } from "@/lib/kitchen";
import { KitchenSet } from "./kitchen-scene";
import { RoomLight, Shadowed, StudioEnvironment } from "./scene-kit";

export default function InteractiveKitchenScene({
  slots,
  selected,
  onSelect,
  labels,
}: {
  slots: Partial<Record<KitchenSlotKey, SceneProduct | null>>;
  selected: KitchenSlotKey | null;
  onSelect: (k: KitchenSlotKey) => void;
  labels: Partial<Record<KitchenSlotKey, string>>;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop="demand"
      shadows
      gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping }}
      camera={{ fov: 40, position: KITCHEN_CAMERAS.desktop.position, near: 0.05, far: 60 }}
    >
      <OrbitControls
        target={KITCHEN_CAMERAS.desktop.target}
        enablePan={false}
        minDistance={2.2}
        maxDistance={5.5}
        minPolarAngle={Math.PI / 3.2}
        maxPolarAngle={Math.PI / 2.05}
        minAzimuthAngle={-0.9}
        maxAzimuthAngle={0.9}
        enableDamping
      />
      <StudioEnvironment mood="warm" />
      <RoomLight target={[-0.8, 0.8, -1]} />
      <Shadowed>
        <KitchenSet slots={slots} open={selected ? { [selected]: 1 } : {}} />
      </Shadowed>
      {(Object.keys(slots) as KitchenSlotKey[]).map((k) =>
        slots[k] ? (
          <Html key={k} position={slotAnchor(k, slots[k]!)} center zIndexRange={[20, 0]}>
            <button
              type="button"
              onClick={() => onSelect(k)}
              aria-label={labels[k]}
              aria-pressed={selected === k}
              className={`grid h-9 w-9 place-items-center rounded-full border border-ivory/70 backdrop-blur transition ${selected === k ? "bg-champagne text-forest-950" : "bg-forest/70 text-ivory hover:bg-forest"}`}
            >
              <span className="h-2 w-2 rounded-full bg-current" />
            </button>
          </Html>
        ) : null,
      )}
    </Canvas>
  );
}
