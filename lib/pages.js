// What ties the page files in src/hacks/ to the hacks repository: their "hack" lines and their screenshots.
import fs from "node:fs";
import path from "node:path";

const hackOf = (text) => text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1].match(/^hack:\s*["']?([\w.-]+)/m)?.[1];

/** Throws when a page's hack is not a released one. Returns the released games that have no page. */
export function checkPages(dir, hacks, repo) {
  const noPage = new Set(Object.keys(hacks));
  for (const name of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
    const game = hackOf(fs.readFileSync(path.join(dir, name), "utf8"));
    if (!game) throw new Error(`src/hacks/${name}: needs a line "hack: <the game's folder name>"`);
    if (!Object.hasOwn(hacks, game)) throw new Error(`src/hacks/${name}: no released hack "${game}" in ${repo}`);
    noPage.delete(game);
  }
  return [...noPage];
}

/** Copies a screenshot (or clip) into the built site and returns its address. */
export function copyShot(outDir, hacks, file, game, slug) {
  const from = path.join(hacks[game].shotsDir, file), to = `/assets/shots/${slug}/${file}`;
  if (!fs.existsSync(from)) throw new Error(`src/hacks/${slug}.md: no screenshot "${file}" in ${hacks[game].shotsDir}`);
  fs.mkdirSync(path.dirname(path.join(outDir, to)), { recursive: true });
  fs.copyFileSync(from, path.join(outDir, to));
  return to;
}
