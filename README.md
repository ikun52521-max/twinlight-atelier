# Twinlight Atelier — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ikun52521-max/twinlight-atelier/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ikun52521-max/twinlight-atelier/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game set in a lamplit gallery: four hand-painted scenes
hang beside their twins, and each twin is *almost* identical. Find every
difference — on either picture — before the clock runs out.

![Harbor at Dusk, mid-game](screenshots/1-harbor.jpg)

## The scenes

1. **Harbor at Dusk** (7 differences) — a lighthouse, a fishing boat, and a
   cat who supervises both.
2. **Alpine Cabin** (8) — aurora skies, a snowman in a scarf, and an owl
   keeping watch.
3. **Market Morning** (8) — fruit stalls, fresh bread, balloons, and a clock
   that lies.
4. **Coral Reef** (9) — a turtle, a treasure chest, and an octopus in a
   sailor hat.

Every picture is painted from code on canvas (seeded detail keeps the twins
pixel-identical except at the planted differences), and every sound is
synthesized with WebAudio — no image or audio files, no network requests.

## How to play

- Pick a scene and a difficulty (Relaxed / Standard / Expert) in the gallery.
- **Click either picture** to mark a difference. Found differences are ringed
  in gold on both copies, and the counter of differences left ticks down.
- Wrong clicks cost a life and break your streak; streaks raise each find's
  score. Hints send a ripple over a still-hidden difference.
- Beat the clock for a time bonus; finish without a mistake for the
  flawless-eye bonus. Best scores and stars are remembered per scene.
- Keyboard: arrow keys move the lens, `Tab` switches picture, `Enter` marks,
  `H` hint, `P` pause, `M` mute, `1`–`4` pick a scene in the gallery.

## Run it

The game is static files under `game/`; serve that folder and open it:

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

The entry program (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes the dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `main.ts` — entry program; writes `dossier.json` via `vendor/makefun-game.ts`
- `game/index.html`, `game/style.css` — page and gallery styling
- `game/src/scenes.js` — the four painted scenes and their differences
- `game/src/art.js` — seeded canvas painting toolkit
- `game/src/main.js` — game logic, HUD, keyboard lens, particles
- `game/src/audio.js` — WebAudio music box and sound effects
- `screenshots/` — real renders of the game

## License

MIT — see [LICENSE](LICENSE).

Entered on [make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
for the best spot the difference game bounty.
