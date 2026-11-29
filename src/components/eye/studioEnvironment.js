import * as THREE from 'three';

// Moody tuning: softboxes dialled back ~35% so armor stays sleek obsidian
// with controlled metallic highlights.
const SOFTBOX_GAIN = 0.65;

/* Ported verbatim from cybernetic_eye_v2_studio_glb_exporter.html — §5
   Procedural studio softbox HDRI via PMREMGenerator. Returns the env texture
   (caller disposes it). */
export function createStudioEnvironment(renderer) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x030306);

  function addLightPanel(w, h, colorHex, intensity, pos, lookTarget) {
    const col = new THREE.Color(colorHex).multiplyScalar(intensity * SOFTBOX_GAIN);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
    );
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookTarget[0], lookTarget[1], lookTarget[2]);
    envScene.add(mesh);
  }

  // Cool overhead softbox strips (crisp top specular on bevels & cornea)
  addLightPanel(18, 3.2, 0xe8f1ff, 3.8, [0, 11, 5], [0, 0, 0]);
  addLightPanel(6, 1.4, 0xffffff, 5.2, [-2.5, 6.5, 9], [0, 0, 0]);
  // Electric magenta-violet left key bars
  addLightPanel(5.5, 16, 0xd926ff, 5.4, [-12, 3, 6], [0, 0, 0]);
  addLightPanel(4.0, 10, 0x9d4edd, 3.6, [-9, -4, 7], [0, 0, 0]);
  // Cool cyan-blue right rim bars
  addLightPanel(5.0, 15, 0x38bdf8, 4.6, [12, 2.5, 5], [0, 0, 0]);
  addLightPanel(3.5, 8, 0x7dd3fc, 3.2, [9, 6, 4], [0, 0, 0]);
  // Soft crimson under-fill
  addLightPanel(14, 3.5, 0xff2a54, 3.0, [0, -10, 6], [0, 0, 0]);
  // Specular floor bounce
  addLightPanel(20, 20, 0x161224, 0.6, [0, -12, 0], [0, 0, 0]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const rt = pmrem.fromScene(envScene, 0.032);
  pmrem.dispose();

  envScene.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });

  return rt;
}
