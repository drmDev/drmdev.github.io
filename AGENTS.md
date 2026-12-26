# NescapePlan website

The website for Derek's ROM hacks, live at https://drmdev.github.io/. The hacks themselves are in a second repository: `C:\Code\RetroGameHacks` (GitHub `drmDev/RetroGameHacksNP`).

- Before work that touches a hack's content, patches, screenshots, releases or game requests, read `C:\Code\RetroGameHacks\AGENTS.md`. Each game is in `games/<console>/<game>/`.
- The build reads hack text from the game's `dist/readme.txt` there. To change what a hack page says, edit that readme. `src/hacks/*.md` here holds only the page's own settings and extras.
- `README.md` here explains adding posts and hacks, game requests, and publishing. Read it before doing any of those.
- Pushing to `main` publishes the site: push only when Derek says so.
