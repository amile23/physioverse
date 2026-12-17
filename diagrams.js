// Schematic SVG insets (not to scale). Labels are bilingual text, never baked into textures.
const defs = `<defs>
  <radialGradient id="gTis" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#f08a98"/><stop offset=".55" stop-color="#b52a40"/><stop offset="1" stop-color="#5a0a18"/></radialGradient>
  <linearGradient id="gWall" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e57a8a"/><stop offset="1" stop-color="#8c1a2e"/></linearGradient>
  <radialGradient id="gRbc" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#ff7480"/><stop offset=".6" stop-color="#c0182c"/><stop offset="1" stop-color="#6a0612"/></radialGradient>
  <radialGradient id="gAir" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#2B3B52"/><stop offset="1" stop-color="#172231"/></radialGradient>
  <linearGradient id="gGold" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#e3862f"/></linearGradient>
  <marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker>
</defs>`;
const svg = (vb, body, label) => `<svg viewBox="${vb}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg" class="dgm">${defs}${body}</svg>`;
// long centred labels wrap onto two lines (they were cut off at the diagram's edge on narrow insets)
const wrap2 = (s, max) => {
  if (s.length <= max || /</.test(s)) return null;
  const mid = s.length / 2, near = (re) => { let b = -1; for (const m of s.matchAll(re)) if (b < 0 || Math.abs(m.index - mid) < Math.abs(b - mid)) b = m.index; return b; };
  let at = near(/ → /g), cut;
  if (at >= 0 && Math.abs(at - mid) < s.length * 0.3) cut = at + 2; else { at = near(/ /g); if (at < 0) return null; cut = at; }
  return [s.slice(0, cut).trim(), s.slice(cut).trim()];
};
const txt = (x, y, s, cls = "lb", anchor = "middle") => {
  const max = /\bsm\b/.test(cls) ? 52 : 44, parts = anchor === "middle" ? wrap2(String(s), max) : null;
  if (!parts) return `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${s}</text>`;
  const y0 = y > 110 ? y - 5 : y;
  return `<text x="${x}" y="${y0}" class="${cls}" text-anchor="${anchor}"><tspan x="${x}">${parts[0]}</tspan><tspan x="${x}" dy="1.15em">${parts[1]}</tspan></text>`;
};

export function diagram(kind, T, opts = {}) {
  const t = (id, en) => T({ id, en });
  switch (kind) {
    case "diaphragm": {
      const p = opts.phase ?? 1; // 1 = inhalation
      const dy = p * 18;
      return svg("0 0 320 220", `
        <rect width="320" height="220" fill="url(#gAir)" rx="14"/>
        <path d="M160 20 v40" stroke="#e7b8c0" stroke-width="10" stroke-linecap="round"/>
        <path d="M160 60 q-30 10 -40 30 M160 60 q30 10 40 30" stroke="#e7b8c0" stroke-width="6" fill="none"/>
        <g class="${opts.animate ? "breathe" : ""}">
          <path d="M70 ${150 + dy * 0.2} C40 60 120 50 150 80 L150 ${160 + dy * 0.3} Z" fill="url(#gTis)" opacity=".92"/>
          <path d="M250 ${150 + dy * 0.2} C280 60 200 50 170 80 L170 ${160 + dy * 0.3} Z" fill="url(#gTis)" opacity=".92"/>
        </g>
        <path d="M40 ${168 + dy} Q160 ${118 + dy} 280 ${168 + dy}" stroke="#FAC172" stroke-width="6" fill="none" class="${opts.animate ? "dome" : ""}"/>
        ${txt(160, 206, p ? t("Diafragma turun → volume dada naik → tekanan alveolus turun sementara", "Diaphragm moves down → chest volume up → alveolar pressure briefly falls") : t("Diafragma naik (relaksasi) → volume dada turun → tekanan alveolus naik sementara", "Diaphragm rises (relaxes) → chest volume down → alveolar pressure briefly rises"), "lb sm")}
        <g color="${p ? "#3BA4EC" : "#9C7FE0"}" stroke="${p ? "#3BA4EC" : "#9C7FE0"}" stroke-width="4"><path d="${p ? "M186 14 V52" : "M186 52 V14"}" marker-end="url(#ah)"/></g>${txt(196, 34, p ? t("udara masuk", "air in") : t("udara keluar", "air out"), "lb", "start")}
        ${opts.kpa ? txt(20, 196 - 0, (p ? "P alv ≈ −1" : "P alv ≈ +1") + " cmH₂O " + t("(relatif)", "(relative)"), "lb cyan", "start").replace('y="196"', 'y="186"') : ""}
        ${txt(292, 150, t("diafragma", "diaphragm"), "lb gold", "end")}
        ${opts.qual ? txt(160, 190, p ? t("tekanan di paru lebih RENDAH dari udara luar", "pressure in the lungs LOWER than outside") : t("tekanan di paru lebih TINGGI dari udara luar", "pressure in the lungs HIGHER than outside"), "lb cyan") + txt(160, 14, t("udara luar", "outside air"), "lb sm") : txt(160, 14, t("udara luar: tekanan 0 (acuan)", "outside air: pressure 0 (reference)"), "lb sm")}`, t("Diagram diafragma", "Diaphragm diagram"));
    }
    case "pharynx":
      return svg("0 0 320 240", `
        <rect width="320" height="240" fill="url(#gAir)" rx="14"/>
        <path d="M40 40 H150 Q190 40 196 80 V230" stroke="url(#gWall)" stroke-width="16" fill="none" stroke-linecap="round"/>
        <path d="M40 120 H150 Q176 120 176 150" stroke="url(#gWall)" stroke-width="14" fill="none" stroke-linecap="round"/>
        <path d="M176 150 V230" stroke="#e57a8a" stroke-width="12" stroke-linecap="round"/>
        <path d="M210 150 V230" stroke="#8c4a5a" stroke-width="12" stroke-linecap="round" stroke-dasharray="2 6"/>
        <path d="M196 140 L210 150" stroke="#8c4a5a" stroke-width="10"/>
        ${txt(60, 30, t("hidung", "nose"), "lb", "start")}${txt(60, 110, t("mulut", "mouth"), "lb", "start")}
        ${txt(240, 70, t("nasofaring", "nasopharynx"), "lb cyan", "start")}${txt(236, 118, t("orofaring", "oropharynx"), "lb cyan", "start")}${txt(236, 150, t("laringofaring", "laryngopharynx"), "lb cyan", "start")}
        ${txt(150, 228, t("laring (depan)", "larynx (front)"), "lb sm", "end")}${txt(214, 228, t("esofagus (belakang)", "oesophagus (back)"), "lb sm", "start")}
        ${txt(160, 16, t("Potongan sagital sederhana · tidak berskala", "Simple sagittal section · not to scale"), "lb sm")}`, t("Diagram faring", "Pharynx diagram"));
    case "glottis": {
      const fold = (cx, mode) => {
        const gap = mode === "breath" ? 22 : mode === "voice" ? 3 : 0;
        return `<g transform="translate(${cx},92)"><ellipse rx="44" ry="56" fill="#5a0a18"/>
          <path d="M${-gap} -40 Q${-gap - 14} 0 -4 44 L-30 44 Q-34 0 -26 -40Z" fill="#f2d2d0"/>
          <path d="M${gap} -40 Q${gap + 14} 0 4 44 L30 44 Q34 0 26 -40Z" fill="#f2d2d0"/>
          ${mode === "swallow" ? `<path d="M-40 -48 Q0 -70 40 -48" stroke="#FAC172" stroke-width="5" fill="none"/>` : ""}
          ${mode === "voice" ? `<path d="M-6 -30 q3 6 0 12 q-3 6 0 12 q3 6 0 12" stroke="#0F8ABE" stroke-width="2" fill="none"/>` : ""}</g>`;
      };
      return svg("0 0 330 190", `<rect width="330" height="190" fill="url(#gAir)" rx="14"/>
        ${fold(60, "breath")}${fold(165, "swallow")}${fold(270, "voice")}
        ${txt(60, 172, opts.hideLabels ? "A" : t("bernapas", "breathing"))}${txt(165, 172, opts.hideLabels ? "B" : t("menelan", "swallowing"))}${txt(270, 172, opts.hideLabels ? "C" : t("bersuara", "voicing"))}
        ${txt(165, 18, t("Laring dilihat dari atas · ilustratif", "Larynx seen from above · illustrative"), "lb sm")}`, t("Diagram glotis", "Glottis diagram"));
    }
    case "tree":
      return svg("0 0 320 240", `<rect width="320" height="240" fill="url(#gAir)" rx="14"/>
        <g stroke="url(#gWall)" fill="none" stroke-linecap="round">
          <path d="M160 18 V80" stroke-width="18"/>
          <path d="M160 80 L100 120" stroke-width="13"/><path d="M160 80 L226 128" stroke-width="14"/>
          <path d="M100 120 L70 160 M100 120 L118 168" stroke-width="9"/>
          <path d="M226 128 L200 168 M226 128 L236 176 M226 128 L268 160" stroke-width="9"/>
          <path d="M70 160 l-14 30 M70 160 l10 32 M118 168 l-8 30 M118 168 l14 26 M200 168 l-10 28 M236 176 l0 30 M268 160 l18 26 M268 160 l-2 32" stroke-width="5"/>
        </g>
        ${txt(178, 40, t("trakea", "trachea"), "lb", "start")}${txt(160, 96, t("karina", "carina"), "lb gold")}
        ${txt(256, 112, t("utama", "main"), "lb cyan", "start")}${txt(292, 152, t("lobar", "lobar"), "lb cyan", "end")}${txt(300, 214, t("segmental", "segmental"), "lb cyan", "end")}
        ${txt(60, 230, t("kiri", "left"), "lb sm")}${txt(250, 230, t("kanan (anatomis)", "right (anatomical)"), "lb sm")}`, t("Pohon bronkial", "Bronchial tree"));
    case "lumen": {
      const r = opts.r ?? 1;
      return svg("0 0 320 190", `<rect width="320" height="190" fill="url(#gAir)" rx="14"/>
        <g transform="translate(90,92)"><circle r="58" fill="url(#gTis)"/><circle r="${30 * r}" fill="#120509"/><circle r="58" fill="none" stroke="#ffb3c2" stroke-dasharray="3 5" opacity=".5"/></g>
        <g transform="translate(230,92)"><circle r="58" fill="url(#gTis)"/><circle r="32" fill="#120509"/>
          ${[0, 1, 2, 3, 4, 5].map((i) => { const a = i * 1.05; return `<circle cx="${Math.cos(a) * 46}" cy="${Math.sin(a) * 46}" r="10" fill="#2a0c14" stroke="#ffb3c2" stroke-width="1"/>`; }).join("")}</g>
        ${txt(90, 174, t("terminal", "terminal"))}${txt(230, 174, t("respiratorius", "respiratory"))}
        ${txt(160, 18, t("Penampang lumen · tidak berskala", "Lumen cross-sections · not to scale"), "lb sm")}`, t("Penampang bronkiolus", "Bronchiole sections"));
    }
    case "membrane": {
      const th = opts.T ?? 1;
      const h = 14 * th;
      return svg("0 0 320 220", `<rect width="320" height="220" fill="url(#gAir)" rx="14"/>
        <rect x="0" y="0" width="320" height="${96 - h / 2}" fill="#1c2a3a" opacity=".55"/>
        <rect x="0" y="${96 - h / 2}" width="320" height="${h / 3}" fill="#f2b9c4"/>
        <rect x="0" y="${96 - h / 2 + h / 3}" width="320" height="${h / 3}" fill="url(#gGold)"/>
        <rect x="0" y="${96 - h / 2 + (2 * h) / 3}" width="320" height="${h / 3}" fill="#d8566c"/>
        <rect x="0" y="${96 + h / 2}" width="320" height="${124 - h / 2}" fill="#5a0a18"/>
        ${[40, 110, 180, 250].map((x) => `<ellipse cx="${x}" cy="170" rx="24" ry="10" fill="url(#gRbc)"/>`).join("")}
        ${txt(16, 26, t("ruang udara alveolus", "alveolar air space"), "lb", "start")}
        ${txt(16, 212, t("darah kapiler (masuk)", "capillary blood (incoming)"), "lb", "start")}
        ${txt(306, 26, "O₂ " + t("tinggi", "high") + " · CO₂ " + t("rendah", "low"), "lb cyan", "end")}
        ${txt(306, 212, "O₂ " + t("rendah", "low") + " · CO₂ " + t("tinggi", "high"), "lb cyan", "end")}
        ${txt(306, 96 - h / 2 - 6, t("membran respirasi", "respiratory membrane") + (th !== 1 ? ` · ×${th}` : ""), "lb gold", "end")}
        ${opts.arrows ? `<g color="#0F8ABE" stroke="#0F8ABE" stroke-width="4"><path d="M120 40 V150" marker-end="url(#ah)"/></g><g color="#9C7FE0" stroke="#9C7FE0" stroke-width="4"><path d="M200 150 V40" marker-end="url(#ah)"/></g>${txt(130, 62, "O₂", "lb cyan", "start")}${txt(210, 62, "CO₂", "lb vio", "start")}` : ""}`, t("Inset membran respirasi", "Respiratory membrane inset"));
    }
    case "hb": {
      const n = opts.bound ?? 0;
      return svg("0 0 320 200", `<rect width="320" height="200" fill="url(#gAir)" rx="14"/>
        <ellipse cx="160" cy="104" rx="120" ry="70" fill="url(#gRbc)"/><ellipse cx="160" cy="104" rx="56" ry="28" fill="#8a0c1e" opacity=".55"/>
        ${[0, 1, 2, 3].map((i) => { const x = 100 + i * 40, y = 104 + (i % 2 ? 18 : -18); const on = i < n; return `<g><circle cx="${x}" cy="${y}" r="13" fill="#3a0610" stroke="#ffb3c2" stroke-width="1.5"/>${on ? `<g transform="translate(${x},${y})"><circle cx="-5" r="6" fill="#0F8ABE"/><circle cx="5" r="6" fill="#0F8ABE"/></g>` : ""}</g>`; }).join("")}
        ${txt(160, 22, t("Eritrosit · 4 situs Hb ilustratif (bukan struktur nyata)", "Red blood cell · 4 illustrative Hb sites (not real structure)"), "lb sm")}
        ${txt(160, 192, t(`${n}/4 situs terisi · ikatan reversibel`, `${n}/4 sites filled · reversible binding`), "lb cyan")}`, t("Model hemoglobin", "Haemoglobin model"));
    }
    case "cilia":
      return svg("0 0 320 160", `<rect width="320" height="160" fill="url(#gAir)" rx="14"/>
        <rect x="0" y="110" width="320" height="50" fill="url(#gTis)"/>
        ${Array.from({ length: 26 }, (_, i) => `<path d="M${8 + i * 12} 110 q4 -18 ${-2 + (i % 3)} -30" stroke="#ffc7cf" stroke-width="2" fill="none" class="cil" style="animation-delay:${i * 0.05}s"/>`).join("")}
        <rect x="0" y="66" width="320" height="16" rx="8" fill="#e8d9b0" opacity=".75"/>
        ${txt(160, 24, t("Epitel bersilia & lapisan mukus · diperbesar", "Ciliated epithelium & mucus layer · enlarged"), "lb sm")}
        ${txt(16, 60, t("mukus", "mucus"), "lb gold", "start")}${txt(16, 104, t("silia", "cilia"), "lb", "start")}`, t("Inset silia", "Cilia inset"));
    default: return "";
  }
}
