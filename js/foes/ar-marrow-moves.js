'use strict';
// MARROW, WHO CARRIES A GIANT (Iron, round 3): moves, rule and mind (data and engine only). Her body: ar-marrow.js, the giant, its coffin and the chain: ar-marrow-fx.js, the half and the big move: ar-marrow-up.js, tells, shapes and sounds: ar-marrow-hooks.js, pictures: ar-marrow-art.js. The place: js/fields-arena-coffin.js. Names start with mwr.
//
// THE RULE: THE COFFIN KNOCKS AS MANY TIMES AS IT'S GOING TO HIT, IN THE SAME RHYTHM. Every knock leaves a dent in the lid that glows, and the dents are as far apart as the knocks were. The first hit comes one breath after the last knock (M.W), and then they come the way you heard them. Each hit puts one dent out.
//  - Every move can be shorter or longer than last time, so you have to count.
//  - A whole attack clean cracks the giant (u.mwC, icon mwrBone). With three cracks it comes apart and she has to put it back together, so she's open.
//
//   mwrHand    Flat of the Hand     its hand comes down on two or three of you, one each
//   mwrFist    Knock Knock          the fist, two times on the same one, and sometimes once more on somebody else
//   mwrClaw    Five Fingers         a finger for each of you, four or five of them
//   mwrBox     By the Chain         she swings the whole coffin round herself
//   mwrRib     Shut the Ribs        its ribs come up round all of you and shut, once or twice
//   mwrHalf    THE LID COMES OFF    the half: its head comes out, and both its arms
//   mwrTwo     Both Hands           left, right, four or five times
//   mwrHead    Head First           the head, with the iron plate in front, on one of you
//   mwrThrow   She Goes Too         it throws her, and she takes the coffin along
//   mwrLast    SHE LETS IT ALL OUT  the big move
//
// a.sf.st: { id, K: [when it knocks], W: from the last knock to the first hit, C, T, who }
// u.axP: 0 it's shut in, 1 its head and arms are out, 2 it fell apart, and what's left of it is out
const MWR_X = 452, MWR_K0 = 0.65, MWR_C = [0, 0.5, 0.92], MWR_CF = [0, 0.46, 0.84], MWR_W = 0.95, MWR_WF = 0.82;
const MWR_BT = {
  mwrHand: [[1, 1], [2], [2, 1], [1, 2]], mwrFist: [[1], [2], [1, 2], [2, 2]], mwrClaw: [[1, 1, 1], [1, 2, 1], [1, 1, 1, 1], [2, 1, 1]], mwrBox: [[1], [2, 1], [1, 1], [1, 2]], mwrRib: [[2], [], [1]],
  mwrTwo: [[1, 1, 1], [1, 2, 1], [1, 1, 1, 1], [2, 1, 1]], mwrHead: [[], [1], [2]], mwrThrow: [[1, 1], [2, 1], [1, 2]],
};
// THE LID COMES OFF. knock: it hits the lid from inside, three times, off: the lid flies, out: its head's out, roar: both arms on the floor, end
const MWR_HALF = { knock: [0.7, 1.15, 1.6], off: 2.15, out: 2.6, roar: 3.3, end: 5.4 };
// SHE LETS IT ALL OUT. K: eight knocks, W: the wait after them, rip: the plate comes off, pull: she's got the chain over her shoulder, knock: the last one, last: the giant comes down on you, end: from there on
const MWR_ULT = { K: [1.5, 2.0, 2.45, 3.3, 3.75, 4.2, 5.05, 5.5], W: 1.1, rip: 5.85, pull: 11.1, knock: 12.6, last: 13.7, end: 4.9 };
const mwrIs = u => !!u && u.kind === 'arMarrow', mwrOf = F => F && F.units.find(mwrIs), mwrSum = (G, C) => G.reduce((t, g) => (t.push(t[t.length - 1] + C[g]), t), [0]);
const mwrStr = n => (n < 2 ? AXM_STR.one : n < 4 ? AXM_STR.few : AXM_STR.row);
// ---------------------------------------------------------------- the plans
function mwrPlan(F, a, u, key, o = {}) {
  const G = axmWay(F, u, key, MWR_BT[key]), C = o.fast ? MWR_CF : MWR_C, W = o.fast ? MWR_WF : MWR_W, R = mwrSum(G, C), n = R.length, k0 = MWR_K0 + (n < 2 ? 0.45 : 0), K = R.map(t => k0 + t), t0 = K[n - 1] + W, T = R.map(t => t0 + t), id = key.slice(3).toLowerCase(), str = mwrStr(n) * (o.str || 1), st = { id, K, W, G };
  if (o.all) { let L = []; T.forEach((t, i) => { L = L.concat(rfeAll(F, a, t, { wt: 18, str: str * 0.97, ranged: true, big: true, mwI: i })); }); axmSet(F, a, L, st); a.sf.st.T = T; return; }
  let who = o.one ? null : axmEach(F, n); if (o.one) { const g = sfkOne(a), R2 = F.living('hero').filter(h => h !== g); who = T.map((_, i) => (i > 1 && R2.length ? R2[Math.floor(F.rng() * R2.length)] : g)); } axmSet(F, a, T.map((t, i) => axmB(a, t, who[i], i, { str, wt: n > 3 ? 10 : 14, big: n < 4 })), st);
}
function mwrLastPlan(F, a) { const U = MWR_ULT, W = axmWho(F, a, 8), T = U.K.map(t => t + U.K[7] + U.W - U.K[0]); axmSet(F, a, T.map((t, i) => axmB(a, t, W[i], i, { wt: 10, str: AXM_STR.up })).concat(rfeAll(F, a, U.last, { wt: 22, str: AXM_STR.last, ranged: true, mwZ: true })), { id: 'last', K: U.K.slice(), W: U.W, px: 27 }); }
// ---------------------------------------------------------------- the mind
function mwrNext(F, u) {
  const m = u.mem; let id; if (u.arHalf) { m.mwU = (m.mwU || 0) + 1; id = m.mwU === 1 ? 'mwrTwo' : m.mwU === 2 ? 'mwrHead' : sfkPick(F, u, [['mwrTwo', 2.4], ['mwrHead', 2.3], ['mwrThrow', 2.5], ['mwrRib', 1.8], ['mwrClaw', 1.6], ['mwrBox', 1.4]]); }
  else { m.mwN = (m.mwN || 0) + 1; id = m.mwN === 1 ? 'mwrHand' : m.mwN === 2 ? 'mwrFist' : sfkPick(F, u, [['mwrHand', 2.3], ['mwrFist', 2.2], ['mwrClaw', 2.3], ['mwrBox', 2.4], ['mwrRib', 1.9]]); } return sfkSay(u, id);
}
axmLoad(() => {
  const ALL = axmMoves('arMarrow', {
    mwrHand: ['Flat of the Hand', (F, a, u) => mwrPlan(F, a, u, 'mwrHand'), { row: true, end: 1.6 }], mwrFist: ['Knock Knock', (F, a, u) => mwrPlan(F, a, u, 'mwrFist', { one: true }), { end: 1.6 }], mwrClaw: ['Five Fingers', (F, a, u) => mwrPlan(F, a, u, 'mwrClaw'), { row: true, end: 1.6 }],
    mwrBox: ['By the Chain', (F, a, u) => mwrPlan(F, a, u, 'mwrBox'), { row: true, end: 1.9 }], mwrRib: ['Shut the Ribs', (F, a, u) => mwrPlan(F, a, u, 'mwrRib', { all: true, fast: !!u.arHalf }), { end: 1.8 }],
    mwrTwo: ['Both Hands', (F, a, u) => mwrPlan(F, a, u, 'mwrTwo', { fast: true }), { row: true, end: 1.6 }], mwrHead: ['Head First', (F, a, u) => mwrPlan(F, a, u, 'mwrHead', { fast: true, one: true }), { end: 1.7 }], mwrThrow: ['She Goes Too', (F, a, u) => mwrPlan(F, a, u, 'mwrThrow', { fast: true }), { row: true, end: 2.1 }],
    mwrLast: ['SHE LETS IT ALL OUT', mwrLastPlan, { row: true, delay: 1.2, end: MWR_ULT.end }],
  });
  MOVES.mwrHalf = axmBare('arMarrow', 'THE LID COMES OFF', MWR_HALF.end, 'half');
  arEnemy('arMarrow', {
    name: 'Marrow, Who Carries a Giant', hp: 80000, str: 137, spd: 38, def: 32, res: 26, stagger: 98, weak: ['light'], resist: ['earth'], x: MWR_X, row: true, half: 'mwrHalf', big: 'mwrLast', bigAt: 0.22, late: ['mwrTwo', 'mwrHead', 'mwrThrow', 'mwrLast'],
    moves: ALL, drill: ALL, say: 'Count the knocks. The coffin knocks as many times as it\'s going to hit, and the hits come in the same rhythm, one breath after the last knock. Each knock leaves a dent in the lid that glows, so you can look at it too. Every whole attack you get through clean cracks the giant. With three cracks it comes apart, and she\'s open while she puts it back together.',
    ai: mwrNext, set: (F, u) => { u.mem.mwN = 2; }, setHalf: (F, u, quick) => { if (quick) u.axP = 1; },
    hit: (F, u, a, b) => { if (a.id === 'mwrLast') axmLost(F, a, b, 'mwZ', [MWR_ULT.pull - 0.1]); if (b.def.mwZ && !a.sf.st.gone) { a.sf.st.gone = true; u.axP = 2; } },
    end: (F, u, a, r) => { if (!/^mwr/.test(a.id)) return; if (a.id === 'mwrHalf') { u.axP = 1; return; } if (r.n && r.all && !u.down) axmCount(F, u, 'mwC', 3, 'mwrCrack', 'crack'); },
    shut: (F, u) => { u.mwC = 0; },
    stat: (F, u, add) => add('mwrBone', u.mwC || 0),
    auto: (F, u, id, m) => (m && m.ult && u && !u.arOpen && (u.mwC || 0) === 2 ? -6 : 0),
    kit: { pickY: 40, bossy: true, arLateM: ['mwrTwo', 'mwrHead', 'mwrThrow', 'mwrLast'] },
  });
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = mwrOf(F); if (u) { u.axP = 0; u.mwC = 0; } return F; };
  KITS.arMarrow.arCard = 'low'; KITS.arMarrow.arDef = def => { def.arRow = true; };
  arFights('arMarrow', 'arcoffin');
  sfkGloss([{ id: 'mwrBone', name: 'Cracked Bones', icon: 'mwrBone', short: 'Get through a whole attack clean and the giant cracks.', full: 'Block or dodge every hit of an attack clean and the giant cracks. With three cracks it comes apart, and she\'s open until her next turn while she puts it back together.' }]);
});
