---
title: "Gumshoe - Controller"
game: "Gumshoe"
console: NES
date: 2026-12-19
release: gumshoe-v1.0
patch: "Gumshoe - Controller.ips"
pitch: "Play Gumshoe (NES) with a normal controller. This hack adds an on-screen crosshair that you aim with the joypad."
list_pitch: "Same"
shots:
  - file: stage1-crosshair.png
    alt: "Mr. Stevenson among balloons in stage 1"
  - file: stage3-balloon.png
    alt: "Mr. Stevenson and a balloon above the sea in stage 3"
rom:
  game: "Gumshoe (USA, Europe)"
  format: ".nes, with its 16-byte header"
  size: "163,856 bytes (160 KiB + 16-byte header)"
  crc32: "4652C74D"
  md5: "313E8489A32F0EB2880E0DF72689C5E3"
  sha1: "1BB98C1E8BC965394304E9556473B40D2459FCCF"
  patched: ["60C07D27"]
  headerless: "BEB8AB01"
  note: "Apply the patch to this exact ROM. Other versions won't work. Some ROM databases list this game by its checksum without the header. That is the same ROM: patch the .nes file as it is."
tested: "Tested in BizHawk (NesHawk core), with a controller and with the emulated Zapper."
credits: "Hack by NescapePlan."
patch_note: "In your emulator, put a standard controller in port 1. You don't need a Zapper in port 2."
---
Play Gumshoe (NES) with a normal controller. The original only works with the NES Zapper light gun, which needs an old CRT TV. This hack adds an on-screen crosshair that you aim with the joypad.

## Features

- **Crosshair:** A crosshair appears while you play. A shot hits whatever is under its center, or within a few pixels of it. The game uses the same target areas it uses for the Zapper: the outline of Mr. Stevenson or of the thing you shoot at. The crosshair is hidden during the shot flash, the stage intros and the pause.
- **The Zapper still works:** If you have a Zapper in port 2, you can still use it. Firing the Zapper hides the crosshair. Touching the D-pad or A brings it back.

Scoring, timing, enemies and everything else are unchanged.

## Controls

### Controller 1

- **D-pad:** Move the crosshair
- **B:** Hold to move the crosshair faster
- **A:** Shoot
- **Start:** Pause (as before)

As in the original, shooting Mr. Stevenson makes him jump, and shooting anything else costs a bullet.

On the title screen and the "pull trigger" letter, press A to start. On the Game Over screen, press A to continue.
