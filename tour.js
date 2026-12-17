// Judges' tour: a keyless, 60-second walk through the page. Start, Back, Next, Auto-play, and Esc to stop.
import { STEPS } from "./tour-steps.js";

const $ = (id) => document.getElementById(id);
const root = $("tour");
if (root) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const step = $("tour-step"), title = $("tour-title"), text = $("tour-text"), dots = $("tour-dots");
  const start = $("tour-start"), prev = $("tour-prev"), next = $("tour-next"), auto = $("tour-auto");
  let at = -1, timer = 0, lit = null;
  // Floating step card + dim layer + one-time welcome prompt. They mirror the panel's steps; nothing is sent anywhere.
  const mk = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; };
  const dim = mk("div", "tp-dim"); dim.hidden = true;
  const pop = mk("div", "tp", '<div class="tp-bar"><i></i></div><small></small><b></b><p></p><div class="tp-row"><button class="btn g tp-back" type="button">Back</button><button class="btn p tp-next" type="button">Next</button><button class="tp-skip" type="button">Skip tour</button></div>');
  pop.hidden = true; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "Page walkthrough"); pop.setAttribute("aria-live", "polite");
  const welcome = mk("div", "tp", "<small>Welcome</small><b>New here?</b><p>This page does a lot. Take a 60-second guided tour, one card at a time. It needs no key and sends nothing.</p><div class=\"tp-row\"><button class=\"btn p tp-go\" type=\"button\">Show me around</button><button class=\"tp-skip tp-no\" type=\"button\">No thanks</button></div>");
  welcome.hidden = true; welcome.setAttribute("role", "dialog"); welcome.setAttribute("aria-label", "Welcome");
  document.body.append(dim, pop, welcome);
  const q = (e, s) => e.querySelector(s), SEEN = "mw-tour-seen";
  const seen = () => { try { localStorage.setItem(SEEN, "1"); } catch {} };
  const syncPop = (s) => {
    const on = at >= 0; pop.hidden = dim.hidden = !on; if (!on) return;
    welcome.hidden = true;
    q(pop, "small").textContent = "Step " + (at + 1) + " of " + STEPS.length; q(pop, "b").textContent = s.title; q(pop, "p").textContent = s.text;
    q(pop, ".tp-bar i").style.width = ((at + 1) / STEPS.length) * 100 + "%";
    q(pop, ".tp-back").disabled = at === 0; q(pop, ".tp-next").textContent = at === STEPS.length - 1 ? "Finish" : "Next";
  };
  STEPS.forEach(() => dots.append(document.createElement("li")));

  const unlight = () => { if (lit) lit.classList.remove("tour-on"); lit = null; };
  const act = (a) => {
    if (!a) return;
    if (a.vibe) { const v = document.querySelector('#vibe [data-vibe="' + a.vibe + '"]'); if (v && v.getAttribute("aria-pressed") !== "true") v.click(); }   // the Vibe matcher itself; it also sets the scene mood
    else if (a.mood) { const b = document.querySelector('.moods [data-m="' + a.mood + '"]'); if (b) b.click(); }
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
    act(s.act); syncPop(s); seen();
  }
  function stop(reset) {
    if (reset) { pop.hidden = dim.hidden = true; }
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
  q(pop, ".tp-next").addEventListener("click", () => next.click());
  q(pop, ".tp-back").addEventListener("click", () => prev.click());
  q(pop, ".tp-skip").addEventListener("click", () => stop(true));
  q(welcome, ".tp-go").addEventListener("click", () => { welcome.hidden = true; seen(); start.click(); });
  q(welcome, ".tp-no").addEventListener("click", () => { welcome.hidden = true; seen(); });
  $("tourbtn")?.addEventListener("click", () => { welcome.hidden = true; start.click(); });
  document.addEventListener("keydown", (e) => { if (at < 0) return; if (e.key === "ArrowRight") next.click(); else if (e.key === "ArrowLeft" && !prev.disabled) prev.click(); });
  stop(true);
  // First visit only: offer the walkthrough once, after the page has settled.
  let first = true; try { first = !localStorage.getItem(SEEN); } catch {}
  if (first) setTimeout(() => { if (at < 0) welcome.hidden = false; }, 1800);
}
