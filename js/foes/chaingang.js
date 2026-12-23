'use strict';
// THE CHAIN GANG, drawn: both of them in one picture, the chain between, their effects, sounds, entrance and fall (moves: chaingang-moves.js). The look
// picked 2026-12-19 (A, the Long and the Short: docs/look/foes/area3act2/7-chain-gang.png).
//
// The Long one has cast.js's pose channels; wa: where his sledge points, k0 how far down the handle he has it, lx: where he stands. The Short one has his
// own, each with an s in front; sx sy: where he is from the middle of them (sy off the floor), sr: his whole body laid back (1: on his back), pk: 1 he has
// the pick, 0 the Long one does.

const CGN_L = clbPerson({ cloth: ['#140e10', '#3c2c2c', '#685048', '#a08470'], red: ['#3c1408', '#8c3c10', '#e07c24', '#ffc878'], skin: ['#3c2018', '#885038', '#b87c54', '#dcac80'], dims: { hip: 23, sh: 14.6, thigh: 10.4, shin: 11, headUp: 29, arm: 12.5, step: 13, lift: 5 }, pal: { J: '#181214', W: '#3c3034', V: '#685c5c' }, ramps: EDG_R });
CGN_L.head = clbHead(['.........JJJJJJ.........', '.......JJWWWWWWJ........', '......JWWVVWWWWWJ.......', '......rRRRRRRRRRRr......', '......JsSSSSSSSSSS......', '......JsJJJSSSJJJS......', '......ssSeeSSSSeeS......', '......ssSSSSSTTSSS......', '......JsSSsSSTTsSS......', '......JWWJWWWWWWWJ......', '.......JWWWJJJJWWJ......', '.......JWVWWWWWVWJ......', '........JWVWWWVWJ.......', '.........JJWWWJJ........']);
CGN_L.torso = clbTorso(CLB_TM, { 0: '.....1sSSs1.....', 1: '...12sSSSSs21...', 2: '..1223sSSs3221..' });
const CGN_S = clbPerson({ cloth: ['#3c1408', '#8c3c10', '#e07c24', '#ffc878'], red: ['#140e10', '#3c2c2c', '#685048', '#a08470'], skin: CLB_PALE, dims: { hip: 13, sh: 10.6, thigh: 5.6, shin: 6, headUp: 27, arm: 8, step: 8, lift: 3 }, pal: { J: '#2c1410', W: '#7c3818', V: '#c8642c' }, ramps: EDG_R });
CGN_S.head = clbHead(['........J.J.J...........', '......JWJWVJWJ..........', '.....JWVWWVWWWVWJ.......', '....JWVWWVWWWWWVWJ......', '....JWWVJsssSSSSs.......', '....JWVWJsSSSSSSSS......', '.....JWJasSJJSSJJS......', '......J.ssSekSSekS......', '........ssSSSSTTSS......', '........sSSSSSSSs.......', '........aSSSSSSa........', '.........asSSSa.........', '..........saaa..........']);
CGN_S.torso = clbTorso(CLB_TM, { 14: '..123344443321..', 15: '................' });

const CGN_SHORT = ['sff', 'sfb', 'sffy', 'slean', 'stip', 'sdrop', 'srHx', 'srHy', 'slHx', 'slHy', 'swa', 'sx', 'sy', 'sr'];
const CGN_POSES = (function () {
  const b = edgPoser(Object.assign({}, CAST_BASE, EDG_STAND, { ff: 9, fb: -8, lean: 3, tip: 6, rHx: -8, rHy: -45, lHx: 14, lHy: -22, wa: -146, k0: -20, lx: -14, pk: 1, sff: 6, sfb: -6, sffy: 0, slean: 2, stip: 2, sdrop: 0, srHx: 9, srHy: -22, slHx: 7, slHy: -12, swa: -78, sx: 25, sy: 0, sr: 0 })), P = { idle: b({}) }; P.home = P.idle;
  const runS = (a, c) => ({ sff: a, sfb: -a, slean: 10, stip: -4, srHx: 12 - c, srHy: -20, slHx: -4 + c, slHy: -18, swa: -150 });
  P.cgStep = b({ adv: 0.7, ff: 15, fb: -12, drop: 3, lean: 8, sff: 9, sfb: -8, slean: 8, sdrop: 2, rHx: -10, rHy: -42, wa: -158 });
  // ---- the pick low, the sledge high
  P.cgLowA = b({ adv: 1, ff: 10, fb: -12, drop: 4, lean: 0, rHx: -10, rHy: -46, lHx: 0, lHy: -40, wa: -152, srHx: -7, srHy: -28, slHx: 1, slHy: -26, swa: -132, slean: -8, sdrop: 2, sff: 8, sfb: -9, sx: 26 });
  P.cgLow = b({ srHx: 15, srHy: -15, slHx: 10, slHy: -16, swa: 12, slean: 10, stip: 8, sdrop: 4, sff: 13, sfb: -9, sx: 31, lean: -2 }, P.cgLowA);
  P.cgLowF = b({ srHy: -12, swa: 24, sdrop: 5 }, P.cgLow);
  P.cgHighA = b({ lean: -9, tip: -4, rHx: -6, rHy: -54, lHx: 2, lHy: -50, wa: -134, lx: -8, drop: 2, sx: 28, sdrop: 5 }, P.cgLowF);
  P.cgHigh = b({ lx: 8, ff: 16, fb: -13, drop: 4, lean: 13, tip: 8, rHx: 19, rHy: -44, lHx: 13, lHy: -40, wa: 8, k0: -16, sx: 24, sdrop: 8, stip: -10 }, P.cgLowF);
  P.cgHighF = b({ rHx: 18, rHy: -34, lHx: 12, lHy: -32, wa: 38, drop: 6, lean: 15 }, P.cgHigh);
  P.cgBothA = b({ adv: 0.95, lx: -4, ff: 10, fb: -12, drop: 1, lean: -11, tip: -6, rHx: -3, rHy: -57, lHx: 4, lHy: -54, wa: -118, k0: -18, sx: 24, slean: -11, stip: -8, sdrop: 0, srHx: -3, srHy: -34, slHx: 3, slHy: -32, swa: -118, sff: 8, sfb: -9 });
  P.cgBoth = b({ adv: 1, lx: 4, ff: 17, fb: -13, drop: 8, lean: 14, tip: 12, rHx: 20, rHy: -32, lHx: 14, lHy: -30, wa: 22, k0: -18, sx: 31, slean: 13, stip: 10, sdrop: 4, srHx: 15, srHy: -18, slHx: 10, slHy: -18, swa: 10, sff: 13, sfb: -10 });
  P.cgBothF = b({ rHy: -26, lHy: -25, wa: 42, drop: 10, srHy: -14, swa: 30, sdrop: 5 }, P.cgBoth);
  P.cgHome = b({ adv: 0.25, ff: -9, fb: 12, lean: -3, sff: -6, sfb: 7, slean: -2, sx: 24 });
  // ---- he throws him
  P.cgGrab = b({ adv: 0.6, ff: 12, fb: -10, drop: 8, lean: 14, tip: 16, rHx: 22, rHy: -24, lHx: 28, lHy: -28, k0: -20, wa: 100, sx: 18, slean: -2, stip: -14, srHx: 10, srHy: -34, slHx: -6, slHy: -32, pk: 0.2 });
  P.cgSwing = b({ adv: 1, ff: 9, fb: -14, drop: 7, lean: -15, tip: -6, rHx: -21, rHy: -34, lHx: -13, lHy: -38, wa: 100, sx: -38, sy: 22, sr: 0.35, slean: -8, stip: -10, srHx: 12, srHy: -36, slHx: -10, slHy: -34, sff: 8, sfb: 3, pk: 0.2 });
  P.cgThrow = b({ adv: 1, ff: 18, fb: -13, drop: 5, lean: 16, tip: 4, rHx: 24, rHy: -46, lHx: 19, lHy: -50, wa: 100, sx: 34, sy: 36, sr: 0.8, slean: -8, stip: 6, srHx: -8, srHy: -38, slHx: -12, slHy: -34, sff: 14, sfb: 12, sffy: 4, pk: 0.2 });
  P.cgKick = b({ adv: 1, lean: 12, rHx: 21, rHy: -38, lHx: 16, lHy: -42, sx: 124, sy: 20, sr: 1, sff: 17, sfb: 15 }, P.cgThrow);
  P.cgKickF = b({ sx: 112, sy: 30, sr: 0.8, sff: 8, sfb: 6, stip: 20, srHx: -14, srHy: -30 }, P.cgKick);
  P.cgFetchA = b({ adv: 1, ff: 14, fb: -13, drop: 6, lean: 4, tip: 8, rHx: 20, rHy: -20, lHx: 14, lHy: -18, wa: 100, sx: 104, sy: 0, sr: 1, sff: 9, sfb: 4, srHx: -12, srHy: -24, slHx: 10, slHy: -24, stip: 10, pk: 0.2 });
  P.cgFetch = b({ adv: 0.7, lean: -14, drop: 9, rHx: 0, rHy: -20, lHx: -6, lHy: -18, sx: 30, sy: 0, sr: 1, ff: 18, fb: -8 }, P.cgFetchA);
  P.cgDust = b({ adv: 0.5, sx: 25, sr: 0, sdrop: 3, stip: -14, srHx: 9, srHy: -20, slHx: 12, slHy: -22, tip: 16, pk: 0.2 });
  // ---- round you all with the chain
  P.cgNod = b({ tip: 18, lean: 5, stip: -18, slean: -4, srHx: 10, srHy: -26 });
  P.cgRunA = b(Object.assign({ sx: 66, sy: 22, tip: 10, drop: 4 }, runS(9, 4))); P.cgRunB = b(Object.assign({ sx: 136, sy: 38, drop: 5, lean: 0 }, runS(-9, -4))); P.cgRunC = b(Object.assign({ sx: 214, sy: 44, drop: 6, lean: -4 }, runS(9, 4)));
  P.cgTight = b({ ff: 16, fb: -8, drop: 9, lean: -12, tip: -4, rHx: 6, rHy: -24, lHx: 0, lHy: -22, wa: 110, sx: 262, sy: 30, sff: 5, sfb: -10, slean: 12, stip: 6, sdrop: 4, srHx: -6, srHy: -18, slHx: -9, slHy: -16, swa: 60, pk: 1 });
  P.cgSlack = b({ lean: -7, drop: 7, rHx: 9, lHx: 3, slean: 6, srHx: -2, slHx: -5, sdrop: 2 }, P.cgTight); P.cgSlackB = b({ lean: 2, drop: 5, rHx: 14, lHx: 8, tip: 8, slean: -2, sx: 256, stip: -8 }, P.cgSlack);
  P.cgTug = b({ lean: -19, drop: 13, rHx: -2, rHy: -19, lHx: -8, lHy: -17, slean: 20, sx: 268, sdrop: 6, sff: 9, sfb: -13 }, P.cgTight); P.cgTugF = b({ lean: -15, drop: 11, slean: 15, sx: 265 }, P.cgTug);
  P.cgPull = b({ lean: -17, drop: 11, rHx: 0, rHy: -20, lHx: -6, lHy: -18, sx: 268, sy: -44, slean: 16, sff: -8, sfb: 8 }, P.cgTight);
  P.cgPullF = b({ sx: 250, sy: -50, sdrop: 3, sff: 8, sfb: -8, lean: -14 }, P.cgPull);
  P.cgBackA = b(Object.assign({ sx: 160, sy: -44, drop: 4 }, runS(-9, 4), { slean: -8 })); P.cgBackB = b(Object.assign({ sx: 74, sy: -20, drop: 2 }, runS(9, -4), { slean: -8 }));
  // ---- on his own. (The Short one's channels are put right in state)
  const L = edgPoser(b({ lx: 0, ff: 10, fb: -10, drop: 5, lean: 9, tip: 18, rHx: 12, rHy: -22, lHx: 15, lHy: -17, wa: 62, k0: -14, pk: 0 }));
  P.lateIdle = L({});
  P.cgLTake = L({ drop: 8, lean: 10, tip: 16, rHx: 8, rHy: -14, lHx: 2, lHy: -12, wa: 150 });
  P.cgLHaul = L({ ff: 14, fb: -12, drop: 8, lean: -14, tip: -6, rHx: -19, rHy: -30, lHx: -13, lHy: -26, wa: 150 });
  P.cgLRound = L({ ff: 18, fb: -13, drop: 8, lean: 13, tip: 4, rHx: 23, rHy: -30, lHx: 18, lHy: -26, wa: 150 }); P.cgLRoundB = L({ rHx: 12, rHy: -34, lHx: 20, lHy: -32, lean: 4 }, P.cgLRound);
  P.cgLStep = L({ adv: 0.8, ff: 15, fb: -13, lean: 12, rHx: 8, rHy: -24, wa: 76 });
  P.cgLWind = L({ adv: 1, ff: 10, fb: -14, drop: 6, lean: -10, tip: 0, rHx: -16, rHy: -28, lHx: -8, lHy: -30, wa: 190, k0: -16 });
  P.cgLSide = L({ adv: 1, ff: 18, fb: -13, drop: 8, lean: 12, tip: 6, rHx: 20, rHy: -32, lHx: 15, lHy: -30, wa: 2, k0: -16 }); P.cgLSideF = L({ rHx: 10, rHy: -38, lHx: 16, lHy: -36, wa: -34, lean: 8 }, P.cgLSide);
  P.cgLPickA = L({ adv: 1, ff: 12, fb: -14, drop: 5, lean: -8, tip: -4, rHx: -13, rHy: -22, lHx: -3, lHy: -52, wa: 120, k0: -8 });
  P.cgLPick = L({ adv: 1, ff: 18, fb: -14, drop: 9, lean: 15, tip: 10, rHx: -10, rHy: -22, lHx: 23, lHy: -30, wa: 130, k0: -8 }); P.cgLPickF = L({ lHy: -23, drop: 11, lean: 17 }, P.cgLPick);
  P.cgLUp = L({ adv: 1, ff: 11, fb: -13, drop: 3, lean: -8, tip: -8, rHx: -2, rHy: -57, lHx: 5, lHy: -54, wa: -100, k0: -18 });
  P.cgLUpB = L({ lean: -14, tip: -14, rHx: -8, rHy: -58, lHx: 0, lHy: -57, wa: -128, drop: 1 }, P.cgLUp);
  P.cgLOver = L({ adv: 1, ff: 19, fb: -15, drop: 12, lean: 19, tip: 16, rHx: 20, rHy: -20, lHx: 15, lHy: -20, wa: 18, k0: -18 }); P.cgLOverF = L({ drop: 14, wa: 26, rHy: -15, lHy: -15 }, P.cgLOver);
  P.cgLHome = L({ adv: 0.25, ff: -8, fb: 12, lean: -2 });
  P.guard = b({ drop: 5, lean: -5, tip: 0, rHx: 10, rHy: -38, lHx: 4, lHy: -32, wa: -72, k0: -20, sx: 16, sdrop: 3, slean: -6, srHx: 8, srHy: -26, slHx: 3, slHy: -20, swa: -64 });
  P.daze = b({ drop: 9, lean: 10, tip: 30, rHx: 8, rHy: -14, lHx: 12, lHy: -14, wa: 70, k0: -14, sdrop: 5, slean: 6, stip: 34, srHx: 4, srHy: -10, slHx: 8, slHy: -8, swa: 40, sx: 20 });
  P.arA = b({ ff: 11, fb: -11, sff: 7, sfb: -7, rHx: -8 }); P.arB = b({ ff: -9, fb: 10, drop: 2, sff: -7, sfb: 7, sdrop: 1 }); P.arHalt = b({ lean: -10, tip: -10, ff: 14, fb: -6, sx: 33, slean: 14, stip: 12, sff: 2, sfb: -10, sffy: 4 });
  P.flHit = L({ lean: -14, tip: -22, drop: 2, rHx: -16, rHy: -40, lHx: 14, lHy: -42, wa: 130 }); P.flKnee = L({ drop: 15, lean: 10, tip: 24, ff: 11, fb: -15, rHx: 12, rHy: -12, lHx: 16, lHy: -11, wa: 20, k0: -10 }); P.flSit = L({ drop: 19, lean: 2, tip: 40, ff: 17, fb: 12, rHx: 14, rHy: -5, lHx: -12, lHy: -6, wa: 4, k0: -6, lx: -10 });
  return P;
})();
// him on the floor behind, at the end of the chain
const CGN_LAID = { sff: 6, sfb: 1, sffy: 0, slean: -4, stip: 14, sdrop: 4, srHx: -9, srHy: -24, slHx: 9, slHy: -18, swa: 0, sx: -46, sy: 0, sr: 1 };
const cgnSledge = (h, a, k0, L, R) => { const u = clbStick(h, a, k0, L, 1.7, R.wood); prPart(); prPoly([u(L - 6, -11), u(L + 6, -11), u(L + 6, 11), u(L - 6, 11)], R.iron, 0.9); prLine(u(L - 5, -10), u(L - 5, 10), R.iron.h, true); for (const s of [-9, 9]) prLine(u(L - 6, s), u(L + 6, s), R.iron.l, true); return u; };
const cgnPickaxe = (h, a, k0, L, R) => { const u = clbStick(h, a, k0, L, 1.4, R.wood); prPart(); prChain([u(L - 5, -15), u(L, -8), u(L + 1, 0), u(L, 8), u(L - 5, 15)], [0.6, 1.8, 2.4, 1.8, 0.6], R.iron); prLine(u(L - 2, -11), u(L + 2, 0), R.iron.h, true); return u; };
const cgnCuff = (q, R) => { prPart(); prCap(clbOff(q, -3, -1), clbOff(q, 3, -1), 1.8, 1.8, R.iron); };
// the Short one: standing up, or lying back along the air or the floor with his feet toward you
function cgnShort(p) {
  const C = CGN_S, P = Object.assign({}, CAST_BASE, { ff: p.sff, fb: p.sfb, ffy: p.sffy, fby: 0, lean: p.slean, tip: p.stip, drop: p.sdrop, rHx: p.srHx, rHy: p.srHy, lHx: p.slHx, lHy: p.slHy, jy: 0 }), ch = castRamps(C), R = C.R, dx = Math.round(p.sx), dy = Math.round(-p.sy);
  if (p.sr < 0.15) { const G = clbRig(C, P); PR.ox -= dx; PR.oy -= dy; clbBody(C, P, R, G, ch, { arm: 'skin', armF: 'skin', hand: 'skin', handF: 'skin', leg: 'red', legF: 'red', boot: 'wood', thick: 1.2, held() { if (p.pk > 0.5) cgnPickaxe(G.hand, p.swa, -20, 22, R); } }); PR.ox += dx; PR.oy += dy; return { back: clbOff(G.back.F, dx, dy - 1), hand: clbOff(G.hand, dx, dy) }; }
  const a = -78 * p.sr, J = clbFrame({ x: dx - 12 * p.sr, y: dy - 5 - 4 * p.sr }, a), hip = J(0, -2), sh = J(p.slean * 0.5, -13);
  const leg = (fx, fy) => { const F = { x: dx + fx + 4, y: dy - 4 - fy }, K = clbMix(hip, F, 0.5); K.y -= 2.5; prPart(); prCap(hip, K, 3.2, 2.8, R.red); prPart(); prCap(K, F, 2.7, 2.2, R.red); prPart(); prCap(clbOff(F, 0, 1), clbOff(F, 0.6, -2.4), 1.8, 1.6, R.wood); return F; };
  const arm = (x, y, w) => { const h = J(x, y); castArm(sh, clbMix(sh, h, 0.5), h, R.skin, R.skin, w); return h; };
  arm(p.slHx, p.slHy, 2.2); const bk = leg(p.sfb, p.sffy); leg(p.sff, p.sffy + 2); prPart(); prCap(hip, sh, 4.6, 5.6, R.cloth); prPart(); prCap(J(-3, -3), J(3, -3), 1.2, 1.2, R.red); const hand = arm(p.srHx, p.srHy, 2.4);
  const hd = J(p.slean * 0.5 + 1, -22); prPart(); prArtRot(C.head, ch, Math.round(hd.x) - 12, Math.round(hd.y) - 8, Math.round((a + p.stip) / 8) * 8, Math.round(hd.x), Math.round(hd.y) + 2); return { back: bk, hand };
}
edgArt('chaingang', CGN_POSES, p => {
  const ch = castRamps(CGN_L), R = CGN_L.R, G = clbRig(CGN_L, p), d = Math.round(p.lx), one = p.cgnOne > 0.5, out = p.cgnOff > 0.5, sx = out ? 0 : p.sx; let S = null;
  prBegin(Math.min(-74, Math.floor(sx - 44)), -100, Math.max(84, Math.ceil(sx + 44)), Math.max(12, Math.ceil(12 - Math.min(0, p.sy)))); const early = !out && (one || p.sx < 0 || p.sy > 4); if (early) S = cgnShort(p);
  PR.ox -= d; const behind = p.wa < -100 || p.wa > 160;
  clbBody(CGN_L, p, R, G, ch, { arm: 'skin', armF: 'skin', hand: 'skin', handF: 'skin', leg: 'cloth', legF: 'clothF', boot: 'iron', thick: 1.8, back() { if (behind) cgnSledge(G.hand, p.wa, p.k0, 28, R); }, heldL() { if (p.pk < 0.1) cgnPickaxe(G.handL, p.cgnPA || 0, -12, 26, R); }, mid() { const b = { x: 1 + G.lean * 0.4, y: G.hipY }; prPart(); prCap(clbOff(b, -8, -3), clbOff(b, 8, -3), 2.2, 2.2, R.red); }, held() { if (!behind) cgnSledge(G.hand, p.wa, p.k0, 28, R); } });
  PR.ox += d; const a = clbOff(one ? G.back.F : G.front.F, d, -1); cgnCuff(a, R); if (out) return; if (!S) S = cgnShort(p);
  const sag = p.cgnTight > 0.5 ? 0 : Math.abs(S.back.x - a.x) > 60 ? 8 : one ? 2 : 5, fl = k => Math.max(-0.5, -0.5 - p.sy * k); clbChain(clbHang(a, S.back, sag, 18).map((q, i) => ({ x: q.x, y: Math.min(q.y, fl(i / 18)) })), R.chain, 0.75); if (p.sr < 0.15) cgnCuff(S.back, R);
}, {
  hitY: 36, rim: '#ffd8b0', art: { tall: 82, wide: 64, hitY: 36, hitX: 12, front: 26, face: { x: -9, y: -45 } }, wants: v => !!v.u.cgnHalf, wantPose: () => 'lateIdle',
  // The Short one never stops: he shifts his feet, looks up, says something. The Long one nods, a good while later. Alone, he only breathes
  live(p, q, still, v) {
    const half = v && v.u.cgnHalf; p.drop += 0.9 + 0.9 * Math.sin(q * 1.5); p.rHy += 1.2 * Math.sin(q * 1.5 - 0.6); p.sdrop += 0.7 + 0.7 * Math.sin(q * 3); p.srHy += 1.2 * Math.sin(q * 3 - 0.5); if (half) return;
    const c = q % 8, k = castBump(c, 1.2, 4.4, 0.2, 0.3) * still, n = castBump(c, 5, 6, 0.3, 0.4) * still; p.stip -= (20 + 5 * Math.sin(q * 11)) * k; p.slHx = lerp(p.slHx, 8 + 4 * Math.sin(q * 8), k); p.slHy = lerp(p.slHy, -24 + 3 * Math.sin(q * 10), k); p.sx -= 3 * k; p.tip += 14 * n;
  },
  state(v, p, t, a, w) {
    const one = v.u.cgnHalf, since = v.cgnT != null ? t - v.cgnT : 9, last = a && a.blows[a.blows.length - 1]; p.cgnOne = one && since > 0.5 ? 1 : 0; p.cgnOff = 0; p.cgnPA = 0; p.cgnTight = a && a.id === 'cgnTrip' && t > a.t0 + 1.06 && t < last.L + 0.1 ? 1 : 0;
    if (one) {
      const k = smooth(clamp(since / 0.5, 0, 1)), dir = View.dirOf(v.u), x = v.x || v.u.x; for (const c of CGN_SHORT) p[c] = lerp(p[c], CGN_LAID[c], k); p.pk = 0; p.cgnPA = a && a.id === 'cgnShift' ? cgnPA(a, t) : 74;
      if (!a) { p.lean += 1.6 * Math.sin(t * 1.2); p.tip += 4 * Math.sin(t * 1.2 - 0.6); }
      const g = v.cgnX == null ? x : lerp(x, v.cgnX, Math.exp(-clamp(t - (v.cgnXT || t), 0, 0.1) * 7)); v.cgnX = clamp(g, x - 40, x + 40); v.cgnXT = t; p.sx += (v.cgnX - x) * dir;
      if (a && a.id === 'cgnDrag' && t > a.t0 + 0.9 && t < last.L + 0.5) p.cgnOff = 1;
    }
    const G = clbRig(CGN_L, p), u = castAt(clbOff(G.hand, p.lx, 0), p.wa), l = castAt(clbOff(G.handL, p.lx, 0), p.cgnPA), s = castAt({ x: p.sx + p.srHx, y: p.srHy - p.sy }, p.swa), by = !a ? 0 : a.id === 'cgnPick' && a.bi === 0 ? 1 : a.id === 'cgnShift' && a.bi === 1 ? 2 : a.id === 'cgnHeave' ? 3 : 0;
    v.cgnFoot = w(clbOff(one ? G.back.F : G.front.F, p.lx, -1)); v.cgnHand = w(clbOff(G.hand, p.lx, 0)); v.cgnS = w({ x: p.sx, y: -p.sy });
    if (v.cgnBy !== by) { v.cgnBy = by; if (v.clbTr) v.clbTr.length = 0; }
    if (by === 1) clbTrail(v, t, w(s(12)), w(s(24))); else if (by === 2) clbTrail(v, t, w(l(16)), w(l(28))); else if (by === 3) clbTrail(v, t, w({ x: p.sx, y: -p.sy - 14 }), w({ x: p.sx, y: -p.sy - 2 })); else clbTrail(v, t, w(u(20)), w(u(34)));
  },
});
// where the pick in his other hand points, through Double Shift
function cgnPA(a, t) { const b = a.blows[1]; if (!b) return 74; const s = t - b.L; return s < -0.5 ? 74 : s < -0.2 ? lerp(74, -128, smooth((s + 0.5) / 0.3)) : s < 0 ? lerp(-128, 14, easeIn((s + 0.2) / 0.2)) : s < 0.14 ? lerp(14, 38, s / 0.14) : lerp(38, 74, smooth(clamp((s - 0.5) / 0.5, 0, 1))); }
NUM_STYLE.chaingang = { slant: 0.05, line: '#140e10', drop: '#3c1408', fill: ['#ffffff', '#ffc878', '#e07c24', '#8c3c10', '#3c1408'] };

// ---------------------------------------------------------------- effects
ART.chaingang.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, at } = X; if (!av) return; const id = a.id, B = a.blows, low = (b, x, y, o, v) => Fx.kind('edgLumps', { x: v.u.x, y: v.u.y, n: 8, t0: b.L, life: 0.7, seed: b.i + 3 });
  if (id === 'cgnPick') { at('s', T0 + 0.2, T => play('edgChain', T, { n: 5 })); B.forEach((b, i) => { edgStreak(X, i, 0.17, 0.32, EDG_IRON, { wide: 1 }); X.pre(i, 0.18, 'w', (q, T) => play('edgSwish', T, { k: [1.4, 0.8, 0.8][i] })); edgLand(X, i, { snd: i === 2 ? 'cgnBoth' : i ? 'edgIron' : 'cgnPick', amp: [2, 3, 5.4][i], spray: EDG_IRON, up: i ? 8 : -12, any: i === 1 ? null : low }); }); }
  if (id === 'cgnHeave') { at('g', T0 + 0.3, T => play('edgChain', T, { n: 6 })); X.pre(0, 0.36, 'h', (b, T) => { play('edgWind', T, { dur: 0.4, k: 1.4 }); play('cgnYell', T); }); edgLand(X, 0, { snd: 'edgHeavy', amp: 5, any: low }); at('f', B[0].L + 0.36, T => play('edgChain', T, { n: 10 })); at('d', B[0].L + 0.6, T => { const h = B[0].tgt || a.target; for (let i = 0; i < 4; i++) Fx.dust({ x: h.x - dir * (30 + i * 18), y: h.y, dir, n: 4, t0: T + i * 0.06 }); }); }
  if (id === 'cgnTrip') {
    for (let i = 0; i < 5; i++) at('r' + i, T0 + 0.5 + i * 0.1, T => { play('edgStep', T, {}); const s = av.cgnS; if (s) Fx.dust({ x: s.x, y: s.y, dir: -dir, n: 3, t0: T }); });
    at('t', T0 + 1.16, T => { play('cgnTight', T); edgDo(T, 0.3, (q, uu) => { const A = av.cgnFoot, S = av.cgnS; if (!A || !S) return; const p = clbMix(A, S, clamp(uu * 1.2, 0, 1)); A1FX.ln(q, p.x - 18, p.y, p.x + 18, p.y, '#ffffff', 1 - uu, 2); }); });
    // each tug runs down the chain and jumps up out of it under one of you
    B.forEach((b, i) => { X.pre(i, 0.2, 'w', (b, T, v) => { if (!v) return; play('edgChain', T, { n: 7, k: 1 + i * 0.07 }); play('edgSwish', T, { k: 1, dur: 0.2 }); const st = {}; edgDo(T, 0.5, (q, uu, dt, tt) => { const A = av.cgnFoot, S = av.cgnS; if (!A || !S) return; const h = { x: v.u.x, y: v.u.y }, m = clamp((h.x - A.x) / ((S.x - A.x) || 1), 0.08, 0.92), k = clamp((tt - T) / (b.L - T), 0, 1), o = clamp((tt - b.L) / 0.28, 0, 1), c = k < 1 ? m * k : m, C = clbMix(A, S, c), up = k < 1 ? 5 + 5 * k : 1 - o, W = 26; if (k < 1) { A1FX.ln(q, C.x - 13, C.y, C.x, C.y - up, '#ffffff', 1, 2); A1FX.ln(q, C.x, C.y - up, C.x + 13, C.y, '#ffffff', 1, 2); return; } const L = []; for (let j = 0; j <= 12; j++) { const z = j / 12, s = Math.sin(z * Math.PI), p = clbMix(A, S, clamp(c + (z - 0.5) * 2 * W / Math.max(60, Math.abs(S.x - A.x)), 0, 1)); L.push({ x: lerp(p.x, h.x + (z - 0.5) * W, s), y: lerp(p.y, h.y - 10, s * up) - 5 * s * up }); } clbLine(q, st, clbSmooth(L, 3), P => clbChain(P, CLB_CHAIN, 0.75), '#d8dcec'); }); });          // (2026-12-23: drawn onto nothing before, so the chain that trips you was never seen)
      edgLand(X, i, { snd: 'cgnTrip', amp: i === B.length - 1 ? 3.6 : 2.4, up: -20, any: low, spray: EDG_IRON }); });
  }
  if (id === 'cgnDrag') {
    at('g', T0 + 0.4, T => play('edgChain', T, { n: 8 }));
    at('t', T0 + 0.9, T => {
      const st = {}, s2 = {}, L0 = B[0].L, L1 = B[B.length - 1].L, H = B.map(b => b.tgt || a.target), end = L1 + 0.5;
      // out along the floor to each one, round in front of them and back behind him, and out again
      const F = b => { const h = b.tgt || a.target; return { x: h.x + dir * 6, y: h.y - 4 }; }, K = [[T, { x: u.x - dir * 46, y: u.y }], [T + (L0 - T) * 0.5, { x: u.x - dir * 10, y: u.y - 26 }]]; B.forEach((b, i) => { const p = F(b), n = B[i + 1], d = n ? n.L - b.L : 0.5; K.push([b.L, p]); K.push([b.L + d * 0.36, { x: lerp(p.x, u.x, 0.42), y: Math.max(p.y, u.y) + 22 }]); if (n) K.push([b.L + d * 0.68, { x: u.x - dir * 52, y: u.y + 4 }]); else K.push([end, { x: u.x - dir * 46, y: u.y }]); }); const P = s => edgPath(K, s);
      edgDo(T, end - T, (q, uu, dt, tt) => {
        const p = P(tt), F = av.cgnHand || u, g = Math.round((tt - T) * 8); clbLine(q, st, clbHang(F, { x: p.x - dir * 4, y: p.y - 3 }, tt < L0 - 0.1 ? 10 : 2, 16), L => clbChain(L, CLB_CHAIN, 0.75), '#d8dcec');
        clbStamp(q, s2, 's' + g, [-34, -44, 34, 30], () => cgnShort(Object.assign({}, CGN_POSES.idle, CGN_LAID, { sx: 4, sy: 0, sff: 8 + 3 * Math.sin(g * 2), slHx: 11, slHy: -18 + 6 * Math.sin(g * 2) })), p.x, p.y, { rim: '#ffd8b0' });
      });
      for (let s = L0 - 0.2; s < L1 + 0.3; s += 0.12) { const p = P(s); Fx.dust({ x: p.x, y: p.y, dir: 1, n: 3, t0: s }); }
    });
    B.forEach((b, i) => X.pre(i, 0.26, 'w', (q, T) => { play('edgSwish', T, { k: 0.7, dur: 0.34 }); play('edgChain', T, { n: 8 }); })); B.forEach((b, i) => edgLand(X, i, { snd: 'cgnTrip', amp: 3, up: -18, any: low, spray: EDG_IRON }));
  }
  if (id === 'cgnShift') { at('s', T0 + 0.3, T => play('edgChain', T, { n: 8 })); B.forEach((b, i) => { edgStreak(X, i, 0.19, 0.34, EDG_IRON, { wide: 1 }); X.pre(i, 0.2, 'w', (q, T) => play('edgSwish', T, { k: i ? 1.2 : 0.7 })); edgLand(X, i, { snd: i ? 'cgnPick' : 'edgIron', amp: 3.6 + i * 0.6, spray: EDG_IRON, any: i ? low : null }); }); }
  if (id === 'cgnOwn') { at('s', T0 + 0.3, T => play('edgChain', T, { n: 8 })); at('u', T0 + 0.8, T => play('edgWind', T, { dur: 0.6, k: 0.7 })); at('b', T0 + 1.5, T => play('cgnBreath', T)); edgStreak(X, 0, 0.19, 0.4, EDG_IRON, { wide: 1.2 }); X.pre(0, 0.2, 'w', (b, T) => play('edgWind', T, { dur: 0.24, k: 1.6 })); edgLand(X, 0, { snd: 'cgnBoth', amp: 8, any: (b, x, y, o, v) => { Fx.kind('edgLumps', { x: v.u.x, y: v.u.y, n: 22, w: 36, sp: 260, t0: b.L, life: 1, seed: 5 }); if (o) { play('cgnBoth', b.L); shake(b.L, 6); } } }); }
};
{ const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments), v = e.unit && this.of(e.unit);
  if (e.type === 'cgnFall' && v) { v.cgnT = e.quiet ? e.t - 9 : e.t; if (!e.quiet) { Sfx.play('cgnYell', 0, { k: 0.8 }); Sfx.play('edgHeavy', 0.34); Sfx.play('edgChain', 0.36, { n: 8 }); Sfx.play('cgnBreath', 0.9); const d = this.dirOf(v.u); Fx.dust({ x: v.u.x - d * 40, y: v.u.y, dir: -d, n: 8, t0: e.t + 0.4 }); } } return r; }; }
ARRIVE.chaingang = { len: 2.5, keys: [[0, 'arA', 0], ...Array.from({ length: 6 }, (_, i) => [(i + 1) * 0.22, i % 2 ? 'arA' : 'arB', 0.22, 'lin']), [1.44, 'arHalt', 0.12, 'out'], [1.8, 'arHalt', 0], [2.1, 'cgNod', 0.26], [2.46, 'idle', 0.34]], at(v, s) { return { dx: Math.round(-View.dirOf(v.u) * 220 * (1 - clamp(s / 1.36, 0, 1))), dy: 0 }; }, cues: [...Array.from({ length: 6 }, (_, i) => [0.2 + i * 0.22, () => { Sfx.play('edgStep'); Sfx.play('edgChain', 0.03, { n: 3 }); }]), [1.4, () => Sfx.play('cgnTight')]] };
FALL.chaingang = { len: 3, lie: 0.2, keys: [[0, 'flHit', 0.1, 'out'], [0.4, 'flHit', 0], [0.8, 'flKnee', 0.36, 'in'], [1.4, 'flKnee', 0], [1.9, 'flSit', 0.46], [3, 'flSit', 0]], cues: [[0.5, () => Sfx.play('edgIron', 0, { k: 0.8 })], [0.78, (V, v, t) => { Sfx.play('edgHeavy'); Sfx.play('edgChain', 0.05, { n: 8 }); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 8, y: v.u.y, dir: s, n: 7, t0: t }); }], [1.5, () => Sfx.play('cgnBreath')]] };
Object.assign(SOUNDS, {
  cgnPick(S, t) { S.ring(t, { f: 1180, dur: 0.4, gain: 0.12, parts: [1, 2.76] }); S.burst(t, { dur: 0.016, f: 2600, q: 0.8, gain: 0.36 }); S.thump(t, { f0: 200, f1: 70, dur: 0.1, gain: 0.3 }); },
  cgnBoth(S, t) { S.thump(t, { f0: 130, f1: 30, dur: 0.36, gain: 0.66 }); S.ring(t, { f: 260, dur: 1, gain: 0.18, parts: [1, 2.76, 5.4] }); S.ring(t, { f: 1180, dur: 0.4, gain: 0.08, parts: [1, 2.76] }); S.noise(t, 0.26, { filter: 'lowpass', f0: 2200, f1: 260, q: 0.6, gain: 0.32, attack: 0.003 }); },
  cgnTight(S, t) { S.ring(t, { f: 620, dur: 0.5, gain: 0.12, parts: [1, 1.5, 2.76] }); for (let i = 0; i < 6; i++) S.burst(t + i * 0.012, { dur: 0.01, f: 2400 + 800 * Math.random(), q: 4, gain: 0.16 }); },
  cgnTrip(S, t) { S.thump(t, { f0: 170, f1: 54, dur: 0.14, gain: 0.42 }); S.burst(t, { dur: 0.02, f: 1700, q: 1, gain: 0.26 }); for (let i = 0; i < 4; i++) S.burst(t + i * 0.02, { dur: 0.01, f: 2600, q: 5, gain: 0.1 }); },
  cgnYell(S, t, o = {}) { const k = o.k || 1; S.swish(t, { dur: 0.36, f0: 620 * k, fp: 980 * k, f1: 520 * k, q: 6, gain: 0.16, peak: 0.4 }); S.swish(t, { dur: 0.36, f0: 1240 * k, fp: 1900 * k, f1: 1000 * k, q: 7, gain: 0.08, peak: 0.4 }); },
  cgnBreath(S, t) { S.swish(t, { dur: 0.7, f0: 260, fp: 420, f1: 200, q: 2.4, gain: 0.14, peak: 0.4 }); },
});
clbIcons(A => { A.cgnOne = { pal: { a: '#d8dcec', b: '#787c90', c: '#3a3c4a', d: '#e07c24' }, rows: ['.bb....', 'b..b...', 'a..a...', '.bbabb.', '...a..b', '...b..d', '....bb.'] }; });
