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

test("release cards use a strict responsive row with isolated artwork and readable copy", () => {
  assert.match(css, /#releases \.cards\{[\s\S]*?grid-template-columns:minmax\(0,1fr\)!important/);
  assert.match(css, /#releases \.release,#releases \.release\.mw-forced\{[\s\S]*?display:grid/);
  assert.match(css, /#releases \.release>\.rb[^}]*grid-column:2/);
  assert.match(css, /#releases \.cover \.disc\{[^}]*right:50%/);
  assert.match(css, /#releases \.cover \.disc\{[\s\S]*?transform:translate\(50%,-50%\)/);
  assert.match(js, /el\.closest\("#releases"\)/);
  assert.match(css, /@container \(max-width:420px\)/);
});

test("YouTube Audience Lab replaces the submission workflow and reuses the connected assistant", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const app = readFileSync(new URL("../youtube-lab.js", import.meta.url), "utf8");
  assert.match(html, /id="youtube-lab"/);
  assert.match(html, /id="yl-generate"/);
  assert.match(html, /Audience retention diagnosis/);
  assert.doesNotMatch(html, /Devpost submission studio|id="competition"|dp-copy/);
  assert.match(app, /#agent-app #ns-input/);
  assert.match(app, /#agent-app #ns-send/);
  assert.match(app, /mw-youtube-audience-lab-v1/);
  assert.match(app, /localStorage\.setItem/);
  assert.match(app, /Do not pretend to have watched the video or accessed YouTube Studio/);
  assert.doesNotMatch(app, /API_KEY|apiKey|fetch\(/);
});

test("vinyl artwork is paint-contained and song copy owns a separate grid track", () => {
  assert.match(css, /#releases \.release,#releases \.release\.mw-forced\{\s*display:grid/);
  assert.match(css, /#releases \.release,#releases \.release\.mw-forced\{[\s\S]*?overflow:hidden/);
  assert.match(css, /#releases \.release>\.rb[^}]*grid-column:2/);
  assert.match(css, /#releases \.cover \.disc\{[^}]*right:50%/s);
});

test("column resizing has safe bounds and responds to cancellation", () => {
  assert.match(js, /Math\.min\(0\.76, Math\.max\(0\.24, r\)\)/);
  assert.match(js, /split\.onpointerup = split\.onpointercancel/);
  assert.match(css, /@media\(max-width:900px\)\{\.board\{grid-template-columns:minmax\(0,1fr\)\}/);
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


test("release rows remain a fixed-order single-column list at every width", () => {
  assert.match(css, /#releases>\.cards\{[\s\S]*?display:flex!important/);
  assert.match(css, /#releases>\.cards\{[\s\S]*?flex-direction:column/);
  assert.match(css, /#releases \.release,[\s\S]*?height:auto!important/);
  assert.match(css, /#releases \.release>\.mw-ig,[\s\S]*?display:none!important/);
  assert.match(js, /items\.filter\(\(el\) => movable\(el\) && !el\.closest\("#releases"\)\)/);
  assert.match(js, /items\.filter\(\(el\) => !el\.closest\("#releases"\)\)\.forEach/);
  assert.match(js, /if \(el\.closest\("#releases"\)\) return; \/\/ release rows size only with their parent panel/);
});
