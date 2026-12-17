// Audio: ElevenLabs recordings when present (audio/<lang>/<id>.mp3 listed in audio/manifest.json),
// browser speech as fallback; generated background music per act; small UI sound effects.
export class AudioSys {
  constructor(getS) { this.S = getS; this.man = { voice: { id: [], en: [] }, music: [] }; this.cur = null; this.musicTrack = null; this.voiceToken = 0; }
  async init() {
    try { const r = await fetch("audio/manifest.json", { cache: "no-store" }); if (r.ok) { const m = await r.json(); this.man = { voice: m.voice || { id: [], en: [] }, music: m.music || [] }; } } catch {}
  }
  hasVoiceFiles(lang) { return (this.man.voice[lang] || []).length > 0; }
  ctx() {
    if (!this.ac) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext; this.ac = new AC();
        this.master = this.ac.createGain(); this.master.connect(this.ac.destination);
        this.musicBus = this.ac.createGain(); this.sfxBus = this.ac.createGain(); this.musicBus.connect(this.master); this.sfxBus.connect(this.master); this.ambBus = this.ac.createGain(); this.ambBus.gain.value = 0; this.ambBus.connect(this.master);
        // simple reverb for the generated score
        const len = this.ac.sampleRate * 2.6, ir = this.ac.createBuffer(2, len, this.ac.sampleRate);
        for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4); }
        this.verb = this.ac.createConvolver(); this.verb.buffer = ir; const vg = this.ac.createGain(); vg.gain.value = 0.45; this.verb.connect(vg).connect(this.musicBus);
      } catch { this.ac = null; }
    }
    return this.ac;
  }
  unlock() { const c = this.ctx(); if (c && c.state !== "running") c.resume().catch(() => {}); this.applyVolumes(); if (this.pendingTrack) { const t = this.pendingTrack; this.pendingTrack = null; this.music(t); } }
  // stop everything while the tab is hidden; resume on return (PV-058, PV-088)
  suspend() { try { this.ac?.suspend(); } catch {} if (this.fileMusic) { try { this.fileMusic.pause(); } catch {} } }
  resume() { try { if (this.ac && this.ac.state === "suspended") this.ac.resume(); } catch {} if (this.fileMusic && this.fileLevel() > 0) this.fileMusic.play().catch(() => {}); }
  applyVolumes() {
    const S = this.S(); if (!this.ac) return;
    const t = this.ac.currentTime;
    this.musicBus.gain.setTargetAtTime(S.music ? S.musicVol * 0.55 : 0, t, 0.3);
    // mixer (Master Revision Book PV-054): narration 85%, music 28%, ambience 22%, SFX 35% by default; "mute all" silences everything, captions stay
    this.master.gain.setTargetAtTime(S.muteAll ? 0 : 1, t, 0.05);
    this.sfxBus.gain.setTargetAtTime(S.sfx ? (S.sfxVol ?? 0.35) * 1.6 : 0, t, 0.05);
    this.ambBus.gain.setTargetAtTime(S.amb !== false ? (S.ambVol ?? 0.22) : 0, t, 0.4);
    if (this.cur) this.cur.volume = S.muteAll ? 0 : S.voiceVol;
    this.fileTarget();
  }
  // file music level: each song has its own mix level (the adventure backsound sits lower, under the narration), and dips while someone speaks
  fileLevel() { const S = this.S(); if (!S.music || S.muteAll) return 0; const g = { home: 0.55, adventure: 0.3 }[this.musicTrack] ?? 0.45; return Math.min(1, S.musicVol * g * (this.ducked ? 0.4 : 1)); }
  fileTarget() {
    const a = this.fileMusic; if (!a) return; clearInterval(this.volTimer);
    this.volTimer = setInterval(() => { if (this.fileMusic !== a) return clearInterval(this.volTimer); const goal = this.fileLevel(), d = goal - a.volume; if (Math.abs(d) < 0.01) { a.volume = goal; clearInterval(this.volTimer); } else a.volume = Math.max(0, Math.min(1, a.volume + Math.sign(d) * Math.min(Math.abs(d), 0.025))); }, 50);
  }
  // ---------- voice ----------
  stopVoice() { this.voiceToken++; try { speechSynthesis.cancel(); } catch {} if (this.cur) { try { this.cur.pause(); } catch {} this.cur = null; } this.duck(false); }
  speak(id, text, who, { onStart, onEnd } = {}) {
    const S = this.S(); this.stopVoice(); const tok = this.voiceToken;
    const done = () => { if (tok === this.voiceToken) { this.duck(false); onEnd?.(); } };
    if (!S.voice || S.muteAll || !text) { onEnd?.(); return; }
    const lang = S.lang;
    if (id && (this.man.voice[lang] || []).includes(id)) {
      const a = new Audio(`audio/${lang}/${id}.mp3`); a.volume = S.voiceVol; a.playbackRate = S.voiceRate || 1; this.cur = a;
      a.onplaying = () => { if (tok === this.voiceToken) { this.duck(true); onStart?.(); } }; a.onended = done; a.onerror = () => this.browserSpeak(text, who, lang, tok, onStart, done);
      a.play().catch(() => this.browserSpeak(text, who, lang, tok, onStart, done));
      return;
    }
    this.browserSpeak(text, who, lang, tok, onStart, done);
  }
  browserSpeak(text, who, lang, tok, onStart, done) {
    if (!("speechSynthesis" in window)) { done(); return; }
    try {
      const u = new SpeechSynthesisUtterance(text); u.lang = lang === "id" ? "id-ID" : "en-GB";
      const vs = speechSynthesis.getVoices().filter((v) => v.lang && v.lang.toLowerCase().startsWith(lang === "id" ? "id" : "en"));
      if (vs.length) u.voice = vs[who === "narrator" ? 0 : Math.min(vs.length - 1, 1)] || vs[0];
      u.pitch = who === "oxy" ? 1.55 : who === "ery" ? 1.2 : 0.95; u.rate = (who === "oxy" ? 1.05 : 0.95) * (this.S().voiceRate || 1); u.volume = this.S().voiceVol;
      u.onstart = () => { if (tok === this.voiceToken) { this.duck(true); onStart?.(); } }; u.onend = done; u.onerror = done;
      speechSynthesis.speak(u);
    } catch { done(); }
  }
  duck(on) { this.ducked = !!on; this.fileTarget(); if (!this.ac || !this.S().music) return; this.musicBus.gain.setTargetAtTime(on ? this.S().musicVol * 0.22 : this.S().musicVol * 0.55, this.ac.currentTime, 0.25); }
  // ---------- sound effects ----------
  // zone ambience: soft breathing air (airways), with a slow heartbeat near the blood (Z07–Z08); fades in/out
  ambience(zone) {
    const c = this.ctx(); if (!c) return; const t = c.currentTime;
    if (this.amb) { const o = this.amb; o.g.gain.setTargetAtTime(0, t, 0.5); setTimeout(() => { try { o.src.stop(); o.lfo.stop(); clearInterval(o.hb); } catch {} }, 2000); this.amb = null; }
    if (!zone || zone === "HOME") return;
    const b = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < d.length; i++) { last = last * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = last * 6; }
    const src = c.createBufferSource(); src.buffer = b; src.loop = true;
    const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = zone === "Z00" ? 900 : ["Z07", "Z08"].includes(zone) ? 260 : 520;
    const g = c.createGain(); g.gain.value = 0; const breath = c.createGain(); breath.gain.value = 0.55;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.22; lg.gain.value = 0.4; lfo.connect(lg).connect(breath.gain);
    src.connect(f).connect(breath).connect(g).connect(this.ambBus); src.start(); lfo.start(); g.gain.setTargetAtTime(1, t, 0.8);
    let hb = 0;
    if (["Z07", "Z08"].includes(zone)) hb = setInterval(() => { if (c.state !== "running") return; const n = c.currentTime; [0, 0.28].forEach((dt, k) => { const o = c.createOscillator(), e = c.createGain(); o.frequency.value = k ? 48 : 56; e.gain.setValueAtTime(0.0001, n + dt); e.gain.exponentialRampToValueAtTime(k ? 0.25 : 0.35, n + dt + 0.02); e.gain.exponentialRampToValueAtTime(0.0001, n + dt + 0.22); o.connect(e).connect(g); o.start(n + dt); o.stop(n + dt + 0.3); }); }, 1000);
    this.amb = { src, lfo, g, hb };
  }
  sfx(kind) {
    const S = this.S(); if (!S.sfx) return; const c = this.ctx(); if (!c || c.state !== "running") return;
    const t = c.currentTime, note = (f, at, d, type = "sine", g0 = 0.22) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(g0, t + at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + at + d); o.connect(g).connect(this.sfxBus); o.start(t + at); o.stop(t + at + d + 0.05); };
    if (kind === "click") note(880, 0, 0.09, "triangle", 0.08);
    else if (kind === "pop") { note(620, 0, 0.12, "sine", 0.18); note(930, 0.05, 0.12, "sine", 0.12); }
    else if (kind === "correct") { [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.08, 0.35, "triangle", 0.16)); }
    else if (kind === "gentle") { note(440, 0, 0.25, "sine", 0.12); note(392, 0.12, 0.3, "sine", 0.1); }
    else if (kind === "hint") { note(988, 0, 0.18, "sine", 0.1); note(1319, 0.08, 0.25, "sine", 0.08); }
    else if (kind === "wow") { note(587, 0, 0.2, "sine", 0.12); note(880, 0.1, 0.3, "sine", 0.12); }
    else if (kind === "whoosh") { const b = c.createBuffer(1, c.sampleRate * 0.6, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / d.length) * Math.PI) * 0.5; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); f.type = "bandpass"; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(1800, t + 0.5); g.gain.value = 0.25; s.buffer = b; s.connect(f).connect(g).connect(this.sfxBus); s.start(t); }
  }
  // ---------- music ----------
  music(track) {
    const S = this.S();
    if (track === this.musicTrack && (this.fileMusic || this.seqTimer)) return;
    this.musicTrack = track;
    const c = this.ctx(); if (!c) return;
    if (c.state !== "running") { this.pendingTrack = track; return; }
    // stop previous
    if (this.fileMusic) { const old = this.fileMusic; this.fileMusic = null; let v = old.volume; const f = setInterval(() => { v -= 0.05; if (v <= 0) { old.pause(); clearInterval(f); } else old.volume = v; }, 60); }
    clearInterval(this.seqTimer); this.seqTimer = null;
    if (!track) return;
    if (this.man.music.includes(track)) {
      // the user's own music file (e.g. the dashboard song), streamed: it starts after a few seconds of data instead of
      // waiting for the whole 2–3 MB file; if streaming is refused (strict media policy) fall back to a blob, then to generated music
      const start = (src, isBlob) => {
        if (this.musicTrack !== track || this.fileMusic) return;
        const a = new Audio(); a.preload = "auto"; a.loop = true; a.volume = 0; a.src = src; this.fileMusic = a;
        a.play().then(() => this.fileTarget()).catch(() => {
          if (this.fileMusic === a) this.fileMusic = null; if (this.musicTrack !== track) return;
          if (isBlob) { this.generated(track); return; }
          this.blobs ||= {};
          (this.blobs[track] ||= fetch(`audio/music/${track}.mp3`).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then((b) => URL.createObjectURL(b)))
            .then((u) => start(u, true)).catch(() => { delete this.blobs[track]; if (this.musicTrack === track) this.generated(track); });
        });
      };
      start(`audio/music/${track}.mp3`, false);
      return;
    }
    this.generated(track);
  }
  generated(track) {
    // gentle pentatonic score; each act has its own key/colour (not physiological timing)
    const c = this.ctx(); if (!c) return;
    const K = { home: [60, [0, 2, 4, 7, 9], 76], act1: [57, [0, 2, 4, 7, 9], 72], act2: [62, [0, 3, 5, 7, 10], 84], act3: [64, [0, 2, 4, 7, 11], 68], recap: [60, [0, 4, 7, 9, 11], 70], lab: [55, [0, 2, 5, 7, 9], 80] }[track] || [60, [0, 2, 4, 7, 9], 74];
    const [root, scale, bpm] = K, beat = 60 / bpm, mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const chords = [[0, 2, 4], [3, 0, 2], [4, 1, 3], [2, 4, 1]];
    let step = 0, next = c.currentTime + 0.1;
    const deg = (d, oct = 0) => root + scale[((d % 5) + 5) % 5] + 12 * (oct + Math.floor(d / 5));
    const voice = (f, at, dur, type, gain, cutoff, wet) => {
      const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); o.type = type; o.frequency.value = f; lp.type = "lowpass"; lp.frequency.value = cutoff;
      g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(gain, at + Math.min(0.6, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(lp).connect(g); g.connect(this.musicBus); if (wet) g.connect(this.verb); o.start(at); o.stop(at + dur + 0.05);
    };
    const sched = () => {
      while (next < c.currentTime + 0.4) {
        const bar = Math.floor(step / 8), ch = chords[bar % 4], pos = step % 8;
        if (pos === 0) { for (const d of ch) { voice(mtof(deg(d) - 12), next, beat * 8.2, "sawtooth", 0.018, 700, true); voice(mtof(deg(d) - 12) * 1.004, next, beat * 8.2, "triangle", 0.02, 900, true); } voice(mtof(deg(ch[0]) - 24), next, beat * 4, "sine", 0.06, 400, false); }
        if (pos === 4) voice(mtof(deg(ch[0]) - 24), next, beat * 4, "sine", 0.05, 400, false);
        const pat = [0, 2, 1, 2, 0, 2, 1, 3];
        if (track !== "recap" || pos % 2 === 0) { const d = ch[pat[pos] % 3] + (pat[pos] === 3 ? 5 : 0); voice(mtof(deg(d, 1)), next, beat * 1.6, "triangle", 0.035 + (pos === 0 ? 0.015 : 0), 2600, true); }
        if (pos === 6 && Math.random() < 0.5) voice(mtof(deg(ch[2] + 5, 1)), next + beat * 0.5, beat * 2.5, "sine", 0.025, 3000, true);
        next += beat / 2; step++;
      }
    };
    sched(); this.seqTimer = setInterval(sched, 120);
  }
}
