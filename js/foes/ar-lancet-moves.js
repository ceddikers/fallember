'use strict';
// THE ARENA, LIGHT, last round: LANCET, OUT OF THE WINDOW (docs/plan/88-arena-salt-glass-last.md). Her rules. Her look is ar-lancet.js and -art.js, what she does is -fx.js, how she moves is -up.js, the sounds are -hooks.js. Names start with lnc.
// THE RULE: a light goes from pane to pane in the rose window, in to the middle, out of it, and the last place it lights up is the floor under you. Every step takes the same time (b). It hits on the last one. When a whole ring lights up it's for all of you.
//   lncBull     The Bull                three hits: it comes out at one end of you and runs through all three
//   lncEagles   Three Eagles            three hits: each has got its own light
//   lncLion     The Lion                two hits: it jumps on one of you, and the light goes on to somebody else
//   lncSerpent  The Serpent             one hit on all of you: whole rings, in to the middle
//   lncPass     Through the Glass       one hit: she goes into the window herself
//   lncHalf     THE FLOOR IS THE WINDOW the rose comes out of the wall. From now on it's under your feet, and the lights come in from the edge
//   lncUnder    Under You               one hit, straight up out of the floor
//   lncFour     The Four of Them        four hits: an eagle, the lion, the serpent and the bull, not always in that order
//   lncTwo      Two Lights              three hits: two lights at the same time, from two sides, and then one more
//   lncDive     In and Out              two hits: she goes into the floor, comes up under one of you and then under another
//   lncRings    The Whole Wheel         two hits on all of you: rings, twice
//   lncLast     THE WHOLE WINDOW        the big move: six of them out of a window as big as the wall, and then it lights up pane by pane, and she comes out as tall as the church
//
// a.sf.st: { id, S: [{ k: bull eagle lion serp her, n: how many panes before the last ones, b: how long one step is, N: how many steps in all, T: when it hits, c: [columns], who: [units], v: a number for which way it goes, on: it's still there for another hit, from: it comes from the one before, ring }], H, who, g }
// u.axP: 0 the rose is in the wall, 1 it's the floor, 2 the morning after. u.lnF: how many feathers are gone (0 to 3)
const LNC_X = 456, lncCol = u => Math.round(((u && u.x != null ? u.x : 262) - 210) / 52);
const LNC_BT = {
  // [step, panes, steps between the hits, which way]
  lncBull: [[0.34, 4, 0.5, 1], [0.27, 6, 0.46, -1], [0.42, 3, 0.58, 1], [0.3, 5, 0.52, -1]],
  // [step, panes, when the second and third come, counted in steps]
  lncEagles: [[0.3, 4, 2, 4], [0.26, 5, 2, 5], [0.36, 3, 2, 3.5], [0.28, 4, 3, 5]],
  lncLion: [[0.32, 5, 2], [0.26, 6, 3], [0.4, 4, 2], [0.3, 4, 3]], lncSerpent: [[0.42], [0.34], [0.52]], lncPass: [[0.3, 6], [0.38, 4], [0.25, 7]],
  lncUnder: [[0.32, 5, 'bull'], [0.42, 4, 'lion'], [0.26, 7, 'bull'], [0.36, 4, 'lion']], lncFour: [[0.28, 4, [2, 4, 6], ['eagle', 'lion', 'serp', 'bull']], [0.24, 5, [2, 5, 7], ['lion', 'eagle', 'bull', 'serp']], [0.32, 4, [2, 3.5, 5.5], ['serp', 'eagle', 'lion', 'bull']]],
  lncTwo: [[0.3, 5, 2, 5, 'eagle', 'eagle', 'bull'], [0.26, 6, 2, 4, 'lion', 'eagle', 'lion'], [0.36, 4, 1.5, 4, 'eagle', 'bull', 'eagle']], lncDive: [[0.3, 5, 3], [0.36, 4, 2], [0.25, 7, 4]], lncRings: [[0.4, 3], [0.33, 4], [0.48, 2]],
};
// at half. go: she flies up to the rose, hit: the lance goes through the middle of it, fall: it comes down, floor: it's lying there, up: she's back
const LNC_HALF = { go: 0.6, hit: 1.5, fall: 1.75, floor: 2.7, up: 3.3, end: 4.6 };
// the big move. lift: she pulls the window up out of the floor, stand: it's behind you and she's in the middle of it, T: the six, b: how long one step is for those, fill: it starts to light up pane by pane, 36 of them and the middle one, last: the light's under all of you
const LNC_ULT = { lift: 0.8, stand: 2.6, T: [5.3, 5.9, 6.7, 7.6, 8.1, 9.0], K: ['eagle', 'lion', 'eagle', 'bull', 'eagle', 'serp'], b: 0.3, n: 4, gone: 9.7, fill: 10.0, last: 13.6, end: 6.2 };
const lncIs = u => !!u && u.kind === 'arLancet', lncOf = F => F && F.units.find(lncIs);
// ---------------------------------------------------------------- the plans. In the wall the light goes over n panes, the middle one, and then it's under you: n + 1 steps. On the floor there's no middle one: n steps. It never starts before 0.85, and nothing hits before 2.1
const lncWay = (F, u, k) => axmWay(F, u, k, LNC_BT[k]), lncN = (u, n) => (u.axP ? n : n + 1), lncT0 = (N, b) => Math.max(2.1, 0.85 + N * b);
const lncS = (F, u, k, b, n, T, who, o = {}) => Object.assign({ k, b, n, N: lncN(u, n), T, who, c: who.map(lncCol), v: Math.floor(F.rng() * 1000) }, o);
function lncSet(F, a, id, S, o) { axmSet(F, a, [].concat(...S.map((s, i) => { const x = Object.assign({ lnK: s.k }, typeof o === 'function' ? o(i) : o); return s.who.length > 1 ? rfeAll(F, a, s.T, Object.assign({ wt: 18, str: AXM_STR.few, ranged: true, big: i === S.length - 1 }, x)) : axmB(a, s.T, s.who[0], i, x); })), { id, S, H: S.map(s => s.T), g: S[0].who[0] }); }
const lncBullPlan = (F, a, u) => { const [b, n, g, d] = lncWay(F, u, 'lncBull'), W = F.living('hero').slice().sort((p, q) => (lncCol(p) - lncCol(q)) * d), T = lncT0(lncN(u, n), b); while (W.length < 3 && W.length > 1) W.push(W[W.length - 2]); lncSet(F, a, 'bull', W.map((w, i) => lncS(F, u, 'bull', b, n, T + i * g, [w], { on: i < W.length - 1, from: i })), i => ({ big: i === W.length - 1, wt: 14 })); };
const lncEaglesPlan = (F, a, u) => { const [b, n, p, q] = lncWay(F, u, 'lncEagles'), T = lncT0(lncN(u, n), b), W = axmEach(F, 3); lncSet(F, a, 'eagles', [0, p, q].map((o, i) => lncS(F, u, 'eagle', b, n, T + o * b, [W[i]])), i => ({ big: i === 2 })); };
const lncLionPlan = (F, a, u) => { const [b, n, g] = lncWay(F, u, 'lncLion'), W = axmWho(F, a, 2), T = lncT0(lncN(u, n), b); lncSet(F, a, 'lion', [lncS(F, u, 'lion', b, n, T, [W[0]], { on: 1 }), lncS(F, u, 'lion', b, g, T + g * b, [W[1]], { from: 1, N: g })], i => ({ big: i === 1 })); };
const lncSerpentPlan = (F, a, u) => { const [b] = lncWay(F, u, 'lncSerpent'); lncSet(F, a, 'serpent', [lncS(F, u, 'serp', b, 3, lncT0(4, b), F.living('hero').slice(), { ring: 1 })], { str: AXM_STR.one * 0.97 }); };
const lncPassPlan = (F, a, u) => { const [b, n] = lncWay(F, u, 'lncPass'); lncSet(F, a, 'pass', [lncS(F, u, 'her', b, n, Math.max(2.3, lncT0(lncN(u, n), b)), [sfkOne(a)])], { wt: 18, str: AXM_STR.one, big: true }); };
const lncUnderPlan = (F, a, u) => { const [b, n, k] = lncWay(F, u, 'lncUnder'); lncSet(F, a, 'under', [lncS(F, u, k, b, n, lncT0(n, b), [sfkOne(a)])], { wt: 18, str: AXM_STR.one * 1.02, big: true }); };
const lncFourPlan = (F, a, u) => { const [b, n, O, K] = lncWay(F, u, 'lncFour'), T = lncT0(n, b), W = axmEach(F, 4); lncSet(F, a, 'four', [0, ...O].map((o, i) => lncS(F, u, K[i], b, n, T + o * b, [W[i]])), i => ({ wt: 10, str: AXM_STR.row, big: i === 3 })); };
const lncTwoPlan = (F, a, u) => { const [b, n, p, q, ...K] = lncWay(F, u, 'lncTwo'), T = lncT0(n, b), W = axmEach(F, 3); lncSet(F, a, 'two', [0, p, q].map((o, i) => lncS(F, u, K[i], b, i < 2 ? n + (i ? Math.floor(p) : 0) : n, T + o * b, [W[i]], { side: i < 2 ? (i ? 1 : -1) : 0 })), i => ({ big: i === 2 })); };
const lncDivePlan = (F, a, u) => { const [b, n, g] = lncWay(F, u, 'lncDive'), W = axmWho(F, a, 2), T = Math.max(2.3, lncT0(n, b)); lncSet(F, a, 'dive', [lncS(F, u, 'her', b, n, T, [W[0]], { on: 1 }), lncS(F, u, 'her', b, g, T + Math.max(g * b, 0.7), [W[1]], { from: 1, b: Math.max(g * b, 0.7) / g })], i => ({ big: i === 1, wt: 15 })); };
const lncRingsPlan = (F, a, u) => { const [b, g] = lncWay(F, u, 'lncRings'), H = F.living('hero').slice(), T = lncT0(4, b); lncSet(F, a, 'rings', [lncS(F, u, 'spire', b, 4, T, H, { ring: 1 }), lncS(F, u, 'spire', b, 4, T + g * b, H, { ring: 1 })], { str: AXM_STR.few }); };
function lncLastPlan(F, a, u) {
  const U = LNC_ULT, W = axmEach(F, 6), S = U.T.map((T, i) => lncS(F, u, U.K[i], U.b, U.n, T, [W[i]], { N: U.n + 1 }));
  axmSet(F, a, S.map((s, i) => axmB(a, s.T, W[i], i, { wt: 12, str: AXM_STR.up, lnK: s.k })).concat(rfeAll(F, a, U.last, { wt: 22, str: AXM_STR.last, ranged: true, lnZ: true })), { id: 'last', S, H: U.T });
}
// ---------------------------------------------------------------- the mind
function lncNext(F, u) {
  const m = u.mem; let id; if (u.arHalf) { m.lnU = (m.lnU || 0) + 1; id = m.lnU === 1 ? 'lncUnder' : m.lnU === 2 ? 'lncFour' : m.lnU === 3 ? 'lncRings' : sfkPick(F, u, [['lncUnder', 2.2], ['lncFour', 2.6], ['lncTwo', 2.6], ['lncDive', 2.5], ['lncRings', 2.3], ['lncBull', 1.4], ['lncLion', 1.3]]); }
  else { m.lnN = (m.lnN || 0) + 1; id = m.lnN === 1 ? 'lncBull' : m.lnN === 2 ? 'lncEagles' : m.lnN === 3 ? 'lncSerpent' : m.lnN === 4 ? 'lncPass' : sfkPick(F, u, [['lncBull', 2.3], ['lncEagles', 2.4], ['lncLion', 2.4], ['lncSerpent', 2.1], ['lncPass', 2.1]]); } return sfkSay(u, id);
}
axmLoad(() => {
  const ALL = axmMoves('arLancet', {
    lncBull: ['The Bull', lncBullPlan, { row: true, end: 1.9 }], lncEagles: ['Three Eagles', lncEaglesPlan, { row: true, end: 1.8 }], lncLion: ['The Lion', lncLionPlan, { end: 1.9 }], lncSerpent: ['The Serpent', lncSerpentPlan, { end: 2.0 }], lncPass: ['Through the Glass', lncPassPlan, { end: 2.2 }],
    lncUnder: ['Under You', lncUnderPlan, { end: 2.0 }], lncFour: ['The Four of Them', lncFourPlan, { row: true, end: 1.8 }], lncTwo: ['Two Lights', lncTwoPlan, { row: true, end: 1.8 }], lncDive: ['In and Out', lncDivePlan, { end: 2.2 }], lncRings: ['The Whole Wheel', lncRingsPlan, { end: 2.0 }],
    lncLast: ['THE WHOLE WINDOW', lncLastPlan, { row: true, delay: 1.2, end: LNC_ULT.end }],
  });
  const LATE = ['lncUnder', 'lncFour', 'lncTwo', 'lncDive', 'lncRings', 'lncLast']; MOVES.lncHalf = axmBare('arLancet', 'THE FLOOR IS THE WINDOW', LNC_HALF.end, 'half');
  arEnemy('arLancet', {
    name: 'Lancet, Out of the Window', hp: 106000, str: 114, spd: 54, def: 27, res: 31, stagger: 110, weak: ['frost'], resist: ['light'], x: LNC_X, row: true, half: 'lncHalf', big: 'lncLast', bigAt: 0.22, late: LATE,
    moves: ALL, drill: ALL, say: 'She was in a church window until she broke it from the inside. The blue panes of one of her wings came off and turned into a bull. A light goes from pane to pane in the round window, in to the middle, and then it\'s under your feet. Every step takes the same time, and it hits on the last one. When a whole ring lights up, it\'s for all of you. Every whole attack you get through clean breaks feathers out of her red wing. With three gone she can\'t stay up.',
    ai: lncNext, set: (F, u) => { u.mem.lnN = 4; }, setHalf: (F, u, quick) => { if (quick) u.axP = 1; },
    hit: (F, u, a, b) => { if (a.id === 'lncLast') axmLost(F, a, b, 'lnZ', LNC_ULT.T.map(t => t + 0.4)); if (b.def.lnZ && !a.sf.st.gone) { a.sf.st.gone = true; u.axP = 2; } },
    end: (F, u, a, r) => { if (!/^lnc/.test(a.id)) return; if (a.id === 'lncHalf') { u.axP = 1; return; } if (r.n && r.all && !u.down) axmCount(F, u, 'lnF', 3, 'lncCrack', 'grounded'); },
    shut: (F, u) => { u.lnF = 0; },
    stat: (F, u, add) => add('lncFeather', u.lnF || 0),
    auto: (F, u, id, m) => (m && m.ult && u && !u.arOpen && (u.lnF || 0) === 2 ? -6 : 0),
    kit: { pickY: 62, bossy: true, arLateM: LATE },
  });
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = lncOf(F); if (u) { u.axP = 0; u.lnF = 0; } return F; };
  KITS.arLancet.arCard = 'low'; KITS.arLancet.arDef = def => { def.arRow = true; };
  arFights('arLancet', 'archurch');
  sfkGloss([{ id: 'lncFeather', name: 'Broken Feathers', icon: 'lncFeather', short: 'Get through a whole attack clean and feathers break out of her wing.', full: 'Block or dodge every hit of an attack clean and some of the feathers in Lancet\'s red wing break. When it\'s happened three times she comes down, and she\'s open until her next turn.' }]);
});
