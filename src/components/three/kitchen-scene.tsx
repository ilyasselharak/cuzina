"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { KITCHEN_DECOR, KITCHEN_SLOTS, type KitchenSlotKey, type SceneProduct } from "@/lib/kitchen";
import { getRoomMaterials } from "./materials";
import { ProductModel } from "./product-model";
import { BaseRun, Room } from "./scene-kit";

export type { KitchenSlotKey, SceneProduct } from "@/lib/kitchen";

function Box({ s, p, m }: { s: [number, number, number]; p: [number, number, number]; m: THREE.Material }) {
  return (
    <mesh position={p} material={m}>
      <boxGeometry args={s} />
    </mesh>
  );
}

function Pendant({ x, z }: { x: number; z: number }) {
  const r = getRoomMaterials();
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 2.85, 0]} material={r.brass}>
        <cylinderGeometry args={[0.004, 0.004, 0.7, 6]} />
      </mesh>
      <mesh position={[0, 2.42, 0]} material={r.shade}>
        <coneGeometry args={[0.2, 0.18, 48, 1, true]} />
      </mesh>
      <mesh position={[0, 2.36, 0]} material={r.lamp}>
        <sphereGeometry args={[0.05, 16, 12]} />
      </mesh>
    </group>
  );
}

function Faucet({ x, z }: { x: number; z: number }) {
  const r = getRoomMaterials();
  return (
    <group position={[x, 0.92, z]}>
      <mesh position={[0, 0.16, 0]} material={r.brass}>
        <cylinderGeometry args={[0.014, 0.018, 0.32, 16]} />
      </mesh>
      <mesh position={[0, 0.32, 0.09]} rotation={[0, Math.PI / 2, 0]} material={r.brass}>
        <torusGeometry args={[0.09, 0.012, 10, 24, Math.PI]} />
      </mesh>
    </group>
  );
}

export function KitchenSet({ slots, open = {} }: { slots: Partial<Record<KitchenSlotKey, SceneProduct | null>>; open?: Partial<Record<KitchenSlotKey, number>> }) {
  const r = getRoomMaterials();
  const jars = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#f3ede2", roughness: 0.35, clearcoat: 0.6 }), []);

  return (
    <group>
      <Room />
      {/* Tall column beside the fridge and oven tower */}
      <Box s={[0.08, 2.3, 0.66]} p={[-2.8, 1.15, -1.1]} m={r.lacquer} />
      <Box s={[0.94, 0.42, 0.66]} p={[-2.3, 2.1, -1.1]} m={r.lacquer} />
      <Box s={[0.62, 0.86, 0.62]} p={[-1.4, 0.43, -1.12]} m={r.lacquer} />
      <Box s={[0.62, 2.31 - 0.86 - 0.6, 0.62]} p={[-1.4, 0.86 + 0.6 + (2.31 - 1.46) / 2, -1.12]} m={r.lacquer} />
      <Box s={[0.18, 0.012, 0.02]} p={[-1.4, 2.05, -0.8]} m={r.brass} />
      <Box s={[0.18, 0.012, 0.02]} p={[-1.4, 0.75, -0.8]} m={r.brass} />

      <BaseRun x0={-1.09} x1={2.51} gapAt={[[-0.49, 0.11]]} continuousTop />
      {/* Zellige splashback and oak shelf */}
      <Box s={[3.6, 0.62, 0.012]} p={[0.71, 1.23, -1.44]} m={r.zellige} />
      <Box s={[2.2, 0.04, 0.26]} p={[1.2, 1.78, -1.32]} m={r.oak} />
      {[0.4, 0.62, 1.7, 1.86].map((x, i) => (
        <mesh key={x} position={[x, 1.8 + 0.07 + (i % 2) * 0.02, -1.32]} material={jars}>
          <cylinderGeometry args={[0.05 + (i % 2) * 0.015, 0.055, 0.14 + (i % 2) * 0.05, 32]} />
        </mesh>
      ))}
      {/* Sink */}
      <Box s={[0.5, 0.012, 0.36]} p={[1.0, 0.925, -1.08]} m={r.oak} />
      <Faucet x={1.0} z={-1.33} />

      {/* Island */}
      <Box s={[1.7, 0.86, 0.8]} p={[2.35, 0.43, 0.85]} m={r.lacquer} />
      <Box s={[1.82, 0.05, 0.92]} p={[2.35, 0.885, 0.85]} m={r.stone} />
      <Pendant x={2.0} z={0.85} />
      <Pendant x={2.7} z={0.85} />

      {(Object.keys(KITCHEN_SLOTS) as KitchenSlotKey[]).map((key) => {
        const p = slots[key];
        const slot = KITCHEN_SLOTS[key];
        const real = p?.model3d?.verified ? p : null;
        return (
          <group key={key} position={slot.pos}>
            <ProductModel model={real?.model3d ?? KITCHEN_DECOR[key]} dims={real?.dimensions ?? slot.fallback} open={open[key] ?? 0} />
          </group>
        );
      })}
    </group>
  );
}
