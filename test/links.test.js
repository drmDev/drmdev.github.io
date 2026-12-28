import test from "node:test";
import assert from "node:assert/strict";
import { newTabs } from "../lib/links.js";

const SITE = "https://drmdev.github.io";

test("links to other sites open in a new tab", () => {
  assert.equal(newTabs('<a class="x" href="https://example.com/a?b=1&amp;c=2">Go</a>', SITE),
    '<a class="x" href="https://example.com/a?b=1&amp;c=2" target="_blank" rel="noopener">Go</a>');
});

test("links inside the site, downloads and links with their own target stay as they are", () => {
  for (const a of ['<a href="/hacks/">', '<a href="#rom">', `<a href="${SITE}/blog/">`, '<a href="https://github.com/x/releases/download/v1/v1.zip">',
    '<a href="https://example.com/" target="_self">', '<article class="post">']) assert.equal(newTabs(a, SITE), a);
});
