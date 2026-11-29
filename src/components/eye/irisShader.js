import * as THREE from 'three';

/* Ported verbatim from cybernetic_eye_v2_studio_glb_exporter.html — §4
   Custom 3-layer GLSL parallax fiber-optic iris shader (live viewport). */

// "Ref #6" neon violet-magenta — the studio default palette
export const IRIS_VIOLET = {
  inner: '#FCE7FF',
  mid: '#E040FB',
  outer: '#8A3FFC',
  accent: '#FF2A54',
  lightHex: 0xd926ff,
};

export function createIrisShaderMaterial(palette = IRIS_VIOLET) {
  return new THREE.ShaderMaterial({
    name: 'Iris_GLSL_ParallaxOptics',
    uniforms: {
      uTime: { value: 0 },
      uPupilSize: { value: 0.3 },
      uIntensity: { value: 1.85 },
      uColorInner: { value: new THREE.Color(palette.inner) },
      uColorMid: { value: new THREE.Color(palette.mid) },
      uColorOuter: { value: new THREE.Color(palette.outer) },
      uColorAccent: { value: new THREE.Color(palette.accent) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vRight;
      varying vec3 vUp;
      varying vec3 vForward;

      void main() {
        vUv = uv;
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        mat3 m3 = mat3(modelMatrix);
        vRight = normalize(m3 * vec3(1.0, 0.0, 0.0));
        vUp = normalize(m3 * vec3(0.0, 1.0, 0.0));
        vForward = normalize(m3 * vec3(0.0, 0.0, 1.0));
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;

      uniform float uTime;
      uniform float uPupilSize;
      uniform float uIntensity;
      uniform vec3 uColorInner;
      uniform vec3 uColorMid;
      uniform vec3 uColorOuter;
      uniform vec3 uColorAccent;

      // Moody tuning: ~42% lower peak emission so fibers glow deep and rich
      // instead of clipping to white (no bloom pass to tame them anymore).
      const float PEAK = 0.58;

      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying vec3 vRight;
      varying vec3 vUp;
      varying vec3 vForward;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          v += amp * noise(p);
          p = p * 2.04 + vec2(13.1, 7.7);
          amp *= 0.5;
        }
        return v;
      }

      float radialFibers(vec2 coord, float twist, float freq, float timeShift) {
        float r = length(coord);
        float ang = atan(coord.y, coord.x);
        vec2 polarA = vec2(cos(ang * freq + r * twist), sin(ang * freq + r * twist));
        float f1 = fbm(polarA * 1.9 + vec2(r * 4.5 - timeShift, r * 2.1));
        float fine = abs(sin(ang * (freq * 3.0) + f1 * 3.4 + r * 5.0));
        return pow(clamp(f1 * 0.65 + fine * 0.55, 0.0, 1.0), 2.2);
      }

      void main() {
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 localV = vec3(dot(V, vRight), dot(V, vUp), max(0.32, dot(V, vForward)));
        vec2 parallaxDir = localV.xy / localV.z;

        vec2 baseP = (vUv - 0.5) * 2.0;
        float baseR = length(baseP);
        if (baseR > 1.0) discard;

        // 3 optical parallax layers: deep plasma -> mid fiber-optics -> top HUD reticle
        vec2 pDeep = baseP - parallaxDir * 0.14 * (1.0 - baseR * 0.45);
        vec2 pMid  = baseP - parallaxDir * 0.075 * (1.0 - baseR * 0.3);
        vec2 pTop  = baseP - parallaxDir * 0.025;

        float rDeep = length(pDeep);
        float rMid  = length(pMid);
        float rTop  = length(pTop);

        float pulseWave = 0.88 + 0.12 * sin(uTime * 2.6 - rMid * 9.0);

        float deepFibers = radialFibers(pDeep, 1.8, 12.0, uTime * 0.18);
        vec3 colDeep = mix(uColorOuter * 0.35, uColorMid * 1.15, deepFibers);

        float midFibers = radialFibers(pMid, -2.4, 20.0, -uTime * 0.25);
        float hotFilaments = pow(radialFibers(pMid, 3.1, 34.0, uTime * 0.35), 2.1);
        vec3 colMid = mix(uColorOuter, uColorMid, midFibers) * (0.65 + 1.1 * midFibers);
        colMid += uColorInner * hotFilaments * 1.15;

        vec3 color = mix(colDeep, colMid, 0.72) * pulseWave;

        float collaretteDist = abs(rMid - (uPupilSize + 0.065));
        float collaretteCore = exp(-collaretteDist * 38.0);
        float collaretteHalo = exp(-collaretteDist * 11.0);
        color += uColorInner * collaretteCore * 1.6 + uColorMid * collaretteHalo * 0.8;

        float midRingDist = abs(rMid - (uPupilSize + 0.17));
        color += uColorInner * exp(-midRingDist * 55.0) * 0.8;

        float angTop = atan(pTop.y, pTop.x);
        float rotA = angTop + uTime * 0.22;
        float rotB = angTop - uTime * 0.14;

        float segMask = step(0.18, fract((rotA / 6.2831853) * 12.0));
        float arcLine = smoothstep(0.013, 0.002, abs(rTop - 0.66)) * segMask;
        color += uColorInner * arcLine * 0.85;

        float tickBand = smoothstep(0.73, 0.745, rTop) * (1.0 - smoothstep(0.825, 0.84, rTop));
        float fineTicks = pow(max(0.0, cos(rotB * 72.0)), 18.0);
        float majorTicks = pow(max(0.0, cos(rotB * 12.0)), 40.0);
        color += mix(uColorAccent, uColorInner, majorTicks) * tickBand * (fineTicks * 0.55 + majorTicks * 1.2);

        float limbal = smoothstep(0.78, 0.90, baseR) * (1.0 - smoothstep(0.92, 0.99, baseR));
        color += uColorAccent * limbal * 1.25;

        float outerBezel = 1.0 - smoothstep(0.87, 0.995, baseR);
        color *= outerBezel;

        float pupilMask = smoothstep(uPupilSize - 0.012, uPupilSize + 0.025, rDeep);
        color *= pupilMask;

        float ao = 0.72 + 0.28 * smoothstep(0.15, 0.55, rMid);
        color *= ao * uIntensity * PEAK;

        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });
}
