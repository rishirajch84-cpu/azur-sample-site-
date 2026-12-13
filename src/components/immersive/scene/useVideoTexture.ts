"use client";
import { useEffect, useState } from "react";
import * as THREE from "three";

/**
 * Non-suspending video texture. Returns null until the first frame is decodable,
 * so the plane keeps showing its still image (and keeps working if the codec is unsupported).
 */
export function useVideoTexture(src: string | undefined): THREE.VideoTexture | null {
  const [tex, setTex] = useState<THREE.VideoTexture | null>(null);

  useEffect(() => {
    if (!src) return;
    const video = document.createElement("video");
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "auto";
    video.crossOrigin = "anonymous";
    video.src = src;

    const t = new THREE.VideoTexture(video);
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;

    let alive = true;
    const onReady = () => {
      if (alive) setTex(t);
    };
    video.addEventListener("loadeddata", onReady);
    video.play().catch(() => {});

    return () => {
      alive = false;
      video.removeEventListener("loadeddata", onReady);
      video.pause();
      video.removeAttribute("src");
      video.load();
      t.dispose();
      setTex(null);
    };
  }, [src]);

  return tex;
}
