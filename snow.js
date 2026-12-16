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

// Sharp flakes, no blur. Most are small crisp dots; a few are tiny six-armed crystals that slowly turn.
// Sizes are random and continuous (many small, few larger), and bigger flakes fall a little faster, like real snow.
const crystals = {};
function crystal(rgb) {
  if (crystals[rgb]) return crystals[rgb];
  const S = 64, c = document.createElement("canvas"); c.width = c.height = S;
  const g = c.getContext("2d"); g.translate(S / 2, S / 2); g.strokeStyle = `rgb(${rgb})`; g.lineCap = "round"; g.lineWidth = 3.4;
  for (let i = 0; i < 6; i++) {
    g.save(); g.rotate((i * Math.PI) / 3);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -28);                      // arm
    g.moveTo(0, -11); g.lineTo(-7, -18); g.moveTo(0, -11); g.lineTo(7, -18);   // inner branches
    g.moveTo(0, -19); g.lineTo(-4.5, -24); g.moveTo(0, -19); g.lineTo(4.5, -24); // outer branches
    g.stroke(); g.restore();
  }
  return (crystals[rgb] = c);
}

function make(initial) {
  const u = Math.random(), d = 1.4 + 4.2 * Math.pow(u, 2.4);    // diameter in px: 1.4 to 5.6, mostly small
  const star = d > 3.4 && Math.random() < 0.7;                      // only the larger flakes become crystals
  const size = star ? 7 + (d - 3.4) * 2.2 : d;                      // crystals are drawn 7 to 12 px across
  return {
    star, size, d,
    x: rand(0, W),
    y: initial ? rand(0, H) : rand(-20, -4),
    v: 11 + d * 5.5 + rand(-3, 3),                                   // px per second
    a: Math.min(0.95, 0.5 + d * 0.1) * rand(0.85, 1),
    sway: rand(5, 16) * (0.6 + d * 0.12),
    ph: rand(0, Math.PI * 2),
    f: rand(0.25, 0.6),
    rot: rand(0, Math.PI * 2), spin: rand(-0.5, 0.5),
  };
}

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  W = window.innerWidth; H = window.innerHeight;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = Math.round(Math.min(120, Math.max(36, W / 12)) * (calm() ? 0.5 : 1));
  while (flakes.length < n) flakes.push(make(true));
  flakes.length = n;
}

function colour() {
  return root.dataset.theme === "light" ? "84,98,160" : "244,249,255";
}

function frame(ts) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, (ts - (last || ts)) / 1000) * (calm() ? 0.5 : 1); last = ts; t += dt;
  ctx.clearRect(0, 0, W, H);
  const rgb = colour(), cr = crystal(rgb), wind = Math.sin(t * 0.18) * 7;   // a slow, shared breeze
  ctx.fillStyle = `rgb(${rgb})`;
  for (const f of flakes) {
    f.y += f.v * dt;
    f.x += (wind * (0.3 + f.d * 0.06) + Math.cos(t * f.f + f.ph) * f.sway * 0.5) * dt;
    f.rot += f.spin * dt;
    if (f.y > H + 8 || f.x < -20 || f.x > W + 20) { Object.assign(f, make(false)); if (f.x < 0 || f.x > W) f.x = rand(0, W); }
    ctx.globalAlpha = f.a;
    if (f.star) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.drawImage(cr, -f.size / 2, -f.size / 2, f.size, f.size); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(f.x, f.y, f.size / 2, 0, 6.2832); ctx.fill(); }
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
