// The "Check your ROM" button on a hack's page. The file is read in the browser and never sent anywhere.
// What to compare it with comes from the page: data-crc (the original), data-patched, data-headerless.
const table = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; i++) n = n & 1 ? (n >>> 1) ^ 0xedb88320 : n >>> 1;
  return n;
});
function crc32(bytes) {
  let c = 0xffffffff;
  for (const b of bytes) c = (c >>> 8) ^ table[(c ^ b) & 255];
  return ((c ^ 0xffffffff) >>> 0).toString(16).toUpperCase().padStart(8, "0");
}
const starts = (bytes, ...codes) => codes.every((c, i) => bytes[i] === c);

/** [is it the right ROM, short reason if a plain X would mislead]. */
function verdict(bytes, { crc, patched = "", headerless = "" }) {
  if (starts(bytes, 0x50, 0x4b) || starts(bytes, 0x37, 0x7a, 0xbc, 0xaf) || starts(bytes, 0x52, 0x61, 0x72, 0x21)) return [false, "Unzip it first"];
  const found = crc32(bytes);
  if (found === crc) return [true];
  if (patched.split(" ").includes(found)) return [false, "Already patched"];
  if (headerless && found === headerless) return [false, "Right game, missing header"];
  if (headerless && starts(bytes, 0x4e, 0x45, 0x53, 0x1a) && crc32(bytes.subarray(16)) === headerless) return [false, "Right game, wrong header"];
  if (!headerless && bytes.length % 1024 === 512) {
    const rest = crc32(bytes.subarray(512));
    if (rest === crc) return [false, "Right game, extra header"];
    if (patched.split(" ").includes(rest)) return [false, "Already patched"];
  }
  return [false];
}

async function check(file, wanted) {
  if (file.size > 64 * 1024 * 1024) return [false];
  try {
    return verdict(new Uint8Array(await file.arrayBuffer()), wanted);
  } catch {
    return [false, "Can't read that file"];
  }
}

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const span = (className, text = "") => Object.assign(document.createElement("span"), { className, textContent: text });

// The check itself takes no time at all. This is for show.
async function typeOut(screen) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (const line of ["> reading rom...", "> cracking crc32...", "> comparing..."]) {
    const typed = span("typing");
    screen.replaceChildren(typed);
    for (let i = 2; i <= line.length; i++) {
      typed.textContent = line.slice(0, i);
      await wait(16);
    }
    await wait(170);
  }
}

for (const box of document.querySelectorAll(".check")) {
  const input = box.querySelector("input"), screen = box.querySelector(".screen"), status = box.querySelector("[role=status]");
  box.hidden = false;
  input.addEventListener("change", async () => {
    const [file] = input.files;
    if (!file) return;
    input.disabled = true;
    status.textContent = "Checking";
    const [[right, reason]] = await Promise.all([check(file, box.dataset), typeOut(screen)]);
    const answer = right ? "ROM OK" : reason ?? "Wrong ROM";
    const icon = new Image();
    icon.src = right ? "/assets/rom-right.png" : "/assets/rom-wrong.png";
    screen.replaceChildren(icon, span(right ? "" : "bad", answer.toUpperCase()));
    status.textContent = answer; // for screen readers
    input.disabled = false;
    input.value = ""; // so the same file can be checked again
  });
}
