/* Weimar erkunden – Logik ohne DOM, testbar in Node.
   Der Unterrichtsgang steht fest (Schritte in content.js). Erkundet wird, wie die Systeme nach ihren Regeln arbeiten.
   Jede Aktion läuft über anwenden(). Der Stand wird nur im sessionStorage gespeichert (app.js). */

import { STAATSFORM, VERFASSUNG, BEVOELKERUNG, STREITFRAGE, GEWALTEN, ORGANE, VERBINDUNGEN, WEGE, WAHLERGEBNIS, PYRAMIDE } from "./content.js";

export const STUNDEN = { staatsform: STAATSFORM, verfassung: VERFASSUNG };
export const MINDEST_PERSONEN = 5; // so viele Menschen müssen angetippt sein, bevor festgehalten wird
const kopie = o => JSON.parse(JSON.stringify(o));

export function neuerStand(stunde) {
  if (!STUNDEN[stunde]) throw new Error(`Unbekannte Stunde: ${stunde}`);
  return {
    stunde, schritt: 0,
    festgehalten: {},           // Schritt-Id → true (Frage richtig beantwortet)
    fehlversuche: {},           // Schritt-Id → Zahl
    // Doppelstunde 1
    gelesen: [],                // Reden im Einstieg
    system: "raete",            // Umschalter „Wer darf wählen?“
    systemeGesehen: ["raete"],
    personen: [],               // angetippte Menschen
    aufbau: [],                 // Systeme, in denen die Wahl durchgespielt wurde
    mandat: {},                 // System → { treu: Ergebnis, kompromiss: Ergebnis }
    gewalten: [],               // angetippte Aufgaben
    urteil: {},                 // { wahl, argument, aufgeloest }
    // Doppelstunde 2
    koalition: [],
    jahr: "j1919",
    jahreGesehen: ["j1919"],
    fragen: {},                 // Index → true (richtig gefunden)
    wege: [],                   // vollständig verfolgte Wege
    vergleich: {},              // Zeile → gewählte Art (nur zulässige werden gespeichert)
    position: null, begruendung: ""
  };
}

/* ---------- Doppelstunde 1 ---------- */

/* Zählt Stimmen; Mehrheit = mehr als die Hälfte aller Stimmen. */
export function abstimmen(stimmen) {
  const zaehlung = {};
  for (const s of stimmen) zaehlung[s] = (zaehlung[s] || 0) + 1;
  const sieger = Object.entries(zaehlung).find(([, n]) => n > stimmen.length / 2);
  return { zaehlung, beschluss: sieger ? sieger[0] : null };
}

/* Ergebnis der Abstimmung im Kreisrat (raete) bzw. im Parlament.
   entscheidung: "treu" (wie beauftragt/versprochen) oder "kompromiss" („Schritt für Schritt“) */
export function mandatErgebnis(system, entscheidung) {
  const f = STREITFRAGE[system];
  if (!f) throw new Error(`Unbekanntes System: ${system}`);
  const eigene = entscheidung === "treu" ? f.auftrag : "schrittweise";
  const { zaehlung, beschluss } = abstimmen([eigene, ...f.andere.map(a => a.stimme)]);
  return {
    eigene, zaehlung, beschluss,
    abberufen: system === "raete" && eigene !== f.auftrag,
    folge: entscheidung === "treu" ? f.folgeTreu : f.folgeKompromiss
  };
}

export const wahlrecht = (personId, system) => {
  const p = BEVOELKERUNG.find(x => x.id === personId);
  return system === "raete" ? p.raete : p.parlament;
};

/* ---------- Doppelstunde 2 ---------- */

export const sitzeVon = ids => WAHLERGEBNIS.parteien.filter(p => ids.includes(p.id)).reduce((s, p) => s + p.sitze, 0);
export const MEHRHEIT = Math.floor(WAHLERGEBNIS.sitze / 2) + 1;
export const organ = (id, jahr) => { const o = ORGANE.find(x => x.id === id); return o && { ...o, ...o[jahr] }; };
export const verbindungenVon = (id, jahr) => VERBINDUNGEN[jahr].filter(v => v.von === id || v.nach === id);
export const wegVon = (id, jahr) => WEGE[jahr].find(w => w.id === id);

/* ---------- Fortschritt ---------- */

/* Darf die Frage zum Festhalten schon gestellt werden? */
export function bereit(s, schrittId) {
  switch (schrittId) {
    case "waehlen": return s.personen.length >= MINDEST_PERSONEN && s.systemeGesehen.length === 2;
    case "aufbau": return s.aufbau.length === 2;
    case "mandat": return ["raete", "parlament"].every(x => s.mandat[x]);
    case "gewalten": return s.gewalten.length === GEWALTEN.length;
    case "wege": return WEGE.j1919.every(w => s.wege.includes(w.id));
    default: return true;
  }
}

/* Ist ein Schritt abgeschlossen (Weiter erlaubt)? */
export function erledigt(s, schrittId) {
  const st = STUNDEN[s.stunde];
  if (schrittId === "einstieg") return s.stunde === "staatsform" ? s.gelesen.length === 2 : sitzeVon(s.koalition) >= MEHRHEIT;
  if (st.festhalten?.[schrittId]) return !!s.festgehalten[schrittId];
  if (schrittId === "schaubild") return st.schaubildFragen.every((_, i) => s.fragen[i]);
  if (schrittId === "vergleich") return st.vergleich.every(z => s.vergleich[z.id]) && s.jahreGesehen.length === 2;
  return true; // Sicherung und Urteil
}

export const erreichbar = (s, i) => STUNDEN[s.stunde].schritte.slice(0, i).every(x => erledigt(s, x.id));

/* Die Vergleichstabelle: Zeilen füllen sich, wenn sie erarbeitet sind. */
export function tabelle(s) {
  const st = STUNDEN[s.stunde];
  if (s.stunde === "staatsform")
    return Object.entries(st.festhalten).map(([id, f]) => ({ id, zeile: f.zeile, links: f.raete, rechts: f.parlament, offen: !s.festgehalten[id] }));
  return st.vergleich.map(z => ({ id: z.id, zeile: z.zeile, links: z.a1871, rechts: z.a1919, art: s.vergleich[z.id] || null, offen: !s.vergleich[z.id] }));
}

/* ---------- Aktionen ---------- */
const plus = (liste, x) => (liste.includes(x) ? liste : [...liste, x]);

export function anwenden(stand, a) {
  const s = kopie(stand);
  const st = STUNDEN[s.stunde];
  const f = fehler => ({ fehler, stand });
  switch (a.typ) {
    case "schritt":
      if (!(a.i >= 0 && a.i < st.schritte.length)) return f("Diesen Schritt gibt es nicht.");
      if (!erreichbar(s, a.i)) return f("Schließt zuerst die Schritte davor ab.");
      s.schritt = a.i; return { stand: s };
    case "lesen":
      s.gelesen = plus(s.gelesen, a.id); return { stand: s };
    case "system":
      if (!["raete", "parlament"].includes(a.system)) return f("Unbekanntes System.");
      s.system = a.system; s.systemeGesehen = plus(s.systemeGesehen, a.system); return { stand: s };
    case "person":
      if (!BEVOELKERUNG.some(p => p.id === a.id)) return f("Unbekannte Person.");
      s.personen = plus(s.personen, a.id); return { stand: s };
    case "aufbau":
      s.aufbau = plus(s.aufbau, a.system); return { stand: s };
    case "mandat": {
      const e = mandatErgebnis(a.system, a.entscheidung);
      s.mandat[a.system] = { ...(s.mandat[a.system] || {}), [a.entscheidung]: e };
      return { stand: s, ergebnis: e };
    }
    case "gewalt":
      if (!GEWALTEN.some(g => g.id === a.id)) return f("Unbekannte Aufgabe.");
      s.gewalten = plus(s.gewalten, a.id); return { stand: s };
    case "festhalten": {
      const frage = st.festhalten?.[a.schritt];
      if (!frage) return f("Hier gibt es nichts festzuhalten.");
      if (!bereit(s, a.schritt)) return f("Erkundet zuerst weiter.");
      const o = frage.optionen[a.option];
      if (!o) return f("Ungültige Antwort.");
      if (o.richtig) s.festgehalten[a.schritt] = true;
      else s.fehlversuche[a.schritt] = (s.fehlversuche[a.schritt] || 0) + 1;
      return { stand: s, richtig: !!o.richtig, erklaerung: o.erklaerung };
    }
    case "urteil":
      s.urteil = { ...s.urteil, ...a.werte }; return { stand: s };
    case "partei":
      if (!WAHLERGEBNIS.parteien.some(p => p.id === a.id)) return f("Unbekannte Partei.");
      s.koalition = s.koalition.includes(a.id) ? s.koalition.filter(x => x !== a.id) : [...s.koalition, a.id];
      return { stand: s };
    case "jahr":
      if (!VERBINDUNGEN[a.jahr]) return f("Unbekanntes Jahr.");
      s.jahr = a.jahr; s.jahreGesehen = plus(s.jahreGesehen, a.jahr); return { stand: s };
    case "frage": {
      const q = st.schaubildFragen?.[a.i];
      if (!q) return f("Unbekannte Frage.");
      const richtig = q.organ === a.organ;
      if (richtig) s.fragen[a.i] = true;
      return { stand: s, richtig, erklaerung: q.erklaerung };
    }
    case "weg":
      if (!wegVon(a.id, "j1919")) return f("Unbekannter Weg.");
      s.wege = plus(s.wege, a.id); return { stand: s };
    case "vergleich": {
      const z = st.vergleich?.find(x => x.id === a.zeile);
      if (!z) return f("Unbekannte Zeile.");
      const richtig = z.zulaessig.includes(a.art);
      if (richtig) s.vergleich[z.id] = a.art;
      return { stand: s, richtig, erklaerung: z.erklaerung };
    }
    case "position":
      s.position = a.wert; if (typeof a.text === "string") s.begruendung = a.text; return { stand: s };
    case "neu":
      return { stand: neuerStand(s.stunde) };
    default:
      return f("Unbekannte Aktion.");
  }
}

export const STUFEN_RAETE = PYRAMIDE.map(p => p.id);
