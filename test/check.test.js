import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

function check(link) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "check-"));
  try {
    fs.writeFileSync(path.join(dir, "page.njk"), `<a href="${link}">link</a>`);
    return spawnSync(process.execPath, ["lib/check.js", dir]).status;
  } finally {
    fs.rmSync(dir, { recursive: true });
  }
}

test("only the ROM hacking forum is allowed on RetroGameTalk", () => {
  assert.equal(check("https://retrogametalk.com/forums/romhacking-talk.84/"), 0);
  for (const l of ["https://retrogametalk.com/", "https://retrogametalk.com/repo/", "https://retrogametalk.com/forums/romhacking-talk.84/page-2", "https://www.retrogametalk.com/forums/romhacking-talk.84/"]) assert.equal(check(l), 1, l);
});
