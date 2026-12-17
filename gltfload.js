// Model loading: try the compact model first (meshopt-compressed geometry, about half the download),
// fall back to the original full model if the compact file or its decoder is unavailable.
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

export const compactUrl = (url) => url.replace(/\.gltf\.json$/, ".mo.gltf.json");
const get = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(url + " " + r.status); return r.arrayBuffer(); };

// returns { buf, compact } so a caller can start the download early and parse later
export async function fetchModel(url) {
  try { return { buf: await get(compactUrl(url)), compact: true, url }; }
  catch (e) { console.info("compact model unavailable, using full model:", url, e?.message || e); return { buf: await get(url), compact: false, url }; }
}

export async function parseModel(m, path = "") {
  if (m.compact) {
    try { await MeshoptDecoder.ready; const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder); return await l.parseAsync(m.buf, path); }
    catch (e) { console.info("compact model could not be decoded, using full model:", m.url, e?.message || e); return new GLTFLoader().parseAsync(await get(m.url), path); }
  }
  return new GLTFLoader().parseAsync(m.buf, path);
}

export const loadModel = async (url, path = "") => parseModel(await fetchModel(url), path);
