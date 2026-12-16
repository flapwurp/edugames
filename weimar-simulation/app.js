/* Weimar-Simulation – Bildschirme Phase 1 (Lagetisch). Logik steht in logik.js, Inhalte in content.js. */

import { esc, openSheet, closeSheet } from "../shared/ui.js";
import { AKTEURE, WERTE, BAUSTELLEN, MONATE, AUSGANGSLAGE, ENDEN, WAHLERGEBNIS, GLOSSAR } from "./content.js";
import { neuesSpiel, anwenden, stimmung, offeneZuspitzungen, optionenVon, meldungText } from "./logik.js";

const SPEICHER = "weimar-simulation-phase1";
const app = document.getElementById("app");
let spiel = laden() || neuesSpiel();

function laden() {
  try { return JSON.parse(sessionStorage.getItem(SPEICHER)); } catch { return null; }
}
function speichern() { sessionStorage.setItem(SPEICHER, JSON.stringify(spiel)); }

function tun(aktion) {
  const r = anwenden(spiel, aktion);
  if (r.fehler) { hinweis(r.fehler); return; }
  spiel = r.spiel; speichern(); zeichnen();
  if (["starten", "zumTisch", "abschliessen", "weiter", "neustart"].includes(aktion.typ)) window.scrollTo(0, 0);
}

/* Text mit [[Begriff]] / [[Begriff|Wort]] → antippbare Worterklärung */
const txt = t => esc(t).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,
  (_, b, w) => `<span class="begriff" role="button" tabindex="0" data-act="begriff" data-b="${b}">${w || b}</span>`);

function hinweis(text) {
  openSheet(`<p>${esc(text)}</p><button class="knopf" data-act="closeSheet">Schließen</button>`, false);
}

/* ---------- Bausteine ---------- */
const kopf = (unter) => `<header class="kopf">
  <div><div class="ober">Rat der Volksbeauftragten</div><h1>${esc(unter)}</h1></div>
  <ol class="monate">${MONATE.map((m, i) => `<li class="${i < spiel.monat ? "vorbei" : i === spiel.monat && spiel.phase !== "start" ? "jetzt" : ""}">${esc(m.titel.split(" ")[0])}</li>`).join("")}<li class="${spiel.ende?.art === "wahl" ? "jetzt" : ""}">Wahl</li></ol>
</header>`;

const werteLeiste = () => `<section class="werte" aria-label="Lage">${WERTE.map(w => `
  <button class="wert" data-act="wert" data-id="${w.id}">
    <span class="name">${esc(w.name)}</span>
    <span class="balken"><i style="width:${spiel.werte[w.id]}%" class="${spiel.werte[w.id] < 25 ? "tief" : ""}"></i></span>
  </button>`).join("")}</section>`;

const STUFEN_TEXT = { zufrieden: "zufrieden", unruhig: "unruhig", verprellt: "verprellt" };
const akteureLeiste = () => `<section class="akteure" aria-label="Gruppen">${AKTEURE.map(a => {
  const st = stimmung(spiel.akteure[a.id]);
  const raus = a.id === "usp" && !spiel.uspdImRat ? `<span class="marke">nicht mehr im Rat</span>` : "";
  return `<button class="akteur ${st}" data-act="akteur" data-id="${a.id}">
    <span class="name">${esc(a.name)}</span>${raus}
    <span class="stimmung"><i></i><i></i><i></i> ${STUFEN_TEXT[st]}</span>
  </button>`;
}).join("")}</section>`;

function reglerText(r) {
  return r.stufen[spiel.regler[r.id]].text;
}

/* ---------- Bildschirme ---------- */
function startBild() {
  return `${kopf("Etablierung einer Demokratie – aber wie?")}
  <main class="blatt">
    <h2>${esc(AUSGANGSLAGE.titel)}</h2>
    ${AUSGANGSLAGE.absaetze.map(p => `<p>${txt(p)}</p>`).join("")}
    <p class="tipp">Unterstrichelte Wörter könnt ihr antippen. Dann erscheint eine kurze Erklärung.</p>
    <p class="prototyp">Prototyp: Die Stärke der Wirkungen ist noch vorläufig.</p>
    <button class="knopf gross" data-act="starten">Die Sitzung beginnt</button>
  </main>`;
}

function lageBild() {
  const m = MONATE[spiel.monat];
  return `${kopf(m.titel)}
  <main class="blatt">
    <h2>Was ist passiert?</h2>
    <p class="leise">Diese Dinge geschehen, ohne dass ihr sie entscheidet.</p>
    ${m.lagemeldungen.map(l => `<article class="meldung">
      <div class="datum">${esc(l.datum)}</div><h3>${esc(l.titel)}</h3><p>${txt(meldungText(spiel, l))}</p>
    </article>`).join("")}
    <button class="knopf gross" data-act="zumTisch">Zum Lagetisch</button>
  </main>`;
}

function tischBild() {
  const m = MONATE[spiel.monat];
  const offen = offeneZuspitzungen(spiel);
  return `${kopf(m.titel)}
  ${werteLeiste()}
  ${akteureLeiste()}
  <main class="tisch">
    ${BAUSTELLEN.map((b, i) => {
      const z = m.zuspitzungen.filter(x => x.baustelle === b.id);
      const offenHier = z.filter(x => spiel.wahl[x.id] === undefined).length;
      return `<button class="baustelle ${offenHier ? "drang" : ""}" data-act="baustelle" data-id="${b.id}">
        <span class="nr">B${i + 1}</span>
        <span class="titel">${esc(b.titel)}</span>
        ${b.regler.map(r => `<span class="kurs">${txtOhneKnopf(r.name)}: <b>${esc(reglerText(r))}</b>${spiel.gesperrt[r.id] ? " (festgelegt)" : ""}</span>`).join("") || `<span class="kurs">Kein Regler</span>`}
        ${offenHier ? `<span class="marke rot">Entscheidung nötig</span>` : z.length ? `<span class="marke">entschieden</span>` : ""}
      </button>`;
    }).join("")}
  </main>
  <footer class="fuss">
    <button class="knopf gross" data-act="abschliessen" ${offen.length ? "disabled" : ""}>
      ${offen.length ? `Noch ${offen.length} ${offen.length === 1 ? "Entscheidung" : "Entscheidungen"} offen` : `${esc(m.titel.split(" ")[0])} abschließen`}
    </button>
  </footer>`;
}

const txtOhneKnopf = t => esc(String(t).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => b || a));

function baustelleOeffnen(id) {
  const b = BAUSTELLEN.find(x => x.id === id);
  const m = MONATE[spiel.monat];
  const zs = m.zuspitzungen.filter(z => z.baustelle === id);
  const html = `<h2>${esc(b.titel)}</h2>
    ${b.hinweis ? `<p class="leise">${txt(b.hinweis)}</p>` : ""}
    ${zs.map(z => `<section class="zuspitzung">
      <div class="klein">Jetzt entscheiden</div>
      <h3>${esc(z.titel)}</h3><p>${txt(z.text)}</p>
      <div class="optionen">${optionenVon(z).map((o, i) => `
        <button class="option ${spiel.wahl[z.id] === i ? "an" : ""}" data-act="wahl" data-z="${z.id}" data-o="${i}">
          <span>${txt(o.text)}</span>${o.vertreten ? `<small>Das forderten: ${esc(o.vertreten)}</small>` : ""}
        </button>`).join("")}</div>
    </section>`).join("")}
    ${b.regler.filter(r => !zs.some(z => z.regler === r.id)).map(r => `<section class="regler">
      <div class="klein">Euer Kurs, gilt jeden Monat</div>
      <h3>${txt(r.name)}</h3>
      ${spiel.gesperrt[r.id] ? `<p class="leise">Das ist festgelegt. Darüber entscheidet ihr nicht mehr.</p>` : ""}
      <div class="stufen">${r.stufen.map((st, i) => `
        <button class="stufe ${spiel.regler[r.id] === i ? "an" : ""}" data-act="regler" data-id="${r.id}" data-s="${i}" ${spiel.gesperrt[r.id] ? "disabled" : ""}>${esc(st.text)}</button>`).join("")}</div>
    </section>`).join("")}
    <button class="knopf" data-act="closeSheet">Zurück zum Lagetisch</button>`;
  openSheet(html, false);
  document.querySelector(".sheet .panel").dataset.baustelle = id;
}

const pfeil = d => d > 0 ? `<span class="hoch">▲ ${d}</span>` : d < 0 ? `<span class="runter">▼ ${-d}</span>` : `<span class="gleich">–</span>`;

function rueckblickListe(r) {
  return `${r.ereignisse.map(e => `<p class="ereignis">${esc(e)}</p>`).join("")}
  <table class="rueck"><tbody>${r.akteure.map(z => `<tr class="${stimmung(z.nachher)}">
    <th>${esc(z.name)}</th><td class="pf">${pfeil(z.delta)}</td><td>${esc(stimmung(z.nachher))}</td>
    <td class="grund">${z.grund ? `vor allem: ${esc(z.grund)}` : ""}</td></tr>`).join("")}</tbody></table>
  <h3>Lage</h3>
  <table class="rueck"><tbody>${r.werte.map(z => `<tr>
    <th>${esc(z.name)}</th><td class="pf">${pfeil(z.delta)}</td><td></td>
    <td class="grund">${z.grund ? `vor allem: ${esc(z.grund)}` : ""}</td></tr>`).join("")}</tbody></table>`;
}

function rueckblickBild() {
  const r = spiel.rueckblick;
  const naechst = spiel.monat < MONATE.length - 1 ? `Weiter zum ${MONATE[spiel.monat + 1].titel.split(" ")[0]}` : "Zur Wahl";
  return `${kopf(r.monat)}
  <main class="blatt">
    <h2>Wie reagieren die Gruppen?</h2>
    ${rueckblickListe(r)}
    <button class="knopf gross" data-act="weiter">${esc(naechst)}</button>
  </main>`;
}

function endeBild() {
  if (spiel.ende.art === "wahl") {
    const w = WAHLERGEBNIS;
    return `${kopf("19. Januar 1919: Die Wahl")}
    <main class="blatt">
      <h2>Ihr habt die Wahl erreicht</h2>
      <p>Die Wahl zur Nationalversammlung hat stattgefunden. Das ist das echte Ergebnis vom 19. Januar 1919. Wahlbeteiligung: ${esc(w.beteiligung)}.</p>
      <table class="wahl"><thead><tr><th>Partei</th><th>Stimmen</th><th>Sitze</th></tr></thead><tbody>
      ${w.parteien.map(p => `<tr><th>${esc(p.name)}</th><td>${esc(p.prozent)} %</td><td>${p.sitze}</td></tr>`).join("")}
      </tbody></table>
      <p>${esc(w.hinweis)} Für eine Mehrheit braucht man ${Math.floor(w.sitze / 2) + 1} von ${w.sitze} Sitzen.</p>
      <h3>So standen die Gruppen am Ende zu euch</h3>
      ${rueckblickListe(spiel.rueckblick)}
      <p class="prototyp">Phase 2 (Nationalversammlung) folgt in einem späteren Bauschritt.</p>
      <button class="knopf" data-act="neustart">Noch einmal von vorn</button>
    </main>`;
  }
  const e = ENDEN[spiel.ende.art];
  return `${kopf(MONATE[spiel.ende.monat].titel)}
  <main class="blatt">
    <h2>${esc(e.titel)}</h2>
    <p>${esc(e.text)}</p>
    <p class="historisch">${esc(ENDEN.historisch)}</p>
    <h3>Wie die Gruppen zuletzt reagiert haben</h3>
    ${rueckblickListe(spiel.rueckblick)}
    <button class="knopf gross" data-act="neustart">Noch einmal von vorn</button>
  </main>`;
}

function zeichnen() {
  const bild = { start: startBild, lage: lageBild, tisch: tischBild, rueckblick: rueckblickBild, ende: endeBild }[spiel.phase];
  app.innerHTML = bild();
  // offenes Baustellen-Fenster aktuell halten
  const p = document.querySelector(".sheet .panel");
  if (p?.dataset.baustelle) baustelleOeffnen(p.dataset.baustelle);
}

/* ---------- Bedienung ---------- */
document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const d = el.dataset;
  switch (d.act) {
    case "closeSheet": closeSheet(); break;
    case "begriff": {
      const erkl = GLOSSAR[d.b];
      // Worterklärung legt sich über ein offenes Fenster und führt danach dorthin zurück
      const offen = document.querySelector(".sheet .panel")?.dataset.baustelle;
      openSheet(`<h3>${esc(d.b)}</h3><p>${esc(erkl || "Erklärung fehlt noch.")}</p>
        <button class="knopf" data-act="${offen ? "baustelle" : "closeSheet"}" data-id="${offen || ""}">Verstanden</button>`, false);
      break;
    }
    case "akteur": {
      const a = AKTEURE.find(x => x.id === d.id);
      openSheet(`<h3>${esc(a.name)}</h3><p><b>Was sie wollen:</b> ${esc(a.interesse)}</p>
        <p>Stimmung: ${esc(stimmung(spiel.akteure[a.id]))}</p><button class="knopf" data-act="closeSheet">Schließen</button>`, false);
      break;
    }
    case "wert": {
      const w = WERTE.find(x => x.id === d.id);
      openSheet(`<h3>${esc(w.name)}</h3><p>${esc(w.text)}</p><button class="knopf" data-act="closeSheet">Schließen</button>`, false);
      break;
    }
    case "baustelle": baustelleOeffnen(d.id); break;
    case "regler": tun({ typ: "regler", id: d.id, stufe: Number(d.s) }); break;
    case "wahl": tun({ typ: "wahl", zuspitzung: d.z, option: Number(d.o) }); break;
    case "neustart": closeSheet(); tun({ typ: "neustart" }); break;
    default: tun({ typ: d.act });
  }
});

zeichnen();
