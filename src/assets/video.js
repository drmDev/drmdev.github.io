// Swaps a video's picture for the YouTube player when it is clicked.
for (const box of document.querySelectorAll(".video")) {
  box.querySelector("a").addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return; // open YouTube in a new tab as usual
    e.preventDefault();
    const player = document.createElement("iframe");
    player.src = `https://www.youtube-nocookie.com/embed/${box.dataset.id}?autoplay=1&rel=0`;
    player.title = box.dataset.title;
    player.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    player.referrerPolicy = "strict-origin-when-cross-origin"; // YouTube refuses to play without it
    player.allowFullscreen = true;
    box.replaceChildren(player);
    player.focus();
  });
}
