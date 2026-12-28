'use strict';
// node tools/threepots-reply-check.js
const assert = require('node:assert/strict');
const { C, P, B, FOES, seed, game, TP } = require('./threepots-lab-core');
seed(817);
const row = (...ids) => ids.map(id => C.inst(id));
function table(first = 0, house) {
  const S = C.newGame(P.START_DECK, P.START_DECK, first, P.houseGame(house));
  S.mana = [7, 7]; S.tn = first ? [1,2] : [2,1];
  return S;
}
function take(S, t, test = () => true) {
  const a = C.legal(S,S.turn).find(a => a.t === t && test(a));
  assert.ok(a, 'missing ' + t);
  C.apply(S,S.turn,a); C.advance(S);
}
const attack = S => C.legal(S,S.turn).filter(a => a.t === 'attack');
for (const first of [0,1]) for (const raiser of [0,1]) for (const house of [null,'nofold']) {
  const S = table(first,house), P0 = S.pots[0], other = 1-raiser;
  if (first !== raiser) take(S,'end');
  P0.sides[raiser] = row('xHeron'); P0.sides[other] = row('b2');
  S.pots[1].sides = [row('xHeron'),row('b2')];
  const chips = P0.chips;
  take(S,'raise');
  if (!house) {
    assert.equal(S.turn,other);
    assert.deepEqual(C.legal(S,other).map(a=>a.t),['fold','stay']);
    const T = C.clone(S);
    take(T,'fold');
    assert.equal(T.turn,raiser); assert.equal(T.won[raiser],chips);
    assert.ok(!T.pots[0].open);
    take(S,'stay');
  }
  assert.equal(S.turn,raiser); assert.equal(S.raise[raiser],0);
  assert.equal(P0.chips,2*chips); assert.equal(C.clone(S).pots[0].reply,other);
  assert.ok(!C.legal(S,raiser).some(a=>a.t==='fold' && !a.p));
  take(S,'end');
  assert.equal(S.turn,other); assert.ok(P0.open);
  assert.equal(S.won[raiser],0);
  take(S,'end');
  assert.ok(!P0.open && !S.over);
  assert.equal(S.won[raiser],2*chips);
  assert.equal(P0.sides[other].length,0); // count effect here only
  assert.equal(S.pots[1].sides[1][0].v,2);
  assert.ok(!C.legal(S,raiser).some(a=>a.p===0 || a.to===0));
  take(S,'end');
  assert.equal(S.won[raiser],2*chips);
}
{
  const S = table(), pot = S.pots[0];
  pot.sides[1] = row('s3'); S.hands[0] = row('s6');
  take(S,'play',a=>a.p===0);
  assert.equal(attack(S).length,0);
  take(S,'end');
  assert.equal(attack(S).length,1);
  const mana = S.mana[1];
  take(S,'attack');
  assert.equal(S.mana[1],mana);
  assert.equal(pot.sides[1].length,0);
  assert.equal(pot.sides[0][0].v,3); // Stone defends even on its first turn
}
{
  const S = table(), pot = S.pots[0];
  pot.sides = [row('l4'),row('b1','b3')];
  S.pots[1].sides[1] = row('b4');
  assert.equal(attack(S).length,2);
  take(S,'attack',a=>a.j===0);
  assert.equal(attack(S).length,0);
  take(S,'move',a=>a.to===1);
  assert.equal(attack(C.clone(S)).length,0);
  take(S,'end'); take(S,'end');
  assert.equal(attack(S).length,1);
  take(S,'attack');
  assert.equal(S.pots[1].sides[0].length,0);
}
{
  const S = table(), pot = S.pots[0];
  pot.sides = [row('b1','b2','s6'),row('s4','b1')];
  const chips = pot.chips;
  S.hands[0] = row('b2','s6');
  assert.deepEqual(C.replaceable(S,0,0),[0,1]);
  pot.locked[0]=1; assert.deepEqual(C.replaceable(S,0,0),[]); pot.locked[0]=0;
  take(S,'play',a=>a.swap===0 && a.i===0);
  assert.equal(pot.chips,chips);
  assert.deepEqual(pot.sides[1].map(c=>c.id),['s4']); // Blade still cuts
  assert.equal(S.mana[0],7-P.priceOf('b2'));
  assert.equal(pot.sides[0].length,3);
  assert.ok(!attack(S).some(a=>a.i===2));
  pot.sides[1].push(...row('b1','b2'));
  assert.deepEqual(C.replaceable(C.clone(S),0,0),[]);
  assert.deepEqual(C.replaceable(S,1,0),[1,2]);
}
for (const first of [0,1]) for (const leads of [1,2,3]) {
  const S = table(first);
  S.tn = first ? [0,1] : [1,0];
  for (const p of S.pots.slice(0,leads)) p.sides[0]=row('s4');
  take(S,'end'); take(S,'end');
  assert.deepEqual(S.hp,[5,5]);
  take(S,'end');
  assert.deepEqual(S.hp,[5,5]);
  take(S,'end');
  assert.deepEqual(S.hp,[5,6-leads]);
  if (leads===1) continue;
  S.hp[1]=1; S.won[1]=50;
  take(S,'end'); take(S,'end');
  assert.ok(S.over && S.ko && C.result(S)>0);
  assert.equal(S.hp[1],0); assert.equal(S.won[0],0);
  assert.equal(C.legal(S,0).length,0);
}
{
  const S = table(0,'sealed');
  S.pots[1].sides = [row('s4'),row('b1')];
  S.pots[0].sides[0] = row('s4');
  assert.deepEqual(attack(S),[]); assert.deepEqual(C.pressure(S),[0,0]);
}
// Last pot checks the incoming player's lead before their draw, never on a raise response.
for (const first of [0,1]) for (const incoming of [0,1]) {
  const S = table(first), other = 1-incoming;
  S.turn = other;
  S.tn = [2,2]; if (other === first) S.tn[incoming]--;
  S.pots[1].open = S.pots[2].open = false;
  const pot = S.pots[0];
  pot.sides[incoming] = row('s4'); pot.sides[other] = row('b2');
  S.hp[other] = 1;
  const before = JSON.stringify(S), cards = S.decks[incoming].length;
  assert.equal(C.afterPass(S).ko, incoming ? -1 : 1);
  assert.equal(JSON.stringify(S), before);
  const tied = C.clone(S), ahead = C.clone(S), paid = C.clone(S);
  tied.pots[0].sides[other] = row('s4');
  ahead.pots[0].sides[other][0].v = 20;
  for (const safe of [tied,ahead]) {
    assert.deepEqual(C.afterPass(safe).loss,[0,0]);
    take(safe,'end'); assert.equal(safe.hp[other],1); assert.equal(safe.hp[incoming],5);
  }
  paid.pots[0].raised = true; paid.pots[0].reply = other;
  assert.equal(C.afterPass(paid).ko,0);
  take(paid,'end'); assert.ok(paid.over && !paid.ko);
  const ask = C.clone(S);
  take(ask,'raise'); assert.equal(C.afterPass(ask),null);
  take(ask,'stay'); assert.equal(ask.hp[other],1); assert.equal(ask.turn,other);
  take(S,'end');
  assert.ok(S.over && S.ko); assert.equal(S.hp[other],0);
  assert.equal(S.decks[incoming].length,cards);
}
{
  const S = table();
  S.tn = [1,0]; S.pots[0].open = S.pots[2].open = false;
  S.pots[1].sides[1] = row('s4');
  take(S,'end'); assert.deepEqual(S.hp,[5,5]);
  take(S,'end'); assert.deepEqual(S.hp,[5,5]);
  take(S,'end'); assert.deepEqual(S.hp,[4,5]);
  S.pots[1].sealed = true;
  take(S,'end'); take(S,'end'); assert.deepEqual(S.hp,[4,5]);
}
// Two raises sometimes overlap. Closing one must not pay the other early.
{
  const S = table();
  for (const pot of S.pots.slice(0,2)) pot.sides = [row('s4'),row('s4')];
  take(S,'raise',a=>a.p===0); take(S,'stay'); take(S,'end');
  take(S,'raise',a=>a.p===1); take(S,'stay'); take(S,'end');
  assert.deepEqual(S.pots.map(p=>p.open),[false,true,true]);
  assert.equal(S.pots[0].winner,-1);
  const paid = S.won.slice();
  take(S,'end');
  assert.deepEqual(S.pots.map(p=>p.open),[false,false,true]);
  assert.deepEqual(S.won,paid.map(n=>n+S.pots[1].took));
}
// The reply can pass automatically if the raiser clears the last fight.
{
  const S = table();
  S.hands[1]=[]; S.decks[1]=[];
  S.pots[0].sides = [row('s4'),row('b1')];
  take(S,'raise'); take(S,'stay'); take(S,'attack');
  take(S,'end');
  assert.ok(!S.over && !S.pots[0].open && S.turn===0);
}
// Check life before paying a reply which ends the round.
{
  const S = table();
  S.tn=[3,2]; S.hp=[1,7];
  S.pots[0].sides=[row('b1'),row('s4')]; S.pots[1].sides[1]=row('s4');
  take(S,'raise'); take(S,'stay'); take(S,'end'); take(S,'end');
  assert.ok(S.over && C.result(S)<0 && S.pots[0].open);
  assert.deepEqual(S.won,[0,0]);
}
for (const z of TP.TRICKS) {
  const S = C.trickGame(z);
  assert.ok(!S.hp && !attack(S).length);
}
// A raise must leave a playable reply, regardless of when Magistrate arrived.
for (const first of [0,1]) for (const lockFirst of [true,false]) for (const house of [null,'nofold']) {
  const S = table(first,house), P0 = S.pots[0], defender = 1-first;
  S.hands[first] = row('xMagistrate');
  S.hands[defender] = row('b1');
  P0.sides = [row('s3'), row('s3')];
  if (lockFirst) {
    take(S,'play',a=>a.p===0);
    assert.equal(P0.locked[defender],1);
  }
  take(S,'raise');
  if (!house) take(S,'stay');
  if (!lockFirst) take(S,'play',a=>a.p===0);
  assert.equal(P0.locked[defender],0);
  take(S,'end');
  assert.equal(S.turn,defender);
  assert.ok(P0.open);
  take(S,'play',a=>a.p===0);
  take(S,'end');
  assert.ok(!P0.open);
}
// A spent original and its copy stay spent after folding, cloning or theft.
{
  const S = table(), play = { t:'play', i:0, p:0 };
  S.hands[0] = row('lSwarm');
  S.decks[0] = [];
  take(S,'play');
  assert.equal(S.decks[0].length,1);
  assert.equal(S.decks[0][0].v,5);
  take(S,'fold');
  const T = C.clone(S);
  assert.ok(T.hands[0][0].sent && T.decks[0][0].sent);
  assert.ok(!P.effectsAt(T,{...play,p:1}).some(e=>e.label==='COPY +3'));
  take(T,'play',a=>a.p===1);
  assert.equal(T.decks[0].length,1);
  const copy = C.drawCard(T,1,{from:0,best:true});
  assert.ok(copy.sent);
  const before = T.decks[1].length;
  C.apply(T,1,{t:'play',p:2,i:T.hands[1].indexOf(copy)});
  assert.equal(T.decks[1].length,before);
}
{
  assert.equal(P.priceOf('xEel'),4);
  assert.equal(P.baseOf('xSaint'),3);
  for (const hasFood of [true,false]) {
    const S = table();
    S.hands[0] = row('xGlutton');
    if (hasFood) S.pots[0].sides[0] = row('s4');
    take(S,'play',a=>a.p===0);
    assert.equal(S.pots[0].sides[0].length,1);
    assert.equal(S.pots[0].sides[0][0].v,hasFood ? 10 : 4);
  }
}
// Play both seats at every house table using the real search with a short budget.
const computer = (S,w) => B.think(S,w,{think:12});
const actions = {};
for (const foe of FOES) for (const first of [0,1]) {
  game(P.START_DECK,P.foeDeck(foe,true),first,computer,computer,foe.house,(S,w,a)=>{
    assert.ok(C.legal(S,w).some(b => JSON.stringify(a)===JSON.stringify(b)));
    const k = a.swap == null ? a.t : 'replace';
    actions[k]=(actions[k]||0)+1;
    for (const p of S.pots) for (const side of p.sides) assert.ok(side.every(c=>c.v>0));
  });
}
console.log('Last reply, combat, replacements, life and 14 house games passed.',actions);
