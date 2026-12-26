# TIDEBOUND ATLAS — outrace 6 rival couriers as every tide drowns the roads: 5,184 worlds, 24 isles, 144 landmarks, 96 quests, 72 people, cart/skiff/foot, 7/8/9 choices

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/surebe/tidebound-atlas/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/surebe/tidebound-atlas/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

Entry for the make.fun bounty [best-open-world-game-20261224-0000](https://make.fun/bounty/best-open-world-game-20261224-0000).

An open-world archipelago courier race where the map itself is the opponent:
stone causeways join 24 named isles, and every tide physically drowns the
low roads (high stone bridges stay dry — the atlas paints gold for dry,
red for drowned, at the current tide). Six rival couriers race the same
causeways for the same deliveries, gaining points live in the HUD standings.
When the tide turns under your cart, a 7/8/9 decision card asks: race the
flood, launch the skiff over the drowned road, or camp at the tide gate and
wait for ebb. Deliver 8 tide-seed tasks across the atlas to win; let the
flood take your hull and you are stranded.

## Breadth you can select
- **5,184 worlds** = 24 isles × 18 tide patterns × 12 weathers (atlas, `M`):
  every choice reseeds roads, quests, people and weather. All 24 isles are
  named on the atlas map, with 144 landmark stars (6 per isle) and a glowing
  YOU→TASK route.
- 144 landmarks, 96 quests, 72 named people, 36 vehicles, 60 relics,
  48 fauna, 40 tide hazards, 276 isle-to-isle routes (ledger, `L`) — every
  ledger row carries its system numbers (pts/km, speed/hull/cargo, effects),
  and every generated name is unique over its full range.

## Play
Static files, no network: open `game/index.html`, or `node serve.ts` then
http://localhost:8080. WASD/arrows move, click sets a route, `E` collects /
delivers, `V` swaps foot ⇄ cart ⇄ skiff, `T` waits for the tide, `7/8/9`
answers the tide-turn card, `M` atlas, `L` ledger, `ENTER` restart.

## Layout
`game/src/data.js` named breadth + system numbers · `world.js` 24-isle
heightfield, causeway decks, Poisson-disc scatter, tide · `sprites.js`
hand-painted figures · `render.js` isometric scene + collision-free labels ·
`panels.js` HUD/minimap/decision strip · `screens.js` atlas/ledger/endings ·
`audio.js` synth · `main.js` state, rivals, input, quest chain.
`main.ts` hands in `game/` + `screenshots/` + `dossier.json`.
