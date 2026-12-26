// The released hacks, read from a checkout of RetroGameHacksNP: readmes, screenshots folders and release tags.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseReadme } from "./readme.js";

const NEXT_TO_SITE = fileURLToPath(new URL("../../RetroGameHacks", import.meta.url));
const PATCH = /\.(ips|bps)$/i;

export const repoPath = () => process.env.HACKS_REPO ? path.resolve(process.env.HACKS_REPO) : NEXT_TO_SITE;

const git = (repo, ...args) => execFileSync("git", ["-C", repo, "-c", "core.quotepath=off", ...args],
  { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024 });

/** Newest release of each game, by version: { game: { tag, version, date, time } }. */
function newestReleases(repo) {
  const newest = {};
  for (const line of git(repo, "for-each-ref", "--format=%(refname:strip=2) %(creatordate:short) %(creatordate:unix)", "refs/tags").split("\n")) {
    const m = line.match(/^((.+)-(v\d+(?:\.\d+)*)) (\S+) (\d+)$/);
    if (!m) continue;
    const [, tag, game, version, date, time] = m;
    if (!newest[game] || version.localeCompare(newest[game].version, "en", { numeric: true }) > 0) newest[game] = { tag, version, date, time: Number(time) };
  }
  return newest;
}

/** The readme's hash, the main patches and the optional patches of a game in a commit. The game's folder may have been somewhere else at the time. */
function distIn(repo, commit, game) {
  const dist = { patches: [], optional: [] };
  for (const line of git(repo, "ls-tree", "-r", commit).split("\n")) {
    const [, hash, file] = line.match(/^\S+ blob (\S+)\t(.+)$/) ?? [];
    if (!file) continue;
    const folder = `/${path.posix.dirname(file)}`, name = path.posix.basename(file);
    if (folder.endsWith(`/${game}/dist`)) {
      if (name === "readme.txt") dist.readme = hash;
      else if (PATCH.test(name)) dist.patches.push({ hash, name });
    } else if (folder.endsWith(`/${game}/dist/optional`) && PATCH.test(name)) dist.optional.push({ hash, name });
  }
  return dist;
}

/** The same for the files on disk, without the readme. */
function distOnDisk(repo, dist) {
  const patchesIn = (dir) => !fs.existsSync(dir) ? [] : fs.readdirSync(dir).filter((name) => PATCH.test(name))
    .map((name) => ({ name, hash: git(repo, "hash-object", "--no-filters", path.join(dir, name)).trim() }));
  return { patches: patchesIn(dist), optional: patchesIn(path.join(dist, "optional")) };
}

/** Same contents of all patches. Names don't count: a patch may have been renamed since. */
function samePatches(a, b) {
  const hashes = (patches) => patches.map((p) => p.hash).sort().join();
  return hashes(a.patches) === hashes(b.patches) && hashes(a.optional) === hashes(b.optional);
}

/**
 * The newest readme that goes with the released patches. Unreleased work stays off the site: when a patch on disk
 * differs from the released one, the readme may describe the next version, so an older commit's readme is used.
 * That is not simply the tag's readme, because the wording or the layout may have been fixed after the release.
 */
function releasedReadme(repo, folder, tag, released) {
  const dist = path.join(folder, "dist"), game = path.basename(folder);
  if (samePatches(distOnDisk(repo, dist), released)) return { text: fs.readFileSync(path.join(dist, "readme.txt"), "utf8"), from: path.join(dist, "readme.txt") };
  const later = git(repo, "log", "--format=%H", `refs/tags/${tag}..HEAD`, "--", `:(glob)**/${game}/dist/**`).split("\n").filter(Boolean);
  for (const commit of later) {
    const then = distIn(repo, commit, game);
    if (then.readme && samePatches(then, released)) return { text: git(repo, "cat-file", "blob", then.readme), from: `${game}'s readme.txt in commit ${commit.slice(0, 7)}` };
  }
  if (git(repo, "rev-parse", "--is-shallow-repository").trim() === "true") {
    throw new Error(`${game}'s patches differ from ${tag}, and ${repo} lacks the history to find the readme that goes with ${tag}. Run "git fetch --unshallow --tags" in that folder.`);
  }
  return { text: git(repo, "cat-file", "blob", released.readme), from: `${game}'s readme.txt in ${tag}` };
}

function loadHack(repo, folder, { tag, version, date, time }) {
  const game = path.basename(folder), released = distIn(repo, tag, game);
  if (!released.readme || released.patches.length !== 1) {
    throw new Error(`${tag}: expected readme.txt and one patch in ${game}/dist, found ${released.readme ? "readme.txt" : "no readme.txt"} and ${released.patches.length} patches`);
  }
  const { text, from } = releasedReadme(repo, folder, tag, released);
  const readme = parseReadme(text);
  // A readme in another layout would give a page without its ROM table or features, or one that can't recognize a patched ROM.
  const missing = [!readme.rom.crc32 && '"- CRC32: ..." line in ROM REQUIRED', !readme.patched.length && '"- Patched CRC32: ..." line in HOW TO PATCH',
    !readme.sections.some((s) => s.name === "WHAT'S CHANGED") && "WHAT'S CHANGED section"].filter(Boolean);
  if (missing.length) throw new Error(`${from} has no ${missing.join(" and no ")}, so ${game}'s page can't be built. Fix the readme, or release the new version if its patches have changed.`);
  return { ...readme, release: tag, version, released: date, time, patch: released.patches[0].name, shotsDir: path.join(folder, "screenshots") };
}

export function loadHacks(repo) {
  repo = path.resolve(repo);
  const games = path.join(repo, "games");
  if (!fs.existsSync(games)) {
    throw new Error(`No hacks in ${repo}. Clone https://github.com/drmDev/RetroGameHacksNP there, or set HACKS_REPO to the folder that has it.`);
  }
  const releases = newestReleases(repo);
  const hacks = {};
  const folders = (dir) => fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => path.join(dir, e.name));
  for (const folder of folders(games).flatMap(folders)) {
    const game = path.basename(folder);
    if (releases[game]) hacks[game] = loadHack(repo, folder, releases[game]);
  }
  if (!Object.keys(hacks).length) throw new Error(`No release tags in ${repo}. Run "git fetch --tags" in that folder.`);
  return hacks;
}
