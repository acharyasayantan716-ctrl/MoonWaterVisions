// The vibe matcher's pairings, Christmas line and page hooks. Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { MOODS, WAYS, pick, tagsFor, daysToChristmas, christmasLine } from "../vibe.js";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const content = JSON.parse(await readFile(new URL("../site-content.json", import.meta.url), "utf8"));
const ids = content.records.releases.map((r) => r.id);

test("every pairing points at a real release and a real brief mood", () => {
  for (const m of Object.values(MOODS)) { assert.equal(ids.includes(m.song), true, m.song); assert.equal(html.includes("<option>" + m.brief + "</option>"), true, m.brief); }
  for (const w of Object.values(WAYS)) assert.equal(ids.includes(w.song), true, w.song);
});
test("the shapes only point at releases that really have them", () => {
  const cal = content.records.releases.find((r) => r.id === "california-kokhe"), kp = content.records.releases.find((r) => r.id === "krishno-pokhho");
  for (const [k, f] of [["screen", "16:9"], ["feed", "1:1"], ["phone", "9:16"]]) { assert.equal(WAYS[k].song, "california-kokhe"); assert.equal(cal.formats.includes(f), true, f); }
  assert.equal(WAYS.sing.song, "krishno-pokhho"); assert.equal(kp.features.some((x) => /karaoke/.test(x)), true);
});
test("pick: the way to watch wins, the mood still sets the scene and brief", () => {
  assert.equal(pick(), null);
  assert.deepEqual(pick("ember"), { mood: "ember", song: "oshikaar", why: "", brief: "grunge" });
  assert.equal(pick("ember", "phone").song, "california-kokhe");
  assert.equal(pick("ember", "phone").mood, "ember");
  assert.equal(pick(null, "sing").brief, null);
  assert.equal(pick("nope", "nope"), null);
});
test("Christmas countdown", () => {
  assert.equal(daysToChristmas(new Date(2026, 11, 16)), 9);
  assert.equal(daysToChristmas(new Date(2026, 11, 24)), 1);
  assert.equal(daysToChristmas(new Date(2026, 11, 25)), 0);
  assert.equal(daysToChristmas(new Date(2026, 11, 26)), null);
  assert.match(christmasLine(new Date(2026, 11, 24)), /^1 day to Christmas/);
  assert.match(christmasLine(new Date(2026, 11, 25)), /Christmas Day/);
  assert.match(christmasLine(new Date(2026, 0, 3)), /^356 days/);
});
test("the panel, its buttons and script are in the page", () => {
  for (const id of ["vibe", "vibe-out", "vibe-xmas"]) assert.equal(html.includes('id="' + id + '"'), true, id);
  for (const k of [...Object.keys(MOODS), ...Object.keys(WAYS)]) assert.equal(html.includes('data-vibe="' + k + '"'), true, k);
  assert.equal(html.includes('src="vibe.js"'), true);
});

test("shelf labels say what brings each release up, from the tables and the site data", () => {
  const rec = (id) => content.records.releases.find((r) => r.id === id);
  assert.deepEqual(tagsFor("oshikaar", rec("oshikaar")), ["Ember"]);
  assert.deepEqual(tagsFor("niraala", rec("niraala")), ["Moonlit"]);
  assert.deepEqual(tagsFor("dhon", rec("dhon")), ["Gold"]);
  assert.deepEqual(tagsFor("krishno-pokhho", rec("krishno-pokhho")), ["Sing along"]);
  assert.deepEqual(tagsFor("california-kokhe", rec("california-kokhe")), ["Psychedelic", "3 shapes"]);
  assert.deepEqual(tagsFor("unknown", null), []);
});
test("every release can be reached from the shelf, and the share-card studio has the same releases", () => {
  const reachable = new Set([...Object.values(MOODS), ...Object.values(WAYS)].map((x) => x.song));
  for (const id of ids) { assert.equal(reachable.has(id), true, id + " has no mood or shape that brings it up"); assert.equal(html.includes('<option value="' + id + '">'), true, id + " missing from the share-card studio"); }
});
