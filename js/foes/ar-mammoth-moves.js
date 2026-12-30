'use strict';
// THE OLD MAMMOTH (docs/plan/87-arena-stone-fire-sky.md 1.5, the last fight of Stone, new): moves, rule and mind (data and engine only). Body: ar-mammoth.js, effects: ar-mammoth-fx.js, tells and sounds: ar-mammoth-hooks.js. Names start with mm.
//
// You're on the first road you ever fought on, and the cliff behind it is a head.
//
// THE RULE: ITS FOOT NEVER HITS YOU, THE ROAD DOES. A foot comes down next to the row, and the paving stones jump one after another on their way to you. A low step sends a quick wave, a high one a slow wave.
//  - if nobody lets one through, the foot slips on the frost: its head comes down on the road, and it's open;
//  - at least every second thing it does is a step. The very first one lands a long way off, and that wave dies out in front of you.
//
//   mmStep    Footfall            each of you, starting next to the foot. Either foot, low or high
//   mmTrunk   Trunk               round the outside of a tusk, sideways into one of you
//   mmTwice   Trunk, Twice        down from above, then back up from below
//   mmTusks   Two Tusks           (not while they're holding the road) the one on the left end, then the one on the right. Or the other way round
//   mmGravel  Gravel              one of you, a cartload of stones. Slow if it gets through
//   mmPine    Pine                a tree off the cliff, and it bounces
//   mmBump    Bump                (second half) one end of the road jumps, then the other
//   mmWhole   The Whole Trunk     (second half) along the whole road, everyone
//   mmTipped  Tipped              (second half) everything loose comes down the road
//   mmFar, mmLift, mmUlt: the first step, picking up the road, throwing it
//
// a.sf.mm says what the pictures need to know. Its clock is the attack's own (jgClock), so a blocked hit's stop holds everything
const MM_X = 460, MM_FOOT = { L: 94, R: 430 }, MM_EDGE = { L: 150, R: 374 }, MM_LAND = { low: 0.82, high: 1.1 }, MM_STEP = { low: [1.4, 1.9, 2.4], high: [1.9, 2.6, 3.3] };
const MM_BT = { mmStep: ['Llow', 'Rhigh', 'Rlow', 'Lhigh'], mmTrunk: [0, 0.35, 0.7], mmTwice: [[0, 0], [0, 0.35], [0.35, 0]], mmTusks: [[1, 0, 0], [0, 0, 0.35], [1, 0.35, 0], [0, 0.35, 0.3]], mmGravel: [0, 0.4, 0.8], mmPine: [[0, 0], [0, 0.35], [0.4, 0]], mmBump: [[0, 0, 0], [1, 0, 0.35], [0, 0.35, 0]], mmWhole: [0, 0.4], mmTipped: [[0, 0, 0], [0, 0.35, 0], [0.35, 0, 0], [0, 0, 0.35]] };
const mmOf = F => F && F.units.find(u => u.kind === 'arMammoth'), mmUp = F => { const u = mmOf(F); return !!u && !!u.mmUp; };
const mmSet = (F, a, L, mm, o) => sfkSet(F, a, [[0.4, 'guard', 0.3]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, mm }, o));
function mmStepPlan(F, a) {
  const w = jgBeat(F, a, MM_BT.mmStep), side = w[0], hi = w.slice(1), T = MM_STEP[hi], R = side === 'R', L = arEach(F, a, T, R, i => ({ wt: hi === 'high' ? 9 : 7, str: hi === 'high' ? 1.1 : 0.98, big: hi === 'high', ranged: true, mmW: i }));
  mmSet(F, a, L, { id: 'step', side, hi, land: MM_LAND[hi], T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt) });
}
function mmTrunkPlan(F, a) { const g = sfkOne(a), T = 1.4 + jgBeat(F, a, MM_BT.mmTrunk); mmSet(F, a, [sfkB(a, T, g, { wt: 10, str: 1.28, big: true, ranged: true })], { id: 'trunk', T: [T], who: [g] }); }
function mmTwicePlan(F, a) { const g = sfkOne(a), [p, q] = jgBeat(F, a, MM_BT.mmTwice), T1 = 1.3 + p, T2 = T1 + 0.55 + q; mmSet(F, a, [sfkB(a, T1, g, { wt: 9, str: 1.12, big: true, ranged: true }), sfkB(a, T2, g, { wt: 9, str: 1.2, ranged: true })], { id: 'twice', T: [T1, T2], who: [g, g] }); }
// two hits, one on each end of the row. With one of you left it's the same one twice
function mmEnds(F, a, B, t0, gap, def, id) { const Q = arLine(F), l = Q[0], r = Q[Q.length - 1], [first, p, q] = B, W = first ? [l, r] : [r, l], T1 = t0 + p, T2 = T1 + gap + q; mmSet(F, a, W.map((h, i) => sfkB(a, i ? T2 : T1, h, Object.assign({ mmE: first ? i : 1 - i }, def))), { id, T: [T1, T2], who: W, first: first ? 'L' : 'R' }); }
const mmTusksPlan = (F, a) => mmEnds(F, a, jgBeat(F, a, MM_BT.mmTusks), 1.5, 0.8, { wt: 11, str: 1.2, big: true, ranged: true }, 'tusks'), mmBumpPlan = (F, a) => mmEnds(F, a, jgBeat(F, a, MM_BT.mmBump), 1.35, 0.7, { wt: 9, str: 1.18, big: true, ranged: true }, 'bump');
function mmGravelPlan(F, a) { const g = sfkOne(a), T = 1.6 + jgBeat(F, a, MM_BT.mmGravel); mmSet(F, a, [sfkB(a, T, g, { wt: 8, str: 1.24, big: true, ranged: true, slow: 1 })], { id: 'gravel', T: [T], who: [g], fire: T - 0.3 }); }
function mmPinePlan(F, a) { const [p, q] = jgBeat(F, a, MM_BT.mmPine), Q = arLine(F), g = sfkOne(a), O = Q.filter(h => h !== g), h = O.length ? O[Math.floor(F.rng() * O.length)] : g, T1 = 1.9 + p, T2 = T1 + 0.6 + q; mmSet(F, a, [sfkB(a, T1, g, { wt: 10, str: 1.2, big: true, ranged: true }), sfkB(a, T2, h, { wt: 9, str: 1.12, ranged: true })], { id: 'pine', T: [T1, T2], who: [g, h] }); }
function mmWholePlan(F, a) { const T = 1.8 + jgBeat(F, a, MM_BT.mmWhole); mmSet(F, a, rfeAll(F, a, T, { wt: 13, str: 1.3 }), { id: 'whole', T: [T], who: arLine(F) }); }
const MM_LOOSE = ['milestone', 'lantern', 'pine'];
function mmTippedPlan(F, a) { const [p, q, r] = jgBeat(F, a, MM_BT.mmTipped), W = jgWho(F, a, 3), T1 = 1.4 + p, T2 = T1 + 0.6 + q, T3 = T2 + 0.7 + r, K = MM_LOOSE.slice(); for (let i = 2; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [K[i], K[j]] = [K[j], K[i]]; } mmSet(F, a, [T1, T2, T3].map((T, i) => sfkB(a, T, W[i], { wt: 9, str: 1.08, big: true, ranged: true })), { id: 'tipped', T: [T1, T2, T3], who: W, what: K }); }
// THE BIG MOVE. up: when it throws, top: the still moment above the clouds, two: the soles over your heads
const MM_ULT = { sink: 0.5, steps: [0.9, 1.7, 2.5, 3.2], load: 3.6, throw: 5.0, T: [5.6, 6.3, 8.9, 9.7, 10.6, 13.2], top: 6.8, rear: 11.2, len: 13.2 };
function mmUltPlan(F, a) {
  const T = MM_ULT.T, W = jgWho(F, a, 2), Q = arLine(F), E = [2, 3, 4].map((n, i) => Q[Math.min(i, Q.length - 1)]), S = [W[0], W[1]].concat(Q.length >= 3 ? [Q[0], Q[2], Q[1]] : Q.length === 2 ? [Q[0], Q[1], Q[0]] : E), str = [0.84, 0.84, 1, 1, 1.06];
  mmSet(F, a, S.map((h, i) => sfkB(a, T[i], h, { wt: 9 + i, str: str[i], big: i > 1, ranged: true, mmU: i })).concat(rfeAll(F, a, T[5], { wt: 18, str: 1.32, mmZ: true })), { id: 'ult', T: T.slice(), who: S, J: MM_ULT });
}
const mmBare = (name, end, id) => ({ name, who: 'arMammoth', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { a.sf = { P: [[0, a.actor.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, mm: { id } }; }, lead: [], blows: [], tail: [], end });
const mmM = (name, plan, o) => Object.assign({ name, who: 'arMammoth', ranged: true, delay: 0.9, camTall: 270, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.3 }, o);
const MM_LIFT = { down: 0.5, in: 1.3, crack: 1.9, up: 2.5, top: 4.3, end: 5.4 };
{
  const load = () => {
    Object.assign(MOVES, {
      mmFar: mmBare('Footfall', 3.0, 'far'), mmLift: mmBare('IT PICKS UP THE ROAD', MM_LIFT.end, 'lift'),
      mmStep: mmM('Footfall', mmStepPlan, { spread: 'row', end: 1.5 }), mmTrunk: mmM('Trunk', mmTrunkPlan), mmTwice: mmM('Trunk, Twice', mmTwicePlan), mmTusks: mmM('Two Tusks', mmTusksPlan, { spread: 'row', end: 1.4 }), mmGravel: mmM('Gravel', mmGravelPlan), mmPine: mmM('Pine', mmPinePlan, { spread: 'row' }),
      mmBump: mmM('Bump', mmBumpPlan, { spread: 'row' }), mmWhole: mmM('The Whole Trunk', mmWholePlan, { spread: 'row', end: 1.6 }), mmTipped: mmM('Tipped', mmTippedPlan, RFE_ROW), mmUlt: mmM('IT THROWS THE ROAD', mmUltPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: 2.7 })),
    });
    const FIRST = [['mmTrunk', 3], ['mmTwice', 3], ['mmTusks', 3.4], ['mmGravel', 2.2], ['mmPine', 2.6]], SECOND = [['mmTrunk', 1.6], ['mmTwice', 1.6], ['mmBump', 3.2], ['mmWhole', 2.6], ['mmTipped', 3.2], ['mmGravel', 1.4]];
    arEnemy('arMammoth', {
      name: 'The Old Mammoth', hp: 84000, str: 62, spd: 30, def: 12, res: 10, stagger: 90, weak: ['fire'], resist: ['frost'], x: MM_X, y: 0, row: true, half: 'mmLift', big: 'mmUlt', late: ['mmBump', 'mmWhole', 'mmTipped'],
      moves: ['mmStep', 'mmTrunk', 'mmTwice', 'mmTusks', 'mmGravel', 'mmPine', 'mmBump', 'mmWhole', 'mmTipped', 'mmUlt'], drill: ['mmStep', 'mmTrunk', 'mmTwice', 'mmTusks', 'mmGravel', 'mmPine', 'mmBump', 'mmWhole', 'mmTipped', 'mmUlt'],
      say: "Its foot does no damage. Block when the paving stone under the target jumps. If no hit gets through, it slips and is Open.",
      ai: (F, u) => { const m = u.mem; if (!m.mmFar) { m.mmFar = true; if (!u.arHalf) return sfkSay(u, 'mmFar'); } if (m.last !== 'mmStep' && m.last !== 'mmFar') return sfkSay(u, 'mmStep'); if (m.last === 'mmStep' && F.rng() < 0.22 && (m.mmRow || 0) < 1) { m.mmRow = 1; return sfkSay(u, 'mmStep'); } m.mmRow = 0; return sfkPick(F, u, u.mmUp ? SECOND : FIRST); },
      setHalf: (F, u, quick) => { if (quick) mmRoad(F, u, true); },
      start: (F, u, a) => { if (a.id === 'mmLift') se5Due(F, a.t0 + MM_LIFT.up, () => mmRoad(F, u, true)); if (a.id === 'mmUlt') se5Due(F, a.t0 + MM_ULT.T[5] + 0.78, () => { u.mmGap = true; mmRoad(F, u, false); }); },
      end: (F, u, a, r) => { if (a.id === 'mmStep' && r.none) { u.mmSlip = F.t; arOpen(F, u, u.mmUp ? 'knee' : 'slip'); } },
      auto: (F, u, id, m) => (m && m.ult && u.arOpen ? 6 : 0),
    });
    arFights('arMammoth', 'arroad');
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
// the piece of road you're on: up on its tusks (true), or back down on the cliff
function mmRoad(F, u, up) { if (!!u.mmUp === up) return; u.mmUp = up; fightEmit(F, 'mmRoad', { unit: u, up }); }
