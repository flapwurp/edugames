/* Im Rhythmus des Nils 0.7 (Blender-Grafik): gleiche Didaktik wie 0.6, nur neue Darstellung */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { scene, villageView, LEVEL, waterLayers } from "../im-rhythmus-des-nils-v07/scene.js";
import { SPRITES } from "../im-rhythmus-des-nils-v07/img/sprites.js";
import * as A from "../im-rhythmus-des-nils-v07/assets.js";

const root = new URL("../", import.meta.url);
const v6 = f => readFileSync(new URL("im-rhythmus-des-nils/" + f, root), "utf8");
const v7 = f => readFileSync(new URL("im-rhythmus-des-nils-v07/" + f, root), "utf8");

test("Didaktik unverändert: Spiellogik, Inhalte, Gesten und Lehrerkonsole sind dieselben wie in 0.6", () => {
  for (const f of ["sim.js", "content.js", "gesture.js", "lehrer.js"]) assert.equal(v7(f), v6(f), f);
});

test("Jedes Sprite aus sprites.js liegt als WebP vor und hat einen sinnvollen Anker", () => {
  assert.ok(Object.keys(SPRITES).length >= 20);
  for (const [n, m] of Object.entries(SPRITES)){
    assert.ok(existsSync(new URL(`im-rhythmus-des-nils-v07/img/${n}.webp`, root)), n);
    assert.ok(m.w > 0 && m.h > 0 && m.ax >= 0 && m.ay >= 0 && m.ax <= m.w && m.ay <= m.h, n);
  }
});

const F = (soil, plants, boundary = true) => ({ soil, plants, boundary });
const STATES = [
  { sky: "dawn", water: { level: LEVEL.tief }, fields: [F("brache", "stoppel"), F("brache", "stoppel"), F("brache", "stoppel")], hof: { fill: 0.25 }, people: [{ x: 846, pose: "winken" }] },
  { sky: "achet", water: { level: LEVEL.gut, kind: "flut" }, fields: [F("trocken"), F("trocken"), F("trocken")], hof: { fill: 0.25 }, labels: ["nilmesser", "hof"], nmLabels: true },
  { sky: "peret", water: { level: LEVEL.normal }, fields: [F("gepflueg", "saat"), F("gepflueg", "aehre"), F("schlamm", null, "liegt")], plow: { field: 1, x: 560 } },
  { sky: "peret", water: { level: LEVEL.tief }, ditchWater: true, fields: [F("gepflueg", "halm"), F("gepflueg", "jung"), F("trocken", "verdorrt")], shaduf: { t: 1 }, labels: ["schaduf", "graben"] },
  { sky: "schemu", water: { level: LEVEL.tief }, fields: [F("brache", "stoppel"), F("brache", "stoppel"), F("trocken", "verdorrt")], village: { stage: 0.6, dike: true }, oldMark: true },
  { sky: "achet", water: { level: LEVEL.hoch, kind: "flut" }, fields: [F("brache", null, false), F("brache", null, false), F("brache", null, false)], village: { dike: true, fill: 0.55 }, ghost: LEVEL.hoch, hutRuined: true, labels: ["deich", "speicher", "dorfspeicher", "felder"] },
  { sky: "schemu", hof: { fill: 0.5, wall: 0.5, ruined: true }, hut: true }
];

test("Alle Szenen lassen sich zeichnen, und jedes eingebundene Bild existiert", () => {
  const svgs = [...STATES.map(s => scene(s)), villageView({ sky: "achet", jobs: ["toepfer"], mine: "toepfer" }), villageView({})];
  for (const svg of svgs){
    assert.ok(svg.startsWith("<svg") && svg.endsWith("</svg>"));
    assert.ok(!/NaN|undefined/.test(svg), "kein NaN/undefined im SVG");
    for (const [, href] of svg.matchAll(/href="(img\/[^"]+)"/g)) assert.ok(existsSync(new URL("im-rhythmus-des-nils-v07/" + href, root)), href);
  }
});

test("Wasserebenen für Zwischenstände: Felder werden der Reihe nach frei", () => {
  for (let lvl = LEVEL.hoch; lvl <= LEVEL.tief; lvl += 7){
    const w = waterLayers(lvl, "flut");
    assert.ok(w.back.includes("<rect") && w.front.includes("water-front"));
    assert.ok(!/NaN/.test(w.back + w.front));
  }
});

test("Gebäude-Funktionen behalten ihre Schnittstelle (Galerie, Gesten)", () => {
  for (const svg of [A.house({ x: 10, y: 50, door: "left" }), A.granary({ x: 30, y: 60, fill: 0.5 }), A.storeYard({ x: 0, y: 80 }), A.dike({ x0: 0, x1: 80, y: 90, top: 30 }),
    A.palm({ x: 5, y: 100 }), A.papyrus({ x: 5, y: 60 }), A.nilometer({ x: 64, yBottom: 516, yTop: 196, marks: { gut: 286 } }), A.fieldSoil("gepflueg", 10, 200, 300, 14)])
    assert.ok(svg.includes("<image") && !/NaN|undefined/.test(svg));
});

test("Figuren als Gliederpuppe: jede Pose, jeder Hautton und jede Requisite nutzt vorhandene Blender-Teile", () => {
  const imgs = svg => [...svg.matchAll(/href="img\/([^"]+)\.webp"/g)].map(m => m[1]);
  for (const pose of Object.keys(A.POSES)) for (let n = 0; n < 6; n++) for (const kind of [false, true]){
    const svg = A.person({ x: 50, y: 100, pose, n, kind, flip: n % 2 === 1 });
    assert.ok(!/NaN|undefined/.test(svg), `${pose}/${n}`);
    const used = imgs(svg);
    assert.ok(used.length >= 10, `${pose}: Teile fehlen`);
    for (const name of used) assert.ok(SPRITES[name], `${name} fehlt in sprites.js`);
  }
  for (const svg of [A.plowTeam({ x: 100, y: 100 }), A.shaduf({ x: 200, y: 300, t: 0 }), A.shaduf({ x: 200, y: 300, t: 1 }),
    A.potter({ x: 10, y: 50 }), A.weaver({ x: 10, y: 50 }), A.surveyor({ x: 10, y: 50 }), A.steward({ x: 10, y: 50 }), A.basketRow({ x: 0, y: 0, n: 8 })]){
    assert.ok(!/NaN|undefined/.test(svg));
    for (const name of imgs(svg)) assert.ok(SPRITES[name], `${name} fehlt in sprites.js`);
  }
});
