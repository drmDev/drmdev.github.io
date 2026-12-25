---
title: "Duck Hunt - Controller"
game: "Duck Hunt"
console: NES
date: 2026-12-16
release: duck-hunt-v1.0
patch: "Duck Hunt - Controller.ips"
pitch: "Everyone remembers this classic game. Now you can play it with a controller instead of a light gun."
shots:
  - file: one-duck-crosshair.png
    alt: "The crosshair on a flying duck"
  - file: two-ducks-hit.png
    alt: "The crosshair on a duck that was just hit, with a second duck below"
rom:
  game: "Duck Hunt (World)"
  format: ".nes, with its 16-byte iNES header"
  size: "24,592 bytes (24 KiB + 16-byte header)"
  crc32: "E9F806A9"
  md5: "1C2B01E982667D7BA723988C771D88FA"
  sha1: "F5B310E71129315192C28EF457DA16D5FB1BC91E"
  patched: ["0DBA72CE"]
  headerless: "24598791"
  note: "Apply the patch to this exact ROM. Other versions won't work. Some ROM databases list this game by its checksum without the header. That is the same ROM: patch the .nes file as it is."
tested: "Tested in BizHawk (NesHawk core), with a controller and with the emulated Zapper."
credits: "Hack by NescapePlan."
patch_note: "In your emulator, put a standard controller in port 1. You don't need a Zapper in port 2."
---
Play Duck Hunt (NES) with a normal controller. The original only works with the NES Zapper light gun, which needs an old CRT TV. This hack adds an on-screen crosshair that you aim with the joypad.

## Features

- **Crosshair:** A crosshair appears during play. A shot hits whatever is under the center of the crosshair, using the same target areas the game uses for the Zapper. All three games work: 1 Duck, 2 Ducks and Clay Shooting.
- **The Zapper still works:** If you have a Zapper in port 2, you can still use it. Firing the Zapper hides the crosshair. Touching the D-pad or A brings it back.

Scoring, ducks, the dog, timing and everything else are unchanged.

## Controls

### Controller 1

- **D-pad:** Move the crosshair
- **B:** Hold to move the crosshair faster
- **A:** Shoot
- **Select:** Choose Game A, B or C on the title screen (as before)
- **Start:** Start the game (as before)

On the title screen, A starts the game, the same as shooting the screen with the Zapper.
