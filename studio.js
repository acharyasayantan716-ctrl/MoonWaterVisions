const $ = (id) => document.getElementById(id);
const kind = { song: "Write a Bengali song concept with a memorable central metaphor, emotionally nuanced verses and a chorus that feels natural to sing.", video: "Develop a cinematic music-video treatment with a visual arc, distinct shot ideas and transitions that respond to the song's dynamics.", cover: "Develop a distinctive album-cover direction with a clear focal image, restrained palette, tactile atmosphere and deliberate negative space.", campaign: "Create a coherent release campaign with a short story, visual identity, audience hook and a small sequence of shareable assets." };
const STORE = "mw-studio-checks-v1";
const checks = [...document.querySelectorAll("[data-studio-check]")];
function updateChecks() {
  const n = checks.filter((x) => x.checked).length;
  $("studio-progress-fill").style.width = `${n / checks.length * 100}%`;
  $("studio-progress-label").textContent = `${n} / ${checks.length}`;
  try { localStorage.setItem(STORE, JSON.stringify(checks.map((x) => x.checked))); } catch {}
}
try { const saved = JSON.parse(localStorage.getItem(STORE) || "[]"); checks.forEach((x, i) => { x.checked = !!saved[i]; }); } catch {}
checks.forEach((x) => x.addEventListener("change", updateChecks)); updateChecks();
function build() {
  const type = $("spark-kind").value, mood = $("spark-mood").value, seed = $("spark-seed").value.trim() || "an image that carries the emotional core";
  $("spark-result").textContent = `${kind[type]}\n\nEmotional palette: ${mood}.\nCentral image / seed: ${seed}.\n\nKeep the result original, cohesive and emotionally specific. Prefer a few strong details over decorative excess; preserve space for silence, contrast and a memorable hook.`;
}
$("spark-build")?.addEventListener("click", build);
$("spark-copy")?.addEventListener("click", async () => {
  const text = $("spark-result").textContent;
  try { await navigator.clipboard.writeText(text); $("spark-copy").textContent = "Copied"; }
  catch { $("spark-copy").textContent = "Select text to copy"; }
  setTimeout(() => { $("spark-copy").textContent = "Copy"; }, 1800);
});
