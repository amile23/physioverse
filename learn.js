// ---------- Learning Mode (16 Des 2026) ----------
// A guided learning adventure built on the same world as the Adventure (quiz) mode:
// SD = the 2D body map with insets, SMP/SMA = the 3D zones with diagram insets. Text = learning.js (from the bilingual script),
// staging = learnmap.js. Narration plays per line (recorded file "L-<line id>.mp3" when present, otherwise browser voice).
// Progress is kept per level in S.learn[depth] and never mixed with Adventure progress.
import { LEARN } from "./learning.js";
import { STAGE, MAPPT, CHECKS, PRACTICE } from "./learnmap.js";
import { lvis, LVCSS } from "./lmvis.js";
import { diagram } from "./diagrams.js";

let C; // context from app.js
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LM = { i: 0, b: 0, line: 0, playing: false, auto: false, demo: {}, check: null, list: false, end: false, tok: 0 };
const SPK = { oxy: { id: "Oksi", en: "Oksi" }, narrator: { id: "Narator", en: "Narrator" }, kodi: { id: "Kodi", en: "Kodi" }, ery: { id: "Ery", en: "Ery" } };

export function initLearn(ctx) {
  C = ctx;
  const st = document.createElement("style"); st.textContent = LVCSS; document.head.append(st);
  addEventListener("keydown", (e) => {
    if (C.R.screen !== "learn" || e.target.closest("input,textarea,select") || $("#modal.on")) return;
    if (e.key === "ArrowRight") { e.preventDefault(); next(); } else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
    else if (e.key === " " || e.key === "k") { e.preventDefault(); togglePlay(); } else if (e.key === "Escape" && LM.list) { LM.list = false; paint(); }
  });
  return { openLearn, learnProgress, scenesFor, stopLearn, _paint: () => { if (C.R.screen === "learn") paint(); } };
}
const T = (o) => C.T(o), L = (id, en) => ({ id, en });
const lv = () => C.S.depth || "I";
export function scenesFor(d = lv()) { return LEARN[d] || []; }
const core = (d) => scenesFor(d).filter((s) => !s.opt);
const st = (d = lv()) => ((C.S.learn ||= {})[d] ||= { i: 0, b: 0, seen: {}, checks: {}, done: false });
export function learnProgress(d = lv()) { const s = st(d), cs = core(d); const n = cs.filter((x) => s.seen[x.code]).length; return { n, total: cs.length, started: n > 0 || s.i > 0 || s.b > 0, done: !!s.done, at: scenesFor(d)[s.i] }; }
const sc = () => scenesFor()[LM.i];
const stage = () => (STAGE[sc().code] || [])[LM.b] || {};

export function stopLearn() { LM.tok++; C.AU.stopVoice(); C.world?.setTalking?.(false); C.world?.setShot?.(null); }

async function openLearn({ fresh = false, at } = {}) {
  const s = st();
  if (fresh) { s.i = 0; s.b = 0; s.done = false; }
  LM.i = at ?? Math.min(s.i, scenesFor().length - 1); LM.b = at != null ? 0 : s.b; LM.line = 0; LM.check = null; LM.end = false; LM.list = false; LM.demo = {};
  const three = lv() !== "F" && !C.S.no3d;
  if (three && !C.world) { const w = await C.ensureWorld(true); if (w === undefined) return; }
  C.closeModal?.(); C.show("learn");
  if (three && C.world) { C.mountCanvas(null); C.world.setStyle(C.depthLevel()); C.world.setActive(true); C.world.setTalking(false); }
  LM.stagedKey = null; paint(); playBeat();
}

// ---------- navigation ----------
function save() { const s = st(); s.i = LM.i; s.b = LM.b; C.save(); }
function markSeen() { const s = st(); s.seen[sc().code] = 1; if (core(lv()).every((x) => s.seen[x.code])) s.done = true; C.save(); }
function next() {
  if (LM.check) return; if (LM.end) return;
  const beats = sc().beats;
  if (LM.b < beats.length - 1) { LM.b++; LM.line = 0; LM.demo = {}; save(); paint(); playBeat(); return; }
  markSeen();
  const chk = (CHECKS[lv()] || []).find((c) => c.after === sc().code);
  if (chk && !LM.checkShown) { LM.checkShown = true; stopLearn(); LM.check = { c: chk, pick: null, tries: 0 }; paint(); return; }
  LM.checkShown = false;
  const all = scenesFor(); let j = LM.i + 1;
  const coreLeft = all.slice(j).some((x) => !x.opt);
  if (!coreLeft && !sc().opt) { LM.end = true; stopLearn(); C.save(); paint(); return; }
  if (j >= all.length) { LM.end = true; stopLearn(); paint(); return; }
  LM.i = j; LM.b = 0; LM.line = 0; LM.demo = {}; save(); paint(); playBeat();
}
function prev() {
  if (LM.check) { LM.check = null; LM.checkShown = false; paint(); playBeat(); return; }
  if (LM.end) { LM.end = false; paint(); playBeat(); return; }
  if (LM.b > 0) LM.b--; else if (LM.i > 0) { LM.i--; LM.b = sc().beats.length - 1; } else return;
  LM.line = 0; LM.demo = {}; save(); paint(); playBeat();
}
function jump(i) { LM.i = i; LM.b = 0; LM.line = 0; LM.check = null; LM.checkShown = false; LM.end = false; LM.list = false; LM.demo = {}; save(); paint(); playBeat(); }

// ---------- narration ----------
function playBeat() {
  const tok = ++LM.tok; LM.line = 0; stage3D();
  if (C.S.voice === false || C.S.muteAll) { LM.playing = false; paintCaps(); if (LM.auto) setTimeout(() => tok === LM.tok && next(), readMs()); return; }
  speak(tok);
}
const readMs = () => Math.min(16000, 2500 + sc().beats[LM.b].lines.reduce((a, l) => a + T(l.t).length, 0) * 55);
function speak(tok) {
  const ln = sc().beats[LM.b].lines[LM.line]; if (!ln) return;
  LM.playing = true; paintCaps();
  C.AU.speak("L-" + ln.id, T(ln.t), ln.sp === "kodi" ? "ery" : ln.sp, {
    onStart: () => { if (tok !== LM.tok) return; if (ln.sp === "oxy") { C.world?.setTalking?.(true); C.world?.setExpression?.("talk"); } },
    onEnd: () => {
      if (tok !== LM.tok) return; C.world?.setTalking?.(false);
      if (LM.line < sc().beats[LM.b].lines.length - 1) { LM.line++; setTimeout(() => tok === LM.tok && speak(tok), 350); return; }
      LM.playing = false; paintCaps(); C.world?.setExpression?.("curious");
      if (LM.auto) setTimeout(() => tok === LM.tok && next(), 1400);
    },
  });
}
function togglePlay() { if (LM.playing) { LM.tok++; C.AU.stopVoice(); LM.playing = false; C.world?.setTalking?.(false); paintCaps(); } else { const tok = ++LM.tok; speak(tok); } }
function replay() { const tok = ++LM.tok; C.AU.stopVoice(); LM.line = 0; speak(tok); }

// ---------- 3D staging (SMP/SMA) ----------
function stage3D() {
  const w = C.world; if (lv() === "F" || !w || C.S.no3d) return;
  const g = stage(), key = g.shot ? "shot:" + g.shot : g.z || "Z00";
  try {
    if (g.shot) {
      if (LM.stagedKey?.startsWith("shot:") !== true || w.zone?.id !== "Z00") w.loadZone("Z00", { mode: "cinematic", s: 0.32 });
      w.setShot(g.shot); w.setExpression("curious");
    } else {
      w.setShot(null);
      if (w.zone?.id !== g.z || w.mode !== "adventure") { w.loadZone(g.z, { scenario: "healthy", s: g.s ?? 0.3 }); w.react?.("wave"); }
      else w.travelTo(g.s ?? 0.5, C.S.reduced ? 0 : 2.8);
      w.setExpression(sc().beats[LM.b].lines[0]?.sp === "oxy" ? "curious" : "focused");
    }
    C.AU.ambience(g.shot ? "Z00" : g.z);
  } catch (e) { console.warn(e); }
  LM.stagedKey = key;
}

// ---------- visuals ----------
function visual() {
  const g = stage(); if (!g.v) return "";
  const o = { ...g.o, ...LM.demo, animate: !C.S.reduced };
  if (g.v.startsWith("dg:")) {
    const k = g.v.slice(3);
    if (k === "diaphragm") return diagram(k, C.T, { ...o, phase: LM.demo.phase ?? g.o.phase });
    if (k === "membrane") return diagram(k, C.T, { ...o, T: LM.demo.T ?? 1 });
    return diagram(k, C.T, o);
  }
  return lvis(g.v, C.T, o);
}
function demoCtl() {
  const g = stage(), d = g.demo; if (!d) return "";
  const b = (k, v, t, on) => `<button class="btn sm ${on ? "pri" : ""}" data-dm="${k}" data-dv="${v}" aria-pressed="${!!on}">${T(t)}</button>`;
  const ph = LM.demo.phase ?? g.o.phase;
  if (d === "breath") return `<div class="lvctl" role="group" aria-label="${T(L("Demonstrasi", "Demonstration"))}">${b("phase", 1, L("Tarik napas", "Breathe in"), ph === 1)}${b("phase", 0, L("Embuskan", "Breathe out"), ph === 0)}</div>`;
  if (d === "narrow") return `<div class="lvctl">${b("run", LM.demo.run ? 0 : 1, LM.demo.run ? L("Hentikan aliran", "Stop the flow") : L("Jalankan aliran", "Run the flow"), LM.demo.run)}</div>`;
  if (d === "thick") return `<div class="lvctl">${b("T", 1, L("Dinding tipis", "Thin wall"), (LM.demo.T ?? 1) === 1)}${b("T", 2, L("Dinding lebih tebal", "Thicker wall"), LM.demo.T === 2)}</div><p class="dim lvnote">${T((LM.demo.T ?? 1) === 2 ? L("Dinding lebih tebal: jarak difusi bertambah, perpindahan O₂ relatif menurun (faktor lain tetap).", "Thicker wall: longer diffusion distance, relative O₂ transfer falls (other factors fixed).") : L("Dinding tipis: jarak difusi pendek.", "Thin wall: short diffusion distance."))}</p>`;
  if (d === "levels") return `<div class="lvctl">${[L("sel", "cell"), L("jaringan", "tissue"), L("organ", "organ"), L("sistem", "system")].map((t, i) => b("hl", i, t, (LM.demo.hl ?? -1) === i)).join("")}</div>`;
  const rng = (k, t, min, max, step, v) => `<label>${T(t)} <span>×${String(v).replace(".", C.S.lang === "en" ? "." : ",")}</span><input type="range" data-rg="${k}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
  const dv = { A: 1, T: 1, P: 1, ...g.o, ...LM.demo };
  if (d === "diffT") return `<div class="lvctl">${rng("T", L("Ketebalan membran", "Membrane thickness"), 0.5, 2, 0.5, dv.T)}</div>`;
  if (d === "diffP") return `<div class="lvctl">${rng("P", L("Gradien tekanan parsial", "Partial pressure gradient"), 0, 2, 0.5, dv.P)}</div>`;
  if (d === "diffAll") return `<div class="lvctl">${rng("A", L("Luas", "Area"), 0.25, 1.5, 0.25, dv.A)}${rng("T", L("Ketebalan", "Thickness"), 0.5, 2, 0.5, dv.T)}${rng("P", L("Gradien", "Gradient"), 0, 2, 0.5, dv.P)}</div><div class="lvctl"><button class="btn sm" data-dreset>${T(L("Kembali ke acuan (×1)", "Back to reference (×1)"))}</button></div>`;
  if (d === "hb") { const cap = LM.demo.cap ?? 1, sat = LM.demo.sat ?? 1; return `<div class="lvctl" role="group" aria-label="${T(L("Kapasitas", "Capacity"))}">${b("cap", 1, L("Kapasitas 1,0", "Capacity 1.0"), cap === 1)}${b("cap", 0.5, L("Kapasitas 0,5", "Capacity 0.5"), cap === 0.5)}</div><div class="lvctl" role="group" aria-label="${T(L("Saturasi", "Saturation"))}">${b("sat", 1, L("Saturasi 100%", "Saturation 100%"), sat === 1)}${b("sat", 0.5, L("Saturasi 50%", "Saturation 50%"), sat === 0.5)}</div><p class="dim lvnote">${T(L("Kapasitas mengubah jumlah Hb; saturasi mengubah bagian situs yang terisi. Mengubah kapasitas tidak mengubah proporsi situs terisi.", "Capacity changes how much Hb there is; saturation changes the share of sites filled. Changing capacity doesn't change that share."))}</p>`; }
  return "";
}

// ---------- SD 2D map ----------
const MW = 1671, MH = 941, PATH = ["nose", "faring", "laring", "trakea", "bronkus", "bronkiolus", "alveolus"];
function mapStage() {
  const g = stage(), k = g.map, p = k && MAPPT[k];
  const pct = (pt) => `left:${(pt[0] / MW) * 100}%;top:${(pt[1] / MH) * 100}%`;
  const ox = p && k !== "path" ? p : MAPPT.nose;
  const line = PATH.map((n) => MAPPT[n].join(",")).join(" ");
  return `<div class="lmap" role="img" aria-label="${T(L("Peta tubuh", "Body map"))}${p ? " · " + T(L("sorot", "highlight")) : ""}"><div class="lmi">
    <img class="lmimg" src="assets/sd_map.jpg" alt="" draggable="false">
    <svg viewBox="0 0 ${MW} ${MH}" preserveAspectRatio="none" aria-hidden="true">${k === "path" ? `<polyline points="${line}" fill="none" stroke="#FAC172" stroke-width="14" stroke-linecap="round" stroke-dasharray="4 26" class="lmflow"/>` : ""}
      ${p && k !== "path" ? `<circle cx="${p[0]}" cy="${p[1]}" r="62" fill="none" stroke="#FAC172" stroke-width="10" class="lmring"/>` : ""}</svg>
    <span class="lmchar oksi" style="${pct(ox)}">${C.ART.oxy()}</span>
    ${g.kodi ? `<span class="lmchar kodi" style="${pct(k === "nose" ? MAPPT.faring : MAPPT.bronkiolus)}">${C.ART.kodi()}</span>` : ""}</div></div>`;
}

// ---------- paint ----------
const face = (sp) => sp === "oxy" ? `<span class="lmav oxy">${C.ART.oxy()}</span>` : sp === "kodi" ? `<span class="lmav">${C.ART.kodi()}</span>` : sp === "ery" ? `<span class="lmav">${C.ART.ery()}</span>` : `<span class="lmav nar">${C.ART.nar()}</span>`;
function capsHTML() {
  const ls = sc().beats[LM.b].lines;
  return ls.map((l, k) => `<p class="lmln ${k === LM.line && LM.playing ? "on" : ""}">${face(l.sp)}<span><b>${T(SPK[l.sp] || SPK.narrator)}</b>${C.esc(T(l.t))}</span></p>`).join("");
}
function paintCaps() { const c = $("#lmcaps"); if (c) c.innerHTML = capsHTML(); const p = $("#lmplay"); if (p) { p.innerHTML = C.I(LM.playing ? "pause" : "play", 20); p.setAttribute("aria-label", T(LM.playing ? L("Jeda narasi", "Pause narration") : L("Putar narasi", "Play narration"))); } }

function paint() {
  const all = scenesFor(), s = sc(), d = lv(), sd = d === "F", cs = core(d), pr = learnProgress(d);
  const idx = cs.indexOf(s), nCore = cs.length;
  const lvName = { F: "SD", I: "SMP", A: "SMA" }[d];
  const top = `<header class="lmtop glass">
    <button class="btn ico" data-lm="home" aria-label="${T(L("Kembali ke beranda", "Back to home"))}">${C.I("back")}</button>
    <div class="lmti"><span class="chip t">Learning Mode · ${lvName}</span><b>${C.esc(s.code)} · ${C.esc(T(s.title))}</b>
      <div class="lmprog" aria-label="${T(L("Progres", "Progress"))} ${pr.n}/${pr.total}"><i style="width:${(pr.n / pr.total) * 100}%"></i></div></div>
    <span class="lmcount hidem">${s.opt ? T(L("Kartu opsional", "Optional card")) : `${T(L("Adegan", "Scene"))} ${idx + 1}/${nCore}`} · ${T(L("Beat", "Beat"))} ${LM.b + 1}/${s.beats.length}</span>
    <button class="btn sm" data-lm="list" aria-expanded="${LM.list}">${C.I("map", 18)} <span class="hidem">${T(L("Daftar adegan", "Scene list"))}</span></button>
    ${C.langSeg()}<button class="btn ico" data-act="settings" aria-label="${T(C.UI.settings)}">${C.I("gear")}</button></header>`;
  const v = visual(), sw = T(s.screen);
  const inset = LM.end || LM.check ? "" : `<aside class="lmvis ${v ? "" : "empty"}" aria-label="${T(L("Visual materi", "Lesson visual"))}">${v}${demoCtl()}
    ${sw ? `<div class="lmscreen">${sw.split(/\s*[•;]\s*/).map((x) => `<span class="chip">${C.esc(x)}</span>`).join("")}</div>` : ""}</aside>`;
  const nar = LM.end || LM.check ? "" : `<section class="lmnar glass" aria-label="${T(L("Narasi", "Narration"))}">
    <div id="lmcaps" class="lmcaps" aria-live="polite">${capsHTML()}</div>
    <div class="lmctl">
      <button class="btn ico" data-lm="prev" aria-label="${T(L("Sebelumnya", "Previous"))}" ${LM.i === 0 && LM.b === 0 ? "disabled" : ""}>${C.I("back", 20)}</button>
      <button class="btn ico" id="lmplay" data-lm="play">${C.I(LM.playing ? "pause" : "play", 20)}</button>
      <button class="btn ico" data-lm="replay" aria-label="${T(L("Putar ulang", "Replay"))}">${C.I("reset", 20)}</button>
      <label class="lmauto"><input type="checkbox" data-lm="auto" ${LM.auto ? "checked" : ""}> ${T(L("Putar otomatis", "Autoplay"))}</label>
      <span style="flex:1"></span>
      ${PRACTICE(s) && !sd ? `<button class="btn sm ghost hidem" data-lm="practice">${C.I("target", 16)} ${T(L("Latih di Adventure", "Practise in Adventure"))}</button>` : ""}
      <button class="btn pri" data-lm="next">${T(LM.b < s.beats.length - 1 ? L("Lanjut", "Next") : L("Adegan berikutnya", "Next scene"))} ${C.I("arrow", 18)}</button>
    </div></section>`;
  const list = LM.list ? `<div class="lmlist glass" role="dialog" aria-label="${T(L("Daftar adegan", "Scene list"))}"><div class="lmlh"><h3>${T(L("Daftar adegan", "Scene list"))}</h3><button class="btn ico" data-lm="list" aria-label="${T(C.UI.close)}">✕</button></div>
    <ol>${all.map((x, i) => `<li class="${i === LM.i ? "cur" : ""} ${st().seen[x.code] ? "done" : ""}"><button data-jump="${i}"><span class="n">${st().seen[x.code] ? "✓" : x.opt ? "+" : core(d).indexOf(x) + 1}</span><span><b>${C.esc(T(x.title))}</b><small>${C.esc(x.code)}${x.opt ? " · " + T(L("opsional", "optional")) : ""}${x.zones.length ? " · " + x.zones.join("–") : ""}</small></span></button></li>`).join("")}</ol></div>` : "";
  const chk = LM.check ? checkHTML() : "", end = LM.end ? endHTML() : "";
  $("#learn").innerHTML = `${sd ? mapStage().replace('class="lmap"', `class="lmap ${v && !LM.end && !LM.check ? "" : "full"}"`) : ""}${top}<div class="lmbody ${sd ? "sd" : ""}">${inset}${chk}${end}</div>${nar}${list}`;
  $("#learn").className = `screen on lm lv${d}`;
  bind();
}
function checkHTML() {
  const { c, pick, tries } = LM.check, ok = pick === c.a;
  return `<div class="lmcheck card" role="group" aria-label="${T(L("Cek pemahaman", "Quick check"))}"><span class="chip y">${T(L("Cek pemahaman · tidak dinilai", "Quick check · not graded"))}</span><h3>${C.esc(T(c.q))}</h3>
    <div class="opts">${c.o.map((o, i) => `<button class="opt ${pick === i ? (ok ? "ok" : "no") : ""}" data-ck="${i}" ${pick != null && ok ? "disabled" : ""}><span class="k">${"ABC"[i]}</span>${C.esc(T(o))}</button>`).join("")}</div>
    ${pick != null ? `<div class="fb ${ok ? "ok" : "no"}" role="status"><b>${T(ok ? L("Tepat!", "That's right!") : L("Belum tepat.", "Not quite."))}</b> ${C.esc(T(c.why))}</div>` : ""}
    <div class="row spread">${pick != null && !ok ? `<button class="btn" data-lm="rewatch">${C.I("reset", 16)} ${T(L("Lihat lagi adegannya", "Watch the scene again"))}</button>` : `<button class="btn ghost" data-lm="skipchk">${T(L("Lewati", "Skip"))}</button>`}
      <button class="btn pri" data-lm="chkdone" ${pick == null ? "disabled" : ""}>${T(L("Lanjut", "Next"))} ${C.I("arrow", 18)}</button></div></div>`;
}
function endHTML() {
  const d = lv(), opts = scenesFor(d).filter((x) => x.opt);
  return `<div class="lmend card"><div class="row" style="gap:16px;align-items:center"><span class="lmbig">${C.ART.oxy()}</span><div><span class="chip t">Learning Mode</span><h2>${T(st().done ? L("Materi Napas Pertama selesai!", "First Breath lessons complete!") : L("Kamu sampai di akhir bab", "You reached the end of the chapter"))}</h2>${st().done ? "" : `<p class="dim">${T(L("Masih ada adegan yang belum kamu pelajari. Buka “Daftar adegan” untuk melihatnya.", "Some scenes are still unlearned. Open “Scene list” to see them."))} (${learnProgress().n}/${learnProgress().total})</p>`}
    <p class="muted">${T(d === "F" ? L("Kamu sudah mengikuti perjalanan udara bersama Oksi dan Kodi. Sekarang coba uji pemahamanmu di Adventure Mode.", "You followed the air's journey with Oxy and Kodi. Now test what you know in Adventure Mode.") : L("Kamu sudah mempelajari ventilasi, pertukaran gas, dan transportasi. Uji dan terapkan pemahamanmu di Adventure Mode.", "You've studied ventilation, gas exchange and transport. Test and apply it in Adventure Mode."))}</p></div></div>
    ${opts.length ? `<h3>${T(L("Kartu tambahan (opsional)", "Extra cards (optional)"))}</h3><div class="row">${opts.map((x) => `<button class="btn sm" data-jump="${scenesFor(d).indexOf(x)}">${C.esc(T(x.title))}</button>`).join("")}</div>` : ""}
    <div class="row" style="margin-top:14px"><button class="btn pri big" data-lm="adventure">${C.I("play", 20)} ${T(L("Coba Adventure Mode", "Try Adventure Mode"))}</button><button class="btn" data-lm="again">${T(L("Ulangi dari awal", "Start over"))}</button><button class="btn" data-lm="home">${T(L("Beranda", "Home"))}</button></div></div>`;
}
function bind() {
  const root = $("#learn"); C.bindCommon(root);
  $$("[data-lm]", root).forEach((b) => {
    const k = b.dataset.lm;
    const fn = { home: () => { stopLearn(); C.goHome(); }, list: () => { LM.list = !LM.list; paint(); }, prev, next, play: togglePlay, replay,
      practice: () => { stopLearn(); const z = PRACTICE(sc()); C.practice(z); },
      skipchk: () => { LM.check = null; next(); }, chkdone: () => { const c = LM.check; st().checks[c.c.after] = c.pick === c.c.a ? (c.tries ? "retry" : "ok") : "seen"; C.save(); LM.check = null; next(); },
      rewatch: () => { LM.check = null; LM.checkShown = false; LM.b = 0; paint(); playBeat(); },
      adventure: () => { stopLearn(); C.startAdventureMode(); }, again: () => { st().i = 0; st().b = 0; jump(0); } }[k];
    if (k === "auto") b.onchange = () => { LM.auto = b.checked; if (LM.auto && !LM.playing) playBeat(); };
    else if (fn) b.onclick = fn;
  });
  $$("[data-jump]", root).forEach((b) => (b.onclick = () => jump(+b.dataset.jump)));
  $$("[data-ck]", root).forEach((b) => (b.onclick = () => { const c = LM.check; if (c.pick != null && c.pick !== c.c.a) c.tries++; c.pick = +b.dataset.ck; paint(); }));
  $$("[data-dm]", root).forEach((b) => (b.onclick = () => { const v = b.dataset.dv; LM.demo[b.dataset.dm] = isNaN(+v) ? v : +v; repaintVis(); }));
  $$("[data-rg]", root).forEach((r) => (r.oninput = () => { LM.demo[r.dataset.rg] = +r.value; repaintVis(); }));
  const rs = $("[data-dreset]", root); if (rs) rs.onclick = () => { LM.demo = { A: 1, T: 1, P: 1 }; repaintVis(); };
}
function repaintVis() { const a = $("#learn .lmvis"); if (!a) return; const sw = $(".lmscreen", a)?.outerHTML || ""; a.innerHTML = visual() + demoCtl() + sw; bind(); }
