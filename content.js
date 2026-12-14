// PhysioVerse — Chapter 01 "The First Breath" content (ID/EN).
// Source: Storyline 04, Mission & Puzzle Spec 05, Master Map 03. Draft content, pending expert review.
const L = (id, en) => ({ id, en });

export const UI = {
  brand: L("PhysioVerse", "PhysioVerse"),
  chapter: L("Napas Pertama", "The First Breath"),
  tagline: L("Ikuti satu molekul oksigen dari udara luar sampai ke darah.", "Follow one oxygen molecule from the outside air into the blood."),
  start: L("Mulai Petualangan", "Start Adventure"),
  cont: L("Lanjutkan Perjalanan", "Continue Journey"),
  explore: L("Atlas & Materi", "Atlas & Study"),
  lab: L("Laboratorium Virtual", "Virtual Lab"),
  review: L("Review & Tantangan", "Review & Challenge"),
  progress: L("Progres & Jurnal", "Progress & Journal"),
  settings: L("Pengaturan", "Settings"),
  next: L("Lanjut", "Continue"),
  back: L("Kembali", "Back"),
  home: L("Beranda", "Home"),
  close: L("Tutup", "Close"),
  check: L("Periksa", "Check"),
  hint: L("Petunjuk", "Hint"),
  skip: L("Lewati", "Skip"),
  retry: L("Coba lagi", "Try again"),
  resume: L("Lanjutkan cerita", "Continue story"),
  pause: L("Jeda", "Pause"),
  map: L("Peta", "Map"),
  depth: L("Jenjang", "Level"),
  lang: L("Bahasa", "Language"),
  oxy: L("Oksi", "Oxy"),
  narrator: L("Narator", "Narrator"),
  ery: L("Ery", "Ery"),
  observe: L("Amati", "Observe"),
  mission: L("Misi", "Mission"),
  tutorial: L("Tutorial", "Tutorial"),
  scenario: L("Kondisi tubuh", "Body condition"),
  phase: L("Fase", "Phase"),
  inspiration: L("Inspirasi", "Inhalation"),
  returnAdv: L("Kembali ke petualangan", "Back to adventure"),
  replay: L("Putar ulang", "Replay"),
  skipCine: L("Lewati cinematic", "Skip cinematic"),
  dragHint: L("Seret untuk melihat sekeliling · titik bercahaya = hotspot", "Drag to look around · glowing dots = hotspots"),
  notMastery: L("Satu jawaban belum berarti konsep dikuasai.", "One answer does not mean a concept is mastered."),
  sliceNote: L("Model ilustratif, tidak berskala. Bukan diagnosis.", "Illustrative model, not to scale. Not a diagnosis."),
};

export const DEPTHS = [
  // three game modes (Product Concept Book): SD = 2D interactive storybook; SMP & SMA = 3D scientific adventure
  { id: "F", name: L("SD", "Primary (SD)"), desc: L("Petualangan Oksi 2D: kenali organ pernapasan dan urutannya, lalu kuis dasar.", "Oksi's 2D adventure: get to know the breathing organs and their order, then a basic quiz.") },
  { id: "I", name: L("SMP", "Junior high (SMP)"), desc: L("Petualangan 3D terpandu: struktur, fungsi, dan sebab-akibat.", "Guided 3D adventure: structure, function, cause and effect.") },
  { id: "A", name: L("SMA", "Senior high (SMA)"), desc: L("Petualangan 3D lanjutan: mekanisme, variabel, prediksi, dan data.", "Advanced 3D adventure: mechanisms, variables, predictions and data.") },
];

export const SCENARIOS = [
  { id: "healthy", name: L("Sehat · istirahat", "Healthy · at rest"), desc: L("Kondisi acuan. Alur utama utuh.", "Reference state. Full main route."), line: L("Kita mengikuti satu lintasan pernapasan saat tubuh beristirahat.", "We follow one breathing route while the body is at rest.") },
  { id: "exercise", name: L("Aktivitas fisik", "Physical activity"), desc: L("Ventilasi dapat meningkat sesuai kebutuhan.", "Ventilation can rise to meet demand."), line: L("Tubuh yang aktif dapat meningkatkan ventilasi. Bandingkan polanya dengan saat istirahat.", "An active body can increase ventilation. Compare the pattern with rest.") },
  { id: "narrow", name: L("Penyempitan saluran", "Airway narrowing"), desc: L("Lumen bronkiolus lebih sempit pada Z06.", "Narrower bronchiole lumen in Z06."), line: L("Saluran yang menyempit dapat menghambat aliran udara. Amati perubahan relatifnya.", "A narrower airway can restrict airflow. Observe the relative change.") },
  { id: "thick", name: L("Membran menebal", "Thickened membrane"), desc: L("Jarak difusi bertambah pada Z07.", "Longer diffusion distance in Z07."), line: L("Jarak difusi berubah. Apa yang terjadi jika faktor lain tetap?", "The diffusion distance changes. What happens if other factors stay constant?") },
];

export const SYSTEMS = [
  { id: "resp", name: L("Sistem Pernapasan", "Respiratory System"), who: L("Karakter: Oksi (O₂)", "Character: Oxy (O₂)"), ready: true },
  { id: "circ", name: L("Sistem Peredaran Darah", "Circulatory System"), who: L("Karakter: Ery (eritrosit)", "Character: Ery (red blood cell)"), ready: false },
  { id: "dig", name: L("Sistem Pencernaan", "Digestive System"), who: L("Belum diterbitkan", "Not yet published"), ready: false },
];

export const CINEMATIC = [
  { id: "OP-01", shot: "room", sp: "narrator", t: L("Bahkan ketika kita diam, tubuh terus bekerja.", "Even when we are still, the body keeps working.") },
  { id: "OP-02", shot: "air", sp: "narrator", t: L("Setiap tarikan napas membawa campuran gas.", "Each breath brings in a mixture of gases.") },
  { id: "OP-03", shot: "oxy", sp: "oxy", t: L("Aku Oksi, satu molekul oksigen. Ke mana udara akan membawaku?", "I’m Oxy, an oxygen molecule. Where will the air carry me?") },
  { id: "OP-04", shot: "diaphragm", sp: "narrator", t: L("Perubahan tekanan menggerakkan udara menuju paru-paru.", "A pressure difference moves air towards the lungs.") },
  { id: "OP-05", shot: "title", sp: "oxy", t: L("Mari ikuti perjalanannya.", "Let’s follow the journey.") },
];

const MC = (id, en, ...opts) => ({ prompt: L(id, en), options: opts.map(([k, a, b]) => ({ id: k, t: L(a, b) })) });

export const ZONES = [
  {
    id: "Z00", code: "TUT-00", name: L("Udara luar", "Outside air"), act: "I", title: L("Ikuti Udara", "Follow the Air"),
    question: L("Ke mana udara akan membawaku?", "Where will the air carry me?"),
    concepts: ["resp.air_composition", "resp.ventilation"], sim: "SIM01",
    beats: [
      { sp: "oxy", ex: "curious", t: L("Hai! Aku Oksi. Aku bagian kecil dari udara di sekitarmu.", "Hi! I’m Oxy. I’m a tiny part of the air around you.") },
      { sp: "narrator", ex: "neutral", hs: "H01", t: L("Udara merupakan campuran berbagai gas, bukan hanya oksigen.", "Air is a mixture of gases, not just oxygen.") },
      { sp: "oxy", ex: "curious", hs: "H03", t: L("Apa yang membuat udara bergerak masuk?", "What makes air move inwards?") },
      { sp: "narrator", ex: "focused", mission: true, t: L("Saat menarik napas, volume rongga dada bertambah dan tekanan di alveolus turun sementara terhadap udara luar. Amati arah alirannya.", "During inhalation, chest volume increases and alveolar pressure briefly falls below atmospheric pressure. Observe the flow.") },
      { sp: "oxy", ex: "delighted", t: L("Aku ikut aliran udara. Kita mulai dari hidung!", "I’m carried by the airflow. We’ll start at the nose!") },
    ],
    hotspots: [
      { id: "H01", t: L("Komposisi udara", "Air composition"), b: L("Udara kering sebagian besar nitrogen (±78%), oksigen (±21%), argon dan sedikit CO₂. Oksi hanyalah satu molekul di antara banyak molekul lain.", "Dry air is mostly nitrogen (~78%), oxygen (~21%), argon and a little CO₂. Oxy is just one molecule among many.") },
      { id: "H02", t: L("Arah aliran", "Flow direction"), b: L("Udara bergerak dari tekanan total lebih tinggi ke lebih rendah. Saat inspirasi, tekanan alveolus sedikit di bawah tekanan atmosfer.", "Air moves from higher to lower total pressure. During inhalation, alveolar pressure is slightly below atmospheric pressure.") },
      { id: "H03", t: L("Diafragma", "Diaphragm"), b: L("Diafragma berkontraksi dan turun, rongga dada membesar, tekanan di dalam paru turun sementara. Paru tidak memompa udara sendiri.", "The diaphragm contracts and moves down, the chest cavity enlarges and lung pressure briefly falls. The lungs do not pump air by themselves."), diagram: "diaphragm" },
    ],
    summary: { F: L("Udara membawa oksigen masuk saat kita menarik napas.", "Air carries oxygen in when we inhale."), I: L("Volume rongga dada meningkat; tekanan alveolus sementara lebih rendah.", "Chest volume increases; alveolar pressure briefly falls."), A: L("Tekanan total menggerakkan aliran udara; tekanan parsial berperan dalam difusi gas.", "Total pressure drives airflow; partial pressure matters in gas diffusion.") },
    misconceptions: L("Udara = oksigen murni; molekul O₂ mengisap udara; paru aktif memompa udara sendiri.", "Air = pure oxygen; O₂ molecules suck in air; the lungs actively pump air by themselves."),
    hints: [L("Perhatikan label pada partikel: ada berapa jenis gas?", "Look at the particle labels: how many kinds of gas are there?"), L("Bandingkan dua nilai: tekanan atmosfer 0 dan tekanan alveolus −1 (relatif). Ke mana panah menunjuk dari tinggi ke rendah?", "Compare two values: atmospheric 0 and alveolar −1 (relative). Which way does an arrow from high to low point?"), L("Udara adalah campuran gas, dan saat inspirasi udara masuk karena tekanan alveolus lebih rendah dari atmosfer.", "Air is a gas mixture, and during inhalation air flows in because alveolar pressure is lower than atmospheric.")],
    explain: L("Udara adalah campuran gas. Aliran udara (bulk flow) mengikuti beda tekanan total; difusi gas di alveolus mengikuti beda tekanan parsial masing-masing gas.", "Air is a mixture of gases. Bulk airflow follows the total-pressure difference; gas diffusion in the alveolus follows each gas’s partial-pressure difference."),
    items: {
      F: [{ id: "T00-F-01", type: "mcq", ...MC("Udara yang kita hirup terdiri dari…", "The air we breathe is made of…", ["a", "Oksigen saja", "Oxygen only"], ["b", "Campuran berbagai gas", "A mixture of gases"], ["c", "Karbon dioksida saja", "Carbon dioxide only"]), key: "b" }],
      I: [{ id: "T00-I-01", type: "twotier", tiers: [
        { ...MC("Saat tekanan alveolus lebih rendah daripada tekanan atmosfer, ke mana aliran netto udara?", "When alveolar pressure is lower than atmospheric pressure, which way is net airflow?", ["a", "Masuk ke paru-paru", "Into the lungs"], ["b", "Keluar dari paru-paru", "Out of the lungs"], ["c", "Tidak ada aliran", "No flow"]), key: "a" },
        { ...MC("Mengapa?", "Why?", ["a", "Paru-paru memompa udara masuk", "The lungs pump air in"], ["b", "Udara bergerak dari tekanan tinggi ke rendah", "Air moves from high to low pressure"], ["c", "Oksigen menarik udara lain", "Oxygen pulls other air along"]), key: "b" }] }],
      A: [{ id: "T00-A-01", type: "twotier", tiers: [
        { ...MC("Tekanan atmosfer 0 cmH₂O (relatif), alveolus −1 cmH₂O (ilustratif). Prediksi arah aliran udara.", "Atmospheric pressure 0 cmH₂O (relative), alveolar −1 cmH₂O (illustrative). Predict the airflow direction.", ["a", "Masuk", "Inwards"], ["b", "Keluar", "Outwards"], ["c", "Nol", "Zero"]), key: "a" },
        { ...MC("Mengapa aliran udara berbeda dari difusi molekuler?", "Why does bulk airflow differ from molecular diffusion?", ["a", "Aliran mengikuti gradien tekanan total; difusi mengikuti gradien tekanan parsial tiap gas", "Flow follows the total-pressure gradient; diffusion follows each gas’s partial-pressure gradient"], ["b", "Keduanya sama, hanya beda nama", "They are the same, just different names"], ["c", "Difusi hanya terjadi saat ekspirasi", "Diffusion only happens during exhalation"]), key: "a" }] }],
    },
  },
  {
    id: "Z01", code: "RESP-M01", name: L("Rongga hidung", "Nasal cavity"), act: "II", title: L("Siapkan Udara", "Prepare the Air"),
    question: L("Udara tidak langsung menuju paru-paru.", "Air does not go straight to the lungs."),
    concepts: ["resp.nasal_conditioning", "resp.nasal_structure"],
    beats: [
      { sp: "oxy", ex: "surprised", hs: "H01", t: L("Jalurnya berkelok! Apa gunanya bentuk seperti ini?", "The passage curves around! What are these shapes for?") },
      { sp: "narrator", ex: "neutral", t: L("Rambut di bagian depan hidung membantu menangkap partikel yang lebih besar.", "Hairs near the front of the nose help trap larger particles.") },
      { sp: "narrator", ex: "curious", hs: "H02", t: L("Konka memperluas kontak udara dengan mukosa. Udara menjadi lebih hangat dan lembap.", "The conchae increase contact with the mucosa, helping warm and humidify the air.") },
      { sp: "oxy", ex: "focused", mission: true, t: L("Jadi, saluran ini bukan sekadar lorong. Coba amati apa yang berubah pada udara.", "So this is more than a tunnel. Look at how the air changes.") },
      { sp: "narrator", ex: "delighted", hs: "H04", t: L("Dari koana, udara bergerak menuju nasofaring.", "From the choanae, air passes into the nasopharynx.") },
    ],
    hotspots: [
      { id: "H01", t: L("Vestibula", "Vestibule"), b: L("Bagian depan rongga hidung dengan rambut kasar yang menahan partikel besar. Tidak semua partikel tersaring.", "The front of the nasal cavity, with coarse hairs that hold back larger particles. Not every particle is filtered.") },
      { id: "H02", t: L("Konka", "Conchae"), b: L("Tonjolan bergulung di dinding lateral. Membuat aliran berputar dan memperluas kontak udara dengan mukosa. Konka tidak menghasilkan oksigen.", "Scroll-shaped ridges on the side wall. They swirl the flow and widen air–mucosa contact. Conchae do not make oxygen.") },
      { id: "H03", t: L("Mukosa", "Mucosa"), b: L("Lapisan lembap kaya pembuluh darah. Menghangatkan dan melembapkan udara; mukus menangkap debu, bukan O₂.", "A moist, blood-rich lining. It warms and humidifies air; mucus traps dust, not O₂.") },
      { id: "H04", t: L("Koana", "Choanae"), b: L("Bukaan belakang rongga hidung menuju nasofaring.", "The back openings of the nasal cavity into the nasopharynx.") },
    ],
    summary: { F: L("Hidung membantu menyaring, menghangatkan, dan melembapkan udara.", "The nose helps filter, warm and humidify air."), I: L("Konka meningkatkan kontak udara dengan mukosa.", "The conchae increase contact with the mucosa."), A: L("Penangkapan partikel dan pertukaran panas serta air merupakan proses yang berbeda.", "Particle capture differs from heat and water exchange.") },
    misconceptions: L("Hidung menyaring semua partikel; mukus menangkap O₂ sebagai debu; konka menghasilkan oksigen.", "The nose filters every particle; mucus traps O₂ like dust; the conchae produce oxygen."),
    hints: [L("Lihat partikel yang berbeda: debu besar vs gas.", "Look at the different particles: large dust vs gas."), L("Rambut ada di depan; konka di dinding samping; mukosa melapisi semuanya.", "Hairs are at the front; conchae on the side wall; mucosa lines everything."), L("Rambut menahan partikel besar, mukosa menghangatkan dan melembapkan, konka memperluas kontak.", "Hairs hold large particles, mucosa warms and humidifies, conchae widen contact.")],
    explain: L("Struktur hidung mengondisikan udara: sebagian partikel tertahan, udara menjadi lebih hangat dan lembap. Oksi tetap terbawa aliran di lumen.", "Nasal structures condition the air: some particles are trapped, the air gets warmer and moister. Oxy stays in the airflow in the lumen."),
    items: {
      F: [{ id: "M01-F-01", type: "match", prompt: L("Pasangkan struktur dengan fungsinya.", "Match each structure to its function."),
        left: [{ id: "hair", t: L("Rambut vestibula", "Vestibular hairs") }, { id: "muc", t: L("Mukosa", "Mucosa") }, { id: "con", t: L("Konka", "Conchae") }],
        right: [{ id: "trap", t: L("Menahan partikel besar", "Hold back large particles") }, { id: "warm", t: L("Menghangatkan & melembapkan", "Warm & humidify") }, { id: "area", t: L("Memperluas kontak", "Widen contact") }],
        key: { hair: "trap", muc: "warm", con: "area" } }],
      I: [{ id: "M01-I-01", type: "twotier", tiers: [
        { ...MC("Setelah melewati hidung, udara menjadi…", "After passing through the nose, air becomes…", ["a", "Lebih hangat, lebih lembap, sebagian partikel tertahan", "Warmer, moister, some particles trapped"], ["b", "Bebas dari semua partikel", "Free of every particle"], ["c", "Lebih kaya oksigen", "Richer in oxygen"]), key: "a" },
        { ...MC("Struktur apa yang paling menjelaskan hal itu?", "Which structures best explain this?", ["a", "Mukosa yang lembap dan konka yang memperluas kontak", "Moist mucosa and conchae that widen contact"], ["b", "Konka yang menghasilkan oksigen", "Conchae that produce oxygen"], ["c", "Mukus yang menangkap O₂", "Mucus that traps O₂"]), key: "a" }] }],
      A: [{ id: "M01-A-01", type: "twotier", tiers: [
        { ...MC("Model A luas kontak relatif 1, model B luas kontak 2; faktor lain tetap. Prediksi peluang kontak udara–mukosa pada B.", "Model A has relative contact area 1, model B has 2; other factors fixed. Predict the chance of air–mucosa contact in B.", ["a", "Meningkat", "Increases"], ["b", "Menurun", "Decreases"], ["c", "Tidak berubah", "Unchanged"]), key: "a" },
        { ...MC("Apa yang TIDAK boleh disimpulkan dari model ini?", "What must NOT be concluded from this model?", ["a", "Suhu akhir udara secara numerik, karena tidak ada model transfer panas", "The numerical final air temperature, since there is no heat-transfer model"], ["b", "Bahwa luas kontak berpengaruh", "That contact area matters"], ["c", "Bahwa model menahan faktor lain tetap", "That the model holds other factors fixed"]), key: "a" }] }],
    },
  },
  {
    id: "Z02", code: "RESP-M02", name: L("Faring", "Pharynx"), act: "II", title: L("Dua Jalur", "Two Pathways"),
    question: L("Satu persimpangan, dua fungsi.", "One crossroads, two functions."),
    concepts: ["resp.pharyngeal_route", "resp.air_food_path"],
    beats: [
      { sp: "oxy", ex: "curious", hs: "H01", t: L("Aku sampai di bagian yang terhubung dengan mulut juga.", "I’ve reached a passage connected to the mouth as well.") },
      { sp: "oxy", ex: "curious", t: L("Wah, ada dua jalur di depan! Apakah semuanya menuju paru-paru?", "Whoa, there are two routes ahead! Do they all lead to the lungs?") },
      { sp: "narrator", ex: "neutral", hs: "H02", t: L("Kita sedang berada di faring. Udara menuju laring, sedangkan makanan menuju esofagus.", "We are in the pharynx. Air goes on to the larynx, while food goes on to the oesophagus.") },
      { sp: "narrator", ex: "focused", mission: true, hs: "H04", t: L("Bedakan lintasan udara menuju laring dan makanan menuju esofagus.", "Distinguish the air route towards the larynx from the food route towards the oesophagus.") },
      { sp: "oxy", ex: "delighted", t: L("Sekarang aku mengikuti jalur napas menuju laring.", "Now I’m following the airway towards the larynx.") },
    ],
    hotspots: [
      { id: "H01", t: L("Nasofaring", "Nasopharynx"), b: L("Bagian atas faring di belakang rongga hidung; jalur udara.", "Upper pharynx behind the nasal cavity; an air route.") },
      { id: "H02", t: L("Orofaring", "Oropharynx"), b: L("Di belakang rongga mulut; dilalui udara dan makanan pada waktu berbeda.", "Behind the mouth; carries air and food at different times.") },
      { id: "H03", t: L("Laringofaring", "Laryngopharynx"), b: L("Bagian bawah faring; bercabang ke laring (depan) dan esofagus (belakang).", "Lower pharynx; divides into the larynx (front) and oesophagus (back).") },
      { id: "H04", t: L("Hubungan esofagus", "Link to oesophagus"), b: L("Esofagus membawa makanan ke lambung. Itu bukan rute normal udara, dan Oksi tidak masuk ke sana.", "The oesophagus carries food to the stomach. It is not the normal air route, and Oxy does not enter it."), diagram: "pharynx" },
    ],
    summary: { F: L("Udara dan makanan tidak selalu mengikuti jalan yang sama.", "Air and food do not always follow the same route."), I: L("Nasofaring berada di jalur udara; bagian lain faring juga dilalui makanan.", "The nasopharynx carries air; other pharyngeal regions also carry food."), A: L("Diagram ini menyederhanakan koordinasi kompleks saat menelan.", "This diagram simplifies the complex coordination of swallowing.") },
    misconceptions: L("Faring dan laring sama; udara masuk esofagus sebagai rute normal; semua bagian faring dilalui makanan.", "Pharynx and larynx are the same; air normally enters the oesophagus; every part of the pharynx carries food."),
    hints: [L("Perhatikan mana yang di depan (anterior) dan di belakang (posterior).", "Notice what is in front (anterior) and behind (posterior)."), L("Laring ada di depan, esofagus di belakang. Mulut membuka ke orofaring.", "The larynx is in front, the oesophagus behind. The mouth opens into the oropharynx."), L("Udara: hidung → faring → laring. Makanan: mulut → faring → esofagus.", "Air: nose → pharynx → larynx. Food: mouth → pharynx → oesophagus.")],
    explain: L("Faring adalah persimpangan bersama, tetapi tujuan akhirnya berbeda: udara ke laring dan trakea, makanan ke esofagus dan lambung.", "The pharynx is a shared crossroads, but destinations differ: air goes to the larynx and trachea, food to the oesophagus and stomach."),
    items: {
      F: [
        { id: "M02-F-01", type: "order", prompt: L("Susun jalur UDARA dari hidung.", "Order the AIR route from the nose."), items: [{ id: "lar", t: L("Laring", "Larynx") }, { id: "nose", t: L("Hidung", "Nose") }, { id: "phar", t: L("Faring", "Pharynx") }], key: ["nose", "phar", "lar"] },
        { id: "M02-F-02", type: "order", prompt: L("Susun jalur MAKANAN dari mulut.", "Order the FOOD route from the mouth."), items: [{ id: "eso", t: L("Esofagus", "Oesophagus") }, { id: "phar", t: L("Faring", "Pharynx") }, { id: "mouth", t: L("Mulut", "Mouth") }], key: ["mouth", "phar", "eso"] }],
      I: [{ id: "M02-I-01", type: "match", prompt: L("Cocokkan bagian faring dengan cirinya.", "Match each part of the pharynx to its feature."), diagram: "pharynx",
        left: [{ id: "naso", t: L("Nasofaring", "Nasopharynx") }, { id: "oro", t: L("Orofaring", "Oropharynx") }, { id: "laryngo", t: L("Laringofaring", "Laryngopharynx") }],
        right: [{ id: "air", t: L("Di belakang hidung, jalur udara", "Behind the nose, air route") }, { id: "mouth", t: L("Di belakang mulut, udara & makanan", "Behind the mouth, air & food") }, { id: "split", t: L("Membelah ke laring dan esofagus", "Divides to larynx and oesophagus") }],
        key: { naso: "air", oro: "mouth", laryngo: "split" } }],
      A: [{ id: "M02-A-01", type: "twotier", tiers: [
        { ...MC("Klaim: “Epiglotis sendiri selalu mencegah aspirasi.” Bagaimana penilaianmu?", "Claim: “The epiglottis alone always prevents aspiration.” How do you judge it?", ["a", "Tidak tepat", "Not accurate"], ["b", "Tepat", "Accurate"], ["c", "Tepat hanya saat bernapas", "Accurate only while breathing"]), key: "a" },
        { ...MC("Alasan terbaik?", "Best reason?", ["a", "Perlindungan melibatkan koordinasi beberapa struktur dan refleks; diagram tidak menjamin perlindungan sempurna", "Protection involves coordination of several structures and reflexes; a diagram does not guarantee perfect protection"], ["b", "Epiglotis selalu tertutup", "The epiglottis is always closed"], ["c", "Makanan tidak pernah melewati faring", "Food never passes the pharynx"]), key: "a" }] }],
    },
  },
  {
    id: "Z03", code: "RESP-M03", name: L("Laring", "Larynx"), act: "II", title: L("Lindungi Jalan Napas", "Protect the Airway"),
    question: L("Mengapa jalan napas harus terlindungi?", "Why must the airway be protected?"),
    concepts: ["resp.larynx_protection", "resp.phonation"],
    beats: [
      { sp: "oxy", ex: "curious", t: L("Bentuk salurannya berubah lagi. Apa yang ada di depan?", "The passage is changing shape again. What lies ahead?") },
      { sp: "narrator", ex: "neutral", hs: "H01", t: L("Epiglotis dan mekanisme penutupan laring membantu melindungi jalan napas saat menelan.", "The epiglottis and laryngeal closure help protect the airway during swallowing.") },
      { sp: "narrator", ex: "curious", hs: "H02", t: L("Glotis adalah bagian yang berkaitan dengan lipatan vokal dan celah di antaranya.", "The glottis involves the vocal folds and the opening between them.") },
      { sp: "oxy", ex: "focused", mission: true, hs: "H03", t: L("Bentuknya berbeda saat bernapas dan menghasilkan suara. Mari kita bandingkan!", "It looks different when breathing and making sound. Let’s compare!") },
      { sp: "narrator", ex: "delighted", t: L("Pada lintasan inspirasi ini, udara melanjutkan perjalanan menuju trakea.", "On this inhalation route, air continues into the trachea.") },
    ],
    hotspots: [
      { id: "H01", t: L("Epiglotis", "Epiglottis"), b: L("Lipatan berbentuk daun di atas laring. Ikut melindungi jalan napas saat menelan, bersama penutupan laring dan refleks lain.", "Leaf-shaped flap above the larynx. Helps protect the airway during swallowing, together with laryngeal closure and other reflexes.") },
      { id: "H02", t: L("Glotis", "Glottis"), b: L("Lipatan vokal dan celah di antaranya. Relatif terbuka saat bernapas tenang.", "The vocal folds and the gap between them. Relatively open during quiet breathing."), diagram: "glottis" },
      { id: "H03", t: L("Lipatan vokal", "Vocal folds"), b: L("Bergetar oleh aliran udara pada konfigurasi fonasi sehingga menghasilkan suara. Bukan penghasil O₂.", "Vibrate in airflow in the phonation configuration to make sound. They do not make O₂.") },
      { id: "H04", t: L("Kartilago", "Cartilage"), b: L("Kerangka kartilago (tiroid, krikoid, dll.) menopang laring.", "A cartilage framework (thyroid, cricoid, etc.) supports the larynx.") },
    ],
    summary: { F: L("Laring membantu melindungi jalan napas dan menghasilkan suara.", "The larynx helps protect the airway and produce sound."), I: L("Lipatan vokal dapat berubah posisi ketika bernapas dan menghasilkan suara.", "Vocal folds change position during breathing and sound production."), A: L("Proteksi saat menelan melibatkan lebih dari epiglotis.", "Airway protection during swallowing involves more than the epiglottis.") },
    misconceptions: L("Epiglotis satu-satunya mekanisme proteksi; glotis pintu yang dibuka pemain; lipatan vokal menghasilkan O₂.", "The epiglottis is the only protection; the glottis is a door the player opens; vocal folds make O₂."),
    hints: [L("Fokus pada glotis di tengah saluran.", "Focus on the glottis in the middle of the passage."), L("Tiga mode: bernapas, menelan, bersuara. Apa yang berubah di tiap mode?", "Three modes: breathing, swallowing, voicing. What changes in each?"), L("Bernapas: jalan udara terbuka. Menelan: jalan napas dilindungi. Suara: lipatan vokal bergetar.", "Breathing: airway open. Swallowing: airway protected. Voice: vocal folds vibrate.")],
    explain: L("Laring berganti konfigurasi: terbuka untuk bernapas, tertutup terkoordinasi saat menelan, dan lipatan vokal bergetar saat fonasi. Ketiganya tidak terjadi bersamaan.", "The larynx changes configuration: open for breathing, coordinated closure when swallowing, and vibrating vocal folds in phonation. They don’t happen at once."),
    items: {
      F: [{ id: "M03-F-01", type: "match", prompt: L("Pasangkan aktivitas dengan perubahan struktur.", "Match each activity to the structural change."), diagram: "glottis",
        left: [{ id: "breath", t: L("Bernapas", "Breathing") }, { id: "swallow", t: L("Menelan", "Swallowing") }, { id: "voice", t: L("Bersuara", "Voicing") }],
        right: [{ id: "open", t: L("Jalan udara terbuka", "Airway open") }, { id: "protect", t: L("Jalan napas dilindungi", "Airway protected") }, { id: "vib", t: L("Lipatan vokal bergetar", "Vocal folds vibrate") }],
        key: { breath: "open", swallow: "protect", voice: "vib" } }],
      I: [{ id: "M03-I-01", type: "mcq", ...MC("Pernyataan mana yang paling tepat?", "Which statement is most accurate?", ["a", "Fonasi memerlukan getaran lipatan vokal oleh aliran udara pada kondisi yang sesuai; proteksi saat menelan melibatkan koordinasi", "Phonation needs vocal folds vibrating in airflow in the right configuration; swallowing protection involves coordination"], ["b", "Epiglotis menghasilkan suara", "The epiglottis makes sound"], ["c", "Glotis selalu tertutup", "The glottis is always closed"]), key: "a" }],
      A: [{ id: "M03-A-01", type: "twotier", diagram: "glottis", tiers: [
        { ...MC("Pada inspirasi glotis relatif terbuka; pada fonasi lipatan mendekat. Apa perbedaan utamanya?", "In inhalation the glottis is relatively open; in phonation the folds come together. What is the key difference?", ["a", "Posisi lipatan dan adanya getaran", "Fold position and the presence of vibration"], ["b", "Jumlah oksigen yang dibuat", "Amount of oxygen produced"], ["c", "Tidak ada perbedaan", "No difference"]), key: "a" },
        { ...MC("Apa yang tidak dapat disimpulkan dari dua cuplikan ini?", "What cannot be concluded from these two clips?", ["a", "Frekuensi nada suara, karena tidak ada data", "The pitch frequency, since there is no data"], ["b", "Bahwa posisinya berbeda", "That the positions differ"], ["c", "Bahwa udara mengalir", "That air flows"]), key: "a" }] }],
    },
  },
  {
    id: "Z04", code: "RESP-M04", name: L("Trakea", "Trachea"), act: "II", title: L("Arah Berlawanan", "Opposite Directions"),
    question: L("Dua gerakan dengan arah yang berbeda.", "Two movements in different directions."),
    concepts: ["resp.mucociliary_clearance", "resp.tracheal_support"],
    beats: [
      { sp: "oxy", ex: "curious", t: L("Saluran ini terlihat lebih teratur. Apa yang menjaga bentuknya?", "This passage looks more regular. What keeps it open?") },
      { sp: "narrator", ex: "neutral", hs: "H01", t: L("Kartilago membantu menjaga jalan napas tetap terbuka.", "Cartilage helps keep the airway open.") },
      { sp: "oxy", ex: "surprised", hs: "H03", t: L("Ada gerakan kecil di permukaan dinding!", "There are tiny movements along the wall!") },
      { sp: "narrator", ex: "focused", mission: true, t: L("Amati dua arah: udara masuk menuju paru, sementara silia membantu membawa mukus menuju faring.", "Observe two directions: air moves towards the lungs while cilia help move mucus towards the pharynx.") },
      { sp: "oxy", ex: "delighted", hs: "H04", t: L("Di ujung sana, salurannya mulai bercabang.", "Up ahead, the passage begins to branch.") },
    ],
    reveal: "arrows",
    hotspots: [
      { id: "H01", t: L("Cincin kartilago C", "C-shaped cartilage rings"), b: L("Kartilago berbentuk C menjaga trakea tetap terbuka. Bukan cincin tertutup dan tidak berkontraksi seperti otot.", "C-shaped cartilage keeps the trachea open. Not closed rings, and they don’t contract like muscle.") },
      { id: "H02", t: L("Epitel", "Epithelium"), b: L("Epitel bersilia dengan sel goblet yang menghasilkan mukus.", "Ciliated epithelium with goblet cells that make mucus.") },
      { id: "H03", t: L("Mukus & silia", "Mucus & cilia"), b: L("Silia mikroskopis (diperbesar di inset) mendorong lapisan mukus menuju faring. Silia tidak menggerakkan O₂.", "Microscopic cilia (enlarged in the inset) push the mucus layer towards the pharynx. Cilia do not move O₂."), diagram: "cilia" },
      { id: "H04", t: L("Karina", "Carina"), b: L("Punggung di dasar trakea tempat percabangan menjadi bronkus utama kanan dan kiri.", "The ridge at the base of the trachea where it divides into right and left main bronchi.") },
    ],
    summary: { F: L("Mukus menangkap partikel; silia membantu mengangkutnya.", "Mucus traps particles; cilia help transport it."), I: L("Saat inspirasi, udara dan mukus dapat bergerak dalam arah berlawanan.", "During inhalation, air and mucus can move in opposite directions."), A: L("Gangguan transport mukosiliar dapat mengurangi pembersihan partikel.", "Impaired mucociliary transport can reduce particle clearance.") },
    misconceptions: L("Silia menggerakkan O₂; kedua aliran selalu searah; cincin kartilago penuh atau berkontraksi seperti otot.", "Cilia move O₂; both flows always go the same way; cartilage rings are complete or contract like muscle."),
    hints: [L("Bekukan animasi dan lihat legenda dua panah.", "Freeze the animation and look at the two-arrow legend."), L("Perhatikan silia pada epitel: ke arah mana mereka menyapu?", "Watch the cilia on the epithelium: which way do they sweep?"), L("Udara inspirasi → paru. Mukus → faring, digerakkan silia.", "Inhaled air → lungs. Mucus → pharynx, moved by cilia.")],
    explain: L("Aliran udara inspirasi dan transport mukus adalah dua proses berbeda. Silia menggerakkan mukus ke atas, sementara beda tekanan menggerakkan udara ke bawah.", "Inhaled airflow and mucus transport are two separate processes. Cilia move mucus upwards while the pressure difference moves air downwards."),
    items: {
      F: [
        { id: "M04-F-01", type: "mcq", ...MC("Saat inspirasi, udara di trakea bergerak menuju…", "During inhalation, air in the trachea moves towards…", ["a", "Paru-paru", "The lungs"], ["b", "Faring", "The pharynx"]), key: "a" },
        { id: "M04-F-02", type: "mcq", ...MC("Mukus diangkut silia menuju…", "Cilia carry mucus towards…", ["a", "Paru-paru", "The lungs"], ["b", "Faring", "The pharynx"]), key: "b" },
        { id: "M04-F-03", type: "mcq", ...MC("Fungsi cincin kartilago C?", "Role of the C-shaped cartilage?", ["a", "Menjaga saluran tetap terbuka", "Keeps the airway open"], ["b", "Memompa udara", "Pumps air"], ["c", "Menyaring oksigen", "Filters oxygen"]), key: "a" }],
      I: [{ id: "M04-I-01", type: "twotier", tiers: [
        { ...MC("Mukus bergerak menuju faring sementara udara inspirasi menuju paru. Benar?", "Mucus moves towards the pharynx while inhaled air moves to the lungs. True?", ["a", "Benar", "True"], ["b", "Salah, keduanya ke paru", "False, both go to the lungs"], ["c", "Salah, keduanya ke faring", "False, both go to the pharynx"]), key: "a" },
        { ...MC("Alasannya?", "Why?", ["a", "Silia menggerakkan mukus; aliran udara bukan penggerak keduanya", "Cilia move the mucus; airflow does not drive both"], ["b", "Aliran udara mendorong mukus ke atas", "Airflow pushes mucus upwards"], ["c", "Kartilago memompa mukus", "Cartilage pumps mucus"]), key: "a" }] }],
      A: [{ id: "M04-A-01", type: "twotier", tiers: [
        { ...MC("Pada ilustrasi pembersihan mukosiliar melemah, prediksi retensi partikel di saluran…", "With weakened mucociliary clearance (illustration), predict particle retention in the airway…", ["a", "Dapat meningkat", "May increase"], ["b", "Menurun", "Decreases"], ["c", "Tidak berubah", "Unchanged"]), key: "a" },
        { ...MC("Batas model ini?", "Limit of this model?", ["a", "Tidak menghitung risiko penyakit atau laju pembersihan klinis", "It does not compute disease risk or clinical clearance rate"], ["b", "Memberi diagnosis", "It gives a diagnosis"], ["c", "Mengukur laju silia nyata", "It measures real ciliary rate"]), key: "a" }] }],
    },
  },
  {
    id: "Z05", code: "RESP-M05", name: L("Bronkus", "Bronchi"), act: "III", title: L("Pohon Bercabang", "The Branching Tree"),
    question: L("Jaringan bercabang, satu lintasan yang diikuti.", "A branching network, one route followed."),
    concepts: ["resp.bronchial_tree", "resp.air_distribution"], sim: "SIM02",
    beats: [
      { sp: "oxy", ex: "surprised", hs: "H01", t: L("Wah, ada lebih dari satu jalur!", "Look, there’s more than one route!") },
      { sp: "narrator", ex: "neutral", hs: "H02", t: L("Trakea bercabang menjadi bronkus utama kanan dan kiri.", "The trachea divides into the right and left main bronchi.") },
      { sp: "oxy", ex: "curious", t: L("Bisakah kita melihat cabang yang lain tanpa meninggalkan perjalanan ini?", "Can we see the other branches without leaving this journey?") },
      { sp: "narrator", ex: "focused", mission: true, hs: "H03", t: L("Bronkus bercabang lagi untuk mendistribusikan udara ke wilayah paru. Amati hubungan cabang utama, lobar, dan segmental.", "The bronchi branch further to distribute air through the lungs. Observe the main, lobar and segmental branches.") },
      { sp: "oxy", ex: "delighted", hs: "H04", t: L("Jalur yang kita ikuti makin kecil.", "The route we’re following is getting smaller.") },
    ],
    hotspots: [
      { id: "H01", t: L("Karina", "Carina"), b: L("Titik percabangan trakea. Udara terbagi ke kedua paru; Oksi mengikuti satu lintasan representatif dan tidak menggandakan diri.", "The tracheal split. Air is shared between both lungs; Oxy follows one representative route and does not duplicate."), diagram: "tree" },
      { id: "H02", t: L("Bronkus utama", "Main bronchi"), b: L("Bronkus utama kanan lebih pendek, lebar, dan curam daripada kiri.", "The right main bronchus is shorter, wider and steeper than the left.") },
      { id: "H03", t: L("Bronkus lobar", "Lobar bronchi"), b: L("Kanan 3 (sesuai 3 lobus), kiri 2.", "Right 3 (for 3 lobes), left 2.") },
      { id: "H04", t: L("Bronkus segmental", "Segmental bronchi"), b: L("Melayani segmen bronkopulmonal. Diameter cabang tidak semuanya sama.", "Supply bronchopulmonary segments. Branches are not all the same diameter.") },
    ],
    summary: { F: L("Cabang bronkus membawa udara ke kedua paru.", "Bronchial branches carry air into both lungs."), I: L("Cabang utama, lobar, dan segmental membentuk jaringan distribusi.", "Main, lobar and segmental branches form a distribution network."), A: L("Distribusi aliran bergantung pada sifat jaringan cabang, bukan sekadar ukurannya.", "Flow distribution depends on network properties, not size alone.") },
    misconceptions: L("Oksi menggandakan diri ketika bercabang; hanya satu paru menerima udara; semua bronkus berdiameter sama.", "Oxy duplicates at a branch; only one lung gets air; all bronchi have the same diameter."),
    hints: [L("Mulai dari cabang induk, lalu anaknya.", "Start at the parent branch, then its children."), L("Trakea → utama → lobar → segmental.", "Trachea → main → lobar → segmental."), L("Untuk paralel identik: 1/R_total = 1/R₁ + 1/R₂.", "For identical parallel branches: 1/R_total = 1/R₁ + 1/R₂.")],
    explain: L("Pohon bronkial membagi udara ke banyak wilayah paru. Cabang paralel bersama-sama menurunkan resistansi total; ukuran satu cabang tidak menentukan seluruh pohon.", "The bronchial tree shares air across many lung regions. Parallel branches together lower total resistance; one branch’s size does not determine the whole tree."),
    items: {
      F: [{ id: "M05-F-01", type: "order", prompt: L("Susun hierarki percabangan dari atas.", "Order the branching hierarchy from the top."), diagram: "tree", items: [{ id: "seg", t: L("Bronkus segmental", "Segmental bronchus") }, { id: "tr", t: L("Trakea", "Trachea") }, { id: "lob", t: L("Bronkus lobar", "Lobar bronchus") }, { id: "main", t: L("Bronkus utama", "Main bronchus") }], key: ["tr", "main", "lob", "seg"] }],
      I: [{ id: "M05-I-01", type: "twotier", diagram: "tree", tiers: [
        { ...MC("Pada diagram dua cabang terbuka, ke mana udara terdistribusi?", "In a diagram with two open branches, where is air distributed?", ["a", "Ke kedua cabang", "Into both branches"], ["b", "Hanya ke cabang yang diikuti Oxy", "Only into the branch Oxy follows"], ["c", "Hanya ke cabang kiri", "Only into the left branch"]), key: "a" },
        { ...MC("Lalu mengapa kamera hanya mengikuti satu cabang?", "Then why does the camera follow only one branch?", ["a", "Oxy mengikuti satu lintasan representatif", "Oxy follows one representative route"], ["b", "Cabang lain tertutup", "The other branch is closed"], ["c", "Oxy membelah diri", "Oxy splits in two"]), key: "a" }] }],
      A: [{ id: "M05-A-01", type: "numeric", diagram: "tree", prompt: L("Model ideal: dua cabang paralel identik, masing-masing R = 2 unit. Berapa R ekuivalen?", "Ideal model: two identical parallel branches, each R = 2 units. What is the equivalent R?"), key: 1, tol: 0.01, unit: L("unit", "units"),
        reason: { ...MC("Mengapa ukuran satu cabang tidak menentukan resistansi seluruh pohon?", "Why doesn’t one branch’s size set the resistance of the whole tree?", ["a", "Banyak cabang paralel berbagi aliran sehingga resistansi total bisa lebih kecil", "Many parallel branches share the flow so total resistance can be lower"], ["b", "Resistansi tidak bergantung pada geometri", "Resistance doesn’t depend on geometry"], ["c", "Cabang kecil tidak dilalui udara", "Small branches carry no air"]), key: "a" } }],
    },
  },
  {
    id: "Z06", code: "RESP-M06", name: L("Bronkiolus", "Bronchioles"), act: "III", title: L("Lorong Sempit", "The Narrow Passage"),
    question: L("Semakin dekat dengan wilayah pertukaran gas.", "Closer to the gas-exchange region."),
    concepts: ["resp.airway_resistance", "resp.conducting_respiratory_boundary"], sim: "SIM02",
    beats: [
      { sp: "oxy", ex: "curious", t: L("Aku sampai di saluran yang lebih kecil. Apakah udara masih bisa lewat?", "I’ve reached smaller airways. Can air still pass through?") },
      { sp: "narrator", ex: "neutral", hs: "H01", t: L("Otot polos dapat mengubah diameter bronkiolus. Hambatan aliran dapat berubah.", "Smooth muscle can change bronchiole diameter, affecting airflow resistance.") },
      { sp: "narrator", ex: "neutral", hs: "H02", t: L("Bronkiolus terminal menandai akhir zona konduksi.", "Terminal bronchioles mark the end of the conducting zone.") },
      { sp: "oxy", ex: "surprised", mission: true, hs: "H03", t: L("Di dinding saluran berikutnya mulai terlihat alveoli!", "Alveoli are starting to appear in the walls of the next passage!") },
      { sp: "narrator", ex: "delighted", hs: "H04", t: L("Kita mengikuti lintasan melalui duktus alveolar menuju kumpulan alveoli.", "We follow a route through the alveolar duct towards a cluster of alveoli.") },
    ],
    hotspots: [
      { id: "H01", t: L("Otot polos", "Smooth muscle"), b: L("Melingkari bronkiolus; tidak ada cincin kartilago di sini. Kontraksi mempersempit lumen.", "Wraps the bronchiole; there are no cartilage rings here. Contraction narrows the lumen.") },
      { id: "H02", t: L("Bronkiolus terminal", "Terminal bronchiole"), b: L("Akhir zona konduksi. Dindingnya belum memiliki alveoli; belum ada pertukaran gas.", "End of the conducting zone. Its wall has no alveoli; no gas exchange yet."), diagram: "lumen" },
      { id: "H03", t: L("Bronkiolus respiratorius", "Respiratory bronchiole"), b: L("Awal zona respirasi: alveoli mulai muncul di dindingnya.", "Start of the respiratory zone: alveoli begin to appear in its wall.") },
      { id: "H04", t: L("Duktus alveolar", "Alveolar duct"), b: L("Saluran yang dindingnya dipenuhi alveoli, menuju kantung alveolar.", "A duct lined with alveoli, leading to alveolar sacs.") },
    ],
    summary: { F: L("Bronkiolus membawa udara menuju bagian pertukaran gas.", "Bronchioles lead towards the gas-exchanging region."), I: L("Bronkiolus terminal bukan lokasi pertukaran gas; bronkiolus respiratorius memiliki alveoli.", "Terminal bronchioles are not gas-exchange sites; respiratory bronchioles have alveoli."), A: L("Resistansi satu saluran tidak mewakili resistansi seluruh jaringan paralel.", "Resistance in one airway does not represent that of the whole parallel network.") },
    misconceptions: L("Bronkiolus terminal memiliki alveoli; semua penyempitan menghentikan napas; resistansi satu tabung mewakili seluruh paru.", "Terminal bronchioles have alveoli; any narrowing stops breathing; one tube’s resistance represents the whole lung."),
    hints: [L("Bandingkan dinding kedua saluran.", "Compare the walls of the two passages."), L("Sorot lumen: beda tekanan dibuat tetap, yang berubah hanya jari-jari.", "Look at the lumen: the pressure difference is fixed, only the radius changes."), L("Model Poiseuille ideal: R ∝ 1/r⁴, sehingga Q ∝ r⁴.", "Ideal Poiseuille model: R ∝ 1/r⁴, so Q ∝ r⁴.")],
    explain: L("Zona konduksi berakhir di bronkiolus terminal; alveoli pertama muncul di bronkiolus respiratorius. Pada beda tekanan tetap, lumen sempit menaikkan resistansi dan menurunkan aliran dalam model satu saluran.", "The conducting zone ends at the terminal bronchiole; the first alveoli appear in the respiratory bronchiole. At a fixed pressure difference, a narrower lumen raises resistance and lowers flow in a single-tube model."),
    items: {
      F: [
        { id: "M06-F-01", type: "mcq", diagram: "lumen", ...MC("Bagian mana yang mulai memiliki alveoli?", "Which part begins to have alveoli?", ["a", "Bronkiolus terminal", "Terminal bronchiole"], ["b", "Bronkiolus respiratorius", "Respiratory bronchiole"], ["c", "Trakea", "Trachea"]), key: "b" },
        { id: "M06-F-02", type: "mcq", ...MC("Lumen yang lebih sempit dapat…", "A narrower lumen can…", ["a", "Menghambat aliran", "Hinder flow"], ["b", "Mempercepat semua aliran", "Speed up all flow"], ["c", "Menghasilkan oksigen", "Produce oxygen"]), key: "a" }],
      I: [{ id: "M06-I-01", type: "twotier", diagram: "lumen", tiers: [
        { ...MC("Beda tekanan sama, lumen menyempit. Prediksi pada model satu saluran:", "Same pressure difference, narrower lumen. Predict in a single-tube model:", ["a", "Resistansi naik, aliran turun", "Resistance up, flow down"], ["b", "Resistansi turun, aliran naik", "Resistance down, flow up"], ["c", "Tidak berubah", "No change"]), key: "a" },
        { ...MC("Perbedaan terminal vs respiratorius?", "Terminal vs respiratory difference?", ["a", "Terminal belum beralveoli; respiratorius beralveoli di dinding", "Terminal has no alveoli; respiratory has alveoli in its wall"], ["b", "Keduanya tempat utama pertukaran gas", "Both are main gas-exchange sites"], ["c", "Terminal memiliki kartilago C", "Terminal has C-cartilage"]), key: "a" }] }],
      A: [{ id: "M06-A-01", type: "numeric", diagram: "lumen", prompt: L("Model Poiseuille ideal, beda tekanan tetap. Jika r/r₀ = 0,5, berapa R/R₀?", "Ideal Poiseuille model, fixed pressure difference. If r/r₀ = 0.5, what is R/R₀?"), key: 16, tol: 0.05, unit: L("×", "×"),
        reason: { ...MC("Asumsi apa yang membatasi ekstrapolasi ke paru nyata?", "Which assumption limits extrapolation to real lungs?", ["a", "Tabung kaku, aliran laminar, satu saluran; paru nyata punya banyak cabang paralel", "Rigid tube, laminar flow, single airway; real lungs have many parallel branches"], ["b", "Udara tidak punya viskositas", "Air has no viscosity"], ["c", "Tidak ada asumsi", "There are no assumptions"]), key: "a" } }],
    },
  },
  {
    id: "Z07", code: "RESP-M07", name: L("Alveolus", "Alveolus"), act: "IV", title: L("Melintasi Membran", "Across the Membrane"),
    question: L("Udara mencapai alveolus, tetapi bagaimana oksigen masuk darah?", "Air reaches the alveolus, but how does oxygen enter the blood?"),
    concepts: ["resp.gas_diffusion", "resp.partial_pressure", "resp.diffusion_factors"], sim: "SIM03",
    beats: [
      { sp: "oxy", ex: "delighted", hs: "H01", t: L("Kita sampai di alveolus. Di balik dinding itu ada darah!", "We’ve reached an alveolus. There’s blood beyond that wall!") },
      { sp: "narrator", ex: "neutral", hs: "H03", t: L("Ruang udara dan darah dipisahkan oleh membran respirasi yang tipis.", "Air and blood are separated by a thin respiratory membrane.") },
      { sp: "oxy", ex: "curious", t: L("Apakah aku ikut aliran udara sampai ke dalam darah?", "Does airflow carry me all the way into the blood?") },
      { sp: "narrator", ex: "focused", mission: true, hs: "H04", t: L("Tidak. Gas berdifusi. Amati dulu, lalu prediksi arah perpindahan netto O₂ dan CO₂.", "No. Gases diffuse. Look first, then predict the net movement of O₂ and CO₂.") },
      { sp: "oxy", ex: "delighted", transfer: true, t: L("Sekarang aku melihat bagaimana perpindahan itu terjadi.", "Now I can see how that transfer happens.") },
    ],
    reveal: "diffusion",
    hotspots: [
      { id: "H01", t: L("Duktus & kantung", "Duct & sac"), b: L("Duktus alveolar membuka ke kantung berisi banyak alveoli.", "The alveolar duct opens into sacs made of many alveoli.") },
      { id: "H02", t: L("Dinding alveolus", "Alveolar wall"), b: L("Sangat tipis, sebagian besar sel tipe I yang pipih.", "Very thin, mostly flat type I cells.") },
      { id: "H03", t: L("Membran respirasi", "Respiratory membrane"), b: L("Epitel alveolus + membran basal + endotel kapiler. Tipis dan utuh, tanpa lubang.", "Alveolar epithelium + basement membrane + capillary endothelium. Thin and intact, no holes."), diagram: "membrane" },
      { id: "H04", t: L("Kapiler", "Capillary"), b: L("Jejaring kapiler membungkus alveolus; darah masuk dengan tekanan parsial O₂ lebih rendah.", "A capillary mesh wraps the alveolus; blood arrives with lower O₂ partial pressure.") },
      { id: "H05", t: L("Surfaktan", "Surfactant"), b: L("Dihasilkan sel tipe II; menurunkan tegangan permukaan. Bukan mesin pemindah oksigen.", "Made by type II cells; lowers surface tension. Not an oxygen-moving machine.") },
    ],
    summary: { F: L("Oksigen berpindah dari udara alveolus ke darah.", "Oxygen moves from alveolar air into blood."), I: L("Gradien tekanan parsial mendorong perpindahan netto; luas dan ketebalan memengaruhi lajunya.", "Partial-pressure gradients drive net transfer; area and thickness affect its rate."), A: L("Model menahan variabel lain tetap; tidak menghitung seluruh hubungan ventilasi dan perfusi.", "The model holds other variables constant; it does not capture the entire ventilation–perfusion relationship.") },
    misconceptions: L("O₂ masuk darah karena disedot jantung; CO₂ bergerak karena O₂ mendorongnya; difusi selalu searah; membran tipis adalah lubang terbuka.", "O₂ enters blood because the heart sucks it; CO₂ moves because O₂ pushes it; diffusion is always one-way; a thin membrane is an open hole."),
    hints: [L("Lihat label tekanan parsial relatif di kedua sisi membran.", "Read the relative partial-pressure labels on both sides of the membrane."), L("Untuk O₂: alveolus TINGGI, darah masuk RENDAH. Untuk CO₂: kebalikannya.", "For O₂: alveolus HIGH, incoming blood LOW. For CO₂: the reverse."), L("Perpindahan netto dari tekanan parsial tinggi ke rendah: O₂ alveolus → darah, CO₂ darah → alveolus.", "Net movement goes from high to low partial pressure: O₂ alveolus → blood, CO₂ blood → alveolus.")],
    explain: L("Molekul bergerak acak ke segala arah; panah hanya menunjukkan arah NETTO, dari tekanan parsial tinggi ke rendah untuk tiap gas. Laju relatif J/J₀ = (A/A₀)(ΔP/ΔP₀)/(T/T₀).", "Molecules move randomly in all directions; the arrow only shows the NET direction, from high to low partial pressure for each gas. Relative rate J/J₀ = (A/A₀)(ΔP/ΔP₀)/(T/T₀)."),
    items: {
      F: [{ id: "M07-F-01", type: "twotier", diagram: "membrane", tiers: [
        { ...MC("Pada kondisi sehat, ke mana O₂ dan CO₂ berpindah?", "In a healthy state, where do O₂ and CO₂ move?", ["a", "O₂ alveolus → darah; CO₂ darah → alveolus", "O₂ alveolus → blood; CO₂ blood → alveolus"], ["b", "O₂ darah → alveolus; CO₂ alveolus → darah", "O₂ blood → alveolus; CO₂ alveolus → blood"], ["c", "Keduanya alveolus → darah", "Both alveolus → blood"]), key: "a" },
        { ...MC("Mengapa?", "Why?", ["a", "Gas berpindah dari tekanan parsial tinggi ke rendah", "Gases move from high to low partial pressure"], ["b", "Jantung menyedot gas", "The heart sucks gases in"], ["c", "Membran punya lubang", "The membrane has holes"]), key: "a" }] }],
      I: [
        { id: "RESP-M07-I-01", type: "twotier", diagram: "membrane", stimulus: L("Kondisi sehat: tekanan parsial O₂ alveolar lebih tinggi daripada darah yang masuk kapiler.", "Healthy state: alveolar O₂ partial pressure exceeds that of blood entering the capillary."), tiers: [
          { ...MC("Ke mana perpindahan netto O₂?", "Which way does net O₂ movement occur?", ["a", "Alveolus ke darah", "Alveolus to blood"], ["b", "Darah ke alveolus", "Blood to alveolus"], ["c", "Tidak ada perpindahan netto", "No net movement"]), key: "a" },
          { ...MC("Mengapa?", "Why?", ["a", "Jantung menyedot O₂ melalui membran.", "The heart sucks O₂ across the membrane."], ["b", "Tekanan parsial O₂ lebih tinggi di alveolus.", "O₂ partial pressure is higher in the alveolus."], ["c", "CO₂ mendorong O₂ melalui membran.", "CO₂ pushes O₂ across the membrane."]), key: "b" }],
          fb: { both: L("Tepat. Gradien tekanan parsial menentukan arah perpindahan netto.", "Correct. The partial-pressure gradient determines net movement."), t1: L("Arah tepat, tetapi alasannya perlu diperbaiki.", "The direction is right, but the reasoning needs revision."), t2: L("Alasanmu tepat, tetapi periksa sisi dengan tekanan parsial lebih tinggi.", "Your reasoning is right; check which side has higher partial pressure."), none: L("Bandingkan tekanan parsial O₂ pada dua sisi.", "Compare O₂ partial pressure on the two sides.") } },
        { id: "RESP-M07-I-02", type: "mcq", ...MC("Jika ketebalan membran menjadi dua kali baseline, dengan luas dan gradien tetap, bagaimana laju difusi relatif?", "If membrane thickness doubles while area and gradient remain unchanged, what happens to relative diffusion rate?", ["a", "2×", "2×"], ["b", "0,5×", "0.5×"], ["c", "Tetap", "Unchanged"]), key: "b" }],
      A: [{ id: "M07-A-01", type: "numeric", diagram: "membrane", prompt: L("J/J₀ = (A/A₀)(ΔP/ΔP₀)/(T/T₀). Luas 0,75, ketebalan 1,5, gradien tetap. Berapa J/J₀?", "J/J₀ = (A/A₀)(ΔP/ΔP₀)/(T/T₀). Area 0.75, thickness 1.5, gradient fixed. What is J/J₀?"), key: 0.5, tol: 0.01, unit: L("×", "×"),
        reason: { ...MC("Pernyataan batas model yang benar?", "Which statement about the model’s limits is right?", ["a", "J relatif untuk gas yang sama; bukan PaO₂/SpO₂, dan nilai O₂ dan CO₂ tidak dibandingkan sebagai laju absolut", "J is relative for the same gas; not PaO₂/SpO₂, and O₂ vs CO₂ values aren’t compared as absolute rates"], ["b", "J = saturasi oksigen pasien", "J = the patient’s oxygen saturation"], ["c", "Gradien nol berarti semua molekul berhenti", "Zero gradient means every molecule stops"]), key: "a" } }],
    },
  },
  {
    id: "Z08", code: "RESP-M08", name: L("Kapiler pulmonal", "Pulmonary capillary"), act: "V", title: L("Masuk ke Darah", "Into the Blood"),
    question: L("Perjalanan udara berakhir, perjalanan oksigen berlanjut.", "The air’s journey ends, the oxygen’s journey goes on."),
    concepts: ["resp.oxygen_transport", "resp.ventilation_diffusion_perfusion"], sim: "SIM04",
    beats: [
      { sp: "oxy", ex: "curious", hs: "H01", t: L("Aku berada di sisi darah sekarang.", "I’m on the blood side now.") },
      { sp: "narrator", ex: "neutral", hs: "H02", t: L("Sebagian kecil oksigen diangkut dalam bentuk terlarut. Sebagian besar dibawa oleh hemoglobin di eritrosit.", "A small fraction of oxygen is transported dissolved; most is carried by haemoglobin in red blood cells.") },
      { sp: "oxy", ex: "neutral", bind: true, hs: "H03", t: L("Aku masih O₂. Aku tidak berubah menjadi sel darah merah.", "I’m still O₂. I haven’t turned into a red blood cell.") },
      { sp: "narrator", ex: "focused", mission: true, hs: "H04", t: L("Bedakan perpindahan melalui membran dengan pengangkutan oleh darah.", "Distinguish movement across the membrane from transport by blood.") },
      { sp: "oxy", ex: "delighted", t: L("Perjalananku di sini selesai. Dari darah, kisah berikutnya dapat dimulai.", "My journey here is complete. The next story can begin in the blood.") },
    ],
    reveal: "bind",
    hotspots: [
      { id: "H01", t: L("Plasma", "Plasma"), b: L("Cairan darah. Sebagian kecil O₂ terlarut di sini.", "The fluid part of blood. A small fraction of O₂ dissolves here.") },
      { id: "H02", t: L("Eritrosit", "Red blood cell"), b: L("Sel bikonkaf tanpa inti, berisi jutaan molekul hemoglobin. Darah tetap merah, tidak biru; ronanya sedikit berbeda.", "A biconcave cell without a nucleus, packed with haemoglobin. Blood is always red, never blue; only the shade differs.") },
      { id: "H03", t: L("Hemoglobin", "Haemoglobin"), b: L("Tiap hemoglobin punya empat situs pengikatan. Ikatan O₂ reversibel; O₂ tetap O₂.", "Each haemoglobin has four binding sites. O₂ binding is reversible; O₂ stays O₂."), diagram: "hb" },
      { id: "H04", t: L("Arah perfusi", "Perfusion direction"), b: L("Darah mengalir membawa O₂ menjauh dari alveolus, menjaga gradien tetap ada.", "Flowing blood carries O₂ away from the alveolus, keeping the gradient in place.") },
      { id: "H05", t: L("CO₂ di darah", "CO₂ in the blood"), b: L("Darah membawa CO₂ dari sel tubuh ke paru-paru. Sebagian besar CO₂ diangkut sebagai bikarbonat di plasma; sebagian kecil terikat pada hemoglobin atau larut. Di paru-paru CO₂ berdifusi ke alveolus.", "Blood carries CO₂ from body cells to the lungs. Most CO₂ travels as bicarbonate in the plasma; smaller amounts are bound to haemoglobin or dissolved. In the lungs CO₂ diffuses into the alveolus.") },
    ],
    summary: { F: L("Sel darah merah membantu membawa oksigen.", "Red blood cells help carry oxygen."), I: L("Sebagian O₂ larut dalam plasma; sebagian besar terikat hemoglobin.", "Some O₂ is dissolved in plasma; most is bound to haemoglobin."), A: L("Tekanan parsial, saturasi dan kandungan oksigen bukan besaran yang sama.", "Partial pressure, saturation and oxygen content are distinct quantities.") },
    misconceptions: L("Darah miskin O₂ tidak memiliki O₂; O₂ berubah menjadi eritrosit; seluruh O₂ selalu terikat Hb; saturasi = kandungan total.", "Oxygen-poor blood has no O₂; O₂ turns into a red cell; all O₂ is always bound to Hb; saturation = total content."),
    hints: [L("Sorot plasma dan eritrosit secara terpisah.", "Look at plasma and red blood cells separately."), L("Hemoglobin ada DI DALAM eritrosit.", "Haemoglobin is INSIDE the red blood cell."), L("Fraksi terlarut kecil; fraksi terikat Hb besar; ikatannya reversibel.", "The dissolved fraction is small; the Hb-bound fraction is large; binding is reversible.")],
    explain: L("Ventilasi membawa udara ke alveolus, difusi memindahkan O₂ melintasi membran, dan darah yang mengalir mengangkutnya. Tiga proses berbeda.", "Ventilation brings air to the alveolus, diffusion moves O₂ across the membrane, and flowing blood carries it away. Three different processes."),
    items: {
      F: [
        { id: "M08-F-01", type: "mcq", ...MC("Bagaimana O₂ dibawa di dalam darah?", "How is O₂ carried in blood?", ["a", "Sedikit larut, sebagian besar dibawa hemoglobin dalam eritrosit", "A little dissolved, most carried by haemoglobin in red cells"], ["b", "Seluruhnya larut di plasma", "All dissolved in plasma"], ["c", "O₂ berubah menjadi eritrosit", "O₂ becomes a red blood cell"]), key: "a" },
        { id: "M08-F-02", type: "match", prompt: L("Cocokkan peristiwa dengan prosesnya.", "Match each event to its process."), left: [{ id: "e1", t: L("Udara mengalir menuju alveolus", "Air flows towards alveoli") }, { id: "e2", t: L("O₂ melintasi membran respirasi", "O₂ crosses the respiratory membrane") }, { id: "e3", t: L("O₂ diangkut bersama darah yang mengalir", "O₂ is carried in flowing blood") }], right: [{ id: "vent", t: L("Ventilasi", "Ventilation") }, { id: "diff", t: L("Difusi", "Diffusion") }, { id: "trans", t: L("Transport darah", "Blood transport") }], key: { e1: "vent", e2: "diff", e3: "trans" } }],
      I: [
        { id: "RESP-M08-I-01", type: "twotier", diagram: "hb", tiers: [
          { ...MC("Bagaimana sebagian besar O₂ diangkut dalam darah?", "How is most O₂ carried in blood?", ["a", "Terikat hemoglobin", "Bound to haemoglobin"], ["b", "Terlarut dalam plasma", "Dissolved in plasma"], ["c", "Berubah menjadi eritrosit", "Converted into red blood cells"]), key: "a" },
          { ...MC("Mengapa?", "Why?", ["a", "Hemoglobin mengikat O₂ secara reversibel.", "Haemoglobin binds O₂ reversibly."], ["b", "Plasma tidak dapat mengandung O₂.", "Plasma cannot contain O₂."], ["c", "O₂ adalah sel penyusun darah.", "O₂ is a blood cell."]), key: "a" }],
          fb: { both: L("Sebagian besar oksigen terikat hemoglobin, tetapi sebagian kecil tetap terlarut.", "Most oxygen is bound to haemoglobin, but a small fraction remains dissolved.") } },
        { id: "RESP-M08-I-02", type: "match", prompt: L("Tiga mekanisme: cocokkan kartu peristiwa dengan prosesnya.", "Three mechanisms: match each event card to its process."), left: [{ id: "e1", t: L("Udara mengalir menuju alveolus", "Air flows towards alveoli") }, { id: "e2", t: L("O₂ melintasi membran respirasi", "O₂ crosses the respiratory membrane") }, { id: "e3", t: L("O₂ diangkut bersama darah yang mengalir", "O₂ is carried in flowing blood") }], right: [{ id: "vent", t: L("Ventilasi", "Ventilation") }, { id: "diff", t: L("Difusi", "Diffusion") }, { id: "trans", t: L("Transport darah", "Blood transport") }], key: { e1: "vent", e2: "diff", e3: "trans" } }],
      A: [{ id: "M08-A-01", type: "numeric", diagram: "hb", prompt: L("Model kapasitas Hb relatif 1 vs 0,5 dengan saturasi sama. Komponen O₂ terikat Hb relatif menjadi berapa?", "Relative Hb capacity 1 vs 0.5 with equal saturation. What does the relative Hb-bound O₂ component become?"), key: 0.5, tol: 0.01, unit: L("×", "×"),
        reason: { ...MC("Mana yang benar?", "Which is right?", ["a", "Saturasi sama tidak berarti kandungan O₂ total sama; ini bukan diagnosis anemia", "Equal saturation does not mean equal total O₂ content; this is not an anaemia diagnosis"], ["b", "Saturasi = kandungan O₂ total", "Saturation = total O₂ content"], ["c", "Kandungan terikat tidak bergantung pada Hb", "Bound content doesn’t depend on Hb"]), key: "a" } }],
    },
  },
];

export const ENDING = [
  { id: "END-01", sp: "narrator", t: L("Oksigen yang masuk darah dapat larut atau berikatan dengan hemoglobin.", "Oxygen entering the blood can dissolve or bind to haemoglobin.") },
  { id: "END-02", sp: "ery", t: L("Aku eritrosit. Hemoglobin di dalamku membantu mengangkut oksigen.", "I’m a red blood cell. Haemoglobin inside me helps carry oxygen.") },
  { id: "END-03", sp: "oxy", ex: "delighted", t: L("Kini aku paham: aliran udara, difusi, dan pengangkutan darah bukan proses yang sama.", "Now I understand: airflow, diffusion and transport by blood are different processes.") },
  { id: "END-04", sp: "narrator", t: L("Perjalanan ini selesai. Pengetahuanmu bisa terus berkembang.", "This journey is complete. Your understanding can continue to grow.") },
];

export const SIMS = {
  SIM01: { name: L("SIM-01 · Ventilasi", "SIM-01 · Ventilation"), q: L("Bagaimana beda tekanan menentukan arah aliran udara?", "How does the pressure difference set airflow direction?"),
    inputs: [{ k: "palv", l: L("Tekanan alveolus relatif (cmH₂O)", "Relative alveolar pressure (cmH₂O)"), min: -3, max: 3, step: 0.5, v: -1 }],
    note: L("Tekanan atmosfer = 0 (acuan). Nilai ilustratif, fase animasi bukan waktu nyata.", "Atmospheric pressure = 0 (reference). Illustrative values; animation phase is not real time.") },
  SIM02: { name: L("SIM-02 · Resistansi saluran", "SIM-02 · Airway resistance"), q: L("Apa efek jari-jari lumen pada resistansi dan aliran?", "How does lumen radius affect resistance and flow?"),
    inputs: [{ k: "r", l: L("Jari-jari relatif r/r₀", "Relative radius r/r₀"), min: 0.5, max: 1.5, step: 0.05, v: 1 }],
    note: L("Hukum Poiseuille: R ∝ 1/r⁴ hanya untuk tabung ideal kaku dengan aliran laminar, panjang & viskositas tetap. Perbandingan aliran (Q = ΔP/R) mengandaikan beda tekanan ΔP yang sama. Bukan resistansi paru keseluruhan dan bukan alat diagnosis asma.", "Poiseuille’s law: R ∝ 1/r⁴ only for an ideal rigid tube with laminar flow, fixed length & viscosity. Comparing flow (Q = ΔP/R) assumes the same pressure difference ΔP. Not whole-lung resistance and not an asthma diagnosis tool.") },
  SIM03: { name: L("SIM-03 · Difusi membran", "SIM-03 · Membrane diffusion"), q: L("Bagaimana luas, ketebalan dan gradien mengubah laju difusi relatif?", "How do area, thickness and gradient change relative diffusion rate?"),
    inputs: [{ k: "A", l: L("Luas A/A₀", "Area A/A₀"), min: 0.5, max: 1.5, step: 0.05, v: 1 }, { k: "T", l: L("Ketebalan T/T₀", "Thickness T/T₀"), min: 0.5, max: 2, step: 0.05, v: 1 }, { k: "dP", l: L("Gradien O₂ ΔP/ΔP₀", "O₂ gradient ΔP/ΔP₀"), min: -1, max: 2, step: 0.1, v: 1 }],
    note: L("J bertanda relatif untuk gas yang sama, bukan PaO₂/SpO₂. Gradien nol = netto nol, bukan molekul diam.", "Signed relative J for the same gas, not PaO₂/SpO₂. Zero gradient = zero net, not still molecules.") },
  SIM04: { name: L("SIM-04 · Pengikatan Hb", "SIM-04 · Hb binding"), q: L("Bagaimana kapasitas Hb relatif memengaruhi O₂ terikat bila saturasi sama?", "How does relative Hb capacity affect bound O₂ when saturation is equal?"),
    inputs: [{ k: "hb", l: L("Kapasitas Hb relatif", "Relative Hb capacity"), min: 0.25, max: 1.5, step: 0.05, v: 1 }, { k: "sat", l: L("Saturasi relatif S/S₀", "Relative saturation S/S₀"), min: 0.5, max: 1, step: 0.05, v: 1 }],
    note: L("Model relatif kualitatif. Tidak menghitung kapasitas klinis atau diagnosis.", "Qualitative relative model. Not clinical capacity or diagnosis.") },
};

// Oxy's tap reactions — short, kid-friendly facts per zone (ID/EN). Audio id: fact_<zone>_<n>
export const FACTS = {
  HOME: [L("Halo! Aku Oksi, satu molekul oksigen. Ketuk aku kapan saja!", "Hi! I’m Oxy, one oxygen molecule. Tap me any time!"), L("Siap bernapas bersamaku?", "Ready to breathe with me?"), L("Aku punya dua atom oksigen. Itulah kenapa bentukku dua bulatan!", "I have two oxygen atoms. That’s why I look like two balls!")],
  Z00: [L("Udara yang kamu hirup sebagian besar nitrogen, lho!", "Most of the air you breathe is nitrogen!"), L("Saat kamu menarik napas, diafragmamu bergerak turun.", "When you breathe in, your diaphragm moves down.")],
  Z01: [L("Bulu hidung membantu menahan debu yang besar.", "Nose hairs help catch big bits of dust."), L("Hidung membuat udara lebih hangat dan lembap.", "Your nose makes the air warmer and moister.")],
  Z02: [L("Udara dan makanan sama-sama lewat faring, tapi tidak bersamaan.", "Air and food both pass the pharynx, but not at the same time."), L("Aku ikut jalur udara, bukan jalur makanan!", "I follow the airway, not the food pipe!")],
  Z03: [L("Suaramu berasal dari getaran lipatan vokal!", "Your voice comes from vibrating vocal folds!"), L("Saat kamu menelan, jalan napas dilindungi.", "When you swallow, your airway is protected.")],
  Z04: [L("Cincin trakea berbentuk huruf C, bukan huruf O.", "The tracheal rings are shaped like a C, not an O."), L("Silia menyapu mukus ke atas, menjauhi paru-paru.", "Cilia sweep mucus up, away from the lungs.")],
  Z05: [L("Paru-paru kanan punya 3 lobus, yang kiri 2.", "The right lung has 3 lobes, the left has 2."), L("Aku hanya mengikuti satu jalur. Aku tidak membelah diri!", "I only follow one path. I don’t split in two!")],
  Z06: [L("Bronkiolus tidak punya tulang rawan, tapi punya otot polos.", "Bronchioles have no cartilage, but they do have smooth muscle."), L("Alveoli pertama muncul di bronkiolus respiratorius.", "The first alveoli appear in the respiratory bronchiole.")],
  Z07: [L("Dinding alveolus sangat, sangat tipis!", "The alveolar wall is very, very thin!"), L("Aku tidak memilih arah. Difusi terjadi karena molekul bergerak acak dan lebih banyak yang berpindah dari tempat yang padat ke yang renggang.", "I don’t choose where to go. Diffusion happens because molecules move randomly and more of them end up moving from crowded to less crowded places."), L("Bukan jantung yang menyedotku; perbedaan tekanan parsial yang membuat lebih banyak O₂ berpindah ke darah.", "The heart doesn’t suck me in; the partial-pressure difference makes more O₂ move into the blood.")],
  Z08: [L("Darah selalu merah, tidak pernah biru.", "Blood is always red, never blue."), L("Hemoglobin bisa mengikatku dan melepaskanku lagi.", "Haemoglobin can hold me and let me go again."), L("Sel darah merah matang tidak punya inti dan tidak punya mitokondria, jadi tidak memakai oksigen yang dibawanya.", "Mature red blood cells have no nucleus and no mitochondria, so they don’t use the oxygen they carry.")],
};
export const REACT = {
  correct: [L("Yeay, tepat sekali!", "Yay, spot on!"), L("Keren! Kamu memperhatikan buktinya.", "Great! You looked at the evidence."), L("Hore, kita berhasil!", "Hooray, we did it!")],
  wrong: [L("Hampir! Coba lihat petunjuknya, yuk.", "Almost! Let’s peek at a hint."), L("Tidak apa-apa, kita coba lagi bersama.", "That’s okay, let’s try again together.")],
  hint: [L("Hmm, ayo kita pikirkan bersama…", "Hmm, let’s think it through together…")],
  skip: [L("Oke, kita lanjut dulu. Nanti bisa diulang.", "Okay, let’s move on. We can come back later.")],
  wow: [L("Wah, ada yang menarik di sini!", "Wow, something interesting here!")],
  idle: [L("Ketuk aku kalau mau tahu fakta seru!", "Tap me for a fun fact!")],
};
// Voice casting notes for ElevenLabs (suggested; pick any voices you like in your account)
export const VOICES = {
  oxy: L("Suara anak/remaja ceria, ingin tahu, artikulasi jelas, tidak terlalu bayi", "Bright, curious young voice, clear articulation, not babyish"),
  narrator: L("Narator tenang, hangat, informatif", "Calm, warm, informative narrator"),
  ery: L("Ramah, sedikit lebih rendah dari Oksi", "Friendly, a little lower than Oxy"),
};

// Five acts (Master Revision Book PV-049)
export const ACTS = { I: L("Dunia yang Tak Terlihat", "A World Unseen"), II: L("Masuk ke Saluran Napas", "Into the Airways"), III: L("Dunia yang Bercabang", "The Branching World"), IV: L("Melintasi Membran", "Across the Membrane"), V: L("Perjalanan Berlanjut", "A Journey Continues") };
