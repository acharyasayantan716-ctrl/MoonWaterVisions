import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../layout.css", import.meta.url), "utf8");
const js = readFileSync(new URL("../layout.js", import.meta.url), "utf8");

test("fixed panels distribute their available height into card grids", () => {
  assert.match(css, /\.panel\.mw-fixed>:is\(\.feat,\.cards,\.devs,\.brief-grid/);
  assert.match(css, /grid-auto-rows:minmax\(0,1fr\)/);
  assert.match(css, /\.panel\.mw-fixed \.feat,\.panel\.mw-fixed \.cards/);
});

test("resized cards stretch their internal content without changing typography", () => {
  assert.match(css, /\.mw-forced\.release\{[^}]*height:100%/s);
  assert.match(css, /\.mw-forced\.release>\.rb\{[^}]*flex:1 1 0/s);
  assert.match(css, /\.mw-forced\.f p\{flex:1 1 auto/);
  assert.doesNotMatch(css, /\.mw-forced[^}]*font-size\s*:/);
});

test("nested layout surfaces are observed for immediate resize propagation", () => {
  assert.match(js, /new ResizeObserver\(\(\) => \{ refit\(\); queueFit\(\); \}\)/);
  assert.match(js, /\.cards,\.feat,\.devs,\.brief-grid,\.assistant-panels,\.mw-pane/);
});
