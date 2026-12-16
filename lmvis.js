// Learning Mode visuals (schematic SVG insets, not to scale). Same navy inset style as diagrams.js.
// Colour code: O₂ = Oksi blue, CO₂ = Kodi violet (always also labelled), blood stays red, tissue natural.
// Labels are bilingual via T; nothing is baked into images. Interactive visuals expose [data-lv] controls.
const O2C = "#3BA4EC", CO2C = "#9C7FE0", BLOOD = "#c62e3e";
const defs = `<defs>
  <radialGradient id="lvTis" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#f3a0ac"/><stop offset=".55" stop-color="#c24256"/><stop offset="1" stop-color="#6a1424"/></radialGradient>
  <linearGradient id="lvWall" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#eb8c9a"/><stop offset="1" stop-color="#9c2a3e"/></linearGradient>
  <radialGradient id="lvRbc" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#ff7d88"/><stop offset=".6" stop-color="#c81e32"/><stop offset="1" stop-color="#6e0816"/></radialGradient>
  <radialGradient id="lvAir" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#2C3E57"/><stop offset="1" stop-color="#16212F"/></radialGradient>
  <linearGradient id="lvCart" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fbf1da"/><stop offset="1" stop-color="#d9c49a"/></linearGradient>
  <marker id="lvA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker>
</defs>`;
const W = 360, H = 220;
const svg = (body, label, h = H) => `<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg" class="dgm lvg">${defs}<rect width="${W}" height="${h}" fill="url(#lvAir)" rx="16"/>${body}</svg>`;
const tx = (x, y, s, cls = "lb", a = "middle") => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${a}">${s}</text>`;
const ar = (d, c, w = 3.5, cls = "") => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" marker-end="url(#lvA)" class="${cls}"/>`;
const o2 = (x, y, r = 6, cls = "") => `<g transform="translate(${x},${y})"><g class="${cls}"><circle cx="${-r * 0.55}" r="${r}" fill="${O2C}"/><circle cx="${r * 0.55}" r="${r}" fill="${O2C}"/><circle cx="${-r * 0.55}" r="${r}" fill="none" stroke="#0b3a5c" stroke-width="1"/><circle cx="${r * 0.55}" r="${r}" fill="none" stroke="#0b3a5c" stroke-width="1"/></g></g>`;
const co2 = (x, y, r = 5, cls = "") => `<g transform="translate(${x},${y})"><g class="${cls}"><circle cx="${-r * 1.4}" r="${r}" fill="${CO2C}"/><circle r="${r * 1.05}" fill="#5f4a9a"/><circle cx="${r * 1.4}" r="${r}" fill="${CO2C}"/></g></g>`;
const n2 = (x, y, r = 5) => `<g transform="translate(${x},${y})"><circle cx="${-r * 0.55}" r="${r}" fill="#9aa8b8"/><circle cx="${r * 0.55}" r="${r}" fill="#9aa8b8"/></g>`;
const rbc = (x, y, rx = 22, ry = 9) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#lvRbc)"/><ellipse cx="${x}" cy="${y}" rx="${rx * 0.45}" ry="${ry * 0.38}" fill="#8a0c1e" opacity=".5"/>`;
const card = (x, y, w, h, on) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${on ? "#24384f" : "#1d2b3c"}" stroke="${on ? "#FAC172" : "#3a4f66"}" stroke-width="${on ? 2.5 : 1.2}"/>`;
const person = (x, y, pose, c = "#ffd6b8") => { // simple friendly figure (not a specific character)
  const legs = pose === "run" ? `<path d="M0 22 L-12 40 M0 22 L12 36 L18 44" /><path d="M0 4 L-14 14 M0 4 L14 -4"/>` : pose === "sit" ? `<path d="M0 22 L14 22 L14 40 M0 22 L-2 40"/><path d="M0 6 L-12 16 M0 6 L12 14"/>` : `<path d="M-20 26 H24"/><path d="M-6 26 L-16 18"/>`;
  const body = pose === "rest" ? `<circle cx="-22" cy="16" r="9" fill="${c}"/><path d="M-14 22 H22" stroke-width="8"/>` : `<circle cy="-12" r="10" fill="${c}"/><path d="M0 -2 V22" stroke-width="7"/>`;
  return `<g transform="translate(${x},${y})" stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none">${body}${pose === "rest" ? "" : legs}${pose === "rest" ? legs : ""}</g>`;
};
const wave = (x, y, w, n, c = "#9fd3f7") => { let d = `M${x} ${y}`; const s = w / (n * 2); for (let i = 0; i < n * 2; i++) d += ` q${s / 2} ${i % 2 ? 9 : -9} ${s} 0`; return `<path d="${d}" stroke="${c}" stroke-width="2.4" fill="none" class="lvflow"/>`; };
const legend = (T) => `${o2(20, 206, 4)}${tx(30, 210, "O₂", "lb sm", "start")}${co2(64, 206, 3.4)}${tx(76, 210, "CO₂", "lb sm", "start")}`;

export const LVCSS = `
.lvg .lvflow{stroke-dasharray:6 6;animation:lvdash 1.6s linear infinite}
.lvg .lvdrift{animation:lvdrift 6s ease-in-out infinite alternate}
.lvg .lvdrift2{animation:lvdrift 7.5s ease-in-out infinite alternate-reverse}
.lvg .lvpulse{animation:lvpulse 1.8s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.lvg .lvbob{animation:lvbob 2.4s ease-in-out infinite;transform-box:fill-box}
.lvg .lvdn{animation:lvdn 3.2s ease-in-out infinite}.lvg .lvup{animation:lvup 3.2s ease-in-out infinite}
.lvg .lvbreath{animation:lvbr 4s ease-in-out infinite;transform-box:fill-box;transform-origin:center bottom}
@keyframes lvdash{to{stroke-dashoffset:-24}}@keyframes lvdrift{to{transform:translate(10px,-6px)}}@keyframes lvpulse{50%{transform:scale(1.12)}}
@keyframes lvbob{50%{transform:translateY(-4px)}}@keyframes lvdn{0%{transform:translateY(-14px);opacity:0}25%,75%{opacity:1}100%{transform:translateY(26px);opacity:0}}
@keyframes lvup{0%{transform:translateY(14px);opacity:0}25%,75%{opacity:1}100%{transform:translateY(-26px);opacity:0}}@keyframes lvbr{50%{transform:scale(1.06,1.08)}}
.rm .lvg *{animation:none!important}
.lvctl{display:flex;flex-wrap:wrap;gap:8px;margin:-4px 0 10px}.lvctl .btn{min-height:40px}
.lvctl label{display:grid;gap:2px;font-weight:700;font-size:13px;flex:1 1 140px}.lvctl input[type=range]{width:100%}
`;

// Each entry: (T, opts) => svg string. opts.step / opts.v etc. drive demonstrations.
const V = {
  activity: (t, o) => svg(`${tx(180, 22, t("Napasmu berubah sesuai kegiatan", "Your breathing changes with what you do"), "lb")}
    ${[["sit", t("duduk", "sitting"), 3], ["run", t("berlari", "running"), 7], ["rest", t("beristirahat", "resting"), 2]].map(([p, l, n], i) => `${card(14 + i * 114, 36, 104, 150, o.hl === i)}${person(66 + i * 114, 96, p)}${wave(30 + i * 114, 160, 72, n)}${tx(66 + i * 114, 200, l, "lb")}`).join("")}
    ${tx(180, 214, t("gelombang = napas", "waves = breaths"), "lb sm")}`, t("Kegiatan dan napas", "Activities and breathing")),
  gases: (t, o) => { const pts = []; let s = 7; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 30; i++) pts.push(n2(24 + r() * 230, 40 + r() * 150, 4.5)); for (let i = 0; i < 9; i++) pts.push(o2(24 + r() * 230, 40 + r() * 150, 4.5, "lvpulse"));
    for (let i = 0; i < 2; i++) pts.push(co2(30 + r() * 220, 50 + r() * 140, 3.6));
    return svg(`<g class="lvdrift">${pts.slice(0, 20).join("")}</g><g class="lvdrift2">${pts.slice(20).join("")}</g>
    <rect x="262" y="40" width="90" height="118" rx="10" fill="#1d2b3c"/>${n2(284, 62)}${tx(298, 66, t("nitrogen", "nitrogen"), "lb sm", "start")}${o2(284, 90)}${tx(298, 94, t("oksigen", "oxygen"), "lb sm", "start")}${co2(286, 118, 4)}${tx(298, 122, "CO₂", "lb sm", "start")}
    ${tx(309, 146, t("+ gas lain", "+ other gases"), "lb sm")}
    ${tx(140, 20, t("Udara = campuran gas (tidak terlihat)", "Air = a mix of gases (invisible)"), "lb")}${tx(180, 212, t("Warna hanya kode gambar · tidak berskala", "Colours are picture codes · not to scale"), "lb sm")}`, t("Udara campuran gas", "Air is a gas mixture")); },
  nose: (t, o) => svg(`<path d="M40 150 Q30 110 60 70 Q90 30 150 34 L300 40 Q330 60 330 110 L330 170 L110 176 Q70 178 40 150Z" fill="url(#lvTis)"/>
    <path d="M70 148 Q70 100 110 80 L300 70 L300 150 L120 156 Q90 158 70 148Z" fill="#1a0b10"/>
    ${[96, 128, 160].map((y, i) => `<path d="M140 ${y} Q210 ${y - 12} 290 ${y - 4} Q220 ${y + 8} 150 ${y + 8}Z" fill="#d86a7c" opacity=".9"/>`).join("")}
    ${o.step === 1 ? `<g>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${150 + i * 24} 100 v34" stroke="#e2404f" stroke-width="2.4"/>`).join("")}</g>
      <g transform="translate(190,190)"><circle r="11" fill="#FAC172"/>${tx(18, 4, t("hangat", "warm"), "lb", "start")}</g><g transform="translate(270,190)"><path d="M0 -12 Q9 0 0 10 Q-9 0 0 -12Z" fill="#9fd3f7"/>${tx(14, 4, t("lembap", "moist"), "lb", "start")}</g>
      ${tx(150, 92, t("pembuluh darah dekat permukaan", "blood vessels near the surface"), "lb sm", "start")}`
    : `${Array.from({ length: 9 }, (_, i) => `<path d="M${74 + i * 5} ${150 - i * 4} l10 -12" stroke="#3b2a22" stroke-width="2"/>`).join("")}
      <path d="M100 150 Q190 150 300 146" stroke="#e8e0a8" stroke-width="6" opacity=".8"/>
      ${[[30, 120], [40, 140], [50, 100], [88, 128], [96, 142]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i < 3 ? 4 : 3.4}" fill="#a58c62" class="${i < 3 ? "lvdrift" : ""}"/>`).join("")}
      ${ar("M14 108 Q60 104 120 112", O2C, 3, "lvflow")}
      ${tx(66, 196, t("rambut halus", "fine hairs"), "lb", "start")}${tx(206, 196, t("lendir menangkap debu", "mucus traps dust"), "lb gold", "start")}`}
    ${tx(180, 22, t("Rongga hidung · potongan samping", "Nasal cavity · side cut"), "lb sm")}${tx(300, 62, t("konka", "conchae"), "lb sm", "end")}`, t("Rongga hidung", "Nasal cavity")),
  trachea: (t, o) => svg(`<rect x="120" y="30" width="120" height="166" rx="18" fill="url(#lvWall)"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M124 ${44 + i * 17} Q180 ${52 + i * 17} 236 ${44 + i * 17}" stroke="url(#lvCart)" stroke-width="8" fill="none"/>`).join("")}
    <rect x="150" y="30" width="60" height="166" fill="#2a0c14" opacity=".55"/>${ar("M180 196 V40", O2C, 3.5, "lvflow")}
    ${o.rings ? `<g transform="translate(62,150)"><path d="M-30 18 A34 34 0 1 1 30 18" stroke="url(#lvCart)" stroke-width="12" fill="none"/><path d="M-30 18 Q0 30 30 18" stroke="#c24256" stroke-width="6" fill="none"/>${tx(0, 54, t("cincin C", "C-ring"), "lb gold")}</g>` : ""}
    ${tx(250, 70, t("tulang rawan", "cartilage"), "lb gold", "start")}${tx(250, 120, t("tabung tetap", "tube stays"), "lb", "start")}${tx(250, 136, t("terbuka", "open"), "lb", "start")}
    ${tx(180, 214, t("Trakea (batang tenggorok) · ilustratif", "Trachea (windpipe) · illustrative"), "lb sm")}`, t("Trakea", "Trachea")),
  alveoli: (t, o) => { const g = [[200, 80], [226, 104], [196, 124], [228, 140], [256, 90], [258, 124], [176, 100], [214, 162], [248, 162]];
    return svg(`${ar("M40 40 Q120 60 170 100", O2C, 3, "lvflow")}<path d="M30 30 Q110 54 176 100" stroke="url(#lvWall)" stroke-width="14" fill="none" opacity=".6"/>
    ${g.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="#f6c6cf" opacity=".92" stroke="#e08898"/>`).join("")}
    <g stroke="${BLOOD}" stroke-width="2.2" fill="none" opacity=".9">${g.map(([x, y], i) => `<path d="M${x - 22} ${y + 6} q12 ${i % 2 ? 10 : -12} 24 0 t22 0"/>`).join("")}</g>
    ${o.step ? `${o2(150, 150, 5, "lvdn")}${o2(270, 60, 5, "lvdn")}${tx(300, 196, t("O₂ ke darah", "O₂ into blood"), "lb cyan", "end")}` : ""}
    ${tx(92, 120, t("bronkiolus", "bronchiole"), "lb", "end")}${tx(300, 30, t("kantong udara (alveolus)", "air sacs (alveoli)"), "lb", "end")}${tx(70, 196, t("kapiler darah", "blood capillaries"), "lb", "start")}`, t("Alveolus dan kapiler", "Alveoli and capillaries")); },
  bloodTrip: (t, o) => svg(`<path d="M180 30 a16 16 0 1 1 0.1 0 M180 62 V140 M180 80 L140 120 M180 80 L220 120 M180 140 L156 200 M180 140 L204 200" stroke="#5c7088" stroke-width="16" stroke-linecap="round" fill="none"/>
    <path d="M166 82 q-14 12 -10 30 q14 6 22 -6 Z M194 82 q14 12 10 30 q-14 6 -22 -6Z" fill="#e88a9a" opacity=".85"/>
    <path d="M180 100 c-10 -12 -22 0 0 14 c22 -14 10 -26 0 -14Z" fill="${BLOOD}" class="lvpulse"/>
    <path d="M176 92 Q120 70 180 30 M184 108 Q240 120 210 118 L220 120 M180 112 Q190 170 204 200 M180 112 Q170 170 156 200" stroke="${BLOOD}" stroke-width="3" fill="none" class="lvflow"/>
    ${o.step ? [[180, 24], [138, 122], [222, 122], [156, 196], [204, 196]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#FAC172" stroke-width="2.5" class="lvpulse"/>`).join("") : `${rbc(112, 70, 16, 7)}${o2(112, 58, 4)}${tx(112, 92, t("sel darah merah", "red blood cell"), "lb sm")}`}
    ${tx(232, 98, t("jantung memompa", "heart pumps"), "lb", "start")}${tx(350, 30, o.step ? t("otak · otot · semua sel", "brain · muscles · all cells") : t("paru-paru → jantung", "lungs → heart"), "lb gold", "end")}
    ${tx(180, 214, t("Darah membawa oksigen ke seluruh tubuh", "Blood carries oxygen around the body"), "lb sm")}`, t("Perjalanan darah", "Blood's journey")),
  exchange: (t, o) => ((o = { ...o, step: o.step ?? 0 }), svg(`<rect x="0" y="40" width="360" height="70" fill="#1f3148"/><rect x="0" y="110" width="360" height="10" fill="#f2b9c4"/><rect x="0" y="120" width="360" height="72" fill="#5a0a18"/>
    ${rbc(80, 160)}${rbc(200, 168)}${rbc(300, 156)}
    ${o.step >= 0 ? `${ar("M90 62 V150", O2C, 4)}${o2(90, 54, 6, o.step === 0 ? "lvdn" : "")}${tx(102, 92, t("O₂ → darah", "O₂ → blood"), "lb cyan", "start")}` : ""}
    ${o.step >= 1 ? `${ar("M290 160 V62", CO2C, 4)}${co2(290, 170, 5, "lvup")}${tx(278, 150, t("CO₂ → kantong udara", "CO₂ → air sac"), "lb", "end")}` : ""}
    ${o.step >= 2 ? `${ar("M330 100 V44 Q330 24 300 24 H220", CO2C, 3, "lvflow")}${tx(210, 28, t("keluar saat embuskan napas", "leaves when you breathe out"), "lb gold", "end")}` : ""}
    ${tx(16, 58, t("udara di alveolus", "air in the alveolus"), "lb sm", "start")}${tx(16, 210, t("darah di kapiler", "blood in the capillary"), "lb sm", "start")}
    ${tx(350, 210, t("dinding sangat tipis", "very thin wall"), "lb gold", "end")}`, t("Pertukaran gas", "Gas exchange"))),
  health: (t, o) => svg(`${[0, 1, 2].map((i) => card(12 + i * 114, 30, 108, 160, o.hl === i)).join("")}
    <g transform="translate(66,100)"><rect x="-34" y="-4" width="40" height="7" rx="3" fill="#eee"/><rect x="6" y="-4" width="8" height="7" fill="#e59a4b"/>
      <path d="M14 -6 q6 -12 0 -22 q-6 -10 2 -20" stroke="#99a3ad" stroke-width="5" fill="none" class="lvdrift"/>${ar("M-30 40 H30", "#7EC88A", 3)}${tx(0, 64, t("pindah ke udara bersih", "move to clean air"), "lb sm")}</g>
    <g transform="translate(180,100)"><path d="M-22 10 q0 -30 14 -30 q6 0 6 10 v-16 q0 -6 6 -6 q6 0 6 6 v14 q12 -4 12 14 q0 22 -22 26 q-22 0 -22 -18z" fill="#ffd6b8"/>${[-20, 0, 20].map((x) => `<path d="M${x} -40 q5 8 0 14 q-5 -6 0 -14z" fill="#9fd3f7" class="lvbob"/>`).join("")}${tx(0, 64, t("cuci tangan", "wash hands"), "lb sm")}</g>
    ${person(294, 92, "run")}${tx(294, 164, t("bergerak aktif", "stay active"), "lb sm")}
    ${tx(180, 20, t("Menjaga paru-paru", "Looking after your lungs"), "lb")}${tx(180, 210, t("Asap rokok & udara kotor dapat mengganggu saluran napas", "Smoke & dirty air can irritate the airways"), "lb sm")}`, t("Kebiasaan sehat", "Healthy habits")),
  pie: (t) => { const arc = (a0, a1, r = 70) => { const p = (a) => [180 - 60 + r * Math.cos(a), 116 + r * Math.sin(a)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M120 116 L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}Z`; };
    const A = (f) => -Math.PI / 2 + f * Math.PI * 2;
    return svg(`<path d="${arc(A(0), A(0.78))}" fill="#9aa8b8"/><path d="${arc(A(0.78), A(0.99))}" fill="${O2C}"/><path d="${arc(A(0.99), A(1))}" fill="#FAC172"/>
    ${tx(240, 80, t("nitrogen ± 78%", "nitrogen ≈ 78%"), "lb", "start")}${tx(240, 110, t("oksigen ± 21%", "oxygen ≈ 21%"), "lb cyan", "start")}${tx(240, 140, t("gas lain ± 1%", "other gases ≈ 1%"), "lb gold", "start")}
    ${tx(240, 160, t("(termasuk sedikit CO₂)", "(including a little CO₂)"), "lb sm", "start")}
    ${tx(180, 22, t("Udara kering · angka kira-kira", "Dry air · approximate values"), "lb")}${tx(180, 210, t("Tidak perlu dihafal", "No need to memorise"), "lb sm")}`, t("Komposisi udara", "Air composition")); },
  processes: (t, o) => svg(`${[[t("Ventilasi", "Ventilation"), t("udara masuk–keluar paru", "air in & out of lungs")], [t("Pertukaran gas", "Gas exchange"), t("alveolus ⇄ darah", "alveoli ⇄ blood")], [t("Transportasi", "Transport"), t("darah ⇄ sel tubuh", "blood ⇄ body cells")]].map(([a, b], i) => `${card(10 + i * 118, 40, 104, 140, o.hl === i || o.hl === undefined)}${tx(62 + i * 118, 64, a, "lb gold")}${tx(62 + i * 118, 168, b, "lb sm")}${i < 2 ? ar(`M${116 + i * 118} 110 h10`, "#FAC172", 3) : ""}`).join("")}
    <g transform="translate(62,112)"><path d="M-22 26 C-38 -6 -10 -24 -4 -8 V28Z M22 26 C38 -6 10 -24 4 -8 V28Z" fill="url(#lvTis)" class="lvbreath"/>${ar("M0 -40 V-12", O2C, 3, "lvflow")}</g>
    <g transform="translate(180,112)"><circle r="22" fill="#f6c6cf"/><path d="M-30 26 q30 -14 60 0" stroke="${BLOOD}" stroke-width="6" fill="none"/>${o2(-6, -4, 4, "lvdn")}${co2(10, 22, 3, "lvup")}</g>
    <g transform="translate(298,112)">${rbc(-10, -10, 16, 7)}${o2(-10, -20, 3.6)}<rect x="6" y="6" width="30" height="24" rx="8" fill="#d9a0aa"/>${ar("M-6 0 L8 12", "#FAC172", 2.4)}</g>
    ${tx(180, 22, t("Tiga proses sistem pernapasan", "Three processes of the respiratory system"), "lb")}`, t("Tiga proses", "Three processes")),
  levels: (t, o) => svg(`${[t("sel", "cell"), t("jaringan", "tissue"), t("organ", "organ"), t("sistem", "system")].map((l, i) => `${card(8 + i * 88, 46, 80, 130, o.hl === i)}${tx(48 + i * 88, 166, l, "lb gold")}${i < 3 ? ar(`M${90 + i * 88} 112 h4`, "#FAC172", 2.4) : ""}`).join("")}
    <g transform="translate(48,106)"><rect x="-16" y="-14" width="32" height="40" rx="6" fill="#f0b8c2"/><circle cy="6" r="7" fill="#8a3a5a"/>${[-10, -4, 2, 8].map((x) => `<path d="M${x} -14 q2 -10 0 -16" stroke="#ffd" stroke-width="1.6" class="cil"/>`).join("")}</g>
    <g transform="translate(136,106)">${[-24, -12, 0, 12].map((x) => `<rect x="${x}" y="-10" width="11" height="34" rx="3" fill="#f0b8c2"/>`).join("")}<rect x="-26" y="-18" width="52" height="7" rx="3" fill="#e8e0a8"/></g>
    <g transform="translate(224,104)"><rect x="-14" y="-36" width="28" height="68" rx="8" fill="url(#lvWall)"/>${[-28, -16, -4, 8, 20].map((y) => `<path d="M-14 ${y} q14 5 28 0" stroke="url(#lvCart)" stroke-width="4" fill="none"/>`).join("")}</g>
    <g transform="translate(312,104)"><path d="M0 -40 V-12 M0 -12 L-12 0 M0 -12 L12 0" stroke="url(#lvWall)" stroke-width="6" fill="none"/><path d="M-6 0 C-30 -10 -30 34 -6 34Z M6 0 C30 -10 30 34 6 34Z" fill="url(#lvTis)"/></g>
    ${tx(180, 24, t("Tingkat organisasi kehidupan", "Levels of organisation"), "lb")}${tx(180, 204, t("sel bersilia → epitel → trakea → sistem pernapasan", "ciliated cell → epithelium → trachea → respiratory system"), "lb sm")}`, t("Tingkat organisasi", "Levels of organisation")),
  rate: (t, o) => { const rows = o.pulse ? [[t("istirahat", "rest"), 16, 74], [t("setelah aktivitas", "after activity"), 27, 115], ...(o.rec ? [[t("pemulihan", "recovery"), 19, 85]] : [])] : [[t("istirahat", "rest"), 16], [t("setelah aktivitas", "after activity"), 27]];
    const bw = o.pulse ? 26 : 46, x0 = 70;
    return svg(`<path d="M50 176 H340 M50 176 V40" stroke="#6b7f96" stroke-width="1.5"/>
    ${rows.map((r, i) => { const x = x0 + i * (o.pulse ? 92 : 120); return `<rect x="${x}" y="${176 - r[1] * 4.4}" width="${bw}" height="${r[1] * 4.4}" rx="5" fill="${O2C}"/>${tx(x + bw / 2, 170 - r[1] * 4.4, r[1], "lb")}${o.pulse ? `<rect x="${x + bw + 4}" y="${176 - r[2] * 1.1}" width="${bw}" height="${r[2] * 1.1}" rx="5" fill="${BLOOD}"/>${tx(x + bw * 1.5 + 4, 170 - r[2] * 1.1, r[2], "lb")}` : ""}${tx(x + (o.pulse ? bw + 2 : bw / 2), 194, r[0], "lb sm")}`; }).join("")}
    <rect x="236" y="34" width="10" height="10" fill="${O2C}"/>${tx(250, 43, t("napas/menit", "breaths/min"), "lb sm", "start")}${o.pulse ? `<rect x="236" y="50" width="10" height="10" fill="${BLOOD}"/>${tx(250, 59, t("denyut/menit", "beats/min"), "lb sm", "start")}` : ""}
    ${tx(180, 22, t("Data contoh (rekaan) · satuan per menit", "Example data (made up) · per minute"), "lb")}${tx(180, 212, t("Ilustratif, bukan hasil pengukuranmu", "Illustrative, not your measurement"), "lb sm")}`, t("Grafik frekuensi", "Rate chart")); },
  disorders: (t, o) => { const P = [[t("asma", "asthma"), t("menyempit", "narrowed")], [t("bronkitis", "bronchitis"), t("meradang", "inflamed")], [t("pneumonia", "pneumonia"), t("berisi cairan", "fluid-filled")], [t("emfisema", "emphysema"), t("sekat rusak", "walls damaged")]].slice(0, o.n || 4);
    const w = 344 / P.length;
    return svg(`${P.map(([a, b], i) => { const cx = 8 + i * w + w / 2; const pic = i === 0 ? `<circle r="26" fill="url(#lvTis)"/><circle r="8" fill="#120509"/>` : i === 1 ? `<circle r="26" fill="url(#lvTis)"/><circle r="15" fill="#120509"/><circle r="15" fill="#e8e0a8" opacity=".55"/>` : i === 2 ? `${[[-12, -8], [12, -8], [0, 12]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="13" fill="#f6c6cf"/><path d="M${x - 11} ${y + 4} a12 12 0 0 0 22 0Z" fill="#7fb2e0" opacity="${k < 2 ? 0.9 : 0.4}"/>`).join("")}` : `<circle cx="-6" r="24" fill="#f6c6cf"/><circle cx="16" cy="-6" r="12" fill="#f6c6cf"/><path d="M-20 -6 q10 6 0 14" stroke="#c24256" stroke-width="2" fill="none"/>`;
      return `${card(8 + i * w, 40, w - 8, 140, false)}<g transform="translate(${cx - 4},100)">${pic}</g>${tx(cx - 4, 62, a, "lb gold")}${tx(cx - 4, 160, b, "lb sm")}`; }).join("")}
    ${tx(180, 24, t("Contoh gangguan: struktur → fungsi", "Example disorders: structure → function"), "lb")}${tx(180, 210, t("Ilustrasi sederhana · bukan alat diagnosis", "Simple illustration · not for diagnosis"), "lb sm")}`, t("Gangguan pernapasan", "Respiratory disorders")); },
  pp: (t, o) => svg(`<rect x="20" y="44" width="320" height="104" rx="10" fill="#1d2b3c"/>
    ${tx(110, 66, t("lokasi", "location"), "lb sm")}${tx(232, 66, "PO₂", "lb cyan")}${tx(296, 66, "PCO₂", "lb")}
    <path d="M30 74 H330" stroke="#3a4f66"/>${tx(36, 98, t("udara alveolus", "alveolar air"), "lb", "start")}${tx(232, 98, "≈ 100", o.col === "co2" ? "lb sm" : "lb cyan")}${tx(296, 98, "≈ 40", o.col === "o2" ? "lb sm" : "lb")}
    ${tx(36, 130, t("darah masuk kapiler paru", "blood entering lung capillary"), "lb", "start")}${tx(232, 130, "≈ 40", o.col === "co2" ? "lb sm" : "lb cyan")}${tx(296, 130, "≈ 45", o.col === "o2" ? "lb sm" : "lb")}
    ${o.col !== "co2" ? `${ar("M202 88 V128", O2C, 3)}${tx(196, 176, t("O₂: alveolus → darah", "O₂: alveoli → blood"), "lb cyan", "end")}` : ""}
    ${o.col !== "o2" ? `${ar("M324 132 V92", CO2C, 3)}${tx(206, 176, t("CO₂: darah → alveolus", "CO₂: blood → alveoli"), "lb", "start")}` : ""}
    ${tx(180, 24, t("Tekanan parsial (mmHg) · nilai khas saat istirahat", "Partial pressure (mmHg) · typical resting values"), "lb")}${tx(180, 204, t("Nilai disederhanakan dan bisa berbeda", "Simplified values; they can vary"), "lb sm")}`, t("Tabel tekanan parsial", "Partial pressure table")),
  mix: (t, o) => { const g = [["N₂", 0.78, "#9aa8b8"], ["O₂", 0.21, O2C], [t("lain", "other"), 0.01, "#FAC172"]];
    return svg(`<rect x="24" y="40" width="150" height="150" rx="12" fill="#1d2b3c" stroke="#3a4f66"/>${Array.from({ length: 22 }, (_, i) => i % 5 === 0 ? o2(40 + (i * 37) % 120, 60 + (i * 53) % 116, 4.5) : n2(40 + (i * 37) % 120, 60 + (i * 53) % 116, 4.5)).join("")}
    ${tx(99, 210, o.step ? t("panah terpisah per gas", "separate arrow per gas") : t("tekanan total = jumlah semua gas", "total pressure = all gases together"), "lb sm")}
    ${g.map(([n, f, c], i) => `<rect x="200" y="${54 + i * 34}" width="${Math.max(f * 140, 4)}" height="20" rx="5" fill="${c}"/>`).join("")}
    ${g.map(([n, f], i) => tx(204 + Math.max(f * 140, 4) + 4, 69 + i * 34, `${n} ${Math.round(f * 100)}%`, "lb", "start")).join("")}
    ${o.step ? `${ar("M200 170 H330", O2C, 3)}${tx(196, 160, t("O₂ mengikuti beda PO₂", "O₂ follows its PO₂ difference"), "lb sm", "start")}` : `${ar("M200 170 H330", "#cfd8e3", 3)}${tx(196, 160, t("aliran udara: beda tekanan total", "airflow: total pressure difference"), "lb sm", "start")}`}
    ${tx(180, 24, t("Tekanan total vs tekanan parsial", "Total vs partial pressure"), "lb")}`, t("Campuran gas", "Gas mixture")); },
  histo: (t, o) => svg(`<rect x="0" y="150" width="360" height="70" fill="url(#lvCart)"/>${tx(16, 206, t("tulang rawan", "cartilage"), "lb", "start").replace('class="lb"', 'class="lb" style="fill:#5a4630"')}
    <rect x="0" y="80" width="360" height="70" fill="#f0b8c2"/>${Array.from({ length: 18 }, (_, i) => `<path d="M${i * 20} 80 V150" stroke="#d08a98" stroke-width="1"/><circle cx="${i * 20 + 10}" cy="124" r="5" fill="#8a3a5a"/>`).join("")}
    ${[3, 9, 14].map((i) => `<ellipse cx="${i * 20 + 10}" cy="104" rx="8" ry="16" fill="#fff8e8" stroke="#d4c08a"/>`).join("")}
    ${Array.from({ length: 34 }, (_, i) => `<path d="M${6 + i * 10.5} 80 q3 -12 ${-1 + (i % 3)} -22" stroke="#ffc7cf" stroke-width="1.8" fill="none" class="cil" style="animation-delay:${i * 0.04}s"/>`).join("")}
    <rect x="0" y="40" width="360" height="14" rx="7" fill="#e8e0a8" opacity=".8"/>${ar("M300 47 H200", "#FAC172", 2.6, "lvflow")}
    ${tx(16, 34, t("lendir bergerak ke faring", "mucus moves toward the pharynx"), "lb gold", "start")}${tx(350, 76, t("silia", "cilia"), "lb", "end")}
    ${tx(70, 146, t("sel goblet (lendir)", "goblet cell (mucus)"), "lb sm", "middle").replace('class="lb sm"', 'class="lb sm" style="fill:#5a1a28"')}
    ${tx(180, 18, t("Dinding trakea · histologi sederhana", "Tracheal wall · simple histology"), "lb sm")}`, t("Histologi trakea", "Tracheal histology")),
  layers: (t, o) => { const L = [[t("udara alveolus", "alveolar air"), "#1f3148", 28], [t("cairan + surfaktan", "fluid + surfactant"), "#e8e0a8", 20], [t("sel alveolar tipe I", "type I alveolar cell"), "#f2b9c4", 20], [t("ruang interstisial", "interstitial space"), "#d9a0aa", 18], [t("endotel kapiler", "capillary endothelium"), "#d8566c", 20], [t("plasma + eritrosit", "plasma + red cells"), "#5a0a18", 72]];
    let y = 36; return svg(`${L.map(([n, c, h], i) => { const r = `<rect x="0" y="${y}" width="360" height="${h}" fill="${c}"/>${tx(352, y + Math.min(h, 20) - 5, n, "lb", "end").replace('class="lb"', i >= 1 && i <= 3 ? 'class="lb" style="fill:#3d2530"' : 'class="lb"')}`; y += h; return r; }).join("")}
    ${rbc(70, 180)}${rbc(170, 186)}${o.step ? `<g transform="translate(26,52)"><circle r="10" fill="#f5d3b5" stroke="#c99b78"/>${tx(16, 4, t("sel tipe II → surfaktan", "type II cell → surfactant"), "lb sm", "start")}</g>` : ""}
    ${tx(180, 24, t("Membran respirasi · tebal berlebihan agar terlihat", "Respiratory membrane · thickness exaggerated"), "lb")}`, t("Lapisan membran", "Membrane layers")); },
  diffusion: (t, o) => { const A = o.A ?? 1, T_ = o.T ?? 1, P = o.P ?? 1, J = (A * P) / T_; const h = 10 * T_;
    return svg(`<rect x="20" y="36" width="${200 * Math.min(A, 1.5) / 1.5}" height="${86 - h}" fill="#1f3148"/><rect x="20" y="${122 - h}" width="${200 * Math.min(A, 1.5) / 1.5}" height="${h}" fill="#f2b9c4"/><rect x="20" y="122" width="${200 * Math.min(A, 1.5) / 1.5}" height="60" fill="#5a0a18"/>
    ${P > 0 ? Array.from({ length: Math.max(1, Math.round(3 * A * P)) }, (_, i) => o2(40 + i * 26 % 170, 62, 4.5, "lvdn")).join("") : Array.from({ length: 4 }, (_, i) => o2(40 + i * 40, i % 2 ? 70 : 150, 4.5, i % 2 ? "lvdn" : "lvup")).join("")}
    <rect x="250" y="${180 - Math.min(J, 2.5) * 50}" width="36" height="${Math.min(J, 2.5) * 50}" rx="5" fill="${O2C}"/><rect x="296" y="130" width="36" height="50" rx="5" fill="#3a4f66"/>
    ${tx(268, 196, "J", "lb")}${tx(314, 196, "J₀", "lb sm")}${tx(268, 170 - Math.min(J, 2.5) * 50, "×" + (Math.round(J * 100) / 100).toString().replace(".", t(",", ".")), "lb cyan")}
    ${tx(20, 30, `A ×${A} · ${t("tebal", "thick")} ×${T_} · ΔP ×${P}`.replace(/\./g, t(",", ".")), "lb", "start")}
    ${tx(180, 212, P === 0 ? t("Gradien nol: molekul tetap bergerak acak, perpindahan netto nol", "Zero gradient: molecules still move randomly, net transfer is zero") : t("Model relatif · ubah satu faktor, yang lain tetap", "Relative model · change one factor, keep the others"), "lb sm")}`, t("Faktor difusi", "Diffusion factors")); },
  hbcap: (t, o) => { const cap = o.cap ?? 1, sat = o.sat ?? 1, n = Math.min(3, Math.max(1, Math.round(cap * 2))), per = Math.round(4 * sat); // PDF table: capacity sets icon count, saturation sets filled sites per icon
    return svg(`${Array.from({ length: n }, (_, k) => { const cx = 180 + (k - (n - 1) / 2) * (n === 3 ? 110 : 140); return `<g transform="translate(${cx},104) scale(${n === 3 ? 0.9 : 1})"><circle r="44" fill="#3a0610" stroke="#ffb3c2"/>${[[-18, -18], [18, -18], [-18, 18], [18, 18]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="14" fill="#5a0a18" stroke="#ffb3c2" stroke-width="1.2"/>${i < per ? o2(x, y, 5) : ""}`).join("")}</g>`; }).join("")}
    ${tx(180, 24, t("Hb ilustratif: tiap ikon 4 situs", "Illustrative Hb: each icon has 4 sites"), "lb")}
    ${tx(20, 176, `${t("kapasitas", "capacity")} ${String(cap).replace(".", t(",", "."))} · ${t("saturasi", "saturation")} ${Math.round(sat * 100)}%`, "lb", "start")}
    ${tx(20, 200, `${t("O₂ terikat relatif", "relative bound O₂")} = ${String(cap).replace(".", t(",", "."))} × ${String(sat).replace(".", t(",", "."))} = ${String(Math.round(cap * sat * 100) / 100).replace(".", t(",", "."))}`, "lb cyan", "start")}${tx(340, 200, t("ikon = kapasitas · situs terisi = saturasi", "icons = capacity · filled sites = saturation"), "lb sm", "end")}`, t("Kapasitas dan saturasi Hb", "Hb capacity and saturation")); },
  co2t: (t, o) => svg(`${[[t("larut di plasma", "dissolved in plasma"), 0], [t("terikat protein (Hb)", "bound to protein (Hb)"), 1], [t("bikarbonat HCO₃⁻", "bicarbonate HCO₃⁻"), 2]].map(([l, i]) => `${card(10 + i * 116, 40, 108, 96, o.hl === i)}${tx(64 + i * 116, 124, l, "lb sm")}`).join("")}
    ${co2(64, 86, 6)}<g>${rbc(180, 88, 26, 11)}${co2(180, 72, 4)}</g>${co2(276, 80, 4)}${tx(298, 102, "→ HCO₃⁻", "lb gold")}
    ${o.step ? `<rect x="10" y="150" width="340" height="40" rx="10" fill="#1d2b3c"/>${tx(180, 176, "CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻", "lb gold")}${tx(180, 208, t("reaksi reversibel: berbalik di paru, CO₂ keluar", "reversible: it runs backward in the lungs and CO₂ leaves"), "lb sm")}` : tx(180, 176, t("Tiga cara darah mengangkut CO₂ · tanpa persentase wajib", "Three ways blood carries CO₂ · no percentages needed"), "lb sm")}
    ${tx(180, 24, t("Transportasi CO₂", "CO₂ transport"), "lb")}`, t("Transportasi CO₂", "CO₂ transport")),
  circuit: (t, o) => svg(`<rect x="146" y="92" width="34" height="34" rx="8" fill="#a83a4c"/><rect x="146" y="128" width="34" height="40" rx="8" fill="#a83a4c"/><rect x="182" y="92" width="34" height="34" rx="8" fill="${BLOOD}"/><rect x="182" y="128" width="34" height="40" rx="8" fill="${BLOOD}"/>
    ${tx(163, 113, t("AKa", "RA"), "lb sm")}${tx(163, 152, t("BKa", "RV"), "lb sm")}${tx(199, 113, t("AKi", "LA"), "lb sm")}${tx(199, 152, t("BKi", "LV"), "lb sm")}
    <ellipse cx="180" cy="38" rx="70" ry="18" fill="#f6c6cf" opacity=".8"/>${tx(180, 42, t("kapiler paru", "lung capillaries"), "lb", "middle").replace('class="lb"', 'class="lb" style="fill:#5a1a28"')}
    <ellipse cx="180" cy="200" rx="80" ry="14" fill="#d9a0aa" opacity=".8"/>${tx(180, 204, t("kapiler jaringan", "tissue capillaries"), "lb", "middle").replace('class="lb"', 'class="lb" style="fill:#5a1a28"')}
    ${o.step ? `${ar("M200 56 Q250 70 200 100", BLOOD, 3, "lvflow")}${ar("M216 160 Q300 170 250 196", BLOOD, 3, "lvflow")}${ar("M110 196 Q40 160 146 108", "#8a3a4c", 3, "lvflow")}${tx(300, 80, t("vena pulmonalis", "pulmonary veins"), "lb sm")}${tx(312, 176, t("arteri sistemik", "systemic arteries"), "lb sm")}${tx(70, 136, t("vena → jantung kanan", "veins → right heart"), "lb sm")}`
      : `${ar("M150 160 Q90 120 150 56", "#8a3a4c", 3, "lvflow")}${tx(62, 96, t("arteri pulmonalis", "pulmonary artery"), "lb sm")}`}
    ${tx(180, 82, o.step ? t("kiri → seluruh tubuh", "left → whole body") : t("jantung kanan → paru", "right heart → lungs"), "lb gold")}`, t("Rute sirkulasi", "Circulation route")),
  regulate: (t, o) => svg(`<path d="M90 120 C40 120 40 40 110 36 C150 20 200 30 210 70 C230 80 220 120 190 120 Z" fill="#e6b8c4"/><path d="M150 112 q6 30 0 56" stroke="#c9879a" stroke-width="16" stroke-linecap="round"/>
    <circle cx="152" cy="128" r="10" fill="#FAC172" class="lvpulse"/>${tx(130, 132, t("batang otak", "brainstem"), "lb", "end")}
    <circle cx="200" cy="150" r="7" fill="${CO2C}" class="lvpulse"/>${tx(212, 154, t("kemoreseptor", "chemoreceptors"), "lb", "start")}
    ${ar("M160 168 Q180 196 250 200", "#FAC172", 3, "lvflow")}<path d="M250 206 Q300 180 350 206" stroke="#FAC172" stroke-width="5" fill="none"/>${tx(300, 176, t("diafragma", "diaphragm"), "lb gold")}
    ${o.step ? `${tx(352, 40, t("otot aktif → CO₂ ↑", "active muscles → CO₂ ↑"), "lb", "end")}${tx(352, 62, t("→ napas & denyut ↑", "→ breathing & pulse ↑"), "lb gold", "end")}${tx(352, 84, t("bukan satu sebab tunggal", "not a single cause"), "lb sm", "end")}` : tx(228, 50, t("mengatur ritme napas", "sets breathing rhythm"), "lb", "start")}
    ${tx(180, 22, t("Pengaturan pernapasan · skematis", "Control of breathing · schematic"), "lb sm")}`, t("Pengaturan napas", "Breathing control")),
  spiro: (t, o) => { let d = "M30 120"; for (let i = 0; i < 3; i++) d += " q12 -22 24 0 q12 22 0 0"; d = "M30 120 q12 -22 24 0 q12 22 24 0 q12 -22 24 0" + (o.step ? " q18 -80 36 -10 q18 90 36 30 q14 -20 28 -10" : " q12 22 24 0 q12 -22 24 0");
    return svg(`<path d="M24 190 H340 M24 190 V34" stroke="#6b7f96" stroke-width="1.5"/><path d="${d}" stroke="${O2C}" stroke-width="3" fill="none"/>
    ${tx(60, 150, t("volume tidal", "tidal volume"), "lb cyan")}${o.step ? `${tx(230, 40, t("inspirasi maksimal", "maximal inspiration"), "lb", "middle")}${tx(260, 186, t("ekspirasi maksimal", "maximal expiration"), "lb", "middle")}${tx(190, 208, t("volume residu tetap tersisa", "residual volume always remains"), "lb sm")}` : ""}
    ${tx(28, 30, t("volume", "volume"), "lb sm", "start")}${tx(338, 184, t("waktu", "time"), "lb sm", "end")}
    ${tx(200, 24, t("Spirogram sederhana · ilustratif", "Simple spirogram · illustrative"), "lb", "middle")}`, t("Spirogram", "Spirogram")); },
  cer: (t, o) => svg(`${[t("Klaim", "Claim"), t("Bukti", "Evidence"), t("Mekanisme", "Mechanism"), t("Batas", "Limitation")].map((l, i) => `${card(8 + i * 88, 60, 80, 96, o.hl === i)}${tx(48 + i * 88, 112, l, "lb gold")}${i < 3 ? ar(`M${90 + i * 88} 108 h4`, "#FAC172", 2.4) : ""}`).join("")}
    ${tx(180, 30, t("Menyusun kesimpulan dari data", "Building a conclusion from data"), "lb")}${tx(180, 190, t("Contoh batas: perlu volume tiap napas untuk volume per menit", "Example limit: tidal volume is needed for volume per minute"), "lb sm")}`, t("Klaim-bukti-mekanisme-batas", "Claim-evidence-mechanism-limit")),
  cycle: (t, o) => svg(`<g transform="translate(140,116)"><circle r="60" fill="none" stroke="#3a4f66" stroke-width="10"/><path d="M0 -60 A60 60 0 0 1 0 60" stroke="${O2C}" stroke-width="10" fill="none"/><path d="M0 60 A60 60 0 0 1 0 -60" stroke="${CO2C}" stroke-width="10" fill="none"/>${tx(76, 4, t("tarik", "in"), "lb cyan", "start")}${tx(-76, 4, t("embuskan", "out"), "lb", "end")}${tx(0, 4, t("1 siklus", "1 cycle"), "lb gold")}</g>
    ${tx(270, 80, t("frekuensi napas", "breathing rate"), "lb", "middle")}${tx(270, 104, t("= siklus per menit", "= cycles per minute"), "lb gold", "middle")}${o.step ? `${tx(270, 140, "16 → 27 /" + t("menit", "min"), "lb cyan", "middle")}${tx(270, 162, t("data contoh", "example data"), "lb sm", "middle")}` : ""}
    ${tx(180, 24, t("Satu siklus napas", "One breathing cycle"), "lb")}`, t("Siklus napas", "Breathing cycle")),
  resist: (t, o) => svg(o.step ? `<path d="M30 110 H90 M90 110 L130 70 H250 L290 110 M90 110 L130 150 H250 L290 110 M290 110 H340" stroke="url(#lvWall)" stroke-width="14" fill="none"/>${tx(190, 60, "R", "lb")}${tx(190, 176, "R", "lb")}${tx(190, 112, "R_total = R / 2", "lb gold")}${tx(180, 24, t("Dua cabang identik, paralel", "Two identical branches in parallel"), "lb")}`
    : `<rect x="40" y="50" width="280" height="40" rx="20" fill="url(#lvWall)"/><rect x="40" y="60" width="280" height="20" fill="#120509"/><rect x="40" y="130" width="280" height="30" rx="15" fill="url(#lvWall)"/><rect x="40" y="140" width="280" height="10" fill="#120509"/>
      ${tx(330, 74, "r₀", "lb", "start")}${tx(330, 150, "0,5 r₀".replace(",", t(",", ".")), "lb", "start")}${tx(180, 118, t("R ×16  ·  Q ×1/16 (ΔP sama)", "R ×16  ·  Q ×1/16 (same ΔP)"), "lb gold")}${tx(180, 24, t("Model Poiseuille: tabung kaku, aliran laminar", "Poiseuille model: rigid tube, laminar flow"), "lb")}${tx(180, 204, t("Model ideal · bukan alat diagnosis", "Ideal model · not for diagnosis"), "lb sm")}`, t("Model resistansi", "Resistance model")),
  cellE: (t, o) => svg(`<ellipse cx="180" cy="116" rx="130" ry="70" fill="#e9a6b0"/><ellipse cx="150" cy="112" rx="22" ry="14" fill="#c46a7c"/>
    ${[[220, 90], [240, 140], [120, 150]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="10" fill="#d0574f"/><path d="M${x - 16} ${y} q6 -6 10 0 t10 0 t10 0" stroke="#f6c0a0" stroke-width="1.6" fill="none"/>`).join("")}
    ${o2(28, 112, 6, "lvbob")}${ar("M42 112 H68", O2C, 3)}${tx(36, 88, t("O₂ masuk", "O₂ in"), "lb cyan")}
    ${ar("M300 140 H336", CO2C, 3)}${co2(318, 160, 4)}${tx(330, 186, t("CO₂ keluar", "CO₂ out"), "lb", "end")}
    ${tx(240, 70, t("energi (ATP)", "energy (ATP)"), "lb gold")}${tx(180, 24, o.muscle ? t("Sel otot aktif butuh lebih banyak energi", "Active muscle cells need more energy") : t("Sel memakai oksigen untuk melepaskan energi", "Cells use oxygen to release energy"), "lb")}
    ${tx(180, 210, t("mitokondria · ilustratif", "mitochondria · illustrative"), "lb sm")}`, t("Sel dan energi", "Cells and energy")),
};
V.narrow = (t, o) => { const pipe = (y, r, n, lab) => `<rect x="40" y="${y - r - 12}" width="250" height="${2 * r + 24}" rx="${r + 12}" fill="url(#lvTis)"/><rect x="40" y="${y - r}" width="250" height="${2 * r}" fill="#120509"/>
    ${Array.from({ length: 6 }, (_, i) => `<path d="M${70 + i * 38} ${y - r - 12} v${2 * r + 24}" stroke="#b04a5e" stroke-width="${r < 12 ? 6 : 3}" opacity=".8"/>`).join("")}
    ${o.run ? Array.from({ length: n }, (_, i) => `<circle cx="${50 + ((i * 47) % 230)}" cy="${y + (((i * 13) % (2 * r - 6)) - r + 3)}" r="3.4" fill="#cfe6ff" class="lvdrift"/>`).join("") : ""}
    ${ar(`M40 ${y} H300`, "#cfd8e3", 2, o.run ? "lvflow" : "")}${tx(20, y + 5, lab, "lb gold")}`;
  return svg(`${pipe(78, 24, 12, "A")}${pipe(160, 9, 4, "B")}
    ${tx(300, 82, t("normal", "normal"), "lb", "start")}${tx(300, 164, t("menyempit", "narrowed"), "lb", "start")}${tx(300, 182, t("otot polos", "smooth"), "lb sm", "start")}${tx(300, 196, t("berkontraksi", "muscle tight"), "lb sm", "start")}
    ${tx(180, 24, t("Beda tekanan dan waktu pengamatan sama", "Same pressure difference and observation time"), "lb")}
    ${o.run ? tx(180, 212, t("B melewatkan lebih sedikit udara: hambatan lebih besar", "B lets less air through: higher resistance"), "lb cyan") : tx(180, 212, t("Ketuk “Jalankan aliran” untuk membandingkan", "Tap “Run the flow” to compare"), "lb sm")}`, t("Saluran normal dan menyempit", "Normal and narrowed airway")); };
V.trachea2 = (t, o) => V.trachea(t, { rings: 1 });

export function lvis(kind, T, opts = {}) { const t = (id, en) => T({ id, en }); const f = V[kind]; return f ? f(t, opts) : ""; }
export const LV_KINDS = Object.keys(V);
