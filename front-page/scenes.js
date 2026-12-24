/* Front Page – the press photos (SVG text, no DOM). Every picture shows two details that change from game to game;
   d = { factId: 0 | 1 | 2 } says which one. The clues in content.js have to match these pictures. */
const C3 = ["#2f6fd0", "#f7c61f", "#fbfbf7"], DARK3 = ["#1c4a94", "#c2930a", "#c3ccd4"], NUM = ["12", "27", "35"];
const O = "#1f2733", K = `stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const lin = (id, stops, h = false) => `<linearGradient id="${id}" x1="0" y1="0" x2="${h ? 1 : 0}" y2="${h ? 0 : 1}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
const wrap = (defs, inner) => `<svg viewBox="0 0 1000 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Press photo"><defs>${defs}</defs>${inner}</svg>`;
const rnd = n => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };

/* a small person (head and body), y = feet */
const SK = ["#f0c8a4", "#8a5a3c", "#d9a57c", "#f3d3b5", "#6b432c"], HR = ["#2b2523", "#7b4a25", "#e0b84e", "#a5472a", "#8d9096"];
function person(x, y, s, i, shirt, arms = "down"){
  const a = arms === "up" ? "M-9 -40 L-20 -62 M9 -40 L20 -62" : arms === "wave" ? "M-9 -40 L-14 -20 M9 -40 L22 -60" : "M-9 -40 L-14 -18 M9 -40 L14 -18";
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 -20 V0 M5 -20 V0" stroke="#33415a" stroke-width="8" stroke-linecap="round"/>
    <path d="${a}" stroke="${SK[i % 5]}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M-11 -46 Q0 -51 11 -46 L12 -18 H-12 Z" fill="${shirt}" ${K} stroke-width="2"/>
    <circle cy="-59" r="10.5" fill="${SK[i % 5]}" ${K} stroke-width="2"/><path d="M-10.5 -59 A10.5 10.5 0 0 1 10.5 -59 Q0 -67 -10.5 -59 Z" fill="${HR[(i * 3) % 5]}"/>
    <circle cx="-3.6" cy="-58" r="1.3" fill="${O}"/><circle cx="3.6" cy="-58" r="1.3" fill="${O}"/></g>`;
}
const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7 0 Q-2 -90 8 -170 L18 -170 Q10 -80 9 0 Z" fill="#8d6a45" ${K}/>
  ${[-160, -125, -85, -45, -15, 20].map(a => `<path d="M12 -170 q34 -22 76 6 q-40 -6 -76 -6" transform="rotate(${a} 12 -170)" fill="#3f8f57" ${K} stroke-width="2"/>`).join("")}</g>`;

/* ---------- 1 · boat ---------- */
function boat(d){
  const c = C3[d.who], k = DARK3[d.who];
  const wave = (y, col, o, off) => `<path d="M-40 ${y} ${Array.from({ length: 12 }, (_, i) => `q45 ${i % 2 ? 16 : -16} 90 0`).join(" ")} V560 H-40 Z" transform="translate(${off} 0)" fill="${col}" opacity="${o}"/>`;
  const pass = [430, 474, 516, 560, 606].map((x, i) => person(x, 330, 0.72, i, ["#e58a3a", "#7e4fc4", "#3f9d7a", "#c95f8c", "#5d86c9"][i], i % 2 ? "up" : "wave")).join("");
  return wrap(lin("b-sky", [[0, "#5fa8dc"], [0.7, "#d9eefb"], [1, "#fff1d8"]]) + lin("b-sea", [[0, "#3f8fbd"], [1, "#124a70"]]) + lin("b-h", [[0, c], [1, k]]),
    `<rect width="1000" height="340" fill="url(#b-sky)"/>
    <g fill="#fff" opacity=".85"><ellipse cx="180" cy="80" rx="80" ry="20"/><ellipse cx="220" cy="64" rx="48" ry="22"/><ellipse cx="760" cy="58" rx="92" ry="18"/><ellipse cx="720" cy="46" rx="44" ry="20"/></g>
    <path d="M0 292 Q70 214 160 246 Q230 196 320 258 Q400 236 470 292 V310 H0 Z" fill="#7fa58d"/><path d="M0 300 Q110 262 210 286 Q300 262 390 304 H0 Z" fill="#5f8c74"/>
    <g ${K} stroke-width="2"><path d="M96 262 L104 176 H124 L132 262 Z" fill="#fff"/><path d="M100.500 218 h27 l1.600 18 h-30.400 z" fill="#d95f43"/><rect x="101" y="156" width="26" height="20" fill="#ffe9a0"/><path d="M97 156 L114 138 L131 156 Z" fill="#d95f43"/></g>
    <rect y="296" width="1000" height="264" fill="url(#b-sea)"/>
    <path d="M828 330 q34 -44 74 -8 q24 22 60 2 q-8 36 -56 32 q-52 0 -78 -26 z" fill="#2d4356" ${K}/><path d="M872 296 q-14 -40 -30 -46 M876 296 q4 -36 26 -50 M874 294 v-52" stroke="#e8f6ff" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${wave(366, "#5aa9d1", 0.5, 0)}
    <g><path d="M352 330 H700 V270 Q690 250 660 250 H520 L500 330 Z" fill="#f4f6f8" ${K}/><rect x="540" y="268" width="34" height="28" rx="4" fill="#86c5ea" ${K}/><rect x="586" y="268" width="34" height="28" rx="4" fill="#86c5ea" ${K}/><rect x="632" y="268" width="34" height="28" rx="4" fill="#86c5ea" ${K}/>
      <path d="M620 250 V188 M620 192 h34 l-10 11 l10 11 h-34" fill="#e8edf2" ${K}/>
      ${pass}<path d="M346 338 H706 M400 338 v-24 M452 338 v-24 M504 338 v-24" stroke="#dfe6ec" stroke-width="5"/>
      <path d="M300 332 H752 Q742 412 690 428 H392 Q330 416 300 332 Z" fill="url(#b-h)" ${K}/><path d="M312 356 H746" stroke="#fff" stroke-opacity=".75" stroke-width="7"/>
      <g fill="${d.who === 1 ? "#fff6cf" : "#e6f2fb"}" ${K} stroke-width="2.500"><circle cx="430" cy="388" r="11"/><circle cx="480" cy="388" r="11"/><circle cx="530" cy="388" r="11"/><circle cx="580" cy="388" r="11"/></g>
      <g fill="#8a929b" opacity=".8"><circle cx="712" cy="226" r="17"/><circle cx="738" cy="196" r="23"/><circle cx="772" cy="160" r="29"/></g></g>
    ${wave(420, "#2c7aa8", 0.85, -30)}
    <g transform="translate(40 0)"><path d="M58 424 H300 Q292 494 254 500 H106 Q66 488 58 424 Z" fill="#ee7d2b" ${K}/><path d="M50 418 h258 v14 h-258 z" fill="#ffd9b0" ${K}/>
      <rect x="140" y="370" width="66" height="50" rx="6" fill="#fff" ${K}/><rect x="150" y="380" width="46" height="20" rx="3" fill="#86c5ea" ${K}/>
      ${person(100, 418, 0.95, 1, "#ee7d2b", "wave")}${person(242, 418, 0.95, 3, "#ee7d2b")}
      <text x="182" y="482" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="42" fill="#fff" stroke="${O}" stroke-width="7" paint-order="stroke">${NUM[d.third]}</text></g>
    ${wave(500, "#1b5c86", 0.95, 10)}`);
}

/* ---------- 2 · bear ---------- */
function bear(d){
  const goods = ["#d95f43", "#e8b13a", "#5f9d6d", "#5d86c9", "#b678c4", "#ef9a52", "#f3e3c4"];
  let shelf = "";
  for (let s = 0; s < 3; s++){
    for (let i = 0; i < 17; i++){
      const n = s * 17 + i, h = 26 + rnd(n) * 24, x = 330 + i * 38, y = 172 + s * 78, col = goods[Math.floor(rnd(n + 60) * 7)];
      shelf += rnd(n + 9) < 0.5 ? `<rect x="${x}" y="${(y - h).toFixed(0)}" width="28" height="${h.toFixed(0)}" rx="3" fill="${col}" ${K} stroke-width="2"/>`
        : `<path d="M${x + 3} ${y} v${(-h * 0.66).toFixed(0)} q3 -8 7 -8 v-6 h8 v6 q5 0 7 8 v${(h * 0.66).toFixed(0)} z" fill="${col}" ${K} stroke-width="2"/>`;
    }
    shelf += `<rect x="318" y="${172 + s * 78}" width="670" height="12" fill="#c9a77c" ${K} stroke-width="2"/>`;
  }
  const f = "#4a3527", fl = "#6b4d38";
  return wrap(lin("e-w", [[0, "#f5ead6"], [1, "#e8d6b6"]]) + lin("e-f", [[0, "#cbd5db"], [1, "#9aa9b4"]]) + lin("e-b", [[0, fl], [1, "#382618"]]) + lin("e-g", [[0, "#aee0f5"], [1, "#e4f5ee"]]),
    `<rect width="1000" height="400" fill="url(#e-w)"/><rect width="1000" height="46" fill="#3f8f57"/><g fill="#fff">${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 80} 46 h40 v18 a20 12 0 0 1 -40 0 z"/>`).join("")}</g><g fill="#3f8f57">${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 80 + 40} 46 h40 v18 a20 12 0 0 1 -40 0 z"/>`).join("")}</g>
    ${shelf}
    <rect y="400" width="1000" height="160" fill="url(#e-f)"/><path d="M0 440 H1000 M0 494 H1000 M160 400 L60 560 M340 400 L280 560 M520 400 V560 M700 400 L760 560 M880 400 L980 560" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>
    <rect x="18" y="98" width="276" height="306" fill="url(#e-g)" ${K} stroke-width="6"/>
    <path d="M21 300 Q80 250 140 286 Q220 240 291 300 V401 H21 Z" fill="#7fb58a"/><g fill="#2f6b45"><path d="M46 292 l22 -76 l22 76 z M240 286 l20 -70 l20 70 z"/></g><path d="M21 346 H291 V401 H21 Z" fill="#8a939b"/>
    <g><path d="M52 372 V322 H150 L172 290 H232 Q248 292 252 324 L266 330 V372 Z" fill="#6f7f4a" ${K}/><path d="M180 298 h22 v26 h-38 z M210 298 h18 q8 4 10 26 h-28 z" fill="#cfeaf6" ${K} stroke-width="2"/>
      <circle cx="92" cy="374" r="17" fill="#23282e" ${K}/><circle cx="92" cy="374" r="6" fill="#b9c2ca"/><circle cx="224" cy="374" r="17" fill="#23282e" ${K}/><circle cx="224" cy="374" r="6" fill="#b9c2ca"/>
      <text x="104" y="358" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="36" fill="#fff" stroke="${O}" stroke-width="6" paint-order="stroke">${NUM[d.next]}</text></g>
    <path d="M156 98 V404" ${K} stroke-width="5"/>
    ${person(296, 470, 1.9, 0, "#7a8450", "wave")}<path d="M270 353 h52 l-9 -7 q-17 -20 -34 0 z" fill="#b99b63" ${K}/>
    <g><ellipse cx="650" cy="500" rx="190" ry="20" fill="#000" opacity=".22"/>
      <path d="M534 500 V390 Q528 270 640 262 Q770 256 806 340 Q826 410 812 500 H752 L744 440 Q690 456 622 440 L606 500 Z" fill="url(#e-b)" ${K}/>
      <path d="M622 440 Q600 400 612 372 M744 440 Q764 410 756 380" stroke="#2c1d12" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="474" cy="214" r="25" fill="${f}" ${K}/><circle cx="474" cy="214" r="12" fill="#9b6f55"/><circle cx="592" cy="214" r="25" fill="${f}" ${K}/><circle cx="592" cy="214" r="12" fill="#9b6f55"/>
      <path d="M452 270 Q452 206 533 204 Q614 206 614 270 Q614 344 533 350 Q452 344 452 270 Z" fill="url(#e-b)" ${K}/>
      <ellipse cx="533" cy="304" rx="42" ry="33" fill="#b98d6c" ${K}/><path d="M514 286 q19 -11 38 0 q-4 19 -19 19 q-15 0 -19 -19 z" fill="${O}"/><path d="M533 305 v12 q-10 12 -22 5 M533 317 q10 12 22 5" ${K} fill="none"/>
      <circle cx="500" cy="264" r="8" fill="${O}"/><circle cx="566" cy="264" r="8" fill="${O}"/><circle cx="502.500" cy="261" r="2.600" fill="#fff"/><circle cx="568.500" cy="261" r="2.600" fill="#fff"/>
      <g transform="rotate(14 612 200)"><path d="M600 182 h38 l10 15 l-10 15 h-38 z" fill="${C3[d.who]}" ${K}/><circle cx="609" cy="197" r="4" fill="${O}"/></g>
      <g transform="translate(452 404)"><path d="M-6 0 Q-14 -58 32 -62 Q78 -58 70 0 Q70 48 32 50 Q-6 48 -6 0 Z" fill="#f0a92e" ${K}/><rect x="-2" y="-70" width="68" height="18" rx="6" fill="#d95f43" ${K}/><rect x="0" y="-34" width="64" height="42" rx="5" fill="#fff6d8" ${K} stroke-width="2"/><text x="32" y="-6" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="19" fill="${O}">HONEY</text></g>
      <path d="M560 380 Q506 372 502 408 Q506 440 566 430 Z" fill="${f}" ${K}/><path d="M506 398 l-12 -3 M503 410 l-12 1 M507 422 l-11 6" stroke="#f3e3c4" stroke-width="5" stroke-linecap="round"/></g>
    <g ${K} stroke-width="2.500"><rect x="852" y="470" width="36" height="46" rx="4" fill="#e8b13a" transform="rotate(64 870 493)"/><circle cx="930" cy="516" r="16" fill="#d95f43"/><circle cx="396" cy="530" r="16" fill="#d95f43"/><circle cx="356" cy="538" r="16" fill="#8fbf55"/></g>`);
}

/* ---------- 3 · shark ---------- */
function shark(d){
  let city = "";
  for (let i = 0; i < 15; i++){
    const h = 90 + rnd(i) * 130, x = i * 70 - 14;
    city += `<rect x="${x}" y="${(430 - h).toFixed(0)}" width="60" height="${h.toFixed(0)}" fill="${i % 2 ? "#b3a5c4" : "#a392b8"}"/>`;
    for (let w = 0; w < 10; w++) if (rnd(i * 10 + w) < 0.6) city += `<rect x="${x + 9 + (w % 3) * 16}" y="${(442 - h + Math.floor(w / 3) * 24).toFixed(0)}" width="9" height="12" fill="#ffe6a8" opacity=".75"/>`;
  }
  const sign = [`<circle r="21" fill="#ffd23f" ${K}/><path d="${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `M${(Math.cos(a) * 28).toFixed(1)} ${(Math.sin(a) * 28).toFixed(1)} L${(Math.cos(a) * 41).toFixed(1)} ${(Math.sin(a) * 41).toFixed(1)}`; }).join(" ")}" stroke="#e59a12" stroke-width="7" stroke-linecap="round"/>`,
    `<path d="${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 17 : 40; return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join(" ")} Z" fill="#ffd23f" ${K}/>`,
    `<path d="M0 34 C-56 -6 -34 -42 0 -16 C34 -42 56 -6 0 34 Z" fill="#e2504b" ${K}/>`][d.third];
  const wear = [
    `<path d="M268 196 h66 q2 34 -28 34 q-34 0 -38 -34 z" fill="#15181d" ${K}/><path d="M332 200 L420 176" ${K} stroke-width="7"/><path d="M280 204 l16 0" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`,
    `<g transform="translate(-6 18)"><path d="M300 142 L286 74 L322 104 L344 58 L370 100 L406 66 L400 130 Q350 122 300 142 Z" fill="#ffd23f" ${K}/><circle cx="286" cy="72" r="8" fill="#e2504b" ${K}/><circle cx="344" cy="56" r="8" fill="#2f6fd0" ${K}/><circle cx="407" cy="63" r="8" fill="#e2504b" ${K}/></g>`,
    `<path d="M348 322 L302 290 V360 Z M348 322 L394 290 V360 Z" fill="#7e4fc4" ${K}/><rect x="336" y="308" width="24" height="28" rx="6" fill="#5f38a0" ${K}/>`][d.who];
  return wrap(lin("s-sky", [[0, "#4b9ad8"], [0.6, "#bfe2f3"], [1, "#ffe3c2"]]) + lin("s-b", [[0, "#8fb4c9"], [1, "#4f7c96"]]) + lin("s-r", [[0, "#5c6672"], [1, "#3c444e"]]),
    `<rect width="1000" height="560" fill="url(#s-sky)"/><g fill="#fff" opacity=".85"><ellipse cx="860" cy="76" rx="84" ry="20"/><ellipse cx="826" cy="62" rx="46" ry="22"/><ellipse cx="96" cy="108" rx="66" ry="16"/></g>
    ${city}<rect y="426" width="1000" height="134" fill="url(#s-r)"/><path d="M0 500 H1000" stroke="#ffd23f" stroke-width="6" stroke-dasharray="44 30"/>
    ${palm(70, 456, 1.05)}${palm(952, 456, 1.2)}
    <g><rect x="560" y="300" width="300" height="156" fill="#f1dcc0" ${K}/><rect x="546" y="284" width="328" height="20" fill="#d9b88e" ${K}/>${[0, 1, 2, 3, 4].map(i => `<rect x="${582 + i * 54}" y="324" width="34" height="42" rx="3" fill="#86c5ea" ${K} stroke-width="2.500"/>`).join("")}<rect x="684" y="390" width="54" height="66" rx="3" fill="#8b5a3a" ${K}/><path d="M711 390 V456" ${K} stroke-width="2"/>
      <path d="M784 284 V268 M804 284 V268" ${K} stroke-width="5"/><g transform="translate(794 228)">${sign}</g></g>
    <g><path d="M470 300 Q500 360 590 330 M430 316 Q440 420 490 440" stroke="#6b5a45" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M622 204 L716 118 Q700 200 722 280 L630 236 Z" fill="url(#s-b)" ${K}/><path d="M412 150 Q440 66 508 54 Q490 110 520 160 Z" fill="url(#s-b)" ${K}/>
      <path d="M214 226 Q290 120 440 140 Q580 156 640 214 Q560 304 420 312 Q286 322 214 226 Z" fill="url(#s-b)" ${K}/><path d="M232 244 Q360 292 600 244 Q540 302 420 312 Q296 318 232 244 Z" fill="#f2f6f8"/>
      <path d="M400 262 Q392 340 446 372 Q470 320 486 256 Z" fill="#5f8ba4" ${K}/><path d="M452 188 q12 24 0 48 M474 190 q12 22 0 44 M496 194 q10 18 0 38" ${K} fill="none" stroke-width="4"/>
      <path d="M230 246 Q288 282 372 262 Q350 296 300 296 Q258 292 230 246 Z" fill="#8f2f35" ${K}/><path d="M242 252 l10 14 l10 -7 l8 15 l12 -10 l9 14 l12 -13 l10 12 l11 -14 l10 10 l9 -12" fill="#fff" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="306" cy="200" r="16" fill="#fff" ${K}/><circle cx="301" cy="201" r="7.500" fill="${O}"/>${wear}</g>
    <g><path d="M250 536 v-24 q4 -10 26 -12 l18 -24 h62 l22 24 q26 2 28 12 v24 z" fill="#f7c61f" ${K}/><path d="M300 482 h22 v18 h-34 z M330 482 h22 l16 18 h-38 z" fill="#cfeaf6" ${K} stroke-width="2"/><circle cx="286" cy="536" r="15" fill="#23282e" ${K}/><circle cx="374" cy="536" r="15" fill="#23282e" ${K}/><rect x="310" y="462" width="32" height="13" rx="3" fill="#fff" ${K} stroke-width="2"/></g>
    ${person(478, 540, 1.1, 2, "#e58a3a", "up")}${person(520, 544, 1.1, 4, "#c95f8c", "wave")}${person(880, 540, 1.1, 1, "#3f9d7a", "up")}`);
}

/* ---------- 4 · concert ---------- */
function concert(d){
  const c = C3[d.third], k = DARK3[d.third];
  let crowd = "", phones = "";
  for (let r = 0; r < 4; r++) for (let i = 0; i < 24; i++){
    const n = r * 24 + i, x = i * 44 - 14 + (r % 2) * 22 + rnd(n) * 8, y = 452 + r * 32, col = ["#151a35", "#1c2344", "#11152b"][n % 3];
    const arm = rnd(n + 40) < 0.36;
    if (arm){ crowd += `<path d="M${(x + 12).toFixed(0)} ${y + 14} l6 -46" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`; phones += `<g transform="translate(${(x + 19).toFixed(0)} ${y - 40})"><circle r="19" fill="#dff1ff" opacity=".22"/><rect x="-5" y="-9" width="10" height="17" rx="2" fill="#f4fbff"/></g>`; }
    crowd += `<circle cx="${x.toFixed(0)}" cy="${y}" r="13" fill="${col}"/><path d="M${(x - 21).toFixed(0)} ${y + 44} q0 -32 21 -32 q21 0 21 32 z" fill="${col}"/>`;
  }
  const inst = [
    `<path d="M548 384 V322 Q548 300 580 298 H700 Q748 300 748 340 V346 H604 V384 Z" fill="#20242c" stroke="#8d97ab" stroke-width="4" stroke-linejoin="round"/><path d="M580 298 L700 222 Q742 234 748 300" fill="#2c323d" stroke="#8d97ab" stroke-width="4" stroke-linejoin="round"/><rect x="546" y="330" width="60" height="14" fill="#fff" ${K} stroke-width="2"/><path d="M556 330 v8 M566 330 v8 M576 330 v8 M586 330 v8 M596 330 v8" ${K} stroke-width="3"/><path d="M724 346 V400 M612 346 V400 M560 384 V400" stroke="#8d97ab" stroke-width="7" stroke-linecap="round"/>`,
    `<g transform="translate(640 326) rotate(-32)"><path d="M-4 -7 H150 V7 H-4 Z" fill="#8b5a3a" stroke="#f0dfc0" stroke-width="2"/><rect x="146" y="-13" width="36" height="26" rx="5" fill="#5f3a22" stroke="#f0dfc0" stroke-width="2"/><path d="M-116 0 Q-116 -50 -66 -46 Q-44 -44 -30 -30 Q-4 -40 14 -20 Q24 0 14 20 Q-4 40 -30 30 Q-44 44 -66 46 Q-116 50 -116 0 Z" fill="#e8892f" stroke="#fff1d6" stroke-width="4"/><circle cx="-28" r="15" fill="#3a2214"/><rect x="-90" y="-17" width="10" height="34" rx="3" fill="#3a2214"/><path d="M-84 -7 H168 M-84 0 H168 M-84 7 H168" stroke="#fff" stroke-width="1.600"/></g><path d="M596 398 L640 330 M680 398 L640 330" stroke="#8d97ab" stroke-width="6" stroke-linecap="round" opacity=".7"/>`,
    `<g stroke="#e8edf5" stroke-width="4" stroke-linejoin="round"><path d="M560 398 V262 M730 398 V252" stroke="#8d97ab" stroke-width="6"/><ellipse cx="560" cy="260" rx="46" ry="9" fill="#f0c23a"/><ellipse cx="730" cy="250" rx="50" ry="9" fill="#f0c23a"/><path d="M596 268 h44 v34 h-44 z M650 268 h46 v36 h-46 z" fill="#d94a4a"/><ellipse cx="618" cy="268" rx="22" ry="7" fill="#fff"/><ellipse cx="673" cy="268" rx="23" ry="7" fill="#fff"/><circle cx="645" cy="350" r="50" fill="#d94a4a"/><circle cx="645" cy="350" r="37" fill="#fff"/><path d="M548 324 h50 v42 h-50 z M694 324 h52 v44 h-52 z" fill="#d94a4a"/><ellipse cx="573" cy="324" rx="25" ry="8" fill="#fff"/><ellipse cx="720" cy="324" rx="26" ry="8" fill="#fff"/></g>`][d.who];
  const flag = (x, dir) => `<path d="M${x} 402 V92" stroke="#9aa5b8" stroke-width="8" stroke-linecap="round"/><path d="M${x} 98 q${dir * 34} -20 ${dir * 62} 0 t${dir * 58} 0 v78 q${-dir * 30} 18 ${-dir * 58} 0 t${-dir * 62} 0 z" fill="${c}" ${K}/><path d="M${x + dir * 62} 98 v78" stroke="${k}" stroke-width="6" opacity=".55"/>`;
  return wrap(lin("c-sky", [[0, "#0b1030"], [0.7, "#2b2a63"], [1, "#5a3f7c"]]) + lin("c-st", [[0, "#3b3f63"], [1, "#22253f"]]) + `<radialGradient id="c-m"><stop offset="0" stop-color="#fff8db"/><stop offset=".32" stop-color="#fff2bd"/><stop offset=".36" stop-color="#fff2bd" stop-opacity=".25"/><stop offset="1" stop-color="#fff2bd" stop-opacity="0"/></radialGradient>`,
    `<rect width="1000" height="560" fill="url(#c-sky)"/>${Array.from({ length: 60 }, (_, i) => `<circle cx="${(rnd(i) * 1000).toFixed(0)}" cy="${(rnd(i + 80) * 250).toFixed(0)}" r="${(0.8 + rnd(i + 30) * 1.4).toFixed(1)}" fill="#fff" opacity=".8"/>`).join("")}
    <circle cx="86" cy="86" r="104" fill="url(#c-m)"/>
    <path d="M0 390 Q120 330 240 372 Q300 350 330 380 V430 H0 Z M1000 384 Q900 330 840 376 V430 H1000 Z" fill="#1b1f42"/>
    <path d="M262 404 V130 Q500 66 838 130 V404 Z" fill="#14182f" stroke="#59628a" stroke-width="6"/><path d="M262 130 Q500 66 838 130 M262 162 Q500 98 838 162 M300 122 l22 32 l24 -40 l26 34 l28 -40 l28 35 l30 -38 l30 36 l32 -36 l32 37 l32 -34 l30 38 l30 -32 l28 38 l28 -28 l24 36" stroke="#59628a" stroke-width="4" fill="none"/>
    ${[340, 440, 560, 670, 770].map(x => `<path d="M${x - 13} 164 h26 l6 26 h-38 z" fill="#2a2f4d" stroke="#59628a" stroke-width="3"/><ellipse cx="${x}" cy="190" rx="17" ry="5" fill="#0c0f20"/>`).join("")}
    <path d="M646 200 L520 402 H780 Z" fill="#dff1ff" opacity=".10"/>
    <rect x="232" y="398" width="636" height="46" fill="url(#c-st)" stroke="#59628a" stroke-width="4"/>
    ${inst}
    <g>${person(430, 400, 2, 1, "#c95f8c", "up")}<path d="M474 400 V300 l-8 -10" stroke="#aab4c8" stroke-width="4" fill="none"/><circle cx="465" cy="288" r="7" fill="#dfe6f0"/></g>
    ${flag(246, -1)}${flag(854, 1)}${crowd}${phones}`);
}

export const SCENES = { boat, bear, shark, concert };
