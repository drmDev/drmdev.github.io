// Voting for the games in the queue on What's Cooking: every game becomes a button. The vote counter is in votes/.
// Without an answer from it the queue stays a plain list.
const list = document.querySelector(".queue");
const API = location.hostname === "localhost" ? "http://localhost:8787" : list.dataset.api;
const games = [...list.children].map((li) => {
  const button = Object.assign(document.createElement("button"), { type: "button", className: "game" });
  const count = Object.assign(document.createElement("span"), { className: "count" });
  return { li, button, count, number: Number(li.dataset.number), name: li.querySelector("strong").textContent };
});

async function ask(path, options) {
  const res = await fetch(API + path, options);
  if (!res.ok) throw new Error(res.status);
  return res.json();
}

function show({ counts, mine }) {
  const before = new Map(games.map((g) => [g, g.li.getBoundingClientRect()]));
  for (const g of games) {
    g.votes = counts[g.number] ?? 0;
    g.count.innerHTML = `<span>\u25B2</span>${g.votes || ""}`; // no 0: a queue without votes is just a list of games
    g.button.setAttribute("aria-pressed", mine.includes(g.number));
    g.button.setAttribute("aria-label", `Vote for ${g.name}, ${g.votes} ${g.votes === 1 ? "vote" : "votes"}`);
  }
  games.sort((a, b) => b.votes - a.votes || a.number - b.number);
  const focused = document.activeElement;
  list.append(...games.map((g) => g.li));
  if (list.contains(focused)) focused.focus({ preventScroll: true }); // moving a game takes the focus away
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (const g of games) {
    const from = before.get(g), to = g.li.getBoundingClientRect(), x = from.left - to.left, y = from.top - to.top;
    if (x || y) g.li.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], { duration: 300, easing: "ease-out" });
  }
}

let busy = false;
async function vote(g) {
  if (busy) return;
  busy = true;
  const on = g.button.getAttribute("aria-pressed") !== "true";
  try {
    show(await ask(`/votes/${g.number}?on=${on ? 1 : 0}`, { method: "POST" }));
  } catch { /* the button keeps its colour, so the vote visibly didn't count */ }
  busy = false;
}

try {
  const votes = await ask("/votes");
  for (const g of games) {
    const plain = g.li.firstElementChild;
    g.button.append(...plain.childNodes, g.count);
    g.button.addEventListener("click", () => vote(g));
    plain.replaceWith(g.button);
  }
  document.querySelector(".vote-note").hidden = false;
  show(votes);
} catch { /* no votes today: the plain list */ }
