import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");

test("AI buttons check for a provider key before saying a prompt was sent", () => {
  assert.match(read("site.js"), /window\.mwNeedsKey =/);
  for (const f of ["ai-director.js", "cardstudio.js", "youtube-lab.js"]) assert.match(read(f), /window\.mwNeedsKey\?\.\(\)/, f);
});
