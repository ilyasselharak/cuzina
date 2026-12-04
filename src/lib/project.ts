/**
 * Minimal perspective projection (no three.js): maps a world point to % coordinates of an image
 * rendered with the same camera. Used to place hotspots on static renders.
 */
type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

export function projectToImage(point: V3, cam: { position: V3; target: V3; fov: number; aspect: number }): [number, number] {
  const f = norm(sub(cam.target, cam.position));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const rel = sub(point, cam.position);
  const z = dot(rel, f);
  const t = Math.tan((cam.fov * Math.PI) / 360);
  const x = dot(rel, r) / (z * t * cam.aspect);
  const y = dot(rel, u) / (z * t);
  return [Math.round((50 + x * 50) * 10) / 10, Math.round((50 - y * 50) * 10) / 10];
}

/** Cameras used by the studio renders of the kitchen (must match src/app/studio). */
export const KITCHEN_CAMERAS = {
  desktop: { position: [1.25, 1.42, 3.1] as V3, target: [-0.75, 1.02, -1.0] as V3, fov: 34, aspect: 1920 / 1080 },
  mobile: { position: [-0.2, 1.5, 3.3] as V3, target: [-0.75, 1.02, -1.0] as V3, fov: 56, aspect: 1080 / 1350 },
};
