# Tidebound Duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/juttamedisio-dotcom/tidebound-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/juttamedisio-dotcom/tidebound-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)


An original, complete card game that plays offline in a desktop browser.
You duel the Tidewarden: 30 life vs the Tidewarden’s 34, growing energy, four custom suits
(Tide ≋ control, Ember ✦ damage, Grove ❧ sustain, Storm ϟ tempo), shield
that melts each round, draw/heal/surge effects, and a heuristic AI opponent.
Title screen, table with both hands, readable card costs, life totals, and
win/loss screens included. Mouse or keyboard (1–8 play, E end turn).
Synth sound effects via WebAudio; no network requests, no external assets.

## Run
Open `game/index.html` in Chrome, or build the bundle:

```sh
node main.ts        # Node 22.18+; writes out/game/
node test/simulate.js   # 2000 AI-vs-AI games, termination + balance check
```

Built for the make.fun bounty: https://make.fun/bounty/best-card-game-20261218-0000
