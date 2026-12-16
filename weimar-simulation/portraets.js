/* Weimar-Simulation – gezeichnete Porträts der Akteure (SVG, ohne externe Bilder).
   Jede Figur hat drei Gesichtsausdrücke: zufrieden, unruhig, verprellt.
   Reine Funktionen ohne DOM: portraet(id, stimmung, praefix) liefert einen SVG-Text. */

const FIGUREN = {
  msp: { szene: "stadt",    frau: true,  haut: "#e8c3a0", haar: "#5a3b26", hut: "damenhut", hutFarbe: "#3a3346", kleid: "arbeiterin", farbe: "#34465e" },
  usp: { szene: "versammlung", haut: "#e4bd98", haar: "#3b2c22", bart: "schnurr", brille: true, kleid: "anzug", farbe: "#55575c" },
  spa: { szene: "fahnen",   haut: "#ebc6a2", haar: "#2c211b", hut: "schieber", hutFarbe: "#3b3632", kleid: "jacke", farbe: "#4a4038", schal: "#a8231b" },
  off: { szene: "kaserne",  haut: "#e6bf9b", haar: "#cfcac0", bart: "kaiser", hut: "offizier", hutFarbe: "#6f725f", kleid: "uniform", farbe: "#6f725f" },
  sol: { szene: "hafen",    haut: "#e9c09a", haar: "#4b3523", hut: "matrose", hutFarbe: "#1e2840", kleid: "matrose", farbe: "#1e2840" },
  gew: { szene: "fabrik",   haut: "#e2b892", haar: "#6b4a33", bart: "voll", hut: "schieber", hutFarbe: "#5b4a3a", kleid: "weste", farbe: "#6d5843" },
  unt: { szene: "villa",    haut: "#eccaa8", haar: "#8c857a", bart: "schnurr", hut: "zylinder", hutFarbe: "#18171a", kleid: "frack", farbe: "#1c1b20" },
  mit: { szene: "parlament", haut: "#e8c4a2", haar: "#6e5a48", bart: "schnurr", brille: true, hut: "melone", hutFarbe: "#2e2621", kleid: "anzug", farbe: "#5d4a3a" }
};

/* ---------- Hintergründe (Abendstimmung, gemalt wirkend) ---------- */
function szene(art, p) {
  const himmel = {
    stadt: ["#6f7d8c", "#d9b98a"], versammlung: ["#5d5f6e", "#c9a47a"], fahnen: ["#5a4a4c", "#d0957a"],
    kaserne: ["#5f6a66", "#c7b48e"], hafen: ["#4e6478", "#d6c09a"], fabrik: ["#5b5550", "#cf9f6e"],
    villa: ["#4d5560", "#c9b38f"], parlament: ["#5a6474", "#dcc49a"]
  }[art];
  const sil = "#2b2a2e";
  const formen = {
    stadt: `<path d="M0 82 L18 82 L18 66 L30 66 L30 74 L46 74 L46 58 L54 52 L62 58 L62 76 L150 76 L150 62 L166 62 L166 70 L182 70 L182 56 L200 56 L200 120 L0 120Z" fill="${sil}" opacity=".55"/>`,
    versammlung: `<g fill="${sil}" opacity=".5">${[10, 28, 44, 150, 168, 186].map((x, i) => `<circle cx="${x}" cy="${86 + (i % 2) * 4}" r="7"/><rect x="${x - 9}" y="${92 + (i % 2) * 4}" width="18" height="30" rx="6"/>`).join("")}</g>`,
    fahnen: `<g opacity=".6"><rect x="22" y="30" width="2" height="70" fill="${sil}"/><path d="M24 30 L52 36 L24 46Z" fill="#8e1f18"/><rect x="170" y="24" width="2" height="80" fill="${sil}"/><path d="M172 24 L198 30 L172 40Z" fill="#8e1f18"/></g><g fill="${sil}" opacity=".45">${[8, 30, 160, 182].map(x => `<circle cx="${x}" cy="92" r="7"/><rect x="${x - 9}" y="98" width="18" height="24" rx="6"/>`).join("")}</g>`,
    kaserne: `<path d="M0 70 L200 70 L200 120 L0 120Z" fill="${sil}" opacity=".45"/>${[12, 32, 52, 148, 168, 188].map(x => `<rect x="${x - 5}" y="78" width="10" height="14" fill="#c7a76a" opacity=".35"/>`).join("")}<rect x="176" y="20" width="2" height="50" fill="${sil}" opacity=".6"/>`,
    hafen: `<rect x="0" y="88" width="200" height="32" fill="#3d5163" opacity=".7"/><path d="M2 86 L70 86 L62 96 L10 96Z" fill="${sil}" opacity=".6"/><rect x="34" y="40" width="2" height="46" fill="${sil}" opacity=".6"/><path d="M140 84 L198 84 L192 94 L146 94Z" fill="${sil}" opacity=".6"/><rect x="168" y="50" width="2" height="34" fill="${sil}" opacity=".6"/>`,
    fabrik: `<path d="M0 80 L20 68 L20 80 L40 68 L40 80 L60 68 L60 120 L0 120Z M140 120 L140 74 L160 64 L160 74 L180 64 L180 74 L200 64 L200 120Z" fill="${sil}" opacity=".55"/><rect x="10" y="28" width="7" height="44" fill="${sil}" opacity=".55"/><rect x="186" y="22" width="7" height="44" fill="${sil}" opacity=".55"/><circle cx="16" cy="20" r="8" fill="#8d8580" opacity=".4"/><circle cx="24" cy="12" r="10" fill="#8d8580" opacity=".3"/><circle cx="190" cy="14" r="8" fill="#8d8580" opacity=".4"/>`,
    villa: `<path d="M0 120 L0 70 L30 54 L60 70 L60 120Z M150 120 L150 72 L200 72 L200 120Z" fill="${sil}" opacity=".45"/>${[14, 40, 162, 184].map(x => `<rect x="${x}" y="80" width="8" height="12" fill="#e0c27a" opacity=".4"/>`).join("")}`,
    parlament: `<path d="M0 120 L0 74 L56 74 L56 120Z M144 120 L144 74 L200 74 L200 120Z" fill="${sil}" opacity=".45"/><path d="M150 74 Q172 48 194 74Z" fill="${sil}" opacity=".45"/><path d="M6 74 Q28 48 50 74Z" fill="${sil}" opacity=".45"/>${[10, 22, 34, 46, 154, 166, 178, 190].map(x => `<rect x="${x - 2}" y="80" width="4" height="30" fill="#e8d6ae" opacity=".25"/>`).join("")}`
  }[art];
  return `<defs><linearGradient id="${p}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${himmel[0]}"/><stop offset="1" stop-color="${himmel[1]}"/></linearGradient></defs>
  <rect width="200" height="120" fill="url(#${p}h)"/>${formen}`;
}

/* ---------- Kleidung ---------- */
function kleidung(f) {
  const c = f.farbe;
  const schultern = `<path d="M38 120 Q42 92 78 86 L122 86 Q158 92 162 120Z" fill="${c}"/>`;
  const schatten = `<path d="M38 120 Q42 92 78 86 L84 86 Q56 96 52 120Z" fill="#000" opacity=".18"/>`;
  const extra = {
    anzug: `<path d="M86 86 L100 108 L114 86Z" fill="#efe9dc"/><path d="M97 92 L103 92 L101 112 L99 112Z" fill="#5a2320"/><path d="M80 86 L100 116 L92 86Z M120 86 L100 116 L108 86Z" fill="#000" opacity=".22"/>`,
    frack: `<path d="M84 86 L100 106 L116 86Z" fill="#f5f2ea"/><path d="M92 88 L100 94 L108 88 L100 92Z" fill="#111"/><path d="M78 86 L100 118 L90 86Z M122 86 L100 118 L110 86Z" fill="#000" opacity=".35"/><circle cx="100" cy="102" r="1.4" fill="#ddd"/>`,
    uniform: `<rect x="86" y="84" width="28" height="9" rx="2" fill="#5d604f"/><rect x="88" y="85" width="6" height="7" fill="#a8231b"/><rect x="106" y="85" width="6" height="7" fill="#a8231b"/>${[97, 106, 115].map(y => `<circle cx="100" cy="${y}" r="1.6" fill="#c9a85a"/>`).join("")}<path d="M60 92 L78 88 L76 94Z M140 92 L122 88 L124 94Z" fill="#c9b680" opacity=".8"/>`,
    matrose: `<path d="M70 88 L100 114 L130 88 L136 104 L100 120 L64 104Z" fill="#26355a"/><path d="M72 92 L100 116 L128 92" stroke="#e8e4d8" stroke-width="1.6" fill="none"/><path d="M75 96 L100 118 L125 96" stroke="#e8e4d8" stroke-width="1.2" fill="none"/><path d="M88 86 L100 104 L112 86Z" fill="#e8e4d8"/><path d="M95 104 L105 104 L100 112Z" fill="#111"/>`,
    weste: `<path d="M84 86 L100 104 L116 86Z" fill="#d9d2c0"/><path d="M84 86 L96 120 L104 120 L116 86 L112 86 L100 112 L88 86Z" fill="#3f3328"/>${[100, 108, 115].map(y => `<circle cx="100" cy="${y}" r="1.3" fill="#a88f5d"/>`).join("")}`,
    jacke: `<path d="M86 86 L100 100 L114 86Z" fill="#cfc7b6"/><path d="M80 86 Q100 98 120 86 L118 94 Q100 104 82 94Z" fill="${f.schal}"/><path d="M82 92 L90 112 L96 96Z" fill="${f.schal}"/>`,
    arbeiterin: `<path d="M84 86 Q100 98 116 86 L114 92 Q100 102 86 92Z" fill="#e8e1d0"/><circle cx="100" cy="98" r="2.4" fill="#a8231b"/>`
  }[f.kleid];
  return schultern + schatten + extra;
}

/* ---------- Kopf, Haare, Gesicht ---------- */
function kopf(f, st, p) {
  const hals = `<rect x="91" y="72" width="18" height="16" fill="${f.haut}"/><rect x="91" y="72" width="18" height="6" fill="#000" opacity=".12"/>`;
  const gesicht = `<defs><radialGradient id="${p}g" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient></defs>
  <ellipse cx="100" cy="56" rx="19" ry="23" fill="${f.haut}"/><ellipse cx="100" cy="56" rx="19" ry="23" fill="url(#${p}g)"/>
  <ellipse cx="81" cy="58" rx="3.5" ry="5.5" fill="${f.haut}"/><ellipse cx="119" cy="58" rx="3.5" ry="5.5" fill="${f.haut}"/>`;
  let haare = "";
  if (f.frau) haare = `<path d="M80 54 Q80 30 100 30 Q120 30 120 54 Q116 40 100 40 Q84 40 80 54Z" fill="${f.haar}"/><circle cx="112" cy="36" r="7" fill="${f.haar}"/>`;
  else if (!f.hut) haare = `<path d="M81 52 Q80 30 100 30 Q121 30 119 52 Q115 38 100 38 Q86 38 81 52Z" fill="${f.haar}"/>`;
  else haare = `<path d="M81 52 Q81 44 85 42 L115 42 Q119 44 119 52 Q115 46 100 46 Q86 46 81 52Z" fill="${f.haar}"/>`;

  // Ausdruck
  const brauen = {
    zufrieden: `<path d="M86 47 Q91 44 96 46" /><path d="M104 46 Q109 44 114 47"/>`,
    unruhig: `<path d="M86 47 L96 46.5"/><path d="M104 46.5 L114 47"/>`,
    verprellt: `<path d="M86 45 L96 49"/><path d="M104 49 L114 45"/>`
  }[st];
  const mund = { zufrieden: "M92 69 Q100 75 108 69", unruhig: "M93 70 L107 70", verprellt: "M92 72 Q100 66 108 72" }[st];
  const augen = st === "verprellt"
    ? `<ellipse cx="91" cy="53" rx="2.4" ry="1.8"/><ellipse cx="109" cy="53" rx="2.4" ry="1.8"/>`
    : `<ellipse cx="91" cy="53" rx="2.3" ry="2.5"/><ellipse cx="109" cy="53" rx="2.3" ry="2.5"/>`;
  const nase = `<path d="M100 54 Q97 62 99 64 Q101 65 103 63" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="1.4"/>`;
  const wangen = st === "zufrieden" ? `<circle cx="88" cy="63" r="4" fill="#d9776a" opacity=".25"/><circle cx="112" cy="63" r="4" fill="#d9776a" opacity=".25"/>` : "";
  const falte = st === "verprellt" ? `<path d="M98 46 L99 50 M102 46 L101 50" stroke="#000" stroke-opacity=".3" stroke-width="1"/>` : "";
  const bart = {
    schnurr: `<path d="M90 66 Q95 62 100 65 Q105 62 110 66 Q105 68 100 66.5 Q95 68 90 66Z" fill="${f.haar}"/>`,
    kaiser: `<path d="M86 64 Q93 60 100 64.5 Q107 60 114 64 L118 60 Q114 68 106 67 Q101 66 100 66 Q99 66 94 67 Q86 68 82 60Z" fill="${f.haar}"/>`,
    voll: `<path d="M82 58 Q84 82 100 84 Q116 82 118 58 Q114 72 108 70 Q100 74 92 70 Q86 72 82 58Z" fill="${f.haar}"/>`
  }[f.bart] || "";
  const brille = f.brille ? `<g fill="none" stroke="#2a2420" stroke-width="1.1"><circle cx="91" cy="53" r="5"/><circle cx="109" cy="53" r="5"/><path d="M96 53 L104 53"/></g>` : "";
  return hals + gesicht + haare +
    `<g stroke="#2a2018" stroke-width="1.8" stroke-linecap="round" fill="none">${brauen}</g>` +
    `<g fill="#1e1915">${augen}</g>` + nase + wangen + falte + bart +
    `<path d="${mund}" stroke="#6b2b22" stroke-width="1.8" fill="none" stroke-linecap="round"/>` + brille;
}

/* ---------- Hüte ---------- */
function hut(f) {
  const c = f.hutFarbe;
  return {
    damenhut: `<ellipse cx="100" cy="36" rx="34" ry="6" fill="${c}"/><path d="M82 36 Q84 20 100 20 Q116 20 118 36Z" fill="${c}"/><path d="M84 32 L116 32 L117 35 L83 35Z" fill="#8a2a2a"/><path d="M114 24 Q126 12 132 18 Q124 20 118 30Z" fill="#c9b680"/>`,
    schieber: `<path d="M78 46 Q80 28 102 28 Q124 30 124 44 Q128 47 134 49 Q112 53 78 48Z" fill="${c}"/><path d="M80 44 Q100 40 124 44" stroke="#000" stroke-opacity=".25" fill="none"/>`,
    offizier: `<ellipse cx="100" cy="32" rx="30" ry="8" fill="${c}"/><path d="M76 32 L124 32 L120 42 L80 42Z" fill="${c}"/><rect x="80" y="38" width="40" height="6" fill="#a8231b"/><path d="M80 44 Q100 54 120 44 L118 42 Q100 49 82 42Z" fill="#141210"/><circle cx="100" cy="35" r="2.6" fill="#e8e4d8"/><circle cx="100" cy="35" r="1.3" fill="#141210"/>`,
    matrose: `<ellipse cx="100" cy="34" rx="29" ry="7" fill="${c}"/><path d="M78 34 L122 34 L120 44 L80 44Z" fill="${c}"/><rect x="80" y="38" width="40" height="5" fill="#0e1320"/><path d="M84 40.5 L116 40.5" stroke="#c9a85a" stroke-width="1"/><path d="M118 42 L124 58 L121 58 L116 44Z" fill="#0e1320"/>`,
    zylinder: `<rect x="82" y="6" width="36" height="36" rx="2" fill="${c}"/><rect x="82" y="34" width="36" height="5" fill="#3a3436"/><ellipse cx="100" cy="42" rx="30" ry="5" fill="${c}"/><rect x="84" y="8" width="4" height="30" fill="#fff" opacity=".08"/>`,
    melone: `<path d="M80 42 Q80 18 100 18 Q120 18 120 42Z" fill="${c}"/><ellipse cx="100" cy="42" rx="29" ry="5" fill="${c}"/><rect x="81" y="36" width="38" height="4" fill="#15110e"/><path d="M88 22 Q94 19 100 19" stroke="#fff" stroke-opacity=".12" stroke-width="3" fill="none"/>`
  }[f.hut] || "";
}

export const STIMMUNGEN = ["zufrieden", "unruhig", "verprellt"];

export function portraet(id, st = "unruhig", praefix = id) {
  const f = FIGUREN[id];
  if (!f) throw new Error(`Keine Figur für ${id}`);
  const p = `${praefix}-${st}-`;
  return `<svg viewBox="0 0 200 120" class="portraet" role="img" aria-label="Porträt" preserveAspectRatio="xMidYMid slice">
  ${szene(f.szene, p)}
  <ellipse cx="100" cy="122" rx="70" ry="14" fill="#000" opacity=".25"/>
  <g transform="translate(100 134) scale(1.22) translate(-100 -120)">${kleidung(f)}${kopf(f, st, p)}${hut(f)}</g>
  <defs><radialGradient id="${p}v" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
  <filter id="${p}k"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  0 0 0 .12 0"/></filter></defs>
  <rect width="200" height="120" fill="url(#${p}v)"/>
  <rect width="200" height="120" filter="url(#${p}k)"/>
</svg>`;
}

/* ---------- Kleine Zeichen für Werte und Karten ---------- */
export const ZEICHEN = {
  V: `<path d="M5 15 Q5 7 12 7 Q19 7 19 15 Z" /><path d="M8 11 L9 13 M12 10 L12 13 M16 11 L15 13" stroke="#2b2824" stroke-width="1.2"/><rect x="4" y="15" width="16" height="3" rx="1"/>`,
  O: `<path d="M12 3 L20 6 L20 12 Q20 18 12 21 Q4 18 4 12 L4 6Z"/>`,
  L: `<rect x="5" y="10" width="14" height="10" rx="1"/><rect x="9" y="4" width="6" height="8" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="8" y="10" width="8" height="1.6" fill="#2b2824"/>`,
  E: `<path d="M3 14 L9 9 L13 12 L16 9 L21 14 L15 19 L12 17 L9 19Z"/>`,
  Vw: `<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 8 H16 M8 11 H16 M8 14 H13" stroke="#2b2824" stroke-width="1.3"/>`,
  b1: `<rect x="5" y="10" width="14" height="10" rx="1"/><rect x="9" y="4" width="6" height="8" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="8" y="10" width="8" height="1.6" fill="#2b2824"/>`,
  b2: `<path d="M4 20 L18 6 L20 8 L6 22Z"/><path d="M15 4 L20 9" stroke="currentColor" stroke-width="2"/><circle cx="7" cy="19" r="2.5"/>`,
  b3: `<path d="M2 20 L22 20 L19 14 L5 14Z"/><path d="M6 14 L9 8 L12 14 M12 14 L15 8 L18 14" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
  b4: `<path d="M3 21 L3 12 L8 9 L8 12 L13 9 L13 12 L18 9 L18 4 L21 4 L21 21Z"/>`,
  b5: `<path d="M4 15 Q4 7 12 7 Q20 7 20 15 Z"/><rect x="3" y="15" width="18" height="4" rx="1"/>`
};
export const zeichen = (k, klasse = "zeichen") => `<svg viewBox="0 0 24 24" class="${klasse}" aria-hidden="true" fill="currentColor">${ZEICHEN[k]}</svg>`;
