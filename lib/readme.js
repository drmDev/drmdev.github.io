// A hack's dist/readme.txt as data and as HTML. The format is the one release.py checks in RetroGameHacksNP.
const ROM_KEYS = { Game: "game", Format: "format", Size: "size", CRC32: "crc32", MD5: "md5", "SHA-1": "sha1", "Headerless CRC32": "headerless" };
const HEX = ["crc32", "md5", "sha1", "headerless"]; // written in capitals, as check-rom.js compares them
const OWN_SECTIONS = ["ROM REQUIRED", "HOW TO PATCH", "NEW RELEASES", "CREDITS", "AI DISCLOSURE"]; // the page has its own versions of these

// The readme's link to its own page here, which release.py asks for: change both together.
const PAGE_LINE = /^Screenshots and updates: https:\/\/drmdev\.github\.io\/hacks\/[a-z0-9-]+\/$/;

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
// Words that keep their capitals in a heading. Text from the game's screen can't be told apart: leave it out of headings.
const NAMES = ["AI", "CPU", "NES", "SNES", "ROM", "SA-1", "II", "III", "NescapePlan"];
const sentenceCase = (s) => (s[0].toUpperCase() + s.slice(1).toLowerCase())
  .replace(new RegExp(`(?<![\\w-])(${NAMES.join("|")})(?![\\w-])`, "gi"), (word) => NAMES.find((n) => n.toLowerCase() === word.toLowerCase()));
// The parts of HOW TO PATCH that hack.njk says in its own words. They match only the usual wording: anything else
// shows on the page, because a repeated sentence does less harm than a lost one.
const TOOL = String.raw`(?:Floating IPS(?: \(Flips\))?|Lunar IPS|ROM Patcher JS(?: \(runs in your web browser\))?)`;
const PATCH_STEPS = [
  new RegExp(String.raw`^Apply (?!optional/).+?\.(?:ips|bps) to a copy of (?:your original ROM|your ROM|the [^.]+ ROM)`
    + String.raw`(?: using(?::$|(?:,? (?:or )?${TOOL})+(?: \(Lunar IPS cannot read \.bps files\))?))?(?:\.(?=\s|$)|(?<=:)$)`),
  /^Patch file: .*$/, /^Use any IPS patcher, for example:$/, /^Patch a copy of your ROM, not the original\./,
  /^Save the patched ROM as .+?\.\w+(?: and enjoy)?\.$/, new RegExp(`^- ${TOOL}$`), /^- Patched CRC32: .*$/];
const patchNote = (line) => PATCH_STEPS.reduce((rest, step) => rest.replace(step, ""), line.trim()).trim().replace(/^- /, "");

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
    else if (PAGE_LINE.test(line.trim())) return;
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
  for (const key of HEX) if (rom[key]) rom[key] = rom[key].toUpperCase();
  rom.note = notes.filter(Boolean).join(" ");
  const patchNotes = linesOf("HOW TO PATCH").map(patchNote).filter(Boolean);
  const patched = linesOf("HOW TO PATCH").map(labelled).find((pair) => pair?.[0] === "Patched CRC32")?.[1];
  return { title: title.trim(), intro: intro.filter((l) => l.trim()), sections, rom, patchNotes, patched: patched?.toUpperCase().match(/[0-9A-F]{8}/g) ?? [], tested };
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

/** The text of the CREDITS section, which goes under the page's own Credits heading; "" when there is none. */
export const creditsHtml = ({ sections }) => blocks(sections.find((s) => s.name === "CREDITS")?.lines ?? [], bulletList(plainItem)).join("\n");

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
