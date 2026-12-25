// Link previews (1200x630 PNG), one per page, drawn at build time from the page's title.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";

const here = path.dirname(fileURLToPath(import.meta.url));
const font = { fontFiles: [path.join(here, "card-title.ttf"), path.join(here, "card-text.ttf")], loadSystemFonts: false, defaultFontFamily: "Card Text" };
const INK = "#0a0a0a", YELLOW = "#ffd900", RED = "#e4002b", PAPER = "#ffffff";

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const text = (s, x, y, size, fill, family = "Card Title") =>
  `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}"${family === "Card Title" ? ` letter-spacing="${-size * 0.04}"` : ""} fill="${fill}">${esc(s)}</text>`;
const widthOf = (s, size, family) =>
  new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="6000" height="400">${text(s, 0, 250, size, INK, family)}</svg>`, { font }).getBBox()?.width ?? 0;

function wrap(s, size, max) {
  const lines = [];
  let line = "";
  for (const word of s.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && widthOf(next, size) > max) { lines.push(line); line = word; } else line = next;
  }
  return [...lines, line];
}

/** Writes the card and returns its path on the site. The name changes with the content, so
 *  Discord fetches a new picture when a title changes. */
export function card(outDir, title, kicker) {
  const parts = title.split(" - ");
  let size = 168, lines;
  // First try one line per part; only a long title is broken further.
  const whole = Math.floor(Math.min(162, 1090 / Math.max(...parts.map((p) => widthOf(p, 100) / 100)), 310 / (parts.length * 0.9)));
  if (whole >= 84) { size = whole; lines = parts; }
  else do { size -= 6; lines = parts.flatMap((part) => wrap(part, size, 1090)); }
  while (size > 60 && (lines.length * size * 0.9 > 310 || lines.some((l) => widthOf(l, size) > 1090)));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<rect width="1200" height="630" fill="${YELLOW}"/>
<rect x="50" y="46" width="${widthOf(kicker, 34, "Card Text") + 32}" height="54" fill="${RED}"/>${text(kicker, 66, 85, 34, PAPER, "Card Text")}
${lines.map((l, i) => text(l, 48, 130 + size * 0.76 + i * size * 0.9, size, INK)).join("")}
<rect y="510" width="1200" height="120" fill="${INK}"/>${(title === "NescapePlan" ? "" : text("NescapePlan", 50, 592, 60, YELLOW))}
</svg>`;
  const name = `og/${crypto.createHash("sha1").update(svg).digest("hex").slice(0, 12)}.png`;
  const file = path.join(outDir, name);
  if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, new Resvg(svg, { font }).render().asPng());
  }
  return `/${name}`;
}

export function siteIcon(outDir) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><rect width="180" height="180" fill="${YELLOW}"/>${text("N", 18, 142, 150, INK)}</svg>`;
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "icon.png"), new Resvg(svg, { font }).render().asPng());
}
