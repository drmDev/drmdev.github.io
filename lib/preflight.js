// Builds the site the way GitHub will, before a push: from commits, not from the files on disk, in temporary copies.
// Stops the push when the build on GitHub would fail. Run by the pre-push hooks of both repositories.
//   node lib/preflight.js [--site <commit>] [--hacks <commit>]      default: what is on GitHub now (origin/main)
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { repoPath } from "./hacks-repo.js";

const SITE = fileURLToPath(new URL("..", import.meta.url));
// In a hook, git sets GIT_DIR and more, which would point every git command here at the wrong repository.
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.toUpperCase().startsWith("GIT_")));
const git = (repo, ...args) => execFileSync("git", ["-C", repo, ...args], { env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

/** A copy of one commit. Its files have the line endings they have on GitHub. */
function copyOf(repo, commit, to) {
  if (!commit) git(repo, "fetch", "-q", "origin", "main");
  const hash = git(repo, "rev-parse", "--verify", `${commit ?? "origin/main"}^{commit}`);
  git(repo, "clone", "-q", "--shared", "--no-checkout", "-c", "core.autocrlf=false", repo, to);
  git(to, "checkout", "-q", "--detach", hash);
  return hash.slice(0, 7);
}

/** Runs a command; { ok, out }. */
const run = (command, cwd, more) => new Promise((done) => {
  const child = spawn(command, { cwd, shell: true, windowsHide: true, env: { ...env, ...more } });
  let out = "";
  for (const stream of [child.stdout, child.stderr]) stream.setEncoding("utf8").on("data", (text) => { out += text; });
  child.on("error", (e) => done({ ok: false, out: String(e) }));
  child.on("close", (code) => done({ ok: code === 0, out }));
});

const { values } = parseArgs({ options: { site: { type: "string" }, hacks: { type: "string" } } });
fs.mkdirSync(path.join(SITE, ".cache"), { recursive: true });
const dir = fs.mkdtempSync(path.join(SITE, ".cache", "preflight-")); // inside the project, so that node_modules is found
try {
  const site = path.join(dir, "site"), hacks = path.join(dir, "hacks");
  const what = `website ${copyOf(SITE, values.site, site)} with hacks ${copyOf(repoPath(), values.hacks, hacks)}`;
  console.error(`Trying the website's build before the push: ${what}`);
  const commands = ["npm test", "npm run build"]; // the steps of deploy.yml
  const results = await Promise.all(commands.map((c) => run(c, site, { CI: "true", HACKS_REPO: hacks })));
  results.forEach(({ ok, out }, i) => { if (!ok) console.error(`\n${commands[i]} failed:\n${out.trim().split("\n").filter((line) => !/\] (Writing|Benchmark) /.test(line)).slice(-40).join("\n")}`); });
  if (results.some((r) => !r.ok)) {
    console.error(`\nNOT PUSHED: the website's build would fail on GitHub (${what}).
If a page uses a screenshot that is being removed, push the website's change first, then the hacks.
If a page needs something new from the hacks, push the hacks first, then the website.`);
    process.exitCode = 1;
  } else console.error("The website's build passes.");
} catch (e) {
  console.error(`NOT PUSHED: could not try the website's build: ${e.stderr?.trim() || e.message}`);
  process.exitCode = 1;
} finally {
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
}
