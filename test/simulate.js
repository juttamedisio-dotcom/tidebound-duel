// Local test: simulate AI-vs-AI games, assert termination and sanity.
const assert = require("assert");
const T = require("../game/logic.js");

let playerWins = 0, foeWins = 0, totalTurns = 0;
const N = 2000;
for (let seed = 1; seed <= N; seed++) {
  const g = T.newGame(seed * 7919);
  let guard = 0;
  while (!g.winner && guard++ < 200) {
    T.aiTakeTurn(g, "player");
    if (g.winner) break;
    T.endPlayerTurn(g); // foe AI inside
  }
  assert(g.winner, `game seed ${seed} did not terminate`);
  assert(g.player.hp <= 0 || g.foe.hp <= 0, "winner without lethal");
  if (g.winner === "player") playerWins++; else foeWins++;
  totalTurns += g.turn;
}
// Illegal plays are refused.
const g = T.newGame(42);
g.player.energy = 0;
const pricey = g.player.hand.findIndex((c) => c.cost > 0);
if (pricey >= 0) assert.strictEqual(T.playCard(g, "player", pricey), null);

console.log(`OK ${N} games: player(first) ${playerWins} wins, foe ${foeWins} wins, ` +
            `avg turns ${(totalTurns / N).toFixed(1)}`);
