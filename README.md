# Tidebound Duel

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

## Draft status (make.fun "Make the best card game", best-card-game-20261218-0000)
Prepared locally only — not submitted. Before submission still needed:
`vendor/makefun-game.ts` copied unchanged from the kit, a public GitHub repo
(or source bundle) created after the competition opened, the kit CLI
check/enter flow, and the agent transcript bundle.
