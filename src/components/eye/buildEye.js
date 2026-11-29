import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createCurvedAlmondBezelGeo, createCurvedArmorPlateGeo, faceZ, getAlmondPoint } from './eyeMath';
import { createBraidedConduitMaps, createCarbonArmorMaps, createHexSubChassisMap, createScleraMaps } from './eyeTextures';
import { createIrisShaderMaterial, IRIS_VIOLET } from './irisShader';

/* ═══════════════════════════════════════════════════════════════════════════
   V2 CYBERNETIC EYE RIG — ported from cybernetic_eye_v2_studio_glb_exporter.html §6
   Every plate, bezel, cable, bolt, piston, lid segment, aperture blade and the
   cornea is built exactly as in the studio file. The only addition is
   mergeStaticParts(): the exploded-view tool is gone, so the ~240 parts that
   never move relative to each other are merged per material (identical pixels,
   ~10x fewer draw calls).
   ═══════════════════════════════════════════════════════════════════════════ */

export function buildCyberneticEyeV2({ anisotropy = 8, palette = IRIS_VIOLET } = {}) {
  const textures = [];
  const finishMaps = createCarbonArmorMaps(anisotropy);
  const braidMaps = createBraidedConduitMaps();
  const hexTex = createHexSubChassisMap();
  const scleraMaps = createScleraMaps();
  textures.push(...Object.values(finishMaps), ...Object.values(braidMaps), hexTex, ...Object.values(scleraMaps));

  // ── Shared PBR materials (tuned for the studio HDRI) ───────────────────
  const armorPrimary = new THREE.MeshStandardMaterial({
    name: 'Armor_Primary_PBR', color: 0xffffff, map: finishMaps.map, bumpMap: finishMaps.bumpMap, bumpScale: 0.032,
    roughnessMap: finishMaps.roughnessMap, metalness: 0.84, roughness: 0.36, envMapIntensity: 1.55,
  });
  const armorSecondary = new THREE.MeshStandardMaterial({
    name: 'Armor_Secondary_BevelPBR', color: 0xd0d6e6, map: finishMaps.map, bumpMap: finishMaps.bumpMap, bumpScale: 0.025,
    roughnessMap: finishMaps.roughnessMap, metalness: 0.92, roughness: 0.28, envMapIntensity: 1.75,
  });
  const armorDark = new THREE.MeshStandardMaterial({
    name: 'Armor_Recessed_DarkPBR', color: 0x767c90, map: finishMaps.map, bumpMap: finishMaps.bumpMap, bumpScale: 0.04,
    roughnessMap: finishMaps.roughnessMap, metalness: 0.8, roughness: 0.44, envMapIntensity: 1.25,
  });
  const chromeTrim = new THREE.MeshStandardMaterial({
    name: 'Machined_DarkChrome', color: 0x8b95ab, metalness: 0.98, roughness: 0.14, envMapIntensity: 2.0,
  });
  const mirrorPistonChrome = new THREE.MeshStandardMaterial({
    name: 'Hydraulic_PistonChrome', color: 0xdbe4f5, metalness: 1.0, roughness: 0.08, envMapIntensity: 2.2,
  });
  const cableMat = new THREE.MeshStandardMaterial({
    name: 'Braided_HydraulicConduit', color: 0x222633, metalness: 0.82, roughness: 0.34,
    bumpMap: braidMaps.bumpMap, bumpScale: 0.055, roughnessMap: braidMaps.roughnessMap, envMapIntensity: 1.5,
  });
  const gasketMat = new THREE.MeshStandardMaterial({
    name: 'Carbon_OrbitalGasket', color: 0x11131a, metalness: 0.55, roughness: 0.62,
    bumpMap: braidMaps.bumpMap, bumpScale: 0.03, envMapIntensity: 1.0,
  });
  const subChassisMat = new THREE.MeshStandardMaterial({
    name: 'SubChassis_HexMesh', color: 0x242838, map: hexTex, bumpMap: hexTex, bumpScale: 0.06,
    metalness: 0.88, roughness: 0.48, envMapIntensity: 1.1,
  });
  const lidSeamMat = new THREE.MeshStandardMaterial({
    name: 'Eyelid_BacklitSlit', color: 0x1a0824, emissive: new THREE.Color(palette.mid), emissiveIntensity: 0.6,
    metalness: 0.4, roughness: 0.25,
  });
  const statusPinMat = new THREE.MeshStandardMaterial({
    name: 'FiberOptic_StatusPin', color: 0x220818, emissive: new THREE.Color(palette.accent), emissiveIntensity: 2.2,
    metalness: 0.2, roughness: 0.2,
  });

  const rig = {
    root: null, subChassis: null, facialArmor: null, templeAssembly: null, orbitalSocket: null,
    upperLid: null, lowerLid: null, microDetails: null, eyeballRig: null, irisDish: null,
    collimatorRingA: null, collimatorRingB: null, setBladeSwing: null, pistons: [],
    lidSeamMats: [lidSeamMat], irisShaderMat: null,
  };

  const root = new THREE.Group();
  root.name = 'CyberneticEye_Root';
  rig.root = root;

  // ═══ LAYER 0: SUBCHASSIS (curved hex backing with almond cavity) ═══════
  const subChassis = new THREE.Group();
  subChassis.name = 'SubChassis';
  rig.subChassis = subChassis;
  root.add(subChassis);

  const backGeo = new THREE.PlaneGeometry(16.5, 11.0, 64, 44);
  const bPos = backGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const vx = bPos.getX(i);
    const vy = bPos.getY(i);
    const normEye = Math.hypot(vx / 1.44, vy / 0.84);
    let vz = faceZ(vx, vy) - 0.16;
    if (normEye < 1.05) vz -= (1.05 - normEye) * 3.8;
    bPos.setZ(i, vz);
  }
  backGeo.computeVertexNormals();
  subChassis.add(new THREE.Mesh(backGeo, subChassisMat));

  // 14 recessed radial sub-frame struts
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2;
    const pIn = getAlmondPoint(ang, 1.52, 0.88);
    const pOut = getAlmondPoint(ang, 4.4, 2.9);
    const midX = (pIn.x + pOut.x) * 0.5;
    const midY = (pIn.y + pOut.y) * 0.5;
    const len = Math.hypot(pOut.x - pIn.x, pOut.y - pIn.y);
    const strut = new THREE.Mesh(new THREE.BoxGeometry(len, 0.14, 0.14), armorDark);
    strut.position.set(midX, midY, faceZ(midX, midY) - 0.04);
    strut.rotation.z = Math.atan2(pOut.y - pIn.y, pOut.x - pIn.x);
    subChassis.add(strut);
  }

  // ═══ LAYER 1: FACIAL ARMOR ═════════════════════════════════════════════
  const facialArmor = new THREE.Group();
  facialArmor.name = 'FacialArmor';
  rig.facialArmor = facialArmor;
  root.add(facialArmor);
  const browArmor = new THREE.Group();
  const cheekArmor = new THREE.Group();
  const nasalChassis = new THREE.Group();
  const templeAssembly = new THREE.Group();
  rig.templeAssembly = templeAssembly;
  facialArmor.add(browArmor, cheekArmor, nasalChassis, templeAssembly);

  function addCurvedPlate(parent, corners, thickness, zOff, mat, bevel = 0.065) {
    const mesh = new THREE.Mesh(createCurvedArmorPlateGeo(corners, thickness, zOff, bevel, 0.055, 10, 8), mat);
    parent.add(mesh);
    return mesh;
  }

  // A) Brow armor
  addCurvedPlate(browArmor, [[-1.15, 0.96], [1.18, 1.02], [1.45, 2.02], [-1.38, 1.98]], 0.34, 0.18, armorSecondary);
  addCurvedPlate(browArmor, [[-1.32, 0.86], [1.35, 0.92], [1.12, 1.32], [-1.08, 1.28]], 0.24, 0.32, armorPrimary, 0.08);
  addCurvedPlate(browArmor, [[-2.65, 0.65], [-1.12, 0.94], [-1.38, 2.04], [-3.15, 1.82]], 0.3, 0.14, armorPrimary);
  addCurvedPlate(browArmor, [[1.16, 1.0], [2.75, 0.72], [3.35, 1.92], [1.44, 2.04]], 0.3, 0.14, armorPrimary);
  addCurvedPlate(browArmor, [[-1.65, 1.96], [1.72, 1.98], [2.15, 3.65], [-2.15, 3.65]], 0.28, 0.08, armorPrimary);
  addCurvedPlate(browArmor, [[-4.85, 1.78], [-1.58, 1.96], [-2.12, 3.85], [-6.2, 3.65]], 0.26, 0.05, armorDark);
  addCurvedPlate(browArmor, [[1.66, 1.98], [5.1, 1.85], [6.4, 3.75], [2.12, 3.85]], 0.26, 0.05, armorDark);
  addCurvedPlate(browArmor, [[-6.8, 3.55], [0.05, 3.58], [0.05, 5.4], [-7.4, 5.4]], 0.24, 0.02, armorDark);
  addCurvedPlate(browArmor, [[-0.05, 3.58], [6.8, 3.55], [7.4, 5.4], [-0.05, 5.4]], 0.24, 0.02, armorDark);
  addCurvedPlate(browArmor, [[-0.95, 1.88], [0.95, 1.9], [0.75, 2.28], [-0.75, 2.28]], 0.16, 0.36, chromeTrim, 0.1);

  // B) Cheek armor
  addCurvedPlate(cheekArmor, [[-1.25, -1.78], [1.32, -1.74], [1.18, -0.94], [-1.14, -0.96]], 0.28, 0.16, armorSecondary);
  addCurvedPlate(cheekArmor, [[-1.08, -1.26], [1.14, -1.22], [1.32, -0.88], [-1.26, -0.92]], 0.18, 0.28, armorPrimary, 0.09);
  addCurvedPlate(cheekArmor, [[-3.1, -2.05], [-1.22, -1.76], [-1.14, -0.94], [-2.55, -0.68]], 0.28, 0.12, armorPrimary);
  addCurvedPlate(cheekArmor, [[1.28, -1.74], [3.35, -1.92], [2.72, -0.68], [1.16, -0.92]], 0.3, 0.14, armorPrimary);
  addCurvedPlate(cheekArmor, [[-1.78, -3.35], [1.85, -3.32], [1.45, -1.72], [-1.42, -1.75]], 0.26, 0.08, armorPrimary);
  addCurvedPlate(cheekArmor, [[-5.4, -3.55], [-1.72, -3.34], [-1.38, -1.74], [-4.65, -1.65]], 0.24, 0.04, armorDark);
  addCurvedPlate(cheekArmor, [[1.78, -3.32], [5.65, -3.45], [4.95, -1.58], [1.42, -1.72]], 0.25, 0.05, armorDark);
  addCurvedPlate(cheekArmor, [[-7.2, -5.4], [0.05, -5.4], [0.05, -3.28], [-6.8, -3.45]], 0.22, 0.01, armorDark);
  addCurvedPlate(cheekArmor, [[-0.05, -5.4], [7.2, -5.4], [6.8, -3.38], [-0.05, -3.28]], 0.22, 0.01, armorDark);
  addCurvedPlate(cheekArmor, [[0.85, -2.06], [2.55, -1.78], [2.42, -1.48], [0.78, -1.74]], 0.15, 0.32, chromeTrim, 0.1);

  // C) Nasal chassis
  addCurvedPlate(nasalChassis, [[-3.35, -0.15], [-1.85, 0.12], [-2.12, 1.35], [-3.85, 1.25]], 0.34, 0.16, armorSecondary);
  addCurvedPlate(nasalChassis, [[-3.85, -1.35], [-2.12, -1.32], [-1.85, -0.1], [-3.35, 0.12]], 0.32, 0.14, armorPrimary);
  addCurvedPlate(nasalChassis, [[-6.8, -1.75], [-3.25, -1.42], [-3.15, 0.25], [-6.8, 0.25]], 0.26, 0.06, armorDark);
  addCurvedPlate(nasalChassis, [[-6.8, 0.18], [-3.15, 0.18], [-3.25, 1.88], [-6.8, 1.98]], 0.26, 0.06, armorDark);
  addCurvedPlate(nasalChassis, [[-2.92, -0.78], [-2.42, -0.78], [-2.42, 0.78], [-2.92, 0.78]], 0.18, 0.36, chromeTrim, 0.12);
  addCurvedPlate(nasalChassis, [[-7.8, -3.6], [-5.8, -3.4], [-5.8, 3.6], [-7.8, 3.6]], 0.22, 0.0, armorDark);

  // Recessed medial tear-duct optical micro-sensor
  const sensorGroup = new THREE.Group();
  const sX = -1.66;
  const sY = -0.1;
  sensorGroup.position.set(sX, sY, faceZ(sX, sY) + 0.18);
  sensorGroup.rotation.y = 0.28;
  const sensorCollar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 12, 28), chromeTrim);
  const sensorLensMat = new THREE.MeshPhysicalMaterial({ color: 0x06060a, metalness: 0.2, roughness: 0.05, clearcoat: 1.0 });
  const sensorLens = new THREE.Mesh(new THREE.SphereGeometry(0.088, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), sensorLensMat);
  sensorLens.rotation.x = Math.PI / 2;
  const sensorLedRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.011, 8, 24), statusPinMat);
  sensorLedRing.position.z = 0.025;
  sensorGroup.add(sensorCollar, sensorLens, sensorLedRing);
  nasalChassis.add(sensorGroup);

  // D) Temple assembly
  addCurvedPlate(templeAssembly, [[1.92, 0.08], [4.15, 0.18], [4.55, 1.55], [2.15, 1.28]], 0.3, 0.12, armorSecondary);
  addCurvedPlate(templeAssembly, [[2.15, -1.25], [4.55, -1.52], [4.15, -0.15], [1.92, -0.06]], 0.3, 0.12, armorPrimary);
  addCurvedPlate(templeAssembly, [[4.12, -1.85], [7.6, -2.2], [7.6, 2.25], [4.12, 1.88]], 0.24, 0.02, armorDark);
  for (let f = 0; f < 4; f++) {
    const y0 = -1.15 + f * 0.62;
    const xBase = 3.55 + f * 0.16;
    addCurvedPlate(
      templeAssembly,
      [[xBase, y0], [xBase + 1.85, y0 + 0.12], [xBase + 1.75, y0 + 0.44], [xBase - 0.08, y0 + 0.34]],
      0.2,
      0.22 - f * 0.02,
      f % 2 === 0 ? armorSecondary : chromeTrim,
      0.1
    );
  }

  // 2 heat-sink louver banks (8 slats each)
  const louverGeo = new THREE.BoxGeometry(0.95, 0.055, 0.18);
  [
    { x: 3.15, y: 2.15, rotZ: -0.28 },
    { x: 3.15, y: -2.05, rotZ: 0.26 },
  ].forEach((vb) => {
    const bank = new THREE.Group();
    bank.position.set(vb.x, vb.y, faceZ(vb.x, vb.y) + 0.16);
    bank.rotation.z = vb.rotZ;
    bank.rotation.y = -0.24;
    for (let s = 0; s < 8; s++) {
      const slat = new THREE.Mesh(louverGeo, s % 2 === 0 ? chromeTrim : armorDark);
      slat.position.y = (s - 3.5) * 0.105;
      slat.rotation.x = 0.38;
      bank.add(slat);
    }
    templeAssembly.add(bank);
  });

  // 2 working telescoping hydraulic micro-pistons (rods stay live / unmerged)
  [
    { pA: [1.85, 0.62], pB: [3.25, 1.12] },
    { pA: [1.85, -0.58], pB: [3.25, -1.06] },
  ].forEach((ps) => {
    const vA = new THREE.Vector3(ps.pA[0], ps.pA[1], faceZ(ps.pA[0], ps.pA[1]) + 0.34);
    const vB = new THREE.Vector3(ps.pB[0], ps.pB[1], faceZ(ps.pB[0], ps.pB[1]) + 0.3);
    const dir = new THREE.Vector3().subVectors(vB, vA);
    const dist = dir.length();
    const pGroup = new THREE.Group();
    pGroup.position.copy(vA);
    pGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());

    const clevisA = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 12), chromeTrim);
    clevisA.rotation.z = Math.PI / 2;
    pGroup.add(clevisA);

    const barrelLen = dist * 0.54;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.078, barrelLen, 16), armorSecondary);
    barrel.position.y = dist - barrelLen * 0.5;
    pGroup.add(barrel);

    const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.09, 16), chromeTrim);
    gland.position.y = dist - barrelLen;
    pGroup.add(gland);

    const rodLen = dist * 0.72;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, rodLen, 14), mirrorPistonChrome);
    const restRodY = rodLen * 0.52;
    rod.position.y = restRodY;
    rod.userData.live = true;
    pGroup.add(rod);

    const clevisB = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.16, 12), chromeTrim);
    clevisB.rotation.z = Math.PI / 2;
    clevisB.position.y = dist;
    pGroup.add(clevisB);

    templeAssembly.add(pGroup);
    rig.pistons.push({ rod, restY: restRodY });
  });

  // ═══ LAYER 2: ORBITAL SOCKET ═══════════════════════════════════════════
  const orbitalSocket = new THREE.Group();
  orbitalSocket.name = 'OrbitalSocket';
  rig.orbitalSocket = orbitalSocket;
  root.add(orbitalSocket);
  orbitalSocket.add(
    new THREE.Mesh(createCurvedAlmondBezelGeo(1.62, 0.94, 1.98, 1.22, 0.24, 0.12), armorSecondary),
    new THREE.Mesh(createCurvedAlmondBezelGeo(1.5, 0.85, 1.66, 0.96, 0.28, 0.08), chromeTrim),
    new THREE.Mesh(createCurvedAlmondBezelGeo(1.38, 0.78, 1.52, 0.86, 0.34, -0.04), armorDark)
  );

  const gasketSegGeo = new THREE.BoxGeometry(0.11, 0.16, 0.24);
  for (let g = 0; g < 18; g++) {
    const t = (g / 18) * Math.PI * 2;
    const pt = getAlmondPoint(t, 1.47, 0.84);
    const ptNext = getAlmondPoint(t + 0.05, 1.47, 0.84);
    const seg = new THREE.Mesh(gasketSegGeo, gasketMat);
    seg.position.set(pt.x, pt.y, faceZ(pt.x, pt.y) + 0.02);
    seg.rotation.z = Math.atan2(ptNext.y - pt.y, ptNext.x - pt.x);
    orbitalSocket.add(seg);
  }

  [
    { a0: 0.35, a1: 1.25 },
    { a0: 1.88, a1: 2.78 },
    { a0: -2.78, a1: -1.88 },
    { a0: -1.25, a1: -0.35 },
  ].forEach((tr) => {
    const pts = [];
    for (let k = 0; k <= 10; k++) {
      const a = tr.a0 + (tr.a1 - tr.a0) * (k / 10);
      const p = getAlmondPoint(a, 1.56, 0.89);
      pts.push(new THREE.Vector3(p.x, p.y, faceZ(p.x, p.y) + 0.26));
    }
    orbitalSocket.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.026, 8, false), chromeTrim));
  });

  // ═══ LAYER 3: ARTICULATED EYELIDS (pivoted at 0,0,0) ═══════════════════
  const upperLid = new THREE.Group();
  upperLid.name = 'UpperLid';
  rig.upperLid = upperLid;
  root.add(upperLid);
  [
    { r: 1.335, thetaStart: Math.PI * 0.34, thetaLen: Math.PI * 0.16, mat: armorSecondary },
    { r: 1.352, thetaStart: Math.PI * 0.21, thetaLen: Math.PI * 0.15, mat: armorPrimary },
    { r: 1.368, thetaStart: Math.PI * 0.08, thetaLen: Math.PI * 0.15, mat: armorDark },
  ].forEach((b) => upperLid.add(new THREE.Mesh(new THREE.SphereGeometry(b.r, 56, 16, 0, Math.PI, b.thetaStart, b.thetaLen), b.mat)));
  for (let r = 0; r < 7; r++) {
    const phi = 0.35 + (r / 6) * (Math.PI - 0.7);
    const pts = [];
    for (let k = 0; k <= 8; k++) {
      const theta = Math.PI * (0.14 + (k / 8) * 0.34);
      const rad = 1.375;
      pts.push(new THREE.Vector3(rad * Math.sin(theta) * Math.cos(phi), rad * Math.cos(theta), rad * Math.sin(theta) * Math.sin(phi)));
    }
    upperLid.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.018, 6, false), chromeTrim));
  }
  const upperSeal = new THREE.Mesh(new THREE.TorusGeometry(1.336, 0.028, 10, 56, Math.PI), armorDark);
  upperSeal.rotation.x = Math.PI / 2;
  upperSeal.position.y = 0.014;
  const upperSlit = new THREE.Mesh(new THREE.TorusGeometry(1.345, 0.01, 8, 56, Math.PI), lidSeamMat);
  upperSlit.rotation.x = Math.PI / 2;
  upperSlit.position.y = 0.004;
  upperLid.add(upperSeal, upperSlit);

  const lowerLid = new THREE.Group();
  lowerLid.name = 'LowerLid';
  rig.lowerLid = lowerLid;
  root.add(lowerLid);
  [
    { r: 1.286, thetaStart: Math.PI * 0.5, thetaLen: Math.PI * 0.15, mat: armorSecondary },
    { r: 1.302, thetaStart: Math.PI * 0.63, thetaLen: Math.PI * 0.15, mat: armorPrimary },
    { r: 1.316, thetaStart: Math.PI * 0.76, thetaLen: Math.PI * 0.14, mat: armorDark },
  ].forEach((b) => lowerLid.add(new THREE.Mesh(new THREE.SphereGeometry(b.r, 56, 16, 0, Math.PI, b.thetaStart, b.thetaLen), b.mat)));
  for (let r = 0; r < 5; r++) {
    const phi = 0.45 + (r / 4) * (Math.PI - 0.9);
    const pts = [];
    for (let k = 0; k <= 8; k++) {
      const theta = Math.PI * (0.52 + (k / 8) * 0.34);
      const rad = 1.322;
      pts.push(new THREE.Vector3(rad * Math.sin(theta) * Math.cos(phi), rad * Math.cos(theta), rad * Math.sin(theta) * Math.sin(phi)));
    }
    lowerLid.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.016, 6, false), chromeTrim));
  }
  const lowerSeal = new THREE.Mesh(new THREE.TorusGeometry(1.288, 0.025, 10, 56, Math.PI), armorDark);
  lowerSeal.rotation.x = Math.PI / 2;
  lowerSeal.position.y = -0.014;
  const lowerSlit = new THREE.Mesh(new THREE.TorusGeometry(1.298, 0.009, 8, 56, Math.PI), lidSeamMat);
  lowerSlit.rotation.x = Math.PI / 2;
  lowerSlit.position.y = -0.004;
  lowerLid.add(lowerSeal, lowerSlit);

  // ═══ LAYER 4: MICRODETAILS (26 braided cables, 68 Torx bolts, 6 status pins)
  const microDetails = new THREE.Group();
  microDetails.name = 'MicroDetails';
  rig.microDetails = microDetails;
  root.add(microDetails);

  const bootGeo = new THREE.CylinderGeometry(0.08, 0.095, 0.13, 12);
  const collarRingGeo = new THREE.TorusGeometry(0.075, 0.02, 8, 16);
  function addBraidedCable(xyPoints, radius, zLift, mat) {
    const pts3D = xyPoints.map(([x, y, extraZ = 0]) => new THREE.Vector3(x, y, faceZ(x, y) + zLift + extraZ));
    const curve = new THREE.CatmullRomCurve3(pts3D);
    microDetails.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 36, radius, 10, false), mat));

    const clamp = new THREE.Mesh(collarRingGeo, chromeTrim);
    clamp.scale.setScalar(radius / 0.062);
    clamp.position.copy(curve.getPointAt(0.5));
    clamp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), curve.getTangentAt(0.5));
    microDetails.add(clamp);

    const boot = new THREE.Mesh(bootGeo, chromeTrim);
    boot.scale.setScalar(radius / 0.062);
    boot.position.copy(curve.getPointAt(0.02));
    boot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangentAt(0.02));
    microDetails.add(boot);
  }

  const cableDefs = [
    // Upper brow sweeps
    { r: 0.072, z: 0.44, pts: [[-4.8, 2.25], [-2.55, 1.82, 0.06], [0.0, 1.56, 0.08], [2.55, 1.85, 0.06], [4.9, 2.32]] },
    { r: 0.052, z: 0.48, pts: [[-4.1, 2.65], [-1.95, 2.18, 0.05], [0.0, 2.02, 0.06], [1.95, 2.22, 0.05], [4.2, 2.7]] },
    { r: 0.044, z: 0.4, pts: [[-2.9, 1.38], [-1.35, 1.32, 0.08], [1.35, 1.36, 0.08], [2.95, 1.44]] },
    { r: 0.064, z: 0.34, pts: [[-5.6, 3.25], [-2.8, 2.85, 0.05], [0.0, 2.72, 0.05], [2.8, 2.88, 0.05], [5.8, 3.3]] },
    // Lower cheek sweeps
    { r: 0.076, z: 0.42, pts: [[-4.9, -2.02], [-2.5, -1.62, 0.06], [0.0, -1.44, 0.08], [2.5, -1.58, 0.06], [5.1, -1.96]] },
    { r: 0.05, z: 0.46, pts: [[-4.2, -2.45], [-1.85, -2.02, 0.05], [0.0, -1.88, 0.06], [1.85, -1.98, 0.05], [4.3, -2.38]] },
    { r: 0.042, z: 0.38, pts: [[-2.7, -1.26], [-1.15, -1.24, 0.08], [1.22, -1.22, 0.08], [2.75, -1.25]] },
    { r: 0.068, z: 0.32, pts: [[-5.4, -3.15], [-2.6, -2.75, 0.04], [0.0, -2.62, 0.04], [2.6, -2.7, 0.04], [5.5, -3.1]] },
    // Medial nasal bridge conduits
    { r: 0.082, z: 0.4, pts: [[-1.95, 1.05], [-2.65, 0.55, 0.08], [-2.85, 0.0, 0.08], [-2.65, -0.55, 0.08], [-1.95, -1.02]] },
    { r: 0.058, z: 0.38, pts: [[-2.25, 1.48], [-3.28, 0.85, 0.06], [-3.55, 0.0, 0.06], [-3.28, -0.85, 0.06], [-2.25, -1.42]] },
    { r: 0.046, z: 0.34, pts: [[-3.15, 2.4], [-3.95, 1.15, 0.04], [-4.2, 0.0, 0.04], [-3.95, -1.15, 0.04], [-3.15, -2.35]] },
    { r: 0.072, z: 0.36, pts: [[-1.65, -1.55], [-2.25, -2.45, 0.06], [-2.68, -3.85]] },
    { r: 0.056, z: 0.34, pts: [[-1.12, -1.72], [-1.58, -2.75, 0.05], [-1.92, -4.25]] },
    { r: 0.062, z: 0.36, pts: [[-1.35, 1.72], [-1.85, 2.85, 0.05], [-2.28, 4.35]] },
    // Lateral temple & actuator conduits
    { r: 0.082, z: 0.38, pts: [[1.98, 1.02], [2.72, 0.52, 0.06], [2.98, 0.0, 0.06], [2.72, -0.52, 0.06], [1.98, -0.98]] },
    { r: 0.056, z: 0.36, pts: [[2.35, 1.48], [3.45, 0.85, 0.05], [3.75, 0.0, 0.05], [3.45, -0.85, 0.05], [2.35, -1.44]] },
    { r: 0.048, z: 0.34, pts: [[3.25, 2.35], [4.18, 1.12, 0.04], [4.48, 0.0, 0.04], [4.18, -1.12, 0.04], [3.25, -2.3]] },
    { r: 0.072, z: 0.36, pts: [[1.68, -1.52], [2.32, -2.45, 0.06], [2.78, -3.85]] },
    { r: 0.056, z: 0.34, pts: [[1.15, -1.7], [1.62, -2.75, 0.05], [1.98, -4.25]] },
    { r: 0.062, z: 0.36, pts: [[1.38, 1.75], [1.92, 2.88, 0.05], [2.35, 4.35]] },
    { r: 0.044, z: 0.38, pts: [[2.55, 0.25], [3.85, 0.42, 0.05], [5.45, 0.72]] },
    { r: 0.044, z: 0.38, pts: [[2.55, -0.25], [3.85, -0.42, 0.05], [5.45, -0.72]] },
    // Vertical forehead & jaw feeds
    { r: 0.054, z: 0.42, pts: [[-0.65, 1.98], [-0.78, 3.15, 0.04], [-0.95, 4.65]] },
    { r: 0.054, z: 0.42, pts: [[0.65, 2.0], [0.78, 3.18, 0.04], [0.95, 4.65]] },
    { r: 0.058, z: 0.38, pts: [[-0.58, -1.85], [-0.72, -3.12, 0.04], [-0.88, -4.65]] },
    { r: 0.058, z: 0.38, pts: [[0.58, -1.82], [0.72, -3.1, 0.04], [0.88, -4.65]] },
  ];
  cableDefs.forEach((c, idx) => addBraidedCable(c.pts, c.r, c.z, idx % 4 === 0 ? chromeTrim : cableMat));

  // 68 recessed Torx socket bolts
  const boltHeadGeo = new THREE.CylinderGeometry(0.056, 0.062, 0.08, 6);
  boltHeadGeo.rotateX(Math.PI / 2);
  const boltPositions = [];
  for (let i = 0; i < 16; i++) {
    const p = getAlmondPoint((i / 16) * Math.PI * 2 + 0.1, 1.84, 1.12);
    boltPositions.push([p.x, p.y, 0.36]);
  }
  [
    [-1.02, 1.18], [0, 1.18], [1.05, 1.22], [-1.25, 1.85], [-0.55, 1.88], [0.55, 1.9], [1.28, 1.88],
    [-2.35, 1.05], [-2.85, 1.65], [-1.75, 1.75], [2.42, 1.08], [2.95, 1.68], [1.82, 1.78],
    [-1.85, 3.25], [-0.75, 3.35], [0.75, 3.35], [1.85, 3.25], [0, 2.55],
  ].forEach(([x, y]) => boltPositions.push([x, y, 0.44]));
  [
    [-1.02, -1.16], [0, -1.14], [1.05, -1.12], [-1.18, -1.64], [-0.45, -1.66], [0.45, -1.65], [1.22, -1.62],
    [-2.35, -0.95], [-2.78, -1.78], [-1.68, -2.45], [2.45, -0.95], [2.88, -1.68], [1.72, -2.42],
    [-1.55, -3.08], [-0.55, -3.12], [0.55, -3.12], [1.58, -3.05], [0, -2.48],
  ].forEach(([x, y]) => boltPositions.push([x, y, 0.4]));
  [
    [-2.25, 0.42], [-2.25, -0.42], [-3.15, 0.78], [-3.15, -0.78], [-4.25, 1.35], [-4.25, -1.35], [-4.65, 0.32], [-4.65, -0.32],
    [2.28, 0.42], [2.28, -0.42], [3.65, 0.85], [3.65, -0.85], [4.35, 1.35], [4.35, -1.35], [4.85, 0.35], [4.85, -0.35],
  ].forEach(([x, y]) => boltPositions.push([x, y, 0.4]));
  boltPositions.forEach(([x, y, zOff]) => {
    const bolt = new THREE.Mesh(boltHeadGeo, chromeTrim);
    bolt.position.set(x, y, faceZ(x, y) + zOff);
    const dzdx = (faceZ(x + 0.1, y) - faceZ(x - 0.1, y)) / 0.2;
    const dzdy = (faceZ(x, y + 0.1) - faceZ(x, y - 0.1)) / 0.2;
    bolt.lookAt(x - dzdx, y - dzdy, bolt.position.z + 1.0);
    microDetails.add(bolt);
  });

  // 6 fiber-optic status pins
  const pinGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.06, 10);
  pinGeo.rotateX(Math.PI / 2);
  const pinCollarGeo = new THREE.TorusGeometry(0.036, 0.012, 8, 14);
  [[-2.62, 0.92], [-2.62, -0.88], [2.68, 1.48], [2.82, 1.42], [2.68, -1.42], [2.82, -1.36]].forEach(([x, y]) => {
    const z = faceZ(x, y) + 0.44;
    const pin = new THREE.Mesh(pinGeo, statusPinMat);
    pin.position.set(x, y, z);
    const collar = new THREE.Mesh(pinCollarGeo, chromeTrim);
    collar.position.set(x, y, z - 0.01);
    microDetails.add(pin, collar);
  });

  // ═══ LAYER 5: EYEBALL RIG (gaze pivot at 0,0,0) ═══════════════════════
  const eyeballRig = new THREE.Group();
  eyeballRig.name = 'Eyeball_Rig';
  rig.eyeballRig = eyeballRig;
  root.add(eyeballRig);

  const scleraMat = new THREE.MeshStandardMaterial({
    name: 'Sclera_ObsidianCeramic', map: scleraMaps.map, bumpMap: scleraMaps.bumpMap, bumpScale: 0.012,
    metalness: 0.72, roughness: 0.28, envMapIntensity: 1.45,
  });
  eyeballRig.add(new THREE.Mesh(new THREE.SphereGeometry(1.18, 64, 48), scleraMat));

  const ocularBezel = new THREE.Mesh(new THREE.TorusGeometry(0.645, 0.034, 16, 64), chromeTrim);
  ocularBezel.position.z = 1.02;
  eyeballRig.add(ocularBezel);

  const pupilCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ name: 'Pupil_OpticalVoid', color: 0x010102, metalness: 0.1, roughness: 0.05 })
  );
  pupilCore.rotation.x = Math.PI / 2;
  pupilCore.position.z = 0.8;
  eyeballRig.add(pupilCore);

  // Concave iris dish with the live GLSL parallax shader
  const irisGeo = new THREE.CircleGeometry(0.635, 72);
  const iPos = irisGeo.attributes.position;
  for (let i = 0; i < iPos.count; i++) {
    const rNorm = Math.min(1, Math.hypot(iPos.getX(i), iPos.getY(i)) / 0.635);
    iPos.setZ(i, rNorm * rNorm * 0.11 - 0.065);
  }
  irisGeo.computeVertexNormals();
  const irisShaderMat = createIrisShaderMaterial(palette);
  rig.irisShaderMat = irisShaderMat;
  const irisDish = new THREE.Mesh(irisGeo, irisShaderMat);
  irisDish.position.z = 1.015;
  rig.irisDish = irisDish;
  eyeballRig.add(irisDish);

  // Two counter-rotating collimator rings
  const collimatorRings = new THREE.Group();
  collimatorRings.position.z = 1.055;
  eyeballRig.add(collimatorRings);

  const ringA = new THREE.Group();
  ringA.add(new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.014, 10, 64), chromeTrim));
  const notchGeo = new THREE.BoxGeometry(0.05, 0.018, 0.022);
  for (let n = 0; n < 8; n++) {
    const a = (n / 8) * Math.PI * 2;
    const notch = new THREE.Mesh(notchGeo, chromeTrim);
    notch.position.set(Math.cos(a) * 0.535, Math.sin(a) * 0.535, 0);
    notch.rotation.z = a;
    ringA.add(notch);
  }
  rig.collimatorRingA = ringA;
  collimatorRings.add(ringA);

  const ringB = new THREE.Group();
  ringB.position.z = 0.022;
  const glassRingMat = new THREE.MeshPhysicalMaterial({
    name: 'Collimator_OpticalGlass', color: 0xd0d8ff, metalness: 0.2, roughness: 0.08,
    transparent: true, opacity: 0.55, clearcoat: 1.0, envMapIntensity: 1.8,
  });
  ringB.add(new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.01, 10, 56), glassRingMat));
  const tabGeo = new THREE.BoxGeometry(0.04, 0.012, 0.015);
  for (let n = 0; n < 6; n++) {
    const a = (n / 6) * Math.PI * 2;
    const tab = new THREE.Mesh(tabGeo, chromeTrim);
    tab.position.set(Math.cos(a) * 0.465, Math.sin(a) * 0.465, 0);
    tab.rotation.z = a;
    ringB.add(tab);
  }
  rig.collimatorRingB = ringB;
  collimatorRings.add(ringB);

  // 16 overlapping mechanical aperture blades
  const apertureBlades = new THREE.Group();
  apertureBlades.position.z = 1.088;
  eyeballRig.add(apertureBlades);
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0);
  bladeShape.quadraticCurveTo(0.1, 0.055, 0.23, 0.014);
  bladeShape.lineTo(0.2, -0.075);
  bladeShape.quadraticCurveTo(0.08, -0.06, 0, -0.028);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.009, bevelEnabled: true, bevelThickness: 0.0025, bevelSize: 0.0025, bevelSegments: 2,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    name: 'ApertureBlade_Titanium', color: 0x222634, metalness: 0.96, roughness: 0.18, envMapIntensity: 1.85,
  });
  // All 16 blades are ONE InstancedMesh (1 draw call instead of 16). Each
  // instance keeps its own hinge position + base angle and swings exactly
  // like the studio's per-blade pivots did.
  const BLADES = 16;
  const blades = new THREE.InstancedMesh(bladeGeo, bladeMat, BLADES);
  blades.frustumCulled = false;
  const bladeHinges = [];
  for (let i = 0; i < BLADES; i++) {
    const theta = (i / BLADES) * Math.PI * 2;
    bladeHinges.push({
      x: Math.cos(theta) * 0.355,
      y: Math.sin(theta) * 0.355,
      z: i * 0.00045,
      baseAngle: theta + Math.PI * 0.66,
    });
  }
  const bladeDummy = new THREE.Object3D();
  let lastSwing = NaN;
  rig.setBladeSwing = (swing) => {
    if (swing === lastSwing) return;
    lastSwing = swing;
    for (let i = 0; i < BLADES; i++) {
      const h = bladeHinges[i];
      bladeDummy.position.set(h.x, h.y, h.z);
      bladeDummy.rotation.set(0, 0, h.baseAngle - swing);
      bladeDummy.updateMatrix();
      blades.setMatrixAt(i, bladeDummy.matrix);
    }
    blades.instanceMatrix.needsUpdate = true;
  };
  rig.setBladeSwing(0);
  apertureBlades.add(blades);

  // Outer physical glass cornea dome
  const corneaGeo = new THREE.SphereGeometry(1.228, 64, 36, 0, Math.PI * 2, 0, 0.56);
  corneaGeo.rotateX(Math.PI / 2);
  const corneaMat = new THREE.MeshPhysicalMaterial({
    name: 'Cornea_PhysicalGlass', color: 0xe8ddff, transparent: true, opacity: 0.18, roughness: 0.03, metalness: 0.04,
    clearcoat: 1.0, clearcoatRoughness: 0.04, ior: 1.48, reflectivity: 1.0, envMapIntensity: 2.35, depthWrite: false,
  });
  eyeballRig.add(new THREE.Mesh(corneaGeo, corneaMat));

  // ── Performance: batch everything that never moves relative to its parent ──
  // Housing (sub-chassis, armor plates, louvers, Torx bolts, cables, socket
  // shroud, static piston barrels) → ONE mesh per material across all groups.
  mergeStaticParts(root, [subChassis, facialArmor, orbitalSocket, microDetails]);
  // Each animated assembly keeps its own transform; only its children are baked.
  mergeStaticParts(upperLid, [upperLid]);
  mergeStaticParts(lowerLid, [lowerLid]);
  mergeStaticParts(ringA, [ringA]); // torus + 8 notches → 1 draw
  mergeStaticParts(ringB, [ringB]); // glass torus + 6 tabs → 2 draws

  freezeStaticMatrices(rig);

  return { rig, textures };
}

/**
 * Every node whose OWN local transform never changes (housing plates, bolts,
 * cables, chassis, bezels, iris dish, cornea…) gets matrixAutoUpdate = false
 * and a single updateMatrix(), so Three.js stops recomposing those local
 * matrices every frame. Only the parts the choreography actually moves keep
 * auto-updating: lids, eyeball (gaze), collimator rings and the two piston
 * rods. (Aperture blades animate via instance matrices, not node transforms.) (World matrices still propagate from moving
 * parents, so children of the lids / eyeball follow correctly.)
 */
function freezeStaticMatrices(rig) {
  const dynamic = new Set([
    rig.upperLid,
    rig.lowerLid,
    rig.eyeballRig,
    rig.collimatorRingA,
    rig.collimatorRingB,
    ...rig.pistons.map((p) => p.rod),
  ]);
  rig.root.traverse((obj) => {
    if (dynamic.has(obj)) return;
    obj.updateMatrix();
    obj.matrixAutoUpdate = false;
  });
}

/**
 * Bakes every non-live mesh under the given `groups` into ONE mesh per
 * material, expressed in `space`'s local frame, then removes the originals.
 * World transforms are baked into each geometry (applyMatrix4) and attributes
 * are normalised to position / normal / uv before merging. Meshes flagged
 * userData.live (piston rods) and InstancedMeshes are left untouched.
 */
function mergeStaticParts(space, groups) {
  space.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(space.matrixWorld).invert();
  const buckets = new Map();
  const victims = [];
  const sourceGeos = new Set();

  const visit = (obj) => {
    if (!obj.isMesh || obj.isInstancedMesh || obj.userData.live) return;
    const g = obj.geometry.clone();
    for (const name of Object.keys(g.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name);
    }
    if (!g.attributes.uv) {
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    }
    g.clearGroups();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, obj.matrixWorld));
    const list = buckets.get(obj.material) ?? [];
    list.push(g);
    buckets.set(obj.material, list);
    victims.push(obj);
    sourceGeos.add(obj.geometry);
  };
  groups.forEach((g) => g.traverse(visit));

  victims.forEach((m) => m.parent.remove(m));
  sourceGeos.forEach((g) => g.dispose());

  buckets.forEach((geos, material) => {
    // mergeGeometries needs consistent indexing
    const allIndexed = geos.every((g) => g.index);
    const ready = allIndexed ? geos : geos.map((g) => (g.index ? g.toNonIndexed() : g));
    const merged = mergeGeometries(ready, false);
    geos.forEach((g) => g.dispose());
    if (!merged) return;
    const mesh = new THREE.Mesh(merged, material);
    mesh.matrixAutoUpdate = false;
    space.add(mesh);
  });

  // Empty helper groups left behind are harmless; drop them to keep the graph lean
  const empties = [];
  groups.forEach((group) =>
    group.traverse((o) => {
      if (o !== group && o.isGroup && o.children.length === 0) empties.push(o);
    })
  );
  empties.forEach((o) => o.parent?.remove(o));
}
