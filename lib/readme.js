// A hack's dist/readme.txt as data and as HTML. The format is the one release.py checks in RetroGameHacksNP.
const ROM_KEYS = { Game: "game", Format: "format", Size: "size", CRC32: "crc32", MD5: "md5", "SHA-1": "sha1", "Headerless CRC32": "headerless" };
const OWN_SECTIONS = ["ROM REQUIRED", "HOW TO PATCH", "NEW RELEASES"]; // hack.njk has its own versions of these

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const sentenceCase = (s) => s[0].toUpperCase() + s.slice(1).toLowerCase();
/** "- Label: text" as [label, text], or null. */
const labelled = (line) => line.match(/^- ([^:]+): (.+)$/)?.slice(1) ?? null;

// The same rule as is_heading in release.py.
const isHeading = (lines, i) => i > 0 && !lines[i - 1].trim() && !lines[i].startsWith("-")
  && (lines[i].match(/[A-Z]/g) ?? []).length >= 3 && !/[a-z]/.test(lines[i]);

function trimBlank(lines) {
  const used = lines.map((l) => l.trim() !== "");
  return used.includes(true) ? lines.slice(used.indexOf(true), used.lastIndexOf(true) + 1) : [];
}

export function parseReadme(text) {
  const [title, ...lines] = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  const intro = [], sections = [];
  let current = intro, tested;
  lines.forEach((line, i) => {
    if (isHeading(lines, i)) sections.push({ name: line.trim(), lines: current = [] });
    else if (!tested && line.startsWith("Tested in")) tested = line.trim();
    else current.push(line);
  });
  for (const s of sections) s.lines = trimBlank(s.lines);

  const linesOf = (name) => sections.find((s) => s.name === name)?.lines ?? [];
  const rom = {}, notes = [];
  for (const line of linesOf("ROM REQUIRED")) {
    const pair = labelled(line);
    if (!pair) notes.push(line.trim());
    else if (ROM_KEYS[pair[0]]) rom[ROM_KEYS[pair[0]]] = pair[1].trim();
  }
  rom.note = notes.filter(Boolean).join(" ");
  const patched = linesOf("HOW TO PATCH").map(labelled).find((pair) => pair?.[0] === "Patched CRC32")?.[1];
  return { title: title.trim(), intro: intro.filter((l) => l.trim()), sections, rom, patched: patched?.match(/[0-9A-F]{8}/gi) ?? [], tested };
}

const plainItem = (line) => `<li>${esc(line.slice(2))}</li>`;
const boldItem = (line) => {
  const pair = labelled(line);
  return pair ? `<li><strong>${esc(pair[0])}:</strong> ${esc(pair[1])}</li>` : plainItem(line);
};
const bulletList = (item) => (lines) => `<ul>\n${lines.map(item).join("\n")}\n</ul>`;
const keyList = (lines) => lines.every(labelled)
  ? `<dl class="keys">\n${lines.map(labelled).map(([key, does]) => `<div><dt>${esc(key)}</dt><dd>${esc(does)}</dd></div>`).join("\n")}\n</dl>`
  : bulletList(boldItem)(lines);

/** One <p> per text line, and `list` for each run of "- " lines. */
function blocks(lines, list) {
  const out = [];
  let items = [];
  for (const line of [...lines, ""]) {
    if (line.startsWith("- ")) { items.push(line); continue; }
    if (items.length) out.push(list(items));
    items = [];
    if (line.trim()) out.push(`<p>${esc(line.trim())}</p>`);
  }
  return out;
}

export function toHtml({ intro, sections }, { showIntro = false } = {}) {
  const isControls = (s) => /^CONTROLS\b/.test(s.name), isFeatures = (s) => s.name === "WHAT'S CHANGED";
  const features = sections.filter(isFeatures), controls = sections.filter(isControls);
  const rest = sections.filter((s) => !isFeatures(s) && !isControls(s) && !OWN_SECTIONS.includes(s.name));
  const out = showIntro ? blocks(intro, bulletList(plainItem)) : [];
  for (const s of features) out.push("<h2>Features</h2>", ...blocks(s.lines, bulletList(boldItem)));
  if (controls.length) out.push("<h2>Controls</h2>");
  for (const s of controls) {
    const group = s.name.match(/\((.+)\)$/)?.[1];
    if (group) out.push(`<h3>${esc(sentenceCase(group))}</h3>`);
    out.push(...blocks(s.lines, keyList));
  }
  for (const s of rest) out.push(`<h2>${esc(sentenceCase(s.name))}</h2>`, ...blocks(s.lines, bulletList(plainItem)));
  return out.join("\n");
}
