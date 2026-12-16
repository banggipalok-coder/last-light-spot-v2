# Last Light Harbor II — 30 dense scenes, 237 differences, one sinking sun

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/banggipalok-coder/last-light-spot-v2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/banggipalok-coder/last-light-spot-v2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Entry for the make.fun bounty **"Make the best spot the difference game"**.

## The sun law

Two painted pictures sit side by side. Tap a spot on **either** picture where
they differ. Every **wrong tap drops the sun one step**: the sky slides from
morning blue to gold to purple, the big sun sinks and swells toward the
horizon with rays, shadows lengthen, stars come out, and the lamps switch
on with a visible glow. Every **difference you find holds the light**,
pushing the sun back half a step. Find them all before full sunset — or the
lamps win and the scene ends.

The consequence is readable in a single still frame: sun height, sky colour,
and lit lamps all show exactly how much light you have left.

## What's inside

- **30 named scenes across 8 environments** — harbor, market, park,
  station, farm, festival, coast and old town — with **237 differences**
  (7–9 per scene) and **1,270 painted objects** (42–48 per scene:
  buildings with lit windows, trees, people, dogs and cats, boats, market
  carts, signs, lamps, clouds, birds, docks, rails and textured ground).
- Differences are **big and varied**: objects vanish, appear, change to a
  contrasting colour, grow half again as large, flip direction, change the
  words on a sign, flip a stripe pattern, or change a lit-window count.
  Every one is visible at thumbnail size — no squinting at pixels.
- Every scene is **painted procedurally on canvas** from data tables:
  sun-driven gradient skies, a glittering sun path on the water, layered
  skylines, cobble/grass/platform textures, soft shadows and a vignette.
  No image files, no network — fully offline.
- Big **"N LEFT" counter** and progress bar, sun meter, timer, score,
  3 hints per scene (with a plain-language clue), 1–3 stars per scene
  saved between visits, a 30-scene select grid with live thumbnails, and
  win/sunset screens.
- **Keyboard + mouse**: arrows move the ring, Enter taps, Tab switches
  picture, H asks for a hint. Synthesized WebAudio sounds (find chime,
  wrong-tap thud, win fanfare) — no audio files.

## How to play

Open `game/index.html` in a desktop browser (or serve the folder). Pick a
scene, compare the two pictures, and tap each difference on either side.
Careful taps keep the sun up; wild guessing sets it.

## Build & test

- `node main.ts` — builds `dossier.json` (set `MAKEFUN_OUTPUT_DIR` locally).
- `node test.ts` — headless-Chromium logic tests: all 237 differences
  reachable and unambiguous, panel-B mutation consistency, sun-law
  transitions, hints, win/lose paths.
- `node shots.ts` — re-renders the four screenshots from the game itself.

## License

MIT — see [LICENSE](LICENSE).
