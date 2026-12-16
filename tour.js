// Judges' tour: a keyless, 60-second walk through the page. Start, Back, Next, Auto-play, and Esc to stop.
import { STEPS } from "./tour-steps.js";

const $ = (id) => document.getElementById(id);
const root = $("tour");
if (root) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const step = $("tour-step"), title = $("tour-title"), text = $("tour-text"), dots = $("tour-dots");
  const start = $("tour-start"), prev = $("tour-prev"), next = $("tour-next"), auto = $("tour-auto");
  let at = -1, timer = 0, lit = null;
  STEPS.forEach(() => dots.append(document.createElement("li")));

  const unlight = () => { if (lit) lit.classList.remove("tour-on"); lit = null; };
  const act = (a) => {
    if (!a) return;
    if (a.mood) { const b = document.querySelector('.moods [data-m="' + a.mood + '"]'); if (b) b.click(); }
    if (a.search) { const q = $("xs-q"); if (q) { q.value = a.search; q.dispatchEvent(new Event("input", { bubbles: true })); } }
  };
  function show(i) {
    at = Math.max(0, Math.min(STEPS.length - 1, i));
    const s = STEPS[at], el = document.querySelector(s.sel);
    unlight();
    step.textContent = "Step " + (at + 1) + " of " + STEPS.length;
    title.textContent = s.title; text.textContent = s.text;
    [...dots.children].forEach((d, k) => { d.className = k < at ? "done" : k === at ? "on" : ""; });
    prev.disabled = at === 0; next.disabled = false; next.textContent = at === STEPS.length - 1 ? "Finish" : "Next";
    start.textContent = "Restart"; auto.disabled = false;
    if (el) { lit = el; el.classList.add("tour-on"); el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: s.sel === ".hero" ? "start" : "center" }); }
    act(s.act);
  }
  function stop(reset) {
    clearInterval(timer); timer = 0; auto.setAttribute("aria-pressed", "false"); auto.textContent = "Auto-play"; unlight();
    if (reset) { at = -1; step.textContent = "Ready"; title.textContent = "Start here"; text.textContent = "A 60-second walk through what this site does. It needs no key and sends nothing."; [...dots.children].forEach((d) => (d.className = "")); prev.disabled = next.disabled = auto.disabled = true; start.textContent = "Start the tour"; }
  }
  function play(on) {
    clearInterval(timer); timer = 0; auto.setAttribute("aria-pressed", String(on)); auto.textContent = on ? "Pause" : "Auto-play";
    if (on) timer = setInterval(() => { if (document.hidden) return; if (at >= STEPS.length - 1) stop(true); else show(at + 1); }, 7000);
  }
  start.addEventListener("click", () => { play(false); show(0); });
  prev.addEventListener("click", () => { play(false); show(at - 1); });
  next.addEventListener("click", () => { play(false); if (at >= STEPS.length - 1) stop(true); else show(at + 1); });
  auto.addEventListener("click", () => play(auto.getAttribute("aria-pressed") !== "true"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && at >= 0) stop(true); });
  stop(true);
}
