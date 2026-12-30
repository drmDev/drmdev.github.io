# NescapePlan

My dev blog and ROM hack catalog. Patches only: ROMs never go in this repo, and the build stops if it finds one.

## See it on your PC

Double-click `preview.bat`. The site opens at http://localhost:8080 and updates when you save a file.

## Add a blog post

1. Put a Markdown file in `src/blog/`, named with the date: `2027-01-15-fixing-flicker.md`.
2. Start it with a `# Title`. Write.

The first paragraph becomes the summary on the blog page and in Discord. To use other text, put this at the very top of the file:

```
---
description: Your own summary.
---
```

To edit a post, edit its file. A post that is not ready goes in `drafts/`: it is not on the site or on GitHub. Move it to `src/blog/` to publish it. To add a picture, put it in `src/assets/blog/` and write `![what it shows](/assets/blog/picture.png)`. For a caption, put `*The caption.*` on the line right below it.

## Hacks come from the other repository

A hack's text is not in this repository. The build reads it from [RetroGameHacksNP](https://github.com/drmDev/RetroGameHacksNP): features, controls, ROM details and checksums from the hack's `dist/readme.txt`, the pictures from its `screenshots/`, and the version, date and download link from its newest release. **To change what a hack page says, edit the hack's readme, not this repository.** New work stays off the site until it is released.

On the PC the two repositories sit side by side: `C:\Code\RetroGameHacks` and `C:\Code\nescapeplan`. If the hacks are somewhere else, set `HACKS_REPO` to that folder.

## Add a hack

1. Release the hack first.
2. Copy a file in `src/hacks/` and rename it. The file name becomes the address: `jackal-wingman.md` is `/hacks/jackal-wingman/`. Use the name that the hack's readme links to, and keep it: people have that link in the zip they downloaded.
3. Fill in the top part:

| Line | What goes there |
| --- | --- |
| `hack` | The game's folder name in RetroGameHacks, for example `jackal` |
| `console` | Makes the filter button, for example NES or SNES |
| `shots` | Screenshots: `file` is a name in the game's `screenshots/` folder, `alt` a short description |
| `credits` | Who made what. A CREDITS section in the readme shows below it |
| `title`, `pitch` | Optional: other text than the readme's first line and intro. The pitch is also shown in Discord |
| `list_pitch` | Optional: shorter text for the hacks page only, for example `Same` |
| `show_intro: true` | Optional: also shows the readme's intro above Features. For pages with their own `pitch` |
| `patch_note` | Optional: anything extra about patching that the readme does not say. What its HOW TO PATCH says beyond the usual steps shows by itself |
| `tested` | Only if the readme has no "Tested in" line |
| `video` | Optional: a YouTube video. `youtube` is the code after `watch?v=` and `title` says what it is. Save its picture (16:9) as `src/assets/shots/<page file name>/video.jpg` in this repository |
| `clip` | Optional: an .mp4 in the game's `screenshots/` folder, under 5 MB |

4. Add the file name to a group in `src/_data/site.json`. Until then the hack shows at the top of the hacks page, under "New".

Text below the top part is optional and comes after the readme's text. Use it for `## Controls` when the readme has no CONTROLS section.

Anything missing shows as a red TODO on the page. You can also write `TODO: something` in any text.

## Game requests and What's Cooking

Requests are issues in [RetroGameHacksNP](https://github.com/drmDev/RetroGameHacksNP/issues), one for each game, with a title like `Batman Returns (SNES): AI co-op`. The build stops at a labeled issue with another kind of title. The label decides where the game shows:

- `queued`: in the queue.
- `cooking`: at the top, as what I'm working on now. For a picture, save it as `src/assets/cooking/<issue number>.png`. `python tools/common/cooking.py` in the hacks repository makes the issue and the picture. With no such issue, the newest release shows there instead.
- Neither: not on the site.

When the hack is out, close the issue. A change to a request's label or title, or closing it, publishes the site by itself and shows after a few minutes. `.github/workflows/website.yml` in the hacks repository does that with a token, the secret `WEBSITE_TOKEN` there. If the token has expired, that workflow fails and the change shows after the nightly rebuild or the next push.

### Votes

The votes in the queue are kept by a small vote counter on Cloudflare's free plan, in `votes/`. A vote belongs to the issue number, so changing an issue's title keeps its votes. When the counter can't be reached, the queue is a plain list without voting.

- To change it: edit `votes/worker.js`, then run `npm run deploy` in `votes/`. Pushing to `main` doesn't update it.
- To try it in the preview: run `npm install` once and then `npm start` in `votes/`, next to `preview.bat`. Those votes stay on this PC.
- It reads the queue from the published site, so a new game can get votes a few minutes after it shows there.

## Change other things

- Featured hacks on the home page: `featured` in `src/_data/site.json`. The first one gets the big spot, with its `video` if it has one.
- Sections and order of the hacks page: `groups` in `src/_data/site.json`. A hack that is in none of them shows at the top, under "New".
- The check mark and X of "Check your ROM": `rom-right.png` and `rom-wrong.png` in `src/assets/`. They are 64 by 64 pixels and show at half that size, on black.
- Colors: the top of `src/assets/style.css`.
- About page: `src/about.md`.

## Check and publish

`npm run build` makes the site in `_site/`, checks it for ROMs, ROM links and broken links, and lists the open TODOs. The same check runs before each commit. Pushing to `main` on GitHub publishes the site. Before a push to `main`, here or in the hacks repository, `lib/preflight.js` tries the build with exactly the commits that will be on GitHub, and stops the push if it fails. It is also rebuilt every night, which picks up readme changes and new releases. GitHub turns the nightly rebuild off after 60 days without activity in this repository; to turn it on again, open Nightly under Actions on GitHub and choose Enable workflow. Publishing itself keeps working. If a build fails, the old site stays up.
