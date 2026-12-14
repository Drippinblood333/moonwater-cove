# moonwater-cove

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Drippinblood333/moonwater-cove/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Drippinblood333/moonwater-cove/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Moonwater Cove is an original fishing game that runs in a desktop browser
from static files, with no libraries and no network requests — every fish,
hill and ripple is drawn on canvas and every sound is synthesised with
WebAudio. Made for the make.fun bounty "Make the best fishing game"
(best-fishing-game-20261213-1200).

## The game

Three spots, eighteen species, one harbour ledger. Reed Lake at dawn, the
Coral Shallows at noon (opens after 5 catches) and the Moonlit Deep at
night (14 catches), each with its own fish, palette and mood. The hour
turns as you cast — dawn and dusk bite best, night and mist hide the
rarest fish — and weather (clear, breeze, rain, mist) changes the odds.

- **Cast by depth** — aim with the mouse or A/D, hold Space to charge,
  release to throw. Power picks the Shallows, Mid-water or The Deep, and
  each depth holds different species.
- **Read the bite** — small bobber dips are nibbles; striking early spooks
  the fish. Strike on the plunge and the `!` — within a blink for a
  ⚡ perfect hook worth +25%, and keep landing fish to build a 🔥 streak
  bonus of +10% a fish (a lost fish breaks it).
- **Fight the tension** — hold to reel, ease off when the bar runs red or
  strain snaps the line. Surges are telegraphed with an arrow: lean A/D
  against the run while the fish leaps and thrashes on the line.
- **A ledger that counts** — every catch is weighed, measured, priced and
  logged beside the water, with the day's coins, weight, quests and gear
  always on screen.
- **Bait that bends the odds** — worms are endless; 🦐 shrimp draws rare
  fish, ✨ glow grubs wake epic-and-better fish in deep or dark water, and
  🌽 golden corn makes common fish fetch 35% more. One piece per cast,
  swapped with `Q` or a click in the ledger, restocked at the bait counter.
- **Quests, shop, field guide** — three daily quests (seven kinds, from
  weight to perfect strikes), four upgrade tracks (rod, line, lure,
  waders) felt on the next fish, and a guide of all eighteen species from
  Amber Perch to the Starfall Ray.
- **The harbour wall** — nine achievements with coin rewards and lifetime
  records (heaviest fish, best streak, perfect hooks, tide treasures —
  the hook sometimes brings up a purse or a bait tin instead of a fish).
- **Settle the day** — end the day for its graded settlement, then start
  tomorrow with fresh quests; coins, gear and the guide carry over.
- Pause, mute, help, restart, keyboard + mouse + touch, and a
  screen-reader status line announcing bites and catches.

## Play

- Aim: mouse or `A`/`D` — Hold/release `Space` or mouse: cast, then reel
- `Space`/click on the `!`: hook the fish — Lean: `A`/`D` against a run
- Spots: `1` `2` `3` — Bait: `Q` — Shop: `B` — Field guide: `L`
- Harbour wall: `T` — End day: `E` — Pause: `P` — Reel in: `R`
- Mute: `M` — Help: `H`

## Run it

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Screenshots are staged renders of the game's own code, and the same tool
play-tests the real game end to end (cast, bite, hook, fight, land):

```sh
node shoot.mjs http://localhost:8080 screenshots
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22+, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with the
vendored make.fun library.
