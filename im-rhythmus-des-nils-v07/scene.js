/* Im Rhythmus des Nils – Querschnitt durch das Niltal.
   scene(state) baut aus einem Zustand ein vollständiges SVG. Keine Spiellogik, nur Darstellung. */
import * as A from "./assets.js";
const { C } = A;

export const W = 1150, H = 560;
export const VIEW = { y: 118, h: 402 };   // sichtbarer Ausschnitt

/* Gelände: Oberkante von links (Nil) nach rechts (Wüste) */
export const GROUND = {
  bed: 515,
  f1: { x0: 184, x1: 392, y: 372 },   // Feld am Ufer (mit Graben am Ende)
  f2: { x0: 398, x1: 598, y: 334 },   // mittleres Feld
  f3: { x0: 606, x1: 800, y: 296 },   // oberes Feld
  site: { x0: 822, x1: 1110, y: 266 }, // Hof bzw. Dorf
  ditch: { x0: 362, x1: 390, y: 394, water: 364 }
};

/* Wasserstände (y) */
export const LEVEL = { tief: 456, normal: 432, niedrig: 360, gut: 284, hoch: 240 };

const G = GROUND;
const SURF = [
  [0, 512], [100, 518], [140, 470], [166, 400], [184, 372],
  [G.ditch.x0, 372], [G.ditch.x0 + 5, G.ditch.y], [G.ditch.x1 - 4, G.ditch.y], [G.ditch.x1, 372],
  [392, 372], [398, 334], [598, 334], [606, 296], [800, 296], [822, 266], [1110, 266], [1140, 232], [1150, 230]
];

/* Höhe der Oberfläche an Stelle x */
export function groundY(x){
  for (let i = 1; i < SURF.length; i++){
    const [x0, y0] = SURF[i - 1], [x1, y1] = SURF[i];
    if (x <= x1) return x1 === x0 ? y1 : y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return SURF[SURF.length - 1][1];
}

/* Bis wohin reicht Wasser mit Spiegel y (von links gesehen)? dike: Deich als Barriere */
export function waterReach(level, dike = null){
  for (let i = 1; i < SURF.length; i++){
    const [x0, y0] = SURF[i - 1], [x1, y1] = SURF[i];
    if (y1 < level && y0 >= level) return x0 + ((level - y0) / (y1 - y0)) * (x1 - x0);
    if (dike && x1 >= dike.x0 && level > dike.top) return dike.x0 + 10;
  }
  return W;
}

const pts = a => a.map(p => `${p[0]} ${p[1]}`).join(" L ");
const airPath = `M0 0 L ${pts(SURF)} L ${W} 0 Z`;
export const BAND = 18;   // so hoch erscheint die Oberseite der Geländescheibe (Tiefe im Schrägbild)

/* Himmel (SVG-Verlauf), Sonne bzw. Sterne, Wolken und Vögel; dahinter die ferne Landschaft aus Blender */
const SKY = { dawn: "skyDawn", achet: "skyFlood", peret: "skyDay", schemu: "skyHot" };
function background(sky){
  if (!SKY[sky]) sky = "peret";
  let s = `<rect width="${W}" height="${H}" fill="url(#${SKY[sky]})"/>`;
  if (sky === "dawn") s += `<g>${A.stars(W, 190, 5).replace(/cy="([\d.]+)/g, (m, y) => `cy="${+y + 118}`)}</g>`;
  else s += A.sun(sky === "peret" ? 980 : sky === "achet" ? 330 : 520, sky === "schemu" ? 168 : 190);
  if (sky === "peret") s += A.clouds(4, 3, 0.75);
  if (sky === "achet") s += A.clouds(9, 2, 0.5);
  s += `<image href="img/land-${sky}.webp" x="0" y="${VIEW.y}" width="${W}" height="${VIEW.h}" preserveAspectRatio="none"/>`;
  if (sky !== "dawn") s += A.birds(sky.length, false);
  return s;
}

/* Gelände: in Blender gerenderte Diorama-Scheibe, dazu eine feine Kontur an der Vorderkante */
function ground(){
  return `<image href="img/gelaende.webp" x="0" y="${VIEW.y}" width="${W}" height="${VIEW.h}" preserveAspectRatio="none"/>` +
    `<path d="M${pts(SURF)}" fill="none" stroke="${C.ink}" stroke-width="1.6" stroke-linejoin="round" opacity=".55"/>`;
}

/* Wasserfarben: Nil (blau) bzw. Flut (trüb, schlammig) */
const WCOL = {
  nil: { top: "#6fb3cf", face: "#2f7fa6", deep: "#174e70", hi: "#d4eef5" },
  flut: { top: "#9c9a6a", face: "#7c8a5e", deep: "#4f5a38", hi: "#d9d5a6" }
};

/* Farben zwischen zwei Wasserarten mischen (beim Steigen bzw. Fallen) */
const hexMix = (a, b, t) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, "0")).join("");
function wcol(kind, mix){
  const c = WCOL[kind] || WCOL.nil;
  if (!mix || !WCOL[mix.from] || mix.from === kind) return c;
  const o = WCOL[mix.from];
  return Object.fromEntries(Object.keys(c).map(k => [k, hexMix(o[k], c[k], mix.t)]));
}

/* Wasser hinter dem Gelände: Grundfarbe des Wasserkörpers */
function waterBack(level, kind, reach, mix = null){
  const c = wcol(kind, mix);
  kind = mix ? "mix" : kind;
  return `<defs><linearGradient id="wg-${kind}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.face}"/><stop offset="1" stop-color="${c.deep}"/></linearGradient></defs>
    <g><rect x="0" y="${level}" width="${reach.toFixed(1)}" height="${H - level + 60}" fill="url(#wg-${kind})"/></g>`;
}

/* Wasser vor dem Gelände: durchscheinende Schnittfläche, Oberfläche in die Tiefe (BAND), Wellen und Glitzern */
function waterFront(level, kind, reach, mix = null){
  const c = wcol(kind, mix);
  // Schwebteilchen der Flut blenden mit über
  const silt = kind === "flut" ? (mix && mix.from !== "flut" ? mix.t : 1) : (mix && mix.from === "flut" ? 1 - mix.t : 0);
  const flood = silt > 0.5;
  kind = mix ? "mix" : kind;
  const R = reach.toFixed(1);
  let s = `<defs><linearGradient id="wf-${kind}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.face}" stop-opacity=".55"/><stop offset=".5" stop-color="${c.face}" stop-opacity=".7"/><stop offset="1" stop-color="${c.deep}" stop-opacity=".85"/></linearGradient>
    <linearGradient id="wt-${kind}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.top}" stop-opacity=".93"/><stop offset=".7" stop-color="${c.top}" stop-opacity=".96"/><stop offset="1" stop-color="${c.hi}" stop-opacity="1"/></linearGradient></defs>`;
  s += `<clipPath id="clipAir"><path d="${airPath}"/></clipPath><clipPath id="clipReach-${Math.round(reach)}"><rect x="0" y="0" width="${R}" height="${H}"/></clipPath>`;
  let inner = `<g clip-path="url(#clipAir)"><g><rect x="0" y="${level}" width="${R}" height="${H - level + 60}" fill="url(#wf-${kind})"/>`;
  // Lichtstreifen in der Schnittfläche (Kaustik)
  const r = A.rand(7);
  for (let i = 0; i < 9; i++){
    const x = r() * reach, y = level + 14 + r() * 70, w = 30 + r() * 60;
    const anim = A.MOTION ? `<animate attributeName="opacity" values="0;.35;0" dur="${(3 + r() * 3).toFixed(1)}s" begin="-${(r() * 4).toFixed(1)}s" repeatCount="indefinite"/>` : "";
    inner += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q ${w / 2} -6 ${w} 0" stroke="${c.hi}" stroke-width="2" fill="none" opacity=".2">${anim}</path>`;
  }
  if (silt > 0){
    for (let i = 0; i < Math.round(22 * silt); i++){
      const x = r() * reach, y = level + 12 + r() * 90;
      if (y < groundY(x)) inner += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(1 + r() * 2).toFixed(1)}" ry="1" fill="${c.hi}" opacity=".35"/>`;
    }
  }
  inner += `</g></g>`;
  // Oberfläche: Streifen von level - BAND bis level
  let top = `<g><rect x="0" y="${level - BAND}" width="${R}" height="${BAND}" fill="url(#wt-${kind})"/>`;
  for (let row = 0; row < 4; row++){
    const yy = level - BAND + 3 + row * 4.4;
    let d = `M-40 ${yy.toFixed(1)}`;
    for (let x = -40; x < reach + 40; x += 30) d += ` q 7.5 ${row % 2 ? -1.6 : -2.2} 15 0 t 15 0`;
    const dur = 4 + row * 1.3;
    const anim = A.MOTION ? `<animateTransform attributeName="transform" type="translate" values="0 0;${row % 2 ? -30 : 30} 0" dur="${dur}s" repeatCount="indefinite"/>` : "";
    top += `<path d="${d}" fill="none" stroke="${row === 3 ? "#fff" : c.hi}" stroke-width="${row === 3 ? 2.4 : 1.4}" stroke-linecap="round" opacity="${row === 3 ? 0.7 : 0.5}">${anim}</path>`;
  }
  // Glitzern
  if (!flood) for (let i = 0; i < 8; i++){
    const x = r() * reach, y = level - BAND + 2 + r() * (BAND - 4);
    const anim = A.MOTION ? `<animate attributeName="opacity" values="0;1;0" dur="${(1.5 + r() * 2).toFixed(1)}s" begin="-${(r() * 3).toFixed(1)}s" repeatCount="indefinite"/>` : "";
    top += `<path d="M${(x - 4).toFixed(0)} ${y.toFixed(1)} l 8 0 M ${x.toFixed(0)} ${(y - 2.5).toFixed(1)} l 0 5" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity="0">${anim}</path>`;
  }
  top += `<path d="M0 ${level} L ${R} ${level}" stroke="${c.hi}" stroke-width="2" opacity=".9"/></g>`;
  return s + `<g class="water-front">${inner}<g clip-path="url(#clipReach-${Math.round(reach)})">${top}</g></g>`;
}

/* Wasser als zwei Ebenen (hinter und vor dem Gelände); app.js zeichnet sie beim Steigen/Fallen für Zwischenstände neu */
export function waterLayers(level, kind = "nil", barrier = null, mix = null){
  const reach = waterReach(level, barrier);
  return { back: waterBack(level, kind, reach, mix), front: waterFront(level, kind, reach, mix) };
}

/* Licht der Tageszeit über allem Gezeichneten (außer Beschriftungen) */
function tint(sky){
  if (sky === "dawn") return `<rect x="0" y="${VIEW.y}" width="${W}" height="${VIEW.h}" fill="#1c2350" opacity=".42" pointer-events="none"/>`;
  if (sky === "schemu") return `<rect x="0" y="${VIEW.y}" width="${W}" height="${VIEW.h}" fill="#ffcf7a" opacity=".07" pointer-events="none"/>`;
  if (sky === "achet") return `<rect x="0" y="${VIEW.y}" width="${W}" height="${VIEW.h}" fill="#e8e2b8" opacity=".06" pointer-events="none"/>`;
  return "";
}

/* weicher Schatten unter Figuren */
const shadow = (x, y, w = 16) => `<ellipse cx="${x.toFixed(1)}" cy="${(y + 1).toFixed(1)}" rx="${w}" ry="3.2" fill="#2a1a0e" opacity=".22"/>`;

/* Zeichnungen in Szenengröße: um den Fußpunkt (x, y) vergrößern */
export const K = 1.32;
export const big = (svg, x, y, k = K) => `<g transform="translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})">${svg}</g>`;

/* Bereich eines Feldes (für Zeichnung und Gesten) */
export function fieldRange(i){
  const F = [G.f1, G.f2, G.f3][i];
  return { x0: F.x0 + 6, x1: (i === 0 ? G.ditch.x0 : F.x1) - 4, y: F.y };
}
/* Lage des Grenzsteins am linken Feldrand */
export function stonePos(i){
  const F = [G.f1, G.f2, G.f3][i];
  const x = F.x0 + 3;
  return { x, y: groundY(x + 2) };
}
export function stoneSVG(x, y, state = "steht"){
  return state === "liegt" ? A.sprite("grenzstein-liegt", x, y, 1, 0.6) : A.sprite("grenzstein", x, y);
}

/* Getreide neigt sich im Wind: Scherung um die Bodenlinie y */
function wind(svg, y, phase = 0){
  if (!A.MOTION) return svg;
  return `<g transform="translate(0 ${y})"><g><g transform="translate(0 ${-y})">${svg}</g><animateTransform attributeName="transform" type="skewX" values="0;-3;0;1.5;0" dur="4.5s" begin="${-phase * 0.7}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1"/></g></g>`;
}

/* boundary: true | "steht" = Grenzstein steht · "liegt" = umgeworfen · false = fortgespült */
function field(i, st, seed, level){
  const F = [G.f1, G.f2, G.f3][i];
  const { x0, x1 } = fieldRange(i);
  if (!st) return "";
  const flooded = F.y > level;
  if (flooded) st = { ...st, plants: st.plants && st.plants !== "saat" ? st.plants : null };
  let s = "";
  // Boden: nass/schlammig, sobald das Wasser das Feld erreicht. Beide Fassungen liegen bereit, damit app.js
  // beim Steigen des Wassers genau im richtigen Moment umschalten kann (data-fy = Höhe der Feldkante).
  const dry = st.plants === "saat" ? "gesaet" : st.soil || "trocken";
  if (dry === "schlamm") s += A.fieldSoil("schlamm", x0, x1, F.y, seed + 4);
  else s += `<g class="soil-wet" data-fy="${F.y}"${flooded ? "" : ' visibility="hidden"'}>${A.fieldSoil("schlamm", x0, x1, F.y, seed + 4)}</g>` +
    `<g class="soil-dry" data-fy="${F.y}"${flooded ? ' visibility="hidden"' : ""}>${A.fieldSoil(dry, x0, x1, F.y, seed + 4)}</g>`;
  if (st.plants && st.plants !== "saat"){
    // hintere Reihe etwas höher und kleiner (Tiefe), vordere Reihe an der Kante; beide wiegen im Wind
    const back = A.fieldPlants(st.plants, x0 + 5, x1 - 2, F.y - 1 - BAND * 0.6, seed + 2, 1.05);
    const front = A.fieldPlants(st.plants, x0, x1, F.y - 1, seed, 1.3);
    const windy = ["jung", "halm", "aehre", "reif"].includes(st.plants);
    s += `<g class="plants-f${i}"><g opacity=".85">${windy ? wind(back, F.y - BAND * 0.6, 1) : back}</g>${windy ? wind(front, F.y, 0) : front}</g>`;
  }
  if (st.boundary !== false){
    const p = stonePos(i);
    s += `<g class="stone-f${i}">${stoneSVG(p.x, p.y, st.boundary === "liegt" ? "liegt" : "steht")}</g>`;
  }
  return s;
}

function label(x, y, text, dx = 0, dy = -34){
  const w = text.length * 8.6 + 18;
  const lx = x + dx - w / 2, ly = y + dy;
  return `<g class="tag"><path d="M${x} ${y - 4} L ${x + dx} ${ly + 26}" stroke="${C.ink}" stroke-width="1.6"/>
    <rect x="${lx.toFixed(0)}" y="${ly}" width="${w.toFixed(0)}" height="26" rx="13" fill="#fffaf0" stroke="${C.ink}" stroke-width="1.6"/>
    <text x="${(x + dx).toFixed(0)}" y="${ly + 18}" text-anchor="middle" class="tag-text">${text}</text></g>`;
}

export const DIKE = { x0: 792, x1: 836, top: 226 };
export const SHADUF_X = 473;
export const WALL = { x: 826, top: 232 };   // fertiger Erdwall um den Hof

/* Zustand (alles optional):
   sky: "achet" | "peret" | "schemu" | "dawn"
   water: { level, kind: "nil" | "flut" } · ditchWater: Restwasser im Graben
   fields: [{ soil, plants, boundary }, …] für Ufer, Mitte, oben
   hof: { fill, wall, ruined } · hut / hutRuined: Feldhütte am oberen Feld
   village: { stage: 0..1 (Bau), fill, dike }
   shaduf: { t, n } · plow: { field, x, n }
   people: [{ x, pose, n, flip, kind }] · extra: zusätzliches SVG (schon in Szenengröße)
   ghost: y – so hoch stünde das Wasser ohne Deich · labels: [...] · oldMark · nmLabels */
export function scene(st = {}){
  const sky = st.sky || "peret";
  const dike = st.village && st.village.dike ? DIKE : null;
  const lvl = st.water ? st.water.level : LEVEL.normal;
  const kind = st.water ? st.water.kind || "nil" : "nil";
  const wallDone = st.hof && st.hof.wall >= 1;
  const barrier = dike && (st.village.stage ?? 1) >= 1 ? dike : wallDone ? { x0: WALL.x - 8, top: WALL.top } : null;
  const wl = waterLayers(lvl, kind, barrier);
  const labels = new Set(st.labels || []);
  const site = G.site.y;
  let s = `<svg class="scene" viewBox="0 ${VIEW.y} ${W} ${VIEW.h}" role="img" aria-label="${st.alt || "Querschnitt durch das Niltal"}" data-level="${lvl}" data-kind="${kind}" data-barrier="${barrier ? barrier.x0 + "," + barrier.top : ""}" xmlns="http://www.w3.org/2000/svg">`;
  s += `<defs>${A.skyDefs()}<clipPath id="clipAbove"><path d="${airPath}"/></clipPath></defs>`;
  s += background(sky);
  s += `<g class="wb">${wl.back}</g>`;
  s += ground();
  if (st.ditchWater){
    const dg = G.ditch;
    s += `<path d="M${dg.x0 + 3} ${dg.water} L ${dg.x1 - 2} ${dg.water} L ${dg.x1 - 4} ${dg.y} L ${dg.x0 + 5} ${dg.y} Z" fill="${WCOL.nil.face}" opacity=".9"/>`;
    s += `<rect x="${dg.x0 + 3}" y="${dg.water - BAND}" width="${dg.x1 - dg.x0 - 5}" height="${BAND}" fill="${WCOL.nil.top}" opacity=".9"/>`;
    s += `<path d="M${dg.x0 + 4} ${dg.water} L ${dg.x1 - 3} ${dg.water}" stroke="${WCOL.nil.hi}" stroke-width="2"/>`;
  }

  // Ufer: Papyrus, Nilmesser
  s += big(A.papyrus({ x: 150, y: 452, h: 62, n: 5, seed: 3 }), 150, 452, 1.1) + big(A.papyrus({ x: 124, y: 500, h: 54, n: 4, seed: 8 }), 124, 500, 1.1);
  s += A.nilometer({ x: 64, yBottom: 516, yTop: 196, marks: { niedrig: 326, gut: 286, hoch: 254 }, old: st.oldMark ? 222 : null });

  // Hof bzw. Dorf
  s += big(A.palm({ x: 1130, y: groundY(1130), h: 100, lean: -6 }), 1130, groundY(1130), 1.05);
  if (st.hof){
    if (st.hof.wall > 0) s += big(A.earthWall({ x: WALL.x, y: site, w: 30, h: 4 + 21 * Math.min(1, st.hof.wall) }), WALL.x, site);
    s += big(A.house({ x: 856, y: site, w: 80, h: 48, ruined: !!st.hof.ruined }), 856, site);
    s += big(A.granary({ x: 1000, y: site, w: 46, h: 60, fill: st.hof.fill ?? 0.3 }), 1000, site);
    if (!st.hof.noPalm) s += big(A.palm({ x: 1066, y: site, h: 92, lean: 8 }), 1066, site, 1.12);
  }
  if (st.hut || st.hutRuined) s += big(A.fieldHut({ x: 752, y: G.f3.y, ruined: !!st.hutRuined }), 752, G.f3.y);
  if (st.village){
    const v = st.village, k = v.stage ?? 1;
    // Das linke Haus steht etwas weiter hinten auf dem Hofplatz (Tiefe), damit sich die Häuser nicht durchdringen
    const back = site - 10;
    if (k >= 1){
      s += big(A.house({ x: 836, y: back, w: 56, h: 42, door: "left", seed: 5 }), 836, back, 1.2);
      s += big(A.house({ x: 908, y: site, w: 62, h: 46, seed: 6 }), 908, site);
      s += big(A.storeYard({ x: 994, y: site, fill: v.fill ?? 0.6 }), 994, site, 0.92);
    } else {
      s += big(A.house({ x: 836, y: back, w: 56, h: Math.max(10, 42 * k), door: "left", roof: false, seed: 5 }), 836, back, 1.2);
      s += big(A.house({ x: 908, y: site, w: 62, h: 46, seed: 6 }), 908, site);
      if (k > 0.3) s += big(A.granary({ x: 1050, y: site, w: 44, h: 60 * k, fill: 0, ladder: false }), 1050, site);
    }
    if (dike){
      const dk = v.dikeK ?? k;
      const top = dk >= 1 ? dike.top : G.f3.y - (G.f3.y - dike.top) * dk;
      // nur über dem Boden sichtbar: der Fuß steckt im Hang zum Hofplatz
      s += `<g clip-path="url(#clipAbove)">${A.dike({ x0: dike.x0 - 26, x1: dike.x1 + 12, y: G.f3.y + 2, top })}</g>`;
    }
  }
  // Felder
  (st.fields || []).forEach((fs, i) => { s += field(i, fs, 10 + i * 7, lvl); });
  if (st.plow){
    const F = [G.f1, G.f2, G.f3][st.plow.field ?? 1];
    s += big(A.plowTeam({ x: st.plow.x ?? F.x0 + 130, y: F.y, scale: 1, n: st.plow.n ?? 0 }), st.plow.x ?? F.x0 + 130, F.y, 0.92);
  }
  if (st.shaduf) s += `<g class="shaduf-static">${big(A.shaduf({ x: SHADUF_X, y: G.f2.y, t: st.shaduf.t ?? 0, n: st.shaduf.n ?? 1, rope: 110 }), SHADUF_X, G.f2.y, 1.18)}</g>`;
  for (const p of st.people || []) s += shadow(p.x, p.y ?? groundY(p.x), p.kind ? 11 : 15) + A.person({ x: p.x, y: p.y ?? groundY(p.x), pose: p.pose, n: p.n ?? 0, flip: p.flip, kind: p.kind, scale: p.scale ?? K });
  if (st.extra) s += st.extra;
  s += `<g class="wf">${wl.front}</g>`;
  if (st.front) s += st.front;
  s += tint(sky);
  if (sky === "dawn") s += A.sirius(700, 172);
  if (st.nmLabels){
    const t = (y, txt, col) => `<text x="84" y="${y + 5}" class="nm-label" fill="${col}">${txt}</text>`;
    s += t(326, "zu wenig", "#b8461b") + t(286, "gut", "#2f6b1f") + t(254, "zu viel", "#b8461b");
  }
  if (st.ghost){
    s += `<path d="M${DIKE.x1} ${st.ghost} L ${G.site.x1 + 30} ${st.ghost}" stroke="#1f5f86" stroke-width="3.4" stroke-dasharray="12 7"/>`;
    s += `<g class="tag"><rect x="${G.site.x1 - 212}" y="${st.ghost - 98}" width="236" height="48" rx="12" fill="#fffaf0" stroke="#1f5f86" stroke-width="2"/>
      <text x="${G.site.x1 - 94}" y="${st.ghost - 78}" text-anchor="middle" class="ghost-text">ohne Deich stünde das</text>
      <text x="${G.site.x1 - 94}" y="${st.ghost - 58}" text-anchor="middle" class="ghost-text">Wasser bis zur Linie</text>
      <path d="M${G.site.x1 - 94} ${st.ghost - 50} L ${G.site.x1 - 94} ${st.ghost - 4}" stroke="#1f5f86" stroke-width="2"/></g>`;
  }
  if (labels.has("nilmesser")) s += label(64, 196, "Nilmesser", 50, -34);
  if (labels.has("schaduf")) s += label(SHADUF_X, G.f2.y - 150, "Schaduf", 70, -24);
  if (labels.has("deich")) s += label(814, DIKE.top, "Deich", -50, -36);
  if (labels.has("speicher")) s += label(1000, site - 82, "Kornspeicher", 30, -30);
  if (labels.has("dorfspeicher")) s += label(1060, site - 74, "Dorfspeicher", 20, -34);
  if (labels.has("hof")) s += label(910, site - 70, "euer Hof", -40, -40);
  if (labels.has("felder")) s += label(278, G.f1.y, "Feld am Ufer", 0, -66) + label(498, G.f2.y, "mittleres Feld", 0, -66) + label(703, G.f3.y, "oberes Feld", 0, -66);
  if (labels.has("graben")) s += label(376, G.ditch.y - 24, "Graben", -60, -56);
  if (st.hot) s += hotspots(st.hot);
  s += `</svg>`;
  return s;
}

/* ---------- Tippflächen ---------- */

/* Liefert unsichtbare Tippflächen (mit Hinweis-Rahmen).
   hot: [{ id, label, act | g, done, rect: {x,y,w,h}, data: {…} }]
   id "f0".."f2" = ganzes Feld, "schaduf" = Schaduf; sonst rect angeben.
   g = Geste (siehe gesture.js), data = zusätzliche Angaben für die Geste */
export function hotspots(hot = []){
  let s = "";
  for (const h of hot){
    let x, y, w, hh;
    const data = { ...(h.data || {}) };
    if (h.rect) ({ x, y, w, h: hh } = h.rect);
    else if (h.id[0] === "f" && h.id.length === 2){
      const F = [G.f1, G.f2, G.f3][+h.id[1]];
      const r = fieldRange(+h.id[1]);
      x = F.x0 + 2; w = (h.id === "f0" ? G.ditch.x0 : F.x1) - F.x0 - 4; y = F.y - 96; hh = 112;
      Object.assign(data, { x0: r.x0, x1: r.x1, y: r.y });
    } else if (h.id === "schaduf"){
      x = SHADUF_X - 150; y = G.f2.y - 190; w = 210; hh = 200;
      Object.assign(data, { sx: SHADUF_X, sy: G.f2.y });
    } else continue;
    const attrs = Object.entries(data).map(([k, v]) => ` data-${k}="${v}"`).join("");
    const act = h.g ? ` data-g="${h.g}"` : ` data-act="${h.act || "tap"}"`;
    s += `<g class="hot${h.done ? " done" : ""}${h.g ? " gesture" : ""}"${act} data-id="${h.id}"${attrs} role="button" tabindex="0" aria-label="${h.label || ""}">
      <rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="14" class="hot-area"/>
      <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${hh - 6}" rx="12" class="hot-ring"/></g>`;
  }
  return s;
}

/* ---------- Dorf in der Nahansicht ---------- */

/* jobs: welche Berufe zu sehen sind; mine: Beruf, den jemand aus der eigenen Familie übernimmt; n: Farbe der Familie */
export function villageView({ sky = "schemu", fill = 0.5, jobs = ["toepfer", "weberin", "landvermesser", "verwalter"], mine = null, n = 0, labels = true, alt = "Das Dorf" } = {}){
  const gy = 444;
  let s = `<svg class="scene" viewBox="0 ${VIEW.y} ${W} ${VIEW.h}" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg"><defs>${A.skyDefs()}</defs>`;
  s += background(sky);
  // Links der Nil hinter dem Deich, dann der Dorfplatz (Blender-Diorama wie das Niltal)
  const wl = gy - 70;
  s += `<rect x="0" y="${wl}" width="90" height="${H - wl}" fill="${WCOL.nil.face}"/><rect x="0" y="${wl - BAND}" width="90" height="${BAND}" fill="${WCOL.nil.top}"/>`;
  s += `<path d="M0 ${wl} L 90 ${wl}" stroke="${WCOL.nil.hi}" stroke-width="2"/>`;
  s += `<image href="img/dorfplatz.webp" x="0" y="${VIEW.y}" width="${W}" height="${VIEW.h}" preserveAspectRatio="none"/>`;
  s += `<path d="M110 ${gy} L ${W} ${gy}" stroke="${C.ink}" stroke-width="1.6" opacity=".55"/>`;
  s += A.dike({ x0: 30, x1: 130, y: gy, top: gy - 92 });
  // Gebäude
  s += big(A.house({ x: 150, y: gy, w: 78, h: 52, door: "left", seed: 21 }), 150, gy);
  s += big(A.storeYard({ x: 290, y: gy, fill }), 290, gy, 1.15);
  s += big(A.house({ x: 560, y: gy, w: 86, h: 56, seed: 22 }), 560, gy);
  s += big(A.palm({ x: 740, y: gy, h: 100, lean: -6 }), 740, gy, 1.1);
  s += big(A.house({ x: 860, y: gy, w: 76, h: 50, door: "left", seed: 23 }), 860, gy);
  s += big(A.palm({ x: 1110, y: gy, h: 90, lean: 8, dates: false }), 1110, gy, 1.1);
  // Berufe (vor den Gebäuden)
  const nn = j => (mine === j ? n : { toepfer: 2, weberin: 3, landvermesser: 4, verwalter: 5 }[j]);
  const pos = { verwalter: [330, gy + 26], toepfer: [560, gy + 26], weberin: [760, gy + 24], landvermesser: [920, gy + 30] };
  if (jobs.includes("verwalter")) s += big(A.steward({ x: pos.verwalter[0], y: pos.verwalter[1], n: nn("verwalter") }), pos.verwalter[0], pos.verwalter[1]) +
    A.person({ x: 470, y: pos.verwalter[1], pose: "tragen", n: 1, flip: true, scale: K });
  if (jobs.includes("toepfer")) s += big(A.potter({ x: pos.toepfer[0], y: pos.toepfer[1], n: nn("toepfer") }), pos.toepfer[0], pos.toepfer[1]);
  if (jobs.includes("weberin")) s += big(A.weaver({ x: pos.weberin[0], y: pos.weberin[1], n: nn("weberin") }), pos.weberin[0], pos.weberin[1]);
  if (jobs.includes("landvermesser")) s += big(A.surveyor({ x: pos.landvermesser[0], y: pos.landvermesser[1], n: nn("landvermesser") }), pos.landvermesser[0], pos.landvermesser[1]);
  s += tint(sky);
  if (labels){
    const name = { verwalter: "Speicherverwalter", toepfer: "Töpfer", weberin: "Weberin", landvermesser: "Landvermesser" };
    const at = { verwalter: [360, gy - 60], toepfer: [600, gy - 54], weberin: [780, gy - 66], landvermesser: [990, gy - 44] };
    for (const j of jobs){
      const [x, y] = at[j];
      const t = mine === j ? `${name[j]} (deine Familie)` : name[j];
      s += label(x, y, t, 0, -40).replace('fill="#fffaf0"', mine === j ? 'fill="#f6d77a"' : 'fill="#fffaf0"');
    }
  }
  s += `</svg>`;
  return s;
}
