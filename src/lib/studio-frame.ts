/**
 * Deterministic framing for studio "front" renders (orthographic camera, 4:5 image).
 * The same maths positions hotspots on the static image when WebGL is unavailable,
 * so a hotspot lands on the same feature in the photo and in the 3D viewer.
 */
export const STUDIO_ASPECT = 1200 / 1500;
const FILL_H = 0.78;
const FILL_W = 0.82;

type Dims = { widthMm: number; heightMm: number; depthMm: number };

/** Orthographic frustum height (metres) that frames the object. */
export function studioFrameHeight(d: Dims) {
  const w = d.widthMm / 1000;
  const h = d.heightMm / 1000;
  return Math.max(h / FILL_H, w / FILL_W / STUDIO_ASPECT);
}

/** Maps a model-space point (object base at y=0, centred on x) to % of the front image. */
export function frontImagePosition(p: [number, number, number], d: Dims): [number, number] {
  const H = studioFrameHeight(d);
  const W = H * STUDIO_ASPECT;
  const h = d.heightMm / 1000;
  const x = 50 + (p[0] / W) * 100;
  const y = 50 - ((p[1] - h / 2) / H) * 100;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

/** Inverse of frontImagePosition for a point on the front face (admin click-to-place hotspots). */
export function positionFromImage(pos: [number, number], d: Dims): [number, number, number] {
  const H = studioFrameHeight(d);
  const W = H * STUDIO_ASPECT;
  const h = d.heightMm / 1000;
  const x = ((pos[0] - 50) / 100) * W;
  const y = h / 2 - ((pos[1] - 50) / 100) * H;
  return [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000, Math.round((d.depthMm / 2000) * 1000) / 1000];
}
