import test from "node:test";
import assert from "node:assert/strict";
import { creditsHtml, parseReadme, toHtml } from "../lib/readme.js";

const README = `Super Game - Co-op

Play it with a friend.

Or with the computer.

CONTROLS (CONTROLLER 1)
- B: Fire (hold)
- Left/Right: Move

CONTROLS (CONTROLLER 2)
- Start: Join

WHAT'S CHANGED
- Partner: He helps you: always.
- A plain change.
The rest of the game is unchanged.

CO-OP NOTES
- He blinks when he can't be hurt: after joining you.

ROM REQUIRED
Apply the patch to this exact ROM.
- Game: Super Game (USA)
- System: Nintendo Entertainment System (NES)
- Format: .nes with 16-byte iNES header
- Size: 262,160 bytes
- CRC32: ADA49341
- MD5: 1C1E436FCD3D53408764A83D4B08F98C
- SHA-1: 26E184E350F50BFA06038379A84F3B685B7509B8
- Headerless CRC32: 161D717B

Other versions won't work.

HOW TO PATCH
Apply Super Game - Co-op.ips to a copy of your original ROM.
- Patched CRC32: BC98C4C2, F1A28375

Tested in BizHawk (NesHawk core).

OPTIONAL PATCH: SWAPPED BUTTONS
Only use this if you want it.

NEW RELEASES
Watch the repository.
`;
const page = (body) => toHtml(parseReadme(`Title\n\nIntro.\n\n${body}`));

test("parses title, intro, rom and patched", () => {
  const r = parseReadme(README);
  assert.equal(r.title, "Super Game - Co-op");
  assert.deepEqual(r.intro, ["Play it with a friend.", "Or with the computer."]);
  assert.deepEqual(r.sections.map((s) => s.name), ["CONTROLS (CONTROLLER 1)", "CONTROLS (CONTROLLER 2)", "WHAT'S CHANGED",
    "CO-OP NOTES", "ROM REQUIRED", "HOW TO PATCH", "OPTIONAL PATCH: SWAPPED BUTTONS", "NEW RELEASES"]);
  assert.deepEqual(r.sections[0].lines, ["- B: Fire (hold)", "- Left/Right: Move"]);
  assert.deepEqual(r.rom, {
    game: "Super Game (USA)",
    format: ".nes with 16-byte iNES header",
    size: "262,160 bytes",
    crc32: "ADA49341",
    md5: "1C1E436FCD3D53408764A83D4B08F98C",
    sha1: "26E184E350F50BFA06038379A84F3B685B7509B8",
    headerless: "161D717B",
    note: "Apply the patch to this exact ROM. Other versions won't work.",
  });
  assert.deepEqual(r.patched, ["BC98C4C2", "F1A28375"]);
  assert.equal(r.tested, "Tested in BizHawk (NesHawk core).");
});

test("checksums are capitals, whatever the readme has", () => {
  const lower = README.replace(/^- (.*CRC32|MD5|SHA-1): .*$/gm, (line, key) => `- ${key}: ${line.slice(key.length + 4).toLowerCase()}`);
  assert.match(lower, /ada49341/);
  assert.deepEqual(parseReadme(lower).rom, parseReadme(README).rom);
  assert.deepEqual(parseReadme(lower).patched, ["BC98C4C2", "F1A28375"]);
});

test("patch notes: what HOW TO PATCH says beyond the usual steps", () => {
  const notes = (body) => parseReadme(`Title\n\nIntro.\n\nHOW TO PATCH\n${body}\n- Patched CRC32: 11111111\n\nTested in BizHawk.`).patchNotes;
  assert.deepEqual(notes("Apply Dr. Game - X.ips to a copy of your original ROM using Floating IPS, Lunar IPS, or ROM Patcher JS."), []);
  assert.deepEqual(notes("Apply X.bps to a copy of your original ROM using Floating IPS (Lunar IPS cannot read .bps files). If you only want Y, apply optional/Y.ips instead (not both)."),
    ["If you only want Y, apply optional/Y.ips instead (not both)."]);
  assert.deepEqual(notes("Patch file: X.ips\n\nUse any IPS patcher, for example:\n- Lunar IPS\n\nPatch a copy of your ROM, not the original. It needs SA-1.\n\nPut a controller in port 1. No Zapper."),
    ["It needs SA-1.", "Put a controller in port 1. No Zapper."]);
  assert.deepEqual(notes("Apply X.ips to a copy of your ROM using:\n- Lunar IPS\n\nSave the patched ROM as X.nes and enjoy."), []);
  // Unusual wording is never dropped.
  for (const line of ["Apply A.ips to a copy of your original ROM (it must have a header) using Floating IPS.",
    "Apply optional/B.ips to a copy of the already patched ROM if you want B.", "Save the patched ROM as A.nes. It needs a mapper 4 cart."])
    assert.deepEqual(notes(line), [line]);
  assert.deepEqual(notes("- On a flash cart, turn off the header option."), ["On a flash cart, turn off the header option."]);
  assert.deepEqual(parseReadme("Title\n\nIntro.").patchNotes, []);
});

test("CRLF gives the same result as LF", () => {
  assert.deepEqual(parseReadme(README.replaceAll("\n", "\r\n")), parseReadme(README));
});

test("a byte order mark is not part of the title", () => {
  assert.equal(parseReadme(`\uFEFF${README}`).title, "Super Game - Co-op");
});

test("tested is found in any section and removed from it", () => {
  const r = parseReadme("Title\n\nIntro.\n\nNOTES\nOne.\n\nTested in BizHawk.\n\nTwo.\n");
  assert.equal(r.tested, "Tested in BizHawk.");
  assert.deepEqual(r.sections[0].lines.filter(Boolean), ["One.", "Two."]);
  assert.equal(parseReadme("Title\n\nIntro.\n").tested, undefined);
});

test("a heading needs a blank line before it, three capitals and no lowercase", () => {
  const r = parseReadme("Title\n\nIntro.\nNOT ONE\n\nA+B\n\n- NOT THIS\n\nNor THIS\n\nWHY?\nBecause.\n");
  assert.deepEqual(r.sections, [{ name: "WHY?", lines: ["Because."] }]);
});

test("controls groups become h3 and key rows", () => {
  const html = toHtml(parseReadme(README));
  assert.equal(html.match(/<h2>Controls<\/h2>/g).length, 1);
  assert.ok(html.includes("<h3>Controller 1</h3>"));
  assert.ok(html.includes("<h3>Controller 2</h3>"));
  assert.match(html, /<dl class="keys">\s*<div><dt>B<\/dt><dd>Fire \(hold\)<\/dd><\/div>/);
});

test("no CONTROLS section, no Controls heading", () => {
  assert.doesNotMatch(page("WHAT'S CHANGED\nAll."), /Controls/);
});

test("features come first, then controls, then the rest; the page's own sections are left out", () => {
  const h2 = (html) => [...html.matchAll(/<h2>(.*?)<\/h2>/g)].map((m) => m[1]);
  const html = toHtml(parseReadme(README));
  assert.deepEqual(h2(html), ["Features", "Controls", "Co-op notes", "Optional patch: swapped buttons"]);
  assert.doesNotMatch(html, /ADA49341|BC98C4C2|Watch the repository|Tested in/);
});

test("the intro shows only when asked for", () => {
  const r = parseReadme(README);
  assert.doesNotMatch(toHtml(r), /Play it with a friend/);
  assert.ok(toHtml(r, { showIntro: true }).startsWith("<p>Play it with a friend.</p>\n<p>Or with the computer.</p>\n<h2>Features</h2>"));
});

test("the readme's link to its own page is left out, other links are not", () => {
  const link = "Screenshots and updates: https://drmdev.github.io/hacks/super-game/";
  const r = parseReadme(README.replace("CONTROLS (CONTROLLER 1)", `${link}\n\nCONTROLS (CONTROLLER 1)`));
  assert.deepEqual(r, parseReadme(README));
  assert.deepEqual(parseReadme("Title\n\nSee https://drmdev.github.io/hacks/x/ too.").intro, ["See https://drmdev.github.io/hacks/x/ too."]);
});

test("a feature's label is bold, up to the first colon", () => {
  const html = toHtml(parseReadme(README));
  assert.ok(html.includes("<li><strong>Partner:</strong> He helps you: always.</li>"));
  assert.ok(html.includes("<li>A plain change.</li>"));
});

test("lines after a list are a separate paragraph", () => {
  assert.match(toHtml(parseReadme(README)), /<\/ul>\s*<p>The rest of the game is unchanged\.<\/p>/);
});

test("text between key rows splits the list", () => {
  const html = page("CONTROLS\nGame A:\n- A: Shoot\n\nGame B:\n- A: Aim");
  assert.equal(html.match(/<dl class="keys">/g).length, 2);
  assert.match(html, /<\/dl>\s*<p>Game B:<\/p>\s*<dl/);
});

test("a colon in a note is not a label", () => {
  const html = page("CO-OP NOTES\n- He blinks when he can't be hurt: after joining you.");
  assert.ok(html.includes("<li>He blinks when he can't be hurt: after joining you.</li>"));
  assert.doesNotMatch(html, /<strong>/);
});

test("names and abbreviations keep their capitals in headings", () => {
  const html = page("CPU PARTNER\nx\n\nOPTIONAL PATCH: NES CONTROLS\nx\n\nNESCAPEPLAN CO-OP FEATURES\nx\n\nAIMING IN PART II\nx\n\nSA-1 ROMANCE\nx");
  assert.deepEqual([...html.matchAll(/<h2>(.*?)<\/h2>/g)].map((m) => m[1]),
    ["CPU partner", "Optional patch: NES controls", "NescapePlan co-op features", "Aiming in part II", "SA-1 romance"]);
});

test("the readme's credits go under the page's own heading", () => {
  const r = parseReadme("Title\n\nIntro.\n\nCREDITS\nHack by X & Y.");
  assert.equal(toHtml(r), "");
  assert.equal(creditsHtml(r), "<p>Hack by X &amp; Y.</p>");
  assert.equal(creditsHtml(parseReadme("Title\n\nIntro.")), "");
});

test("special characters are escaped", () => {
  const body = ["WHAT'S CHANGED\nA <b> & *c*\n- <i>: $& <u>", "CONTROLS (<X> & Y)\n- <A>: B & C", "NOTES <Z>\nx"].join("\n\n");
  const html = page(body);
  assert.ok(html.includes("<p>A &lt;b&gt; &amp; *c*</p>"));
  assert.ok(html.includes("<li><strong>&lt;i&gt;:</strong> $&amp; &lt;u&gt;</li>"));
  assert.ok(html.includes("<div><dt>&lt;A&gt;</dt><dd>B &amp; C</dd></div>"));
  assert.ok(html.includes("&lt;x&gt; &amp; y</h3>"));
  assert.ok(html.includes("<h2>Notes &lt;z&gt;</h2>"));
});
