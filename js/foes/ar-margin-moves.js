'use strict';
// MARGIN, BETWEEN THE PANELS (Light, round 3): moves, rule and mind (data and engine only). Body: ar-margin.js, the panels and her arm in them: ar-margin-fx.js, the half and the big move: ar-margin-up.js, tells, shapes and sounds: ar-margin-hooks.js, pictures: ar-margin-art.js. The place: js/fields-arena-pages.js. Names start with mgn.
//
// THE RULE: THE PANELS GO OFF ONE AFTER ANOTHER ALONG HER ARM, AND THE BIGGER THE PANEL, THE LONGER THE WAIT. The ink always runs at the same speed (MGN_V), so a panel's width is its time: half a second to 1.45.
//  - An attack lays out a page first, in pencil: all its panels, and who's in each of them. Then her arm comes in at the edge of the first one and the ink runs along with it. When it gets to whoever's in there, that's the hit, and it goes on into the next panel.
//  - A whole attack clean, and one side of the frame round her own gap breaks (u.mgF, icon mgnFr). With all three broken her hand's stuck in the page and she's open.
//
//   mgnOne    One Panel              one panel, one hit
//   mgnThree  Three Panels           three, one for each of you
//   mgnHang   Out of the Picture     she runs through the panel herself and swings out of the bottom of it. Twice
//   mgnBack   From the Page Before   the ink comes from the other side, and so does her hand. Two
//   mgnWide   One Picture            one panel with all three of you in it
//   mgnHalf   SHE TURNS THE PAGE     the half
//   mgnFour   A Row of Four          four, quickly
//   mgnTwo    Both Arms              one from each side, at the same time
//   mgnBoot   Her Boot               one big panel, one boot
//   mgnPages  Two Pictures           two with all three of you in them
//   mgnLast   THE DOUBLE PAGE        the big move: six panels, every one bigger than the last, and then the whole screen
//
// a.sf.st: { id, S: [{ f: when the ink gets into the panel, T: when it hits, d: how long that takes, w: how wide the panel is, r: 1 the ink runs from the right, -1 from the left, c: what comes out of it (0 a fist, 1 a hand from above, 2 a fist from behind, 3 a boot, 4 all of her) }], H, T, who, g }
// u.axP: 0 the first page, 1 the dark one, 2 it's torn and there's a sky behind it
const MGN_X = 452, MGN_V = 190;
// [how big the panels are, in seconds]. mgnTwo: [when it hits after the first one, how big, from which side]
const MGN_BT = {
  mgnOne: [[0.85], [1.25], [0.6], [1.0]], mgnThree: [[0.6, 0.75, 1.1], [1.0, 0.5, 0.7], [0.55, 1.15, 0.6]], mgnHang: [[0.8, 0.6], [0.6, 0.9], [1.0, 0.55]], mgnBack: [[0.8, 0.55], [0.55, 1.0], [1.0, 0.7]], mgnWide: [[1.0], [1.45], [0.75]],
  mgnFour: [[0.6, 0.5, 0.9, 0.5], [0.9, 0.5, 0.5, 0.75], [0.5, 0.7, 0.5, 1.1]], mgnTwo: [[[0, 1.2, 1], [0.55, 1.0, -1], [1.15, 0.6, 1]], [[0, 0.8, -1], [0.6, 1.3, 1], [1.15, 1.0, -1]], [[0, 1.0, 1], [0.5, 1.35, -1], [1.1, 1.0, 1]]], mgnBoot: [[1.3], [0.95], [1.1]], mgnPages: [[0.9, 0.7], [0.65, 1.1], [1.1, 0.6]],
};
// what comes out of each
const MGN_C = { one: [0], three: [0, 1, 0], hang: [4, 4], back: [2, 2], wide: [1], four: [0, 2, 1, 0], two: [0, 2, 0], boot: [3], pages: [1, 1] };
// SHE TURNS THE PAGE. grab: her hand's on the corner, turn: over it goes, flat: it's down, end
const MGN_HALF = { grab: 0.9, turn: 1.7, mid: 2.3, flat: 2.75, end: 4.6 };
// THE DOUBLE PAGE. left, right: the two halves slap down, pen: she draws what she's going to do, in: her arm goes in, D: how big the six are, T: when they hit, draw: the frame round the whole screen, run: the ink comes in, last: and it's here, end: from there on
const MGN_ULT = { left: 0.75, right: 1.15, pen: 1.7, in: 4.5, D: [0.45, 0.5, 0.6, 0.8, 1.0, 1.3], T: [5.4, 5.9, 6.5, 7.3, 8.3, 9.6], draw: 9.95, run: 11.0, last: 13.0, end: 5.2 };
const mgnIs = u => !!u && u.kind === 'arMargin', mgnOf = F => F && F.units.find(mgnIs);
const mgnPan = (id, i, o, d, r) => ({ T: o, f: o - d, d, w: Math.round(d * MGN_V), r: r || (id === 'back' ? -1 : 1), c: (MGN_C[id] || [0])[i] || 0 });
// every panel of an attack. The page's there for most of a second before any ink runs, and nothing hits before 2.0
function mgnPanels(id, L) {
  if (Array.isArray(L[0])) { const t0 = Math.max(2.0, 0.95 + Math.max(...L.map(([o, d]) => d - o))); return L.map(([o, d, r], i) => mgnPan(id, i, t0 + o, d, r)); }
  const gap = id === 'hang' ? 0.5 : id === 'pages' ? 0.06 : 0; let T = Math.max(id === 'hang' ? 2.2 : 2.0, 0.95 + L[0]); return L.map((d, i) => { if (i) T += d + gap; return mgnPan(id, i, T, d); });
}
// ---------------------------------------------------------------- the plans
const mgnSt = (id, L, x) => { const S = mgnPanels(id, L); return Object.assign({ id, S, H: S.map(o => o.T) }, x); }, mgnWay = (F, u, k) => axmWay(F, u, k, MGN_BT[k]);
function mgnHits(F, a, id, L, W, o) { const st = mgnSt(id, L, { g: W[0] }); axmSet(F, a, st.H.map((t, i) => axmB(a, t, W[i], i, Object.assign({ mgC: st.S[i].c }, typeof o === 'function' ? o(i) : o))), st); }
function mgnAll(F, a, id, L, str) { const st = mgnSt(id, L); axmSet(F, a, [].concat(...st.H.map((t, i) => rfeAll(F, a, t, { wt: 18, str, ranged: true, big: i === st.H.length - 1, mgI: i }))), st); }
const mgnOnePlan = (F, a, u) => mgnHits(F, a, 'one', mgnWay(F, u, 'mgnOne'), [sfkOne(a)], { wt: 16, str: AXM_STR.one, big: true });
const mgnThreePlan = (F, a, u) => mgnHits(F, a, 'three', mgnWay(F, u, 'mgnThree'), axmEach(F, 3), i => ({ big: i === 2 }));
const mgnHangPlan = (F, a, u) => mgnHits(F, a, 'hang', mgnWay(F, u, 'mgnHang'), axmWho(F, a, 2), i => ({ big: i === 1, ranged: false }));
const mgnBackPlan = (F, a, u) => mgnHits(F, a, 'back', mgnWay(F, u, 'mgnBack'), axmWho(F, a, 2), i => ({ big: i === 1 }));
const mgnFourPlan = (F, a, u) => mgnHits(F, a, 'four', mgnWay(F, u, 'mgnFour'), axmEach(F, 4), i => ({ wt: 10, str: AXM_STR.row, big: i === 3 }));
const mgnTwoPlan = (F, a, u) => mgnHits(F, a, 'two', mgnWay(F, u, 'mgnTwo'), axmEach(F, 3), i => ({ big: i === 2 }));
const mgnBootPlan = (F, a, u) => mgnHits(F, a, 'boot', mgnWay(F, u, 'mgnBoot'), [sfkOne(a)], { wt: 18, str: AXM_STR.one * 1.02, big: true });
function mgnLastPlan(F, a) { const U = MGN_ULT, W = axmWho(F, a, 6), S = U.T.map((T, i) => Object.assign(mgnPan('last', i, T, U.D[i]), { c: [0, 2, 1, 0, 2, 1][i] })); axmSet(F, a, U.T.map((t, i) => axmB(a, t, W[i], i, { wt: 12, str: AXM_STR.up, mgC: S[i].c })).concat(rfeAll(F, a, U.last, { wt: 22, str: AXM_STR.last, ranged: true, mgZ: true })), { id: 'last', S, H: U.T }); }
// ---------------------------------------------------------------- the mind
function mgnNext(F, u) {
  const m = u.mem; let id; if (u.arHalf) { m.mgU = (m.mgU || 0) + 1; id = m.mgU === 1 ? 'mgnTwo' : m.mgU === 2 ? 'mgnBoot' : m.mgU === 3 ? 'mgnPages' : sfkPick(F, u, [['mgnFour', 2.6], ['mgnTwo', 2.6], ['mgnBoot', 2.3], ['mgnPages', 2.2], ['mgnHang', 1.8], ['mgnBack', 1.3], ['mgnThree', 1.1]]); }
  else { m.mgN = (m.mgN || 0) + 1; id = m.mgN === 1 ? 'mgnOne' : m.mgN === 2 ? 'mgnThree' : sfkPick(F, u, [['mgnOne', 2.0], ['mgnThree', 2.4], ['mgnHang', 2.5], ['mgnBack', 2.3], ['mgnWide', 2.1]]); } return sfkSay(u, id);
}
axmLoad(() => {
  const ALL = axmMoves('arMargin', {
    mgnOne: ['One Panel', mgnOnePlan, { end: 1.8 }], mgnThree: ['Three Panels', mgnThreePlan, { row: true, end: 1.8 }], mgnHang: ['Out of the Picture', mgnHangPlan, { end: 2.2 }], mgnBack: ['From the Page Before', mgnBackPlan, { end: 1.8 }], mgnWide: ['One Picture', (F, a, u) => mgnAll(F, a, 'wide', mgnWay(F, u, 'mgnWide'), AXM_STR.one * 0.97), { end: 1.9 }],
    mgnFour: ['A Row of Four', mgnFourPlan, { row: true, end: 1.8 }], mgnTwo: ['Both Arms', mgnTwoPlan, { row: true, end: 1.8 }], mgnBoot: ['Her Boot', mgnBootPlan, { end: 2.0 }], mgnPages: ['Two Pictures', (F, a, u) => mgnAll(F, a, 'pages', mgnWay(F, u, 'mgnPages'), AXM_STR.few), { end: 2.0 }], mgnLast: ['THE DOUBLE PAGE', mgnLastPlan, { row: true, delay: 1.2, end: MGN_ULT.end }],
  });
  MOVES.mgnHalf = axmBare('arMargin', 'SHE TURNS THE PAGE', MGN_HALF.end, 'half');
  arEnemy('arMargin', {
    name: 'Margin, Between the Panels', hp: 90000, str: 114, spd: 46, def: 26, res: 28, stagger: 98, weak: ['fire'], resist: ['wind'], x: MGN_X, row: true, half: 'mgnHalf', big: 'mgnLast', bigAt: 0.22, late: ['mgnFour', 'mgnTwo', 'mgnBoot', 'mgnPages', 'mgnLast'],
    moves: ALL, drill: ALL, say: 'She lays out a page before she hits: one panel for every hit, with whoever it\'s for drawn in it. Then her arm goes in at the edge and the ink runs through the panels one after another, always at the same speed. When it gets to you in the picture you\'re hit out here, so block right then. A big panel takes longer than a small one. Every whole attack you get through clean breaks one side of the frame round her. When all three are broken she\'s stuck and open.',
    ai: mgnNext, set: (F, u) => { u.mem.mgN = 2; }, setHalf: (F, u, quick) => { if (quick) u.axP = 1; },
    hit: (F, u, a, b) => { if (a.id === 'mgnLast') axmLost(F, a, b, 'mgZ', MGN_ULT.T.map(t => t + 0.4)); if (b.def.mgZ && !a.sf.st.gone) { a.sf.st.gone = true; u.axP = 2; } },
    end: (F, u, a, r) => { if (!/^mgn/.test(a.id)) return; if (a.id === 'mgnHalf') { u.axP = 1; return; } if (r.n && r.all && !u.down) axmCount(F, u, 'mgF', 3, 'mgnBreak', 'frame'); },
    shut: (F, u) => { u.mgF = 0; },
    stat: (F, u, add) => add('mgnFr', u.mgF || 0),
    auto: (F, u, id, m) => (m && m.ult && u && !u.arOpen && (u.mgF || 0) === 2 ? -6 : 0),
    kit: { pickY: 58, bossy: true, arLateM: ['mgnFour', 'mgnTwo', 'mgnBoot', 'mgnPages', 'mgnLast'] },
  });
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = mgnOf(F); if (u) { u.axP = 0; u.mgF = 0; } return F; };
  KITS.arMargin.arCard = 'low'; KITS.arMargin.arDef = def => { def.arRow = true; };
  arFights('arMargin', 'arpages');
  sfkGloss([{ id: 'mgnFr', name: 'Her Frame', icon: 'mgnFr', short: 'Get through a whole attack clean and one side of it breaks.', full: 'Block or dodge every hit of an attack clean and one of the three sides of the frame round Margin breaks. When all three are broken her hand\'s stuck in the page and she\'s open until her next turn.' }]);
});
