// Share-card studio: wrapping, caption, file names, and that the page has every hook. Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { SIZES, STYLES, RELEASES, wrapLines, caption, fileName } from "../cardstudio.js";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const content = JSON.parse(await readFile(new URL("../site-content.json", import.meta.url), "utf8"));

test("wrapLines keeps rows within the width and loses no words", () => {
  const m = (t) => t.length * 10, text = "Happy Christmas from Kolkata with all my love";
  const rows = wrapLines(m, text, 150);
  assert.equal(rows.every((r) => m(r) <= 150 || !r.includes(" ")), true);
  assert.equal(rows.join(" "), text);
  assert.deepEqual(wrapLines(m, "", 100), []);
  assert.deepEqual(wrapLines(m, "Supercalifragilistic", 50), ["Supercalifragilistic"]);
});
test("caption and file name", () => {
  assert.equal(caption({ release: "Dhon", line: "Hi", to: "Maa", from: "" }), "“Hi”\nFor Maa\nListen: Dhon · Liberated Vibes Moonwatervisions");
  assert.equal(fileName("California_Kokhe", "9:16"), "moonwater-california-kokhe-9x16.png");
});
test("every release and style in the panel is real", () => {
  const ids = content.records.releases.map((r) => r.id);
  for (const [id, name] of Object.entries(RELEASES)) { assert.equal(ids.includes(id), true, id); assert.equal(content.records.releases.find((r) => r.id === id).name, name); assert.equal(html.includes('<option value="' + id + '">'), true, id); }
  for (const k of Object.keys(STYLES)) assert.equal(html.includes('<option value="' + k + '">'), true, k);
  for (const s of Object.keys(SIZES)) assert.equal(html.includes('<option value="' + s + '">'), true, s);
});
test("the panel, controls and script are in the page", () => {
  for (const id of ["cardstudio", "card-canvas", "card-line", "card-download", "card-copy", "card-ai", "card-status"]) assert.equal(html.includes('id="' + id + '"'), true, id);
  assert.equal(html.includes('src="cardstudio.js"'), true);
});
