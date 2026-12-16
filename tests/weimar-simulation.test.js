import { test } from "node:test";
import assert from "node:assert/strict";
import { AKTEURE, WERTE, BAUSTELLEN, MONATE, GLOSSAR, AUSGANGSLAGE } from "../weimar-simulation/content.js";
import { neuesSpiel, anwenden, offeneZuspitzungen, optionenVon } from "../weimar-simulation/logik.js";

const ok = (s, a) => { const r = anwenden(s, a); assert.equal(r.fehler, undefined, `${a.typ}: ${r.fehler}`); return r.spiel; };

/* Spielt einen Durchgang. waehle(anzahl, schluessel) liefert den Index. */
function partie(waehle) {
  let s = ok(neuesSpiel(), { typ: "starten" });
  const meldungen = [];
  while (s.phase !== "ende") {
    meldungen.push(MONATE[s.monat].lagemeldungen.map(l => l.titel));
    s = ok(s, { typ: "zumTisch" });
    for (const b of BAUSTELLEN) for (const r of b.regler)
      if (!s.gesperrt[r.id]) s = ok(s, { typ: "regler", id: r.id, stufe: waehle(r.stufen.length, r.id) });
    for (const z of offeneZuspitzungen(s)) s = ok(s, { typ: "wahl", zuspitzung: z.id, option: waehle(optionenVon(z).length, z.id) });
    s = ok(s, { typ: "abschliessen" });
    if (s.phase === "rueckblick") s = ok(s, { typ: "weiter" });
  }
  return { s, meldungen };
}

function zufall(seed) {
  return () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
}

test("Inhalte: alle Kürzel bekannt, jede Zuspitzung hat mindestens zwei Optionen mit Vertretern", () => {
  const kuerzel = new Set([...AKTEURE.map(a => a.id), ...WERTE.map(w => w.id)]);
  const pruefe = w => { for (const k of Object.keys(w || {})) assert.ok(kuerzel.has(k), `unbekannt: ${k}`); };
  for (const b of BAUSTELLEN) for (const r of b.regler) r.stufen.forEach(st => pruefe(st.wirkung));
  for (const m of MONATE) {
    m.lagemeldungen.forEach(l => pruefe(l.wirkung));
    for (const z of m.zuspitzungen) {
      assert.ok(z.baustelle && BAUSTELLEN.some(b => b.id === z.baustelle), z.id);
      if (z.regler) continue;
      assert.ok(z.optionen.length >= 2, z.id);
      for (const o of z.optionen) { assert.ok(o.vertreten, `${z.id}: wer vertrat „${o.text}“?`); pruefe(o.wirkung); }
    }
  }
});

test("Keine Option ohne Preis: jede Entscheidung schadet mindestens einer Gruppe oder einem Wert", () => {
  for (const m of MONATE) for (const z of m.zuspitzungen) if (!z.regler)
    for (const o of z.optionen) assert.ok(Object.values(o.wirkung).some(v => v < 0), `${z.id}: „${o.text}“`);
  for (const b of BAUSTELLEN) for (const r of b.regler) for (const st of r.stufen)
    assert.ok(Object.values(st.wirkung).some(v => v < 0), `${r.id}: „${st.text}“`);
});

test("Jeder Begriff in [[…]] hat eine Erklärung mit höchstens drei Sätzen", () => {
  const texte = JSON.stringify({ BAUSTELLEN, MONATE, AUSGANGSLAGE });
  for (const [, b] of texte.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)) assert.ok(GLOSSAR[b], `fehlt: ${b}`);
  for (const [b, t] of Object.entries(GLOSSAR)) assert.ok((t.match(/[.!?](\s|$)/g) || []).length <= 3, b);
});

test("Die Welt verläuft immer historisch: gleiche Lagemeldungen in jedem Durchgang", () => {
  const a = partie(() => 0), b = partie(n => n - 1);
  const erwartet = MONATE.map(m => m.lagemeldungen.map(l => l.titel));
  for (const p of [a, b]) if (p.s.ende.art === "wahl") assert.deepEqual(p.meldungen, erwartet);
});

test("Gleiche Entscheidungen ergeben dasselbe Ergebnis", () => {
  assert.deepEqual(partie(n => Math.min(1, n - 1)).s, partie(n => Math.min(1, n - 1)).s);
});

test("Schwer, aber nicht unmöglich: manche Durchgänge erreichen die Wahl, manche scheitern", () => {
  const r = zufall(7), enden = {};
  for (let i = 0; i < 500; i++) { const e = partie(n => Math.floor(r() * n)).s.ende.art; enden[e] = (enden[e] || 0) + 1; }
  assert.ok(enden.wahl > 0, "nie die Wahl erreicht");
  assert.ok(500 - enden.wahl > 0, "nie gescheitert");
});

test("Rätekongress sperrt den Wahltermin ab Dezember", () => {
  let s = ok(neuesSpiel(), { typ: "starten" });
  s = ok(s, { typ: "zumTisch" });
  s = ok(s, { typ: "regler", id: "wahl", stufe: 1 });
  for (const z of offeneZuspitzungen(s)) s = ok(s, { typ: "wahl", zuspitzung: z.id, option: 0 });
  s = ok(s, { typ: "abschliessen" });
  if (s.phase === "ende") return;
  s = ok(s, { typ: "weiter" });
  assert.equal(s.regler.wahl, 0);
  s = ok(s, { typ: "zumTisch" });
  assert.ok(anwenden(s, { typ: "regler", id: "wahl", stufe: 1 }).fehler);
});

test("Abschließen geht erst, wenn alle Zuspitzungen entschieden sind", () => {
  let s = ok(ok(neuesSpiel(), { typ: "starten" }), { typ: "zumTisch" });
  assert.ok(anwenden(s, { typ: "abschliessen" }).fehler);
});

test("Die USPD verlässt den Rat in jedem Durchgang, der den Januar erreicht", () => {
  for (const w of [() => 0, n => n - 1, n => Math.min(1, n - 1)]) {
    const { s } = partie(w);
    if (s.ende.art === "wahl") assert.equal(s.uspdImRat, false);
  }
});
