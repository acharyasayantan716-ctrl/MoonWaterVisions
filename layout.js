// Dockable layout, Photoshop style. Panels: drag the grip to move, pull the bars and the column divider to resize, fold, reset.
// Cards and sub-sections: a corner grip on each resizes it in both directions; neighbours in a row trade width so the row stays tidy.
// Saved per screen size (phone, tablet, desktop) in this browser only.
const TOP = "section.panel[id]", ROWS = [".feat", ".brief-grid"];
const ITEMS = TOP + ", .feat>.f, .cards>.release, .devs>.dev, .brief-grid>div";
const cls = () => (innerWidth <= 760 ? "phone" : innerWidth <= 1100 ? "tablet" : "desktop");
let cur = cls();
const board = document.querySelector(".board"), bl = board.querySelector(".bl"), br = board.querySelector(".br"), about = document.getElementById("about");
const top = Object.assign(document.createElement("div"), { className: "mw-zone" }); about.before(top); top.append(about);
const zones = { top, bl, br }; Object.entries(zones).forEach(([k, z]) => { z.classList.add("mw-zone"); z.dataset.z = k; });
const panels = [...document.querySelectorAll(TOP)], items = [...document.querySelectorAll(ITEMS)], rows = ROWS.map((s) => document.querySelector(s)).filter(Boolean);
const ids = (z) => [...z.children].filter((c) => c.matches(TOP)).map((c) => c.id);
const DEF = { top: ids(top), bl: ids(bl), br: ids(br) };
const S = { r: null, h: {}, c: [], i: {}, g: {} };
const save = () => { try { localStorage.setItem("mw-layout-" + cur, JSON.stringify({ z: { top: ids(top), bl: ids(bl), br: ids(br) }, ...S })); } catch {} };
const load = () => { try { return JSON.parse(localStorage.getItem("mw-layout-" + cur) || (cur === "desktop" && localStorage.getItem("mw-layout")) || "null"); } catch { return null; } };

function setR(r) {
  S.r = r == null ? null : Math.min(0.8, Math.max(0.2, r));
  if (S.r == null) { board.style.removeProperty("--c1"); board.style.removeProperty("--c2"); return; }
  board.style.setProperty("--c1", S.r + "fr"); board.style.setProperty("--c2", 1 - S.r + "fr");
}
function setH(p, h) { if (h) S.h[p.id] = h; else delete S.h[p.id]; p.style.height = h ? h + "px" : ""; p.classList.toggle("mw-fixed", !!h); }
function setC(p, on) {
  S.c = S.c.filter((x) => x !== p.id); if (on) S.c.push(p.id); p.classList.toggle("mw-c", on);
  const b = p.querySelector(".mw-fold"); b.textContent = on ? "▸" : "▾"; b.setAttribute("aria-expanded", String(!on));
}
function setI(el, h, w) {                       // size of a card: undefined leaves that side alone, 0 clears it
  const k = items.indexOf(el), o = (S.i[k] = { ...S.i[k] });
  if (h !== undefined) { o.h = h || undefined; el.style.height = h ? h + "px" : ""; el.classList.toggle("mw-ifix", !!h); }
  if (w !== undefined) { o.w = w || undefined; el.style.width = w ? w + "px" : ""; el.style.maxWidth = w ? "100%" : ""; }
  if (!o.h && !o.w) delete S.i[k];
}
function setG(g, R) { const k = rows.indexOf(g); if (R) S.g[k] = R; else delete S.g[k]; g.style.setProperty("--cols", R ? R.map((x) => `minmax(0,${x}fr)`).join(" ") : ""); g.classList.toggle("mw-row", !!R); }
function apply(L) {
  items.forEach((el) => { el.style.height = el.style.width = el.style.maxWidth = ""; el.classList.remove("mw-ifix", "mw-fixed"); });
  rows.forEach((g) => { g.style.removeProperty("--cols"); g.classList.remove("mw-row"); });
  S.i = {}; S.g = {}; S.h = {};
  for (const k of Object.keys(zones)) for (const id of (L.z && L.z[k]) || []) { const el = document.getElementById(id); if (el && el.matches(TOP)) zones[k].append(el); }
  setR(L.r == null ? null : L.r);
  panels.forEach((p) => { setH(p, (L.h || {})[p.id] || 0); setC(p, (L.c || []).includes(p.id)); });
  for (const [k, o] of Object.entries(L.i || {})) if (items[k]) setI(items[k], o.h, o.w);
  for (const [k, R] of Object.entries(L.g || {})) if (rows[k]) setG(rows[k], R);
  bars();
}

// Vertical dividers sit BETWEEN neighbouring panels. Resizing transfers height
// from one panel to the next, keeping the pair's combined height constant.
function resizePanelPair(a, b, firstHeight) {
  const total = a.getBoundingClientRect().height + b.getBoundingClientRect().height;
  const min = 120;
  const first = Math.max(min, Math.min(total - min, Math.round(firstHeight)));
  setH(a, first);
  setH(b, Math.max(min, Math.round(total - first)));
}
function panelNeighbour(p) {
  const siblings = [...p.parentElement.children].filter((el) => el.matches(TOP));
  const i = siblings.indexOf(p);
  return siblings[i + 1] || siblings[i - 1] || null;
}
function resizeSinglePanelWithNeighbour(p, targetHeight) {
  const other = panelNeighbour(p);
  if (!other) return setH(p, Math.max(120, Math.round(targetHeight)));
  const total = p.getBoundingClientRect().height + other.getBoundingClientRect().height;
  const target = Math.max(120, Math.min(total - 120, Math.round(targetHeight)));
  setH(p, target);
  setH(other, Math.max(120, Math.round(total - target)));
}
function bars() {
  document.querySelectorAll(".mw-hs").forEach((x) => x.remove());
  Object.values(zones).forEach((zone) => {
    const stack = [...zone.children].filter((el) => el.matches(TOP));
    for (let i = 0; i < stack.length - 1; i++) {
      const a = stack[i], bPanel = stack[i + 1];
      const handle = Object.assign(document.createElement("div"), {
        className: "mw-hs", tabIndex: 0,
        title: "Drag to resize both neighbouring panels; double-click to reset their heights"
      });
      handle.setAttribute("role", "separator");
      handle.setAttribute("aria-orientation", "horizontal");
      handle.setAttribute("aria-label", "Resize the heights of neighbouring panels");
      a.after(handle);

      handle.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        handle.setPointerCapture(e.pointerId);
        document.body.classList.add("mw-sizing");
        const y0 = e.clientY;
        const h0 = a.getBoundingClientRect().height;
        handle.onpointermove = (ev) => resizePanelPair(
          a, bPanel, h0 + ev.clientY - y0
        );
        const finish = () => {
          handle.onpointermove = handle.onpointerup = handle.onpointercancel = null;
          document.body.classList.remove("mw-sizing");
          save();
        };
        handle.onpointerup = finish;
        handle.onpointercancel = finish;
      });
      handle.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        e.preventDefault();
        resizePanelPair(
          a, bPanel,
          a.getBoundingClientRect().height + (e.key === "ArrowDown" ? 30 : -30)
        );
        save();
      });
      handle.addEventListener("dblclick", () => {
        setH(a, 0);
        setH(bPanel, 0);
        save();
      });
    }
  });
}

// Reordering panels: drag the grip, or focus it and use the arrow keys.
const mark = Object.assign(document.createElement("div"), { className: "mw-drop" });
let drag = null;
const endDrag = () => { mark.remove(); if (drag) drag.classList.remove("mw-lift"); drag = null; document.body.classList.remove("mw-dragging"); };
panels.forEach((p) => {
  const bar = document.createElement("div"); bar.className = "mw-bar";
  bar.innerHTML = '<button type="button" class="mw-grip" aria-label="Move panel: drag, or use the arrow keys" title="Drag to move (arrow keys work too)">⠿</button><button type="button" class="mw-fold" aria-label="Fold or unfold panel" title="Fold or unfold">▾</button>';
  p.prepend(bar);
  const grip = bar.firstChild;
  grip.addEventListener("pointerdown", (e) => { if (e.button) return; e.preventDefault(); grip.setPointerCapture(e.pointerId); drag = p; p.classList.add("mw-lift"); document.body.classList.add("mw-dragging"); });
  grip.addEventListener("pointermove", (e) => {
    if (drag !== p) return;
    if (e.clientY < 80) scrollBy(0, -18); else if (innerHeight - e.clientY < 80) scrollBy(0, 18);
    const z = document.elementFromPoint(e.clientX, e.clientY)?.closest(".mw-zone"); if (!z) return;
    const next = [...z.children].filter((c) => c.matches(TOP) && c !== p).find((c) => { const r = c.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; });
    z.insertBefore(mark, next || null);
  });
  grip.addEventListener("pointerup", () => { if (drag !== p) return; if (mark.parentNode) mark.replaceWith(p); endDrag(); bars(); save(); });
  grip.addEventListener("pointercancel", endDrag);
  grip.addEventListener("keydown", (e) => {
    if (!e.key.startsWith("Arrow")) return; e.preventDefault();
    const z = p.parentElement, sib = [...z.children].filter((c) => c.matches(TOP)), i = sib.indexOf(p), k = e.key;
    if (k === "ArrowUp" && i > 0) z.insertBefore(p, sib[i - 1]); else if (k === "ArrowDown" && i < sib.length - 1) sib[i + 1].after(p);
    else if (k === "ArrowLeft" && z === br) bl.append(p); else if (k === "ArrowRight" && z === bl) br.append(p);
    else if (k === "ArrowUp" && i === 0 && z !== top) top.append(p); else if (k === "ArrowDown" && i === sib.length - 1 && z === top) bl.prepend(p);
    bars(); grip.focus(); save();
  });
  bar.lastChild.addEventListener("click", () => { setC(p, !p.classList.contains("mw-c")); save(); });
});

// Corner grip on every card and panel: width and height together. In a row, the next card gives or takes the width.
const rowOf = (el) => rows.find((g) => g === el.parentElement);
const kids = (g) => [...g.children].filter((n) => items.includes(n));
const norm = (g) => { const w = kids(g).map((n) => n.getBoundingClientRect().width), t = w.reduce((a, b) => a + b, 0); return w.map((x) => x / t); };
function sizeTo(el, w, h, R0, w0) {
  if (h != null) { h = Math.max(60, Math.round(h)); if (el.matches(TOP)) resizeSinglePanelWithNeighbour(el, Math.max(120, h)); else setI(el, h); }
  if (w == null || Math.abs(w - w0) < 2) return;
  const g = rowOf(el); if (!g) return setI(el, undefined, Math.max(120, Math.round(w)));
  const sib = kids(g), k = sib.indexOf(el), j = k < sib.length - 1 ? k + 1 : k - 1; if (j < 0) return;
  const d = Math.max(0.12 - R0[k], Math.min(R0[j] - 0.12, (w - w0) / g.clientWidth)), R = [...R0]; R[k] += d; R[j] -= d;
  setG(g, R.map((x) => +x.toFixed(4)));
}
items.forEach((el) => {
  const c = document.createElement("div"); c.className = "mw-corner"; c.tabIndex = 0; c.title = "Drag to resize this card, double-click to reset";
  c.setAttribute("role", "separator"); c.setAttribute("aria-label", "Resize this card"); el.classList.add("mw-item"); el.append(c);
  c.addEventListener("pointerdown", (e) => {
    e.preventDefault(); e.stopPropagation(); c.setPointerCapture(e.pointerId); document.body.classList.add("mw-sizing");
    const x0 = e.clientX, y0 = e.clientY, r = el.getBoundingClientRect(), g = rowOf(el), R0 = g && norm(g);
    c.onpointermove = (ev) => sizeTo(el, r.width + ev.clientX - x0, r.height + ev.clientY - y0, R0, r.width);
    c.onpointerup = () => { c.onpointermove = c.onpointerup = null; document.body.classList.remove("mw-sizing"); save(); };
  });
  c.addEventListener("keydown", (e) => {
    const m = { ArrowRight: [24, 0], ArrowLeft: [-24, 0], ArrowDown: [0, 24], ArrowUp: [0, -24] }[e.key]; if (!m) return; e.preventDefault();
    const r = el.getBoundingClientRect(), g = rowOf(el); sizeTo(el, r.width + m[0], r.height + m[1], g && norm(g), r.width); save();
  });
  c.addEventListener("dblclick", () => { if (el.matches(TOP)) setH(el, 0); else setI(el, 0); setI(el, undefined, 0); const g = rowOf(el); if (g) setG(g, null); save(); });
});

// Column divider between the left and right stacks.
const split = Object.assign(document.createElement("div"), { className: "mw-split", tabIndex: 0, title: "Drag to make the columns wider or narrower, double-click to reset" });
split.setAttribute("role", "separator"); split.setAttribute("aria-orientation", "vertical"); split.setAttribute("aria-label", "Resize the two columns"); bl.after(split);
split.addEventListener("pointerdown", (e) => {
  e.preventDefault(); split.setPointerCapture(e.pointerId);
  split.onpointermove = (ev) => { const b = board.getBoundingClientRect(); setR((ev.clientX - b.left) / b.width); };
  split.onpointerup = () => { split.onpointermove = split.onpointerup = null; save(); };
});
split.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; e.preventDefault();
  setR((S.r ?? 1.7 / 2.7) + (e.key === "ArrowRight" ? 0.03 : -0.03)); save();
});
split.addEventListener("dblclick", () => { setR(null); save(); });

// Reset button, then restore this screen size's saved layout. Crossing a size class (rotating a phone, resizing a window) switches layouts.
const rb = Object.assign(document.createElement("button"), { type: "button", textContent: "Reset layout", title: "Put every panel and card back where it started" });
rb.addEventListener("click", () => { try { localStorage.removeItem("mw-layout-" + cur); } catch {} apply({ z: DEF }); });
document.querySelector(".tog")?.append(rb);
apply(load() || { z: DEF });
let tm; addEventListener("resize", () => { clearTimeout(tm); tm = setTimeout(() => { const c = cls(); if (c === cur) return; cur = c; apply(load() || { z: DEF }); }, 250); });
