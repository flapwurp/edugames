/* Weimar erkunden – Bildschirme. Inhalte in content.js, Regeln in logik.js. */
import { esc } from "../shared/ui.js";
import { createStore } from "../shared/session.js";
import { BEVOELKERUNG, PYRAMIDE, PARLAMENT_AUFBAU, STREITFRAGE, GEWALTEN, ORGANE, VERBINDUNGEN, ARTIKEL_1919, ARTIKEL_1871, QUELLE_1919, QUELLE_1871,
  WAHLERGEBNIS, GLOSSAR, BILDER } from "./content.js";
import { LAYOUT, SY, PFEILE } from "./layout.js";
import { STUNDEN, neuerStand, anwenden, bereit, erledigt, erreichbar, tabelle, wahlrecht, sitzeVon, MEHRHEIT, MINDEST_PERSONEN,
  organ, verbindungenVon, wegVon } from "./logik.js";

const app = document.getElementById("app");
const blatt = document.getElementById("sheet-root");
let stand = null, store = null;
/* Nur für die Anzeige, wird nicht gespeichert */
const ui = { weg: null, fall: 0, auswahl: null, zeile: null, laeuft: {}, sperre: 0 };

/* ---------- Hilfen ---------- */
const txt = t => esc(t).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, b, w) => `<span class="begriff" data-act="begriff" data-b="${esc(b)}">${esc(w || b)}</span>`);
const bild = (k, alt = "") => `<img src="${BILDER.ordner}${k}${BILDER.endung}" alt="${esc(alt)}" draggable="false">`;
const artikel = jahr => (jahr === "j1871" ? ARTIKEL_1871 : ARTIKEL_1919);
const quelleVon = jahr => (jahr === "j1871" ? QUELLE_1871 : QUELLE_1919);
const zitat = (n, jahr = "j1919") => {
  const a = artikel(jahr)[n];
  return `<blockquote class="artikel${a.zusammenfassung ? " zus" : ""}"><b>${esc(a.titel)}</b> ${a.zusammenfassung ? "" : "„"}${esc(a.text)}${a.zusammenfassung ? "" : "“"}</blockquote>`;
};
const st = () => STUNDEN[stand.stunde];
const schrittId = () => st().schritte[stand.schritt].id;

function tun(a) {
  const r = anwenden(stand, a);
  if (r.fehler) { meldung(r.fehler); return r; }
  stand = r.stand; store.save(stand); zeichnen();
  return r;
}

/* ---------- Fenster ---------- */
function fenster(html, klasse = "") {
  blatt.innerHTML = `<div class="sheet" data-act="zu"><div class="panel ${klasse}" role="dialog" aria-modal="true">${html}</div></div>`;
  const p = blatt.querySelector(".panel");
  p.addEventListener("click", e => { const c = e.target.closest("[data-act]"); if (!c || !p.contains(c)) e.stopPropagation(); });
}
const zu = () => { blatt.innerHTML = ""; };
let meldTimer = null;
function meldung(t) {
  let el = document.querySelector(".meldung");
  if (!el) { el = document.createElement("div"); el.className = "meldung"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.textContent = t; clearTimeout(meldTimer); meldTimer = setTimeout(() => el.remove(), 2600);
}
const akte = (ober, titel, inhalt, knopf = `<button class="knopf" data-act="zu">Schließen</button>`) =>
  `<article class="akte"><header class="kopf"><div class="akte-ober">${esc(ober)}</div><h2>${esc(titel)}</h2></header>${inhalt}${knopf}</article>`;

/* Rückmeldung: Bei einer falschen Antwort ist der Knopf erst nach einer Lesepause frei (Fehler hat eine Folge). */
function rueckmeldung(richtig, erklaerung, extra = "") {
  const pause = richtig ? 0 : Math.min(6000, Math.max(3000, erklaerung.length * 35));
  fenster(akte(richtig ? "Richtig" : "Noch nicht", richtig ? "Gut erkannt" : "Lest die Erklärung",
    `<p>${txt(erklaerung)}</p>${extra}`,
    `<button class="knopf" data-act="zu" ${pause ? "disabled" : ""} id="rk">${richtig ? "Weiter" : "Noch einmal versuchen"}</button>`), richtig ? "gut" : "schlecht");
  if (pause) setTimeout(() => { const k = document.getElementById("rk"); if (k) k.disabled = false; }, pause);
}

/* ---------- Gerüst ---------- */
function zeichnen() {
  if (!stand) { app.innerHTML = startseite(); return; }
  const s = st(), id = schrittId(), sch = s.schritte[stand.schritt];
  document.title = `${s.titel} – Weimar erkunden`;
  const leiste = s.schritte.map((x, i) => {
    const k = i === stand.schritt ? "jetzt" : erledigt(stand, x.id) && i < stand.schritt ? "vorbei" : erreichbar(stand, i) ? "offen" : "zu";
    return `<li class="${k}"><button data-act="schritt" data-i="${i}" ${erreichbar(stand, i) ? "" : "disabled"}>${esc(x.kurz)}</button></li>`;
  }).join("");
  const frage = st().festhalten?.[id];
  const kannFesthalten = frage && !stand.festgehalten[id];
  const weiterOk = erledigt(stand, id) && stand.schritt < s.schritte.length - 1;
  app.innerHTML = `
  <header class="infobalken">
    <div class="titel"><span class="ober">${esc(s.buch)} · Weimar erkunden</span><span class="monat">${esc(s.titel)}</span>
      <ol class="zeitleiste">${leiste}</ol></div>
    <div class="leiste-knoepfe">
      <button class="optionen" data-act="tabelle" aria-label="Tabelle">${zeichenTabelle}<span>Tabelle</span></button>
      <button class="optionen" data-act="glossar" aria-label="Begriffe">${zeichenBuch}<span>Begriffe</span></button>
      <button class="optionen" data-act="start" aria-label="Übersicht">${zeichenHaus}<span>Start</span></button>
    </div>
  </header>
  <main class="buehne">
    <section class="problem paneel"><span class="medaillon">${zeichenFrage}</span><p><b>Leitfrage:</b> ${txt(s.problemfrage)}</p></section>
    <section class="schritt">
      <h1 class="schritt-titel"><span class="zierleiste"></span>${esc(sch.titel)}<span class="zierleiste"></span></h1>
      ${sch.auftrag ? `<p class="auftrag">${txt(sch.auftrag)}</p>` : ""}
      ${inhalt(id)}
    </section>
  </main>
  <footer class="fusszeile">
    <button class="knopf leise-k" data-act="zurueck" ${stand.schritt === 0 ? "disabled" : ""}>Zurück</button>
    ${kannFesthalten ? `<button class="knopf festhalten ${bereit(stand, id) ? "bereit" : ""}" data-act="festhalten">${bereit(stand, id) ? "Festhalten" : esc(fehltNoch(id))}</button>` : `<span class="status">${erledigt(stand, id) ? (stand.schritt < s.schritte.length - 1 ? "✓ erledigt" : "") : esc(fehltNoch(id))}</span>`}
    <button class="knopf" data-act="weiter" ${weiterOk ? "" : "disabled"}>Weiter</button>
  </footer>`;
  nachZeichnen(id);
}

function fehltNoch(id) {
  switch (id) {
    case "einstieg": return stand.stunde === "staatsform" ? `Lest beide Reden (${stand.gelesen.length}/2)` : `Sucht eine Mehrheit (${sitzeVon(stand.koalition)}/${MEHRHEIT})`;
    case "waehlen": return stand.systemeGesehen.length < 2 ? "Schaut euch beide Systeme an" : `Tippt mindestens ${MINDEST_PERSONEN} Menschen an (${stand.personen.length}/${MINDEST_PERSONEN})`;
    case "aufbau": return `Startet die Wahl in beiden Systemen (${stand.aufbau.length}/2)`;
    case "mandat": return `Stimmt in beiden Systemen ab (${Object.keys(stand.mandat).length}/2)`;
    case "gewalten": return `Tippt alle drei Aufgaben an (${stand.gewalten.length}/3)`;
    case "schaubild": return `Fragen gelöst: ${Object.keys(stand.fragen).length}/${st().schaubildFragen.length}`;
    case "wege": return `Wege verfolgt: ${stand.wege.length}/3`;
    case "vergleich": return stand.jahreGesehen.length < 2 ? "Schaltet auf 1871 um" : `Zeilen entschieden: ${Object.keys(stand.vergleich).length}/${st().vergleich.length}`;
    default: return "";
  }
}

function inhalt(id) {
  const f = {
    staatsform: { einstieg: einstiegReden, waehlen: wahlrechtSeite, aufbau: aufbauSeite, mandat: mandatSeite, gewalten: gewaltenSeite, sicherung: sicherungSeite, urteil: raeteUrteil },
    verfassung: { einstieg: wahlSeite, schaubild: schaubildSeite, wege: wegeSeite, vergleich: vergleichSeite, sicherung: sicherungSeite, urteil: verfassungUrteil }
  }[stand.stunde][id];
  return f();
}

/* ---------- Startseite ---------- */
function startseite() {
  document.title = "Weimar erkunden";
  const karte = (id, s, bildHtml, nr) => `<button class="stundenkarte paneel" data-act="oeffnen" data-id="${id}">
    <span class="sk-bild">${bildHtml}</span>
    <span class="sk-nr">Doppelstunde ${nr} · ${esc(s.buch)}</span><span class="sk-titel">${esc(s.titel)}</span>
    <span class="sk-unter">${esc(s.untertitel)}</span></button>`;
  return `<main class="start">
    <header class="start-kopf"><span class="ober">Geschichte · Klasse 9 · Die Weimarer Republik</span>
      <h1>Weimar erkunden</h1><span class="zierleiste breit"></span>
      <p>Zwei Staatsformen, eine Verfassung: Erkundet, wie sie funktionieren, und vergleicht sie.</p></header>
    <div class="stundenkarten">
      ${karte("staatsform", STUNDEN.staatsform, `<span class="sk-mosaik">${["gew", "msp", "sol", "unt"].map(k => bild(k)).join("")}</span>`, 1)}
      ${karte("verfassung", STUNDEN.verfassung, `<span class="sk-schaubild">${miniSchaubild()}</span>`, 2)}
    </div>
    <p class="start-hinweis">Arbeitet zu zweit an einem iPad. Euer Stand bleibt nur in diesem Browserfenster gespeichert.</p>
  </main>`;
}
function miniSchaubild() {
  return `<svg viewBox="0 0 100 75" aria-hidden="true">${ORGANE.map(o => { const l = LAYOUT[o.id];
    return `<rect x="${l.x}" y="${l.y * SY}" width="${l.w}" height="${l.h * SY}" rx="1.5" class="g-${o.gewalt || "keine"}"/>`; }).join("")}</svg>`;
}

/* =====================================================================
   Doppelstunde 1
   ===================================================================== */
function einstiegReden() {
  const e = st().einstieg;
  const beide = stand.gelesen.length === 2;
  return `<div class="pergament"><p>${txt(e.text)}</p></div>
  <div class="reden">${e.reden.map(r => `<button class="rede paneel ${stand.gelesen.includes(r.id) ? "gelesen" : ""}" data-act="rede" data-id="${r.id}">
      <span class="rede-zeit">${esc(r.zeit)}</span><span class="rede-ort">${esc(r.ort)}</span>
      <span class="rede-wer">${esc(r.wer)}</span>
      <span class="rede-knopf">${stand.gelesen.includes(r.id) ? "✓ gelesen – noch einmal lesen" : "Rede lesen"}</span></button>`).join("")}</div>
  ${beide ? `<div class="pergament"><p><b>${txt(e.frage)}</b></p><p>${txt(e.ueberleitung)}</p></div>` : ""}`;
}
function redeZeigen(id) {
  const r = st().einstieg.reden.find(x => x.id === id);
  fenster(akte(`${r.ort}, ${r.zeit}`, r.wer, `${r.absaetze.map(p => `<p class="quelltext">${esc(p)}</p>`).join("")}
    <p class="quelle">${esc(r.quelle)}</p>`), "breit");
  tun({ typ: "lesen", id });
}

function systemSchalter() {
  return `<div class="schalter" role="group" aria-label="System">
    <button class="${stand.system === "raete" ? "an" : ""}" data-act="system" data-s="raete">Rätesystem</button>
    <button class="${stand.system === "parlament" ? "an" : ""}" data-act="system" data-s="parlament">Parlamentarische Demokratie</button></div>`;
}
const WR = { ja: "darf wählen", nein: "darf nicht wählen", offen: "nicht eindeutig geregelt" };
function wahlrechtSeite() {
  const sys = stand.system;
  const bekannt = BEVOELKERUNG.filter(p => stand.personen.includes(p.id));
  const zahl = bekannt.filter(p => wahlrecht(p.id, sys) === "ja").length;
  return `${systemSchalter()}
  <div class="personen">${BEVOELKERUNG.map(p => {
    const k = stand.personen.includes(p.id) ? wahlrecht(p.id, sys) : "unbekannt";
    return `<button class="person paneel w-${k}" data-act="person" data-id="${p.id}">
      <span class="bild">${bild(p.bild, p.name)}</span><span class="schild">${esc(p.name)}</span>
      <span class="wr">${k === "unbekannt" ? "?" : esc(WR[k])}</span></button>`; }).join("")}</div>
  <p class="zaehler">${sys === "raete" ? "Im Rätesystem" : "In der parlamentarischen Demokratie"}: ${zahl} von ${bekannt.length} angetippten Menschen dürfen wählen.</p>
  <p class="modell">Modell nach Buch S. 108, M1. Ein Rätesystem gab es in Deutschland nie als fertigen Plan – das Modell zeigt die Grundidee.</p>`;
}
function personZeigen(id) {
  const p = BEVOELKERUNG.find(x => x.id === id), sys = stand.system;
  tun({ typ: "person", id });
  const w = wahlrecht(id, sys);
  fenster(`<article class="akte person-gross"><div class="gbild">${bild(p.bild, p.name)}</div>
    <header class="kopf flach"><div class="akte-ober">${sys === "raete" ? "Rätesystem" : "Parlamentarische Demokratie"}</div><h2>${esc(p.name)}</h2></header>
    <p class="leise">${esc(p.text)}</p>
    <p class="urteil-wr w-${w}">${esc(WR[w])}</p><p>${txt(sys === "raete" ? p.raeteText : p.parlamentText)}</p>
    <p class="tipp">Schaltet um und vergleicht mit dem anderen System.</p>
    <button class="knopf" data-act="zu">Schließen</button></article>`);
}

function aufbauSeite() {
  const spalte = (sys, titel, stufen) => {
    const fertig = stand.aufbau.includes(sys), laeuft = ui.laeuft[sys];
    const n = stufen.length;
    return `<section class="aufbau paneel ${sys} ${laeuft ? "laeuft" : ""} ${fertig ? "fertig" : ""}">
      <h2 class="schild">${esc(titel)}</h2>
      <div class="stufen">${stufen.map((x, i) => `<button class="stufe" style="--i:${n - 1 - i};--b:${sys === "raete" ? 34 + i * 13 : 50 + i * 25}%" data-act="stufe" data-s="${sys}" data-id="${x.id}">${esc(x.name)}</button>
        ${i < n - 1 ? `<span class="pfeil-hoch" style="--i:${n - 1 - i}">▲ ${sys === "raete" ? "wählt" : i === 0 ? "stützt" : "wählen"}</span>` : ""}`).join("")}</div>
      ${sys === "raete" ? `<div class="mandatband"><span>${txt("[[imperatives Mandat]]")}</span></div>` : ""}
      <p class="wahlgaenge">${fertig ? `Wahlgänge, bis die Führung steht: <b>${sys === "raete" ? n - 1 : 1}</b>` : "&nbsp;"}</p>
      <button class="knopf" data-act="aufbau" data-s="${sys}" ${laeuft ? "disabled" : ""}>${fertig ? "Noch einmal wählen" : "Wahl starten"}</button>
    </section>`;
  };
  return `<div class="zwei">${spalte("raete", "Rätesystem", PYRAMIDE)}${spalte("parlament", "Parlamentarische Demokratie", PARLAMENT_AUFBAU)}</div>
  <p class="modell">Tippt eine Stufe an, um mehr zu erfahren. Modell nach Buch S. 108, M1.</p>`;
}

function mandatSeite() {
  const f = STREITFRAGE;
  const spalte = sys => {
    const d = f[sys], erg = stand.mandat[sys] || {};
    const letzte = ui.mandat?.[sys] ? erg[ui.mandat[sys]] : null;
    const eigeneStimme = letzte ? letzte.eigene : null;
    return `<section class="mandat paneel ${sys}">
      <h2 class="schild">${esc(d.ort)}</h2>
      <div class="pergament klein"><p><b>Ihr seid:</b> ${esc(d.ihr)}</p><p>${txt(d.auftragText)}</p></div>
      <ul class="sitze">
        <li class="sitz ihr ${letzte?.abberufen ? "abberufen" : ""}"><span>${esc(d.ihr)} (ihr)</span><b>${eigeneStimme ? esc(f.optionen[eigeneStimme]) : "?"}</b>${letzte?.abberufen ? `<i class="stempel">abberufen</i>` : ""}</li>
        ${d.andere.map(a => `<li class="sitz"><span>${esc(a.wer)}</span><b>${esc(f.optionen[a.stimme])}</b></li>`).join("")}
      </ul>
      <div class="stimmknoepfe">
        <button class="option ${ui.mandat?.[sys] === "treu" ? "an" : ""}" data-act="mandat" data-s="${sys}" data-e="treu">${sys === "raete" ? "Wie beauftragt" : "Wie versprochen"}: „${esc(f.optionen[d.auftrag])}“</button>
        <button class="option ${ui.mandat?.[sys] === "kompromiss" ? "an" : ""}" data-act="mandat" data-s="${sys}" data-e="kompromiss">Kompromiss: „${esc(f.optionen.schrittweise)}“</button>
      </div>
      ${letzte ? `<div class="ergebnis ${letzte.beschluss ? "ja" : "nein"}">
        <div class="auszaehlung">${Object.entries(f.optionen).map(([k, t]) => `<span>${esc(t)}: <b>${letzte.zaehlung[k] || 0}</b></span>`).join("")}</div>
        <p class="beschluss">${letzte.beschluss ? `Beschlossen: „${esc(f.optionen[letzte.beschluss])}“ (3 von 5)` : "Keine Mehrheit – kein Beschluss"}</p>
        <p>${txt(letzte.folge)}</p></div>` : ""}
    </section>`;
  };
  return `<div class="streitfrage pergament"><span class="akte-ober">Die Streitfrage</span><p class="gross">${txt(f.frage)}</p>
    <p class="leise">Ein erfundenes Beispiel. Es zeigt, wie die Regeln der beiden Systeme wirken.</p></div>
  <div class="zwei">${spalte("raete")}${spalte("parlament")}</div>
  ${Object.keys(stand.mandat).length === 2 ? `<p class="tipp">Probiert in beiden Systemen auch die andere Möglichkeit aus. Was ist der Preis?</p>` : ""}`;
}

function gewaltenSeite() {
  return `<div class="gewalten">
    <div class="g-kopf"></div><div class="g-kopf schild">Rätesystem</div><div class="g-kopf schild">Parlamentarische Demokratie</div>
    ${GEWALTEN.map(g => {
      const offen = stand.gewalten.includes(g.id);
      return `<button class="aufgabe paneel ${offen ? "offen" : ""}" data-act="gewalt" data-id="${g.id}"><b>${esc(g.name)}</b><small>${txt(`[[${g.fach}]]`)}</small></button>
        <div class="g-feld raete ${offen ? "offen" : ""}">${offen ? esc(g.raete) : "?"}</div>
        <div class="g-feld parlament ${offen ? "offen" : ""}">${offen ? esc(g.parlament) : "?"}</div>`; }).join("")}
  </div>
  ${stand.gewalten.length === 3 ? `<p class="tipp">Im Rätesystem landen alle drei Aufgaben beim obersten Rat. Was spricht dafür, was dagegen?</p>` : ""}`;
}

function sicherungSeite() {
  const t = tabelle(stand), v = stand.stunde === "verfassung";
  return `<div class="pergament tabellenblatt">
    <table class="vergleich"><thead><tr><th></th><th>${v ? "Reichsverfassung 1871" : "Rätesystem"}</th><th>${v ? "Weimarer Verfassung 1919" : "Parlamentarische Demokratie"}</th>${v ? "<th>Kontinuität / Wandel</th>" : ""}</tr></thead>
    <tbody>${t.map(z => `<tr><th>${esc(z.zeile)}</th><td>${z.offen ? "…" : esc(z.links)}</td><td>${z.offen ? "…" : esc(z.rechts)}</td>${v ? `<td>${z.art ? esc(st().vergleichArten[z.art]) : "…"}</td>` : ""}</tr>`).join("")}</tbody></table>
  </div>
  <div class="knopfreihe"><button class="knopf" data-act="drucken">Tabelle drucken</button></div>`;
}

function raeteUrteil() {
  const u = st().urteil, w = stand.urteil;
  const zeilen = tabelle(stand);
  return `<div class="pergament"><p>${txt(u.lage)}</p></div>
  <div class="positionen">${u.positionen.map(p => `<div class="position paneel"><span class="medaillon partei">${esc(p.wer.slice(0, 1))}</span>
    <div><b>${txt(`[[${p.wer}]]`)}</b><p>${esc(p.text)}</p></div></div>`).join("")}</div>
  <section class="urteilsblock paneel">
    <h2 class="schild">${esc(u.eigeneFrage)}</h2>
    <div class="optionen-liste">${u.wahl.map(o => `<button class="option ${w.wahl === o.id ? "an" : ""}" data-act="urteilwahl" data-id="${o.id}">${txt(o.text)}</button>`).join("")}</div>
    ${w.wahl ? `<h3 class="unter">${esc(u.begruendungFrage)}</h3>
      <div class="optionen-liste">${zeilen.map(z => `<button class="option ${w.argument === z.id ? "an" : ""}" data-act="urteilarg" data-id="${z.id}"><b>${esc(z.zeile)}</b>
        <small>Rätesystem: ${esc(z.links)} · Parlament: ${esc(z.rechts)}</small></button>`).join("")}</div>` : ""}
    ${w.wahl && w.argument && !w.aufgeloest ? `<button class="knopf gross" data-act="aufloesen">Wie hat der Rätekongress entschieden?</button>` : ""}
  </section>
  ${w.aufgeloest ? `<article class="akte eingebettet"><header class="kopf"><div class="akte-ober">16. bis 21. Dezember 1918</div><h2>Die Entscheidung</h2></header>
    ${u.aufloesung.map(p => `<p>${txt(p)}</p>`).join("")}<p class="denk"><b>Zum Nachdenken:</b> ${txt(u.nachdenken)}</p></article>` : ""}`;
}

/* =====================================================================
   Doppelstunde 2
   ===================================================================== */
const PARTEI_REIHE = ["uspd", "spd", "ddp", "z", "dvp", "dnvp"];
function halbkreis() {
  const gesamt = WAHLERGEBNIS.sitze, reihen = 9, radien = [];
  for (let k = 0; k < reihen; k++) radien.push(0.42 + 0.58 * k / (reihen - 1));
  const summe = radien.reduce((a, b) => a + b, 0);
  const anz = radien.map(r => Math.round(gesamt * r / summe));
  anz[reihen - 1] += gesamt - anz.reduce((a, b) => a + b, 0);
  const plaetze = [];
  radien.forEach((r, k) => { for (let j = 0; j < anz[k]; j++) { const w = Math.PI * (1 - j / (anz[k] - 1)); plaetze.push({ w, x: r * Math.cos(w), y: -r * Math.sin(w) }); } });
  plaetze.sort((a, b) => b.w - a.w);
  const farben = [];
  for (const id of PARTEI_REIHE) { const p = WAHLERGEBNIS.parteien.find(x => x.id === id); for (let i = 0; i < p.sitze; i++) farben.push(p); }
  while (farben.length < gesamt) farben.push(null);
  return `<svg class="halbkreis" viewBox="-1.06 -1.06 2.12 1.12" role="img" aria-label="Sitzverteilung der Nationalversammlung">${plaetze.map((p, i) => {
    const pa = farben[i], an = pa && stand.koalition.includes(pa.id);
    return `<circle cx="${p.x.toFixed(3)}" cy="${p.y.toFixed(3)}" r="0.026" fill="${pa ? pa.farbe : "#8a8577"}" class="${an ? "an" : stand.koalition.length ? "aus" : ""}"/>`; }).join("")}</svg>`;
}
function wahlSeite() {
  const e = st().einstieg, w = WAHLERGEBNIS, n = sitzeVon(stand.koalition), ok = n >= MEHRHEIT;
  return `<div class="pergament">${e.text.map(p => `<p>${txt(p)}</p>`).join("")}</div>
  <section class="wahl paneel">
    <h2 class="schild">Die Nationalversammlung, 19. Januar 1919</h2>
    <div class="wahl-innen">
      <div class="hk">${halbkreis()}<div class="hk-zahl ${ok ? "ok" : ""}"><b>${n}</b><span>von ${MEHRHEIT} nötigen Stimmen</span></div></div>
      <div class="parteien">${w.parteien.map(p => `<button class="partei-knopf ${stand.koalition.includes(p.id) ? "an" : ""}" data-act="partei" data-id="${p.id}" style="--f:${p.farbe}">
        <i></i><b>${esc(p.name)}</b><span>${esc(p.lang)}</span><em>${p.sitze} Sitze · ${esc(p.prozent)} %</em></button>`).join("")}</div>
    </div>
    <p class="leise">${esc(w.hinweis)} Wahlbeteiligung: ${esc(w.beteiligung)}.</p>
  </section>
  <p class="auftrag">${txt(e.frage)} ${esc(e.hinweis)}</p>
  ${ok ? `<div class="pergament"><p><b>Mehrheit gefunden.</b> ${txt(w.koalitionText)}</p></div>` : ""}`;
}

/* ---------- Das Verfassungsschaubild ---------- */
function pfeilSvg(v, an) {
  const f = PFEILE[`${v.von}>${v.nach}`];
  const pts = f.p.map(([x, y]) => `${x},${(y * SY).toFixed(2)}`).join(" ");
  return `<polyline points="${pts}" class="${an ? "an" : ""}" marker-end="url(#${an ? "spitze-an" : "spitze"})"/>`;
}
function schaubild({ jahr = "j1919", hell = [], pfeileVon = null, klickbar = true } = {}) {
  const alle = VERBINDUNGEN[jahr];
  const an = v => pfeileVon && (v.von === pfeileVon || v.nach === pfeileVon);
  const pfeile = alle.map(v => pfeilSvg(v, an(v))).join("");
  const labels = alle.filter(an).map(v => { const [x, y] = PFEILE[`${v.von}>${v.nach}`].t;
    return `<span class="pfeil-text" style="left:${x}%;top:${y}%">${esc(v.text)}</span>`; }).join("");
  const felder = ORGANE.map(o => { const l = LAYOUT[o.id], d = o[jahr];
    const k = [`g-${o.gewalt || "keine"}`, hell.includes(o.id) ? "hell" : "", ui.auswahl === o.id ? "gewaehlt" : "", d.artikel.length ? "" : "leer"].join(" ");
    return `<button class="organ ${k}" style="left:${l.x}%;top:${l.y}%;width:${l.w}%;height:${l.h}%" ${klickbar ? `data-act="organ" data-id="${o.id}"` : "tabindex=-1"}>
      <b>${esc(d.name)}</b><small>${esc(d.info)}</small></button>`; }).join("");
  return `<div class="schaubild ${jahr}">
    <svg class="pfeile" viewBox="0 0 100 ${100 * SY}" aria-hidden="true">
      <defs><marker id="spitze" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#9c8656"/></marker>
      <marker id="spitze-an" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#f0d898"/></marker></defs>${pfeile}</svg>
    ${felder}${labels}
    <div class="legende"><span class="g-legislative">Gesetzgebung</span><span class="g-exekutive">Ausführung</span><span class="g-judikative">Rechtsprechung</span></div>
  </div>`;
}
function organDetail(id, jahr, extra = "") {
  if (!id) return `<div class="detail pergament leer"><p class="leise">Tippt ein Feld im Schaubild an. Hier erscheinen die Aufgaben und die Artikel der Verfassung.</p>${extra}</div>`;
  const o = organ(id, jahr);
  return `<div class="detail pergament"><span class="akte-ober">${jahr === "j1871" ? "Reichsverfassung 1871" : "Weimarer Verfassung 1919"}</span>
    <h3>${esc(o.name)}</h3><p>${txt(o.text)}</p>
    ${verbindungenVon(id, jahr).length ? `<ul class="verb">${verbindungenVon(id, jahr).map(v => `<li>${esc(organ(v.von, jahr).name)} <b>${esc(v.text)}</b> → ${esc(organ(v.nach, jahr).name)}</li>`).join("")}</ul>` : ""}
    ${o.artikel.map(n => zitat(n, jahr)).join("")}
    ${o.artikel.length ? `<p class="quelle">${esc(quelleVon(jahr))}</p>` : ""}${extra}</div>`;
}
const offeneFrage = () => st().schaubildFragen.findIndex((_, i) => !stand.fragen[i]);
function schaubildSeite() {
  const i = offeneFrage(), q = st().schaubildFragen[i];
  const frageHtml = i >= 0 ? `<div class="frage-karte"><span class="akte-ober">Frage ${i + 1} von ${st().schaubildFragen.length}</span><p>${esc(q.frage)}</p>
      ${ui.auswahl ? `<button class="knopf" data-act="antwort">„${esc(organ(ui.auswahl, "j1919").name)}“ als Antwort wählen</button>` : `<p class="leise">Wählt im Schaubild ein Feld aus.</p>`}</div>`
    : `<div class="frage-karte fertig"><p>Alle Fragen gelöst. Erkundet ruhig weiter.</p></div>`;
  return `<div class="schaubild-raster">${schaubild({ hell: ui.auswahl ? [ui.auswahl] : [], pfeileVon: ui.auswahl })}
    <aside>${frageHtml}${organDetail(ui.auswahl, "j1919")}</aside></div>`;
}

function wegeSeite() {
  const w = ui.weg && wegVon(ui.weg.id, "j1919");
  const schritt = w ? w.schritte[ui.weg.i] : null;
  return `<div class="wegwahl">${["gesetz", "kanzler", "notfall"].map(id => { const x = wegVon(id, "j1919");
    return `<button class="tafel ${ui.weg?.id === id ? "an" : ""} ${stand.wege.includes(id) ? "erledigt" : ""}" data-act="weg" data-id="${id}">${stand.wege.includes(id) ? "✓ " : ""}${esc(x.titel)}</button>`; }).join("")}</div>
  <div class="schaubild-raster">${schaubild({ hell: schritt ? [schritt.organ] : [], klickbar: false })}
    <aside>${w ? `<div class="detail pergament weg-detail"><span class="akte-ober">${esc(w.titel)} · Schritt ${ui.weg.i + 1} von ${w.schritte.length}</span>
      <p class="gross">${txt(schritt.text)}</p>${zitat(schritt.artikel)}
      <div class="knopfreihe"><button class="knopf leise-k" data-act="wegzurueck" ${ui.weg.i === 0 ? "disabled" : ""}>◀</button>
      <button class="knopf" data-act="wegweiter">${ui.weg.i < w.schritte.length - 1 ? "Nächster Schritt ▶" : "Weg abschließen"}</button></div></div>`
      : `<div class="detail pergament leer"><p class="leise">Wählt oben einen Weg.</p></div>`}</aside></div>`;
}

function jahrSchalter() {
  return `<div class="schalter jahr" role="group" aria-label="Jahr">
    <button class="${stand.jahr === "j1871" ? "an" : ""}" data-act="jahr" data-j="j1871">Kaiserreich 1871</button>
    <button class="${stand.jahr === "j1919" ? "an" : ""}" data-act="jahr" data-j="j1919">Republik 1919</button></div>`;
}
function vergleichSeite() {
  const z = ui.zeile && st().vergleich.find(x => x.id === ui.zeile);
  return `${jahrSchalter()}
  <div class="schaubild-raster">${schaubild({ jahr: stand.jahr, hell: z ? [z.organ] : ui.auswahl ? [ui.auswahl] : [], pfeileVon: ui.auswahl })}
    <aside>${organDetail(ui.auswahl, stand.jahr)}</aside></div>
  <div class="pergament tabellenblatt"><table class="vergleich entscheiden"><thead><tr><th></th><th>1871</th><th>1919</th><th>Was ist das?</th></tr></thead><tbody>
    ${st().vergleich.map(x => { const a = stand.vergleich[x.id];
      return `<tr class="${ui.zeile === x.id ? "aktiv" : ""}"><th><button class="zeilenknopf" data-act="zeile" data-id="${x.id}">${esc(x.zeile)}</button></th><td>${esc(x.a1871)}</td><td>${esc(x.a1919)}</td>
      <td class="arten">${a ? `<span class="art ${a}">${esc(st().vergleichArten[a])}</span>` : Object.entries(st().vergleichArten).map(([k, t]) =>
        `<button class="artknopf" data-act="art" data-z="${x.id}" data-a="${k}">${esc(t)}</button>`).join("")}</td></tr>`; }).join("")}
  </tbody></table></div>`;
}

function verfassungUrteil() {
  const u = st().urteil, f = u.fall, s = f.schritte[ui.fall];
  return `<section class="fall"><h2 class="schild">${esc(f.titel)}</h2><p class="auftrag">${txt(f.text)}</p>
    <div class="schaubild-raster">${schaubild({ hell: [s.organ], klickbar: false })}
    <aside><div class="detail pergament weg-detail"><span class="akte-ober">Schritt ${ui.fall + 1} von ${f.schritte.length}</span><p class="gross">${txt(s.text)}</p>${zitat(s.artikel)}
      <div class="knopfreihe"><button class="knopf leise-k" data-act="fallzurueck" ${ui.fall === 0 ? "disabled" : ""}>◀</button>
      <button class="knopf" data-act="fallweiter" ${ui.fall === f.schritte.length - 1 ? "disabled" : ""}>Nächster Schritt ▶</button></div>
      ${ui.fall === f.schritte.length - 1 ? `<p class="denk">${txt(f.frage)}</p>` : ""}</div></aside></div></section>
  <section class="urteilsblock paneel">
    <blockquote class="grosszitat">„${esc(u.zitat)}“<cite>${esc(u.wer)}. ${esc(u.quelle)}</cite></blockquote>
    <h3 class="unter">Wie seht ihr das?</h3>
    <div class="skala">${u.skala.map((t, i) => `<button class="${stand.position === i ? "an" : ""}" data-act="position" data-i="${i}"><i></i><span>${esc(t)}</span></button>`).join("")}</div>
    <label class="unter" for="begr">${esc(u.begruendung)}</label>
    <textarea id="begr" rows="4" placeholder="Wir meinen … , weil Art. … und Art. …">${esc(stand.begruendung)}</textarea>
    <p class="leise klein">Euer Text bleibt auf diesem iPad und wird beim Schließen des Fensters gelöscht.</p>
  </section>`;
}

/* ---------- Nachbearbeitung nach dem Zeichnen ---------- */
function nachZeichnen(id) {
  const t = document.getElementById("begr");
  if (t) t.addEventListener("input", () => { stand.begruendung = t.value; store.save(stand); });
}

/* ---------- Zeichen (SVG) ---------- */
const svg = p => `<svg class="zeichen" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const zeichenTabelle = svg(`<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9h18M3 14.5h18M9 4v16"/>`);
const zeichenBuch = svg(`<path d="M4 5c3-1.5 6-1.5 8 .5 2-2 5-2 8-.5v14c-3-1.5-6-1.5-8 .5-2-2-5-2-8-.5z"/><path d="M12 5.5v14"/>`);
const zeichenHaus = svg(`<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>`);
const zeichenFrage = svg(`<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5v.7"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>`);

/* ---------- Ereignisse ---------- */
function festhaltenZeigen() {
  const id = schrittId(), f = st().festhalten[id];
  if (!bereit(stand, id)) { meldung(fehltNoch(id)); return; }
  fenster(akte("Festhalten", f.frage, `<div class="optionen-liste">${f.optionen.map((o, i) =>
    `<button class="option" data-act="antwortfest" data-i="${i}">${txt(o.text)}</button>`).join("")}</div>`,
    `<button class="knopf leise-k" data-act="zu">Erst weiter erkunden</button>`), "breit");
}

function glossarZeigen() {
  fenster(akte("Worterklärungen", "Begriffe", `<dl class="glossar">${Object.entries(GLOSSAR).sort((a, b) => a[0].localeCompare(b[0], "de"))
    .map(([b, t]) => `<dt>${esc(b)}</dt><dd>${esc(t)}</dd>`).join("")}</dl>`), "breit");
}

function tabelleZeigen() {
  fenster(akte("Eure Tabelle", st().schritte.find(x => x.id === "sicherung").titel, sicherungSeite().replace(/<div class="knopfreihe">[\s\S]*<\/div>$/, "")), "breit");
}

function aufbauStarten(sys) {
  const n = sys === "raete" ? PYRAMIDE.length : PARLAMENT_AUFBAU.length;
  ui.laeuft[sys] = true; zeichnen();
  setTimeout(() => { ui.laeuft[sys] = false; tun({ typ: "aufbau", system: sys }); }, n * 650 + 300);
}

function stufeZeigen(sys, id) {
  const x = (sys === "raete" ? PYRAMIDE : PARLAMENT_AUFBAU).find(s => s.id === id);
  fenster(akte(sys === "raete" ? "Rätesystem" : "Parlamentarische Demokratie", x.name, `<p>${txt(x.text)}</p>`));
}

app.addEventListener("click", klick);
blatt.addEventListener("click", klick);
function klick(e) {
  const el = e.target.closest("[data-act]");
  if (!el || el.disabled) return;
  const d = el.dataset;
  switch (d.act) {
    case "zu": zu(); break;
    case "oeffnen": location.hash = d.id; break;
    case "start": location.hash = ""; break;
    case "schritt": ui.auswahl = null; ui.weg = null; ui.zeile = null; ui.fall = 0; tun({ typ: "schritt", i: Number(d.i) }); scrollTo(0, 0); break;
    case "weiter": ui.auswahl = null; ui.weg = null; ui.zeile = null; ui.fall = 0; tun({ typ: "schritt", i: stand.schritt + 1 }); scrollTo(0, 0); break;
    case "zurueck": ui.auswahl = null; ui.weg = null; ui.zeile = null; ui.fall = 0; tun({ typ: "schritt", i: stand.schritt - 1 }); scrollTo(0, 0); break;
    case "begriff": fenster(akte("Worterklärung", d.b, `<p>${esc(GLOSSAR[d.b] || "")}</p>`)); break;
    case "glossar": glossarZeigen(); break;
    case "tabelle": tabelleZeigen(); break;
    case "drucken": window.print(); break;
    case "festhalten": festhaltenZeigen(); break;
    case "antwortfest": {
      const r = tun({ typ: "festhalten", schritt: schrittId(), option: Number(d.i) });
      if (!r.fehler) rueckmeldung(r.richtig, r.erklaerung, r.richtig ? `<p class="tipp">Die Zeile steht jetzt in eurer Tabelle.</p>` : "");
      break;
    }
    case "rede": redeZeigen(d.id); break;
    case "system": tun({ typ: "system", system: d.s }); break;
    case "person": personZeigen(d.id); break;
    case "aufbau": aufbauStarten(d.s); break;
    case "stufe": stufeZeigen(d.s, d.id); break;
    case "mandat": ui.mandat = { ...(ui.mandat || {}), [d.s]: d.e }; tun({ typ: "mandat", system: d.s, entscheidung: d.e }); break;
    case "gewalt": tun({ typ: "gewalt", id: d.id }); break;
    case "urteilwahl": tun({ typ: "urteil", werte: { wahl: d.id } }); break;
    case "urteilarg": tun({ typ: "urteil", werte: { argument: d.id } }); break;
    case "aufloesen": tun({ typ: "urteil", werte: { aufgeloest: true } }); break;
    case "partei": tun({ typ: "partei", id: d.id }); break;
    case "organ": ui.auswahl = ui.auswahl === d.id ? null : d.id; zeichnen(); break;
    case "antwort": {
      const i = offeneFrage(), gewaehlt = ui.auswahl;
      const r = tun({ typ: "frage", i, organ: gewaehlt });
      if (r.fehler) break;
      const o = organ(gewaehlt, "j1919"), q = st().schaubildFragen[i];
      rueckmeldung(r.richtig, r.richtig ? q.erklaerung : `Das ist ${o.name}: ${o.text} Lest die Artikel der anderen Felder und sucht weiter.`,
        r.richtig ? zitat(q.artikel) : "");
      break;
    }
    case "weg": ui.weg = { id: d.id, i: 0 }; zeichnen(); break;
    case "wegweiter": {
      const w = wegVon(ui.weg.id, "j1919");
      if (ui.weg.i < w.schritte.length - 1) { ui.weg.i++; zeichnen(); }
      else { const id = ui.weg.id; ui.weg = null; tun({ typ: "weg", id }); if (bereit(stand, "wege") && !stand.festgehalten.wege) meldung("Alle drei Wege verfolgt – jetzt festhalten."); }
      break;
    }
    case "wegzurueck": if (ui.weg.i > 0) { ui.weg.i--; zeichnen(); } break;
    case "jahr": tun({ typ: "jahr", jahr: d.j }); break;
    case "zeile": ui.zeile = ui.zeile === d.id ? null : d.id; ui.auswahl = null; zeichnen(); break;
    case "art": {
      const r = tun({ typ: "vergleich", zeile: d.z, art: d.a });
      if (!r.fehler) rueckmeldung(r.richtig, r.erklaerung);
      break;
    }
    case "fallweiter": ui.fall++; zeichnen(); break;
    case "fallzurueck": ui.fall--; zeichnen(); break;
    case "position": tun({ typ: "position", wert: Number(d.i) }); break;
  }
}

/* ---------- Start ---------- */
function route() {
  const id = location.hash.slice(1);
  zu(); ui.auswahl = null; ui.weg = null; ui.zeile = null; ui.fall = 0; ui.mandat = null;
  if (STUNDEN[id]) {
    store = createStore(`weimar-erkunden-${id}`, () => neuerStand(id));
    stand = store.load() || neuerStand(id);
  } else { stand = null; store = null; }
  zeichnen(); scrollTo(0, 0);
}
addEventListener("hashchange", route);
route();
