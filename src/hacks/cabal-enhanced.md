---
title: "Cabal - Enhanced"
game: "Cabal"
console: NES
date: 2026-12-22
release: cabal-v1.0
patch: "Cabal - Enhanced.ips"
pitch: "Quick, steady aiming and co-op with a friend or with the computer for the NES version of Cabal."
shots:
  - file: stage4-1-ai-partner.png
    alt: "Two soldiers side by side in stage 4-1"
  - file: title-stage-select.png
    alt: "Title screen set to stage 4-1"
rom:
  game: "Cabal (USA)"
  format: ".nes with 16-byte iNES header"
  size: "131,088 bytes"
  crc32: "4D5F2EB0"
  md5: "C75CF9D1F0AAC7343BE5EF0E03C98795"
  sha1: "2CA85D4D144A9C61BC9E14580B66EBCC68B7DAB9"
  patched: ["C64B2D4B", "9B6FCA78", "4FDDA671", "F60CA485"]
  headerless: "BDF046EF"
tested: "Tested in BizHawk (NesHawk core)."
credits: "Hack by NescapePlan."
patch_note: "This one patch includes everything."
---
## Features

- **Better aiming:** The crosshair moves at a steady, quick speed as soon as you press a direction, and stops as soon as you let go. In the original it starts slowly, builds up speed and drifts when you change direction.
- **Human or AI partner:** Press Select during play and the computer joins as the second player. He takes cover, dodges, shoots at enemies and helps against bosses. You don't need a second controller, but a friend can join or take over at any time: press Start on controller 2. If you run out of lives, you take one of his. A player who is out of lives returns at the next stage with 3, also in a game with two human players.
- **Stage select:** Start a new game at any stage from 1-1 to 5-4.

The rest of the game is unchanged.

## Controls

- **Left/Right on the title screen:** Select stage
- **Select during play:** Call the partner, or send him away
- **Start on controller 2:** Join as a human player, or take over from the computer

## Optional patches

If you only want some of the changes, use the patches in the optional folder instead. Apply any of them to the original ROM, in any order.

- Cabal - Better Aiming.ips
- Cabal - AI Partner.ips
- Cabal - Stage Select.ips
