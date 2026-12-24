/* Front Page – the game logic. No screen code in here (so it can be tested).
   makeStory(code, round) builds the same story on both devices. The truth is never written down on one side:
   the reporter knows a detail (r), the editor has a list that says what each detail means (map). */
import { CONFIG, STORIES } from "./content.js";
import { roundRng, shuffle, mulberry32, hashInt } from "../shared/random.js";
import { levelOf } from "../shared/session.js";

export const FACT_IDS = ["who", "when", "third", "why", "next"];
export const PART_IDS = Object.keys(CONFIG.parts);
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const other = (rng, n) => (n + 1 + Math.floor(rng() * 2)) % 3;       // one of the two other values

export function makeStory(code, round){
  const L = CONFIG.levels[levelOf(code)];
  const game = mulberry32(hashInt(code * 389 + 3));                   // the same for the whole game
  const order = shuffle(STORIES.map((_, i) => i), game), firstPaper = game() < 0.5 ? 0 : 1;
  const story = STORIES[order[(round - 1) % order.length]];
  const paper = ["quality", "popular"][(firstPaper + round - 1) % 2];
  const rng = roundRng(code, round);

  const facts = {};
  for (const id of FACT_IDS){
    const F = story.facts[id], map = shuffle([0, 1, 2], rng), r = Math.floor(rng() * 3), truth = map[r];
    facts[id] = { id, ...F, map, r, truth, wrong: other(rng, truth), rows: shuffle([0, 1, 2], rng) };
  }

  /* Eyewitnesses. Level 2: some facts have two statements that contradict each other;
     the police notes on the editor's desk say who really saw it. */
  const people = shuffle(story.witnesses.slice(), rng);
  const heard = shuffle(FACT_IDS.filter(id => facts[id].kind === "witness"), rng);
  const statements = heard.map((id, i) => ({ who: people[i], fact: id, r: facts[id].r, ok: true }));
  heard.slice(0, Math.min(L.contradictions, people.length - heard.length)).forEach((id, i) => {
    statements.push({ who: people[heard.length + i], fact: id, r: other(rng, facts[id].r), ok: false });
  });
  const yes = shuffle(CONFIG.reliable.slice(), rng), no = shuffle(CONFIG.unreliable.slice(), rng);
  const notes = L.contradictions
    ? shuffle(statements.map((s, i) => ({ who: s.who, ok: s.ok, text: (s.ok ? yes : no)[i % 4] })), rng) : [];
  shuffle(statements, rng);

  /* Rumors: they name a wrong answer directly – but nobody saw it. */
  const rumored = shuffle(FACT_IDS.slice(), rng);
  const say = id => facts[id].rumor.replace("{v}", facts[id].values[facts[id].wrong]);
  const hearsay = { fact: rumored[0], text: pick(rng, CONFIG.hearsay).replace("{r}", say(rumored[0])) };
  const posts = [rumored[1], rumored[2]].map(id => ({ fact: id, text: say(id) }));

  const S = { code, round, story, paper, facts, statements, notes, hearsay, posts };
  S.parts = {};
  for (const p of PART_IDS){
    const f = CONFIG.parts[p].fact, no2 = paper === "quality" ? "popular" : "quality";
    S.parts[p] = shuffle([
      { kind: "right", text: fill(S, story.text[paper][p]) },
      { kind: "style", text: fill(S, story.text[no2][p]) },
      { kind: "fact",  text: fill(S, story.text[paper][p], f) }
    ], rng);
  }
  return S;
}

export const valueOf = f => f.values[f.truth];

/* Puts the facts into a sentence. wrongId: this fact gets the wrong (rumored) value. */
export function fill(S, text, wrongId = null){
  const out = text.replace(/\{(\w+)\}/g, (_, id) => {
    const f = S.facts[id];
    return f.values[id === wrongId ? f.wrong : f.truth];
  });
  return out.replace(/a\.m\.\./g, "a.m.").replace(/p\.m\.\./g, "p.m.");
}

/* answers: { factId: index of the value } → ids of the facts that are wrong or missing */
export const wrongFacts = (S, answers) => FACT_IDS.filter(id => answers[id] !== S.facts[id].truth);

/* How the two of you could have found out: reporter's detail + editor's list = answer */
export function proof(S, id){
  const f = S.facts[id], liar = S.statements.find(s => s.fact === id && !s.ok), good = S.statements.find(s => s.fact === id && s.ok);
  return { clue: f.clue[f.r], from: f.kind === "scene" ? "picture" : good.who, list: f.doc.title, row: f.keys[f.r], answer: valueOf(f),
    liar: liar ? `Don't trust ${liar.who.replace(/^an? /, "the ")}: he or she ${(S.notes.find(n => n.who === liar.who) || {}).text}.` : "" };
}

/* A small coach for headlines. Returns [{ ok, text }]. Nothing is forbidden – these are tips. */
export function checkHeadline(text, paper){
  const t = text.trim(), words = t.split(/\s+/).filter(Boolean), has = re => re.test(t);
  return [
    { ok: words.length >= 3 && words.length <= 9, text: "3 to 9 words" },
    { ok: !has(/\b(the|a|an)\b/i), text: "no articles (a, an, the)" },
    { ok: !has(/\b(is|are|was|were|has been|have been)\b/i), text: "no form of “be”: use “Boat rescued”, not “Boat was rescued”" },
    { ok: !has(/\.$/), text: "no full stop at the end" },
    paper === "quality"
      ? { ok: !has(/[!?]/), text: "quality paper: no “!” – just the facts" }
      : { ok: has(/[!?]/), text: "popular paper: make it dramatic (“!” or “?”)" }
  ];
}

export const starsForChecks = wrongChecks => Math.max(0, 3 - wrongChecks);
