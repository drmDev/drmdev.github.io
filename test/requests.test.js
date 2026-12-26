import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadRequests, sortIssues } from "../lib/requests.js";

const issue = (number, title, ...labels) => ({ number, title, labels: labels.map((name) => ({ name })) });
const BATMAN = issue(8, "Batman Returns (SNES): AI co-op", "queued");

test("labels decide where a request goes, oldest first", () => {
  assert.deepEqual(sortIssues([
    issue(10, "Ikari Warriors II: Victory Road (NES): AI co-op", "queued"), BATMAN,
    issue(9, "Warpman (NES): AI co-op", "queued", "cooking"), issue(3, "It flashes", "bug"),
    { ...issue(4, "A pull request", "queued"), pull_request: true },
  ]), {
    cooking: [{ number: 9, game: "Warpman", console: "NES", what: "AI co-op" }],
    queued: [{ number: 8, game: "Batman Returns", console: "SNES", what: "AI co-op" }, { number: 10, game: "Ikari Warriors II: Victory Road", console: "NES", what: "AI co-op" }],
  });
});

test("a request with another kind of title stops the build", () => {
  assert.throws(() => sortIssues([issue(8, "Batman please", "queued")]), /#8 "Batman please"/);
});

const answer = (body) => async () => ({ ok: true, json: async () => body });
const down = async () => { throw new Error("offline"); };
function cacheFile(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "requests-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return path.join(dir, "a/requests.json");
}

test("on a PC the last copy is used while fresh and when GitHub is down", async (t) => {
  const cache = cacheFile(t), opts = { cache, strict: false, token: "" };
  await assert.rejects(loadRequests({ ...opts, get: down }), /offline/);
  const first = await loadRequests({ ...opts, get: answer([BATMAN]) });
  assert.equal(first.queued[0].game, "Batman Returns");
  assert.deepEqual(await loadRequests({ ...opts, get: answer([]) }), first);
  fs.utimesSync(cache, 0, 0);
  assert.deepEqual(await loadRequests({ ...opts, get: down }), first);
  assert.deepEqual((await loadRequests({ ...opts, get: answer([]) })).queued, []);
});

test("publishing never uses the copy", async (t) => {
  const cache = cacheFile(t);
  await loadRequests({ cache, strict: false, get: answer([BATMAN]) });
  await assert.rejects(loadRequests({ cache, strict: true, get: down }), /Can't read the game requests/);
});

test("a token that GitHub refuses is left out, and all pages are read", async () => {
  const seen = [];
  const get = async (url, { headers }) => {
    if (headers.authorization) return { ok: false, status: 403 };
    seen.push(url.match(/&page=(\d+)/)[1]);
    return { ok: true, json: async () => seen.length === 1 ? Array.from({ length: 100 }, (_, i) => issue(100 + i, "Bug")) : [BATMAN] };
  };
  assert.equal((await loadRequests({ strict: true, token: "x", get })).queued.length, 1);
  assert.deepEqual(seen, ["1", "2"]);
});
