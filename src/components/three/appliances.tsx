"use client";

/**
 * CUZINA parametric appliance library.
 *
 * Every model is built from the product's real dimensions (metres), with its base on y = 0,
 * centred on x and its front face at z = depth / 2. Doors, drawers, lids and baskets are
 * mounted on <Hinge> groups driven by a single `open` value (0 closed → 1 open).
 */
import { RoundedBox } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import type { AppliancePreset, Finish } from "@/lib/types";
import { getMaterials } from "./materials";

type V3 = [number, number, number];
type M = ReturnType<typeof getMaterials>;
type BuildProps = { w: number; h: number; d: number; m: M };

// ---------------------------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------------------------

function B({ s, p, r = 0.006, m, rot }: { s: V3; p?: V3; r?: number; m: THREE.Material; rot?: V3 }) {
  const radius = Math.max(0.0005, Math.min(r, s[0] / 2 - 0.0005, s[1] / 2 - 0.0005, s[2] / 2 - 0.0005));
  return <RoundedBox args={s} radius={radius} smoothness={3} position={p} rotation={rot} material={m} />;
}

function Cyl({ r, r2, h, p, rot, m, seg = 40 }: { r: number; r2?: number; h: number; p?: V3; rot?: V3; m: THREE.Material; seg?: number }) {
  return (
    <mesh position={p} rotation={rot} material={m}>
      <cylinderGeometry args={[r, r2 ?? r, h, seg]} />
    </mesh>
  );
}

const ROT_X: V3 = [Math.PI / 2, 0, 0];
const ROT_Z: V3 = [0, 0, Math.PI / 2];

function Handle({ len, axis, p, m, stand = 0.028 }: { len: number; axis: "v" | "h"; p: V3; m: THREE.Material; stand?: number }) {
  const bar: V3 = axis === "v" ? [0.016, len, 0.02] : [len, 0.016, 0.02];
  const off = len / 2 - 0.03;
  const a: V3 = axis === "v" ? [0, off, -stand / 2] : [off, 0, -stand / 2];
  const b: V3 = axis === "v" ? [0, -off, -stand / 2] : [-off, 0, -stand / 2];
  return (
    <group position={p}>
      <B s={bar} r={0.007} m={m} />
      <B s={[0.012, 0.012, stand]} p={a} r={0.003} m={m} />
      <B s={[0.012, 0.012, stand]} p={b} r={0.003} m={m} />
    </group>
  );
}

// ---------------------------------------------------------------------------------------------
// Opening animation
// ---------------------------------------------------------------------------------------------

const OpenCtx = createContext<{ current: number }>({ current: 0 });
const smooth = (x: number) => x * x * (3 - 2 * x);

function useOpenDriver(target: number) {
  const state = useRef(target);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [target, invalidate]);
  useFrame((_, dt) => {
    const diff = target - state.current;
    if (Math.abs(diff) > 0.0008) {
      state.current += diff * Math.min(1, dt * 4.2);
      invalidate();
    } else state.current = target;
  });
  return state;
}

function Hinge({ p = [0, 0, 0], axis = "y", angle = 0, slide, children }: { p?: V3; axis?: "x" | "y"; angle?: number; slide?: V3; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const open = useContext(OpenCtx);
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const v = smooth(Math.min(1, Math.max(0, open.current)));
    if (slide) g.position.set(slide[0] * v, slide[1] * v, slide[2] * v);
    else g.rotation[axis] = angle * v;
  });
  return (
    <group position={p}>
      <group ref={ref}>{children}</group>
    </group>
  );
}

// ---------------------------------------------------------------------------------------------
// Cavities and cabinets (fridges, freezers)
// ---------------------------------------------------------------------------------------------

function Cavity({ x0, x1, y0, y1, z0, z1, m, shelves = [], shelfMat, bins = false }: {
  x0: number; x1: number; y0: number; y1: number; z0: number; z1: number; m: THREE.Material; shelves?: number[]; shelfMat?: THREE.Material; bins?: boolean;
}) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
  const W = x1 - x0, H = y1 - y0, D = z1 - z0, t = 0.004;
  return (
    <group>
      <B s={[W, H, t]} p={[cx, cy, z0 + t / 2]} r={0.001} m={m} />
      <B s={[t, H, D]} p={[x0 + t / 2, cy, cz]} r={0.001} m={m} />
      <B s={[t, H, D]} p={[x1 - t / 2, cy, cz]} r={0.001} m={m} />
      <B s={[W, t, D]} p={[cx, y0 + t / 2, cz]} r={0.001} m={m} />
      <B s={[W, t, D]} p={[cx, y1 - t / 2, cz]} r={0.001} m={m} />
      {shelfMat &&
        shelves.map((f, i) =>
          bins ? (
            <B key={i} s={[W - 0.02, H * 0.1, D * 0.86]} p={[cx, y0 + f * H, cz - D * 0.05]} r={0.004} m={shelfMat} />
          ) : (
            <B key={i} s={[W - 0.01, 0.006, D * 0.9]} p={[cx, y0 + f * H, cz - D * 0.04]} r={0.002} m={shelfMat} />
          ),
        )}
    </group>
  );
}

type Section = {
  y0: number;
  y1: number;
  type: "door" | "french" | "drawer";
  shelves?: number[];
  bins?: boolean;
  display?: boolean;
  innerFreezer?: boolean;
};

function Cabinet({ w, h, d, m, sections, plinth = 0.05 }: BuildProps & { sections: Section[]; plinth?: number }) {
  const t = 0.035;
  const doorT = 0.05;
  const bodyD = d - doorT;
  const bodyZ = -doorT / 2;
  const fz = d / 2 - doorT;
  const Y = (f: number) => plinth + f * (h - plinth);
  const handleRange = (s: Section, y0: number, sh: number): [number, number] => {
    const len = Math.min(sh * 0.42, 0.62);
    if (s.y0 > 0) return [y0 + Math.max(len / 2 + 0.06, sh * 0.28), len];
    if (s.y1 < 1) return [y0 + sh - Math.max(len / 2 + 0.06, sh * 0.28), len];
    return [y0 + sh * 0.58, len];
  };

  return (
    <group>
      {/* Shell */}
      <B s={[w, h, t]} p={[0, h / 2, -d / 2 + t / 2]} m={m.body} />
      <B s={[t, h, bodyD]} p={[-w / 2 + t / 2, h / 2, bodyZ]} m={m.body} />
      <B s={[t, h, bodyD]} p={[w / 2 - t / 2, h / 2, bodyZ]} m={m.body} />
      <B s={[w, t, bodyD]} p={[0, h - t / 2, bodyZ]} m={m.body} />
      <B s={[w - 0.01, plinth, bodyD - 0.02]} p={[0, plinth / 2, bodyZ - 0.01]} m={m.plastic} />

      {sections.map((s, i) => {
        const y0 = Y(s.y0);
        const y1 = Y(s.y1);
        const sh = y1 - y0;
        const [hy, hl] = handleRange(s, y0, sh);
        const cavity = (
          <Cavity
            x0={-w / 2 + t}
            x1={w / 2 - t}
            y0={y0 + (s.y0 > 0 ? t / 2 : 0)}
            y1={y1 - (s.y1 < 1 ? t / 2 : t)}
            z0={-d / 2 + t}
            z1={fz}
            m={m.liner}
            shelves={s.shelves}
            shelfMat={m.shelf}
            bins={s.bins}
          />
        );
        return (
          <group key={i}>
            {s.y0 > 0 && <B s={[w, t, bodyD]} p={[0, y0, bodyZ]} m={m.body} />}
            {cavity}
            {s.innerFreezer && <B s={[w - 2 * t - 0.03, sh * 0.16, bodyD * 0.7]} p={[0, y1 - sh * 0.12, fz - bodyD * 0.38]} r={0.006} m={m.shelf} />}

            {s.type === "door" && (
              <Hinge p={[-w / 2, 0, fz]} angle={-1.85}>
                <B s={[w - 0.004, sh - 0.006, doorT]} p={[w / 2, y0 + sh / 2, doorT / 2]} m={m.body} />
                <Handle len={hl} axis="v" p={[w - 0.05, hy, doorT + 0.028]} m={m.trim} />
                {[0.25, 0.55].map((f) => (
                  <B key={f} s={[w - 0.12, 0.05, 0.06]} p={[w / 2, y0 + sh * f, -0.035]} r={0.004} m={m.shelf} />
                ))}
              </Hinge>
            )}

            {s.type === "french" && (
              <>
                <Hinge p={[-w / 2, 0, fz]} angle={-1.85}>
                  <B s={[w / 2 - 0.003, sh - 0.006, doorT]} p={[w / 4, y0 + sh / 2, doorT / 2]} m={m.body} />
                  <Handle len={hl} axis="v" p={[w / 2 - 0.04, hy, doorT + 0.028]} m={m.trim} />
                  {s.display && (
                    <>
                      <B s={[0.1, 0.13, 0.004]} p={[w / 4 - 0.02, y0 + sh * 0.68, doorT + 0.002]} r={0.004} m={m.darkGlass} />
                      <mesh position={[w / 4 - 0.02, y0 + sh * 0.68, doorT + 0.0045]} material={m.display}>
                        <planeGeometry args={[0.05, 0.016]} />
                      </mesh>
                    </>
                  )}
                  {[0.2, 0.5].map((f) => (
                    <B key={f} s={[w / 2 - 0.1, 0.05, 0.06]} p={[w / 4, y0 + sh * f, -0.035]} r={0.004} m={m.shelf} />
                  ))}
                </Hinge>
                <Hinge p={[w / 2, 0, fz]} angle={1.85}>
                  <B s={[w / 2 - 0.003, sh - 0.006, doorT]} p={[-w / 4, y0 + sh / 2, doorT / 2]} m={m.body} />
                  <Handle len={hl} axis="v" p={[-w / 2 + 0.04, hy, doorT + 0.028]} m={m.trim} />
                  {[0.2, 0.5].map((f) => (
                    <B key={f} s={[w / 2 - 0.1, 0.05, 0.06]} p={[-w / 4, y0 + sh * f, -0.035]} r={0.004} m={m.shelf} />
                  ))}
                </Hinge>
              </>
            )}

            {s.type === "drawer" && (
              <Hinge slide={[0, 0, 0.18 + i * 0.08]}>
                <B s={[w - 0.004, sh - 0.006, doorT]} p={[0, y0 + sh / 2, fz + doorT / 2]} m={m.body} />
                <Handle len={w * 0.58} axis="h" p={[0, y1 - 0.055, fz + doorT + 0.028]} m={m.trim} />
                <B s={[w - 2 * t - 0.02, sh * 0.72, bodyD * 0.7]} p={[0, y0 + sh * 0.42, fz - bodyD * 0.35]} r={0.006} m={m.shelf} />
              </Hinge>
            )}
          </group>
        );
      })}
    </group>
  );
}

// ---------------------------------------------------------------------------------------------
// Builders
// ---------------------------------------------------------------------------------------------

const FridgeFrench = (p: BuildProps) => (
  <Cabinet
    {...p}
    sections={[
      { y0: 0, y1: 0.19, type: "drawer" },
      { y0: 0.19, y1: 0.38, type: "drawer" },
      { y0: 0.38, y1: 1, type: "french", shelves: [0.22, 0.45, 0.68], display: true },
    ]}
  />
);
const FridgeCombi = (p: BuildProps) => (
  <Cabinet {...p} sections={[{ y0: 0, y1: 0.34, type: "door", shelves: [0.33, 0.66], bins: true }, { y0: 0.34, y1: 1, type: "door", shelves: [0.25, 0.5, 0.75] }]} />
);
const FridgeSingle = (p: BuildProps) => <Cabinet {...p} sections={[{ y0: 0, y1: 1, type: "door", shelves: [0.2, 0.42, 0.62], innerFreezer: true }]} />;
const FreezerUpright = (p: BuildProps) => (
  <Cabinet {...p} sections={[{ y0: 0, y1: 1, type: "door", shelves: [0.06, 0.2, 0.34, 0.48, 0.62, 0.76, 0.9], bins: true }]} />
);

function FreezerChest({ w, h, d, m }: BuildProps) {
  const t = 0.045;
  const lidT = 0.06;
  const bh = h - lidT;
  return (
    <group>
      <B s={[w, bh, t]} p={[0, bh / 2, -d / 2 + t / 2]} r={0.012} m={m.body} />
      <B s={[w, bh, t]} p={[0, bh / 2, d / 2 - t / 2]} r={0.012} m={m.body} />
      <B s={[t, bh, d]} p={[-w / 2 + t / 2, bh / 2, 0]} r={0.012} m={m.body} />
      <B s={[t, bh, d]} p={[w / 2 - t / 2, bh / 2, 0]} r={0.012} m={m.body} />
      <B s={[w, 0.08, d]} p={[0, 0.04, 0]} r={0.01} m={m.plastic} />
      <Cavity x0={-w / 2 + t} x1={w / 2 - t} y0={0.08} y1={bh} z0={-d / 2 + t} z1={d / 2 - t} m={m.liner} />
      <B s={[w * 0.32, 0.18, d * 0.5]} p={[w * 0.22, bh - 0.12, 0]} r={0.008} m={m.shelf} />
      <Hinge p={[0, bh, -d / 2]} axis="x" angle={-1.15}>
        <B s={[w, lidT, d]} p={[0, lidT / 2, d / 2]} r={0.018} m={m.body} />
        <B s={[w * 0.3, 0.018, 0.03]} p={[0, lidT * 0.45, d + 0.012]} r={0.006} m={m.trim} />
      </Hinge>
      <mesh position={[w / 2 - 0.12, bh * 0.82, d / 2 + 0.002]} material={m.display}>
        <circleGeometry args={[0.008, 16]} />
      </mesh>
    </group>
  );
}

function Washer({ w, h, d, m, dryer = false }: BuildProps & { dryer?: boolean }) {
  const R = w * 0.34;
  const cy = h * 0.46;
  const porthole = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: "#2a3936", roughness: 0.04, metalness: 0, transparent: true, opacity: 0.42, clearcoat: 1 }),
    [],
  );
  const drum = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#a9adad", metalness: 0.9, roughness: 0.35, side: THREE.DoubleSide }), []);
  return (
    <group>
      <B s={[w, h, d]} p={[0, h / 2, 0]} r={0.014} m={m.body} />
      {/* Control strip */}
      <B s={[w - 0.02, 0.002, 0.004]} p={[0, h - 0.115, d / 2 + 0.001]} r={0.0008} m={m.plastic} />
      <B s={[w * 0.26, 0.055, 0.008]} p={[-w * 0.3, h - 0.06, d / 2 + 0.003]} r={0.004} m={m.body} />
      <B s={[w * 0.3, 0.05, 0.004]} p={[w * 0.06, h - 0.06, d / 2 + 0.002]} r={0.004} m={m.darkGlass} />
      <mesh position={[w * 0.06, h - 0.06, d / 2 + 0.0045]} material={m.display}>
        <planeGeometry args={[dryer ? 0.1 : 0.06, 0.02]} />
      </mesh>
      <Cyl r={0.03} h={0.022} p={[w * 0.33, h - 0.06, d / 2 + 0.011]} rot={ROT_X} m={m.trim} />
      {/* Drum seen through the porthole */}
      <mesh position={[0, cy, d / 2 - 0.07]} rotation={ROT_X} material={drum}>
        <cylinderGeometry args={[R * 0.86, R * 0.86, 0.14, 48, 1, true]} />
      </mesh>
      <mesh position={[0, cy, d / 2 - 0.139]} material={drum}>
        <circleGeometry args={[R * 0.86, 48]} />
      </mesh>
      <mesh position={[0, cy, d / 2 + 0.002]} material={m.rubber}>
        <torusGeometry args={[R * 0.9, 0.018, 16, 64]} />
      </mesh>
      <Hinge p={[-R - 0.025, cy, d / 2 + 0.012]} angle={-1.7}>
        <group position={[R + 0.025, 0, 0.012]}>
          <mesh material={m.trim}>
            <torusGeometry args={[R, 0.03, 24, 72]} />
          </mesh>
          <Cyl r={R * 0.92} h={0.02} rot={ROT_X} m={porthole} />
          <B s={[0.03, 0.08, 0.02]} p={[R * 0.98, 0, 0.012]} r={0.008} m={m.trim} />
        </group>
      </Hinge>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Cyl key={`${sx}${sz}`} r={0.02} h={0.02} p={[sx * (w / 2 - 0.06), -0.0, sz * (d / 2 - 0.08)]} m={m.rubber} />))}
    </group>
  );
}

function Dishwasher({ w, h, d, m }: BuildProps) {
  const t = 0.03;
  const doorT = 0.05;
  const plinth = 0.1;
  const fz = d / 2 - doorT;
  const bodyD = d - doorT;
  const plate = m.liner;
  return (
    <group>
      <B s={[w, h, t]} p={[0, h / 2, -d / 2 + t / 2]} m={m.body} />
      <B s={[t, h, bodyD]} p={[-w / 2 + t / 2, h / 2, -doorT / 2]} m={m.body} />
      <B s={[t, h, bodyD]} p={[w / 2 - t / 2, h / 2, -doorT / 2]} m={m.body} />
      <B s={[w, t, bodyD]} p={[0, h - t / 2, -doorT / 2]} m={m.body} />
      <B s={[w - 0.02, plinth, d - 0.03]} p={[0, plinth / 2, -0.015]} m={m.plastic} />
      <Cavity x0={-w / 2 + t} x1={w / 2 - t} y0={plinth} y1={h - t} z0={-d / 2 + t} z1={fz} m={m.steel} />
      {/* Racks with plates and glasses */}
      {[plinth + 0.07, plinth + 0.42].map((y, r) => (
        <group key={y}>
          <B s={[w - 2 * t - 0.03, 0.008, bodyD - 0.08]} p={[0, y, -doorT / 2]} r={0.002} m={m.chrome} />
          {r === 0
            ? Array.from({ length: 7 }, (_, i) => <Cyl key={i} r={0.1} h={0.006} p={[-w / 2 + 0.11 + i * 0.062, y + 0.1, -0.02]} rot={ROT_Z} m={plate} />)
            : Array.from({ length: 6 }, (_, i) => <Cyl key={i} r={0.035} r2={0.03} h={0.1} p={[-w / 2 + 0.1 + i * 0.08, y + 0.06, 0]} m={m.shelf} />)}
        </group>
      ))}
      <Hinge p={[0, plinth, fz]} axis="x" angle={1.42}>
        <B s={[w - 0.004, h - plinth - 0.006, doorT]} p={[0, (h - plinth) / 2, doorT / 2]} m={m.body} />
        <B s={[w - 0.08, h - plinth - 0.12, 0.004]} p={[0, (h - plinth) / 2 - 0.02, -0.002]} r={0.002} m={m.steel} />
        <B s={[w * 0.44, 0.036, 0.004]} p={[w * 0.12, h - plinth - 0.04, doorT + 0.002]} r={0.004} m={m.darkGlass} />
        <mesh position={[w * 0.18, h - plinth - 0.04, doorT + 0.0045]} material={m.display}>
          <planeGeometry args={[0.05, 0.014]} />
        </mesh>
        <Handle len={w * 0.5} axis="h" p={[0, h - plinth - 0.1, doorT + 0.028]} m={m.trim} />
      </Hinge>
    </group>
  );
}

function OvenBuiltin({ w, h, d, m }: BuildProps) {
  const panelH = h * 0.17;
  const doorH = h - panelH - 0.006;
  const fz = d / 2 - 0.04;
  const enamel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1b1c1d", roughness: 0.35, metalness: 0.2 }), []);
  const ovenWindow = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: "#140c07", roughness: 0.05, transparent: true, opacity: 0.68, clearcoat: 1 }),
    [],
  );
  return (
    <group>
      <B s={[w - 0.03, h - 0.02, d - 0.04]} p={[0, h / 2, -0.02]} m={m.plastic} />
      <B s={[w, panelH, 0.03]} p={[0, h - panelH / 2, d / 2 - 0.015]} r={0.004} m={m.body} />
      <B s={[0.1, 0.03, 0.004]} p={[0, h - panelH / 2, d / 2 + 0.001]} r={0.003} m={m.darkGlass} />
      <mesh position={[0, h - panelH / 2, d / 2 + 0.0035]} material={m.display}>
        <planeGeometry args={[0.06, 0.016]} />
      </mesh>
      {[-1, 1].map((sx) => (
        <Cyl key={sx} r={0.022} h={0.024} p={[sx * w * 0.32, h - panelH / 2, d / 2 + 0.012]} rot={ROT_X} m={m.trim} />
      ))}
      {/* Lit cavity */}
      <Cavity x0={-w / 2 + 0.04} x1={w / 2 - 0.04} y0={0.04} y1={doorH - 0.01} z0={-d / 2 + 0.06} z1={fz} m={enamel} />
      <mesh position={[0, doorH / 2 + 0.02, -d / 2 + 0.065]} material={m.glowWarm}>
        <planeGeometry args={[w * 0.6, doorH * 0.5]} />
      </mesh>
      {[0.32, 0.55].map((f) => (
        <B key={f} s={[w - 0.1, 0.006, d * 0.6]} p={[0, doorH * f, 0]} r={0.002} m={m.chrome} />
      ))}
      <Hinge p={[0, 0.003, fz]} axis="x" angle={1.5}>
        <B s={[w - 0.004, doorH, 0.04]} p={[0, doorH / 2, 0.02]} r={0.004} m={m.body} />
        <B s={[w * 0.74, doorH * 0.55, 0.004]} p={[0, doorH * 0.45, 0.0405]} r={0.004} m={ovenWindow} />
        <Handle len={w * 0.72} axis="h" p={[0, doorH - 0.045, 0.07]} m={m.trim} />
      </Hinge>
    </group>
  );
}

function OvenCountertop({ w, h, d, m }: BuildProps) {
  const dw = w * 0.68;
  const ovenWindow = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#140c07", roughness: 0.05, transparent: true, opacity: 0.7, clearcoat: 1 }), []);
  return (
    <group>
      <B s={[w, h - 0.02, d]} p={[0, h / 2 + 0.01, 0]} r={0.016} m={m.body} />
      <B s={[dw - 0.02, h - 0.08, 0.01]} p={[-w / 2 + dw / 2, h / 2 + 0.01, d / 2 - 0.004]} r={0.002} m={m.glowWarm} />
      <Hinge p={[-w / 2 + dw / 2, 0.035, d / 2]} axis="x" angle={1.4}>
        <B s={[dw, h - 0.06, 0.018]} p={[0, (h - 0.06) / 2, 0.009]} r={0.006} m={m.plastic} />
        <B s={[dw - 0.06, h - 0.14, 0.004]} p={[0, (h - 0.06) / 2 - 0.01, 0.019]} r={0.004} m={ovenWindow} />
        <Handle len={dw * 0.7} axis="h" p={[0, h - 0.1, 0.04]} m={m.trim} stand={0.02} />
      </Hinge>
      {[0.72, 0.5, 0.28].map((f) => (
        <Cyl key={f} r={0.022} h={0.02} p={[w / 2 - (w - dw) / 2, h * f, d / 2 + 0.01]} rot={ROT_X} m={m.trim} />
      ))}
      {[-1, 1].map((sx) => (
        <Cyl key={sx} r={0.08} h={0.01} p={[sx * w * 0.22, h + 0.005, 0]} m={m.darkGlass} />
      ))}
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Cyl key={`${sx}${sz}`} r={0.015} h={0.02} p={[sx * (w / 2 - 0.05), 0.01, sz * (d / 2 - 0.05)]} m={m.rubber} />))}
    </group>
  );
}

function AirFryer({ w, h, d, m, dual = false }: BuildProps & { dual?: boolean }) {
  const r = Math.min(0.05, w * 0.18);
  const drawers = dual ? [-w * 0.235, w * 0.235] : [0];
  const dw = dual ? w * 0.44 : w * 0.86;
  return (
    <group>
      <B s={[w, h, d - 0.03]} p={[0, h / 2, -0.015]} r={r} m={m.body} />
      <B s={[w * 0.5, h * 0.15, 0.012]} p={[0, h * 0.8, d / 2 - 0.028]} r={0.02} m={m.darkGlass} />
      <mesh position={[0, h * 0.8, d / 2 - 0.0215]} material={m.display}>
        <ringGeometry args={[0.018, 0.022, 32]} />
      </mesh>
      {drawers.map((x, i) => (
        <Hinge key={i} slide={[0, 0, 0.2]}>
          <B s={[dw, h * 0.52, 0.06]} p={[x, h * 0.32, d / 2 - 0.03]} r={0.03} m={m.body} />
          <B s={[0.07, 0.035, 0.08]} p={[x, h * 0.42, d / 2 + 0.035]} r={0.012} m={m.plastic} />
          <B s={[dw * 0.9, h * 0.42, d * 0.62]} p={[x, h * 0.3, d / 2 - 0.06 - d * 0.31]} r={0.02} m={m.plastic} />
        </Hinge>
      ))}
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <Cyl key={`${sx}${sz}`} r={0.012} h={0.01} p={[sx * (w / 2 - 0.05), 0.003, sz * (d / 2 - 0.06)]} m={m.rubber} />))}
    </group>
  );
}

function Kettle({ h, d, m }: BuildProps) {
  const r = d * 0.46;
  const bh = h * 0.72;
  return (
    <group>
      <Cyl r={r * 1.12} h={0.025} p={[0, 0.0125, 0]} m={m.plastic} />
      <Cyl r={r * 0.88} r2={r} h={bh} p={[0, 0.025 + bh / 2, 0]} m={m.body} />
      <mesh position={[0, 0.025 + bh, 0]} scale={[1, 0.38, 1]} material={m.body}>
        <sphereGeometry args={[r * 0.88, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <Cyl r={0.018} h={0.02} p={[0, 0.025 + bh + r * 0.3, 0]} m={m.plastic} />
      <mesh position={[r * 0.95, 0.025 + bh * 0.55, 0]} rotation={[0, 0, -Math.PI / 2]} material={m.plastic}>
        <torusGeometry args={[bh * 0.36, 0.016, 12, 32, Math.PI]} />
      </mesh>
      <mesh position={[-r * 0.98, 0.025 + bh * 0.9, 0]} rotation={[0, 0, Math.PI / 2.6]} material={m.body}>
        <coneGeometry args={[0.022, 0.06, 24, 1, true]} />
      </mesh>
      <B s={[0.012, bh * 0.5, 0.018]} p={[0, 0.025 + bh * 0.45, r * 0.95]} r={0.005} m={m.darkGlass} />
      <mesh position={[r * 0.62, 0.03, r * 0.55]} material={m.display}>
        <sphereGeometry args={[0.005, 12, 8]} />
      </mesh>
    </group>
  );
}

function Coffee({ w, h, d, m }: BuildProps) {
  const cup = m.liner;
  return (
    <group>
      <B s={[w, h, d * 0.55]} p={[0, h / 2, -d * 0.22]} r={0.02} m={m.body} />
      <B s={[w, h * 0.26, d]} p={[0, h * 0.87, 0]} r={0.02} m={m.body} />
      <B s={[w, h * 0.06, d]} p={[0, h * 0.03, 0]} r={0.012} m={m.body} />
      <B s={[w * 0.8, 0.012, d * 0.42]} p={[0, h * 0.065, d * 0.22]} r={0.003} m={m.steel} />
      <B s={[w * 0.6, 0.012, d * 0.5]} p={[0, h + 0.006, -0.03]} r={0.003} m={m.chrome} />
      <Cyl r={0.036} h={0.035} p={[-w * 0.08, h * 0.71, d * 0.22]} m={m.chrome} />
      <B s={[0.024, 0.022, 0.13]} p={[-w * 0.08, h * 0.66, d * 0.42]} rot={[0.12, 0, 0]} r={0.008} m={m.plastic} />
      <Cyl r={0.005} h={0.13} p={[w * 0.36, h * 0.6, d * 0.32]} rot={[0.2, 0, 0]} m={m.chrome} />
      <Cyl r={0.032} r2={0.026} h={0.06} p={[-w * 0.08, h * 0.1, d * 0.22]} m={cup} />
      <B s={[0.07, 0.025, 0.004]} p={[w * 0.22, h * 0.88, d / 2 + 0.001]} r={0.003} m={m.darkGlass} />
      <mesh position={[w * 0.22, h * 0.88, d / 2 + 0.0035]} material={m.display}>
        <planeGeometry args={[0.04, 0.01]} />
      </mesh>
    </group>
  );
}

function Blender({ w, h, d, m }: BuildProps) {
  const bh = h * 0.3;
  const jh = h * 0.6;
  return (
    <group>
      <B s={[w, bh, d]} p={[0, bh / 2, 0]} r={0.03} m={m.body} />
      <Cyl r={0.026} h={0.02} p={[0, bh * 0.5, d / 2 + 0.008]} rot={ROT_X} m={m.trim} />
      <Cyl r={w * 0.46} r2={w * 0.34} h={jh} p={[0, bh + jh / 2, 0]} m={m.glass} />
      <Cyl r={w * 0.47} h={0.03} p={[0, bh + jh + 0.015, 0]} m={m.plastic} />
      <B s={[0.022, jh * 0.7, 0.04]} p={[w * 0.5, bh + jh * 0.55, 0]} r={0.008} m={m.plastic} />
      <B s={[w * 0.4, 0.004, 0.02]} p={[0, bh + 0.03, 0]} r={0.001} m={m.chrome} />
      <B s={[0.02, 0.004, w * 0.4]} p={[0, bh + 0.04, 0]} r={0.001} m={m.chrome} />
    </group>
  );
}

function Mixer({ w, h, d, m }: BuildProps) {
  return (
    <group>
      <B s={[w, 0.05, d]} p={[0, 0.025, 0]} r={0.02} m={m.body} />
      <B s={[w * 0.26, h * 0.72, d * 0.72]} p={[-w * 0.35, h * 0.4, 0]} r={0.05} m={m.body} />
      <mesh position={[-w * 0.02, h * 0.83, 0]} rotation={[0, 0, Math.PI / 2]} material={m.body}>
        <capsuleGeometry args={[h * 0.14, w * 0.52, 8, 24]} />
      </mesh>
      <mesh position={[-w * 0.2, h * 0.83, 0]} rotation={[0, Math.PI / 2, 0]} material={m.trim}>
        <torusGeometry args={[h * 0.142, 0.006, 8, 48]} />
      </mesh>
      <Cyl r={w * 0.25} r2={w * 0.16} h={h * 0.4} p={[w * 0.15, 0.05 + h * 0.2, 0]} m={m.steel} />
      <Cyl r={0.006} h={h * 0.3} p={[w * 0.15, h * 0.58, 0]} m={m.chrome} />
    </group>
  );
}

function Toaster({ w, h, d, m }: BuildProps) {
  return (
    <group>
      <B s={[w, h, d]} p={[0, h / 2, 0]} r={0.04} m={m.body} />
      {[-1, 1].map((sz) => (
        <B key={sz} s={[w * 0.66, 0.01, 0.028]} p={[0, h + 0.001, sz * 0.032]} r={0.004} m={m.rubber} />
      ))}
      <B s={[0.018, 0.03, 0.05]} p={[w / 2 + 0.006, h * 0.72, 0]} r={0.006} m={m.trim} />
      <Cyl r={0.016} h={0.014} p={[w / 2 + 0.004, h * 0.3, 0]} rot={ROT_Z} m={m.trim} />
    </group>
  );
}

function AcSplit({ w, h, d, m }: BuildProps) {
  return (
    <group>
      <B s={[w, h, d]} p={[0, h / 2, 0]} r={0.05} m={m.body} />
      <B s={[w * 0.97, h * 0.6, 0.008]} p={[0, h * 0.64, d / 2 - 0.002]} r={0.004} m={m.body} />
      <B s={[w * 0.88, 0.045, 0.01]} p={[0, h * 0.17, d / 2 - 0.01]} r={0.004} m={m.rubber} />
      <B s={[w * 0.86, 0.045, 0.006]} p={[0, h * 0.13, d / 2 + 0.008]} rot={[-0.5, 0, 0]} r={0.003} m={m.body} />
      <mesh position={[w * 0.36, h * 0.5, d / 2 + 0.003]} material={m.display}>
        <planeGeometry args={[0.04, 0.012]} />
      </mesh>
    </group>
  );
}

function HeaterOil({ w, h, d, m }: BuildProps) {
  const n = 11;
  const span = w * 0.78;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => (
        <B key={i} s={[0.034, h * 0.8, d * 0.62]} p={[-w / 2 + 0.02 + (i * span) / (n - 1), h * 0.5 + 0.04, 0]} r={0.014} m={m.body} />
      ))}
      <B s={[0.07, h * 0.36, d * 0.52]} p={[w / 2 - 0.035, h * 0.68, 0]} r={0.012} m={m.body} />
      {[0.78, 0.62].map((f) => (
        <Cyl key={f} r={0.016} h={0.018} p={[w / 2 + 0.002, h * f, 0]} rot={ROT_Z} m={m.trim} />
      ))}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * w * 0.3, 0.03, 0]}>
          <B s={[0.03, 0.02, d]} p={[0, 0.02, 0]} r={0.006} m={m.plastic} />
          {[-1, 1].map((sz) => (
            <Cyl key={sz} r={0.02} h={0.016} p={[0, 0, sz * (d / 2 - 0.02)]} rot={ROT_Z} m={m.rubber} />
          ))}
        </group>
      ))}
    </group>
  );
}

function HeaterFan({ w, h, d, m }: BuildProps) {
  return (
    <group>
      <mesh position={[0, 0.01, 0]} scale={[1, 1, 0.75]} material={m.plastic}>
        <cylinderGeometry args={[w * 0.58, w * 0.6, 0.02, 40]} />
      </mesh>
      <B s={[w, h - 0.02, d]} p={[0, h / 2 + 0.01, 0]} r={0.035} m={m.body} />
      <B s={[w * 0.74, h * 0.52, 0.006]} p={[0, h * 0.52, d / 2 + 0.001]} r={0.01} m={m.rubber} />
      {Array.from({ length: 9 }, (_, i) => (
        <B key={i} s={[w * 0.7, 0.006, 0.006]} p={[0, h * 0.3 + i * h * 0.055, d / 2 + 0.005]} r={0.002} m={m.trim} />
      ))}
      <Cyl r={0.018} h={0.016} p={[0, h + 0.008, 0]} m={m.trim} />
    </group>
  );
}

function WaterHeater({ w, h, m }: BuildProps) {
  const r = w / 2;
  const cap = r * 0.34;
  const bh = h - 2 * cap - 0.06;
  return (
    <group>
      {[-1, 1].map((sx) => (
        <Cyl key={sx} r={0.009} h={0.07} p={[sx * 0.06, 0.035, 0]} m={m.chrome} />
      ))}
      <mesh position={[0, 0.06 + cap, 0]} scale={[1, -0.34, 1]} material={m.body}>
        <sphereGeometry args={[r, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <Cyl r={r} h={bh} p={[0, 0.06 + cap + bh / 2, 0]} m={m.body} seg={64} />
      <mesh position={[0, 0.06 + cap + bh, 0]} scale={[1, 0.34, 1]} material={m.body}>
        <sphereGeometry args={[r, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh position={[0, 0.06 + cap + bh * 0.08, r + 0.001]} material={m.trim}>
        <torusGeometry args={[0.038, 0.006, 12, 40]} />
      </mesh>
      <mesh position={[0, 0.06 + cap + bh * 0.08, r - 0.002]} material={m.darkGlass}>
        <circleGeometry args={[0.036, 40]} />
      </mesh>
      <B s={[0.004, 0.028, 0.002]} p={[0.006, 0.06 + cap + bh * 0.08 + 0.008, r + 0.002]} rot={[0, 0, -0.6]} r={0.0005} m={m.trim} />
    </group>
  );
}

function WaterHeaterGas({ w, h, d, m }: BuildProps) {
  const bh = h - 0.08;
  return (
    <group>
      {[-1, 0, 1].map((sx) => (
        <Cyl key={sx} r={0.008} h={0.05} p={[sx * 0.07, 0.025, 0]} m={m.chrome} />
      ))}
      <B s={[w, bh, d]} p={[0, 0.05 + bh / 2 - 0.01, 0]} r={0.02} m={m.body} />
      <B s={[w * 0.9, bh * 0.28, 0.006]} p={[0, 0.05 + bh * 0.16, d / 2 + 0.001]} r={0.006} m={m.plastic} />
      <B s={[0.07, 0.035, 0.004]} p={[0, 0.05 + bh * 0.42, d / 2 + 0.001]} r={0.004} m={m.glowWarm} />
      {[-1, 1].map((sx) => (
        <Cyl key={sx} r={0.022} h={0.02} p={[sx * w * 0.22, 0.05 + bh * 0.16, d / 2 + 0.012]} rot={ROT_X} m={m.trim} />
      ))}
      <Cyl r={0.055} h={0.05} p={[0, h - 0.025, -0.01]} m={m.steel} />
    </group>
  );
}

let screenTex: THREE.CanvasTexture | null = null;
function getScreenTexture() {
  if (screenTex || typeof document === "undefined") return screenTex;
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 360;
  const g = c.getContext("2d")!;
  const sky = g.createLinearGradient(0, 0, 0, 360);
  sky.addColorStop(0, "#0f2a23");
  sky.addColorStop(0.55, "#4f6a55");
  sky.addColorStop(0.8, "#d9b384");
  sky.addColorStop(1, "#c49a6c");
  g.fillStyle = sky;
  g.fillRect(0, 0, 640, 360);
  g.fillStyle = "rgba(255,236,205,0.95)";
  g.beginPath();
  g.arc(420, 230, 34, 0, Math.PI * 2);
  g.fill();
  const dune = (y: number, color: string, amp: number, ph: number) => {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, 360);
    for (let x = 0; x <= 640; x += 8) g.lineTo(x, y + Math.sin(x / 90 + ph) * amp + Math.sin(x / 37 + ph) * amp * 0.25);
    g.lineTo(640, 360);
    g.fill();
  };
  dune(268, "#7a5634", 16, 0.4);
  dune(300, "#4a3220", 12, 2.1);
  dune(330, "#1c1611", 8, 4.2);
  screenTex = new THREE.CanvasTexture(c);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  return screenTex;
}

function Tv({ w, h, d, m }: BuildProps) {
  const ph = h * 0.84;
  const tex = useMemo(() => getScreenTexture(), []);
  const screen = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#050505", emissive: "#ffffff", emissiveMap: tex ?? undefined, emissiveIntensity: tex ? 0.95 : 0, roughness: 0.12, metalness: 0.1 }),
    [tex],
  );
  return (
    <group>
      <B s={[w, ph, 0.03]} p={[0, h - ph / 2, 0]} r={0.004} m={m.plastic} />
      <mesh position={[0, h - ph / 2, 0.0152]} material={screen}>
        <planeGeometry args={[w - 0.014, ph - 0.014]} />
      </mesh>
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * w * 0.38, 0, 0]}>
          <B s={[0.022, h - ph + 0.04, 0.022]} p={[0, (h - ph + 0.04) / 2, 0]} r={0.006} m={m.trim} />
          <B s={[0.05, 0.012, d * 0.9]} p={[0, 0.006, 0]} r={0.005} m={m.trim} />
        </group>
      ))}
    </group>
  );
}

function Soundbar({ w, h, d, m }: BuildProps) {
  return (
    <group>
      <B s={[w, h, d]} p={[0, h / 2, 0]} r={Math.min(0.03, h / 2 - 0.001)} m={m.fabric} />
      <B s={[w - 0.02, 0.006, d - 0.02]} p={[0, h + 0.001, 0]} r={0.002} m={m.plastic} />
      <mesh position={[w * 0.4, h * 0.5, d / 2 + 0.002]} material={m.display}>
        <circleGeometry args={[0.004, 12]} />
      </mesh>
    </group>
  );
}

const BUILDERS: Record<AppliancePreset, (p: BuildProps) => React.JSX.Element> = {
  "fridge-french": FridgeFrench,
  "fridge-combi": FridgeCombi,
  "fridge-single": FridgeSingle,
  "freezer-upright": FreezerUpright,
  "freezer-chest": FreezerChest,
  washer: (p) => <Washer {...p} />,
  "washer-dryer": (p) => <Washer {...p} dryer />,
  dishwasher: Dishwasher,
  "oven-builtin": OvenBuiltin,
  "oven-countertop": OvenCountertop,
  airfryer: (p) => <AirFryer {...p} />,
  "airfryer-dual": (p) => <AirFryer {...p} dual />,
  kettle: Kettle,
  coffee: Coffee,
  blender: Blender,
  mixer: Mixer,
  toaster: Toaster,
  "ac-split": AcSplit,
  "heater-oil": HeaterOil,
  "heater-fan": HeaterFan,
  "water-heater": WaterHeater,
  "water-heater-gas": WaterHeaterGas,
  tv: Tv,
  soundbar: Soundbar,
};

export type ApplianceProps = {
  preset: AppliancePreset;
  finish: Finish;
  /** Real dimensions in millimetres. */
  dims: { widthMm: number; heightMm: number; depthMm: number };
  /** 0 = closed, 1 = open. Animated. */
  open?: number;
};

export function Appliance({ preset, finish, dims, open = 0 }: ApplianceProps) {
  const m = getMaterials(finish);
  const state = useOpenDriver(open);
  const Build = BUILDERS[preset];
  return (
    <OpenCtx.Provider value={state}>
      <Build w={dims.widthMm / 1000} h={dims.heightMm / 1000} d={dims.depthMm / 1000} m={m} />
    </OpenCtx.Provider>
  );
}
