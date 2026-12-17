// Vibe matcher: pick a mood and how you'll watch, get a song, and the page's scene changes to match.
// Keyless and local: it only changes the mood, spotlights a card, or fills the brief. It never sends anything.
// To change a pairing, edit the two tables below. Facts about each song come from site-content.json, not from here.
export const MOODS = {
  ember: { label: "Ember", song: "oshikaar", brief: "grunge" },
  moonlit: { label: "Moonlit", song: "niraala", brief: "soul" },
  psychedelic: { label: "Psychedelic", song: "california-kokhe", brief: "psychedelic" },
  gold: { label: "Gold", song: "dhon", brief: "alternative" },
};
// How you will watch can pick a different song, because only some releases come in those shapes.
export const WAYS = {
  screen: { label: "Big screen", song: "california-kokhe", why: "It is delivered in 16:9." },
  feed: { label: "Feed", song: "california-kokhe", why: "It is delivered in 1:1." },
  phone: { label: "Phone", song: "california-kokhe", why: "It is delivered in 9:16." },
  sing: { label: "Sing along", song: "krishno-pokhho", why: "It has a 60-second karaoke reel." },
};

export function pick(mood, way) {
  const m = MOODS[mood], w = WAYS[way];
  if (!m && !w) return null;
  return { mood: m ? mood : null, song: (w || m).song, why: w ? w.why : "", brief: m ? m.brief : null };
}

// Short labels for the shelf tiles: which mood or viewing shape brings a release up. Built from the two tables above and the site data.
export function tagsFor(song, rec) {
  const m = Object.values(MOODS).filter((x) => x.song === song).map((x) => x.label);
  const w = Object.values(WAYS).filter((x) => x.song === song).map((x) => x.label);
  const f = (rec && rec.formats) || [];
  return [...m, ...(w.length > 1 ? [(f.length || w.length) + " shapes"] : w)];
}

// Whole days from `now` to 25 December of the current year (0 on the day itself, null once it has passed).
export function daysToChristmas(now = new Date()) {
  const a = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()), b = Date.UTC(now.getFullYear(), 11, 25);
  const d = Math.round((b - a) / 86400000);
  return d < 0 ? null : d;
}
export function christmasLine(now = new Date()) {
  const d = daysToChristmas(now);
  if (d === null) return "Christmas 2026 campaign: custom Bengali songs are free while it runs.";
  if (d === 0) return "It is Christmas Day. The free custom Bengali song campaign is on.";
  return d + (d === 1 ? " day" : " days") + " to Christmas. Custom Bengali songs are free in the Christmas 2026 campaign.";
}

if (typeof document !== "undefined" && document.getElementById("vibe")) {
  const $ = (id) => document.getElementById(id);
  const out = $("vibe-out"), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let mood = null, way = null, data = null;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  fetch("site-content.json").then((r) => r.json()).then((d) => { data = d; render(); }).catch(() => {});
  $("vibe-xmas").textContent = christmasLine();

  function spotlight(id) {
    const card = $("rel-" + id); if (!card) return;
    document.querySelectorAll(".release.spot").forEach((e) => e.classList.remove("spot"));
    card.classList.add("spot"); card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  }
  const cover = (id) => { const c = document.querySelector("#rel-" + id + " .cover"); if (!c) return {}; const s = getComputedStyle(c); return { c1: s.getPropertyValue("--c1").trim(), c2: s.getPropertyValue("--c2").trim() }; };
  const paint = (node, id) => { const c = cover(id); if (c.c1) node.style.setProperty("--c1", c.c1); if (c.c2) node.style.setProperty("--c2", c.c2); };
  const releases = () => (data && data.records && data.records.releases) || [];
  function followStudio(r) {   // keep the share-card studio on the same release and mood, without moving the page
    const rs = $("card-release"), st = $("card-style");
    if (rs && r.song && rs.value !== r.song) { rs.value = r.song; rs.dispatchEvent(new Event("input", { bubbles: true })); }
    if (st && r.mood && st.value !== r.mood) { st.value = r.mood; st.dispatchEvent(new Event("input", { bubbles: true })); }
  }
  function toStudio(r) {   // "Make a share card": same hand-over, then scroll to the studio
    followStudio(r);
    $("cardstudio")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }
  function render() {
    out.replaceChildren();
    const dflt = !pick(mood, way);
    const r = dflt ? { song: "oshikaar", why: "", brief: "grunge", mood: null, start: true } : pick(mood, way);
    const rec = releases().find((x) => x.id === r.song);
    const name = rec ? rec.name : r.song, card = el("div", "xs-r vibe-match");
    paint(card, r.song);
    card.append(el("small", "vibe-k", r.start ? "NOT SURE? START HERE" : "YOUR MATCH"), el("b", "", name));
    const facts = (rec && rec.note) || r.why;   // the site data already says it; the pairing note is only a fallback
    if (facts) card.append(el("p", "", facts));
    const row = el("div", "xs-act");
    const show = el("button", "try", "Show card"); show.type = "button"; show.addEventListener("click", () => spotlight(r.song)); row.append(show);
    if (rec && rec.watch) { const a = el("a", "try", "Watch"); a.href = rec.watch; a.target = "_blank"; a.rel = "noopener"; row.append(a); }
    if (r.brief) {
      const b = el("button", "try", "Start a " + r.brief + " brief"); b.type = "button";
      b.addEventListener("click", () => { const s = $("b-mood"); if (s) { s.value = r.brief; s.dispatchEvent(new Event("change", { bubbles: true })); } $("custom")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); });
      row.append(b);
    }
    if ($("cardstudio")) { const c = el("button", "try", "Make a share card"); c.type = "button"; c.addEventListener("click", () => toStudio({ song: r.song, mood: r.mood || mood })); row.append(c); }
    card.append(row); out.append(card);

    // The whole set: every release, with what brings it up. The current match is lit.
    if (releases().length) {
      const shelf = el("div", "vibe-shelf"), head = el("div", "vibe-shelf-h");
      head.setAttribute("role", "group"); shelf.setAttribute("aria-label", "All releases");
      const sur = el("button", "vibe-link", "Surprise me"); sur.type = "button"; sur.addEventListener("click", surprise);
      head.append(el("small", "vibe-k", "THE WHOLE SET"), sur);
      const grid = el("div", "vibe-grid");
      releases().forEach((x) => {
        const t = el("button", "vibe-tile"); t.type = "button"; t.dataset.song = x.id; paint(t, x.id);
        t.setAttribute("aria-pressed", String(x.id === r.song));
        const tg = tagsFor(x.id, x);
        t.append(el("i", "vt-dot"), el("span", "vt-t"));
        t.lastChild.append(el("b", "", x.name), el("small", "", tg.length ? tg.join(" \u00b7 ") : x.kind));
        t.addEventListener("click", () => select(x.id));
        grid.append(t);
      });
      shelf.append(head, grid); out.append(shelf);
    }
  }
  function sync(sceneToo) {
    document.querySelectorAll("#vibe [data-vibe]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.vibe === (b.dataset.g === "mood" ? mood : way))));
    if (sceneToo && mood) document.querySelector('.moods [data-m="' + mood + '"]')?.click();   // the scene follows the mood
    render();
    const p = pick(mood, way); if (p) followStudio({ song: p.song, mood: p.mood || mood });   // so does the share-card studio
  }
  function choose(group, key) {
    const same = group === "mood" ? mood === key : way === key;
    if (group === "mood") mood = same ? null : key; else way = same ? null : key;
    sync(group === "mood");
  }
  function select(song) {   // a tile: set whichever pick brings that release up, and clear the one that would override it
    const mk = Object.keys(MOODS).find((k) => MOODS[k].song === song), wk = Object.keys(WAYS).find((k) => WAYS[k].song === song);
    if (mk) { mood = mk; way = null; } else if (wk) way = wk;
    sync(!!mk);
  }
  function surprise() {
    const keys = Object.keys(MOODS).filter((k) => k !== mood);
    mood = keys[Math.floor(Math.random() * keys.length)]; way = null; sync(true);
  }
  document.querySelectorAll("#vibe [data-vibe]").forEach((b) => b.addEventListener("click", () => choose(b.dataset.g, b.dataset.vibe)));
  render();
}
