// Checks the site's snapshot and read actions. Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ContentActions, PageActions } from "../site-actions.js";

const snapshot = JSON.parse(await readFile(new URL("../site-content.json", import.meta.url), "utf8"));
ContentActions.useSnapshot(snapshot);

test("search finds the custom song page", async () => {
  const out = await ContentActions.search({ query: "custom Bengali song request" });
  assert.equal(out.results[0].title.includes("Custom"), true);
});

test("records list every release and filter by id", async () => {
  const all = await ContentActions.records({ collection: "releases" });
  assert.equal(JSON.stringify(all).includes("Oshikaar"), true);
  const one = await ContentActions.records({ collection: "releases", id: "krishno-pokhho" });
  assert.equal(JSON.stringify(one).includes("Krishno Pokhho"), true);
  assert.equal(JSON.stringify(all).includes("A DENIAL"), false);
});

test("the network file lists the site tools", async () => {
  const net = JSON.parse(await readFile(new URL("../moonwater_visions.network.json", import.meta.url), "utf8"));
  assert.deepEqual(net.tools[0].tools.sort(), ["website_fill_song_brief", "website_get_site_records", "website_match_releases", "website_search_site_content", "website_set_atmosphere", "website_show_release"]);
});

test("match_releases filters by format and keyword", async () => {
  const f = await PageActions.match({ format: "9:16" });
  assert.deepEqual(f.matches.map((r) => r.id), ["california-kokhe"]);
  const k = await PageActions.match({ keyword: "grunge" });
  assert.deepEqual(k.matches.map((r) => r.id), ["oshikaar"]);
});

test("no action can submit a request or run irreversibly", async () => {
  const defs = [];
  PageActions.register({ register: (d) => defs.push(d) });
  assert.equal(defs.every((d) => d.effect !== "irreversible"), true);
  assert.equal((await PageActions.fill({ recipient: "x" })).ok, false);
});

test("every release has an https YouTube link and the two new songs are listed", async () => {
  const all = (await ContentActions.records({ collection: "releases" })).records ?? snapshot.records.releases;
  const list = snapshot.records.releases;
  assert.deepEqual(list.map((r) => r.id), ["oshikaar", "california-kokhe", "krishno-pokhho", "niraala", "dhon"]);
  assert.equal(list.every((r) => /^https:\/\/youtu\.be\//.test(r.watch)), true);
  assert.equal(JSON.stringify(all).includes("Niraala"), true);
});
