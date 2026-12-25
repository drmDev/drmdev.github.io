---
title: "Rock N' Roll Racing - No Repeats"
game: "Rock N' Roll Racing"
console: SNES
date: 2026-12-15
release: rock-n-roll-racing-v1.0
patch: "Rock N' Roll Racing - No Repeats.ips"
pitch: "A small hack of Rock N' Roll Racing (SNES) that makes the campaign quicker and less grindy."
shots:
  - file: bogmire-division-b.png
    alt: "Bogmire menu showing Division B"
  - file: shop-half-price.png
    alt: "The shop, with an air blade for $35,000"
rom:
  game: "Rock N' Roll Racing (USA)"
  format: ".sfc, no copier header"
  size: "1,048,576 bytes (1 MiB)"
  crc32: "7D06F473"
  md5: "1978359063C02AD2BADD3C0E993ACA14"
  sha1: "66D864DD07F8EAE86CF4E1F60F176B405A2DDBE9"
  patched: ["6430E85F"]
  note: "Apply the patch to this exact ROM. Other versions won't work. If your file is 1,049,088 bytes, it has a 512-byte copier header. Remove the header before patching."
tested: "Tested in BizHawk (bsnes core)."
credits: "Hack by NescapePlan."
patch_note: "The game's internal checksum is updated by the patch, so emulators and flash carts won't report a bad checksum."
---
## Features

- **One division per planet:** In the original game you race Division B, then Division A, on every planet before you can launch to the next one. Here, Division A has been removed: once you qualify in Division B, you launch straight to the next planet.
- **Half-price shop:** Everything in the shop costs half as much.

Prize money, opponents, tracks and everything else are unchanged.

## Controls

The same as the original game.
