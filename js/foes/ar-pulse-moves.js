'use strict';
// PULSE, WITH THE ENGINE RUNNING (Iron, round 4): moves, rule and mind (data and engine only). Body: ar-pulse.js, the heart line, the fire and the fists: ar-pulse-fx.js, the half and the big move: ar-pulse-up.js, tells, shapes and sounds: ar-pulse-hooks.js, pictures: ar-pulse-art.js. The place: js/fields-arena-piston.js. Names start with pls.
//
// THE RULE: SHE HITS ON THE FOURTH BEAT. One, two, three, and there she is. Every hit of every attack has its own four beats, one after another without a gap. The count never changes, only how fast it goes.
//  - You hear every beat, the green line in the sky jumps with it, her pipes blow, and one more ring goes round her fist. The marks on the line ahead of the pen show how far apart the next beats are.
//  - A whole attack clean chokes two of her six pipes (u.plH, icon plsPipe). With all six out the engine stalls, and she's open.
//
//   plsOne    Count to Four       one straight fist, all the way across
//   plsThree  Once Around         one for each of you: a hook, a kick, an uppercut
//   plsHeel   Down and Up         her heel comes down on you, and then her fist comes up
//   plsPass   There and Back      past all of you with one fist out, and back the other way
//   plsFloor  Piston Floor        she hits the floor, and on the fourth beat it comes up under all of you
//   plsHalf   THE PLATE COMES OFF the half: what's bolted over the engine goes
//   plsGears  Shift Up            four of them, and every count's faster than the one before
//   plsPump   Twice the Size      her fist gets bigger with every beat
//   plsJet    Exhaust             she turns round, and all six pipes are pointing at you
//   plsLast   TOP GEAR            the big move: five gears, and then the engine stops and you count by yourself
//
// a.sf.st: { id, P: [how long a beat is, for each hit], B: [[one, two, three, four] for each hit], T (that's every four), who, g }
// u.axP: 0 the plate's on, 1 it's off, 2 the engine's out
const PLS_X = 452;
const PLS_BT = {
  plsOne: [[0.5], [0.4], [0.32], [0.27]], plsThree: [[0.42, 0.34, 0.28], [0.3, 0.44, 0.3], [0.46, 0.3, 0.3]], plsHeel: [[0.44, 0.27], [0.3, 0.42], [0.36, 0.3]], plsPass: [[0.4, 0.3], [0.3, 0.42], [0.5, 0.28]], plsFloor: [[0.5], [0.42], [0.34]],
  plsGears: [[0.42, 0.34, 0.27, 0.22], [0.36, 0.36, 0.25, 0.25], [0.5, 0.34, 0.26, 0.21]], plsPump: [[0.48], [0.36], [0.28]], plsJet: [[0.46], [0.36], [0.29]],
};
// THE PLATE COMES OFF. grab: both hands on it, B: three beats, and it gives a bit more every time, off: the fourth, end
const PLS_HALF = { grab: 0.55, B: [1.0, 1.45, 1.9], off: 2.35, end: 4.6 };
// TOP GEAR. P: how long a beat is in each gear, T: the fourth beat of each, dead: the engine stops, D: three beats nobody can hear, last: the fourth of those, end: from there on
const PLS_ULT = { P: [1.2, 1.0, 0.8, 0.65, 0.5], T: [5.2, 9.2, 12.4, 15.0, 17.0], dead: 17.08, D: [17.5, 18.0, 18.5], last: 19.0, end: 4.9 };
const plsIs = u => !!u && u.kind === 'arPulse', plsOf = F => F && F.units.find(plsIs);
// every beat of an attack whose counts go at these speeds. The first hit's never sooner than 1.95
const plsBeats = P => { const B = []; let t = Math.max(0.85, 1.95 - 3 * P[0]) - P[0]; for (const p of P) { B.push([1, 2, 3, 4].map(k => t + k * p)); t += 4 * p; } return B; };
// ---------------------------------------------------------------- the plans
const plsSt = (id, P, x) => { const B = plsBeats(P); return Object.assign({ id, P, B, H: B.map(b => b[3]) }, x); };
const plsWay = (F, u, k) => axmWay(F, u, k, PLS_BT[k]);
function plsHits(F, a, id, P, W, o) { const st = plsSt(id, P, { g: W[0] }); axmSet(F, a, st.H.map((t, i) => axmB(a, t, W[i], i, typeof o === 'function' ? o(i) : o)), st); }
function plsAll(F, a, id, P) { const st = plsSt(id, P); axmSet(F, a, rfeAll(F, a, st.H[0], { wt: 18, str: AXM_STR.one * 0.97, ranged: true, big: true }), st); }
const plsOnePlan = (F, a, u) => plsHits(F, a, 'one', plsWay(F, u, 'plsOne'), [sfkOne(a)], { wt: 16, str: AXM_STR.one, big: true });
const plsThreePlan = (F, a, u) => plsHits(F, a, 'three', plsWay(F, u, 'plsThree'), axmEach(F, 3), i => ({ big: i === 2 }));
const plsHeelPlan = (F, a, u) => { const g = sfkOne(a); plsHits(F, a, 'heel', plsWay(F, u, 'plsHeel'), [g, g], i => ({ big: i === 1 })); };
const plsPassPlan = (F, a, u) => plsHits(F, a, 'pass', plsWay(F, u, 'plsPass'), axmWho(F, a, 2), i => ({ big: i === 1 }));
const plsGearsPlan = (F, a, u) => plsHits(F, a, 'gears', plsWay(F, u, 'plsGears'), axmEach(F, 4), i => ({ wt: 10, str: AXM_STR.row, big: i === 3 }));
const plsPumpPlan = (F, a, u) => plsHits(F, a, 'pump', plsWay(F, u, 'plsPump'), [sfkOne(a)], { wt: 18, str: AXM_STR.one * 1.02, big: true });
function plsLastPlan(F, a) { const U = PLS_ULT, W = axmWho(F, a, 5); axmSet(F, a, U.T.map((t, i) => axmB(a, t, W[i], i, { wt: 12, str: AXM_STR.up })).concat(rfeAll(F, a, U.last, { wt: 22, str: AXM_STR.last, ranged: true, plZ: true })), { id: 'last', P: U.P, B: U.T.map((t, i) => [3, 2, 1, 0].map(k => t - k * U.P[i])), H: U.T }); }
// ---------------------------------------------------------------- the mind
function plsNext(F, u) {
  const m = u.mem; let id; if (u.arHalf) { m.plU = (m.plU || 0) + 1; id = m.plU === 1 ? 'plsGears' : m.plU === 2 ? 'plsJet' : m.plU === 3 ? 'plsPump' : sfkPick(F, u, [['plsGears', 2.8], ['plsPump', 2.4], ['plsJet', 2.3], ['plsPass', 1.6], ['plsThree', 1.5], ['plsHeel', 1.4]]); }
  else { m.plN = (m.plN || 0) + 1; id = m.plN === 1 ? 'plsOne' : m.plN === 2 ? 'plsThree' : sfkPick(F, u, [['plsOne', 2.3], ['plsThree', 2.4], ['plsHeel', 2.3], ['plsPass', 2.3], ['plsFloor', 1.9]]); } return sfkSay(u, id);
}
axmLoad(() => {
  const ALL = axmMoves('arPulse', {
    plsOne: ['Count to Four', plsOnePlan, { end: 1.8 }], plsThree: ['Once Around', plsThreePlan, { row: true, end: 1.8 }], plsHeel: ['Down and Up', plsHeelPlan, { end: 1.8 }], plsPass: ['There and Back', plsPassPlan, { end: 1.9 }], plsFloor: ['Piston Floor', (F, a, u) => plsAll(F, a, 'floor', plsWay(F, u, 'plsFloor')), { end: 1.9 }],
    plsGears: ['Shift Up', plsGearsPlan, { row: true, end: 1.8 }], plsPump: ['Twice the Size', plsPumpPlan, { end: 1.9 }], plsJet: ['Exhaust', (F, a, u) => plsAll(F, a, 'jet', plsWay(F, u, 'plsJet')), { end: 2.0 }], plsLast: ['TOP GEAR', plsLastPlan, { row: true, delay: 1.2, end: PLS_ULT.end }],
  });
  MOVES.plsHalf = axmBare('arPulse', 'THE PLATE COMES OFF', PLS_HALF.end, 'half');
  arEnemy('arPulse', {
    name: 'Pulse, With the Engine Running', hp: 82000, str: 138, spd: 48, def: 27, res: 26, stagger: 98, weak: ['water'], resist: ['fire'], x: PLS_X, row: true, half: 'plsHalf', big: 'plsLast', bigAt: 0.22, late: ['plsGears', 'plsPump', 'plsJet', 'plsLast'],
    moves: ALL, drill: ALL, say: 'Count along. One, two, three, and she hits on the fourth beat, every time. The count never changes, only how fast it goes. The line in the sky behind her jumps on every beat, and the marks on it show how far apart the next ones are. Every whole attack you get through clean chokes two of her pipes. With all six out the engine stalls, and then she\'s open.',
    ai: plsNext, set: (F, u) => { u.mem.plN = 2; }, setHalf: (F, u, quick) => { if (quick) u.axP = 1; },
    hit: (F, u, a, b) => { if (a.id === 'plsLast') axmLost(F, a, b, 'plZ', PLS_ULT.T.map(t => t + 0.55)); if (b.def.plZ && !a.sf.st.gone) { a.sf.st.gone = true; u.axP = 2; } },
    end: (F, u, a, r) => { if (!/^pls/.test(a.id)) return; if (a.id === 'plsHalf') { u.axP = 1; return; } if (r.n && r.all && !u.down) axmCount(F, u, 'plH', 3, 'plsCough', 'engine'); },
    shut: (F, u) => { u.plH = 0; },
    stat: (F, u, add) => add('plsPipe', u.plH || 0),
    auto: (F, u, id, m) => (m && m.ult && u && !u.arOpen && (u.plH || 0) === 2 ? -6 : 0),
    kit: { pickY: 48, bossy: true, arLateM: ['plsGears', 'plsPump', 'plsJet', 'plsLast'] },
  });
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = plsOf(F); if (u) { u.axP = 0; u.plH = 0; } return F; };
  KITS.arPulse.arCard = 'low'; KITS.arPulse.arDef = def => { def.arRow = true; };
  arFights('arPulse', 'arpiston');
  sfkGloss([{ id: 'plsPipe', name: 'The Engine', icon: 'plsPipe', short: 'Get through a whole attack clean and two of her pipes go out.', full: 'Block or dodge every hit of an attack clean and two of her six pipes choke. When all six are out the engine stalls, and she\'s open until her next turn.' }]);
});
