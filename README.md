# Saad Sheikh — Portfolio

React + Vite + Tailwind + Framer Motion + Three.js + Lenis.

```bash
npm install
npm run dev       # local dev server
npm run build     # production build → dist/
npm run preview   # serve the build
```

Deploy: drag `dist/` into Netlify, or connect the repo with build command `npm run build` and publish directory `dist`.

## Sections

`01 Home` · `02 About` · `03 Builds` · `04 Stack` · `05 Contact`, defined once in `src/data/portfolioData.js` (`sections`). Counters, the sidebar and the Navigation Guider all read from it.

## Where to edit things

| What | File |
| --- | --- |
| All copy, projects, stack, socials, email, guider prompts & tour tips | `src/data/portfolioData.js` |
| V2 Cybernetic Eye — engine (render, wake/blink/gaze, camera drift, resolution governor) | `src/components/eye/eyeEngine.js` |
| V2 Cybernetic Eye — rig build, materials, iris shader, studio HDRI | `src/components/eye/` |
| Eye mount + legibility veil | `src/components/CyberneticEyeBackground.jsx` |
| Smooth scroll (single Lenis) + jump controller | `src/components/SmoothScrollProvider.jsx`, `src/lib/scroll.js` |
| Collapsible glass sidebar (desktop) / slide-over drawer (mobile) | `src/components/Sidebar.jsx` |
| Header + top-center Navigation Guider island | `src/components/TopNav.jsx`, `src/components/NavigationGuider.jsx` |
| Liquid Glass panel / buttons | `src/components/GlassPanel.jsx`, `src/components/GlassButton.jsx` |
| Liquid Glass tokens & rules | `src/index.css` (`:root` tokens + "Apple iOS 26 LIQUID GLASS" block) |

## Cybernetic Eye

Ported from `cybernetic_eye_v2_studio_glb_exporter.html`. The studio UI, orbit controls, exploded view and GLB exporter were removed. The rig, procedural textures, 3-layer GLSL iris, PMREM studio lighting and choreography were kept.

Performance and mood tuning:
- No bloom post-processing. The scene renders directly, and one additive halo sprite over the iris replaces the glow.
- Tone-mapping exposure is 0.72, the studio softboxes are dialled down 35% and the iris peak emission is down 42%.
- Static housing is merged into one mesh per material across all groups. The 16 aperture blades are one `InstancedMesh`, and the ring hardware is baked into each ring. That takes the scene from 65 to 31 draw calls per frame, and static matrices are frozen (`matrixAutoUpdate = false`).
- The eye renders every frame while scrolling, so the scroll-linked zoom is visible live. The camera eases with frame-rate-independent damping (`THREE.MathUtils.damp`, λ 6.5 for the scroll zoom).
- **Adaptive GPU tier:** the pixel ratio starts at 1.25×. If the rolling 20-rendered-frame average exceeds 22 ms it steps to 1.0×. Above 30 ms it switches to low-power mode: `<html data-gpu-tier="low">`, pixel ratio 0.65×, and glass blur 12px→7px. The first 1.5 s of rendering is ignored. Strong GPUs stay at full quality.
- **Opening spotlight:** 0.4 s after waking, the eye ignores the cursor and stares at the Guide button (iris +14%), which lights up and the island hint reads "Click Guide to explore". Clicking Guide, the ↑/↓ buttons, or scrolling past 160px releases it for good, and the gaze damps back to the cursor. State lives in `src/lib/eyeSignal.js` (`guideSpotlight`).
- Debug: add `?eyestats` to the URL to expose `window.__eye` (`gpuTier`, `pixelRatio`, `gaze`).

`cybernetic-eye-v2-rig.glb` is kept untouched as a reference and is not loaded or deployed.

## One frame loop, one scroll

`src/lib/frameLoop.js` runs the site's only `requestAnimationFrame`, in this order: Lenis, then scroll MotionValues, then the eye. Lenis uses lerp 0.1 and wheel multiplier 1.0. Every navigation action calls `scrollToSection()`, which glides for 1.05s with expo-out easing and a −92px header offset. There is no native smooth scroll, snapping, `scrollIntoView` or scroll-linked parallax. Nothing calls React `setState` per scroll frame; active-section and header state come from `IntersectionObserver`.

## Liquid Glass rules (Chrome)

- Blur lives on a dedicated `.lg-refract` layer at `z-index: 0`, never `-1`.
- Never put `clip-path`, `filter`, `mask`, `opacity < 1` or `mix-blend-mode` on a glass container or its layers. Each one cuts the blur layer off from the page behind it.
- No SVG backdrop displacement (`backdrop-filter: url(#…)`). It forces Chrome onto a slow compositor path. Glass uses `blur(12px) saturate(165%) brightness(1.06)`.
- Buttons (`.gbtn`) never use `backdrop-filter`: the sculpted crystal look is gradients, inset shadows and a `::before` specular, with caustic shadow blur ≤ 18px. The sidebar has exactly one blur on its container.
- Build Tailwind class names literally. Never use template strings, because the purge strips them.

## Keyboard

With the Navigation Guider focused or open, `↑`/`↓` or `J`/`K` step through sections (or tour stops). `Esc` or clicking outside collapses it.
