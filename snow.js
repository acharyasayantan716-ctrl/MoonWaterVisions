// Gentle holiday snowfall: a single fixed canvas that never takes clicks, sits under the top bar, and stays out of the way.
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

// One soft, feathered flake drawn once per colour and reused, so every flake is a cheap image stamp.
const sprites = {};
function sprite(rgb) {
  if (sprites[rgb]) return sprites[rgb];
  const s = document.createElement("canvas"); s.width = s.height = 48;
  const g = s.getContext("2d"), gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.4, `rgba(${rgb},0.7)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 48, 48);
  return (sprites[rgb] = s);
}

function make(initial) {
  const depth = Math.random();                  // 0 = far and faint, 1 = near and a little larger
  return {
    x: rand(0, W),
    y: initial ? rand(0, H) : rand(-20, -4),
    r: 0.9 + depth * 2.1,
    v: 10 + depth * 26,                         // px per second
    a: 0.18 + depth * 0.4,
    sway: rand(6, 20) * (0.4 + depth),
    ph: rand(0, Math.PI * 2),
    f: rand(0.25, 0.6),
  };
}

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  W = window.innerWidth; H = window.innerHeight;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = Math.round(Math.min(64, Math.max(22, W / 24)));
  while (flakes.length < n) flakes.push(make(true));
  flakes.length = n;
}

function colour() {
  return root.dataset.theme === "light" ? "112,128,176" : "236,244,255";
}

function frame(ts) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; t += dt;
  ctx.clearRect(0, 0, W, H);
  const rgb = colour(), img = sprite(rgb), wind = Math.sin(t * 0.18) * 7;   // a slow, shared breeze
  for (const f of flakes) {
    f.y += f.v * dt;
    f.x += (wind * (0.3 + f.r * 0.25) + Math.cos(t * f.f + f.ph) * f.sway * 0.5) * dt;
    if (f.y > H + 8 || f.x < -20 || f.x > W + 20) { Object.assign(f, make(false)); if (f.x < 0 || f.x > W) f.x = rand(0, W); }
    const d = f.r * 3.4;
    ctx.globalAlpha = f.a; ctx.drawImage(img, f.x - d / 2, f.y - d / 2, d, d);
  }
  ctx.globalAlpha = 1;
}

const active = () => wanted && root.dataset.motion !== "off" && !reduce?.matches;

function sync() {
  const on = active() && !document.hidden;
  if (on && !raf) { resize(); last = 0; raf = requestAnimationFrame(frame); }
  if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
  cv.style.opacity = active() ? "1" : "0";
  if (!active() && !raf) ctx.clearRect(0, 0, W, H);
  const b = document.getElementById("snowbtn");
  if (b) { b.setAttribute("aria-pressed", String(wanted)); b.textContent = "Snow: " + (wanted ? "On" : "Off"); }
}

window.addEventListener("resize", () => { if (raf) resize(); });
document.addEventListener("visibilitychange", sync);
reduce?.addEventListener?.("change", sync);
new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-motion"] });
document.getElementById("snowbtn")?.addEventListener("click", () => {
  wanted = !wanted;
  try { localStorage.setItem(KEY, wanted ? "on" : "off"); } catch {}
  sync();
});
sync();
