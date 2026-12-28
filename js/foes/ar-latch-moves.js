'use strict';
// LATCH, WITH THE LAST KEY (Iron, round 2): moves, rule and mind (data and engine only). Body: ar-latch.js, doors and what comes out of them: ar-latch-fx.js, the half and the big move: ar-latch-up.js, tells, shapes and sounds: ar-latch-hooks.js, pictures: ar-latch-art.js. The place: js/fields-arena-doors.js. Names start with ltc.
//
// THE RULE: THE CLICKS COME TOWARD YOU AT ONE SPEED. A row of doors stands between them and you, all shut. The far one clicks open first, then the next, and the hit comes when the last one opens, right in front of you.
//  - Two doors close together: LTC_C apart. A gap in the row: twice that. So you can see the whole rhythm before the first click.
//  - A whole attack clean breaks a tooth off the key (u.ltT, icon ltcKey). With three gone it won't turn any more, and they're open.
//
//   ltcRow     Door After Door      one row, one of you, and a sword as long as a man comes through it
//   ltcThree   Three Locks          three short rows, one for each
//   ltcFloor   Trapdoors            the row's in the floor, and the last one's under your feet. Then one more, back the other way
//   ltcThrough Straight Through     they go in at the far end themselves, and come out of the last one with the key
//   ltcBig     Bolted Shut          one door as big as a house with bolts down its side, and what's behind it is for all of you
//   ltcHalf    THEIR OWN LOCK       the half: the key goes in the lock on their own chest
//   ltcSky     All of It            four rows down out of the sky
//   ltcChest   From the Inside      the doors open out of their own chest, nearly twice as fast
//   ltcSlam    Shut In              two doors as high as the sky, one on each side of you, and the bolts go one by one
//   ltcLast    EVERY DOOR THERE IS  the big move
//
// a.sf.st: { id, G: [the gaps of each row, in clicks], F: when each row's first door opens, C: how long one gap takes, T, who }
// u.axP: 0 the great door's shut, 1 it's open, 2 it's shut for good and the key's broken
const LTC_C = 0.26, LTC_CF = 0.15, LTC_X = 452;
const LTC_F0 = { ltcRow: 1.35, ltcThree: 1.25, ltcFloor: 1.3, ltcThrough: 1.2, ltcBig: 1.6, ltcSky: 1.2, ltcChest: 1.45, ltcSlam: 1.55 };
const LTC_BT = {
  ltcRow: [[[1, 1, 2]], [[2, 1, 1, 1]], [[1, 2, 1]], [[1, 1, 1, 2]]], ltcThree: [[[1, 1], [2, 1], [1, 2]], [[2, 1], [1, 1], [1, 2]], [[1, 2], [2], [1, 1]]], ltcFloor: [[[1, 1, 2], [1, 1]], [[2, 1, 1], [1, 2]], [[1, 2], [1, 1, 1]]],
  ltcThrough: [[[1, 2, 1], [1, 1]], [[1, 1, 1], [2, 1]], [[2, 1], [1, 2]]], ltcBig: [[[2, 1, 1]], [[1, 1, 2, 1]], [[1, 2, 2]]],
  ltcSky: [[[1, 1], [1, 1], [2, 1], [1, 1]], [[1, 1], [2, 1], [1, 1], [1, 1]], [[2, 1], [1, 1], [1, 1], [2, 1]]], ltcChest: [[[1, 1, 1, 2, 1]], [[1, 1, 2, 1, 1, 2]], [[2, 1, 1, 1]]], ltcSlam: [[[1, 1, 1]], [[2, 1, 1]], [[1, 1, 2]]],
};
// THEIR OWN LOCK. up: the key comes round, in: it's in the lock, turn: three clicks, open: the light comes out and the great door behind them flies open, end
const LTC_HALF = { up: 0.55, in: 1.15, turn: [1.7, 2.2, 2.7], open: 3.0, end: 5.6 };
// EVERY DOOR THERE IS. turn: the key goes round, rise: they come up everywhere. T: seven of them, G: each one's row, dark: the lights go out, lock: the last door's four bolts (the fourth's the hit), end: from there on
const LTC_ULT = { turn: 1.0, rise: 1.5, T: [5.4, 6.0, 6.5, 7.4, 8.2, 8.7, 9.6], G: [[1, 1, 1], [1, 1], [1, 1], [2, 1], [1, 1, 1], [1, 1], [1, 2]], dark: 9.95, lock: [10.8, 11.6, 12.4, 13.2], end: 4.8 };
const ltcIs = u => !!u && u.kind === 'arLatch', ltcOf = F => F && F.units.find(ltcIs), ltcSum = G => G.reduce((a, b) => a + b, 0);
// when the k-th door of a row opens
const ltcAt = (M, i, k) => { let t = M.F[i]; for (let j = 0; j < k; j++) t += M.G[i][j] * M.C; return t; };
// ---------------------------------------------------------------- the plans
function ltcRowPlan(F, a, u) { const G = axmWay(F, u, 'ltcRow', LTC_BT.ltcRow), f = LTC_F0.ltcRow, g = sfkOne(a); axmSet(F, a, [axmB(a, f + ltcSum(G[0]) * LTC_C, g, 0, { wt: 16, str: AXM_STR.one, big: true })], { id: 'row', G, C: LTC_C, F: [f], g, w: F.rng() < 0.5 ? 0 : 1 }); }
function ltcRows(F, a, id, key, G, W, f, C, gap) { const L = [], T = []; for (const g of G) { L.push(f); T.push(f + ltcSum(g) * C); f = T[T.length - 1] + gap; } axmSet(F, a, T.map((t, i) => axmB(a, t, W[i], i, { big: i === G.length - 1 })), { id, G, C, F: L }); }
function ltcThreePlan(F, a, u) { const G = axmWay(F, u, 'ltcThree', LTC_BT.ltcThree); ltcRows(F, a, 'three', 'ltcThree', G, axmEach(F, 3), LTC_F0.ltcThree, LTC_C, LTC_C); }
function ltcFloorPlan(F, a, u) { const G = axmWay(F, u, 'ltcFloor', LTC_BT.ltcFloor), g = sfkOne(a); ltcRows(F, a, 'floor', 'ltcFloor', G, [g, g], LTC_F0.ltcFloor, LTC_C, LTC_C); a.sf.st.g = g; }
function ltcThroughPlan(F, a, u) { const G = axmWay(F, u, 'ltcThrough', LTC_BT.ltcThrough), g = sfkOne(a); ltcRows(F, a, 'through', 'ltcThrough', G, [g, g], LTC_F0.ltcThrough, LTC_C, LTC_C); a.sf.st.g = g; }
function ltcAllPlan(F, a, u, id, key, st) { const G = axmWay(F, u, key, LTC_BT[key]), f = LTC_F0[key]; axmSet(F, a, rfeAll(F, a, f + ltcSum(G[0]) * LTC_C, { wt: 18, str: AXM_STR.one * 0.97, ranged: true, big: true }), Object.assign({ id, G, C: LTC_C, F: [f] }, st)); }
function ltcSkyPlan(F, a, u) { const G = axmWay(F, u, 'ltcSky', LTC_BT.ltcSky), W = axmEach(F, 4), T = [], L = []; let f = LTC_F0.ltcSky; G.forEach((g, i) => { L.push(f); T.push(f + ltcSum(g) * LTC_C); f = T[i] + (i === 1 ? LTC_C : 0); }); axmSet(F, a, T.map((t, i) => axmB(a, t, W[i], i, { wt: 10, str: AXM_STR.row })), { id: 'sky', G, C: LTC_C, F: L }); }
function ltcChestPlan(F, a, u) { const G = axmWay(F, u, 'ltcChest', LTC_BT.ltcChest), f = LTC_F0.ltcChest, g = sfkOne(a); axmSet(F, a, [axmB(a, f + ltcSum(G[0]) * LTC_CF, g, 0, { wt: 18, str: AXM_STR.one * 1.02, big: true })], { id: 'chest', G, C: LTC_CF, F: [f], g }); }
function ltcLastPlan(F, a) { const U = LTC_ULT, W = axmWho(F, a, 7); axmSet(F, a, U.T.map((t, i) => axmB(a, t, W[i], i, { wt: 10, str: AXM_STR.up })).concat(rfeAll(F, a, U.lock[3], { wt: 22, str: AXM_STR.last, ranged: true, ltZ: true })), { id: 'last', G: U.G, C: LTC_C, F: U.T.map((t, i) => t - ltcSum(U.G[i]) * LTC_C) }); }
// ---------------------------------------------------------------- the mind
function ltcNext(F, u) {
  const m = u.mem; let id; if (u.arHalf) { m.ltU = (m.ltU || 0) + 1; id = m.ltU === 1 ? 'ltcSky' : m.ltU === 2 ? 'ltcChest' : sfkPick(F, u, [['ltcSky', 2.6], ['ltcChest', 2.6], ['ltcSlam', 2.2], ['ltcThrough', 1.7], ['ltcFloor', 1.5], ['ltcThree', 1.3]]); }
  else { m.ltN = (m.ltN || 0) + 1; id = m.ltN === 1 ? 'ltcRow' : m.ltN === 2 ? 'ltcThree' : sfkPick(F, u, [['ltcRow', 2.4], ['ltcThree', 2.4], ['ltcFloor', 2.3], ['ltcThrough', 2.4], ['ltcBig', 1.9]]); } return sfkSay(u, id);
}
axmLoad(() => {
  const ALL = axmMoves('arLatch', {
    ltcRow: ['Door After Door', ltcRowPlan, { end: 1.6 }], ltcThree: ['Three Locks', ltcThreePlan, { row: true, end: 1.5 }], ltcFloor: ['Trapdoors', ltcFloorPlan, { end: 1.6 }], ltcThrough: ['Straight Through', ltcThroughPlan, { end: 2.0 }], ltcBig: ['Bolted Shut', (F, a, u) => ltcAllPlan(F, a, u, 'big', 'ltcBig'), { end: 2.0 }],
    ltcSky: ['All of It', ltcSkyPlan, { row: true, end: 1.6 }], ltcChest: ['From the Inside', ltcChestPlan, { end: 1.7 }], ltcSlam: ['Shut In', (F, a, u) => ltcAllPlan(F, a, u, 'slam', 'ltcSlam'), { end: 1.9 }], ltcLast: ['EVERY DOOR THERE IS', ltcLastPlan, { row: true, delay: 1.2, end: LTC_ULT.end }],
  });
  MOVES.ltcHalf = axmBare('arLatch', 'THEIR OWN LOCK', LTC_HALF.end, 'half');
  arEnemy('arLatch', {
    name: 'Latch, With the Last Key', hp: 80000, str: 137, spd: 46, def: 26, res: 30, stagger: 96, weak: ['storm'], resist: ['light'], x: LTC_X, row: true, half: 'ltcHalf', big: 'ltcLast', bigAt: 0.22, late: ['ltcSky', 'ltcChest', 'ltcSlam', 'ltcLast'],
    moves: ALL, drill: ALL, say: 'Look at the row of doors before the first one opens. The clicks come toward you at one speed, so a gap in the row takes twice as long. The hit comes when the last door opens. Every whole attack you get through clean breaks a tooth off the key. With three gone it won\'t turn, and then they\'re open.',
    ai: ltcNext, set: (F, u) => { u.mem.ltN = 2; }, setHalf: (F, u, quick) => { if (quick) u.axP = 1; },
    hit: (F, u, a, b) => { if (a.id === 'ltcLast') axmLost(F, a, b, 'ltZ', [LTC_ULT.dark]); if (b.def.ltZ && !a.sf.st.gone) { a.sf.st.gone = true; u.axP = 2; } },
    end: (F, u, a, r) => { if (!/^ltc/.test(a.id)) return; if (a.id === 'ltcHalf') { u.axP = 1; return; } if (r.n && r.all && !u.down) axmCount(F, u, 'ltT', 3, 'ltcTooth', 'key'); },
    shut: (F, u) => { u.ltT = 0; },
    stat: (F, u, add) => add('ltcKey', u.ltT || 0),
    auto: (F, u, id, m) => (m && m.ult && u && !u.arOpen && (u.ltT || 0) === 2 ? -6 : 0),
    kit: { pickY: 46, bossy: true, arLateM: ['ltcSky', 'ltcChest', 'ltcSlam', 'ltcLast'] },
  });
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = ltcOf(F); if (u) { u.axP = 0; u.ltT = 0; } return F; };
  KITS.arLatch.arCard = 'low'; KITS.arLatch.arDef = def => { def.arRow = true; };
  arFights('arLatch', 'ardoors');
  sfkGloss([{ id: 'ltcKey', name: 'The Last Key', icon: 'ltcKey', short: 'Get through a whole attack clean and it loses a tooth.', full: 'Block or dodge every hit of an attack clean and a tooth breaks off the key. With three gone it won\'t turn any more, and they\'re open until their next turn.' }]);
});
