/* Weimar-Simulation – Spiellogik Phase 1 (Lagetisch). Ohne DOM, testbar in Node.

   Leitregel: Die Welt verläuft immer historisch. Lagemeldungen kommen in jedem Durchgang gleich.
   Entscheidungen des Rates ändern nur die Zustimmung der Akteure und die Werte, nie den Lauf der Welt.
   Einzige Ausnahmen: das Scheiter-Ende (Konzept 4.6) und der frühere Austritt der USPD (Rob, 16.12.2026).

   Jede Aktion läuft über anwenden(). Im Einzelspiel gilt eine Aktion sofort. Für ein späteres Mehrspieler-
   Spiel lässt sich hier ein Schritt „Vorschlag, dann bestätigt“ einschieben (Konzept 7).

   PROTOTYP: Die Schrittweiten und Schwellen unten sind Platzhalter bis zur Wirkungstabelle. */

import { AKTEURE, WERTE, START, BAUSTELLEN, MONATE } from "./content.js";

export const SCHRITT = { regler: 3, zuspitzung: 8, meldung: 6 };
export const SCHWELLE = { putsch: 15, meuterei: 15, links: 12, linksOrdnung: 30, lahm: 25, uspdAustritt: 25 };
export const STIMMUNG = { gut: 60, mittel: 35 };

const AKTEUR_IDS = AKTEURE.map(a => a.id);
const WERT_IDS = WERTE.map(w => w.id);
const ALLE_REGLER = BAUSTELLEN.flatMap(b => b.regler);
const kopie = o => JSON.parse(JSON.stringify(o));
const begrenzen = x => Math.max(0, Math.min(100, Math.round(x)));
export const ohneMarkup = t => String(t).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => b || a);

export const reglerVon = id => ALLE_REGLER.find(r => r.id === id);
export const zuspitzungVon = id => MONATE.flatMap(m => m.zuspitzungen).find(z => z.id === id);

/* Optionen einer Zuspitzung. Eine Zuspitzung mit „regler“ fragt die Stufen dieses Reglers ab. */
export function optionenVon(z) {
  if (z.regler) return reglerVon(z.regler).stufen.map(s => ({ text: s.text, vertreten: "", wirkung: {} }));
  return z.optionen;
}

export function neuesSpiel() {
  const regler = {};
  for (const r of ALLE_REGLER) regler[r.id] = r.start;
  return {
    phase: "start", monat: 0, regler, gesperrt: {}, wahl: {},
    akteure: { ...START.akteure }, werte: { ...START.werte },
    uspdImRat: true, quellen: [], vorher: null, rueckblick: null, ende: null, verlauf: []
  };
}

export const stimmung = wert => wert >= STIMMUNG.gut ? "zufrieden" : wert >= STIMMUNG.mittel ? "unruhig" : "verprellt";

/* Wendet eine Wirkung an und merkt sich, woher sie kam (für den Rückblick). */
function wirken(s, wirkung, faktor, label) {
  const anteile = {};
  for (const [k, stufe] of Object.entries(wirkung || {})) {
    const d = stufe * faktor;
    if (!d) continue;
    if (AKTEUR_IDS.includes(k)) s.akteure[k] = begrenzen(s.akteure[k] + d);
    else if (WERT_IDS.includes(k)) s.werte[k] = begrenzen(s.werte[k] + d);
    else throw new Error(`Unbekanntes Kürzel ${k} (${label})`);
    anteile[k] = d;
  }
  if (Object.keys(anteile).length) s.quellen.push({ label, anteile });
}

function uspdTrittAus(s, label) {
  const m = MONATE[2].lagemeldungen.find(l => l.uspdAustritt);
  s.uspdImRat = false;
  wirken(s, m.wirkung, SCHRITT.meldung, label);
}

/* Monat beginnt: Lagemeldungen wirken, Sperren greifen. */
function monatBeginnen(s) {
  s.vorher = { akteure: { ...s.akteure }, werte: { ...s.werte } };
  s.quellen = [];
  for (const m of MONATE[s.monat].lagemeldungen) {
    if (m.uspdAustritt) { if (s.uspdImRat) uspdTrittAus(s, m.titel); continue; }
    wirken(s, m.wirkung, SCHRITT.meldung, m.titel);
    if (m.sperrt) { s.regler[m.sperrt.regler] = m.sperrt.stufe; s.gesperrt[m.sperrt.regler] = true; }
  }
}

/* Text einer Lagemeldung, wie er im aktuellen Spiel erscheint */
export function meldungText(s, m) {
  return m.uspdAustritt && s.uspdAusgetretenVorJanuar ? m.textSchonRaus : m.text;
}

export const offeneZuspitzungen = s => MONATE[s.monat].zuspitzungen.filter(z => s.wahl[z.id] === undefined);

function scheitern(s) {
  const a = s.akteure, w = s.werte;
  if (a.off < SCHWELLE.putsch) return "putsch";
  if (a.sol < SCHWELLE.meuterei) return "meuterei";
  if (a.spa < SCHWELLE.links && w.O < SCHWELLE.linksOrdnung) return "links";
  if (w.O < SCHWELLE.lahm && w.L < SCHWELLE.lahm && w.Vw < SCHWELLE.lahm) return "handlungsunfaehig";
  return null;
}

function abschliessen(s) {
  // Regler: der laufende Kurs wirkt jeden Monat (gesperrte Regler nicht mehr)
  for (const b of BAUSTELLEN) for (const r of b.regler) {
    if (s.gesperrt[r.id]) continue;
    const st = r.stufen[s.regler[r.id]];
    wirken(s, st.wirkung, SCHRITT.regler, `${ohneMarkup(r.name)}: ${st.text}`);
  }
  // Zuspitzungen dieses Monats
  for (const z of MONATE[s.monat].zuspitzungen) {
    if (z.regler) continue;
    const o = z.optionen[s.wahl[z.id]];
    wirken(s, o.wirkung, SCHRITT.zuspitzung, `${z.titel}: ${ohneMarkup(o.text)}`);
    const k = o.kopplung;
    if (k && s.wahl[k.zuspitzung] === k.option) wirken(s, k.wirkung, SCHRITT.zuspitzung, `${z.titel}: Kopplung mit „${zuspitzungVon(k.zuspitzung).titel}“`);
  }
  // Früherer Austritt der USPD (historisch verankerte Kette, Rob 16.12.2026)
  const ereignisse = [];
  if (s.uspdImRat && s.monat < 2 && s.akteure.usp < SCHWELLE.uspdAustritt) {
    uspdTrittAus(s, "Die USPD verlässt den Rat");
    s.uspdAusgetretenVorJanuar = true;
    ereignisse.push("Die USPD ist so unzufrieden, dass sie den Rat verlässt.");
  }
  s.rueckblick = rueckblick(s, ereignisse);
  s.verlauf.push({ monat: MONATE[s.monat].id, regler: { ...s.regler }, wahl: { ...s.wahl }, akteure: { ...s.akteure }, werte: { ...s.werte } });
  const art = scheitern(s);
  if (art) { s.ende = { art, monat: s.monat }; s.phase = "ende"; }
  else s.phase = "rueckblick";
}

/* Für jeden Akteur: Veränderung im Monat und der stärkste Grund in dieselbe Richtung. */
function rueckblick(s, ereignisse) {
  const zeile = (id, name, vorher, nachher) => {
    const delta = nachher - vorher;
    let grund = null, best = 0;
    for (const q of s.quellen) {
      const d = q.anteile[id] || 0;
      if (Math.sign(d) === Math.sign(delta) && Math.abs(d) > best) { best = Math.abs(d); grund = q.label; }
    }
    return { id, name, vorher, nachher, delta, grund };
  };
  return {
    monat: MONATE[s.monat].titel, ereignisse,
    akteure: AKTEURE.map(a => zeile(a.id, a.name, s.vorher.akteure[a.id], s.akteure[a.id])),
    werte: WERTE.map(w => zeile(w.id, w.name, s.vorher.werte[w.id], s.werte[w.id]))
  };
}

/* Einzige Stelle, an der sich der Spielstand ändert. Gibt { spiel } oder { fehler } zurück. */
export function anwenden(spiel, aktion) {
  const s = kopie(spiel);
  const f = fehler => ({ fehler, spiel });
  switch (aktion.typ) {
    case "starten":
      if (s.phase !== "start") return f("Das Spiel läuft schon.");
      s.phase = "lage"; monatBeginnen(s); return { spiel: s };
    case "zumTisch":
      if (s.phase !== "lage") return f("Jetzt nicht.");
      s.phase = "tisch"; return { spiel: s };
    case "regler": {
      if (s.phase !== "tisch") return f("Regler nur am Lagetisch.");
      const r = reglerVon(aktion.id);
      if (!r) return f("Unbekannter Regler.");
      if (s.gesperrt[r.id]) return f("Diesen Regler könnt ihr nicht mehr verstellen.");
      if (!(aktion.stufe >= 0 && aktion.stufe < r.stufen.length)) return f("Ungültige Stufe.");
      s.regler[r.id] = aktion.stufe;
      for (const z of MONATE[s.monat].zuspitzungen) if (z.regler === r.id) s.wahl[z.id] = aktion.stufe;
      return { spiel: s };
    }
    case "wahl": {
      if (s.phase !== "tisch") return f("Entscheidungen nur am Lagetisch.");
      const z = MONATE[s.monat].zuspitzungen.find(x => x.id === aktion.zuspitzung);
      if (!z) return f("Diese Entscheidung steht jetzt nicht an.");
      if (!(aktion.option >= 0 && aktion.option < optionenVon(z).length)) return f("Ungültige Option.");
      s.wahl[z.id] = aktion.option;
      if (z.regler) s.regler[z.regler] = aktion.option;
      return { spiel: s };
    }
    case "abschliessen":
      if (s.phase !== "tisch") return f("Jetzt nicht.");
      if (offeneZuspitzungen(s).length) return f("Es sind noch Entscheidungen offen.");
      abschliessen(s); return { spiel: s };
    case "weiter":
      if (s.phase !== "rueckblick") return f("Jetzt nicht.");
      if (s.monat < MONATE.length - 1) { s.monat++; s.phase = "lage"; monatBeginnen(s); }
      else { s.ende = { art: "wahl" }; s.phase = "ende"; }
      return { spiel: s };
    case "neustart":
      return { spiel: neuesSpiel() };
    default:
      return f("Unbekannte Aktion.");
  }
}
