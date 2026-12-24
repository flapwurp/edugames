import { test } from "node:test";
import assert from "node:assert/strict";
import { CONFIG, STORIES } from "../front-page/content.js";
import { makeStory, FACT_IDS, PART_IDS, valueOf, wrongFacts, proof, fill, checkHeadline } from "../front-page/story.js";
import { SCENES } from "../front-page/scenes.js";

const levels = Object.keys(CONFIG.levels).map(Number);
function* all(step = 1){
  for (const lv of levels) for (let c = lv * 1000; c < lv * 1000 + 1000; c += step)
    for (let r = 1; r <= CONFIG.roundsPerGame; r++) yield [lv, c, r];
}

test("content: every story is complete", () => {
  for (const s of STORIES){
    assert.equal(new Set(s.witnesses).size, 5, s.id);
    assert.ok(SCENES[s.id], `${s.id}: no picture`);
    for (const id of FACT_IDS){
      const f = s.facts[id];
      for (const k of ["values", "keys", "clue", ...(f.kind === "witness" ? ["says"] : [])])
        assert.equal(new Set(f[k]).size, 3, `${s.id}.${id}.${k}`);
      for (const k of ["q", "ask"]) assert.match(f[k], /\?$/);
      assert.ok(f.rumor.includes("{v}") && f.doc.title && f.doc.look);
    }
    for (const paper of ["quality", "popular"]) for (const p of PART_IDS)
      assert.ok(s.text[paper][p].includes(`{${CONFIG.parts[p].fact}}`), `${s.id}.${paper}.${p} does not use its fact`);
  }
});

test("the same code gives both devices the same story", () => {
  assert.deepEqual(makeStory(2345, 1), makeStory(2345, 1));
});

test("two rounds = two different stories and both kinds of newspaper", () => {
  for (const [, c, r] of all()) if (r === 1){
    const a = makeStory(c, 1), b = makeStory(c, 2);
    assert.notEqual(a.story.id, b.story.id);
    assert.notEqual(a.paper, b.paper);
  }
});

test("every fact can be found out: detail + list = exactly one answer", () => {
  for (const [, c, r] of all()){
    const S = makeStory(c, r);
    for (const id of FACT_IDS){
      const f = S.facts[id];
      assert.deepEqual(f.map.slice().sort(), [0, 1, 2]);
      assert.equal(f.values[f.map[f.r]], valueOf(f));
      assert.notEqual(f.wrong, f.truth);
      const good = S.statements.filter(s => s.fact === id && s.ok);
      assert.equal(good.length, f.kind === "witness" ? 1 : 0);
      if (good.length) assert.equal(good[0].r, f.r);
      assert.equal(proof(S, id).answer, valueOf(f));
    }
    assert.deepEqual(wrongFacts(S, Object.fromEntries(FACT_IDS.map(id => [id, S.facts[id].truth]))), []);
  }
});

/* Info gap: one side alone must not know anything. For every detail all three answers are equally likely. */
test("info gap: neither the detail nor the list alone gives away the answer", () => {
  const byDetail = {}, byRow = {};
  for (const [, c, r] of all()){
    const S = makeStory(c, r);
    for (const id of FACT_IDS){
      const f = S.facts[id], k = `${S.story.id}.${id}`;
      ((byDetail[`${k}.${f.r}`] ||= [0, 0, 0]))[f.truth]++;
      ((byRow[k] ||= [0, 0, 0]))[f.rows.indexOf(f.r)]++;
    }
  }
  for (const t of [byDetail, byRow]) for (const [k, n] of Object.entries(t)){
    const sum = n[0] + n[1] + n[2];
    for (const x of n) assert.ok(x / sum > 0.22 && x / sum < 0.45, `${k}: ${n}`);
  }
});

test("level 2: contradicting eyewitnesses can be told apart with the police notes", () => {
  for (const [lv, c, r] of all()){
    const S = makeStory(c, r), bad = S.statements.filter(s => !s.ok);
    assert.equal(bad.length, lv === 2 ? Math.min(2, 5 - S.statements.filter(s => s.ok).length) : 0);
    assert.equal(new Set(S.statements.map(s => s.who)).size, S.statements.length, "one person, one statement");
    for (const s of bad){
      assert.notEqual(s.r, S.facts[s.fact].r);
      assert.equal(S.notes.find(n => n.who === s.who).ok, false);
      assert.ok(proof(S, s.fact).liar);
    }
    if (lv === 2) assert.equal(S.notes.length, S.statements.length);
  }
});

test("rumors are always wrong", () => {
  for (const [, c, r] of all(3)){
    const S = makeStory(c, r);
    for (const x of [S.hearsay, ...S.posts]){
      assert.ok(x.text.includes(S.facts[x.fact].values[S.facts[x.fact].wrong]), x.text);
      assert.ok(!x.text.includes(valueOf(S.facts[x.fact])), x.text);
    }
  }
});

test("writing: exactly one right option per part, all three different, no gaps left", () => {
  for (const [, c, r] of all(3)){
    const S = makeStory(c, r);
    for (const p of PART_IDS){
      const o = S.parts[p];
      assert.equal(new Set(o.map(x => x.text)).size, 3, `${c}/${r} ${p}`);
      assert.deepEqual(o.map(x => x.kind).sort(), ["fact", "right", "style"]);
      for (const x of o) assert.ok(!/[{}]|undefined|\.\.(?!\.)/.test(x.text), x.text);
    }
  }
});

test("pictures can be drawn for every detail and look different", () => {
  for (const s of STORIES){
    const ids = FACT_IDS.filter(id => s.facts[id].kind === "scene");
    assert.equal(ids.length, 2);
    const seen = new Set();
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++){
      const svg = SCENES[s.id]({ [ids[0]]: a, [ids[1]]: b });
      assert.ok(!/undefined|NaN/.test(svg), s.id);
      seen.add(svg);
    }
    assert.equal(seen.size, 9, s.id);
  }
});

test("headline coach", () => {
  const bad = checkHeadline("The boat was rescued.", "quality").filter(x => !x.ok);
  assert.equal(bad.length, 3);
  for (const s of STORIES) for (const p of ["quality", "popular"])
    assert.ok(checkHeadline(s.headlines[p], p).every(x => x.ok), `${s.headlines[p]}: ${JSON.stringify(checkHeadline(s.headlines[p], p).filter(x => !x.ok))}`);
});
