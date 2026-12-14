/* Im Rhythmus des Nils – Zeichnungen (SVG).
   Jede Funktion liefert ein Stück SVG-Text. Koordinaten: x nach rechts, y nach unten.
   Stil: flächige Farben, dunkelbraune Kontur, Figuren im Profil (angelehnt an ägyptische Malerei). */

import { SPRITES } from "./img/sprites.js";
const IMG = "img/";

export const C = {
  ink: "#3b2718", inkSoft: "#6b4c33",
  skin: ["#a3653a", "#8a5130", "#b5784a", "#74462a", "#9c5d36", "#c08857"],
  hair: "#1c1410",
  linen: "#f4ecd9", linenShade: "#dccdab",
  sash: ["#b8432a", "#2c6c98", "#5c8a2a", "#86509a", "#c78a1e", "#2f8a7d"],
  sky: "#cfe4e6", skyLow: "#f3e7c9",
  sand: "#e8cd98", sandDark: "#d7b47a", desert: "#d9a46a", cliff: "#e2bf8f", cliffShade: "#cfa577",
  soil: "#b98d5c", soilDark: "#94693f", rock: "#a67c51",
  kemet: "#33271d", kemetShine: "#5d4a38", mudWet: "#2a2018",
  dry: "#d6b880", dryCrack: "#a8834f",
  water: "#2f7fa6", waterDeep: "#1f5f86", waterHi: "#a9d7e5",
  flood: "#7c8a5e", floodDeep: "#5f6c45", floodHi: "#c9cf9e",
  leaf: "#5f9634", leafDark: "#3e6e22", leafLight: "#8cbc52",
  gold: "#d9aa3c", goldDark: "#a67c1c", goldLight: "#f0cf6a",
  dead: "#a88a55", deadDark: "#7f6538", rot: "#56603f",
  brick: "#cf9f66", brickLight: "#e2b77f", brickDark: "#a97a45",
  plaster: "#d8b27c", plasterDark: "#b88b55",
  wood: "#8a5a32", woodDark: "#5c3a1e",
  palmTrunk: "#9a7148", palmLeaf: "#4f8a3a", palmLeafDark: "#3a6b2b", date: "#c4622d",
  papyrus: "#6e9e3c", papyrusDark: "#4f7a2a",
  stone: "#cbbfa6", stoneDark: "#9e9178",
  ox: "#b06d3f", oxDark: "#8d5330", oxSpot: "#f1e6d0",
  copper: "#d07a3a", copperLight: "#eba468", reed: "#c9b06a", reedDark: "#9c8443"
};

const R = Math.PI / 180;
const f = n => Math.round(n * 10) / 10;
const pt = p => `${f(p[0])} ${f(p[1])}`;
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
/* Vektor einer Länge, Winkel 0 = senkrecht nach unten, positiv = nach vorne (rechts) */
const dir = (len, a) => [Math.sin(a * R) * len, Math.cos(a * R) * len];

/* kleiner deterministischer Zufall für Pflanzen usw. */
export function rand(seed){
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const stroke = (w = 2) => `stroke="${C.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

function limb(pts, color, w){
  const d = "M" + pts.map(pt).join(" L");
  return `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${w + 3}" stroke-linecap="round" stroke-linejoin="round"/>` +
         `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/* ---------- Figuren ---------- */

/* Posen: absolute Winkel der Glieder (0 = hängt nach unten, + = nach vorn).
   legB/legF = hinteres/vorderes Bein [Oberschenkel, Unterschenkel], armB/armF = Arme [Ober-, Unterarm]. */
export const POSES = {
  stehen:   { lean: 0,  legB: [-5, -3],   legF: [5, 2],    armB: [-10, -4],  armF: [8, 14] },
  gehen:    { lean: 3,  legB: [-22, -8],  legF: [20, 4],   armB: [18, 32],   armF: [-16, -6] },
  hacken:   { lean: 32, legB: [-18, -6],  legF: [16, 6],   armB: [62, 34],   armF: [74, 44], prop: "hacke" },
  saeen:    { lean: 6,  legB: [-20, -8],  legF: [18, 4],   armB: [-6, 70],   armF: [100, 118], prop: "saat" },
  ernten:   { lean: 42, legB: [-16, -4],  legF: [24, 12],  armB: [70, 50],   armF: [58, 96],  prop: "sichel" },
  ernten2:  { lean: 42, legB: [-16, -4],  legF: [24, 12],  armB: [70, 50],   armF: [58, 96],  prop: "kupfersichel" },
  spannen:  { lean: -12, legB: [-26, -10], legF: [26, 14], armB: [82, 92],   armF: [88, 98] },
  flechten: { lean: 14, legB: [84, -2],   legF: [92, 4],   armB: [60, 110],  armF: [50, 120], sit: true },
  pfluegen: { lean: 28, legB: [-22, -6],  legF: [14, 4],   armB: [58, 40],   armF: [66, 46] },
  ziehen:   { lean: 8,  legB: [-12, -4],  legF: [14, 4],   armB: [158, 172], armF: [150, 168] },
  tragen:   { lean: 0,  legB: [-18, -6],  legF: [16, 4],   armB: [165, 180], armF: [160, 176], prop: "korb" },
  sitzen:   { lean: 8,  legB: [84, -2],   legF: [92, 4],   armB: [52, 86],   armF: [44, 80], sit: true },
  messen:   { lean: 16, legB: [-10, -4],  legF: [12, 4],   armB: [64, 96],   armF: [52, 100], prop: "messgefaess" },
  spinnen:  { lean: 0,  legB: [-5, -3],   legF: [5, 2],    armB: [12, 40],   armF: [120, 160], prop: "spindel" },
  seil:     { lean: 4,  legB: [-14, -6],  legF: [12, 4],   armB: [70, 82],   armF: [80, 92],  prop: "seil" },
  bauen:    { lean: 22, legB: [-16, -6],  legF: [18, 8],   armB: [70, 120],  armF: [64, 112], prop: "ziegel" },
  winken:   { lean: 0,  legB: [-5, -3],   legF: [5, 2],    armB: [-10, -4],  armF: [150, 170] }
};

/* Lage der Hände relativ zum Fußpunkt (ohne Skalierung) – für Seile, Werkzeuge usw. */
export function hands(pose){
  const P = typeof pose === "string" ? POSES[pose] : pose;
  const TH = 18, SH = 17, TOR = 24, UA = 13, LA = 13;
  const legPts = L => { const k = dir(TH, L[0]); const a = add(k, dir(SH, L[1])); return [[0, 0], k, a]; };
  const low = Math.max(legPts(P.legB)[2][1], legPts(P.legF)[2][1]);
  const hip = [0, -low - 2];
  const shoulder = add(hip, [Math.sin(P.lean * R) * TOR, -Math.cos(P.lean * R) * TOR]);
  const arm = A => add(add(shoulder, dir(UA, A[0])), dir(LA, A[1]));
  return { front: arm(P.armF), back: arm(P.armB), hip };
}

/* person({ x, y, pose, n (Nummer: Hautton/Schärpe), scale, flip, kind }) – y = Boden unter den Füßen */
export function person({ x = 0, y = 0, pose = "stehen", n = 0, scale = 1, flip = false, kind = false, sash = true } = {}){
  const P = typeof pose === "string" ? POSES[pose] : pose;
  const skin = C.skin[n % C.skin.length];
  const skinBack = shade(skin, -0.14);
  const TH = 18, SH = 17, TOR = 24, UA = 13, LA = 13;
  const legPts = L => { const k = dir(TH, L[0]); const a = add(k, dir(SH, L[1])); return [[0, 0], k, a]; };
  const lb = legPts(P.legB), lf = legPts(P.legF);
  const low = Math.max(lb[2][1], lf[2][1]);
  const hip = [0, -low - 2];
  const mv = p => add(hip, p);
  const legB = lb.map(mv), legF = lf.map(mv);
  const shoulder = add(hip, [Math.sin(P.lean * R) * TOR, -Math.cos(P.lean * R) * TOR]);
  const neck = add(shoulder, [Math.sin(P.lean * R) * 4, -Math.cos(P.lean * R) * 4]);
  const head = add(shoulder, [Math.sin(P.lean * R) * 11, -Math.cos(P.lean * R) * 11]);
  const arm = A => { const e = add(shoulder, dir(UA, A[0])); return [shoulder, e, add(e, dir(LA, A[1]))]; };
  const aB = arm(P.armB), aF = arm(P.armF);
  const foot = leg => { const a = leg[2]; return [...leg, add(a, [6, 0])]; };

  let s = "";
  s += limb(aB, skinBack, 5);
  s += `<circle cx="${f(aB[2][0])}" cy="${f(aB[2][1])}" r="3" fill="${skinBack}" ${stroke(1.4)}/>`;
  s += limb(foot(legB), skinBack, 6);
  // vorderes Bein vor dem Schurz zeichnen, damit Schurz und Gürtel darüber liegen
  s += limb(foot(legF), skin, 6);
  // Rumpf mit Leinengewand
  s += limb([hip, shoulder], C.linen, 14);
  // Rock / Schurz
  const sk = ((P.legB[0] + P.legF[0]) / 2) * (P.sit ? 0.6 : 0.8);
  const len = P.sit ? 15 : 19;
  const w0 = 7.5, w1 = P.sit ? 9 : 11.5;
  const hem = add(hip, dir(len, sk));
  const px = [Math.cos(P.lean * R), Math.sin(P.lean * R)];
  const skirt = [
    add(hip, [-px[0] * w0, -px[1] * w0]), add(hip, [px[0] * w0, px[1] * w0]),
    add(hem, [Math.cos(sk * R) * w1, -Math.sin(sk * R) * w1]), add(hem, [-Math.cos(sk * R) * w1, Math.sin(sk * R) * w1])
  ];
  s += `<path d="M${skirt.map(pt).join(" L")} Z" fill="${C.linen}" ${stroke(1.6)}/>`;
  s += `<path d="M${pt(add(hem, [-Math.cos(sk * R) * (w1 - 3), Math.sin(sk * R) * (w1 - 3)]))} L${pt(add(hip, [0, 3]))}" stroke="${C.linenShade}" stroke-width="1.4" fill="none"/>`;
  if (sash) s += `<path d="M${pt(add(hip, [-px[0] * 6.5, -px[1] * 6.5 - 1]))} L${pt(add(hip, [px[0] * 6.5, px[1] * 6.5 - 1]))}" stroke="${C.sash[n % C.sash.length]}" stroke-width="4" stroke-linecap="round"/>`;
  // Hals + Kopf
  s += limb([shoulder, neck], skin, 5);
  s += headSVG(head, P.lean, skin, n);
  // vorderer Arm
  s += limb(aF, skin, 5);
  s += `<circle cx="${f(aF[2][0])}" cy="${f(aF[2][1])}" r="3" fill="${skin}" ${stroke(1.4)}/>`;
  if (P.prop) s += prop(P.prop, aF, aB, head, P);
  const sc = (kind ? 0.78 : 1) * scale;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${flip ? -sc : sc} ${sc})">${s}</g>`;
}

function headSVG(c, lean, skin, n){
  const [x, y] = c;
  const r = 7.6;
  const t = lean * 0.35;
  const short = n % 3 === 1;
  const hair = short
    ? `<path d="M${f(x + 5)} ${f(y - 6.5)} A ${r + 0.6} ${r + 0.6} 0 0 0 ${f(x - 7.6)} ${f(y + 1.5)} L ${f(x - 6.6)} ${f(y + 3.5)} Q ${f(x - 2)} ${f(y - 1)} ${f(x + 1.5)} ${f(y - 3.6)} Q ${f(x + 4)} ${f(y - 4.2)} ${f(x + 5)} ${f(y - 6.5)} Z" fill="${C.hair}"/>`
    : `<path d="M${f(x + 5.5)} ${f(y - 6.2)} A ${r + 1} ${r + 1} 0 1 0 ${f(x - 5)} ${f(y + 8.6)} L ${f(x - 1.5)} ${f(y + 8.4)} L ${f(x - 1)} ${f(y + 1)} Q ${f(x + 2)} ${f(y - 3)} ${f(x + 5.5)} ${f(y - 6.2)} Z" fill="${C.hair}"/>`;
  return `<g transform="rotate(${f(t)} ${f(x)} ${f(y)})">
    <circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${skin}" ${stroke(1.6)}/>
    <path d="M${f(x + 7.2)} ${f(y - 1.5)} L ${f(x + 9.4)} ${f(y + 1.6)} L ${f(x + 7)} ${f(y + 2.2)}" fill="${skin}" ${stroke(1.3)}/>
    ${hair}
    <path d="M${f(x + 2.4)} ${f(y - 1.4)} L ${f(x + 5.6)} ${f(y - 1.2)}" stroke="${C.ink}" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="${f(x + 4.2)}" cy="${f(y - 1.3)}" r="0.9" fill="${C.hair}"/>
  </g>`;
}

function prop(name, aF, aB, head, P){
  const h = aF[2], hb = aB[2];
  const la = Math.atan2(aF[2][0] - aF[1][0], aF[2][1] - aF[1][1]) / R; // Winkel Unterarm
  switch (name){
    case "hacke": {
      const end = add(h, dir(26, la + 8));
      const blade = add(end, dir(15, la - 120));
      return `<path d="M${pt(add(h, dir(-6, la + 8)))} L${pt(end)}" stroke="${C.woodDark}" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M${pt(add(h, dir(-6, la + 8)))} L${pt(end)}" stroke="${C.wood}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M${pt(end)} L${pt(blade)}" stroke="${C.woodDark}" stroke-width="5" stroke-linecap="round"/>
        <path d="M${pt(add(end, dir(-12, la + 8)))} L${pt(add(end, dir(7, la - 120)))}" stroke="${C.ink}" stroke-width="1.2"/>`;
    }
    case "kupfersichel": {
      const a = add(h, dir(4, la)), b = add(h, dir(17, la + 40)), c = add(h, dir(15, la + 95));
      return `<path d="M${pt(h)} L${pt(a)}" stroke="${C.woodDark}" stroke-width="4" stroke-linecap="round"/>
        <path d="M${pt(a)} Q ${pt(b)} ${pt(c)}" fill="none" stroke="${C.ink}" stroke-width="4.8" stroke-linecap="round"/>
        <path d="M${pt(a)} Q ${pt(b)} ${pt(c)}" fill="none" stroke="${C.copper}" stroke-width="2.8" stroke-linecap="round"/>`;
    }
    case "seilrolle": {
      const hp = add(hb, [-8, 10]);
      return `<ellipse cx="${f(hp[0])}" cy="${f(hp[1])}" rx="6.5" ry="5" fill="none" stroke="${C.goldDark}" stroke-width="2.6"/>
        <ellipse cx="${f(hp[0])}" cy="${f(hp[1])}" rx="3.6" ry="2.8" fill="none" stroke="${C.gold}" stroke-width="1.6"/>
        <path d="M${pt(hb)} Q ${f(hp[0] + 2)} ${f(hp[1] - 6)} ${f(hp[0] + 4)} ${f(hp[1] - 3)}" fill="none" stroke="${C.goldDark}" stroke-width="2"/>`;
    }
    case "sichel": {
      const a = add(h, dir(4, la)), b = add(h, dir(16, la + 40)), c = add(h, dir(14, la + 95));
      return `<path d="M${pt(h)} L${pt(a)}" stroke="${C.woodDark}" stroke-width="4" stroke-linecap="round"/>
        <path d="M${pt(a)} Q ${pt(b)} ${pt(c)}" fill="none" stroke="${C.ink}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M${pt(a)} Q ${pt(b)} ${pt(c)}" fill="none" stroke="#e8e2cf" stroke-width="2.2" stroke-linecap="round"/>`;
    }
    case "saat": {
      const bag = `<path d="M${f(hb[0] - 6)} ${f(hb[1])} Q ${f(hb[0] - 8)} ${f(hb[1] + 12)} ${f(hb[0])} ${f(hb[1] + 13)} Q ${f(hb[0] + 8)} ${f(hb[1] + 12)} ${f(hb[0] + 6)} ${f(hb[1])} Z" fill="${C.linenShade}" ${stroke(1.4)}/>`;
      let seeds = "";
      const rr = rand(7);
      for (let i = 0; i < 9; i++){
        const t = i / 8;
        const sx = h[0] + 4 + t * 26 + rr() * 4, sy = h[1] + 2 + t * t * 34 + rr() * 3;
        seeds += `<ellipse cx="${f(sx)}" cy="${f(sy)}" rx="1.3" ry="0.9" fill="${C.goldDark}"/>`;
      }
      return bag + seeds;
    }
    case "korb": {
      const top = add(head, [0, -8]);
      return `<path d="M${f(top[0] - 11)} ${f(top[1] - 1)} L ${f(top[0] + 11)} ${f(top[1] - 1)} L ${f(top[0] + 8)} ${f(top[1] + 6)} L ${f(top[0] - 8)} ${f(top[1] + 6)} Z" fill="${C.brickLight}" ${stroke(1.5)}/>
        <path d="M${f(top[0] - 9)} ${f(top[1] + 2.5)} L ${f(top[0] + 9)} ${f(top[1] + 2.5)}" stroke="${C.brickDark}" stroke-width="1"/>
        <path d="M${f(top[0] - 10)} ${f(top[1] - 1)} Q ${f(top[0])} ${f(top[1] - 9)} ${f(top[0] + 10)} ${f(top[1] - 1)} Z" fill="${C.gold}" ${stroke(1.3)}/>`;
    }
    case "messgefaess": {
      const c = add(h, [7, 0]);
      return `<path d="M${f(c[0] - 7)} ${f(c[1] - 9)} L ${f(c[0] + 7)} ${f(c[1] - 9)} L ${f(c[0] + 6)} ${f(c[1] + 7)} L ${f(c[0] - 6)} ${f(c[1] + 7)} Z" fill="${C.brick}" ${stroke(1.5)}/>
        <path d="M${f(c[0] - 6)} ${f(c[1] - 9)} Q ${f(c[0])} ${f(c[1] - 14)} ${f(c[0] + 6)} ${f(c[1] - 9)} Z" fill="${C.gold}" ${stroke(1.2)}/>`;
    }
    case "spindel": {
      const low = add(hb, [3, 24]);
      return `<path d="M${pt(h)} L${pt(add(hb, [3, 0]))} L${pt(low)}" fill="none" stroke="${C.linenShade}" stroke-width="1.2"/>
        <path d="M${f(low[0])} ${f(low[1] - 8)} L ${f(low[0])} ${f(low[1] + 6)}" stroke="${C.woodDark}" stroke-width="2.2"/>
        <ellipse cx="${f(low[0])}" cy="${f(low[1] + 2)}" rx="4.5" ry="2.2" fill="${C.wood}" ${stroke(1.2)}/>`;
    }
    case "seil": {
      return `<ellipse cx="${f(hb[0] - 2)}" cy="${f(hb[1] + 3)}" rx="6" ry="4" fill="none" stroke="${C.goldDark}" stroke-width="2.4"/>
        <path d="M${pt(h)} L ${f(h[0] + 60)} ${f(h[1] + 6)}" stroke="${C.goldDark}" stroke-width="1.8" stroke-dasharray="7 2"/>`;
    }
    case "ziegel": {
      const c = add(h, [4, 2]);
      return `<rect x="${f(c[0] - 7)}" y="${f(c[1] - 4)}" width="14" height="7" rx="1" fill="${C.brick}" ${stroke(1.3)}/>`;
    }
  }
  return "";
}

/* Farbe heller/dunkler machen */
export function shade(hex, amt){
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

/* ---------- Rinder und Pflug ---------- */

export function ox({ x = 0, y = 0, scale = 1, dark = false, spots = true } = {}){
  const body = dark ? C.oxDark : C.ox;
  const legC = shade(body, -0.12);
  const leg = (lx, ang, back) => {
    const top = [lx, -30], knee = add(top, dir(15, ang)), hoof = add(knee, dir(15, -ang * 0.4));
    return limb([top, knee, hoof], back ? shade(legC, -0.1) : legC, 7) +
      `<path d="M${f(hoof[0] - 3.5)} ${f(hoof[1])} L ${f(hoof[0] + 4)} ${f(hoof[1])}" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>`;
  };
  let s = "";
  s += leg(-30, -10, true) + leg(30, 8, true);
  s += `<path d="M-46 -40 Q -50 -52 -36 -55 L 20 -57 Q 30 -64 38 -56 Q 46 -52 48 -42 L 46 -30 Q 40 -24 30 -26 L -28 -25 Q -44 -26 -46 -40 Z" fill="${body}" ${stroke(2)}/>`;
  if (spots){
    s += `<path d="M-30 -52 Q -18 -56 -12 -46 Q -16 -36 -28 -38 Q -36 -44 -30 -52 Z" fill="${C.oxSpot}" opacity=".9"/>
          <path d="M6 -44 Q 14 -50 20 -42 Q 16 -33 7 -35 Z" fill="${C.oxSpot}" opacity=".9"/>`;
  }
  s += `<path d="M-46 -42 Q -54 -30 -52 -16" fill="none" stroke="${C.ink}" stroke-width="2"/><path d="M-54 -18 Q -52 -11 -49 -17 Z" fill="${C.ink}"/>`;
  s += leg(-22, -14, false) + leg(38, 10, false);
  // Kopf
  s += `<path d="M40 -56 Q 54 -60 62 -50 L 70 -36 Q 72 -30 66 -29 L 60 -30 Q 52 -36 44 -38 Z" fill="${body}" ${stroke(2)}/>`;
  s += `<path d="M64 -31 Q 69 -31 70 -35" fill="none" stroke="${C.ink}" stroke-width="1.4"/>`;
  s += `<circle cx="57" cy="-48" r="1.6" fill="${C.ink}"/>`;
  s += `<path d="M50 -54 Q 44 -60 47 -63 Q 52 -60 53 -55 Z" fill="${shade(body, -0.15)}" ${stroke(1.4)}/>`;
  // Leierförmige Hörner (etwas kleiner)
  s += `<g transform="translate(55 -57) scale(.8) translate(-55 57)">`;
  s += `<path d="M54 -57 Q 46 -70 54 -80 Q 58 -84 62 -82" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>
        <path d="M54 -57 Q 46 -70 54 -80 Q 58 -84 62 -82" fill="none" stroke="${C.linen}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M57 -57 Q 66 -68 62 -78 Q 61 -82 66 -84" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>
        <path d="M57 -57 Q 66 -68 62 -78 Q 61 -82 66 -84" fill="none" stroke="${C.linen}" stroke-width="2.6" stroke-linecap="round"/></g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${scale})">${s}</g>`;
}

/* Gespann: zwei Rinder, Joch, Hakenpflug, Pflüger. x = Mitte der Rinder, y = Boden */
export function plowTeam({ x = 0, y = 0, scale = 1, n = 0 } = {}){
  let s = "";
  s += ox({ x: 10, y: -3, dark: true, spots: false });
  // Deichsel zwischen den Rindern (liegt hinter dem vorderen Rind)
  s += `<path d="M44 -58 L -70 -14" stroke="${C.woodDark}" stroke-width="5" stroke-linecap="round"/><path d="M44 -58 L -70 -14" stroke="${C.wood}" stroke-width="2.6" stroke-linecap="round"/>`;
  s += ox({ x: 0, y: 0 });
  // Joch auf dem Nacken
  s += `<path d="M34 -62 L 54 -58" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/><path d="M34 -62 L 54 -58" stroke="${C.wood}" stroke-width="4" stroke-linecap="round"/>`;
  s += `<path d="M-70 -14 L -48 -22" stroke="${C.woodDark}" stroke-width="4.4" stroke-linecap="round"/>`;
  // Pflug: Schar im Boden, Sterz nach hinten oben
  s += `<path d="M-70 -14 L -62 4 L -80 2 Z" fill="${C.woodDark}" ${stroke(1.4)}/>`;
  s += `<path d="M-74 -6 L -100 -44" stroke="${C.woodDark}" stroke-width="5" stroke-linecap="round"/><path d="M-74 -6 L -100 -44" stroke="${C.wood}" stroke-width="2.6" stroke-linecap="round"/>`;
  s += `<path d="M-98 -42 L -106 -44" stroke="${C.woodDark}" stroke-width="4" stroke-linecap="round"/>`;
  // aufgeworfene Erde
  s += `<path d="M-90 1 Q -80 -6 -66 1 Z" fill="${C.kemetShine}" ${stroke(1.2)}/>`;
  s += person({ x: -128, y: 0, pose: "pfluegen", n });
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${scale})">${s}</g>`;
}

/* ---------- Pflanzen ---------- */

/* Stadien: saat, keim, jung, halm, aehre, reif, stoppel, verdorrt, verfault */
export function plant(stage, x, y, r = Math.random, k = 1){
  const h = (0.85 + r() * 0.3) * k;
  const tilt = (r() - 0.5) * 8;
  const g = (inner) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(tilt)})">${inner}</g>`;
  const leafs = (n, len, col) => {
    let s = "";
    for (let i = 0; i < n; i++){
      const yy = -4 - i * len * 0.55, side = i % 2 ? 1 : -1;
      s += `<path d="M0 ${f(yy)} Q ${f(side * len * 0.55)} ${f(yy - len * 0.35)} ${f(side * len * 0.9)} ${f(yy - len * 0.15)}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>`;
    }
    return s;
  };
  const ear = (len, col, dark, droop = 0, awn = true) => {
    const top = -len * h;
    let s = `<g transform="translate(0 ${f(top)}) rotate(${droop})">`;
    s += `<path d="M0 0 Q -3.4 -6 0 -13 Q 3.4 -6 0 0 Z" fill="${col}" stroke="${dark}" stroke-width="1"/>`;
    s += `<path d="M-1.6 -3 L 1.6 -5 M -1.6 -7 L 1.6 -9" stroke="${dark}" stroke-width=".8"/>`;
    if (awn) s += `<path d="M0 -13 L -2 -20 M 0 -13 L 1.5 -21 M -1.6 -9 L -5 -15 M 1.6 -9 L 5 -15" stroke="${dark}" stroke-width=".7"/>`;
    return s + "</g>";
  };
  switch (stage){
    case "saat":
      return `<ellipse cx="${f(x)}" cy="${f(y - 1)}" rx="1.4" ry="1" fill="${C.goldLight}" stroke="${C.goldDark}" stroke-width=".6"/>`;
    case "keim":
      return g(`<path d="M0 0 L 0 -5" stroke="${C.leaf}" stroke-width="1.8"/><path d="M0 -4 Q -4 -8 -5 -6 M 0 -4 Q 4 -9 5 -7" fill="none" stroke="${C.leafLight}" stroke-width="2" stroke-linecap="round"/>`);
    case "jung":
      return g(`<path d="M0 0 L 0 ${f(-12 * h)}" stroke="${C.leaf}" stroke-width="2"/>${leafs(3, 9 * h, C.leafLight)}`);
    case "halm":
      return g(`<path d="M0 0 L 0 ${f(-24 * h)}" stroke="${C.leafDark}" stroke-width="2.2"/>${leafs(4, 12 * h, C.leaf)}`);
    case "aehre":
      return g(`<path d="M0 0 L 0 ${f(-30 * h)}" stroke="${C.leafDark}" stroke-width="2.2"/>${leafs(3, 13 * h, C.leaf)}${ear(30, C.leafLight, C.leafDark)}`);
    case "reif":
      return g(`<path d="M0 0 Q 1 ${f(-18 * h)} 2 ${f(-31 * h)}" fill="none" stroke="${C.goldDark}" stroke-width="2.2"/>${leafs(2, 11 * h, C.gold)}<g transform="translate(2 0)">${ear(31, C.gold, C.goldDark, 18)}</g>`);
    case "stoppel":
      return g(`<path d="M0 0 L 0 -6 M 2 0 L 2.5 -5" stroke="${C.goldDark}" stroke-width="1.8"/>`);
    case "verdorrt":
      return g(`<path d="M0 0 Q 0 ${f(-12 * h)} ${f(5 * h)} ${f(-18 * h)} Q ${f(8 * h)} ${f(-20 * h)} ${f(10 * h)} ${f(-13 * h)}" fill="none" stroke="${C.dead}" stroke-width="2"/><path d="M0 -5 Q -5 -4 -7 0 M 0 -9 Q 5 -10 7 -5" fill="none" stroke="${C.deadDark}" stroke-width="1.6" stroke-linecap="round"/>`);
    case "verfault":
      return g(`<path d="M0 0 Q -6 -6 -14 -4 M 0 0 Q 6 -5 13 -2" fill="none" stroke="${C.rot}" stroke-width="2.2" stroke-linecap="round"/>`);
  }
  return "";
}

/* ---------- Felder ---------- */

/* Bodenzustand: trocken, schlamm, gepflueg, gesaet, brache.
   Ausschnitt aus einem in Blender gerenderten Streifen derselben Diorama-Scheibe (img/feld-*.webp):
   oben 18 px Oberfläche in die Tiefe, vorn die oberen 12 px der Schnittkante. */
export function fieldSoil(kind, x0, x1, y, seed = 1){
  const name = "feld-" + (SPRITES["feld-" + kind] ? kind : "trocken");
  const m = SPRITES[name];
  const w = x1 - x0;
  const off = Math.max(0, (seed * 53) % Math.max(1, m.w - w - 2));
  return `<svg x="${f(x0)}" y="${f(y - m.ay)}" width="${f(w)}" height="${m.h}" viewBox="${off} 0 ${f(w)} ${m.h}" preserveAspectRatio="none" overflow="hidden">` +
    `<image href="${IMG}${name}.webp" width="${m.w}" height="${m.h}" preserveAspectRatio="none"/></svg>` +
    `<path d="M${f(x0)} ${y} L ${f(x1)} ${y}" stroke="${C.ink}" stroke-width="1.4" opacity=".45"/>`;
}


/* Pflanzenreihe auf einem Feld */
export function fieldPlants(stage, x0, x1, y, seed = 3, k = 1){
  if (!stage || stage === "saat") return "";
  const r = rand(seed);
  let s = "";
  const step = (stage === "stoppel" ? 9 : 11) * Math.min(k, 1.15);
  for (let x = x0 + 7; x < x1 - 4; x += step + r() * 3) s += `<g transform="translate(${f(x)} ${f(y)}) scale(${k})">${plant(stage, 0, 0, r)}</g>`;
  return s;
}

/* ---------- Bilder aus Blender (Sprites) ---------- */

/* Zeichnet ein Sprite so, dass sein Ankerpunkt auf (x, y) liegt. kx/ky = Streckung, flip = gespiegelt (um x). */
export function sprite(name, x, y, kx = 1, ky = kx, flip = false){
  const m = SPRITES[name];
  if (!m) return "";
  const img = `<image href="${IMG}${name}.webp" x="${f(x - m.ax * kx)}" y="${f(y - m.ay * ky)}" width="${f(m.w * kx)}" height="${f(m.h * ky)}" preserveAspectRatio="none"/>`;
  return flip ? `<g transform="translate(${f(2 * x)} 0) scale(-1 1)">${img}</g>` : img;
}

/* Wiegen im Wind (Palmen, Papyrus, Getreide). Ohne Bewegung, wenn das Gerät „Bewegung reduzieren“ meldet. */
export const MOTION = !(globalThis.matchMedia && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches);
export function sway(svg, x, y, deg = 1.5, dur = 5, phase = 0){
  if (!MOTION) return svg;
  const v = [0, deg, 0, -deg * 0.7, 0].map(a => `${f(a)} ${f(x)} ${f(y)}`).join(";");
  return `<g>${svg}<animateTransform attributeName="transform" type="rotate" values="${v}" dur="${dur}s" begin="${f(-phase)}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1"/></g>`;
}

/* ---------- Pflanzen am Rand ---------- */

/* Dattelpalme (Sprite 100 px hoch). lean < 0 = nach links geneigt */
export function palm({ x = 0, y = 0, h = 110, lean = 6, dates = true } = {}){
  const k = h / 100;
  return sway(sprite(dates ? "palme" : "palme-ohne", x, y, k, k, lean < 0), x, y, 1.1, 6 + (x % 3), x % 5);
}

export function papyrus({ x = 0, y = 0, h = 60, n = 5, seed = 2 } = {}){
  const k = h / 60;
  return sway(sprite(seed % 2 ? "papyrus-b" : "papyrus", x, y, k * (0.8 + n * 0.05), k), x, y, 2.2, 4 + (seed % 3), seed);
}

/* ---------- Gebäude ---------- */

/* Lehmziegelhaus. x = linke untere Ecke. Sprite: 80 × 48 px Wand, Tür rechts (links = gespiegelt) */
export function house({ x = 0, y = 0, w = 70, h = 46, roof = true, door = "right", ruined = false, seed = 4 } = {}){
  const name = ruined ? "haus-ruine" : roof ? "haus" : "haus-rohbau";
  const kx = w / 80, ky = h / 48;
  return sprite(name, door === "left" ? x + w : x, y, kx, ky, door === "left");
}

/* Kuppelspeicher, vorn aufgeschnitten (Sprite 44 × 58 px). Das Getreide zeichnet das Spiel in die Öffnung. x = Mitte, fill 0..1 */
export function granary({ x = 0, y = 0, w = 44, h = 58, fill = 0.5, ladder = true, cut = true } = {}){
  let s = sprite(ladder ? "speicher" : "speicher-ohne-leiter", x, y, w / 44, h / 58);
  if (cut && fill > 0){
    const L = x - w / 2, Rr = x + w / 2;
    const iL = L + 7, iR = Rr - 7, iT = y - h + 12, iB = y - 5;
    const inner = `M${f(iL)} ${f(iB)} L ${f(iL)} ${f(y - h * 0.48)} Q ${f(iL)} ${f(iT)} ${f(x)} ${f(iT)} Q ${f(iR)} ${f(iT)} ${f(iR)} ${f(y - h * 0.48)} L ${f(iR)} ${f(iB)} Z`;
    const id = "g" + Math.round(x * 10 + y);
    const top = iB - (iB - iT) * Math.min(1, fill);
    let grains = "";
    const r = rand(Math.round(x));
    for (let i = 0; i < 34; i++) grains += `<ellipse cx="${f(iL + r() * (iR - iL))}" cy="${f(top + 3 + r() * (iB - top))}" rx="1.4" ry=".9" fill="${r() < 0.5 ? C.goldDark : C.goldLight}" opacity=".8"/>`;
    s += `<clipPath id="${id}"><path d="${inner}"/></clipPath>`;
    s += `<g clip-path="url(#${id})"><path d="M${f(iL - 2)} ${f(iB + 2)} L ${f(iL - 2)} ${f(top + 6)} Q ${f(x)} ${f(top - 8)} ${f(iR + 2)} ${f(top + 6)} L ${f(iR + 2)} ${f(iB + 2)} Z" fill="url(#grainGrad)" stroke="${C.goldDark}" stroke-width="1.1"/>${grains}` +
      `<path d="M${f(iL + 2)} ${f(top + 4)} Q ${f(x)} ${f(top - 5)} ${f(iR - 2)} ${f(top + 4)}" fill="none" stroke="#fff3c4" stroke-width="1.2" opacity=".8"/></g>`;
  }
  return s;
}

/* gemeinsamer Speicherhof: drei Kuppeln hinter einer Mauer */
export function storeYard({ x = 0, y = 0, fill = 0.6 } = {}){
  let s = "";
  s += granary({ x: x + 26, y, w: 40, h: 54, fill: Math.min(1, fill * 1.1), ladder: false });
  s += granary({ x: x + 70, y, w: 44, h: 60, fill, ladder: false });
  s += granary({ x: x + 116, y, w: 40, h: 54, fill: Math.max(0, fill * 0.9), ladder: true });
  s += sprite("mauer", x - 4, y, 1, 1);
  return s;
}

/* Deich: Erddamm mit Ziegelkrone. x0..x1 Fuß, y = Fuß, top = Kronenhöhe (Sprite 82 × 70 px) */
export function dike({ x0 = 0, x1 = 60, y = 0, top = -60, seed = 9 } = {}){
  return sprite("deich", x0, y, (x1 - x0) / 82, Math.max(0.05, (y - top) / 70));
}

/* kleiner Erdwall um den Hof (Sprite 30 × 25 px) */
export function earthWall({ x = 0, y = 0, w = 30, h = 16 } = {}){
  return sprite("erdwall", x, y, w / 30, Math.max(0.05, h / 25));
}

/* Feldhütte (einfacher Unterstand am Feld) */
export function fieldHut({ x = 0, y = 0, ruined = false } = {}){
  return sprite(ruined ? "huette-ruine" : "huette", x, y);
}


/* ---------- Schaduf ---------- */

/* x = Fuß des Pfostens, y = Boden, t = 0 (Eimer unten im Wasser) … 1 (Eimer oben, gießt in den Trog).
   Der Eimer hängt etwa 82 px links vom Pfosten; dort muss das Ufer abfallen. */
export function shaduf({ x = 0, y = 0, t = 0, reach = 92, high = 125, rope = 100, operator = true, n = 0, pour = null } = {}){
  const pouring = pour == null ? t > 0.9 : pour;
  const pivot = [x, y - high];
  const ang = (-24 + (1 - t) * 52) * R;
  const tip = [pivot[0] - Math.cos(ang) * reach, pivot[1] + Math.sin(ang) * reach];
  const tail = [pivot[0] + Math.cos(ang) * 40, pivot[1] - Math.sin(ang) * 40];
  const bucket = [tip[0], tip[1] + rope];
  const tx = tip[0] + 6;
  let s = "";
  // Sockel aus Lehmziegeln, Pfosten mit Gabel
  s += `<path d="M${x - 12} ${y} L ${x - 9} ${y - 26} L ${x + 9} ${y - 26} L ${x + 12} ${y} Z" fill="${C.brick}" ${stroke(1.8)}/>`;
  s += `<path d="M${x - 9} ${y - 13} L ${x + 9} ${y - 13}" stroke="${C.brickDark}" stroke-width="1.2"/>`;
  s += `<path d="M${x} ${y - 24} L ${pivot[0]} ${pivot[1] + 2}" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/><path d="M${x} ${y - 24} L ${pivot[0]} ${pivot[1] + 2}" stroke="${C.wood}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M${pivot[0] - 6} ${pivot[1] - 6} L ${pivot[0]} ${pivot[1] + 2} L ${pivot[0] + 6} ${pivot[1] - 6}" fill="none" stroke="${C.woodDark}" stroke-width="3.4" stroke-linecap="round"/>`;
  // Trog an der Uferkante, Rinne zum Feld
  s += `<path d="M${f(tx + 2)} ${y - 2} L ${x - 14} ${y - 2}" stroke="${pouring ? C.water : C.soilDark}" stroke-width="3" stroke-linecap="round" opacity=".9"/>`;
  s += `<path d="M${f(tx)} ${y - 11} L ${f(tx + 20)} ${y - 11} L ${f(tx + 18)} ${y - 1} L ${f(tx + 2)} ${y - 1} Z" fill="${C.brickLight}" ${stroke(1.5)}/>`;
  if (pouring) s += `<path d="M${f(tx + 3)} ${y - 9} L ${f(tx + 17)} ${y - 9}" stroke="${C.water}" stroke-width="3"/>`;
  if (operator) s += person({ x: tip[0] + 32, y, pose: { lean: 10, legB: [-14, -5], legF: [14, 5], armB: [112, 128], armF: [118, 132] }, n, flip: true });
  // Seil und Eimer
  const tilt = pouring ? -35 : 0;
  s += `<path d="M${pt(tip)} L ${pt(bucket)}" stroke="${C.goldDark}" stroke-width="1.8"/>`;
  s += `<g transform="rotate(${tilt} ${f(bucket[0])} ${f(bucket[1])})"><path d="M${f(bucket[0] - 7)} ${f(bucket[1])} L ${f(bucket[0] + 7)} ${f(bucket[1])} Q ${f(bucket[0] + 6)} ${f(bucket[1] + 12)} ${f(bucket[0])} ${f(bucket[1] + 13)} Q ${f(bucket[0] - 6)} ${f(bucket[1] + 12)} ${f(bucket[0] - 7)} ${f(bucket[1])} Z" fill="${C.wood}" ${stroke(1.6)}/>
    ${t > 0.3 ? `<path d="M${f(bucket[0] - 6)} ${f(bucket[1] + 2)} L ${f(bucket[0] + 6)} ${f(bucket[1] + 2)}" stroke="${C.waterHi}" stroke-width="2.2"/>` : ""}</g>`;
  if (pouring) s += `<path d="M${f(bucket[0] + 7)} ${f(bucket[1] - 1)} Q ${f(bucket[0] + 14)} ${f(bucket[1] + 6)} ${f(tx + 9)} ${y - 10}" fill="none" stroke="${C.water}" stroke-width="3.2" stroke-linecap="round"/>`;
  // Balken mit Gegengewicht (Lehmklumpen)
  s += `<path d="M${pt(tip)} L ${pt(tail)}" stroke="${C.ink}" stroke-width="6.5" stroke-linecap="round"/><path d="M${pt(tip)} L ${pt(tail)}" stroke="${C.wood}" stroke-width="3.6" stroke-linecap="round"/>`;
  s += `<path d="M${f(tail[0] - 3)} ${f(tail[1] - 4)} Q ${f(tail[0] + 15)} ${f(tail[1] - 11)} ${f(tail[0] + 14)} ${f(tail[1] + 9)} Q ${f(tail[0] + 4)} ${f(tail[1] + 17)} ${f(tail[0] - 4)} ${f(tail[1] + 7)} Z" fill="${C.soilDark}" ${stroke(1.8)}/>`;
  s += `<circle cx="${pivot[0]}" cy="${pivot[1]}" r="3" fill="${C.woodDark}" ${stroke(1.2)}/>`;
  return s;
}

/* ---------- Nilmesser ---------- */

/* Steinsäule mit Kerben (Sprite 320 px hoch). x = Mitte, yBottom = Fuß, yTop = Kopf.
   marks: { niedrig, gut, hoch } y-Werte; old: y der alten Hochwassermarke */
export function nilometer({ x = 0, yBottom = 0, yTop = -300, marks = {}, old = null } = {}){
  const w = 22;
  let s = sprite("nilmesser", x, yBottom, 1, (yBottom - yTop) / 320);
  const mark = (yy, col, label) => `<path d="M${x - w / 2 - 4} ${yy} L ${x + w / 2 + 4} ${yy}" stroke="${C.ink}" stroke-width="5.6" stroke-linecap="round"/><path d="M${x - w / 2 - 4} ${yy} L ${x + w / 2 + 4} ${yy}" stroke="${col}" stroke-width="3.4" stroke-linecap="round"/>` +
    (label ? `<text x="${x + w / 2 + 8}" y="${yy + 5}" class="nm-label" fill="${col}">${label}</text>` : "");
  if (marks.niedrig != null) s += mark(marks.niedrig, "#d0662f", marks.labels ? "zu wenig" : "");
  if (marks.gut != null) s += mark(marks.gut, "#4f9a32", marks.labels ? "gut" : "");
  if (marks.hoch != null) s += mark(marks.hoch, "#d0662f", marks.labels ? "zu viel" : "");
  if (old != null) s += `<path d="M${x - 8} ${old} l 16 0 M ${x - 5} ${old - 4} l 10 0" stroke="${C.ink}" stroke-width="1.8"/>`;
  return s;
}

/* ---------- Himmel, Sirius, Sonne ---------- */

export function skyDefs(){
  return `<linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#8fc0d6"/><stop offset=".55" stop-color="#c3dde2"/><stop offset=".75" stop-color="#e8ecdc"/></linearGradient>
    <linearGradient id="skyFlood" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#b6cdc8"/><stop offset=".55" stop-color="#dcdfc9"/><stop offset=".75" stop-color="#efe5c8"/></linearGradient>
    <linearGradient id="skyHot" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#a7cfdb"/><stop offset=".55" stop-color="#e3e4cf"/><stop offset=".75" stop-color="#f6e0b0"/></linearGradient>
    <linearGradient id="skyDawn" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#0e1634"/><stop offset=".42" stop-color="#2c3264"/><stop offset=".56" stop-color="#7a5476"/><stop offset=".68" stop-color="#d9866a"/></linearGradient>
    <radialGradient id="siriusGlow"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".35" stop-color="#cfe6ff" stop-opacity=".5"/><stop offset="1" stop-color="#cfe6ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="sunGlow"><stop offset="0" stop-color="#fffbe6" stop-opacity="1"/><stop offset=".25" stop-color="#fff3c8" stop-opacity=".75"/><stop offset="1" stop-color="#fff0c0" stop-opacity="0"/></radialGradient>
    <radialGradient id="cloudGrad"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".6" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <linearGradient id="grainGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.goldLight}"/><stop offset=".5" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.goldDark}"/></linearGradient>`;
}

export function sirius(x, y){
  const tw = MOTION ? `<animate attributeName="opacity" values="1;.55;1;.8;1" dur="3.2s" repeatCount="indefinite"/>` : "";
  const rot = MOTION ? `<animateTransform attributeName="transform" type="rotate" values="0 ${x} ${y};8 ${x} ${y};0 ${x} ${y}" dur="6s" repeatCount="indefinite"/>` : "";
  return `<circle cx="${x}" cy="${y}" r="38" fill="url(#siriusGlow)">${tw}</circle>
    <g><path d="M${x} ${y - 22} L ${x + 2.5} ${y - 2.5} L ${x + 22} ${y} L ${x + 2.5} ${y + 2.5} L ${x} ${y + 22} L ${x - 2.5} ${y + 2.5} L ${x - 22} ${y} L ${x - 2.5} ${y - 2.5} Z" fill="#fff"/>${rot}</g>
    <circle cx="${x}" cy="${y}" r="4.4" fill="#fff"/>`;
}

export function stars(w, h, seed = 5){
  const r = rand(seed);
  let s = "";
  for (let i = 0; i < 70; i++){
    const o = f(0.35 + r() * 0.5);
    const tw = MOTION && i % 5 === 0 ? `<animate attributeName="opacity" values="${o};.1;${o}" dur="${f(2 + r() * 3)}s" repeatCount="indefinite"/>` : "";
    s += `<circle cx="${f(r() * w)}" cy="${f(r() * h)}" r="${f(0.6 + r() * 1.1)}" fill="#fff" opacity="${o}">${tw}</circle>`;
  }
  return s;
}

export function sun(x, y){
  const pulse = MOTION ? `<animate attributeName="r" values="70;78;70" dur="7s" repeatCount="indefinite"/>` : "";
  return `<circle cx="${x}" cy="${y}" r="70" fill="url(#sunGlow)">${pulse}</circle><circle cx="${x}" cy="${y}" r="19" fill="#fffaf0"/>`;
}

/* Schleierwolken, die langsam ziehen */
export function clouds(seed = 3, n = 3, alpha = 0.7){
  const r = rand(seed);
  let s = "";
  for (let i = 0; i < n; i++){
    const x = r() * 1150, y = 140 + r() * 70, k = 0.7 + r() * 0.8;
    let c = "";
    for (let j = 0; j < 5; j++) c += `<ellipse cx="${f(x + (j - 2) * 34 * k + r() * 10)}" cy="${f(y + (r() - 0.5) * 8)}" rx="${f((40 + r() * 30) * k)}" ry="${f((9 + r() * 7) * k)}" fill="url(#cloudGrad)"/>`;
    const dur = 160 + r() * 80;
    const mv = MOTION ? `<animateTransform attributeName="transform" type="translate" values="-260 0;1260 0" dur="${f(dur)}s" begin="${f(-r() * dur)}s" repeatCount="indefinite"/>` : "";
    s += `<g opacity="${alpha}"><g transform="translate(${f(-x + 200)} 0)">${c}</g>${mv}</g>`;
  }
  return s;
}

/* Ein kleiner Schwarm Ibisse zieht über den Himmel (nur mit Bewegung) */
export function birds(seed = 1, dark = false){
  if (!MOTION) return "";
  const r = rand(seed);
  const col = dark ? "#1a1830" : "#4a3a30";
  let s = "";
  for (let i = 0; i < 5; i++){
    const dx = i * 22 + r() * 8, dy = (i % 2) * 10 + r() * 6;
    const wing = `<path fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"><animate attributeName="d" values="M-7 0 Q -3 -5 0 0 Q 3 -5 7 0;M-7 2 Q -3 3 0 0 Q 3 3 7 2;M-7 0 Q -3 -5 0 0 Q 3 -5 7 0" dur="${f(0.7 + r() * 0.3)}s" repeatCount="indefinite"/></path>`;
    s += `<g transform="translate(${f(-dx)} ${f(dy)})">${wing}<path d="M0 0 q 4 1 7 4" stroke="${col}" stroke-width="1.4" fill="none"/></g>`;
  }
  const dur = 38;
  return `<g opacity=".8">${s}<animateMotion path="M-140 200 C 300 150 700 230 1300 160" dur="${dur}s" begin="${f(-r() * 10)}s" repeatCount="indefinite"/></g>`;
}


/* ---------- Kleine Symbole für die Oberfläche ---------- */

/* Schale: voll 0..1 */
export function bowl(fill = 1, size = 40){
  const s = size / 40;
  const g = fill <= 0 ? "" : `<path d="M${f(7 + (1 - fill) * 4)} ${f(19 - fill * 6)} Q 20 ${f(9 - fill * 8)} ${f(33 - (1 - fill) * 4)} ${f(19 - fill * 6)} Z" fill="${C.gold}" stroke="${C.goldDark}" stroke-width="1.2"/>`;
  return `<svg viewBox="0 0 40 32" width="${f(40 * s)}" height="${f(32 * s)}" aria-hidden="true">${g}
    <path d="M3 18 L 37 18 Q 35 30 20 30 Q 5 30 3 18 Z" fill="${C.brick}" ${stroke(2)}/>
    <path d="M8 23 Q 20 27 32 23" fill="none" stroke="${C.brickDark}" stroke-width="1.2"/></svg>`;
}

export function sack(size = 28){
  return `<svg viewBox="0 0 28 32" width="${size}" height="${f(size * 32 / 28)}" aria-hidden="true">
    <path d="M8 6 L 20 6 L 18 10 Q 26 15 25 24 Q 24 30 14 30 Q 4 30 3 24 Q 2 15 10 10 Z" fill="${C.linenShade}" ${stroke(1.8)}/>
    <path d="M9 6 Q 14 2 19 6" fill="none" ${stroke(1.6)}/><path d="M10 10 L 18 10" stroke="${C.goldDark}" stroke-width="2"/></svg>`;
}

export function jar(size = 28){
  return `<svg viewBox="0 0 28 36" width="${size}" height="${f(size * 36 / 28)}" aria-hidden="true">
    <path d="M9 4 L 19 4 L 18 9 Q 26 14 24 24 Q 22 33 14 34 Q 6 33 4 24 Q 2 14 10 9 Z" fill="${C.brick}" ${stroke(1.8)}/>
    <path d="M8 4 L 20 4" ${stroke(2.6)}/><path d="M6 18 Q 14 21 22 18" fill="none" stroke="${C.brickDark}" stroke-width="1.4"/></svg>`;
}

/* ---------- Berufe ---------- */

export function potter({ x = 0, y = 0, n = 2 } = {}){
  return `<path d="M${x - 14} ${y} L ${x - 14} ${y - 15} L ${x + 2} ${y - 15} L ${x + 2} ${y} " fill="none" stroke="${C.woodDark}" stroke-width="3"/>
    ${person({ x: x - 6, y: y - 0, pose: "sitzen", n })}
    <path d="M${x + 22} ${y} L ${x + 26} ${y - 16} L ${x + 34} ${y - 16} L ${x + 38} ${y} Z" fill="${C.wood}" ${stroke(1.6)}/>
    <ellipse cx="${x + 30}" cy="${y - 17}" rx="14" ry="3" fill="${C.woodDark}" ${stroke(1.4)}/>
    <path d="M${x + 24} ${y - 19} Q ${x + 21} ${y - 30} ${x + 26} ${y - 36} L ${x + 34} ${y - 36} Q ${x + 39} ${y - 30} ${x + 36} ${y - 19} Z" fill="${C.brick}" ${stroke(1.6)}/>
    ${[0, 1, 2].map(i => `<g transform="translate(${x + 48 + i * 15} ${y - 2})"><path d="M-5 -14 L 5 -14 Q 9 -6 6 0 L -6 0 Q -9 -6 -5 -14 Z" fill="${C.brick}" ${stroke(1.3)}/></g>`).join("")}`;
}

export function weaver({ x = 0, y = 0, n = 3 } = {}){
  // senkrechter Webrahmen mit Fäden
  let threads = "";
  for (let i = 0; i < 7; i++) threads += `<path d="M${x + 30 + i * 5} ${y - 58} L ${x + 30 + i * 5} ${y - 4}" stroke="${C.linenShade}" stroke-width="1"/>`;
  return `${person({ x: x + 6, y, pose: "spinnen", n })}
    <path d="M${x + 26} ${y} L ${x + 26} ${y - 62} M ${x + 66} ${y} L ${x + 66} ${y - 62}" stroke="${C.woodDark}" stroke-width="3.4"/>
    <path d="M${x + 22} ${y - 60} L ${x + 70} ${y - 60} M ${x + 24} ${y - 4} L ${x + 68} ${y - 4}" stroke="${C.wood}" stroke-width="3.4"/>
    ${threads}
    <path d="M${x + 28} ${y - 40} L ${x + 64} ${y - 40} L ${x + 64} ${y - 6} L ${x + 28} ${y - 6} Z" fill="${C.linen}" ${stroke(1.2)}/>
    <path d="M${x + 28} ${y - 30} L ${x + 64} ${y - 30} M ${x + 28} ${y - 20} L ${x + 64} ${y - 20}" stroke="${C.linenShade}" stroke-width="1"/>`;
}

/* Landvermesser („Seilspanner“): eine Person spannt das geknotete Messseil von einem Pflock aus.
   Neben dem Pflock steht der neue Grenzstein. */
export function surveyor({ x = 0, y = 0, n = 4 } = {}){
  const hd = hands("spannen").front;
  const hx = x + hd[0], hy = y + hd[1];
  const px = x + 88, py = y - 16;                  // Pflockkopf
  let knots = "";
  for (let i = 1; i < 7; i++){
    const t = i / 7, kx = hx + (px - hx) * t, ky = hy + (py - hy) * t + Math.sin(t * Math.PI) * 1.5;
    knots += `<circle cx="${f(kx)}" cy="${f(ky)}" r="2.1" fill="${C.goldDark}" ${stroke(0.8)}/>`;
  }
  return `<path d="M${px} ${y + 3} L ${px - 2.5} ${py} L ${px + 2.5} ${py} Z" fill="${C.wood}" ${stroke(1.4)}/>
    <path d="M${px - 3.5} ${py} L ${px + 3.5} ${py}" ${stroke(2.2)}/>
    <path d="M${f(hx)} ${f(hy)} Q ${f((hx + px) / 2)} ${f((hy + py) / 2 + 3)} ${px} ${py + 2}" fill="none" stroke="${C.goldDark}" stroke-width="2.2"/>
    ${knots}
    ${person({ x, y, pose: "spannen", n })}
    <ellipse cx="${x - 9}" cy="${y - 27}" rx="5.5" ry="7" fill="none" stroke="${C.goldDark}" stroke-width="2.6"/>
    <ellipse cx="${x - 9}" cy="${y - 27}" rx="3" ry="4.2" fill="none" stroke="${C.gold}" stroke-width="1.5"/>
    <path d="M${px + 8} ${y} L ${px + 10} ${y - 15} L ${px + 20} ${y - 15} L ${px + 22} ${y} Z" fill="${C.stone}" ${stroke(1.5)}/>
    <path d="M${px + 13} ${y - 10} L ${px + 17} ${y - 10} M ${px + 15} ${y - 12} L ${px + 15} ${y - 6}" stroke="${C.stoneDark}" stroke-width="1.3"/>`;
}

/* Korb mit Ladung, Mittelpunkt (0|0) – wird beim Ziehen mitgeführt */
export function basketLoad(kind = "erde"){
  if (kind === "korn") return `<path d="M-13 -8 Q 0 -20 13 -8 Z" fill="${C.goldLight}" ${stroke(1.3)}/><path d="M-6 -12 l 2 -1 M 2 -14 l 2 1 M 5 -10 l 2 -1" stroke="${C.goldDark}" stroke-width="1.4"/>
    <path d="M-15 -8 L 15 -8 L 11 8 L -11 8 Z" fill="${C.reed}" ${stroke(1.6)}/><path d="M-13 -2 L 13 -2 M -12 3 L 12 3" stroke="${C.reedDark}" stroke-width="1.2"/>`;
  const top = kind === "ziegel"
    ? `<rect x="-11" y="-14" width="10" height="6" fill="${C.brick}" ${stroke(1.1)}/><rect x="1" y="-14" width="10" height="6" fill="${C.brickLight}" ${stroke(1.1)}/><rect x="-5" y="-19" width="10" height="6" fill="${C.brick}" ${stroke(1.1)}/>`
    : `<path d="M-13 -8 Q 0 -22 13 -8 Z" fill="${C.soilDark}" ${stroke(1.3)}/>`;
  return `${top}<path d="M-15 -8 L 15 -8 L 11 8 L -11 8 Z" fill="${C.reed}" ${stroke(1.6)}/>
    <path d="M-13 -2 L 13 -2 M -12 3 L 12 3" stroke="${C.reedDark}" stroke-width="1.2"/>`;
}

/* Haufen mit Erde oder Lehmziegeln, daneben ein gefüllter Korb (Startpunkt fürs Ziehen) */
export function loadPile({ x = 0, y = 0, kind = "erde" } = {}){
  const pile = kind === "ziegel"
    ? [0, 1, 2].map(r => [0, 1, 2 - r].slice(0, 3 - r).map((_, c) => `<rect x="${x - 26 + r * 9 + c * 18}" y="${y - 8 - r * 8}" width="17" height="8" fill="${(r + c) % 2 ? C.brickLight : C.brick}" ${stroke(1.2)}/>`).join("")).join("")
    : `<path d="M${x - 30} ${y} Q ${x - 14} ${y - 26} ${x} ${y - 26} Q ${x + 16} ${y - 24} ${x + 30} ${y} Z" fill="${C.soilDark}" ${stroke(1.8)}/>
       <path d="M${x - 12} ${y - 14} l 7 -2 M ${x + 6} ${y - 18} l 6 1 M ${x - 2} ${y - 8} l 8 0" stroke="${C.kemetShine}" stroke-width="1.4"/>`;
  return pile + `<g transform="translate(${x + 40} ${y - 8})">${basketLoad(kind)}</g>`;
}

/* Korb zum Flechten; p = 0..1 fertig */
export function weaveBasket({ x = 0, y = 0, p = 0 } = {}){
  let s = `<path d="M${x - 18} ${y} L ${x + 18} ${y}" ${stroke(2)}/>`;
  for (let i = 0; i < 7; i++){ const sx = x - 15 + i * 5; s += `<path d="M${sx} ${y} L ${sx - (3 - i) * 1.4} ${y - 26}" stroke="${C.reedDark}" stroke-width="1.8"/>`; }
  const rows = Math.round(p * 8);
  for (let r = 0; r < rows; r++){
    const ry = y - 3 - r * 3, w = 15 + r * 0.6;
    s += `<path d="M${f(x - w)} ${ry} Q ${x} ${ry + 2} ${f(x + w)} ${ry}" fill="none" stroke="${r % 2 ? C.reed : C.reedDark}" stroke-width="2.6" stroke-linecap="round"/>`;
  }
  // Schilfbündel daneben
  s += `<path d="M${x + 24} ${y} L ${x + 44} ${y - 30} M ${x + 28} ${y} L ${x + 46} ${y - 27} M ${x + 32} ${y} L ${x + 48} ${y - 24}" stroke="${C.reed}" stroke-width="2.4" stroke-linecap="round"/>`;
  return s;
}

/* fertige Körbe in einer Reihe (für die Trockenzeit) */
export function basketRow({ x = 0, y = 0, n = 0 } = {}){
  let s = "";
  for (let i = 0; i < n; i++){
    const bx = x + (i % 6) * 22, by = y - Math.floor(i / 6) * 16;
    s += `<path d="M${bx - 9} ${by - 12} L ${bx + 9} ${by - 12} L ${bx + 7} ${by} L ${bx - 7} ${by} Z" fill="${C.reed}" ${stroke(1.3)}/><path d="M${bx - 8} ${by - 6} L ${bx + 8} ${by - 6}" stroke="${C.reedDark}" stroke-width="1.1"/>`;
  }
  return s;
}

/* Tauschware für Jahr 4: Leinen und Kupfersicheln */
export function linenBolt({ x = 0, y = 0 } = {}){
  return `<path d="M${x - 16} ${y} L ${x + 16} ${y} L ${x + 16} ${y - 12} L ${x - 16} ${y - 12} Z" fill="${C.linen}" ${stroke(1.5)}/>
    <ellipse cx="${x + 16}" cy="${y - 6}" rx="3.5" ry="6" fill="${C.linenShade}" ${stroke(1.3)}/>`;
}
export function copperSickles({ x = 0, y = 0 } = {}){
  return [0, 1].map(i => `<g transform="translate(${x + i * 16} ${y})"><path d="M0 0 L 0 -8" stroke="${C.woodDark}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M0 -8 Q 12 -20 2 -26" fill="none" stroke="${C.ink}" stroke-width="4.4" stroke-linecap="round"/><path d="M0 -8 Q 12 -20 2 -26" fill="none" stroke="${C.copper}" stroke-width="2.6" stroke-linecap="round"/></g>`).join("");
}

export function steward({ x = 0, y = 0, n = 5 } = {}){
  return `${person({ x, y, pose: "messen", n })}
    <g transform="translate(${x + 36} ${y})"><path d="M-8 -26 L 8 -26 L 6 -22 Q 14 -16 13 -8 Q 12 0 0 0 Q -12 0 -13 -8 Q -14 -16 -6 -22 Z" fill="${C.linenShade}" ${stroke(1.6)}/>
    <path d="M-7 -26 Q 0 -32 7 -26 Z" fill="${C.gold}" ${stroke(1.2)}/></g>
    <g transform="translate(${x + 60} ${y})"><path d="M-8 -26 L 8 -26 L 6 -22 Q 14 -16 13 -8 Q 12 0 0 0 Q -12 0 -13 -8 Q -14 -16 -6 -22 Z" fill="${C.linenShade}" ${stroke(1.6)}/></g>`;
}
