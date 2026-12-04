"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { KITCHEN_CAMERAS } from "@/lib/project";
import { KitchenSet, type KitchenSlotKey, type SceneProduct } from "./kitchen-scene";
import { PostFX, RoomLight, Shadowed, StudioEnvironment } from "./scene-kit";

type Key = { pos: [number, number, number]; target: [number, number, number] };

/** Camera path for the scroll story: establishing → counter → fridge → oven. */
const DESKTOP_KEYS: Key[] = [
  { pos: KITCHEN_CAMERAS.desktop.position, target: KITCHEN_CAMERAS.desktop.target },
  { pos: [1.35, 1.38, 0.85], target: [1.05, 1.0, -1.25] },
  { pos: [-1.0, 1.32, 1.55], target: [-2.3, 1.05, -1.0] },
  { pos: [-0.6, 1.22, 0.95], target: [-1.4, 1.14, -1.1] },
];

/** Portrait framing: wider lens, cameras pulled back so each appliance fits a phone screen. */
const MOBILE_KEYS: Key[] = [
  { pos: KITCHEN_CAMERAS.mobile.position, target: KITCHEN_CAMERAS.mobile.target },
  { pos: [1.3, 1.42, 1.75], target: [1.1, 1.0, -1.25] },
  { pos: [-1.55, 1.35, 2.05], target: [-2.3, 1.05, -1.0] },
  { pos: [-1.0, 1.25, 1.6], target: [-1.4, 1.12, -1.1] },
];

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function CameraRig({ progress, drift, mobile }: { progress: RefObject<number>; drift: boolean; mobile: boolean }) {
  const KEYS = mobile ? MOBILE_KEYS : DESKTOP_KEYS;
  const v = useRef({ pos: new THREE.Vector3(...KEYS[0].pos), target: new THREE.Vector3(...KEYS[0].target), tmpP: new THREE.Vector3(), tmpT: new THREE.Vector3() });
  useFrame(({ camera, clock }, dt) => {
    const { pos, target, tmpP, tmpT } = v.current;
    const p = Math.min(0.9999, Math.max(0, progress.current ?? 0)) * (KEYS.length - 1);
    const i = Math.floor(p);
    const f = ease(p - i);
    const a = KEYS[i];
    const b = KEYS[i + 1];
    tmpP.set(a.pos[0] + (b.pos[0] - a.pos[0]) * f, a.pos[1] + (b.pos[1] - a.pos[1]) * f, a.pos[2] + (b.pos[2] - a.pos[2]) * f);
    tmpT.set(a.target[0] + (b.target[0] - a.target[0]) * f, a.target[1] + (b.target[1] - a.target[1]) * f, a.target[2] + (b.target[2] - a.target[2]) * f);
    if (drift) {
      const t = clock.elapsedTime;
      tmpP.x += Math.sin(t * 0.25) * 0.05;
      tmpP.y += Math.sin(t * 0.33) * 0.02;
    }
    const k = 1 - Math.exp(-dt * 3.2);
    pos.lerp(tmpP, k);
    target.lerp(tmpT, k);
    camera.position.copy(pos);
    camera.lookAt(target);
  });
  return null;
}

/** Static scene: render the shadow map once, then again when a door moves. */
function ShadowsOnce({ dep }: { dep: number }) {
  const pending = useRef(2);
  useEffect(() => {
    pending.current = 2;
    const t = setTimeout(() => (pending.current = 1), 1800);
    return () => clearTimeout(t);
  }, [dep]);
  useFrame(({ gl }) => {
    if (pending.current > 0) {
      gl.shadowMap.autoUpdate = false;
      gl.shadowMap.needsUpdate = true;
      pending.current -= 1;
    }
  });
  return null;
}

export default function HeroScene({
  progress,
  chapter,
  slots,
  active,
  onReady,
  mobile = false,
}: {
  progress: RefObject<number>;
  chapter: number;
  slots: Partial<Record<KitchenSlotKey, SceneProduct | null>>;
  active: boolean;
  onReady: () => void;
  /** Lighter pipeline for phones: no post-processing, no shadow maps, lower pixel density. */
  mobile?: boolean;
}) {
  const cam = mobile ? KITCHEN_CAMERAS.mobile : KITCHEN_CAMERAS.desktop;
  return (
    <Canvas
      dpr={mobile ? [1, 1.25] : [1, 1.5]}
      frameloop={active ? "always" : "never"}
      shadows={!mobile}
      gl={{ antialias: mobile, powerPreference: mobile ? "default" : "high-performance", toneMapping: THREE.NeutralToneMapping }}
      camera={{ fov: cam.fov, position: cam.position, near: 0.05, far: 60 }}
      onCreated={({ camera }) => {
        camera.lookAt(...cam.target);
        setTimeout(onReady, 350);
      }}
      aria-hidden
    >
      <CameraRig progress={progress} drift mobile={mobile} />
      {!mobile && <ShadowsOnce dep={chapter} />}
      <StudioEnvironment mood="warm" />
      <RoomLight target={[-0.8, 0.8, -1]} />
      <Shadowed>
        <KitchenSet slots={slots} open={{ fridge: chapter === 2 ? 1 : 0, oven: 0 }} />
      </Shadowed>
      {!mobile && <PostFX halfRes />}
    </Canvas>
  );
}
