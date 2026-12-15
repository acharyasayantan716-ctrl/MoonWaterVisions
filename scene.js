// Moon-and-water scene and brief builder. Pure page code: the assistant reaches it only
// through the "mw-atmosphere" event and the brief form fields (see PageActions).
const MOODS = {
  ember: { sky: "#1a0a0c", moon: "#ff6b4a", water: "255,107,74" },
  moonlit: { sky: "#0b0d17", moon: "#dfe6ff", water: "150,180,255" },
  psychedelic: { sky: "#120a24", moon: "#ff7ad9", water: "90,255,220" },
  gold: { sky: "#17120a", moon: "#ffd166", water: "255,209,102" },
};
const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let mood = MOODS.moonlit, ripples = [], t = 0;
function size() { canvas.width = Math.max(1, canvas.clientWidth) * devicePixelRatio; canvas.height = Math.max(1, canvas.clientHeight) * devicePixelRatio; if (still) frame(); }
function ripple(x, y) { ripples.push({ x, y, r: 0 }); if (ripples.length > 24) ripples.shift(); }
function frame() {
  const w = canvas.width, h = canvas.height, d = devicePixelRatio;
  ctx.fillStyle = mood.sky; ctx.fillRect(0, 0, w, h);
  const mx = w * 0.72, my = h * 0.34, mr = Math.min(h * 0.16, w * 0.12);
  for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(255,255,255,${0.15 + ((i * 37) % 10) / 20})`; ctx.fillRect(((i * 97) % 100) / 100 * w, ((i * 53) % 55) / 100 * h, d, d); }
  ctx.fillStyle = mood.moon; ctx.shadowColor = mood.moon; ctx.shadowBlur = 40 * d;
  ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  for (let i = 0; i < 14; i++) {            // reflection broken by waves
    const y = h * 0.62 + i * h * 0.026, wob = Math.sin(t / 22 + i) * 16 * d;
    ctx.fillStyle = `rgba(${mood.water},${0.5 - i * 0.033})`;
    ctx.fillRect(mx - mr + wob, y, mr * 2 * (1 - i * 0.04), 3 * d);
  }
  ripples.forEach((p) => { p.r += 1.6 * d; ctx.strokeStyle = `rgba(${mood.water},${Math.max(0, 0.7 - p.r / (150 * d))})`; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.3, 0, 0, 7); ctx.stroke(); });
  ripples = ripples.filter((p) => p.r < 150 * d);
  t++; if (!still) requestAnimationFrame(frame);
}
function setMood(name) { if (MOODS[name]) { mood = MOODS[name]; document.querySelectorAll(".moods button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.m === name))); if (still) frame(); } }
canvas.addEventListener("pointermove", (e) => { const r = canvas.getBoundingClientRect(); if (!still && t % 4 === 0) ripple((e.clientX - r.left) * devicePixelRatio, (e.clientY - r.top) * devicePixelRatio); });
document.querySelectorAll(".moods button").forEach((b) => b.addEventListener("click", () => setMood(b.dataset.m)));
window.addEventListener("mw-atmosphere", (e) => setMood(e.detail));
new ResizeObserver(size).observe(canvas); size(); setMood("moonlit"); frame();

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
