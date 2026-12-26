// The visitor counter in the footer, like the ones on 1990s homepages. The number is made up: it starts at 500, goes up
// by about 7 a day, and by one for each page this browser opens. Nothing is sent anywhere, so ad blockers have nothing to block.
const START = 500;
const PER_DAY = 7;
const LAUNCH = Date.UTC(2026, 11, 25);

let mine = 1;
try {
  mine += Number(localStorage.getItem("visits")) || 0;
  localStorage.setItem("visits", mine);
} catch { /* storage is turned off: every page is the first */ }

const days = Math.max(0, (Date.now() - LAUNCH) / 864e5);
const number = String(START + Math.floor(days * PER_DAY) + mine).padStart(7, "0");
const box = document.querySelector(".counter");
const digits = box.querySelector(".digits");
digits.setAttribute("aria-label", Number(number));
digits.replaceChildren(...[...number].map((d) => Object.assign(document.createElement("b"), { textContent: d })));
box.hidden = false;
