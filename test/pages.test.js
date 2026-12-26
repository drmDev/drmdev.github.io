import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkPages, copyShot } from "../lib/pages.js";
import pageData from "../src/hacks/hacks.11tydata.js";
import { parseReadme } from "../lib/readme.js";

function tempDir(t, files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pages-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), text);
  }
  return dir;
}

test("a page for an unknown hack stops the build", (t) => {
  const dir = tempDir(t, { "x.md": "---\nhack: y\n---\n" });
  assert.throws(() => checkPages(dir, { jackal: {} }, "C:/repo"), /src\/hacks\/x\.md: no released hack "y" in C:\/repo/);
  assert.throws(() => checkPages(dir, { jackal: {} }, "C:/repo"), /src\/hacks\/x\.md/);
});

test("a page without a hack line, or with an object's own word as name, stops the build", (t) => {
  assert.throws(() => checkPages(tempDir(t, { "x.md": "---\ntitle: X\n---\nhack: jackal\n" }), { jackal: {} }, "r"), /x\.md: .*hack/);
  assert.throws(() => checkPages(tempDir(t, { "x.md": "---\nhack: constructor\n---\n" }), { jackal: {} }, "r"), /"constructor"/);
});

test("released games without a page are returned; quotes and CRLF don't matter", (t) => {
  const dir = tempDir(t, { "a.md": "---\r\ntitle: A\r\nhack: jackal\r\n---\r\n", "b.md": "---\nhack: \"cabal\" # the NES one\n---\n", "hacks.11tydata.js": "" });
  assert.deepEqual(checkPages(dir, { jackal: {}, cabal: {}, tsb: {} }, "r"), ["tsb"]);
});

test("a screenshot is copied to the page's own address", (t) => {
  const dir = tempDir(t, { "shots/a.png": "PNG" });
  const hacks = { jackal: { shotsDir: path.join(dir, "shots") } };
  assert.equal(copyShot(path.join(dir, "out"), hacks, "a.png", "jackal", "jackal-wingman"), "/assets/shots/jackal-wingman/a.png");
  assert.equal(fs.readFileSync(path.join(dir, "out/assets/shots/jackal-wingman/a.png"), "utf8"), "PNG");
  assert.throws(() => copyShot(path.join(dir, "out"), hacks, "b.png", "jackal", "jackal-wingman"), /src\/hacks\/jackal-wingman\.md: no screenshot "b\.png"/);
});

const compute = (data) => Object.fromEntries(Object.entries(pageData.eleventyComputed).map(([key, value]) => [key, value(data)]));
const hacksRepo = { jackal: {
  ...parseReadme("Jackal - Wingman\n\nOne.\n\nTwo.\n\nWHAT'S CHANGED\nAll.\n\nROM REQUIRED\n- CRC32: E9F806A9\n\nHOW TO PATCH\n- Patched CRC32: 11111111\n\nTested in BizHawk."),
  release: "jackal-v1.2", version: "v1.2", released: "2026-12-21", patch: "Jackal.ips",
} };

test("page data comes from the readme", () => {
  assert.deepEqual(compute({ hacksRepo, hack: "jackal" }), {
    title: "Jackal - Wingman", pitch: "One. Two.", description: undefined, release: "jackal-v1.2", version: "v1.2", released: "2026-12-21", patch: "Jackal.ips",
    rom: { crc32: "E9F806A9", note: "", patched: ["11111111"] }, patch_notes: [], credits_body: "", tested: "Tested in BizHawk.", body: "<h2>Features</h2>\n<p>All.</p>",
  });
});

test("the page file's own title, pitch and tested win, and it can show the intro", () => {
  const own = compute({ hacksRepo, hack: "jackal", title: "T", pitch: "P", tested: "Tested by me.", show_intro: true });
  assert.deepEqual([own.title, own.pitch, own.description, own.tested], ["T", "P", "P", "Tested by me."]);
  assert.ok(own.body.startsWith("<p>One.</p>\n<p>Two.</p>\n<h2>Features</h2>"));
});

test("Eleventy sets a computed key that the page file doesn't have to an empty string", () => {
  const { title, pitch, tested } = compute({ hacksRepo, hack: "jackal", title: "", pitch: "", tested: "" });
  assert.deepEqual([title, pitch, tested], ["Jackal - Wingman", "One. Two.", "Tested in BizHawk."]);
});

test("no data yet: Eleventy calls these functions with nothing in them", () => {
  assert.doesNotThrow(() => compute({}));
});
