import * as THREE from 'three';

/* Ported verbatim from cybernetic_eye_v2_studio_glb_exporter.html — §2
   Anatomical facial surface curvature & almond socket math. */

/**
 * Evaluates anatomical 3D facial curvature Z(x, y) around the orbital socket.
 * Sculpted brow overhang, zygomatic cheekbone arch, nasal bridge and skull
 * wrap-around toward the temple, so no plate sits on a flat plane.
 */
export function faceZ(x, y) {
  const skullX = -0.044 * x * x;
  const skullY = -0.028 * y * y;
  const browRidge = 0.44 * Math.exp(-Math.pow((y - 1.38) / 0.85, 2)) * Math.exp(-Math.pow((x - 0.1) / 3.8, 2));
  const cheekRidge = 0.28 * Math.exp(-Math.pow((y + 1.48) / 0.92, 2)) * Math.exp(-Math.pow((x - 0.4) / 3.6, 2));
  const nasalBridge = 0.34 * Math.exp(-Math.pow((x + 2.35) / 1.15, 2)) * Math.exp(-Math.pow(y / 2.2, 2));
  const templeRecess = -0.18 * Math.exp(-Math.pow((x - 3.3) / 1.4, 2)) * Math.exp(-Math.pow(y / 2.4, 2));
  return 1.24 + skullX + skullY + browRidge + cheekRidge + nasalBridge + templeRecess;
}

/** Asymmetric cybernetic almond contour (sharper medial tear duct, lifted lateral corner). */
export function getAlmondPoint(t, scaleX = 1.56, scaleY = 0.88) {
  const c = Math.cos(t);
  const s = Math.sin(t);
  const yPinch = Math.pow(Math.max(0.0001, Math.abs(s)), 1.16) * Math.sign(s);
  const cornerTilt = 0.085 * c;
  const upperArch = s > 0 ? 0.065 * Math.sin(c * Math.PI * 0.5) : -0.03 * c;
  return new THREE.Vector2(c * scaleX, yPinch * scaleY + cornerTilt * 0.38 + upperArch * (1 - Math.abs(c)));
}

/**
 * Watertight, smoothly curved, chamfered armor plate mapped onto faceZ(x, y).
 * corners: [p00 (bottom-left), p10 (bottom-right), p11 (top-right), p01 (top-left)]
 */
export function createCurvedArmorPlateGeo(corners, thickness = 0.24, zOffset = 0.0, bevelInset = 0.065, bevelDrop = 0.05, segU = 10, segV = 8) {
  const [p00, p10, p11, p01] = corners;

  function evalXY(u, v) {
    const x0 = p00[0] + (p10[0] - p00[0]) * u;
    const y0 = p00[1] + (p10[1] - p00[1]) * u;
    const x1 = p01[0] + (p11[0] - p01[0]) * u;
    const y1 = p01[1] + (p11[1] - p01[1]) * u;
    return [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v];
  }

  const stopsU = [0, bevelInset];
  for (let i = 1; i < segU; i++) stopsU.push(bevelInset + (1 - 2 * bevelInset) * (i / segU));
  stopsU.push(1 - bevelInset, 1);

  const stopsV = [0, bevelInset];
  for (let j = 1; j < segV; j++) stopsV.push(bevelInset + (1 - 2 * bevelInset) * (j / segV));
  stopsV.push(1 - bevelInset, 1);

  const cols = stopsU.length;
  const rows = stopsV.length;
  const positions = [];
  const uvs = [];
  const indices = [];

  // Front surface
  for (let j = 0; j < rows; j++) {
    const v = stopsV[j];
    const onEdgeV = j === 0 || j === rows - 1;
    for (let i = 0; i < cols; i++) {
      const u = stopsU[i];
      const onEdgeU = i === 0 || i === cols - 1;
      const [x, y] = evalXY(u, v);
      const edgeDrop = onEdgeU || onEdgeV ? bevelDrop : 0;
      positions.push(x, y, faceZ(x, y) + zOffset + thickness - edgeDrop);
      uvs.push(x * 0.28 + 0.5, y * 0.28 + 0.5);
    }
  }

  // Back surface
  const backOffset = cols * rows;
  for (let j = 0; j < rows; j++) {
    const v = stopsV[j];
    for (let i = 0; i < cols; i++) {
      const u = stopsU[i];
      const [x, y] = evalXY(u, v);
      positions.push(x, y, faceZ(x, y) + zOffset);
      uvs.push(x * 0.28 + 0.5, y * 0.28 + 0.5);
    }
  }

  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const a = j * cols + i;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const a = backOffset + j * cols + i;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, d, b, a, c, d);
    }
  }

  // Watertight perimeter walls
  for (let i = 0; i < cols - 1; i++) {
    const f0 = i;
    const f1 = i + 1;
    const b0 = backOffset + i;
    const b1 = backOffset + i + 1;
    indices.push(f0, b0, b1, f0, b1, f1);
  }
  const topRow = (rows - 1) * cols;
  for (let i = 0; i < cols - 1; i++) {
    const f0 = topRow + i;
    const f1 = topRow + i + 1;
    const b0 = backOffset + topRow + i;
    const b1 = backOffset + topRow + i + 1;
    indices.push(f0, f1, b1, f0, b1, b0);
  }
  for (let j = 0; j < rows - 1; j++) {
    const f0 = j * cols;
    const f1 = (j + 1) * cols;
    const b0 = backOffset + f0;
    const b1 = backOffset + f1;
    indices.push(f0, f1, b1, f0, b1, b0);
  }
  for (let j = 0; j < rows - 1; j++) {
    const f0 = j * cols + (cols - 1);
    const f1 = (j + 1) * cols + (cols - 1);
    const b0 = backOffset + f0;
    const b1 = backOffset + f1;
    indices.push(f0, b0, b1, f0, b1, f1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Curved almond bezel ring conforming to faceZ(x, y). */
export function createCurvedAlmondBezelGeo(inX, inY, outX, outY, depth, zOffset, radialSegs = 80) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= radialSegs; i++) {
    const u = i / radialSegs;
    const t = u * Math.PI * 2;
    const pIn = getAlmondPoint(t, inX, inY);
    const pOut = getAlmondPoint(t, outX, outY);
    const zIn = faceZ(pIn.x, pIn.y) + zOffset;
    const zOut = faceZ(pOut.x, pOut.y) + zOffset;
    positions.push(pIn.x, pIn.y, zIn + depth); // front inner
    uvs.push(u * 4, 0);
    positions.push(pOut.x, pOut.y, zOut + depth * 0.88); // front outer
    uvs.push(u * 4, 0.35);
    positions.push(pOut.x, pOut.y, zOut); // back outer
    uvs.push(u * 4, 0.7);
    positions.push(pIn.x, pIn.y, zIn - 0.08); // back inner
    uvs.push(u * 4, 1.0);
  }

  for (let i = 0; i < radialSegs; i++) {
    const base = i * 4;
    const next = (i + 1) * 4;
    indices.push(base + 0, base + 1, next + 1, base + 0, next + 1, next + 0);
    indices.push(base + 1, base + 2, next + 2, base + 1, next + 2, next + 1);
    indices.push(base + 3, base + 0, next + 0, base + 3, next + 0, next + 3);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
