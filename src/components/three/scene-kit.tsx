"use client";

import { AccumulativeShadows, ContactShadows, Environment, Lightformer, RandomizedLight } from "@react-three/drei";
import { EffectComposer, N8AO, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { getRoomMaterials } from "./materials";

/**
 * Product-photography lighting from local light formers (no HDR download): a dark surround so
 * metals read as metal, a long top softbox, vertical strip lights that draw clean highlights
 * along edges, and a champagne rim from behind.
 */
export function StudioEnvironment({ mood = "studio" }: { mood?: "studio" | "warm" | "dark" }) {
  const warm = mood !== "studio";
  return (
    <>
      <Environment resolution={512} frames={1}>
        <color attach="background" args={[mood === "dark" ? "#1a2c26" : mood === "warm" ? "#3d3a35" : "#57534c"]} />
        <Lightformer form="rect" intensity={1.3} color="#f6efe4" position={[7, 2.5, -0.5]} scale={[5, 7, 1]} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={1.1} color="#f6efe4" position={[-7, 2.5, -0.5]} scale={[5, 7, 1]} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={warm ? 3.2 : 4} color="#fff5e6" position={[0, 6, 1.5]} rotation-x={Math.PI / 2} scale={[7, 3, 1]} />
        <Lightformer form="rect" intensity={2.6} color="#ffffff" position={[-4.5, 2.2, 3]} scale={[0.7, 6, 1]} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={1.8} color="#ffffff" position={[-2.6, 2.2, 4.5]} scale={[0.4, 6, 1]} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={1.4} color="#f3e7d6" position={[5, 2, 2.5]} scale={[2.2, 6, 1]} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={warm ? 2.4 : 1.6} color="#d9b183" position={[0, 3, -5]} scale={[9, 1.4, 1]} target={[0, 1, 0]} />
        <Lightformer form="rect" intensity={0.7} color="#e8e0d0" position={[0, -2, 2]} rotation-x={-Math.PI / 2} scale={[12, 12, 1]} />
      </Environment>
      <hemisphereLight args={["#fffaf0", "#bfb39d", warm ? 0.22 : 0.3]} />
    </>
  );
}

/** Marks every mesh below as shadow caster/receiver. */
export function Shadowed({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
  });
  return <group ref={ref}>{children}</group>;
}

function cycloramaGeometry() {
  // Floor that curves up into a back wall: no visible horizon.
  const path = new THREE.CurvePath<THREE.Vector2>();
  path.add(new THREE.LineCurve(new THREE.Vector2(14, 0), new THREE.Vector2(-2, 0)));
  path.add(new THREE.QuadraticBezierCurve(new THREE.Vector2(-2, 0), new THREE.Vector2(-5, 0), new THREE.Vector2(-5, 3)));
  path.add(new THREE.LineCurve(new THREE.Vector2(-5, 3), new THREE.Vector2(-5, 16)));
  const pts = path.getPoints(64);
  const geom = new THREE.BufferGeometry();
  const width = 60;
  const verts: number[] = [];
  const idx: number[] = [];
  pts.forEach((p, i) => {
    verts.push(-width / 2, p.y, p.x, width / 2, p.y, p.x);
    if (i < pts.length - 1) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  });
  geom.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  geom.setIndex(idx);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Seamless studio backdrop.
 * `accumulate` renders soft raytraced-looking shadows over many frames (offline renders);
 * `contact` is the cheap real-time version for interactive viewers.
 */
export function Backdrop({
  color = "#ece6da",
  shadowScale = 4,
  shadowOpacity = 0.5,
  shadows = "contact",
}: {
  color?: string;
  shadowScale?: number;
  shadowOpacity?: number;
  shadows?: "contact" | "accumulate" | "none";
}) {
  const geometry = useMemo(() => cycloramaGeometry(), []);
  return (
    <>
      <color attach="background" args={[color]} />
      <mesh geometry={geometry}>
        <meshBasicMaterial color={color} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      {shadows === "contact" && (
        <ContactShadows position={[0, 0.001, 0]} scale={shadowScale} blur={2.4} far={2.5} opacity={shadowOpacity} resolution={512} frames={1} color="#2e271d" />
      )}
      {shadows === "accumulate" && (
        <AccumulativeShadows temporal frames={80} alphaTest={0.7} opacity={shadowOpacity + 0.25} scale={shadowScale * 1.6} position={[0, 0.0015, 0]} color="#3a2f22">
          <RandomizedLight amount={8} radius={3.5} ambient={0.55} intensity={1.1} position={[1.5, 5, 3]} bias={0.0008} mapSize={1024} />
        </AccumulativeShadows>
      )}
    </>
  );
}

/** Ambient occlusion + neutral tone mapping. EffectComposer disables renderer tone mapping. */
export function PostFX({ ao = true, halfRes = false }: { ao?: boolean; halfRes?: boolean }) {
  return (
    <EffectComposer multisampling={halfRes ? 0 : 4} enableNormalPass={false}>
      <>{ao && <N8AO aoRadius={0.55} distanceFalloff={0.9} intensity={2.4} quality={halfRes ? "performance" : "high"} halfRes={halfRes} color="#20170f" />}</>
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
    </EffectComposer>
  );
}

// ---------------------------------------------------------------------------------------------
// Architectural sets
// ---------------------------------------------------------------------------------------------

function Box({ s, p, m }: { s: [number, number, number]; p: [number, number, number]; m: THREE.Material }) {
  return (
    <mesh position={p} material={m}>
      <boxGeometry args={s} />
    </mesh>
  );
}

/** Run of forest-green lacquer base cabinets with stone worktop and brass pulls. */
export function BaseRun({
  x0,
  x1,
  z = -1.1,
  depth = 0.62,
  height = 0.9,
  gapAt = [] as [number, number][],
  continuousTop = false,
}: {
  x0: number;
  x1: number;
  z?: number;
  depth?: number;
  height?: number;
  gapAt?: [number, number][];
  /** Keep the worktop over gaps (under-counter appliances). */
  continuousTop?: boolean;
}) {
  const r = getRoomMaterials();
  const doorW = 0.6;
  const fronts: number[] = [];
  for (let x = x0 + doorW / 2; x <= x1 - doorW / 2 + 1e-6; x += doorW) {
    if (!gapAt.some(([a, b]) => x + doorW / 2 > a + 0.001 && x - doorW / 2 < b - 0.001)) fronts.push(x);
  }
  // The worktop spans the whole run; tall appliances in a gap cut through it.
  const tops: [number, number][] = [];
  let start = x0;
  for (const [a, b] of continuousTop ? [] : [...gapAt].sort((m, n) => m[0] - n[0])) {
    if (a > start) tops.push([start, a]);
    start = Math.max(start, b);
  }
  if (start < x1) tops.push([start, x1]);
  return (
    <group>
      {fronts.map((x) => (
        <group key={x}>
          <Box s={[doorW - 0.004, 0.1, depth - 0.06]} p={[x, 0.05, z - 0.03]} m={r.plinth} />
          <Box s={[doorW - 0.005, height - 0.13, depth]} p={[x, 0.1 + (height - 0.13) / 2, z]} m={r.lacquer} />
          <Box s={[0.22, 0.012, 0.024]} p={[x, height - 0.1, z + depth / 2 + 0.012]} m={r.brass} />
        </group>
      ))}
      {tops.map(([a, b]) => (
        <Box key={a} s={[b - a, 0.04, depth + 0.04]} p={[(a + b) / 2, height - 0.01, z + 0.01]} m={r.stone} />
      ))}
    </group>
  );
}

export function Room({ variant = "kitchen" }: { variant?: "kitchen" | "laundry" | "living" }) {
  const r = getRoomMaterials();
  const wall = useMemo(
    () => new THREE.MeshStandardMaterial({ color: variant === "living" ? "#e4d8c4" : variant === "laundry" ? "#e8e2d6" : "#e9e1d1", roughness: 0.96 }),
    [variant],
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={variant === "living" ? r.oakFloor : r.floor}>
        <planeGeometry args={[16, 12]} />
      </mesh>
      <mesh position={[0, 2.6, -1.45]} material={wall}>
        <planeGeometry args={[16, 5.2]} />
      </mesh>
      <mesh position={[-4.6, 2.6, 1.5]} rotation={[0, Math.PI / 2, 0]} material={wall}>
        <planeGeometry args={[7, 5.2]} />
      </mesh>
    </group>
  );
}

/** Warm key light with soft shadow maps for room scenes. */
export function RoomLight({
  target = [0, 0.8, -1] as [number, number, number],
  position = [-3.2, 4.6, 3.6] as [number, number, number],
  intensity = 2.3,
}) {
  const ref = useRef<THREE.DirectionalLight>(null);
  useLayoutEffect(() => {
    const l = ref.current;
    if (!l) return;
    l.target.position.set(...target);
    l.target.updateMatrixWorld();
  });
  return (
    <directionalLight
      ref={ref}
      position={position}
      intensity={intensity}
      color="#ffe6c4"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
      shadow-radius={6}
      shadow-camera-left={-5}
      shadow-camera-right={5}
      shadow-camera-top={5}
      shadow-camera-bottom={-3}
      shadow-camera-near={0.5}
      shadow-camera-far={16}
    />
  );
}
