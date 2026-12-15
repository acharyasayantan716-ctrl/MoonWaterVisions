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

test("release cards use responsive tiles with isolated artwork and readable copy", () => {
  assert.match(css, /#releases \.cards\{display:grid!important;grid-template-columns:repeat\(auto-fit,minmax\(min\(100%,260px\),1fr\)\)!important/);
  assert.match(css, /#releases \.release,#releases \.release\.mw-forced\{display:grid!important/);
  assert.match(css, /#releases \.release>\.rb[^}]*grid-column:2/);
  assert.match(css, /#releases \.cover \.disc\{[^}]*left:50%/);
  assert.match(css, /contain:paint;isolation:isolate/);
  assert.match(js, /el\.closest\("#releases"\)/);
  assert.match(css, /@container \(max-width:520px\)/);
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

test("vinyl artwork is paint-contained and song copy owns a separate grid track", () => {
  assert.match(css, /#releases \.release,#releases \.release\.mw-forced\{display:grid!important/);
  assert.match(css, /contain:paint;isolation:isolate/);
  assert.match(css, /#releases \.release>\.rb[^}]*grid-column:2/);
  assert.match(css, /#releases \.cover \.disc\{[^}]*left:50%;right:auto/s);
});

test("column resizing has safe bounds and responds to cancellation", () => {
  assert.match(js, /Math\.min\(0\.76, Math\.max\(0\.24, r\)\)/);
  assert.match(js, /split\.onpointerup = split\.onpointercancel/);
  assert.match(css, /@media\(max-width:980px\)\{\.board\{grid-template-columns:minmax\(0,1fr\)\}/);
});

test("creative sparkboard is present and its local checklist persists", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const studio = readFileSync(new URL("../studio.js", import.meta.url), "utf8");
  assert.match(html, /id="studio"/);
  assert.match(html, /id="spark-build"/);
  assert.match(html, /data-studio-check="audio"/);
  assert.match(studio, /mw-studio-checks-v1/);
  assert.match(studio, /navigator\.clipboard\.writeText/);
});

test("local lyric notebook is present and persists only in this browser", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const notes = readFileSync(new URL("../field-notes.js", import.meta.url), "utf8");
  assert.match(html, /id="field-notes"/);
  assert.match(html, /id="field-note-text"/);
  assert.match(notes, /mw-field-notes-v1/);
  assert.match(notes, /localStorage\.setItem/);
});
