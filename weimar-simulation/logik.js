/* Weimar-Simulation – Spiellogik Phase 1 (Lagetisch). Ohne DOM, testbar in Node.

   Leitregel: Die Welt verläuft immer historisch. Lagemeldungen kommen in jedem Durchgang gleich.
   Entscheidungen des Rates ändern nur die Zustimmung der Akteure und die Werte, nie den Lauf der Welt.
   Einzige Ausnahmen: das Scheiter-Ende (Konzept 4.6) und der frühere Austritt der USPD (Rob, 16.12.2026).

   Jede Aktion läuft über anwenden(). Im Einzelspiel gilt eine Aktion sofort. Für ein späteres Mehrspieler-
   Spiel lässt sich hier ein Schritt „Vorschlag, dann bestätigt“ einschieben (Konzept 7).

   Wirkungsmodell (Vorschlag 16.12.2026): Regler und Entscheidungen, dann Kopplungen, dann Rückwirkungen
   zwischen Werten und Gruppen, dann die Furcht vor einem Umsturz von links. Die Regeln stehen in content.js,
   hier nur die Punkte je Stufe und die Schwellen. */

import { AKTEURE, WERTE, START, BAUSTELLEN, MONATE, KOPPLUNGEN, RUECKWIRKUNGEN, FURCHT } from "./content.js";

/* Punkte je Wirkungsstufe (Stufe ±1 = so viele Punkte auf der Skala 0–100) */
export const SCHRITT = { regler: 3, zuspitzung: 8, meldung: 6, kopplung: 4, rueck: 4, furcht: 8 };
export const SCHWELLE = { putsch: 12, putschLegitimation: 45, meuterei: 15, links: 12, linksOrdnung: 30, lahm: 25, uspdAustritt: 25, warnung: 10 };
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
    furcht: FURCHT.start,
    uspdImRat: true, quellen: [], vorher: null, rueckblick: null, ende: null, verlauf: []
  };
}

export const stimmung = wert => wert >= STIMMUNG.gut ? "zufrieden" : wert >= STIMMUNG.mittel ? "unruhig" : "verprellt";

/* Prüft eine Bedingung aus KOPPLUNGEN, RUECKWIRKUNGEN oder FURCHT (alle Teile müssen zutreffen). */
const vergleich = (x, bed) => bed[0] === "<" ? x < Number(bed.slice(1)) : x > Number(bed.slice(1));
export function trifftZu(s, wenn) {
  for (const [id, stufen] of Object.entries(wenn.regler || {})) if (!stufen.includes(s.regler[id])) return false;
  for (const [id, opt] of Object.entries(wenn.wahl || {})) if (!opt.includes(s.wahl[id])) return false;
  for (const [id, bed] of Object.entries(wenn.werte || {})) if (!vergleich(s.werte[id], bed)) return false;
  for (const [id, bed] of Object.entries(wenn.akteure || {})) if (!vergleich(s.akteure[id], bed)) return false;
  if (wenn.furcht && !vergleich(s.furcht, wenn.furcht)) return false;
  return true;
}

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
  s.vorher = { akteure: { ...s.akteure }, werte: { ...s.werte }, furcht: s.furcht };
  s.quellen = [];
  for (const m of MONATE[s.monat].lagemeldungen) {
    if (m.uspdAustritt) { if (s.uspdImRat) uspdTrittAus(s, m.titel); continue; }
    wirken(s, m.wirkung, SCHRITT.meldung, m.titel);
    if (m.furcht) s.furcht = begrenzen(s.furcht + m.furcht * SCHRITT.furcht);
    if (m.sperrt) { s.regler[m.sperrt.regler] = m.sperrt.stufe; s.gesperrt[m.sperrt.regler] = true; }
  }
}

/* Text einer Lagemeldung, wie er im aktuellen Spiel erscheint */
export function meldungText(s, m) {
  return m.uspdAustritt && s.uspdAusgetretenVorJanuar ? m.textSchonRaus : m.text;
}

export const offeneZuspitzungen = s => MONATE[s.monat].zuspitzungen.filter(z => s.wahl[z.id] === undefined);

/* Welche Scheiter-Enden sind nah? (für den Monatsbericht) */
export function warnungen(s) {
  const a = s.akteure, w = s.werte, n = SCHWELLE.warnung, aus = [];
  if (a.off < SCHWELLE.putsch + n && w.L < SCHWELLE.putschLegitimation + n) aus.push("putsch");
  if (a.sol < SCHWELLE.meuterei + n) aus.push("meuterei");
  if (a.spa < SCHWELLE.links + n && w.O < SCHWELLE.linksOrdnung + n) aus.push("links");
  if (w.O < SCHWELLE.lahm + n && w.L < SCHWELLE.lahm + n && w.Vw < SCHWELLE.lahm + n) aus.push("handlungsunfaehig");
  return aus;
}

function scheitern(s) {
  const a = s.akteure, w = s.werte;
  // Putsch (Leitplanke 8: historisch nicht belegt): nur wenn die Offiziere verprellt sind UND der Rat kaum anerkannt ist
  if (a.off < SCHWELLE.putsch && w.L < SCHWELLE.putschLegitimation) return "putsch";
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
  // Zahnräder: Entscheidungen, die erst zusammen eine Folge haben
  const zahnraeder = [];
  for (const k of KOPPLUNGEN) if (trifftZu(s, k.wenn)) { wirken(s, k.wirkung, SCHRITT.kopplung, k.text); zahnraeder.push(k.text); }
  // Rückwirkungen: alle Bedingungen auf demselben Stand prüfen, dann gemeinsam anwenden
  const greifen = RUECKWIRKUNGEN.filter(r => trifftZu(s, r.wenn));
  for (const r of greifen) { wirken(s, r.wirkung, SCHRITT.rueck, r.text); zahnraeder.push(r.text); }
  // Furcht vor einem Umsturz von links (Leitplanke 7)
  let df = 0;
  for (const f of FURCHT.steigt) if (trifftZu(s, f.wenn)) df += f.um;
  for (const f of FURCHT.sinkt) if (trifftZu(s, f.wenn)) df -= f.um;
  s.furcht = begrenzen(s.furcht + df * SCHRITT.furcht);
  for (const f of FURCHT.folgen) if (trifftZu(s, f.wenn)) { wirken(s, f.wirkung, SCHRITT.rueck, f.text); zahnraeder.push(f.text); }
  // Früherer Austritt der USPD (historisch verankerte Kette, Rob 16.12.2026)
  const ereignisse = [];
  if (s.uspdImRat && s.monat < 2 && s.akteure.usp < SCHWELLE.uspdAustritt) {
    uspdTrittAus(s, "Die USPD verlässt den Rat");
    s.uspdAusgetretenVorJanuar = true;
    ereignisse.push("Die USPD ist so unzufrieden, dass sie den Rat verlässt.");
  }
  s.rueckblick = rueckblick(s, ereignisse);
  s.rueckblick.warnungen = warnungen(s);
  s.rueckblick.zahnraeder = zahnraeder;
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
    monat: MONATE[s.monat].titel, ereignisse, furcht: { vorher: s.vorher.furcht, nachher: s.furcht },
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
