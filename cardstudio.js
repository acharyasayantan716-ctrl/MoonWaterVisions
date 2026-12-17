// Share-card studio: turn a line and a mood into a shareable picture, drawn in your browser and saved as a PNG. Keyless; nothing is sent anywhere.
// "Ask AI for line ideas" reuses the assistant that is already connected above, so there is no second key.
export const SIZES = { "4:5": [1080, 1350], "9:16": [1080, 1920], "1:1": [1080, 1080] };
export const STYLES = {
  ember: { sky: ["#2a0a12", "#a8321f"], moon: "#ffb347", ink: "#fff4e6", water: "255,140,90" },
  moonlit: { sky: ["#070b1f", "#1d2f6b"], moon: "#e8efff", ink: "#f2f6ff", water: "150,190,255" },
  psychedelic: { sky: ["#1a0b3d", "#6a2fb8"], moon: "#ffd1ff", ink: "#fff1ff", water: "255,120,230" },
  gold: { sky: ["#1b1204", "#8a5a12"], moon: "#ffe08a", ink: "#fffbe8", water: "255,210,110" },
};
export const RELEASES = { oshikaar: "Oshikaar", "california-kokhe": "California_Kokhe", "krishno-pokhho": "Krishno Pokhho", niraala: "Niraala", dhon: "Dhon" };

// Break a line into rows no wider than maxW. `measure` gives the width of a string, so this can be tested without a canvas.
export function wrapLines(measure, text, maxW) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean), rows = [];
  let row = "";
  for (const w of words) {
    const t = row ? row + " " + w : w;
    if (row && measure(t) > maxW) { rows.push(row); row = w; } else row = t;
  }
  if (row) rows.push(row);
  return rows;
}
export function caption({ release, line, to, from }) {
  const bits = [line ? "“" + line.trim() + "”" : "", to ? "For " + to.trim() : "", from ? "From " + from.trim() : "", "Listen: " + release + " · Liberated Vibes Moonwatervisions"];
  return bits.filter(Boolean).join("\n");
}
export function fileName(release, size) { return "moonwater-" + release.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + size.replace(":", "x") + ".png"; }

// Draw the card. Stars are placed from the text, so the same card always looks the same.
export function draw(ctx, w, h, o) {
  const st = STYLES[o.style] || STYLES.moonlit;
  let seed = 7; for (const ch of (o.line || "") + o.release) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, st.sky[0]); g.addColorStop(1, st.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { ctx.globalAlpha = 0.25 + rnd() * 0.6; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(rnd() * w, rnd() * h * 0.7, 0.8 + rnd() * 2, 0, 6.2832); ctx.fill(); }
  ctx.globalAlpha = 1;
  const hz = h * 0.7, mx = w * 0.5, my = h * 0.24, mr = w * 0.12;
  ctx.shadowColor = st.moon; ctx.shadowBlur = w * 0.06; ctx.fillStyle = st.moon; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 6.2832); ctx.fill(); ctx.shadowBlur = 0;
  const wg = ctx.createLinearGradient(0, hz, 0, h); wg.addColorStop(0, `rgba(${st.water},.28)`); wg.addColorStop(1, "rgba(0,0,0,.75)"); ctx.fillStyle = wg; ctx.fillRect(0, hz, w, h - hz);
  for (let i = 0; i < 9; i++) { const y = hz + ((i + 1) / 10) * (h * 0.8 - hz), ww = w * (0.34 - i * 0.02); ctx.fillStyle = `rgba(${st.water},${0.6 - i * 0.04})`; ctx.fillRect(mx - ww / 2, y, ww, 3 + i * 0.3); }
  ctx.textAlign = "center"; ctx.fillStyle = st.ink; ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 18;
  const fs = Math.round(w * 0.072), lh = fs * 1.28; ctx.font = `600 ${fs}px "Oswald", sans-serif`;
  const rows = wrapLines((t) => ctx.measureText(t).width, o.line || "A song for the moon.", w * 0.78).slice(0, 6);
  let y = h * 0.46 - ((rows.length - 1) * lh) / 2; for (const r of rows) { ctx.fillText(r, mx, y); y += lh; }
  ctx.shadowBlur = 0; ctx.globalAlpha = 0.85;
  ctx.font = `400 ${Math.round(w * 0.034)}px "Special Elite", monospace`;
  const who = [o.to && "For " + o.to, o.from && "From " + o.from].filter(Boolean).join("   ·   ");
  if (who) ctx.fillText(who, mx, h * 0.46 + (rows.length * lh) / 2 + fs * 0.7);
  ctx.globalAlpha = 1; ctx.font = `600 ${Math.round(w * 0.05)}px "Oswald", sans-serif`; ctx.fillText(o.release.toUpperCase(), mx, h * 0.86);
  ctx.globalAlpha = 0.7; ctx.font = `400 ${Math.round(w * 0.026)}px "Special Elite", monospace`; ctx.fillText("LIBERATED VIBES MOONWATERVISIONS", mx, h * 0.93); ctx.globalAlpha = 1;
}

if (typeof document !== "undefined" && document.getElementById("cardstudio")) {
  const $ = (id) => document.getElementById(id), cv = $("card-canvas"), ctx = cv.getContext("2d"), status = $("card-status");
  const val = () => ({ release: RELEASES[$("card-release").value] || "Oshikaar", line: $("card-line").value.trim(), to: $("card-to").value.trim(), from: $("card-from").value.trim(), style: $("card-style").value });
  let raf = 0;
  function render() {
    const [w, h] = SIZES[$("card-size").value] || SIZES["4:5"]; cv.width = w; cv.height = h; draw(ctx, w, h, val());
  }
  const queue = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); };
  ["card-release", "card-line", "card-to", "card-from", "card-style", "card-size"].forEach((id) => $(id).addEventListener("input", queue));
  // Keep in step with the scene mood the visitor picks elsewhere on the page.
  document.querySelectorAll(".moods [data-m]").forEach((b) => b.addEventListener("click", () => { if (STYLES[b.dataset.m]) { $("card-style").value = b.dataset.m; queue(); } }));
  window.addEventListener("mw-atmosphere", (e) => { if (STYLES[e.detail]) { $("card-style").value = e.detail; queue(); } });   // the assistant's set_atmosphere action takes this path, not a click
  $("card-download").addEventListener("click", () => {
    render(); cv.toBlob((blob) => {
      if (!blob) { status.textContent = "Your browser could not make the picture."; return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fileName(val().release, $("card-size").value); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      status.textContent = "Saved " + a.download;
    }, "image/png");
  });
  $("card-copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(caption(val())); status.textContent = "Caption copied."; } catch { status.textContent = "Copy is blocked here; select the text and copy it."; }
  });
  $("card-ai").addEventListener("click", () => {
    const input = document.querySelector("#agent-app #ns-input"), send = document.querySelector("#agent-app #ns-send");
    if (!input || !send || send.disabled || window.mwNeedsKey?.()) { status.textContent = "Connect your AI provider in Ask Moonwatervisions first, then try again."; $("assistant")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    const v = val();
    input.value = `Write 3 short, original lines (each under 70 characters) for a share card for the song "${v.release}" by MoonWaterVisions. Mood: ${v.style}.${v.to ? " It is a gift for " + v.to + "." : ""} Do not quote any real lyrics and do not invent facts about the song. Give only the three lines.`;
    input.dispatchEvent(new Event("input", { bubbles: true })); send.click();
    status.textContent = "Sent to your connected assistant. Paste a line you like into the card."; $("assistant")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  (document.fonts?.ready || Promise.resolve()).then(render); render();
}
