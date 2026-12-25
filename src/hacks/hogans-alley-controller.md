---
title: "Hogan's Alley - Controller"
game: "Hogan's Alley"
console: NES
date: 2026-12-16
release: hogans-alley-v1.0
patch: "Hogan's Alley - Controller.ips"
pitch: "Play Hogan's Alley (NES) with a normal controller. This hack adds an on-screen crosshair that you aim with the joypad."
list_pitch: "Same"
shots:
  - file: hogans-alley-b-crosshair.png
    alt: "The crosshair on a gangster in the alley"
  - file: trick-shot-crosshair.png
    alt: "Cans in the air in Trick Shot"
rom:
  game: "Hogan's Alley (World)"
  format: ".nes, with its 16-byte iNES header"
  size: "24,592 bytes (24 KiB + 16-byte header)"
  crc32: "328556AC"
  md5: "B60D3D6EFC684722D214F0E7DD70FBFA"
  sha1: "12B0564567CC57C58AF2B03C69186E1BA9C2886F"
  patched: ["0E4F3F62"]
  headerless: "FF24D794"
  note: "Apply the patch to this exact ROM. Other versions won't work. Some ROM databases list this game by its checksum without the header. That is the same ROM: patch the .nes file as it is."
tested: "Tested in BizHawk (NesHawk core), with a controller and with the emulated Zapper."
credits: "Hack by NescapePlan."
patch_note: "In your emulator, put a standard controller in port 1. You don't need a Zapper in port 2."
---
Play Hogan's Alley (NES) with a normal controller. The original only works with the NES Zapper light gun, which needs an old CRT TV. This hack adds an on-screen crosshair that you aim with the joypad.

## Features

- **Crosshair:** A crosshair appears during play. A shot hits whatever is under the center of the crosshair, using the same target areas the game uses for the Zapper. All three games work: Hogan's Alley A, Hogan's Alley B and Trick Shot.
- **The Zapper still works:** If you have a Zapper in port 2, you can still use it. Firing the Zapper hides the crosshair. Touching the D-pad or A brings it back.

Scoring, targets, timing and everything else are unchanged.

## Controls

### Controller 1

- **D-pad:** Move the crosshair
- **B:** Hold to move the crosshair faster
- **A:** Shoot
- **Select:** Choose Game A, B or C on the title screen (as before)
- **Start:** Start the game / pause (as before)

On the title screen, A starts the game, the same as shooting the screen with the Zapper.
