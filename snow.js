// Gentle holiday snowfall over the WHOLE page: one fixed, full-window canvas, so the flakes keep falling as you scroll. It never takes clicks and sits under the top bar.
// It follows the Motion switch, has its own Snow switch, honours "reduce motion", pauses in hidden tabs and adapts its colour to the theme.
const KEY = "mw-snow";
const root = document.documentElement;
const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
let wanted = true;
try { wanted = localStorage.getItem(KEY) !== "off"; } catch {}

const cv = document.createElement("canvas");
cv.id = "snow";
cv.setAttribute("aria-hidden", "true");
cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:10;opacity:0;transition:opacity 1.6s ease";
document.body.appendChild(cv);
const ctx = cv.getContext("2d");

let W = 0, H = 0, dpr = 1, flakes = [], raf = 0, last = 0, t = 0;
const rand = (a, b) => a + Math.random() * (b - a);

// Each flake is a small image stamp: a bright core with a soft edge, so it reads as snow and not as a faint star.
const sprites = {};
function sprite(rgb, soft) {
  const key = rgb + (soft ? "s" : "c");
  if (sprites[key]) return sprites[key];
  const s = document.createElement("canvas"); s.width = s.height = 64;
  const g = s.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  const core = soft ? 0.25 : 0.5;
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(core, `rgba(${rgb},${soft ? 0.7 : 0.9})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return (sprites[key] = s);
}

// Three depths: many small faint flakes far away, some medium ones, and a few larger, slightly blurred ones close up.
function make(initial) {
  const k = Math.random(), layer = k < 0.6 ? 0 : k < 0.9 ? 1 : 2;
  const P = [
    { r: [1.0, 1.7], v: [14, 22], a: [0.35, 0.55] },
    { r: [1.7, 2.6], v: [24, 36], a: [0.5, 0.7] },
    { r: [2.8, 4.2], v: [40, 58], a: [0.55, 0.8] },
  ][layer];
  return {
    layer,
    x: rand(0, W),
    y: initial ? rand(0, H) : rand(-20, -4),
    r: rand(...P.r),
    v: rand(...P.v),                            // px per second
    a: rand(...P.a),
    sway: rand(8, 22) * (0.5 + layer * 0.35),
    ph: rand(0, Math.PI * 2),
    f: rand(0.25, 0.6),
  };
}

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  W = window.innerWidth; H = window.innerHeight;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = Math.round(Math.min(110, Math.max(34, W / 13)) * (calm() ? 0.5 : 1));
  while (flakes.length < n) flakes.push(make(true));
  flakes.length = n;
}

function colour() {
  return root.dataset.theme === "light" ? "96,112,170" : "240,247,255";
}

function frame(ts) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, (ts - (last || ts)) / 1000) * (calm() ? 0.5 : 1); last = ts; t += dt;
  ctx.clearRect(0, 0, W, H);
  const rgb = colour(), crisp = sprite(rgb, false), soft = sprite(rgb, true), wind = Math.sin(t * 0.18) * 7;   // a slow, shared breeze
  for (const f of flakes) {
    f.y += f.v * dt;
    f.x += (wind * (0.3 + f.r * 0.25) + Math.cos(t * f.f + f.ph) * f.sway * 0.5) * dt;
    if (f.y > H + 8 || f.x < -20 || f.x > W + 20) { Object.assign(f, make(false)); if (f.x < 0 || f.x > W) f.x = rand(0, W); }
    const d = f.r * (f.layer === 2 ? 3.6 : 2.6);
    ctx.globalAlpha = f.a; ctx.drawImage(f.layer === 2 ? soft : crisp, f.x - d / 2, f.y - d / 2, d, d);
  }
  ctx.globalAlpha = 1;
}

// "Reduce motion" no longer hides the snow (the rest of the site keeps animating, so it looked broken). It gets a calmer version instead: fewer, slower, no sway.
const calm = () => !!reduce?.matches;
const active = () => wanted && root.dataset.motion !== "off";

function sync() {
  const on = active() && !document.hidden;
  if (on && !raf) { resize(); last = 0; raf = requestAnimationFrame(frame); }
  if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
  cv.style.opacity = active() ? "1" : "0";
  root.dataset.snow = active() && raf ? "running" : "off";
  if (!active() && !raf) ctx.clearRect(0, 0, W, H);
  const b = document.getElementById("snowbtn");
  if (b) { b.setAttribute("aria-pressed", String(wanted)); b.textContent = "Snow: " + (wanted ? "On" : "Off"); }
}

window.addEventListener("resize", () => { if (raf) resize(); });
document.addEventListener("visibilitychange", sync);
reduce?.addEventListener?.("change", () => { resize(); sync(); });
new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-motion"] });
document.getElementById("snowbtn")?.addEventListener("click", () => {
  wanted = !wanted;
  try { localStorage.setItem(KEY, wanted ? "on" : "off"); } catch {}
  sync();
});
sync();
