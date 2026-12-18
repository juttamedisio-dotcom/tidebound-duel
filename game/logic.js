// Tidebound Duel — pure game logic (shared by the browser UI and Node tests).
// Original game: two duelists, custom suits, energy, shield, draw effects.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Tidebound = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var SUITS = {
    tide:  { name: "Tide",  glyph: "≋", color: "#38bdf8" },
    ember: { name: "Ember", glyph: "✦", color: "#fb923c" },
    grove: { name: "Grove", glyph: "❧", color: "#4ade80" },
    storm: { name: "Storm", glyph: "ϟ", color: "#c084fc" }
  };

  // kind: strike (damage), guard (shield), mend (heal), surge (draw+energy)
  var CATALOG = [
    { id: "tide-slap",    suit: "tide",  name: "Tide Slap",    cost: 1, kind: "strike", power: 4, text: "Deal 4 damage." },
    { id: "undertow",     suit: "tide",  name: "Undertow",     cost: 2, kind: "strike", power: 6, draw: 1, text: "Deal 6 damage. Draw 1." },
    { id: "tidal-wall",   suit: "tide",  name: "Tidal Wall",   cost: 2, kind: "guard",  power: 9, text: "Gain 9 shield." },
    { id: "spring-tide",  suit: "tide",  name: "Spring Tide",  cost: 3, kind: "mend",   power: 8, draw: 1, text: "Heal 8. Draw 1." },
    { id: "ember-jab",    suit: "ember", name: "Ember Jab",    cost: 1, kind: "strike", power: 5, text: "Deal 5 damage." },
    { id: "flare-up",     suit: "ember", name: "Flare Up",     cost: 2, kind: "strike", power: 8, text: "Deal 8 damage." },
    { id: "magma-fist",   suit: "ember", name: "Magma Fist",   cost: 4, kind: "strike", power: 14, text: "Deal 14 damage." },
    { id: "ash-veil",     suit: "ember", name: "Ash Veil",     cost: 1, kind: "guard",  power: 5, draw: 1, text: "Gain 5 shield. Draw 1." },
    { id: "thornlash",    suit: "grove", name: "Thornlash",    cost: 2, kind: "strike", power: 7, text: "Deal 7 damage." },
    { id: "bark-armor",   suit: "grove", name: "Bark Armor",   cost: 2, kind: "guard",  power: 10, text: "Gain 10 shield." },
    { id: "sap-draught",  suit: "grove", name: "Sap Draught",  cost: 2, kind: "mend",   power: 9, text: "Heal 9." },
    { id: "wild-bloom",   suit: "grove", name: "Wild Bloom",   cost: 3, kind: "surge",  power: 2, draw: 2, text: "Gain 2 energy. Draw 2." },
    { id: "spark-dart",   suit: "storm", name: "Spark Dart",   cost: 0, kind: "strike", power: 2, text: "Deal 2 damage." },
    { id: "chain-gale",   suit: "storm", name: "Chain Gale",   cost: 3, kind: "strike", power: 9, draw: 1, text: "Deal 9 damage. Draw 1." },
    { id: "static-field", suit: "storm", name: "Static Field", cost: 1, kind: "guard",  power: 6, text: "Gain 6 shield." },
    { id: "second-wind",  suit: "storm", name: "Second Wind",  cost: 1, kind: "surge",  power: 1, draw: 1, text: "Gain 1 energy. Draw 1." }
  ];

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildDeck(rng) {
    var deck = [];
    CATALOG.forEach(function (c) { deck.push(c, c); }); // 32 cards, 2 copies each
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
    }
    return deck;
  }

  function newDuelist(name, rng) {
    return { name: name, hp: 30, maxHp: 30, shield: 0, energy: 3, maxEnergy: 3,
             deck: buildDeck(rng), hand: [], discard: [] };
  }

  function drawCards(d, n, rng) {
    for (var k = 0; k < n; k++) {
      if (d.deck.length === 0) {
        if (d.discard.length === 0) return;
        d.deck = d.discard; d.discard = [];
        for (var i = d.deck.length - 1; i > 0; i--) {
          var j = Math.floor(rng() * (i + 1));
          var tmp = d.deck[i]; d.deck[i] = d.deck[j]; d.deck[j] = tmp;
        }
      }
      if (d.hand.length < 8) d.hand.push(d.deck.pop());
      else d.discard.push(d.deck.pop());
    }
  }

  function newGame(seed) {
    var rng = mulberry32(seed == null ? (Date.now() % 2147483647) : seed);
    var g = { rng: rng, turn: 1, phase: "player", winner: null, log: [],
              player: newDuelist("You", rng), foe: newDuelist("The Tidewarden", rng) };
    g.foe.hp = 34; g.foe.maxHp = 34; // boss bonus offsets first-move advantage (sim-tuned)
    drawCards(g.player, 5, rng);
    drawCards(g.foe, 5, rng);
    g.log.push("The duel begins. Your move.");
    return g;
  }

  function damage(target, amount) {
    var blocked = Math.min(target.shield, amount);
    target.shield -= blocked;
    target.hp -= (amount - blocked);
    return { blocked: blocked, dealt: amount - blocked };
  }

  // Play hand[index] for side ("player"|"foe"). Returns event or null if illegal.
  function playCard(g, side, index) {
    if (g.winner) return null;
    var me = g[side], opp = side === "player" ? g.foe : g.player;
    var card = me.hand[index];
    if (!card || card.cost > me.energy) return null;
    me.energy -= card.cost;
    me.hand.splice(index, 1);
    me.discard.push(card);
    var ev = { side: side, card: card, blocked: 0, dealt: 0 };
    if (card.kind === "strike") {
      var r = damage(opp, card.power);
      ev.blocked = r.blocked; ev.dealt = r.dealt;
      g.log.push(me.name + (me.name === "You" ? " play " : " plays ") + card.name + " for " + r.dealt +
                 (r.blocked ? " (" + r.blocked + " blocked)" : "") + ".");
    } else if (card.kind === "guard") {
      me.shield += card.power;
      g.log.push(me.name + (me.name === "You" ? " play " : " plays ") + card.name + ", shield +" + card.power + ".");
    } else if (card.kind === "mend") {
      me.hp = Math.min(me.maxHp, me.hp + card.power);
      g.log.push(me.name + (me.name === "You" ? " play " : " plays ") + card.name + ", heals " + card.power + ".");
    } else if (card.kind === "surge") {
      me.energy += card.power;
      g.log.push(me.name + (me.name === "You" ? " play " : " plays ") + card.name + ", energy +" + card.power + ".");
    }
    if (card.draw) drawCards(me, card.draw, g.rng);
    if (opp.hp <= 0) { g.winner = side; g.phase = "over"; }
    return ev;
  }

  function startTurn(g, side) {
    var d = g[side];
    d.shield = 0;
    d.maxEnergy = Math.min(6, 2 + g.turn);
    d.energy = d.maxEnergy;
    drawCards(d, 2, g.rng);
  }

  // Simple heuristic AI: lethal first, then value-per-energy, heal when low.
  function aiChoose(g, side) {
    var me = g[side], opp = side === "player" ? g.foe : g.player;
    var best = -1, bestScore = 0.01;
    me.hand.forEach(function (card, i) {
      if (card.cost > me.energy) return;
      var score;
      if (card.kind === "strike") {
        var through = Math.max(0, card.power - opp.shield);
        score = through * 1.4 + (through >= opp.hp ? 1000 : 0);
      } else if (card.kind === "guard") score = card.power * 0.7;
      else if (card.kind === "mend") score = Math.min(card.power, me.maxHp - me.hp) * (me.hp <= 12 ? 1.6 : 0.5);
      else score = 3 + card.power; // surge
      score += (card.draw || 0) * 2;
      score /= (card.cost + 0.6);
      if (score > bestScore) { bestScore = score; best = i; }
    });
    return best;
  }

  function aiTakeTurn(g, side) {
    var events = [], guard = 0;
    while (!g.winner && guard++ < 20) {
      var i = aiChoose(g, side);
      if (i < 0) break;
      var ev = playCard(g, side, i);
      if (!ev) break;
      events.push(ev);
    }
    return events;
  }

  function endPlayerTurn(g) {
    if (g.winner) return [];
    g.phase = "foe";
    startTurn(g, "foe");
    var events = aiTakeTurn(g, "foe");
    if (!g.winner) {
      g.turn += 1;
      g.phase = "player";
      startTurn(g, "player");
      g.log.push("Turn " + g.turn + " — your move.");
    }
    return events;
  }

  return { SUITS: SUITS, CATALOG: CATALOG, newGame: newGame, playCard: playCard,
           endPlayerTurn: endPlayerTurn, aiTakeTurn: aiTakeTurn, aiChoose: aiChoose,
           startTurn: startTurn, mulberry32: mulberry32 };
});
