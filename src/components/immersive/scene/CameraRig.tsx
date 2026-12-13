"use client";
import { useMemo, useRef } from "react";
import type { RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BASE_FOV, WAYPOINTS } from "../config";
import type { IntroController } from "../config";

interface Props {
  progress: RefObject<number>;
  mouse: RefObject<{ x: number; y: number }>;
  intro: IntroController;
  reduced: boolean;
}

export default function CameraRig({ progress, mouse, intro, reduced }: Props) {
  const { posCurve, lookCurve } = useMemo(
    () => ({
      posCurve: new THREE.CatmullRomCurve3(WAYPOINTS.map((w) => new THREE.Vector3(...w.pos)), false, "centripetal"),
      lookCurve: new THREE.CatmullRomCurve3(WAYPOINTS.map((w) => new THREE.Vector3(...w.look)), false, "centripetal"),
    }),
    [],
  );
  const scratch = useMemo(() => ({ p: new THREE.Vector3(), l: new THREE.Vector3() }), []);
  const smooth = useRef(0);
  const vel = useRef(0);

  useFrame((state, dt) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    // Opening move: slow dolly-in with a gentle FOV settle (skipped for reduced motion).
    intro.step(dt, reduced);
    const e = intro.e;

    const prev = smooth.current;
    smooth.current = THREE.MathUtils.damp(smooth.current, progress.current, reduced ? 20 : 5, dt);
    const speed = dt > 0 ? (smooth.current - prev) / dt : 0;
    vel.current = THREE.MathUtils.damp(vel.current, speed, 6, dt);

    posCurve.getPoint(smooth.current, scratch.p);
    lookCurve.getPoint(smooth.current, scratch.l);

    const f = reduced ? 0 : 1;
    const t = state.clock.elapsedTime;
    cam.position.set(
      scratch.p.x + mouse.current.x * 0.35 * f,
      scratch.p.y + mouse.current.y * 0.2 * f + Math.sin(t * 0.3) * 0.03 * f,
      scratch.p.z + (1 - e) * 3,
    );
    cam.lookAt(scratch.l);

    // Scroll-speed feel: slight FOV "push" and a tiny roll while scrolling fast.
    const fov = BASE_FOV + Math.min(5, Math.abs(vel.current) * 25) * f + (1 - e) * 8 * f;
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    if (f) cam.rotateZ(THREE.MathUtils.clamp(-vel.current * 0.08, -0.03, 0.03));
  });

  return null;
}
