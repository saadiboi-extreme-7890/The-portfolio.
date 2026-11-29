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

`01 Home` · `02 About` · `03 Builds` · `04 Stack` · `05 Contact`, defined once in `src/data/portfolioData.js` (`sections`). Counters, the left rail and the Navigation Guider all read from it.

## Where to edit things

| What | File |
| --- | --- |
| All copy, projects, stack, socials, email, guider prompts & tour tips | `src/data/portfolioData.js` |
| V2 Cybernetic Eye — engine (render, wake/blink/gaze, camera drift, resolution governor) | `src/components/eye/eyeEngine.js` |
| V2 Cybernetic Eye — rig build, materials, iris shader, studio HDRI | `src/components/eye/` |
| Eye mount + legibility veil | `src/components/CyberneticEyeBackground.jsx` |
| Smooth scroll (single Lenis) + jump controller | `src/components/SmoothScrollProvider.jsx`, `src/lib/scroll.js` |
| Header + top-center Navigation Guider island | `src/components/TopNav.jsx`, `src/components/NavigationGuider.jsx` |
| Liquid Glass panel / buttons | `src/components/GlassPanel.jsx`, `src/components/GlassButton.jsx` |
| Liquid Glass tokens & rules | `src/index.css` (`:root` tokens + "Apple iOS 26 LIQUID GLASS" block) |

## Cybernetic Eye

Ported from `cybernetic_eye_v2_studio_glb_exporter.html`. The studio UI, orbit controls, exploded view and GLB exporter were removed. The rig, procedural textures, 3-layer GLSL iris, PMREM studio lighting, bloom and choreography were kept. Static parts are merged per material, which gives the same pixels with about 10× fewer draw calls. Bloom runs at half resolution. A wall-clock resolution governor drops the pixel ratio from 1.5× down to 0.5× when the frame rate falls. `cybernetic-eye-v2-rig.glb` is kept untouched as a reference and is not loaded or deployed.

## One frame loop, one scroll

`src/lib/frameLoop.js` runs the site's only `requestAnimationFrame`, in this order: Lenis, then scroll MotionValues, then the eye. Every navigation action calls `scrollToSection()`, which glides for 2.0s with quintic in-out easing and a −92px header offset. There is no native smooth scroll, snapping or `scrollIntoView`.

## Liquid Glass rules (Chrome)

- Blur lives on a dedicated `.lg-refract` layer at `z-index: 0`, never `-1`.
- Never put `clip-path`, `filter`, `mask`, `opacity < 1` or `mix-blend-mode` on a glass container or its layers. Each one cuts the blur layer off from the page behind it.
- The SVG lens (`#liquid-glass-refract`) is for stationary chrome only, and only in Chromium (`html[data-refract]`).
- Build Tailwind class names literally. Never use template strings, because the purge strips them.

## Keyboard

With the Navigation Guider focused or open, `↑`/`↓` or `J`/`K` step through sections (or tour stops). `Esc` or clicking outside collapses it.
