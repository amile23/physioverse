// PhysioVerse — Chapter 01 "The First Breath" game shell.
import { ACTS, UI, DEPTHS, SCENARIOS, SYSTEMS, CINEMATIC, ZONES, ENDING, SIMS, FACTS, REACT, VOICES } from "./content.js";
import { diagram } from "./diagrams.js";
import { AudioSys } from "./audio.js";
import { LIB } from "./script3d.js";
import { initLearn } from "./learn.js";
import { lvis } from "./lmvis.js";
import { CORE, ROUTE, OBS, ITEMS, CASEZ, DATAX, CORE_LBL } from "./adv2.js";
// Adventure revision (Lembar Detail Revisi): new SMP/SMA core missions replace the old per-zone items for those levels
for (const Z of ZONES) for (const d of ["I", "A"]) if (ITEMS[d][Z.id]) Z.items[d] = ITEMS[d][Z.id];

{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const L = (id, en) => ({ id, en });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[(Math.random() * a.length) | 0];
const ANCH = [0.05, 0.28, 0.5, 0.7, 0.92];
const KEY = "physioverse.ch01.v1";
const X = {
  loadOxy: L("Memuat model Oksi…", "Loading the Oxy model…"), loadWorld: L("Membangun jaringan tubuh…", "Building body tissue…"), noGL: L("Grafis 3D tidak tersedia di perangkat ini. Petualangan tetap bisa dimainkan dengan tampilan sederhana.", "3D graphics aren’t available on this device. The adventure still works in a simple view."),
  pickSystem: L("Pilih sistem tubuh", "Choose a body system"), soon: L("Segera", "Soon"), open: L("Tersedia", "Available"),
  pickDepth: L("Pilih jenjangmu", "Choose your school level"), depthNote: L("Ada 3 mode: SD bermain cerita sains 2D, SMP dan SMA bermain petualangan 3D. Kamu bisa menggantinya kapan saja tanpa menghapus progres.", "There are 3 modes: SD plays a 2D science story, SMP and SMA play the 3D adventure. You can change it any time without losing progress."),
  depthLook: [L("Cerita 2D", "2D story"), L("Petualangan 3D", "3D adventure"), L("3D lanjutan", "Advanced 3D")],
  saveGo: L("Simpan & lanjut", "Save & continue"),
  introGoals: L("Tujuan belajar", "Learning goals"), goals: L("Membedakan ventilasi, difusi, dan pengangkutan oleh darah; mengenali struktur jalan napas dari hidung sampai kapiler.", "Tell apart ventilation, diffusion and blood transport; recognise airway structures from the nose to the capillary."),
  startFresh: L("Mulai dari awal", "Start from the beginning"), resumeAt: L("Lanjutkan dari", "Resume at"),
  rules: L("Tanpa XP, nyawa, atau timer. Puzzle boleh dilewati dan cerita tetap lanjut.", "No XP, lives or timers. Puzzles can be skipped and the story carries on."),
  missionDone: L("Misi ini sudah pernah dikerjakan.", "You’ve done this mission before."), again: L("Kerjakan lagi", "Do it again"),
  item: L("Butir", "Item"), of: L("dari", "of"), finish: L("Selesai", "Done"), nextItem: L("Butir berikutnya", "Next item"),
  correct: L("Tepat!", "Correct!"), notYet: L("Belum tepat.", "Not quite."), partial: L("Sebagian tepat.", "Partly right."),
  t1ok: L("Jawaban tepat, tetapi alasannya perlu diperbaiki.", "The answer is right, but the reasoning needs revision."), t2ok: L("Alasanmu tepat, tetapi periksa kembali jawabannya.", "Your reasoning is right; check the answer again."), bothNo: L("Bandingkan lagi bukti visual di layar.", "Compare the visual evidence on screen again."),
  deferred: L("Evaluasi ditunda. Kamu tetap dapat mengamati prosesnya.", "Assessment deferred. You can still observe the process."),
  independent: L("bukti mandiri", "independent evidence"), assisted: L("terbimbing", "assisted"), needs_review: L("perlu review", "needs review"), deferredS: L("ditunda", "deferred"), none: L("belum", "not yet"),
  revealed: L("Contoh jawaban dibuka: butir ini tidak dihitung sebagai bukti mandiri.", "Example answer shown: this item won’t count as independent evidence."),
  choose: L("— pilih —", "— choose —"), reset: L("Ulang", "Reset"), tapOrder: L("Ketuk berurutan:", "Tap in order:"), yourOrder: L("Urutanmu", "Your order"),
  numHint: L("Masukkan angka (boleh pakai koma).", "Enter a number (comma decimals ok)."), reasonQ: L("Alasan", "Reasoning"), readAloud: L("Bacakan", "Read aloud"),
  pauseT: L("Petualangan dijeda", "Adventure paused"), saved: L("Checkpoint tersimpan.", "Checkpoint saved."), saveHome: L("Simpan & ke Beranda", "Save & go Home"),
  study: L("Materi zona", "Zone notes"), misc: L("Miskonsepsi yang sering muncul", "Common misconceptions"), concepts: L("Konsep", "Concepts"), discovered: L("Tercatat di jurnal", "Logged in the journal"),
  atlasSub: L("Jelajahi tiap zona tanpa memindahkan Oksi. Membuka materi hanya mencatat paparan, bukan penguasaan.", "Explore each zone without moving Oxy. Opening material logs exposure, not mastery."),
  position: L("Posisi kamera di zona", "Camera position in zone"), openLab: L("Buka di Lab", "Open in Lab"),
  labSub: L("Model pedagogis yang disederhanakan. Ubah satu faktor, bandingkan dengan baseline, simpan hasil.", "Simplified teaching models. Change one factor, compare with the baseline, save the result."),
  guided: L("Terpandu", "Guided"), free: L("Bebas", "Free"), hyp: L("Hipotesismu: hasil utama akan…", "Your hypothesis: the main result will…"),
  up: L("naik", "rise"), down: L("turun", "fall"), same: L("tetap", "stay the same"), run: L("Jalankan & simpan", "Run & save"), base: L("Kembali ke baseline", "Back to baseline"),
  runs: L("Hasil tersimpan", "Saved runs"), noRuns: L("Belum ada run. Ubah variabel lalu jalankan.", "No runs yet. Change a variable and run."), copyCsv: L("Salin CSV", "Copy CSV"), copied: L("Disalin ke clipboard.", "Copied to clipboard."), copyFail: L("Tidak bisa menyalin di sini; pilih teks secara manual.", "Couldn’t copy here; select the text manually."),
  hypOk: L("Sesuai hipotesis", "Matches hypothesis"), hypNo: L("Tidak sesuai hipotesis", "Doesn’t match hypothesis"), invalid: L("Input tidak valid: periksa rentang. Run tidak dibuat.", "Invalid input: check the range. No run created."),
  assumptions: L("Asumsi & batas", "Assumptions & limits"), clear: L("Hapus semua run", "Clear all runs"),
  reviewSub: L("Kerjakan misi yang ditunda atau perlu diulang. Tanpa streak wajib, tanpa hukuman.", "Work on deferred or needs-review missions. No forced streaks, no penalties."), nothingDue: L("Tidak ada yang ditunda. Kamu bisa mengerjakan tantangan chapter kapan saja.", "Nothing is deferred. You can take the chapter challenge any time."),
  doIt: L("Kerjakan", "Start"), challenge: L("Tantangan chapter", "Chapter challenge"),
  progSub: L("Empat dimensi dicatat terpisah: cerita, bukti konsep, penemuan, dan eksperimen.", "Four dimensions kept separate: story, concept evidence, discoveries and experiments."),
  dimStory: L("Misi naratif", "Story missions"), dimEvidence: L("Bukti konsep", "Concept evidence"), dimDisc: L("Penemuan unik", "Unique discoveries"), dimExp: L("Eksperimen", "Experiments"),
  mastery: L("Peta penguasaan", "Mastery map"), masteryNote: L("Status “dikuasai” butuh bukti mandiri tambahan dan retensi; tidak diberikan otomatis.", "“Mastered” needs more independent evidence and retention; never given automatically."),
  exposure: L("paparan", "exposure"), developing: L("berkembang", "developing"), understood: L("dipahami", "understood"),
  journal: L("Jurnal penemuan", "Discovery journal"), notes: L("Catatan pribadi", "Personal notes"), history: L("Riwayat bukti", "Evidence history"), copySum: L("Salin ringkasan", "Copy summary"),
  recapT: L("Perjalanan selesai!", "Journey complete!"), recapSub: L("Ringkasan dari data aktualmu. Cerita selesai tidak sama dengan konsep dikuasai.", "A summary of your actual data. Finishing the story isn’t the same as mastering the concepts."),
  exploreAgain: L("Jelajahi lagi", "Explore again"), playAgain: L("Ulangi petualangan", "Replay adventure"),
  setT: L("Pengaturan", "Settings"), motion: L("Kurangi gerakan", "Reduce motion"), quality: L("Kualitas grafis", "Graphics quality"), low: L("Rendah", "Low"), med: L("Sedang", "Medium"), high: L("Tinggi", "High"),
  theme: L("Tema", "Theme"), light: L("Terang", "Light"), dark: L("Gelap", "Dark"),
  music: L("Musik", "Music"), voice: L("Narasi & suara karakter", "Narration & character voices"), sfx: L("Efek suara", "Sound effects"), on: L("Aktif", "On"), off: L("Mati", "Off"),
  voiceSrc: L("Sumber suara", "Voice source"), voiceEL: L("Rekaman ElevenLabs", "ElevenLabs recordings"), voiceTTS: L("Suara browser (sementara, sampai rekaman ElevenLabs dimasukkan)", "Browser voice (temporary, until ElevenLabs recordings are added)"),
  script: L("Naskah suara untuk ElevenLabs", "Voice script for ElevenLabs"), scriptCopy: L("Salin naskah (CSV)", "Copy script (CSV)"),
  name: L("Nama panggilan", "Nickname"), explorer: L("Penjelajah", "Explorer"),
  resetP: L("Hapus progres…", "Delete progress…"),
  wipeT: L("Hapus progres", "Delete progress"), wipeSub: L("Pilih apa yang mau dihapus. Data hanya tersimpan di browser ini.", "Choose what to delete. Data is only stored in this browser."),
  wipeJ: L("Hapus progres perjalanan", "Delete journey progress"), wipeJd: L("Mulai petualangan dari awal. Posisi cerita, misi, jawaban, dan penemuan dihapus. Nama, pengaturan, catatan, dan percobaan Lab tetap ada.", "Start the adventure over. Story position, missions, answers and discoveries are deleted. Name, settings, notes and Lab runs stay."),
  wipeA: L("Hapus semua data", "Delete all data"), wipeAd: L("Kembali seperti baru pertama kali: semua progres, catatan, Lab, nama, dan pengaturan dihapus (bahasa & tema tetap).", "Back to a fresh start: all progress, notes, Lab runs, name and settings are deleted (language & theme stay)."),
  wipeSureJ: L("Yakin hapus progres perjalanan? Ini tidak bisa dibatalkan.", "Delete journey progress? This can't be undone."), wipeSureA: L("Yakin hapus semua data? Ini tidak bisa dibatalkan.", "Delete all data? This can't be undone."),
  wipedJ: L("Progres perjalanan dihapus. Siap mulai dari awal!", "Journey progress deleted. Ready to start fresh!"), wipedA: L("Semua data dihapus.", "All data deleted."), resetSure: L("Yakin? Semua progres di browser ini dihapus.", "Sure? All progress in this browser will be deleted."), yesDel: L("Ya, hapus", "Yes, delete"), cancel: L("Batal", "Cancel"),
  privacy: L("Progres disimpan hanya di browser ini (tamu). Tidak ada data kesehatan, mikrofon, atau kamera.", "Progress is stored only in this browser (guest). No health data, microphone or camera."),
  guest: L("Tamu", "Guest"), zone: L("Zona", "Zone"), act: L("Babak", "Act"), scen: L("Kondisi", "Condition"),
  dragAtlas: L("Seret untuk melihat sekeliling", "Drag to look around"),
  bind: L("Ikat O₂", "Bind O₂"), release: L("Lepas O₂", "Release O₂"), breath: L("Bernapas", "Breathing"), swallow: L("Menelan", "Swallowing"), voiceM: L("Bersuara", "Voicing"),
  nav: { learn: L("Belajar", "Learn"), sdbook: L("Buku Tubuhku", "My Body Book"), settings: L("Pengaturan", "Settings"), home: L("Beranda", "Home"), adventure: L("Petualangan", "Adventure"), atlas: L("Atlas & Materi", "Atlas & Study"), lab: L("Lab Virtual", "Virtual Lab"), review: L("Review", "Review"), progress: L("Progres & Jurnal", "Progress & Journal") },
  search: L("Cari zona, struktur, konsep…", "Search zones, structures, concepts…"), noRes: L("Tidak ditemukan. Coba kata lain, mis. “alveolus”.", "Nothing found. Try another word, e.g. “alveolus”."),
  greet: [L("Selamat pagi", "Good morning"), L("Selamat siang", "Good afternoon"), L("Selamat sore", "Good afternoon"), L("Selamat malam", "Good evening")],
  heroLine: L("Satu tarikan napas lagi menuju petualangan berikutnya!", "One breath closer to your next adventure!"),
  contT: L("Lanjutkan Perjalanan", "Continue Journey"), startT: L("Mulai Petualangan", "Start Adventure"), go: L("Mulai", "Start"), seeAll: L("Lihat semua", "See all"),
  skillsT: L("Bangun Kemampuanmu", "Build Your Skills"), sysT: L("Sistem Tubuh", "Body Systems"),
  zonesN: L("9 zona", "9 zones"), simsN: L("4 simulasi", "4 simulations"), dueN: L("misi tertunda", "deferred missions"), discN: L("penemuan", "discoveries"),
  goalT: L("Target Harian", "Your Daily Goal"), goalNote: L("Target opsional, tanpa hukuman.", "Optional goal, never a penalty."), today: L("hari ini", "today"), min: L("menit", "min"), goalGreat: L("Hebat!", "Great job!"), goalKeep: L("Ayo lanjut!", "Keep going!"),
  recentT: L("Penemuan Terbaru", "Recent Discoveries"), recentNone: L("Buka titik bercahaya di zona untuk mengisi jurnalmu.", "Open glowing points in a zone to fill your journal."),
  milestone: L("Selesaikan 9 zona untuk membuka Recap Chapter", "Finish 9 zones to unlock the Chapter Recap"),
  factT: L("Fakta Hari Ini", "Fact of the Day"), friendsT: L("Teman Petualangan", "Adventure Buddies"), daysOn: L("hari belajar", "learning days"),
  friends: [["oxy", L("Oksi", "Oxy"), L("Molekul O₂ yang selalu penasaran", "A curious O₂ molecule"), "#1F9AD8", "Chapter 01"], ["ery", "Ery", L("Eritrosit, pengantar oksigen", "A red blood cell, oxygen courier"), "#E25B45", "Chapter 01–02"], ["nar", L("Narator", "Narrator"), L("Pemandu cerita dan pertanyaan", "Guides the story and questions"), "#8474A1", L("Semua bab", "All chapters")], ["kodi", L("Kodi", "Kodi"), L("Molekul CO₂, sisa kerja sel yang dibuang saat ekspirasi", "A CO₂ molecule, left over from cell work and breathed out"), "#7D6F8D", L("Semua bab", "All chapters")]],
  promoT: L("Chapter berikutnya", "Next chapter"), promoB: L("Peredaran Darah bersama Ery — sedang disiapkan.", "Circulation with Ery — in preparation."),
  week: [L("Sen", "Mon"), L("Sel", "Tue"), L("Rab", "Wed"), L("Kam", "Thu"), L("Jum", "Fri"), L("Sab", "Sat"), L("Min", "Sun")],
  systems: [ // [name, chapter title, colour, playable, icon colour, icon] — only The First Breath is playable; the rest are honest "coming soon"
    [L("Pernapasan", "Respiratory"), "The First Breath", "#54C0CC", true, "#05656A", "lungs"],
    [L("Peredaran darah", "Circulatory"), "The Crimson River", "#E25B45", false, "#A92F1E", "heart"],
    [L("Pencernaan", "Digestive"), "The Energy Quest", "#FAC172", false, "#7A5200", "gut"],
    [L("Saraf", "Nervous"), "The Neural Network", "#8474A1", false, "#5C4D7D", "brain"],
    [L("Imun & limfatik", "Immune & lymphatic"), "The Last Defense", "#86E3CE", false, "#0B5F4E", "spark"],
    [L("Otot", "Muscular"), "The Power Within", "#FF8357", false, "#A3401C", "bone"],
    [L("Rangka", "Skeletal"), "The Living Framework", "#C6C09C", false, "#5A5530", "bone"],
    [L("Endokrin", "Endocrine"), "The Silent Signals", "#CCABD8", false, "#5C4D7D", "spark"],
    [L("Urinaria", "Urinary"), "The Great Filter", "#97CADB", false, "#02457A", "spark"],
    [L("Integumen", "Integumentary"), "The Outer Shield", "#FFB284", false, "#8A4A1C", "spark"],
    [L("Reproduksi", "Reproductive"), "The Beginning of Life", "#E79796", false, "#8A3A39", "heart"]],
  tapMe: L("Ketuk Oksi untuk fakta seru!", "Tap Oxy for a fun fact!"),
};

// ---------- state ----------
const sysTheme = () => { const v = document.documentElement.getAttribute("data-theme"); return v === "dark" || v === "light" ? v : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; };
const defaults = () => ({ v: 2, lang: "id", depth: null, scenario: "healthy", theme: sysTheme(), reduced: matchMedia("(prefers-reduced-motion: reduce)").matches, quality: innerWidth < 700 ? "low" : "med", music: true, musicVol: 0.5, voice: true, voiceVol: 0.85, sfx: true, sfxVol: 0.35, amb: true, ambVol: 0.22, voiceRate: 1, muteAll: false, name: "", goalMin: 15, days: {}, cinematicSeen: false, adv: { started: false, zone: 0, beat: 0, completed: [], done: false }, missions: {}, evidence: [], discoveries: {}, runs: [], notes: {}, session: uid() });
let S;
let bootNote = null;
try { const raw = localStorage.getItem(KEY); const v = raw ? JSON.parse(raw) : {}; if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error("bad"); S = Object.assign(defaults(), v); if (!S.adv || !Array.isArray(S.adv.completed)) throw new Error("bad"); }
catch { try { localStorage.setItem(KEY + ".corrupt", localStorage.getItem(KEY) || ""); } catch {} S = defaults(); bootNote = L("Data progres lama rusak, jadi kami mulai baru. Salinannya disimpan.", "Saved progress was damaged, so we started fresh. A copy was kept."); }
if (S.v < 2) { S.v = 2; S.music = true; S.voice = true; S.sfx = true; S.musicVol ??= 0.5; S.voiceVol ??= 0.9; S.theme ??= sysTheme(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
// Progress is kept per grade: SD, SMP and SMA each have their own journey, missions and discoveries.
const GRADE_KEYS = ["adv", "missions", "evidence", "discoveries", "runs", "cinematicSeen", "journal"];
function switchGrade(from, to) {
  if (!from || from === to) return; S.prog ||= {};
  S.prog[from] = Object.fromEntries(GRADE_KEYS.map((k) => [k, S[k]]));
  const d = defaults(), b = S.prog[to] || {}; GRADE_KEYS.forEach((k) => (S[k] = b[k] ?? d[k]));
}
const T = (o) => (o == null ? "" : typeof o === "string" ? o : o[S.lang] ?? o.id);
const R = { run: 0, zi: 0, beat: 0, dialog: null, panelRender: null, ret: null, cue: null, mission: null, screen: "loading", hsEls: new Map(), labSim: "SIM03", labMode: "guided", labIn: {}, hyp: null, atlasZ: 0, factI: 0, lastAct: Date.now() };
let world = null;
let LRN = null; // Learning Mode controller (learn.js)
const isCore = (Z, d = S.depth) => d === "F" || !CORE[d] || CORE[d].includes(Z.id);
const AU = new AudioSys(() => S);
const toast = (msg) => { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2600); };
const depthLevel = () => ({ F: 0, I: 1, A: 2 }[S.depth] ?? 0);
// Voice script in three depths (Naskah 3Depth): the same resolved text is used for captions, voice and export.
// Audio id = <dialog id>_<f|i|a>; a recording is only played if that exact file is listed in audio/manifest.json.
const DK = () => S.depth || "I";
function lineOf(id, fb, sp) { const d = id && LIB[id], dk = DK(); return { id, t: d?.t?.[dk] || fb, audio: id ? `${id}_${dk.toLowerCase()}` : null, sp: d?.sp || sp, anim: d?.anim || "" }; }
function cueOxy(ln) { if (ln?.anim) world?.cue(ln.anim); }
const readMs = (txt, min) => Math.max(min, Math.round(String(txt).length * (S.lang === "en" ? 62 : 66)));
function applyPrefs() {
  document.documentElement.dataset.ui = S.theme; document.documentElement.lang = S.lang;
  document.body.classList.toggle("rm", !!S.reduced); document.body.classList.toggle("kid", S.depth === "F" || !S.depth);
  document.body.classList.toggle("hc", !!S.hc); document.documentElement.style.setProperty("--zoom", String(S.textScale || 1));
  document.body.classList.toggle("ts", (S.textScale || 1) > 1); document.body.classList.toggle("simple", !!S.simple); document.body.classList.toggle("focus", !!S.focus);
  document.documentElement.style.setProperty("--cap", String(S.capSize || 1)); document.body.classList.toggle("capsolid", S.capBg === "solid");
  world?.setReduced(!!S.reduced); world?.setTheme(S.theme); world?.setStyle(depthLevel());
  AU.applyVolumes();
}

// ---------- icons (simple stroke set) ----------
const IC = {
  book: `<path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 6v13.5" stroke="currentColor" stroke-width="2"/>`,
  back: `<path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  journal: `<path d="M6 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6zM6 3v18M9.5 8h5M9.5 12h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  target: `<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/>`,
  reset: `<path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  lens: `<circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15 15l5 5M8 10.5h5M10.5 8v5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/>',
  atlas: '<path d="M4 5l5-2 6 2 5-2v16l-5 2-6-2-5 2z"/><path d="M9 3v16M15 5v16"/>',
  lab: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.5 15h9"/>',
  review: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', chev: '<path d="M9 6l6 6-6 6"/>',
  ear: '<path d="M6 9a6 6 0 1 1 12 0c0 3-2 4-3 6s-1 4-3.5 4A2.5 2.5 0 0 1 9 16.5"/><path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-1.5 2-1.5 3.5"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
  map: '<circle cx="12" cy="10" r="3"/><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>', book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
  vol: '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  lungs: '<path d="M12 4v8"/><path d="M12 12c-1-2-3-4-5-4-3 0-4 4-4 8 0 3 2 4 4 4s3-1 4-3"/><path d="M12 12c1-2 3-4 5-4 3 0 4 4 4 8 0 3-2 4-4 4s-3-1-4-3"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>', brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3V4z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3V4z"/>',
  bone: '<path d="M8 6a2.5 2.5 0 1 0-3 3l9.5 9.5a2.5 2.5 0 1 0 3-3"/><path d="M16 6a2.5 2.5 0 1 1 3 3"/><path d="M8 18a2.5 2.5 0 1 1-3-3"/>', gut: '<path d="M7 4c5 0 6 3 6 5s-4 2-4 5 3 3 6 3 4 2 3 4"/>',
};
const I = (n, s = 22) => `<svg class="i" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${IC[n] || ""}</svg>`;
const SCALE = { Z00: 0, Z01: 1, Z02: 1, Z03: 1, Z04: 1, Z05: 1, Z06: 2, Z07: 2, Z08: 3 }; // where each zone sits on the body → molecule scale (PV-048)
const ZCOL = ["#97CADB", "#FF8357", "#FAC172", "#ADC965", "#54C0CC", "#018ABE", "#8474A1", "#CCABD8", "#E25B45"]; // airway journey spectrum: air · nose · pharynx · larynx · trachea · bronchus · bronchiole · alveolus · capillary (blood)
const zoneThumb = (i) => `background:radial-gradient(circle at 72% 70%, ${ZCOL[i]} 0, transparent 62%), radial-gradient(circle at 25% 30%, #ffffff, transparent 55%), linear-gradient(135deg, ${ZCOL[i]}33, ${ZCOL[i]}88)`;

// ---------- canvas mount & screens ----------
function mountCanvas(target) {
  // keep a reference: re-rendering a page replaces its HTML and would otherwise drop the canvas with it
  const c = (mountCanvas.c ||= document.getElementById("scene")); const parent = target || document.body;
  if (c.parentElement !== parent) { if (target) target.prepend(c); else document.body.prepend(c); }
  requestAnimationFrame(() => world?.resize());
}
const PAGES = ["home", "atlas", "lab", "review", "progress", "recap"];
const SCREENS = ["loading", "hud", "cine", "learn", ...PAGES];
function show(id) {
  if (R.screen === "learn" && id !== "learn") LRN?.stopLearn();
  R.screen = id; hideBubble();
  for (const s of SCREENS) $("#" + s).classList.toggle("on", s === id);
  const pageOnly = ["lab", "review", "progress", "recap"].includes(id);
  world?.setActive(!pageOnly);
  if (id !== "hud" && id !== "review" && id !== "atlas") { closePanel(); R.mission = null; }
  if (id === "hud" || id === "cine" || id === "learn") mountCanvas(null);
  if (id === "learn" && (S.depth === "F" || S.no3d)) world?.setActive(false);
  const track = id === "home" || id === "atlas" || id === "review" || id === "progress" ? "home" : id === "lab" ? "lab" : id === "recap" ? "recap" : id === "cine" || id === "hud" || id === "learn" ? "adventure" : null; // the user's adventure backsound
  if (track) AU.music(track);
  const hash = { home: "", atlas: "atlas", lab: "lab", review: "review", progress: "progress" }[id];
  if (hash !== undefined && location.hash.slice(1) !== hash) history.replaceState(null, "", hash ? "#" + hash : location.pathname + location.search);
}
const fade = (on) => new Promise((r) => { $("#fade").classList.toggle("on", on); setTimeout(r, S.reduced ? 60 : 620); });
const seg = (attr, cur, opts) => `<div class="seg" role="group">${opts.map(([v, t]) => `<button data-${attr}="${v}" aria-pressed="${String(cur) === String(v)}">${T(t)}</button>`).join("")}</div>`;
const langSeg = () => `<div class="seg" role="group" aria-label="${T(UI.lang)}"><button data-lang="id" aria-pressed="${S.lang === "id"}">ID</button><button data-lang="en" aria-pressed="${S.lang === "en"}">EN</button></div>`;
const themeBtn = () => `<button class="btn ico" data-act="theme" aria-label="${T(X.theme)}: ${T(S.theme === "dark" ? X.dark : X.light)}" title="${T(X.theme)}">${I(S.theme === "dark" ? "moon" : "sun")}</button>`;
function shell(active, content) {
  // Lembar Detail Revisi: SD = home, learn, adventure (story), My Body Book, settings; SMP/SMA = home, learn, adventure, Atlas, Review, settings.
  // The Lab is no longer on the student path; Progress & Journal moved to the home page's secondary section.
  const nav = S.depth === "F" ? [["home", "home", "#08979D"], ["learn", "book", "#7EA00E"], ["adventure", "play", "#FF8357"], ["sdbook", "spark", "#FAC172"], ["settings", "gear", "#8474A1"]]
    : [["home", "home", "#08979D"], ["learn", "book", "#7EA00E"], ["adventure", "play", "#FF8357"], ["atlas", "atlas", "#018ABE"], ["review", "review", "#FAC172"], ["settings", "gear", "#8474A1"]];
  const daysOn = Object.values(S.days || {}).filter((v) => v > 0).length;
  const done = S.adv.completed.length, disc = Object.keys(S.discoveries).length;
  return `<div class="shell"><aside class="side" aria-label="Navigasi">
      <div class="logo"><span class="mk"><i></i><i></i><b></b><b></b></span><span><strong>PhysioVerse</strong><small>${T(L("Amati • Prediksi • Jelaskan", "Observe • Predict • Explain"))}</small></span></div>
      ${nav.map(([k, ic, c]) => `<button class="nav" style="--c:${c};--ci:${["#FAC172", "#FF8357"].includes(c) ? "#1C2433" : "#fff"}" data-go="${k}" ${active === k ? 'aria-current="page"' : ""}><span class="ni">${I(ic, 19)}</span>${T(X.nav[k])}</button>`).join("")}
      <div class="promo">${ART.heart()}<b>${T(X.promoT)}</b><p>${T(X.promoB)}</p><span class="chip c">${T(X.soon)}</span></div>
      <div class="me"><span class="av" style="background-position:33.333% 0"></span><span style="flex:1"><b>${esc(S.name || T(X.explorer))}</b><span>${T(UI.depth)}: ${esc(T(DEPTHS.find((d) => d.id === S.depth)?.name) || "—")}</span></span><button class="btn ico ghost" data-act="settings" aria-label="${T(UI.settings)}">${I("gear")}</button></div>
    </aside>
    <main class="main"><header class="tb">
      <div class="search">${I("search", 20)}<input type="search" id="q" placeholder="${T(X.search)}" aria-label="${T(X.search)}" autocomplete="off"><div class="sres" id="sres" role="listbox"></div></div>
      <span style="flex:1"></span>
      ${themeBtn()}${langSeg()}<button class="btn ico hidem" data-act="settings" aria-label="${T(UI.settings)}">${I("gear")}</button>
    </header><div class="content">${content}</div></main></div>
    <nav class="bnav">${nav.filter((x) => S.depth === "F" || x[0] !== "settings").map(([k, ic, c]) => `<button style="--c:${c}" data-go="${k}" ${active === k ? 'aria-current="page"' : ""}>${I(ic)}${T(X.nav[k])}</button>`).join("")}</nav>`;
}
function bindCommon(root) {
  $$("[data-lang]", root).forEach((b) => (b.onclick = () => setLang(b.dataset.lang)));
  $$("[data-act=settings]", root).forEach((b) => (b.onclick = openSettings));
  $$("[data-act=theme]", root).forEach((b) => (b.onclick = () => { S.theme = S.theme === "dark" ? "light" : "dark"; S.themeSet = true; save(); applyPrefs(); rerender(); AU.sfx("click"); }));
  $$("[data-go]", root).forEach((b) => (b.onclick = () => go(b.dataset.go)));
  const q = $("#q", root); if (q) bindSearch(q, $("#sres", root));
}
function bindSearch(q, box) {
  const run = () => {
    const s = q.value.trim().toLowerCase(); if (!s) { box.classList.remove("on"); return; }
    const out = [];
    ZONES.forEach((z, zi) => {
      if ((T(z.name) + " " + T(z.title) + " " + z.id).toLowerCase().includes(s)) out.push({ zi, t: `${z.id} · ${T(z.name)}`, s: T(z.title) });
      z.hotspots.forEach((h) => { if ((T(h.t) + " " + T(h.b)).toLowerCase().includes(s)) out.push({ zi, h: h.id, t: T(h.t), s: `${z.id} · ${T(z.name)}` }); });
      z.concepts.forEach((c) => { if (c.toLowerCase().includes(s)) out.push({ zi, t: c, s: `${z.id} · ${T(z.name)}` }); });
    });
    box.innerHTML = out.slice(0, 8).map((o, i) => `<button data-sr="${i}">${I(o.h ? "spark" : "map", 20)}<span><b>${esc(o.t)}</b><small>${esc(o.s)}</small></span></button>`).join("") || `<p class="dim" style="padding:8px 12px;margin:0">${T(X.noRes)}</p>`;
    box.classList.add("on");
    $$("[data-sr]", box).forEach((b) => (b.onclick = () => { const o = out[+b.dataset.sr]; box.classList.remove("on"); openAtlas(o.zi, o.h); }));
  };
  q.oninput = run; q.onkeydown = (e) => { if (e.key === "Escape") { q.value = ""; box.classList.remove("on"); } if (e.key === "Enter") box.querySelector("button")?.click(); };
  q.onblur = () => setTimeout(() => box.classList.remove("on"), 200);
}
function setLang(l) { S.lang = l; save(); applyPrefs(); rerender(); }
function rerender() {
  const s = R.screen;
  if (s === "home") renderHome(); else if (s === "learn") LRN.repaint(); else if (s === "hud") { renderHUD(); if (R.dialog) paintDialog(true); } else if (s === "atlas") renderAtlas(); else if (s === "lab") renderLab(); else if (s === "review") renderReview(); else if (s === "progress") renderProgress(); else if (s === "recap") renderRecap();
  R.panelRender?.();
  if ($("#modal").classList.contains("on") && R.modalRender) R.modalRender();
}
function go(where) {
  AU.sfx("click");
  if (where === "home") return goHome();
  if (where === "learn") return LRN.openLearn();
  if (where === "learnfresh") return LRN.openLearn({ fresh: true });
  if (where === "settings") return openSettings();
  if (where === "adventure" && S.depth === "F") return openJunior();
  if (where === "adventure") return S.adv.started && !S.adv.done ? resumeAdventure() : startAdventure(true);
  if (where === "start") return startAdventure(true);
  if (where === "datax") return openDataX();
  if (where === "continue") return resumeAdventure();
  if (where === "atlas") return openAtlas(R.screen === "hud" ? R.zi : R.atlasZ);
  if (where === "lab") return openLab(R.screen === "hud" ? ZONES[R.zi].sim : null);
  if (where === "review") { show("review"); renderReview(); return; }
  if (where === "progress") { show("progress"); renderProgress(); return; }
  if (where === "sdbook") return openJunior();
}
function goHome() {
  R.run++; closeModal(); R.ret = null; R.dialog = null; AU.stopVoice(); AU.ambience(null);
  show("home"); renderHome();
  world?.setStyle(0); world?.loadZone("HOME", { mode: "home", s: 0 }); world?.setExpression("delighted"); world?.react("wave");
}

// ---------- little illustrations (inline SVG, palette colours) ----------
const ART = {
  kodi: () => `<img class="charimg" src="assets/kodi.webp" alt="" draggable="false">`, // player's 2D art (15 Dec 2026)
  oxy: () => `<img class="charimg" src="assets/oksi.webp" alt="" draggable="false">`, // player's 2D art (15 Dec 2026)
  ery: () => `<img class="charimg" src="assets/ery.webp" alt="" draggable="false">`, // player's 2D art (15 Dec 2026)
  nar: () => `<svg viewBox="0 0 80 56" aria-hidden="true"><path d="M40 4l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#CCABD8" stroke="#5C4D7D" stroke-width="2" stroke-linejoin="round"/><ellipse cx="35" cy="27" rx="2.3" ry="3.2" fill="#1C2433"/><ellipse cx="45" cy="27" rx="2.3" ry="3.2" fill="#1C2433"/><path d="M37 33q3 2.5 6 0" stroke="#1C2433" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
  heart: () => `<svg class="pdeco" viewBox="0 0 90 70" aria-hidden="true"><path d="M45 62S12 42 12 22a15 15 0 0 1 33-8 15 15 0 0 1 33 8c0 20-33 40-33 40z" fill="#E25B45" opacity=".9"/><path d="M24 22a8 8 0 0 1 9-8" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/><path d="M14 40h14l5-9 6 18 5-11h32" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="80" cy="12" r="3" fill="#FAC172"/><circle cx="8" cy="10" r="2" fill="#0F8ABE"/></svg>`,
  gift: () => `<svg class="gdeco" viewBox="0 0 120 100" aria-hidden="true"><ellipse cx="60" cy="92" rx="40" ry="6" fill="#000" opacity=".08"/><rect x="22" y="44" width="76" height="46" rx="8" fill="#8474A1"/><rect x="16" y="32" width="88" height="18" rx="7" fill="#CCABD8"/><rect x="53" y="32" width="14" height="58" fill="#FAC172"/><path d="M60 32c-8-16-26-14-22-4 3 6 22 4 22 4zm0 0c8-16 26-14 22-4-3 6-22 4-22 4z" fill="#FF8357"/><g fill="#fff" opacity=".9"><path d="M38 64a7 7 0 0 0-7 7v4h10v-11z" opacity=".35"/></g><g class="tw"><path d="M100 12l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#FAC172"/><path d="M14 18l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#0F8ABE"/><circle cx="108" cy="48" r="3" fill="#0F8ABE"/><circle cx="8" cy="52" r="2.5" fill="#08979D"/></g></svg>`,
  hero: () => `<svg class="hdeco" viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g class="cl"><path d="M-20 300c40-40 90-50 140-30 30-40 100-44 130-6 40-20 90-8 110 36z" fill="var(--cloud1)"/><path d="M560 300c20-34 70-46 110-26 26-30 80-30 100 4 30-8 60 6 70 22z" fill="var(--cloud2)"/></g>
    <g class="fl1"><circle cx="400" cy="46" r="7" fill="#FAC172"/><circle cx="414" cy="52" r="5" fill="#FAC172"/></g>
    <g class="fl2"><circle cx="700" cy="230" r="9" fill="#1F9AD8"/><circle cx="716" cy="236" r="9" fill="#1F9AD8"/></g>
    <g class="fl3"><circle cx="350" cy="250" r="6" fill="#86E3CE"/><circle cx="362" cy="250" r="6" fill="#86E3CE"/><circle cx="356" cy="240" r="5" fill="#86E3CE"/></g>
    <g class="tw"><path d="M470 34l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#FAC172"/><path d="M760 70l2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5z" fill="#CCABD8"/><path d="M300 30l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#0F8ABE"/><circle cx="740" cy="150" r="3" fill="#fff"/><circle cx="520" cy="270" r="3" fill="#fff"/><circle cx="430" cy="120" r="2.5" fill="#fff"/></g>
    <path class="dash1" d="M330 200c40-30 70 20 110-6" stroke="#0F8ABE" stroke-width="3" fill="none" stroke-dasharray="2 9" stroke-linecap="round"/>
    <path class="dash1" d="M600 40c30 14 50-10 80 6" stroke="#FAC172" stroke-width="3" fill="none" stroke-dasharray="2 9" stroke-linecap="round"/></svg>`,
};

// ---------- dashboard ----------
const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; // local date, not UTC
function dayFact() { const all = Object.entries(FACTS).filter(([k]) => k !== "HOME").flatMap(([, v]) => v); const n = Math.floor(Date.now() / 864e5); return all[n % all.length]; }
// Dashboard (doc §5): one focus — the adventure hero. Everything shown comes from the player's real progress.
const SD_STOPS = [[L("Hidung", "Nose"), L("Saringan debu", "Dust filter")], [L("Faring", "Pharynx"), L("Jalan yang benar", "The right way")], [L("Laring", "Larynx"), L("Gerbang ajaib", "The magic gate")], [L("Trakea", "Trachea"), L("Kru pembersih", "Cleaning crew")], [L("Bronkus", "Bronchus"), L("Jalan bercabang", "Branching roads")], [L("Bronkiolus", "Bronchiole"), L("Jalan mungil", "Tiny pathways")], [L("Alveolus", "Alveolus"), L("Pertukaran besar", "The great exchange")]];
const SD_COL = ["#FF8357", "#FAC172", "#ADC965", "#54C0CC", "#018ABE", "#8474A1", "#CCABD8"];
const ST_LBL = { not_started: L("belum mulai", "not started"), in_progress: L("berjalan", "in progress"), answered: L("dijawab", "answered"), needs_review: L("perlu review", "needs review"), deferred: L("ditunda", "deferred") };
function renderHome() {
  // Home (Lembar Detail Revisi + two modes, 16 Des 2026): chapter, level, and two big doors — Learning Mode and Adventure Mode.
  // One main action per door; everything else (daily goal, characters, journal, other systems) sits in a secondary section.
  const lv = S.depth || "I", sd = lv === "F", sma = lv === "A";
  const canCont = S.adv.started && !S.adv.done;
  const hr = new Date().getHours(), g = X.greet[hr < 11 ? 0 : hr < 15 ? 1 : hr < 18 ? 2 : 3];
  const done = S.adv.completed.length;
  const mins = Math.floor((S.days[todayKey()] || 0) / 60), goal = S.goalMin || 15, ring = Math.min(1, mins / goal);
  const sdP = S.sd || { next: 0, stickers: 0, done: false }, sdN = sdP.done ? 7 : sdP.next || 0;
  const lp = LRN ? LRN.learnProgress(lv) : { n: 0, total: 1, started: false, done: false };
  const lvName = T(DEPTHS.find((d) => d.id === lv)?.name || L("SMP", "Junior high"));
  const fase = { F: L("IPAS Fase C · Kelas V–VI", "Science Phase C · Grades 5–6"), I: L("IPA Fase D · Kelas VII–IX", "Science Phase D · Grades 7–9"), A: L("Biologi Fase F · Kelas XI–XII (+ jalur Kelas X)", "Biology Phase F · Grades 11–12 (+ Grade 10 path)") }[lv];
  const goalTxt = { F: L("Ikuti Oksi dari hidung sampai ke paru-paru.", "Follow Oxy from the nose to the lungs."), I: L("Bandingkan saluran normal dengan saluran yang menyempit.", "Compare a normal airway with a narrowed one."), A: L("Jelaskan mengapa paru dan peredaran darah bekerja lebih aktif setelah bergerak.", "Explain why the lungs and circulation work harder after exercise.") }[lv];
  const lDesc = { F: L("Cerita 2D terpandu bersama Oksi dan Kodi. Materi lengkap dari udara luar sampai napas keluar, dengan narasi dan demonstrasi.", "A guided 2D story with Oxy and Kodi. Full lessons from outside air to breathing out, with narration and demonstrations."),
    I: L("Petualangan 3D terpandu. Di setiap zona kamu mempelajari struktur, fungsi, dan gangguan, dibantu diagram dan demonstrasi.", "A guided 3D adventure. In every zone you learn structure, function and disorders, with diagrams and demonstrations."),
    A: L("Petualangan 3D sampai tingkat jaringan dan sel: ventilasi, difusi, transportasi gas, dan membaca data.", "A 3D adventure down to tissues and cells: ventilation, diffusion, gas transport and reading data.") }[lv];
  const aDesc = { F: L("Petualangan Oksi dalam tiga adegan: pembuka, peta tubuh dengan tiga penanda, dan pertukaran gas. Lalu tiga cek singkat.", "Oxy's adventure in three scenes: the opening, the body map with three markers, and gas exchange. Then three quick checks."),
    I: L("Misi sebab-akibat di dalam saluran napas: amati, jawab, lalu jelaskan alasannya.", "Cause-and-effect missions inside the airways: observe, answer, then explain why."),
    A: L("Investigasi berbasis kasus: kumpulkan bukti dari zona dan data untuk menjelaskan respons tubuh.", "Case-based investigation: gather evidence from zones and data to explain the body's response.") }[lv];
  const aProg = sd ? { n: sdP.core || 0, t: 3, u: L("adegan inti", "core scenes") } : coreProgress(lv);
  const aStarted = sd ? sdN > 0 || sdP.done : canCont || S.adv.done;
  const bar = (n, t) => `<div class="prog"><div class="bar"><i style="width:${Math.round((n / t) * 100)}%"></i></div><b>${n}/${t}</b></div>`;
  const doors = `<div class="doors">
    <section class="door learn" aria-labelledby="dL"><span class="dico">${I("book", 30)}</span><span class="chip l">${T(L("Belajar lewat petualangan", "Learn through adventure"))}</span>
      <h2 id="dL">Learning Mode</h2><p>${T(lDesc)}</p>${bar(lp.n, lp.total)}<small class="dim">${T(L("adegan inti dipelajari", "core scenes learned"))}${lp.started && lp.at && !lp.done ? ` · ${T(L("terakhir", "last"))}: ${esc(T(lp.at.title))}` : ""}</small>
      <div class="row"><button class="btn pri big" data-go="learn">${I("play", 20)} ${T(lp.done ? L("Buka lagi materi", "Open the lessons again") : lp.started ? L("Lanjutkan belajar", "Continue learning") : L("Mulai belajar", "Start learning"))}</button>${lp.started ? `<button class="btn sm ghost" data-go="learnfresh">${T(L("Dari awal", "From the start"))}</button>` : ""}</div></section>
    <section class="door adv" aria-labelledby="dA"><span class="dico">${I("target", 30)}</span><span class="chip c">${T(L("Uji pemahaman lewat petualangan", "Test yourself through adventure"))}</span>
      <h2 id="dA">Adventure Mode</h2><p>${T(aDesc)}</p>${bar(aProg.n, aProg.t)}<small class="dim">${T(aProg.u)}</small>
      <div class="row"><button class="btn pri big" ${sd ? 'data-act="sd"' : `data-go="${canCont ? "continue" : "start"}"`}>${I("play", 20)} ${sma ? T(L("Petualangan Biologi · Kelas XI–XII", "Biology adventure · Grades 11–12")) : T(aStarted && !(sd ? sdP.done : S.adv.done) ? L("Lanjutkan", "Continue") : L("Mulai", "Start"))}</button>
        ${sma ? `<button class="btn" data-go="datax">${I("chart", 18)} ${T(L("Latihan membaca data · Kelas X", "Data-reading practice · Grade 10"))}${S.dataX ? " ✓" : ""}</button>` : ""}</div></section></div>`;
  const hero = `<section class="hero home2 ${sd ? "sdHero" : ""}" aria-label="${T(UI.chapter)}"><div id="heroStage"></div>${ART.hero()}
      ${sd ? `<div class="sdArt" aria-hidden="true">${ART.oxy()}</div>` : ""}<div class="heroTxt"><p class="greet">${T(g)}, <b>${esc(S.name || T(X.explorer))}</b></p>
      <span class="chip t heroTag">${T(L("Bab 01 · Sistem Pernapasan", "Chapter 01 · Respiratory System"))}</span>
      <h1>${T(L("Napas Pertama", "The First Breath"))}<small>The First Breath</small></h1><p>${T(goalTxt)}</p>
      <div class="row lvrow"><span class="chip y">${T(UI.depth)}: <b>${esc(lvName)}</b> · ${T(fase)}</span><button class="btn sm" data-act="chlevel">${T(L("Ganti jenjang", "Change level"))}</button></div></div></section>`;
  const tiles = sd ? [["sd", L("Buku Tubuhku", "My Body Book"), L(`${sdP.stickers || 0}/7 stiker · 7 titik organ bisa dijelajahi kapan saja`, `${sdP.stickers || 0}/7 stickers · explore all 7 organ stops any time`), "#FAC172", "spark"], ["sd", L("Peta perjalanan", "Journey map"), L("Lihat jalur udara di tubuh", "See the air's path in the body"), "#FF8357", "map"]]
    : [["atlas", X.nav.atlas, L("Materi 9 zona, dibuka di halaman yang relevan", "9 zones of material, opened at the right page"), "#018ABE", "atlas"], ["review", X.nav.review, L("Ulangi konsep yang perlu diperbaiki", "Revisit concepts that need work"), "#FAC172", "review"], ["progress", X.nav.progress, L("Progres per mode dan jurnalmu", "Progress per mode and your journal"), "#7EA00E", "chart"]];
  const tileH = `<div class="skills">${tiles.map(([k, t, sub, c, ic]) => `<button class="skill" ${k === "sd" ? 'data-act="sd"' : `data-go="${k}"`}><span class="bub ${c === "#FAC172" ? "dk" : ""}" style="background:${c}">${I(ic)}</span><span><b>${T(t)}</b><span>${esc(T(sub))}</span></span><span class="arr">${I("arrow", 18)}</span></button>`).join("")}</div>`;
  const explore = `<div class="sys" role="list">${X.systems.map(([n, ch, c, ok, ic, icon]) => `<button role="listitem" class="syscard ${ok ? "" : "soon"}" ${ok ? `data-go="learn"` : 'aria-disabled="true" tabindex="-1"'} style="--c:${c}"><span class="em" style="background:${c}22">${I(icon || "lungs", 26)}</span><b>${T(n)}</b><span class="chip ${ok ? "t" : "c"}">${T(ok ? X.open : X.soon)}</span></button>`).join("")}</div>`;
  const more = `<details class="more"><summary>${T(L("Lainnya: target harian, karakter, fakta, sistem tubuh lain", "More: daily goal, characters, facts, other body systems"))}</summary><div class="moreG">
      <div class="card goal"><h3>${T(X.goalT)}</h3><div class="ring sm"><svg viewBox="0 0 120 120" role="img" aria-label="${mins}/${goal} ${T(X.min)}"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--line)" stroke-width="12"/><circle cx="60" cy="60" r="50" fill="none" stroke="#7EA00E" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(314 * ring).toFixed(1)} 314" transform="rotate(-90 60 60)"/><text x="60" y="66" text-anchor="middle" font-size="22" font-weight="800" fill="currentColor">${mins}/${goal}</text></svg>
        <div><p class="dim" style="margin:4px 0 0">${T(L("Menit aktif hari ini (waktu diam tidak dihitung). Target opsional.", "Active minutes today (idle time isn't counted). Optional goal."))}</p></div></div></div>
      <div class="card friends"><h3>${T(L("Koleksi karakter", "Characters"))}</h3><ul>${X.friends.map(([k, n, d, c, ch]) => `<li style="--c:${c}"><span class="fav">${ART[k]()}</span><span style="flex:1;min-width:0"><b>${esc(T(n))} <span class="tag">${esc(T(ch))}</span></b><span class="dim">${esc(T(d))}</span></span></li>`).join("")}</ul></div>
      <div class="card fact"><div class="fh"><span class="av" style="background-position:33.333% 0"></span><h3>${T(X.factT)}</h3></div><p>${esc(T(dayFact()))}</p>${sd ? "" : `<button class="btn sm" data-go="progress">${T(L("Progres & Jurnal", "Progress & Journal"))}</button>`}</div>
      <div class="card"><h3>${T(L("Jelajahi tubuh manusia", "Explore the human body"))}</h3>${explore}</div></div></details>`;
  $("#home").innerHTML = shell("home", `<div class="dash home2 lv${lv}"><div>${hero}${doors}${tileH}${more}</div></div>`);
  bindCommon($("#home"));
  $$("[data-act=sd]", $("#home")).forEach((b) => (b.onclick = () => { AU.sfx("click"); openJunior(); }));
  $$("[data-act=chlevel]", $("#home")).forEach((b) => (b.onclick = async () => { await pickDepth(false); renderHome(); }));
  if (sd) world?.setActive(false); // SD dashboard is 2D only
  else if (world) { mountCanvas($("#heroStage")); world.setActive(true); } else if (want3D() && S.onboarded) ensureWorld().catch(() => {});
}

// ---------- modal ----------
function openModal(render) { if (!$("#modal").classList.contains("on")) R.modalReturn = document.activeElement; R.modalRender = () => { $("#dlg").innerHTML = render(); bindCommon($("#dlg")); R.modalBind?.(); }; R.modalRender(); $("#modal").classList.add("on"); setTimeout(() => $("#dlg").querySelector("button,select,input")?.focus(), 30); }
function closeModal() { const was = $("#modal").classList.contains("on"); $("#modal").classList.remove("on"); R.modalRender = null; R.modalBind = null; R.modalDismiss = null;
  if (was) { const r = R.modalReturn; R.modalReturn = null; setTimeout(() => { if (!$("#modal").classList.contains("on") && r?.isConnected) try { r.focus({ preventScroll: true }); } catch {} }, 0); } }
function trapFocus(e, box) { const f = $$('button:not([disabled]),[href],input,select,textarea,[tabindex]:not([tabindex="-1"])', box).filter((x) => x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1];
  if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } else if (!box.contains(document.activeElement)) { e.preventDefault(); a.focus(); } }
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal" && R.modalDismiss) R.modalDismiss(); });
function pickSystem() {
  return new Promise((res) => {
    R.modalDismiss = () => { closeModal(); res(null); };
    R.modalBind = () => { $$("[data-sys]", $("#dlg")).forEach((b) => (b.onclick = () => { closeModal(); res(b.dataset.sys); })); $("#dlg [data-x]").onclick = R.modalDismiss; };
    openModal(() => `<h2>${T(X.pickSystem)}</h2><p class="muted">${T(L("Sistem yang sudah terbit bebas dipilih. Yang belum terbit hanya informasi.", "Published systems are free to choose. Unpublished ones are information only."))}</p>
      <div class="cards">${SYSTEMS.map((s) => `<button class="pick" ${s.ready ? `data-sys="${s.id}"` : "disabled"}><span class="chip ${s.ready ? "t" : "c"}">${T(s.ready ? X.open : X.soon)}</span><b>${T(s.name)}</b><span>${T(s.who)}</span></button>`).join("")}</div>
      <div class="row"><button class="btn" data-x>${T(UI.back)}</button></div>`);
  });
}
function pickDepth(required = true) {
  return new Promise((res) => {
    let sel = S.depth;
    R.modalDismiss = required && !S.depth ? null : () => { closeModal(); res(S.depth); };
    R.modalBind = () => {
      $$("[data-depth]", $("#dlg")).forEach((b) => (b.onclick = () => { sel = b.dataset.depth; $$("[data-depth]", $("#dlg")).forEach((x) => x.setAttribute("aria-pressed", x.dataset.depth === sel)); $("#dlg [data-ok]").disabled = !sel; }));
      $("#dlg [data-ok]").onclick = () => { const changed = S.depth && S.depth !== sel; if (changed) switchGrade(S.depth, sel); S.depth = sel; save(); applyPrefs(); closeModal(); if (changed) toast(T(L("Jenjang diganti. Progres tiap jenjang disimpan terpisah.", "Level changed. Each level keeps its own progress."))); res(sel); };
      const x = $("#dlg [data-x]"); if (x) x.onclick = () => { closeModal(); res(null); };
    };
    openModal(() => `<h2>${T(X.pickDepth)}</h2><p class="muted">${T(X.depthNote)}</p>
      <div class="cards">${DEPTHS.map((d, i) => `<button class="pick" data-depth="${d.id}" aria-pressed="${sel === d.id}"><span class="chip ${["c", "t", "m"][i]}">${T(X.depthLook[i])}</span><b>${T(d.name)}</b><span>${T(d.desc)}</span></button>`).join("")}</div>
      <div class="row"><button class="btn pri" data-ok ${sel ? "" : "disabled"}>${T(X.saveGo)}</button><button class="btn" data-x>${T(UI.back)}</button></div>`);
  });
}
function intro() {
  return new Promise((res) => {
    R.modalDismiss = () => { closeModal(); res(null); };
    R.modalBind = () => {
      $$("[data-scn]", $("#dlg")).forEach((b) => (b.onclick = () => { S.scenario = b.dataset.scn; save(); R.modalRender(); }));
      $("#dlg [data-chdepth]").onclick = async () => { closeModal(); await pickDepth(false); if (S.depth === "F") { res(null); return openJunior(); } intro().then(res); };
      $("#dlg [data-fresh]").onclick = () => { S.scenario = "healthy"; save(); closeModal(); res("fresh"); };
      const r = $("#dlg [data-resume]"); if (r) r.onclick = () => { closeModal(); res("resume"); };
      $("#dlg [data-x]").onclick = R.modalDismiss;
    };
    openModal(() => {
      const can = S.adv.started && !S.adv.done && (S.adv.zone > 0 || S.adv.beat > 0); const z = ZONES[S.adv.zone];
      return `<div class="row" style="align-items:center;gap:16px;margin-bottom:10px"><div class="pt" style="background-position:33.333% 0;width:76px;height:76px"></div><div><span class="chip t">Chapter 01 · Oxy (O₂)</span><h2 style="margin-top:8px">${T(UI.chapter)}</h2></div></div>
        <p class="muted">${T(L("Oksi adalah nama panggilan untuk satu molekul O₂. Kamu menjadi pengamat aktif: mengikuti lintasannya, membuka struktur, dan menguji penjelasan. Kamu tidak mengendalikan molekul secara fisik.", "Oxy is the nickname for one O₂ molecule. You are an active observer: follow its route, open structures and test explanations. You don’t steer the molecule physically."))}</p>
        <div class="card" style="margin:14px 0;box-shadow:none"><b>${T(X.introGoals)}</b><p class="muted" style="margin:6px 0 0">${T(X.goals)}</p></div>
        <div class="row spread"><b>${T(S.depth === "A" ? L("Kasus pembuka", "Opening case") : L("Tujuan", "Goal"))}</b><button class="chip y" data-chdepth>${T(UI.depth)}: <b>${T(DEPTHS.find((d) => d.id === S.depth)?.name)}</b> ✎</button></div>
        ${S.depth === "A" ? `<div class="card casec" style="box-shadow:none"><b>${T(L("Mengapa napas dan denyut berubah setelah aktivitas?", "Why do breathing and pulse change after activity?"))}</b><p class="muted" style="margin:6px 0 0">${T(L("Mulai dari kondisi istirahat: 16 napas/menit, 74 denyut/menit (data rekaan). Kumpulkan bukti di paru, alveolus–kapiler, dan jaringan; perbandingan setelah aktivitas muncul di akhir.", "Start at rest: 16 breaths/min, 74 beats/min (made-up data). Gather evidence in the lungs, alveolus–capillary and tissues; the after-activity comparison comes at the end."))}</p></div>`
          : `<div class="card casec" style="box-shadow:none"><b>${T(L("Bandingkan saluran normal dengan saluran yang menyempit.", "Compare a normal airway with a narrowed one."))}</b><p class="muted" style="margin:6px 0 0">${T(L("Mulai dari kondisi istirahat. Ada 4 misi inti; setiap misi meminta satu pengamatan dan satu alasan. Zona lain bebas dijelajahi.", "Start at rest. There are 4 core missions; each asks for one observation and one reason. The other zones are free to explore."))}</p></div>`}
        <p class="dim">${T(X.rules)} ${T(UI.sliceNote)}</p>
        <div class="row">${can ? `<button class="btn pri" data-resume>${I("play", 20)} ${T(X.resumeAt)} ${esc(z.id)} · ${esc(T(z.name))}</button><button class="btn" data-fresh>${T(X.startFresh)}</button>` : `<button class="btn pri" data-fresh>${I("play", 20)} ${T(UI.start)}</button>`}<button class="btn" data-x>${T(UI.back)}</button></div>`;
    });
  });
}
// ---------- SD mode: the 2D storybook "Petualangan Oksi" (sd.html), shown over the app ----------
// Bridge (Master Revision Book PV-080/083): same-origin messages only, from this iframe only; no reload on reopen
// (SD keeps its own progress in "physioverse.sd.v1"); settings are pushed to it live.
const sdSettings = () => ({ type: "pv:settings", lang: S.lang, theme: S.theme === "dark" ? "dark" : "light", reduced: !!S.reduced, textScale: S.textScale || 1, voice: S.voice !== false, rate: S.voiceRate || 1 });
function sendJunior(msg) { const fr = $("#junior iframe"); try { fr?.contentWindow?.postMessage(msg, location.origin); } catch {} }
// SMA · Kelas X door: a short data-reading practice that opens straight away (Lembar Detail Revisi)
function openDataX() { openMission(DATAX, { ctx: "practice", depth: "A" }).then((ev) => { S.dataX = { ev, at: Date.now() }; save(); if (R.screen === "home") renderHome(); }); }
function coreProgress(d = S.depth) {
  if (d === "F") return { n: S.sd?.core || 0, t: 3, u: L("adegan inti", "core scenes") };
  if (d === "I") return { n: CORE.I.filter((z) => ["answered", "needs_review"].includes(S.missions[z]?.assess)).length, t: 4, u: L("misi inti", "core missions") };
  if (d === "A") return { n: CORE.A.filter((z) => z === "CASE" ? !!S.caseA : ["answered", "needs_review"].includes(S.missions[z]?.assess)).length, t: 4, u: L("tahap kasus", "case stages") };
  return null;
}
function openJunior() {
  world?.setActive(false); AU.stopVoice(); AU.ambience(null); AU.music("adventure");
  let box = $("#junior");
  if (!box) {
    box = document.createElement("div"); box.id = "junior"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", S.lang === "en" ? "Oxy's Adventure · Primary" : "Petualangan Oksi · SD");
    box.innerHTML = `<iframe src="sd.html" title="${S.lang === "en" ? "Oxy's Adventure" : "Petualangan Oksi"}"></iframe>`;
    document.body.appendChild(box);
  } else sendJunior(sdSettings());
  R.junior = true; R.sdReturn = document.activeElement; box.classList.add("on");
  setTimeout(() => $("#junior iframe")?.focus(), 60);
}
function closeJunior() { const box = $("#junior"); if (box) box.classList.remove("on"); sendJunior({ type: "pv:hidden" }); R.junior = false; goHome(); try { R.sdReturn?.focus?.(); } catch {} }
addEventListener("message", (e) => {
  const fr = $("#junior iframe");
  if (!fr || e.source !== fr.contentWindow || e.origin !== location.origin) return;
  const d = e.data || {}, type = typeof d === "string" ? d : d.type;
  if (type === "pv:ready") { sendJunior(sdSettings()); S.sd = { next: d.next || 0, stickers: d.stickers || 0, done: !!d.done, core: d.core || 0 }; save(); }
  else if (type === "pv:progress") { S.sd = { ...(S.sd || {}), next: d.next || 0, stickers: d.stickers || 0, done: !!d.done, core: d.core || 0 }; save(); }
  else if (type === "pv:complete") { S.sd = { ...(S.sd || {}), quiz: { score: d.score, total: d.total } }; save(); }
  else if (type === "pv:active") R.lastAct = Date.now();
  else if (type === "pv:close" && R.junior) closeJunior();
});
async function startAdventure(skipSys = false) {
  if (!skipSys) { const sys = await pickSystem(); if (!sys) return; }
  if (!S.depth) { const d = await pickDepth(true); if (!d) return; }
  if (S.depth === "F") return openJunior();
  const how = await intro(); if (!how) return;
  if (how === "fresh") { S.adv = { started: true, zone: 0, beat: 0, completed: S.adv.completed || [], done: false }; save(); }
  if (!S.cinematicSeen && how === "fresh") await playCinematic();
  enterZone(how === "fresh" ? 0 : S.adv.zone, how === "fresh" ? 0 : S.adv.beat);
}
async function resumeAdventure() {
  if (!S.depth) { const d = await pickDepth(true); if (!d) return; }
  if (S.depth === "F") return openJunior();
  enterZone(S.adv.zone, S.adv.beat);
}

// ---------- cinematic ----------
async function playCinematic() {
  const tok = ++R.run; let skip = false;
  await fade(true);
  show("cine"); world?.setStyle(depthLevel());
  world?.loadZone("Z00", { mode: "cinematic", s: 0.32 }); world?.setExpression("curious");
  const el = $("#cine");
  el.innerHTML = `<div class="bars" style="top:0"></div><div class="bars" style="bottom:0"></div>
    <div class="inset glass" id="cinset"></div><div class="title" id="ctitle"><div><span class="chip t">PhysioVerse · Chapter 01</span><h1>${T(UI.chapter)}</h1><p>${T(L("Sistem Pernapasan", "Respiratory System"))}</p></div></div>
    <div class="sub" id="csub" aria-live="polite"></div><button class="btn skip" id="cskip">${T(UI.skipCine)} ⏭</button>`;
  $("#cskip").onclick = () => { skip = true; AU.stopVoice(); };
  await fade(false);
  for (const c of CINEMATIC) {
    if (skip || tok !== R.run) break;
    world?.setShot(c.shot);
    if (c.shot === "oxy") { world?.setExpression("curious"); world?.react("wave"); }
    $("#cinset").style.display = c.shot === "diaphragm" ? "block" : "none";
    if (c.shot === "diaphragm") $("#cinset").innerHTML = diagram("diaphragm", T, { animate: !S.reduced });
    $("#ctitle").style.display = c.shot === "title" ? "grid" : "none";
    const ln = lineOf(c.id.toLowerCase().replace("-", ""), c.t, c.sp), txt = T(ln.t);
    cueOxy(ln);
    $("#csub").innerHTML = `<small>${ln.sp === "oxy" ? (S.lang === "en" ? "Oxy" : "Oksi") : T(UI.narrator)}</small>${esc(txt)}`;
    let ended = false; const t0 = Date.now(), cap = readMs(txt, 11000) + 1500;
    AU.speak(ln.audio, txt, ln.sp, { onStart: () => ln.sp === "oxy" && world?.setTalking(true), onEnd: () => { ended = true; world?.setTalking(false); } });
    if (c.shot === "title") AU.sfx("whoosh");
    while (!skip && tok === R.run && (Date.now() - t0 < 4600 || (!ended && Date.now() - t0 < cap))) await sleep(100);
  }
  world?.setShot(null); world?.setTalking(false);
  S.cinematicSeen = true; save();
  await fade(true);
}

// ---------- adventure ----------
async function enterZone(i, beat = 0) {
  if (!world && !S.no3d) { const w = await ensureWorld(true); if (w === undefined) return; }
  const tok = ++R.run;
  R.zi = i; R.beat = beat; R.ret = null; R.dialog = null; R.cue = null; R.mission = null; R.log = [];
  const Z = ZONES[i];
  await fade(true); if (tok !== R.run) return;
  closeModal(); closePanel(); AU.stopVoice();
  show("hud");
  world?.setStyle(depthLevel());
  world?.loadZone(Z.id, { scenario: S.scenario, s: ANCH[beat] });
  if (Z.id === "Z07") world?.setParams({ rate: S.scenario === "thick" ? 0.5 : 1, grad: 1 });
  S.adv.started = true; S.adv.zone = i; S.adv.beat = beat;
  const m = (S.missions[Z.id] ||= { narrative: "not_started", assess: "not_started" });
  if (m.narrative === "not_started") m.narrative = "in_progress";
  save();
  renderHUD();
  await fade(false); if (tok !== R.run) return;
  world?.react("wave"); AU.sfx("whoosh"); AU.ambience(Z.id);
  runBeat(beat, tok, true);
}
async function runBeat(b, tok, first = false) {
  const Z = ZONES[R.zi], bt = Z.beats[b];
  R.beat = b; S.adv.beat = b; save();
  if (!first) await world?.travelTo(ANCH[b], 3.2);
  if (tok !== R.run) return;
  world?.setExpression(bt.ex || "neutral");
  if (bt.ex === "surprised") world?.react("wow");
  R.cue = bt.hs || null;
  if (bt.bind) { await world?.playEvent("bind"); if (tok !== R.run) return; AU.sfx("pop"); }
  if (b === 0 && S.scenario !== "healthy" && R.zi === 0) await showDialog("narrator", SCENARIOS.find((s) => s.id === S.scenario).line, tok, "scn_" + S.scenario);
  await showDialog(bt.sp, bt.t, tok, `${Z.id.toLowerCase()}_b${b}`); if (tok !== R.run) return;
  if (bt.mission && isCore(Z)) { await missionBeat(Z, tok); if (tok !== R.run) return; }
  if (bt.transfer) { R.dialog = null; paintDialog(); AU.sfx("whoosh"); await world?.playEvent("transfer"); if (tok !== R.run) return; }
  if (b < Z.beats.length - 1) runBeat(b + 1, tok); else exitZone(tok);
}
function exitZone(tok) {
  const Z = ZONES[R.zi];
  S.missions[Z.id].narrative = "completed";
  if (!S.adv.completed.includes(Z.id)) S.adv.completed.push(Z.id);
  save();
  const rt = ROUTE[S.depth] || ZONES.map((_, i) => i), nx = rt.find((i) => i > R.zi);
  if (nx !== undefined) enterZone(nx, 0);
  else if (S.depth === "A" && !S.caseA) runCase(tok);
  else ending(tok);
}
// SMA final mission: compare rest vs after-activity data and give a claim with its limit (3 points)
async function runCase(tok) {
  await showDialog("narrator", L("Kembali ke kasus awal: mengapa napas dan denyut berubah setelah aktivitas? Gunakan kedua data.", "Back to the opening case: why do breathing and pulse change after activity? Use both data sets."), tok, "case_intro"); if (tok !== R.run) return;
  R.dialog = null; paintDialog();
  const ev = await openMission(CASEZ, { ctx: "adventure", depth: "A" }); if (tok !== R.run) return;
  if (ev !== "deferred") await reflect(CASEZ);
  ending(tok);
}
async function ending(tok) {
  world?.setExpression("recap");
  for (const e of ENDING) { await showDialog(e.sp, e.t, tok, e.id.toLowerCase().replace("-", "")); if (tok !== R.run) return; }
  S.adv.done = true; save();
  world?.react("celebrate"); confetti(140); AU.sfx("correct");
  await sleep(900); await fade(true); show("recap"); renderRecap(); await fade(false);
}
function showDialog(sp0, t0, tok, baseId) {
  const ln = lineOf(baseId, t0, sp0), sp = ln.sp, t = ln.t, audioId = ln.audio;
  cueOxy(ln); // expression & motion cue from the script (A01–A16); binding/transfer poses stay with their events
  return new Promise((res) => {
    R.dialog = { sp, t, res, tok, full: false, shown: 0, audioId }; (R.log ||= []).push({ sp, t }); if (R.log.length > 60) R.log.shift();
    R.lastAct = Date.now();
    paintDialog();
    const text = T(t);
    if (sp === "oxy") world?.setTalking(true);
    if (world) world.eryTalking = sp === "ery"; // Ery's own mouth moves on her lines (Z08)
    if (sp === "ery" && !S.voice && world) setTimeout(() => { if (world) world.eryTalking = false; }, Math.min(4000, 400 + text.length * 35));
    AU.speak(audioId, text, sp, { onStart: () => sp === "oxy" && world?.setTalking(true), onEnd: () => { world?.setTalking(false); if (world) world.eryTalking = false; } });
    if (!S.voice && sp === "oxy") setTimeout(() => world?.setTalking(false), Math.min(4000, 400 + text.length * 35));
  });
}
function paintDialog(noType = false) {
  const d = R.dialog, box = $("#dialog");
  if (!box) return;
  if (!d) { box.style.display = "none"; return; }
  box.style.display = "flex";
  const who = d.sp === "oxy" ? (S.lang === "en" ? "Oxy" : "Oksi") : d.sp === "ery" ? "Ery" : T(UI.narrator);
  const ex = { neutral: 0, curious: 1, delighted: 2, focused: 3, surprised: 4, concerned: 5 }[world?.expr] ?? 1;
  const pt = d.sp === "oxy" ? `<div class="pt" style="background-position:${(ex % 4) * 33.333}% ${Math.floor(ex / 4) * 33.333}%"></div>` : `<div class="pt ${d.sp === "ery" ? "ery" : "nar"}"></div>`;
  box.innerHTML = `${pt}<div class="dtxt"><div class="who ${d.sp === "oxy" ? "oxy" : ""}">${esc(who)}${d.sp === "ery" ? `<span class="chip c">cameo</span>` : ""}</div><p id="dline" aria-hidden="true"></p><p class="sr" id="dsr" aria-live="polite"></p></div>
    <div class="dact"><button class="btn ico ghost" id="dback" aria-label="${T(L("Baris sebelumnya", "Previous line"))}" title="${T(L("Sebelumnya", "Previous"))}" ${(R.log || []).length > 1 ? "" : "disabled"}>${I("back", 18)}</button><button class="btn ico ghost" id="drep" aria-label="${T(L("Putar ulang suara", "Replay voice"))}" title="${T(L("Putar ulang", "Replay"))}">${I("vol", 18)}</button><button class="btn ico ghost" id="dlog" aria-label="${T(L("Transkrip", "Transcript"))}" title="${T(L("Transkrip", "Transcript"))}">${I("book", 18)}</button><button class="btn pri" id="dnext">${T(UI.next)} ${I("chev", 18)}</button></div>`;
  const text = T(d.t), p = $("#dline");
  $("#dsr").textContent = `${who}: ${text}`; // screen readers get the whole line once, never the typewriter letters
  if (S.reduced || noType || d.full) { p.textContent = text; d.full = true; }
  else { let i = d.shown || 0; const step = () => { if (R.dialog !== d) return; i = Math.min(text.length, i + 2); d.shown = i; p.textContent = text.slice(0, i); if (i < text.length) requestAnimationFrame(step); else d.full = true; }; step(); }
  $("#dnext").onclick = advanceDialog;
  $("#drep").onclick = () => { AU.unlock(); const was = S.voice; S.voice = true; AU.speak(d.audioId, T(d.t), d.sp, { onEnd: () => world?.setTalking(false) }); S.voice = was; };
  $("#dlog").onclick = openTranscript;
  $("#dback").onclick = () => { // peek at the previous line; Next or Back again returns to the current one
    const prev = (R.log || [])[(R.log || []).length - 2]; if (!prev) return;
    if (d.peek) { d.peek = false; d.full = true; paintDialog(true); return; }
    d.peek = true; p.innerHTML = `<span class="dim">${T(L("Sebelumnya", "Previous"))} · ${esc(prev.sp === "oxy" ? (S.lang === "en" ? "Oxy" : "Oksi") : prev.sp === "ery" ? "Ery" : T(UI.narrator))}</span><br>${esc(T(prev.t))}`; $("#dsr").textContent = T(prev.t);
    $("#dnext").onclick = () => { d.peek = false; d.full = true; paintDialog(true); $("#dnext").onclick = advanceDialog; };
  };
}
function openTranscript() {
  const who = (sp) => (sp === "oxy" ? (S.lang === "en" ? "Oxy" : "Oksi") : sp === "ery" ? "Ery" : T(UI.narrator));
  openPanel(() => `<div class="ph"><h3>${T(L("Transkrip", "Transcript"))}</h3><button class="btn ico ghost" data-close aria-label="${T(UI.close)}">${I("x")}</button></div>
    <p class="dim">${T(L("Baris yang sudah diucapkan di zona ini. Baca ulang kapan saja.", "Lines spoken so far in this zone. Read them again any time."))}</p>
    <ol class="tlog">${(R.log || []).map((l) => `<li><b>${esc(who(l.sp))}</b> ${esc(T(l.t))}</li>`).join("") || `<li class="dim">—</li>`}</ol>`);
}
function advanceDialog() {
  const d = R.dialog; if (!d) return;
  if (!d.full) { d.full = true; $("#dline").textContent = T(d.t); return; }
  AU.sfx("click"); AU.stopVoice(); world?.setTalking(false); R.dialog = null; paintDialog(); d.res();
}
async function missionBeat(Z, tok) {
  const m = S.missions[Z.id];
  if (["answered", "needs_review", "deferred"].includes(m.assess)) {
    const again = await new Promise((res) => {
      R.dialog = { sp: "narrator", t: X.missionDone, full: true, res: () => res(false) }; paintDialog(true);
      const act = $("#dialog .dact"); const b = document.createElement("button"); b.className = "btn soft"; b.textContent = T(X.again); b.onclick = () => { R.dialog = null; paintDialog(); res(true); }; act.prepend(b);
    });
    if (tok !== R.run) return;
    if (!again) { world?.reveal(Z.reveal || (Z.id === "Z00" ? "flow" : ""), true); return; }
  }
  if (!OBS[S.depth]?.[Z.id] && !Z.hotspots.some((h) => S.discoveries[Z.id + ":" + h.id])) { await observeFirst(Z, tok); if (tok !== R.run) return; }
  world?.setExpression("focused");
  const ev = await openMission(Z, { ctx: "adventure" });
  if (tok !== R.run) return;
  world?.reveal(Z.reveal || (Z.id === "Z00" ? "flow" : ""), true);
  world?.setExpression(ev === "deferred" ? "neutral" : "delighted");
  if (ev !== "deferred") { await reflect(Z); }
}
// short reflection after a mission (doc §15): optional, never graded, saved to the Journal
function reflect(Z) {
  return new Promise((res) => {
    let feel = null;
    const done = (save1) => { if (save1) { (S.journal ||= []).push({ kind: "reflection", zone: Z.id, depth: S.depth, feel, text: ($("#reflIn")?.value || "").trim().slice(0, 400), at: new Date().toISOString() }); save(); toast(T(L("Refleksi tersimpan di Jurnal.", "Reflection saved to the Journal."))); } closeModal(); res(); };
    R.modalDismiss = () => done(false);
    R.modalBind = () => { const d = $("#dlg");
      $$("[data-feel]", d).forEach((b) => (b.onclick = () => { feel = b.dataset.feel; $$("[data-feel]", d).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); }));
      $("[data-save]", d).onclick = () => done(true); $("[data-skipr]", d).onclick = () => done(false); };
    openModal(() => `<span class="chip m">${I("journal", 14)} ${T(L("Refleksi singkat", "Quick reflection"))}</span><h2>${esc(Z.id)} · ${esc(T(Z.name))}</h2>
      <p class="muted">${T(L("Bagaimana pemahamanmu sekarang?", "How does your understanding feel now?"))}</p>
      <div class="seg" role="group">${[["clear", L("Sudah jelas", "Clear")], ["partly", L("Sebagian", "Partly")], ["unsure", L("Masih bingung", "Still unsure")]].map(([k, t]) => `<button data-feel="${k}" aria-pressed="false">${T(t)}</button>`).join("")}</div>
      <label for="reflIn" class="dim" style="display:block;margin-top:12px">${T(L("Satu hal yang kamu pelajari atau masih kamu tanyakan (opsional):", "One thing you learned or still wonder about (optional):"))}</label>
      <textarea id="reflIn" rows="2" class="bk"></textarea>
      <div class="row spread" style="margin-top:12px"><button class="btn ghost" data-skipr>${T(L("Lewati", "Skip"))}</button><button class="btn pri" data-save>${T(L("Simpan ke Jurnal", "Save to Journal"))}</button></div>`);
  });
}

// ---------- HUD ----------
function renderHUD() {
  const Z = ZONES[R.zi];
  const scn = SCENARIOS.find((s) => s.id === S.scenario);
  $("#hud").innerHTML = `<div id="hs"></div><div id="labels"></div>
    <div class="top">
      <button class="btn ico hb" id="pauseB" aria-label="${T(UI.pause)}">${I("pause")}</button>
      <div class="loc glass" style="box-shadow:inset 5px 0 0 ${ZCOL[R.zi]},var(--shadow2)"><b>${esc(Z.id)} · ${esc(T(Z.name))}</b><small>${T(X.act)} ${Z.act}: ${esc(T(ACTS[Z.act]))}${T(ACTS[Z.act]) === T(Z.title) ? "" : ` · ${esc(T(Z.title))}`}</small></div>
      <span style="flex:1"></span>
      <span class="chip hb hidem">${T(X.scen)}: <b>${esc(T(scn.name))}</b></span>
      <button class="chip y hidem" id="depthB">${T(UI.depth)}: <b>${esc(T(DEPTHS.find((d) => d.id === S.depth)?.name))}</b></button>
      <button class="btn ico hb" id="mapB" aria-label="${T(UI.map)}" aria-expanded="false">${I("map")}</button>
      <button class="btn ico hb hidem" data-act="theme" aria-label="${T(X.theme)}">${I(S.theme === "dark" ? "moon" : "sun")}</button>
      ${langSeg()}
    </div>
    <div id="toolbar">
      <button class="btn sm" id="scanB">${I("search", 18)} <span>${T(L("Pindai", "Scan"))}</span></button>
      ${world && !S.no3d ? `<button class="btn sm" id="resetB" title="${T(L("Kembalikan arah kamera (tombol 0)", "Reset camera direction (key 0)"))}">${I("reset", 18)} <span>${T(L("Atur ulang kamera", "Reset camera"))}</span></button>` : ""}
      <button class="btn sm" id="studyB">${I("book", 18)} <span>${T(X.study)}</span></button>
      <button class="btn sm" data-go="atlas">${I("atlas", 18)} <span>${T(X.nav.atlas)}</span></button>
      ${Z.sim && S.depth === "A" ? `<button class="btn sm" data-go="lab">${I("lab", 18)} <span>${T(L("Coba model", "Try the model"))}</span></button>` : ""}
    </div>
    <nav id="minimap" class="glass" aria-label="${T(UI.map)}"><ol>${ZONES.map((z, i) => `<li style="--zc:${ZCOL[i]}" class="${i === R.zi ? "cur" : ""} ${S.adv.completed.includes(z.id) ? "done" : ""}"><button data-mz="${i}"><i></i><span><b>${z.id}</b> ${esc(T(z.name))}</span></button></li>`).join("")}</ol>
      <p class="dim" style="margin:8px 4px 0">${T(L("Ketuk zona untuk membukanya di Atlas (Oksi tidak dipindah).", "Tap a zone to open it in the Atlas (Oxy isn’t moved)."))}</p></nav>
    <div class="scale glass" aria-label="${T(L("Skala", "Scale"))}">${["Tubuh|Body", "Organ|Organ", "Jaringan|Tissue", "Sel & molekul|Cell & molecule"].map((n, k) => `<span class="${k === SCALE[Z.id] ? "on" : ""}">${esc(n.split("|")[S.lang === "en" ? 1 : 0])}</span>`).join("")}<small>${T(L("ilustrasi diperbesar", "magnified illustration"))}</small></div>
    ${S.depth === "A" && (Z.id === "Z07" || Z.id === "Z08") ? `<details class="pdata glass"><summary><b>${T(L("Kartu angka acuan: tekanan parsial", "Reference card: partial pressures"))}</b></summary><table><tr><th></th><th>PO₂</th><th>PCO₂</th></tr><tr><td>${T(L("Udara alveolus", "Alveolar air"))}</td><td>~100</td><td>~40</td></tr><tr><td>${T(L("Darah vena (masuk kapiler)", "Venous blood (entering)"))}</td><td>~40</td><td>~45</td></tr></table><small>mmHg · ${T(L("nilai khas saat istirahat; bisa berbeda", "typical resting values; can vary"))}</small></details>` : ""}
    <div id="dialog" class="glass" role="region" aria-label="${T(L("Dialog", "Dialogue"))}" style="display:none"></div>`;
  bindCommon($("#hud"));
  $("#pauseB").onclick = openPause;
  $("#depthB").onclick = async () => { await pickDepth(false); if (S.depth === "F") return openJunior(); renderHUD(); paintDialog(true); };
  $("#mapB").onclick = () => { const mm = $("#minimap"); mm.classList.toggle("on"); $("#mapB").setAttribute("aria-expanded", mm.classList.contains("on")); };
  // jump straight to a reached checkpoint (no long camera ride); zones not reached yet open as an Atlas preview
  $$("[data-mz]").forEach((b) => { const i = +b.dataset.mz, reached = S.adv.completed.includes(ZONES[i].id) || i <= S.adv.zone;
    b.title = T(reached ? L("Lompat ke zona ini", "Jump to this zone") : L("Pratinjau di Atlas", "Preview in the Atlas"));
    b.onclick = () => (reached && i !== R.zi ? enterZone(i, 0) : openAtlas(i)); });
  $("#studyB").onclick = () => openStudy(Z); $("#scanB").onclick = scanZone; if ($("#resetB")) $("#resetB").onclick = () => world?.resetView();
  R.hsEls.clear(); mountFlat($("#hud"), Z);
  paintDialog(true);
}
function openPause() {
  world?.setActive(false); AU.stopVoice();
  R.modalDismiss = () => { closeModal(); world?.setActive(true); };
  R.modalBind = () => { $("#dlg [data-resume]").onclick = R.modalDismiss; $("#dlg [data-home]").onclick = () => { save(); toast(T(X.saved)); goHome(); }; $("#dlg [data-wipe0]").onclick = () => { closeModal(); openWipe(() => openPause()); }; };
  openModal(() => `<h2>${T(X.pauseT)}</h2><p class="muted">${esc(ZONES[R.zi].id)} · ${esc(T(ZONES[R.zi].name))} — ${T(L("posisi, langkah cerita, dan kondisi tersimpan.", "position, story step and condition are saved."))}</p>
    <div class="cards"><button class="pick" data-resume><b>${I("play", 20)} ${T(UI.resume)}</b></button><button class="pick" data-go="atlas"><b>${T(X.nav.atlas)}</b><span>${T(L("kembali ke titik yang sama", "returns to the same point"))}</span></button>
    ${S.depth === "A" && ZONES[R.zi].sim ? `<button class="pick" data-go="lab"><b>${T(L("Coba model", "Try the model"))}</b><span>${T(L("ubah satu faktor, lalu kembali ke cerita", "change one factor, then return to the story"))}</span></button>` : ""}<button class="pick" data-act="settings"><b>${T(UI.settings)}</b><span>${T(L("tema, suara, kualitas", "theme, audio, quality"))}</span></button></div>
    <div class="row spread"><button class="btn" data-home>${T(X.saveHome)}</button><button class="btn sm danger" data-wipe0>${I("trash", 16)} ${T(X.wipeJ)}</button></div>`);
}

// ---------- Oxy bubble, gaze & taps ----------
function bubbleHost() { return R.screen === "home" ? $("#heroStage") : R.screen === "hud" ? $("#hud") : null; }
function hideBubble() { $$(".bubble").forEach((b) => b.remove()); R.bubbleUntil = 0; }
function sayBubble(text, ms = 3200, voiceId, speakIt = true) {
  const host = bubbleHost(); if (!host) return;
  hideBubble(); const b = document.createElement("div"); b.className = "bubble"; b.textContent = text; b.setAttribute("role", "status"); host.appendChild(b);
  R.bubble = b; R.bubbleUntil = Date.now() + ms;
  if (speakIt && !R.dialog) { world?.setTalking(true); AU.speak(voiceId, text, "oxy", { onEnd: () => world?.setTalking(false) }); if (!S.voice) setTimeout(() => world?.setTalking(false), Math.min(6000, 300 + text.length * 35)); }
}
function tapOxy() {
  R.lastAct = Date.now();
  const key = R.screen === "home" ? "HOME" : ZONES[R.zi].id, list = FACTS[key] || FACTS.HOME;
  const i = R.factI++ % list.length;
  world?.react("tap"); AU.sfx("pop");
  const ln = lineOf(`fact_${key.toLowerCase()}_${i}`, list[i], "oxy"), txt = T(ln.t);
  setTimeout(() => cueOxy(ln), 700);
  sayBubble(txt, readMs(txt, 3600), ln.audio, !R.dialog);
}
function oxyReact(kind, lineKey) {
  const k = { correct: "celebrate", wrong: "oops", hint: "think", skip: "wave", wow: "wow" }[kind] || kind;
  world?.react(k);
  if (lineKey && REACT[lineKey]) { const i = (Math.random() * REACT[lineKey].length) | 0, ln = lineOf(`react_${lineKey}_${i}`, REACT[lineKey][i], "oxy"), txt = T(ln.t); sayBubble(txt, readMs(txt, 2800), ln.audio, false); }
}
function confetti(n = 80) {
  if (S.reduced) return;
  const cv = $("#confetti"), x = cv.getContext("2d"); cv.width = innerWidth; cv.height = innerHeight;
  const cols = ["#FF8357", "#FAC172", "#ADC965", "#54C0CC", "#018ABE", "#8474A1", "#CCABD8", "#86E3CE"];
  const ps = Array.from({ length: n }, () => ({ x: innerWidth * (0.3 + Math.random() * 0.4), y: innerHeight * 0.55, vx: (Math.random() - 0.5) * 12, vy: -8 - Math.random() * 10, r: 4 + Math.random() * 5, c: pick(cols), a: Math.random() * 6, s: Math.random() < 0.5 }));
  let f = 0; const step = () => { x.clearRect(0, 0, cv.width, cv.height); for (const p of ps) { p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.a += 0.15; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; if (p.s) x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); else { x.beginPath(); x.arc(0, 0, p.r * 0.7, 0, 7); x.fill(); } x.restore(); } if (++f < 110) requestAnimationFrame(step); else x.clearRect(0, 0, cv.width, cv.height); };
  step();
}

// hotspots: projected each frame from the 3D zone; bubble follows Oxy
function observeFirst(Z, tok) {
  return new Promise((res) => {
    const hs = Z.beats.find((b) => b.mission)?.hs || Z.hotspots[0].id; R.cue = hs; R.waitObs = { z: Z.id, res };
    R.dialog = { sp: "narrator", t: L("Sebelum menjawab, amati dulu: ketuk satu titik bercahaya di sekitarmu.", "Before answering, observe first: tap one glowing point around you."), full: true, res: () => {} }; paintDialog(true);
    const nx = $("#dnext"); if (nx) { nx.innerHTML = `${I("search", 18)} ${T(L("Pindai", "Scan"))}`; nx.onclick = () => scanZone(); }
  }).then(() => { R.waitObs = null; R.dialog = null; paintDialog(); });
}
// scan: briefly highlights every observation point in view and announces how many (PV-044)
function scanZone() { // highlight every observation point AND list them, so no one needs precise 3D tapping (doc §18)
  const L0 = hsLayer(); if (L0) { L0.classList.add("scan"); setTimeout(() => L0.classList.remove("scan"), 2600); } AU.sfx("hint");
  const Z = zoneForScreen(); if (!Z) return;
  openPanel(() => `<div class="ph"><h3>${I("search", 18)} ${T(L("Titik amatan", "Observation points"))}</h3><button class="btn ico ghost" data-close aria-label="${T(UI.close)}">${I("x")}</button></div>
    <p class="dim">${esc(Z.id)} · ${esc(T(Z.name))} — ${T(L("pilih satu untuk diamati.", "pick one to observe."))}</p>
    <div class="flist">${Z.hotspots.map((h) => `<button class="btn sm" data-sh="${h.id}">${S.discoveries[Z.id + ":" + h.id] ? "✓ " : ""}${esc(T(h.t))}</button>`).join("")}</div>`);
  setTimeout(() => $$("[data-sh]").forEach((b) => (b.onclick = () => openHotspot(Z, Z.hotspots.find((h) => h.id === b.dataset.sh)))), 0);
}
function hsLayer() { return R.screen === "hud" ? $("#hs") : R.screen === "atlas" ? $("#ahs") : null; }
function zoneForScreen() { return R.screen === "hud" ? ZONES[R.zi] : R.screen === "atlas" ? ZONES[R.atlasZ] : null; }
function tick() {
  requestAnimationFrame(tick);
  if (!world) return;
  if (R.bubble && R.bubble.isConnected) {
    if (Date.now() > R.bubbleUntil) hideBubble();
    else { const p = world.oxyScreen(); R.bubble.style.left = p.x + "px"; R.bubble.style.top = Math.max(60, p.y - 12) + "px"; R.bubble.style.display = p.vis ? "block" : "none"; }
  }
  const layer = hsLayer(), Z = zoneForScreen();
  if (!layer || !Z) return;
  const pts = world.hotspotScreen(); const hideAll = !!R.mission;
  for (const p of pts) {
    const H = Z.hotspots.find((h) => h.id === p.id); if (!H) continue;
    let el = R.hsEls.get(Z.id + p.id);
    if (!el || !el.isConnected) { el = document.createElement("button"); el.className = "hs"; el.innerHTML = `<span></span>`; el.onclick = () => openHotspot(Z, H); layer.appendChild(el); R.hsEls.set(Z.id + p.id, el); }
    el.querySelector("span").textContent = T(H.t); el.setAttribute("aria-label", T(H.t));
    el.classList.toggle("seen", !!S.discoveries[Z.id + ":" + H.id]);
    el.classList.toggle("cue", R.screen === "hud" && R.cue === H.id);
    const vis = p.vis && !hideAll;
    el.style.display = vis ? "grid" : "none";
    if (vis) { el.style.left = p.x + "px"; el.style.top = p.y + "px"; el.style.opacity = 0.5 + 0.5 * p.near; }
  }
  const lab = R.screen === "hud" ? $("#labels") : null;
  if (lab) {
    const ls = world.labelScreen();
    if (lab.childElementCount !== ls.length) lab.innerHTML = ls.map(() => `<span class="lab3d"></span>`).join("");
    ls.forEach((l, i) => { const e = lab.children[i]; e.textContent = l.text; e.style.display = l.vis ? "block" : "none"; e.style.left = l.x + "px"; e.style.top = l.y + "px"; });
  }
}
// idle nudge for younger players
setInterval(() => { if (S.nudges !== false && (R.screen === "hud" || R.screen === "home") && S.depth !== "A" && Date.now() - R.lastAct > 16000 && !R.mission && !R.bubble?.isConnected) { R.lastAct = Date.now(); world?.react("wave"); sayBubble(T(X.tapMe), 3000, null, false); } }, 4000);
// daily learning time (optional goal)
setInterval(() => { if ((R.junior || ["hud", "lab", "atlas", "review", "cine", "learn"].includes(R.screen)) && !document.hidden && Date.now() - R.lastAct < 60000) { /* only time with recent input counts */ const k = todayKey(); S.days[k] = (S.days[k] || 0) + 5; if ((S.days[k] / 5) % 6 === 0) save(); } }, 5000);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) { R.hidWorld = world?.active; world?.setActive(false); AU.stopVoice(); AU.suspend?.(); if (R.junior) sendJunior({ type: "pv:hidden" }); }
  else { AU.resume?.(); if (R.hidWorld && !R.junior && !$("#modal").classList.contains("on")) world?.setActive(true); }
});
// ---------- side panel ----------
function ensurePanel() { let p = $("#panel"); if (!p) { p = document.createElement("aside"); p.id = "panel"; p.setAttribute("role", "dialog"); document.body.appendChild(p); } return p; }
function closePanel() { const p = $("#panel"); if (p) p.classList.remove("on"); R.panelRender = null; }
function openPanel(render) { const p = ensurePanel(); R.panelRender = () => { p.innerHTML = render(); bindPanel(p); }; R.panelRender(); p.classList.add("on"); setTimeout(() => { const h = p.querySelector("h3"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }, 30); }
function bindPanel(p) { bindCommon(p); $$("[data-close]", p).forEach((b) => (b.onclick = closePanel)); R.panelBind?.(p); }
function discover(Z, H) { if (R.waitObs && R.waitObs.z === Z.id) setTimeout(() => R.waitObs?.res(), 1200); const k = Z.id + ":" + H.id; if (!S.discoveries[k]) { S.discoveries[k] = Date.now(); save(); return true; } return false; }
function openHotspot(Z, H) {
  if (R.mission) return;
  R.lastAct = Date.now();
  const fresh = discover(Z, H); AU.sfx(fresh ? "wow" : "click");
  if (R.screen === "hud") { oxyReact("wow"); }
  let hb = 1, gl = "breath";
  R.panelBind = (p) => {
    $$("[data-hb]", p).forEach((b) => (b.onclick = () => { hb = Math.max(0, Math.min(4, hb + +b.dataset.hb)); AU.sfx("pop"); R.panelRender(); }));
    $$("[data-gl]", p).forEach((b) => (b.onclick = () => { gl = b.dataset.gl; world?.setParams({ glottis: gl }); R.panelRender(); }));
    const ra = $("[data-read]", p); if (ra) ra.onclick = () => AU.speak(null, T(H.t) + ". " + T(H.b), "narrator");
  };
  openPanel(() => `<div class="ph"><div style="flex:1"><span class="chip t">${esc(Z.id)} · ${esc(H.id)}</span><h3>${esc(T(H.t))}</h3></div><button class="btn ico" data-read aria-label="${T(X.readAloud)}">${I("vol", 20)}</button><button class="btn ico" data-close aria-label="${T(UI.close)}">${I("x", 20)}</button></div>
    <div class="pb"><p style="font-weight:600">${esc(T(H.b))}</p>
      ${H.diagram ? diagram(H.diagram, T, { animate: !S.reduced, bound: hb }) : ""}
      ${H.diagram === "hb" ? `<div class="row"><button class="btn sm soft" data-hb="1">${T(X.bind)}</button><button class="btn sm" data-hb="-1">${T(X.release)}</button></div><p class="dim">${T(L("Interaksi pembelajaran, bukan kekuatan Oksi atau kurva disosiasi.", "A learning interaction, not Oxy’s power or a dissociation curve."))}</p>` : ""}
      ${H.diagram === "glottis" ? `<div class="seg">${[["breath", X.breath], ["swallow", X.swallow], ["phonation", X.voiceM]].map(([k, t]) => `<button data-gl="${k}" aria-pressed="${gl === k}">${T(t)}</button>`).join("")}</div><p class="dim">${T(L("Mode ini mengubah lipatan vokal pada adegan 3D sebagai observasi terpisah.", "This changes the vocal folds in the 3D scene as a separate observation."))}</p>` : ""}
      <p class="dim">✓ ${T(X.discovered)}</p></div>`);
}
function openStudy(Z) {
  R.panelBind = null;
  openPanel(() => `<div class="ph"><div style="flex:1"><span class="chip t">${esc(Z.id)} · ${esc(Z.code)}</span><h3>${esc(T(Z.name))} — ${esc(T(Z.title))}</h3></div><button class="btn ico" data-close aria-label="${T(UI.close)}">${I("x", 20)}</button></div>
    <div class="pb"><p class="q">${esc(T(Z.question))}</p>
      ${DEPTHS.map((d, i) => `<div class="card" style="margin-bottom:8px;box-shadow:none;${d.id === S.depth ? "border-color:var(--pri);background:var(--priS)" : ""}"><span class="chip ${["c", "t", "m"][i]}">${T(d.name)}</span><p style="margin:6px 0 0;font-weight:600">${esc(T(Z.summary[d.id]))}</p></div>`).join("")}
      <h3 style="font-size:16px;margin:14px 0 6px">${T(X.misc)}</h3><p class="muted">${esc(T(Z.misconceptions))}</p>
      <p class="dim">${T(X.concepts)}: ${Z.concepts.map((c) => `<code>${esc(c)}</code>`).join(", ")}</p></div>
    ${Z.sim ? `<div class="pf"><button class="btn soft sm" data-go="lab">${I("lab", 18)} ${T(X.openLab)} · ${esc(T(SIMS[Z.sim].name))}</button></div>` : ""}`);
}
function openMission(Z, { ctx = "adventure", depth = S.depth } = {}) {
  return new Promise((res) => {
    const items = Z.items[depth] || Z.items.I;
    const M = (R.mission = { Z, items, i: 0, depth, ctx, st: items.map((it) => ({ resp: initResp(it), hint: 0, revealed: false, attempts: 0, result: null, order: makeOrder(it) })), res, phase: OBS[depth]?.[Z.id] ? "observe" : "ask", obs: OBS[depth]?.[Z.id], demo: {}, skipped: false, pts: 0 });
    const pickers = (p) => {
      const st = M.st[M.i], it = M.items[M.i];
      $$("[data-opt]", p).forEach((b) => (b.onclick = () => { if (M.phase !== "ask") return; const [tier, val] = b.dataset.opt.split(":"); if (it.type === "twotier" || (it.type === "numeric" && tier === "r")) { if (it.type === "numeric") st.resp.reason = val; else st.resp[+tier] = val; } else st.resp = val; R.panelRender(); }));
      $$("[data-match]", p).forEach((s) => (s.onchange = () => { st.resp[s.dataset.match] = s.value; R.panelRender(); }));
      $$("[data-ord]", p).forEach((b) => (b.onclick = () => { if (M.phase !== "ask") return; const id = b.dataset.ord; const k = st.resp.indexOf(id); if (k >= 0) st.resp.splice(k, 1); else st.resp.push(id); R.panelRender(); }));
      const ordReset = $("[data-ordreset]", p); if (ordReset) ordReset.onclick = () => { st.resp = []; R.panelRender(); };
      const num = $("[data-num]", p); if (num) { num.oninput = () => { st.resp.v = num.value; const c = $("[data-check]", p); if (c) c.disabled = !answered(it, st.resp); }; }
      $$("[data-gl]", p).forEach((b) => (b.onclick = () => world?.setParams({ glottis: b.dataset.gl })));
      const c = $("[data-check]", p); if (c) c.onclick = () => check();
      const ta = $("[data-toanswer]", p); if (ta) ta.onclick = () => { M.phase = "ask"; R.panelRender(); $("#panel .pb")?.scrollTo?.(0, 0); };
      $$("[data-ob]", p).forEach((b) => (b.onclick = () => { const v = b.dataset.ov; M.demo[b.dataset.ob] = isNaN(+v) ? v : +v; R.panelRender(); }));
      $$("[data-evz]", p).forEach((b) => (b.onclick = () => { if (M.phase !== "ask") return; st.resp = b.dataset.evz; R.panelRender(); }));
      const ra = $("[data-read]", p); if (ra) ra.onclick = () => { const it2 = M.items[M.i]; AU.speak(null, [it2.stimulus, it2.prompt, ...(it2.tiers || []).map((t) => t.prompt)].filter(Boolean).map(T).join(" "), "narrator"); };
      const h = $("[data-hint]", p); if (h) h.onclick = () => { oxyReact("hint", "hint"); AU.sfx("hint"); if (st.hint < 3) { st.hint++; if (st.hint === 3) st.revealed = true; if (st.hint === 1 && Z.hotspots[0]) R.cue = (Z.beats.find((b) => b.mission)?.hs) || Z.hotspots[0].id; } R.panelRender(); };
      const sk = $("[data-skip]", p); if (sk) sk.onclick = skip;
      const rt = $("[data-retry]", p); if (rt) rt.onclick = () => { st.resp = initResp(it); st.order = makeOrder(it); st.result = null; M.phase = "ask"; R.panelRender(); };
      const nx = $("[data-nextitem]", p); if (nx) nx.onclick = () => { if (M.i < M.items.length - 1) { M.i++; M.phase = "ask"; R.panelRender(); } else finish(); };
      const fin = $("[data-finish]", p); if (fin) fin.onclick = finish;
    };
    R.panelBind = pickers;
    const check = () => {
      const st = M.st[M.i], it = M.items[M.i];
      const r = grade(it, st.resp); st.attempts++; st.result = r; M.phase = "fb";
      // teacher view: keep "correct choice" and "correct reason" apart for cause-and-effect items
      ((S.coreRes ||= {})[M.depth] ||= {})[Z.id + (M.items.length > 1 ? ":" + it.id : "")] = it.type === "twotier" ? { choice: !!r.t1, reason: !!r.t2, tries: st.attempts, at: Date.now() } : { correct: !!r.correct, tries: st.attempts, at: Date.now() };
      const kind = r.correct ? (st.hint === 0 && !st.revealed && st.attempts === 1 ? "independent" : "assisted") : "needs_review";
      S.evidence.push({ eventId: uid(), sessionId: S.session, missionId: Z.code, itemId: it.id, itemVersion: "0.1", conceptIds: Z.concepts, depth: M.depth, locale: S.lang, scenario: S.scenario, response: JSON.parse(JSON.stringify(st.resp)), correctness: r.correct, reasonQuality: r.reason, hintLevel: st.hint, revealedBefore: st.revealed, kind, context: ctx, timestamp: new Date().toISOString() });
      save(); R.panelRender(); scrollFb();
      if (r.correct) { oxyReact("correct", "correct"); AU.sfx("correct"); confetti(S.depth === "F" ? 120 : 60); } else { oxyReact("wrong", "wrong"); AU.sfx("gentle"); }
      if (Z.id === "Z07" && it.type === "twotier") world?.reveal("diffusion", true);
    };
    const skip = () => {
      M.skipped = true; M.phase = "skipped";
      for (let k = M.i; k < M.items.length; k++) if (!M.st[k].result) S.evidence.push({ eventId: uid(), sessionId: S.session, missionId: Z.code, itemId: M.items[k].id, itemVersion: "0.1", conceptIds: Z.concepts, depth: M.depth, locale: S.lang, scenario: S.scenario, response: null, correctness: null, hintLevel: M.st[k].hint, revealedBefore: M.st[k].revealed, kind: "deferred", context: ctx, timestamp: new Date().toISOString() });
      save(); R.panelRender(); scrollFb(); oxyReact("skip", "skip");
    };
    const finish = () => {
      const m = (S.missions[Z.id] ||= { narrative: "not_started", assess: "not_started" });
      const rs = M.st.map((s) => s.result);
      let ev;
      if (Z.id === "CASE") { S.caseA = { points: M.st.filter((x) => x.result?.correct && x.attempts === 1).length, of: M.items.length, at: Date.now() }; }
      if (M.skipped) { m.assess = "deferred"; ev = "deferred"; }
      else if (rs.every((r) => r && r.correct)) { m.assess = "answered"; ev = M.st.every((s) => s.hint === 0 && !s.revealed && s.attempts === 1) ? "independent" : "assisted"; }
      else { m.assess = "needs_review"; ev = "needs_review"; }
      m.evidence = ev; m.depth = M.depth; m.at = Date.now(); save();
      R.mission = null; R.cue = null; closePanel(); res(ev);
    };
    openPanel(() => renderMission(M));
  });
}
const scrollFb = () => setTimeout(() => $("#panel .fb")?.scrollIntoView({ block: "nearest", behavior: S.reduced ? "auto" : "smooth" }), 40);
function initResp(it) { return it.type === "twotier" ? [null, null] : it.type === "match" ? {} : it.type === "order" ? [] : it.type === "numeric" ? { v: "", reason: null } : null; }
function makeOrder(it) {
  if (it.type === "mcq") return shuffle(it.options.map((o) => o.id));
  if (it.type === "twotier") return it.tiers.map((t) => shuffle(t.options.map((o) => o.id)));
  if (it.type === "match") return shuffle(it.right.map((o) => o.id));
  if (it.type === "order") return shuffle(it.items.map((o) => o.id));
  if (it.type === "numeric") return it.reason ? shuffle(it.reason.options.map((o) => o.id)) : [];
  return [];
}
function answered(it, r) {
  if (it.type === "mcq" || it.type === "evidence") return !!r;
  if (it.type === "twotier") return r[0] && r[1];
  if (it.type === "match") return it.left.every((l) => r[l.id]);
  if (it.type === "order") return r.length === it.items.length;
  if (it.type === "numeric") { const v = parseFloat(String(r.v).replace(",", ".")); return Number.isFinite(v) && (!it.reason || r.reason); }
}
function grade(it, r) {
  if (it.type === "mcq" || it.type === "evidence") return { correct: r === it.key, reason: null };
  if (it.type === "twotier") { const a = r[0] === it.tiers[0].key, b = r[1] === it.tiers[1].key; return { correct: a && b, t1: a, t2: b, reason: b ? "correct" : "incorrect" }; }
  if (it.type === "match") { const n = it.left.filter((l) => r[l.id] === it.key[l.id]).length; return { correct: n === it.left.length, n, of: it.left.length }; }
  if (it.type === "order") return { correct: it.key.every((k, i) => r[i] === k) };
  if (it.type === "numeric") { const v = parseFloat(String(r.v).replace(",", ".")); const a = Math.abs(v - it.key) <= (it.tol ?? 0.01) * Math.max(1, Math.abs(it.key)); const b = !it.reason || r.reason === it.reason.key; return { correct: a && b, t1: a, t2: b, reason: it.reason ? (b ? "correct" : "incorrect") : null }; }
  return { correct: false };
}
const keyL = (i) => "ABCDE"[i];
function optList(opts, order, sel, tier, phase, key) {
  return `<div class="opts" role="radiogroup">${order.map((id, i) => { const o = opts.find((x) => x.id === id); const on = sel === id; const cls = phase === "fb" && on ? (id === key ? "right" : "wrong") : ""; return `<button class="opt ${cls}" role="radio" aria-checked="${on}" data-opt="${tier}:${id}" ${phase !== "ask" ? "disabled" : ""}><span class="k">${keyL(i)}</span><span>${esc(T(o.t))}</span></button>`; }).join("")}</div>`;
}
// "Amati" step of a core mission: one visual (+ tap demo), then "Jawab dan jelaskan"
function obsVis(spec, demo) {
  const o = { ...spec.o, ...demo, animate: !S.reduced };
  const one = (v) => v.startsWith("dg:") ? diagram(v.slice(3), T, { ...o, phase: demo.phase ?? spec.o.phase, T: demo.T ?? spec.o.T }) : lvis(v, T, o);
  return one(spec.v) + (spec.v2 ? one(spec.v2) : "");
}
function obsDemo(spec, demo) {
  const b = (k, v, t, on) => `<button class="btn sm ${on ? "pri" : ""}" data-ob="${k}" data-ov="${v}" aria-pressed="${!!on}">${T(t)}</button>`;
  if (spec.demo === "breath") { const ph = demo.phase ?? spec.o.phase; return `<div class="lvctl">${b("phase", 1, L("Tarik napas", "Breathe in"), ph === 1)}${b("phase", 0, L("Embuskan", "Breathe out"), ph === 0)}</div>`; }
  if (spec.demo === "narrow") return `<div class="lvctl">${b("run", demo.run === 0 ? 1 : 0, demo.run === 0 ? L("Jalankan aliran", "Run the flow") : L("Hentikan aliran", "Stop the flow"), demo.run !== 0)}</div>`;
  if (spec.demo === "thick") return `<div class="lvctl">${b("T", 1, L("Dinding tipis", "Thin wall"), (demo.T ?? 1) === 1)}${b("T", 2, L("Dinding lebih tebal", "Thicker wall"), demo.T === 2)}</div>`;
  return "";
}
function renderMission(M) {
  const { Z } = M, it = M.items[M.i], st = M.st[M.i];
  const depthName = T(DEPTHS.find((d) => d.id === M.depth)?.name);
  const lbl = CORE_LBL[M.depth]?.[Z.id];
  if (M.phase === "observe") {
    const steps = `<ol class="msteps"><li class="on">${T(L("Amati", "Observe"))}</li><li>${T(L("Jawab dan jelaskan", "Answer and explain"))}</li><li>${T(L("Lanjut", "Continue"))}</li></ol>`;
    return `<div class="ph"><div style="flex:1"><div class="row" style="gap:6px"><span class="chip t">${esc(Z.code)}</span><span class="chip y">${esc(depthName)}</span></div><h3>${esc(T(lbl || Z.name))}</h3></div><button class="btn ico" data-read aria-label="${T(L("Bacakan", "Read aloud"))}">${I("ear")}</button></div>
      <div class="pb">${steps}<p class="obsn">${esc(T(M.obs.note))}</p>${obsVis(M.obs, M.demo)}${obsDemo(M.obs, M.demo)}</div>
      <div class="pf"><button class="btn pri" data-toanswer>${T(L("Jawab dan jelaskan", "Answer and explain"))} ▸</button></div>`;
  }
  let body = M.obs ? `<ol class="msteps"><li class="done">${T(L("Amati", "Observe"))}</li><li class="on">${T(L("Jawab dan jelaskan", "Answer and explain"))}</li><li class="${M.phase === "fb" ? "on" : ""}">${T(L("Lanjut", "Continue"))}</li></ol>` : "";
  if (it.point) body += `<span class="chip l">${T(L("Poin", "Point"))}: ${esc(T(it.point))}</span>`;
  if (it.vis && it.type !== "evidence") body += lvis(it.vis, T, it.o || {});
  if (M.obs && !it.vis && it.type !== "evidence") body += `<details class="obsre"><summary>${T(L("Lihat lagi pengamatan", "See the observation again"))}</summary>${obsVis(M.obs, M.demo)}</details>`;
  if (it.type === "evidence") body += `<p class="q">${esc(T(it.prompt))}</p><div class="evw">${lvis(it.vis, T, it.o || {})}${it.zones.map((z) => `<button class="evz ${st.resp === z.id ? (M.phase === "fb" ? (z.id === it.key ? "right" : "wrong") : "on") : ""}" data-evz="${z.id}" style="left:${z.x}%;top:${z.y}%;width:${z.w}%;height:${z.h}%" aria-label="${esc(T(z.t))}" ${M.phase !== "ask" ? "disabled" : ""}></button>`).join("")}</div>${st.resp ? `<p class="dim">${T(L("Kamu memilih", "You picked"))}: <b>${esc(T(it.zones.find((z) => z.id === st.resp).t))}</b></p>` : ""}`;
  if (it.stimulus) body += `<div class="stim">${esc(T(it.stimulus))}</div>`;
  const dg = it.diagram;
  if (dg) body += diagram(dg, T, { animate: !S.reduced, arrows: dg === "membrane" && M.phase !== "ask", T: Z.id === "Z07" && S.scenario === "thick" ? 2 : 1, bound: M.phase === "ask" ? 0 : 3 });
  if (dg === "glottis") body += `<div class="seg" style="margin-bottom:10px">${[["breath", X.breath], ["swallow", X.swallow], ["phonation", X.voiceM]].map(([k, t]) => `<button data-gl="${k}">${T(t)}</button>`).join("")}</div>`;
  const ph = M.phase === "skipped" ? "done" : M.phase;
  if (it.type === "mcq") body += `<p class="q">${esc(T(it.prompt))}</p>` + optList(it.options, st.order, st.resp, "0", ph, it.key);
  if (it.type === "twotier") it.tiers.forEach((t, k) => { body += `<div class="tier">${T(L("Tingkat", "Tier"))} ${k + 1}</div><p class="q">${esc(T(t.prompt))}</p>` + optList(t.options, st.order[k], st.resp[k], String(k), ph, t.key); });
  if (it.type === "match") body += `<p class="q">${esc(T(it.prompt))}</p>` + it.left.map((l) => { const v = st.resp[l.id] || ""; const ok = M.phase === "fb" ? (v === it.key[l.id] ? " ✓" : " ✕") : ""; return `<div class="mrow"><span>${esc(T(l.t))}${ok}</span><select data-match="${l.id}" ${M.phase !== "ask" ? "disabled" : ""} aria-label="${esc(T(l.t))}"><option value="">${T(X.choose)}</option>${st.order.map((rid) => { const r = it.right.find((x) => x.id === rid); return `<option value="${rid}" ${v === rid ? "selected" : ""}>${esc(T(r.t))}</option>`; }).join("")}</select></div>`; }).join("");
  if (it.type === "order") body += `<p class="q">${esc(T(it.prompt))}</p><div class="dim">${T(X.yourOrder)}</div><div class="seq">${st.resp.map((id, i) => `<button class="btn sm" data-ord="${id}" ${M.phase !== "ask" ? "disabled" : ""}><span class="n">${i + 1}</span>${esc(T(it.items.find((x) => x.id === id).t))}</button>`).join("") || `<span class="dim">${T(X.tapOrder)}</span>`}</div><div class="ord">${st.order.filter((id) => !st.resp.includes(id)).map((id) => `<button class="btn sm" data-ord="${id}" ${M.phase !== "ask" ? "disabled" : ""}>${esc(T(it.items.find((x) => x.id === id).t))}</button>`).join("")}${st.resp.length && M.phase === "ask" ? `<button class="btn sm" data-ordreset>↺ ${T(X.reset)}</button>` : ""}</div>`;
  if (it.type === "numeric") { body += `<p class="q">${esc(T(it.prompt))}</p><div class="row" style="flex-wrap:nowrap"><input type="number" inputmode="decimal" step="any" data-num value="${esc(st.resp.v)}" ${M.phase !== "ask" ? "disabled" : ""} aria-label="${T(L("Jawaban angka", "Numeric answer"))}"><span class="chip">${esc(T(it.unit))}</span></div><p class="dim">${T(X.numHint)}</p>`; if (it.reason) body += `<div class="tier">${T(X.reasonQ)}</div><p class="q">${esc(T(it.reason.prompt))}</p>` + optList(it.reason.options, st.order, st.resp.reason, "r", ph, it.reason.key); }
  // hints
  for (let h = 0; h < st.hint; h++) body += `<div class="hint"><b>H${h + 1}</b> ${esc(T(Z.hints[h]))}</div>`;
  if (st.revealed && M.phase === "ask") body += `<p class="dim">${T(X.revealed)}</p>`;
  // feedback
  if (M.phase === "fb") {
    const r = st.result; let cls = "no", head = T(X.notYet), msg = "";
    if (it.type === "twotier" || (it.type === "numeric" && it.reason)) {
      const fb = it.fb || {};
      if (r.t1 && r.t2) { cls = "ok"; head = T(X.correct); msg = T(fb.both) || ""; } else if (r.t1) { cls = "part"; head = T(X.partial); msg = T(fb.t1 || X.t1ok); } else if (r.t2) { cls = "part"; head = T(X.partial); msg = T(fb.t2 || X.t2ok); } else { msg = T(fb.none || X.bothNo); }
    } else if (it.type === "match") { cls = r.correct ? "ok" : r.n ? "part" : "no"; head = r.correct ? T(X.correct) : `${r.n}/${r.of} ${T(L("pasangan tepat", "pairs right"))}`; }
    else { cls = r.correct ? "ok" : "no"; head = r.correct ? T(X.correct) : T(X.notYet); if (it.why) msg = T(it.why); }
    if (Z.id === "CASE" && M.i === M.items.length - 1) msg += ` ${T(L("Poin kasus", "Case points"))}: ${M.st.filter((x) => x.result?.correct && x.attempts === 1).length}/${M.items.length}.`;
    const kind = r.correct ? (st.hint === 0 && !st.revealed && st.attempts === 1 ? "independent" : "assisted") : "needs_review";
    body += `<div class="fb ${cls}" role="status"><b>${esc(head)}</b>${msg ? esc(msg) + " " : ""}${it.fb || it.why ? "" : `<div style="margin-top:6px">${esc(T(Z.explain))}</div>`}<div style="margin-top:8px"><span class="st ${kind}">${T(X[kind])}</span> <span class="dim">${T(UI.notMastery)}</span></div></div>`;
  }
  if (M.phase === "skipped") body += `<div class="fb def" role="status"><b>${T(X.deferred)}</b>${esc(T(Z.explain))}</div>`;
  const canCheck = M.phase === "ask" && answered(it, st.resp);
  const last = M.i === M.items.length - 1;
  const foot = M.phase === "ask"
    ? `<button class="btn pri" data-check ${canCheck ? "" : "disabled"}>${T(UI.check)}</button><button class="btn soft" data-hint ${st.hint >= 3 ? "disabled" : ""}>${I("spark", 18)} ${T(UI.hint)} ${st.hint < 3 ? "H" + (st.hint + 1) : ""}</button><button class="btn" data-skip>${T(UI.skip)}</button>`
    : M.phase === "fb"
      ? `${st.result.correct ? "" : `<button class="btn soft" data-retry>${I("review", 18)} ${T(UI.retry)}</button>`}<button class="btn pri" data-nextitem>${last ? (M.ctx === "adventure" ? T(UI.resume) + " ▸" : T(X.finish)) : T(X.nextItem) + " ▸"}</button>`
      : `<button class="btn pri" data-finish>${M.ctx === "adventure" ? T(UI.resume) + " ▸" : T(X.finish)}</button>`;
  return `<div class="ph"><div style="flex:1"><div class="row" style="gap:6px"><span class="chip t">${esc(Z.code)}</span><span class="chip y">${esc(depthName)}</span>${M.items.length > 1 ? `<span class="chip">${T(X.item)} ${M.i + 1} ${T(X.of)} ${M.items.length}</span>` : ""}</div><h3>${lbl ? `${T(UI.mission)}: ${esc(T(lbl))}` : Z.title ? `${T(Z.code === "TUT-00" ? UI.tutorial : UI.mission)}: ${esc(T(Z.title))}` : esc(T(Z.name))}</h3></div><button class="btn ico" data-read aria-label="${T(X.readAloud)}">${I("vol", 20)}</button></div>
    <div class="pb">${body}</div><div class="pf">${foot}</div>`;
}

function openLab(sim) {
  if (R.screen === "hud") R.ret = { zone: R.zi, beat: R.beat };
  R.run++; R.dialog = null; closeModal(); AU.stopVoice();
  if (sim) R.labSim = sim;
  resetLabInputs(); show("lab"); renderLab();
}
function resetLabInputs() { R.labIn = Object.fromEntries(SIMS[R.labSim].inputs.map((i) => [i.k, i.v])); R.hyp = null; R.labErr = ""; }
function compute(sim, v) {
  if (sim === "SIM01") { const dP = 0 - v.palv; return { main: dP, dir: dP > 0 ? "in" : dP < 0 ? "out" : "none", out: { "ΔP (cmH₂O)": dP, [T(L("Aliran relatif", "Relative flow"))]: dP } }; }
  if (sim === "SIM02") { const Rr = 1 / v.r ** 4, Q = v.r ** 4; return { main: Q, out: { "R/R₀": Rr, "Q/Q₀": Q } }; }
  if (sim === "SIM03") { const J = (v.A * v.dP) / v.T; return { main: J, out: { "J/J₀": J } }; }
  if (sim === "SIM04") { const b = v.hb * v.sat; return { main: b, out: { [T(L("O₂ terikat Hb (rel.)", "Hb-bound O₂ (rel.)"))]: b, [T(L("O₂ terlarut (rel.)", "Dissolved O₂ (rel.)"))]: 1 } }; }
}
function validate(sim, v) { for (const i of SIMS[sim].inputs) { const x = v[i.k]; if (!Number.isFinite(x) || x < i.min || x > i.max) return false; } if (sim === "SIM03" && !(v.T > 0 && v.A > 0)) return false; return true; }
const fmt = (n) => (Math.abs(n) >= 10 ? n.toFixed(1) : n.toFixed(Math.abs(n) < 0.1 && n !== 0 ? 4 : 2)).replace(/\.?0+$/, "") || "0";
function labVisual(sim, v, res) {
  if (sim === "SIM01") {
    const d = res.dir, col = d === "in" ? "#0F8ABE" : d === "out" ? "#FAC172" : "#a07f88", y = 64 + v.palv * -8;
    return `<svg viewBox="0 0 400 300" class="dgm" style="margin:0;height:300px"><rect width="400" height="300" fill="#172231"/>
      <path d="M200 20 v60" stroke="#e7b8c0" stroke-width="14" stroke-linecap="round"/>
      <path d="M110 ${200 - v.palv * 6} C70 90 170 80 190 110 L190 ${210 - v.palv * 4} Z M290 ${200 - v.palv * 6} C330 90 230 80 210 110 L210 ${210 - v.palv * 4} Z" fill="#c0304a" opacity=".9"/>
      <path d="M70 ${236 - v.palv * 8} Q200 ${186 - v.palv * 8} 330 ${236 - v.palv * 8}" stroke="#FAC172" stroke-width="6" fill="none"/>
      ${d !== "none" ? `<g color="${col}" stroke="${col}" stroke-width="6"><path d="${d === "in" ? "M260 20 L218 60" : "M218 60 L260 20"}" marker-end="url(#ah)"/></g>` : ""}
      <defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>
      <text x="300" y="${y}" fill="#E6EEF5" font-size="14" font-family="Lexend">${d === "in" ? T(L("udara masuk", "air flows in")) : d === "out" ? T(L("udara keluar", "air flows out")) : T(L("aliran netto nol", "zero net flow"))}</text>
      <text x="20" y="290" fill="#C9D6E2" font-size="12" font-family="Lexend">P atm = 0 · P alv = ${fmt(v.palv)} cmH₂O</text></svg>`;
  }
  if (sim === "SIM02") {
    const r = v.r;
    return `<svg viewBox="0 0 400 300" class="dgm" style="margin:0;height:300px"><rect width="400" height="300" fill="#172231"/>
      <g transform="translate(110,140)"><circle r="80" fill="#a52a3f"/><circle r="50" fill="#12050a"/><text y="118" text-anchor="middle" fill="#C9D6E2" font-size="13" font-family="Lexend">baseline r₀</text></g>
      <g transform="translate(290,140)"><circle r="80" fill="#a52a3f"/><circle r="${Math.max(6, 50 * r)}" fill="#12050a" stroke="#0F8ABE" stroke-width="2"/><text y="118" text-anchor="middle" fill="#9fdcff" font-size="13" font-family="Lexend">r = ${fmt(r)} r₀</text></g></svg>`;
  }
  // Hb fix (Lembar Detail Revisi): capacity sets how many Hb icons there are; saturation sets the share of filled sites per icon.
  if (sim === "SIM04") return lvis("hbcap", T, { cap: Math.round(v.hb * 100) / 100, sat: Math.round(v.sat * 100) / 100 }).replace('class="dgm lvg"', 'class="dgm lvg" style="margin:0;height:300px"');
  return `<canvas id="labcv" width="800" height="600"></canvas>`;
}
function labAnim() {
  const cv = $("#labcv"); if (!cv || R.screen !== "lab") return;
  const x = cv.getContext("2d"), W = cv.width, H = cv.height, tok = (R.labTok = (R.labTok || 0) + 1);
  const parts = (R.labParts ||= Array.from({ length: 140 }, () => ({ x: Math.random() * W, y: Math.random() * H })));
  const step = () => {
    if (tok !== R.labTok || !cv.isConnected || R.screen !== "lab") return;
    const v = R.labIn, J = validate("SIM03", v) ? (v.A * v.dP) / v.T : 0, mid = H / 2, th = 16 * v.T, win = W * 0.3 * v.A;
    x.fillStyle = "#172231"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#1c2a3a"; x.fillRect(0, 0, W, mid - th); x.fillStyle = "#7d2a3a"; x.fillRect(0, mid + th, W, H);
    x.fillStyle = "#a35e68"; x.fillRect(0, mid - th, W, th * 2);
    x.fillStyle = "#f2b9c4"; x.fillRect(W / 2 - win / 2, mid - th, win, th * 0.66); x.fillStyle = "#FAC172"; x.fillRect(W / 2 - win / 2, mid - th * 0.33, win, th * 0.66); x.fillStyle = "#d8566c"; x.fillRect(W / 2 - win / 2, mid + th * 0.33, win, th * 0.67);
    for (const p of parts) {
      p.x += (Math.random() - 0.5) * 6; p.y += (Math.random() - 0.5) * 6 + (S.reduced ? 0 : J * 1.6);
      const inWin = Math.abs(p.x - W / 2) < win / 2;
      if (!inWin && Math.abs(p.y - mid) < th + 4) p.y += p.y < mid ? -8 : 8;
      if (p.y < 0) p.y = H - 2; if (p.y > H) p.y = 2; if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      x.fillStyle = "#6CC4F0"; x.beginPath(); x.arc(p.x, p.y, 4, 0, 7); x.fill();
    }
    x.font = "600 26px Lexend"; x.fillStyle = "#E6EEF5"; x.fillText(T(L("alveolus", "alveolus")), 20, 40); x.fillText(T(L("darah", "blood")), 20, H - 20);
    if (J !== 0) { x.strokeStyle = "#0F8ABE"; x.fillStyle = "#0F8ABE"; x.lineWidth = 8; const y0 = J > 0 ? 90 : H - 90, y1 = J > 0 ? H - 90 : 90; x.beginPath(); x.moveTo(W - 80, y0); x.lineTo(W - 80, y1); x.stroke(); x.beginPath(); x.moveTo(W - 100, y1 - 26 * Math.sign(J)); x.lineTo(W - 60, y1 - 26 * Math.sign(J)); x.lineTo(W - 80, y1); x.fill(); x.fillText("O₂ " + T(L("netto", "net")), W - 210, y0 + (J > 0 ? -30 : 50)); }
    if (!S.reduced) requestAnimationFrame(step);
  };
  step();
}
function renderLab() {
  const sim = R.labSim, cfg = SIMS[sim], v = R.labIn;
  const ok = validate(sim, v), res = ok ? compute(sim, v) : null, base = compute(sim, Object.fromEntries(cfg.inputs.map((i) => [i.k, i.v])));
  const runs = S.runs.filter((r) => r.sim === sim);
  const hypOpts = sim === "SIM01" ? [["in", L("masuk", "in")], ["out", L("keluar", "out")], ["none", L("nol", "zero")]] : [["up", X.up], ["down", X.down], ["same", X.same]];
  const maxAbs = Math.max(1, ...runs.map((r) => Math.abs(r.main)), Math.abs(base.main));
  $("#lab").innerHTML = shell("lab", `${R.ret ? `<button class="btn pri sm" id="retB">↩ ${T(UI.returnAdv)}</button>` : ""}
    <span class="chip m">${T(X.nav.lab)}</span><h1 class="ptitle">${esc(T(cfg.name))}</h1><p class="muted">${T(X.labSub)}</p>
    <div class="tabs">${Object.keys(SIMS).map((k) => `<button data-sim="${k}" aria-pressed="${k === sim}">${esc(T(SIMS[k].name))}</button>`).join("")}</div>
    <div class="grid2">
      <div class="card"><ol class="xsteps">${[L("Tujuan", "Aim"), L("Hipotesis", "Hypothesis"), L("Ubah variabel", "Change a variable"), L("Hasil vs baseline", "Result vs baseline"), L("Kesimpulan", "Conclusion"), L("Batasan model", "Model limits")].map((t, i) => `<li><span>${i + 1}</span>${T(t)}</li>`).join("")}</ol>
        <p class="q" style="margin-top:0"><span class="dim">${T(L("Tujuan", "Aim"))}:</span> ${esc(T(cfg.q))}</p>
        <div class="seg" style="margin-bottom:8px"><button data-mode="guided" aria-pressed="${R.labMode === "guided"}">${T(X.guided)}</button><button data-mode="free" aria-pressed="${R.labMode === "free"}">${T(X.free)}</button></div>
        ${cfg.inputs.map((i) => `<div class="slider"><label for="in-${i.k}"><span>${esc(T(i.l))}</span><b>${fmt(v[i.k])}</b></label><div class="pair"><input id="in-${i.k}" type="range" min="${i.min}" max="${i.max}" step="${i.step}" value="${v[i.k]}" data-in="${i.k}"><input type="number" step="${i.step}" value="${v[i.k]}" data-num-in="${i.k}" aria-label="${esc(T(i.l))}"></div></div>`).join("")}
        <div class="err" role="alert">${esc(R.labErr || "")}</div>
        ${R.labMode === "guided" ? `<p style="margin:10px 0 6px">${T(X.hyp)}</p><div class="seg">${hypOpts.map(([k, t]) => `<button data-hyp="${k}" aria-pressed="${R.hyp === k}">${T(t)}</button>`).join("")}</div>` : ""}
        <div class="row" style="margin-top:14px"><button class="btn pri" id="runB" ${ok && (R.labMode === "free" || R.hyp) ? "" : "disabled"}>${T(X.run)}</button><button class="btn" id="baseB">${T(X.base)}</button></div>
        <div class="limits"><b>${I("lab", 16)} ${T(L("Batasan model", "Model limits"))}</b><p>${esc(T(cfg.note))}</p><p class="dim">${T(L("Ini model belajar yang disederhanakan, bukan simulasi klinis yang tervalidasi.", "This is a simplified learning model, not a validated clinical simulation."))}</p></div>
        ${runs.length ? `<div class="concl"><label for="conclIn"><b>${T(L("Kesimpulanmu", "Your conclusion"))}</b> <span class="dim">${T(L("(opsional, tersimpan di Jurnal)", "(optional, saved to the Journal)"))}</span></label><textarea id="conclIn" rows="2" placeholder="${T(L("Apa yang terjadi dibanding baseline, dan mengapa?", "What changed compared with the baseline, and why?"))}">${esc(runs[runs.length - 1].concl || "")}</textarea><button class="btn sm" id="conclB">${T(L("Simpan ke Jurnal", "Save to Journal"))}</button></div>` : ""}
      </div>
      <div class="card"><div class="vis">${ok ? labVisual(sim, v, res) : ""}</div>
        <div class="res">${ok ? Object.entries(res.out).map(([k, n]) => `<div><span>${esc(k)}</span><b>${fmt(n)}</b><span class="dim">baseline ${fmt(base.out[k])}</span></div>`).join("") : `<div><span>${T(X.invalid)}</span></div>`}</div>
      </div>
    </div>
    <div class="card" style="margin-top:18px"><div class="row spread"><h3>${T(X.runs)}</h3><div class="row"><button class="btn sm" id="csvB" ${runs.length ? "" : "disabled"}>${T(X.copyCsv)}</button><button class="btn sm" id="clrB" ${runs.length ? "" : "disabled"}>${T(X.clear)}</button></div></div>
      ${runs.length ? `<div style="display:grid;gap:8px;margin:12px 0"><div class="row" style="flex-wrap:nowrap"><span class="dim" style="width:90px">baseline</span><div class="bar" style="flex:1"><i style="width:${(Math.abs(base.main) / maxAbs) * 100}%;background:#a07f88"></i></div><b style="width:60px;text-align:right">${fmt(base.main)}</b></div>${runs.slice(-8).map((r, i) => `<div class="row" style="flex-wrap:nowrap"><span class="dim" style="width:90px">run ${runs.length - Math.min(8, runs.length) + i + 1}</span><div class="bar" style="flex:1"><i style="width:${(Math.abs(r.main) / maxAbs) * 100}%;${r.main < 0 ? "background:linear-gradient(90deg,#FAC172,#ffe2a8)" : ""}"></i></div><b style="width:60px;text-align:right">${fmt(r.main)}</b></div>`).join("")}</div>
      <div class="scroll"><table><thead><tr><th>#</th><th>${T(L("Input", "Inputs"))}</th><th>${T(L("Output", "Outputs"))}</th><th>${T(L("Hipotesis", "Hypothesis"))}</th><th>${T(L("Skenario", "Scenario"))}</th></tr></thead><tbody>
      ${runs.map((r, i) => `<tr><td>${i + 1}</td><td>${Object.entries(r.inputs).map(([k, n]) => `${esc(k)}=${fmt(n)}`).join(", ")}</td><td>${Object.entries(r.outputs).map(([k, n]) => `${esc(k)}=${fmt(n)}`).join(", ")}</td><td>${r.hyp ? `<span class="st ${r.hypOk ? "understood" : "needs_review"}">${T(r.hypOk ? X.hypOk : X.hypNo)}</span>` : "—"}</td><td>${esc(r.scenario)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="muted">${T(X.noRuns)}</p>`}
    </div>`);
  bindCommon($("#lab"));
  $$("[data-sim]").forEach((b) => (b.onclick = () => { R.labSim = b.dataset.sim; resetLabInputs(); R.labParts = null; renderLab(); }));
  $$("[data-mode]").forEach((b) => (b.onclick = () => { R.labMode = b.dataset.mode; renderLab(); }));
  $$("[data-hyp]").forEach((b) => (b.onclick = () => { R.hyp = b.dataset.hyp; renderLab(); }));
  $$("[data-in]").forEach((s) => (s.oninput = () => { R.labIn[s.dataset.in] = +s.value; R.labErr = ""; refreshLab(); }));
  $$("[data-num-in]").forEach((s) => (s.onchange = () => { const k = s.dataset.numIn, n = parseFloat(String(s.value).replace(",", ".")); const i = cfg.inputs.find((x) => x.k === k); if (!Number.isFinite(n) || n < i.min || n > i.max || (k === "T" && n <= 0)) { R.labErr = T(X.invalid) + ` (${fmt(i.min)}–${fmt(i.max)})`; renderLab(); return; } R.labIn[k] = n; R.labErr = ""; refreshLab(); }));
  $("#baseB").onclick = () => { resetLabInputs(); renderLab(); };
  if ($("#conclB")) $("#conclB").onclick = () => { const r = runs[runs.length - 1]; r.concl = $("#conclIn").value.trim().slice(0, 600); save(); toast(T(L("Kesimpulan tersimpan di Jurnal.", "Conclusion saved to the Journal."))); };
  $("#runB").onclick = () => {
    if (!validate(sim, R.labIn)) { R.labErr = T(X.invalid); renderLab(); return; }
    const r = compute(sim, R.labIn); let hypOk = null;
    if (R.labMode === "guided" && R.hyp) { if (sim === "SIM01") hypOk = r.dir === R.hyp; else { const d = r.main - base.main; hypOk = Math.abs(d) < 1e-9 ? R.hyp === "same" : d > 0 ? R.hyp === "up" : R.hyp === "down"; } }
    S.runs.push({ id: uid(), sim, modelVersion: "0.1", inputs: { ...R.labIn }, outputs: r.out, main: r.main, hyp: R.labMode === "guided" ? R.hyp : null, hypOk, scenario: S.scenario, depth: S.depth, at: new Date().toISOString() });
    save(); AU.sfx(hypOk === false ? "gentle" : "correct"); toast(hypOk == null ? T(L("Run tersimpan.", "Run saved.")) : T(hypOk ? X.hypOk : X.hypNo)); R.hyp = null; renderLab();
  };
  $("#csvB").onclick = async () => {
    const rows = [["run", "model", "modelVersion", "inputs", "outputs", "hypothesis", "hypothesisMatch", "scenario", "depth", "time"], ...runs.map((r, i) => [i + 1, r.sim, r.modelVersion, Object.entries(r.inputs).map(([k, n]) => `${k}=${n}`).join(";"), Object.entries(r.outputs).map(([k, n]) => `${k}=${n}`).join(";"), r.hyp ?? "", r.hypOk ?? "", r.scenario, r.depth ?? "", r.at])];
    const csv = rows.map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    try { await navigator.clipboard.writeText(csv); toast(T(X.copied)); } catch { toast(T(X.copyFail)); }
  };
  $("#clrB").onclick = () => { S.runs = S.runs.filter((r) => r.sim !== sim); save(); renderLab(); };
  const rb = $("#retB"); if (rb) rb.onclick = () => { const r = R.ret; enterZone(r.zone, r.beat); };
  if (sim === "SIM03" && ok) labAnim();
}
function refreshLab() {
  const sim = R.labSim, cfg = SIMS[sim], v = R.labIn, ok = validate(sim, v);
  const res = ok ? compute(sim, v) : null, base = compute(sim, Object.fromEntries(cfg.inputs.map((i) => [i.k, i.v])));
  for (const i of cfg.inputs) { const rg = $("#in-" + i.k); if (rg && rg !== document.activeElement) rg.value = v[i.k]; const lb = rg?.closest(".slider")?.querySelector("label b"); if (lb) lb.textContent = fmt(v[i.k]); const nm = $(`[data-num-in="${i.k}"]`); if (nm && nm !== document.activeElement) nm.value = v[i.k]; }
  const vis = $("#lab .vis");
  if (vis && !(sim === "SIM03" && $("#labcv"))) vis.innerHTML = ok ? labVisual(sim, v, res) : "";
  if (sim === "SIM03" && ok && !$("#labcv")) { vis.innerHTML = labVisual(sim, v, res); labAnim(); }
  const r = $("#lab .res"); if (r) r.innerHTML = ok ? Object.entries(res.out).map(([k, n]) => `<div><span>${esc(k)}</span><b>${fmt(n)}</b><span class="dim">baseline ${fmt(base.out[k])}</span></div>`).join("") : `<div><span>${T(X.invalid)}</span></div>`;
  const e = $("#lab .err"); if (e) e.textContent = R.labErr || "";
  const rb = $("#runB"); if (rb) rb.disabled = !(ok && (R.labMode === "free" || R.hyp));
}

// ---------- atlas ----------
function openAtlas(zi, hsId) {
  if (!world && !S.no3d && !R.atlasWait) { R.atlasWait = true; ensureWorld(true).then((w) => { R.atlasWait = false; if (w !== undefined) openAtlas(zi, hsId); }); return; }
  if (R.screen === "hud") R.ret = { zone: R.zi, beat: R.beat };
  R.run++; R.dialog = null; closeModal(); AU.stopVoice();
  if (!hsId) closePanel(); R.atlasZ = zi ?? 0; R.atlasS = 0.3;
  show("atlas"); renderAtlas();
  world?.setStyle(depthLevel()); world?.loadZone(ZONES[R.atlasZ].id, { mode: "atlas", s: R.atlasS, scenario: S.scenario });
  if (hsId) { const Z = ZONES[R.atlasZ], H = Z.hotspots.find((h) => h.id === hsId); if (H) setTimeout(() => openHotspot(Z, H), 200); }
}
function renderAtlas() {
  const Z = ZONES[R.atlasZ];
  $("#atlas").innerHTML = shell("atlas", `<div class="row spread"><div><span class="chip b">${T(X.nav.atlas)}</span><h1 class="ptitle">${esc(Z.id)} · ${esc(T(Z.name))}</h1><p class="muted" style="margin:0 0 12px">${T(X.atlasSub)}</p></div><div class="row"><button class="btn soft" id="studyA">${I("book", 18)} ${T(X.study)}</button>${R.ret ? `<button class="btn pri" id="retB">↩ ${T(UI.returnAdv)}</button>` : ""}</div></div>
    <div class="alay"><div class="card zl" style="padding:8px">${ZONES.map((z, i) => `<button style="--zc:${ZCOL[i]}" data-az="${i}" aria-pressed="${i === R.atlasZ}"><span class="zid" style="background:${ZCOL[i]}">${z.id}</span><span><b>${esc(T(z.name))}</b><small>${esc(T(z.title))}</small></span></button>`).join("")}</div>
      <div id="atlasStage"><div id="ahs"></div><div class="scrub glass"><div class="slider"><label for="ascrub"><span>${T(X.position)}</span><b>${Math.round(R.atlasS * 100)}%</b></label><input id="ascrub" type="range" min="0.02" max="0.98" step="0.01" value="${R.atlasS}"></div><div class="dim">${T(X.dragAtlas)}</div></div></div></div>`);
  bindCommon($("#atlas"));
  mountCanvas($("#atlasStage"));
  $$("[data-az]").forEach((b) => (b.onclick = () => { R.atlasZ = +b.dataset.az; R.atlasS = 0.3; AU.sfx("click"); closePanel(); renderAtlas(); world?.loadZone(ZONES[R.atlasZ].id, { mode: "atlas", s: R.atlasS, scenario: S.scenario }); R.hsEls.clear(); }));
  $("#ascrub").oninput = (e) => { R.atlasS = +e.target.value; world?.travelTo(R.atlasS, 0); e.target.previousElementSibling.querySelector("b").textContent = Math.round(R.atlasS * 100) + "%"; };
  const rb = $("#retB"); if (rb) rb.onclick = () => { const r = R.ret; enterZone(r.zone, r.beat); };
  R.hsEls.clear();
  $("#studyA").onclick = () => openStudy(Z);
  mountFlat($("#atlasStage"), Z);
}

// ---------- view without 3D: the same zone as a picture + a list of things to observe (PV-076) ----------
const flat = () => !world || S.no3d;
function flatView(Z) {
  const H0 = Z.hotspots.find((h) => h.diagram);
  return `<div class="flat card"><div class="fhead"><span class="zid" style="background:${ZCOL[ZONES.indexOf(Z)]}">${esc(Z.id)}</span><div><b>${esc(T(Z.name))}</b><small>${esc(T(Z.title))}</small></div><span class="chip">${T(L("Tampilan tanpa 3D", "View without 3D"))}</span></div>
    ${H0 ? diagram(H0.diagram, T, { animate: false, bound: 2 }) : `<div class="thumb" style="${zoneThumb(ZONES.indexOf(Z))};height:120px;border-radius:18px"></div>`}
    <p class="dim">${T(L("Ketuk untuk mengamati:", "Tap to observe:"))}</p>
    <div class="flist">${Z.hotspots.map((h) => `<button class="btn sm" data-fh="${h.id}">${S.discoveries[Z.id + ":" + h.id] ? "✓ " : ""}${esc(T(h.t))}</button>`).join("")}</div></div>`;
}
function mountFlat(host, Z) { if (!host || !flat()) return; host.insertAdjacentHTML("afterbegin", flatView(Z)); $$("[data-fh]", host).forEach((b) => (b.onclick = () => openHotspot(Z, Z.hotspots.find((h) => h.id === b.dataset.fh)))); if (world && S.no3d) world.setActive(false); }

// ---------- review ----------
function renderReview() {
  // Lembar Detail Revisi: review only the level's core missions (SMP 4, SMA case series); SD reviews happen in the story's checks
  const list = [...ZONES, ...(S.depth === "A" ? [CASEZ] : [])].filter((z) => isCore(z) && z.items[S.depth || "I"]);
  const due = list.filter((z) => ["deferred", "needs_review"].includes(S.missions[z.id]?.assess));
  const row = (z) => { const m = S.missions[z.id] || {}; const ev = m.evidence || "none"; return `<tr><td><b>${z.id === "CASE" ? "★" : z.id}</b></td><td>${esc(T(CORE_LBL[S.depth]?.[z.id] || z.title || z.name))}</td><td><span class="st ${ev}">${T(X[ev === "deferred" ? "deferredS" : ev] || X.none)}</span></td><td><button class="btn sm ${["deferred", "needs_review"].includes(m.assess) ? "pri" : ""}" data-rv="${z.id}">${T(X.doIt)}</button></td></tr>`; };
  $("#review").innerHTML = shell("review", `<span class="chip y">${T(X.nav.review)}</span><h1 class="ptitle">${T(UI.review)}</h1><p class="muted">${T(X.reviewSub)}</p>
    <div class="row" style="margin:10px 0 18px"><span class="chip">${T(UI.depth)}: <b>${esc(T(DEPTHS.find((d) => d.id === S.depth)?.name) || "—")}</b></span><button class="btn sm" id="rvDepth">✎ ${T(UI.depth)}</button></div>
    <div class="card"><h3>${due.length ? T(L(`${due.length} misi perlu perhatian`, `${due.length} missions need attention`)) : T(X.nothingDue)}</h3>
    ${due.length ? `<div class="scroll"><table><thead><tr><th>${T(X.zone)}</th><th>${T(UI.mission)}</th><th>Status</th><th></th></tr></thead><tbody>${due.map(row).join("")}</tbody></table></div>` : ""}</div>
    <div class="card" style="margin-top:18px"><h3>${T(X.challenge)}</h3><p class="dim">${T(L("Semua misi chapter pada jenjang yang dipilih. Opsi diacak dengan ID tetap.", "Every chapter mission at your chosen depth. Options are shuffled with fixed IDs."))}</p>
    <div class="scroll"><table><thead><tr><th>${T(X.zone)}</th><th>${T(UI.mission)}</th><th>${T(L("Bukti terakhir", "Latest evidence"))}</th><th></th></tr></thead><tbody>${list.map(row).join("")}</tbody></table></div></div>`);
  bindCommon($("#review"));
  $("#rvDepth").onclick = async () => { await pickDepth(false); renderReview(); };
  $$("[data-rv]").forEach((b) => (b.onclick = async () => { if (!S.depth) { const d = await pickDepth(true); if (!d) return; } const z = list.find((x) => x.id === b.dataset.rv); await openMission(z, { ctx: "review" }); renderReview(); }));
}

// ---------- progress & journal ----------
function conceptStatus() {
  const out = [];
  for (const z of ZONES) for (const c of z.concepts) {
    const ev = S.evidence.filter((e) => e.conceptIds.includes(c));
    let s = "none";
    if (Object.keys(S.discoveries).some((k) => k.startsWith(z.id + ":"))) s = "exposure";
    if (ev.length) s = "developing";
    if (ev.some((e) => e.kind === "independent")) s = "understood";
    out.push({ c, z, s, n: ev.length });
  }
  return out;
}
function fourDims() {
  // Lembar Detail Revisi: core progress per level (SD 3 scenes in the story, SMP 4 core missions, SMA one case series), kept apart from Atlas visits & enrichment
  const totalHs = ZONES.reduce((a, z) => a + z.hotspots.length, 0), disc = Object.keys(S.discoveries).length;
  const cp = coreProgress() || { n: S.adv.completed.length, t: ZONES.length, u: L("zona", "zones") };
  const lp = LRN ? LRN.learnProgress() : { n: 0, total: 1 };
  const evCount = (k) => [...ZONES, CASEZ].filter((z) => isCore(z) && S.missions[z.id]?.evidence === k).length;
  const cr = (S.coreRes || {})[S.depth] || {};
  const rows = Object.entries(cr).filter(([, v]) => "choice" in v);
  return `<div class="grid4">
    <div class="card" style="background:var(--tC)"><span class="dim">Adventure · ${T(cp.u)}</span><div class="big">${cp.n}<small class="dim" style="font-size:16px">/${cp.t}</small></div><div class="bar" style="margin-top:10px"><i style="width:${(cp.n / cp.t) * 100}%"></i></div></div>
    <div class="card" style="background:var(--tG)"><span class="dim">Learning · ${T(L("adegan inti", "core scenes"))}</span><div class="big">${lp.n}<small class="dim" style="font-size:16px">/${lp.total}</small></div><div class="bar" style="margin-top:10px"><i style="width:${(lp.n / lp.total) * 100}%"></i></div></div>
    <div class="card" style="background:var(--tM)"><span class="dim">${T(X.dimEvidence)}</span><div class="big">${evCount("independent")}</div><div class="dim">${T(X.independent)} · ${evCount("assisted")} ${T(X.assisted)} · ${evCount("needs_review")} ${T(X.needs_review)} · ${evCount("deferred")} ${T(X.deferredS)}</div></div>
    <div class="card" style="background:var(--tL)"><span class="dim">${T(L("Penemuan (eksplorasi, di luar progres inti)", "Discoveries (exploration, outside core progress)"))}</span><div class="big">${disc}<small class="dim" style="font-size:16px">/${totalHs}</small></div><div class="bar" style="margin-top:10px"><i style="width:${(disc / totalHs) * 100}%"></i></div></div></div>
    ${rows.length ? `<div class="card" style="margin-top:14px"><h3>${T(L("Sebab-akibat: pilihan dan alasan", "Cause and effect: choice and reason"))}</h3><p class="dim">${T(L("Untuk guru: pilihan benar dan alasan benar dicatat terpisah (percobaan pertama yang tercatat terakhir).", "For teachers: correct choice and correct reason are recorded separately."))}</p>
      <table class="ctab"><tr><th>${T(L("Misi", "Mission"))}</th><th>${T(L("Pilihan", "Choice"))}</th><th>${T(L("Alasan", "Reason"))}</th></tr>${rows.map(([k, v]) => `<tr><td>${esc(T(CORE_LBL[S.depth]?.[k.split(":")[0]] || L(k, k)))}</td><td>${v.choice ? "✓" : "✗"}</td><td>${v.reason ? "✓" : "✗"}</td></tr>`).join("")}</table></div>` : ""}
    ${S.depth === "A" && S.caseA ? `<div class="card" style="margin-top:14px"><h3>${T(L("Misi akhir kasus", "Final case mission"))}</h3><div class="big">${S.caseA.points}<small class="dim" style="font-size:16px">/${S.caseA.of} ${T(L("poin", "points"))}</small></div><p class="dim">${T(L("Membaca kedua data · mengaitkan ventilasi–pertukaran gas–transport · batas simpulan", "Reading both data sets · linking ventilation–gas exchange–transport · limits of the conclusion"))}</p></div>` : ""}`;
}
function renderProgress() {
  const cs = conceptStatus(), totalHs = ZONES.reduce((a, z) => a + z.hotspots.length, 0), disc = Object.keys(S.discoveries).length, done = S.adv.completed.length;
  $("#progress").innerHTML = shell("progress", `<span class="chip y">${T(X.guest)}</span><div class="row spread" style="align-items:flex-end"><div><h1 class="ptitle">${T(X.nav.progress)}</h1><p class="muted">${T(X.progSub)}</p></div><button class="btn danger" id="wipeB">${I("trash", 18)} ${T(X.wipeJ)}</button></div>
    ${fourDims()}
    <div class="grid2" style="margin-top:18px">
      <div class="card"><h3>${T(X.mastery)}</h3><p class="dim">${T(X.masteryNote)}</p><div class="scroll"><table><thead><tr><th>${T(X.concepts)}</th><th>${T(X.zone)}</th><th>Status</th></tr></thead><tbody>
        ${cs.map((r) => `<tr><td><code>${esc(r.c)}</code></td><td>${r.z.id}</td><td><span class="st ${r.s}">${T(X[r.s] || X.none)}</span></td></tr>`).join("")}</tbody></table></div></div>
      <div class="card"><h3>${T(X.journal)}</h3>${ZONES.map((z) => { const hs = z.hotspots.filter((h) => S.discoveries[z.id + ":" + h.id]); return `<details><summary><b>${z.id}</b> ${esc(T(z.name))} <span class="dim">${hs.length}/${z.hotspots.length}</span></summary>${hs.map((h) => `<p style="margin:6px 0"><b>${esc(T(h.t))}</b> — <span class="muted">${esc(T(h.b))}</span></p>`).join("") || `<p class="dim">${T(L("Belum ditemukan. Buka titik bercahaya di Petualangan atau Atlas.", "Not found yet. Open glowing points in the Adventure or Atlas."))}</p>`}
          <label class="dim" for="note-${z.id}">${T(X.notes)}</label><textarea id="note-${z.id}" data-note="${z.id}" rows="2">${esc(S.notes[z.id] || "")}</textarea></details>`; }).join("")}</div>
    </div>
    <div class="card" style="margin-top:18px" id="journal"><h3>${I("journal", 18)} ${T(L("Jurnal ilmiah", "Scientific journal"))}</h3>
      <p class="dim">${T(L("Eksperimen, hipotesis, kesimpulan, dan refleksimu tersimpan di sini.", "Your experiments, hypotheses, conclusions and reflections live here."))}</p>
      ${(() => { const items = [...S.runs.map((r) => ({ at: r.at, html: `<span class="chip m">${I("lab", 14)} ${esc(T(SIMS[r.sim]?.name || r.sim))}</span> ${r.hyp ? `${T(L("Hipotesis", "Hypothesis"))}: <b>${esc(r.hyp)}</b> ${r.hypOk ? "✓" : "✗"}` : T(L("Eksplorasi bebas", "Free exploration"))}${r.concl ? `<br><span class="dim">${T(L("Kesimpulan", "Conclusion"))}:</span> ${esc(r.concl)}` : ""}` })),
          ...(S.journal || []).map((j) => ({ at: j.at, html: `<span class="chip t">${I("journal", 14)} ${T(L("Refleksi", "Reflection"))} · ${esc(j.zone)}</span> ${j.feel ? `<b>${T({ clear: L("sudah jelas", "clear"), partly: L("sebagian", "partly"), unsure: L("masih bingung", "still unsure") }[j.feel])}</b>` : ""}${j.text ? `<br>${esc(j.text)}` : ""}` }))].sort((a, b) => String(b.at).localeCompare(String(a.at)));
        return items.length ? `<ul class="jl">${items.slice(0, 30).map((it) => `<li><span class="dim">${esc(new Date(it.at).toLocaleString(S.lang === "en" ? "en-GB" : "id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }))}</span><div>${it.html}</div></li>`).join("")}</ul>` : `<p class="dim">${T(L("Belum ada catatan. Selesaikan misi atau jalankan eksperimen di Lab.", "Nothing yet. Finish a mission or run an experiment in the Lab."))}</p>`; })()}
    </div>
    <div class="card" style="margin-top:18px"><div class="row spread"><h3>${T(X.history)}</h3><button class="btn sm" id="sumB">${T(X.copySum)}</button></div>
      ${S.evidence.length ? `<div class="scroll"><table><thead><tr><th>${T(L("Waktu", "Time"))}</th><th>${T(UI.mission)}</th><th>${T(L("Butir", "Item"))}</th><th>${T(UI.depth)}</th><th>H</th><th>Status</th></tr></thead><tbody>${S.evidence.slice(-30).reverse().map((e) => `<tr><td class="n">${new Date(e.timestamp).toLocaleString(S.lang === "id" ? "id-ID" : "en-GB", { dateStyle: "short", timeStyle: "short" })}</td><td>${esc(e.missionId)}</td><td>${esc(e.itemId)}</td><td>${esc(e.depth)}</td><td class="n">${e.hintLevel}</td><td><span class="st ${e.kind}">${T(X[e.kind === "deferred" ? "deferredS" : e.kind])}</span></td></tr>`).join("")}</tbody></table></div>` : `<p class="muted">${T(L("Belum ada jawaban tercatat.", "No answers recorded yet."))}</p>`}
      <p class="dim">${T(X.privacy)}</p></div>`);
  bindCommon($("#progress"));
  $$("[data-note]").forEach((t) => (t.oninput = () => { S.notes[t.dataset.note] = t.value; save(); }));
  $("#wipeB").onclick = () => openWipe();
  $("#sumB").onclick = async () => {
    const txt = [`PhysioVerse · ${T(UI.chapter)}`, `${T(X.dimStory)}: ${done}/${ZONES.length}`, `${T(X.dimDisc)}: ${disc}/${totalHs}`, `${T(X.dimExp)}: ${S.runs.length}`, ...ZONES.map((z) => `${z.code}: ${T(X[(S.missions[z.id]?.evidence === "deferred" ? "deferredS" : S.missions[z.id]?.evidence) || "none"])}`)].join("\n");
    try { await navigator.clipboard.writeText(txt); toast(T(X.copied)); } catch { toast(T(X.copyFail)); }
  };
}
function renderRecap() {
  const deferred = ZONES.filter((z) => ["deferred", "needs_review"].includes(S.missions[z.id]?.assess));
  $("#recap").innerHTML = shell("progress", `<div class="row" style="gap:16px"><div class="pt" style="background-position:66.666% 0;width:84px;height:84px"></div><div><span class="chip t">Chapter 01 · ${T(UI.chapter)}</span><h1 class="ptitle">${T(X.recapT)}</h1></div></div>
    <p class="muted">${T(X.recapSub)}</p>${fourDims()}
    <div class="card" style="margin-top:18px"><h3>${T(L("Misi ditunda / perlu review", "Deferred / needs-review missions"))}</h3>${deferred.length ? `<div class="row">${deferred.map((z) => `<span class="st ${S.missions[z.id].assess}">${z.code} · ${esc(T(z.title))}</span>`).join("")}</div>` : `<p class="muted">${T(L("Tidak ada. Tetap boleh mengulang tantangan untuk bukti tambahan.", "None. You can still retake the challenge for extra evidence."))}</p>`}</div>
    <div class="row" style="margin-top:18px"><button class="btn pri" data-go="review">${T(UI.review)}</button><button class="btn" data-go="atlas">${T(X.exploreAgain)}</button><button class="btn" id="againB">${T(X.playAgain)}</button><button class="btn" data-go="home">${T(UI.home)}</button><button class="btn" disabled>${T(L("Peredaran darah · segera", "Circulation · soon"))}</button></div>`);
  bindCommon($("#recap"));
  $("#againB").onclick = () => { S.adv = { started: true, zone: 0, beat: 0, completed: S.adv.completed, done: false }; save(); enterZone(0, 0); };
}

// ---------- voice script (for generating ElevenLabs recordings) ----------
function voiceScript() {
  const rows = [["audio_id", "dialog_id", "depth", "lang", "speaker", "voice_note", "text", "file_name"]];
  const add = (id, sp0, t0) => { for (const dk of ["F", "I", "A"]) for (const lg of ["id", "en"]) { const d = LIB[id], sp = d?.sp || sp0, tx = d?.t?.[dk] || t0, aid = `${id}_${dk.toLowerCase()}`; rows.push([aid, id, dk, lg, sp, VOICES[sp]?.[lg] || "", tx[lg], `audio/${lg}/${aid}.mp3`]); } };
  CINEMATIC.forEach((c) => add(c.id.toLowerCase().replace("-", ""), c.sp, c.t));
  SCENARIOS.forEach((s) => add("scn_" + s.id, "narrator", s.line));
  ZONES.forEach((z) => z.beats.forEach((b, i) => add(`${z.id.toLowerCase()}_b${i}`, b.sp, b.t)));
  ENDING.forEach((e) => add(e.id.toLowerCase().replace("-", ""), e.sp, e.t));
  Object.entries(FACTS).forEach(([k, arr]) => arr.forEach((t, i) => add(`fact_${k.toLowerCase()}_${i}`, "oxy", t)));
  Object.entries(REACT).forEach(([k, arr]) => arr.forEach((t, i) => add(`react_${k}_${i}`, "oxy", t)));
  return rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
}
window.__voiceScript = voiceScript;

// ---------- delete progress ----------
function wipeJourney() { const d = defaults(); S.adv = d.adv; S.missions = {}; S.evidence = []; S.discoveries = {}; S.cinematicSeen = false; save(); }
function wipeAll() { try { localStorage.removeItem(KEY); localStorage.removeItem("physioverse.sd.v1"); } catch {} const keep = { lang: S.lang, theme: S.theme, themeSet: S.themeSet }; S = Object.assign(defaults(), keep); save(); }
function openWipe(back) {
  world?.setActive(false); AU.stopVoice();
  let pick = null;
  const after = () => { closeModal(); applyPrefs(); goHome(); };
  R.modalDismiss = () => { closeModal(); if (back) back(); else if (R.screen === "hud") world?.setActive(true); };
  R.modalBind = () => {
    const d = $("#dlg");
    $$("[data-wipe]", d).forEach((b) => (b.onclick = () => { pick = b.dataset.wipe; R.modalRender(); $("[data-no]", d)?.focus(); }));
    const y = $("[data-yes]", d); if (y) y.onclick = () => { if (pick === "all") { wipeAll(); after(); toast(T(X.wipedA)); } else { wipeJourney(); after(); toast(T(X.wipedJ)); } AU.sfx("whoosh"); };
    const n = $("[data-no]", d); if (n) n.onclick = () => { pick = null; R.modalRender(); };
    $("[data-x]", d).onclick = R.modalDismiss;
  };
  openModal(() => `<h2>${I("trash", 22)} ${T(X.wipeT)}</h2><p class="muted">${T(X.wipeSub)}</p>
    ${pick ? `<div class="wipeSure" role="alert"><b>${T(pick === "all" ? X.wipeSureA : X.wipeSureJ)}</b><div class="row" style="margin-top:12px"><button class="btn danger" data-yes>${I("trash", 18)} ${T(X.yesDel)}</button><button class="btn" data-no>${T(X.cancel)}</button></div></div>`
      : `<div class="cards"><button class="pick wipeJ" data-wipe="journey"><b>${I("map", 20)} ${T(X.wipeJ)}</b><span>${T(X.wipeJd)}</span></button><button class="pick wipeA" data-wipe="all"><b>${I("trash", 20)} ${T(X.wipeA)}</b><span>${T(X.wipeAd)}</span></button></div>`}
    <div class="row spread" style="margin-top:14px"><span></span><button class="btn pri" data-x>${T(UI.close)}</button></div>`);
}

// ---------- comfort presets (PV-077) ----------
const PRESETS = {
  focus: { name: L("Ramah fokus", "Focus-friendly"), desc: L("Hanya yang penting di layar, gerak dikurangi, tanpa ajakan tiba-tiba.", "Only essentials on screen, less motion, no sudden prompts."), set: { reduced: true, musicVol: 0.25, nudges: false, focus: true } },
  read: { name: L("Mudah dibaca", "Enhanced readability"), desc: L("Teks lebih besar dan kontras lebih tinggi.", "Larger text and higher contrast."), set: { textScale: 1.2, hc: true } },
  simple: { name: L("Kontrol sederhana", "Simplified controls"), desc: L("Tanpa tarik kamera; cukup ketuk tombol dan daftar.", "No camera dragging; just tap buttons and lists."), set: { simple: true, dragSens: 0 } },
  motion: { name: L("Gerak dikurangi", "Reduced motion"), desc: L("Tanpa animasi melayang, kamera langsung pindah.", "No floating animation; the camera cuts instead of flying."), set: { reduced: true } },
  quiet: { name: L("Lingkungan tenang", "Quiet environment"), desc: L("Musik dan suasana dimatikan, efek suara pelan.", "Music and ambience off, sound effects soft."), set: { music: false, amb: false, sfxVol: 0.15 } },
};
function applyPreset(k) { if (k === "default") { [...(S.presets || [])].forEach((x) => applyPreset(x)); return; } const p = PRESETS[k]; if (!p) return; const on = (S.presets ||= []).includes(k);
  if (on) { S.presets = S.presets.filter((x) => x !== k); const d = defaults(); Object.keys(p.set).forEach((key) => (S[key] = key === "reduced" ? matchMedia("(prefers-reduced-motion: reduce)").matches : d[key] ?? (key === "textScale" ? 1 : key === "musicVol" ? 0.5 : key === "dragSens" ? 1 : key === "nudges" ? true : key === "music" || key === "amb" ? true : key === "sfxVol" ? 0.35 : false))); }
  else { S.presets.push(k); Object.assign(S, p.set); }
  save(); applyPrefs(); }
const presetRow = () => `<div class="cards presets"><button class="pick" data-preset="default" aria-pressed="${!(S.presets || []).length}"><b>${T(L("Pengalaman standar", "Default experience"))}</b><span>${T(L("Semua bantuan dimatikan.", "All helpers off."))}</span></button>${Object.entries(PRESETS).map(([k, p]) => `<button class="pick" data-preset="${k}" aria-pressed="${(S.presets || []).includes(k)}"><b>${T(p.name)}</b><span>${T(p.desc)}</span></button>`).join("")}</div>`;
function bindPresets(root, after) { $$("[data-preset]", root).forEach((b) => (b.onclick = () => { applyPreset(b.dataset.preset); after?.(); })); }

// ---------- first-time onboarding (doc §4): welcome → meet Oksi → the world → level → language → comfort → dashboard ----------
// No account. Every step can be skipped; returning players never see it again (Settings changes the same choices).
function onboarding() {
  return new Promise((res) => {
    let step = 0; const N = 7; const finish = (go) => { S.onboarded = true; save(); closeModal(); applyPrefs(); res(go); };
    R.modalDismiss = () => finish(false);
    R.modalBind = () => {
      const d = $("#dlg");
      $$("[data-skip]", d).forEach((b) => (b.onclick = () => finish(false)));
      $("[data-next]", d)?.addEventListener("click", () => { step++; R.modalRender(); $("#dlg [data-next], #dlg [data-start]")?.focus(); });
      $("[data-prev]", d)?.addEventListener("click", () => { step--; R.modalRender(); });
      $$("[data-depth]", d).forEach((b) => (b.onclick = () => { if (S.depth && S.depth !== b.dataset.depth) switchGrade(S.depth, b.dataset.depth); S.depth = b.dataset.depth; save(); applyPrefs(); step++; R.modalRender(); }));
      $$("[data-lang]", d).forEach((b) => (b.onclick = () => { S.lang = b.dataset.lang; save(); applyPrefs(); R.modalRender(); }));
      $$("[data-ts]", d).forEach((b) => (b.onclick = () => { S.textScale = +b.dataset.ts; save(); applyPrefs(); R.modalRender(); }));
      bindPresets(d, () => R.modalRender());
      $("[data-start]", d)?.addEventListener("click", () => finish(true));
    };
    const dots = () => `<div class="obdots" role="img" aria-label="${T(L("Langkah", "Step"))} ${step + 1}/${N}">${Array.from({ length: N }, (_, i) => `<i class="${i <= step ? "on" : ""}"></i>`).join("")}</div>`;
    const nav = (canPrev = true, nextLbl) => `<div class="row spread obnav">${canPrev ? `<button class="btn ghost sm" data-prev>${I("back", 16)} ${T(UI.back)}</button>` : `<button class="btn ghost sm" data-skip>${T(L("Lewati pengenalan", "Skip intro"))}</button>`}<button class="btn pri" data-next>${T(nextLbl || L("Lanjut", "Next"))} ${I("arrow", 18)}</button></div>`;
    openModal(() => {
      if (step === 0) return `${dots()}<div class="ob1"><div class="obLogo">${ART.oxy()}</div><div><span class="chip t">PhysioVerse</span><h2>${T(L("Selamat datang di PhysioVerse", "Welcome to PhysioVerse"))}</h2><p class="muted">${T(L("Petualangan sains untuk menjelajahi tubuh manusia: cerita, eksplorasi, dan eksperimen dalam satu dunia.", "A science adventure through the human body: stories, exploration and experiments in one world."))}</p><p class="dim">${T(L("Tanpa akun. Progres disimpan di browser ini saja.", "No account. Progress is saved in this browser only."))}</p></div></div>${nav(false, L("Mulai kenalan", "Let's begin"))}`;
      if (step === 1) return `${dots()}<div class="ob1"><div class="obLogo">${ART.oxy()}</div><div><h2>${T(L("Halo! Aku Oksi.", "Hi! I'm Oxy."))}</h2><p class="muted">${T(L("Aku molekul oksigen (O₂): dua atom oksigen yang bergandengan. Aku penasaran ke mana udara pergi setelah kamu menarik napas.", "I'm an oxygen molecule (O₂): two oxygen atoms holding hands. I'm curious where air goes after you breathe in."))}</p><p class="dim">${T(L("Di PhysioVerse aku berwarna biru. Itu warna pengajaran — oksigen sebenarnya tidak berwarna.", "In PhysioVerse I'm blue. That's a teaching colour — real oxygen has no colour."))}</p></div></div>${nav()}`;
      if (step === 2) return `${dots()}<h2>${T(L("Dunia PhysioVerse", "The PhysioVerse world"))}</h2><p class="muted">${T(L("Chapter pertama: The First Breath — perjalanan udara dari luar tubuh sampai ke darah.", "Chapter one: The First Breath — air's journey from outside the body into the blood."))}</p>
        <ol class="obloop">${[["eye", L("Amati", "Observe")], ["spark", L("Bertanya", "Wonder")], ["target", L("Coba", "Interact")], ["book", L("Jelaskan", "Explain")], ["journal", L("Renungkan", "Reflect")]].map(([ic, t], i) => `<li style="--c:${["#018ABE", "#FAC172", "#FF8357", "#7EA00E", "#8474A1"][i]}"><span>${I(ic === "eye" ? "search" : ic, 20)}</span>${T(t)}</li>`).join("")}</ol>
        <p class="dim">${T(L("Tidak ada nyawa, tidak ada timer wajib. Kamu boleh minta petunjuk kapan saja.", "No lives, no forced timers. You can ask for a hint any time."))}</p>${nav()}`;
      if (step === 3) return `${dots()}<h2>${T(X.pickDepth)}</h2><p class="muted">${T(L("Pilih yang sesuai jenjangmu. Bisa diganti kapan saja di Pengaturan; progres tiap jenjang disimpan terpisah.", "Choose your school level. You can change it any time in Settings; each level keeps its own progress."))}</p>
        <div class="cards">${DEPTHS.map((dd, i) => `<button class="pick" data-depth="${dd.id}" aria-pressed="${S.depth === dd.id}"><span class="chip ${["c", "t", "m"][i]}">${T(X.depthLook[i])}</span><b>${T(dd.name)}</b><span>${T(dd.desc)}</span></button>`).join("")}</div>
        <div class="row spread obnav"><button class="btn ghost sm" data-prev>${I("back", 16)} ${T(UI.back)}</button>${S.depth ? `<button class="btn pri" data-next>${T(L("Lanjut", "Next"))} ${I("arrow", 18)}</button>` : ""}</div>`;
      if (step === 4) return `${dots()}<h2>${T(L("Pilih bahasa", "Choose a language"))}</h2><p class="muted">${T(L("Teks, suara, dan mode SD mengikuti bahasa ini.", "Text, voice and the primary mode follow this language."))}</p><div class="row" style="margin:16px 0">${langSeg()}</div>${nav()}`;
      if (step === 5) return `${dots()}<h2>${T(L("Belajar dengan nyaman", "Learn comfortably"))}</h2><p class="muted">${T(L("Pilih bantuan yang cocok (boleh lebih dari satu, boleh tidak sama sekali). Tidak perlu menjelaskan alasannya.", "Pick any helpers you like (several, or none). You never need to explain why."))}</p>${presetRow()}
        <div class="row spread"><span>${T(L("Ukuran teks", "Text size"))}</span>${seg("ts", S.textScale || 1, [[1, L("Normal", "Normal")], [1.15, L("Besar", "Large")], [1.3, L("Sangat besar", "Extra large")]])}</div>${nav()}`;
      return `${dots()}<div class="ob1"><div class="obLogo">${ART.oxy()}</div><div><h2>${T(L("Siap!", "All set!"))}</h2><p class="muted">${T(S.depth === "F" ? L("Mode SD: cerita 2D bersama Oksi — 7 titik organ, permainan singkat, dan stiker Buku Tubuhku.", "Primary mode: a 2D story with Oxy — 7 organ stops, short games and My Body Book stickers.") : S.depth === "A" ? L("SMA: petualangan 3D lanjutan — investigasi, data tekanan parsial, eksperimen, dan jurnal.", "Senior high: advanced 3D adventure — investigations, partial-pressure data, experiments and a journal.") : L("SMP: petualangan 3D terpandu — amati, coba, lalu jelaskan di setiap zona.", "Junior high: guided 3D adventure — observe, try, then explain in every zone."))}</p></div></div>
        <div class="row spread obnav"><button class="btn ghost sm" data-prev>${I("back", 16)} ${T(UI.back)}</button><span class="row"><button class="btn" data-skip>${T(L("Lihat beranda", "See the home page"))}</button><button class="btn pri" data-start>${I("play", 18)} ${T(L("Mulai petualangan", "Start the adventure"))}</button></span></div>`;
    });
  });
}

// ---------- backup: export / import progress as text (PV-085) ----------
function openBackup(back) {
  const pack = () => { let sd = null; try { sd = JSON.parse(localStorage.getItem("physioverse.sd.v1") || "null"); } catch {} return JSON.stringify({ app: "physioverse", v: 1, main: S, sd }); };
  let msg = "";
  R.modalDismiss = () => { closeModal(); back?.(); };
  R.modalBind = () => {
    const d = $("#dlg");
    $("[data-copy]", d).onclick = async () => { const ta = $("#bkOut", d); ta.select(); try { await navigator.clipboard.writeText(ta.value); toast(T(X.copied)); } catch { toast(T(L("Pilih teks lalu salin manual.", "Select the text and copy it yourself."))); } };
    $("[data-imp]", d).onclick = () => {
      try { const v = JSON.parse($("#bkIn", d).value); if (v?.app !== "physioverse" || !v.main?.adv) throw 0;
        S = Object.assign(defaults(), v.main); save(); if (v.sd) localStorage.setItem("physioverse.sd.v1", JSON.stringify(v.sd));
        window.__app.S = S; applyPrefs(); closeModal(); toast(T(L("Progres dipulihkan.", "Progress restored."))); goHome(); }
      catch { msg = T(L("Teks cadangan tidak valid. Tidak ada yang diubah.", "That backup text isn't valid. Nothing was changed.")); R.modalRender(); }
    };
    $("[data-x]", d).onclick = R.modalDismiss;
  };
  openModal(() => `<h2>${T(L("Cadangkan progres", "Back up progress"))}</h2><p class="muted">${T(L("Progres hanya ada di browser ini. Salin teks ini untuk memindahkannya ke perangkat lain.", "Progress lives only in this browser. Copy this text to move it to another device."))}</p>
    <label for="bkOut" class="dim">${T(L("Teks cadanganmu", "Your backup text"))}</label><textarea id="bkOut" readonly rows="3" class="bk">${esc(pack())}</textarea>
    <div class="row"><button class="btn sm" data-copy>${T(L("Salin", "Copy"))}</button></div>
    <label for="bkIn" class="dim" style="margin-top:12px;display:block">${T(L("Pulihkan: tempel teks cadangan di sini", "Restore: paste backup text here"))}</label><textarea id="bkIn" rows="3" class="bk"></textarea>
    ${msg ? `<p class="err" role="alert">${esc(msg)}</p>` : ""}
    <div class="row spread" style="margin-top:12px"><button class="btn sm" data-imp>${T(L("Pulihkan", "Restore"))}</button><button class="btn pri" data-x>${T(UI.close)}</button></div>`);
}

// ---------- settings ----------
function openSettings() {
  const wasHud = R.screen === "hud";
  R.modalDismiss = () => { closeModal(); if (wasHud) world?.setActive(true); };
  R.modalBind = () => {
    const d = $("#dlg");
    $$("[data-q]", d).forEach((b) => (b.onclick = () => { S.quality = b.dataset.q; save(); world?.setQuality(S.quality); if (world?.zone && R.screen !== "hud") world.loadZone(world.zone.id, { mode: world.mode, s: world.s, scenario: S.scenario }); R.modalRender(); }));
    $$("[data-th]", d).forEach((b) => (b.onclick = () => { S.theme = b.dataset.th; S.themeSet = true; save(); applyPrefs(); rerender(); }));
    $$("[data-rm]", d).forEach((b) => (b.onclick = () => { S.reduced = b.dataset.rm === "1"; save(); applyPrefs(); R.modalRender(); }));
    $$("[data-tg]", d).forEach((b) => (b.onclick = () => { const [k, v] = b.dataset.tg.split(":"); S[k] = v === "1"; save(); AU.unlock(); AU.applyVolumes(); if ((k === "voice" && !S[k]) || (k === "muteAll" && S[k])) AU.stopVoice(); if (k === "music") AU.music(S.music ? AU.musicTrack || "home" : null); R.modalRender(); }));
    $$("[data-vol]", d).forEach((r) => (r.oninput = () => { S[r.dataset.vol] = +r.value; save(); AU.applyVolumes(); }));
    $("[data-dp]", d).onclick = async () => { closeModal(); await pickDepth(false); openSettings(); };
    $("[data-name]", d).onchange = (e) => { S.name = e.target.value.trim().slice(0, 24); save(); };
    $("[data-script]", d).onclick = async () => { try { await navigator.clipboard.writeText(voiceScript()); toast(T(X.copied)); } catch { toast(T(X.copyFail)); } };
    $("[data-testv]", d).onclick = () => { AU.unlock(); AU.speak("z00_b0", T(ZONES[0].beats[0].t), "oxy"); };
    $("[data-reset]", d).onclick = () => { closeModal(); openWipe(() => openSettings()); };
    $("[data-backup]", d).onclick = () => { closeModal(); openBackup(() => openSettings()); };
    $$("[data-cap]", d).forEach((b) => (b.onclick = () => { S.capSize = +b.dataset.cap; save(); applyPrefs(); R.modalRender(); }));
    $$("[data-capbg]", d).forEach((b) => (b.onclick = () => { S.capBg = b.dataset.capbg; save(); applyPrefs(); R.modalRender(); }));
    $$("[data-cs]", d).forEach((b) => (b.onclick = () => { S.dragSens = +b.dataset.cs; save(); R.modalRender(); }));
    $$("[data-ts]", d).forEach((b) => (b.onclick = () => { S.textScale = +b.dataset.ts; save(); applyPrefs(); R.modalRender(); }));
    $$("[data-vr]", d).forEach((b) => (b.onclick = () => { S.voiceRate = +b.dataset.vr; save(); R.modalRender(); }));
    $$("[data-n3]", d).forEach((b) => (b.onclick = () => { S.no3d = b.dataset.n3 === "1"; save(); if (!S.no3d && ["hud", "home", "atlas"].includes(R.screen)) world?.setActive(true); R.modalRender(); }));
    $$("[data-hc]", d).forEach((b) => (b.onclick = () => { S.hc = b.dataset.hc === "1"; save(); applyPrefs(); R.modalRender(); }));
    bindPresets(d, () => R.modalRender());
    $("[data-x]", d).onclick = R.modalDismiss;
  };
  const seg = (attr, cur, opts) => `<div class="seg">${opts.map(([v, t]) => `<button data-${attr}="${v}" aria-pressed="${String(cur) === String(v)}">${T(t)}</button>`).join("")}</div>`;
  const tg = (k) => seg("tg", `${k}:${S[k] ? 1 : 0}`, [[`${k}:1`, X.on], [`${k}:0`, X.off]]);
  openModal(() => `<h2>${T(X.setT)}</h2>
    <div style="display:grid;gap:14px;margin:16px 0">
      <div class="row spread"><label for="nm">${T(X.name)}</label><input id="nm" data-name value="${esc(S.name)}" placeholder="${T(X.explorer)}" style="max-width:220px;min-height:42px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);padding:0 12px"></div>
      <div class="row spread"><span>${T(UI.lang)}</span>${langSeg()}</div>
      <div class="row spread"><span>${T(X.theme)}</span>${seg("th", S.theme, [["light", X.light], ["dark", X.dark]])}</div>
      <div class="row spread"><span>${T(UI.depth)}: <b>${esc(T(DEPTHS.find((d) => d.id === S.depth)?.name) || "—")}</b> <span class="dim">(${T(X.depthLook[depthLevel()])})</span></span><button class="btn sm" data-dp>✎</button></div>
      <div class="row spread"><span>${T(X.motion)}</span>${seg("rm", S.reduced ? 1 : 0, [[1, X.on], [0, X.off]])}</div>
      <div class="row spread"><span>${T(L("Ukuran teks", "Text size"))}</span>${seg("ts", S.textScale || 1, [[1, L("Normal", "Normal")], [1.15, L("Besar", "Large")], [1.3, L("Sangat besar", "Extra large")]])}</div>
      <div class="row spread"><span>${T(L("Ukuran teks dialog", "Caption size"))}</span>${seg("cap", S.capSize || 1, [[1, L("Normal", "Normal")], [1.2, L("Besar", "Large")], [1.4, L("Sangat besar", "Extra large")]])}</div>
      <div class="row spread"><span>${T(L("Latar teks dialog", "Caption background"))}</span>${seg("capbg", S.capBg === "solid" ? "solid" : "glass", [["glass", L("Transparan", "See-through")], ["solid", L("Padat", "Solid")]])}</div>
      <div class="row spread"><span>${T(L("Kecepatan kamera", "Camera speed"))}</span>${seg("cs", S.dragSens ?? 1, [[0, L("Diam", "Fixed")], [0.5, L("Pelan", "Slow")], [1, L("Normal", "Normal")], [1.5, L("Cepat", "Fast")]])}</div>
      <div class="row spread"><span>${T(L("Kontras tinggi", "High contrast"))}</span>${seg("hc", S.hc ? 1 : 0, [[1, X.on], [0, X.off]])}</div>
      <div class="row spread"><span>${T(L("Tampilan tanpa 3D", "View without 3D"))} <span class="dim">${world ? "" : T(L("(3D tidak tersedia di perangkat ini)", "(3D isn't available on this device)"))}</span></span>${seg("n3", flat() ? 1 : 0, [[1, X.on], [0, X.off]])}</div>
      <div><span>${T(L("Bantuan cepat", "Quick helpers"))}</span>${presetRow()}</div>
      <div class="row spread"><span>${T(X.quality)}</span>${seg("q", S.quality, [["low", X.low], ["med", X.med], ["high", X.high]])}</div>
      <div class="card" style="box-shadow:none;display:grid;gap:10px">
        <div class="vol"><span>${I("vol", 18)} ${T(X.music)}</span>${tg("music")}<input type="range" min="0" max="1" step="0.05" value="${S.musicVol}" data-vol="musicVol" aria-label="${T(X.music)}"></div>
        <div class="vol"><span>${T(X.voice)}</span>${tg("voice")}<input type="range" min="0" max="1" step="0.05" value="${S.voiceVol}" data-vol="voiceVol" aria-label="${T(X.voice)}"></div>
        <div class="vol"><span>${T(X.sfx)}</span>${tg("sfx")}<input type="range" min="0" max="1" step="0.05" value="${S.sfxVol ?? 0.35}" data-vol="sfxVol" aria-label="${T(X.sfx)}"></div>
        <div class="vol"><span>${T(L("Suasana", "Ambience"))}</span>${tg("amb")}<input type="range" min="0" max="1" step="0.05" value="${S.ambVol ?? 0.22}" data-vol="ambVol" aria-label="${T(L("Suasana", "Ambience"))}"></div>
        <div class="row spread"><span>${T(L("Kecepatan suara", "Speech speed"))}</span>${seg("vr", S.voiceRate || 1, [[0.85, L("Pelan", "Slow")], [1, L("Normal", "Normal")], [1.15, L("Cepat", "Fast")]])}</div>
        <div class="row spread"><span>${T(L("Bisukan semua", "Mute all"))}</span>${tg("muteAll")}</div>
        <p class="dim" style="margin:0">${T(X.voiceSrc)}: <b>${T(AU.hasVoiceFiles(S.lang) ? X.voiceEL : X.voiceTTS)}</b></p>
        <div class="row"><button class="btn sm" data-testv>${I("vol", 18)} ${T(L("Tes suara", "Test voice"))}</button><button class="btn sm soft" data-script>${T(X.scriptCopy)}</button></div>
      </div>
    </div>
    <p class="dim">${T(X.privacy)} ${T(L("Subtitle selalu tampil; audio bukan satu-satunya sumber informasi.", "Subtitles always show; audio is never the only source of information."))}</p>
    <p class="dim" style="margin-top:12px">${T(L("Privasi: tidak ada akun dan tidak ada data yang dikirim ke server. Progres hanya tersimpan di browser ini; gunakan Cadangkan untuk memindahkannya.", "Privacy: no account and nothing is sent to a server. Progress lives only in this browser; use Back up to move it."))}</p>
    <div class="row spread" style="margin-top:12px"><button class="btn sm" data-backup>${T(L("Cadangkan / pulihkan", "Back up / restore"))}</button><button class="btn sm danger" data-reset>${I("trash", 16)} ${T(X.resetP)}</button><button class="btn pri" data-x>${T(UI.close)}</button></div>`);
}

// ---------- input ----------
let drag = null;
const stageTarget = (t) => t && (t.id === "scene" || t.id === "hs" || t.id === "ahs" || t.id === "hud" || t.id === "labels" || t.id === "heroStage" || t.id === "atlasStage");
addEventListener("pointerdown", (e) => {
  AU.unlock(); R.lastAct = Date.now();
  if (!world || !stageTarget(e.target)) return;
  if ((R.screen === "hud" || R.screen === "home") && world.hitOxy(e.clientX, e.clientY)) { tapOxy(); return; }
  drag = { x: e.clientX, y: e.clientY }; world.look.dragging = true;
});
addEventListener("pointermove", (e) => {
  if (!world) return;
  if (drag) { const k = S.dragSens ?? 1; if (k) world.drag((e.clientX - drag.x) * k, (e.clientY - drag.y) * k); drag = { x: e.clientX, y: e.clientY }; }
  if (R.screen === "hud" || R.screen === "home") {
    const p = world.oxyScreen(), r = world.canvas.getBoundingClientRect();
    world.lookToward((e.clientX - r.left - p.x) / 320, -(e.clientY - r.top - p.y) / 260);
    world.canvas.style.cursor = stageTarget(e.target) && world.hitOxy(e.clientX, e.clientY) ? "pointer" : "";
  }
});
addEventListener("pointerup", () => { drag = null; if (world) world.look.dragging = false; });
addEventListener("keydown", (e) => {
  AU.unlock(); R.lastAct = Date.now();
  if ($("#modal").classList.contains("on")) { if (e.key === "Escape" && R.modalDismiss) R.modalDismiss(); if (e.key === "Tab") trapFocus(e, $("#dlg")); return; }
  if (R.screen !== "hud") return;
  if (e.key === "Escape") { if ($("#panel")?.classList.contains("on") && !R.mission) closePanel(); else if (!R.mission) openPause(); return; }
  const tag = (e.target.tagName || "").toLowerCase();
  if ((e.key === "Enter" || e.key === " ") && R.dialog && !R.mission && !["input", "textarea", "select", "button"].includes(tag)) { e.preventDefault(); advanceDialog(); }
  if (e.key.toLowerCase() === "o" && !["input", "textarea"].includes(tag)) tapOxy();
  if (e.key.toLowerCase() === "s" && !["input", "textarea"].includes(tag)) scanZone();
  if (R.screen === "hud" && world && !["input", "textarea", "select"].includes(tag)) { if (e.key === "+" || e.key === "=") world.zoom(-0.15); else if (e.key === "-") world.zoom(0.15); else if (e.key === "0") world.resetView(); }
  const arr = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] }[e.key];
  if (arr && world && !["input", "textarea", "select"].includes(tag) && !R.mission) { e.preventDefault(); world.drag(arr[0] * (S.dragSens || 1), arr[1] * (S.dragSens || 1)); }
});
addEventListener("hashchange", () => { const h = location.hash.slice(1); if (h === "atlas" && R.screen !== "atlas") openAtlas(0); else if (h === "lab" && R.screen !== "lab") openLab(); else if (h === "review" && R.screen !== "review") go("review"); else if (h === "progress" && R.screen !== "progress") go("progress"); });
new MutationObserver(() => { const v = document.documentElement.getAttribute("data-theme"); if ((v === "dark" || v === "light") && v !== S.theme && !S.themeSet) { S.theme = v; applyPrefs(); rerender(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

// ---------- boot ----------
// ---------- 3D world: loaded only when it is needed (PV-086/087) ----------
// The dashboard and SD mode never wait for 3D. SMP/SMA users get it warmed up in the background after the dashboard shows;
// entering a zone or the Atlas waits for it with a clear loading screen, and a failure offers "try again" or "view without 3D".
const want3D = () => !S.no3d && S.depth !== "F";
function ensureWorld(blocking = false) {
  if (world) return Promise.resolve(world);
  if (!R.worldP) R.worldP = (async () => {
    const mod = await import("./world.js" + (R.worldTry ? "?r=" + R.worldTry : ""));
    const w = new mod.World($("#scene"));
    w.setQuality(S.quality); w.reduced = !!S.reduced; w.setTheme(S.theme); w.setStyle(depthLevel());
    await w.init("assets/oksi.gltf.json");
    world = w; window.__world = w;
    // the world can arrive after the dashboard is already showing: build the home scene now (Oksi + Ery in the hero)
    if (!w.zone) { w.setStyle(0); w.loadZone("HOME", { mode: "home", s: 0 }); w.setExpression("delighted"); w.react("wave"); }
    if (R.screen === "home" && want3D()) { mountCanvas($("#heroStage")); world.setActive(true); } else if (R.screen === "home") world.setActive(false);
    return w;
  })().catch((err) => { console.warn("3D unavailable", err); R.worldP = null; R.worldErr = String(err?.message || err); throw err; });
  if (!blocking) { R.worldP.catch(() => {}); return R.worldP; }
  const ld = $("#loading"); ld.classList.add("on", "over"); $("#ldmsg").textContent = T(X.loadWorld); $("#lderr").hidden = true;
  return R.worldP.then((w) => { ld.classList.remove("on", "over"); return w; }, (err) => {
    $("#ldmsg").textContent = T(L("Dunia 3D gagal dimuat.", "The 3D world couldn't load."));
    $("#lderr").hidden = false;
    return new Promise((res) => {
      $("#ldRetry").onclick = () => { R.worldTry = (R.worldTry || 0) + 1; if (R.worldTry > 2) { location.reload(); return; } ld.classList.remove("on", "over"); res(ensureWorld(true)); };
      $("#ldFlat").onclick = () => { S.no3d = true; save(); ld.classList.remove("on", "over"); res(null); };
      $("#ldHome").onclick = () => { ld.classList.remove("on", "over"); goHome(); res(undefined); };
    });
  });
}
(async function boot() {
  applyPrefs();
  $("#ldmsg").textContent = T(L("Menyiapkan PhysioVerse…", "Getting PhysioVerse ready…"));
  await AU.init();
  LRN = initLearn({ get S() { return S; }, R, T, AU, get world() { return world; }, ensureWorld, mountCanvas, show, goHome, save, esc, I, ART, UI, langSeg, bindCommon, closeModal, depthLevel,
    practice: (zid) => { if (S.depth === "F") return openJunior(); const i = ZONES.findIndex((z) => z.id === zid); enterZone(Math.max(0, i), 0); },
    startAdventureMode: () => go("adventure") });
  LRN.repaint = () => LRN._paint?.();
  requestAnimationFrame(tick);
  const h = location.hash.slice(1);
  $("#loading").classList.remove("on");
  if (h === "atlas") openAtlas(0); else if (h === "lab") openLab(); else if (h === "review") go("review"); else if (h === "progress") go("progress"); else goHome();
  if (bootNote) toast(T(bootNote));
  if (!S.onboarded && !h && !/[?&]noob/.test(location.search)) { onboarding().then((goNow) => { if (goNow) (S.depth === "F" ? openJunior() : startAdventure(true)); else rerender(); }); }
  else if (want3D()) setTimeout(() => ensureWorld().catch(() => {}), 400);
  window.__app = { get world() { return world; }, S, R, go, enterZone, openMission, openLab, openAtlas, ZONES, tapOxy, AU, ensureWorld };
  window.READY = true;
})();
}
