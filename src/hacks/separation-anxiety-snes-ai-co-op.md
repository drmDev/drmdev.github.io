---
title: "Separation Anxiety (SNES) - AI Co-op"
game: "Venom / Spider-Man: Separation Anxiety"
console: SNES
date: 2026-12-25
release: s-anxiety-snes-v1.0
patch: "Venom - Spider-Man - Separation Anxiety - AI Co-op.ips"
pitch: "Play Venom / Spider-Man: Separation Anxiety in co-op with a computer partner, and start from any stage."
shots:
  - file: stage2-ai-partner.png
    alt: "Spider-Man kicks an enemy while Venom lifts another on a rooftop in stage 2"
  - file: stage16-ai-partner.png
    alt: "Spider-Man and Venom fight a group of enemies in stage 16"
  - file: title-stage-select.png
    alt: "Title screen set to TWO PLAYER GAME and stage 18, Carnage Resting Place"
rom:
  game: "Venom / Spider-Man - Separation Anxiety (USA)"
  format: ".sfc or .smc without a header"
  size: "3,145,728 bytes"
  crc32: "919C509D"
  md5: "07F817A784C393B381DB699A046FA4A9"
  sha1: "4CC91F82F800B9A10433D91579911083CA47484E"
  patched: ["1A7F6BB3"]
patch_note: "The patch is not the game: you need your own ROM."
tested: "Tested in BizHawk (BSNES core)."
credits: "Hack by NescapePlan."
---
## Features

- **AI partner:** In a two player game the computer controls the second hero. It stays near you, fights the enemies around you and leaves all items to you. After knocking an enemy down it moves around for about a second, so you get your share of the fight. No second controller is needed.
- **Lives:** If the partner runs out of lives, call it back at any time, or it returns at the next stage. If you run out, you take one of the partner's lives. If it has none to spare, the game is over.
- **Hero select:** After choosing TWO PLAYER GAME, pick Spider-Man or Venom. The computer plays the other one.
- **Display:** Player 1's hero is always shown at the top left, player 2's at the top right.
- **Stage select:** Start a new game at any of the 18 stages, also in a one player game. You start with the helpers found in the stages before it.

The rest of the game is unchanged.

## Controls

### Controller 1

- **Left/Right on the title screen:** Select stage
- **Select during play:** Call the partner to you, or bring it back to life

### Controller 2

- **Start during play:** Switch the partner between computer and human
