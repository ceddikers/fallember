'use strict';
// WEIR, WHO NEVER LEFT THE WATERFALL (Light, round 2): moves, rule and mind (data and engine only). Body: ar-weir.js, the water and what's in it: ar-weir-fx.js, the half and the big move: ar-weir-up.js, tells, shapes and sounds: ar-weir-hooks.js, pictures: ar-weir-art.js. The place: js/fields-arena-falls.js. Names start with wer.
//
// THE RULE: A GAP OPENS IN THE FALLING WATER, AND WHEN IT'S DOWN AT HIS HAND HE HITS THROUGH IT. It always falls at the same speed (WER_V), so the higher up it opens, the longer you've got: half a second to 1.3.
//  - The waterfall comes down between him and you, wherever he goes. When there's one over your own head it's the same: the gap gets down to you, and that's the hit. Every gap hits at the same height (WER_HY), whichever waterfall it's in.
//  - A whole attack clean, and one of the three carp in his waterfall jumps out of it to your side (u.weC, icon werKoi). With no carp left the waterfall runs dry and he's open.
//
//   werOne    Through the Gap         one gap, one hit
//   werThree  Three Gaps              three in the same waterfall, one for each of you
//   werWalk   It Comes With Him       he walks up to two of you, and the waterfall comes along
//   werOver   He's in the Gap         up his own waterfall, and down in the gap in one over your head. Twice
//   werWide   One for All of You      a waterfall as wide as all three of you, with one gap
//   werHalf   THIRTY YEARS COME OFF   the half: he takes his hand away and lets it all come down on him
//   werFour   Four Gaps               four in a row
//   werTwo    Two Waterfalls          his own and one over your heads, both with gaps
//   werJaw    It Was Only a Carp      it swims up the waterfall. What comes down in the gap isn't one
//   werRain   And Another One         the wide one again, with two gaps
//   werLast   THE RIVER STANDS UP     the big move: he stops the water, and it goes the other way
//
// a.sf.st: { id, S: [{ f: when the gap opens, T: when it's at his hand, d: how long that takes, c: which waterfall (0 his own, 1 over whoever it's for, 2 over all of you) }], H (every T), T, who, g }
// u.axP: 0 there's moss on him, 1 it's gone, 2 the big river's gone too
const WER_X = 452, WER_V = 150, WER_HY = 236, WER_GH = 13;          // where he stands, how fast it falls, how high up his hand is, half of how high a gap is
// [how long after the first one it hits, how long it falls, which waterfall]
const WER_BT = {
  werOne: [[[0, 0.95]], [[0, 0.6]], [[0, 1.3]], [[0, 1.1]]], werThree: [[[0, 1.3], [0.55, 1.3], [1.25, 1.3]], [[0, 0.9], [0.7, 1.2], [1.2, 0.8]], [[0, 1.1], [0.5, 0.7], [1.2, 1.3]]],
  werWalk: [[[0, 0.9], [1.15, 0.75]], [[0, 0.7], [1.0, 0.65]], [[0, 1.05], [1.3, 0.9]]], werOver: [[[0, 0.95], [1.4, 0.85]], [[0, 1.05], [1.55, 1.05]], [[0, 0.8], [1.3, 0.75]]], werWide: [[[0, 0.8]], [[0, 1.05]], [[0, 0.6]]],
  werFour: [[[0, 1.3], [0.5, 1.3], [1.15, 1.3], [1.65, 1.3]], [[0, 0.9], [0.65, 0.9], [1.1, 0.7], [1.75, 1.2]], [[0, 1.1], [0.45, 1.2], [1.1, 0.7], [1.55, 0.9]]], werTwo: [[[0, 1.0, 0], [0.5, 1.05, 1], [1.2, 0.9, 0]], [[0, 0.7, 1], [0.6, 1.3, 0], [1.1, 0.8, 1]], [[0, 1.2, 0], [0.65, 0.7, 1], [1.15, 1.2, 0]]],
  werJaw: [[[0, 1.3]], [[0, 1.0]], [[0, 1.15]]], werRain: [[[0, 1.0], [0.6, 1.0]], [[0, 0.8], [0.9, 1.05]], [[0, 1.05], [0.5, 0.75]]],
};
const WER_C = { werOver: 1, werWide: 2, werRain: 2 };
// THIRTY YEARS COME OFF. take: he takes his hand away and it hits him, off: the moss is gone, up: he stands up in it, end
const WER_HALF = { take: 0.9, off: 2.0, up: 2.9, end: 4.8 };
// THE RIVER STANDS UP. stop: he stops it, G: when the carp's through each of the five gates, top: it's up, down: it isn't a carp anymore, D: how long each gap falls, T: when it's here, slow: the last gap opens, last: and it's here, end: from there on
const WER_ULT = { stop: 0.9, G: [1.9, 2.35, 2.75, 3.1, 3.4], top: 3.6, down: 4.0, D: [0.9, 0.8, 1.0, 1.0, 0.7, 0.9], T: [5.4, 5.9, 6.5, 7.8, 8.4, 8.9], slow: 10.2, last: 13.4, end: 5.4 };
const werIs = u => !!u && u.kind === 'arWeir', werOf = F => F && F.units.find(werIs);
// every gap of an attack. Nothing opens before 0.75, and nothing hits before 2.0
const werGaps = (L, c = 0, t1 = 2.0) => { const t0 = Math.max(t1, 0.75 + Math.max(...L.map(([o, d]) => d - o))); return L.map(([o, d, C]) => ({ f: t0 + o - d, T: t0 + o, d, c: C ?? c })); };
// ---------------------------------------------------------------- the plans
const werSt = (id, L, x) => { const S = werGaps(L, WER_C['wer' + id[0].toUpperCase() + id.slice(1)] || 0, id === 'over' ? 2.3 : id === 'jaw' ? 2.6 : 2.0); return Object.assign({ id, S, H: S.map(o => o.T) }, x); };
const werWay = (F, u, k) => axmWay(F, u, k, WER_BT[k]);
function werHits(F, a, id, L, W, o) { const st = werSt(id, L, { g: W[0] }); axmSet(F, a, st.H.map((t, i) => axmB(a, t, W[i], i, typeof o === 'function' ? o(i) : o)), st); }
function werAll(F, a, id, L, str) { const st = werSt(id, L); axmSet(F, a, [].concat(...st.H.map((t, i) => rfeAll(F, a, t, { wt: 18, str, ranged: true, big: i === st.H.length - 1, weI: i }))), st); }
const werOnePlan = (F, a, u) => werHits(F, a, 'one', werWay(F, u, 'werOne'), [sfkOne(a)], { wt: 16, str: AXM_STR.one, big: true });
const werThreePlan = (F, a, u) => werHits(F, a, 'three', werWay(F, u, 'werThree'), axmEach(F, 3), i => ({ big: i === 2 }));
const werWalkPlan = (F, a, u) => werHits(F, a, 'walk', werWay(F, u, 'werWalk'), axmWho(F, a, 2), i => ({ big: i === 1, ranged: false }));
const werOverPlan = (F, a, u) => werHits(F, a, 'over', werWay(F, u, 'werOver'), axmWho(F, a, 2), i => ({ big: i === 1, ranged: false }));
const werFourPlan = (F, a, u) => werHits(F, a, 'four', werWay(F, u, 'werFour'), axmEach(F, 4), i => ({ wt: 10, str: AXM_STR.row, big: i === 3 }));
const werTwoPlan = (F, a, u) => werHits(F, a, 'two', werWay(F, u, 'werTwo'), axmEach(F, 3), i => ({ big: i === 2 }));
const werJawPlan = (F, a, u) => werHits(F, a, 'jaw', werWay(F, u, 'werJaw'), [sfkOne(a)], { wt: 18, str: AXM_STR.one * 1.02, big: true });
function werLastPlan(F, a) { const U = WER_ULT, W = axmWho(F, a, 6), S = U.T.map((T, i) => ({ f: T - U.D[i], T, d: U.D[i], c: 1 })); axmSet(F, a, U.T.map((t, i) => axmB(a, t, W[i], i, { wt: 12, str: AXM_STR.up })).concat(rfeAll(F, a, U.last, { wt: 22, str: AXM_STR.last, ranged: true, weZ: true })), { id: 'last', S, H: U.T }); }
// ---------------------------------------------------------------- the mind
function werNext(F, u) {
  const m = u.mem; let id; if (u.arHalf) { m.weU = (m.weU || 0) + 1; id = m.weU === 1 ? 'werJaw' : m.weU === 2 ? 'werTwo' : m.weU === 3 ? 'werRain' : sfkPick(F, u, [['werFour', 2.6], ['werTwo', 2.6], ['werJaw', 2.4], ['werRain', 2.2], ['werOver', 1.8], ['werWalk', 1.5], ['werThree', 1.1]]); }
  else { m.weN = (m.weN || 0) + 1; id = m.weN === 1 ? 'werOne' : m.weN === 2 ? 'werThree' : sfkPick(F, u, [['werOne', 2.1], ['werThree', 2.4], ['werWalk', 2.4], ['werOver', 2.4], ['werWide', 2.1]]); } return sfkSay(u, id);
}
axmLoad(() => {
  const ALL = axmMoves('arWeir', {
    werOne: ['Through the Gap', werOnePlan, { end: 1.8 }], werThree: ['Three Gaps', werThreePlan, { row: true, end: 1.8 }], werWalk: ['It Comes With Him', werWalkPlan, { end: 2.2 }], werOver: ['He\'s in the Gap', werOverPlan, { end: 2.2 }], werWide: ['One for All of You', (F, a, u) => werAll(F, a, 'wide', werWay(F, u, 'werWide'), AXM_STR.one * 0.97), { end: 1.9 }],
    werFour: ['Four Gaps', werFourPlan, { row: true, end: 1.8 }], werTwo: ['Two Waterfalls', werTwoPlan, { row: true, end: 1.8 }], werJaw: ['It Was Only a Carp', werJawPlan, { end: 2.0 }], werRain: ['And Another One', (F, a, u) => werAll(F, a, 'rain', werWay(F, u, 'werRain'), AXM_STR.few), { end: 2.0 }], werLast: ['THE RIVER STANDS UP', werLastPlan, { row: true, delay: 1.2, end: WER_ULT.end }],
  });
  MOVES.werHalf = axmBare('arWeir', 'THIRTY YEARS COME OFF', WER_HALF.end, 'half');
  arEnemy('arWeir', {
    name: 'Weir, Who Never Left the Waterfall', hp: 90000, str: 114, spd: 42, def: 28, res: 26, stagger: 98, weak: ['storm'], resist: ['water'], x: WER_X, row: true, half: 'werHalf', big: 'werLast', bigAt: 0.22, late: ['werFour', 'werTwo', 'werJaw', 'werRain', 'werLast'],
    moves: ALL, drill: ALL, say: 'Watch the falling water, not him. A gap opens in it and comes down, always at the same speed. When it\'s level with his hand he hits through it, so block right then. If there\'s a waterfall over your own head it works the same way: the hit comes when the gap gets down to you. Every whole attack you get through clean makes one of his three carp jump out of his waterfall. When all three are out it runs dry and he\'s open.',
    ai: werNext, set: (F, u) => { u.mem.weN = 2; }, setHalf: (F, u, quick) => { if (quick) u.axP = 1; },
    hit: (F, u, a, b) => { if (a.id === 'werLast') axmLost(F, a, b, 'weZ', WER_ULT.T.map(t => t + 0.55)); if (b.def.weZ && !a.sf.st.gone) { a.sf.st.gone = true; u.axP = 2; } },
    end: (F, u, a, r) => { if (!/^wer/.test(a.id)) return; if (a.id === 'werHalf') { u.axP = 1; return; } if (r.n && r.all && !u.down) axmCount(F, u, 'weC', 3, 'werLeap', 'carp'); },
    shut: (F, u) => { u.weC = 0; },
    stat: (F, u, add) => add('werKoi', u.weC || 0),
    auto: (F, u, id, m) => (m && m.ult && u && !u.arOpen && (u.weC || 0) === 2 ? -6 : 0),
    kit: { pickY: 58, bossy: true, arLateM: ['werFour', 'werTwo', 'werJaw', 'werRain', 'werLast'] },
  });
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = werOf(F); if (u) { u.axP = 0; u.weC = 0; } return F; };
  KITS.arWeir.arCard = 'low'; KITS.arWeir.arDef = def => { def.arRow = true; };
  arFights('arWeir', 'arfalls');
  sfkGloss([{ id: 'werKoi', name: 'Three Carp', icon: 'werKoi', short: 'Get through a whole attack clean and one of the carp jumps out.', full: 'Block or dodge every hit of an attack clean and one of the three carp in Weir\'s waterfall jumps out to your side. When all three are out the waterfall runs dry and he\'s open until his next turn.' }]);
});
