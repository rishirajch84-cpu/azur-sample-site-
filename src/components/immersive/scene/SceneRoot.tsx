"use client";
import { Suspense, useEffect, useState } from "react";
import type { RefObject } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor, Stats, useProgress, useTexture } from "@react-three/drei";
import { BASE_FOV, IntroController, PLANES } from "../config";
import CameraRig from "./CameraRig";
import Dust from "./Dust";
import MediaPlane from "./MediaPlane";

// Start downloading textures as soon as this chunk loads, not when the canvas mounts.
PLANES.forEach((p) => useTexture.preload(p.image));

interface Props {
  progress: RefObject<number>;
  mouse: RefObject<{ x: number; y: number }>;
  reduced: boolean;
  noVideo: boolean;
  showStats: boolean;
  /** called once the loader has finished fading out (or timed out) */
  onReady: () => void;
}

function Loader({ onReady }: { onReady: () => void }) {
  const { progress } = useProgress();
  const [timedOut, setTimedOut] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), 6000);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (progress < 100) return;
    const t = setTimeout(() => setSettled(true), 400);
    return () => clearTimeout(t);
  }, [progress]);

  const hidden = settled || timedOut;
  useEffect(() => {
    if (hidden) onReady();
  }, [hidden, onReady]);

  return (
    <div
      aria-hidden={hidden}
      className={`pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[#0b0b0c] transition-opacity duration-1000 ${hidden ? "opacity-0" : "opacity-100"}`}
    >
      <div className="text-center">
        <span className="text-sm uppercase tracking-[0.6em] text-[#c9ccd1]">AURA</span>
        <div className="mx-auto mt-6 h-px w-40 bg-white/15">
          <div className="h-px bg-[#f3efe6] transition-[width] duration-300" style={{ width: `${Math.round(progress)}%` }} />
        </div>
      </div>
    </div>
  );
}

/** Mounts only after every texture resolved (inside Suspense): triggers the opening camera move. */
function IntroStart({ intro }: { intro: IntroController }) {
  useEffect(() => {
    intro.start();
  }, [intro]);
  return null;
}

export default function SceneRoot({ progress, mouse, reduced, noVideo, showStats, onReady }: Props) {
  // Phones get a lower resolution ceiling; PerformanceMonitor lowers it further if FPS drops.
  const [high] = useState<[number, number]>(() => [1, window.matchMedia("(pointer: coarse)").matches ? 1.25 : 1.5]);
  const [dpr, setDpr] = useState<[number, number]>(high);
  const [intro] = useState(() => new IntroController());

  return (
    <>
      <Canvas
        dpr={dpr}
        // Textured, feather-edged quads do not need MSAA: skipping it is a free FPS win.
        gl={{ antialias: false, stencil: false, powerPreference: "high-performance", alpha: false }}
        camera={{ fov: BASE_FOV, near: 0.1, far: 80, position: [0, 0, 7.2] }}
        style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}
      >
        <color attach="background" args={["#0b0b0c"]} />
        <fog attach="fog" args={["#0b0b0c", 14, 42]} />
        <Suspense fallback={null}>
          {PLANES.map((p) => (
            <MediaPlane key={p.id} def={p} mouse={mouse} intro={intro} reduced={reduced} noVideo={noVideo} />
          ))}
          <IntroStart intro={intro} />
        </Suspense>
        <Dust />
        <CameraRig progress={progress} mouse={mouse} intro={intro} reduced={reduced} />
        <PerformanceMonitor flipflops={3} onDecline={() => setDpr([0.75, 1])} onIncline={() => setDpr(high)} />
        {showStats && <Stats />}
      </Canvas>
      <Loader onReady={onReady} />
    </>
  );
}
