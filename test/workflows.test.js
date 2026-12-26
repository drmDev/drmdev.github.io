import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (name) => fs.readFileSync(new URL(`../.github/workflows/${name}`, import.meta.url), "utf8");

// GitHub disables a workflow with a schedule after 60 days without activity in the repository. If that were deploy.yml,
// a push or website.py in the hacks repository could no longer publish the site either.
test("the nightly schedule is not in the workflow that publishes the site", () => {
  assert.doesNotMatch(read("deploy.yml"), /^\s+schedule:/m);
  for (const event of ["push", "workflow_dispatch", "workflow_call"]) assert.match(read("deploy.yml"), new RegExp(`^  ${event}:`, "m"));
  assert.match(read("nightly.yml"), /^  schedule:/m);
  assert.match(read("nightly.yml"), /uses: \.\/\.github\/workflows\/deploy\.yml/);
});
