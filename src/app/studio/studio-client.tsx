"use client";

import { OrthographicCamera, PerspectiveCamera } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useSearchParams } from "next/navigation";
import { useRef } from "react";
import * as THREE from "three";
import { Appliance } from "@/components/three/appliances";
import { KitchenSet, type KitchenSlotKey, type SceneProduct } from "@/components/three/kitchen-scene";
import { BaseRun, Backdrop, PostFX, Room, RoomLight, Shadowed, StudioEnvironment } from "@/components/three/scene-kit";
import { getRoomMaterials } from "@/components/three/materials";
import { kitchenSlots, lifestyleSceneBySlug, products } from "@/data/demo-catalog";
import { STUDIO_ASPECT, studioFrameHeight } from "@/lib/studio-frame";
import type { Product } from "@/lib/types";

declare global {
  interface Window {
    __studioReady?: boolean;
  }
}

function Ready() {
  const n = useRef(0);
  useFrame(() => {
    n.current++;
    if (n.current === 30) window.__studioReady = true;
  });
  return null;
}

const deg = THREE.MathUtils.degToRad;

function orbit(target: THREE.Vector3, dist: number, azDeg: number, elDeg: number): [number, number, number] {
  const az = deg(azDeg);
  const el = deg(elDeg);
  return [target.x + dist * Math.sin(az) * Math.cos(el), target.y + dist * Math.sin(el), target.z + dist * Math.cos(az) * Math.cos(el)];
}

function fitDistance(p: Product, fov: number, margin = 1.08) {
  const d = p.dimensions!;
  const r = 0.5 * Math.hypot(d.widthMm, d.heightMm, d.depthMm) / 1000;
  return (r / Math.sin(deg(fov) / 2)) * margin;
}

function Looker({ target }: { target: THREE.Vector3 }) {
  useFrame(({ camera }) => camera.lookAt(target));
  return null;
}

function ProductShot({ p, view, frame }: { p: Product; view: string; frame: number }) {
  const d = p.dimensions!;
  const h = d.heightMm / 1000;
  const model = p.model3d!;
  if (model.type !== "procedural") return null;
  const target = new THREE.Vector3(0, h / 2, 0);
  const isOpenable = model.animatedParts.length > 0;
  const appliance = <Appliance preset={model.preset} finish={model.finish} dims={d} open={view === "open" && isOpenable ? 1 : 0} />;

  if (view === "front") {
    const H = studioFrameHeight(d);
    const W = H * STUDIO_ASPECT;
    return (
      <>
        <OrthographicCamera makeDefault left={-W / 2} right={W / 2} top={H / 2} bottom={-H / 2} near={0.01} far={50} position={[0, h / 2 + 10 * Math.sin(deg(4)), 10 * Math.cos(deg(4))]} />
        <Looker target={target} />
        <StudioEnvironment />
        <Backdrop color="#eee8dc" shadows="contact" shadowScale={Math.max(2, (d.widthMm / 1000) * 3)} />
        <Shadowed>{appliance}</Shadowed>
      </>
    );
  }

  if (view === "category") {
    const fov = 26;
    const pos = orbit(target, fitDistance(p, fov, 1.2), 34, 12);
    return (
      <>
        <PerspectiveCamera makeDefault fov={fov} position={pos} near={0.01} far={60} />
        <Looker target={target} />
        <StudioEnvironment mood="dark" />
        <Backdrop color="#1b362e" shadows="contact" shadowOpacity={0.6} shadowScale={Math.max(2.5, (d.widthMm / 1000) * 3.5)} />
        <Shadowed>{appliance}</Shadowed>
      </>
    );
  }

  if (view === "lifestyle") {
    return <Lifestyle p={p} />;
  }

  // angle / open / spin
  const fov = 24;
  const az = view === "spin" ? frame * 15 : view === "open" ? -32 : 32;
  const el = view === "open" ? (isOpenable ? 16 : 30) : 10;
  const dist = fitDistance(p, fov, view === "open" && !isOpenable ? 0.8 : view === "open" ? 1.25 : 1.06);
  const tgt = view === "open" && !isOpenable ? new THREE.Vector3(0, h * 0.62, 0) : target;
  return (
    <>
      <PerspectiveCamera makeDefault fov={fov} position={orbit(tgt, dist, az, el)} near={0.01} far={60} />
      <Looker target={tgt} />
      <StudioEnvironment />
      <Backdrop color="#eee8dc" shadows="contact" shadowScale={Math.max(2, (d.widthMm / 1000) * 3)} />
      <Shadowed>{appliance}</Shadowed>
    </>
  );
}

function Lifestyle({ p }: { p: Product }) {
  const d = p.dimensions!;
  const w = d.widthMm / 1000;
  const h = d.heightMm / 1000;
  const dep = d.depthMm / 1000;
  const model = p.model3d!;
  if (model.type !== "procedural") return null;
  const scene = lifestyleSceneBySlug[p.slug] ?? "kitchen";
  const r = getRoomMaterials();
  const preset = model.preset;
  const small = h < 0.7 && !["water-heater", "water-heater-gas", "ac-split", "heater-oil", "heater-fan", "oven-builtin", "soundbar", "tv"].includes(preset);
  const wallZ = -1.45;
  let y = 0;
  let z = wallZ + dep / 2 + 0.03;
  if (small) {
    y = 0.92;
    z = -1.1 - 0.31 + dep / 2 + 0.06;
  }
  if (preset === "oven-builtin") y = 0.14;
  if (preset === "water-heater" || preset === "water-heater-gas") y = 1.05;
  if (preset === "ac-split") y = 2.0;
  if (preset === "tv") y = 0.52;
  if (preset === "soundbar") y = 0.52;
  const centerY = y + h / 2;
  const fov = 34;
  const frameH = Math.max(h * 1.7, (w * 1.9) / (1600 / 1200), 0.75);
  const dist = Math.min(5.5, frameH / 2 / Math.tan(deg(fov) / 2) + dep / 2);
  const target = new THREE.Vector3(0, Math.max(centerY, 0.8), z);
  const camPos = orbit(target, dist, 14, 6);
  const gap: [number, number] = [-w / 2 - 0.01, w / 2 + 0.01];

  return (
    <>
      <PerspectiveCamera makeDefault fov={fov} position={camPos} near={0.01} far={60} />
      <Looker target={target} />
      <StudioEnvironment mood="warm" />
      <RoomLight target={[0, centerY, z]} position={[-2.6, 4.2, 3.4]} intensity={2} />
      <PostFX />
      <Shadowed>
      <Room variant={scene} />
      {scene === "kitchen" && (
        <>
          <BaseRun x0={-3} x1={3} gapAt={small ? [] : [gap]} continuousTop={preset === "dishwasher" || preset === "oven-builtin"} />
          {preset === "oven-builtin" && <mesh position={[0, 0.83, -1.1]} material={r.lacquer}><boxGeometry args={[0.6, 0.12, 0.62]} /></mesh>}
          <mesh position={[0, 1.23, -1.44]} material={r.zellige}><boxGeometry args={[6, 0.62, 0.012]} /></mesh>
          {!small && h > 1.2 && <mesh position={[0, h + 0.2, -1.1]} material={r.lacquer}><boxGeometry args={[w + 0.04, 0.4, 0.64]} /></mesh>}
        </>
      )}
      {scene === "laundry" && (
        <>
          <mesh position={[0, 1.9, -1.32]} material={r.oak}><boxGeometry args={[2.4, 0.04, 0.26]} /></mesh>
          <mesh position={[-w / 2 - 0.45, 0.25, -1.1]} material={r.oak}><cylinderGeometry args={[0.2, 0.17, 0.5, 32]} /></mesh>
        </>
      )}
      {scene === "living" && (
        <>
          <mesh position={[0, 0.25, -1.2]} material={r.oak}><boxGeometry args={[Math.max(1.8, w + 0.6), 0.5, 0.45]} /></mesh>
          {(preset === "heater-oil" || preset === "heater-fan" || preset === "ac-split") && (
            <group position={[preset === "ac-split" ? 0 : w / 2 + 1.1, 0, -0.9]}>
              <mesh position={[0, 0.22, 0]} material={r.lacquer}><boxGeometry args={[1.9, 0.44, 0.9]} /></mesh>
              <mesh position={[0, 0.6, -0.36]} material={r.lacquer}><boxGeometry args={[1.9, 0.5, 0.2]} /></mesh>
            </group>
          )}
        </>
      )}
      <group position={[0, y, z]}>
        <Appliance preset={preset} finish={model.finish} dims={d} />
      </group>
      </Shadowed>
    </>
  );
}

function KitchenShot({ mobile }: { mobile: boolean }) {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const slots = Object.fromEntries(
    Object.entries(kitchenSlots).map(([k, slug]) => {
      const p = bySlug.get(slug)!;
      const sp: SceneProduct = { slug, name: p.name, price: p.price, image: p.images[0].src, model3d: p.model3d ?? null, dimensions: p.dimensions ?? null };
      return [k, sp];
    }),
  ) as Record<KitchenSlotKey, SceneProduct>;
  const target = new THREE.Vector3(-0.75, 1.02, -1.0);
  return (
    <>
      <PerspectiveCamera makeDefault fov={mobile ? 56 : 34} position={mobile ? [-0.2, 1.5, 3.3] : [1.25, 1.42, 3.1]} near={0.05} far={60} />
      <Looker target={target} />
      <StudioEnvironment mood="warm" />
      <RoomLight target={[-0.8, 0.8, -1]} />
      <PostFX />
      <Shadowed>
        <KitchenSet slots={slots} />
      </Shadowed>
    </>
  );
}

export function StudioClient() {
  const sp = useSearchParams();
  const slug = sp.get("slug");
  const view = sp.get("view") ?? "front";
  const frame = Number(sp.get("frame") ?? 0);
  const p = products.find((x) => x.slug === slug);
  const [w, h] =
    view === "kitchen" ? [1920, 1080] : view === "kitchen-mobile" ? [1080, 1350] : view === "lifestyle" ? [1600, 1200] : [1200, 1500];
  return (
    <div id="stage" style={{ width: w, height: h }}>
      <Canvas
        dpr={1}
        shadows
        gl={{ preserveDrawingBuffer: true, antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1 }}
        style={{ width: w, height: h }}
      >
        <Ready />
        {view === "kitchen" || view === "kitchen-mobile" ? <KitchenShot mobile={view === "kitchen-mobile"} /> : p ? <ProductShot p={p} view={view} frame={frame} /> : null}
      </Canvas>
    </div>
  );
}
