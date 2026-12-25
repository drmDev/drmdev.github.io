---
title: "Wild Gunman - Controller"
game: "Wild Gunman"
console: NES
date: 2026-12-18
release: wild-gunman-v1.0
patch: "Wild Gunman - Controller.ips"
pitch: "Play Wild Gunman (NES) with a normal controller. This hack lets you aim and shoot with the joypad."
list_pitch: "Same"
shots:
  - file: game-a-fire.png
    alt: "An outlaw says FIRE in Game A"
  - file: game-c-gang.png
    alt: "The saloon in Game C, with an outlaw in the doorway"
rom:
  game: "Wild Gunman (Japan, USA) (En)"
  format: ".nes, with its 16-byte iNES header"
  size: "24,592 bytes (24 KiB + 16-byte header)"
  crc32: "D8798F09"
  md5: "ED2BA36582EE7E98B1F8948E3ECF5211"
  sha1: "04372173766B7195F92FD0C5FB8F6F87547FBEDB"
  patched: ["C9433DAB"]
  headerless: "B8B9ACA3"
  note: "Apply the patch to this exact ROM. Other versions won't work. Some ROM databases list this game by its checksum without the header. That is the same ROM: patch the .nes file as it is."
tested: "Tested in BizHawk (NesHawk core) with a controller."
credits: "Hack by NescapePlan."
patch_note: "In your emulator, put a standard controller in port 1. You don't need a Zapper in port 2."
---
Play Wild Gunman (NES) with a normal controller. The original only works with the NES Zapper light gun, which needs an old CRT TV. This hack lets you aim and shoot with the joypad. Note: Game B (2 Outlaws) has no crosshair. Press Left or Right to pick which outlaw to aim at, then A to shoot. See "Game B has no crosshair" below for why.

## Features

- **Shooting with A:** A shot hits what a Zapper aimed at the same spot would hit. The game uses the same target areas as before. In Game A, the original game counts any shot at the screen as a hit once the outlaw says "FIRE!". It's the same here, so the crosshair only shows where you are aiming.
- **Game B has no crosshair:** The two outlaws use every sprite the NES can show, so there is no room for a crosshair. The game only checks which half of the screen you shoot at, so Left and Right choose the outlaw. Your last choice is kept, and the left outlaw is chosen at the start.
- **The Zapper still works:** If you have a Zapper in port 2, you can still use it. Firing the Zapper hides the crosshair. Touching the D-pad or A brings it back.

Nothing else is changed.

## Controls

### Controller 1

Game A (1 Outlaw) and Game C (Gang):

- **D-pad:** Move the crosshair
- **B:** Hold to move the crosshair faster
- **A:** Shoot

Game B (2 Outlaws):

- **Left:** Aim at the outlaw on the left
- **Right:** Aim at the outlaw on the right
- **A:** Shoot

All games:

- **Select:** Choose Game A, B or C on the title screen (as before)
- **Start:** Start the game, or pause (as before)
