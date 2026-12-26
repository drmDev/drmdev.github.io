---
title: "Bad Dudes - Button Swap"
game: "Bad Dudes"
console: NES
date: 2026-12-25
release: bad-dudes-button-swap-v1.0
patch: "Bad Dudes - Button Swap.ips"
pitch: "Swaps the jump and attack buttons in Bad Dudes (NES). That's all it does!"
shots:
  - file: jump-kick.png
    alt: "A Bad Dude in the middle of a jump kick on a city street, with two ninjas nearby"
  - file: title-screen.png
    alt: "Title screen with 1 PLAYER and 2 PLAYER"
rom:
  game: "Bad Dudes (USA)"
  format: ".nes with 16-byte iNES header"
  size: "262,160 bytes"
  crc32: "ADA49341"
  md5: "1C1E436FCD3D53408764A83D4B08F98C"
  sha1: "26E184E350F50BFA06038379A84F3B685B7509B8"
  patched: ["2063CCC3"]
  headerless: "161D717B"
patch_note: "This is a separate hack from Bad Dudes - Twice as Bad: use one or the other, not both on the same ROM."
tested: "Tested in BizHawk (NesHawk core)."
credits: "Hack by NescapePlan."
---
## Features

During the action, A now jumps and B attacks. The menus, fighter select, button codes and everything else are exactly like the original.

## Controls

- **A:** Jump (was B)
- **B:** Attack, hold to charge (was A)
