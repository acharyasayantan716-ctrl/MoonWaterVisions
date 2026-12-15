// Extra panels under the assistant: a keyless site search and an "agent-ready" endpoint checker. Same-origin only; nothing is sent anywhere.
export function searchContent(data, q) {
  const words = String(q || "").toLowerCase().split(/[^\p{L}\p{N}:]+/u).filter((w) => w.length > 1);
  if (!words.length) return [];
  const items = [];
  for (const p of data.pages || []) items.push({ kind: "page", title: p.title, text: p.text, url: p.url, hay: (p.title + " " + p.text).toLowerCase(), tw: p.title.toLowerCase() });
  for (const r of (data.records && data.records.releases) || []) {
    const text = [r.kind, r.theme && "theme " + r.theme, (r.formats || []).join(" "), (r.features || []).join(" "), r.note].filter(Boolean).join(". ");
    items.push({ kind: "release", id: r.id, title: r.name, text, url: r.url, watch: r.watch, hay: (r.name + " " + text).toLowerCase(), tw: r.name.toLowerCase() });
  }
  return items.map((it) => {
    let s = 0; for (const w of words) { if (it.hay.includes(w)) s += 1 + (it.tw.includes(w) ? 2 : 0); }
    if (s && it.kind === "release") s += 0.5;   // a specific release beats a general page on a tie
    return { it, s };
  }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 4).map((x) => x.it);
}

if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  const out = $("xs-out"), inp = $("xs-q");
  let data = null;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  fetch("site-content.json").then((r) => r.json()).then((d) => { data = d; if (inp.value) run(); }).catch(() => { out.textContent = "The site data could not be loaded."; });
  function spotlight(id) {
    const card = $("rel-" + id); if (!card) return;
    document.querySelectorAll(".release.spot").forEach((e) => e.classList.remove("spot"));
    card.classList.add("spot"); card.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  }
  function run() {
    out.replaceChildren(); if (!data) return;
    const q = inp.value.trim(); if (!q) { out.append(el("p", "xs-hint", "Try a word like grunge, 9:16, karaoke or Potro Barta.")); return; }
    const res = searchContent(data, q);
    if (!res.length) { out.append(el("p", "xs-hint", "Nothing on this site matches that. The assistant also says so when it doesn’t know.")); return; }
    for (const r of res) {
      const c = el("div", "xs-r"); c.append(el("b", "", r.title), el("p", "", r.text.length > 170 ? r.text.slice(0, 167) + "…" : r.text));
      const row = el("div", "xs-act");
      if (r.kind === "release") {
        const b = el("button", "try", "Show card"); b.type = "button"; b.addEventListener("click", () => spotlight(r.id)); row.append(b);
        if (r.watch) { const a = el("a", "try", "Watch"); a.href = r.watch; a.target = "_blank"; a.rel = "noopener"; row.append(a); }
      } else { const a = el("a", "try", "Go to section"); a.href = r.url; row.append(a); }
      c.append(row); out.append(c);
    }
  }
  inp.addEventListener("input", run);
  document.querySelectorAll("[data-xs]").forEach((b) => b.addEventListener("click", () => { inp.value = b.dataset.xs; run(); }));
  run();

  // Agent-ready endpoints: check that each public file answers, and let a visitor copy its URL or a ready-made prompt for their own agent.
  const base = location.href.replace(/[#?].*$/, "").replace(/[^/]*$/, "");
  const files = [["Agent manifest", "agent-manifest.json"], ["Agent network", "moonwater_visions.network.json"], ["Network list", "links.json"], ["Site data", "site-content.json"]];
  const list = $("xa-list");
  files.forEach(([label, path]) => {
    const row = el("div", "xa-row"), dot = el("i", "xa-dot"), name = el("span", "xa-n", label), u = el("code", "", path), b = el("button", "try", "Copy URL");
    dot.title = "Checking…"; b.type = "button";
    b.addEventListener("click", () => navigator.clipboard.writeText(base + path).then(() => { b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy URL"), 1400); }).catch(() => {}));
    row.append(dot, name, u, b); list.append(row);
    fetch(path, { cache: "no-store" }).then((r) => { dot.classList.add(r.ok ? "ok" : "bad"); dot.title = r.ok ? "Reachable" : "Not reachable (" + r.status + ")"; }).catch(() => { dot.classList.add("bad"); dot.title = "Not reachable"; });
  });
  $("xa-prompt").addEventListener("click", (e) => {
    const t = "Read " + base + "agent-manifest.json and use the moonwater_visions network to answer questions about the Liberated Vibes Moonwatervisions songs, videos and custom Bengali song gifts. It is read-only and cannot submit forms.";
    navigator.clipboard.writeText(t).then(() => { e.target.textContent = "Prompt copied"; setTimeout(() => (e.target.textContent = "Copy a prompt for your agent"), 1600); }).catch(() => {});
  });
}
