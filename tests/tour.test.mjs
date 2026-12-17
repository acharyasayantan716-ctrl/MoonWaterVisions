// The tour's steps must point at real parts of the page and stay short. Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { STEPS } from "../tour-steps.js";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("every tour step points at a part of the page that exists", () => {
  for (const s of STEPS) {
    const hit = s.sel.startsWith("#") ? html.includes('id="' + s.sel.slice(1) + '"') : new RegExp('class="[^"]*\\b' + s.sel.slice(1) + '\\b').test(html);
    assert.equal(hit, true, s.sel + " is not on the page");
  }
});
test("steps are short and only use the three safe actions", () => {
  assert.equal(STEPS.length >= 5 && STEPS.length <= 14, true);
  for (const s of STEPS) { assert.equal(s.title.length <= 40 && s.text.length <= 190, true, s.title); assert.equal(Object.keys(s.act || {}).every((k) => k === "mood" || k === "search" || k === "vibe"), true, s.title); }
});
test("the tour panel and its controls are in the page", () => {
  for (const id of ["tour", "tour-start", "tour-prev", "tour-next", "tour-auto", "tour-dots"]) assert.equal(html.includes('id="' + id + '"'), true, id);
  assert.equal(html.includes('src="tour.js"'), true);
});
