'use strict';
// Run with node tools/threepots-opening-check.js. Use the game's real deck and play rules.
const assert = require('node:assert/strict');
const { TP, seed } = require('./threepots-lab-core');
const { newGame, redraw, inst, trickGame } = TP.core;
const { bonusAt, DRAW } = TP.parts;
seed(17);
const deck = Array(12).fill('b1');
for (const first of [0, 1]) for (const picks of [[], [2], [0, 4]]) {
  const G = newGame(deck, deck, first, null, true);
  const original = G.hands[0].slice(), pool = G.decks[0].slice();
  assert.equal(original.length, DRAW.hand);
  for (const bad of [[-1], [0, 0], [0, 1, 2], [DRAW.hand]]) assert.equal(redraw(G, bad), false);
  assert.ok(redraw(G, picks));
  assert.equal(redraw(G, []), false);
  assert.equal(G.hands[first].length, DRAW.hand + 1);
  assert.equal(G.hands[1 - first].length, DRAW.hand);
  original.forEach((c, i) => {
    if (picks.includes(i)) assert.ok(pool.includes(G.hands[0][i]));
    else assert.equal(G.hands[0][i], c);
  });
  const cards = [...G.decks.flat(), ...G.hands.flat()];
  assert.equal(cards.length, 2 * deck.length);
  assert.equal(new Set(cards.map(c => c.uid)).size, cards.length);
}
// Balance changes must leave each taught solution legal and winning.
for (const trick of TP.TRICKS) {
  const G = trickGame(trick);
  assert.equal(redraw(G, [0]), false);
  for (const a of trick.line) {
    assert.ok(!G.over && TP.core.legal(G, 0).some(m => Object.keys(a).every(k => m[k] === a[k])), trick.name);
    TP.core.apply(G, 0, a);
    TP.core.advance(G);
  }
  if (!G.over) TP.core.settle(G);
  assert.ok(G.won[0] > G.won[1], trick.name);
}
const cases = { b1: 'CUT 3', bPick: '+2', bCrawl: 'CUT 4', xBath: 'CUT 4', xKnight: 'CUT 3',
  xDiver: '+2', xTwo: 'BOTH +2', xFell: 'COPY 9', xBand: '+3' };
for (const [id, label] of Object.entries(cases)) {
  const G = newGame(deck, deck, 0), P = G.pots[0];
  G.mana[0] = 20;
  G.hands[0][0] = { ...inst(id), got: G.tn[0] };
  P.sides[1].push({ ...inst('b1'), v: 9, cut: 1 });
  if (id === 'xTwo') P.sides[0].push(inst('b1'));
  if (id === 'xBand') for (const p of [1, 2]) G.pots[p].sides[0].push(inst('b1'));
  const before = JSON.stringify(G);
  assert.equal(bonusAt(G, 0, 0), label, id);
  assert.equal(bonusAt(G, 0, 1), id === 'b1' ? '+2' : '');
  assert.equal(JSON.stringify(G), before);
  P.sealed = true; assert.equal(bonusAt(G, 0, 0), '');
  P.sealed = false; P.locked[0] = 1; assert.equal(bonusAt(G, 0, 0), '');
  P.locked[0] = 0; G.mana[0] = 0; assert.equal(bonusAt(G, 0, 0), '');
}
console.log('Redraw, puzzle hands and conditional bonuses passed.');
