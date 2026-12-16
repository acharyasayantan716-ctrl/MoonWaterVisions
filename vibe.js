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
  function render() {
    out.replaceChildren();
    const dflt = !pick(mood, way);
    const r = dflt ? { song: "oshikaar", why: "", brief: "grunge", start: true } : pick(mood, way);
    const rec = ((data && data.records && data.records.releases) || []).find((x) => x.id === r.song);
    const name = rec ? rec.name : r.song, card = el("div", "xs-r");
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
    card.append(row); out.append(card);
  }
  function choose(group, key) {
    const same = group === "mood" ? mood === key : way === key;
    if (group === "mood") mood = same ? null : key; else way = same ? null : key;
    document.querySelectorAll("#vibe [data-vibe]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.vibe === (b.dataset.g === "mood" ? mood : way))));
    if (group === "mood" && mood) document.querySelector('.moods [data-m="' + mood + '"]')?.click();   // the scene follows the mood
    render();
  }
  document.querySelectorAll("#vibe [data-vibe]").forEach((b) => b.addEventListener("click", () => choose(b.dataset.g, b.dataset.vibe)));
  render();
}
