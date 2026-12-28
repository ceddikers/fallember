'use strict';
// SALVO, BEFORE THE BANG (Light, round 1): moves, rule and mind (data and engine only). Body: ar-salvo.js, the flashes and what runs along the floor from them: ar-salvo-fx.js, the half and the big move: ar-salvo-up.js, tells, shapes and sounds: ar-salvo-hooks.js, pictures: ar-salvo-art.js. The place: js/fields-arena-fuse.js. Names start with slv.
//
// THE RULE: YOU SEE THE HIT FIRST, AND IT LANDS WHEN THE BANG GETS THERE. The farther away the flash is, the longer that takes: half a second when it's right next to you, 1.4 when it's out on the horizon. It always goes at the same speed.
//  - Salvo runs to where the hit goes off, so they're as small as the wait is long. The bang comes over the floor from there: a crest of dust and light, and when it's at your feet it hits.
//  - A whole attack clean, and one of the three shells on their belt is a dud (u.slS, icon slvShell). With no shells left they're open.
//  - The braid's a fuse. It's as long as they have health left, and when it's burned down the big move comes.
//
//   slvOne    Flash, Then Bang     one punch, somewhere out there
//   slvThree  Three in a Row       three of them from three places, one for each of you
//   slvGone   Already Gone         three flashes behind you, all but at once. The bangs aren't
//   slvKick   Down From the Sky    a kick up in the sky, and one on the ground
//   slvShells One for All of You  one goes up, and it's for everybody
//   slvHalf   THE MASK COMES DOWN  the half: they pull the mask over their face, and the whole sky's got one
//   slvFour   Four Flashes         four places in a row, near and far
//   slvBoth   Both Fists           two flashes, and the one you saw last can be here first
//   slvBig    From the Horizon     a punch as far away as it goes
//   slvRow    The Whole Row        a fuse along the floor, and then it's all of you
//   slvLast   THE BRAID RUNS OUT   the big move: seven across the sky, and then the whole horizon
//
// a.sf.st: { id, S: [{ f: when you see it, T: when it's here, d: how long that takes, k: how far away it is, 0 to 1 }], H (every T), T, who, g }
// u.axP: 0 the mask's on the side of their head, 1 it's on, 2 the braid's gone
const SLV_X = 452;
// [how long after the first one it hits, how long it takes to get here]
const SLV_BT = {
  slvOne: [[[0, 0.8]], [[0, 0.5]], [[0, 1.4]], [[0, 1.1]]], slvThree: [[[0, 0.6], [0.75, 1.0], [1.5, 1.4]], [[0, 1.3], [0.55, 0.7], [1.4, 1.0]], [[0, 1.0], [0.6, 1.2], [1.3, 0.5]]], slvGone: [[[0, 0.5], [0.6, 0.95], [1.15, 1.35]], [[0, 0.7], [0.5, 1.05], [1.1, 1.5]], [[0, 0.5], [0.5, 0.85], [1.0, 1.2]]],
  slvKick: [[[0, 1.3], [0.9, 0.55]], [[0, 0.9], [0.7, 0.7]], [[0, 1.1], [1.1, 0.5]]], slvShells: [[[0, 0.7]], [[0, 1.35]], [[0, 1.0]]],
  slvFour: [[[0, 0.9], [0.55, 1.0], [1.05, 0.5], [1.7, 0.8]], [[0, 0.5], [0.6, 0.8], [1.1, 1.0], [1.75, 0.6]], [[0, 1.2], [0.5, 0.6], [1.15, 0.9], [1.65, 0.5]]], slvBoth: [[[0, 0.6], [0.55, 1.4]], [[0, 0.9], [0.5, 0.7]], [[0, 0.5], [0.6, 1.4]]], slvBig: [[[0, 1.4]], [[0, 1.0]], [[0, 1.2]]], slvRow: [[[0, 0.8]], [[0, 1.2]], [[0, 0.55]]],
};
// THE MASK COMES DOWN. on: it's over their face, sky: and there's one in the sky, bang: you hear that, end
const SLV_HALF = { on: 0.95, sky: 1.5, bang: 2.9, end: 5.0 };
// THE BRAID RUNS OUT. drop: the spark falls in the floor, D: how far off each of the seven is, T: when it's here, white: the whole horizon goes, last: and here it comes, end: from there on
const SLV_ULT = { drop: 2.7, D: [0.9, 0.7, 1.2, 0.6, 1.4, 0.5, 1.1], T: [5.6, 6.2, 7.0, 7.45, 8.4, 8.9, 9.8], white: 11.0, last: 14.0, end: 5.2 };
const slvIs = u => !!u && u.kind === 'arSalvo', slvOf = F => F && F.units.find(slvIs), slvFar = d => clamp((d - 0.5) / 0.9, 0, 1.1);
// every flash of an attack. Nothing goes off before 1.25, and nothing hits before 1.95
const slvShots = L => { const t0 = Math.max(1.95, 1.25 + Math.max(...L.map(([o, d]) => d - o))); return L.map(([o, d]) => ({ f: t0 + o - d, T: t0 + o, d, k: slvFar(d) })); };
// ---------------------------------------------------------------- the plans
const slvSt = (id, L, x) => { const S = slvShots(L); return Object.assign({ id, S, H: S.map(o => o.T) }, x); };
const slvWay = (F, u, k) => axmWay(F, u, k, SLV_BT[k]);
function slvHits(F, a, id, L, W, o) { const st = slvSt(id, L, { g: W[0] }); axmSet(F, a, st.H.map((t, i) => axmB(a, t, W[i], i, typeof o === 'function' ? o(i) : o)), st); }
function slvAll(F, a, id, L) { const st = slvSt(id, L); axmSet(F, a, rfeAll(F, a, st.H[0], { wt: 18, str: AXM_STR.one * 0.97, ranged: true, big: true }), st); }
const slvOnePlan = (F, a, u) => slvHits(F, a, 'one', slvWay(F, u, 'slvOne'), [sfkOne(a)], { wt: 16, str: AXM_STR.one, big: true });
const slvThreePlan = (F, a, u) => slvHits(F, a, 'three', slvWay(F, u, 'slvThree'), axmEach(F, 3), i => ({ big: i === 2 }));
const slvGonePlan = (F, a, u) => slvHits(F, a, 'gone', slvWay(F, u, 'slvGone'), axmEach(F, 3), i => ({ big: i === 2 }));
const slvKickPlan = (F, a, u) => slvHits(F, a, 'kick', slvWay(F, u, 'slvKick'), axmWho(F, a, 2), i => ({ big: i === 1 }));
const slvFourPlan = (F, a, u) => slvHits(F, a, 'four', slvWay(F, u, 'slvFour'), axmEach(F, 4), i => ({ wt: 10, str: AXM_STR.row, big: i === 3 }));
const slvBothPlan = (F, a, u) => slvHits(F, a, 'both', slvWay(F, u, 'slvBoth'), axmWho(F, a, 2), i => ({ big: i === 1, str: AXM_STR.few * 1.03 }));
const slvBigPlan = (F, a, u) => slvHits(F, a, 'big', slvWay(F, u, 'slvBig'), [sfkOne(a)], { wt: 18, str: AXM_STR.one * 1.02, big: true });
function slvLastPlan(F, a) { const U = SLV_ULT, W = axmWho(F, a, 7), S = U.T.map((T, i) => ({ f: T - U.D[i], T, d: U.D[i], k: slvFar(U.D[i]) })); axmSet(F, a, U.T.map((t, i) => axmB(a, t, W[i], i, { wt: 12, str: AXM_STR.up })).concat(rfeAll(F, a, U.last, { wt: 22, str: AXM_STR.last, ranged: true, slZ: true })), { id: 'last', S, H: U.T }); }
// ---------------------------------------------------------------- the mind
function slvNext(F, u) {
  const m = u.mem; let id; if (u.arHalf) { m.slU = (m.slU || 0) + 1; id = m.slU === 1 ? 'slvRow' : m.slU === 2 ? 'slvBoth' : m.slU === 3 ? 'slvFour' : sfkPick(F, u, [['slvFour', 2.7], ['slvBoth', 2.5], ['slvBig', 2.3], ['slvRow', 2.2], ['slvGone', 1.6], ['slvKick', 1.5], ['slvThree', 1.2]]); }
  else { m.slN = (m.slN || 0) + 1; id = m.slN === 1 ? 'slvOne' : m.slN === 2 ? 'slvThree' : sfkPick(F, u, [['slvOne', 2.2], ['slvThree', 2.4], ['slvGone', 2.3], ['slvKick', 2.3], ['slvShells', 2.0]]); } return sfkSay(u, id);
}
axmLoad(() => {
  const ALL = axmMoves('arSalvo', {
    slvOne: ['Flash, Then Bang', slvOnePlan, { end: 1.8 }], slvThree: ['Three in a Row', slvThreePlan, { row: true, end: 1.8 }], slvGone: ['Already Gone', slvGonePlan, { row: true, end: 1.9 }], slvKick: ['Down From the Sky', slvKickPlan, { end: 1.8 }], slvShells: ['One for All of You', (F, a, u) => slvAll(F, a, 'shells', slvWay(F, u, 'slvShells')), { end: 1.9 }],
    slvFour: ['Four Flashes', slvFourPlan, { row: true, end: 1.8 }], slvBoth: ['Both Fists', slvBothPlan, { end: 1.8 }], slvBig: ['From the Horizon', slvBigPlan, { end: 1.9 }], slvRow: ['The Whole Row', (F, a, u) => slvAll(F, a, 'row', slvWay(F, u, 'slvRow')), { end: 2.0 }], slvLast: ['THE BRAID RUNS OUT', slvLastPlan, { row: true, delay: 1.2, end: SLV_ULT.end }],
  });
  MOVES.slvHalf = axmBare('arSalvo', 'THE MASK COMES DOWN', SLV_HALF.end, 'half');
  arEnemy('arSalvo', {
    name: 'Salvo, Before the Bang', hp: 82000, str: 112, spd: 48, def: 26, res: 26, stagger: 98, weak: ['earth'], resist: ['fire'], x: SLV_X, row: true, half: 'slvHalf', big: 'slvLast', bigAt: 0.22, late: ['slvFour', 'slvBoth', 'slvBig', 'slvRow', 'slvLast'],
    moves: ALL, drill: ALL, say: 'You see the flash first. The hit comes with the bang, and the farther away the flash was, the longer that takes. Watch the crest of dust that comes over the floor from it, and block when it\'s at your feet. It always goes at the same speed. Every whole attack you get through clean makes one of the shells on their belt a dud. With all three gone they\'re open. The braid is a fuse, and when it\'s burned down, look out.',
    ai: slvNext, set: (F, u) => { u.mem.slN = 2; }, setHalf: (F, u, quick) => { if (quick) u.axP = 1; },
    hit: (F, u, a, b) => { if (a.id === 'slvLast') axmLost(F, a, b, 'slZ', SLV_ULT.T.map(t => t + 0.55)); if (b.def.slZ && !a.sf.st.gone) { a.sf.st.gone = true; u.axP = 2; } },
    end: (F, u, a, r) => { if (!/^slv/.test(a.id)) return; if (a.id === 'slvHalf') { u.axP = 1; return; } if (r.n && r.all && !u.down) axmCount(F, u, 'slS', 3, 'slvDud', 'shells'); },
    shut: (F, u) => { u.slS = 0; },
    stat: (F, u, add) => add('slvShell', u.slS || 0),
    auto: (F, u, id, m) => (m && m.ult && u && !u.arOpen && (u.slS || 0) === 2 ? -6 : 0),
    kit: { pickY: 56, bossy: true, arLateM: ['slvFour', 'slvBoth', 'slvBig', 'slvRow', 'slvLast'] },
  });
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = slvOf(F); if (u) { u.axP = 0; u.slS = 0; } return F; };
  KITS.arSalvo.arCard = 'low'; KITS.arSalvo.arDef = def => { def.arRow = true; };
  arFights('arSalvo', 'arfuse');
  sfkGloss([{ id: 'slvShell', name: 'Three Shells', icon: 'slvShell', short: 'Get through a whole attack clean and one of the shells is a dud.', full: 'Block or dodge every hit of an attack clean and one of the three shells on Salvo\'s belt goes out. When all three are out they\'re open until their next turn.' }]);
});
