import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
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
const readme = (intro, patched = "11111111") => `Title\n\n${intro}\n\nWHAT'S CHANGED\nAll.\n\nROM REQUIRED\n- CRC32: E9F806A9\n\nHOW TO PATCH\n- Patched CRC32: ${patched}\n`;
const OLD_LAYOUT = "Title\n\nFEATURES\n--------\n1. All.\n\nROM REQUIRED\n------------\n  CRC32:    E9F806A9\n";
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

test("different patch contents: newest committed readme that goes with the released patch", (t) => {
  const repo = tempRepo(t);
  repo.write({ "jackal/dist/readme.txt": OLD_LAYOUT, "jackal/dist/Jackal.ips": "PATCH1" });
  repo.commit();
  repo.tag("jackal-v1.0");
  repo.remove("jackal");
  repo.write({ [`${JACKAL}/readme.txt`]: readme("Moved."), [`${JACKAL}/Jackal.ips`]: "PATCH1" });
  repo.commit();
  repo.write({ [`${JACKAL}/readme.txt`]: readme("Fixed wording.", "22222222") });
  repo.commit();
  repo.write({ [`${JACKAL}/readme.txt`]: readme("Not out yet.", "33333333"), [`${JACKAL}/Jackal.ips`]: "PATCH2" });
  const check = () => {
    const { jackal } = loadHacks(repo.dir);
    assert.deepEqual(jackal.intro, ["Fixed wording."]);
    assert.deepEqual(jackal.patched, ["22222222"]);
    assert.equal(jackal.rom.crc32, "E9F806A9");
  };
  check(); // only rebuilt on disk
  repo.commit();
  check(); // committed
  repo.write({ [`${JACKAL}/readme.txt`]: readme("Still not out.") });
  repo.commit();
  check();
});

for (const [what, change] of [
  ["changed", (repo) => repo.write({ [`${JACKAL}/optional/Part.ips`]: "PART2" })],
  ["added", (repo) => repo.write({ [`${JACKAL}/optional/Extra.ips`]: "EXTRA" })],
  ["removed", (repo) => repo.remove(`${JACKAL}/optional/Part.ips`)],
]) test(`optional patch ${what}: its readme stays off the site`, (t) => {
  const repo = tempRepo(t);
  repo.write({ [`${JACKAL}/readme.txt`]: readme("Released."), [`${JACKAL}/Jackal.ips`]: "PATCH1", [`${JACKAL}/optional/Part.ips`]: "PART" });
  repo.commit();
  repo.tag("jackal-v1.0");
  change(repo);
  repo.write({ [`${JACKAL}/readme.txt`]: readme("Not out yet.") });
  repo.commit();
  assert.deepEqual(loadHacks(repo.dir).jackal.intro, ["Released."]);
});

test("a readme without the ROM's CRC32 or WHAT'S CHANGED stops the build", (t) => {
  const repo = tempRepo(t);
  repo.write({ [`${JACKAL}/readme.txt`]: OLD_LAYOUT, [`${JACKAL}/Jackal.ips`]: "PATCH1" });
  repo.commit();
  repo.tag("jackal-v1.0");
  assert.throws(() => loadHacks(repo.dir), /readme\.txt has no .*CRC32.* and no WHAT'S CHANGED/);
  repo.write({ [`${JACKAL}/readme.txt`]: readme("Not out yet."), [`${JACKAL}/Jackal.ips`]: "PATCH2" });
  repo.commit();
  assert.throws(() => loadHacks(repo.dir), /in jackal-v1\.0 has no .*CRC32/); // nothing newer goes with v1.0
  repo.write({ [`${JACKAL}/readme.txt`]: readme("x").replace("WHAT'S CHANGED", "NEWS"), [`${JACKAL}/Jackal.ips`]: "PATCH1" });
  assert.throws(() => loadHacks(repo.dir), /WHAT'S CHANGED/);
});

test("a readme without the patched ROM's checksum stops the build", (t) => {
  const repo = tempRepo(t);
  repo.write({ [`${JACKAL}/readme.txt`]: readme("New.").replace(/^- Patched.*\n/m, ""), [`${JACKAL}/Jackal.ips`]: "PATCH1" });
  repo.commit();
  repo.tag("jackal-v1.0");
  assert.throws(() => loadHacks(repo.dir), /readme\.txt has no "- Patched CRC32: \.\.\." line in HOW TO PATCH, so/);
});

test("different patch contents in a clone without history: says to fetch it", (t) => {
  const repo = tempRepo(t), clone = fs.mkdtempSync(path.join(os.tmpdir(), "hacks-clone-"));
  t.after(() => fs.rmSync(clone, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));
  repo.write({ [`${JACKAL}/readme.txt`]: OLD_LAYOUT, [`${JACKAL}/Jackal.ips`]: "PATCH1" });
  repo.commit();
  repo.tag("jackal-v1.0");
  repo.write({ [`${JACKAL}/readme.txt`]: readme("Fixed.") });
  repo.commit();
  repo.write({ [`${JACKAL}/readme.txt`]: readme("Not out yet."), [`${JACKAL}/Jackal.ips`]: "PATCH2" });
  repo.commit();
  const git = (...args) => execFileSync("git", ["-C", clone, ...args], { stdio: "pipe" });
  execFileSync("git", ["clone", "-q", "--depth", "1", pathToFileURL(repo.dir).href, clone], { stdio: "pipe" });
  git("fetch", "-q", "--tags", "--depth", "1");
  assert.throws(() => loadHacks(clone), /git fetch --unshallow --tags/);
  git("fetch", "-q", "--unshallow", "--tags");
  assert.deepEqual(loadHacks(clone).jackal.intro, ["Fixed."]);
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
