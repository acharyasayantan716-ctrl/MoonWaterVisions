const key = "mw-field-notes-v1";
const box = document.getElementById("field-note-text");
const status = document.getElementById("field-note-status");
if (box && status) {
  try { box.value = localStorage.getItem(key) || ""; } catch {}
  let saveTimer;
  const save = () => {
    try { localStorage.setItem(key, box.value); status.textContent = "Saved locally"; }
    catch { status.textContent = "Local storage unavailable"; }
  };
  box.addEventListener("input", () => {
    status.textContent = "Saving…";
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 180);
  });
  document.querySelectorAll("[data-note-prompt]").forEach((button) => {
    button.addEventListener("click", () => {
      const prompt = button.dataset.notePrompt || "";
      box.value = box.value.trim() ? `${box.value.trim()}\n\n${prompt}` : prompt;
      box.dispatchEvent(new Event("input", { bubbles: true }));
      box.focus();
    });
  });
  document.getElementById("field-note-copy")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(box.value);
      status.textContent = "Copied to clipboard";
    } catch { status.textContent = "Select the notes and copy"; }
  });
  document.getElementById("field-note-clear")?.addEventListener("click", () => {
    if (!box.value || confirm("Clear your local notebook?")) {
      box.value = "";
      save();
    }
  });
}
