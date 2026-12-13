// Unit tests with a mocked fetch. They never call the network.
import { test } from "node:test";
import assert from "node:assert/strict";
import { EnDecrypt, EnDecryptError } from "../dist/index.js";

function mockFetch(status, body) {
  const calls = [];
  const impl = async (url, init) => {
    calls.push({ url, init });
    return new Response(body, { status });
  };
  return { impl, calls };
}

test("encrypt sends bearer auth and JSON to the default production base", async () => {
  const { impl, calls } = mockFetch(200, '{"1":"envelope.x"}');
  const client = new EnDecrypt({ apiKey: "ek_test_abc", fetch: impl });
  const out = await client.encrypt({ "1": "hello" });
  assert.deepEqual(out, { "1": "envelope.x" });
  assert.equal(calls[0].url, "https://en-decrypt.com/v1/encrypt");
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[0].init.headers.Authorization, "Bearer ek_test_abc");
  assert.equal(calls[0].init.headers["Content-Type"], "application/json");
  assert.deepEqual(JSON.parse(calls[0].init.body), { "1": "hello" });
});

test("custom baseUrl is used and a trailing slash is trimmed", async () => {
  const { impl, calls } = mockFetch(200, '{"1":{"plaintext":"hi","value":"v"}}');
  const client = new EnDecrypt({ apiKey: "k", baseUrl: "https://example.test/v1/", fetch: impl });
  const out = await client.decrypt({ "1": "v" });
  assert.equal(calls[0].url, "https://example.test/v1/decrypt");
  assert.equal(out["1"].plaintext, "hi");
});

test("update, updateByToken, delete and deleteByToken map to the right routes", async () => {
  const { impl, calls } = mockFetch(200, '{"value":"v2"}');
  const client = new EnDecrypt({ apiKey: "k", baseUrl: "https://example.test", fetch: impl });
  await client.update("v1", "new");
  await client.updateByToken("a/b", "new");
  await client.delete("v1");
  await client.deleteByToken("tok");
  assert.deepEqual(
    calls.map((c) => [c.init.method, c.url]),
    [
      ["PUT", "https://example.test/encrypt"],
      ["PUT", "https://example.test/encrypt/a%2Fb"],
      ["DELETE", "https://example.test/encrypt"],
      ["DELETE", "https://example.test/encrypt/tok"],
    ],
  );
  assert.deepEqual(JSON.parse(calls[0].init.body), { value: "v1", plaintext: "new" });
  assert.deepEqual(JSON.parse(calls[1].init.body), { plaintext: "new" });
  assert.equal(calls[3].init.body, undefined);
});

test("non-2xx raises EnDecryptError with status and body", async () => {
  const { impl } = mockFetch(401, "nope");
  const client = new EnDecrypt({ apiKey: "k", fetch: impl });
  await assert.rejects(client.encrypt({ "1": "x" }), (err) => {
    assert.ok(err instanceof EnDecryptError);
    assert.equal(err.status, 401);
    assert.equal(err.body, "nope");
    assert.match(err.message, /^en-decrypt HTTP 401: nope/);
    return true;
  });
});

test("empty body returns undefined and a missing apiKey throws", async () => {
  const { impl } = mockFetch(200, "");
  const client = new EnDecrypt({ apiKey: "k", fetch: impl });
  assert.equal(await client.deleteByToken("t"), undefined);
  assert.throws(() => new EnDecrypt({ apiKey: "" }), /apiKey is required/);
});
