// Checks the site's snapshot and read actions. Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ContentActions } from "../site-actions.js";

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
});

test("the network file lists only the two read tools", async () => {
  const net = JSON.parse(await readFile(new URL("../moonwater_visions.network.json", import.meta.url), "utf8"));
  assert.deepEqual(net.tools[0].tools.sort(), ["website_get_site_records", "website_search_site_content"]);
});
