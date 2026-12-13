"use client";
import { useMemo } from "react";

// Deterministic PRNG so render stays pure.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sparse ivory particles along the whole camera path: cheap depth cue while moving. */
export default function Dust() {
  const positions = useMemo(() => {
    const rnd = mulberry32(7);
    const n = 700;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (rnd() - 0.5) * 26;
      arr[i * 3 + 1] = (rnd() - 0.5) * 14;
      arr[i * 3 + 2] = 10 - rnd() * 62;
    }
    return arr;
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.035} color="#f3efe6" transparent opacity={0.4} sizeAttenuation depthWrite={false} />
    </points>
  );
}
