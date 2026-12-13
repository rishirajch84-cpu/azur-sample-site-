# AURA 3D immersive site — setup

New route: **/immersive** (your existing pages are untouched). Merge these into `D:\Projects\aura`:
`src\animations\`, `src\components\immersive\`, `src\app\immersive\`, `scripts\copy-assets.ps1`.
Needs the backend zip too (`src\data\vehicles.ts`, `/api/enquiries`) for the form.

## 1. Install (3D stack)
```powershell
npm i three @react-three/fiber @react-three/drei
npm i -D @types/three
```
(If npm shows an ERESOLVE peer error on your machine, rerun with `--legacy-peer-deps`.)

## 2. Copy your assets (from D:\AURA-ASSETS, never overwrites, never touches the originals)
```powershell
powershell -ExecutionPolicy Bypass -File scripts\copy-assets.ps1
```
Expect 8 lines of COPIED/SKIP. Any MISSING = that file name was not found under D:\AURA-ASSETS.

## 3. Run
```powershell
npm run dev
```
Open http://localhost:3000/immersive  — add `?fps` to the URL for a live FPS meter.

## Make it the homepage (optional)
Back up `src\app\page.tsx`, then replace its contents with:
```tsx
export { default, metadata } from "./immersive/page";
```
If your `layout.tsx` already renders its own Navbar/Footer, remove those for this page (the immersive page has its own nav).

## How it works
- One fixed WebGL canvas (React Three Fiber). Your photos/videos are textured planes placed at different depths.
- Scroll drives a camera path through the scene (`config.ts` -> WAYPOINTS). Each page section = one waypoint.
- Pointer adds parallax + tilt. GSAP ScrollTrigger reveals the text; Lenis smooths the scroll.
- This is real WebGL depth, but it is NOT a 3D model of the car. For a drag-to-rotate car, supply a `.glb`.

## Performance built in
DPR capped at 1.5 and auto-lowered by PerformanceMonitor if FPS drops; videos only decode while on screen;
no per-frame allocations; assets lazy-loaded (WebGL code-split, client-only); reduced-motion and no-WebGL fallbacks.

## Tweaking
- Camera path / planes: `src/components/immersive/config.ts`
- Copy/text/sections: `Overlay.tsx`
- Plane placement is by screen fraction (xFrac / fitW), so it adapts to aspect ratio; portrait screens use posPortrait/portraitFit.


## v2 refinements
**Motion:** opening dolly-in + FOV settle after the loader; hero text animates only after the loader is gone;
planes slide in from the side as the camera approaches (AURA One from the left, AURA GT from the right; from below on phones);
scroll-speed FOV push + tiny roll; heading mask reveals.
**Layout:** every plane is capped by screen fraction (width AND height), so any photo aspect ratio fits without cropping or hitting the text.
**Speed:** MSAA off (feathered quads don't need it), DPR cap 1.5 desktop / 1.25 phones with automatic drop if FPS falls,
textures preloaded as soon as the 3D chunk loads, videos only decode while visible, data-saver users get still images.
**Mobile:** Menu button with a dropdown, lower DPR, touch-friendly form.

### Faster first load (recommended)
```powershell
npm i -D sharp          # only if the next line says sharp is missing
node scripts\optimize-images.mjs
```
This writes a `.webp` next to every PNG (originals untouched). Then in `src/components/immersive/config.ts` change
`IMAGE_EXT` from `"png"` to `"webp"`.

### Tuning knobs (config.ts)
- `WAYPOINTS`: camera path (one per section).
- `PLANES[].xFrac / fitW / fitH / y`: where each photo sits and how big it may get (fractions of the screen).
- `PLANES[].enter`: slide-in offset. `rotY`: resting angle. `feather`: soft edge size.
