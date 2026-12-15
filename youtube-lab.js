// YouTube Audience Lab reuses the site's existing assistant and configured LLM.
// It does not create another provider path, read API keys, or claim private analytics access.
const release = document.getElementById("yl-release");
const goal = document.getElementById("yl-goal");
const context = document.getElementById("yl-context");
const generate = document.getElementById("yl-generate");
const clear = document.getElementById("yl-clear");
const status = document.getElementById("yl-status");
const storageKey = "mw-youtube-audience-lab-v1";

if (release && goal && context && generate && clear && status) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (typeof saved.release === "string") release.value = saved.release;
    if (typeof saved.goal === "string") goal.value = saved.goal;
    if (typeof saved.context === "string") context.value = saved.context;
  } catch {}

  const save = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        release: release.value, goal: goal.value, context: context.value
      }));
      status.textContent = "Saved locally · ready";
    } catch {
      status.textContent = "Ready · local saving unavailable";
    }
  };
  [release, goal, context].forEach((el) => {
    el.addEventListener("input", save);
    el.addEventListener("change", save);
  });

  generate.addEventListener("click", () => {
    const assistantInput = document.querySelector("#agent-app #ns-input");
    const assistantSend = document.querySelector("#agent-app #ns-send");
    if (!assistantInput || !assistantSend || assistantSend.disabled) {
      status.textContent = "Connect your AI provider in Ask Moonwatervisions first.";
      document.getElementById("assistant")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const prompt = [
      "Act as a practical YouTube channel strategist and music-release editor for MoonWaterVisions, an independent Bengali/alternative music and visual-art project.",
      `Release or video: ${release.value}.`,
      `Requested work: ${goal.value}.`,
      context.value.trim()
        ? `User-provided video details and channel signals:\n${context.value.trim()}`
        : "No analytics or transcript were supplied. Do not pretend to have watched the video or accessed YouTube Studio. Work only from the selected release and available site context, label assumptions, and ask for the missing evidence only when essential.",
      "Give specific, ready-to-use outputs. Prioritize truthful packaging over clickbait, audience value over vanity metrics, and the project's Bengali, psychedelic, alternative and independent-art identity. Never invent views, CTR, retention, audience demographics, timestamps, lyrics, links or channel facts. If chapters or clip timestamps are requested but no transcript/timing is supplied, provide a clear timestamp-needed marker rather than fabricated times. End with the single highest-value experiment to try next."
    ].join("\n\n");

    assistantInput.value = prompt;
    assistantInput.dispatchEvent(new Event("input", { bubbles: true }));
    assistantSend.click();
    status.textContent = "Sent to your connected assistant · response appears in Ask Moonwatervisions.";
    document.getElementById("assistant")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  clear.addEventListener("click", () => {
    context.value = "";
    save();
    context.focus();
  });
  save();
}
