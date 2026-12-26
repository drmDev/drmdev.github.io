// The vote counter behind What's Cooking, a Cloudflare Worker. One vote per game and IP address.
//   GET  /votes            { counts: { "<issue number>": votes }, mine: [issue numbers] }
//   POST /votes/8?on=1     votes for the game of issue 8 (on=0 takes the vote back), same answer
const FRESH = 5 * 60 * 1000;
let queue = { at: 0, games: [] };

/** The issue numbers in the queue, from the site itself. The last known list is used when the site can't be read. */
async function gamesInQueue(site) {
  if (Date.now() - queue.at > FRESH) {
    const res = await fetch(`${site}/queue.json`).catch(() => null);
    if (res?.ok) queue = { at: Date.now(), games: await res.json() };
  }
  return queue.games;
}

/** An IPv6 connection gets a whole /64 of addresses, so only that part counts. */
export function network(ip) {
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [start, end] = ip.split("::"), left = start.split(":").filter(Boolean), right = end?.split(":").filter(Boolean) ?? [];
  const all = end === undefined ? left : [...left, ...Array(8 - left.length - right.length).fill("0"), ...right];
  return all.slice(0, 4).map((part) => parseInt(part, 16).toString(16)).join(":");
}

/** Without the secret nobody can find out which address a stored voter was. */
async function voterId(ip, secret) {
  const text = new TextEncoder(), key = await crypto.subtle.importKey("raw", text.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const hash = new Uint8Array(await crypto.subtle.sign("HMAC", key, text.encode(network(ip))));
  return [...hash.slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(request, env) {
    const answer = (status, body) => Response.json(body, { status, headers: { "access-control-allow-origin": env.SITE, "cache-control": "no-store", vary: "origin" } });
    const url = new URL(request.url), game = url.pathname.match(/^\/votes\/(\d{1,9})$/)?.[1];
    const reading = request.method === "GET" && url.pathname === "/votes";
    if (!reading && !(request.method === "POST" && game)) return answer(404, { error: "Not found" });
    if (!env.SECRET) throw new Error("SECRET is not set");

    const voter = await voterId(request.headers.get("cf-connecting-ip") ?? "", env.SECRET), steps = [];
    if (!reading) {
      if (request.headers.get("origin") !== env.SITE) return answer(403, { error: "Votes only count on the site" });
      if (env.LIMIT && !(await env.LIMIT.limit({ key: voter })).success) return answer(429, { error: "Too many votes in a minute" });
      if (!(await gamesInQueue(env.SITE)).includes(Number(game))) return answer(404, { error: "This game is not in the queue" });
      const sql = url.searchParams.get("on") === "0" ? "DELETE FROM votes WHERE voter = ? AND game = ?" : "INSERT INTO votes (voter, game) VALUES (?, ?) ON CONFLICT DO NOTHING";
      steps.push(env.DB.prepare(sql).bind(voter, Number(game)));
    }
    steps.push(env.DB.prepare("SELECT game, votes FROM totals WHERE votes > 0"), env.DB.prepare("SELECT game FROM votes WHERE voter = ?").bind(voter));
    const [totals, mine] = (await env.DB.batch(steps)).slice(-2);
    return answer(200, { counts: Object.fromEntries(totals.results.map((r) => [r.game, r.votes])), mine: mine.results.map((r) => r.game) });
  },
};
