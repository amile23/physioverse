// PhysioVerse world renderer — cinematic medical look (dark ground, wet crimson tissue, rim glow, bloom, bokeh).
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { buildBoy, nostrilWorld, preloadBoy } from "./boy.js";

// Visual style follows learning depth: 0 Foundation = soft cartoon for kids, 1 Intermediate = semi-real, 2 Advanced = realistic.
let STYLE = 1, THEME = "dark";
const STY = () => [
  { wob: 0.35, veins: 0, bump: 0.22, clear: 0.35, rim: 0.7, hemi: 1.0, exp: 0.14, grain: 0.012, ca: 0.0006, oxy: 1.15 },
  { wob: 0.7, veins: 0.5, bump: 0.55, clear: 0.75, rim: 0.85, hemi: 0.5, exp: 0.05, grain: 0.022, ca: 0.0014, oxy: 1.0 },
  { wob: 1, veins: 1, bump: 1, clear: 1, rim: 1, hemi: 0.25, exp: 0, grain: 0.035, ca: 0.0022, oxy: 1.0 },
][STYLE];
const KID = {
  mucosa: { deep: "#e07487", mid: "#f6a5b1", light: "#ffd9de", vein: "#d8607a" },
  airway: { deep: "#d4687e", mid: "#f29aaa", light: "#ffd2da", vein: "#c95a74" },
  vessel: { deep: "#c9455c", mid: "#ee7384", light: "#ffb3bc", vein: "#b83a52" },
  skin: { deep: "#e0a081", mid: "#f6c39f", light: "#ffe0cc", vein: "#e0a081" },
  rbc: { deep: "#d8364d", mid: "#f45f6f", light: "#ffa0a8", vein: "#d8364d" },
  sac: { deep: "#efb4c4", mid: "#ffd6e0", light: "#fff2f5", vein: "#e8a0b4" },
};
const mixHex = (a, b, t) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const gauss = (x, w) => Math.exp(-(x * x) / (2 * w * w));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// ---------- deterministic noise ----------
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0; s ^= s >>> 13; return (s >>> 0) / 4294967296; }; }
function hash3(x, y, z, s) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1442695041) ^ Math.imul(s, 982451653);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296;
}
function noise3(x, y, z, s = 7) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const l = (a, b, t) => a + (b - a) * t;
  const c = (i, j, k) => hash3(xi + i, yi + j, zi + k, s);
  return l(l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v), l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1;
}
const fbm3 = (x, y, z, o = 3, s = 7) => { let a = 0, f = 1, amp = 0.5; for (let i = 0; i < o; i++) { a += amp * noise3(x * f, y * f, z * f, s + i); f *= 2.03; amp *= 0.5; } return a; };

// ---------- procedural tissue textures (tileable) ----------
const TEX_PRESETS = {
  mucosa: { deep: "#43060f", mid: "#a01f33", light: "#e8707f", vein: "#5a0a24", veins: 4, bump: 0.7, rough: [0.22, 0.5], seed: 3 },
  airway: { deep: "#3a050f", mid: "#931b30", light: "#d8606f", vein: "#520a22", veins: 5, bump: 0.7, rough: [0.2, 0.48], seed: 11 },
  vessel: { deep: "#2a0105", mid: "#8a0b1b", light: "#d93346", vein: "#1d0003", veins: 7, bump: 0.6, rough: [0.16, 0.4], seed: 21 },
  skin: { deep: "#5a2a22", mid: "#b77560", light: "#efbea0", vein: "#7a3a35", veins: 3, bump: 0.6, rough: [0.35, 0.6], seed: 31 },
  rbc: { deep: "#6a0614", mid: "#c41a30", light: "#ff5c66", vein: "#6a0614", veins: 0, bump: 0.18, rough: [0.26, 0.4], seed: 41 },
  sac: { deep: "#a74a5d", mid: "#e7a3b0", light: "#ffe2e6", vein: "#9b2238", veins: 6, bump: 0.5, rough: [0.1, 0.3], seed: 51 },
};
const texCache = new Map();
function hexRGB(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function makeTissue(key, size = 512) {
  const ck = key + ":" + STYLE;
  if (texCache.has(ck)) return texCache.get(ck);
  const B = TEX_PRESETS[key], K = KID[key] || B, st = STY(), t = STYLE === 0 ? 0 : STYLE === 1 ? 0.55 : 1;
  const P = { ...B, deep: mixHex(K.deep, B.deep, t), mid: mixHex(K.mid, B.mid, t), light: mixHex(K.light, B.light, t), vein: mixHex(K.vein, B.vein, t), veins: Math.round(B.veins * st.veins), bump: B.bump * st.bump, rough: STYLE === 0 ? [0.38, 0.55] : B.rough };
  const R = rng(P.seed), N = size;
  const lat = (freq, oct) => { const a = new Float32Array(freq * freq); for (let i = 0; i < a.length; i++) a[i] = hash3(i, oct, P.seed, 99); return a; };
  const H = new Float32Array(N * N);
  let amp = 0.55;
  for (let o = 0; o < (STYLE === 0 ? 4 : STYLE === 1 ? 5 : 6); o++) {
    const f = 4 << o, L = lat(f, o);
    for (let y = 0; y < N; y++) {
      const fy = (y / N) * f, iy = Math.floor(fy), ty = fy - iy, sy = ty * ty * (3 - 2 * ty), y0 = iy % f, y1 = (iy + 1) % f;
      for (let x = 0; x < N; x++) {
        const fx = (x / N) * f, ix = Math.floor(fx), tx = fx - ix, sx = tx * tx * (3 - 2 * tx), x0 = ix % f, x1 = (ix + 1) % f;
        const a = L[y0 * f + x0], b = L[y0 * f + x1], c = L[y1 * f + x0], d = L[y1 * f + x1];
        H[y * N + x] += amp * ((a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy);
      }
    }
    amp *= 0.5;
  }
  // cellular "cobblestone" for epithelium look
  const pts = []; for (let i = 0; i < 70; i++) pts.push([R() * N, R() * N]);
  // veins: branching random walks drawn on canvas, wrapped
  const vc = document.createElement("canvas"); vc.width = vc.height = N; const vx = vc.getContext("2d");
  vx.lineCap = "round"; vx.strokeStyle = "#fff";
  const walk = (x, y, ang, w, len, depth) => {
    for (let i = 0; i < len; i++) {
      const nx = x + Math.cos(ang) * 6, ny = y + Math.sin(ang) * 6;
      for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { vx.lineWidth = w; vx.globalAlpha = 0.85; vx.beginPath(); vx.moveTo(x + ox, y + oy); vx.lineTo(nx + ox, ny + oy); vx.stroke(); }
      x = nx; y = ny; ang += (R() - 0.5) * 0.5; w *= 0.985;
      if (depth < 3 && R() < 0.06) walk(x, y, ang + (R() < 0.5 ? 1 : -1) * (0.5 + R() * 0.6), w * 0.7, len * 0.6 | 0, depth + 1);
    }
  };
  for (let i = 0; i < P.veins; i++) walk(R() * N, R() * N, R() * 6.28, 0.9 + R() * 1.6, 40 + R() * 50 | 0, 0);
  vx.filter = "blur(1.2px)"; vx.drawImage(vc, 0, 0); vx.filter = "none";
  const vd = vx.getImageData(0, 0, N, N).data;
  const deep = hexRGB(P.deep), mid = hexRGB(P.mid), light = hexRGB(P.light), vein = hexRGB(P.vein);
  const col = document.createElement("canvas"); col.width = col.height = N; const cx = col.getContext("2d"); const cd = cx.createImageData(N, N);
  const rgh = document.createElement("canvas"); rgh.width = rgh.height = N; const rx = rgh.getContext("2d"); const rd = rx.createImageData(N, N);
  const HH = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x; let h = H[i];
    let cell = 1e9; for (const p of pts) { let dx = Math.abs(x - p[0]); dx = Math.min(dx, N - dx); let dy = Math.abs(y - p[1]); dy = Math.min(dy, N - dy); cell = Math.min(cell, dx * dx + dy * dy); }
    const cl = Math.sqrt(cell) / (N * 0.09);
    const v = vd[i * 4] / 255;
    const hh = h * 0.85 + (1 - Math.min(1, cl)) * 0.1 + v * 0.22; HH[i] = hh;
    const m = smooth(0.25, 0.75, h);
    let r = deep[0] + (mid[0] - deep[0]) * m, g = deep[1] + (mid[1] - deep[1]) * m, b = deep[2] + (mid[2] - deep[2]) * m;
    const hi = smooth(0.55, 0.85, h + (1 - Math.min(1, cl)) * 0.12);
    r += (light[0] - r) * hi * 0.55; g += (light[1] - g) * hi * 0.55; b += (light[2] - b) * hi * 0.55;
    r += (vein[0] - r) * v * 0.45; g += (vein[1] - g) * v * 0.45; b += (vein[2] - b) * v * 0.45;
    cd.data[i * 4] = r; cd.data[i * 4 + 1] = g; cd.data[i * 4 + 2] = b; cd.data[i * 4 + 3] = 255;
    const ro = (P.rough[0] + (P.rough[1] - P.rough[0]) * (1 - h * 0.9 - v * 0.3)) * 255;
    rd.data[i * 4] = ro; rd.data[i * 4 + 1] = ro; rd.data[i * 4 + 2] = ro; rd.data[i * 4 + 3] = 255;
  }
  cx.putImageData(cd, 0, 0); rx.putImageData(rd, 0, 0);
  const nm = document.createElement("canvas"); nm.width = nm.height = N; const nx = nm.getContext("2d"); const nd = nx.createImageData(N, N);
  const s = P.bump * 3.2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const g = (xx, yy) => HH[((yy + N) % N) * N + ((xx + N) % N)];
    const dx = (g(x + 1, y) - g(x - 1, y)) * s, dy = (g(x, y + 1) - g(x, y - 1)) * s;
    const l = Math.hypot(dx, dy, 1), i = (y * N + x) * 4;
    nd.data[i] = (-dx / l * 0.5 + 0.5) * 255; nd.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; nd.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; nd.data[i + 3] = 255;
  }
  nx.putImageData(nd, 0, 0);
  const mk = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const out = { map: mk(col, true), normalMap: mk(nm, false), roughnessMap: mk(rgh, false) };
  texCache.set(ck, out);
  return out;
}

// Fresnel rim → reads as subsurface glow on wet tissue (the halo in the reference photos).
function withRim(mat, color, power = 2.5, strength = 0.6) {
  const rim = new THREE.Color(color).multiplyScalar(strength);
  mat.userData.rim = rim;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uRim = { value: rim }; sh.uniforms.uRimP = { value: power };
    sh.fragmentShader = "uniform vec3 uRim; uniform float uRimP;\n" + sh.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\n{ float fr = pow(1.0 - clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0), uRimP); totalEmissiveRadiance += uRim * fr; }");
  };
  mat.customProgramCacheKey = () => "rim" + power;
  return mat;
}
function tissueMat(key, { repeat = [3, 6], side = THREE.FrontSide, rim = "#ff5a6e", rimP = 2.6, rimS = 0.55, clear = 1, clearR = 0.16, sheen = 0.6, emissive = 0x000000, normalScale = 1.0, env = 1.0, color = "#ffffff" } = {}) {
  const T = makeTissue(key);
  const clone = (t) => { const c = t.clone(); c.repeat.set(repeat[0], repeat[1]); c.needsUpdate = true; return c; };
  const m = new THREE.MeshPhysicalMaterial({
    map: clone(T.map), normalMap: clone(T.normalMap), roughnessMap: clone(T.roughnessMap), roughness: 1, metalness: 0,
    normalScale: new THREE.Vector2(normalScale, normalScale), clearcoat: clear, clearcoatRoughness: clearR,
    clearcoatNormalMap: clone(T.normalMap), clearcoatNormalScale: new THREE.Vector2(0.2, 0.2),
    color: new THREE.Color(color), sheen, sheenRoughness: 0.45, sheenColor: new THREE.Color(STYLE === 0 ? "#ffe0e6" : "#ff8f9c"), side, emissive, envMapIntensity: env,
  });
  m.clearcoat *= STY().clear;
  return withRim(m, STYLE === 0 ? mixHex(rim, "#ffe4ea", 0.5) : rim, rimP, rimS * STY().rim);
}

// ---------- geometry helpers ----------
function alignedFrames(curve, segs, up = V3(0, 1, 0)) {
  // rotation-minimising frames, rotated so the first normal points to world "up" (consistent camera/hotspot angles)
  const fr = curve.computeFrenetFrames(segs, false);
  const T0 = fr.tangents[0], n0 = up.clone().addScaledVector(T0, -up.dot(T0));
  if (n0.lengthSq() < 1e-6) return fr;
  n0.normalize();
  const c = fr.normals[0].clone(); const ang = Math.atan2(c.clone().cross(n0).dot(T0), c.dot(n0));
  for (let i = 0; i <= segs; i++) { fr.normals[i].applyAxisAngle(fr.tangents[i], ang); fr.binormals[i].crossVectors(fr.tangents[i], fr.normals[i]).normalize(); }
  return fr;
}
function tubeGeo(curve, { segs = 360, radial = 56, radius, uRep = 1, vLen = 1, a0 = 0, a1 = Math.PI * 2 }) {
  const fr = alignedFrames(curve, segs);
  const pos = [], uv = [], idx = [], full = Math.abs(a1 - a0 - Math.PI * 2) < 1e-6;
  const P = new THREE.Vector3(), D = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; curve.getPointAt(t, P);
    const Nn = fr.normals[i], B = fr.binormals[i];
    for (let j = 0; j <= radial; j++) {
      const a = a0 + (j / radial) * (a1 - a0);
      D.copy(Nn).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a));
      const r = radius(t, full ? (j === radial ? 0 : a) : a, P, D);
      pos.push(P.x + D.x * r, P.y + D.y * r, P.z + D.z * r);
      uv.push((j / radial) * uRep, t * vLen);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = (i + 1) * (radial + 1) + j, c = b + 1, d = a + 1;
    idx.push(a, d, b, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  if (full) { const n = g.attributes.normal; for (let i = 0; i <= segs; i++) { const a = i * (radial + 1), b = a + radial; const x = (n.getX(a) + n.getX(b)) / 2, y = (n.getY(a) + n.getY(b)) / 2, z = (n.getZ(a) + n.getZ(b)) / 2; n.setXYZ(a, x, y, z); n.setXYZ(b, x, y, z); } }
  g.userData.frames = fr;
  return g;
}
// lub-dub pulse (illustrative ~70 bpm): 0..1, used to make vessels and blood flow feel alive
export function heartbeat(t) { const p = (t * 1.15) % 1; return Math.exp(-((p - 0.04) ** 2) / 0.0016) + 0.55 * Math.exp(-((p - 0.2) ** 2) / 0.0022); }
function rbcGeometry(R = 0.5) {
  // Evans–Fung biconcave profile: z = ±0.5·R·sqrt(1-p²)(c0 + c1p² + c2p⁴), with analytic normals (no pinched pole)
  const c0 = 0.207, c1 = 2.003, c2 = -1.123, K = 0.55, pts = [];
  const h = (p) => K * R * Math.sqrt(Math.max(0, 1 - p * p)) * (c0 + c1 * p * p + c2 * p ** 4);
  const n = 48;
  for (let i = 0; i <= n; i++) { const p = Math.sin((i / n) * Math.PI / 2); pts.push(new THREE.Vector2(p * R, h(p) + 0.0001)); }
  for (let i = n; i >= 0; i--) { const p = Math.sin((i / n) * Math.PI / 2); pts.push(new THREE.Vector2(p * R, -h(p) - 0.0001)); }
  const g = new THREE.LatheGeometry(pts, 64);
  const P = g.attributes.position, N = g.attributes.normal, e = 1e-3;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), rho = Math.hypot(x, z), p = Math.min(rho / R, 0.99995), sg = y >= 0 ? 1 : -1;
    const dh = (h(Math.min(p + e, 0.99999)) - h(Math.max(p - e, 0))) / (2 * e * R); // dz/drho
    const rx = rho > 1e-6 ? x / rho : 0, rz = rho > 1e-6 ? z / rho : 0;
    const v = new THREE.Vector3(-dh * rx * sg, sg, -dh * rz * sg).normalize(); N.setXYZ(i, v.x, v.y, v.z);
  }
  N.needsUpdate = true; return g;
}
function softDiscTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.55, "rgba(255,255,255,.55)"); g.addColorStop(0.8, "rgba(255,255,255,.18)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return t;
}
const DISC = { t: null };
function bokeh(count, spread, center, colors, sizeRange = [0.2, 1.2], seed = 5) {
  if (!DISC.t) DISC.t = softDiscTexture();
  const R = rng(seed), pos = new Float32Array(count * 3), col = new Float32Array(count * 3), sz = new Float32Array(count), ph = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = center.x + (R() - 0.5) * spread.x; pos[i * 3 + 1] = center.y + (R() - 0.5) * spread.y; pos[i * 3 + 2] = center.z + (R() - 0.5) * spread.z;
    const c = new THREE.Color(colors[(R() * colors.length) | 0]); col.set([c.r, c.g, c.b], i * 3);
    sz[i] = sizeRange[0] + R() ** 2 * (sizeRange[1] - sizeRange[0]); ph[i] = R() * 6.28;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setAttribute("size", new THREE.BufferAttribute(sz, 1)); g.setAttribute("phase", new THREE.BufferAttribute(ph, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { uTex: { value: DISC.t }, uTime: { value: 0 }, uScale: { value: 300 }, uDrift: { value: 1 } },
    vertexShader: `attribute float size; attribute float phase; attribute vec3 color; varying vec3 vC; varying float vA; uniform float uTime; uniform float uScale; uniform float uDrift;
      void main(){ vec3 p = position + uDrift*vec3(sin(uTime*0.21+phase)*0.35, cos(uTime*0.17+phase*1.3)*0.3, sin(uTime*0.13+phase*0.7)*0.35);
      vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv; float d = -mv.z;
      gl_PointSize = clamp(size*uScale/d, 1.0, 160.0); vC = color; vA = smoothstep(1.2, 4.0, d) * (0.35 + 0.65*smoothstep(40.0, 6.0, d)) * (0.65+0.35*sin(uTime*0.6+phase)); }`,
    fragmentShader: `uniform sampler2D uTex; varying vec3 vC; varying float vA; void main(){ vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(vC, t.a*vA*0.42); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.userData.isBokeh = true; return p;
}
function arrowMesh(color, len = 3, r = 0.09) {
  const shaft = new THREE.CylinderGeometry(r, r, len * 0.78, 16); shaft.translate(0, len * 0.39, 0);
  const head = new THREE.ConeGeometry(r * 3, len * 0.22, 20); head.translate(0, len * 0.89, 0);
  const g = mergeGeometries([shaft, head]);
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.6), transparent: true, opacity: 0.95, toneMapped: false });
  return new THREE.Mesh(g, m);
}
function textSprite(text, color = "#fff", scale = 1) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d");
  x.font = "600 64px Lexend, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = color; x.shadowColor = "rgba(0,0,0,.6)"; x.shadowBlur = 12; x.fillText(text, 128, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); s.scale.set(1.2 * scale, 0.6 * scale, 1); return s;
}

// ---------- character rig: Oksi, Ery, Kodi (player's models, 15 Dec 2026) ----------
// Each GLB carries 20 face shapes (01_Tenang … 20_Bicara_U) on the face mesh and 20 body clips (01_Melayang … 20_Merayakan_Misi).
// Face shapes blend smoothly; blink and talking visemes are layered on top; clips only move the character's own node (cosmetic).
const FACE = ["01_Tenang", "02_Senang", "03_Tertawa", "04_Antusias", "05_Penasaran", "06_Berpikir", "07_Fokus", "08_Percaya_Diri", "09_Kaget", "10_Kagum", "11_Bingung", "12_Khawatir", "13_Sedih", "14_Lega", "15_Mengantuk", "16_Kedip", "17_Mengedip_Sebelah", "18_Bicara_A", "19_Bicara_I", "20_Bicara_U"];
const CHAR_W = 1.82; // every character is normalised to the old Oksi width so zone scales stay valid
class CharRig {
  constructor(gltf, { width = CHAR_W } = {}) {
    const inner = gltf.scene; const box = new THREE.Box3().setFromObject(inner), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const k = width / Math.max(size.x, 1e-3); inner.scale.multiplyScalar(k); inner.position.sub(c.multiplyScalar(k));
    this.group = new THREE.Group(); this.group.add(inner); this.root = inner;
    this.faces = []; inner.traverse((o) => { if (o.isMesh && o.morphTargetInfluences && o.morphTargetInfluences.length >= 20) this.faces.push(o); });
    this.idx = {}; const dict = this.faces[0]?.morphTargetDictionary || {}; FACE.forEach((n, i) => (this.idx[n] = dict[n] ?? i));
    this.w = new Float32Array(20); this.target = new Float32Array(20); this.target[this.idx["01_Tenang"]] = 1;
    this.mixer = new THREE.AnimationMixer(inner); this.clips = {}; for (const cl of gltf.animations) this.clips[cl.name] = cl;
    this.blinkIn = 1.5 + Math.random() * 2; this.time = Math.random() * 10; this.talking = false; this.reduced = false;
    this.meshes = []; inner.traverse((o) => { if (o.isMesh) this.meshes.push(o); });
  }
  clone() { const g = { scene: this.root.clone(true), animations: Object.values(this.clips) }; g.scene.scale.set(1, 1, 1); g.scene.position.set(0, 0, 0); return new CharRig(g, { width: CHAR_W }); }
  face(name, amount = 1) { this.target.fill(0); const i = this.idx[name]; if (i != null) this.target[i] = amount; }
  play(name, loop = false) {
    const cl = this.clips[name]; if (!cl) return;
    const act = this.mixer.clipAction(cl); if (this.cur === act) return;
    act.reset(); act.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); act.clampWhenFinished = true;
    if (this.reduced) { act.time = loop ? 0 : cl.duration; act.paused = loop; }
    act.play(); if (this.cur) this.cur.crossFadeTo(act, 0.3, false); this.cur = act;
  }
  update(dt) {
    this.time += dt; this.mixer.update(this.reduced ? 0 : dt);
    for (let i = 0; i < 20; i++) this.w[i] += (this.target[i] - this.w[i]) * Math.min(1, dt * 8);
    const out = Array.from(this.w);
    // blink (not in reduced motion)
    this.blinkIn -= dt; if (this.blinkIn < 0 && !this.reduced) { const p = -this.blinkIn / 0.18; out[this.idx["16_Kedip"]] = Math.max(out[this.idx["16_Kedip"]], Math.sin(Math.min(1, p) * Math.PI)); if (p >= 1) this.blinkIn = 2.2 + Math.random() * 3.5; }
    // talking: cycle A / I / U visemes while a line is shown
    this.talkAmp = (this.talkAmp || 0) + ((this.talking && !this.reduced ? 1 : 0) - (this.talkAmp || 0)) * Math.min(1, dt * 10);
    if (this.talkAmp > 0.01) { const t = this.time * 9; const v = ["18_Bicara_A", "19_Bicara_I", "20_Bicara_U", "18_Bicara_A"][Math.floor(t) % 4]; out[this.idx[v]] = Math.max(out[this.idx[v]], (0.55 + 0.45 * Math.sin(t * 2.1)) * this.talkAmp); }
    for (const m of this.faces) for (let i = 0; i < 20; i++) m.morphTargetInfluences[i] = out[i];
  }
}
// map story expressions → body clip + face shape (Naskah cue names stay the same)
const EXPR2 = { neutral: ["01_Melayang", "01_Tenang", true], curious: ["05_Bertanya", "05_Penasaran"], delighted: ["07_Bersorak", "02_Senang"], focused: ["09_Mengamati", "07_Fokus"], surprised: ["06_Terkejut", "09_Kaget"], concerned: ["14_Cemas", "12_Khawatir"], talk: ["03_Bicara_Santai", "01_Tenang"], bound: ["16_Menghela_Lega", "14_Lega"], plasma: ["01_Melayang", "01_Tenang", true], transfer: ["19_Melihat_Ke_Atas", "10_Kagum"], recap: ["20_Merayakan_Misi", "03_Tertawa"], still: [null, "01_Tenang"], airflow: ["01_Melayang", "05_Penasaran", true], drift: ["01_Melayang", "01_Tenang", true], observe: ["09_Mengamati", "07_Fokus"], thinking: ["10_Berpikir", "06_Berpikir"] };
async function loadGLB(url) { const buf = await (await fetch(url)).arrayBuffer(); return new GLTFLoader().parseAsync(buf, ""); }

// ---------- Oxy ----------
const EXPR = { neutral: "OXY-A01_idle", curious: "OXY-A03_curious", delighted: "OXY-A04_delighted", focused: "OXY-A05_focused", surprised: "OXY-A06_surprised", concerned: "OXY-A07_concerned", talk: "OXY-A08_lip_sync_demo", bound: "OXY-A14_binding_pose", plasma: "OXY-A13_plasma_pose", transfer: "OXY-A12_transfer_pose", recap: "OXY-A15_ending_recap", still: "OXY-A16_reduced_motion", airflow: "OXY-A09_airflow_pose", drift: "OXY-A10_drift_pose", observe: "OXY-A11_observe_hold" };
const LOOPED = new Set(["neutral", "airflow", "drift", "plasma"]);
function oxyBodyMaterial() {
  // identity hue kept under red tissue light with a faint cyan fill + rim (character board: avoid washout)
  const m = new THREE.MeshPhysicalMaterial({ color: "#1f9ad8", emissive: "#0b4a6e", emissiveIntensity: 0.75, roughness: 0.5, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.3, specularIntensity: 0.55, sheen: 0, envMapIntensity: 0.35 });
  return withRim(m, "#62d2ff", 2.2, 0.5);
}
function fallbackOxy() {
  const g = new THREE.Group(), m = oxyBodyMaterial();
  for (const x of [-0.41, 0.41]) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), m); s.position.x = x; g.add(s); }
  const eyeM = new THREE.MeshPhysicalMaterial({ color: "#172B4D", roughness: 0.2, clearcoat: 1 });
  for (const x of [-0.41, 0.41]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 16), eyeM); e.scale.set(0.85, 1.3, 0.5); e.position.set(x, 0.05, 0.47); g.add(e); }
  return g;
}

// ---------- the World ----------
export class World {
  constructor(canvas) {
    this.canvas = canvas; this.quality = "med"; this.reduced = false; this.active = true;
    this.zone = null; this.mode = "adventure"; this.s = 0; this.sTarget = 0; this.travel = null;
    this.look = { yaw: 0, pitch: 0, ty: 0, tp: 0, dragging: false, dist: 0 };
    this.clock = new THREE.Clock(); this.time = 0; this.events = [];
  }
  async init(oxyUrl) {
    preloadBoy().catch(() => {}); // fetch the boy model early so Zone 0 is ready when the adventure starts
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: "high-performance" });
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.05, 1200);
    this.camPos = new THREE.Vector3(0, 0, 10); this.camLook = new THREE.Vector3();
    this.buildEnv();
    this.composer = new EffectComposer(r);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.55, 0.38, 0.85); this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.grade = new ShaderPass({
      uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 1.0 }, uCA: { value: 0.0022 }, uGrain: { value: 0.035 }, uTint: { value: new THREE.Color("#2a0a10") } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uVig, uCA, uGrain; uniform vec3 uTint; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
        void main(){ vec2 d = vUv-0.5; float r = length(d*vec2(1.25,1.0));
          vec3 c; c.r = texture2D(tDiffuse, vUv + d*uCA*r*4.0).r; c.g = texture2D(tDiffuse, vUv).g; c.b = texture2D(tDiffuse, vUv - d*uCA*r*4.0).b;
          float v = smoothstep(0.95, 0.25, r*uVig); c = mix(c*0.12 + uTint*0.25, c, v);
          c = mix(c, c*c*(3.0-2.0*c), 0.18);
          c += (h(vUv*vec2(1920.0,1080.0)+fract(uTime))-0.5)*uGrain;
          gl_FragColor = vec4(c,1.0); }`,
    });
    this.composer.addPass(this.grade);
    this.oxyRoot = new THREE.Group(); this.oxyVis = new THREE.Group(); this.oxyRoot.add(this.oxyVis);
    this.chars = {};
    const [ok, er, ko] = await Promise.allSettled([this.loadOxy(oxyUrl), loadGLB("assets/ery.gltf.json"), loadGLB("assets/kodi.gltf.json")]);
    if (ok.status !== "fulfilled") { console.warn("Oxy GLB fallback", ok.reason); this.oxyVis.add(fallbackOxy()); this.oxyFallback = true; }
    if (er.status === "fulfilled") this.chars.ery = new CharRig(er.value); if (ko.status === "fulfilled") this.chars.kodi = new CharRig(ko.value);
    this.resize(); addEventListener("resize", () => this.resize());
    this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
  }
  buildEnv() {
    // A small studio of soft boxes: warm key, pink fill, deep red floor. Gives wet specular highlights something to reflect.
    const es = new THREE.Scene();
    es.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: "#1a0508", side: THREE.BackSide })));
    const box = (c, w, h, p, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.copy(p); m.lookAt(0, 0, 0); es.add(m); };
    box("#fff3e8", 10, 6, V3(-8, 10, 6), 6); box("#ff6f86", 12, 4, V3(10, 2, -6), 2.5); box("#ffd2c2", 5, 5, V3(0, 4, 14), 2.0); box("#ff2a40", 20, 6, V3(0, -12, 0), 0.8); box("#9fdcff", 4, 8, V3(-12, 0, -8), 1.2);
    const pm = new THREE.PMREMGenerator(this.renderer);
    this.envMap = pm.fromScene(es, 0.03).texture; this.scene.environment = this.envMap; pm.dispose();
  }
  async loadOxy(url) {
    const gltf = await loadGLB(url);
    // keep the artist's materials and satin texture; add a soft cool rim so the blue reads under warm tissue light
    const bodyMats = new Set();
    gltf.scene.traverse((o) => { if (!o.isMesh) return; const n = o.material?.name || ""; if (n === "Oxygen blue") { if (!bodyMats.has(o.material)) { withRim(o.material, "#bfe8ff", 2.6, 0.28); o.material.envMapIntensity = 1.0; bodyMats.add(o.material); } } });
    const rig = new CharRig(gltf);
    // thin navy outline (inverted hull) on the two oxygen lobes only (PV-031; agreed: navy in 3D)
    const outline = new THREE.MeshBasicMaterial({ color: "#0B3A5C", side: THREE.BackSide, toneMapped: false });
    outline.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed += normalize(normal) * 0.03;"); };
    const hulls = []; rig.root.traverse((o) => { if (o.isMesh && bodyMats.has(o.material)) hulls.push(o); });
    for (const o of hulls) { const h = new THREE.Mesh(o.geometry, outline); h.name = "OUTLINE"; h.renderOrder = -1; o.add(h); }
    rig.group.rotation.y = -0.22; // the face sits on the lobe seam: turn a little more toward the camera than the old model
    this.oxyRig = rig; this.oxyModel = rig.group; this.oxyVis.add(rig.group);
    this.face = null; this.oxyMeshes = rig.meshes.slice(); this.mixer = rig.mixer; this.clips = rig.clips;
    this.setExpression("neutral");
  }
  setExpression(name, force = false) {
    this.expr = name;
    if (this.oxyRig) { const [clip, face, loop] = EXPR2[name] || EXPR2.neutral; this.oxyRig.reduced = this.reduced; this.oxyRig.face(face); if (clip) { if (force && this.oxyRig.cur?.getClip().name === clip) this.oxyRig.cur.reset().play(); else this.oxyRig.play(clip, !!loop); } else if (this.oxyRig.cur) { this.oxyRig.cur.fadeOut(0.3); this.oxyRig.cur = null; } return; }
    if (!this.mixer) return;
    const clip = this.clips[EXPR[name] || EXPR.neutral]; if (!clip) return;
    const act = this.mixer.clipAction(clip);
    if (this.curAct === act) { if (force) { act.reset(); act.play(); } return; }
    act.reset(); act.setLoop(LOOPED.has(name) ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); act.clampWhenFinished = true;
    if (this.reduced && name !== "neutral") act.time = clip.duration;
    act.play(); if (this.curAct) this.curAct.crossFadeTo(act, 0.25, false); this.curAct = act;
  }
  // script cue, e.g. "A03 + A08 saat bicara; A16 bila reduced motion" (Naskah 3Depth). A08 = talking (driven by speech),
  // A11 = observe hold under narration; A12/A14 transfer/binding poses only come from their validated events, never from a line.
  cue(spec) {
    const codes = String(spec).split(";")[0].match(/A\d\d/g) || [];
    if (!codes.length || !this.mixer) return;
    if (this.reduced) return this.setExpression("still");
    const main = codes.filter((c) => c !== "A08" && c !== "A11");
    const c = main[main.length - 1] || (codes.includes("A11") ? "A11" : "A01");
    if (c === "A12" || c === "A14" || this.expr === "bound") return;
    const name = { A01: "neutral", A02: "curious", A03: "curious", A04: "delighted", A05: "focused", A06: "surprised", A07: "concerned", A09: "airflow", A10: "drift", A11: "observe", A13: "plasma", A15: "recap", A16: "still" }[c] || Object.keys(EXPR).find((k) => EXPR[k].startsWith("OXY-" + c));
    if (name && name !== this.expr) this.setExpression(name, true);
  }
  setStyle(level) { this.style = Math.max(0, Math.min(2, level | 0)); }
  setTheme(t) { this.theme = t === "light" ? "light" : "dark"; THEME = this.theme; if (this.zone) this.applyTheme(); }
  applyTheme() {
    const z = this.zone; if (!z) return;
    const light = this.theme === "light", st = STY();
    const bg = light ? z.bgL || "#f6dde3" : z.bg || "#0b0204";
    this.scene.background = new THREE.Color(bg);
    if (z.fog) { z.fog.color.set(bg); z.fog.density = (z.fogD0 ??= z.fog.density) * (light ? 0.8 : 1); }
    this.scene.fog = z.fog || null;
    this.grade.uniforms.uTint.value.set(light ? "#fff3f6" : z.tint || "#2a0a10");
    this.grade.uniforms.uVig.value = light ? 0.62 : 1.0;
    this.grade.uniforms.uGrain.value = st.grain; this.grade.uniforms.uCA.value = st.ca;
    this.renderer.toneMapping = z.linear ? THREE.LinearToneMapping : THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = (z.exposure ?? 1.05) + st.exp + (light && !z.linear ? 0.1 : 0);
    if (z.linear) { this.grade.uniforms.uVig.value = light ? 0.45 : 0.8; this.grade.uniforms.uGrain.value = 0.01; }
    z.onTheme?.(light);
  }
  // ---- Oxy personality: blink, gaze, talking, reactions (cosmetic only; never moves the biological root) ----
  setTalking(on) { this.talking = !!on; }
  lookToward(nx, ny) { this.gazeT = { x: clamp(nx, -1, 1), y: clamp(ny, -1, 1) }; }
  react(kind) { if (this.reduced) { const ex = { tap: "delighted", celebrate: "delighted", think: "focused", wow: "surprised", oops: "concerned", wave: "curious" }[kind]; if (ex) this.setExpression(ex); return; } this.reaction = { kind, t: 0, dur: { tap: 0.9, celebrate: 1.6, think: 1.2, wow: 0.8, oops: 1.0, wave: 1.4 }[kind] || 1 }; const ex = { tap: "delighted", celebrate: "delighted", think: "focused", wow: "surprised", oops: "concerned", wave: "curious" }[kind]; if (ex) this.setExpression(ex, true); }
  hitOxy(cx, cy) {
    if (!this.oxyRoot.visible || !this.oxyMeshes?.length) return false;
    const r = this.canvas.getBoundingClientRect(); const v = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    const rc = new THREE.Raycaster(); rc.setFromCamera(v, this.camera); return rc.intersectObjects(this.oxyMeshes, false).length > 0;
  }
  oxyScreen() { const p = this.oxyRoot.position.clone().add(V3(0, 0.6 * this.oxyRoot.scale.x, 0)).project(this.camera); return { x: (p.x * 0.5 + 0.5) * this.canvas.clientWidth, y: (-p.y * 0.5 + 0.5) * this.canvas.clientHeight, vis: p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1 }; }
  faceBefore() { const f = this.face; if (!f) return; for (const e of f.eyes) if (e.userData.pre != null) e.scale.z = e.userData.pre; for (const g of f.gaze) if (g.userData.pre) g.position.copy(g.userData.pre); if (f.mouth && f.mouth.userData.pre) f.mouth.morphTargetInfluences.splice(0, 10, ...f.mouth.userData.pre); }
  faceAfter(dt) {
    const f = this.face; if (!f) return;
    // blink
    this.blinkIn = (this.blinkIn ?? 2) - dt; let b = 1;
    if (this.blinkIn < 0) { const p = -this.blinkIn / 0.16; b = 1 - Math.sin(Math.min(1, p) * Math.PI) * 0.92; if (p >= 1) this.blinkIn = 2 + Math.random() * 3.5; }
    if (this.reduced) b = 1;
    for (const e of f.eyes) { e.userData.pre = e.scale.z; e.scale.z *= b; }
    // gaze toward pointer / point of interest
    const gt = this.gazeT || { x: 0, y: 0 }; this.gz = this.gz || { x: 0, y: 0 }; this.gz.x += (gt.x - this.gz.x) * Math.min(1, dt * 6); this.gz.y += (gt.y - this.gz.y) * Math.min(1, dt * 6);
    for (const g of f.gaze) { g.userData.pre = g.position.clone(); if (!this.reduced) { g.position.x += this.gz.x * 0.03; g.position.z += this.gz.y * 0.022; } }
    // talking: cycle simple visemes while a line is shown
    if (f.mouth) {
      const w = f.mouth.morphTargetInfluences; f.mouth.userData.pre = w.slice(0, 10);
      this.talkAmp = (this.talkAmp || 0) + ((this.talking && !this.reduced ? 1 : 0) - (this.talkAmp || 0)) * Math.min(1, dt * 10);
      if (this.talkAmp > 0.01) { const t = this.time * 11; const vis = [5, 7, 6, 8, 9][Math.floor(t) % 5]; const open = (0.55 + 0.45 * Math.sin(t * 2.3)) * this.talkAmp; for (let i = 5; i < 10; i++) w[i] *= 1 - this.talkAmp; w[vis] = Math.max(w[vis], open); }
    }
  }
  setQuality(q) { this.quality = q; if (this.renderer) this.resize(); }
  setReduced(b) { this.reduced = b; }
  setActive(b) { this.active = b; if (b) this.clock.getDelta(); }
  resize() {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight;
    const pr = this.quality === "low" ? 1 : this.quality === "med" ? Math.min(devicePixelRatio, 1.5) : Math.min(devicePixelRatio, 2);
    this.renderer.setPixelRatio(pr); this.renderer.setSize(w, h, false); this.composer.setPixelRatio(pr); this.composer.setSize(w, h);
    this.bloom.enabled = this.quality !== "low";
    this.camera.aspect = w / h; this.camera.fov = w / h < 0.9 ? 62 : 48; this.camera.updateProjectionMatrix();
  }
  clearZone() {
    if (!this.zone) return;
    this.scene.remove(this.zone.group);
    this.zone.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) { for (const k of ["map", "normalMap", "roughnessMap", "clearcoatNormalMap", "emissiveMap"]) if (m[k] && !texCache.has(m[k])) m[k].dispose?.(); m.dispose(); } } });
    this.zone = null;
  }
  loadZone(id, { scenario = "healthy", mode = "adventure", s = 0 } = {}) {
    this.clearZone(); this.mode = mode;
    STYLE = this.style ?? 1; THEME = this.theme || "dark";
    const b = BUILDERS[id] || BUILDERS.Z07;
    const z = b(this, scenario); z.id = id; this.zone = z;
    this.scene.add(z.group); z.group.add(this.oxyRoot);
    this.applyTheme();
    this.bloom.strength = z.bloom ?? 0.5; this.bloom.threshold = z.bloomT ?? 0.85; this.bloom.radius = z.bloomR ?? 0.38;
    this.oxyRoot.visible = mode !== "atlas"; this.oxyRoot.scale.setScalar((z.oxyScale || 0.45) * STY().oxy);
    this.s = this.sTarget = s; this.look.ty = this.look.tp = this.look.yaw = this.look.pitch = 0; this.travel = null; this.bound = false;
    this.placeOxy(true); this.updateCamera(1, true);
    this.camera.position.copy(this.camPos); this.camera.lookAt(this.camLook);
    return z;
  }
  travelTo(s, dur = 3.2) {
    return new Promise((res) => {
      if (this.reduced || dur <= 0) { this.s = this.sTarget = s; this.placeOxy(true); this.updateCamera(1, true); res(); return; }
      this.travel = { from: this.s, to: s, t: 0, dur, res };
    });
  }
  placeOxy(snap) {
    const z = this.zone; if (!z) return;
    if (this.bound && z.boundPos) { this.oxyRoot.position.copy(z.boundPos(this.time)); }
    else this.oxyRoot.position.copy(z.oxyPos(this.s, this.time));
    // face the camera at a gentle three-quarter angle (cosmetic orientation)
    const toCam = this.camPos.clone().sub(this.oxyRoot.position); toCam.y *= 0.4;
    const target = this.oxyRoot.position.clone().add(toCam);
    const q0 = this.oxyRoot.quaternion.clone(); this.oxyRoot.lookAt(target); this.oxyRoot.rotateY(0.35);
    if (!snap) { const q1 = this.oxyRoot.quaternion.clone(); this.oxyRoot.quaternion.copy(q0).slerp(q1, 0.08); }
    if (!this.reduced) { this.oxyVis.position.y = Math.sin(this.time * 1.6) * 0.06; this.oxyVis.rotation.z = Math.sin(this.time * 0.9) * 0.05; } else { this.oxyVis.position.y = 0; this.oxyVis.rotation.z = 0; }
    this.oxyVis.rotation.y = 0; this.oxyVis.rotation.x = 0; this.oxyVis.scale.setScalar(1);
    const rc = this.reaction;
    if (rc && !this.reduced) {
      rc.t += this._dt || 1 / 60; const p = Math.min(1, rc.t / rc.dur), s1 = Math.sin(p * Math.PI);
      if (rc.kind === "tap") { this.oxyVis.position.y += s1 * 0.45; this.oxyVis.rotation.y = ease(p) * Math.PI * 2; }
      else if (rc.kind === "celebrate") { this.oxyVis.position.y += Math.abs(Math.sin(p * Math.PI * 2)) * 0.5; this.oxyVis.rotation.y = ease(p) * Math.PI * 2; this.oxyVis.scale.setScalar(1 + 0.08 * s1); }
      else if (rc.kind === "think") { this.oxyVis.rotation.z = 0.22 * s1; this.oxyVis.position.y += 0.08 * s1; }
      else if (rc.kind === "wow") { this.oxyVis.scale.setScalar(1 + 0.12 * s1); this.oxyVis.position.y += 0.2 * s1; }
      else if (rc.kind === "oops") { this.oxyVis.rotation.z = Math.sin(p * Math.PI * 4) * 0.12 * (1 - p); }
      else if (rc.kind === "wave") { this.oxyVis.rotation.z = Math.sin(p * Math.PI * 3) * 0.25 * (1 - p * 0.5); this.oxyVis.position.y += 0.12 * s1; }
      if (p >= 1) this.reaction = null;
    }
  }
  updateCamera(dt, snap) {
    const z = this.zone; if (!z) return;
    const L = this.look; const k = 1 - Math.exp(-dt * 6);
    if (!L.dragging) { const back = this.mode === "atlas" ? 0 : 1; L.ty += (0 - L.ty) * back * (1 - Math.exp(-dt * 1.2)); L.tp += (0 - L.tp) * back * (1 - Math.exp(-dt * 1.2)); }
    L.yaw += (L.ty - L.yaw) * k; L.pitch += (L.tp - L.pitch) * k;
    const rig = z.camera(this.s, this.time, this.shot);
    const off = rig.pos.clone().sub(rig.look);
    const lim = z.lookLimit || [0.7, 0.45];
    const yaw = clamp(L.yaw, -lim[0], lim[0]), pitch = clamp(L.pitch, -lim[1], lim[1]);
    const up = V3(0, 1, 0); off.applyAxisAngle(up, yaw);
    const side = off.clone().cross(up).normalize(); off.applyAxisAngle(side, pitch);
    off.multiplyScalar(1 + L.dist);
    const wantPos = rig.look.clone().add(off), wantLook = rig.look;
    const f = snap ? 1 : 1 - Math.exp(-dt * (rig.stiff || 3.2));
    this.camPos.lerp(wantPos, f); this.camLook.lerp(wantLook, f);
  }
  drag(dx, dy) { this.look.ty += dx * 0.005; this.look.tp += dy * 0.004; const lim = this.zone?.lookLimit || [0.7, 0.45]; this.look.ty = clamp(this.look.ty, -lim[0], lim[0]); this.look.tp = clamp(this.look.tp, -lim[1], lim[1]); }
  zoom(d) { this.look.dist = clamp(this.look.dist + d, -0.4, 0.8); }
  resetView() { this.look.ty = 0; this.look.tp = 0; this.look.dist = 0; } // "reset orientation" (doc §19)
  setShot(name) { this.shot = name; }
  reveal(kind, on = true) { this.zone?.reveal?.(kind, on); }
  setParams(p) { this.zone?.setParams?.(p); }
  playEvent(name) {
    // biological set pieces, positions owned by the zone model (not player-driven)
    const z = this.zone; if (!z) return Promise.resolve();
    if (name === "bind" && z.boundPos) { this.setExpression("bound"); return this.tweenTo(() => z.boundPos(this.time), 2.2).then(() => { this.bound = true; z.onBind?.(); }); }
    if (name === "transfer" && z.transferS != null) { this.setExpression("transfer"); return this.travelTo(z.transferS, 4.5); }
    return Promise.resolve();
  }
  tweenTo(getPos, dur) {
    return new Promise((res) => {
      if (this.reduced) { this.oxyRoot.position.copy(getPos()); res(); return; }
      const from = this.oxyRoot.position.clone(); this.events.push({ t: 0, dur, from, getPos, res });
    });
  }
  hotspotScreen() {
    const z = this.zone; if (!z || !z.hotspots) return [];
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight, out = [];
    const fwd = new THREE.Vector3(); this.camera.getWorldDirection(fwd);
    for (const hs of z.hotspots) {
      const p = hs.pos.clone(); const d = p.clone().sub(this.camera.position); const dist = d.length();
      const inFront = d.normalize().dot(fwd) > 0.2; p.project(this.camera);
      const vis = inFront && dist < (z.hsRange || 16) && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05;
      out.push({ id: hs.id, x: (p.x * 0.5 + 0.5) * w, y: (-p.y * 0.5 + 0.5) * h, vis, near: clamp(1 - dist / (z.hsRange || 16), 0, 1) });
    }
    return out;
  }
  labelScreen() {
    const z = this.zone; if (!z || !z.labels) return [];
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight, fwd = new THREE.Vector3(); this.camera.getWorldDirection(fwd);
    return z.labels.map((l) => { const P = l.pos(this.time); const d = P.clone().sub(this.camera.position); const p = P.clone().project(this.camera); return { text: l.text, x: (p.x * 0.5 + 0.5) * w, y: (-p.y * 0.5 + 0.5) * h, vis: d.normalize().dot(fwd) > 0.3 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1 }; });
  }
  loop() {
    requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.05); this._dt = dt;
    if (!this.active || !this.zone || document.hidden) return;
    this.time += this.reduced ? dt * 0.15 : dt;
    if (this.travel) {
      const tr = this.travel; tr.t += dt / tr.dur; const e = ease(Math.min(1, tr.t));
      this.s = tr.from + (tr.to - tr.from) * e;
      if (tr.t >= 1) { this.travel = null; this.s = tr.to; tr.res(); }
    }
    this.faceBefore();
    if (this.oxyRig) { this.oxyRig.reduced = this.reduced; this.oxyRig.talking = this.talking; this.oxyRig.update(dt); }
    else if (this.mixer) this.mixer.update(this.reduced ? 0 : dt);
    this.faceAfter(dt);
    this.zone.update?.(dt, this.time, this);
    if (this.events.length) {
      const ev = this.events[0]; ev.t += dt / ev.dur; const e = ease(Math.min(1, ev.t));
      this.oxyRoot.position.copy(ev.from).lerp(ev.getPos(), e);
      if (ev.t >= 1) { this.events.shift(); ev.res(); }
    } else this.placeOxy(false);
    this.updateCamera(dt, false);
    this.camera.position.copy(this.camPos); this.camera.lookAt(this.camLook);
    this.scene.traverse((o) => { if (o.userData.isBokeh) { o.material.uniforms.uTime.value = this.time; o.material.uniforms.uDrift.value = this.reduced ? 0 : 1; o.material.uniforms.uScale.value = this.renderer.domElement.height * 0.45; } });
    this.grade.uniforms.uTime.value = this.time;
    if (this.quality === "low") this.renderer.render(this.scene, this.camera); else this.composer.render();
    if (this.quality === "low") { /* grade skipped on low */ }
  }
}

// ---------- zone construction ----------
function tunnelZone(world, cfg) {
  const group = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(cfg.points, false, "centripetal");
  const len = curve.getLength();
  const radius = cfg.radius;
  const geo = tubeGeo(curve, { segs: cfg.segs || Math.min(900, Math.round(len * 11)), radial: Math.max(cfg.radial || 0, 96), radius, uRep: cfg.uRep || 5, vLen: len / (cfg.vScale || 2.4) });
  const wall = new THREE.Mesh(geo, tissueMat(cfg.tex || "mucosa", { side: THREE.BackSide, repeat: [1, 1], rim: cfg.rim || "#ff4d63", rimP: 3.2, rimS: cfg.rimS ?? 0.16, normalScale: cfg.normalScale ?? 1.1, color: cfg.wallTint || "#ffffff", sheen: cfg.sheen ?? 0.6, clear: cfg.clear ?? 1 }));
  group.add(wall);
  // living walls: the lumen gently widens and narrows with breathing; the wet sheen glows a touch on each inhale
  const breathU = { value: 0 }, rimBase = wall.material.userData.rim.clone(), prevOBC = wall.material.onBeforeCompile;
  wall.material.onBeforeCompile = (sh, r) => { prevOBC(sh, r); sh.uniforms.uBreath = breathU; sh.vertexShader = "uniform float uBreath;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed += normal * uBreath;"); };
  wall.material.customProgramCacheKey = () => "rimbreath3.2";
  const fr = geo.userData.frames, segs = fr.normals.length - 1;
  const frame = (t) => { const i = clamp(Math.round(t * segs), 0, segs); return { N: fr.normals[i], B: fr.binormals[i], T: fr.tangents[i] }; };
  const wallPoint = (t, a, k = 0.9) => { t = clamp(t, 0, 1); const P = curve.getPointAt(t); const { N, B } = frame(t); const D = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a)); return P.clone().add(D.multiplyScalar(radius(t, a, P, D) * k)); };
  // lights: endoscope head lamp travels with camera, warm glow ahead pulls the eye down the lumen
  const head = new THREE.PointLight(cfg.headColor || "#fff0e4", cfg.headI ?? 11, 20, 1.6); group.add(head);
  const ahead = new THREE.PointLight(cfg.glow || "#ff6a5a", cfg.glowI ?? 40, 28, 1.6); group.add(ahead);
  const rimL = new THREE.PointLight(cfg.rimLight || "#ffb3c2", cfg.rimI ?? 6, 8, 1.8); group.add(rimL);
  group.add(new THREE.HemisphereLight(STYLE === 0 ? "#ffd0d8" : "#8a2a38", STYLE === 0 ? "#7a3040" : "#140205", STY().hemi));
  const bok = bokeh(cfg.bokehN || Math.round(len * 4), V3(len * 0.9, 6, 6), curve.getPointAt(0.5), STYLE === 0 ? ["#86E3CE", "#FFDD94", "#CCABD8", "#FA897B", "#ffffff"] : cfg.bokehColors || ["#ffd6dc", "#ff8fa0", "#fff4ea"], STYLE === 0 ? [0.08, 0.34] : [0.04, 0.26], cfg.seed || 3);
  // keep bokeh inside the lumen by sampling along the path instead
  { const pa = bok.geometry.attributes.position; const R = rng(9); for (let i = 0; i < pa.count; i++) { const t = R(); const a = R() * 6.28; const p = curve.getPointAt(t); const { N, B } = frame(t); const rr = radius(t, a, p) * Math.sqrt(R()) * 0.85; p.addScaledVector(N, Math.cos(a) * rr).addScaledVector(B, Math.sin(a) * rr); pa.setXYZ(i, p.x, p.y, p.z); } pa.needsUpdate = true; }
  group.add(bok);
  const z = {
    group, curve, len, radius, frame, wallPoint, bg: cfg.fogColor || "#140205", bgL: "#f6d9e0", tint: cfg.tint,
    fog: new THREE.FogExp2(cfg.fogColor || "#140205", cfg.fogD ?? 0.055), exposure: cfg.exposure ?? 1.0, bloom: cfg.bloom ?? 0.32, bloomT: cfg.bloomT ?? 1.6, bloomR: 0.08,
    oxyScale: cfg.oxyScale || 0.42, lookLimit: [0.75, 0.45], hsRange: 14,
    oxyPos: (s, time) => { s = Math.max(s, ((cfg.camBack || 3.0) + 0.6) / len); const p = curve.getPointAt(clamp(s, 0, 1)); const { N, B } = frame(s); return p.addScaledVector(N, (cfg.oxyN ?? -0.15) + Math.sin(time * 0.7) * 0.05).addScaledVector(B, Math.cos(time * 0.5) * 0.06); },
    camera: (s) => {
      s = Math.max(s, ((cfg.camBack || 3.0) + 0.6) / len);
      const back = (cfg.camBack || 3.0) / len, fwd = 2.2 / len;
      const tc = clamp(s - back, 0, 1), P = curve.getPointAt(tc), { N } = frame(tc);
      const pos = P.addScaledVector(N, cfg.camUp ?? 0.55); const look = curve.getPointAt(clamp(s + fwd * 0.4, 0, 1)).addScaledVector(frame(s).N, -0.1);
      return { pos, look };
    },
    hotspots: [],
    update(dt, time, w) {
      head.position.copy(w.camPos).addScaledVector(frame(clamp(w.s, 0, 1)).N, 0.4);
      const sa = clamp(w.s + 9 / len, 0, 1); ahead.position.copy(curve.getPointAt(sa));
      rimL.position.copy(w.oxyRoot.position).addScaledVector(frame(w.s).T, 1.6).addScaledVector(frame(w.s).N, 0.8);
      const br = w.reduced ? 0 : Math.sin(time * 0.55), hb = w.reduced ? 0 : heartbeat(time);
      breathU.value = br * (cfg.breathAmp ?? 0.05); wall.material.userData.rim.copy(rimBase).multiplyScalar(1 + br * 0.18 + hb * 0.08);
      ahead.intensity = (cfg.glowI ?? 40) * (1 + hb * 0.12 + br * 0.08);
      cfg.update?.(dt, time, w, z);
    },
  };
  for (const [id, t, a] of cfg.hs || []) z.hotspots.push({ id, pos: wallPoint(t, a, 0.78) });
  return z;
}
const wob = (t, a, P, amp, f = 0.45) => amp * STY().wob * fbm3(P.x * f + Math.cos(a) * 1.3, P.y * f + Math.sin(a) * 1.3, P.z * f, 3, 17);

const BUILDERS = {
  HOME(world) {
    const group = new THREE.Group(), R = rng(61);
    const skyU = { uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uBot: { value: new THREE.Color() } };
    group.add(new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: "uniform vec3 uTop, uMid, uBot; varying vec3 vP; void main(){ float k = smoothstep(-0.55,0.6,vP.y*0.8 - vP.x*0.55); vec3 c = k < 0.5 ? mix(uBot, uMid, k*2.0) : mix(uMid, uTop, k*2.0-1.0); gl_FragColor = vec4(c,1.0); }" })));
    // soft alveolar bubbles and pastel molecules
    const bubM = new THREE.MeshPhysicalMaterial({ color: "#d7ecfb", roughness: 0.15, transparent: true, opacity: 0.55, clearcoat: 1, sheen: 1, sheenColor: new THREE.Color("#ffffff") });
    withRim(bubM, "#ffffff", 2.2, 0.5);
    const bubs = [];
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5 + R() * 1.3, 48, 32), bubM); m.position.set(-7 + R() * 16, -3 + R() * 6, -6 - R() * 6); m.userData.ph = R() * 6; group.add(m); bubs.push(m); }
    const pal = ["#D6DCE6", "#D6DCE6", "#1F9AD8", "#D6DCE6", "#D6DCE6"]; // N₂ light grey, O₂ blue (teaching colours, ~4:1)
    const pair = (r, d) => { const a = new THREE.SphereGeometry(r, 28, 18), b = new THREE.SphereGeometry(r, 28, 18); a.translate(-d, 0, 0); b.translate(d, 0, 0); return mergeGeometries([a, b]); };
    const mols = [];
    for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(pair(0.14, 0.11), withRim(new THREE.MeshPhysicalMaterial({ color: pal[i % pal.length], roughness: 0.35, clearcoat: 0.6 }), "#ffffff", 2.4, 0.3)); m.position.set(-6 + R() * 12, -2.6 + R() * 5.2, -1 - R() * 3); m.userData.ph = R() * 6; m.userData.sp = 0.2 + R() * 0.4; group.add(m); mols.push(m); }
    const rbc = new THREE.Mesh(rbcGeometry(0.55), tissueMat("rbc", { repeat: [1, 1], rim: "#FFC988", rimS: 0.6, sheen: 0.3 })); rbc.position.set(4.2, -1.6, -2.2); group.add(rbc);
    group.add(bokeh(120, V3(24, 12, 10), V3(0, 0, -4), ["#ffffff", "#86E3CE", "#FFDD94", "#CCABD8", "#FFC988"], [0.15, 0.7], 33));
    const key = new THREE.DirectionalLight("#fff4ea", 2.6); key.position.set(-4, 6, 8); group.add(key);
    const fill = new THREE.DirectionalLight("#cfe8ff", 1.2); fill.position.set(6, -2, 4); group.add(fill);
    const hemi = new THREE.HemisphereLight("#ffffff", "#b9c7e6", 0.9); group.add(hemi);
    return {
      group, bg: "#1A2230", bgL: "#F3F0F7", tint: "#121824", linear: true, exposure: 0.95, bloom: 0.25, bloomT: 1.2, oxyScale: 1.45, lookLimit: [0.9, 0.4], hsRange: 0,
      oxyPos: (s, t) => { const a = world.camera.aspect; return V3(a > 1.6 ? 1.9 : a > 1.1 ? 1.4 : 0.9, a > 1.1 ? -0.25 : -0.9, 0).add(V3(0, Math.sin(t * 1.2) * 0.12, 0)); },
      camera: () => ({ pos: V3(0, 0.3, 7.2), look: V3(0, 0, 0), stiff: 2 }),
      hotspots: [],
      onTheme(light) { skyU.uTop.value.set(light ? "#CFEDEE" : "#173039"); skyU.uMid.value.set(light ? "#EFE7F5" : "#241F36"); skyU.uBot.value.set(light ? "#FFF3DE" : "#2A2318"); bubM.color.set(light ? "#e3f3f6" : "#2a4a66"); bubM.opacity = light ? 0.55 : 0.35; hemi.intensity = light ? 0.9 : 0.5; },
      update(dt, time, w) {
        for (const b of bubs) b.position.y += Math.sin(time * 0.4 + b.userData.ph) * dt * 0.08;
        for (const m of mols) { m.rotation.y += dt * m.userData.sp; m.rotation.z += dt * m.userData.sp * 0.5; m.position.y += Math.sin(time * 0.7 + m.userData.ph) * dt * 0.12; }
        rbc.rotation.x += dt * 0.25; rbc.rotation.y += dt * 0.15;
      },
    };
  },

  Z00(world) {
    const group = new THREE.Group();
    const R = rng(4);
    // the boy: huge on screen because we are at "molecule scale" next to his nose (illustrative, not to scale)
    const S = 22, boy = buildBoy(STYLE);
    boy.rotation.set(0, -Math.PI / 2 + 0.4, 0); boy.scale.setScalar(S);
    const target = V3(16, 0.6, -1.2);
    boy.updateMatrixWorld(true);
    const n0 = nostrilWorld(boy); boy.position.copy(target).sub(n0); group.add(boy);
    boy.updateMatrixWorld(true);
    const nRest = nostrilWorld(boy), nNow = nRest.clone();
    const faceN = V3(0, 0, 1).applyEuler(boy.rotation), tmpV = V3(); // molecules stay on the air side of his face
    const bc = (y) => boy.position.clone().add(V3(0, y * S, 0));
    const path = new THREE.CatmullRomCurve3([V3(-12, -2.8, 1.2), V3(-4, -2.6, 1.0), V3(4, -2.4, 0.4), V3(11, -2.0, -0.4), V3(14.8, -1.2, -1.0), target.clone().add(V3(0.2, 0.2, 0))]);
    // morning sky (follows the light/dark theme)
    const skyU = { uTop: { value: new THREE.Color() }, uBot: { value: new THREE.Color() }, uSun: { value: new THREE.Color() } };
    const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: "uniform vec3 uTop, uBot, uSun; varying vec3 vP; void main(){ float w = pow(max(0.0, dot(vP, normalize(vec3(-0.6,0.45,0.4)))), 5.0); vec3 c = mix(uBot, uTop, smoothstep(-0.3,0.7,vP.y)); c += uSun*w; gl_FragColor = vec4(c,1.0); }" }));
    group.add(sky);
    const shaftTex = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 256; const x = c.getContext("2d"); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "rgba(255,226,180,.55)"); g.addColorStop(1, "rgba(255,226,180,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 256); const g2 = x.createLinearGradient(0, 0, 64, 0); g2.addColorStop(0, "rgba(0,0,0,1)"); g2.addColorStop(.5, "rgba(0,0,0,0)"); g2.addColorStop(1, "rgba(0,0,0,1)"); x.globalCompositeOperation = "destination-out"; x.fillStyle = g2; x.fillRect(0, 0, 64, 256); return new THREE.CanvasTexture(c); })();
    const shafts = [];
    for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4 + i * 1.5, 60), new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.set(-18 + i * 7, 14, -14 - i * 2); m.rotation.z = -0.55; group.add(m); shafts.push(m); }
    // gas mixture: N2, O2, CO2, Ar — instanced, glossy (pastel in kid mode)
    const sph = (r) => new THREE.SphereGeometry(r, 28, 18);
    const pair = (r, d) => { const a = sph(r), b = sph(r); a.translate(-d, 0, 0); b.translate(d, 0, 0); return mergeGeometries([a, b]); };
    const tri = () => { const a = sph(0.17), b = sph(0.14), c = sph(0.14); b.translate(-0.27, 0, 0); c.translate(0.27, 0, 0); return mergeGeometries([a, b, c]); };
    const gm = (c) => withRim(new THREE.MeshPhysicalMaterial({ color: c, roughness: STYLE === 0 ? 0.45 : 0.3, clearcoat: STYLE === 0 ? 0.4 : 1, clearcoatRoughness: 0.15, sheen: 0.5, sheenColor: new THREE.Color("#ffffff") }), "#ffe9d6", 2.4, 0.3);
    const kid = STYLE === 0;
    const kinds = [{ g: pair(0.15, 0.12), m: gm(kid ? "#D6DCE6" : "#aab4c4"), n: 120, lab: "N₂" }, { g: pair(0.14, 0.11), m: gm(kid ? "#1F9AD8" : "#4fb3e8"), n: 42, lab: "O₂" }, { g: tri(), m: gm(kid ? "#9D90AE" : "#7d6f8d"), n: 8, lab: "CO₂" }, { g: sph(0.13), m: gm(kid ? "#FFDD94" : "#d8c48a"), n: 5, lab: "Ar" }];
    const mols = [];
    for (const k of kinds) {
      const im = new THREE.InstancedMesh(k.g, k.m, k.n); group.add(im); const arr = [];
      for (let i = 0; i < k.n; i++) arr.push({ p: V3(-14 + R() * 30, -6 + R() * 7, -9 + R() * 8.2), r: V3(R() * 6, R() * 6, R() * 6), v: V3(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(0.6), ph: R() * 6 });
      mols.push({ im, arr, lab: k.lab });
    }
    // airflow streamlines converging on the nostril
    const lineTex = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 8; const x = c.getContext("2d"); for (let i = 0; i < 6; i++) { const g = x.createLinearGradient(i * 42, 0, i * 42 + 30, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,1)"); x.fillStyle = g; x.fillRect(i * 42, 0, 30, 8); } const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t; })();
    const flows = [];
    for (let i = 0; i < 9; i++) {
      const y0 = -5 + (i % 3) * 2 + R(), z0 = -3 + Math.floor(i / 3) * 2.5;
      const c = new THREE.CatmullRomCurve3([V3(-16, y0, z0 * 1.3), V3(-2, y0 * 0.8, z0), V3(9, y0 * 0.3 - 0.8, z0 * 0.4 - 0.8), target.clone().add(V3((R() - 0.5) * 0.5, (R() - 0.5) * 0.4, (R() - 0.5) * 0.5))]);
      const t = lineTex.clone(); t.repeat.set(6, 1); t.needsUpdate = true;
      const m = new THREE.Mesh(new THREE.TubeGeometry(c, 140, 0.025, 6), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(kid ? "#9fe8ff" : "#bfe9ff").multiplyScalar(1.3), transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      group.add(m); flows.push(m);
    }
    const bok = bokeh(220, V3(46, 22, 18), V3(0, 0, -3), kid ? ["#86E3CE", "#FFDD94", "#CCABD8", "#ffffff"] : ["#ffd8b0", "#ffffff", "#ffb7a0"], [0.15, 1.1], 8); group.add(bok);
    const key = new THREE.DirectionalLight("#fff3ea", 2.6); key.position.set(-30, 30, 25); group.add(key);
    const fill = new THREE.PointLight("#ffd9e0", 22, 90, 1.2); fill.position.set(-4, 2, 34); group.add(fill);
    const rimD = new THREE.DirectionalLight("#9fdcff", 1.4); rimD.position.set(30, 10, -30); group.add(rimD);
    const camL = new THREE.PointLight("#fff1e6", 8, 10, 1.5); group.add(camL);
    const hemi = new THREE.HemisphereLight("#8fa0c8", "#3a3040", 0.6); group.add(hemi);
    const dummy = new THREE.Object3D();
    let phase = 0, flowOn = 0;
    const z = {
      group, bg: "#0b111c", bgL: "#eaf2fb", tint: "#101826", fog: new THREE.FogExp2("#07030a", 0.0028), exposure: 1.12, bloom: 0.45, bloomT: 1.0, oxyScale: 0.62, lookLimit: [1.2, 0.5], hsRange: 40,
      oxyPos: (s, t) => path.getPointAt(clamp(s, 0, 1)).add(V3(0, Math.sin(t * 0.8) * 0.15, 0)).addScaledVector(nNow.clone().sub(nRest), THREE.MathUtils.smoothstep(s, 0.6, 1)),
      camera: (s, t, shot) => {
        const o = path.getPointAt(clamp(s, 0, 1));
        if (shot === "room") return { pos: bc(1.2).add(V3(-38, 4, 50)), look: bc(1.12).add(V3(-6, 0, 0)), stiff: 0.5 };
        if (shot === "air") return { pos: V3(-2, -1.2, 9), look: V3(6, -1, -1), stiff: 0.7 };
        if (shot === "oxy") return { pos: o.clone().add(V3(0.4, 0.3, 2.8)), look: o, stiff: 1.0 };
        if (shot === "diaphragm" || shot === "title") return { pos: bc(0.85).add(V3(-24, 2, 36)), look: bc(0.72).add(V3(-4, 0, 0)), stiff: 0.6 };
        return { pos: o.clone().add(V3(-3.2 - s * 2, -1.0 - s * 1.5, 6.4 + s * 5)), look: o.clone().add(V3(2.4 + s, 0.8 + s * 2.5, -0.5)) };
      },
      hotspots: [{ id: "H01", pos: V3(-5.5, -0.6, -0.4) }, { id: "H02", pos: V3(6, -0.4, -1.2) }, { id: "H03", pos: V3(10, -4.6, -0.6) }],
      labels: [],
      onTheme(light) {
        skyU.uTop.value.set(light ? "#cfe6fb" : "#14233a"); skyU.uBot.value.set(light ? "#FFF3DE" : "#0b111c"); skyU.uSun.value.set(light ? "#fff3d6" : "#ffb878");
        for (const m of shafts) m.material.opacity = light ? 0.32 : 0.2;
        hemi.intensity = light ? 1.1 : 0.6; hemi.color.set(light ? "#e6f2ff" : "#8fa0c8");
      },
      reveal(kind, on) { if (kind === "flow") flowOn = on ? 1 : 0; },
      update(dt, time, w) {
        phase = (Math.sin(time * 0.55) + 1) / 2; // illustrative inhalation phase (not real breathing time)
        camL.position.copy(w.camPos);
        const flowK = (w.travel ? 1 : 0.25) + flowOn;
        for (const f of flows) { f.material.map.offset.x -= dt * 0.35 * (0.4 + flowK); f.material.opacity += ((0.15 + flowOn * 0.35) - f.material.opacity) * 0.05; }
        boy.userData.animate(time, dt, phase, w.reduced, 0.22); boy.updateMatrixWorld(true); nNow.copy(nostrilWorld(boy)); // breathing, blinking, glancing
        for (const M of mols) {
          M.arr.forEach((m, i) => {
            if (!w.reduced) { m.p.addScaledVector(m.v, dt * 0.6); m.p.x += dt * 0.35 * flowK * (0.5 + phase); m.r.x += dt * 0.6; m.r.y += dt * 0.4; m.v.x += (R() - 0.5) * dt; m.v.y += (R() - 0.5) * dt; m.v.z += (R() - 0.5) * dt; m.v.clampLength(0, 0.8); }
            if (m.p.x > 15 || (tmpV.copy(m.p).sub(nRest).dot(faceN) < 4.5 && tmpV.length() > 2.2)) { m.p.x = -16 + R() * 3; } if (m.p.y > 1 || m.p.y < -7) m.v.y *= -1; if (m.p.z > -0.6 || m.p.z < -9) m.v.z *= -1;
            dummy.position.copy(m.p); dummy.rotation.set(m.r.x, m.r.y, m.r.z); dummy.updateMatrix(); M.im.setMatrixAt(i, dummy.matrix);
          });
          M.im.instanceMatrix.needsUpdate = true;
        }
      },
    };
    z.labels = mols.map((M) => ({ text: M.lab, pos: () => M.arr[2].p.clone().add(V3(0, 0.35, 0)) }));
    return z;
  },

  Z01(world) {
    const pts = [V3(0, 0, 0), V3(6, 0.8, -1), V3(13, 0.2, 0.8), V3(20, -0.6, 0), V3(27, 0, -1.2), V3(34, -0.8, -0.4), V3(40, -1.6, 0)];
    const con = (t, a) => { // conchae: three scroll ridges on the lateral wall
      let r = 0; for (const [c, w, d] of [[0.34, 0.08, 1.15], [0.52, 0.09, 1.3], [0.7, 0.07, 1.0]]) r += d * gauss(t - c, w) * Math.max(0, Math.cos(a - (Math.PI / 2 + (c - 0.5) * 1.6))) ** 1.5;
      return r;
    };
    const z = tunnelZone(world, {
      points: pts, tex: "mucosa", seed: 5, glow: "#ffc29a", rimLight: "#ffe0c8", wallTint: "#fff2ec", /* nasal cavity: warm, humid light */ fogColor: "#170306", fogD: 0.05, tint: "#30090f",
      radius: (t, a, P) => 2.7 + wob(t, a, P, 0.55) - con(t, a) - 0.6 * gauss(t - 0.04, 0.05) + 0.3 * Math.sin(a * 2) * gauss(t - 0.5, 0.3),
      hs: [["H01", 0.1, -0.6], ["H02", 0.36, Math.PI / 2], ["H03", 0.55, -2.2], ["H04", 0.96, 0.3]],
    });
    // vestibular hairs (coarse, only at the front)
    const R = rng(12), hairG = new THREE.CylinderGeometry(0.006, 0.028, 1, 6); hairG.translate(0, 0.5, 0);
    const hm = new THREE.MeshPhysicalMaterial({ color: "#3a1a14", roughness: 0.35, clearcoat: 0.6 });
    const hairs = new THREE.InstancedMesh(hairG, hm, 200), d = new THREE.Object3D();
    for (let i = 0; i < 200; i++) {
      const t = 0.01 + R() * 0.14, a = R() * 6.28; const p = z.wallPoint(t, a, 1.0); const c = z.curve.getPointAt(t);
      d.position.copy(p); d.lookAt(c); d.rotateX(Math.PI / 2 + (R() - 0.5) * 0.6); d.rotateZ((R() - 0.5) * 0.8);
      d.scale.set(1, 0.5 + R() * 0.9, 1); d.updateMatrix(); hairs.setMatrixAt(i, d.matrix);
    }
    z.group.add(hairs);
    // dust: some trapped on hairs / mucus, some carried (illustrative size)
    const dust = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.07, 1), new THREE.MeshPhysicalMaterial({ color: "#8a6a4a", roughness: 0.7 }), 60);
    for (let i = 0; i < 60; i++) { const t = R() * 0.5, a = R() * 6.28; d.position.copy(z.wallPoint(t, a, i < 40 ? 0.97 : 0.4 + R() * 0.4)); d.rotation.set(R() * 3, R() * 3, 0); d.scale.setScalar(0.6 + R()); d.updateMatrix(); dust.setMatrixAt(i, d.matrix); }
    z.group.add(dust);
    return z;
  },

  Z02(world) {
    const pts = [V3(0, 0, 0), V3(6, -0.4, 0.6), V3(11, -2.2, 0.4), V3(14, -6, 0), V3(15, -11, -0.6), V3(15.4, -17, -0.4), V3(15.8, -23, 0)];
    const z = tunnelZone(world, {
      points: pts, tex: "mucosa", seed: 7, glow: "#ffb48c", rimLight: "#ffd8b0", wallTint: "#fff0e6", /* pharynx: warm amber light from the mouth */ fogColor: "#160306", tint: "#2c0a14", camBack: 3.2,
      radius: (t, a, P) => 2.8 + wob(t, a, P, 0.5) + 1.1 * gauss(t - 0.4, 0.07) * Math.max(0, Math.cos(a)) + 0.9 * gauss(t - 0.82, 0.06) * Math.max(0, -Math.cos(a)),
      hs: [["H01", 0.1, 1.2], ["H02", 0.42, 0.1], ["H03", 0.66, 2.4], ["H04", 0.84, Math.PI]],
    });
    // mouth opening (anterior) as a lit orientation cue — not magic, just light from the oral cavity
    const mP = z.wallPoint(0.4, 0, 1.08); const ml = new THREE.PointLight("#ffc6a0", 45, 12, 1.6); ml.position.copy(mP); z.group.add(ml);
    const glowS = new THREE.Sprite(new THREE.SpriteMaterial({ map: DISC.t || (DISC.t = softDiscTexture()), color: "#ffb48c", transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); glowS.position.copy(mP); glowS.scale.setScalar(4); z.group.add(glowS);
    // oesophagus opening (posterior) — a shadowed pocket for observation only; Oxy never routes here
    const shTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(0,0,0,.95)"); g.addColorStop(0.6, "rgba(10,0,2,.7)"); g.addColorStop(1, "rgba(10,0,2,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
    const pocket = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
    const eP = z.wallPoint(0.83, Math.PI, 1.02), { N: eN } = z.frame(0.83); pocket.position.copy(eP); pocket.lookAt(eP.clone().addScaledVector(eN, 3)); z.group.add(pocket);
    return z;
  },

  Z03(world) {
    const pts = [V3(0, 0, 0), V3(5, -0.5, 0), V3(10, -0.9, 0.3), V3(16, -1, 0), V3(22, -0.8, -0.2), V3(28, -0.6, 0)];
    let foldOpen = 1;
    const z = tunnelZone(world, {
      points: pts, tex: "mucosa", seed: 9, glow: "#ffd2cc", rimLight: "#e2e4ff", wallTint: "#fbeff0", /* larynx: pearly, cooler light on the vocal folds */ fogColor: "#130205", tint: "#260812", camBack: 3.0, oxyN: 0,
      radius: (t, a, P) => 2.3 + wob(t, a, P, 0.4) + 0.6 * gauss(t - 0.45, 0.05) - 0.9 * gauss(t - 0.55, 0.03) * Math.abs(Math.sin(a)) ** 0.6,
      hs: [["H01", 0.16, -0.2], ["H02", 0.53, 0.0], ["H03", 0.55, Math.PI / 2 + 0.2], ["H04", 0.8, -2.2]],
    });
    // epiglottis — leaf-like flap on the anterior wall
    const ep = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), tissueMat("mucosa", { repeat: [1, 1], rim: "#ffb0b8", rimS: 0.6 }));
    ep.scale.set(1.3, 0.16, 0.95); const eP = z.wallPoint(0.14, 0, 0.72); ep.position.copy(eP); ep.lookAt(z.curve.getPointAt(0.25)); ep.rotateX(0.5); z.group.add(ep);
    // vocal folds: two pearly ridges forming the glottis
    const foldM = withRim(new THREE.MeshPhysicalMaterial({ color: "#d99a9c", roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.12, sheen: 0.4, sheenColor: new THREE.Color("#ffe0e0") }), "#ffb8c0", 2.6, 0.25);
    const folds = [];
    const c = z.curve.getPointAt(0.55), { N, B, T } = z.frame(0.55);
    for (const s of [-1, 1]) {
      const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 2.2, 12, 24), foldM); f.scale.set(0.7, 1, 1);
      const m = new THREE.Matrix4().makeBasis(B, N, T); f.quaternion.setFromRotationMatrix(m);
      f.userData.base = c.clone().addScaledVector(B, s * 1.05); f.userData.side = s; f.position.copy(f.userData.base); z.group.add(f); folds.push(f);
    }
    z.setParams = (p) => { if (p.glottis === "phonation") foldOpen = 0.12; else if (p.glottis === "swallow") foldOpen = 0; else foldOpen = 1; };
    const prev = z.update;
    z.update = (dt, time, w) => { prev(dt, time, w); for (const f of folds) { const target = f.userData.base.clone().addScaledVector(B, -f.userData.side * (1 - foldOpen) * 0.62); f.position.lerp(target, 0.08); if (foldOpen < 0.3 && foldOpen > 0 && !w.reduced) f.position.addScaledVector(B, Math.sin(time * 60) * 0.015); } };
    return z;
  },

  Z04(world) {
    const pts = [V3(0, 0, 0), V3(8, -0.3, 0.2), V3(16, -0.5, 0), V3(24, -0.4, -0.3), V3(32, -0.6, 0), V3(38, -0.8, 0.1)];
    const ringP = (t, len) => { const x = (t * len) / 1.15; const f = x - Math.floor(x); return smooth(0.0, 0.25, f) * (1 - smooth(0.55, 0.8, f)); };
    let len0 = 38.2;
    const z = tunnelZone(world, {
      points: pts, tex: "airway", seed: 13, glow: "#ffe2c8", glowI: 26, rimLight: "#fff0dc", wallTint: "#fff6ee", clear: 0.6, /* trachea: paler cartilage-supported wall, drier sheen */ fogColor: "#120205", tint: "#260812", fogD: 0.045, radial: 72,
      radius: (t, a, P) => { const post = Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < 0.75; return 2.4 + wob(t, a, P, 0.22) + (post ? -0.25 : 0.2 * ringP(t, len0)) - 0.4 * smooth(0.9, 1, t) * Math.abs(Math.sin(a)); },
      hs: [["H01", 0.14, 0.6], ["H02", 0.3, -1.2], ["H03", 0.47, Math.PI * 0.85], ["H04", 0.97, 0]],
    });
    len0 = z.len;
    // mucus film riding the wall towards the pharynx (cilia themselves are microscopic: shown only in the inset diagram)
    const R = rng(21), d = new THREE.Object3D();
    const mucus = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 20, 14), withRim(new THREE.MeshPhysicalMaterial({ color: "#e8d9b0", roughness: 0.05, transmission: 0.6, thickness: 0.3, transparent: true, opacity: 0.75, clearcoat: 1, clearcoatRoughness: 0.03 }), "#fff4d0", 2, 0.25), 60);
    const mu = []; for (let i = 0; i < 60; i++) mu.push({ t: R(), a: Math.PI + (R() - 0.5) * 3.4, s: 0.35 + R() * 0.7 });
    z.group.add(mucus);
    // reveal arrows (only after answer / skip)
    const airA = arrowMesh("#62c7ff", 3.2, 0.07), mucA = arrowMesh("#ffc24a", 2.4, 0.06); airA.visible = mucA.visible = false; z.group.add(airA, mucA);
    z.reveal = (kind, on) => { if (kind === "arrows") airA.visible = mucA.visible = on; };
    const prev = z.update;
    z.update = (dt, time, w) => {
      prev(dt, time, w);
      const near = clamp(w.s, 0, 1);
      mu.forEach((m, i) => { if (!w.reduced) m.t -= dt * 0.006; if (m.t < 0) m.t += 1; d.position.copy(z.wallPoint(m.t, m.a, 0.985)); d.lookAt(z.curve.getPointAt(m.t)); d.scale.set(m.s * 1.6, m.s * 0.9, m.s * 0.25); d.updateMatrix(); mucus.setMatrixAt(i, d.matrix); });
      mucus.instanceMatrix.needsUpdate = true;
      const P = z.curve.getPointAt(clamp(near + 0.02, 0, 1)), { T, N: Nn } = z.frame(near);
      airA.position.copy(P).addScaledVector(Nn, 0.7); airA.quaternion.setFromUnitVectors(V3(0, 1, 0), T);
      mucA.position.copy(z.wallPoint(clamp(near + 0.1, 0, 1), Math.PI, 0.7)); mucA.quaternion.setFromUnitVectors(V3(0, 1, 0), T.clone().negate());
    };
    return z;
  },

  Z05(world) {
    // trunk → carina → right main bronchus (followed) and left main bronchus (observed)
    const trunk = [V3(0, 0, 0), V3(7, -0.2, 0), V3(13, -0.4, 0)];
    const right = [V3(17, -1.4, 1.0), V3(24, -3.6, 3.6), V3(31, -5.6, 6.4), V3(38, -7, 9)];
    const left = [V3(13, -0.4, 0), V3(17, -0.6, -1.3), V3(25, -1.6, -5.2), V3(33, -2.4, -9)];
    const z = tunnelZone(world, {
      points: [...trunk, ...right], tex: "airway", seed: 15, glow: "#dfeaff", rimLight: "#cfe3ff", wallTint: "#f8f2f6", clear: 0.7, /* bronchi: cooler light deeper in the chest */ fogColor: "#120205", tint: "#260812", fogD: 0.05, headI: 7, glowI: 20, rimI: 3,
      radius: (t, a, P) => (t < 0.3 ? 2.4 : 2.4 - 0.7 * smooth(0.3, 0.6, t)) + wob(t, a, P, 0.25) + 0.55 * gauss(t - 0.33, 0.05) * Math.max(0, -Math.sin(a)) - 0.25 * smooth(0.85, 1, t),
      hs: [["H01", 0.3, -Math.PI / 2], ["H02", 0.44, 1.2], ["H03", 0.72, 2.5], ["H04", 0.93, -0.8]],
    });
    const lc = new THREE.CatmullRomCurve3(left, false, "centripetal");
    const lt = new THREE.Mesh(tubeGeo(lc, { segs: 160, radial: 48, radius: (t, a, P) => 2.0 - 0.4 * t + wob(t, a, P, 0.2), vLen: lc.getLength() / 4 }), tissueMat("airway", { side: THREE.BackSide, repeat: [1, 1] }));
    z.group.add(lt);
    // carina ridge
    const car = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), tissueMat("airway", { repeat: [1, 1], rim: "#ff9aa8", rimS: 0.7 }));
    car.scale.set(0.3, 1.4, 0.45); car.position.set(15.2, -0.9, -0.2); car.rotation.set(0.25, 0.4, 0.2); z.group.add(car);
    // lobar split further down the right bronchus
    const sp = z.curve.getPointAt(0.78); const sc = new THREE.CatmullRomCurve3([sp, sp.clone().add(V3(4, 2, 3)), sp.clone().add(V3(9, 3, 4))]);
    z.group.add(new THREE.Mesh(tubeGeo(sc, { segs: 80, radial: 40, radius: (t) => 1.1 - 0.3 * t, vLen: 3 }), tissueMat("airway", { side: THREE.BackSide, repeat: [1, 1] })));
    const glowL = new THREE.PointLight("#ff8070", 14, 20, 1.7); glowL.position.copy(lc.getPointAt(0.6)); z.group.add(glowL);
    return z;
  },

  Z06(world, scenario) {
    const narrow = scenario === "narrow" ? 0.62 : 1;
    const pts = [V3(0, 0, 0), V3(6, 0.5, 0.4), V3(12, 0.2, -0.3), V3(18, -0.4, 0.2), V3(24, -0.2, 0.6), V3(30, 0.3, 0)];
    const R = rng(33), pockets = []; for (let i = 0; i < 46; i++) pockets.push([0.62 + R() * 0.38, R() * 6.28, 0.25 + R() * 0.25]);
    const z = tunnelZone(world, {
      points: pts, tex: "airway", seed: 17, glow: "#f1dcff", rimLight: "#e6d6ff", wallTint: "#ffe9e4", sheen: 0.35, clear: 0.5, /* bronchioles: smooth-muscle wall, matte, no cartilage */ fogColor: "#140306", tint: "#2a0a14", camBack: 2.6, oxyScale: 0.36, fogD: 0.06, headI: 2.2, glowI: 18, rimI: 1.5, exposure: 0.95,
      radius: (t, a, P) => {
        let r = (1.75 - 0.45 * t) * (t > 0.2 && t < 0.6 ? 1 - (1 - narrow) * smooth(0.2, 0.3, t) * (1 - smooth(0.5, 0.6, t)) : 1) + wob(t, a, P, 0.16);
        r += 0.09 * Math.sin(a * 3 + t * 90); // smooth-muscle spiral bands (visible, no cartilage rings)
        for (const [pt, pa, pr] of pockets) { const da = Math.atan2(Math.sin(a - pa), Math.cos(a - pa)); r += pr * 1.3 * Math.exp(-((t - pt) ** 2) / 0.0004 - (da * da) / 0.05); }
        return r;
      },
      hs: [["H01", 0.32, 0.9], ["H02", 0.56, -1.3], ["H03", 0.76, 2.0], ["H04", 0.96, 0]],
    });
    return z;
  },

  Z07(world, scenario) {
    const group = new THREE.Group();
    const thick = scenario === "thick";
    const sacM = withRim(new THREE.MeshPhysicalMaterial({ color: "#fff2f4", roughness: 0.03, metalness: 0, transmission: world.quality === "low" ? 0 : 0.95, opacity: world.quality === "low" ? 0.45 : 1, transparent: world.quality === "low", thickness: thick ? 1.2 : 0.25, ior: 1.12, attenuationColor: new THREE.Color("#ffb6c0"), attenuationDistance: thick ? 3 : 24, clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.FrontSide, envMapIntensity: 1.1, iridescence: 0.2 }), "#ffd0d8", 2.8, thick ? 0.8 : 0.5);
    const sacs = [[V3(0, 0, 0), 3.2], [V3(-3.8, 2.4, -2.5), 2.2], [V3(3.9, 2.6, -3), 2.3], [V3(-3.2, -2.9, -2.4), 2.0], [V3(4.4, -2.6, -1.6), 2.1], [V3(0.2, 4.2, -4.4), 2.0]];
    const R = rng(77);
    for (const [c, r] of sacs) {
      const g = new THREE.SphereGeometry(r, 96, 64); const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)); const k = 1 + 0.05 * fbm3(v.x * 0.7 + c.x, v.y * 0.7, v.z * 0.7); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
      g.computeVertexNormals(); const m = new THREE.Mesh(g, sacM); m.position.copy(c); group.add(m);
    }
    // capillary mesh wrapped over the sacs (random walks on each sphere)
    const vesselM = tissueMat("vessel", { repeat: [1, 6], rim: "#ff3a4a", rimS: 0.6, clearR: 0.06 });
    const capGeos = [];
    for (const [c, r] of sacs) {
      const n = r > 3 ? 26 : 12;
      for (let k = 0; k < n; k++) {
        let dir = V3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(); let tang = V3(R() - 0.5, R() - 0.5, R() - 0.5).cross(dir).normalize(); const pts = [];
        for (let i = 0; i < 9; i++) { pts.push(c.clone().addScaledVector(dir, r * 1.025)); const ax = dir.clone().cross(tang).normalize(); dir.applyAxisAngle(ax, 0.22 + R() * 0.12).normalize(); tang.applyAxisAngle(dir, (R() - 0.5) * 1.0); }
        capGeos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.05 + R() * 0.05, 8));
      }
    }
    group.add(new THREE.Mesh(mergeGeometries(capGeos), vesselM));
    // the big capillary in the foreground, wall translucent, blood cells streaming through
    const cap = new THREE.CatmullRomCurve3([V3(-14, -8, 6), V3(-6, -4.4, 4.2), V3(-1, -3.3, 3.0), V3(3, -1, 3.4), V3(7, 3, 4), V3(11, 9, 3)]);
    const capWall = withRim(new THREE.MeshPhysicalMaterial({ color: "#ffc2c8", roughness: 0.06, transmission: world.quality === "low" ? 0 : 0.9, opacity: world.quality === "low" ? 0.4 : 1, transparent: world.quality === "low", thickness: 0.3, ior: 1.15, attenuationColor: new THREE.Color("#ff5a6a"), attenuationDistance: 6, clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.FrontSide, envMapIntensity: 1.0 }), "#ff8f9c", 2.4, 0.7);
    const capMesh = new THREE.Mesh(new THREE.TubeGeometry(cap, 200, 0.95, 40), capWall); group.add(capMesh);
    const rbcM = tissueMat("rbc", { repeat: [1, 1], rim: "#ffb0b6", rimP: 2.4, rimS: 0.55, clear: 0.7, clearR: 0.22, sheen: 0.9 }); rbcM.sheenColor.set(STYLE === 0 ? "#ffe0e6" : "#ff8a94");
    // single file with clear gaps between cells (about 2.5 cell diameters apart)
    const NR = 9, rbc = new THREE.InstancedMesh(rbcGeometry(0.6), rbcM, NR), cells = [];
    for (let i = 0; i < NR; i++) cells.push({ t: i / NR, ph: R() * 6, tilt: 0.25 + R() * 0.3 });
    let flowT = 0; const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), UP = V3(0, 1, 0);
    group.add(rbc);
    // gas molecules: O2 blue, CO2 grey-violet (teaching colours) — random motion always; net drift only after reveal
    const o2 = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#7cd4ff").multiplyScalar(1.4), toneMapped: false }), 70);
    const co2 = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#c9b6ea").multiplyScalar(1.2), toneMapped: false }), 40);
    const contact = V3(0.4, -2.2, 2.55); // where the sac meets the capillary
    const gas = (n, inSac) => Array.from({ length: n }, () => ({ p: inSac ? V3((R() - 0.5) * 4, (R() - 0.5) * 4, (R() - 0.5) * 4) : cap.getPointAt(0.3 + R() * 0.4).add(V3((R() - 0.5) * 0.8, (R() - 0.5) * 0.8, (R() - 0.5) * 0.8)), v: V3() }));
    const O = gas(70, true), C = gas(40, false); group.add(o2, co2);
    const arrO = arrowMesh("#7cd4ff", 1.8, 0.05), arrC = arrowMesh("#c9b6ea", 1.8, 0.05);
    arrO.position.copy(contact).add(V3(-0.6, 1.5, -0.6)); arrO.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(0.25, -1, 0.35).normalize());
    arrC.position.copy(contact).add(V3(0.8, -1.2, 0.8)); arrC.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(-0.25, 1, -0.35).normalize());
    arrO.visible = arrC.visible = false; group.add(arrO, arrC);
    const labO = textSprite("O₂", "#a9e4ff", 0.9), labC = textSprite("CO₂", "#e0d4f5", 0.9); labO.position.copy(arrO.position).add(V3(-0.7, 0.9, 0)); labC.position.copy(arrC.position).add(V3(0.9, -0.2, 0)); labO.visible = labC.visible = false; group.add(labO, labC);
    let netOn = false, rate = thick ? 0.5 : 1, gradO = 1;
    // lights: warm key upper-left, soft glow within the sac (scattered light), red under-light from blood
    const key = new THREE.DirectionalLight("#ffe6da", 2.6); key.position.set(-6, 9, 8); group.add(key);
    const inner = new THREE.PointLight("#ffb8a8", 7, 9, 1.5); inner.position.set(0.4, -0.8, -1.6); group.add(inner);
    const under = new THREE.PointLight("#ff2236", 55, 16, 1.5); under.position.set(-2, -6, 5); group.add(under);
    const back = new THREE.PointLight("#9fd8ff", 25, 20, 1.5); back.position.set(5, 5, -8); group.add(back);
    group.add(new THREE.HemisphereLight("#4a1a26", "#0a0204", 0.5));
    // blurred background vessels (depth)
    for (let i = 0; i < 7; i++) { const bc = new THREE.CatmullRomCurve3([V3(-30 + R() * 10, -15 + R() * 30, -22 - R() * 10), V3(-5 + R() * 10, -10 + R() * 20, -20 - R() * 12), V3(20 + R() * 10, -15 + R() * 30, -24 - R() * 10)]); group.add(new THREE.Mesh(new THREE.TubeGeometry(bc, 60, 0.8 + R() * 1.4, 16), new THREE.MeshStandardMaterial({ color: "#4a0a16", roughness: 0.5, emissive: "#2a0208" }))); }
    group.add(bokeh(260, V3(46, 30, 26), V3(0, 0, -6), ["#ff9fb0", "#ffd9e0", "#ff5a6e", "#a9dcff"], [0.2, 1.4], 14));
    const path = new THREE.CatmullRomCurve3([V3(-2.6, 3.6, 1.2), V3(-1.2, 1.4, 0.8), V3(0, 0.2, 0.6), V3(0.4, -1.0, 1.4), contact.clone().add(V3(0, 0.2, -0.3)), cap.getPointAt(0.45)]);
    const dummy = new THREE.Object3D();
    const u7 = (s) => (s <= 0.92 ? clamp(s, 0, 0.92) / 0.92 * 0.62 : 0.62 + clamp((s - 0.92) / 0.08, 0, 1) * 0.38);
    // Kodi (CO₂) — friendly, not a villain: waits in the capillary next to the membrane
    const kodi = world.chars?.kodi?.clone(); let kodiFrom = contact.clone().add(V3(0.9, 0.3, 0.9)), kodiTo = contact.clone().add(V3(0.7, 2.5, 0.5)), kodiP = kodiFrom.clone();
    if (kodi) { kodi.group.scale.setScalar(0.7); kodi.play("01_Melayang", true); group.add(kodi.group); }
    const z = {
      group, bg: "#0c0205", bgL: "#fbe7ee", tint: "#2a0612", fog: new THREE.FogExp2("#0c0205", 0.022), exposure: 1.05, bloom: 0.45, bloomT: 1.0, oxyScale: 1.0, lookLimit: [1.1, 0.6], hsRange: 40,
      transferS: 1,
      oxyPos: (s, t) => path.getPointAt(u7(s)).add(V3(0, Math.sin(t) * 0.08 * (s > 0.92 ? 0 : 1), 0)),
      camera: (s, t, shot) => {
        if (world.mode === "home") { const a = t * 0.05, nar = world.camera.aspect < 0.9; const lk = nar ? V3(0.4, -3.6, 0) : V3(-4.2, -0.4, 0); return { pos: V3(Math.sin(a) * 3 + 1.5 + lk.x * 0.6, 1.2 + Math.sin(a * 0.7) + lk.y * 0.4, (nar ? 15 : 13) + Math.cos(a) * 1.5), look: lk, stiff: 1 }; }
        const o = path.getPointAt(u7(s));
        const pull = s < 0.1 ? 1 : 0; return { pos: V3(o.x * 0.6 + 1.4, o.y * 0.5 + 1.0, 8.2 + pull * 3), look: V3(o.x * 0.75 + 0.3, o.y * 0.7 - 0.3, 0.6), stiff: 1.6 };
      },
      hotspots: [{ id: "H01", pos: V3(-2.6, 3.4, 1.6) }, { id: "H02", pos: V3(2.4, 1.6, 2.2) }, { id: "H03", pos: contact.clone().add(V3(0.4, 0.4, 0.3)) }, { id: "H04", pos: cap.getPointAt(0.68) }, { id: "H05", pos: V3(-2.2, -0.6, 2.4) }],
      reveal(kind, on) { if (kind === "diffusion") { netOn = on; arrO.visible = arrC.visible = labO.visible = labC.visible = on && gradO !== 0; if (on && gradO < 0) { arrO.rotateZ(Math.PI); } } },
      setParams(p) { if (p.rate != null) rate = p.rate; if (p.grad != null) gradO = p.grad; },
      onEnter() {},
      update(dt, time, w) {
        if (kodi) { kodi.reduced = w.reduced; const goal = netOn ? kodiTo : kodiFrom; kodiP.lerp(goal, Math.min(1, dt * (w.reduced ? 10 : 0.5))); kodi.group.position.copy(kodiP).add(V3(0, w.reduced ? 0 : Math.sin(time * 1.4) * 0.06, 0)); kodi.group.lookAt(w.camera.position.x, kodi.group.position.y, w.camera.position.z); kodi.face(netOn ? "04_Antusias" : "05_Penasaran"); kodi.update(dt); }
        const hb = heartbeat(time); if (!w.reduced) flowT += dt * 0.012 * (0.55 + 1.1 * hb);
        cells.forEach((c, i) => { const t = (c.t + flowT) % 1, p = cap.getPointAt(t), tg = cap.getTangentAt(t); dummy.position.copy(p);
          qA.setFromUnitVectors(UP, tg); qB.setFromAxisAngle(V3(1, 0, 0), Math.sin(time * 0.7 + c.ph) * c.tilt); dummy.quaternion.copy(qA).multiply(qB); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); rbc.setMatrixAt(i, dummy.matrix); });
        rbc.instanceMatrix.needsUpdate = true;
        const step = (arr, mesh, sign) => arr.forEach((m, i) => {
          if (!w.reduced) {
            m.v.add(V3(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(dt * 6)).multiplyScalar(0.96);
            if (netOn) { const toC = contact.clone().sub(m.p).normalize(); const k = 0.6 * rate * Math.sign(gradO || 0) * sign; if (sign > 0) m.v.addScaledVector(toC, dt * k * 3); else m.v.addScaledVector(toC, -dt * k * 3 * 0.8); }
            m.p.addScaledVector(m.v, dt);
          }
          const inSacD = m.p.length(); if (sign > 0 && inSacD > 3.0 && m.p.distanceTo(contact) > 1.2) m.p.multiplyScalar(2.9 / inSacD);
          if (sign > 0 && m.p.distanceTo(contact) < 0.4 && netOn) m.p.copy(V3((R() - 0.5) * 3, (R() - 0.5) * 3 + 1, (R() - 0.5) * 3));
          if (sign < 0 && m.p.length() < 1.2) m.p.copy(cap.getPointAt(0.3 + R() * 0.4));
          dummy.position.copy(m.p); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
        });
        step(O, o2, 1); step(C, co2, -1); o2.instanceMatrix.needsUpdate = co2.instanceMatrix.needsUpdate = true;
        if (!w.reduced) { const k = 1 + Math.sin(time * 1.2) * 0.012; group.children[0].scale.setScalar(k); capMesh.scale.set(1, 1, 1).multiplyScalar(1 + hb * 0.008); }
      },
    };
    return z;
  },

  Z08(world) {
    const group = new THREE.Group();
    const R = rng(88);
    const path = new THREE.CatmullRomCurve3([V3(-22, 0.6, 0), V3(-10, -0.2, 0.4), V3(0, 0, 0), V3(10, 0.4, -0.4), V3(22, -0.2, 0)]);
    const Ro = 2.5, Ri = 2.1, W = Math.PI * 0.4, A0 = Math.PI / 2 + W, A1 = Math.PI / 2 + Math.PI * 2 - W; // cut a window on the camera side
    const outer = new THREE.Mesh(tubeGeo(path, { segs: 260, radial: 64, a0: A0, a1: A1, radius: (t, a, P) => Ro + wob(t, a, P, 0.08, 0.8), uRep: 2, vLen: 10 }), tissueMat("vessel", { repeat: [1, 1], rim: "#ff3b4e", rimS: 0.85, rimP: 2.2, clearR: 0.05 }));
    const inner = new THREE.Mesh(tubeGeo(path, { segs: 260, radial: 64, a0: A0, a1: A1, radius: (t, a, P) => Ri + wob(t, a, P, 0.06, 0.8), uRep: 2, vLen: 10 }), tissueMat("vessel", { side: THREE.BackSide, repeat: [1, 1], rim: "#ff7a7a", rimS: 0.45, clearR: 0.05 }));
    const vessel = new THREE.Group(); group.add(vessel); vessel.add(outer, inner);
    // cut faces: layered wall (endothelium / basement / smooth layer) in warm gold, like the reference cross-section
    const layer = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 256; const x = c.getContext("2d"); const g = x.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, "#ff8a7a"); g.addColorStop(0.18, "#ffd27a"); g.addColorStop(0.55, "#e8892f"); g.addColorStop(0.8, "#b8342a"); g.addColorStop(1, "#7a0f18"); x.fillStyle = g; x.fillRect(0, 0, 64, 256); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,${200 + R() * 55 | 0},120,${R() * 0.5})`; x.fillRect(R() * 64, R() * 256, 1.5, 1.5); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 10); return t; })();
    const capM = new THREE.MeshPhysicalMaterial({ map: layer, emissiveMap: layer, emissive: new THREE.Color("#ff9a40"), emissiveIntensity: 0.55, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1, side: THREE.DoubleSide });
    for (const a of [A0, A1]) {
      const pos = [], uv = [], idx = [], fr = alignedFrames(path, 200);
      for (let i = 0; i <= 200; i++) { const P = path.getPointAt(i / 200), D = fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a)); const pi = P.clone().addScaledVector(D, Ri), po = P.clone().addScaledVector(D, Ro); pos.push(pi.x, pi.y, pi.z, po.x, po.y, po.z); uv.push(0, i / 20, 1, i / 20); if (i < 200) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      vessel.add(new THREE.Mesh(g, capM));
    }
    // plasma glow
    const plasma = new THREE.Mesh(new THREE.TubeGeometry(path, 120, Ri * 0.98, 24), new THREE.MeshBasicMaterial({ color: "#ff6a50", transparent: true, opacity: 0.025, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.BackSide }));
    group.add(plasma);
    // red blood cells
    // red blood cells: satin coral-red with a soft pink rim (like the reference photo), evenly spaced so each cell reads on its own
    const rbcOpts = { repeat: [1, 1], rim: "#ffb0b4", rimP: 2.6, rimS: 0.3, clear: 0.7, clearR: 0.22, sheen: 0.9 };
    const rbcM = tissueMat("rbc", rbcOpts); rbcM.sheenColor.set(STYLE === 0 ? "#ffe0e6" : "#ff8a92");
    const NR = 10, im = new THREE.InstancedMesh(rbcGeometry(0.85), rbcM, NR), cells = [];
    // back lane (away from the camera) so the flowing cells never pass through the host cell in front
    for (let i = 0; i < NR; i++) cells.push({ t: i / NR + (R() - 0.5) * 0.015, y: (R() - 0.5) * 0.7, z: -0.78, ph: R() * 6, tilt: 0.2 + R() * 0.25, spin: R() * 6 });
    group.add(im);
    // Ery — the host red blood cell, now the player's character model (biconcave disc + star badge); plain cell as fallback
    const eryRig = world.chars?.ery?.clone();
    const host = eryRig ? eryRig.group : new THREE.Mesh(rbcGeometry(0.85), tissueMat("rbc", rbcOpts)); if (!eryRig) host.material.sheenColor.set(STYLE === 0 ? "#ffe0e6" : "#ff8a92");
    if (eryRig) { host.scale.setScalar(1.3); eryRig.play("01_Melayang", true); eryRig.face("01_Tenang"); }
    group.add(host);
    const kodi = world.chars?.kodi?.clone(); let kodiT = 0; if (kodi) { kodi.group.scale.setScalar(0.62); kodi.play("01_Melayang", true); kodi.face("02_Senang"); group.add(kodi.group); }
    const hostS = { t: 0.42, ox: 0.93, oy: -0.5 };
    // small plasma solutes (illustrative)
    const sol = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd27a").multiplyScalar(1.2), toneMapped: false }), 90), sl = [];
    for (let i = 0; i < 90; i++) sl.push({ t: R(), ox: (R() - 0.5) * 3.4, oy: (R() - 0.5) * 3.2 }); group.add(sol);
    // alveolar side above (translucent sheet) where Oxy arrives from
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(60, 14, 60, 14), withRim(tissueMat("sac", { repeat: [8, 2], rim: "#ffb0bc", rimS: 0.3, side: THREE.DoubleSide }), "#ffb0bc", 2.6, 0.3));
    { const p = sheet.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.4 * fbm3(p.getX(i) * 0.2, p.getY(i) * 0.2, 0)); sheet.geometry.computeVertexNormals(); }
    sheet.rotation.x = -Math.PI / 2 + 0.35; sheet.position.set(0, 5.6, -4.5); group.add(sheet);
    // background: blurred vessels and bokeh
    for (let i = 0; i < 6; i++) { const bc = new THREE.CatmullRomCurve3([V3(-40, -12 + R() * 24, -18 - R() * 14), V3(0, -10 + R() * 20, -20 - R() * 10), V3(40, -12 + R() * 24, -18 - R() * 14)]); group.add(new THREE.Mesh(new THREE.TubeGeometry(bc, 60, 1 + R() * 2, 16), new THREE.MeshStandardMaterial({ color: "#5a0814", roughness: 0.4, emissive: "#2a0206" }))); }
    group.add(bokeh(300, V3(60, 30, 30), V3(0, 0, -8), ["#ff6a7a", "#ffb0b8", "#ffd9a0"], [0.2, 1.6], 22));
    const key = new THREE.DirectionalLight("#ffe2d4", 1.6); key.position.set(-8, 10, 10); group.add(key);
    const inL = new THREE.PointLight("#ffd6c8", 2.5, 8, 1.6); group.add(inL);
    const rimL = new THREE.PointLight("#ff2a40", 60, 22, 1.5); rimL.position.set(6, -6, -4); group.add(rimL);
    group.add(new THREE.HemisphereLight("#4a1420", "#080102", 0.5));
    const dummy = new THREE.Object3D();
    const cellPos = (c) => { const P = path.getPointAt(c.t % 1); return P.add(V3(0, c.oy * 0.8, c.ox * 0.7)); };
    const oxyPath = new THREE.CatmullRomCurve3([V3(-3, 4.2, -2.2), V3(-2.4, 2.4, -0.8), V3(-1.4, 0.8, 0.2), V3(0.2, 0.2, 0.6), V3(1.6, 0.6, 0.4)]);
    let bound = false;
    const z = {
      group, bg: "#0a0103", bgL: "#fde5ea", tint: "#2a040c", fog: new THREE.FogExp2("#0a0103", 0.02), exposure: 1.0, bloom: 0.45, bloomT: 1.0, oxyScale: 0.72, lookLimit: [1.0, 0.5], hsRange: 40,
      oxyPos: (s, t) => oxyPath.getPointAt(clamp(s, 0, 1)).add(V3(Math.sin(t * 1.3) * 0.1, Math.cos(t) * 0.06, 0)),
      boundPos: () => cellPos(hostS).add(V3(0, 0.62, 0.5)),
      onBind: () => { bound = true; },
      camera: (s) => { const o = bound ? cellPos(hostS) : oxyPath.getPointAt(clamp(s, 0, 1)); return { pos: V3(o.x * 0.7 - 1.0, 2.8, 7.6), look: V3(o.x * 0.8, 0.3, 0), stiff: 1.6 }; },
      hotspots: [{ id: "H01", pos: V3(-4, -0.8, 0.8) }, { id: "H02", pos: V3(3.5, -1.2, 1) }, { id: "H03", pos: V3(0.8, 1.2, 1.2) }, { id: "H04", pos: V3(8, 0.4, 1) }, { id: "H05", pos: V3(-7, 1.2, 0.6) }],
      reveal() {},
      update(dt, time, w) {
        const hb = heartbeat(time), sp = w.reduced ? 0 : dt * 0.009 * (0.5 + 1.2 * hb);
        if (!w.reduced) vessel.scale.set(1, 1 + hb * 0.012, 1 + hb * 0.012);
        cells.forEach((c, i) => { c.t += sp; const P = path.getPointAt(((c.t % 1) + 1) % 1); dummy.position.set(P.x, P.y + c.y, P.z + c.z);
          // concave face mostly toward the viewer, with a slow gentle tumble
          dummy.rotation.set(Math.PI / 2 + Math.sin(time * 0.5 + c.ph) * c.tilt, Math.sin(time * 0.37 + c.ph) * c.tilt, c.spin + time * 0.05); dummy.scale.setScalar(1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
        im.instanceMatrix.needsUpdate = true;
        if (bound) hostS.t += sp; if (hostS.t > 0.9) hostS.t = 0.3;
        host.position.copy(cellPos(hostS));
        if (eryRig) { host.lookAt(w.camera.position.x, host.position.y, w.camera.position.z); host.rotateZ(w.reduced ? 0 : Math.sin(time * 0.6) * 0.06); eryRig.reduced = w.reduced; eryRig.talking = !!w.eryTalking; eryRig.face(bound ? "02_Senang" : "01_Tenang"); eryRig.update(dt); }
        else { host.rotation.set(1.25 + Math.sin(time * 0.6) * 0.08, 0.15, Math.sin(time * 0.3) * 0.2); host.material.userData.rim.set(bound ? "#ff6a72" : "#ff4a5c").multiplyScalar(0.9); }
        if (kodi) { kodiT = w.reduced ? 0.5 : (kodiT + dt * 0.035) % 1; const a = cellPos({ t: 0.36, ox: 1.3, oy: 0.4 }), b = a.clone().add(V3(-1.6, 3.6, -1.6)); kodi.group.position.lerpVectors(a, b, kodiT); kodi.group.lookAt(w.camera.position.x, kodi.group.position.y, w.camera.position.z); kodi.reduced = w.reduced; kodi.update(dt); }
        sl.forEach((c, i) => { c.t += sp * 1.1; dummy.position.copy(cellPos(c)); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); sol.setMatrixAt(i, dummy.matrix); }); sol.instanceMatrix.needsUpdate = true;
        inL.position.copy(w.oxyRoot.position).add(V3(0, 0.6, 1.4));
      },
    };
    return z;
  },
};
export const ZONE_IDS = Object.keys(BUILDERS);
