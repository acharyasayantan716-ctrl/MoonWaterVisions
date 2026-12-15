// Hero scene (galaxy, moon, water, music) and a faint star field behind the page.
// The assistant reaches it only through the "mw-atmosphere" event.
import { fx, heroFx, pageFx, hit, launch, tone, chord, jingle, setScale, measure } from "./fx.js";
const MOODS = {
  ember: { sky: ["#150608", "#3a0f14"], moon: "#ff6b4a", water: "255,107,74", neb: ["255,80,40", "170,20,70"] },
  moonlit: { sky: ["#060814", "#10183a"], moon: "#dfe6ff", water: "150,180,255", neb: ["90,120,255", "130,60,210"] },
  psychedelic: { sky: ["#0f0820", "#2a0f3f"], moon: "#ff7ad9", water: "90,255,220", neb: ["255,60,200", "40,220,200"] },
  gold: { sky: ["#120d07", "#33230a"], moon: "#ffd166", water: "255,209,102", neb: ["255,170,60", "200,90,30"] },
};
const canvas = document.getElementById("scene"), ctx = canvas.getContext("2d");
const bg = document.getElementById("bg"), bx = bg.getContext("2d");
// Motion is on by default, whatever the system setting says. The Motion button in the nav turns it off and remembers that.
let on = true, rid = 0, moon = { x: 0, y: 0, r: 0 };
try { on = localStorage.getItem("mw-motion") !== "off"; } catch {}
const rnd = (a, b) => a + Math.random() * (b - a);
let mood = MOODS.moonlit, t = 0, ripples = [], notes = [], shoot = null;
const mk = (n, maxY) => Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random() * maxY, r: rnd(0.4, 1.6), p: rnd(0, 6.28), s: rnd(0.2, 1) }));
const stars = mk(150, 0.62), bgStars = mk(90, 1);

function size() {
  const d = devicePixelRatio;
  canvas.width = Math.max(1, canvas.clientWidth) * d; canvas.height = Math.max(1, canvas.clientHeight) * d;
  bg.width = innerWidth * d; bg.height = innerHeight * d;
  if (!on) frame();
}
function ripple(x, y) { ripples.push({ x, y, r: 0 }); if (ripples.length > 24) ripples.shift(); }
function note(x, y) { notes.push({ x, y, v: rnd(0.5, 1), g: "♪♫♩♬"[Math.floor(Math.random() * 4)], p: rnd(0, 6) }); if (notes.length > 18) notes.shift(); }

function frame() {
  const w = canvas.width, h = canvas.height, d = devicePixelRatio, hz = h * 0.62;
  const sky = ctx.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, mood.sky[0]); sky.addColorStop(1, mood.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  if (fx.tension > 0.3) { ctx.fillStyle = `rgba(150,20,20,${(fx.tension - 0.3) * 0.28})`; ctx.fillRect(0, 0, w, hz); }   // unrest tints the sky
  mood.neb.forEach((c, i) => {                       // drifting nebula clouds
    const x = w * (0.3 + 0.4 * i) + Math.sin(t / 240 + i * 2) * 60 * d, y = hz * (0.4 + 0.15 * i);
    const n = ctx.createRadialGradient(x, y, 0, x, y, w * 0.28); n.addColorStop(0, `rgba(${c},.3)`); n.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = n; ctx.fillRect(0, 0, w, hz);
  });
  for (let i = 0; i < 260; i++) {                    // slowly turning spiral galaxy
    const a = i * 0.13 + t / 400, r = (i / 260) * h * 0.26 * (1 + (((i * 37) % 10) - 5) / 50);
    for (const arm of [0, Math.PI]) {
      ctx.fillStyle = `rgba(${mood.neb[0]},${0.6 - i / 450})`;
      ctx.fillRect(w * 0.18 + Math.cos(a + arm) * r, hz * 0.42 + Math.sin(a + arm) * r * 0.38, 1.7 * d, 1.7 * d);
    }
  }
  stars.forEach((s) => {                             // twinkling, drifting stars
    const x = (((s.x * w - t * s.s * 0.15 * d) % w) + w) % w;
    ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.6 * Math.sin((t / 30) * s.s + s.p) ** 2})`; ctx.fillRect(x, s.y * h, s.r * d, s.r * d);
  });
  if (!shoot && on && Math.random() < 0.005) shoot = { x: rnd(0.4, 0.95) * w, y: rnd(0.04, 0.3) * h, l: 0 };
  if (shoot) {                                       // shooting star
    shoot.l += 15 * d; const hx = shoot.x - shoot.l, hy = shoot.y + shoot.l * 0.45;
    const g = ctx.createLinearGradient(hx, hy, hx + 90 * d, hy - 40 * d); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = g; ctx.lineWidth = 2 * d; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 90 * d, hy - 40 * d); ctx.stroke();
    if (shoot.l > w * 0.45) shoot = null;
  }
  const mx = w * 0.72, my = h * 0.3, mr = Math.min(h * 0.15, w * 0.11); moon = { x: mx, y: my, r: mr };
  ctx.fillStyle = mood.moon; ctx.shadowColor = mood.moon; ctx.shadowBlur = 55 * d;
  ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  [[-0.35, -0.2, 0.18], [0.25, 0.1, 0.22], [-0.1, 0.4, 0.12]].forEach(([a, b, c]) => { ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.beginPath(); ctx.arc(mx + a * mr, my + b * mr, c * mr, 0, 7); ctx.fill(); });
  const wg = ctx.createLinearGradient(0, hz, 0, h); wg.addColorStop(0, `rgba(${mood.water},.22)`); wg.addColorStop(1, "rgba(0,0,0,.7)");
  ctx.fillStyle = wg; ctx.fillRect(0, hz, w, h - hz);
  for (let i = 0; i < 18; i++) {                     // shimmering moon reflection
    const wd = mr * 2 * (1 - i * 0.03) * (0.7 + 0.3 * Math.sin(t / 15 + i * 1.7));
    ctx.fillStyle = `rgba(${mood.water},${0.55 - i * 0.03})`; ctx.fillRect(mx - wd / 2 + Math.sin(t / 20 + i) * (10 + i) * d, hz + (i * (h - hz)) / 22, wd, 2.5 * d);
  }
  for (let k = 0; k < 3; k++) {                      // rolling waves
    ctx.beginPath(); ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 8 * d) ctx.lineTo(x, hz + (h - hz) * (0.18 + k * 0.28) + Math.sin(x / (70 * d) + t / (26 - k * 5) + k) * (4 + k * 2) * d);
    ctx.lineTo(w, h); ctx.closePath(); ctx.fillStyle = `rgba(${mood.water},${0.07 + k * 0.04})`; ctx.fill();
  }
  measure(); const beat = Math.max(Math.max(0, Math.sin(t / 16)) ** 6, fx.level);   // pulsing music waveform on the water
  ctx.strokeStyle = `rgba(${mood.water},.85)`; ctx.lineWidth = 2 * d; ctx.beginPath();
  for (let x = 0; x <= w; x += 6 * d) { const y = hz + (h - hz) * 0.58 + Math.sin(x / (38 * d) + t / 6) * (5 + 26 * beat) * d * Math.sin((Math.PI * x) / w) + fx.tension * Math.sin(x / (5 * d) + t / 3) * 5 * d; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
  if (on && t % 40 === 0) note(rnd(0.08, 0.92) * w, hz + 10 * d);
  ctx.font = `${22 * d}px serif`;
  notes = notes.filter((n) => n.y > h * 0.06);       // notes float up from the water
  notes.forEach((n) => { n.y -= n.v * d; n.x += Math.sin(t / 25 + n.p) * 0.6 * d; ctx.fillStyle = `rgba(255,255,255,${Math.min(1, (n.y - h * 0.06) / (hz * 0.5))})`; ctx.shadowColor = `rgb(${mood.water})`; ctx.shadowBlur = 12 * d; ctx.fillText(n.g, n.x, n.y); });
  ctx.shadowBlur = 0;
  ripples.forEach((p) => { p.r += 1.6 * d; ctx.strokeStyle = `rgba(${mood.water},${Math.max(0, 0.7 - p.r / (150 * d))})`; ctx.lineWidth = d; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.3, 0, 0, 7); ctx.stroke(); });
  ripples = ripples.filter((p) => p.r < 150 * d);
  heroFx(ctx, w, h, d, t, mood.water, on); bgFrame(); pageFx(bx, bg.width, bg.height, d, t, mood.water, on); t++; if (on) rid = requestAnimationFrame(frame);
}
function bgFrame() {                                 // faint page-wide stars and glow
  const w = bg.width, h = bg.height, d = devicePixelRatio; bx.clearRect(0, 0, w, h);
  mood.neb.forEach((c, i) => { const x = i ? w * 0.9 : w * 0.05, y = h * (0.25 + 0.4 * i), n = bx.createRadialGradient(x, y, 0, x, y, w * 0.35); n.addColorStop(0, `rgba(${c},.13)`); n.addColorStop(1, `rgba(${c},0)`); bx.fillStyle = n; bx.fillRect(0, 0, w, h); });
  bgStars.forEach((s) => { const x = (((s.x * w - t * s.s * 0.06 * d) % w) + w) % w; bx.fillStyle = `rgba(255,255,255,${0.15 + 0.4 * Math.sin((t / 50) * s.s + s.p) ** 2})`; bx.fillRect(x, s.y * h, s.r * d, s.r * d); });
}
function setMood(name) {
  if (!MOODS[name]) return;
  mood = MOODS[name]; document.querySelectorAll(".moods button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.m === name)));
  setScale(name); if (on) for (let i = 0; i < 3; i++) setTimeout(() => ripple(canvas.width * 0.72, canvas.height * 0.72), i * 180); else frame();
}
canvas.addEventListener("pointermove", (e) => { const r = canvas.getBoundingClientRect(), d = devicePixelRatio; if (on && t % 4 === 0) ripple((e.clientX - r.left) * d, (e.clientY - r.top) * d); if (on && t % 25 === 0) note((e.clientX - r.left) * d, (e.clientY - r.top) * d); });
document.querySelectorAll(".moods button").forEach((b) => b.addEventListener("click", () => setMood(b.dataset.m)));
window.addEventListener("mw-atmosphere", (e) => setMood(e.detail));
new ResizeObserver(size).observe(canvas); addEventListener("resize", size); size(); setMood("moonlit");

// Click the scene: a drone turns into music, the moon calms things, the sky launches a comet, the water plays a note.
const tens = document.getElementById("tens"), turned = document.getElementById("turned"), mot = document.getElementById("mot");
fx.ripple = ripple;
tens.addEventListener("input", () => { fx.tension = tens.value / 100; });
canvas.addEventListener("click", (e) => {
  if (!on) return;
  const r = canvas.getBoundingClientRect(), d = devicePixelRatio, x = (e.clientX - r.left) * d, y = (e.clientY - r.top) * d;
  const burst = (n) => { for (let i = 0; i < n; i++) note(x + rnd(-24, 24) * d, y + rnd(-12, 12) * d); };
  if (hit(x, y, d)) { burst(7); fx.turned++; turned.textContent = `Drones turned into music: ${fx.turned}`; chord(); }
  else if (Math.hypot(x - moon.x, y - moon.y) < moon.r) { fx.tension = Math.max(0, fx.tension - 0.15); tens.value = Math.round(fx.tension * 100); burst(5); chord(); jingle(); }
  else if (y < canvas.height * 0.62) { launch(x, y, d); tone(Math.floor(rnd(2, 8)), 2, 0.9); }
  else { ripple(x, y); tone(Math.floor(rnd(0, 6)), 1, 1.4); }
});
function setMotion(v) {
  on = fx.motion = v; document.documentElement.dataset.motion = v ? "on" : "off";
  try { localStorage.setItem("mw-motion", v ? "on" : "off"); } catch {}
  mot.setAttribute("aria-pressed", String(v)); mot.textContent = "Motion: " + (v ? "On" : "Off");
  cancelAnimationFrame(rid); frame();
}
mot.addEventListener("click", () => setMotion(!on));
setMotion(on);   // starts the loop; must come after the buttons above exist

// Brief builder: live text, copy, and the form link only once it is a real URL.
const ids = ["recipient", "occasion", "mood", "language", "story"];
const out = document.getElementById("brief-out");
function build() {
  const v = Object.fromEntries(ids.map((k) => [k, document.getElementById("b-" + k).value.trim()]));
  out.textContent = `Custom Bengali song request (Potro Barta)\nFor: ${v.recipient || "—"}\nOccasion: ${v.occasion || "—"}\nMood: ${v.mood}\nLanguage: ${v.language}\nMemories and lines: ${v.story || "—"}`;
}
ids.forEach((k) => document.getElementById("b-" + k).addEventListener("input", build)); build();
document.getElementById("copy-brief").addEventListener("click", async (e) => {
  try { await navigator.clipboard.writeText(out.textContent); e.target.textContent = "Copied"; } catch { e.target.textContent = "Select the text and copy it"; }
});
const link = document.getElementById("form-link");
if (/^https:\/\//.test(link.dataset.form)) link.href = link.dataset.form; else link.textContent = "Google Form link coming soon";
// The form opens in its own small window. If the browser will not give one (phones, popup blockers),
// the link's own target="_blank" opens it in a new tab instead, so it never replaces this page.
link.addEventListener("click", (e) => {
  if (!/^https:\/\//.test(link.dataset.form)) return;
  const w = 760, h = Math.min(900, screen.availHeight - 60);
  const win = window.open(link.dataset.form, "mw-form", `popup=yes,width=${w},height=${h},left=${Math.max(0, Math.round((screen.availWidth - w) / 2))},top=30`);
  if (win) { e.preventDefault(); try { win.opener = null; } catch {} win.focus(); }
});

// Quick-try buttons put a sample question in the chat box. The visitor still presses Send.
document.querySelectorAll(".try").forEach((b) => b.addEventListener("click", () => {
  const box = document.getElementById("ns-input");
  document.getElementById("assistant").scrollIntoView({ behavior: "smooth" });
  if (box) { box.value = b.dataset.q; box.dispatchEvent(new Event("input", { bubbles: true })); setTimeout(() => box.focus(), 500); }
}));
// A release gets a Watch button once site-content.json gives it a "watch" https link.
fetch("site-content.json").then((r) => r.json()).then((c) => (c.records.releases || []).forEach((r) => {
  const a = document.querySelector(`[data-watch="${r.id}"]`);
  if (a && /^https:\/\//.test(r.watch || "")) { a.href = r.watch; a.classList.add("on"); }
})).catch(() => {});
