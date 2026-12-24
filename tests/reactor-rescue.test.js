import { test } from "node:test";
import assert from "node:assert/strict";
import { CONFIG } from "../reactor-rescue/content.js";
import { makeReactor, sameArr, editionOf, WIRE_TABLES, INSTR } from "../reactor-rescue/rules.js";
import { manualHTML } from "../reactor-rescue/manual.js";

const levels = Object.keys(CONFIG.levels).map(Number);
const allReactors = function* (){
  for (const lv of levels) for (let c = lv * 1000; c < lv * 1000 + 1000; c++)
    for (let r = 1; r <= CONFIG.roundsPerGame; r++) yield [c, r];
};

test("the same code always builds the same reactor", () => {
  for (const [c, r] of allReactors())
    assert.deepEqual(makeReactor(c, r), makeReactor(c, r));
});

test("every reactor can be solved", () => {
  for (const [c, r] of allReactors()){
    const d = makeReactor(c, r);
    assert.ok(d.solution.wire >= 0 && d.solution.wire < d.wires.length, `wire ${c}/${r}`);
    assert.equal(d.solution.levers.length, d.levers.length, `levers ${c}/${r}`);
    assert.ok(!sameArr(d.levers, d.solution.levers), `levers already correct ${c}/${r}`);
    assert.match(d.solution.code, /^\d{4}$/, `code ${c}/${r}`);
  }
});

test("the manual can be built for every level", () => {
  for (const lv of levels) assert.ok(manualHTML(lv * 1000 + 42).length > 2000);
});

/* Every game has its own edition of the manual, and what the expert reads is what the game checks. */
test("editions: tables change from game to game, stay the same within a game and make sense", () => {
  const seen = new Set();
  for (const lv of levels) for (let c = lv * 1000; c < lv * 1000 + 1000; c++){
    const ed = editionOf(c);
    seen.add(JSON.stringify([ed.wireTables["K-12"].cells, ed.patterns]));
    for (const [id, T] of Object.entries(ed.wireTables)){
      Object.entries(T.cells).forEach(([r, row]) => row.forEach((x, col) => {
        assert.ok(INSTR[x]); assert.ok(!T.never(r, col, x), `${c} ${id} ${r}/${col} ${x}`);
      }));
      assert.equal(Object.values(T.cells).flat().sort().join(""), Object.values(WIRE_TABLES[id].cells).flat().sort().join(""));
    }
  }
  assert.ok(seen.size > 1500, `only ${seen.size} different editions`);
});

test("editions: the expert's manual shows exactly the tables the reactor uses", () => {
  for (const c of [1007, 1500, 2345, 2999]){
    const ed = editionOf(c), html = manualHTML(c), d = makeReactor(c, 1);
    assert.ok(html.includes(ed.patterns[d.rUnit][d.lamp].split("").join(" ")));
    const first = html.indexOf(ed.codeRules[0].t), last = html.indexOf(ed.codeRules[3].t);
    assert.ok(first > 0 && last > first);
  }
});
