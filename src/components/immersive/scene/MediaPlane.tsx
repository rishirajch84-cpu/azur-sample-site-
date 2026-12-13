"use client";
import { useRef } from "react";
import type { RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { BASE_FOV } from "../config";
import type { IntroController, PlaneDef } from "../config";
import { getFeatherMap } from "./feather";
import { useVideoTexture } from "./useVideoTexture";

interface Props {
  def: PlaneDef;
  mouse: RefObject<{ x: number; y: number }>;
  intro: IntroController;
  /** reduce camera/plane motion */
  reduced: boolean;
  /** keep still images (reduced motion or data-saver) */
  noVideo: boolean;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);

export default function MediaPlane({ def, mouse, intro, reduced, noVideo }: Props) {
  const still = useTexture(def.image);
  const videoTex = useVideoTexture(noVideo ? undefined : def.video);
  const viewAspect = useThree((s) => s.size.width / s.size.height);

  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.MeshBasicMaterial>(null);

  const tex: THREE.Texture = videoTex ?? still;
  const src = tex.image as { width?: number; height?: number; videoWidth?: number; videoHeight?: number };
  const w = src.videoWidth || src.width || 16;
  const h = src.videoHeight || src.height || 9;
  const aspect = w / h;

  const portrait = viewAspect < 0.85;
  const visH = 2 * def.camDist * Math.tan(THREE.MathUtils.degToRad(BASE_FOV / 2));
  const visW = visH * viewAspect;
  const isHero = def.id === "hero";

  // Always fit inside the screen: width and height are both capped by screen fractions.
  let height: number;
  if (portrait) {
    height = (visW * def.portraitFit) / aspect;
  } else {
    height = def.height;
    if (def.fitW) height = Math.min(height, (visW * def.fitW) / aspect);
    if (def.fitH) height = Math.min(height, visH * def.fitH);
  }
  const pos: [number, number, number] = portrait
    ? def.posPortrait
    : [def.xFrac !== undefined ? (def.xFrac * visW) / 2 : def.pos[0], def.y ?? def.pos[1], def.pos[2]];
  const alpha = getFeatherMap(def.feather);

  useFrame((state, dt) => {
    const g = group.current;
    const m = material.current;
    if (!g || !m) return;

    const dz = state.camera.position.z - pos[2];
    const passed = clamp01((dz - 0.8) / 2.7); // fade out as the camera passes through
    const far = 1 - clamp01((dz - 12) / 6); // fade in from the dark
    const introE = isHero ? intro.e : 1; // hero fades in during the opening move
    m.opacity = passed * far * introE;
    g.visible = m.opacity > 0.01;

    // Slide-in: planes glide in from the side (or from below on phones) as the camera approaches.
    // Settles exactly when the camera reaches this plane's own reading distance (camDist).
    const k = reduced ? 0 : smooth(clamp01((dz - def.camDist) / 5));
    const ex = !portrait && def.enter ? def.enter[0] * k : 0;
    const ey = portrait ? (def.enter ? -1.2 * k : 0) : (def.enter?.[1] ?? 0) * k;
    const t = state.clock.elapsedTime;
    g.position.x = pos[0] + ex;
    g.position.y = pos[1] + ey + (reduced ? 0 : Math.sin(t * 0.4 + pos[2]) * 0.06);
    g.scale.setScalar((1 - 0.08 * k) * (isHero ? 0.94 + 0.06 * introE : 1));

    const tilt = reduced ? 0 : 1;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, def.rotY + mouse.current.x * 0.08 * tilt, 4, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -mouse.current.y * 0.05 * tilt, 4, dt);

    // Only decode video while the plane is actually on screen.
    const v = videoTex?.image as HTMLVideoElement | undefined;
    if (v) {
      if (g.visible && v.paused) v.play().catch(() => {});
      else if (!g.visible && !v.paused) v.pause();
    }
  });

  return (
    <group ref={group} position={pos} rotation={[0, def.rotY, 0]}>
      <mesh>
        <planeGeometry args={[height * aspect, height]} />
        <meshBasicMaterial ref={material} map={tex} alphaMap={alpha} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}
