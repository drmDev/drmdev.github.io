// Game requests, read from the open issues of RetroGameHacksNP. The label says where a game shows on What's Cooking:
// "cooking" at the top, "queued" in the queue. Issues with neither label, such as bug reports, stay off the site.
import fs from "node:fs";
import path from "node:path";

const ISSUES = "https://api.github.com/repos/drmDev/RetroGameHacksNP/issues?state=open&per_page=100";
const TITLE = /^(.+) \(([^()]+)\): (.+)$/;
const FRESH = 10 * 60 * 1000; // the preview builds at every save, and GitHub allows 60 reads an hour without a login

/** { cooking, queued }, each a list of { number, game, console, what }, oldest request first. */
export function sortIssues(issues) {
  const out = { cooking: [], queued: [] };
  for (const { number, title, labels, pull_request } of issues.toSorted((a, b) => a.number - b.number)) {
    const names = labels.map((l) => l.name), list = out[["cooking", "queued"].find((n) => names.includes(n))];
    if (!list || pull_request) continue;
    const m = title.trim().match(TITLE);
    if (!m) throw new Error(`Issue #${number} "${title}": a request's title has to look like "Batman Returns (SNES): AI co-op"`);
    list.push({ number, game: m[1], console: m[2], what: m[3] });
  }
  return out;
}

async function readIssues(get, token) {
  const issues = [];
  for (let page = 1; ; page++) {
    const headers = { accept: "application/vnd.github+json", "user-agent": "site-build" };
    let res = await get(`${ISSUES}&page=${page}`, { headers: token ? { ...headers, authorization: `Bearer ${token}` } : headers });
    if (!res.ok && token) res = await get(`${ISSUES}&page=${page}`, { headers }); // the token may be for another repository only
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    const some = await res.json();
    issues.push(...some.map(({ number, title, labels, pull_request }) => ({ number, title, labels: labels.map(({ name }) => ({ name })), pull_request: !!pull_request })));
    if (some.length < 100) return issues;
  }
}

/** On a PC the last copy is used while it is fresh or when GitHub can't be read. When publishing (strict), that stops the build and the old site stays up. */
export async function loadRequests({ cache = ".cache/requests.json", get = fetch, token = process.env.GITHUB_TOKEN, strict = !!process.env.CI } = {}) {
  const saved = !strict && fs.existsSync(cache);
  const copy = () => sortIssues(JSON.parse(fs.readFileSync(cache, "utf8")));
  if (saved && Date.now() - fs.statSync(cache).mtimeMs < FRESH) return copy();
  let issues;
  try {
    issues = await readIssues(get, token);
  } catch (e) {
    if (!saved) throw new Error(`Can't read the game requests from GitHub: ${e.message}`);
    console.log(`Can't read the game requests from GitHub (${e.message}), using the last copy`);
    return copy();
  }
  const requests = sortIssues(issues); // first, so that a wrong title is not kept
  if (!strict) {
    fs.mkdirSync(path.dirname(cache), { recursive: true });
    fs.writeFileSync(cache, JSON.stringify(issues));
  }
  return requests;
}
