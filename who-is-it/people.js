/* Who is it? – creating and drawing the people. No screen code in here (so it can be tested). */
import { CONFIG, FEATURES } from "./content.js";
import { roundRng, shuffle, pickWeighted, mulberry32, hashInt } from "../shared/random.js";
import { levelOf } from "../shared/session.js";

export const FEATURE_KEYS = Object.keys(FEATURES);

/* ---------- People ---------- */
function normalise(p){
  if (p.headwear !== "none" && ["bald", "bun", "spiky"].includes(p.hairStyle)) p.hairStyle = "short";
  if (p.top === "shirt") p.necklace = "none";   // a necklace would disappear under the shirt and tie
  return p;
}
export function randomPerson(rng){
  const p = {};
  for (const k of FEATURE_KEYS) p[k] = pickWeighted(rng, FEATURES[k].values);
  return normalise(p);
}
function visible(p){
  const v = {};
  for (const k of FEATURE_KEYS) v[k] = p[k];
  if (p.hairStyle === "bald" && p.facialHair === "none") v.hairColour = "-";
  return v;
}
export function differences(a, b){
  const va = visible(a), vb = visible(b);
  return FEATURE_KEYS.filter(k => va[k] !== vb[k]).length;
}
export function lookKey(p){ const v = visible(p); return FEATURE_KEYS.map(k => v[k]).join("|"); }
/* ---------- Game modes and codes ----------
   The game code also tells the mode, so the partner who joins gets the same mode automatically:
   x000–x499 = team game, x500–x999 = versus (x = level). */
export const modeOf = code => (code % 1000 < 500 ? "team" : "versus");
export const codeFor = (level, mode, rnd = Math.random()) => level * 1000 + (mode === "versus" ? 500 : 0) + Math.floor(rnd * 500);

/* All people of a round.
   Only a few features differ (picked per round from the level's pool), everything else is the same for everybody.
   Every look of a differing feature is shared by at least a quarter of the people (and at least 2),
   so there are no "unique" features and a yes/no question always rules out a group.
   Nobody is special: the searched person is picked at random afterwards. */
function pickValues(k, keys, base, rng, n){
  let vals = FEATURES[k].values.map(v => v.id);
  const hatPossible = keys.includes("headwear") || base.headwear !== "none";
  if (k === "hairStyle"){
    if (hatPossible) vals = vals.filter(v => !["bald", "bun", "spiky"].includes(v));
    if (keys.includes("hairColour") || keys.includes("facialHair")) vals = vals.filter(v => v !== "bald");   // hair colour must stay visible
  }
  if (k === "top" && keys.includes("necklace")) vals = vals.filter(v => v !== "shirt");
  shuffle(vals, rng);
  return vals.slice(0, n);
}
function splitCounts(total, k, rng){
  const min = Math.max(2, Math.ceil(total / 4));
  const counts = new Array(k).fill(min);
  let rest = total - min * k;
  while (rest-- > 0) counts[Math.floor(rng() * k)]++;
  return counts;
}
function generatePeople(rng, L, count){
  for (let attempt = 0; attempt < 200; attempt++){
    const base = randomPerson(rng);
    const keys = shuffle([...L.pool], rng).slice(0, L.vary);
    // keep the fixed features compatible with the ones that vary
    if (keys.includes("headwear") && !keys.includes("hairStyle") && ["bald", "bun", "spiky"].includes(base.hairStyle)) base.hairStyle = "short";
    if (keys.includes("hairColour") && !keys.includes("hairStyle") && base.hairStyle === "bald") base.hairStyle = "short";
    if (keys.includes("necklace") && !keys.includes("top") && base.top === "shirt") base.top = "tshirt";
    const cols = {};
    let ok = true;
    for (const k of keys){
      const want = L.values[0] + Math.floor(rng() * (L.values[1] - L.values[0] + 1));
      const vals = pickValues(k, keys, base, rng, Math.min(want, Math.floor(count / 2)));
      if (vals.length < 2){ ok = false; break; }
      const counts = splitCounts(count, vals.length, rng);
      cols[k] = shuffle(vals.flatMap((v, i) => new Array(counts[i]).fill(v)), rng);
    }
    if (!ok) continue;
    const build = () => Array.from({ length: count }, (_, i) => {
      const p = { ...base };
      for (const k of keys) p[k] = cols[k][i];
      return normalise(p);
    });
    // make every person unique by swapping looks between people (keeps the numbers of each look)
    const dupes = ppl => { const seen = new Map(); let d = 0; ppl.forEach((p, i) => { const key = lookKey(p); if (seen.has(key)) d++; else seen.set(key, i); }); return d; };
    let people = build(), d = dupes(people);
    for (let step = 0; step < 3000 && d > 0; step++){
      const k = keys[Math.floor(rng() * keys.length)];
      const i = Math.floor(rng() * count), j = Math.floor(rng() * count);
      [cols[k][i], cols[k][j]] = [cols[k][j], cols[k][i]];
      const next = build(), nd = dupes(next);
      if (nd <= d){ people = next; d = nd; } else [cols[k][i], cols[k][j]] = [cols[k][j], cols[k][i]];
    }
    if (d > 0) continue;
    return people;
  }
  throw new Error("Could not create a fair set of people");
}

/* Team game: the describer's person is people[target] */
export function makeRound(code, round){
  const L = CONFIG.levels[levelOf(code)];
  const rng = roundRng(code, round);
  const people = generatePeople(rng, L, L.suspects);
  return { people, target: Math.floor(rng() * people.length) };
}

/* Versus: one board for both; secrets[0] belongs to player 1, secrets[1] to player 2 */
export function makeBoard(code, round){
  const L = CONFIG.levels[levelOf(code)];
  const rng = roundRng(code, round);
  const people = generatePeople(rng, L, L.board);
  const a = Math.floor(rng() * people.length);
  let b = Math.floor(rng() * (people.length - 1)); if (b >= a) b++;
  return { people, secrets: [a, b] };
}

/* ---------- Round cards (team game) ----------
   Every round after the first one has a special rule from CONFIG.twists. The rule comes from the
   game code, so both players see the same card. */
export const COLOUR_FEATURES = ["skin", "hairColour", "topColour"];

/* Can the person be found without a single colour word? */
export function solvableWithoutColours({ people, target }){
  const key = p => FEATURE_KEYS.filter(k => !COLOUR_FEATURES.includes(k)).map(k => p[k]).join("|");
  return people.filter(p => key(p) === key(people[target])).length === 1;
}
export function twistFor(code, round){
  if (round === 1 || !CONFIG.useTwists) return "free";
  const order = shuffle(Object.keys(CONFIG.twists).filter(t => t !== "free"), mulberry32(hashInt(code * 613 + 5)));
  const t = order[(round - 2) % order.length];
  if (t !== "nocolours" || solvableWithoutColours(makeRound(code, round))) return t;
  return order[(CONFIG.roundsPerGame - 1) % order.length];   // the card that is not used in this game
}

/* ---------- Drawing ----------
   Only the features in content.js may look different from person to person. Light, shadows and
   background are the same for everybody, so nobody can be found by a detail that has no word. */
let uid = 0;
function val(k, id){ return FEATURES[k].values.find(v => v.id === id); }
function shade(hex, amt){
  const n = parseInt(hex.slice(1), 16);
  const c = x => Math.max(0, Math.min(255, x + amt));
  const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
const mul = (hex, f) => "#" + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, "0")).join("");
function light(hex){
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.6;
}
export function avatarSVG(p){
  const id = "av" + (++uid);
  const skin = val("skin", p.skin).c, skinDark = mul(skin, 0.84), line = mul(skin, 0.5);
  const hair = val("hairColour", p.hairColour).c, hairDark = shade(hair, -34), hairLight = shade(hair, 38);
  const top = val("topColour", p.topColour).c, topDark = shade(top, -48);
  const mark = light(top) ? "rgba(27,42,65,.5)" : "rgba(255,255,255,.82)";
  const url = n => `url(#${id}${n})`;
  const lin = (n, a, b) => `<linearGradient id="${id}${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  let defs = lin("bg", "#dfeaf6", "#b9cde2") + lin("h", hairLight, hairDark) + lin("t", shade(top, 16), shade(top, -26))
    + `<radialGradient id="${id}s" cx=".42" cy=".34" r=".75"><stop offset="0" stop-color="${shade(skin, 14)}"/><stop offset=".62" stop-color="${skin}"/><stop offset="1" stop-color="${mul(skin, 0.87)}"/></radialGradient>`;
  let pattern = "";
  const body = "M10 130 C11 107 29 98 48 94 Q60 101 72 94 C91 98 109 107 110 130 Z";
  if (p.pattern === "striped"){
    defs += `<pattern id="${id}p" width="11" height="11" patternUnits="userSpaceOnUse"><rect y="2" width="11" height="4.6" fill="${mark}"/></pattern>`;
    pattern = `<path d="${body}" fill="${url("p")}"/>`;
  } else if (p.pattern === "spotted"){
    defs += `<pattern id="${id}p" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="2.7" fill="${mark}"/><circle cx="10" cy="10" r="2.7" fill="${mark}"/></pattern>`;
    pattern = `<path d="${body}" fill="${url("p")}"/>`;
  }
  const H = url("h");
  const s = [`<svg viewBox="0 0 120 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${defs}</defs>`];
  s.push(`<rect width="120" height="130" fill="${url("bg")}"/><circle cx="60" cy="58" r="47" fill="#fff" fill-opacity=".38"/>`);

  // hair behind the head
  if (p.hairStyle === "long") s.push(`<path d="M34 50 Q31 24 60 24 Q89 24 86 50 Q88 84 95 107 Q78 116 60 114 Q42 116 25 107 Q32 84 34 50 Z" fill="${H}"/><path d="M34 74 Q33 94 30 105 M39 82 Q39 98 37 109 M86 74 Q87 94 90 105 M81 82 Q81 98 83 109" stroke="${hairDark}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`);
  if (p.hairStyle === "bun") s.push(`<circle cx="60" cy="21" r="11.5" fill="${H}"/><path d="M51 20 Q59 11 68 18 M52 26 Q61 17 70 24" stroke="${hairDark}" stroke-width="1.6" fill="none" stroke-linecap="round"/><rect x="51" y="29" width="18" height="4" rx="2" fill="${hairDark}"/>`);
  if (p.hairStyle === "ponytail") s.push(`<path d="M80 42 Q103 44 101 68 Q100 86 91 98 Q91 84 87 74 Q83 62 80 54 Z" fill="${H}"/><path d="M88 50 Q97 62 93 86" stroke="${hairDark}" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="84" cy="46" r="4.2" fill="${hairDark}"/>`);
  if (p.hairStyle === "curly"){
    for (let a = 145; a <= 395; a += 19){
      const r = a * Math.PI / 180, x = (60 + 26 * Math.cos(r)).toFixed(1), y = (54 + 26 * Math.sin(r)).toFixed(1);
      s.push(`<circle cx="${x}" cy="${y}" r="9.4" fill="${hair}"/><path d="M${x - 4} ${y} a4.4 4.4 0 0 1 8 -1.5" stroke="${hairDark}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`);
    }
  }
  // neck + body
  s.push(`<path d="M51 74 H69 V95 Q60 103 51 95 Z" fill="${skinDark}"/>`);
  s.push(`<path d="${body}" fill="${url("t")}"/>${pattern}`);
  s.push(`<path d="M27 112 Q31 121 31 130 M93 112 Q89 121 89 130" stroke="${topDark}" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/>`);
  if (p.top === "tshirt"){
    s.push(`<path d="M47 93.8 Q60 111 73 93.8 L69 92 Q60 100 51 92 Z" fill="${topDark}"/><path d="M50.5 92 Q60 106 69.5 92 Z" fill="${skinDark}"/>`);
  } else if (p.top === "hoodie"){
    s.push(`<path d="M31 107 Q35 88 60 88 Q85 88 89 107 Q75 99 60 109 Q45 99 31 107 Z" fill="${topDark}"/><path d="M36 102 Q43 92 60 92 Q77 92 84 102" stroke="${shade(top, 18)}" stroke-width="1.8" fill="none"/>`);
    s.push(`<path d="M53.5 107 L52.5 121 M66.5 107 L67.5 121" stroke="#f7f7f7" stroke-width="2.4" stroke-linecap="round"/><circle cx="52.5" cy="122" r="1.9" fill="#d7dde4"/><circle cx="67.5" cy="122" r="1.9" fill="#d7dde4"/>`);
    s.push(`<path d="M41 130 L45.5 120.5 H74.5 L79 130 Z" fill="${topDark}" fill-opacity=".5"/>`);
  } else if (p.top === "shirt"){
    s.push(`<path d="M48 92 L60 105 L43 109 Z M72 92 L60 105 L77 109 Z" fill="#ffffff" stroke="${topDark}" stroke-width="1.5" stroke-linejoin="round"/>`);
    s.push(`<path d="M56 103.5 H64 L62.4 109 L66.5 126 L60 131 L53.5 126 L57.6 109 Z" fill="#26324a"/><path d="M57 114 L63.6 118.5 M56 119.5 L65 125.5" stroke="#7f93b8" stroke-width="1.6"/>`);
  }
  s.push(`<path d="M50 82 Q60 91 70 82 L69 78 H51 Z" fill="${mul(skin, 0.6)}" fill-opacity=".4"/>`);
  if (p.necklace === "necklace") s.push(`<path d="M47 95 Q60 112 73 95" stroke="#6d4d05" stroke-width="5" fill="none"/><path d="M47 95 Q60 112 73 95" stroke="#ffd34d" stroke-width="2.6" fill="none"/><path d="M60 102.5 L64.6 107.5 L60 113.5 L55.4 107.5 Z" fill="#ffd34d" stroke="#6d4d05" stroke-width="1.6"/>`);
  // head
  for (const x of [36.6, 83.4]) s.push(`<ellipse cx="${x}" cy="59" rx="5" ry="6.4" fill="${skin}"/><ellipse cx="${x}" cy="59.5" rx="2.4" ry="3.6" fill="${skinDark}"/>`);
  s.push(`<path d="M37 53 Q37 32 60 32 Q83 32 83 53 Q83 68 74 76 Q67 82 60 82 Q53 82 46 76 Q37 68 37 53 Z" fill="${url("s")}"/>`);
  s.push(`<ellipse cx="45.5" cy="66" rx="5" ry="3.6" fill="#e8606b" fill-opacity=".24"/><ellipse cx="74.5" cy="66" rx="5" ry="3.6" fill="#e8606b" fill-opacity=".24"/>`);
  if (p.freckles === "freckles"){
    s.push(`<g fill="${shade(skin, -95)}" fill-opacity=".88">${[[42.5, 64], [47.5, 63.6], [45, 68], [50, 67.4], [77.5, 64], [72.5, 63.6], [75, 68], [70, 67.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7"/>`).join("")}</g>`);
  }
  // front hair
  if (p.hairStyle === "spiky"){
    s.push(`<path d="M35.5 56 L34 40 L41 42 L40 28 L49 35 L54 19 L62 33 L71 21 L74 36 L84 30 L82 43 L87 42 L84.5 56 Q80 43 70 42 L64 47 L57 41 L50 47 L46 43 Q38 46 35.5 56 Z" fill="${H}"/><path d="M45 33 L49 41 M55 26 L57 38 M70 28 L69 39" stroke="${hairLight}" stroke-width="1.4" stroke-linecap="round" stroke-opacity=".7"/>`);
  } else if (["short", "long", "ponytail", "bun"].includes(p.hairStyle)){
    s.push(`<path d="M35.6 58 Q31 26 60 26 Q89 26 84.4 58 Q82 46 75 41 Q60 48 47 40.5 Q38 46 35.6 58 Z" fill="${H}"/><path d="M42 38 Q48 30 60 30 M50 38.5 Q58 34 70 36" stroke="${hairLight}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-opacity=".75"/>`);
  } else if (p.hairStyle === "curly"){
    for (let a = 202; a <= 338; a += 27){
      const r = a * Math.PI / 180, x = (60 + 20.5 * Math.cos(r)).toFixed(1), y = (53 + 20.5 * Math.sin(r)).toFixed(1);
      s.push(`<circle cx="${x}" cy="${y}" r="7.8" fill="${hair}"/><path d="M${x - 3.6} ${y} a4 4 0 0 1 7.2 -1.4" stroke="${hairLight}" stroke-width="1.4" stroke-opacity=".8" fill="none" stroke-linecap="round"/>`);
    }
  } else if (p.hairStyle === "bald") s.push(`<ellipse cx="52" cy="39" rx="8" ry="3.6" transform="rotate(-18 52 39)" fill="#fff" fill-opacity=".34"/>`);
  // face
  const brow = p.hairStyle === "bald" ? "#4a3b33" : shade(hair, -50);
  s.push(`<path d="M45 51.4 Q50.5 47 56.4 50.6 M63.6 50.6 Q69.5 47 75 51.4" stroke="${brow}" stroke-width="2.7" fill="none" stroke-linecap="round"/>`);
  for (const x of [51, 69]) s.push(`<ellipse cx="${x}" cy="58" rx="4.9" ry="4.2" fill="#fff"/><circle cx="${x}" cy="58.2" r="2.9" fill="#2a1d18"/><circle cx="${x + 1}" cy="57.1" r="1" fill="#fff"/><path d="M${x - 5} 57 Q${x} 51.8 ${x + 5} 57" stroke="#2a1d18" stroke-width="1.5" fill="none" stroke-linecap="round"/>`);
  s.push(`<path d="M60.5 60 Q64 65.4 58.6 66.4" stroke="${line}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`);
  if (p.facialHair === "beard") s.push(`<path d="M37 57 Q36 87 60 89 Q84 87 83 57 Q80 68 71 69.6 Q60 66.5 49 69.6 Q40 68 37 57 Z" fill="${H}"/><path d="M46 77 Q49 82 54 84 M74 77 Q71 82 66 84" stroke="${hairDark}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`);
  if (p.facialHair === "moustache") s.push(`<path d="M47.5 71 Q53 65 60 68 Q67 65 72.5 71 Q66 73.6 60 71 Q54 73.6 47.5 71 Z" fill="${hair}" stroke="${hairDark}" stroke-width=".8"/>`);
  s.push(`<path d="M52.6 72.6 Q60 80.4 67.4 72.6 Q60 74.6 52.6 72.6 Z" fill="#fff" stroke="#9b3c4a" stroke-width="1.7" stroke-linejoin="round"/>`);
  if (p.earrings === "earrings") s.push(`<g fill="none" stroke="#e5ac16" stroke-width="2.7"><circle cx="35.6" cy="70" r="4.4"/><circle cx="84.4" cy="70" r="4.4"/></g>`);
  // glasses
  if (p.glasses !== "none"){
    const sun = p.glasses === "sunglasses", lens = sun ? "#1d1f27" : "rgba(255,255,255,.28)";
    const shapes = p.glasses === "square"
      ? `<rect x="42.4" y="51.4" width="16.4" height="13" rx="1.4"/><rect x="61.2" y="51.4" width="16.4" height="13" rx="1.4"/>`
      : `<circle cx="51" cy="58" r="7.7"/><circle cx="69" cy="58" r="7.7"/>`;
    s.push(`<g fill="${lens}" stroke="#1d1f27" stroke-width="2.3">${shapes}</g><path d="M58.4 57.4 Q60 55.8 61.6 57.4 M43.4 56.4 L37 55 M76.6 56.4 L83 55" stroke="#1d1f27" stroke-width="2.2" fill="none"/>`);
    if (sun) s.push(`<path d="M46.6 56 L50.4 52.8 M64.6 56 L68.4 52.8" stroke="#fff" stroke-opacity=".6" stroke-width="1.8" stroke-linecap="round"/>`);
  }
  // headwear
  if (p.headwear === "cap"){
    s.push(`<path d="M35 45 Q33 20 60 19 Q87 20 85 45 Q60 37 35 45 Z" fill="#2f55a4"/><path d="M60 19 Q60 30 60 40 M47 22 Q42 31 42 42 M73 22 Q78 31 78 42" stroke="#1d3463" stroke-width="1.2" fill="none"/>`);
    s.push(`<path d="M31 46 Q60 33 89 46 Q92 51 60 48 Q28 51 31 46 Z" fill="#1d3463"/><circle cx="60" cy="19.5" r="2.6" fill="#1d3463"/>`);
  } else if (p.headwear === "woolly hat"){
    s.push(`<path d="M35 46 Q33 17 60 16 Q87 17 85 46 Z" fill="#c23e4d"/><path d="M44 24 V38 M52 19 V38 M60 17 V38 M68 19 V38 M76 24 V38" stroke="#96293a" stroke-width="1.6" stroke-linecap="round"/>`);
    s.push(`<rect x="32" y="37" width="56" height="11" rx="5.5" fill="#8e2c39"/><path d="M40 39.5 V45.5 M47 39.5 V45.5 M54 39.5 V45.5 M61 39.5 V45.5 M68 39.5 V45.5 M75 39.5 V45.5 M81 39.5 V45.5" stroke="#c4606c" stroke-width="1.6" stroke-linecap="round"/><circle cx="60" cy="13" r="7.4" fill="#e98a94"/><path d="M55 11 Q60 7 65 12 M56 16 Q61 13 65 16" stroke="#c4606c" stroke-width="1.4" fill="none" stroke-linecap="round"/>`);
  }
  s.push(`</svg>`);
  return s.join("");
}
