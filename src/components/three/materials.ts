"use client";

import * as THREE from "three";
import type { Finish } from "@/lib/types";

/**
 * Shared PBR materials. Built once per finish and reused across every scene, so a page
 * with many appliances compiles a handful of shader programs, not dozens.
 */
type MaterialSet = {
  body: THREE.MeshPhysicalMaterial;
  trim: THREE.MeshPhysicalMaterial;
  glass: THREE.MeshPhysicalMaterial;
  darkGlass: THREE.MeshPhysicalMaterial;
  plastic: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  liner: THREE.MeshStandardMaterial;
  shelf: THREE.MeshPhysicalMaterial;
  display: THREE.MeshStandardMaterial;
  glowWarm: THREE.MeshStandardMaterial;
  chrome: THREE.MeshPhysicalMaterial;
  fabric: THREE.MeshStandardMaterial;
  steel: THREE.MeshPhysicalMaterial;
};

const BODY: Record<Finish, THREE.MeshPhysicalMaterialParameters> = {
  inox: { color: "#d3d5d5", metalness: 1, roughness: 0.3, clearcoat: 0.1, clearcoatRoughness: 0.4 },
  black: { color: "#1c1e1e", metalness: 0.35, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 },
  white: { color: "#f1efea", metalness: 0, roughness: 0.32, clearcoat: 0.55, clearcoatRoughness: 0.25 },
  forest: { color: "#1a382f", metalness: 0.12, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.22 },
  champagne: { color: "#d2ad80", metalness: 1, roughness: 0.26, clearcoat: 0.3, clearcoatRoughness: 0.3 },
  graphite: { color: "#3b3f41", metalness: 0.45, roughness: 0.44, clearcoat: 0.25, clearcoatRoughness: 0.4 },
};

const TRIM: Record<Finish, string> = {
  inox: "#d9dbdb",
  black: "#8c8f90",
  white: "#c8cacb",
  forest: "#c49a6c",
  champagne: "#efe3cf",
  graphite: "#b9a07c",
};

const cache = new Map<Finish, MaterialSet>();

export function getMaterials(finish: Finish): MaterialSet {
  const hit = cache.get(finish);
  if (hit) return hit;
  const trimColor = TRIM[finish];
  const set: MaterialSet = {
    body: new THREE.MeshPhysicalMaterial(BODY[finish]),
    trim: new THREE.MeshPhysicalMaterial({ color: trimColor, metalness: 0.92, roughness: 0.22 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: "#dfe9e6",
      metalness: 0,
      roughness: 0.05,
      transmission: 0.82,
      thickness: 0.02,
      ior: 1.45,
      transparent: true,
      opacity: 0.55,
    }),
    darkGlass: new THREE.MeshPhysicalMaterial({ color: "#0c0f0e", metalness: 0.2, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04 }),
    plastic: new THREE.MeshStandardMaterial({ color: "#2a2c2c", roughness: 0.55, metalness: 0.05 }),
    rubber: new THREE.MeshStandardMaterial({ color: "#151616", roughness: 0.9 }),
    liner: new THREE.MeshStandardMaterial({ color: "#f4f3ef", roughness: 0.5, emissive: "#fffaf0", emissiveIntensity: 0.18 }),
    shelf: new THREE.MeshPhysicalMaterial({ color: "#e8f0ee", roughness: 0.08, transmission: 0.6, transparent: true, opacity: 0.45 }),
    display: new THREE.MeshStandardMaterial({ color: "#0b0d0c", emissive: "#f3d9b5", emissiveIntensity: 0.85, roughness: 0.3 }),
    glowWarm: new THREE.MeshStandardMaterial({ color: "#3a1d0c", emissive: "#ff9a4a", emissiveIntensity: 1.4, roughness: 0.6 }),
    chrome: new THREE.MeshPhysicalMaterial({ color: "#e6e8e8", metalness: 1, roughness: 0.12 }),
    fabric: new THREE.MeshStandardMaterial({ color: "#232525", roughness: 0.95 }),
    steel: new THREE.MeshPhysicalMaterial({ color: "#b9bcbc", metalness: 0.9, roughness: 0.3 }),
  };
  cache.set(finish, set);
  return set;
}

/** Architectural materials for the kitchen set. */
let roomCache: ReturnType<typeof buildRoom> | null = null;
function buildRoom() {
  return {
    lacquer: new THREE.MeshPhysicalMaterial({ color: "#16302a", roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
    oak: new THREE.MeshStandardMaterial({ color: "#a2825f", roughness: 0.66 }),
    stone: new THREE.MeshPhysicalMaterial({ color: "#ebe5d8", roughness: 0.28, clearcoat: 0.4, clearcoatRoughness: 0.2 }),
    plaster: new THREE.MeshStandardMaterial({ color: "#e9e2d3", roughness: 0.95 }),
    floor: new THREE.MeshStandardMaterial({ color: "#d8cfbe", roughness: 0.52 }),
    oakFloor: new THREE.MeshStandardMaterial({ color: "#a98461", roughness: 0.62 }),
    plinth: new THREE.MeshStandardMaterial({ color: "#0f1f1a", roughness: 0.7 }),
    brass: new THREE.MeshPhysicalMaterial({ color: "#c49a6c", metalness: 0.95, roughness: 0.25 }),
    zellige: new THREE.MeshPhysicalMaterial({ color: "#2b5547", roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 }),
    lamp: new THREE.MeshStandardMaterial({ color: "#fff3dd", emissive: "#ffd9a0", emissiveIntensity: 2.2 }),
    shade: new THREE.MeshStandardMaterial({ color: "#c49a6c", metalness: 0.7, roughness: 0.35, side: THREE.DoubleSide }),
  };
}
export function getRoomMaterials() {
  if (!roomCache) roomCache = buildRoom();
  return roomCache;
}
