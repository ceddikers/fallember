'use strict';
// node tools/threepots-effects-check.js
// One positive case per card effect. Use named labels so a nearby trigger
// cannot accidentally satisfy the test for the card we are inspecting.
const assert = require('node:assert/strict');
const { TP, seed } = require('./threepots-lab-core');
const { newGame, inst } = TP.core;
const { effectsAt, statusAt } = TP.parts;
const deck = Array(12).fill('s3'), seen = new Set();
seed(21);
function setup(id, mine = [], foe = [], away = []) {
  const S = newGame(deck, deck, 0);
  S.mana[0] = 20;
  S.hands[0][0] = { ...inst(id), got: 1 };
  S.pots[0].sides = [mine.map(inst), foe.map(inst)];
  S.pots[1].sides[0] = away.map(inst);
  return S;
}
const play = { t: 'play', i: 0, p: 0 }, move = { t: 'move', i: 0, p: 1, to: 0 };
function read(S, action) {
  const before = JSON.stringify(S), random = Math.random;
  Math.random = () => { throw Error('A badge consumed randomness'); };
  try {
    const list = effectsAt(S, action);
    assert.equal(JSON.stringify(S), before);
    return list;
  } finally { Math.random = random; }
}
function check(id, label, mine, foe, away, change) {
  const S = setup(id, mine, foe, away);
  if (change) change(S);
  const list = read(S, play);
  assert.ok(list.some(q => q.label === label), id + ' expected ' + label + ', got ' + JSON.stringify(list));
  seen.add(id);
}
// Cross-pot buffs pick one eligible card per other pot. Only Saint also
// buffs the cards at home. A frozen card and a face-down pot stay unchanged.
for (const id of ['xLamp', 'xSaint']) {
  const S = setup(id, ['b2','b3'], [], ['s4','b2','b1']);
  S.pots[1].sides[0][2].pin = true;
  S.pots[2].sides[0].push(inst('b1'));
  S.pots[2].sealed = true;
  TP.core.apply(S, 0, play);
  assert.deepEqual(S.pots[0].sides[0].slice(0, 2).map(c => c.v), id === 'xSaint' ? [3, 4] : [2, 3]);
  assert.deepEqual(S.pots[1].sides[0].map(c => c.v), [4, 3, 1]);
  assert.equal(S.pots[2].sides[0][0].v, 1);
}
check('b1', '+2');
check('xAdmirals', 'MATCH 4', ['b2']);
check('xTicket', 'USED', [], ['b2'], [], S => { S.hands[0][0].sent = true; });
{
  const S = setup('b1', [], ['b2'], ['xHunter']);
  S.pots[1].sides[0][0].sent = true;
  assert.ok(read(S, move).some(q => q.label === 'USED'));
  const Q = setup('b1', [], [], ['xQuick']);
  Q.decks[0] = [];
  assert.ok(!read(Q, move).some(q => q.label.startsWith('DRAW')));
}
const cut = S => { S.pots[0].sides[1][0].cut = 1; };
const hurt = S => { S.pots[0].sides[0][0].cut = 1; };
const blade = ['b4'], two = ['b4', 'c1'];
const high = S => { S.pots[0].sides[1][0].v = 9; };
for (const [id, label] of Object.entries({
  b3: 'CHIP -1', b4: 'DRAW 1', c1: 'NEXT +2', c2: '+1 CHIP', s6: 'NO CHIP', lRam: 'MOVE +2',
  cOwl: 'DECK +1', lSwarm: 'COPY +3', sShell: 'DRAW +1', xDealer: '+3 CHIPS', xMason: 'STONE +1',
  xShroud: 'PLAY -1', xDrummer: 'CHIP +1', xMagistrate: 'LOCK', xOx: '+2 CHIPS', xSack: 'RETURNS',
  xRod: 'CUT +1', xStilt: 'TO 1', xRing: 'HAND ?', xAnchor: 'NO FOLD', xQuiet: 'QUIET',
  xCook: 'HAND +2', xBell: 'MANA +2', xBead: '+6', xChain: 'STONE', xPorter: 'BEST', xWash: 'WASH 5',
  xHaru: 'DRAW + ?', xClimber: 'FOLD +3', xJuggler: '+5', xKeeper: 'LEFT +1', xWeather: 'NEXT -4',
  xRocket: 'IN 2', xGlass: 'SHATTER', xSignal: 'MOVE +2', xSwim: 'SAFE', xHoard: '+1',
  xPilgrim: '0/3', xRoped: 'PULL 2', xSleeper: 'WAKE +3', xSurveyor: '+3',
})) check(id, label);
for (const [id, label] of Object.entries({
  b2: '+1', s3: 'GUARD', s5: 'CUT +1', xHands: 'GUARD', xNobody: 'REFLECT', xCollector: '+1',
  xPlanter: 'CUT +1', xPilot: 'GUIDE', xModel: 'FREEZE', xOcto: '+1',
  xAshMother: 'SAFE', xGlutton: 'EAT +6', xTwo: 'BOTH +2',
})) check(id, label, blade);
for (const [id, label] of Object.entries({
  b1: 'CUT 3', bCold: 'BLADE -2', bCrawl: 'CUT 4', xBearer: 'FREEZE', xSun: 'CUT 1', xStranger: 'KEEP 2',
  xInk: 'END -1', xSable: 'CUT 2', xSix: 'CUT 6', xAsOne: '2 CUTS', xReaper: 'CUT 9', xTicket: 'RETURN',
  xRival: 'DUEL', xHost: 'END -3', xHarbour: 'NO FOLD', xWhaler: 'HOOK -1', xChief: 'CUT 5',
  xPost: 'SEND', xHeron: 'END -4', xDiver: '+2', xFell: 'COPY 9', xSweeper: 'CUT 1', xKnight: 'CUT 3',
})) check(id, label, [], blade, [], high);
check('c3', 'MEND', blade, [], [], hurt);
check('c4', 'TIE WIN', [], blade);
check('s4', 'BLOCK', [], ['l2']);
check('bPick', '+2', [], blade, [], cut);
check('xBath', 'CUT 4', [], blade, [], cut);
check('cLamp', '+1', [], [], ['c2']);
check('cFire', 'LOW +2', ['c1']);
check('sCairn', '+1', [], [], ['s3']);
check('sMail', 'MAIL +2', two);
check('xGrinder', 'CUT 3', [], blade, blade);
check('xSaint', 'AWAY +1', [], [], blade);
check('xLamp', 'AWAY +1', [], [], blade);
check('xRoof', '+1 SLOT', two);
check('xBarber', 'CUT 3', [], two);
check('xTailor', 'GIVE 2', blade, blade);
check('xEight', 'TEAM +2', two);
check('xWright', '+3/4', [], [], [], S => { S.hands[0][0].age = 3; });
check('xShadow', 'COPY 7', [], [], [], S => { S.lastV = [2, 7]; });
check('xCaptain', 'CUT 3', two, blade);
check('xClerk', 'FULL', [], two);
check('xBand', '+3', [], [], blade, S => S.pots[2].sides[0].push(inst('c2')));
check('xSteve', 'PULL', [], [], blade);
check('xPainter', 'AWAY -1', [], [], [], S => S.pots[1].sides[1].push(inst('b2')));
check('xDancer', 'RESET', [], [], ['l2'], S => { S.pots[1].sides[0][0].moved = 1; });
check('xLancer', '2 CUTS', [], two);
check('xTamer', 'LEAF +2', ['l2']);
for (const [id, label] of Object.entries({
  l2: '+2', l3: 'CUT 2', l4: '+1 CHIP', l5: 'GROW', lToad: 'TEAM +2', xHunter: 'RETURN',
  xOutrider: 'CUT 1', xSawyers: 'SWAP', xKeg: 'BOTH -2', xNetter: 'PULL', xQuick: 'DRAW 2',
  xGull: 'STEAL', xLodger: '+7', xKite: '-1', xFigure: 'PUSH', xEel: '+2',
  xSkiff: 'RIDE +2', xDrake: 'CUT 1', xAllIn: 'CHIPS X2',
})) {
  const S = setup('b1', blade, blade, [id, 'c1']);
  S.pots[1].sides[1].push(inst('c2'));
  if (id === 'xLodger') S.pots[1].sides[0][0].moved = 1;
  const list = read(S, move);
  assert.ok(list.some(q => q.label === label), id + ' expected ' + label + ', got ' + JSON.stringify(list));
  seen.add(id);
  S.pots[1].sides[0][0].pin = true;
  assert.deepEqual(read(S, move), []);
}
assert.deepEqual(Object.keys(TP.FX).filter(id => !seen.has(id)), []);

// A second move, an available seat, and a third card are different conditions.
const pawn = setup('b1', [], [], ['xLodger']);
assert.equal(read(pawn, move)[0].label, '1/2');
pawn.pots[1].sides[0][0].moved = 1;
assert.equal(statusAt(pawn, 1, 0, 0).label, 'NEXT +7');
pawn.pots[0].sides[1].push(inst('s4'));
assert.deepEqual(read(pawn, move), []);
const crew = setup('l2', ['xEight', 'c1']);
assert.ok(read(crew, play).some(q => q.label === 'TEAM +2' && !q.direct));
crew.pots[0].sides[0][0].full = true;
assert.deepEqual(read(crew, play), []);
crew.pots[0].sides[1].push(inst('xClerk'));
assert.deepEqual(read(crew, play), []);
const counter = setup('b1', [], ['xRod']);
assert.equal(read(counter, play)[0].tone, 'risk');
assert.equal(read(setup('b1', [], ['xQuiet']), play)[0].label, 'QUIET');
assert.equal(read(setup('b1', [], ['s3']), play).length, 0);
assert.equal(read(setup('xTwo', ['c1', 'b1']), play).length, 0);
const frozen = setup('cFire', ['b1']);
frozen.pots[0].sides[0][0].pin = true;
assert.deepEqual(read(frozen, play), []);
const moveOnly = setup('xSkiff', [], [], ['xSkiff']);
assert.deepEqual(read(moveOnly, move), []);
for (const id of ['xChain', 'xPorter', 'xBead', 'xHaru', 'b4', 'cOwl']) {
  const S = setup(id); S.decks[0] = [];
  assert.deepEqual(read(S, play), []);
}
// Face-down identities, the next draw and the other hand must never change a badge.
for (const id of Object.keys(TP.FX)) {
  const S = setup(id, ['b2'], ['b4']);
  S.decks[0][0] = inst('b1');
  const Q = S.pots[1]; Q.sealed = true; Q.sides[1] = [inst('b3')];
  const expected = read(S, play);
  Q.sides[1] = [inst('xQuiet')]; S.hands[1] = S.hands[1].map(() => inst('xRod'));
  S.decks[0].reverse(); S.decks[1] = S.decks[1].map(() => inst('b1'));
  assert.deepEqual(read(S, play), expected, id);
  assert.deepEqual(read(S, { ...play, p: 1 }), []);
  assert.equal(statusAt(S, 1, 1, 0), null);
  S.pots[0].locked[0] = 1; assert.deepEqual(read(S, play), []);
  S.pots[0].locked[0] = 0; S.mana[0] = 0; assert.deepEqual(read(S, play), []);
}
console.log(seen.size + ' card effects, restrictions, counters and hidden information passed.');
