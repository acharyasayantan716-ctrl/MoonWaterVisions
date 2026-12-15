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

test("release cards remain a strict one-song-per-row list at every width", () => {
  assert.match(css, /#releases \.cards\{[\s\S]*?grid-template-columns:minmax\(0,1fr\)!important;[\s\S]*?grid-auto-flow:row/);
  assert.match(css, /#releases \.release[^}]*width:100%/);
  assert.match(css, /#releases \.release[^}]*grid-template-columns:clamp\(88px,22%,132px\) minmax\(0,1fr\)/);
  assert.match(css, /#releases \.cover[^}]*aspect-ratio:1\/1/);
  assert.match(css, /#releases \.cover \.disc\{[\s\S]*?aspect-ratio:1\/1/);
  assert.match(css, /@media\s*\(max-width:560px\)\{[\s\S]*?#releases \.cards\{grid-template-columns:minmax\(0,1fr\)!important;/);
  assert.match(js, /el\.closest\("#releases"\)/);
  assert.match(js, /Release rows always inherit the full width of #releases/);
});

test("Devpost workspace is included as a movable panel and has a local checklist", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../competition.js", import.meta.url), "utf8");
  assert.match(html, /id="competition"/);
  assert.match(html, /id="dp-copy"/);
  assert.match(html, /data-dp-check="demo"/);
  assert.match(app, /mw-devpost-draft-v1/);
  assert.match(app, /navigator\.clipboard\.writeText/);
});
