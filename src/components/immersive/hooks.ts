"use client";
import Lenis from "lenis";
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import type { RefObject } from "react";
import { gsap, ScrollTrigger } from "@/animations/register-gsap";

const noopSubscribe = () => () => {};

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(prefers-reduced-motion: reduce)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

let webglCache: boolean | null = null;
function detectWebGL(): boolean {
  if (webglCache !== null) return webglCache;
  try {
    const c = document.createElement("canvas");
    webglCache = Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    webglCache = false;
  }
  return webglCache;
}
/** null on the server / first render, then true | false. */
export function useWebGLSupport(): boolean | null {
  return useSyncExternalStore(noopSubscribe, detectWebGL, () => null);
}

/** True when the browser asks for reduced data use: we then keep still images instead of video. */
export function useSaveData(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData),
    () => false,
  );
}

/** `?fps` in the URL shows an FPS meter. */
export function useShowStats(): boolean {
  return useSyncExternalStore(noopSubscribe, () => new URLSearchParams(window.location.search).has("fps"), () => false);
}

/** Normalised pointer position (-1..1), written to a ref so it never re-renders. */
export function useMouse(): RefObject<{ x: number; y: number }> {
  const mouse = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return mouse;
}

/**
 * 0..1 camera progress. Waypoint i is reached exactly when section i's top
 * is at the top of the viewport, so text and camera always line up even when
 * sections have different heights.
 */
export function useSectionProgress(): RefObject<number> {
  const progress = useRef(0);
  useEffect(() => {
    let tops: number[] = [];
    const update = () => {
      if (tops.length < 2) {
        progress.current = 0;
        return;
      }
      const last = tops.length - 1;
      const y = window.scrollY;
      let t = last;
      if (y < tops[last]!) {
        let i = 0;
        while (i < last - 1 && y >= tops[i + 1]!) i++;
        t = i + (y - tops[i]!) / (tops[i + 1]! - tops[i]!);
      }
      progress.current = Math.min(1, Math.max(0, t / last));
    };
    const measure = () => {
      tops = Array.from(document.querySelectorAll<HTMLElement>("[data-scene-section]")).map(
        (el) => el.getBoundingClientRect().top + window.scrollY,
      );
      update();
    };
    measure();
    window.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);
  return progress;
}

/** Lenis smooth scroll wired into GSAP's ticker + ScrollTrigger. Returns scrollTo(id). */
export function useSmoothScroll(enabled: boolean) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [enabled]);

  return useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { duration: 1.6 });
    else el.scrollIntoView({ behavior: "smooth" });
  }, []);
}
