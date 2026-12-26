---
title: "Super Star Wars - SA-1"
game: "Super Star Wars"
console: SNES
date: 2026-12-22
release: ssw-original-v1.0
patch: "Super Star Wars - SA-1.ips"
pitch: "Remember all those slowdowns in Super Star Wars? Now they're gone."
video:
  youtube: "Cp4zADxZKcQ"
  title: "Super Star Wars SA-1 promo"
shots:
  - file: landspeeder.png
    alt: "The landspeeder stage"
  - file: title-stage-select.png
    alt: "Title screen set to stage 2"
rom:
  game: "Super Star Wars (USA) (Rev 1)"
  format: ".sfc, no copier header"
  size: "1,048,576 bytes"
  crc32: "BE47F6C6"
  md5: "744B9D1A382ADFABF0515D6D0E5DFED7"
  sha1: "834B5C6B82B1EE22CC583075334800B51269624B"
  patched: ["7E8CF7BE"]
tested: "Tested in BizHawk (bsnes core), Snes9x and MesenCE. Not tested on real hardware."
credits: "Hack by NescapePlan."
patch_note: "The patched ROM is 2 MiB and needs an emulator or flash cart with SA-1 support."
---
Super Star Wars (SNES) converted to run on the SA-1 enhancement chip, the coprocessor used by games like Super Mario RPG and Kirby Super Star. The game's logic now runs on the SA-1, which is about three times faster than the SNES's own processor, so the slowdown in busy scenes and boss fights is gone. The landspeeder, X-wing and trench stages run at a steady frame rate so they don't play faster than intended. A stage select was added to the title screen.

## Features

The game runs without slowdown and has a title-screen stage select. Stages, enemies and difficulty are unchanged.

## Controls

### On the title screen

- **Left/Right:** Select stage
- **Start:** Begin game
