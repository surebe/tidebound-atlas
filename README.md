# TIDEBOUND ATLAS — Every Tide Redraws the Roads

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/surebe/tidebound-atlas/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/surebe/tidebound-atlas/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

Entry for the make.fun bounty [best-open-world-game-20261224-0000](https://make.fun/bounty/best-open-world-game-20261224-0000).

An open-world archipelago courier game where the map itself is the opponent:
stone causeways join twelve islands, and every tide physically drowns them.
The road you drove an hour ago becomes a sea you must sail — or race before
it floods. When the tide turns under your cart, a 7/8/9 decision card asks:
race the flood, launch the skiff over the drowned road, or camp at the tide
gate and wait for ebb. Deliver 8 tide-seed tasks across the atlas to win;
let the flood take your hull and you are stranded.

## Breadth you can select
- **5,184 worlds** = 24 isles × 18 tide patterns × 12 weathers (atlas, `M`):
  every choice reseeds roads, quests, people and weather.
- 144 landmarks, 96 quests, 72 named people, 36 vehicles, 60 relics,
  48 fauna, 40 tide hazards, 132 routes (ledger, `L`).

## Play
Static files, no network: open `game/index.html`, or `node serve.ts` then
http://localhost:8080. WASD/arrows move, click sets a route, `E` collects /
delivers, `V` swaps foot ⇄ cart ⇄ skiff, `T` waits for the tide, `7/8/9`
answers the tide-turn card, `M` atlas, `L` ledger, `ENTER` restart.

## Layout
`game/src/data.js` named breadth · `world.js` heightfield + causeways + tide ·
`sprites.js` hand-painted figures · `render.js` isometric scene ·
`panels.js` HUD/minimap/decision card · `screens.js` atlas/ledger/endings ·
`audio.js` synth · `main.js` state, input, quest chain.
`main.ts` hands in `game/` + `screenshots/` + `dossier.json`.
