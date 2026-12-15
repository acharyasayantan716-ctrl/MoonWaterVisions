import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const js = readFileSync(new URL("../ai-director.js", import.meta.url), "utf8");
const css = readFileSync(new URL("../layout.css", import.meta.url), "utf8");

test("AI Release Director offers release-focused creative outputs", () => {
  assert.match(html, /id="ai-director"/);
  assert.match(html, /id="director-release"/);
  assert.match(html, /id="director-output"/);
  assert.match(html, /Thumbnail concepts/);
  assert.match(html, /Artist statement \+ release story/);
});

test("AI Release Director reuses the connected assistant rather than storing another key", () => {
  assert.match(js, /#agent-app #ns-input/);
  assert.match(js, /#agent-app #ns-send/);
  assert.match(js, /assistantSend\.click\(\)/);
  assert.doesNotMatch(js, /localStorage|API_KEY|fetch\(/);
});

test("AI Release Director has compact container-responsive styling", () => {
  assert.match(css, /\.ai-director\{container-type:inline-size\}/);
  assert.match(css, /@container \(max-width:460px\)/);
});
