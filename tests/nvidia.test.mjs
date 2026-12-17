import test from "node:test";
import assert from "node:assert/strict";
import { handle } from "../api/nvidia.mjs";

const request = (path, { method = "POST", key = "nvapi-test_123", headers = {} } = {}) =>
  new Request(`https://site.example/api/nvidia?path=${path}`, {
    method,
    headers: { authorization: `Bearer ${key}`, host: "site.example", ...headers },
    body: method === "POST" ? "{}" : undefined,
  });
const never = () => assert.fail("upstream must not be called");

test("relays chat to NVIDIA and keeps the stream", async () => {
  let seen;
  const res = await handle(request("chat/completions"), async (url, init) => {
    seen = { url, auth: init.headers.Authorization };
    return new Response("data: [DONE]\n\n", { headers: { "content-type": "text/event-stream" } });
  });
  assert.equal(seen.url, "https://integrate.api.nvidia.com/v1/chat/completions");
  assert.equal(seen.auth, "Bearer nvapi-test_123");
  assert.equal(res.headers.get("content-type"), "text/event-stream");
  assert.equal(await res.text(), "data: [DONE]\n\n");
});

test("refuses other paths, other keys, other sites and wrong methods", async () => {
  assert.equal((await handle(request("embeddings"), never)).status, 404);
  assert.equal((await handle(request("constructor"), never)).status, 404);
  assert.equal((await handle(request("chat/completions", { key: "sk-or-abc" }), never)).status, 401);
  assert.equal((await handle(request("chat/completions", { headers: { origin: "https://evil.example" } }), never)).status, 403);
  assert.equal((await handle(request("models"), never)).status, 405);
});
