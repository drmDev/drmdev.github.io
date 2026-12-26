---
title: "TMNT II - Co-op (Human or AI)"
game: "Teenage Mutant Ninja Turtles II: The Arcade Game"
console: NES
date: 2026-12-24
release: tmnt-2-nes-v1.0
patch: "Teenage Mutant Ninja Turtles II - AI Co-op.ips"
pitch: "Play the game in co-op with a friend or with the computer."
shots:
  - file: stage1-ai-partner.png
    alt: "Leonardo and Michelangelo in the burning building of stage 1"
  - file: stage3-ai-partner.png
    alt: "Two turtles fight Foot Soldiers in the stage 3 sewer"
  - file: stage7-helicopter.png
    alt: "Raphael and Donatello in stage 7"
  - file: title-stage-select.png
    alt: "Title screen set to 2 TURTLES and stage 4"
rom:
  game: "Teenage Mutant Ninja Turtles II - The Arcade Game (USA)"
  format: ".nes with 16-byte iNES header"
  size: "524,304 bytes"
  crc32: "C9FFBBDB"
  md5: "63D85DB88F52E9A1C3DA2E7813E5B0E1"
  sha1: "40FF068D2A7BE1202D843C2A9DC1220F087A094A"
  patched: ["937C852F"]
  headerless: "A9217EA2"
tested: "Tested in BizHawk (NesHawk core)."
credits: "Hack by NescapePlan."
---
## Features

- **Human or AI partner:** In a 2 TURTLES game the computer controls the second turtle at first. You don't need a second controller, but a friend can take over at any time: press Start on controller 2. The computer follows you, fights with special attacks and jump kicks flying enemies. You choose your partner's turtle after your own. If you run out of lives, you take one of the computer's. If the computer runs out, call it back with Select or it returns at the next stage.
- **Stage select:** Start a new game at any stage from 1 to 10, also in a 1 TURTLE game.
- **Less slowdown:** The game drops fewer frames when the screen is busy.

The rest of the game is unchanged.

## Controls

### Controller 1

- **Left/Right on the title screen:** Select stage
- **Select during play:** Bring your partner to you

### Controller 2

- **Start during play:** Switch player 2 between human and computer
