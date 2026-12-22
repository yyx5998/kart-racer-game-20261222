# Tidebend Kart Cup

[![make.fun competition](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/yyx5998/kart-racer-game-20261222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/yyx5998/kart-racer-game-20261222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

A complete, original kart racer for the make.fun bounty
[Make the best kart racer game](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
(best-kart-racer-game-20261222-1600).

Eight karts line up on a starting grid at a sunset container port — past
the lighthouse, under the cranes, around the ferris-wheel hill — and race
three laps. You start eighth; seven AI rivals hold their lines, take the
racing line through bends and keep the lead honest with ink blots.

## The race

- **Track** — a pseudo-3D harbor circuit with banked-feeling bends, hills,
  rumble strips, a checker start/finish band and a gantry arch; a live
  minimap tracks all eight karts.
- **Grid & rivals** — countdown lights, named AI drivers with distinct
  karts and helmets, gentle rubber-banding, bump physics and spin-outs.
- **Items** — glowing item boxes in rows across the road grant a tailwind
  sail (boost), a bubble shield, or an ink blot that slows the rival
  ahead; what you draw depends on your race position.
- **Drifting** — hold drift through a bend to charge blue sparks, release
  for a mini-boost. Off-road pier planks scrub your speed.
- **Finish** — lap counter, final-lap call, confetti at the line and a
  full results table with times; cross first to take the cup.

## Play

Serve `game/` with any static server (for example `node serve.ts`) and open
it in a desktop browser. No network requests, no build step, no libraries —
one self-contained `game/index.html` with inline CSS/JS and procedural
WebAudio engine sound. Arrows/WASD drive, Shift drifts, Space uses the
item, M mutes, Enter restarts. Touch controls sit at the bottom of the
screen and swiping steers the kart itself. The interface is English by
default and Chinese with `?lang=zh` (or a Chinese browser).

## Layout

- `game/index.html` — the whole game: track, karts, AI, items, HUD,
  minimap, particles, sound
- `main.ts` — validates the screenshots (magic bytes, sha256, dimensions,
  size cap) and the offline game page, then hands `game/` and
  `screenshots/` to the grader with the dossier
- `vendor/makefun-game.ts` — the kit library, copied unchanged
- `screenshots/` — four real renders: mid-drift action, the starting grid,
  the final-lap item row, crossing the finish first

MIT licensed; see `LICENSE`.
