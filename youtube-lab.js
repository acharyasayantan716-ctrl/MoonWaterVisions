// YouTube Audience Lab: local-first YouTube Studio CSV dashboard + existing AI assistant.
// No API keys, third-party analytics proxy, or private account credentials are requested.
const release = document.getElementById("yl-release");
const goal = document.getElementById("yl-goal");
const context = document.getElementById("yl-context");
const generate = document.getElementById("yl-generate");
const clear = document.getElementById("yl-clear");
const status = document.getElementById("yl-status");
const csvInput = document.getElementById("yl-csv");
const importStatus = document.getElementById("yl-import-status");
const channelInput = document.getElementById("yl-channel");
const channelStatus = document.getElementById("yl-channel-status");
const storageKey = "mw-youtube-audience-lab-v1";
const number = (value) => {
  const n = Number(String(value ?? "").replace(/[%,$\s]/g, "").replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const format = (n) => new Intl.NumberFormat(undefined, { notation: n >= 100000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(n);
function parseCSV(text) {
  const rows = []; let row = [], cell = "", quoted = false;
  text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i], next = text[i + 1];
    if (quoted) {
      if (c === '"' && next === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && next === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((v) => v.trim())) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((v) => v.trim())) rows.push(row);
  if (rows.length < 2) throw new Error("The CSV needs a header row and at least one data row.");
  const headers = rows.shift().map((h) => h.trim().toLowerCase().replace(/[\u00a0]/g, " ").replace(/\s+/g, " "));
  const find = (...names) => headers.findIndex((h) => names.some((n) => h === n || h.includes(n)));
  const ix = {
    title: find("video title", "content", "title"),
    views: find("views"),
    watch: find("watch time (hours)", "watch time hours", "watch time"),
    subs: find("subscribers"),
    impressions: find("impressions"),
    ctr: find("impressions click-through rate", "impressions ctr", "click-through rate"),
    duration: find("average view duration", "avg. view duration"),
    likes: find("likes"),
    comments: find("comments"),
    shares: find("shares")
  };
  if (ix.views < 0 || (ix.title < 0 && ix.watch < 0)) throw new Error("I couldn't recognise this as a YouTube Studio video report. Include columns such as Video title and Views.");
  const data = rows.map((r) => {
    const get = (i) => i < 0 ? "" : (r[i] ?? "").trim();
    const title = get(ix.title);
    const views = number(get(ix.views));
    if (!title && !views) return null;
    return {
      title: title || "Untitled video", views,
      watch: number(get(ix.watch)), subs: number(get(ix.subs)),
      impressions: number(get(ix.impressions)), ctr: number(get(ix.ctr)),
      duration: get(ix.duration), likes: number(get(ix.likes)),
      comments: number(get(ix.comments)), shares: number(get(ix.shares))
    };
  }).filter(Boolean).filter((r) => !/^total(s)?$/i.test(r.title));
  if (!data.length) throw new Error("No video rows were found in this report.");
  return data.slice(0, 250);
}
function durationSeconds(value) {
  const parts = String(value || "").split(":").map(Number);
  if (!parts.length || parts.some((n) => !Number.isFinite(n))) return 0;
  return parts.reduce((total, n) => total * 60 + n, 0);
}
let report = [];
function reportSummary() {
  if (!report.length) return "";
  const totals = report.reduce((a, r) => {
    a.views += r.views; a.watch += r.watch; a.subs += r.subs;
    a.impressions += r.impressions; a.ctrWeighted += r.ctr * r.impressions;
    a.likes += r.likes; a.comments += r.comments; a.shares += r.shares;
    return a;
  }, { views: 0, watch: 0, subs: 0, impressions: 0, ctrWeighted: 0, likes: 0, comments: 0, shares: 0 });
  return [
    `Imported YouTube Studio video report (${report.length} rows):`,
    `Views: ${totals.views}; watch time: ${totals.watch.toFixed(2)} hours; subscribers net change: ${totals.subs}; impressions: ${totals.impressions}; weighted impressions CTR: ${totals.impressions ? (totals.ctrWeighted / totals.impressions).toFixed(2) + "%" : "not supplied"}.`,
    `Engagement totals in supplied report: ${totals.likes} likes, ${totals.comments} comments, ${totals.shares} shares.`,
    "These values are from the user-imported report and should be interpreted only for its selected date range."
  ].join(" ");
}
function renderReport() {
  const sum = report.reduce((a, r) => {
    a.views += r.views; a.watch += r.watch; a.subs += r.subs;
    a.impressions += r.impressions; a.ctr += r.ctr * r.impressions;
    return a;
  }, { views: 0, watch: 0, subs: 0, impressions: 0, ctr: 0 });
  document.getElementById("yl-views").textContent = report.length ? format(sum.views) : "—";
  document.getElementById("yl-watch").textContent = report.length ? format(sum.watch) : "—";
  document.getElementById("yl-ctr").textContent = report.length ? (sum.impressions ? (sum.ctr / sum.impressions).toFixed(2) + "%" : "—") : "—";
  document.getElementById("yl-subs").textContent = report.length ? (sum.subs > 0 ? "+" : "") + format(sum.subs) : "—";
  document.getElementById("yl-video-count").textContent = report.length ? `${report.length} video rows imported` : "No report loaded";
  const host = document.getElementById("yl-top-videos");
  if (!report.length) { host.innerHTML = '<p class="yl-empty">Import a YouTube Studio CSV to populate your channel performance.</p>'; return; }
  const top = [...report].sort((a, b) => b.views - a.views).slice(0, 5);
  const max = Math.max(1, ...top.map((r) => r.views));
  host.replaceChildren(...top.map((r) => {
    const item = document.createElement("div"); item.className = "yl-video-row";
    const name = document.createElement("span"); name.className = "yl-video-name"; name.textContent = r.title;
    const bar = document.createElement("span"); bar.className = "yl-video-bar"; bar.style.width = `${Math.max(2, r.views / max * 100)}%`;
    const count = document.createElement("strong"); count.textContent = format(r.views);
    const track = document.createElement("div"); track.className = "yl-video-track"; track.append(bar);
    item.append(name, track, count); return item;
  }));
}
function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify({ release: release?.value, goal: goal?.value, context: context?.value, channel: channelInput?.value, report: report.slice(0, 250) })); }
  catch { if (status) status.textContent = "Ready · browser storage is full; current report remains available until this tab closes."; }
}
if (release && goal && context && generate && clear && status) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (typeof saved.release === "string") release.value = saved.release;
    if (typeof saved.goal === "string") goal.value = saved.goal;
    if (typeof saved.context === "string") context.value = saved.context;
    if (typeof saved.channel === "string" && channelInput) channelInput.value = saved.channel;
    if (Array.isArray(saved.report)) report = saved.report.slice(0, 250);
  } catch {}
  if (channelInput?.value) {
    const url = channelInput.value.trim();
    if (/^https:\/\/(www\.)?youtube\.com\//i.test(url)) document.getElementById("yl-open-channel").href = url;
  }
  renderReport();
  [release, goal, context].forEach((el) => { el.addEventListener("input", persist); el.addEventListener("change", persist); });
  document.getElementById("yl-save-channel")?.addEventListener("click", () => {
    const value = channelInput.value.trim();
    if (value && !/^https:\/\/(www\.)?youtube\.com\/(?!\/)/i.test(value)) {
      channelStatus.textContent = "Use a full https://www.youtube.com/ channel URL."; return;
    }
    const open = document.getElementById("yl-open-channel");
    open.href = value || "https://www.youtube.com/";
    channelStatus.textContent = value ? "Channel profile saved in this browser · not an account connection." : "Channel profile cleared.";
    persist();
  });
  csvInput?.addEventListener("change", async () => {
    const file = csvInput.files?.[0]; if (!file) return;
    if (file.size > 5 * 1024 * 1024) { importStatus.textContent = "CSV is larger than 5 MB. Export a smaller date range."; csvInput.value = ""; return; }
    try {
      report = parseCSV(await file.text());
      renderReport(); persist();
      importStatus.textContent = `Loaded ${report.length} video rows from ${file.name}. Processed locally; nothing was uploaded.`;
      status.textContent = "Studio report imported · ready for analysis";
    } catch (error) { importStatus.textContent = error.message || "Could not read this CSV."; }
    csvInput.value = "";
  });
  document.getElementById("yl-clear-report")?.addEventListener("click", () => {
    report = []; renderReport(); persist();
    importStatus.textContent = "Analytics report cleared from this browser.";
  });
  generate.addEventListener("click", () => {
    const assistantInput = document.querySelector("#agent-app #ns-input");
    const assistantSend = document.querySelector("#agent-app #ns-send");
    if (!assistantInput || !assistantSend || assistantSend.disabled || window.mwNeedsKey?.()) {
      status.textContent = "Connect your AI provider in Ask Moonwatervisions first.";
      document.getElementById("assistant")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const imported = reportSummary();
    const prompt = [
      "Act as a practical YouTube channel strategist and music-release editor for MoonWaterVisions, an independent Bengali/alternative music and visual-art project.",
      `Release or video: ${release.value}.`,
      `Requested work: ${goal.value}.`,
      imported,
      context.value.trim() ? `User-provided video details and channel signals:\n${context.value.trim()}` : "No additional transcript or notes were supplied. Do not pretend to have watched the video or accessed YouTube Studio. Work only from supplied data and label assumptions.",
      "Give specific, ready-to-use outputs. Prioritize truthful packaging over clickbait, audience value over vanity metrics, and the project's Bengali, psychedelic, alternative and independent-art identity. Never invent views, CTR, retention, audience demographics, timestamps, lyrics, links or channel facts. If chapters or clip timestamps are requested but no transcript/timing is supplied, provide a clear timestamp-needed marker rather than fabricated times. Distinguish imported report metrics from estimates. End with the single highest-value experiment to try next."
    ].filter(Boolean).join("\n\n");
    assistantInput.value = prompt;
    assistantInput.dispatchEvent(new Event("input", { bubbles: true }));
    assistantSend.click();
    status.textContent = "Sent to your connected assistant · response appears in Ask Moonwatervisions.";
    document.getElementById("assistant")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  clear.addEventListener("click", () => { context.value = ""; persist(); context.focus(); });
  saveInitial();
  function saveInitial() { persist(); if (status.textContent === "Ready · uses your connected assistant") status.textContent = "Ready · import a Studio CSV or use the AI workbench."; }
}
