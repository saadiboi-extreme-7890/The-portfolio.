import * as THREE from 'three';

/* Ported from cybernetic_eye_v2_studio_glb_exporter.html — §3
   Procedural PBR texture generators (zero external images).
   Only the runtime "forged carbon" armor finish is ported; the titanium /
   gunmetal finishes and the baked export iris lived behind studio controls. */

function canvas(size) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return c;
}

/** 1024² forged-carbon albedo / bump / roughness with micro-weave and CNC seams. */
export function createCarbonArmorMaps(anisotropy = 8) {
  const size = 1024;
  const diffC = canvas(size);
  const bumpC = canvas(size);
  const roughC = canvas(size);
  const dCtx = diffC.getContext('2d');
  const bCtx = bumpC.getContext('2d');
  const rCtx = roughC.getContext('2d');

  dCtx.fillStyle = '#14161e';
  dCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#7c7c7c';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#5e5e5e';
  rCtx.fillRect(0, 0, size, size);

  // Marbled forged-carbon composite flakes
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 14 + Math.random() * 48;
    const h = 5 + Math.random() * 18;
    const ang = Math.random() * Math.PI;
    const shade = 14 + Math.floor(Math.random() * 34);
    const rough = 42 + Math.floor(Math.random() * 92);
    const bump = 95 + Math.floor(Math.random() * 72);

    dCtx.save();
    dCtx.translate(x, y);
    dCtx.rotate(ang);
    dCtx.fillStyle = `rgba(${shade}, ${shade + 2}, ${shade + 8}, 0.72)`;
    dCtx.fillRect(-w / 2, -h / 2, w, h);
    dCtx.restore();

    rCtx.save();
    rCtx.translate(x, y);
    rCtx.rotate(ang);
    rCtx.fillStyle = `rgba(${rough}, ${rough}, ${rough}, 0.65)`;
    rCtx.fillRect(-w / 2, -h / 2, w, h);
    rCtx.restore();

    bCtx.save();
    bCtx.translate(x, y);
    bCtx.rotate(ang);
    bCtx.fillStyle = `rgba(${bump}, ${bump}, ${bump}, 0.42)`;
    bCtx.fillRect(-w / 2, -h / 2, w, h);
    bCtx.restore();
  }

  // Micro-carbon diagonal weave
  bCtx.strokeStyle = 'rgba(210,210,220,0.12)';
  bCtx.lineWidth = 1;
  for (let k = -size; k < size * 2; k += 10) {
    bCtx.beginPath();
    bCtx.moveTo(k, 0);
    bCtx.lineTo(k + size, size);
    bCtx.stroke();
  }

  // Precision CNC micro-panel seams
  bCtx.strokeStyle = 'rgba(25, 25, 30, 0.65)';
  bCtx.lineWidth = 2;
  rCtx.strokeStyle = 'rgba(165, 165, 165, 0.55)';
  rCtx.lineWidth = 2.5;
  for (let p = 256; p < size; p += 256) {
    bCtx.beginPath(); bCtx.moveTo(0, p); bCtx.lineTo(size, p); bCtx.stroke();
    bCtx.beginPath(); bCtx.moveTo(p, 0); bCtx.lineTo(p, size); bCtx.stroke();
    rCtx.beginPath(); rCtx.moveTo(0, p); rCtx.lineTo(size, p); rCtx.stroke();
    rCtx.beginPath(); rCtx.moveTo(p, 0); rCtx.lineTo(p, size); rCtx.stroke();
  }

  const map = new THREE.CanvasTexture(diffC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpC);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  bumpMap.anisotropy = anisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);
  roughnessMap.anisotropy = anisotropy;

  return { map, bumpMap, roughnessMap };
}

/** Spiral braided hydraulic conduit bump & roughness. */
export function createBraidedConduitMaps() {
  const size = 512;
  const bumpC = canvas(size);
  const roughC = canvas(size);
  const bCtx = bumpC.getContext('2d');
  const rCtx = roughC.getContext('2d');

  bCtx.fillStyle = '#3a3a3a';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#888888';
  rCtx.fillRect(0, 0, size, size);

  const step = 16;
  for (let i = -size; i < size * 2; i += step) {
    bCtx.strokeStyle = 'rgba(225, 225, 235, 0.72)';
    bCtx.lineWidth = 6;
    bCtx.beginPath(); bCtx.moveTo(i, 0); bCtx.lineTo(i + size, size); bCtx.stroke();

    bCtx.strokeStyle = 'rgba(195, 195, 210, 0.62)';
    bCtx.lineWidth = 5;
    bCtx.beginPath(); bCtx.moveTo(i + size, 0); bCtx.lineTo(i, size); bCtx.stroke();

    rCtx.strokeStyle = 'rgba(42, 42, 42, 0.7)';
    rCtx.lineWidth = 5;
    rCtx.beginPath(); rCtx.moveTo(i, 0); rCtx.lineTo(i + size, size); rCtx.stroke();
    rCtx.beginPath(); rCtx.moveTo(i + size, 0); rCtx.lineTo(i, size); rCtx.stroke();
  }

  const bumpMap = new THREE.CanvasTexture(bumpC);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(16, 2);
  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(16, 2);
  return { bumpMap, roughnessMap };
}

/** Dark hexagonal mesh texture for the SubChassis backing. */
export function createHexSubChassisMap() {
  const size = 512;
  const c = canvas(size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0a0b0f';
  ctx.fillRect(0, 0, size, size);

  const r = 18;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);
  ctx.strokeStyle = '#3b4052';
  ctx.lineWidth = 3;
  for (let row = -1; row < size / dy + 2; row++) {
    for (let col = -1; col < size / dx + 2; col++) {
      const cx = col * dx;
      const cy = row * dy + (col % 2 === 0 ? 0 : dy / 2);
      ctx.beginPath();
      for (let s = 0; s < 6; s++) {
        const a = (s * Math.PI) / 3;
        const px = cx + Math.cos(a) * (r - 2);
        const py = cy + Math.sin(a) * (r - 2);
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#06070a';
      ctx.fill();
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  return tex;
}

/** Obsidian ceramic sclera with etched micro-circuit / vein lines. */
export function createScleraMaps() {
  const size = 1024;
  const diffC = canvas(size);
  const bumpC = canvas(size);
  const ctx = diffC.getContext('2d');
  const bCtx = bumpC.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, size);
  bg.addColorStop(0, '#07080d');
  bg.addColorStop(0.5, '#131522');
  bg.addColorStop(1, '#06070b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 65; i++) {
    let x = Math.random() * size;
    let y = 140 + Math.random() * (size - 280);
    ctx.strokeStyle = i % 4 === 0 ? 'rgba(180, 120, 255, 0.14)' : 'rgba(110, 130, 175, 0.16)';
    ctx.lineWidth = 1.0 + Math.random() * 1.4;
    bCtx.strokeStyle = 'rgba(42, 42, 42, 0.55)';
    bCtx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x, y);
    bCtx.beginPath(); bCtx.moveTo(x, y);
    for (let seg = 0; seg < 6; seg++) {
      x += (Math.random() - 0.5) * 95;
      y += (Math.random() - 0.5) * 45;
      ctx.lineTo(x, y);
      bCtx.lineTo(x, y);
    }
    ctx.stroke();
    bCtx.stroke();
  }

  ctx.strokeStyle = 'rgba(160, 175, 220, 0.12)';
  ctx.lineWidth = 1;
  for (let y = 96; y < size; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
  }

  const map = new THREE.CanvasTexture(diffC);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpC);
  return { map, bumpMap };
}
