---
title: "Jackal - Wingman"
game: "Jackal"
console: NES
date: 2026-12-21
release: jackal-v1.2
patch: "Jackal - Wingman.ips"
pitch: "Never ride alone: a friend or the computer drives your second jeep."
shots:
  - file: stage4-cpu-partner.png
    alt: "Two jeeps side by side in stage 4"
  - file: title-stage-select.png
    alt: "Title screen set to 2 PLAYERS and stage 4"
rom:
  game: "Jackal (USA)"
  format: ".nes with 16-byte iNES header"
  size: "131,088 bytes"
  crc32: "B9950F4D"
  md5: "7C54D27E8B5A100EF8E6429E6C81959B"
  sha1: "C0067EB00E9F1F82561E9A96A5C2B7E22CEE806C"
  patched: ["C2F6D2B9"]
  headerless: "1D5B03A5"
tested: "Tested in BizHawk (NesHawk core)."
credits: "Hack by NescapePlan."
---
## Features

A 2 PLAYERS game now starts with the computer driving the second jeep. It stays with you and charges at every nearby enemy with its machine gun and grenades, driving around walls and other obstacles to reach them. If it gets cut off, it catches up with you by itself. Weapon upgrades you collect after your weapon is fully powered up go to the computer's jeep. A friend can take over the second jeep at any time with Start on controller 2, and hand it back the same way.

If the computer's jeep runs out of lives, press Select to bring it back, and it also returns at the start of each stage. The game is over when you run out of lives.

A stage select has also been added to the title screen, allowing you to start from any of the six stages.

The rest of the game is unchanged, and 1 PLAYER plays as before.

## Controls

- **Select (title screen):** Choose 1 PLAYER or 2 PLAYERS
- **Left/Right (title screen):** Select stage
- **Start (title screen):** Begin game
- **Start on controller 2:** Switch the second jeep between computer and human control
- **Select on controller 1:** Bring the computer's jeep to your side, or back into the game if it is out of lives

## Notes

- With two human players, a player who runs out of lives returns at the start of the next stage, and A+B still takes one of the partner's lives as in the original game.
