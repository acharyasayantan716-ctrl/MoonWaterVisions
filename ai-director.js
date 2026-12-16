// AI Release Director reuses the site's existing assistant UI and configured LLM.
// It never reads or stores provider keys and does not create a second API path.
const button = document.getElementById("director-generate");
const status = document.getElementById("director-status");
const release = document.getElementById("director-release");
const output = document.getElementById("director-output");
const seed = document.getElementById("director-seed");

if (button && status && release && output && seed) {
  button.addEventListener("click", () => {
    const assistantInput = document.querySelector("#agent-app #ns-input");
    const assistantSend = document.querySelector("#agent-app #ns-send");
    if (!assistantInput || !assistantSend || assistantSend.disabled || window.mwNeedsKey?.()) {
      status.textContent = "Connect your AI provider in Ask Moonwatervisions first, then try again.";
      document.getElementById("assistant")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const project = release.value;
    const deliverable = output.value;
    const context = seed.value.trim();
    const prompt = [
      `Act as the creative director and release strategist for MoonWaterVisions. Build this deliverable: ${deliverable}.`,
      `Selected release: ${project}.`,
      "Use the site's available release information and the user's notes. Clearly label assumptions and missing facts; never invent awards, audience metrics, links, credits, production details or judging criteria.",
      "Make the result specific, practical, visually distinctive and compact. Preserve the project's Bengali, psychedelic, alternative and independent-art identity where relevant. Include ready-to-use material, not generic advice.",
      context ? `Additional creative context and constraints: ${context}` : "No extra context supplied; make conservative assumptions and identify them.",
    ].join("\n\n");

    assistantInput.value = prompt;
    assistantInput.dispatchEvent(new Event("input", { bubbles: true }));
    assistantSend.click();
    status.textContent = "Sent to your connected assistant · see its response above.";
    document.getElementById("assistant")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}
