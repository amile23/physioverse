// The boy in Z00 uses the user's own "Stylized Boy" model (assets/boy.gltf.json, quantized geometry + webp textures).
// Model space: faces +Z, bottom of the shirt at y = 0, top of the hair ≈ 1.69.
// buildBoy() returns a group right away (so the zone can be placed); the model is attached when it has loaded.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const MODEL_URL = "./assets/boy.gltf.json";
const NECK = new THREE.Vector3(0, 0.56, -0.06); // head pivot (model space)
export const NOSTRIL_MODEL = new THREE.Vector3(0.035, 0.8, 0.45); // just under the nose tip, where the air goes in
let textP = null;
export function preloadBoy() { if (!textP) textP = fetch(MODEL_URL).then((r) => { if (!r.ok) throw new Error("boy " + r.status); return r.text(); }); return textP; }
// plain GLTFLoader, no WebAssembly decoder (the page's security policy can block WebAssembly)
async function parseBoy() { const l = new GLTFLoader(); return l.parseAsync(await preloadBoy(), "./assets/"); }

export function buildBoy(style = 1) {
  const boy = new THREE.Group(); boy.name = "boy";
  const body = new THREE.Group(), head = new THREE.Group(); head.position.copy(NECK); boy.add(body, head);
  boy.userData.head = head; boy.userData.nostrilLocal = NOSTRIL_MODEL.clone().sub(NECK);
  const parts = { eyes: [], brows: [], tufts: [] };
  let ready = false;
  parseBoy().then((g) => {
    const src = g.scene; src.updateMatrixWorld(true);
    const meshes = []; src.traverse((o) => { if (o.isMesh) meshes.push(o); });
    for (const m of meshes) {
      const n = m.name.toLowerCase().replace(/_/g, " ");
      m.castShadow = m.receiveShadow = false; m.frustumCulled = false;
      const mat = m.material;
      if (mat) {
        mat.envMapIntensity = style === 0 ? 0.9 : 1.05;
        if (mat.normalScale) mat.normalScale.multiplyScalar(style === 0 ? 0.45 : style === 1 ? 0.8 : 1); // softer skin texture for younger learners
        if (style === 0 && mat.color) mat.color.lerp(new THREE.Color("#fff3ec"), 0.06);
      }
      // move each part from the loaded scene into the body or the head pivot, keeping its model-space placement
      const toBody = /shirt|strap|neck/.test(n);
      m.matrixWorld.decompose(m.position, m.quaternion, m.scale); if (!toBody) m.position.sub(NECK);
      (toBody ? body : head).add(m);
      if (toBody) continue;
      if (/^eye|raised eyelid/.test(n)) parts.eyes.push(m);
      else if (/^brow/.test(n)) parts.brows.push({ m, y: m.position.y });
      else if (/quiff|crest|flick/.test(n)) parts.tufts.push(m);
    }
    boy.updateMatrixWorld(true);
    // blink pivots: squash each eye + lid toward the lower lid line
    for (const side of [-1, 1]) {
      const es = parts.eyes.filter((m) => { m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(m.matrix); return Math.sign(c.x) === side; });
      if (!es.length) continue;
      const box = new THREE.Box3(); es.forEach((m) => box.expandByObject(m));
      const piv = new THREE.Group(); piv.position.set((box.min.x + box.max.x) / 2, box.min.y + 0.012, (box.min.z + box.max.z) / 2);
      head.add(piv); head.updateMatrixWorld(true); es.forEach((m) => piv.attach(m)); parts[side < 0 ? "blinkR" : "blinkL"] = piv;
    }
    // hair tufts sway from their roots
    parts.tufts = parts.tufts.map((m) => { const b = new THREE.Box3().setFromObject(m), wb = b.getCenter(new THREE.Vector3()); wb.y = b.min.y; const piv = new THREE.Group(); piv.position.copy(head.worldToLocal(wb.clone())); head.add(piv); head.updateMatrixWorld(true); piv.attach(m); return piv; });
    ready = true;
  }).catch((e) => console.warn("boy model", e));

  let blinkIn = 1.5, lookT = 0; const look = { x: 0, y: 0 }, goal = { x: 0, y: 0 };
  boy.userData.animate = (time, dt, breath = 0.5, reduced = false, amp = 1) => {
    if (!ready || reduced) return;
    const b = breath;
    body.scale.set(1 + b * 0.018, 1 + b * 0.025, 1 + b * 0.035);
    head.position.y = NECK.y + b * 0.012 * amp;
    lookT -= dt; if (lookT < 0) { lookT = 1.8 + Math.random() * 3; const g = Math.random() < 0.5 ? { x: -0.4, y: -0.05 } : { x: (Math.random() - 0.5) * 0.6, y: (Math.random() - 0.5) * 0.25 }; goal.x = g.x; goal.y = g.y; }
    look.x += (goal.x - look.x) * Math.min(1, dt * 2); look.y += (goal.y - look.y) * Math.min(1, dt * 2);
    head.rotation.set((-look.y * 0.35 - b * 0.03) * amp, look.x * 0.3 * amp, Math.sin(time * 0.45) * 0.015 * amp);
    blinkIn -= dt; let k = 1; if (blinkIn < 0) { const p = -blinkIn / 0.16; k = 1 - Math.sin(Math.min(1, p) * Math.PI) * 0.9; if (p >= 1) blinkIn = 2.2 + Math.random() * 3; }
    if (parts.blinkR) parts.blinkR.scale.y = k; if (parts.blinkL) parts.blinkL.scale.y = k;
    const lift = Math.max(0, Math.sin(time * 0.31)) ** 6 * 0.012; parts.brows.forEach((o) => (o.m.position.y = o.y + lift));
    parts.tufts.forEach((p, i) => { p.rotation.z = Math.sin(time * 1.4 + i) * 0.03; p.rotation.x = Math.sin(time * 1.1 + i * 2) * 0.02; });
  };
  return boy;
}
// world-space position of the nostril for a built boy
export function nostrilWorld(boy) { return boy.userData.head.localToWorld(boy.userData.nostrilLocal.clone()); }
