import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import worker, { network } from "../votes/worker.js";

const SITE = "https://site.example";

/** The worker with an empty database that behaves like Cloudflare's, and a site with games 8 and 9 in the queue. */
function setUp(t) {
  const db = new DatabaseSync(":memory:");
  db.exec(fs.readFileSync(new URL("../votes/schema.sql", import.meta.url), "utf8"));
  const prepare = (sql, args = []) => ({ sql, args, bind: (...a) => prepare(sql, a) });
  const env = { SITE, SECRET: "s", DB: { prepare, batch: async (steps) => steps.map(({ sql, args }) => ({ results: db.prepare(sql).all(...args) })) } };
  t.mock.method(globalThis, "fetch", async (url) => (assert.equal(url, `${SITE}/queue.json`), Response.json([8, 9])));
  const call = async (method, path, ip = "1.2.3.4", origin = SITE) => {
    const res = await worker.fetch(new Request(`https://votes.example${path}`, { method, headers: { "cf-connecting-ip": ip, origin } }), env);
    return { status: res.status, ...await res.json() };
  };
  return { db, env, call };
}

test("one vote per game and address, and it can be taken back", async (t) => {
  const { call } = setUp(t);
  assert.deepEqual(await call("GET", "/votes"), { status: 200, counts: {}, mine: [] });
  await call("POST", "/votes/8?on=1");
  assert.deepEqual(await call("POST", "/votes/8?on=1"), { status: 200, counts: { 8: 1 }, mine: [8] });
  await call("POST", "/votes/9?on=1");
  assert.deepEqual(await call("POST", "/votes/8?on=1", "5.6.7.8"), { status: 200, counts: { 8: 2, 9: 1 }, mine: [8] });
  assert.deepEqual(await call("POST", "/votes/8?on=0"), { status: 200, counts: { 8: 1, 9: 1 }, mine: [9] });
  assert.deepEqual((await call("POST", "/votes/8?on=0")).counts, { 8: 1, 9: 1 });
});

test("other sites, games outside the queue and other addresses are refused", async (t) => {
  const { call, env } = setUp(t);
  assert.equal((await call("POST", "/votes/8?on=1", "1.2.3.4", "https://other.example")).status, 403);
  assert.equal((await call("POST", "/votes/7?on=1")).status, 404);
  assert.equal((await call("POST", "/votes/8x")).status, 404);
  assert.equal((await call("DELETE", "/votes/8")).status, 404);
  env.LIMIT = { limit: async () => ({ success: false }) };
  assert.equal((await call("POST", "/votes/8?on=1")).status, 429);
  assert.deepEqual((await call("GET", "/votes")).counts, {});
});

test("the address itself is never stored", async (t) => {
  const { call, db } = setUp(t);
  await call("POST", "/votes/8?on=1");
  const [{ voter }] = db.prepare("SELECT voter FROM votes").all();
  assert.match(voter, /^[0-9a-f]{32}$/);
});

test("an IPv6 connection counts as one, whatever address it uses", () => {
  assert.equal(network("2001:db8:0:1::5"), network("2001:0DB8:0:1:a:b:c:d"));
  assert.notEqual(network("2001:db8:0:1::5"), network("2001:db8:0:2::5"));
  assert.equal(network("::1"), "0:0:0:0");
  assert.equal(network("1.2.3.4"), "1.2.3.4");
});
