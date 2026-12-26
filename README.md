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

To edit a post, edit its file. A post that is not ready goes in `drafts/`: it is not on the site or on GitHub. Move it to `src/blog/` to publish it. To add a picture, put it in `src/assets/blog/` and write `![what it shows](/assets/blog/picture.png)`.

## Add a hack

1. Make the GitHub release first. The page links to its zip.
2. Copy the newest file in `src/hacks/` and rename it. The file name becomes the address: `jackal-wingman.md` is `/hacks/jackal-wingman/`.
3. Fill in the top part from the hack's `readme.txt`:

| Line | What goes there |
| --- | --- |
| `title`, `game`, `console`, `date` | `console` makes the filter button, for example NES or SNES |
| `release` | The release tag, for example `jackal-v1.2`. The version and download link come from it |
| `patch` | The patch's file name |
| `pitch` | One or two sentences. Also shown in Discord |
| `list_pitch` | Optional: shorter text for the hacks page only, for example `Same` |
| `shots` | Screenshots, each with a short description (`alt`). The files go in `src/assets/shots/<file name>/` |
| `video` | Optional: a YouTube video. `youtube` is the code after `watch?v=` and `title` says what it is. Save its picture as `video.jpg` (16:9) with the screenshots |
| `clip` | Optional: an .mp4 in the same folder, under 5 MB |
| `rom` | Game, format, size and checksums of the original ROM |
| `rom: patched` | CRC32 of the patched ROM, so "Check your ROM" can say it's already patched. `release.py` prints it (`-> CRC32 ...`). More than one patch in the zip: list them all |
| `rom: headerless` | NES only: CRC32 without the 16-byte header, so the check can spot a missing or different header |
| `patch_note` | Optional: anything extra about patching |
| `tested`, `credits` | Emulators it was tested in, and who made what |

4. Below that, write `## Features` and `## Controls`. Under Controls, `- **Select:** Call your partner` becomes a row of the button table.

Anything you leave out shows as a red TODO on the page. You can also write `TODO: something` in any text.

## Change other things

- Featured hacks on the home page: `featured` in `src/_data/site.json`. The first one gets the big spot, with its `video` if it has one.
- Sections and order of the hacks page: `groups` in `src/_data/site.json`. A new hack shows at the top under "New" until you add it to one.
- The check mark and X of "Check your ROM": `rom-right.png` and `rom-wrong.png` in `src/assets/`. They are 64 by 64 pixels and show at half that size, on black.
- Colors: the top of `src/assets/style.css`.
- About page: `src/about.md`.

## Check and publish

`npm run build` makes the site in `_site/`, checks it for ROMs, ROM links and broken links, and lists the open TODOs. The same check runs before each commit. Pushing to `main` on GitHub publishes the site.
