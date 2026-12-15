// Dockable layout, Photoshop style: drag a panel by its grip, pull the dividers to resize, fold panels, reset. Saved in this browser only.
const KEY = "mw-layout", TOP = "section.panel[id]";
const board = document.querySelector(".board"), bl = board.querySelector(".bl"), br = board.querySelector(".br"), about = document.getElementById("about");
const top = Object.assign(document.createElement("div"), { className: "mw-zone" }); about.before(top); top.append(about);
const zones = { top, bl, br }; Object.entries(zones).forEach(([k, z]) => { z.classList.add("mw-zone"); z.dataset.z = k; });
const panels = [...document.querySelectorAll(TOP)];
const ids = (z) => [...z.children].filter((c) => c.matches(TOP)).map((c) => c.id);
const DEF = { top: ids(top), bl: ids(bl), br: ids(br) };
const S = { r: null, h: {}, c: [] };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ z: { top: ids(top), bl: ids(bl), br: ids(br) }, ...S })); } catch {} };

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
function apply(L) {
  for (const k of Object.keys(zones)) for (const id of (L.z && L.z[k]) || []) { const el = document.getElementById(id); if (el && el.matches(TOP)) zones[k].append(el); }
  const h = { ...(L.h || {}) }; S.h = {}; setR(L.r == null ? null : L.r);
  panels.forEach((p) => { setH(p, h[p.id] || 0); setC(p, (L.c || []).includes(p.id)); });
}

// Reordering: drag the grip, or focus it and use the arrow keys.
const mark = Object.assign(document.createElement("div"), { className: "mw-drop" });
let drag = null;
const endDrag = () => { mark.remove(); if (drag) drag.classList.remove("mw-lift"); drag = null; document.body.classList.remove("mw-dragging"); };
panels.forEach((p) => {
  const bar = document.createElement("div"); bar.className = "mw-bar";
  bar.innerHTML = '<button type="button" class="mw-grip" aria-label="Move panel: drag, or use the arrow keys" title="Drag to move (arrow keys work too)">⠿</button><button type="button" class="mw-fold" aria-label="Fold or unfold panel" title="Fold or unfold">▾</button>';
  const rs = document.createElement("div"); rs.className = "mw-rs"; rs.title = "Drag to resize, double-click to reset"; rs.setAttribute("role", "separator"); rs.setAttribute("aria-label", "Resize panel height");
  p.prepend(bar); p.append(rs);
  const grip = bar.firstChild;
  grip.addEventListener("pointerdown", (e) => { if (e.button) return; e.preventDefault(); grip.setPointerCapture(e.pointerId); drag = p; p.classList.add("mw-lift"); document.body.classList.add("mw-dragging"); });
  grip.addEventListener("pointermove", (e) => {
    if (drag !== p) return;
    if (e.clientY < 80) scrollBy(0, -18); else if (innerHeight - e.clientY < 80) scrollBy(0, 18);
    const z = document.elementFromPoint(e.clientX, e.clientY)?.closest(".mw-zone"); if (!z) return;
    const next = [...z.children].filter((c) => c.matches(TOP) && c !== p).find((c) => { const r = c.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; });
    z.insertBefore(mark, next || null);
  });
  grip.addEventListener("pointerup", () => { if (drag !== p) return; if (mark.parentNode) mark.replaceWith(p); endDrag(); save(); });
  grip.addEventListener("pointercancel", endDrag);
  grip.addEventListener("keydown", (e) => {
    if (!e.key.startsWith("Arrow")) return; e.preventDefault();
    const z = p.parentElement, sib = [...z.children].filter((c) => c.matches(TOP)), i = sib.indexOf(p), k = e.key;
    if (k === "ArrowUp" && i > 0) z.insertBefore(p, sib[i - 1]); else if (k === "ArrowDown" && i < sib.length - 1) sib[i + 1].after(p);
    else if (k === "ArrowLeft" && z === br) bl.append(p); else if (k === "ArrowRight" && z === bl) br.append(p);
    else if (k === "ArrowUp" && i === 0 && z !== top) top.append(p); else if (k === "ArrowDown" && i === sib.length - 1 && z === top) bl.prepend(p);
    grip.focus(); save();
  });
  bar.lastChild.addEventListener("click", () => { setC(p, !p.classList.contains("mw-c")); save(); });
  rs.addEventListener("pointerdown", (e) => {
    e.preventDefault(); rs.setPointerCapture(e.pointerId);
    const y0 = e.clientY, h0 = p.getBoundingClientRect().height;
    rs.onpointermove = (ev) => setH(p, Math.max(120, Math.round(h0 + ev.clientY - y0)));
    rs.onpointerup = () => { rs.onpointermove = rs.onpointerup = null; save(); };
  });
  rs.addEventListener("dblclick", () => { setH(p, 0); save(); });
});

// Column divider between the left and right stacks.
const split = Object.assign(document.createElement("div"), { className: "mw-split", tabIndex: 0, title: "Drag to resize the columns, double-click to reset" });
split.setAttribute("role", "separator"); split.setAttribute("aria-orientation", "vertical"); split.setAttribute("aria-label", "Resize the two columns"); bl.after(split);
split.addEventListener("pointerdown", (e) => {
  e.preventDefault(); split.setPointerCapture(e.pointerId);
  split.onpointermove = (ev) => { const b = board.getBoundingClientRect(); setR((ev.clientX - b.left) / b.width); };
  split.onpointerup = () => { split.onpointermove = split.onpointerup = null; save(); };
});
split.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; e.preventDefault();
  const cur = S.r ?? 1.7 / 2.7; setR(cur + (e.key === "ArrowRight" ? 0.03 : -0.03)); save();
});
split.addEventListener("dblclick", () => { setR(null); save(); });

// Reset button in the top bar, then restore the saved layout.
const rb = Object.assign(document.createElement("button"), { type: "button", textContent: "Reset layout", title: "Put every panel back where it started" });
rb.addEventListener("click", () => { try { localStorage.removeItem(KEY); } catch {} apply({ z: DEF }); });
document.querySelector(".tog")?.append(rb);
let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
apply(saved || { z: DEF });
