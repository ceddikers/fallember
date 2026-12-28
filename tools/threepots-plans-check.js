'use strict';
// node tools/threepots-plans-check.js
const assert = require('node:assert/strict');
const { TP, P, C, CARDS, DEFS, seed } = require('./threepots-lab-core');
const { PLANS, build, keyOf } = TP.plans;
const { priceOf, is, DECK_N, START } = P;

for (const id of ['xCaptain', 'b4', 'xDrake']) assert.equal(priceOf(id), 4);
for (const id of ['xPost', 'xFigure']) assert.equal(C.inst(id).v, 4);

function check(pool, standard) {
  const saved = pool.slice(), decks = new Set();
  for (const plan of PLANS) {
    const { id } = plan, deck = build(id, pool);
    assert.equal(deck.length, DECK_N);
    assert.equal(new Set(deck).size, DECK_N);
    assert(deck.every(c => pool.includes(c) && DEFS[c] && !DEFS[c].from));
    assert(deck.includes(keyOf(id, deck)));
    assert.deepEqual(build(id, pool.slice().reverse()), deck);
    if (id !== 'mix') {
      const matches = c => is(c, id);
      assert(deck.filter(matches).length >= Math.min(6, [...new Set(pool)].filter(c => DEFS[c] && !DEFS[c].from && matches(c)).length));
      if (pool.includes(plan.card)) assert.equal(keyOf(id, deck), plan.card);
    } else if (standard) {
      for (const suit of ['blade', 'cup', 'leaf', 'stone']) assert(deck.some(c => is(c, suit)));
    }
    if (standard) {
      assert(deck.filter(c => priceOf(c) === 1).length >= 2, id);
      assert(deck.filter(c => priceOf(c) <= 2).length >= 5, id);
      assert(deck.filter(c => priceOf(c) >= 6).length <= 2, id);
    }
    decks.add(deck.slice().sort().join(','));
  }
  if (standard) assert.equal(decks.size, PLANS.length);
  assert.deepEqual(pool, saved);
}

seed(7353);
check(START, true);
check(CARDS, true);
for (const n of [4, 12, 24, 48]) check(START.concat(P.shuffle(CARDS.filter(c => !START.includes(c))).slice(0, n)), true);
check(CARDS.filter(c => priceOf(c) >= 5), false);
check(CARDS.filter(c => !is(c, 'cup')).slice(0, 16), false);
const twelve = START.slice(0, DECK_N);
check(twelve, false);
check(twelve.concat('b1', 'unknown', 'l5x'), false);
assert.equal(build('mix', twelve.slice(1).concat(twelve[1], 'l5x', 'unknown')), null);
console.log('Package B prices, five deck plans, mana curves, ownership and small collections passed.');
