'use strict';
// THE INK MASTER, a road boss (docs/plan/44-three-road-bosses.md, part two). A painter with a brush taller than she is.
// Her look was picked by the user on 2026-12-12: A, the Road Painter (docs/look/foes/road-bosses/ink-master-looks.png), and
// her body and life the same day ("Yes, build her ink"). "The Ink Master" is the plan's stand-in name.
// Her body, idle, entrance and fall: js/foes/inkmaster.js. Her moves' poses and effects, and the wet ink on the stage:
// js/foes/inkmaster-fx.js. The rule itself (strokes left, washed, cut and set off): WET INK in js/engine.js.
//
// HER RULE. Every painted hit that isn't blocked perfectly leaves a stroke of wet ink hanging by that fighter, two if they
// didn't guard it in time at all, three at most. They do nothing until she stamps her seal; then every one of them goes off in turn. Her tell: at the end of the
// move before, she takes the block off her hip and wets it on her brush (the stance ikSealUp), so the party has one
// round to clean up: water washes the ink off everyone, a perfect block cuts one, filling her stagger bar drops it all.
//
// MOVES (what the painted animals look like: js/foes/inkbeasts.js):
//   ikBroad   Broad Stroke   she lets the brush's head down on the floor and runs past it, dragging a wet line behind her;
//                            a foot planted, and the whole brush comes up through them. One hit (1.96), one stroke.
//   ikTiger   Tiger          a back, a tail, two eyes, painted on the air; the tiger pulls itself out of them, lands, runs, and is on
//                            them: a paw (2.74), and after a beat, as it draws its head back, the bite (3.28), and it bursts.
//   ikCrane   Crane          one tall stroke, floor to sky, that turns out to be a crane standing up. Two wingbeats to climb,
//                            it hangs, tips over, and dives beak first (2.92). One heavy hit.
//   ikCarp    Carp           ink poured on the floor and stirred; a carp's back; a shadow swimming under the floor, and it leaps
//                            through each of them in turn (from 2.5, 0.92 apart). A stroke on each one.
//   ikRain    Ink Rain       the brush spun flat overhead, faster and faster; it stops; it is snapped down at one of them
//                            (2.2) and the spray blinds whoever takes it in full. No stroke.
//   ikSign    The Seal       the block held high, checked with one eye, turned straight; stamped on the air (2.0). A red
//                            square flashes behind every stroke, and they go off one at a time (from 2.7): one hit each.
//   ikBlank   Nothing Wet    the party cleaned it all off: she lifts the block, finds nothing to stamp, and hangs it back.
// FROM HALF HEALTH (js/foes/inkscroll.js): she opens the red ink. About two painted moves in three are red (the animal too),
// never two in a row, and a red stroke can't be washed off and hits harder at the Seal.
//   ikScroll  The Long Scroll  once, at half. She dips her brush in red, kicks a scroll open along the floor and the whole
//                            stage soaks into paper; she runs the length of it dragging the brush, and the line gets up and is
//                            a herd of horses. One springs through each of them (from 5.6, 0.64 apart); she comes last, standing
//                            on a red one, and swings the brush through one of them. Then the Seal: whatever is up goes off.
//   ikCoat    Second Coat    she walks up to someone with a black stroke by them, tries the line once in the air, and paints it
//                            over in red with one slap through them (3.28). It counts double at the Seal. Then a long wait.
const ikBlow = (def, i, L, tgt) => ({ def, i, L, input: 'guard', grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0, holdT: null, tgt });
// Red ink: this move was picked to be painted in it (u.mem.redNow, ikAi)
function ikRedPlan(F, a) { if (a.actor.mem.redNow) a.blows.forEach(b => { b.def = Object.assign({}, b.def, { red: true }); }); }
// Second Coat: the stroke it is for, a black one by the fighter it goes to: one in front of them if there is one, and the newest
const ikBlack = u => u.ink.filter(s => !s.red);
function ikCoatPlan(F, a) { a.coat = ikBlack(a.target).sort((p, q) => (p.slot === 1) - (q.slot === 1) || q.id - p.id)[0] || null; }
// The Long Scroll's blows: a horse for each of them standing, the one she picked first, and then her, for that one again
function ikScrollPlan(F, a) {
  const m = a.move, [H, R] = a.blows.map(b => b.def), row = foeRow(F, F.living('hero'), a), M = a.actor.mem;
  a.blows = row.map((u, i) => ikBlow(H, i, a.t0 + m.herdAt + i * m.herdGap, u));
  a.blows.push(ikBlow(R, row.length, a.blows[row.length - 1].L + m.riderGap, row[0]));
  a.target = row[0]; M.scrolled = M.red = true; M.paperAt = a.t0 + m.kickAt; a.stampT = a.blows[row.length].L + m.stampAfter;
}
// The Carp's blows: one through each of them standing (the one it picked first), each leaving ink like any painted hit
// (step 7: it left a stroke on the last one only, and the ink seldom built up to anything)
function ikCarpPlan(F, a) {
  const m = a.move, D = a.blows[0].def, row = foeRow(F, F.living('hero'), a);
  a.blows = row.map((u, i) => ikBlow(Object.assign({}, D, { ink: 1 }), i, a.t0 + m.carpAt + i * m.carpGap, u));
  a.target = row[0]; ikRedPlan(F, a);
}
// (2026-12-15) A blow's sfx is played `wind` before it lands. Her claws, bite, peck, slap, hooves and splats are the sounds of the
// hit itself, so they have wind 0 and ring on the contact frame; each move's warning sound is in its effects (a leap, a dive, a swish).
Object.assign(MOVES, {
  ikBroad: {
    name: 'Broad Stroke', who: 'inkmaster', prep: ikRedPlan, reach: 42, delay: 1.1,
    lead: [[0.36, 'bsTip', 0.32], [0.54, 'bsSet', 0.18, 'out'], [0.84, 'bsRun1', 0.3, 'in'], [1.36, 'bsRun2', 0.52, 'lin'], [1.52, 'bsPlant', 0.16, 'out'], [1.78, 'bsCoil', 0.24]],
    blows: [
      { at: 1.96, input: 'guard', wt: 9, str: 1.7, ink: 1, wind: -0.2, sfx: 'ikSwing', body: true,
        keys: [[-0.07, 'bsLow', 0.1, 'in'], [0, 'bsHit', 0.07, 'lin'], [0.08, 'bsUp', 0.08, 'lin'], [0.22, 'bsTop', 0.14, 'out']] },
    ],
    // (held up there a moment as the ink comes down, a flick, the brush over her shoulder; she turns her back on them and walks home)
    tail: [[0.55, 'bsTop2', 0.3], [0.82, 'bsRest', 0.27], [0.96, 'bsTurn0', 0.14, 'in'], [0.99, 'bsTurn1', 0.03], [1.12, 'bsWalk0', 0.13, 'out'], [1.92, 'bsWalk1', 0.8], [2.06, 'bsHome0', 0.14], [2.09, 'bsHome1', 0.03], [2.4, 'home', 0.31, 'out']], end: 2.2,
  },
  ikTiger: {
    name: 'Tiger', who: 'inkmaster', prep: ikRedPlan, ranged: true, reach: 0, delay: 1.15, stay: true,
    lead: [[0.34, 'ptSet', 0.3], [0.46, 'ptOn', 0.12], [0.9, 'ptOn2', 0.4], [1.2, 'ptOn', 0.2], [1.5, 'tgBack', 0.22, 'out'], [1.76, 'tgBack', 0.1], [1.9, 'tgGo', 0.1, 'in'], [2.1, 'tgGoF', 0.18, 'out']],
    blows: [
      { at: 2.74, input: 'guard', wt: 6, str: 0.8, wind: 0, sfx: 'ikClaws', body: true, keys: [[0, 'tgGoF', 0.1]] },
      { at: 3.28, input: 'guard', wt: 9, str: 1.15, ink: 1, wind: 0, sfx: 'ikBite', body: true, keys: [[0, 'tgGoF', 0.1]] },
    ],
    tail: [[0.3, 'tgGoF', 0.1], [0.75, 'home', 0.42, 'out']], end: 0.95,
  },
  ikCrane: {
    name: 'Crane', who: 'inkmaster', prep: ikRedPlan, ranged: true, reach: 0, delay: 1.15, stay: true,
    lead: [[0.4, 'crLow', 0.38], [0.48, 'crLow', 0.06], [0.74, 'crTop', 0.25, 'out'], [0.92, 'crTop', 0.1], [1.3, 'crSee', 0.34]],
    blows: [{ at: 2.92, input: 'guard', wt: 13, str: 2.0, ink: 1, wind: 0, sfx: 'ikPeck', body: true, keys: [[0, 'crSee', 0.1]] }],
    tail: [[0.4, 'crSee', 0.1], [0.85, 'home', 0.42, 'out']], end: 1.05,
  },
  ikCarp: {
    name: 'Carp', who: 'inkmaster', ranged: true, reach: 0, delay: 1.25, stay: true, plan: ikCarpPlan, carpAt: 2.5, carpGap: 0.92,
    lead: [[0.44, 'cpPour', 0.42], [0.72, 'cpPour', 0.1], [0.86, 'cpStir', 0.14], [1.34, 'cpStir', 0.1], [1.7, 'cpHush', 0.34, 'out']],
    blows: [{ at: 2.5, input: 'guard', wt: 7, str: 1.0, wind: 0, sfx: 'ikSplat', body: true, keys: [[0, 'cpHush', 0.1]] }],
    tail: [[0.4, 'cpHush', 0.1], [0.85, 'home', 0.42, 'out']], end: 1.1,
  },
  ikRain: {
    name: 'Ink Rain', who: 'inkmaster', ranged: true, reach: 0, delay: 1.05, stay: true,
    lead: [[0.4, 'rnUp', 0.38], [0.9, 'rnUp2', 0.4], [1.56, 'rnUp', 0.5], [1.74, 'rnBack', 0.14, 'out'], [1.94, 'rnBack', 0.1]],
    blows: [{ at: 2.2, input: 'guard', wt: 7, str: 1.1, wind: 0, sfx: 'ikSplat', body: true, inflict: { id: 'blind', n: 2 }, keys: [[-0.15, 'rnSnap', 0.1, 'in'], [0, 'rnSnap', 0.05], [0.14, 'rnSnapF', 0.14, 'out']] }],
    tail: [[0.4, 'rnSnapF', 0.2], [0.85, 'home', 0.42, 'out']], end: 1.0,
  },
  ikCoat: {
    name: 'Second Coat', who: 'inkmaster', reach: 50, delay: 1.5, prep: ikCoatPlan, aimAt: (F, u) => { const L = F.living('hero').filter(h => ikBlack(h).length); return L.sort((a, b) => b.ink.length - a.ink.length || a.id - b.id)[0] || null; },
    lead: [[0.34, 'ctLook', 0.32], [0.5, 'ctWalk0', 0.14], [1.86, 'ctWalk1', 1.36, 'lin'], [2.02, 'ctStand', 0.16], [2.26, 'ctNear', 0.22], [2.8, 'ctNear', 0.1], [3.06, 'ctBack', 0.22, 'out']],
    blows: [{ at: 3.28, input: 'guard', wt: 8, str: 1.2, coat: true, wind: 0, sfx: 'ikSlap', body: true, keys: [[0, 'ctSlap', 0.1, 'in'], [0.1, 'ctSlapF', 0.1, 'out']] }],
    // (she leans back to see how it came out, nods, and walks home)
    tail: [[0.62, 'ctSee', 0.3], [1.0, 'ctSee', 0.1], [1.14, 'bsTurn0', 0.14, 'in'], [1.17, 'bsTurn1', 0.03], [1.3, 'ctHome0', 0.13, 'out'], [2.4, 'ctHome1', 1.1, 'lin'], [2.54, 'bsHome0', 0.14], [2.57, 'bsHome1', 0.03], [2.88, 'home', 0.31, 'out']], end: 2.7,
  },
  ikScroll: {
    name: 'The Long Scroll', who: 'inkmaster', ranged: true, reach: 0, delay: 1.5, stay: true, banner: true, scroll: true, plan: ikScrollPlan,
    // (seconds: the scroll kicked; her run, from and to; the first horse on someone, then each after; her own after the last;
    // the block stamped after that, and the first stroke going off)
    kickAt: 2.14, runAt: [3.0, 4.35], herdAt: 5.7, herdGap: 0.64, riderGap: 1.12, stampAfter: 2.0, sealAfter: 2.6,
    lead: [[0.3, 'slHip', 0.28], [0.56, 'slPot', 0.22, 'out'], [0.8, 'slDip', 0.2], [0.94, 'slDip2', 0.12], [1.06, 'slDip', 0.1], [1.26, 'slRed', 0.2, 'out'], [1.44, 'slRed', 0.1], [1.66, 'slBack', 0.2], [1.82, 'slDrop', 0.14, 'in'],
      [2.0, 'slKickB', 0.16, 'out'], [2.14, 'slKick', 0.1, 'in'], [2.28, 'slKickF', 0.14, 'out'], [2.62, 'slSee', 0.26], [2.8, 'slSet', 0.18], [3.0, 'slSet2', 0.18], [3.16, 'slRun', 0.16, 'in'], [4.35, 'slRun2', 1.1, 'lin'], [4.6, 'rdRide', 0.1]],
    blows: [
      { at: 5.7, input: 'guard', wt: 7, str: 1.0, wind: 0, sfx: 'ikHoof', body: true, keys: [[0, 'rdRide', 0.1]] },
      { at: 7.5, input: 'guard', wt: 12, str: 1.6, ink: 1, red: true, rider: true, wind: -0.21, sfx: 'ikSwing', body: true,
        keys: [[-0.3, 'rdBack', 0.24, 'out'], [-0.12, 'rdBack2', 0.12], [0, 'rdHit', 0.12, 'in'], [0.1, 'rdHitF', 0.1, 'out'], [0.34, 'rdUp', 0.22], [0.8, 'rdRide2', 0.24], [1.0, 'rdRear', 0.2], [1.14, 'rdOff', 0.12, 'out'], [1.34, 'rdLand', 0.14, 'in'], [1.46, 'bsTurn0R', 0.12], [1.49, 'bsTurn1R', 0.03], [1.76, 'sgWindR', 0.24, 'out'], [1.9, 'sgWindR', 0.1], [2.0, 'sgStampR', 0.09, 'in'], [2.16, 'sgStampFR', 0.16, 'out']] },
    ],
    tail: [[2.6, 'sgStampFR', 0.2], [2.9, 'sgHangR', 0.3], [3.05, 'sgHang2R', 0.12], [3.45, 'homeR', 0.36, 'out']], end: 3.4,
    // (with strokes up, the Seal after it: what each of its blows and its end look like)
    sealKeys: [[-0.14, 'sgPullR', 0.18], [0, 'sgStampR', 0.06, 'in'], [0.18, 'sgStampFR', 0.16, 'out']], sealTail: [[0.5, 'sgStampFR', 0.2], [0.8, 'sgHangR', 0.3], [0.95, 'sgHang2R', 0.12], [1.35, 'homeR', 0.36, 'out']],
  },
  ikSign: {
    name: 'The Seal', who: 'inkmaster', ranged: true, reach: 0, delay: 1.2, stay: true, banner: true, seal: true, sealAt: 2.7, sealGap: [0.5, 0.8], plan: inkSealPlan,
    lead: [[0.45, 'sgHigh', 0.4, 'out'], [0.85, 'sgLook', 0.28], [1.1, 'sgLook', 0.1], [1.3, 'sgTrue', 0.2], [1.5, 'sgTrue', 0.1], [1.78, 'sgWind', 0.26, 'out'], [1.9, 'sgWind', 0.1], [2.0, 'sgStamp', 0.09, 'in'], [2.16, 'sgStampF', 0.16, 'out']],
    // (each stroke is set off by another push of the block on the air)
    blows: [{ at: 2.7, input: 'guard', wt: 8, str: 1.8, body: true, seal: 1, sfx: 'ikHiss', wind: -0.34, keys: [[-0.14, 'sgPull', 0.18], [0, 'sgStamp', 0.06, 'in'], [0.18, 'sgStampF', 0.16, 'out']] }],
    tail: [[0.5, 'sgStampF', 0.2], [0.8, 'sgHang', 0.3], [0.95, 'sgHang2', 0.12], [1.35, 'home', 0.36, 'out']], end: 1.2,
  },
  ikBlank: {
    name: 'Nothing Wet', who: 'inkmaster', ranged: true, reach: 0, delay: 0.5, stay: true, blows: [],
    lead: [[0.45, 'sgHigh', 0.4, 'out'], [0.8, 'sgWind', 0.24, 'out'], [0.98, 'sgLook2', 0.16], [1.3, 'sgLook2', 0.2], [1.5, 'sgLook3', 0.18], [1.85, 'sgLook3', 0.2], [2.15, 'sgHang', 0.28], [2.3, 'sgHang2', 0.12], [2.65, 'home', 0.33, 'out']],
    tail: [], end: 2.7,
  },
});

// What she does: never the same move twice running (once she has more than one). The seal comes off her hip at the end of a
// move when the party carries four strokes or more, or three of her moves have gone by without it, if there is any ink at all.
// The Carp, which goes for everyone, comes up a little less.
// From half health the Long Scroll comes first, once (a block already out is stamped before it); then Second Coat joins in
// whenever someone has a black stroke by them, and painted moves may be red.
const IK_REDS = ['ikBroad', 'ikTiger', 'ikCrane', 'ikCarp'], IK_RED_ODDS = 0.65;
const IK_PAINTED = ['ikBroad', 'ikTiger', 'ikCrane', 'ikCarp', 'ikRain'], IK_ODDS = { ikCarp: 0.7, ikRain: 0.7, ikCoat: 5 }, IK_SEAL_MANY = 4, IK_SEAL_EVERY = 3;
const ikPhaseMove = (F, u) => u.stance !== 'ikSealUp' && !u.mem.scrolled && u.hp <= u.hpMax * 0.5 ? 'ikScroll' : null;
function ikAi(F, u) {
  const M = u.mem;
  if (u.stance === 'ikSealUp') return inkCount(F) ? 'ikSign' : 'ikBlank';
  const phase = ikPhaseMove(F, u);
  if (phase) { M.last = phase; M.redNow = true; return phase; }
  const L = (M.red && F.living('hero').some(h => ikBlack(h).length) ? IK_PAINTED.concat('ikCoat') : IK_PAINTED).filter(id => id !== M.last); let r = F.rng() * L.reduce((n, id) => n + (IK_ODDS[id] || 1), 0);
  M.last = L.find(id => (r -= IK_ODDS[id] || 1) < 0) || L[0];
  M.redNow = !!M.red && !M.redNow && IK_REDS.includes(M.last) && F.rng() < IK_RED_ODDS;
  return M.last;
}
KITS.inkmaster = { name: 'The Ink Master', art: 'inkmaster', bossy: true, ink: true,
  // (step 7, at level 6 with hero, mage and duelist, no gear or boons: 40% timing wins about 1 in 20, 60% about 6 in 10, 80% always.
  // node tools/area1bal.js 60 ink)
  hp: 14500, stats: { str: 33, mag: 19, def: 18, res: 18, spd: 57, eva: 0 }, stagger: 50,
  weak: [], resist: [], moves: ['ikBroad', 'ikTiger', 'ikCrane', 'ikCarp', 'ikRain', 'ikSign', 'ikBlank', 'ikScroll', 'ikCoat'], ai: ikAi, phaseMove: ikPhaseMove,
  actEnd(F, u, a) {
    const M = u.mem;
    if (a.move.seal || a.id === 'ikBlank' || a.id === 'ikScroll') { u.stance = null; M.since = 0; return; }
    M.since = (M.since || 0) + 1; const n = inkCount(F);
    if (n && (n >= IK_SEAL_MANY || M.since >= IK_SEAL_EVERY)) { u.stance = 'ikSealUp'; fightEmit(F, 'inkSealUp', { unit: u }); }
  } };
FIGHTS.inkmaster = { name: 'The Ink Master', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'inkmaster', x: 452, y: FIGHT_Y }] };
FIGHTS.inkmasterAct = withParty(FIGHTS.inkmaster, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);

// (js/main.js unitStatuses) the count of strokes by a fighter, and her block out and wet
function ikStatuses(F, u, add) {
  if (u.ink && u.ink.length) { const n = ikBlack(u).length; if (n) add('ink', n); if (u.ink.length > n) add('inkRed', u.ink.length - n); }
  if (u.side === 'enemy' && u.stance === 'ikSealUp' && !u.broken) add('ikSeal');
}
