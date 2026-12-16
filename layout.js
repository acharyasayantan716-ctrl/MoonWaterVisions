// Dockable layout, Photoshop style. Panels: drag the grip to move, pull the bars and the column divider to resize, fold, reset.
// Cards and sub-sections: a corner grip on each resizes it in both directions; neighbours in a row trade width so the row stays tidy.
// A panel or card that is given a height also makes its contents use it: lists and panes stretch, and covers, screens, text areas and lists grow to fill it. Text size never changes.
// Saved per screen size (phone, tablet, desktop) in this browser only.
const TOP = "section.panel[id]", ROWS = [".feat", ".brief-grid", ".assistant-panels"];
// The chat and agents panes are filled in by the runtime, so each is wrapped in a pane that layout can size and move.
document.querySelectorAll(".assistant-panels>[data-ns-slot]").forEach((s) => { const w = Object.assign(document.createElement("div"), { className: "mw-pane" }); s.before(w); w.append(s); });
// New kinds of item are always listed last, so layouts saved earlier keep their numbering.
const OLD = TOP + ", .feat>.f, .cards>.release, .devs>.dev, .brief-grid>div", NEW = ".assistant-panels>.mw-pane, header.hero";
const cls = () => (innerWidth <= 760 ? "phone" : innerWidth <= 1100 ? "tablet" : "desktop");
let cur = cls();
const board = document.querySelector(".board"), bl = board.querySelector(".bl"), br = board.querySelector(".br"), about = document.getElementById("about");
const top = Object.assign(document.createElement("div"), { className: "mw-zone" }); about.before(top); top.append(about);
const zones = { top, bl, br }; Object.entries(zones).forEach(([k, z]) => { z.classList.add("mw-zone"); z.dataset.z = k; });
const panels = [...document.querySelectorAll(TOP)], items = [...document.querySelectorAll(OLD), ...document.querySelectorAll(NEW)], rows = ROWS.map((s) => document.querySelector(s)).filter(Boolean);
const ids = (z) => [...z.children].filter((c) => c.matches(TOP)).map((c) => c.id);
const DEF = { top: ids(top), bl: ids(bl), br: ids(br) };
const S = { r: null, h: {}, c: [], i: {}, g: {}, o: {}, rh: {} };
const isTop = (n) => n.matches(TOP), isReleaseRow = (n) => n.matches("#releases .release"), movable = (n) => items.includes(n) && !isTop(n) && !n.matches(".ticket") && !isReleaseRow(n);
const hosts = [...new Set(items.filter((n) => !isTop(n)).map((n) => n.parentElement))];
const DEFO = hosts.map((h) => [...h.children].filter((n) => items.includes(n)));
// Put a container's cards in a given order without touching anything else inside it.
function place(h, order) {
  const cur = [...h.children].filter((n) => items.includes(n));
  if (order.length !== cur.length || !order.every((n) => cur.includes(n))) return;
  const marks = cur.map((n) => { const m = document.createComment(""); n.before(m); return m; });
  order.forEach((n, i) => marks[i].replaceWith(n));
}
function setO(h) { const k = hosts.indexOf(h), cur = [...h.children].filter((n) => items.includes(n)); if (cur.every((n, i) => n === DEFO[k][i])) delete S.o[k]; else S.o[k] = cur.map((n) => items.indexOf(n)); }
const save = () => { try { localStorage.setItem("mw-layout2-" + cur, JSON.stringify({ z: { top: ids(top), bl: ids(bl), br: ids(br) }, ...S })); } catch {} };
const load = () => { try { return JSON.parse(localStorage.getItem("mw-layout2-" + cur) || (cur === "desktop" && localStorage.getItem("mw-layout")) || "null"); } catch { return null; } };

// Fit: every card that has been given a size scales its contents so they fill it. Queued so a drag costs one pass per frame.
let fq = 0; const queueFit = () => { if (!fq) fq = requestAnimationFrame(() => { fq = 0; refit(); }); };
function setR(r) {
  S.r = r == null ? null : Math.min(0.76, Math.max(0.24, r));
  if (S.r == null) { board.style.removeProperty("--c1"); board.style.removeProperty("--c2"); queueFit(); return; }
  board.style.setProperty("--c1", S.r + "fr"); board.style.setProperty("--c2", 1 - S.r + "fr"); queueFit();
}
function setH(p, h) { if (h) h = Math.max(160, Math.min(Math.round(innerHeight * 0.88), h)); if (h) S.h[p.id] = h; else delete S.h[p.id]; p.style.height = h ? h + "px" : ""; p.classList.toggle("mw-fixed", !!h); queueFit(); }
function setC(p, on) {
  S.c = S.c.filter((x) => x !== p.id); if (on) S.c.push(p.id); p.classList.toggle("mw-c", on);
  const b = p.querySelector(".mw-fold"); b.textContent = on ? "▸" : "▾"; b.setAttribute("aria-expanded", String(!on)); queueFit();
}
// Height of a card in a row belongs to the whole row, so the neighbours stretch to it and nothing is left blank beside it.
function setRH(g, h) { const k = rows.indexOf(g); if (h) S.rh[k] = h; else delete S.rh[k]; g.style.setProperty("--rh", h ? h + "px" : ""); g.classList.toggle("mw-rowfix", !!h); queueFit(); }
function setI(el, h, w) {                       // size of a card: undefined leaves that side alone, 0 clears it
  const k = items.indexOf(el), o = (S.i[k] = { ...S.i[k] }), g = rowOf(el);
  if (h !== undefined && g) setRH(g, h);
  else if (h !== undefined) { o.h = h || undefined; el.style.height = h ? h + "px" : ""; el.classList.toggle("mw-ifix", !!h); }
  // Release rows always inherit the full width of #releases. Their corner
  // grip may adjust height, but must never create a narrow floating card.
  if (w !== undefined && el.closest("#releases")) {
    delete o.w;
    el.style.removeProperty("width");
    el.style.removeProperty("max-width");
  } else if (w !== undefined) {
    o.w = w || undefined;
    el.style.width = w ? w + "px" : "";
    el.style.maxWidth = w ? "100%" : "";
  }
  if (!o.h && !o.w) delete S.i[k];
  queueFit();
}
function setG(g, R) { const k = rows.indexOf(g); if (R) S.g[k] = R; else delete S.g[k]; g.style.setProperty("--cols", R ? R.map((x) => `minmax(0,${x}fr)`).join(" ") : ""); g.classList.toggle("mw-row", !!R); queueFit(); }
function apply(L) {
  items.forEach((el) => { el.style.height = el.style.width = el.style.maxWidth = ""; el.classList.remove("mw-ifix", "mw-fixed"); });
  rows.forEach((g) => { g.style.removeProperty("--cols"); g.style.removeProperty("--rh"); g.classList.remove("mw-row", "mw-rowfix"); });
  S.i = {}; S.g = {}; S.h = {}; S.o = {}; S.rh = {};
  hosts.forEach((h, k) => { const o = (L.o || {})[k], want = o ? o.map((i) => items[i]) : DEFO[k]; place(h, want); if (o) S.o[k] = o; });
  for (const k of Object.keys(zones)) for (const id of (L.z && L.z[k]) || []) { const el = document.getElementById(id); if (el && el.matches(TOP)) zones[k].append(el); }
  setR(L.r == null ? null : L.r);
  panels.forEach((p) => { setH(p, (L.h || {})[p.id] || 0); setC(p, (L.c || []).includes(p.id)); });
  for (const [k, o] of Object.entries(L.i || {})) if (items[k]) setI(items[k], o.h, o.w);
  for (const [k, R] of Object.entries(L.g || {})) if (rows[k]) setG(rows[k], R);
  for (const [k, h] of Object.entries(L.rh || {})) if (rows[k]) setRH(rows[k], h);
  bars(); refit();
}

// A divider bar sits under every panel: drag it (or use Up/Down when focused) to make that panel taller or shorter.
function bars() {
  document.querySelectorAll(".mw-hs").forEach((x) => x.remove());
  panels.forEach((p) => {
    const b = Object.assign(document.createElement("div"), { className: "mw-hs", tabIndex: 0, title: "Drag to make this panel taller or shorter, double-click to reset" });
    b.setAttribute("role", "separator"); b.setAttribute("aria-orientation", "horizontal"); b.setAttribute("aria-label", "Resize panel height"); p.after(b);
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault(); b.setPointerCapture(e.pointerId); document.body.classList.add("mw-sizing");
      const y0 = e.clientY, h0 = p.getBoundingClientRect().height;
      b.onpointermove = (ev) => setH(p, Math.max(120, Math.round(h0 + ev.clientY - y0)));
      b.onpointerup = b.onpointercancel = () => { b.onpointermove = b.onpointerup = b.onpointercancel = null; document.body.classList.remove("mw-sizing"); save(); };
    });
    b.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return; e.preventDefault();
      setH(p, Math.max(120, Math.round(p.getBoundingClientRect().height + (e.key === "ArrowDown" ? 30 : -30)))); save();
    });
    b.addEventListener("dblclick", () => { setH(p, 0); save(); });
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

// Move handle on every card: drag it onto another card in the same group to swap places, or use the arrow keys when it has focus.
items.filter((el) => movable(el) && !el.closest("#releases")).forEach((el) => {
  const host = el.parentElement; if ([...host.children].filter(movable).length < 2) return;
  const g = Object.assign(document.createElement("button"), { type: "button", className: "mw-ig", textContent: "⠿", title: "Drag to move this card (arrow keys work too)" });
  g.setAttribute("aria-label", "Move this card: drag, or use the arrow keys"); el.append(g);
  let tgt = null, after = false; const clear = () => { document.querySelectorAll(".mw-b,.mw-a").forEach((n) => n.classList.remove("mw-b", "mw-a")); };
  g.addEventListener("pointerdown", (e) => { if (e.button) return; e.preventDefault(); e.stopPropagation(); g.setPointerCapture(e.pointerId); el.classList.add("mw-lift"); document.body.classList.add("mw-dragging2"); });
  g.addEventListener("pointermove", (e) => {
    if (!el.classList.contains("mw-lift")) return; clear(); tgt = null;
    const t = document.elementsFromPoint(e.clientX, e.clientY).find((n) => n !== el && n.parentElement === host && movable(n)); if (!t) return;
    const r = t.getBoundingClientRect(), a = el.getBoundingClientRect(), side = Math.abs(r.top - a.top) < r.height / 2;
    after = side ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2; tgt = t; t.classList.add(after ? "mw-a" : "mw-b");
  });
  const end = (drop) => { el.classList.remove("mw-lift"); document.body.classList.remove("mw-dragging2"); clear();
    if (drop && tgt) { const cur = [...host.children].filter((n) => items.includes(n)).filter((n) => n !== el); cur.splice(cur.indexOf(tgt) + (after ? 1 : 0), 0, el); place(host, cur); setO(host); save(); } tgt = null; };
  g.addEventListener("pointerup", () => end(true)); g.addEventListener("pointercancel", () => end(false));
  g.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!d) return; e.preventDefault();
    const cur = [...host.children].filter((n) => items.includes(n)), mv = cur.filter(movable), j = mv.indexOf(el) + d; if (j < 0 || j >= mv.length) return;
    const a = cur.indexOf(el), b = cur.indexOf(mv[j]); [cur[a], cur[b]] = [cur[b], cur[a]]; place(host, cur); setO(host); save(); g.focus();
  });
});

// Corner grip on every card and panel: width and height together. In a row, the next card gives or takes the width.
const rowOf = (el) => rows.find((g) => g === el.parentElement);
const kids = (g) => [...g.children].filter((n) => items.includes(n));
const norm = (g) => { const w = kids(g).map((n) => n.getBoundingClientRect().width), t = w.reduce((a, b) => a + b, 0); return w.map((x) => x / t); };
const panelOf = (el) => el.closest("section.panel.mw-fixed");
function sizeTo(el, w, h, R0, w0, ph, h0) {
  if (el.closest("#releases")) return; // release rows size only with their parent panel
  if (h != null) {
    h = Math.max(110, Math.round(h)); const p = panelOf(el);
    if (el.matches(TOP)) setH(el, h);
    else if (p && ph != null) setH(p, Math.max(120, Math.round(ph + h - h0)));   // cards fill a panel that has a height, so their height is the panel's
    else setI(el, h);
  }
  // A release card is a list row, not a free-standing tile. Its width is
  // controlled exclusively by the resizable parent panel.
  if (el.closest("#releases") || w == null || Math.abs(w - w0) < 2) return;
  const g = rowOf(el); if (!g) return setI(el, undefined, Math.max(120, Math.round(w)));
  const sib = kids(g), k = sib.indexOf(el), j = k < sib.length - 1 ? k + 1 : k - 1; if (j < 0) return;
  const d = Math.max(0.12 - R0[k], Math.min(R0[j] - 0.12, (w - w0) / g.clientWidth)), R = [...R0]; R[k] += d; R[j] -= d;
  setG(g, R.map((x) => +x.toFixed(4)));
}
items.filter((el) => !el.closest("#releases")).forEach((el) => {
  const c = document.createElement("div"); c.className = "mw-corner"; c.tabIndex = 0; c.title = "Drag to resize this card, double-click to reset";
  c.setAttribute("role", "separator"); c.setAttribute("aria-label", "Resize this card"); el.classList.add("mw-item"); el.append(c);
  c.addEventListener("pointerdown", (e) => {
    e.preventDefault(); e.stopPropagation(); c.setPointerCapture(e.pointerId); document.body.classList.add("mw-sizing");
    const x0 = e.clientX, y0 = e.clientY, r = el.getBoundingClientRect(), g = rowOf(el), R0 = g && norm(g), pp = panelOf(el), ph = pp && pp.getBoundingClientRect().height;
    c.onpointermove = (ev) => sizeTo(el, r.width + ev.clientX - x0, r.height + ev.clientY - y0, R0, r.width, ph, r.height);
    c.onpointerup = c.onpointercancel = () => { c.onpointermove = c.onpointerup = c.onpointercancel = null; document.body.classList.remove("mw-sizing"); save(); };
  });
  c.addEventListener("keydown", (e) => {
    const m = { ArrowRight: [24, 0], ArrowLeft: [-24, 0], ArrowDown: [0, 24], ArrowUp: [0, -24] }[e.key]; if (!m) return; e.preventDefault();
    const r = el.getBoundingClientRect(), g = rowOf(el), pp = panelOf(el); sizeTo(el, r.width + m[0], r.height + m[1], g && norm(g), r.width, pp && pp.getBoundingClientRect().height, r.height); save();
  });
  c.addEventListener("dblclick", () => { if (el.matches(TOP)) setH(el, 0); else setI(el, 0); setI(el, undefined, 0); const g = rowOf(el); if (g) setG(g, null); save(); });
});

// Fill. Fonts never change size. A card that has been given a size is marked (mw-forced) and its contents stretch to it in CSS.
const forced = (el) => el.classList.contains("mw-ifix") || !!panelOf(el) || !!rowOf(el)?.classList.contains("mw-rowfix");
function refit() { for (const el of items) if (!isTop(el)) el.classList.toggle("mw-forced", forced(el)); }
// Anything that changes a panel's size (a column drag, a panel moving, the window) refits.
if (window.ResizeObserver) {
  // Observe the full layout tree, not just the outer panels. A card can be resized
  // by its parent, by a grid-track change, or by its own handle; all descendants
  // are refitted on the same rendering cycle without waiting for a window resize.
  const ro = new ResizeObserver(() => { refit(); queueFit(); });
  [board, ...panels, ...items, ...rows, ...document.querySelectorAll('.cards,.feat,.devs,.brief-grid,.assistant-panels,.mw-pane')]
    .filter(Boolean).forEach((el) => ro.observe(el));
}
// Content that arrives later (web fonts, covers, search results, the chat) refits too. Only added or removed nodes and text count, so the scaling itself never re-triggers it.
document.fonts?.ready.then(queueFit); addEventListener("load", queueFit);
new MutationObserver(queueFit).observe(document.querySelector("main"), { childList: true, subtree: true, characterData: true });

// Column divider between the left and right stacks.
const split = Object.assign(document.createElement("div"), { className: "mw-split", tabIndex: 0, title: "Drag to make the columns wider or narrower, double-click to reset" });
split.setAttribute("role", "separator"); split.setAttribute("aria-orientation", "vertical"); split.setAttribute("aria-label", "Resize the two columns"); bl.after(split);
split.addEventListener("pointerdown", (e) => {
  e.preventDefault(); split.setPointerCapture(e.pointerId); document.body.classList.add("mw-colsizing", "mw-sizing");
  split.onpointermove = (ev) => { const b = board.getBoundingClientRect(); setR((ev.clientX - b.left) / Math.max(1, b.width - 12)); };
  split.onpointerup = split.onpointercancel = () => { split.onpointermove = split.onpointerup = split.onpointercancel = null; document.body.classList.remove("mw-colsizing", "mw-sizing"); save(); };
});
split.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; e.preventDefault();
  setR((S.r ?? 1.7 / 2.7) + (e.key === "ArrowRight" ? 0.03 : -0.03)); save();
});
split.addEventListener("dblclick", () => { setR(null); save(); });

// Reset button, then restore this screen size's saved layout. Crossing a size class (rotating a phone, resizing a window) switches layouts.
const rb = Object.assign(document.createElement("button"), { type: "button", textContent: "Reset layout", title: "Put every panel and card back where it started" });
rb.addEventListener("click", () => { try { ["desktop", "tablet", "phone"].forEach((k) => localStorage.removeItem("mw-layout2-" + k)); localStorage.removeItem("mw-layout"); } catch {} apply({ z: DEF }); });
document.querySelector(".tog")?.append(rb);
apply(load() || { z: DEF });
let tm; addEventListener("resize", () => {
  // Keep the saved phone/tablet/desktop profile switch, but refit immediately
  // while the viewport is moving so intermediate widths never leave stale gaps.
  refit(); queueFit(); clearTimeout(tm);
  tm = setTimeout(() => { const c = cls(); if (c === cur) return; cur = c; apply(load() || { z: DEF }); }, 120);
});
