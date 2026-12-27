// Stops the build (and a commit, through .githooks/pre-commit) when there is a ROM in the folder
// or a link to one, or a link inside the site that goes nowhere. Lists the TODOs still open.
//   node lib/check.js [folders...]      default: the whole project
import fs from "node:fs";
import path from "node:path";

const ROM = /\.(nes|fds|unf|unif|sfc|smc|fig|swc|gen|smd|32x|bin|gb|gbc|gba|sms|gg|pce|n64|z64|v64|nds|iso|cue|chd|rom)$/i;
const ARCHIVE = /\.(zip|7z|rar)$/i;
const DOWNLOADS = "https://github.com/drmDev/RetroGameHacksNP/releases/download/";
const BLOCKED = ["retrogametalk.com"]; // pages that may offer patched ROMs
const ALLOWED = ["https://retrogametalk.com/forums/romhacking-talk.84/"]; // exact addresses on those sites that are fine: the forum where people leave requests
const SKIP = new Set(["node_modules", ".git", "_site"]); // _site is checked when it is named itself
const MAX = 5 * 1024 * 1024;

const problems = [], todos = [];
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  SKIP.has(e.name) ? [] : e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);

function isRom(buf) {
  if (buf.subarray(0, 4).toString("latin1") === "NES\x1a" || buf.subarray(0, 4).toString("latin1") === "FDS\x1a") return true;
  if (buf.subarray(0x100, 0x104).toString("latin1") === "SEGA") return true;
  return [0x7fdc, 0xffdc, 0x81dc, 0x101dc].some((a) => // SNES: checksum and its complement
    buf.length >= 0x40000 && (buf.readUInt16LE(a) ^ buf.readUInt16LE(a + 2)) === 0xffff);
}

function badLink(url) {
  let u;
  try { u = new URL(url, "https://site.invalid"); } catch { return "is not a valid address"; }
  const p = decodeURIComponent(u.pathname);
  if (ROM.test(p)) return "points to a ROM file";
  if (ARCHIVE.test(p) && !u.href.startsWith(DOWNLOADS)) return "is an archive that is not one of your release zips";
  if (!ALLOWED.includes(u.href) && BLOCKED.some((h) => u.hostname === h || u.hostname.endsWith("." + h))) return "is on a site that may offer patched ROMs";
}

for (const root of process.argv.length > 2 ? process.argv.slice(2) : ["."]) {
  for (const file of walk(root)) {
    const buf = fs.readFileSync(file);
    if (ROM.test(file) || isRom(buf)) problems.push(`${file}: this is a ROM`);
    else if (ARCHIVE.test(file)) problems.push(`${file}: archives don't belong here, link to the GitHub release`);
    else if (buf.length > MAX) problems.push(`${file}: over 5 MB`);
    if (/\.(md|njk|html|xml|json)$/i.test(file)) {
      const text = buf.toString("utf8").replace(/&amp;/g, "&");
      const links = [...text.matchAll(/(?:href|src)="([^"{]+)"/g), ...text.matchAll(/\]\(<?([^)>\s]+)>?[^)]*\)/g), ...text.matchAll(/(https?:\/\/[^\s"'<>)\]{]+)/g), ...text.matchAll(/(https?:\/\/[^\s"<>{]+?\.\w+)(?=\)*(?:[\s"<>\]]|$))/g)].map((m) => m[1]);
      for (const l of new Set(links)) {
        const why = badLink(l);
        if (why) problems.push(`${file}: ${l} ${why}`);
        if (file.endsWith(".html") && l.startsWith("/") && !l.startsWith("//")) {
          const target = path.join(root, decodeURIComponent(l.split(/[?#]/)[0]));
          if (!fs.existsSync(target.endsWith(path.sep) ? path.join(target, "index.html") : target)) problems.push(`${file}: ${l} doesn't exist`);
        }
      }
      if (file.endsWith(".html")) for (const m of text.matchAll(/<mark class="todo">(.*?)<\/mark>/gs)) todos.push(`${file}: ${m[1].trim()}`);
    }
  }
}
if (todos.length) console.log(`Open TODOs (${todos.length}):\n  ${todos.join("\n  ")}`);
if (problems.length) {
  console.error(`\nSTOPPED, ${problems.length} problem(s):\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log("Check passed: no ROMs, no ROM links, no broken links inside the site.");
