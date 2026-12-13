"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useState } from "react";
import "lenis/dist/lenis.css";
import { ASSETS } from "./config";
import Overlay from "./Overlay";
import { useMouse, usePrefersReducedMotion, useSaveData, useSectionProgress, useShowStats, useSmoothScroll, useWebGLSupport } from "./hooks";

// WebGL is browser-only: never render it on the server.
const SceneRoot = dynamic(() => import("./scene/SceneRoot"), { ssr: false });

export default function Immersive() {
  const reduced = usePrefersReducedMotion();
  const webgl = useWebGLSupport();
  const saveData = useSaveData();
  const showStats = useShowStats();
  const progress = useSectionProgress();
  const mouse = useMouse();
  const scrollTo = useSmoothScroll(!reduced);
  const [vehicle, setVehicle] = useState("aura-one");
  const [sceneReady, setSceneReady] = useState(false);
  const onReady = useCallback(() => setSceneReady(true), []);
  // Hero text animates in only after the loader has gone (or straight away when there is no 3D scene).
  const ready = webgl === false || sceneReady;

  return (
    <div className="min-h-screen bg-[#0b0b0c] text-[#f3efe6]">
      {webgl === true && <SceneRoot progress={progress} mouse={mouse} reduced={reduced} noVideo={reduced || saveData} showStats={showStats} onReady={onReady} />}
      {webgl === false && (
        <div className="fixed inset-0 z-0" aria-hidden="true">
          <Image src={ASSETS.hero} alt="" fill priority sizes="100vw" className="object-cover opacity-50" />
        </div>
      )}
      <Overlay vehicle={vehicle} onVehicleChange={setVehicle} scrollTo={scrollTo} ready={ready} />
    </div>
  );
}
