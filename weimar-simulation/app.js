/* Weimar-Simulation – Bildschirm Phase 1 nach Robs Skizze (16.12.2026):
   Infobalken (Monat, Werte, Optionen) · acht Akteurskarten mit Porträt und Zustimmung ·
   fünf Schieberegler · Kartenhand mit den Zuspitzungen. Logik in logik.js, Inhalte in content.js. */

import { esc, openSheet, closeSheet } from "../shared/ui.js";
import { AKTEURE, WERTE, BAUSTELLEN, MONATE, AUSGANGSLAGE, ENDEN, WAHLERGEBNIS, GLOSSAR } from "./content.js";
import { neuesSpiel, anwenden, stimmung, offeneZuspitzungen, optionenVon, meldungText } from "./logik.js";
import { portraet, zeichen } from "./portraets.js";

const SPEICHER = "weimar-simulation-phase1";
const app = document.getElementById("app");
const REGLER = BAUSTELLEN.flatMap(b => b.regler.map(r => ({ ...r, baustelle: b })));
let spiel = laden() || neuesSpiel();
let offeneKarte = null;

function laden() { try { return JSON.parse(sessionStorage.getItem(SPEICHER)); } catch { return null; } }
function speichern() { sessionStorage.setItem(SPEICHER, JSON.stringify(spiel)); }

function tun(aktion) {
  const r = anwenden(spiel, aktion);
  if (r.fehler) { meldung(r.fehler); return false; }
  spiel = r.spiel; speichern(); zeichnen();
  return true;
}

/* [[Begriff]] / [[Begriff|Wort]] → antippbares Wort */
const txt = t => esc(t).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,
  (_, b, w) => `<span class="begriff" role="button" tabindex="0" data-act="begriff" data-b="${b}">${w || b}</span>`);
const monatsname = i => MONATE[i].titel.split(" ")[0];

function meldung(text) {
  openSheet(`<div class="blatt-klein"><p>${esc(text)}</p><button class="knopf" data-act="closeSheet">Schließen</button></div>`, false);
}

/* ---------- Infobalken ---------- */
function infobalken() {
  const schritte = [...MONATE.map((m, i) => monatsname(i)), "Wahl"];
  const jetzt = spiel.phase === "start" ? -1 : spiel.ende?.art === "wahl" ? 3 : spiel.monat;
  return `<header class="infobalken">
    <div class="titel"><div class="ober">Rat der Volksbeauftragten</div>
      <div class="monat">${spiel.phase === "start" ? "Winter 1918/19" : esc(MONATE[Math.min(spiel.monat, 2)].titel)}</div>
      <ol class="zeitleiste">${schritte.map((s, i) => `<li class="${i < jetzt ? "vorbei" : i === jetzt ? "jetzt" : ""}">${s}</li>`).join("")}</ol></div>
    <div class="werte">${WERTE.map(w => `<button class="wert ${spiel.werte[w.id] < 25 ? "tief" : ""}" data-act="wert" data-id="${w.id}">
      ${zeichen(w.id)}<span class="wname">${esc(w.name)}</span>
      <span class="wbalken"><i style="width:${spiel.werte[w.id]}%"></i></span></button>`).join("")}</div>
    <button class="optionen" data-act="optionen" aria-label="Optionen"><span>Optionen</span><i></i><i></i><i></i></button>
  </header>`;
}

/* ---------- Akteure ---------- */
function akteurKarte(a) {
  const wert = spiel.akteure[a.id], st = stimmung(wert);
  const zeile = spiel.phase === "rueckblick" || spiel.phase === "ende" ? spiel.rueckblick?.akteure.find(z => z.id === a.id) : null;
  const delta = zeile && zeile.delta ? `<span class="delta ${zeile.delta > 0 ? "plus" : "minus"}">${zeile.delta > 0 ? "▲" : "▼"} ${Math.abs(zeile.delta)}</span>` : "";
  const raus = a.id === "usp" && !spiel.uspdImRat ? `<span class="raus">nicht mehr im Rat</span>` : "";
  return `<button class="akteur ${st}" data-act="akteur" data-id="${a.id}">
    <span class="schild">${esc(a.name)}</span>
    <span class="bild">${portraet(a.id, st)}${delta}${raus}</span>
    <span class="plakette"><span class="wort">${st}</span>
      <span class="zustimmung" aria-label="Zustimmung"><i style="width:${wert}%"></i></span></span>
  </button>`;
}

/* ---------- Regler ---------- */
const reglerPos = (i, n) => ((i + 0.5) / n) * 100;
function reglerKarte(r) {
  const n = r.stufen.length, wert = spiel.regler[r.id];
  const gesperrt = !!spiel.gesperrt[r.id];
  const aktiv = spiel.phase === "tisch" && !gesperrt;
  return `<div class="regler ${aktiv ? "aktiv" : ""} ${gesperrt ? "gesperrt" : ""}">
    <div class="rname">${txt(r.kurzname || r.name)}${gesperrt ? ` <span class="schloss">festgelegt</span>` : ""}</div>
    <div class="schiene" data-regler="${r.id}" data-n="${n}">
      <span class="linie" style="left:${reglerPos(0, n)}%;right:${reglerPos(0, n)}%"></span>
      ${r.stufen.map((_, i) => `<span class="kerbe" style="left:${reglerPos(i, n)}%"></span>`).join("")}
      <span class="knauf" style="left:${reglerPos(wert, n)}%"></span>
    </div>
    <div class="marken">${r.kurz.map((k, i) => `<button class="marke ${i === wert ? "an" : ""}" data-act="stufe" data-id="${r.id}" data-s="${i}" ${aktiv ? "" : "disabled"}>${esc(k)}</button>`).join("")}</div>
  </div>`;
}

/* ---------- Kartenhand ---------- */
function hand() {
  const m = MONATE[spiel.monat];
  const zs = spiel.phase === "tisch" ? m.zuspitzungen : [];
  const k = zs.length, offen = spiel.phase === "tisch" ? offeneZuspitzungen(spiel).length : 0;
  const karten = zs.map((z, i) => {
    const b = BAUSTELLEN.find(x => x.id === z.baustelle);
    const breit = window.innerWidth < 900 ? 140 : 118;
    const winkel = (i - (k - 1) / 2) * 9, dx = (i - (k - 1) / 2) * breit, dy = Math.abs(i - (k - 1) / 2) * 12;
    const gewaehlt = spiel.wahl[z.id];
    return `<button class="karte ${gewaehlt !== undefined ? "entschieden" : ""}" data-act="karte" data-id="${z.id}"
      style="--x:${dx}px;--y:${dy}px;--w:${winkel}deg">
      <span class="kbau">${esc(b.titel)}</span>
      ${gewaehlt !== undefined ? "" : `<span class="kzeichen">${zeichen(b.id)}</span>`}
      <span class="ktitel">${esc(z.titel)}</span>
      ${gewaehlt !== undefined ? `<span class="stempel">entschieden</span>` : ""}
    </button>`;
  }).join("");
  const knopf = spiel.phase === "tisch"
    ? `<button class="siegel" data-act="abschliessen" ${offen ? "disabled" : ""}>
        ${offen ? `<b>${offen}</b><span>${offen === 1 ? "Karte" : "Karten"} offen</span>` : `<span>${monatsname(spiel.monat)}</span><b>abschließen</b>`}</button>` : "";
  return `<section class="hand">${karten}${knopf}</section>`;
}

/* ---------- Überlagerungen ---------- */
function startBlatt() {
  return `<div class="ueber"><article class="akte">
    <div class="akte-ober">Etablierung einer Demokratie – aber wie?</div>
    <h2>${esc(AUSGANGSLAGE.titel)}</h2>
    ${AUSGANGSLAGE.absaetze.map(p => `<p>${txt(p)}</p>`).join("")}
    <p class="tipp">Unterstrichelte Wörter könnt ihr antippen. Dann erscheint eine kurze Erklärung.</p>
    <p class="prototyp">Prototyp: Die Stärke der Wirkungen ist noch vorläufig.</p>
    <button class="knopf gross" data-act="starten">Die Sitzung beginnt</button>
  </article></div>`;
}

function zeitung() {
  const m = MONATE[spiel.monat];
  return `<div class="ueber"><article class="zeitung">
    <div class="zkopf"><span>Lagebericht</span><b>${esc(m.titel)}</b><span>Für den Rat der Volksbeauftragten</span></div>
    <p class="zleise">Das ist geschehen, ohne dass ihr es entschieden habt.</p>
    <div class="spalten">${m.lagemeldungen.map(l => `<section class="nachricht">
      <div class="datum">${esc(l.datum)}</div><h3>${esc(l.titel)}</h3><p>${txt(meldungText(spiel, l))}</p></section>`).join("")}</div>
    <button class="knopf gross" data-act="zumTisch">Zum Lagetisch</button>
  </article></div>`;
}

const pfeil = d => d > 0 ? `<span class="plus">▲ ${d}</span>` : d < 0 ? `<span class="minus">▼ ${-d}</span>` : `<span class="null">–</span>`;
function berichtListe(r) {
  return `${r.ereignisse.map(e => `<p class="ereignis">${esc(e)}</p>`).join("")}
    <div class="bericht">${r.akteure.map(z => `<div class="bzeile">
      <span class="mini">${portraet(z.id, stimmung(z.nachher), "mini-" + z.id)}</span>
      <span class="bname"><b>${esc(z.name)}</b><small>${z.grund ? "vor allem: " + esc(z.grund) : "keine große Veränderung"}</small></span>
      <span class="bpf">${pfeil(z.delta)}</span></div>`).join("")}</div>
    <div class="bwerte">${r.werte.map(z => `<span>${zeichen(z.id)} ${esc(z.name)} ${pfeil(z.delta)}</span>`).join("")}</div>`;
}

function berichtBlatt() {
  const r = spiel.rueckblick;
  const naechst = spiel.monat < MONATE.length - 1 ? `Weiter zum ${monatsname(spiel.monat + 1)}` : "Zur Wahl";
  return `<div class="ueber"><article class="akte breit">
    <div class="akte-ober">Bericht · ${esc(r.monat)}</div>
    <h2>Wie reagieren die Gruppen?</h2>
    ${berichtListe(r)}
    <button class="knopf gross" data-act="weiter">${esc(naechst)}</button>
  </article></div>`;
}

function endeBlatt() {
  if (spiel.ende.art === "wahl") {
    const w = WAHLERGEBNIS;
    return `<div class="ueber"><article class="akte breit">
      <div class="akte-ober">19. Januar 1919</div>
      <h2>Ihr habt die Wahl erreicht</h2>
      <p>${txt(`Die Wahl zur [[Nationalversammlung]] hat stattgefunden. Das ist das echte Ergebnis. Wahlbeteiligung: ${w.beteiligung}.`)}</p>
      <table class="wahl"><thead><tr><th>Partei</th><th>Stimmen</th><th>Sitze</th></tr></thead><tbody>
      ${w.parteien.map(p => `<tr><th>${esc(p.name)}</th><td>${esc(p.prozent)} %</td><td>${p.sitze}</td></tr>`).join("")}</tbody></table>
      <p>${esc(w.hinweis)} Für eine Mehrheit braucht man ${Math.floor(w.sitze / 2) + 1} von ${w.sitze} Sitzen.</p>
      <h3>So standen die Gruppen am Ende zu euch</h3>
      ${berichtListe(spiel.rueckblick)}
      <p class="prototyp">Phase 2 (Nationalversammlung) folgt in einem späteren Bauschritt.</p>
      <button class="knopf" data-act="neustart">Noch einmal von vorn</button>
    </article></div>`;
  }
  const e = ENDEN[spiel.ende.art];
  return `<div class="ueber"><article class="akte breit gescheitert">
    <div class="akte-ober">${esc(MONATE[spiel.ende.monat].titel)}</div>
    <h2>${esc(e.titel)}</h2><p>${esc(e.text)}</p>
    <p class="historisch">${esc(ENDEN.historisch)}</p>
    <h3>Wie die Gruppen zuletzt reagiert haben</h3>
    ${berichtListe(spiel.rueckblick)}
    <button class="knopf gross" data-act="neustart">Noch einmal von vorn</button>
  </article></div>`;
}

/* ---------- Fenster ---------- */
function karteZeigen(id) {
  offeneKarte = id;
  const z = MONATE[spiel.monat].zuspitzungen.find(x => x.id === id);
  if (!z) { closeSheet(); offeneKarte = null; return; }
  const b = BAUSTELLEN.find(x => x.id === z.baustelle);
  openSheet(`<article class="grosskarte">
    <div class="kbau">${zeichen(b.id)} ${esc(b.titel)}</div>
    <h2>${esc(z.titel)}</h2>
    <p>${txt(z.text)}</p>
    ${b.hinweis ? `<p class="leise">${txt(b.hinweis)}</p>` : ""}
    <div class="optionen-liste">${optionenVon(z).map((o, i) => `
      <button class="option ${spiel.wahl[z.id] === i ? "an" : ""}" data-act="wahl" data-z="${z.id}" data-o="${i}">
        <span>${txt(o.text)}</span>${o.vertreten ? `<small>Das forderten: ${esc(o.vertreten)}</small>` : ""}</button>`).join("")}</div>
    <button class="knopf" data-act="karteZu">${spiel.wahl[z.id] !== undefined ? "Fertig" : "Zurück zur Hand"}</button>
  </article>`, false);
}

function akteurZeigen(id) {
  const a = AKTEURE.find(x => x.id === id), st = stimmung(spiel.akteure[id]);
  const zeile = spiel.rueckblick?.akteure.find(z => z.id === id);
  openSheet(`<article class="grosskarte akteur-gross">
    <div class="gbild">${portraet(id, st, "gross-" + id)}</div>
    <h2>${esc(a.name)}</h2>
    <p><b>Was sie wollen:</b> ${esc(a.interesse)}</p>
    <p><b>Stimmung:</b> ${st}${zeile?.grund ? `. Zuletzt vor allem wegen: ${esc(zeile.grund)}` : ""}</p>
    <button class="knopf" data-act="closeSheet">Schließen</button></article>`, false);
}

function optionenZeigen(neuWirklich = false) {
  openSheet(`<article class="grosskarte"><h2>Optionen</h2>
    <div class="menue">
      <button class="option" data-act="ausgangslage">Ausgangslage noch einmal lesen</button>
      ${spiel.phase !== "start" ? `<button class="option" data-act="lagebericht">Lagebericht ${esc(MONATE[spiel.monat].titel)}</button>` : ""}
      <button class="option" data-act="glossar">Alle Worterklärungen</button>
      <button class="option ${neuWirklich ? "warnung" : ""}" data-act="${neuWirklich ? "neustart" : "neuFrage"}">${neuWirklich ? "Wirklich von vorn beginnen? Noch einmal tippen." : "Von vorn beginnen"}</button>
    </div>
    <button class="knopf" data-act="closeSheet">Zurück</button></article>`, false);
}

/* ---------- Zeichnen ---------- */
function zeichnen() {
  const ueber = { start: startBlatt, lage: zeitung, rueckblick: berichtBlatt, ende: endeBlatt }[spiel.phase];
  app.innerHTML = `${infobalken()}
    <main class="tisch ${spiel.phase}">
      <section class="akteure">${AKTEURE.map(akteurKarte).join("")}</section>
      <section class="reglerreihe">${REGLER.map(reglerKarte).join("")}</section>
      ${hand()}
    </main>
    ${ueber ? ueber() : ""}`;
  if (offeneKarte) karteZeigen(offeneKarte);
}

/* ---------- Schieberegler (Ziehen mit dem Finger, rastet auf Stufen ein) ---------- */
let ziehen = null;
document.addEventListener("pointerdown", e => {
  const sch = e.target.closest(".regler.aktiv .schiene");
  if (!sch) return;
  e.preventDefault();
  ziehen = { sch, id: sch.dataset.regler, n: Number(sch.dataset.n), knauf: sch.querySelector(".knauf") };
  sch.setPointerCapture(e.pointerId);
  bewegen(e);
});
document.addEventListener("pointermove", e => { if (ziehen) bewegen(e); });
document.addEventListener("pointerup", e => {
  if (!ziehen) return;
  const stufe = naechsteStufe(e);
  const id = ziehen.id; ziehen = null;
  if (stufe !== spiel.regler[id]) tun({ typ: "regler", id, stufe }); else zeichnen();
});
function anteil(e) {
  const r = ziehen.sch.getBoundingClientRect();
  return Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
}
function bewegen(e) { const r = reglerPos(0, ziehen.n); ziehen.knauf.style.left = `${Math.max(r, Math.min(100 - r, anteil(e)))}%`; ziehen.knauf.classList.add("zieht"); }
function naechsteStufe(e) {
  const x = anteil(e); let beste = 0;
  for (let i = 1; i < ziehen.n; i++) if (Math.abs(reglerPos(i, ziehen.n) - x) < Math.abs(reglerPos(beste, ziehen.n) - x)) beste = i;
  return beste;
}

/* ---------- Tippen ---------- */
document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const d = el.dataset;
  switch (d.act) {
    case "closeSheet": offeneKarte = null; closeSheet(); break;
    case "karteZu": offeneKarte = null; closeSheet(); break;
    case "begriff": {
      const zurueck = offeneKarte;
      openSheet(`<div class="blatt-klein"><h3>${esc(d.b)}</h3><p>${esc(GLOSSAR[d.b] || "Erklärung fehlt noch.")}</p>
        <button class="knopf" data-act="${zurueck ? "karte" : "closeSheet"}" data-id="${zurueck || ""}">Verstanden</button></div>`, false);
      break;
    }
    case "karte": karteZeigen(d.id); break;
    case "akteur": akteurZeigen(d.id); break;
    case "wert": { const w = WERTE.find(x => x.id === d.id); meldung(`${w.name}: ${w.text}`); break; }
    case "optionen": optionenZeigen(); break;
    case "neuFrage": optionenZeigen(true); break;
    case "ausgangslage":
      openSheet(`<article class="grosskarte"><h2>${esc(AUSGANGSLAGE.titel)}</h2>${AUSGANGSLAGE.absaetze.map(p => `<p>${txt(p)}</p>`).join("")}
        <button class="knopf" data-act="closeSheet">Zurück</button></article>`, false); break;
    case "lagebericht": {
      const m = MONATE[spiel.monat];
      openSheet(`<article class="grosskarte"><h2>Lagebericht ${esc(m.titel)}</h2>${m.lagemeldungen.map(l => `<h3>${esc(l.titel)}</h3><p>${txt(meldungText(spiel, l))}</p>`).join("")}
        <button class="knopf" data-act="closeSheet">Zurück</button></article>`, false); break;
    }
    case "glossar":
      openSheet(`<article class="grosskarte"><h2>Worterklärungen</h2><dl class="glossar">${Object.entries(GLOSSAR).sort(([a], [b]) => a.localeCompare(b, "de")).map(([b, t]) => `<dt>${esc(b)}</dt><dd>${esc(t)}</dd>`).join("")}</dl>
        <button class="knopf" data-act="closeSheet">Zurück</button></article>`, false); break;
    case "stufe": tun({ typ: "regler", id: d.id, stufe: Number(d.s) }); break;
    case "wahl": tun({ typ: "wahl", zuspitzung: d.z, option: Number(d.o) }); break;
    case "neustart": offeneKarte = null; closeSheet(); tun({ typ: "neustart" }); break;
    default: if (tun({ typ: d.act })) window.scrollTo(0, 0);
  }
});

zeichnen();
