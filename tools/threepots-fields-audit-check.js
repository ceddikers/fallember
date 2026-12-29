'use strict';
// Fast checks on the measurement code, independent of any expected win rate.
const assert=require('node:assert/strict');
const F=require('./threepots-fields');
const {lists,pairs,pool,replay,run}=require('./threepots-fields-audit');
const starters=Object.keys({...F.rosters,...F.featured});
assert.equal(pairs('live').length,starters.length*(starters.length-1)/2);
assert.deepEqual(new Set(pairs('live').flat()),new Set(starters));
assert.deepEqual(new Set(Object.values(lists).flat()),new Set(pool));
assert.ok(Object.values(lists).every(F.valid));
assert.throws(()=>pairs('current'));
const sample=(mode,deals=1,index=0,workers=1)=>run({mode,deals,index,workers,seed:611277});
const live=sample('live'), left=sample('live',1,0,2), right=sample('live',1,1,2);
for (const key of new Set([...Object.keys(left.game),...Object.keys(right.game)]))
  assert.equal(live.game[key],(left.game[key]||0)+(right.game[key]||0),key);
const [a,b]=[0,1].map(first=>replay(6,first));
assert.deepEqual(a[0].start,b[0].start);
assert.deepEqual(a[0].final,b[0].final);
assert.equal(a[1].hand.length,5);
assert.equal(b[1].hand.length,5);
assert.equal(a.find(x=>x.w===1).hand.length,6);
assert.deepEqual(replay(6,0),a);
assert.equal(a[0].first,0);
assert.equal(b[0].first,1);
for (const o of [live,sample('mirror'),sample('pool',12),sample('soft'),sample('mixed')]) {
  const cards=Object.values(o.card), decks=Object.values(o.deck);
  const sum=(rows,k)=>rows.reduce((s,d)=>s+(d[k]||0),0);
  assert.equal(sum(decks,'n'),o.game.n*2);
  assert.equal(sum(decks,'wins')+o.game.draws,o.game.n);
  assert.equal(sum(cards,'initial'),o.game.n*10);
  assert.equal(sum(cards,'opening'),o.game.n*10);
  assert.equal(sum(cards,'included'),o.game.n*2*F.SIZE);
  assert.equal(sum(cards,'includedScore'),o.game.n*F.SIZE);
  assert.equal(sum(decks,'turns'),o.game.turns);
  assert.equal(sum(Object.values(o.turn),'n'),o.game.turns);
  assert.equal(sum(cards,'played')+sum(decks,'replays'),o.game.play);
  for (const d of decks) assert.ok(d.spent<=d.mana && d.n===d.first.n+d.second.n);
  for (const x of cards) assert.ok((x.played||0)<=(x.legal||0) && (x.legal||0)<=(x.seen||0) && (x.seen||0)<=x.included);
}
assert.deepEqual(sample('live'),live);
console.log('Fields audit passed. Paired openings, worker partitions, replay, trial isolation and card totals agree.');
