// The arrows and ranks of the queue on What's Cooking. The vote counter is in votes/. Without an answer from it the list stays as it is.
const list = document.querySelector(".queue"), note = document.querySelector(".vote-note"), status = note.querySelector("[role=status]");
const API = location.hostname === "localhost" ? "http://localhost:8787" : list.dataset.api;
const games = [...list.children].map((li) => {
  const rank = Object.assign(document.createElement("span"), { className: "rank" });
  const button = Object.assign(document.createElement("button"), { type: "button", className: "vote" });
  button.innerHTML = "<span aria-hidden='true'>\u25B2</span><span></span>";
  return { li, rank, button, number: Number(li.dataset.number), name: li.querySelector("h3").textContent };
});

async function ask(path, options) {
  const res = await fetch(API + path, options);
  if (!res.ok) throw new Error(res.status);
  return res.json();
}

function show({ counts, mine }) {
  const before = new Map(games.map((g) => [g, g.li.getBoundingClientRect().top]));
  for (const g of games) {
    g.votes = counts[g.number] ?? 0;
    g.button.lastChild.textContent = g.votes;
    g.button.setAttribute("aria-pressed", mine.includes(g.number));
    g.button.setAttribute("aria-label", `Vote for ${g.name}, ${g.votes} ${g.votes === 1 ? "vote" : "votes"}`);
  }
  games.sort((a, b) => b.votes - a.votes || a.number - b.number);
  const focused = document.activeElement;
  games.forEach((g, i) => { g.rank.textContent = g.votes ? i + 1 : ""; list.append(g.li); });
  if (list.contains(focused)) focused.focus({ preventScroll: true }); // moving a row takes the focus away
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (const g of games) {
    const by = before.get(g) - g.li.getBoundingClientRect().top;
    if (by) g.li.animate([{ transform: `translateY(${by}px)` }, { transform: "none" }], { duration: 350, easing: "ease-out" });
  }
}

let busy = false;
async function vote(g) {
  if (busy) return;
  busy = true;
  const on = g.button.getAttribute("aria-pressed") !== "true";
  try {
    show(await ask(`/votes/${g.number}?on=${on ? 1 : 0}`, { method: "POST" }));
    status.textContent = on ? `Your vote for ${g.name} is in.` : `You took back your vote for ${g.name}.`;
  } catch {
    status.textContent = "That didn't go through. Try again in a minute.";
  }
  busy = false;
}

try {
  const votes = await ask("/votes");
  for (const g of games) {
    g.li.prepend(g.rank);
    g.li.append(g.button);
    g.button.addEventListener("click", () => vote(g));
  }
  list.classList.add("ranked");
  note.hidden = false;
  document.querySelector(".order").textContent = "Most votes first";
  show(votes);
} catch { /* no votes today: the plain list */ }
