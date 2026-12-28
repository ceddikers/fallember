'use strict';
// TERMINUS, ON THE LAST TRAIN (Iron, round 1): moves, rule and mind (data and engine only). Body: ar-terminus.js, trains, rails and what they do: ar-terminus-fx.js, tells, shapes and sounds: ar-terminus-hooks.js, pictures: ar-terminus-art.js. The place: js/fields-arena-rail.js. Names start with tml.
//
// THE RULE: COUNT THE CARS. They go past one at a time, a clack for each, TML_C apart, and the hit is on the last one. The last car has a red lamp on its tail.
//  - How long the next trains are can be seen before they come: they're standing on the far track, by the clock, all through your own turn (u.tmlQ).
//  - A whole attack clean punches his ticket (u.tmlT, icon tmlTick). Three holes and it's no good any more: the train leaves without him, and he's open.
//
//   tmlPass    Runs You Past       he's on the roof of the last car, and he cuts as it goes by
//   tmlEvery   Every Stop          three short trains, one right after the other
//   tmlWalk    On the Sleepers     no train: he comes himself, and he takes one sleeper for every clack. Two more, and he hits you again
//   tmlTwo     Two Tracks          one train behind you and one over it, and one's longer
//   tmlOff     Off the Rails       the last car jumps the track, at all of you
//   tmlHalf    THE ENGINE COMES IN the half
//   tmlRound   Round and Round     a loop over your heads, and every time round it leaves its last car's hook in somebody: four cars, three, two
//   tmlFast    Express             the same, nearly twice as fast
//   tmlLoose   Uncoupled           he cuts the train in two. The back half rolls on slower, so count that one slower
//   tmlLast    LAST STOP           the big move
//
// a.sf.st: { id, N: [how many cars in each train], C: how far apart, F: when the first car of each train is there, T, who }
// u.axP: 0 he's on the floor, 1 on the engine, 2 the engine's gone
const TML_C = 0.34, TML_CF = 0.2, TML_CS = 0.5, TML_X = 452, TML_GAP = 0.38;
const TML_F0 = { tmlPass: 1.25, tmlEvery: 1.15, tmlWalk: 0.8, tmlTwo: 1.25, tmlOff: 1.2, tmlRound: 1.35, tmlFast: 1.3, tmlLoose: 1.2 };
const TML_BT = {
  tmlPass: [[3], [5], [4], [6]], tmlEvery: [[2, 1, 3], [1, 3, 2], [3, 1, 2], [2, 3, 1]], tmlWalk: [[3], [5], [4]], tmlTwo: [[2, 4], [3, 5], [2, 5]], tmlOff: [[4], [6], [5]],
  tmlRound: [[4, 3, 2], [5, 4, 3]], tmlFast: [[6], [8], [5]], tmlLoose: [[2, 2], [3, 2], [2, 3], [3, 3]],
};
// THE ENGINE COMES IN. dark: all the windows go out, lamp: its light's on you, brake, stop, hop: he's on his way up onto it, end
const TML_HALF = { dark: 0.5, lamp: 1.1, brake: 2.0, stop: 3.3, hop: 3.7, up: 4.35, end: 6.0 };
// LAST STOP. tick: the last minute goes, go: the engine leaves with him on it, ring: the rails are a loop over your heads. T: six trains (N cars each), strike: it strikes twelve, one every st, out: the engine's in the face of the clock, last: it's here, end: from there on
const TML_ULT = { tick: 0.7, go: 1.2, ring: 2.5, N: [4, 3, 2, 4, 1, 3], T: [5.6, 7.0, 8.06, 9.8, 10.52, 11.92], strike: 12.5, st: 0.165, out: 14.1, last: 16.0, end: 4.6 };
const tmlIs = u => !!u && u.kind === 'arTerminus', tmlOf = F => F && F.units.find(tmlIs);
// (what the next one's going to be is settled a turn ahead, so its trains can stand there and be counted)
const tmlN = (F, u, id) => { const q = u.tmlQ; if (F.jgBeat == null && q && q.id === id) return q.N; return axmWay(F, u, id, TML_BT[id]); };
const tmlHit = (f, n, c = TML_C) => f + (n - 1) * c;
// ---------------------------------------------------------------- the plans
function tmlPassPlan(F, a, u) { const N = tmlN(F, u, 'tmlPass'), f = TML_F0.tmlPass, g = sfkOne(a); axmSet(F, a, [axmB(a, tmlHit(f, N[0]), g, 0, { wt: 16, str: AXM_STR.one, big: true })], { id: 'pass', N, C: TML_C, F: [f], g }); }
function tmlEveryPlan(F, a, u) { const N = tmlN(F, u, 'tmlEvery'), W = axmWho(F, a, 3), L = [], T = []; let f = TML_F0.tmlEvery; for (const n of N) { L.push(f); T.push(tmlHit(f, n)); f = tmlHit(f, n) + 2 * TML_C; } axmSet(F, a, T.map((t, i) => axmB(a, t, W[i], i, { big: i > 1 })), { id: 'every', N, C: TML_C, F: L }); }
function tmlWalkPlan(F, a, u) { const N = tmlN(F, u, 'tmlWalk'), f = TML_F0.tmlWalk, g = sfkOne(a), t = tmlHit(f, N[0]); axmSet(F, a, [axmB(a, t, g, 0, { wt: 14 }), axmB(a, t + 2 * TML_C, g, 1, { wt: 14, big: true })], { id: 'walk', N: [N[0], 2], C: TML_C, F: [f, t + TML_C], g }); }
function tmlTwoPlan(F, a, u) { const N = tmlN(F, u, 'tmlTwo'), f = TML_F0.tmlTwo, W = axmWho(F, a, 2); axmSet(F, a, N.map((n, i) => axmB(a, tmlHit(f, n), W[i], i, { big: i > 0 })), { id: 'two', N, C: TML_C, F: [f, f], up: F.rng() < 0.5 ? 0 : 1 }); }
function tmlOffPlan(F, a, u) { const N = tmlN(F, u, 'tmlOff'), f = TML_F0.tmlOff; axmSet(F, a, rfeAll(F, a, tmlHit(f, N[0]), { wt: 18, str: AXM_STR.one * 0.97, ranged: true, big: true }), { id: 'off', N, C: TML_C, F: [f] }); }
function tmlRoundPlan(F, a, u) { const N = tmlN(F, u, 'tmlRound'), W = axmWho(F, a, 3), L = [], T = []; let f = TML_F0.tmlRound; for (const n of N) { L.push(f); T.push(tmlHit(f, n)); f = tmlHit(f, n) + TML_C; } axmSet(F, a, T.map((t, i) => axmB(a, t, W[i], i, { big: i > 1 })), { id: 'round', N, C: TML_C, F: L }); }
function tmlFastPlan(F, a, u) { const N = tmlN(F, u, 'tmlFast'), f = TML_F0.tmlFast, g = sfkOne(a); axmSet(F, a, [axmB(a, tmlHit(f, N[0], TML_CF), g, 0, { wt: 18, str: AXM_STR.one * 1.02, big: true })], { id: 'fast', N, C: TML_CF, F: [f], g }); }
function tmlLoosePlan(F, a, u) { const N = tmlN(F, u, 'tmlLoose'), f = TML_F0.tmlLoose, g = sfkOne(a), t = tmlHit(f, N[0]); axmSet(F, a, [axmB(a, t, g, 0, { wt: 14 }), axmB(a, t + N[1] * TML_CS, g, 1, { wt: 15, big: true })], { id: 'loose', N, C: TML_C, F: [f, t + TML_CS], g }); }
function tmlLastPlan(F, a) { const U = TML_ULT, W = axmWho(F, a, 6); axmSet(F, a, U.T.map((t, i) => axmB(a, t, W[i], i, { wt: 10, str: AXM_STR.up })).concat(rfeAll(F, a, U.last, { wt: 22, str: AXM_STR.last, ranged: true, tmZ: true })), { id: 'last', N: U.N, C: TML_C, F: U.T.map((t, i) => t - (U.N[i] - 1) * TML_C) }); }
// ---------------------------------------------------------------- the mind: what's next is settled when a turn ends
function tmlPick(F, u) {
  const m = u.mem; if (u.arHalf) { m.tmU = (m.tmU || 0) + 1; return m.tmU === 1 ? 'tmlRound' : m.tmU === 2 ? 'tmlLoose' : sfkPick(F, u, [['tmlRound', 2.7], ['tmlFast', 2.5], ['tmlLoose', 2.7], ['tmlTwo', 1.4], ['tmlEvery', 1.5], ['tmlOff', 1.4]]); }
  m.tmN = (m.tmN || 0) + 1; return m.tmN === 1 ? 'tmlPass' : m.tmN === 2 ? 'tmlEvery' : sfkPick(F, u, [['tmlPass', 2.6], ['tmlEvery', 2.4], ['tmlWalk', 2.3], ['tmlTwo', 2.4], ['tmlOff', 1.9]]);
}
function tmlDeal2(F, u) { const id = tmlPick(F, u); u.tmlQ = { id, N: axmWay(F, u, id, TML_BT[id]), half: !!u.arHalf }; fightEmit(F, 'tmlNext', { unit: u }); }
function tmlNext(F, u) { const q = u.tmlQ; if (!q || q.half !== !!u.arHalf) tmlDeal2(F, u); return sfkSay(u, u.tmlQ.id); }
axmLoad(() => {
  const ALL = axmMoves('arTerminus', {
    tmlPass: ['Runs You Past', tmlPassPlan, { end: 1.7 }], tmlEvery: ['Every Stop', tmlEveryPlan, { row: true, end: 1.6 }], tmlWalk: ['On the Sleepers', tmlWalkPlan, { end: 1.5 }], tmlTwo: ['Two Tracks', tmlTwoPlan, { row: true, end: 1.7 }], tmlOff: ['Off the Rails', tmlOffPlan, { end: 2.0 }],
    tmlRound: ['Round and Round', tmlRoundPlan, { row: true, end: 1.6 }], tmlFast: ['Express', tmlFastPlan, { end: 1.8 }], tmlLoose: ['Uncoupled', tmlLoosePlan, { end: 1.8 }], tmlLast: ['LAST STOP', tmlLastPlan, { row: true, delay: 1.2, end: TML_ULT.end }],
  });
  MOVES.tmlHalf = axmBare('arTerminus', 'THE ENGINE COMES IN', TML_HALF.end, 'half');
  arEnemy('arTerminus', {
    name: 'Terminus, On the Last Train', hp: 82000, str: 138, spd: 44, def: 28, res: 26, stagger: 96, weak: ['water'], resist: ['fire'], x: TML_X, row: true, half: 'tmlHalf', big: 'tmlLast', bigAt: 0.22, late: ['tmlRound', 'tmlFast', 'tmlLoose', 'tmlLast'],
    moves: ALL, drill: ALL, say: 'Count the cars. They go past one at a time, and the hit comes with the last one. The last car has a red lamp. The next trains wait on the far track, so you can see how long they are before they come. Get through three whole attacks clean and his ticket is no good. Then he\'s open.',
    ai: tmlNext, set: (F, u) => { u.mem.tmN = 2; u.tmlQ = null; }, setHalf: (F, u, quick) => { if (quick) u.axP = 1; u.tmlQ = null; },
    hit: (F, u, a, b) => { if (a.id === 'tmlLast') axmLost(F, a, b, 'tmZ', [TML_ULT.strike - 0.05]); if (b.def.tmZ && !a.sf.st.gone) { a.sf.st.gone = true; u.axP = 2; } },
    end: (F, u, a, r) => { if (!/^tml/.test(a.id)) return; if (a.id === 'tmlHalf') { u.axP = 1; tmlDeal2(F, u); return; } if (r.n && r.all && !u.down) axmCount(F, u, 'tmlT', 3, 'tmlPunch', 'ticket'); if (!u.down) tmlDeal2(F, u); },
    shut: (F, u) => { u.tmlT = 0; },
    stat: (F, u, add) => add('tmlTick', u.tmlT || 0),
    auto: (F, u, id, m) => (m && m.ult && u && !u.arOpen && (u.tmlT || 0) === 2 ? -6 : 0),
    kit: { pickY: 46, bossy: true, arLateM: ['tmlRound', 'tmlFast', 'tmlLoose', 'tmlLast'] },
  });
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = tmlOf(F); if (u) { u.axP = 0; u.tmlT = 0; u.tmlQ = null; if (!u.arHalf) tmlDeal2(F, u); } return F; };
  KITS.arTerminus.arCard = 'low'; KITS.arTerminus.arDef = def => { def.arRow = true; };
  arFights('arTerminus', 'arrail');
  sfkGloss([{ id: 'tmlTick', name: 'His Ticket', icon: 'tmlTick', short: 'Get through a whole attack clean and it gets a hole in it.', full: 'Block or dodge every hit of an attack clean and his ticket gets a hole in it. With three holes it\'s no good any more. The train leaves without him, and he\'s open.' }]);
});
