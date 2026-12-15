import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { searchContent } from "../extras.js";
const data = JSON.parse(readFileSync(new URL("../site-content.json", import.meta.url), "utf8"));
test("keyless search finds the grunge release first", () => { const r = searchContent(data, "grunge"); assert.equal(r[0].id, "oshikaar"); });
test("keyless search finds 9:16 releases and ignores nonsense", () => { assert.ok(searchContent(data, "9:16").some((x) => x.id === "california-kokhe")); assert.equal(searchContent(data, "zzqx").length, 0); assert.equal(searchContent(data, "").length, 0); });
