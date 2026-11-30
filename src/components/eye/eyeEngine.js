import * as THREE from 'three';
import { buildCyberneticEyeV2 } from './buildEye';
import { createStudioEnvironment } from './studioEnvironment';
import { IRIS_VIOLET } from './irisShader';
import { activateGuideSpotlight, guideSpotlight } from '../../lib/eyeSignal';

/* ═══════════════════════════════════════════════════════════════════════════
   V2 CYBERNETIC EYE ENGINE (headless — no UI, no own RAF loop)
   Ported from cybernetic_eye_v2_studio_glb_exporter.html §7, §9, §12 with the
   studio inspector, orbit controls, exploded view and GLB exporter removed.
   The site's master frame loop calls engine.tick(timeMs).
   Performance pass: no EffectComposer / bloom (direct renderer.render), a
   single additive halo sprite replaces bloom, pixel ratio capped at 1.25 and
   stepped down from measured frame time.
   ═══════════════════════════════════════════════════════════════════════════ */

const MAX_DPR = 1.25;
const STEP_DPR = 1.0; // mid-range GPUs: average frame > 22 ms
const LOW_TIER_DPR = 0.85; // weak integrated GPUs (stays crisp behind the veil)
const SLOW_FRAME_MS = 22;
const LOW_TIER_FRAME_MS = 28;
const ROLLING_FRAMES = 15; // rolling window of ACTIVE (rendered) frames
// shortcut: ~25 ms instead of 33.3 so a 60 Hz display lands on every 2nd frame
// (30 fps) rather than aliasing to every 3rd (20 fps); revisit for 120 Hz panels.
const LOW_TIER_FRAME_INTERVAL_MS = 25;
// GPUs that start in the low tier without waiting for slow frames.
const WEAK_GPU = /Intel.*\b(UHD|HD) Graphics|Celeron|SwiftShader|llvmpipe/i;

/** GPU name via WEBGL_debug_renderer_info on a throwaway context ('' if hidden). */
function probeGpuName() {
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    if (!gl) return '';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return name;
  } catch {
    return '';
  }
}
const WARMUP_MS = 1500; // ignore shader warm-up / texture upload stalls (time-based: a
// frame-count warm-up would take ~9 s on exactly the slow GPUs it should catch)
const HALO_OPACITY = 0.32; // optical halo over the iris (replaces bloom)

// Wake-up timeline (seconds)
const WAKE_SEAM_END = 0.22; // closed shutter, seam power-up glow
const WAKE_OPEN_END = 1.35; // heavy mechanical lid opening + iris calibration
const SPOTLIGHT_DELAY = 0.4; // beat after waking before the eye looks at Guide
const SPOTLIGHT_BOOST = 0.14; // iris / halo brightening while locked on Guide

const { damp } = THREE.MathUtils;

const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

export function createEyeEngine(
  container,
  { reducedMotion = false, isTouch = false, onWake } = {}
) {
  /* ── Renderer ──────────────────────────────────────────────────────── */
  const gpuName = probeGpuName();
  let lowTier = WEAK_GPU.test(gpuName);
  const renderer = new THREE.WebGLRenderer({
    antialias: !lowTier, // MSAA is a big share of frame cost on Intel UHD; strong GPUs keep it
    stencil: false,
    powerPreference: 'high-performance',
    alpha: false,
  });
  let dpr = lowTier ? LOW_TIER_DPR : Math.min(window.devicePixelRatio || 1, MAX_DPR);
  if (lowTier) document.documentElement.dataset.gpuTier = 'low';
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.72; // moody, cinematic
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030305);
  scene.fog = new THREE.FogExp2(0x030305, 0.048);

  const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 4.95);

  const envRT = createStudioEnvironment(renderer);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 1.25;

  // Cinematic lights (studio values)
  scene.add(new THREE.AmbientLight(0x10121e, 0.45));
  const rimDirLight = new THREE.DirectionalLight(0xdbeafe, 2.2);
  rimDirLight.position.set(4.5, 5.2, 4.2);
  const keyMagentaLight = new THREE.DirectionalLight(0xd926ff, 2.4);
  keyMagentaLight.position.set(-5.5, 3.0, 5.0);
  const cyanSideLight = new THREE.PointLight(0x38bdf8, 12, 16, 1.5);
  cyanSideLight.position.set(5.2, -0.8, 3.8);
  const crimsonBounce = new THREE.PointLight(0xff2a54, 9, 14, 1.7);
  crimsonBounce.position.set(-1.8, -4.4, 4.2);
  const socketGlow = new THREE.PointLight(IRIS_VIOLET.lightHex, 0, 5.8, 1.6); // peak dialled down in applyRig
  socketGlow.position.set(0, 0, 1.75);
  scene.add(rimDirLight, keyMagentaLight, cyanSideLight, crimsonBounce, socketGlow);

  const { rig, textures } = buildCyberneticEyeV2({ anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) });
  scene.add(rig.root);

  // Cheap optical halo: one additive sprite over the iris instead of a
  // multi-pass bloom. Child of the eyeball rig so it follows the gaze.
  const haloTex = (() => {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(244, 214, 255, 0.95)');
    g.addColorStop(0.22, 'rgba(224, 64, 251, 0.55)');
    g.addColorStop(0.55, 'rgba(138, 63, 252, 0.16)');
    g.addColorStop(1, 'rgba(138, 63, 252, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: haloTex,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      toneMapped: false,
      opacity: 0,
      fog: false,
    })
  );
  halo.scale.setScalar(2.1);
  halo.position.z = 1.2;
  halo.renderOrder = 10;
  rig.eyeballRig.add(halo);

  let forceRender = true;
  const resize = () => {
    forceRender = true;
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
  };
  resize();
  window.addEventListener('resize', resize);

  /* ── Choreography state ────────────────────────────────────────────── */
  const s = {
    phase: 'boot', // boot → wake → live
    wakeElapsed: 0,
    irisPower: 0.04,
    seamGlow: 0,
    aperturePulse: 0,
    targetAperture: 0.42,
    blinkPhase: 'idle',
    blinkTimer: 0,
    nextBlinkIn: 4.5 + Math.random() * 5.0,
    isDoubleBlink: false,
    blinkValue: 0,
    pointer: { x: 0, y: 0 },
    gaze: { x: 0, y: 0 },
    saccade: { x: 0, y: 0 },
    nextSaccadeIn: 2.0,
    scroll: 0,
    scrollSmooth: 0,
    liveElapsed: 0,
    spot: 0, // 0 → 1 eased spotlight lock
    time: 0,
    lastMs: 0,
  };

  const onPointer = (e) => {
    s.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    s.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  function triggerBlink(allowDouble) {
    if (s.phase !== 'live' || reducedMotion || s.blinkPhase !== 'idle') return;
    s.blinkPhase = 'closing';
    s.blinkTimer = 0;
    s.isDoubleBlink = allowDouble && Math.random() < 0.2;
  }

  const onVisibility = () => {
    s.lastMs = 0; // swallow time spent hidden
    if (!document.hidden) window.setTimeout(() => triggerBlink(false), 240);
  };
  document.addEventListener('visibilitychange', onVisibility);

  function updateBlink(dt) {
    if (s.blinkPhase === 'idle') {
      s.nextBlinkIn -= dt;
      if (s.nextBlinkIn <= 0) triggerBlink(true);
    } else if (s.blinkPhase === 'closing') {
      s.blinkTimer += dt;
      const p = Math.min(1, s.blinkTimer / 0.09);
      s.blinkValue = p * p;
      if (p >= 1) {
        s.blinkPhase = 'hold';
        s.blinkTimer = 0;
      }
    } else if (s.blinkPhase === 'hold') {
      s.blinkTimer += dt;
      s.blinkValue = 1;
      if (s.blinkTimer >= 0.042) {
        s.blinkPhase = 'opening';
        s.blinkTimer = 0;
      }
    } else if (s.blinkPhase === 'opening') {
      s.blinkTimer += dt;
      const p = Math.min(1, s.blinkTimer / 0.175);
      s.blinkValue = 1 - easeOutExpo(p);
      if (p >= 1) {
        s.blinkValue = 0;
        s.aperturePulse = 1; // crisp post-blink optical refocus
        if (s.isDoubleBlink) {
          s.isDoubleBlink = false;
          s.blinkPhase = 'doubleGap';
          s.blinkTimer = 0;
        } else {
          s.blinkPhase = 'idle';
          s.nextBlinkIn = 4.5 + Math.random() * 5.0; // 4.5s – 9.5s
        }
      }
    } else if (s.blinkPhase === 'doubleGap') {
      s.blinkTimer += dt;
      if (s.blinkTimer >= 0.125) {
        s.blinkPhase = 'closing';
        s.blinkTimer = 0;
      }
    }
  }

  function applyRig(openFactor, apertureVal, pistonStroke, time) {
    rig.upperLid.rotation.x = 0.008 - openFactor * 0.84;
    rig.lowerLid.rotation.x = -0.008 + openFactor * 0.64;

    // 16 aperture blades, one instanced draw — same per-blade swing as before
    rig.setBladeSwing((1 - apertureVal) * 0.56);
    for (let i = 0; i < rig.pistons.length; i++) {
      rig.pistons[i].rod.position.y = rig.pistons[i].restY + pistonStroke * 0.15;
    }
    rig.collimatorRingA.rotation.z = time * 0.24 + s.aperturePulse * 0.35;
    rig.collimatorRingB.rotation.z = -time * 0.36 - s.aperturePulse * 0.45;

    const effectiveLum = s.irisPower * (0.2 + 0.8 * openFactor);
    const u = rig.irisShaderMat.uniforms;
    u.uTime.value = time;
    u.uPupilSize.value = 0.18 + apertureVal * 0.28;
    const boost = 1 + SPOTLIGHT_BOOST * s.spot;
    u.uIntensity.value = 2.05 * effectiveLum * boost;
    socketGlow.intensity = 9.0 * effectiveLum * Math.pow(openFactor, 1.35);
    halo.material.opacity = HALO_OPACITY * effectiveLum * openFactor * boost;

    const slitEnergy = s.seamGlow * (1 - openFactor * 0.78) * 2.8 + 0.18 * openFactor;
    rig.lidSeamMats.forEach((m) => {
      m.emissiveIntensity = slitEnergy;
    });
  }

  const heroCameraZ = () => {
    const aspect = window.innerWidth / window.innerHeight;
    if (aspect < 0.75) return 7.4;
    if (aspect < 1.2) return 5.8;
    return 4.75;
  };

  /* ── Adaptive hardware tier (frame-time governor) ─────────────────────
     Rolling average over the last 20 ACTIVE (rendered) frames:
       > 22 ms  → pixel ratio 1.25 → 1.0
       > 30 ms  → low-power GPU tier: pixel ratio 0.65 and
                  <html data-gpu-tier="low"> (index.css lowers glass blur 12→7px)
     Strong desktop / mobile GPUs never cross 30 ms and keep full quality.
     Frames frozen during scroll are excluded, and the first 1.5 s of
     rendering is ignored so shader warm-up can't trigger a false tier. */
  const frameTimes = new Float32Array(ROLLING_FRAMES);
  let ftIndex = 0;
  let ftCount = 0;
  let firstRenderMs = 0;
  let lastRenderMs = 0;
  function governDpr(nowMs, renderedThisFrame, renderedLastFrame) {
    if (!renderedThisFrame) return;
    if (!firstRenderMs) firstRenderMs = nowMs;
    const interval = renderedLastFrame && lastRenderMs ? nowMs - lastRenderMs : 0;
    lastRenderMs = nowMs;
    if (nowMs - firstRenderMs < WARMUP_MS || !interval || lowTier) return;

    frameTimes[ftIndex] = interval;
    ftIndex = (ftIndex + 1) % ROLLING_FRAMES;
    ftCount = Math.min(ftCount + 1, ROLLING_FRAMES);
    if (ftCount < ROLLING_FRAMES) return;

    let sum = 0;
    for (let i = 0; i < ROLLING_FRAMES; i++) sum += frameTimes[i];
    const avg = sum / ROLLING_FRAMES;

    if (avg > LOW_TIER_FRAME_MS) {
      lowTier = true;
      document.documentElement.dataset.gpuTier = 'low';
      dpr = LOW_TIER_DPR;
      renderer.domElement.style.imageRendering = 'auto'; // smooth (bilinear) upscale
      resize();
    } else if (avg > SLOW_FRAME_MS && dpr > STEP_DPR) {
      dpr = STEP_DPR;
      resize();
      ftCount = 0; // re-measure at the new resolution
    }
  }

  /* ── Boot: compile shaders + draw one sealed frame before waking ───── */
  applyRig(reducedMotion ? 1 : 0, s.targetAperture, reducedMotion ? 0 : 0.65, 0);
  camera.position.z = heroCameraZ();
  camera.lookAt(0, 0, 0.72);
  renderer.compile(scene, camera);
  renderer.render(scene, camera);

  let disposed = false;
  function startWake() {
    if (disposed) return;
    s.phase = reducedMotion ? 'live' : 'wake';
    s.wakeElapsed = 0;
    s.lastMs = 0;
    onWake?.();
  }

  /* ── Per-frame update (called by the master RAF) ───────────────────── */
  let renderedLast = false;
  function tick(nowMs) {
    if (disposed || document.hidden) return;
    if (s.phase === 'boot') {
      startWake();
    }
    const dt = s.lastMs ? Math.min((nowMs - s.lastMs) / 1000, 0.05) : 0.016;
    s.lastMs = nowMs;
    s.time += dt;

    let openness = 1;
    let calibration = 0;
    let pistonStroke = 0;

    if (reducedMotion) {
      // Start softly open: lids already open, iris eases up to full power
      s.irisPower = Math.min(1, s.irisPower + dt / 1.2);
      s.seamGlow = 0.9;
    } else if (s.phase === 'wake') {
      s.wakeElapsed += dt;
      const t = s.wakeElapsed;
      if (t < WAKE_SEAM_END) {
        s.seamGlow = easeOutExpo(t / WAKE_SEAM_END);
        s.irisPower = 0.04 + 0.16 * (t / WAKE_SEAM_END);
        openness = 0;
        pistonStroke = 0.65; // retracted
      } else if (t < WAKE_OPEN_END) {
        const p = (t - WAKE_SEAM_END) / (WAKE_OPEN_END - WAKE_SEAM_END);
        const eased = easeOutExpo(p);
        s.seamGlow = 1;
        openness = eased;
        s.irisPower = 0.2 + 0.8 * eased;
        calibration = -Math.sin(p * Math.PI) * 0.24;
        pistonStroke = (1 - eased) * 0.65; // telescoping extension
      } else {
        s.phase = 'live';
        s.irisPower = 1;
        s.seamGlow = 0.9;
      }
    } else {
      updateBlink(dt);
      openness = 1 - s.blinkValue;
      pistonStroke = s.blinkValue;
    }

    // Opening spotlight: a beat after waking, lock onto the Guide button.
    if (s.phase === 'live' && guideSpotlight.state === 'idle') {
      s.liveElapsed += dt;
      if (s.liveElapsed >= SPOTLIGHT_DELAY) activateGuideSpotlight();
    }
    const locked = guideSpotlight.state === 'active';
    s.spot = damp(s.spot, locked ? 1 : 0, 3, dt);

    if (s.aperturePulse > 0.001) s.aperturePulse = Math.max(0, s.aperturePulse - dt * 2.9);
    const microBreath = reducedMotion ? 0 : Math.sin(s.time * 1.85) * 0.016;
    const refocus = -Math.sin(s.aperturePulse * Math.PI) * 0.15;
    const aperture = THREE.MathUtils.clamp(s.targetAperture + calibration + refocus + microBreath, 0.12, 0.92);
    applyRig(openness, aperture, pistonStroke, reducedMotion ? s.time * 0.25 : s.time);

    // Gaze: damped cursor tracking (±15° H, ±10° V) + organic micro-saccades;
    // gentle idle drift on touch; centred and still under reduced motion.
    let tx = 0;
    let ty = 0;
    if (!reducedMotion) {
      s.nextSaccadeIn -= dt;
      if (s.nextSaccadeIn <= 0) {
        s.saccade.x = (Math.random() - 0.5) * 0.08;
        s.saccade.y = (Math.random() - 0.5) * 0.06;
        s.nextSaccadeIn = 1.6 + Math.random() * 2.8;
      }
      if (locked) {
        tx = guideSpotlight.x; // ignores the cursor until released
        ty = guideSpotlight.y;
      } else if (isTouch) {
        tx = Math.sin(s.time * 0.52) * 0.55;
        ty = Math.cos(s.time * 0.36) * 0.4;
      } else {
        tx = s.pointer.x + s.saccade.x;
        ty = s.pointer.y + s.saccade.y;
      }
    }
    s.gaze.x = damp(s.gaze.x, tx, 4.2, dt);
    s.gaze.y = damp(s.gaze.y, ty, 4.2, dt);
    const maxYaw = THREE.MathUtils.degToRad(15);
    const maxPitch = THREE.MathUtils.degToRad(10);
    rig.eyeballRig.rotation.y = THREE.MathUtils.clamp(s.gaze.x * maxYaw, -maxYaw, maxYaw);
    rig.eyeballRig.rotation.x = THREE.MathUtils.clamp(-s.gaze.y * maxPitch, -maxPitch, maxPitch);

    // Camera: hero macro framing + scroll-linked dolly / angle drift.
    // Frame-rate-independent exponential damping (dt already clamped ≤ 0.05).
    s.scrollSmooth = damp(s.scrollSmooth, s.scroll, 6.5, dt);
    const sp = reducedMotion ? 0 : s.scrollSmooth;
    const camZ = heroCameraZ() + sp * 1.15;
    const camX = s.gaze.x * 0.22 + Math.sin(sp * Math.PI) * 0.55;
    const camY = s.gaze.y * 0.14 - sp * 0.55;
    camera.position.x = damp(camera.position.x, camX, 3.8, dt);
    camera.position.y = damp(camera.position.y, camY, 3.8, dt);
    camera.position.z = damp(camera.position.z, camZ, 3.8, dt);
    camera.lookAt(0, -sp * 0.18, 0.72);

    // Render every frame (scroll zoom stays visible live — no freeze-then-snap);
    // only the low tier caps the eye's cadence (~30 fps).
    const capped = lowTier && nowMs - lastRenderMs < LOW_TIER_FRAME_INTERVAL_MS;
    const render = !capped || forceRender;
    if (render) {
      renderer.render(scene, camera);
      forceRender = false;
    }
    governDpr(nowMs, render, renderedLast);
    renderedLast = render;
  }

  /* ── Teardown ──────────────────────────────────────────────────────── */
  function dispose() {
    disposed = true;
    delete document.documentElement.dataset.gpuTier;
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointer);
    document.removeEventListener('visibilitychange', onVisibility);
    const mats = new Set();
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => mats.add(m));
    });
    mats.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
    envRT.dispose();
    haloTex.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  }

  return {
    tick,
    dispose,
    get gpuName() {
      return gpuName;
    },
    get gpuTier() {
      return lowTier ? 'low' : 'full';
    },
    get pixelRatio() {
      return dpr;
    },
    get gaze() {
      return { ...s.gaze, spot: s.spot }; // ?eyestats debug
    },
    setScroll(p) {
      s.scroll = Math.min(1, Math.max(0, p));
    },
  };
}
