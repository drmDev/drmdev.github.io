---
title: "Real Double Dragon - AI Partner"
game: "Double Dragon"
console: NES
date: 2026-12-22
release: double-dragon-v1.1
patch: "Real Double Dragon - AI Partner.ips"
pitch: "Corpse Grinder’s Real Double Dragon co-op hack: play with a friend or, new here, with the computer."
shots:
  - file: mission3-cpu-partner.png
    alt: "Billy and the computer-controlled Jimmy in the mission 3 forest"
  - file: title-mission-select.png
    alt: "Title screen set to 2 PLAYERS and mission III"
rom:
  game: "Double Dragon (USA)"
  format: ".nes with 16-byte iNES header"
  size: "262,160 bytes"
  crc32: "62AFE166"
  md5: "79AA819580967FFB27A9698EFBF493B9"
  sha1: "84698B12F4E56A37C67BB47359758124C9B012BB"
  patched: ["463A71C4"]
  headerless: "0F1CC048"
tested: "Tested in BizHawk (NesHawk core)."
credits: "AI partner by NescapePlan. All credit for Real Double Dragon (2-player co-op and its other changes) goes to Corpse Grinder."
---
Corpse Grinder’s Real Double Dragon co-op hack with a computer-controlled partner: in 2 PLAYERS mode, the computer controls Jimmy, so you can play co-op alone. You can also play with a friend: press Start on controller 2 to take over Jimmy, and press Start again to hand him back to the computer. This patch goes on the original Double Dragon (USA) and already includes Real Double Dragon v1.0, so there is nothing else to apply.

## Features

The game is over only when both players are out of lives. Everything else plays as in Real Double Dragon.

## Controls

### Title screen

- **Left/Right:** Select mission (later missions start with more hearts)
- **Select:** 1 or 2 players
- **Start:** Begin game

### 2 PLAYERS

- **Controller 2 Start:** Switch Jimmy between computer and human
- **Controller 1 Select:** Bring the computer’s Jimmy to Billy, or back into the game with 3 lives if he is out
