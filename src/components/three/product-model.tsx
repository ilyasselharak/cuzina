"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Model3D, Product } from "@/lib/types";
import { Appliance } from "./appliances";

type Dims = NonNullable<Product["dimensions"]>;

let ktx2: KTX2Loader | null = null;

/** Uploaded GLB/GLTF: Draco + Meshopt geometry, KTX2 textures, normalised to the real size. */
function GlbModel({ url, dims, open, clips, draco }: { url: string; dims: Dims; open: number; clips?: string[]; draco?: boolean }) {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  const gltf = useGLTF(url, draco === false ? false : "/draco/", true, (loader) => {
    if (!ktx2) ktx2 = new KTX2Loader().setTranscoderPath("/basis/").detectSupport(gl);
    (loader as unknown as GLTFLoader).setKTX2Loader(ktx2);
  });
  const scene = useMemo(() => {
    const root = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const scale = size.y > 0 ? dims.heightMm / 1000 / size.y : 1;
    root.scale.setScalar(scale);
    const scaled = new THREE.Box3().setFromObject(root);
    const center = scaled.getCenter(new THREE.Vector3());
    root.position.set(-center.x, -scaled.min.y, -center.z);
    return root;
  }, [gltf.scene, dims.heightMm]);
  // Door/drawer clips: a mixer kept in a ref (three.js animation state is imperative).
  const mixer = useRef<THREE.AnimationMixer | null>(null);
  useEffect(() => {
    mixer.current = new THREE.AnimationMixer(scene);
    return () => {
      mixer.current?.stopAllAction();
      mixer.current = null;
    };
  }, [scene]);
  useEffect(() => {
    const m = mixer.current;
    if (!m) return;
    for (const name of clips ?? []) {
      const clip = THREE.AnimationClip.findByName(gltf.animations, name);
      if (!clip) continue;
      const action = m.clipAction(clip);
      action.clampWhenFinished = true;
      action.setLoop(THREE.LoopOnce, 1);
      action.paused = false;
      action.timeScale = open ? 1 : -1;
      if (!action.isRunning()) action.play();
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = () => {
      invalidate();
      if (performance.now() - t0 < 2500) raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [open, clips, gltf.animations, invalidate]);
  useFrame((_, dt) => mixer.current?.update(dt));
  return <primitive object={scene} />;
}

/** Renders a verified model: procedural CUZINA appliance or uploaded GLB. */
export function ProductModel({ model, dims, open = 0 }: { model: Model3D; dims: Dims; open?: number }) {
  if (model.type === "glb") return <GlbModel url={model.url} dims={dims} open={open} clips={model.clips} draco={model.draco} />;
  return <Appliance preset={model.preset} finish={model.finish} dims={dims} open={open} />;
}
