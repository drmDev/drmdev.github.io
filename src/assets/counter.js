// The visitor counter in the footer, like the ones on 1990s homepages. The number is a joke: each page load picks one
// of these at random. Nothing is stored or sent anywhere, so ad blockers have nothing to block.
const NUMBERS = [
  "99999999", // the counter has lost its mind
  "00006502", // the NES CPU
  "00065816", // the SNES CPU
  "00000256", // NES screen width
  "00032768", // 32 KB
  "00000069",
  "00000420",
  "00000067",
  "00000666",
  "00001337",
  "00009001", // over 9000
  "00008008",
  "00080085",
  "00001134", // upside down on a calculator
  "00031415", // pi
  "08675309", // Jenny's number
  "05318008", // upside down on a calculator
];

const number = NUMBERS[Math.floor(Math.random() * NUMBERS.length)];
const box = document.querySelector(".counter");
const digits = box.querySelector(".digits");
digits.setAttribute("aria-label", Number(number));
digits.replaceChildren(...[...number].map((d) => Object.assign(document.createElement("b"), { textContent: d })));
box.hidden = false;
