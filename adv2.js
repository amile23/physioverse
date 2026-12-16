// Adventure Mode revision per "Lembar Detail Revisi" (16 Des 2026), chosen by Adiva for the quiz/adventure mode.
// SMP: four core cause-and-effect missions (Z00, Z02–Z05 → at Z05, Z06, Z07–Z08 → at Z07); the other zones stay as exploration.
// SMA: one case series — opener at rest → ventilation (Z00) → alveolus–capillary (Z07) → transport to tissue (Z08) → final data mission.
// Each core mission opens with "Amati" (observe), then "Jawab dan jelaskan" (answer + reason), then "Lanjut".
const L = (id, en) => ({ id, en });
const MC = (pid, pen, ...opts) => ({ prompt: L(pid, pen), options: opts.map(([id, a, b]) => ({ id, t: L(a, b) })) });

export const CORE = { I: ["Z00", "Z05", "Z06", "Z07"], A: ["Z00", "Z07", "Z08", "CASE"] };
export const ROUTE = { I: [0, 1, 2, 3, 4, 5, 6, 7, 8], A: [0, 7, 8] };
export const CORE_LBL = {
  I: { Z00: L("Napas masuk & keluar", "Breathing in & out"), Z05: L("Jalur udara & lendir", "Air path & mucus"), Z06: L("Saluran normal vs menyempit", "Normal vs narrowed airway"), Z07: L("Dinding tipis & difusi", "Thin wall & diffusion") },
  A: { Z00: L("Ventilasi", "Ventilation"), Z07: L("Membaca tekanan parsial", "Reading partial pressures"), Z08: L("Pengangkutan ke jaringan", "Transport to tissues"), CASE: L("Misi akhir: data napas & denyut", "Final mission: breathing & pulse data") },
};

// "Amati" step shown before the questions (visual + optional tap demo). v = lmvis kind or "dg:<diagram>".
export const OBS = {
  I: {
    Z00: { v: "dg:diaphragm", o: { phase: 1, qual: 1 }, demo: "breath", note: L("Ketuk “Tarik napas”, lalu “Embuskan”. Perhatikan berurutan: gerak diafragma, ukuran ruang dada, lalu arah panah udara.", "Tap “Breathe in”, then “Breathe out”. Watch in order: the diaphragm, the size of the chest, then the air arrow.") },
    Z05: { v: "dg:pharynx", o: {}, v2: "dg:cilia", note: L("Dua jenis panah: jalur udara (ke laring–trakea) dan gerak lendir oleh silia. Ikuti satu per satu, lalu lihat percabangan menuju paru.", "Two kinds of arrows: the air path (to the larynx–trachea) and mucus moved by cilia. Follow one at a time, then see the branching toward the lungs.") },
    Z06: { v: "narrow", o: { run: 1 }, demo: "narrow", note: L("Saluran A dan B berdampingan. Beda tekanan dan waktu pengamatan dibuat sama; B lebih sempit. Jalankan alirannya dan bandingkan.", "Airways A and B side by side. The pressure difference and observation time are the same; B is narrower. Run the flow and compare.") },
    Z07: { v: "dg:membrane", o: { arrows: 1, T: 1 }, demo: "thick", note: L("Lihat panah O₂ (biru) dan CO₂ (ungu). Lalu bandingkan dinding tipis dengan dinding lebih tebal; kondisi lain tetap.", "Look at the O₂ (blue) and CO₂ (violet) arrows. Then compare a thin wall with a thicker one; everything else stays the same.") },
  },
  A: {
    Z00: { v: "dg:diaphragm", o: { phase: 1, kpa: 1 }, demo: "breath", note: L("Mulai dari tampilan organ: otot napas mengubah volume dada; tekanan alveolus relatif terhadap atmosfer menentukan arah aliran.", "Start at organ view: breathing muscles change chest volume; alveolar pressure relative to the atmosphere sets the flow direction.") },
    Z07: { v: "pp", o: { col: "o2" }, note: L("Contoh membaca satu baris: PO₂ udara alveolus ≈ 100 mmHg, darah yang masuk ≈ 40 mmHg. Karena 100 > 40, O₂ berpindah netto dari alveolus ke darah. Sekarang tandai arah O₂ dan CO₂.", "Worked example for one row: alveolar air PO₂ ≈ 100 mmHg, incoming blood ≈ 40 mmHg. Because 100 > 40, O₂ moves (net) from alveolus to blood. Now mark the O₂ and CO₂ directions.") },
    Z08: { v: "circuit", o: { step: 1 }, v2: "cellE", note: L("Oksi berdifusi di alveolus. Setelah itu Ery (sel darah merah) membawa O₂ yang terikat Hb lewat peredaran darah ke jaringan. Hb mengikat O₂ secara reversibel dan melepaskannya di jaringan.", "Oxy diffuses in the alveolus. Then Ery (a red blood cell) carries O₂ bound to Hb through the circulation to the tissues. Hb binds O₂ reversibly and releases it in the tissues.") },
    CASE: { v: "rate", o: { pulse: 1 }, note: L("Data rekaan: istirahat 16 napas/menit dan 74 denyut/menit; setelah aktivitas 27 napas/menit dan 115 denyut/menit.", "Made-up data: at rest 16 breaths/min and 74 beats/min; after activity 27 breaths/min and 115 beats/min.") },
  },
};

export const ITEMS = {
  I: {
    Z00: [{ id: "M01-I-01", type: "twotier", tiers: [
      { ...MC("Saat udara masuk, apa yang berubah pada ruang dada?", "When air flows in, what changes in the chest?", ["a", "Ruang dada membesar karena diafragma turun", "The chest gets bigger as the diaphragm moves down"], ["b", "Ruang dada mengecil", "The chest gets smaller"], ["c", "Tidak ada yang berubah", "Nothing changes"]), key: "a" },
      { ...MC("Mengapa udara bisa masuk?", "Why can air flow in?", ["a", "Tekanan di dalam paru menjadi lebih rendah daripada udara luar", "Pressure inside the lungs becomes lower than outside air"], ["b", "Paru-paru memompa udara masuk dengan sendirinya", "The lungs pump air in by themselves"], ["c", "Oksigen menarik udara lain masuk", "Oxygen pulls other air in"]), key: "a" }],
      fb: { both: L("Tepat. Ruang dada membesar, tekanan di dalam paru sesaat lebih rendah, dan udara mengalir dari tekanan tinggi ke rendah.", "Right. The chest enlarges, lung pressure is briefly lower, and air flows from high to low pressure."),
        t1: L("Pilihanmu tepat, tetapi alasannya belum. Paru tidak memompa sendiri; udara masuk karena tekanan di dalam paru lebih rendah.", "Your choice is right but the reason isn't. The lungs don't pump; air enters because pressure inside is lower."),
        t2: L("Alasanmu tepat. Periksa lagi animasinya: saat napas masuk, diafragma turun dan ruang dada membesar.", "Your reason is right. Check the animation again: when breathing in, the diaphragm moves down and the chest enlarges.") } }],
    Z05: [{ id: "M02-I-01", type: "twotier", tiers: [
      { ...MC("Ke mana udara bergerak setelah melewati faring?", "Where does air go after the pharynx?", ["a", "Ke laring lalu trakea, menuju paru-paru", "Into the larynx, then the trachea, toward the lungs"], ["b", "Ke esofagus, menuju lambung", "Into the oesophagus, toward the stomach"], ["c", "Kembali ke rongga hidung", "Back to the nasal cavity"]), key: "a" },
      { ...MC("Ke arah mana lendir di trakea bergerak?", "Which way does mucus in the trachea move?", ["a", "Ke atas menuju faring, didorong silia", "Up toward the pharynx, pushed by cilia"], ["b", "Ke bawah menuju paru-paru", "Down toward the lungs"], ["c", "Lendir diam di tempat", "Mucus stays still"]), key: "a" }],
      fb: { both: L("Tepat. Udara menuju laring–trakea–bronkus, sedangkan lendir yang menangkap kotoran didorong silia ke arah faring.", "Right. Air goes larynx–trachea–bronchi, while mucus that traps dirt is pushed by cilia toward the pharynx."),
        t1: L("Jalur udaramu tepat. Lihat lagi panah lendir: silia mendorongnya ke atas, menjauhi paru.", "Your air path is right. Look again at the mucus arrow: cilia push it upward, away from the lungs."),
        t2: L("Arah lendirmu tepat. Lihat lagi panah udara: di faring, udara menuju laring di depan, bukan esofagus.", "Your mucus direction is right. Look again at the air arrow: at the pharynx air goes to the larynx in front, not the oesophagus.") } }],
    Z06: [{ id: "M06-I-01", type: "twotier", tiers: [
      { ...MC("Saluran mana yang melewatkan lebih sedikit udara?", "Which airway lets less air through?", ["a", "A (normal)", "A (normal)"], ["b", "B (menyempit)", "B (narrowed)"], ["c", "Sama banyak", "The same amount"]), key: "b" },
      { ...MC("Mengapa?", "Why?", ["a", "Ruangnya menyempit sehingga hambatan aliran bertambah", "The space is narrower, so resistance to flow increases"], ["b", "Udara di B lebih berat", "The air in B is heavier"], ["c", "Saluran B lebih panjang", "Airway B is longer"]), key: "a" }],
      fb: { both: L("Tepat. Dengan beda tekanan dan waktu yang sama, saluran yang lebih sempit punya hambatan lebih besar, jadi alirannya lebih sedikit.", "Right. With the same pressure difference and time, the narrower airway has more resistance, so less air flows."),
        t1: L("B memang melewatkan lebih sedikit udara. Alasannya: ruang yang sempit menambah hambatan aliran.", "B does let less air through. The reason: a narrower space adds resistance."),
        t2: L("Alasanmu tepat; berarti saluran yang menyempit (B) yang melewatkan lebih sedikit udara.", "Your reason is right, so it is the narrowed airway (B) that lets less air through.") } },
      { id: "M06-I-02", type: "evidence", vis: "narrow", o: { run: 1 }, prompt: L("Ketuk bagian gambar yang menjadi bukti jawabanmu.", "Tap the part of the picture that is your evidence."),
        zones: [{ id: "a", x: 11, y: 24, w: 69, h: 22, t: L("lumen A", "lumen A") }, { id: "b", x: 11, y: 67, w: 69, h: 11, t: L("lumen B yang sempit", "narrow lumen B") }, { id: "c", x: 10, y: 4, w: 80, h: 8, t: L("judul gambar", "picture title") }], key: "b",
        why: L("Buktinya adalah lumen B yang lebih sempit: dengan beda tekanan sama, partikel yang lewat lebih sedikit.", "The evidence is the narrower lumen of B: with the same pressure difference, fewer particles pass.") }],
    Z07: [{ id: "M07-I-01", type: "twotier", tiers: [
      { ...MC("Ke mana O₂ berpindah?", "Where does O₂ move?", ["a", "Dari alveolus ke darah", "From the alveolus into the blood"], ["b", "Dari darah ke alveolus", "From the blood into the alveolus"], ["c", "Tidak berpindah", "It doesn't move"]), key: "a" },
      { ...MC("Mengapa pertukaran lebih mudah melalui dinding yang tipis?", "Why is exchange easier across a thin wall?", ["a", "Jarak yang harus ditempuh gas lebih pendek (kondisi lain sama)", "The distance gases must cross is shorter (other things equal)"], ["b", "Dinding tipis menarik oksigen", "A thin wall attracts oxygen"], ["c", "Dinding tipis membuat darah mengalir lebih cepat", "A thin wall makes blood flow faster"]), key: "a" }],
      fb: { both: L("Tepat. O₂ berpindah netto dari alveolus ke darah, dan dinding tipis memperpendek jarak difusi.", "Right. O₂ moves (net) from alveolus to blood, and a thin wall shortens the diffusion distance."),
        t1: L("Arah O₂ tepat. Alasannya: dinding tipis berarti jarak difusi pendek, bukan dinding yang menarik gas.", "The O₂ direction is right. The reason: a thin wall means a short diffusion distance, not a wall that attracts gas."),
        t2: L("Alasanmu tepat. Lihat lagi panah biru: O₂ bergerak dari alveolus ke darah.", "Your reason is right. Look at the blue arrow again: O₂ moves from the alveolus into the blood.") } }],
  },
  A: {
    Z07: [{ id: "K07-A-01", type: "twotier", tiers: [
      { ...MC("Dari baris PO₂: arah netto O₂?", "From the PO₂ row: net direction of O₂?", ["a", "Alveolus → darah", "Alveolus → blood"], ["b", "Darah → alveolus", "Blood → alveolus"], ["c", "Tidak ada perpindahan netto", "No net movement"]), key: "a" },
      { ...MC("Baca kolom PCO₂ (alveolus ≈ 40, darah masuk ≈ 45). Arah netto CO₂?", "Read the PCO₂ column (alveolus ≈ 40, incoming blood ≈ 45). Net direction of CO₂?", ["a", "Darah → alveolus", "Blood → alveolus"], ["b", "Alveolus → darah", "Alveolus → blood"], ["c", "Searah dengan O₂", "The same way as O₂"]), key: "a" }],
      fb: { both: L("Tepat. Setiap gas berpindah netto dari tekanan parsialnya yang tinggi ke rendah, jadi O₂ dan CO₂ bergerak berlawanan arah.", "Right. Each gas moves (net) from its own high to low partial pressure, so O₂ and CO₂ move in opposite directions."),
        t1: L("Arah O₂ tepat. Untuk CO₂ bandingkan 45 (darah) dengan 40 (alveolus).", "O₂ is right. For CO₂ compare 45 (blood) with 40 (alveolus)."),
        t2: L("Arah CO₂ tepat. Untuk O₂ bandingkan 100 (alveolus) dengan 40 (darah).", "CO₂ is right. For O₂ compare 100 (alveolus) with 40 (blood).") } }],
    Z08: [{ id: "K08-A-01", type: "mcq", ...MC("Bagaimana hubungan pertukaran gas di alveolus dengan pengangkutan O₂?", "How does gas exchange in the alveolus relate to O₂ transport?",
      ["a", "Dua tahap berbeda: O₂ berdifusi di alveolus, lalu diangkut darah (terutama terikat Hb) ke jaringan", "Two different stages: O₂ diffuses in the alveolus, then blood carries it (mostly bound to Hb) to the tissues"],
      ["b", "Satu proses yang sama, terjadi di tempat yang sama", "One and the same process, in the same place"],
      ["c", "O₂ diangkut ke jaringan dulu, baru berdifusi di alveolus", "O₂ is carried to the tissues first, then diffuses in the alveolus"]), key: "a" }],
    CASE: [
      { id: "KS-A-01", type: "mcq", point: L("Membaca kedua perubahan", "Reading both changes"), ...MC("Apa yang ditunjukkan kedua data?", "What do both data sets show?", ["a", "Frekuensi napas dan denyut jantung sama-sama naik setelah aktivitas", "Breathing rate and heart rate both rise after activity"], ["b", "Hanya frekuensi napas yang naik", "Only the breathing rate rises"], ["c", "Keduanya turun setelah aktivitas", "Both fall after activity"]), key: "a" },
      { id: "KS-A-02", type: "mcq", point: L("Mengaitkan ventilasi, pertukaran gas, dan transport", "Linking ventilation, gas exchange and transport"), ...MC("Penjelasan mana yang paling tepat menghubungkan kerja paru dan darah?", "Which explanation best links the work of the lungs and the blood?",
        ["a", "Otot aktif memakai lebih banyak O₂ dan menghasilkan lebih banyak CO₂; ventilasi yang naik menjaga gradien di alveolus, dan aliran darah yang lebih cepat mengangkut O₂ ke jaringan serta CO₂ ke paru", "Active muscles use more O₂ and make more CO₂; higher ventilation keeps the alveolar gradients, and faster blood flow carries O₂ to tissues and CO₂ to the lungs"],
        ["b", "Paru bekerja lebih cepat agar jantung bisa beristirahat", "The lungs work faster so the heart can rest"], ["c", "Denyut naik karena darah kekurangan nitrogen", "Pulse rises because blood lacks nitrogen"]), key: "a" },
      { id: "KS-A-03", type: "mcq", point: L("Batas simpulan", "Limits of the conclusion"), ...MC("Apa yang BELUM bisa diketahui dari data ini?", "What can NOT yet be known from these data?", ["a", "Volume udara per menit, karena volume tiap napas tidak diukur", "Air volume per minute, because the volume of each breath wasn't measured"], ["b", "Bahwa frekuensi napas berubah setelah aktivitas", "That the breathing rate changed after activity"], ["c", "Bahwa denyut jantung berubah", "That the heart rate changed"]), key: "a" },
    ],
  },
};
export const CASEZ = {
  id: "CASE", code: "KASUS-SMA", name: L("Kasus: napas dan denyut", "Case: breathing and pulse"), concepts: ["resp.ventilation", "resp.gas_exchange", "resp.transport"], beats: [], hotspots: [],
  hints: [L("Bandingkan baris istirahat dan setelah aktivitas untuk kedua data.", "Compare the rest and after-activity rows for both data sets."), L("Hubungkan: sel otot → kebutuhan O₂ & produksi CO₂ → ventilasi → pertukaran gas → aliran darah.", "Link: muscle cells → O₂ need & CO₂ output → ventilation → gas exchange → blood flow."), L("Frekuensi saja tidak memberi volume udara; perlu volume tiap napas.", "Rate alone doesn't give air volume; tidal volume is needed.")],
  explain: L("Klaim harus didukung kedua data, dijelaskan dengan mekanisme ventilasi–difusi–transport, dan diberi batas: frekuensi napas perlu dilengkapi volume tiap napas untuk menghitung ventilasi per menit.", "A claim must use both data sets, be explained by the ventilation–diffusion–transport mechanism, and state its limit: breathing rate needs tidal volume to compute minute ventilation."),
  question: L("Mengapa napas dan denyut berubah setelah aktivitas?", "Why do breathing and pulse change after activity?"), items: {},
};
CASEZ.items.A = ITEMS.A.CASE;

// SMA · Kelas X: short data-reading practice that opens directly (no Biology XI–XII prerequisite).
export const DATAX = {
  id: "DATAX", code: "KELAS-X", name: L("Latihan membaca data", "Data-reading practice"), concepts: ["resp.ventilation"], beats: [], hotspots: [],
  hints: [L("Lihat label sumbu dan keterangan warna.", "Look at the axis label and the colour key."), L("Bandingkan tinggi batang istirahat dengan setelah aktivitas.", "Compare the rest bar with the after-activity bar."), L("Satu siklus = satu kali tarik napas dan satu kali embuskan.", "One cycle = one breath in and one breath out.")],
  explain: L("Frekuensi napas dihitung dalam siklus (napas) per menit. Pada contoh ini frekuensi naik dari 16 menjadi 27 napas per menit setelah aktivitas; data ini rekaan untuk latihan.", "Breathing rate is counted in cycles (breaths) per minute. In this example it rises from 16 to 27 breaths per minute after activity; the data are made up for practice."),
  items: { A: [
    { id: "X-01", type: "mcq", vis: "rate", o: {}, ...MC("Apa satuan frekuensi napas pada grafik?", "What is the unit of breathing rate on the chart?", ["a", "Napas (siklus) per menit", "Breaths (cycles) per minute"], ["b", "Liter", "Litres"], ["c", "mmHg", "mmHg"]), key: "a" },
    { id: "X-02", type: "mcq", vis: "rate", o: {}, ...MC("Bagaimana pola datanya?", "What is the pattern?", ["a", "Naik dari 16 menjadi 27 napas per menit setelah aktivitas", "It rises from 16 to 27 breaths per minute after activity"], ["b", "Turun setelah aktivitas", "It falls after activity"], ["c", "Tidak berubah", "It doesn't change"]), key: "a" },
    { id: "X-03", type: "mcq", vis: "cycle", o: {}, ...MC("Satu siklus napas terdiri atas…", "One breathing cycle is…", ["a", "Satu kali menarik dan satu kali mengembuskan napas", "One breath in and one breath out"], ["b", "Satu menit bernapas", "One minute of breathing"], ["c", "Satu kali denyut jantung", "One heartbeat"]), key: "a" },
  ] },
};
