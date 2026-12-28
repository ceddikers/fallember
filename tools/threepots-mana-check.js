'use strict';
// node tools/threepots-mana-check.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { TP, C, P, seed } = require('./threepots-lab-core');
seed(27);
const deck = Array(12).fill('b2');
function end(G) {
  C.apply(G, G.turn, { t: 'end' });
  C.advance(G);
}
for (const first of [0, 1]) {
  const second = 1 - first, G = C.newGame(deck, deck, first, null, true);
  G.seen = true;
  assert.deepEqual(G.won, [0, 0]);
  assert.equal(G.extra, second);
  assert.equal(C.boost(G, first), false);
  assert.equal(C.boost(G, second), false);
  C.redraw(G, []);
  assert.deepEqual(G.won, [0, 0]);
  assert.equal(G.mana[first], 1);
  for (let n = 1; n <= 7; n++) {
    for (const w of [first, second]) {
      assert.equal(G.turn, w);
      assert.equal(G.mana[w], n);
      assert.equal(G.extra, second);
      assert.equal(C.canBoost(G, first), false);
      assert.equal(C.canBoost(G, second), w === second && n < 7);
      if (w === second && n === 1) {
        const T = C.clone(G), a = C.legal(T, w).find(a => a.extra);
        assert.equal(a.t, 'play');
        C.apply(T, w, a);
        assert.equal(T.mana[w], 0);
        assert.equal(C.boost(T, w), false);
        assert.equal(G.extra, second);
        T.ask = { by: first, p: 0 };
        T.extra = second;
        assert.equal(C.boost(T, w), false);
      }
      if (w === second && n === 7) {
        assert.equal(C.boost(G, w), false);
        C.apply(G, w, { t: 'play', i: 0, p: 0 });
        assert.equal(C.boost(G, w), true);
        assert.equal(G.mana[w], 6);
        assert.equal(C.boost(G, w), false);
      }
      end(G);
    }
  }
  assert.equal(G.over, false);
  assert.equal(G.tn[first], 8);
  assert.equal(G.mana[first], 7);
  assert.ok(C.legal(G, first).some(a => a.t === 'play'));
  end(G);
  assert.equal(C.countsOnPass(G), true);
  assert.equal(C.countsOnPass(C.clone(G)), true);
  end(G);
  assert.ok(G.over);
}
for (const trick of TP.TRICKS) assert.equal(C.canBoost(C.trickGame(trick), 0), false);

// Empty boards can still have future plays. A full board can still have attacks.
const empty = () => C.newGame([], [], 0);
{
  const S = C.newGame(Array(12).fill('s6'), Array(12).fill('s6'), 0);
  S.seen = true;
  end(S); end(S);
  assert.ok(!S.over && S.tn[0] === 2);
}
{
  const S = empty();
  S.decks[1].push(C.inst('b1'));
  C.advance(S);
  assert.ok(!S.over && S.turn === 1);
  C.apply(S, 1, { t: 'play', i: 0, p: 2 });
  C.advance(S);
  assert.ok(S.over);
}
{
  const S = C.newGame(deck, deck, 0);
  for (const p of S.pots) for (const side of p.sides) while (side.length < 3) side.push(C.inst('b1'));
  S.pots[1].sides[0].pop();
  S.turn = 1;
  C.advance(S);
  assert.ok(!S.over && S.turn === 1);
  end(S);
  S.mana[0] = 2;
  C.apply(S, 0, { t: 'play', p: 1, i: 0 });
  C.advance(S);
  assert.ok(!S.over && C.legal(S, 0).some(a => a.t === 'attack'));
  S.tn = [7, 7]; S.mana = [7, 7]; S.decks = [[], []]; S.acted = false;
  end(S); end(S);
  assert.ok(S.over && S.pots.every(p => !p.open));
  const score = S.won.slice();
  C.advance(S);
  assert.deepEqual(S.won, score);
}
{
  const S = empty();
  S.pots[0].sides[0].push(C.inst('l2'));
  S.pots[1].locked[0] = 1;
  S.pots[2].open = false;
  S.mana[0] = 0;
  end(S);
  assert.ok(!S.over && S.turn === 0);
  assert.ok(C.legal(S, 0).some(a => a.t === 'move'));
  C.apply(S, 0, { t: 'move', p: 0, i: 0, to: 1 });
  C.advance(S);
  assert.ok(!S.over); // Gust still has its second move.
  C.apply(S, 0, { t: 'move', p: 1, i: 0, to: 0 });
  C.advance(S);
  assert.ok(S.over);
}
{
  const S = empty();
  S.pots[0].sides[0].push(C.inst('l2'));
  S.pots[0].sides[1].push(C.inst('s4'));
  assert.ok(C.canRaise(S, 0, 0));
  C.advance(S);
  assert.ok(!S.over);
  C.apply(S, 0, C.legal(S, 0).find(a => a.t === 'attack'));
  C.advance(S);
  assert.ok(S.over);
}
{
  const S = empty();
  S.pots[0].sides[0].push(C.inst('xQuick'));
  C.apply(S, 0, { t: 'move', p: 0, i: 0, to: 1 });
  C.advance(S);
  assert.ok(S.over && S.pots[1].sides[0].length === 1);
}
{
  const S = C.newGame(deck, deck, 0);
  S.pots[0].sides = [[C.inst('b1')], [C.inst('b1')]];
  S.tn = [8, 8]; S.decks = [[], []]; S.mana = [7, 7];
  end(S);
  assert.ok(C.countsOnPass(S));
  C.apply(S, 1, { t: 'raise', p: 0 }); C.advance(S);
  assert.ok(S.ask && !S.over && S.turn === 0);
  C.apply(S, 0, { t: 'stay', p: 0 }); C.advance(S);
  assert.ok(!C.countsOnPass(S) && S.turn === 1 && !S.over);
}

// Returning a return card cannot start an endless exchange.
for (const id of ['xTicket', 'xHunter']) {
  const S = empty();
  S.mana = [7, 7];
  S.tn = [9, 9];
  S.pots[0].sides[1].push(C.inst(id));
  for (let step = 0; step < 3; step++) {
    const w = step % 2;
    S.turn = w;
    if (step === 0) S.hands[w].push(C.inst(id));
    if (S.decks[w].length) C.drawCard(S, w);
    assert.equal(S.hands[w].length, 1);
    const T = C.clone(S);
    assert.equal(T.hands[w][0].sent, S.hands[w][0].sent);
    C.apply(S, w, { t: 'play', i: 0, p: id === 'xHunter' ? 1 : 0 });
    if (id === 'xHunter') C.apply(S, w, { t: 'move', p: 1, i: 0, to: 0 });
  }
  assert.ok(S.pots[0].sides.every(side => side.length === 1 && side[0].sent));
  C.advance(S);
  assert.ok(!S.over);
  end(S); // just played, defending only
  C.apply(S, S.turn, C.legal(S, S.turn).find(a => a.t === 'attack'));
  C.advance(S);
  assert.ok(S.over);
}

// Exercise the actual match controller, with only rendering, sound and dispatch stubbed.
const M = vm.runInNewContext(fs.readFileSync(__dirname + '/threepots-match.js', 'utf8') + '\nTPMatch',
  { TP, TPUI: {}, TPLegend: {}, TPDeed: {}, TPSmall: {}, TPFeel: {}, HOT: [], Proto: { t: 20 }, snd() {} });
TP.save.games = 0;
const G = M.G = C.newGame(deck, deck, 1);
G.seen = true;
end(G);
function checkEnd(ask) {
  M.endAsk = -9;
  let ends = 0;
  M.act = (w, a) => { assert.equal(a.t, 'end'); ends++; };
  M.endTurn();
  assert.equal(M.confirmingEnd(), ask);
  if (ask) { assert.equal(ends, 0); M.endTurn(); }
  assert.equal(ends, 1);
}
checkEnd(false); // a two-mana card with only the unused button to pay for it
assert.ok(M.options().bonus);
assert.ok(C.boost(G, 0));
checkEnd(true);
G.mana[0] = 0;
assert.equal(M.confirmingEnd(), false);
checkEnd(false);
G.mana[0] = 1;
const leaf = C.inst('l2');
G.pots[0].sides[0].push(leaf);
checkEnd(true);
leaf.pin = 1;
checkEnd(false);
leaf.pin = 0;
G.pots[1].locked[0] = 1;
G.pots[2].sides[1].push(C.inst('s4'));
checkEnd(false);
G.pots[0].sides[1].push(C.inst('b1'));
assert.ok(C.canRaise(G, 0, 0));
checkEnd(true); // a free attack
leaf.sleep = G.tn[0];
checkEnd(false);
G.mana[0] = 2;
for (const p of G.pots) while (p.sides[0].length < 3) p.sides[0].push({...C.inst('b1'), sleep:G.tn[0]});
checkEnd(true); // a replacement
for (const p of G.pots) p.swapped = 1;
checkEnd(false);
console.log('Mana, bonus, Leaf moves, End Turn, passes and board exhaustion passed.');
