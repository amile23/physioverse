// Learning Mode staging (hand-written): what each beat shows. Text lives in learning.js (generated from the script).
// v = visual (lmvis kind, or "dg:<kind>" for diagrams.js), o = visual options, demo = tap controls (not a quiz),
// SD: map = focus point on the 2D body map; SMP/SMA: z = 3D zone, s = position along the zone path, shot = whole-body camera.
const B = (v, o = {}, x = {}) => ({ v, o, ...x });
export const STAGE = {
  // ---------- SD (2D map + inset) ----------
  "SD-00": [B("activity", { hl: 1 }, { map: null }), B("cellE", {}, { map: "chest" }), B(null, {}, { map: "path" })],
  "SD-01": [B("gases", {}, { map: null }), B(null, {}, { map: "nose" })],
  "SD-02": [B("nose", {}, { map: "nose" }), B("nose", { step: 1 }, { map: "nose" })],
  "SD-03": [B("dg:pharynx", {}, { map: "faring" }), B("dg:glottis", {}, { map: "laring" })],
  "SD-04": [B("trachea", {}, { map: "trakea" }), B("dg:cilia", {}, { map: "trakea" })],
  "SD-05": [B("dg:tree", {}, { map: "bronkus" }), B("dg:tree", {}, { map: "bronkiolus" })],
  "SD-06": [B("alveoli", {}, { map: "alveolus" }), B("alveoli", { step: 1 }, { map: "alveolus" })],
  "SD-07": [B("bloodTrip", {}, { map: "alveolus" }), B("bloodTrip", { step: 1 }, { map: "chest" })],
  "SD-08": [B("exchange", { step: 1 }, { map: "alveolus", kodi: 1 }), B("exchange", { step: 2 }, { map: "nose", kodi: 1 })],
  "SD-09": [B("dg:diaphragm", { phase: 1 }, { map: "chest", demo: "breath" }), B("dg:diaphragm", { phase: 0 }, { map: "chest", demo: "breath" })],
  "SD-10": [B("health", { hl: 0 }, { map: null }), B("health", { hl: 2 }, { map: "path", kodi: 1 })],
  "SD-X1": [B("pie", {}, { map: null }), B("trachea2", {}, { map: "trakea" })],
  // ---------- SMP (3D + inset) ----------
  "SMP-00": [B("activity", {}, { shot: "room" }), B("processes", {}, { shot: "room" })],
  "SMP-01": [B("dg:diaphragm", { phase: 1, kpa: 1 }, { shot: "diaphragm", demo: "breath" }), B("dg:diaphragm", { phase: 0, kpa: 1 }, { shot: "diaphragm", demo: "breath" })],
  "SMP-02": [B("nose", {}, { z: "Z01", s: 0.2 }), B("nose", { step: 1 }, { z: "Z01", s: 0.6 })],
  "SMP-03": [B("dg:pharynx", {}, { z: "Z02", s: 0.25 }), B("dg:pharynx", {}, { z: "Z02", s: 0.65 })],
  "SMP-04": [B("dg:glottis", {}, { z: "Z03", s: 0.25 }), B("dg:glottis", {}, { z: "Z03", s: 0.65 })],
  "SMP-05": [B("trachea2", {}, { z: "Z04", s: 0.25 }), B("levels", {}, { z: "Z04", s: 0.6, demo: "levels" })],
  "SMP-06": [B("dg:tree", {}, { z: "Z05", s: 0.25 }), B("dg:tree", {}, { z: "Z05", s: 0.7 })],
  "SMP-07": [B("narrow", {}, { z: "Z06", s: 0.25 }), B("narrow", { run: 1 }, { z: "Z06", s: 0.6, demo: "narrow" })],
  "SMP-08": [B("alveoli", {}, { z: "Z07", s: 0.25 }), B("dg:membrane", { arrows: 1, T: 1 }, { z: "Z07", s: 0.6, demo: "thick" })],
  "SMP-09": [B("dg:hb", { bound: 4 }, { z: "Z08", s: 0.3 }), B("cellE", {}, { z: "Z08", s: 0.7 })],
  "SMP-10": [B("rate", {}, { shot: "room" }), B("disorders", { n: 3 }, { z: "Z06", s: 0.5 })],
  "SMP-11": [B("health", {}, { shot: "room" }), B("processes", {}, { shot: "room" })],
  "SMP-X1": [B("dg:pharynx", {}, { z: "Z02", s: 0.4 }), B("pp", {}, { z: "Z07", s: 0.5 })],
  // ---------- SMA ----------
  "SMA-00": [B("rate", { pulse: 1 }, { shot: "room" }), B("cellE", { muscle: 1 }, { shot: "room" })],
  "SMA-01": [B("dg:diaphragm", { phase: 1, kpa: 1 }, { shot: "diaphragm", demo: "breath" }), B("dg:diaphragm", { phase: 0, kpa: 1 }, { shot: "diaphragm", demo: "breath" })],
  "SMA-02": [B("mix", {}, { z: "Z00", s: 0.4 }), B("mix", { step: 1 }, { z: "Z07", s: 0.5 })],
  "SMA-03": [B("nose", {}, { z: "Z01", s: 0.3 }), B("dg:pharynx", {}, { z: "Z02", s: 0.4 })],
  "SMA-04": [B("dg:glottis", {}, { z: "Z03", s: 0.4 }), B("histo", {}, { z: "Z04", s: 0.5 })],
  "SMA-05": [B("dg:tree", {}, { z: "Z05", s: 0.4 }), B("narrow", { run: 1 }, { z: "Z06", s: 0.5, demo: "narrow" })],
  "SMA-06": [B("alveoli", {}, { z: "Z07", s: 0.25 }), B("layers", { step: 1 }, { z: "Z07", s: 0.55 })],
  "SMA-07": [B("pp", { col: "o2" }, { z: "Z07", s: 0.4 }), B("pp", { col: "co2" }, { z: "Z07", s: 0.7 })],
  "SMA-08": [B("diffusion", { T: 1 }, { z: "Z07", s: 0.4, demo: "diffT" }), B("diffusion", { P: 1 }, { z: "Z07", s: 0.7, demo: "diffP" })],
  "SMA-09": [B("dg:hb", { bound: 4 }, { z: "Z08", s: 0.3 }), B("hbcap", {}, { z: "Z08", s: 0.6, demo: "hb" })],
  "SMA-10": [B("co2t", {}, { z: "Z08", s: 0.4 }), B("co2t", { step: 1 }, { z: "Z08", s: 0.8 })],
  "SMA-11": [B("circuit", {}, { z: "Z08", s: 0.3 }), B("circuit", { step: 1 }, { shot: "room" })],
  "SMA-12": [B("regulate", {}, { shot: "room" }), B("regulate", { step: 1 }, { shot: "room" })],
  "SMA-13": [B("spiro", {}, { shot: "diaphragm" }), B("spiro", { step: 1 }, { shot: "diaphragm" })],
  "SMA-14": [B("disorders", { n: 4 }, { z: "Z06", s: 0.5 }), B("health", {}, { shot: "room" })],
  "SMA-15": [B("rate", { pulse: 1, rec: 1 }, { shot: "room" }), B("cer", { hl: 3 }, { shot: "room" })],
  "SMA-E0": [B("cycle", {}, { shot: "diaphragm" }), B("cycle", { step: 1 }, { shot: "room" })],
  "SMA-X1": [B("resist", {}, { z: "Z06", s: 0.4 }), B("resist", { step: 1 }, { z: "Z05", s: 0.6 })],
  "SMA-X2": [B("diffusion", { A: 0.75, T: 1.5, P: 1 }, { z: "Z07", s: 0.5, demo: "diffAll" }), B("hbcap", {}, { z: "Z08", s: 0.6, demo: "hb" })],
};

// SD body-map focus points, in the map illustration's pixel space (1671×941), same stops as the SD adventure.
export const MAPPT = { nose: [632, 268], faring: [789, 355], laring: [799, 435], trakea: [790, 508], bronkus: [842, 637], bronkiolus: [912, 718], alveolus: [958, 748], chest: [850, 640], path: [800, 470] };

// A few short understanding checks (Learning Mode: never scored, explained, retry allowed). After = scene code.
const L = (id, en) => ({ id, en });
export const CHECKS = {
  F: [
    { after: "SD-02", q: L("Apa yang membantu menangkap debu di hidung?", "What helps trap dust in the nose?"), o: [L("Rambut halus dan lendir", "Fine hairs and mucus"), L("Tulang rusuk", "Ribs"), L("Sel darah merah", "Red blood cells")], a: 0,
      why: L("Rambut halus dan lendir di hidung menangkap sebagian debu sebelum udara masuk lebih jauh.", "Fine hairs and mucus in the nose trap some dust before air goes further.") },
    { after: "SD-06", q: L("Di mana oksigen berpindah dari udara ke darah?", "Where does oxygen move from the air into the blood?"), o: [L("Di kantong udara kecil (alveolus)", "In the tiny air sacs (alveoli)"), L("Di hidung", "In the nose"), L("Di trakea", "In the trachea")], a: 0,
      why: L("Dinding alveolus sangat tipis dan dikelilingi pembuluh darah kecil, jadi oksigen bisa berpindah ke darah di sana.", "Alveolar walls are very thin and wrapped in tiny blood vessels, so oxygen can move into the blood there.") },
    { after: "SD-08", q: L("Apa yang dibawa Kodi keluar saat kita mengembuskan napas?", "What does Kodi carry out when we breathe out?"), o: [L("Karbon dioksida (CO₂)", "Carbon dioxide (CO₂)"), L("Semua oksigen", "All the oxygen"), L("Makanan", "Food")], a: 0,
      why: L("Kodi adalah karbon dioksida, sisa kerja sel. Udara yang keluar juga masih mengandung sebagian oksigen.", "Kodi is carbon dioxide, left over from cells' work. Breathed-out air still contains some oxygen too.") },
    { after: "SD-10", q: L("Ada asap rokok di dekatmu. Apa yang sebaiknya kamu lakukan?", "There is cigarette smoke near you. What should you do?"), o: [L("Pindah bersama orang dewasa ke tempat yang udaranya lebih bersih", "Move with an adult to a place with cleaner air"), L("Tetap di dekat asap", "Stay near the smoke"), L("Menahan napas lama-lama", "Hold your breath for a long time")], a: 0,
      why: L("Pindah ke udara yang lebih bersih membuat lebih sedikit asap terhirup.", "Moving to cleaner air means you breathe in less smoke.") },
  ],
  I: [
    { after: "SMP-01", q: L("Saat inspirasi, mengapa udara masuk ke paru-paru?", "During inhalation, why does air flow into the lungs?"), o: [L("Volume dada naik sehingga tekanan alveolus turun sesaat di bawah tekanan atmosfer", "Chest volume rises, so alveolar pressure briefly drops below atmospheric pressure"), L("Paru-paru menyedot udara dengan ototnya sendiri", "The lungs suck air in with their own muscles"), L("Tekanan alveolus naik di atas tekanan atmosfer", "Alveolar pressure rises above atmospheric pressure")], a: 0,
      why: L("Udara mengalir dari tekanan lebih tinggi ke lebih rendah. Diafragma dan otot antartulang rusuk memperbesar rongga dada; paru-paru ikut mengembang.", "Air flows from higher to lower pressure. The diaphragm and intercostal muscles enlarge the chest; the lungs expand with it.") },
    { after: "SMP-07", q: L("Pada beda tekanan yang sama, saluran yang menyempit…", "At the same pressure difference, a narrowed airway…"), o: [L("melewatkan lebih sedikit udara karena hambatannya naik", "lets less air through because resistance rises"), L("melewatkan lebih banyak udara", "lets more air through"), L("tidak memengaruhi aliran", "does not affect flow")], a: 0,
      why: L("Ruang yang lebih sempit menambah hambatan aliran, jadi aliran udara berkurang bila beda tekanan dan waktu dibuat sama.", "A narrower space adds resistance, so airflow falls when pressure difference and time are kept the same.") },
    { after: "SMP-08", q: L("Mengapa O₂ berpindah netto dari alveolus ke darah?", "Why does O₂ move (net) from the alveoli into the blood?"), o: [L("Tekanan parsial O₂ di alveolus lebih tinggi daripada di darah yang masuk", "O₂ partial pressure is higher in the alveoli than in incoming blood"), L("Darah menarik O₂ dengan sengaja", "Blood deliberately pulls O₂ in"), L("O₂ memilih arah menuju darah", "O₂ chooses to go toward the blood")], a: 0,
      why: L("Difusi adalah perpindahan netto dari tekanan parsial tinggi ke rendah. Molekul tidak memilih arah.", "Diffusion is net movement from high to low partial pressure. Molecules do not choose a direction.") },
    { after: "SMP-09", q: L("Sebagian besar oksigen dalam darah diangkut oleh…", "Most of the oxygen in blood is carried by…"), o: [L("hemoglobin di dalam sel darah merah", "haemoglobin inside red blood cells"), L("plasma saja", "plasma alone"), L("sel darah putih", "white blood cells")], a: 0,
      why: L("Hemoglobin mengikat oksigen secara reversibel; hanya sedikit oksigen yang larut di plasma.", "Haemoglobin binds oxygen reversibly; only a little oxygen dissolves in plasma.") },
  ],
  A: [
    { after: "SMA-02", q: L("Aliran udara masuk-keluar paru digerakkan oleh…", "Airflow in and out of the lungs is driven by…"), o: [L("beda tekanan total", "the total pressure difference"), L("beda tekanan parsial O₂ saja", "the O₂ partial pressure difference only"), L("difusi CO₂", "CO₂ diffusion")], a: 0,
      why: L("Ventilasi adalah aliran massal udara karena beda tekanan total; difusi tiap gas mengikuti beda tekanan parsialnya sendiri.", "Ventilation is bulk airflow driven by total pressure difference; each gas diffuses down its own partial pressure difference.") },
    { after: "SMA-07", q: L("PCO₂ darah yang masuk ≈ 45 mmHg, alveolus ≈ 40 mmHg. Arah netto CO₂?", "Incoming blood PCO₂ ≈ 45 mmHg, alveolus ≈ 40 mmHg. Net CO₂ direction?"), o: [L("Darah → alveolus", "Blood → alveolus"), L("Alveolus → darah", "Alveolus → blood"), L("Tidak berpindah sama sekali", "No movement at all")], a: 0,
      why: L("Gradien kecil sudah cukup karena CO₂ berdifusi relatif mudah; arah netto dari PCO₂ tinggi ke rendah.", "A small gradient is enough because CO₂ diffuses fairly easily; net movement goes from high to low PCO₂.") },
    { after: "SMA-09", q: L("Kapasitas Hb relatif 0,5 dan saturasi 100%. O₂ terikat relatif?", "Relative Hb capacity 0.5 and saturation 100%. Relative bound O₂?"), o: [L("0,5", "0.5"), L("1,0", "1.0"), L("0,25", "0.25")], a: 0,
      why: L("O₂ terikat relatif = kapasitas × saturasi relatif = 0,5 × 1,0 = 0,5. Saturasi tetap 100%: setiap Hb yang ada tetap terisi penuh.", "Relative bound O₂ = capacity × relative saturation = 0.5 × 1.0 = 0.5. Saturation stays 100%: every Hb present is still full.") },
    { after: "SMA-15", q: L("Dari data frekuensi napas 16 → 27/menit saja, apa yang BELUM bisa disimpulkan?", "From the breathing-rate data 16 → 27/min alone, what can you NOT yet conclude?"), o: [L("Volume udara per menit (perlu volume tiap napas)", "Air volume per minute (tidal volume is needed)"), L("Napas menjadi lebih sering", "Breathing became more frequent"), L("Ada perubahan setelah aktivitas", "Something changed after activity")], a: 0,
      why: L("Ventilasi per menit = volume tidal × frekuensi. Tanpa volume tiap napas, besarnya udara per menit belum diketahui.", "Minute ventilation = tidal volume × rate. Without tidal volume, the air volume per minute is unknown.") },
  ],
};

// Where to practise each scene in the Adventure (quiz) mode.
export const PRACTICE = (sc) => (sc.zones && sc.zones[0]) || null;
