---
title: "Super C - Stage Select"
game: "Super C"
console: NES
date: 2026-12-20
release: super-c-v1.0
patch: "Super C - Stage Select.ips"
pitch: "Adds a stage select to Super C (NES), allowing you to start from any of its eight areas, in 1 or 2 player mode. Jump straight to your favorite area or practice those tougher sections without having to replay the entire game."
list_pitch: "Same"
shots:
  - file: area4-start.png
    alt: "The start of area 4"
  - file: title-area4.png
    alt: "Title screen set to area 4"
rom:
  game: "Super C (USA)"
  format: ".nes with 16-byte iNES header"
  size: "262,160 bytes"
  crc32: "8BE2AC58"
  md5: "6CC6E1799A44F836B8183F7BB9143545"
  sha1: "032708CC9EB6E25D7AB43F50A3E572222F755239"
  patched: ["F5A329A3"]
  headerless: "305B4E62"
tested: "Tested in BizHawk (NesHawk core)."
credits: "Hack by NescapePlan."
---
## Features

Gameplay and difficulty remain unchanged, and the 10 lives code still works. The game continues normally from whichever area you select.

## Controls

### On the title screen

- **Up/Down/Left/Right:** Select area
- **Select:** 1 or 2 players
- **Start:** Begin game
