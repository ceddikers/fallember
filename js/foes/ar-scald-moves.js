'use strict';
// SCALD, LOCKED IN ICE (Glass, round 2): moves, rule and mind (data and engine only). Body: ar-scald.js, what she does with her plates on: ar-scald-fx.js, the ice off and after it: ar-scald-up.js, EVERYTHING STOPS, her arrival and her fall: ar-scald-big.js, tells, shapes and sounds: ar-scald-hooks.js, portrait: ar-scald-face.js. The place: js/fields-arena-ember.js. Names start with scl, the painter's with scm.
//
// THE RULE: WHAT SHE THROWS BURNS, THEN IT FREEZES WITH AN EMBER IN IT. The light in the ice always climbs at the same speed (SCL_V). When it gets to the end of the ice, it goes off. So small ice is quick and big ice is late, and SCL_CRACK before it goes it cracks.
//  - Block one clean and the ember flies back into her, and one of her eight plates melts off (sclHome). With none left she's open, and on her next turn she shuts herself in again (sclShut). A dodge is just as safe, but it melts nothing.
//  - In the second half the plates are gone for good. Eight clean blocks in total open her, counted the same way, and then it starts over.
//
//   sclThrow   Thrown Fire       a wave over all three of you, frozen in three tongues
//   sclBreath  Held Breath       a line along the floor, frozen to a spear. The ember runs along it
//   sclFlint   Flint Steps       she runs past dragging the sword, and cuts. Then her trail goes off
//   sclCandle  Candles           small ones round your feet, all the same size: they go off the way they came up
//   sclShut    Shut Again        the ice closes over her. Eight plates again
//   sclHalf    THE ICE COMES OFF the half
//   sclBoil    Boiling Over      two cuts that stay in the air
//   sclComet   Comet             out of the picture and down on one of you, and her tail's still up there
//   sclFive    Five Pieces       the sword, over her knee
//   sclHand    Cold Hand         she takes one of you by the arm
//   sclStop    EVERYTHING STOPS  the big move
//
// a.sf.st says what the pictures need to know: { id, T: when each hit lands, who, p: which part of the fight, I: the pieces of ice: { b which hit, who, f when it freezes, T when it goes off, L how long it is (the light's way through it), k how many of that one's pieces came before it, s a number of its own } }. Its clock is the attack's own (arS)
// u.sclN: how many more clean blocks until she's open. u.sclP: 0 in her plates, 1 out of them, 2 with her sword gone
const SCL_V = 44, SCL_RUN = 160, SCL_CRACK = 0.5, SCL_HOME = 0.36, SCL_X = 452, SCL_N = 8;
const SCL_BT = {
  sclThrow: [[1.8, 2.35, 2.9], [1.8, 2.65, 3.1], [2.2, 2.65, 3.45]], sclBreath: [[2.0, 0], [2.6, 1], [2.3, 0.5]], sclFlint: [[1.2, 2.1, 2.7], [1.2, 2.4, 2.85], [1.2, 2.1, 3.0]], sclCandle: [[1.5, 1.95, 2.4, 2.85], [1.5, 1.95, 2.4, 3.15], [1.5, 2.25, 2.7, 3.15]],
  sclBoil: [[1.1, 1.6, 2.5, 3.1], [1.1, 1.6, 2.4, 3.25], [1.1, 1.6, 2.65, 3.1]], sclComet: [[1.9, 2.9, 3.35, 3.8], [1.9, 2.9, 3.35, 4.1], [1.9, 2.9, 3.65, 4.1]], sclFive: [[1.6, 2.05, 2.5, 3.1, 3.55], [1.6, 2.2, 2.65, 3.1, 3.85], [1.6, 2.05, 2.65, 3.1, 3.7]], sclHand: [1.9, 2.4, 2.15],
};
// when a thing freezes, in each of them (seconds into the attack; from the cut for Boiling Over; before it goes off for a candle). SCL_STEP: how far back she goes for a long spear
const SCL_FZ = { throw: 0.75, flint: 1.35, candle: 0.9, boil: 0.15, comet: 2.0, five: 0.7, hand: 0.9 }, SCL_STEP = 60;
// THE ICE COMES OFF. light: it's too hot under there, off: when each sheet comes loose, burn: her hair's on fire, eye: the feather's eye opens and the sky freezes, end
const SCL_HALF = { bend: 0.4, light: 0.9, off: [1.5, 1.85, 2.2, 2.6], burn: 3.0, eye: 3.7, end: 5.8 };
const SCL_SHUT = { from: 0.45, shut: 1.7, end: 2.5 };
// EVERYTHING STOPS. in: all the fire there is runs into her hand, hand: she shuts it, over: the whole screen's frozen. T: seven cracks, each SCL_LINE from the ember to one of you. show: the light goes to the edge once and back, to be looked at; dark; go: it starts again. last: it's there (as long after go as edge is after show). end: from the last hit
const SCL_LINE = 1.2, SCL_ULT = { hand: 3.4, over: 3.9, T: [5.6, 6.2, 6.8, 7.9, 8.35, 9.2, 10.1], show: 10.35, edge: 11.65, back: 12.05, go: 12.3, last: 13.6, end: 4 };
const sclIs = u => !!u && u.kind === 'arScald', sclOf = F => F && F.units.find(sclIs), sclLeft = u => u.sclN ?? SCL_N;
// how hard: one for the whole turn, each of two or three, each of a quick row, the comet itself, the small ones of the big move, its last
const SCL_STR = { one: 1.36, few: 1.15, row: 0.95, comet: 1.32, up: 0.9, last: 1.42 };
// ---------------------------------------------------------------- the plans
const sclSet = (F, a, L, st) => { L = L.filter(Boolean); const u = a.actor; sfkSet(F, a, [[0.4, 'idle', 0.3]], L, { P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, st: Object.assign({ T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), p: u.sclP || 0, I: [], n0: sclLeft(u) }, st) }); };
const sclB = (a, T, who, i, o) => sfkB(a, T, who, Object.assign({ wt: 10, str: SCL_STR.few, ranged: true, el: 'fire', sclI: i }, o));
// the pieces: hit b on who, frozen at f, off at T. (the same one twice: they stand on different sides of them)
const sclIce = (F, L) => { const n = new Map(); return L.map(([b, who, f, T, L0]) => { const k = n.get(who) || 0; n.set(who, k + 1); return { b, who, f, T, L: L0 ?? SCL_V * (T - f), k, s: 1 + Math.floor(F.rng() * 90) }; }); };
function sclThrowPlan(F, a) { const T = jgBeat(F, a, SCL_BT.sclThrow), W = jgWho(F, a, 3), f = SCL_FZ.throw; sclSet(F, a, T.map((t, i) => sclB(a, t, W[i], i, { big: i > 1 })), { id: 'throw', I: sclIce(F, T.map((t, i) => [i, W[i], f, t])) }); }
function sclBreathPlan(F, a) { const [T, st] = jgBeat(F, a, SCL_BT.sclBreath), g = sfkOne(a), x = a.actor.x + SCL_STEP * st, d = Math.max(60, x - 26 - g.x), f = T - d / SCL_RUN; sclSet(F, a, [sclB(a, T, g, 0, { wt: 15, str: SCL_STR.one, big: true })], { id: 'breath', g, x, f, step: st, I: sclIce(F, [[0, g, f, T, d]]) }); }
function sclFlintPlan(F, a) { const T = jgBeat(F, a, SCL_BT.sclFlint), W = jgWho(F, a, 3), f = SCL_FZ.flint; sclSet(F, a, T.map((t, i) => sclB(a, t, W[i], i, { big: i > 1, el: i ? 'fire' : 'frost', sclCut: !i })), { id: 'flint', g: W[0], I: sclIce(F, [1, 2].map(i => [i, W[i], f, T[i]])) }); }
function sclCandlePlan(F, a) { const T = jgBeat(F, a, SCL_BT.sclCandle), W = jgWho(F, a, 4); sclSet(F, a, T.map((t, i) => sclB(a, t, W[i], i, { wt: 8, str: SCL_STR.row, big: i > 2 })), { id: 'candle', I: sclIce(F, T.map((t, i) => [i, W[i], t - SCL_FZ.candle, t])) }); }
function sclBoilPlan(F, a) {
  const T = jgBeat(F, a, SCL_BT.sclBoil), W = jgWho(F, a, 2), sw = F.rng() < 0.4 && W[0] !== W[1], O = sw ? [1, 0] : [0, 1];          // (which of the two that hang there goes first)
  sclSet(F, a, T.map((t, i) => sclB(a, t, i < 2 ? W[i] : W[O[i - 2]], i, { wt: i < 2 ? 10 : 9, str: SCL_STR.row * (i < 2 ? 1.02 : 1), big: i > 2, sclCut: i < 2 })), { id: 'boil', O, I: sclIce(F, [0, 1].map(i => { const n = 2 + O.indexOf(i), f = T[i] + SCL_FZ.boil; return [n, W[i], f, T[n]]; })) });
}
function sclCometPlan(F, a) { const T = jgBeat(F, a, SCL_BT.sclComet), g = sfkOne(a), W = [g].concat(jgWho(F, a, 4).slice(1)), f = SCL_FZ.comet; sclSet(F, a, T.map((t, i) => sclB(a, t, W[i], i, i ? { wt: 8, str: SCL_STR.row, big: i > 2 } : { wt: 15, str: SCL_STR.comet, big: true, sclCut: true })), { id: 'comet', g, I: sclIce(F, [1, 2, 3].map(i => [i, W[i], f, T[i]])) }); }
function sclFivePlan(F, a) { const T = jgBeat(F, a, SCL_BT.sclFive), W = jgWho(F, a, 5), f = SCL_FZ.five; sclSet(F, a, T.map((t, i) => sclB(a, t, W[i], i, { wt: 8, str: SCL_STR.row * 0.97, big: i > 3 })), { id: 'five', I: sclIce(F, T.map((t, i) => [i, W[i], f, t])) }); }
function sclHandPlan(F, a) { const T = jgBeat(F, a, SCL_BT.sclHand), g = sfkOne(a), f = SCL_FZ.hand; sclSet(F, a, [sclB(a, T, g, 0, { wt: 15, str: SCL_STR.one, big: true })], { id: 'hand', g, I: sclIce(F, [[0, g, f, T]]) }); }
function sclStopPlan(F, a) {
  const U = SCL_ULT, W = jgWho(F, a, U.T.length); a.actor.sclN = Math.max(1, sclLeft(a.actor));
  sclSet(F, a, U.T.map((t, i) => sclB(a, t, W[i], i, { wt: 8, str: SCL_STR.up })).concat(rfeAll(F, a, U.last, { wt: 18, str: SCL_STR.last, el: 'fire', sclI: 7, sclA: true })), { id: 'stop', I: sclIce(F, U.T.map((t, i) => [i, W[i], t - SCL_LINE, t, 0])) });
}
const sclM = (name, plan, o) => Object.assign({ name, who: 'arScald', ranged: true, delay: 0.9, camTall: 270, holdPc: true, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.5 }, o);
const sclBare = (name, end, id) => ({ name, who: 'arScald', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { const u = a.actor; a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, st: { id, T: [], who: [], I: [], p: u.sclP || 0, n0: sclLeft(u) } }; }, lead: [], blows: [], tail: [], end });
// ---------------------------------------------------------------- one that's been blocked clean: the ember flies back into her, and one plate's gone
function sclMelt(F, u) { if (sclLeft(u) <= 0) return; u.sclN = sclLeft(u) - 1; fightEmit(F, 'sclMelt', { unit: u, n: u.sclN, p: u.sclP || 0 }); }
function sclHome(F, u, a, b) {
  const h = b.tgt || a.target, D = b.def; if (!h || D.sclI == null) return; const all = !!D.sclA; if (all) { const L = a.blows.filter(q => q.def.sclA); if (a.sclSent || L.some(q => !q.grade) || !L.every(arBlock)) return; a.sclSent = true; }
  fightEmit(F, 'sclBack', { unit: u, i: D.sclI, at: b.L, d: SCL_HOME, from: h, id: a.id, all, cut: !!D.sclCut });
  se5Due(F, F.t + SCL_HOME, () => { if (u.down || F.over) return; const dmg = Math.max(1, Math.round(fightDamage(h, u, { str: all ? 1.2 : 0.5, wt: 6 }, { kind: 'attack' }, 1, F.K))), hp0 = u.hp; fightHurt(F, u, dmg); F.stats.dealt += Math.max(0, hp0 - u.hp); fightEmit(F, 'sclBurn', { unit: u, dmg, from: h, all }); sclMelt(F, u); arFell(F, u); });
}
function sclPlace(F, u, p, quick) { if ((u.sclP || 0) === p) return; u.sclP = p; fightEmit(F, 'sclPlace', { unit: u, p, quick: !!quick }); }
// ---------------------------------------------------------------- her mind: the rule first, by itself
function sclNext(F, u) {
  const m = u.mem, p = u.sclP || 0;
  if (!p) { if (sclLeft(u) <= 0) return sfkSay(u, 'sclShut'); m.scN = (m.scN || 0) + 1; if (m.scN < 4) return sfkSay(u, ['sclThrow', 'sclBreath', 'sclCandle'][m.scN - 1]); return sfkPick(F, u, [['sclThrow', 3], ['sclFlint', 3], ['sclBreath', 2.4], ['sclCandle', 2.6]]); }
  if (p === 1) { if (!m.scUp) { m.scUp = true; return sfkSay(u, 'sclBoil'); } return sfkPick(F, u, [['sclBoil', 3], ['sclComet', 2.8], ['sclFive', 2.7], ['sclHand', 2.4]]); }
  return sfkPick(F, u, [['sclBoil', 2.4], ['sclComet', 2.4], ['sclHand', 2.2], ['sclThrow', 2.2], ['sclFlint', 2], ['sclCandle', 1.8], ['sclBreath', 1.8]]);
}
{
  const load = () => {
    Object.assign(MOVES, {
      sclThrow: sclM('Thrown Fire', sclThrowPlan, RFE_ROW), sclBreath: sclM('Held Breath', sclBreathPlan, { end: 1.4 }), sclFlint: sclM('Flint Steps', sclFlintPlan, Object.assign({}, RFE_ROW, { end: 1.7 })), sclCandle: sclM('Candles', sclCandlePlan, RFE_ROW), sclShut: sclBare('Shut Again', SCL_SHUT.end, 'shut'),
      sclHalf: sclBare('THE ICE COMES OFF', SCL_HALF.end, 'half'), sclBoil: sclM('Boiling Over', sclBoilPlan, RFE_ROW), sclComet: sclM('Comet', sclCometPlan, Object.assign({}, RFE_ROW, { end: 1.7 })), sclFive: sclM('Five Pieces', sclFivePlan, Object.assign({}, RFE_ROW, { end: 1.9 })), sclHand: sclM('Cold Hand', sclHandPlan, { end: 1.7 }),
      sclStop: sclM('EVERYTHING STOPS', sclStopPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: SCL_ULT.end })),
    });
    const ALL = ['sclThrow', 'sclBreath', 'sclFlint', 'sclCandle', 'sclBoil', 'sclComet', 'sclFive', 'sclHand', 'sclStop'];
    arEnemy('arScald', {
      name: 'Scald, Locked in Ice', hp: 76000, str: 132, spd: 42, def: 26, res: 26, stagger: 92, weak: ['storm'], resist: ['fire', 'frost'], x: SCL_X, half: 'sclHalf', big: 'sclStop', bigAt: 0.2, late: ['sclBoil', 'sclComet', 'sclFive', 'sclHand', 'sclStop'],
      moves: ALL, drill: ALL, say: 'What she throws freezes with a light in it. The light always climbs at the same speed, and the ice goes off when it reaches the top. Each clean block melts one of her eight plates. With none left she is Open.',
      ai: sclNext, set: (F, u) => { u.mem.scN = 3; u.mem.scUp = true; }, setHalf: (F, u, quick) => { if (quick) { u.sclN = SCL_N; sclPlace(F, u, 1, true); } },
      hit: (F, u, a, b) => { if (arBlock(b)) sclHome(F, u, a, b); },
      end: (F, u, a) => {
        if (!/^scl/.test(a.id)) return; if (a.id === 'sclShut') { u.sclN = SCL_N; fightEmit(F, 'sclIced', { unit: u }); return; } if (a.id === 'sclHalf') { u.sclN = SCL_N; sclPlace(F, u, 1); return; } if (a.id === 'sclStop') sclPlace(F, u, 2);
        if (sclLeft(u) <= 0 && !u.broken) arOpen(F, u, 'melt'); if ((u.sclP || 0) && sclLeft(u) <= 0) u.sclAgain = true;
      },
      // (out of her plates it starts over as soon as her next turn does)
      start: (F, u) => { if (u.sclAgain) { u.sclAgain = false; u.sclN = SCL_N; } },
      stat: (F, u, add) => { const n = sclLeft(u); if (n > 0) add('sclIce', n); },
      floor: (F, u) => { const a = F.act; return a && a.actor === u && a.id === 'sclStop' && !a.done ? 1 : null; },
      // auto-battle: two blocks before she's open, an ultimate waits for it
      auto: (F, u, id, m, t) => { const f = u ? Math.max(0, t.hp - arFloor(F, t)) / t.hpMax : 1; return m && m.ult ? (f < 0.05 ? -30 : 0) + (!t.arOpen && sclLeft(t) <= 2 ? -14 : 0) : 0; },
      kit: { pickY: 44, bossy: true },
    });
    const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = sclOf(F); if (u) { u.sclP = 0; u.sclN = SCL_N; u.sclAgain = false; } return F; };
    KITS.arScald.arCard = 'low';
    arFights('arScald', 'arember');
    sfkGloss([{ id: 'sclIce', name: 'Clean Blocks Left', icon: 'sclIce', short: 'Clean blocks needed until she is Open. A dodge does not count.', full: 'What she throws freezes with an ember in it. Blocking it clean sends the ember back into her and melts one of her eight plates. With none left she is Open, and on her next turn the ice closes over her again. In the second half the plates are gone, but it still takes eight clean blocks to make her Open.' }]);
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
