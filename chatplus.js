// Chat extras: attach text files (added to your message), drag and drop, paste, and a screenshot button. Everything is read in the browser.
const MAX_FILES = 3, MAX_CHARS = 4000;
export function buildMessage(text, atts) {
  const files = (atts || []).filter((a) => a.kind === "text");
  if (!files.length) return text;
  const body = files.map((a) => `--- Attached file: ${a.name}${a.truncated ? " (first " + MAX_CHARS + " characters)" : ""} ---\n${a.text}\n--- end of ${a.name} ---`).join("\n\n");
  return (text.trim() || "Please read the attached file and tell me what it says.") + "\n\n" + body;
}
if (typeof document !== "undefined") {
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  let atts = [], chips, note;
  const isText = (f) => /^text\//.test(f.type) || /\.(txt|md|csv|json|html?|log|xml|ya?ml)$/i.test(f.name);
  function render() {
    chips.replaceChildren();
    atts.forEach((a, i) => {
      const c = el("span", "cp-chip");
      if (a.kind === "image") { const im = el("img"); im.src = a.url; im.alt = a.name; c.append(im); }
      c.append(el("span", "", a.name + (a.kind === "image" ? " · preview only" : a.truncated ? " · trimmed" : "")));
      if (a.kind === "image") { const d = el("a", "", "Save"); d.href = a.url; d.download = a.name; c.append(d); }
      const x = el("button", "", "✕"); x.type = "button"; x.title = "Remove"; x.setAttribute("aria-label", "Remove " + a.name); x.addEventListener("click", () => { atts.splice(i, 1); render(); }); c.append(x);
      chips.append(c);
    });
    note.hidden = !atts.length;
  }
  async function add(files) {
    for (const f of files) {
      if (atts.length >= MAX_FILES) { note.hidden = false; note.textContent = `Up to ${MAX_FILES} attachments at a time.`; break; }
      if (f.type.startsWith("image/")) atts.push({ kind: "image", name: f.name || "screenshot.png", url: URL.createObjectURL(f) });
      else if (isText(f)) { const t = await f.slice(0, 200000).text(); atts.push({ kind: "text", name: f.name, text: t.slice(0, MAX_CHARS), truncated: t.length > MAX_CHARS }); }
      else { note.hidden = false; note.textContent = `“${f.name}” isn’t a text or image file, so it was skipped.`; }
    }
    render();
  }
  async function shot() {
    try {
      const st = await navigator.mediaDevices.getDisplayMedia({ video: true, preferCurrentTab: true });
      const v = el("video"); v.srcObject = st; v.muted = true; await v.play(); await new Promise((r) => setTimeout(r, 250));
      const cv = el("canvas"); cv.width = v.videoWidth; cv.height = v.videoHeight; cv.getContext("2d").drawImage(v, 0, 0); st.getTracks().forEach((t) => t.stop());
      const blob = await new Promise((r) => cv.toBlob(r, "image/png")); await add([new File([blob], "screenshot-" + Date.now() + ".png", { type: "image/png" })]);
    } catch { note.hidden = false; note.textContent = "The screenshot was cancelled or isn’t allowed here."; }
  }
  function mount(input) {
    const bar = input.closest(".ns-inputbar"), send = document.getElementById("ns-send"); if (!bar || bar.dataset.cp) return; bar.dataset.cp = "1";
    chips = el("div", "cp-chips"); note = el("p", "cp-note", "Text files are added to your message and go to your AI provider with it. Images are kept here as a preview; the assistant reads text only."); note.hidden = true;
    bar.before(chips, note);
    const fi = el("input"); fi.type = "file"; fi.multiple = true; fi.accept = "text/*,.md,.csv,.json,.log,.xml,.yml,.yaml,image/*"; fi.hidden = true;
    const bA = el("button", "cp", "📎"); bA.type = "button"; bA.title = "Attach a text file or image"; bA.setAttribute("aria-label", "Attach a file");
    bA.addEventListener("click", () => fi.click()); fi.addEventListener("change", () => { add([...fi.files]); fi.value = ""; });
    input.after(bA); bA.after(fi);
    if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) { const bS = el("button", "cp", "📷"); bS.type = "button"; bS.title = "Take a screenshot of this page"; bS.setAttribute("aria-label", "Take a screenshot"); bS.addEventListener("click", shot); bA.after(bS); }
    const chat = bar.closest(".ns-chat") || bar.parentElement;
    chat.addEventListener("dragover", (e) => { e.preventDefault(); chat.classList.add("cp-drop"); }); chat.addEventListener("dragleave", () => chat.classList.remove("cp-drop"));
    chat.addEventListener("drop", (e) => { e.preventDefault(); chat.classList.remove("cp-drop"); add([...e.dataTransfer.files]); });
    input.addEventListener("paste", (e) => { const fs = [...(e.clipboardData ? e.clipboardData.files : [])]; if (fs.length) { e.preventDefault(); add(fs); } });
    // Runs before the assistant reads the box: fold text attachments into the message, then clear them.
    const fold = () => { if (!atts.some((a) => a.kind === "text")) return; input.value = buildMessage(input.value, atts); atts = []; setTimeout(render, 0); };
    if (send) send.addEventListener("click", fold, true);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) fold(); }, true);
  }
  const find = () => { const i = document.getElementById("ns-input"); if (i) { mount(i); return true; } return false; };
  if (!find()) { const mo = new MutationObserver(() => { if (find()) mo.disconnect(); }); mo.observe(document.body, { childList: true, subtree: true }); setTimeout(() => mo.disconnect(), 30000); }
}
