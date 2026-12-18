/* Spot the Difference – sounds and effects (no sound files: everything is made in the browser) */

const calm = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- sound ---------- */
let ac = null, muted = false;
try { muted = sessionStorage.getItem("spotdiff-mute") === "1"; } catch (e){}
export const isMuted = () => muted;
export function toggleMute(){
  muted = !muted;
  try { sessionStorage.setItem("spotdiff-mute", muted ? "1" : "0"); } catch (e){}
  if (!muted) sfx.tap();
  return muted;
}
function ctx(){
  if (muted) return null;
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return null;
  try { if (!ac) ac = new C(); if (ac.state === "suspended") ac.resume(); } catch (e){ return null; }
  return ac;
}
function tone(freq, at, dur, type = "sine", vol = 0.16, slideTo = 0){
  const a = ctx(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination);
  o.start(t); o.stop(t + dur + 0.05);
}
export const sfx = {
  tap(){ tone(520, 0, 0.07, "triangle", 0.08); },
  found(){ [660, 880, 1320].forEach((f, i) => tone(f, i * 0.08, 0.22, "triangle", 0.18)); },
  miss(){ tone(220, 0, 0.32, "sawtooth", 0.12, 90); },
  again(){ tone(400, 0, 0.1, "sine", 0.1); },
  tick(){ tone(990, 0, 0.05, "square", 0.05); },
  count(){ tone(440, 0, 0.14, "triangle", 0.16); },
  go(){ tone(880, 0, 0.35, "triangle", 0.2); },
  win(){ [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.4, "triangle", 0.18)); },
  over(){ [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.4, "sine", 0.16)); }
};

/* ---------- confetti ---------- */
const CONFETTI = ["#ffcf3d", "#2d6fd2", "#7e4fc4", "#f08a24", "#f49ac2", "#ffffff"];
export function confetti(n = 90){
  if (calm()) return;
  const root = document.createElement("div");
  root.className = "confetti";
  let s = "";
  for (let i = 0; i < n; i++){
    const c = CONFETTI[i % CONFETTI.length], x = Math.random() * 100, d = Math.random() * 0.7, t = 1.8 + Math.random() * 1.8;
    const w = 8 + Math.random() * 8, sway = (Math.random() * 2 - 1) * 120;
    s += `<i style="left:${x}%;background:${c};width:${w}px;height:${w * (0.4 + Math.random() * 0.8)}px;animation-delay:${d}s;animation-duration:${t}s;--sway:${sway}px;--spin:${360 + Math.random() * 720}deg;${i % 5 === 0 ? "border-radius:50%" : ""}"></i>`;
  }
  root.innerHTML = s;
  document.body.appendChild(root);
  setTimeout(() => root.remove(), 4600);
}

/* ---------- a little burst of sparks where the player tapped ---------- */
export function burst(x, y, kind = "good"){
  if (calm()) return;
  const el = document.createElement("div");
  el.className = "burst " + kind;
  el.style.left = x + "px"; el.style.top = y + "px";
  let s = "";
  for (let i = 0; i < 12; i++) s += `<i style="--a:${i * 30 + Math.random() * 16}deg;--d:${48 + Math.random() * 46}px"></i>`;
  el.innerHTML = s;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 800);
}

/* ---------- text that floats up from a point ---------- */
export function floater(x, y, text, kind = "good"){
  const el = document.createElement("div");
  el.className = "floater " + kind;
  el.style.left = x + "px"; el.style.top = y + "px";
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

/* ---------- 3 · 2 · 1 · Go! ---------- */
let counting = false;
export function countdown(done){
  if (counting) return;
  counting = true;
  const el = document.createElement("div");
  el.className = "countdown";
  document.body.appendChild(el);
  const steps = ["3", "2", "1", "Go!"];
  let i = 0;
  const step = () => {
    if (i >= steps.length){ el.remove(); counting = false; done(); return; }
    el.innerHTML = `<span${i === 3 ? ' class="go"' : ""}>${steps[i]}</span>`;
    if (i === 3) sfx.go(); else sfx.count();
    i++;
    setTimeout(step, i === 4 ? 550 : 750);
  };
  step();
}

/* ---------- stars ---------- */
export const starCount = (found, total) => (found >= total ? 3 : found / total >= 0.6 ? 2 : found > 0 ? 1 : 0);
export const starsHTML = n =>
  `<div class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => `<span class="${i <= n ? "on" : "off"}" style="--i:${i}">★</span>`).join("")}</div>`;
