import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { loadHacks, repoPath } from "../lib/hacks-repo.js";

/** A small git repository in a temporary folder, removed after the test. */
function tempRepo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hacks-repo-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));
  const git = (args, env = {}) => execFileSync("git", ["-C", dir, "-c", "user.name=Test", "-c", "user.email=test@example.invalid",
    "-c", "commit.gpgsign=false", "-c", "tag.gpgsign=false", "-c", "core.autocrlf=false", "-c", "core.hooksPath=none", ...args],
  { env: { ...process.env, ...env }, stdio: "pipe" });
  git(["init", "-q"]);
  return {
    dir,
    remove: (name) => fs.rmSync(path.join(dir, name), { recursive: true }),
    write(files) {
      for (const [name, text] of Object.entries(files)) {
        fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
        fs.writeFileSync(path.join(dir, name), text);
      }
    },
    commit() { git(["add", "-A"]); git(["commit", "-q", "-m", "x"]); },
    tag: (name, day = "2026-12-21") => git(["tag", "-a", name, "-m", name], { GIT_COMMITTER_DATE: `${day}T12:00:00+0000` }),
  };
}
const readme = (intro) => `Title\n\n${intro}\n\nWHAT'S CHANGED\nAll.\n`;
const JACKAL = "games/nes/jackal/dist";

test("same patch contents: readme from main", (t) => {
  const repo = tempRepo(t);
  repo.write({ [`${JACKAL}/readme.txt`]: readme("Old."), [`${JACKAL}/Jackal.ips`]: "PATCH1", [`${JACKAL}/optional/Part.ips`]: "PART" });
  repo.commit();
  repo.tag("jackal-v1.2");
  repo.write({ [`${JACKAL}/readme.txt`]: readme("New.") });
  repo.commit();
  const { jackal } = loadHacks(repo.dir);
  assert.deepEqual(jackal.intro, ["New."]);
  assert.equal(jackal.title, "Title");
  assert.equal(jackal.release, "jackal-v1.2");
  assert.equal(jackal.version, "v1.2");
  assert.equal(jackal.released, "2026-12-21");
  assert.equal(jackal.patch, "Jackal.ips");
  assert.equal(jackal.shotsDir, path.join(repo.dir, "games/nes/jackal/screenshots"));
});

test("same patch contents, renamed since: readme from main, patch name from the tag", (t) => {
  const repo = tempRepo(t);
  repo.write({ [`${JACKAL}/readme.txt`]: readme("Old."), [`${JACKAL}/Jackal – old.ips`]: "PATCH1" });
  repo.commit();
  repo.tag("jackal-v1.0");
  repo.remove(`${JACKAL}/Jackal – old.ips`);
  repo.write({ [`${JACKAL}/readme.txt`]: readme("New."), [`${JACKAL}/Jackal new.ips`]: "PATCH1" });
  repo.commit();
  const { jackal } = loadHacks(repo.dir);
  assert.deepEqual(jackal.intro, ["New."]);
  assert.equal(jackal.patch, "Jackal – old.ips");
});

test("different patch contents: readme from the tag", (t) => {
  const repo = tempRepo(t);
  repo.write({ [`${JACKAL}/readme.txt`]: readme("Released."), [`${JACKAL}/Jackal.ips`]: "PATCH1" });
  repo.commit();
  repo.tag("jackal-v1.0");
  repo.write({ [`${JACKAL}/readme.txt`]: readme("Not out yet."), [`${JACKAL}/Jackal.ips`]: "PATCH2" });
  repo.commit();
  assert.deepEqual(loadHacks(repo.dir).jackal.intro, ["Released."]);
});

test("finds the tag's readme at the old path", (t) => {
  const repo = tempRepo(t);
  repo.write({ "jackal/dist/readme.txt": readme("Released."), "jackal/dist/Jackal.bps": "PATCH1" });
  repo.commit();
  repo.tag("jackal-v1.0");
  repo.remove("jackal");
  repo.write({ [`${JACKAL}/readme.txt`]: readme("Not out yet."), [`${JACKAL}/Jackal.bps`]: "PATCH2" });
  repo.commit();
  const { jackal } = loadHacks(repo.dir);
  assert.deepEqual(jackal.intro, ["Released."]);
  assert.equal(jackal.patch, "Jackal.bps");
});

test("1.10 is newer than 1.9", (t) => {
  const repo = tempRepo(t);
  repo.write({ [`${JACKAL}/readme.txt`]: readme("x"), [`${JACKAL}/Jackal.ips`]: "PATCH1" });
  repo.commit();
  // The newest version is neither the last tag made nor the last by date or name.
  repo.tag("jackal-v1.10", "2026-12-20");
  repo.tag("jackal-v1.9", "2026-12-22");
  repo.tag("jackal-v1.10-test", "2026-12-23");
  const { jackal } = loadHacks(repo.dir);
  assert.equal(jackal.version, "v1.10");
  assert.equal(jackal.released, "2026-12-20");
});

test("bad-dudes does not get bad-dudes-button-swap's release", (t) => {
  const repo = tempRepo(t);
  for (const game of ["bad-dudes", "bad-dudes-button-swap", "dudes"]) {
    repo.write({ [`games/nes/${game}/dist/readme.txt`]: readme(game), [`games/nes/${game}/dist/${game}.ips`]: game });
  }
  repo.commit();
  repo.tag("bad-dudes-v1.0");
  repo.tag("bad-dudes-button-swap-v3.0");
  const hacks = loadHacks(repo.dir);
  assert.deepEqual(Object.keys(hacks).sort(), ["bad-dudes", "bad-dudes-button-swap"]); // dudes has no release
  assert.equal(hacks["bad-dudes"].release, "bad-dudes-v1.0");
  assert.equal(hacks["bad-dudes"].patch, "bad-dudes.ips");
  assert.equal(hacks["bad-dudes-button-swap"].release, "bad-dudes-button-swap-v3.0");
});

test("missing folder", () => {
  assert.throws(() => loadHacks(path.join(os.tmpdir(), "no-such-hacks-repo")), /HACKS_REPO/);
});

test("a folder that is not the hacks repository", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "not-hacks-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  assert.throws(() => loadHacks(dir), /HACKS_REPO/);
});

test("no tags", (t) => {
  const repo = tempRepo(t);
  repo.write({ [`${JACKAL}/readme.txt`]: readme("x"), [`${JACKAL}/Jackal.ips`]: "PATCH1" });
  repo.commit();
  assert.throws(() => loadHacks(repo.dir), /git fetch --tags/);
});

test("repoPath is HACKS_REPO, or RetroGameHacks next to this project", (t) => {
  const before = process.env.HACKS_REPO;
  t.after(() => { if (before === undefined) delete process.env.HACKS_REPO; else process.env.HACKS_REPO = before; });
  process.env.HACKS_REPO = "hacks-repo";
  assert.equal(repoPath(), path.resolve("hacks-repo"));
  delete process.env.HACKS_REPO;
  assert.equal(repoPath(), path.resolve(import.meta.dirname, "../../RetroGameHacks"));
});
