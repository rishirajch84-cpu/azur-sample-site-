/**
 * Photo format. Run `node scripts/optimize-images.mjs` to create .webp copies
 * (typically 60-80% smaller, much faster first load), then switch this to "webp".
 */
export const IMAGE_EXT: "png" | "webp" = "png";
const img = (name: string) => `/media/images/${name}.${IMAGE_EXT}`;

export const ASSETS = {
  wordmark: "/media/brand/aura-wordmark-white.png",
  hero: img("aura-one-hero"),
  heroVideo: "/media/video/aura-one-hero-reveal.mp4",
  design: img("aura-one-design"),
  one: img("aura-one-studio"),
  gt: img("aura-gt-coupe"),
  chassis: img("aura-ev-chassis"),
  chassisVideo: "/media/video/aura-ev-chassis-orbit.mp4",
} as const;

export const BASE_FOV = 40;

/** Shared state for the opening camera move. Plain object, no React re-renders. */
export class IntroController {
  /** 0..1 linear time */
  t = 0;
  /** eased 0..1 */
  e = 0;
  /** starts once the textures are ready */
  on = false;
  start() {
    this.on = true;
  }
  step(dt: number, reduced: boolean) {
    if (reduced) this.t = 1;
    else if (this.on && this.t < 1) this.t = Math.min(1, this.t + dt / 3);
    this.e = 1 - Math.pow(1 - this.t, 3);
  }
}

type V3 = [number, number, number];

/** One camera waypoint per page section (same order as the sections in Overlay). */
export const WAYPOINTS: { pos: V3; look: V3 }[] = [
  { pos: [0, 0, 7.2], look: [0, 0, 0] }, // hero
  { pos: [0.2, 0.1, 1.2], look: [0, 0, -11] }, // intro (drift through the dark)
  { pos: [-0.3, 0, -4], look: [0, 0, -11] }, // design
  { pos: [0, 0.1, -15.5], look: [0, 0, -23] }, // collection
  { pos: [-0.2, 0, -30], look: [0, 0, -36] }, // technology
  { pos: [0, 0, -41], look: [0, 0.6, -46] }, // enquire
];

export interface PlaneDef {
  id: string;
  image: string;
  video?: string;
  pos: V3;
  posPortrait: V3;
  /** world height on landscape screens */
  height: number;
  /** distance from the camera waypoint where this plane is read */
  camDist: number;
  /** portrait screens: plane width = visible width * portraitFit */
  portraitFit: number;
  rotY: number;
  /** soft-edge size (0..0.5 of the plane) */
  feather: number;
  /** landscape only: plane centre as a fraction of the half-visible width (-1..1), overrides pos[0] */
  xFrac?: number;
  /** landscape only: max plane width as a fraction of the visible width */
  fitW?: number;
  /** landscape only: override pos[1] */
  y?: number;
  /** landscape only: max plane height as a fraction of the visible height */
  fitH?: number;
  /** slide-in offset [x, y] that eases to 0 as the camera approaches (portrait: slides up) */
  enter?: [number, number];
}

export const PLANES: PlaneDef[] = [
  { id: "hero", image: ASSETS.hero, video: ASSETS.heroVideo, pos: [0, 0, 0], posPortrait: [0, 1.0, 0], height: 5.6, camDist: 7.2, portraitFit: 1.6, rotY: 0, feather: 0.06 },
  { id: "design", image: ASSETS.design, pos: [2.4, 0, -11], posPortrait: [0, 0.9, -11], height: 4.6, camDist: 7, portraitFit: 1, rotY: -0.12, feather: 0.14, xFrac: 0.48, fitW: 0.46, fitH: 0.8, enter: [2.5, 0] },
  { id: "one", image: ASSETS.one, pos: [-3.5, 0.1, -22], posPortrait: [0, 1.9, -22], height: 3.3, camDist: 6.5, portraitFit: 0.7, rotY: 0.18, feather: 0.14, xFrac: -0.5, fitW: 0.46, y: 0.9, fitH: 0.5, enter: [-4, 0] },
  { id: "gt", image: ASSETS.gt, pos: [3.5, -0.1, -24], posPortrait: [0, 1.05, -24], height: 3.3, camDist: 8.5, portraitFit: 0.7, rotY: -0.18, feather: 0.14, xFrac: 0.5, fitW: 0.46, y: 0.9, fitH: 0.5, enter: [4, 0] },
  { id: "chassis", image: ASSETS.chassis, video: ASSETS.chassisVideo, pos: [2.4, 0, -36], posPortrait: [0, 0.9, -36], height: 4.6, camDist: 6, portraitFit: 1, rotY: -0.1, feather: 0.14, xFrac: 0.48, fitW: 0.46, fitH: 0.8, enter: [2.5, 0] },
  { id: "wordmark", image: ASSETS.wordmark, pos: [0, 1.9, -46], posPortrait: [0, 1.9, -46], height: 0.8, camDist: 5, portraitFit: 0.8, rotY: 0, feather: 0.2 },
];
