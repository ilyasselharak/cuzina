"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

export type Capability = { ready: boolean; webgl: boolean; reducedMotion: boolean; lowPower: boolean; mobile: boolean };

/**
 * Decides whether a WebGL scene may run: WebGL support, prefers-reduced-motion, Save-Data,
 * low CPU/memory and small screens. Until it resolves, callers render their static image.
 */
const SERVER: Capability = { ready: false, webgl: false, reducedMotion: false, lowPower: false, mobile: false };
let cached: Capability | null = null;

function detect(): Capability {
  if (cached) return cached;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = window.matchMedia("(max-width: 767px)").matches || /Android|iPhone|iPod/i.test(nav.userAgent);
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  const slowNet = nav.connection?.saveData || /(^|-)2g$/.test(nav.connection?.effectiveType ?? "");
  const lowPower = Boolean(slowNet) || cores <= 2 || memory <= 2 || (cores <= 4 && memory <= 4);
  let webgl = false;
  try {
    const c = document.createElement("canvas");
    webgl = Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {}
  cached = { ready: true, webgl, reducedMotion, lowPower, mobile };
  return cached;
}

const noop = () => () => {};

/**
 * Decides whether a WebGL scene may run: WebGL support, prefers-reduced-motion, Save-Data,
 * low CPU/memory and small screens. On the server (and first paint) it reports "not ready",
 * so callers render their static image.
 */
export function use3DCapability(): Capability {
  return useSyncExternalStore(noop, detect, () => SERVER);
}

/** Tracks whether an element is in (or near) the viewport, to pause offscreen rendering. */
export function useInView<T extends Element>(ref: React.RefObject<T | null>, rootMargin = "200px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return inView;
}
