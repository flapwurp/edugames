import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { STAATSFORM, VERFASSUNG, BEVOELKERUNG, ORGANE, VERBINDUNGEN, WEGE, ARTIKEL_1919, ARTIKEL_1871, GLOSSAR, WAHLERGEBNIS, STREITFRAGE } from "../weimar-erkunden/content.js";
import { neuerStand, anwenden, mandatErgebnis, abstimmen, erreichbar, erledigt, sitzeVon, MEHRHEIT, tabelle, STUNDEN } from "../weimar-erkunden/logik.js";

const ok = (s, a) => { const r = anwenden(s, a); assert.equal(r.fehler, undefined, `${a.typ}: ${r.fehler}`); return r.stand; };
const ART = { j1919: ARTIKEL_1919, j1871: ARTIKEL_1871 };

test("Jede Frage zum Festhalten hat genau eine richtige Antwort und zu jeder Antwort eine Erklärung", () => {
  for (const st of [STAATSFORM, VERFASSUNG])
    for (const [id, f] of Object.entries(st.festhalten)) {
      assert.equal(f.optionen.filter(o => o.richtig).length, 1, id);
      for (const o of f.optionen) assert.ok(o.erklaerung && o.erklaerung.length > 20, `${id}: Erklärung fehlt`);
    }
});

test("Jeder Begriff in [[…]] hat eine Erklärung mit höchstens drei Sätzen", () => {
  const texte = JSON.stringify({ STAATSFORM, VERFASSUNG, STREITFRAGE, ORGANE, WEGE });
  for (const [, b] of texte.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)) assert.ok(GLOSSAR[b], `fehlt: ${b}`);
  for (const [b, t] of Object.entries(GLOSSAR)) assert.ok((t.match(/[.!?](\s|$)/g) || []).length <= 3, b);
});

test("Schaubild: Artikel, Pfeile und Wege verweisen nur auf Vorhandenes", () => {
  const ids = ORGANE.map(o => o.id);
  for (const jahr of ["j1919", "j1871"]) {
    for (const o of ORGANE) for (const n of o[jahr].artikel) assert.ok(ART[jahr][n], `${o.id} ${jahr}: Art. ${n}`);
    for (const v of VERBINDUNGEN[jahr]) assert.ok(ids.includes(v.von) && ids.includes(v.nach), JSON.stringify(v));
    for (const w of WEGE[jahr]) for (const s of w.schritte) {
      assert.ok(ids.includes(s.organ), `${w.id}: ${s.organ}`);
      assert.ok(ART[jahr][s.artikel], `${w.id} ${jahr}: Art. ${s.artikel}`);
    }
    assert.deepEqual(WEGE[jahr].map(w => w.id), ["gesetz", "kanzler", "notfall"], "Beide Jahre haben dieselben Wege");
  }
  for (const q of VERFASSUNG.schaubildFragen) { assert.ok(ids.includes(q.organ)); assert.ok(ARTIKEL_1919[q.artikel]); }
  for (const s of VERFASSUNG.urteil.fall.schritte) assert.ok(ids.includes(s.organ) && ARTIKEL_1919[s.artikel]);
  for (const z of VERFASSUNG.vergleich) {
    assert.ok(ids.includes(z.organ));
    for (const a of z.zulaessig) assert.ok(VERFASSUNG.vergleichArten[a], `${z.id}: ${a}`);
  }
});

test("Wahlrecht: Jede Person hat in beiden Systemen eine Angabe mit Begründung, und beide Systeme schließen jemanden aus", () => {
  for (const p of BEVOELKERUNG) {
    assert.ok(["ja", "nein", "offen"].includes(p.raete) && p.raeteText, p.id);
    assert.ok(["ja", "nein"].includes(p.parlament) && p.parlamentText, p.id);
    assert.ok(existsSync(new URL(`../weimar-erkunden/bilder/${p.bild}-zufrieden.webp`, import.meta.url)), `Bild ${p.bild}`);
  }
  assert.ok(BEVOELKERUNG.some(p => p.raete === "nein"));
  assert.ok(BEVOELKERUNG.some(p => p.parlament === "nein"), "Auch das Parlament hat eine Grenze (Wahlalter)");
});

test("Auftrag oder Gewissen: Treue blockiert, Kompromiss bringt eine Mehrheit; abberufen wird nur im Rätesystem", () => {
  assert.equal(abstimmen(["a", "a", "b"]).beschluss, "a");
  assert.equal(abstimmen(["a", "a", "b", "b", "c"]).beschluss, null);
  for (const sys of ["raete", "parlament"]) {
    const treu = mandatErgebnis(sys, "treu"), komp = mandatErgebnis(sys, "kompromiss");
    assert.equal(treu.beschluss, null, sys);
    assert.equal(komp.beschluss, "schrittweise", sys);
    assert.equal(treu.abberufen, false);
    assert.equal(komp.abberufen, sys === "raete");
  }
});

test("Mehrheit 1919: nur mit Koalition, die Weimarer Koalition reicht", () => {
  assert.equal(MEHRHEIT, 212);
  for (const p of WAHLERGEBNIS.parteien) assert.ok(p.sitze < MEHRHEIT, p.name);
  assert.ok(sitzeVon(WAHLERGEBNIS.koalition) >= MEHRHEIT);
  assert.ok(sitzeVon(WAHLERGEBNIS.parteien.map(p => p.id)) <= WAHLERGEBNIS.sitze);
});

test("Doppelstunde 1 lässt sich vollständig durcharbeiten, Schritte öffnen sich erst nach dem Festhalten", () => {
  let s = neuerStand("staatsform");
  assert.ok(!erreichbar(s, 1));
  assert.ok(anwenden(s, { typ: "schritt", i: 1 }).fehler);
  s = ok(s, { typ: "lesen", id: "scheidemann" }); s = ok(s, { typ: "lesen", id: "liebknecht" });
  s = ok(s, { typ: "schritt", i: 1 });
  assert.ok(anwenden(s, { typ: "festhalten", schritt: "waehlen", option: 0 }).fehler, "erst erkunden");
  for (const p of BEVOELKERUNG.slice(0, 5)) s = ok(s, { typ: "person", id: p.id });
  s = ok(s, { typ: "system", system: "parlament" });
  const falsch = anwenden(s, { typ: "festhalten", schritt: "waehlen", option: 1 });
  assert.equal(falsch.richtig, false); assert.ok(falsch.erklaerung);
  s = falsch.stand;
  assert.ok(!erledigt(s, "waehlen"));
  s = ok(s, { typ: "festhalten", schritt: "waehlen", option: 0 });
  s = ok(s, { typ: "schritt", i: 2 });
  s = ok(s, { typ: "aufbau", system: "raete" }); s = ok(s, { typ: "aufbau", system: "parlament" });
  s = ok(s, { typ: "festhalten", schritt: "aufbau", option: 0 });
  s = ok(s, { typ: "mandat", system: "raete", entscheidung: "treu" }); s = ok(s, { typ: "mandat", system: "parlament", entscheidung: "kompromiss" });
  s = ok(s, { typ: "festhalten", schritt: "mandat", option: 0 });
  for (const g of ["gesetze", "ausfuehren", "richten"]) s = ok(s, { typ: "gewalt", id: g });
  s = ok(s, { typ: "festhalten", schritt: "gewalten", option: 0 });
  assert.ok(tabelle(s).every(z => !z.offen));
  s = ok(s, { typ: "schritt", i: STAATSFORM.schritte.length - 1 });
});

test("Doppelstunde 2 lässt sich vollständig durcharbeiten", () => {
  let s = neuerStand("verfassung");
  for (const id of WAHLERGEBNIS.koalition) s = ok(s, { typ: "partei", id });
  s = ok(s, { typ: "schritt", i: 1 });
  const daneben = anwenden(s, { typ: "frage", i: 0, organ: "parlament" });
  assert.equal(daneben.richtig, false);
  VERFASSUNG.schaubildFragen.forEach((q, i) => { s = ok(s, { typ: "frage", i, organ: q.organ }); });
  s = ok(s, { typ: "schritt", i: 2 });
  for (const w of WEGE.j1919) s = ok(s, { typ: "weg", id: w.id });
  s = ok(s, { typ: "festhalten", schritt: "wege", option: 0 });
  s = ok(s, { typ: "schritt", i: 3 });
  s = ok(s, { typ: "jahr", jahr: "j1871" });
  for (const z of VERFASSUNG.vergleich) {
    const falsch = Object.keys(VERFASSUNG.vergleichArten).find(a => !z.zulaessig.includes(a));
    assert.equal(anwenden(s, { typ: "vergleich", zeile: z.id, art: falsch }).richtig, false, z.id);
    s = ok(s, { typ: "vergleich", zeile: z.id, art: z.zulaessig[0] });
  }
  s = ok(s, { typ: "schritt", i: VERFASSUNG.schritte.length - 1 });
});

test("Alle Stunden haben Einstieg, Sicherung und Urteil", () => {
  for (const st of Object.values(STUNDEN)) {
    const ids = st.schritte.map(x => x.id);
    assert.equal(ids[0], "einstieg"); assert.ok(ids.includes("sicherung")); assert.equal(ids.at(-1), "urteil");
  }
});

test("Schaubild: jedes Feld hat einen Platz, jeder Pfeil feste Punkte, Felder überlappen nicht", async () => {
  const { LAYOUT, PFEILE } = await import("../weimar-erkunden/layout.js");
  for (const o of ORGANE) assert.ok(LAYOUT[o.id], o.id);
  for (const jahr of ["j1919", "j1871"]) for (const v of VERBINDUNGEN[jahr]) assert.ok(PFEILE[`${v.von}>${v.nach}`], `${v.von}>${v.nach}`);
  const ids = Object.keys(LAYOUT);
  for (const a of ids) for (const b of ids) if (a < b) {
    const p = LAYOUT[a], q = LAYOUT[b];
    const ueber = p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h;
    assert.ok(!ueber, `${a} und ${b} überlappen`);
  }
});
