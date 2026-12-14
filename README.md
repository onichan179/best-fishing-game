# best-fishing-game

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/onichan179/best-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/onichan179/best-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**TIDE & TALLY — Dawn Pier Fishing.** A complete original fishing game that plays offline in a desktop browser from static files. You are the pier's only fisher from first light to sunset: **hold SPACE to charge a cast** (farther water hides rarer fish), watch the red-and-white bobber through teasing nibbles, **strike the instant it dives**, then work the reel — **hold to gain line, ease off when the fish surges**, keeping line tension in the green or it snaps. **11 species** swim under the surface, from Silver Sardines and the dreaded Old Boot to the Golden Koi, Treasure Crab and the legendary Rainbow Marlin. Every catch is **weighed, priced and written in the catch log**; the bucket's running value is always on screen, and the **pier shop** buys the bucket and sells rod, lure and line upgrades. A daily quest, a three-minute day that runs dawn → noon → dusk (the sun, sky and lighthouse beam all follow the clock), synthesized WebAudio splashes and coin chimes, particles, screen shake — no library, no network request, no install.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 and hold **SPACE** to cast. Or just open `game/index.html` in a desktop browser. Controls: SPACE hold/release (cast · strike · reel), A/D aim, L log, S shop, M sound, P pause — mouse and touch work too.

## Test it

```sh
node tests/logic.test.mjs        # species table, pricing, cast-distance rarity, self-containment
node scripts/take-shots.mjs      # retakes the 4 screenshots in screenshots/ by really playing
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # builds out/dossier.json
```

## Files

- `game/index.html` — the whole game (canvas scene, cast/bite/reel loop, log, shop, quests, sound).
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — 4 real renders: title at dawn, a hooked fish mid-reel, the catch card + log, and the pier shop.
- `tests/logic.test.mjs` — logic tests lifted from the shipped page.

---

<sub>Entered on [make.fun](https://make.fun/?ref=6d7rxyjh&utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
