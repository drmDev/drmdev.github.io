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

/** Newest release of each game, by version: { game: { tag, version, date } }. */
function newestReleases(repo) {
  const newest = {};
  for (const line of git(repo, "for-each-ref", "--format=%(refname:strip=2) %(creatordate:short)", "refs/tags").split("\n")) {
    const m = line.match(/^((.+)-(v\d+(?:\.\d+)*)) (\S+)$/);
    if (!m) continue;
    const [, tag, game, version, date] = m;
    if (!newest[game] || version.localeCompare(newest[game].version, "en", { numeric: true }) > 0) newest[game] = { tag, version, date };
  }
  return newest;
}

/** The readme and the main patch in a tag. The game's folder may have been somewhere else at the time. */
function filesInTag(repo, tag, game) {
  const dist = git(repo, "ls-tree", "-r", tag).split("\n").flatMap((line) => {
    const [, hash, file] = line.match(/^\S+ blob (\S+)\t(.+)$/) ?? [];
    return file && `/${path.posix.dirname(file)}`.endsWith(`/${game}/dist`) ? [{ hash, name: path.posix.basename(file) }] : [];
  });
  const readme = dist.find((f) => f.name === "readme.txt"), patches = dist.filter((f) => PATCH.test(f.name));
  if (!readme || patches.length !== 1) throw new Error(`${tag}: expected readme.txt and one patch in ${game}/dist, found ${dist.map((f) => f.name).join(", ") || "nothing"}`);
  return { readme, patch: patches[0] };
}

function loadHack(repo, folder, { tag, version, date }) {
  const dist = path.join(folder, "dist");
  const released = filesInTag(repo, tag, path.basename(folder));
  // Unreleased work stays off the site: a patch that differs from the released one means the readme may describe it.
  const patches = fs.readdirSync(dist).filter((name) => PATCH.test(name));
  const same = patches.length === 1 && git(repo, "hash-object", "--no-filters", path.join(dist, patches[0])).trim() === released.patch.hash;
  const text = same ? fs.readFileSync(path.join(dist, "readme.txt"), "utf8") : git(repo, "cat-file", "blob", released.readme.hash);
  return { ...parseReadme(text), release: tag, version, released: date, patch: released.patch.name, shotsDir: path.join(folder, "screenshots") };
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
