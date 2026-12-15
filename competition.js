const fields = ["title", "tagline", "problem", "solution", "tech"];
const checks = [...document.querySelectorAll("[data-dp-check]")];
const key = "mw-devpost-draft-v1";
const $ = (id) => document.getElementById(id);
let saved = {};
try { saved = JSON.parse(localStorage.getItem(key) || "{}"); } catch {}
for (const name of fields) if (typeof saved[name] === "string" && $("dp-" + name)) $("dp-" + name).value = saved[name];
for (const box of checks) box.checked = !!saved.checks?.[box.dataset.dpCheck];
function persist() {
  const data = { checks: Object.fromEntries(checks.map((b) => [b.dataset.dpCheck, b.checked])) };
  for (const name of fields) data[name] = $("dp-" + name)?.value || "";
  try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
  const count = checks.filter((b) => b.checked).length;
  $("dp-count").textContent = `${count} / ${checks.length}`;
  $("dp-progress").style.width = `${checks.length ? count / checks.length * 100 : 0}%`;
  return data;
}
function draft(data) {
  return `# ${data.title}

## Tagline
${data.tagline}

## Inspiration / Problem
${data.problem}

## What we built
${data.solution}

## How we built it
${data.tech}

## Evidence checklist
${checks.map((b) => `- [${b.checked ? "x" : " "}] ${b.querySelector("b")?.textContent || b.dataset.dpCheck}`).join("\n")}

## Before submission
Add the actual demo URL, repository URL, screenshots, team credits and any required contest-specific disclosures. Verify all claims and permissions before publishing.`;
}
for (const el of [...fields.map((n) => $("dp-" + n)), ...checks]) el?.addEventListener("input", persist), el?.addEventListener("change", persist);
$("dp-copy")?.addEventListener("click", async () => {
  const text = draft(persist()); const status = $("dp-status");
  try { await navigator.clipboard.writeText(text); status.textContent = "Devpost draft copied."; }
  catch { const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.append(ta); ta.select(); const ok = document.execCommand("copy"); ta.remove(); status.textContent = ok ? "Devpost draft copied." : "Copy unavailable — select and copy the fields manually."; }
});
persist();
