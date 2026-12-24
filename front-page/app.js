/* Front Page – screens and controls */
import { CONFIG } from "./content.js";
import { makeStory, FACT_IDS, PART_IDS, valueOf, wrongFacts, proof, checkHeadline, starsForChecks } from "./story.js";
import { SCENES } from "./scenes.js";
import { levelOf, validCode, newCode, firstRolePlayer, createStore } from "../shared/session.js";
import { encode, decode } from "../shared/sync.js";
import { esc, clockText, starText, keyStrip, openSheet, closeSheet, sheetOpen, confirmQuit, toast, clearToast } from "../shared/ui.js";

const $app = document.getElementById("app");
const LEVEL_COUNT = Object.keys(CONFIG.levels).length;
const store = createStore("front-page-v1", () => ({ screen: "home", code: null, player: null, round: 1, results: [], last: null }));

let S = store.load() || store.fresh();
if (S.screen === "play") S.screen = "intro";
let R = null;   // the running investigation
let W = null;   // the running writing phase

const save = () => store.save(S);
const level = () => CONFIG.levels[levelOf(S.code)];
const role = () => (firstRolePlayer(S.round) === S.player ? "reporter" : "editor");
const story = () => makeStory(S.code, S.round);
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const byName = who => cap(who);
const photo = T => SCENES[T.story.id](Object.fromEntries(FACT_IDS.map(id => [id, T.facts[id].r])));

function go(screen){ clearToast(); S.screen = screen; save(); render(); window.scrollTo(0, 0); }
function stopTimer(){ if (R && R.timer){ clearInterval(R.timer); R.timer = null; } }

function bar(clock = false){
  if (!S.code) return "";
  return `<header class="bar">
    <div class="meta"><span>Game <strong>${S.code}</strong></span><span>Player ${S.player}</span><span>${esc(level().name)}</span><span>Story ${S.round}/${CONFIG.roundsPerGame}</span></div>
    <div class="spacer"></div>${clock ? `<div class="deadline"><small>Deadline</small><b id="clock"></b></div>` : ""}
    <button data-act="howto">How to play</button><button data-act="quit">Leave game</button>
  </header>`;
}
function render(){
  stopTimer();
  ({ home, newgame, code: codeScreen, join, intro, play, facts: factsScreen, write, page, final }[S.screen] || home)();
}

/* --- Home --- */
function home(){
  const paper = (cls, name, head, id, d) => `<div class="mini ${cls}"><b>${name}</b><i></i><h3>${head}</h3><div class="minipic">${SCENES[id](d)}</div><p></p><p></p><p></p></div>`;
  $app.innerHTML = `<main class="wrap center home">
    <div class="hero" aria-hidden="true">${paper("quality", CONFIG.papers.quality.name, "Balloon shark lands on roof", "shark", { who: 1, third: 1 })}${paper("popular", CONFIG.papers.popular.name, "BEAR-Y SCARY SHOPPING!", "bear", { who: 1, next: 1 })}</div>
    <h1 class="title">Front Page</h1>
    <p class="lead">One of you is out at the scene, the other one is in the newsroom. Check the facts together – before a rumor gets into the paper!</p>
    <div class="stack">
      <button class="btn" data-act="new">Start a new game</button>
      <button class="btn secondary" data-act="join">Join a game</button>
      <button class="linkbtn" data-act="howto">How to play</button>
    </div></main>`;
}
function newgame(){
  const items = Object.entries(CONFIG.levels).map(([n, L]) =>
    `<button class="level" data-act="level" data-level="${n}"><span class="num">${n}</span><span><b>${esc(L.name)}</b><small>${esc(L.info)} ${Math.round(L.seconds / 60)} minutes for the facts.</small></span></button>`).join("");
  $app.innerHTML = `<main class="wrap center"><h1 class="roundno">Choose a level</h1><div class="levels">${items}</div>
    <div class="stack"><button class="linkbtn" data-act="home">Back</button></div></main>`;
}
function codeScreen(){
  $app.innerHTML = `<main class="wrap center"><p class="lead">Your game code</p><div class="code">${S.code}</div>
    <p class="lead">Tell your partner this code. They tap <b>Join a game</b> and type it in.<br>You are <b>Player 1</b>.</p>
    <div class="stack"><button class="btn" data-act="toIntro">We're ready</button><button class="linkbtn" data-act="home">Back</button></div></main>`;
}
function join(){
  $app.innerHTML = `<main class="wrap center"><h1 class="roundno">Join a game</h1><p class="lead">Type in the code from your partner's screen.</p>
    <div style="margin-top:20px"><input id="codein" class="codeinput" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" aria-label="Game code"></div>
    <p class="error" id="err"></p>
    <div class="stack"><button class="btn" data-act="doJoin">Join game</button><button class="linkbtn" data-act="home">Back</button></div></main>`;
  const inp = document.getElementById("codein");
  inp.focus();
  inp.addEventListener("keydown", e => { if (e.key === "Enter") doJoin(); });
}
function doJoin(){
  const raw = document.getElementById("codein").value.trim();
  const code = /^\d{4}$/.test(raw) ? parseInt(raw, 10) : NaN;
  if (!validCode(code, LEVEL_COUNT)){ document.getElementById("err").textContent = `Check the code: it has 4 numbers and starts with ${Object.keys(CONFIG.levels).join(" or ")}.`; return; }
  S = { ...store.fresh(), code, player: 2 };
  go("intro");
}

/* --- Intro --- */
function intro(){
  const T = story(), r = role();
  const text = r === "reporter"
    ? `<h2>You are the reporter</h2><p>You are <b>at the scene</b>. You have a photo and you've talked to eyewitnesses.</p>
       <p>Describe the photo and <b>report</b> what the people said. Your partner has the lists you need to understand it.</p>
       <p>Careful: not everybody was really there!</p>`
    : `<h2>You are the editor</h2><p>You are <b>in the newsroom</b>. You have timetables, lists and reports – but you can't see what happened.</p>
       <p>Ask your partner for details, <b>combine</b> them with your lists and fill in the fact sheet.</p>
       <p>Careful: posts on social media are often just rumors!</p>`;
  $app.innerHTML = bar() + `<main class="wrap center">
    <p class="roundno">Story ${S.round} of ${CONFIG.roundsPerGame}</p>
    <div class="telegram"><span>Breaking · ${esc(T.story.place)}</span><b>${esc(T.story.title)}</b><p>${esc(T.story.what)}</p></div>
    <div class="rolecard ${r}"><span class="role ${r}">Player ${S.player}</span>${text}</div>
    <div class="stack"><button class="btn" data-act="start">Start</button><p class="tip">Sit back to back. Start at the same time. Don't show your screen!</p></div></main>`;
}

/* --- Investigation --- */
function play(){
  R = { T: story(), role: role(), answers: {}, bad: new Set(), checks: 0, tips: new Set(), deadline: Date.now() + level().seconds * 1000, timer: null, ended: false };
  if (R.role === "reporter") renderReporter(); else renderEditor();
  tick();
  R.timer = setInterval(tick, 250);
}
const actionbar = (phrases, extra = "") => `<div class="actionbar">${keyStrip(phrases, role())}
  <div class="buttons"><button class="btn secondary small" data-act="phrases">Phrases &amp; words</button>
  <button class="btn secondary small" data-act="oops">Oops, German! (−${CONFIG.germanPenaltySeconds} s)</button>${extra}</div></div>`;

function face(name){   // a little portrait, always the same for the same person
  let h = 7; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const skin = ["#f0c8a4", "#8a5a3c", "#d9a57c", "#6b432c", "#f3d3b5"][h % 5], hair = ["#2b2523", "#7b4a25", "#c98f3a", "#a5472a", "#8d9096"][(h >> 3) % 5], shirt = ["#2f6fd0", "#3f9d7a", "#c95f8c", "#e58a3a", "#7e4fc4"][(h >> 6) % 5];
  const long = (h >> 9) % 2 && !/man\b|boy/.test(name);
  return `<svg class="face" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="30" fill="#dbe4ee"/>${long ? `<path d="M15 28 Q15 9 30 9 Q45 9 45 28 L48 48 H12 Z" fill="${hair}"/>` : ""}
    <path d="M9 60 Q10 45 30 44 Q50 45 51 60 Z" fill="${shirt}"/><rect x="25" y="36" width="10" height="11" fill="${skin}"/><circle cx="30" cy="27" r="13" fill="${skin}"/><path d="M17 27 Q16 11 30 11 Q44 11 43 27 Q38 19 30 19 Q21 19 17 27 Z" fill="${hair}"/>
    <circle cx="25" cy="28" r="1.700" fill="#1f2733"/><circle cx="35" cy="28" r="1.700" fill="#1f2733"/><path d="M25.500 33.500 Q30 37 34.500 33.500" stroke="#1f2733" stroke-width="1.600" fill="none" stroke-linecap="round"/></svg>`;
}
function renderReporter(){
  const T = R.T;
  const talk = [...T.statements.map(s => ({ who: s.who, text: T.facts[s.fact].says[s.r] })), { who: "somebody in the crowd", text: T.hearsay.text }];
  const at = (S.code + S.round) % talk.length;                      // this person isn't always the last one
  talk.splice(at, 0, talk.pop());
  $app.innerHTML = bar(true) + `<main class="wrap wide">
    <div class="headrow"><span class="role reporter">Reporter</span><p>Describe the photo. Report what the people told you. <b>Don't just read it out!</b></p></div>
    <div class="scenegrid">
      <figure class="photo">${photo(T)}<figcaption>Your photo · ${esc(T.story.place)}</figcaption></figure>
      <section class="talks"><h2>You talked to these people:</h2>${talk.map(t => `<div class="talk">${face(t.who)}<div><b>${esc(byName(t.who))}</b><p>“${esc(t.text)}”</p></div></div>`).join("")}</section>
    </div>
    <section class="codebox"><div><b>Are all the facts checked?</b><p>Your partner gets a print code. Type it in here.</p></div>
      <input id="pcode" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" aria-label="Print code"><button class="btn small" data-act="checkcode">Go on</button></section>
    ${actionbar(CONFIG.keyPhrases.reporter)}</main>`;
  document.getElementById("pcode").addEventListener("keydown", e => { if (e.key === "Enter") checkCode(); });
}

const docIcon = { list: "📋", time: "🕒", log: "📁", memo: "✉️" };
function docs(T){
  const cards = FACT_IDS.map(id => {
    const f = T.facts[id];
    return `<section class="doc ${f.doc.look}"><h3><span aria-hidden="true">${docIcon[f.doc.look]}</span>${esc(f.doc.title)}</h3>
      <table>${f.rows.map(k => `<tr><th>${esc(cap(f.keys[k]))}</th><td>${esc(cap(f.values[f.map[k]]))}</td></tr>`).join("")}</table></section>`;
  });
  const order = [2, 0, 3, 1, 4].map(i => (i + S.code) % 5);         // documents lie in a different order in every game
  const list = order.map(i => cards[i]);
  if (T.notes.length) list.splice(1, 0, `<section class="doc police"><h3><span aria-hidden="true">🚓</span>Police notes: who are the eyewitnesses?</h3>
      <table>${T.notes.map(n => `<tr><th>${esc(byName(n.who))}</th><td>${esc(n.text)}</td></tr>`).join("")}</table></section>`);
  list.push(`<section class="doc feed"><h3><span aria-hidden="true">📱</span>Posts on social media</h3>${T.posts.map((p, i) =>
      `<p class="post"><b>@${["surf_queen_22", "news4u_real"][i]}</b> ${esc(cap(p.text.replace(/\.$/, "")))}!! ${["😱😱", "Share this!"][i]}</p>`).join("")}</section>`);
  return list.join("");
}
function renderEditor(){
  const T = R.T;
  $app.innerHTML = bar(true) + `<main class="wrap wide">
    <div class="headrow"><span class="role editor">Editor</span><p>Ask your partner for details. Combine them with your documents.</p></div>
    <div class="desk"><div class="docs">${docs(T)}</div><aside class="sheetcol"><div class="factsheet" id="factsheet"></div></aside></div>
    ${actionbar(CONFIG.keyPhrases.editor)}</main>`;
  drawFactSheet();
}
function drawFactSheet(){
  const T = R.T, tips = level().tips;
  document.getElementById("factsheet").innerHTML = `<h2>Fact sheet</h2>${FACT_IDS.map(id => {
    const f = T.facts[id], show = tips || R.tips.has(id);
    return `<div class="fact ${R.bad.has(id) ? "bad" : ""}"><div class="q"><b>${esc(f.q)}</b>${show ? "" : `<button class="tipbtn" data-act="tip" data-id="${id}">💡 Tip</button>`}</div>
      ${show ? `<p class="asktip">Ask: “${esc(f.ask)}”</p>` : ""}${R.bad.has(id) ? `<p class="badtip">Not correct. Look at “${esc(f.doc.title)}” again.</p>` : ""}
      <div class="opts">${f.values.map((v, i) => `<button class="opt ${R.answers[id] === i ? "on" : ""}" aria-pressed="${R.answers[id] === i}" data-act="answer" data-id="${id}" data-v="${i}">${esc(cap(v))}</button>`).join("")}</div></div>`;
  }).join("")}
    <button class="btn checkbtn" data-act="check" ${FACT_IDS.every(id => R.answers[id] !== undefined) ? "" : "disabled"}>Send to the fact checker</button>
    <p class="lives">${R.checks ? `The fact checker has said no ${R.checks} of ${CONFIG.maxChecks} times.` : "No mistakes = ★★★"}</p>`;
}
function keepScroll(fn){ const el = document.getElementById("factsheet"), y = el ? el.scrollTop : 0; fn(); if (el) el.scrollTop = y; }
function check(){
  if (!R || R.ended) return;
  const wrong = wrongFacts(R.T, R.answers);
  if (!wrong.length){ finishFacts(false); return; }
  R.checks++;
  if (R.checks >= CONFIG.maxChecks){ finishFacts(false); return; }
  R.bad = new Set(wrong);
  keepScroll(drawFactSheet);
  toast(`Stop the press! ${wrong.length === 1 ? "One fact is" : `${wrong.length} facts are`} wrong. Talk to your partner again.`, "bad", 3200);
}
function tick(){
  if (!R || R.ended) return;
  const left = Math.max(0, Math.ceil((R.deadline - Date.now()) / 1000)), el = document.getElementById("clock");
  if (el){ el.textContent = clockText(left); el.classList.toggle("low", left <= 60); }
  if (left > 0) return;
  if (R.role === "editor") finishFacts(true);
  else if (!R.late){ R.late = true; toast("Time's up! Ask your partner for the print code.", "bad", 4000); }
}
/* checks = how many times the fact checker said no (3 = the solution is shown) */
function finishFacts(timeUp){
  R.ended = true; stopTimer();
  const checks = timeUp ? CONFIG.maxChecks : R.checks;
  S.last = { checks, timeUp, wrong: wrongFacts(R.T, R.answers) };
  go("facts");
}
function checkCode(){
  const inp = document.getElementById("pcode");
  const v = decode(S.code, S.round, parseInt(inp.value, 10), CONFIG.maxChecks);
  if (v === null){ inp.value = ""; toast("This code is not correct. Ask your partner to read it again.", "bad"); return; }
  R.ended = true; stopTimer();
  S.last = { checks: v };
  go("write");
}

/* --- The facts are checked (editor only) --- */
const proofList = T => `<ol class="proofs">${FACT_IDS.map(id => {
  const p = proof(T, id), bad = S.last && (S.last.wrong || []).includes(id);
  return `<li class="${bad ? "bad" : ""}"><b>${esc(T.facts[id].q)}</b><div class="chain"><span class="c1">${esc(p.clue)}<small>${p.from === "picture" ? "photo" : esc(p.from)}</small></span><i>+</i><span class="c2">${esc(cap(p.row))}<small>${esc(p.list)}</small></span><i>=</i><span class="c3">${esc(cap(p.answer))}</span></div>${p.liar ? `<p>${esc(p.liar)}</p>` : ""}</li>`;
}).join("")}</ol>`;
function factsScreen(){
  const T = story(), L = S.last, n = starsForChecks(L.checks);
  $app.innerHTML = bar() + `<main class="wrap center">
    <p class="big ${n ? "good" : "bad"}">${L.timeUp ? "Deadline!" : n ? "Facts checked!" : "The fact checker had to help"}</p>
    <div class="stars">${starText(n)}</div>
    <p class="lead">Read this print code to your partner:</p><div class="code small">${encode(S.code, S.round, L.checks)}</div>
    <h2 class="h2">${n ? "This is how you found out" : "This is how you could have found out"}</h2>${proofList(T)}
    <div class="stack"><button class="btn" data-act="toWrite">Write the article</button></div></main>`;
}

/* --- Writing --- */
function write(){
  const T = story(), r = role(), mine = PART_IDS.filter(p => CONFIG.parts[p].by === r);
  W = { T, mine, choice: {}, done: false };
  drawWrite();
}
function drawWrite(){
  const { T, mine, choice, done } = W, r = role(), P = CONFIG.papers[T.paper];
  const know = r === "reporter"
    ? `<section class="brief ${T.paper}"><h3>📞 Message from the boss</h3><p>We're writing for <b>${esc(P.name)}</b>, a ${esc(P.type)}. The article must sound like this:</p><ul>${P.brief.map(b => `<li>${esc(b)}</li>`).join("")}</ul>
       <p class="ask"><b>Tell your partner!</b> And ask for the facts: only your partner knows them.</p></section>`
    : `<section class="brief notes"><h3>📋 The facts</h3><ul>${FACT_IDS.map(id => `<li>${esc(T.facts[id].q)} <b>${esc(cap(valueOf(T.facts[id])))}</b></li>`).join("")}</ul>
       <p class="ask"><b>Tell your partner!</b> And ask what our paper wants: only your partner has talked to the boss.</p></section>`;
  const parts = mine.map(p => {
    const f = T.facts[CONFIG.parts[p].fact];
    return `<section class="part"><h3>${esc(CONFIG.parts[p].name)}</h3>${T.parts[p].map((o, i) => {
      const on = choice[p] === i, cls = done ? (o.kind === "right" ? "right" : on ? "wrong" : "off") : on ? "on" : "";
      return `<button class="sentence ${cls}" data-act="choose" data-p="${p}" data-i="${i}" ${done ? "disabled" : ""} aria-pressed="${on}">${esc(o.text)}</button>`;
    }).join("")}${done ? (() => {
      const o = T.parts[p][choice[p]];
      if (o.kind === "right") return `<p class="fb ok">✓ Right facts, right style.</p>`;
      return o.kind === "fact" ? `<p class="fb">✗ Check the facts: the right answer is “${esc(valueOf(f))}”, not “${esc(f.values[f.wrong])}”.</p>`
        : `<p class="fb">✗ Right facts, wrong style. This sentence belongs in a ${T.paper === "quality" ? "popular" : "quality"} newspaper. ${esc(P.name)} wants something else: ${esc(P.brief[0].toLowerCase())}</p>`;
    })() : ""}</section>`;
  }).join("");
  $app.innerHTML = bar() + `<main class="wrap">
    <div class="headrow"><span class="role ${r}">${cap(r)}</span><p>Write the article together. Choose the best sentence for <b>your two parts</b>.</p></div>
    ${know}${parts}
    ${done ? `<section class="part headline"><h3>Now write your own headline</h3><p>You both write one. Our paper: <b>${esc(P.name)}</b>, a ${esc(P.type)}.</p>
        <input id="headline" maxlength="70" autocomplete="off" spellcheck="true" placeholder="Your headline …" aria-label="Your headline" value="${esc(S.headline || "")}"><ul class="coach" id="coach"></ul>
        <button class="btn" data-act="print" id="printBtn">Print the front page</button></section>`
      : `<div class="stack"><button class="btn" data-act="checkParts" ${mine.every(p => choice[p] !== undefined) ? "" : "disabled"}>Check my parts</button></div>`}
    <div class="actionbar">${keyStrip(CONFIG.keyPhrases[r === "reporter" ? "writeReporter" : "writeEditor"], r)}<div class="buttons"><button class="btn secondary small" data-act="phrases">Phrases &amp; words</button></div></div></main>`;
  if (done){ const i = document.getElementById("headline"); i.addEventListener("input", coach); coach(); }
}
function coach(){
  const t = document.getElementById("headline").value, list = checkHeadline(t, W.T.paper);
  S.headline = t; save();
  document.getElementById("coach").innerHTML = list.map(c => `<li class="${t.trim() && c.ok ? "ok" : ""}">${t.trim() && c.ok ? "✓" : "○"} ${esc(c.text)}</li>`).join("");
  document.getElementById("printBtn").disabled = t.trim().split(/\s+/).filter(Boolean).length < 2;
}
function checkParts(){
  W.done = true;
  const right = W.mine.filter(p => W.T.parts[p][W.choice[p]].kind === "right").length;
  S.last = { ...S.last, style: right };
  save(); drawWrite();
  toast(right === 2 ? "Perfect – both parts are right!" : right === 1 ? "One part is right. Read why the other one isn't." : "Not yet. Read the tips!", right ? "good" : "bad", 2600);
  document.querySelector(".part").scrollIntoView({ block: "start" });
}

/* --- The printed page --- */
function page(){
  const T = story(), P = CONFIG.papers[T.paper], right = p => T.parts[p].find(o => o.kind === "right").text;
  const last = S.round >= CONFIG.roundsPerGame;
  $app.innerHTML = bar() + `<main class="wrap">
    <article class="paper ${T.paper}">
      <header><span>Sunday edition</span><h2>${esc(P.name)}</h2><span>${esc(P.since)}</span></header>
      <h1>${esc(S.headline || T.story.headlines[T.paper])}</h1>
      <figure>${photo(T)}<figcaption>${esc(T.story.place)}. ${T.paper === "quality" ? "Photo: Herald staff" : "What a picture!"}</figcaption></figure>
      <div class="cols"><p class="first">${esc(right("intro"))}</p><p>${esc(right("body"))}</p><p>${esc(right("quote"))}</p><p>${esc(right("ending"))}</p></div>
    </article>
    <section class="compare"><h3>Which headline is better?</h3><p>Read your headlines to each other. Which one fits ${esc(P.name)} better, and why? Agree on one.</p>
      <details><summary>One possible headline</summary><p>${esc(T.story.headlines[T.paper])}</p></details>
      <details><summary>How the facts were checked</summary>${proofList(T)}</details></section>
    <div class="stack"><button class="btn" data-act="next">${last ? "See results" : "Next story – swap roles"}</button></div></main>`;
}
function nextRound(){
  S.results.push({ round: S.round, title: story().story.title, facts: starsForChecks(S.last.checks), style: S.last.style || 0 });
  S.headline = ""; S.last = null;
  if (S.round >= CONFIG.roundsPerGame){ go("final"); return; }
  S.round++; go("intro");
}
function final(){
  const rows = S.results.map(r => `<tr><td>${esc(r.title)}</td><td class="s">${"★".repeat(r.facts) || "–"}</td><td class="s">${"★".repeat(r.style) || "–"}</td></tr>`).join("");
  const f = S.results.reduce((a, r) => a + r.facts, 0), s = S.results.reduce((a, r) => a + r.style, 0);
  $app.innerHTML = bar() + `<main class="wrap center"><p class="big good">Good work, team!</p>
    <table class="scoretable"><tr><th>Story</th><th>Facts (team)</th><th>Writing (you)</th></tr>${rows}<tr class="sum"><td>Total</td><td>${f} of ${S.results.length * 3}</td><td>${s} of ${S.results.length * 2}</td></tr></table>
    <p class="lead" style="margin-top:20px">Ask your partner: How many stars did you get for your writing?</p>
    <div class="stack"><button class="btn" data-act="restart">Play again</button></div></main>`;
}

/* --- Sheets --- */
function phrases(){
  openSheet(`<h2>Useful phrases</h2>${Object.entries(CONFIG.phrases).map(([h, l]) => `<h3>${esc(h)}</h3><ul>${l.map(p => `<li>${esc(p)}</li>`).join("")}</ul>`).join("")}
    <h3>Words</h3><table class="words">${CONFIG.glossary.map(([e, g]) => `<tr><td>${esc(e)}</td><td>${esc(g)}</td></tr>`).join("")}</table>`);
}
function howto(){
  openSheet(`<h2>How to play</h2><ol>
    <li>Player 1 starts a new game and tells Player 2 the code. Sit back to back.</li>
    <li>The <b>reporter</b> has a photo and has talked to eyewitnesses. The <b>editor</b> has lists and timetables. Nobody can find out the facts alone.</li>
    <li>Example: the reporter hears that “the ferry to Santa Cruz was just leaving”. The editor looks at the timetable – and now you both know the time.</li>
    <li>Don't believe rumors! Who was really there? Who has only heard about it?</li>
    <li>The editor fills in the fact sheet and sends it to the fact checker. Every “no” costs a star.</li>
    <li>Then you write the article together. The reporter knows what the paper wants, the editor knows the facts.</li>
    <li>Swap roles after the first story. Speak English only!</li></ol>`);
}

document.addEventListener("click", e => {
  const t = e.target.closest("[data-act]");
  if (!t || t.disabled) return;
  switch (t.dataset.act){
    case "home": S = store.fresh(); save(); go("home"); break;
    case "new": go("newgame"); break;
    case "join": go("join"); break;
    case "level": S = { ...store.fresh(), code: newCode(parseInt(t.dataset.level, 10)), player: 1 }; go("code"); break;
    case "toIntro": go("intro"); break;
    case "doJoin": doJoin(); break;
    case "start": go("play"); break;
    case "answer": R.answers[t.dataset.id] = +t.dataset.v; R.bad.delete(t.dataset.id); keepScroll(drawFactSheet); break;
    case "tip": R.tips.add(t.dataset.id); keepScroll(drawFactSheet); break;
    case "check": check(); break;
    case "checkcode": checkCode(); break;
    case "oops": R.deadline -= CONFIG.germanPenaltySeconds * 1000; tick(); toast(`−${CONFIG.germanPenaltySeconds} seconds – keep going in English!`, "bad"); break;
    case "toWrite": go("write"); break;
    case "choose": { W.choice[t.dataset.p] = +t.dataset.i; const y = window.scrollY; drawWrite(); window.scrollTo(0, y); break; }
    case "checkParts": checkParts(); break;
    case "print": go("page"); break;
    case "next": nextRound(); break;
    case "restart": S = store.fresh(); save(); go("home"); break;
    case "phrases": phrases(); break;
    case "howto": howto(); break;
    case "closeSheet": closeSheet(); break;
    case "quit": confirmQuit(); break;
    case "doQuit": closeSheet(); stopTimer(); R = null; S = store.fresh(); save(); go("home"); break;
  }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && sheetOpen()) closeSheet(); });

render();
