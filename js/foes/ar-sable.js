'use strict';
// SABLE, AND SABLE: the two of them (docs/plan/87-arena-stone-fire-sky.md 1.4). Loads after sable.js and sable-fx.js (her body and her poses are the ones she's always had), ar-draw.js, ar-sable-moves.js and fields-arena-clock.js.
//
// One of them is the unit's own body, drawn by the view (0: whoever's on top of the glass: Sable, and from the half on the one in white). The other is drawn by us (1). While nothing's going on she's what you see under the first one's feet.
//   CKB.dark, CKB.white    their sizes and colors · ckDraw(p, st, o) either of them · CKP her poses and some new ones
//   ckSee(v, t, p)         where both of them are and what they're doing: { w: [one, other] }, each { p: the pose, x, y, up, h: 0 on top of the glass .. 1 under it, fl: 1 facing left, roll, nb nf: without her near or far sword, big: how much of the clock's hand she's holding, ba bx by: its angle and its ring }
//   ckTracks(a, M)         the same two for one attack, written as keys (ar-sable-fx.js has the rest of what's in the air)
const CKB = (() => {
  const white = Object.assign({}, SA, { pal: { 1: '#060609', 2: '#101017', 3: '#1e1e29', 4: '#323240', 5: '#4e4e62', a: '#6c5650', s: '#c4a89c', S: '#f0dacb', e: '#f6f2ec', i: '#08080c', c: '#666a77', C: '#989ca8', d: '#c0c4ce', D: '#e4e7ed', w: '#3c3e4a', W: '#0c0c12', b: '#2c2e38', B: '#52555f' },
    ramps: { coat: ['#6e727e', '#9da2ad', '#c8ccd4', '#f0f2f6'], coatF: ['#555964', '#7e838f', '#a4a8b3', '#c8cbd3'], trim: ['#08080c', '#14141b', '#232330', '#3c3c4a'], leg: ['#4c505b', '#747884', '#9ca0ab', '#bdc1ca'], legF: ['#3c404a', '#5e626e', '#828691', '#a0a4ae'], boot: ['#24252d', '#3b3d47', '#575a66', '#7c7f8b'], glove: ['#a6a9b3', '#cbced6', '#e8eaef', '#ffffff'], hair: ['#07070a', '#13131a', '#262632', '#434354'], blade: ['#6a6e7a', '#a2a6b1', '#cdd0d8', '#f2f4f8'] } }); delete white.ch; delete white.R;
  return { dark: { C: SA, edge: ['#ffffff', '#c8c8d8', '#8a8a9c', '#6a6a7c'].map(PK), smear: SA_SMEAR, rim: '#e8e8f4' }, white: { C: white, edge: ['#0a0a10', '#1c1c26', '#ffffff', '#d4d7de'].map(PK), smear: ['#1a1a24', '#d8dbe2', '#a8acb8', '#6c707c'], rim: '#ffffff' } };
})();
const CKP = (() => {
  const P = {}; for (const n in SA_POSES) P[n] = SA_POSES[n]; const add = (n, from, o) => { P[n] = Object.assign({}, P[from], o); };
  // gliding: hardly anything of her moves. Both swords low, trailing behind her
  add('ckGlide', 'hang', { ff: 9, fb: -9, drop: 3, lean: 4, tip: 6, rEx: -2, rEy: -17, rHx: -5, rHy: -12, wa: 158, lEx: -4, lEy: -17, lHx: -8, lHy: -13, wb: 166 }); add('ckStill', 'hang', { ff: 4, fb: -4, drop: 0, lean: 0, tip: 4, wa: 100, wb: 96 });
  // the cut as she goes by: level, from behind her right through to the front
  add('ckSlideG', 'n1G', { hx: 0, ff: 12, fb: -11, drop: 6, lean: 3, tip: 4, rEx: -7, rEy: -21, rHx: -12, rHy: -20, wa: 178, lEx: 4, lEy: -18, lHx: 9, lHy: -18, wb: 40, fby: 0 }); add('ckSlide', 'n1', { hx: 0, ff: 15, fb: -13, drop: 7, lean: 8, tip: 6, rEx: 6, rEy: -22, rHx: 13, rHy: -22, wa: -3, lEx: -5, lEy: -18, lHx: -11, lHy: -17, wb: 172, fby: 0 }); add('ckSlideF', 'n1', { hx: 0, ff: 13, fb: -13, drop: 6, lean: 3, tip: 0, rEx: -1, rEy: -26, rHx: -6, rHy: -31, wa: -150, lEx: -5, lEy: -17, lHx: -10, lHy: -15, wb: 170, fby: 0 });
  // both her swords' points in the glass, and both hands on the clock's own hand: over her shoulder, let go, in the air for it, holding it out
  add('ckBigG', 'throwG', { hx: 0, ff: 11, fb: -9, drop: 5, lean: -5, tip: -4, rEx: -6, rEy: -24, rHx: -9, rHy: -27, lEx: 1, lEy: -24, lHx: -4, lHy: -26, wa: 100, wb: 100 }); add('ckBigT', 'throw', { hx: 0, ff: 15, fb: -13, drop: 7, lean: 9, tip: 8, rEx: 9, rEy: -22, rHx: 18, rHy: -21, lEx: 8, lEy: -21, lHx: 16, lHy: -19, wa: 100, wb: 100 });
  add('ckBigC', 'throw', { hx: 0, ff: 6, fb: -14, drop: 4, lean: -3, tip: -4, rEx: 7, rEy: -23, rHx: 14, rHy: -25, lEx: 7, lEy: -21, lHx: 12, lHy: -22, wa: 100, wb: 100 }); add('ckBigS', 'throwG', { hx: 0, ff: 12, fb: -12, drop: 8, lean: -2, tip: 2, rEx: -4, rEy: -19, rHx: -9, rHy: -17, lEx: 0, lEy: -19, lHx: -5, lHy: -16, wa: 100, wb: 100 });
  add('ckKneel', 'arKneel', {}); add('ckThrown', 'hurt', { ff: 8, fb: -9, drop: 4, lean: -7, tip: -16, face: 1 }); add('ckLook', 'hang', { ff: 4, fb: -4, drop: 0, lean: 2, tip: 24, wa: 100, wb: 96 }); add('ckAway', 'hang', { ff: 4, fb: -4, lean: 2, tip: 20, rEx: 2, rEy: -17, rHx: 6, rHy: -14, lEx: 1, lEy: -17, lHx: 5, lHy: -14, wa: 172, wb: 176 });
  add('ckFlat', 'pressDown', {}); add('ckHigh', 'raise', { wa: -92, wb: 100, lEx: -2, lEy: -17, lHx: -4, lHy: -12, lean: 0, tip: -4 }); add('ckTick', 'raise', { ff: 9, fb: -8, drop: 3, lean: 5, tip: 6, rEx: 7, rEy: -20, rHx: 14, rHy: -18, wa: 58, wb: 104, lEx: -3, lEy: -17, lHx: -6, lHy: -12 });
  Object.defineProperty(P, '_blend', { value: castMover() }); Object.defineProperty(P, '_all', { value: true }); return P;
})();
// ---------------------------------------------------------------- drawing one of them
function ckBlade(H, ang, X, far, sc = 1) {          // (saBlade with colors of its own)
  const R = X.C.R, at0 = castAt(H, ang), at = (k, s) => at0(k * sc, s), a = ang * D2R, ux = Math.cos(a), uy = Math.sin(a); prPart(); prCap(at(-4), at(0.8), 0.8, 0.8, R.glove);
  const g0 = 1.6, B = SA_BLADE - g0, T = at(SA_BLADE), [x0, y0, x1, y1] = prBox(Math.min(H.x, T.x) - 3, Math.min(H.y, T.y) - 3, Math.max(H.x, T.x) + 3, Math.max(H.y, T.y) + 3); prPart();
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x + 0.5 + PR.ox - H.x, dy = y + 0.5 + PR.oy - H.y, k = ((dx * ux + dy * uy) / sc - g0) / B, w = -uy * dx + ux * dy; if (k < 0 || k > 1) continue; const hw = k < 0.86 ? 2 : 2 * (1 - (k - 0.86) / 0.14) + 0.2; if (Math.abs(w) > hw) continue; const i = y * PR.SW + x;
    if (w > hw - 0.9) { PR.col[i] = X.edge[far ? 1 : 0]; PR.id[i] = PR.cur; } else if (w < -hw + 0.9 && k > 0.04) { PR.col[i] = X.edge[far ? 3 : 2]; PR.id[i] = PR.cur; } else prPut(i, R.blade, w < -hw + 0.9 ? 0 : k < 0.5 ? 2 : 1);
  }
  prPart(); prCap(at(g0 - 0.2, -3), at(g0 - 0.2, 3), 0.8, 0.8, R.trim);
}
function ckDraw(p, st, o = {}) {
  const X = p.wh > 0.5 ? CKB.white : CKB.dark, C = X.C, ch = castRamps(C), R = C.R, G = saRig(p), CL = o.cloth || clothRest(ART.sableGC.cloth(p, 0)), sm = o.smear || CKB.sm; prBegin(-80, -120, 90, 16);
  if (sm) prSweep(s => ART.sableGC.edge(sm.sample ? sm.sample(s) : poseMix(sm.from, p, s), sm.part), sm.tail, X.smear, sm.seed);
  for (const i of [3, 2, 1, 0]) { prPart(); prChain(CL['hair' + i], [2.5 - i * 0.25, 2.4 - i * 0.25, 2.2 - i * 0.2, 2.0 - i * 0.2, 1.7 - i * 0.15, 1.4 - i * 0.1, 1.0, 0.6], R.hair, 0.7); }
  prPart(); prRibbon(CL.tail2, 2.0, 3.4, R.trim, { phase: 2.1 }); prPart(); prRibbon(CL.tail2, 1.5, 2.8, R.coatF, { phase: 2.1 });
  // both swords across her back while her hands are full (bk)
  if (p.bk > 0.5) { const b = { x: (G.sR.x + G.sL.x) / 2 - 4, y: G.sR.y + 15 }; ckBlade({ x: b.x + 5, y: b.y }, -118, X, false); ckBlade({ x: b.x - 5, y: b.y - 1 }, -66, X, true); }
  const TA = saTurn(G.hand, p.wa), TB = saTurn(G.handL, p.wb), wa = TA.a, wb = TB.a, front = G.handL.x > 4 && Math.cos(wb * D2R) > 0.2, near = !(p.nb > 0.5 || p.bk > 0.5), far = !(p.nf > 0.5 || p.bk > 0.5 || p.noFar > 0.5);
  if (!front) { if (far) ckBlade(G.handL, wb, X, true, TB.s); castArm(G.sL, G.elL, G.handL, R.coatF, R.glove); saCuff(G.elL, G.handL, R); }
  castLeg(G.back, R.legF, R.boot); castLeg(G.front, R.leg, R.boot);
  prPart(); prRibbon(CL.tail, 2.2, 3.8, R.trim, { phase: 0.4 }); prPart(); prRibbon(CL.tail, 1.7, 3.2, R.coat, { phase: 0.4 });
  const back = Math.cos(wa * D2R) < -0.45; if (back && near) ckBlade(G.hand, wa, X, false, TA.s);
  castTorso(C, G, SA.torso, ch); if (p.fby > 6) castLeg(G.back, R.legF, R.boot); castHead(C, G, SA.head[(p.face || 0) > 0.5 ? 'hurt' : 'calm'], ch, p.tip);
  if (front) { if (far) ckBlade(G.handL, wb, X, true, TB.s); castArm(G.sL, G.elL, G.handL, R.coatF, R.glove); saCuff(G.elL, G.handL, R); } if (!back && near) ckBlade(G.hand, wa, X, false, TA.s);
  castArm(G.sR, G.elR, G.hand, R.coat, R.glove, 1.7); saCuff(G.elR, G.hand, R); prPart(); prEll({ x: G.sR.x, y: G.sR.y + 0.6 }, 2.8, 2.2, R.coat); prPart(); prCap({ x: G.sR.x - 2, y: G.sR.y - 0.6 }, { x: G.sR.x + 2, y: G.sR.y - 0.6 }, 0.5, 0.5, R.trim);
  if (p.gls > 0 && near) { const c = castAt(G.hand, wa)(SA_BLADE - 1), r = Math.round(p.gls); prPart(); prDot(c, PK('#ffffff')); for (let d = 1; d <= r; d++) for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) prDot({ x: c.x + dx, y: c.y + dy }, PK('#e6e6f2')); }
  sprKeep(st, true, p.sil > 0.02 ? { color: p.wh > 0.5 ? '#f4f6fa' : '#05050a', a: Math.round(clamp(p.sil, 0, 1) * 8) / 8 } : o.tint, X.rim);
}
// ---------------------------------------------------------------- where they are
const ckKeys = L => { const K = L.filter(Boolean).sort((a, b) => a[0] - b[0]).map(([t, pose, d = 0.15, ease]) => ({ t, pose, in: d, ease })); K.move = { ck: true }; return K; };
const CK_CH = { x: 0, y: 0, up: 0, h: 0, fl: 1, roll: 0, nb: 0, nf: 0, bk: 0, big: 0, ba: 0, bx: 0, by: 0, al: 1, sil: 0 };
// a track being written: tr.p(time, pose, seconds, ease), tr.x(time, { ... }, seconds, ease), tr.cut(time, 'far', seconds)
const ckNew = () => { const T = { P: [], X: [], cuts: [], rip: [] }; T.p = (...k) => (T.P.push(k), T); T.x = (...k) => (T.X.push(k), T); T.cut = (t, part, d = 0.07) => (T.cuts.push([t, part, d]), T); T.end = () => { T.P = ckKeys(T.P); T.X.sort((a, b) => a[0] - b[0]); return T; }; return T; };
const ckHomeX = CK_X, ckLane = 294;
// up out of the glass by time T, at x · and down into it
const ckRise = (tr, T, x, y = FIGHT_Y, d = 0.3) => { tr.x(T - d, { h: 0.5 }, 0.01).x(T, { h: 0 }, d, 'out'); tr.rip.push([T - d * 0.8, x, y]); }, ckSink = (tr, T, x, y = FIGHT_Y, d = 0.28) => { tr.x(T + d, { h: 0.5 }, d, 'in').x(T + d + 0.12, { h: 1 }, 0.12); tr.rip.push([T + d * 0.7, x, y]); };
// one of them (i) gets to x by time T, facing the way side says (1: she's on the right of whoever it's for). The one on top just goes there if it's on her own side, and through the glass if it isn't
function ckGo(tr, i, T, x, side, o = {}) {
  const y = o.y ?? FIGHT_Y, d = o.d || 0.7, fl = side > 0 ? 1 : 0; if (!i && side > 0) { tr.x(T, { x, y }, Math.min(d, T - 0.1)); tr.p(T - d * 0.55, 'ckGlide', 0.24); return; }
  const r = T - 0.32; if (!i) ckSink(tr, Math.max(0.04, r - 0.95), ckHomeX); tr.x(r, { x, y }, Math.min(0.55, r - 0.02), 'smooth').x(r - 0.02, { fl }, 0.01).p(r, 'ckStill', 0.3); ckRise(tr, T, x, y);
}
// and home again, by time T (from the left, the one on top goes back the way she came)
function ckBack(tr, i, t0, T, x, side) {
  if (!i && side > 0) { tr.x(T, { x: ckHomeX, y: FIGHT_Y }, T - t0).p(t0 + 0.2, 'ckGlide', 0.2).p(T, 'home', 0.3).x(T - 0.02, { fl: 1 }, 0.01); return; }
  ckSink(tr, t0, x); const go = Math.max(0.3, (i ? T + 0.1 : T - 0.32) - t0 - 0.42), E = t0 + 0.42 + go; tr.x(E, { x: ckHomeX, y: FIGHT_Y }, go).x(t0 + 0.42, { fl: 1 }, 0.01).p(E, 'home', 0.3); if (!i) ckRise(tr, E + 0.32, ckHomeX);
}
// a cut in passing at T: she's gliding the way dir says (1 to the right) and the sword comes round as she gets there
function ckPass(tr, T, gx, dir, o = {}) {
  const d = o.d || 0.6; tr.x(T - d + 0.01, { fl: dir > 0 ? 0 : 1 }, 0.01).x(T - d * 0.5, { y: ckLane }, d * 0.5).x(T, { x: gx - dir * 31 }, d, 'lin').x(T + 0.13, { x: gx + dir * 12 }, 0.13, 'lin').x(T + 0.5, { x: gx + dir * (o.far || 92) }, 0.37, 'out').x(T + 0.5, { y: FIGHT_Y }, 0.3);
  tr.p(T - Math.min(0.32, d * 0.5), 'ckGlide', 0.14).p(T - 0.11, 'ckSlideG', 0.17).p(T, 'ckSlide', 0.1, 'in').p(T + 0.07, 'ckSlide', 0).p(T + 0.22, 'ckSlideF', 0.14, 'out').p(T + 0.55, 'ckGlide', 0.28).cut(T, undefined, 0.09);
}
const CKK = {
  walk(a, M, A, B) {
    const gx = M.who[0].x, [T1, T2, T3] = M.T, L = -1, R = 1, first = M.over ? L : R, xs = View.F.living('hero').map(h => h.x).concat(gx), xL = Math.min(...xs) - 62, xR = Math.max(...xs) + 64, to = side => (side > 0 ? xL : xR), far = side => Math.abs(to(side) - gx);
    if (M.show) { A.p(M.show - 0.09, 'n1G', 0.26).p(M.show, 'n1', 0.07, 'in').p(M.show + 0.16, 'n1F', 0.12, 'out').p(M.show + 0.5, 'home', 0.3).cut(M.show); const u = M.show + CK_GAP; B.p(u - 0.09, 'n1G', 0.26).p(u, 'n1', 0.07, 'in').p(u + 0.16, 'n1F', 0.12, 'out').p(u + 0.5, 'home', 0.3).cut(u); }
    [[A, T1, first], [B, T2, -first]].forEach(([tr, T, side], i) => {
      if (side < 0) { ckGo(tr, i, T - 0.62, xL - 12, side); ckPass(tr, T, gx, 1, { d: 0.6, far: far(side) }); } else if (!i) { tr.x(T, { x: gx + 31 }, 1.05, 'lin').p(T - 0.8, 'ckGlide', 0.3); ckPass(tr, T, gx, -1, { d: 0.1, far: far(side) }); } else { ckGo(tr, 1, T - 0.62, Math.min(gx + 150, 452), 1); ckPass(tr, T, gx, -1, { d: 0.6, far: far(side) }); }
    });
    if (T3) { [[A, first], [B, -first]].forEach(([tr, side], i) => { const d = side > 0 ? 1 : -1; tr.x(T3 - 0.4, { fl: d > 0 ? 0 : 1 }, 0.01).x(T3, { x: gx - d * 28 }, 0.34, 'in').x(T3 + 0.14, { x: gx + d * 22 }, 0.14, 'lin').x(T3 + 0.45, { x: gx + d * 78 }, 0.3, 'out').p(T3 - 0.1, i ? 'f1G' : 'n1G', 0.24).p(T3, i ? 'f1' : 'n1', 0.07, 'in').p(T3 + 0.16, i ? 'f1F' : 'n1F', 0.12, 'out').cut(T3, i ? 'far' : undefined); ckBack(tr, i, T3 + 0.5, T3 + 1.3, gx + d * 78, d); }); } else [[A, first], [B, -first]].forEach(([tr, side], i) => ckBack(tr, i, (i ? T2 : Math.max(T1 + 0.62, T2 - 0.1)) + (i ? 0.5 : 0), T2 + 1.3, to(side), -side));
  },
  moons(a, M, A, B) {
    const gx = M.who[0].x, [T1, T2, Z] = M.T, first = M.over ? -1 : 1; [[A, T1, first], [B, T2, -first]].forEach(([tr, T, side], i) => {
      const x = gx + side * 90; ckGo(tr, i, T - 0.5, x, side); tr.p(T - 0.08, i ? 'f1G' : 'n1G', 0.3).p(T, i ? 'f1' : 'n1', 0.07, 'in').p(T + 0.18, i ? 'f1F' : 'n1F', 0.12, 'out').cut(T, i ? 'far' : undefined).x(T, { x: gx + side * 66 }, 0.09, 'in');
      tr.x(Z - 0.12, { x: gx + side * 72 }, 0.34).p(Z - 0.5, 'stabG', 0.3).p(Z - 0.08, 'stabG', 0).x(Z, { x: gx + side * 33 }, 0.07, 'in').p(Z, 'stab', 0.06, 'in').p(Z + 0.3, 'stab', 0).p(Z + 0.5, 'ckStill', 0.2).x(Z + 0.5, { x: gx + side * 52 }, 0.2); ckBack(tr, i, Z + 0.52, Z + 1.4, gx + side * 52, side);
    });
  },
  fall(a, M, A, B) {
    const gx = M.who[0].x, [T1, T2, Z] = M.T; ckGo(A, 0, T1 - 0.75, gx + 42, 1, { d: 0.7 }); A.p(T1 - 0.42, 'raise', 0.3).p(T1 - 0.1, 'f1G', 0.2).p(T1, 'f1', 0.07, 'in').p(T1 + 0.2, 'f1F', 0.12, 'out').cut(T1, 'far').p(T1 + 0.8, 'ckStill', 0.4).x(T1 + 0.75, { x: gx + 58 }, 0.4); ckBack(A, 0, Z + 0.35, Z + 1.2, gx + 58, 1);
    // the other one's over your head: the same glass up there, and she's standing on the underside of it
    ckSink(B, 0.05, ckHomeX); B.x(T2 - 0.86, { h: 1, al: 0 }, 0.1).x(T2 - 0.8, { x: gx - 30, y: FIGHT_Y - 126, roll: 180, fl: 1, h: 0.5 }, 0.01).x(T2 - 0.75, { al: 1 }, 0.01).x(T2 - 0.42, { h: 0 }, 0.34, 'out').p(T2 - 0.4, 'ckStill', 0.3).p(T2 - 0.09, 'f1G', 0.26).p(T2, 'f1', 0.07, 'in').p(T2 + 0.18, 'f1F', 0.12, 'out').cut(T2, 'far').x(T2 + 0.62, { h: 0.5 }, 0.28, 'in').x(T2 + 0.64, { al: 0 }, 0.01).x(T2 + 0.7, { h: 1, x: ckHomeX, y: FIGHT_Y, roll: 0, fl: 1 }, 0.01).p(T2 + 0.8, 'home', 0.1).x(Z + 0.9, { al: 1 }, 0.4); B.rip.push([T2 - 0.78, gx - 30, FIGHT_Y - 126], [T2 + 0.5, gx - 30, FIGHT_Y - 126]);
  },
  pin(a, M, A, B) {
    const gx = M.who[0].x, [T1, T2, T3] = M.T, first = M.over ? -1 : 1, xL = Math.min(gx, ...View.F.living('hero').map(h => h.x)) - 66; [[A, T1, first], [B, T2, -first]].forEach(([tr, T, side], i) => {
      const x = side > 0 ? Math.max(gx + 124, 404) : xL; if (i || side < 0) ckGo(tr, i, T - 0.6, x, side); else tr.x(T - 0.4, { x: ckHomeX - 8 }, 0.4); tr.p(T - 0.27, 'throwG', 0.32).p(T - 0.2, 'throwG', 0).p(T - 0.14, 'throw', 0.07, 'in').x(T - 0.15, { nb: 1 }, 0.01).p(T + 0.12, 'throwF', 0.14, 'out');
      if (T3) { tr.p(T3 - 0.4, 'palm', 0.26).p(T3 - 0.12, 'palm', 0).p(T3 + 0.12, 'palmG', 0.16, 'out').x(T3 + 0.12, { nb: 0 }, 0.01); }
      const Z = T3 || T2; tr.p(Z + 0.55, 'ckStill', 0.3); if (i || side < 0) ckBack(tr, i, Z + 0.45, Z + (i ? 1.05 : 1.15), x, side); else tr.x(Z + 0.9, { x: ckHomeX }, 0.4).p(Z + 0.95, 'home', 0.3);
    });
  },
  quarter(a, M, A, B) {
    const N = M.beat.length, x = Math.min(...View.F.living('hero').map(h => h.x), 210) - 92, last = M.T[M.T.length - 1]; ckGo(B, 1, M.T[1] - 0.62, x, -1, { y: 276 }); M.T.forEach((T, i) => { const tr = i & 1 ? B : A; tr.p(T - 0.1, 'ckHigh', 0.3).p(T, 'ckTick', 0.08, 'in').p(T + 0.12, 'ckTick', 0); if (i < 2) tr.p(T - 0.45, 'ckStill', 0.3); }); A.p(last + 0.4, 'home', 0.4); B.p(last + 0.4, 'ckStill', 0.3); ckBack(B, 1, last + 0.4, last + 1.05, x, -1);
  },
  weight(a, M, A, B) { const [T1, T2] = M.T, x = Math.min(...View.F.living('hero').map(h => h.x), 210) - 88; ckGo(B, 1, T2 - 0.85, x, -1); [[A, T1], [B, T2]].forEach(([tr, T]) => { tr.p(T - 0.55, 'pressUp', 0.3).p(T - 0.13, 'pressUp', 0).p(T, 'pressDown', 0.1, 'in').p(T + 0.35, 'pressDown', 0).p(T + 0.7, tr === A ? 'home' : 'ckStill', 0.3); }); ckBack(B, 1, T2 + 0.5, T2 + 1.1, x, -1); },
  hour(a, M, A, B) {
    const xR = 452, xL = Math.min(...View.F.living('hero').map(h => h.x), 210) - 92, last = M.T[M.T.length - 1]; ckGo(B, 1, M.T[0] - 0.55, xL, -1); A.x(0.4, { x: 486 }, 0.35).p(0.45, 'reach', 0.25).x(0.5, { bk: 1 }, 0.01).x(M.T[0] - 0.34, { x: xR + 8 }, 0.35);
    M.T.forEach((T, i) => { const me = i & 1 ? B : A, o = i & 1 ? A : B, s = i & 1 ? -1 : 1, x = s > 0 ? xR : xL; me.x(T - 0.4, { bk: 1 }, 0.01).p(T - 0.2, 'ckBigG', i ? 0.14 : 0.3).p(T - 0.1, 'ckBigT', 0.09, 'in').x(T - 0.1, { x: x - s * 14 }, 0.09, 'in').x(T + 0.3, { x }, 0.3).p(T + 0.3, 'ckBigT', 0); o.x(T, { bk: 1 }, 0.01).p(T + 0.02, 'ckBigC', 0.24).x(T + 0.26, { x: (s > 0 ? xL : xR) - s * 16 }, 0.14, 'out').p(T + 0.3, 'ckBigS', 0.16); });
    A.p(last + 0.75, 'ckHigh', 0.3).p(last + 0.9, 'pressDown', 0.12, 'in').x(last + 0.75, { x: 486 }, 0.4).x(last + 1, { bk: 0 }, 0.01).x(last + 1.35, { x: ckHomeX }, 0.3).p(last + 1.35, 'home', 0.3); B.x(last + 0.35, { bk: 0 }, 0.01).p(last + 0.4, 'ckStill', 0.3); ckBack(B, 1, last + 0.45, last + 1.1, xL, -1);
  },
  over(a, M, A, B) {
    const O = CK_OVER; for (const tr of [A, B]) tr.p(O.stop, 'ckStill', 0.5).p(O.turn, 'ckStill', 0).p(O.down, 'ckStill', 0); A.p(O.look, 'ckLook', 0.5).p(O.turn - 0.1, 'ckStill', 0.3); B.p(O.look, 'ckStill', 0);
    A.x(O.pull - 0.1, { x: 486 }, 0.6).p(O.pull - 0.1, 'reach', 0.4).p(O.out, 'ckHigh', 0.36, 'out').p(O.out + 0.35, 'ckHigh', 0).p(O.out + 0.5, 'pressDown', 0.12, 'in').x(O.end - 0.1, { x: ckHomeX }, 0.4).p(O.end - 0.05, 'home', 0.4); B.p(O.end - 0.1, 'home', 0.4);
  },
  midnight(a, M, A, B) {
    const D = CK_MID, XR = 430, XL = 98, Z = D.all; let sA = 1, sB = -1, nA = 0; A.x(0.5, { x: 486 }, 0.45).p(0.5, 'reach', 0.3).p(D.push - 0.1, 'ckHigh', 0.4).p(D.push + 0.05, 'ckTick', 0.12, 'in').p(D.in + 0.4, 'ckStill', 0.4).x(D.apart - 0.4, { x: XR }, 1).p(D.apart - 0.9, 'ckGlide', 0.3).p(D.apart, 'cross', 0.5); ckGo(B, 1, D.apart - 0.5, XL, -1); B.p(D.apart, 'cross', 0.4);
    const cut = (tr, T, gx, s) => { const d = -s; tr.x(T - 0.49, { fl: d > 0 ? 0 : 1 }, 0.01).p(T - 0.36, 'ckGlide', 0.14).p(T - 0.11, 'ckSlideG', 0.17).p(T, 'ckSlide', 0.1, 'in').p(T + 0.07, 'ckSlide', 0).p(T + 0.2, 'ckSlideF', 0.12, 'out').p(T + 0.42, 'cross', 0.22).cut(T, undefined, 0.09).x(T - 0.2, { y: ckLane }, 0.2).x(T, { x: gx - d * 31 }, 0.47, 'in2').x(T + 0.12, { x: gx + d * 14 }, 0.12, 'lin').x(T + 0.4, { x: d > 0 ? XR : XL }, 0.28, 'out').x(T + 0.4, { y: FIGHT_Y }, 0.2).x(T + 0.44, { fl: d > 0 ? 1 : 0 }, 0.01); };
    // the cuts go to whoever's on the side that leaves them where they need to be for the last one. On the eleventh the other one just walks past, with her swords down
    D.on.forEach((n, i) => { const T = ckStroke(n), gx = M.who[i].x, one = i === 6 ? A : i % 2 ? A : B, s = one === A ? sA : sB; cut(one, T, gx, s); if (one === A) sA = -sA; else sB = -sB; if (i === 6) { const o = B, d = -sB; o.x(T - 0.45, { fl: d > 0 ? 0 : 1 }, 0.01).p(T - 0.3, 'ckGlide', 0.2).x(T + 0.5, { x: d > 0 ? XR : XL }, 0.95).x(T, { y: 270 }, 0.4).x(T + 0.5, { y: FIGHT_Y }, 0.4).x(T + 0.54, { fl: d > 0 ? 1 : 0 }, 0.01).p(T + 0.55, 'cross', 0.2); sB = -sB; } });
    [[A, sA], [B, sB]].forEach(([tr, s], i) => { const d = -s; tr.x(Z - 0.4, { fl: d > 0 ? 0 : 1 }, 0.01).p(Z - 0.1, 'ckSlideG', 0.26).p(Z, 'ckSlide', 0.09, 'in').p(Z + 0.3, 'ckSlide', 0).cut(Z, undefined, 0.09).x(Z - 0.2, { y: i ? 300 : 278 }, 0.2).x(Z, { x: 262 - d * 6 }, 0.3, 'in2').x(Z + 0.3, { x: 262 + d * 150 }, 0.3, 'out').x(Z + 1.5, { x: 262 + d * 168 }, 1.2, 'out').x(Z + 0.9, { y: FIGHT_Y }, 0.4).p(Z + 0.9, 'ckStill', 0.6); const e = Z + 2; if (i) ckBack(tr, 1, e, Z + 3, 262 + d * 168, d); else { if (d < 0) ckBack(tr, 0, e, Z + 2.9, 262 + d * 168, d); else tr.x(Z + 2.6, { x: ckHomeX }, 0.6).p(Z + 2.7, 'home', 0.4).x(Z + 2.55, { fl: 1 }, 0.01); } });
  },
};
function ckTracks(a, M) { if (M.tr) return M.tr; const A = ckNew(), B = ckNew(); if (CKK[M.id]) CKK[M.id](a, M, A, B); return (M.tr = [A.end(), B.end()]); }
// every cut clean: they run into each other in front of whoever it was for, and end up on their knees
function ckBumpTracks(gx, W) { const A = ckNew(), B = ckNew(), cx = clamp(gx + 58, 290, 392); [[A, W[0], 1, ckHomeX], [B, W[1], -1, ckHomeX + 44]].forEach(([tr, w, s, to], i) => { const y = i ? 280 : FIGHT_Y; tr.x(0.02, { h: 0, al: 1, roll: 0, bk: 0, nb: 0, fl: s > 0 ? 1 : 0 }, 0.01).x(0.3, { x: cx + s * 9, y: FIGHT_Y, up: 0 }, 0.28, 'in').p(0.24, 'ckGlide', 0.16).p(0.36, 'ckThrown', 0.06, 'in').x(0.36, { fl: 1 }, 0.01).x(0.85, { x: to, y }, 0.5, 'out').x(0.6, { up: 20 }, 0.26, 'out').x(0.88, { up: 0 }, 0.28, 'in').p(0.78, 'ckThrown', 0).p(0.98, 'ckKneel', 0.16).p(9, 'ckKneel', 0); }); B.p(1.6, 'ckKneel', 0); return [A.end(), B.end()]; }
const CK_KNEEL = (() => { const A = ckNew().p(0, 'ckKneel', 0), B = ckNew().p(0, 'ckKneel', 0); A.x(0, { x: ckHomeX, y: FIGHT_Y }, 0); B.x(0, { x: ckHomeX + 44, y: 280, h: 0, fl: 1 }, 0); return [A.end(), B.end()]; })();
// in from the right, a step a second. She stops, and what's under her feet takes one more step
const CK_ARR = { len: 5.2, walk: 3, on: 4.1 };
const CK_IN = (() => { const A = ckNew(), B = ckNew(), W = CK_ARR.walk; for (const tr of [A, B]) { tr.x(0, { x: 640 }, 0).x(W, { x: ckHomeX }, W, 'lin'); for (let i = 0; i < 6; i++) tr.p(0.08 + i * 0.5, 'walk' + (i % 6 + 1), 0.4, 'lin'); tr.p(W + 0.2, 'ckStill', 0.3); } B.x(W + 0.62, { x: ckHomeX - 26 }, 0.6).p(W + 0.35, 'walk2', 0.3).p(W + 0.8, 'ckStill', 0.3).p(W + 1.1, 'ckLook', 0.3); A.p(W + 1.0, 'ckStill', 0).p(W + 1.2, 'ckLook', 0.3).p(W + 1.9, 'home', 0.4); B.x(W + 1.75, { x: ckHomeX }, 0.4).p(W + 1.9, 'home', 0.4); return [A.end(), B.end()]; })();
// the one in white goes out. Sable's up on the glass where she always was, looks at the place next to her, and puts them away
const CK_GO = { len: 5.6, out: 1.3, up: 2.3, look: 2.9, away: 3.9 };
const CK_OUT = (() => { const A = ckNew(), B = ckNew(), G = CK_GO; A.p(0.12, 'ckThrown', 0.1, 'out').p(0.7, 'ckKneel', 0.4).p(G.out + 1, 'ckStill', 0.8).x(0.35, { x: ckHomeX + 10 }, 0.3, 'out').x(G.out + 0.9, { al: 0, sil: 1 }, 0.9); B.p(0.12, 'ckThrown', 0.1, 'out').p(0.7, 'ckKneel', 0.4).x(1.4, { x: ckHomeX - 46 }, 0.6).p(G.up - 0.3, 'ckStill', 0.3); ckRise(B, G.up, ckHomeX - 46); B.x(G.up - 0.35, { fl: 0 }, 0.01).p(G.look, 'ckLook', 0.6).p(G.away - 0.25, 'ckLook', 0).p(G.away, 'ckAway', 0.3).x(G.away + 0.1, { nb: 1, nf: 1 }, 0.01).p(G.away + 0.7, 'ckLook', 0.5); return [A.end(), B.end()]; })();
function ckOne(tr, s, R) { const w = { s }; for (const c in CK_CH) w[c] = arAt(tr.X, c, s, R[c]); w.p = Object.assign({}, tr.P.length ? poseAt(tr.P, CKP, 'home', s) : CKP.home); w.tr = tr; return w; }
function ckSee(v, t, p) {
  const S = v.ckS || (v.ckS = { w: null }); if (S.t === t || !p) return S; const F = View.F, u = v.u, a = F.act && F.act.actor === u && F.act.sf && F.act.sf.ck ? F.act : null, M = a && a.sf.ck, at0 = F.arrive && F.arrive[u.id], R = Object.assign({}, CK_CH, { x: v.x, y: v.y, up: -(v.lift || 0), fl: v.flip ? 1 : 0 });
  let src = 'rest', L = null, s = 0; S.fall = v.fallT != null && v.fallFromT === v.fallT && v.fallShownT != null; const pin = u.ckStay && (!a || a.id !== 'ckPin'); if (pin && (!a || F.act.id === 'ckPin')) R.nb = 1;
  if (a) { const b = a.blows && a.blows[a.blows.length - 1], q = arS(v, a, t), T = M.T.length ? M.T[M.T.length - 1] : 0; if (b && b.grade && M.id !== 'midnight' && !M.bump && a.blows.length > 1 && arTally(a).all && q > T) { M.bump = true; S.bump = { t: t - (q - T), L: ckBumpTracks((M.who[M.who.length - 1] || {}).x || 262, S.w), x: (M.who[M.who.length - 1] || {}).x || 262 }; } }
  if (S.fall) { src = 'fall'; L = CK_OUT; s = t - Math.max(v.fallT, v.fallShownT || 0); } else if (at0 != null && t < at0 + CK_ARR.len) { src = 'in'; L = CK_IN; s = Math.max(0, t - at0); }
  else if (S.bump && t < S.bump.t + 1.05) { src = 'bump' + S.bump.t; L = S.bump.L; s = t - S.bump.t; } else if (a && !M.bump) { src = a; L = ckTracks(a, M); s = arS(v, a, t); } else if (u.arOpen) { src = 'open'; L = CK_KNEEL; }
  if (S.src !== src) { S.from = S.w; S.t0 = t; S.d = src === 'fall' || src === 'in' || S.src === 'in' ? 0 : typeof src === 'string' && src.startsWith('bump') ? 0.1 : src === 'open' ? 0.1 : S.src === 'open' ? 0.5 : L ? 0.2 : 0.42; S.src = src; }
  const k = S.from && S.d ? smooth(clamp((t - S.t0) / S.d, 0, 1)) : 1, one = i => {
    const r = i ? Object.assign({}, R, { h: S.fall ? 1 : 1, up: 0 }) : R, w = L ? ckOne(L[i], s, r) : Object.assign({ s: 0, p: Object.assign({}, p) }, r); if (i && !L) w.p.gls = 0;
    if (k < 1) { const f = S.from[i]; for (const c in CK_CH) if (c !== 'fl' && c !== 'nb' && c !== 'nf' && c !== 'bk') w[c] = lerp(f[c], w[c], k); w.p = poseMix(f.p, w.p, k); } return w;
  }; S.w = [one(0), one(1)]; S.t = t; S.over = !!u.ckOver; S.a = a; S.M = M; S.k = k;
  // while the clock's turning over, they go round with it. From the moment it's on its edge the other one's on top
  if (M && M.id === 'over') { const q = arS(v, a, t), O = CK_OVER, g = clamp((q - O.turn) / (O.down - O.turn), 0, 1); S.turn = g > 0 && g < 1 ? Math.cos(Math.PI * smooth(g)) : 1; S.over = g >= 0.5; } else S.turn = 1;
  return S;
}
// the trail of a cut (view.js smearAt, for tracks)
function ckSmear(w) { const s = w.s, tr = w.tr; if (!tr) return null; for (const [T, part, d] of tr.cuts) if (s > T - d && s < T + 0.13) return { sample: u => poseAt(tr.P, CKP, 'home', lerp(T - d, Math.min(s, T + 0.02), u)), from: poseAt(tr.P, CKP, 'home', T - d), tail: easeOut(clamp((s - T) / 0.13, 0, 1)), seed: 5, part }; return null; }
// ---------------------------------------------------------------- the one under the glass
// a picture upside down under (x, y), shivering a bit. deep: how far down she's gone
function ckUnder(q, st, x, y, flip, al, t, o = {}) {
  if (!st || !st.w || al <= 0.02) return; q.save(); q.globalAlpha *= al; q.imageSmoothingEnabled = false; const h = st.h, n = 4, sy = o.sq ?? 0.94, X0 = flip ? -st.ox - st.w : st.ox; q.translate(Math.round(x), Math.round(y + (o.deep || 0))); q.scale(1, -1);
  for (let j = 0; j < h; j += n) { const up = -(st.oy + j), dx = Math.round((o.wob ?? 0.9) * Math.sin(up / 7 + t * 2.6) * Math.min(1, up / 26)), hh = Math.min(n, h - j); q.save(); if (flip) { q.scale(-1, 1); q.drawImage(st.c, 0, j, st.w, hh, st.ox + dx, (st.oy + j) * sy, st.w, hh * sy + 0.6); } else q.drawImage(st.c, 0, j, st.w, hh, st.ox + dx, (st.oy + j) * sy, st.w, hh * sy + 0.6); q.restore(); }
  q.restore();
}
{
  const views = () => { const V = typeof View !== 'undefined' && View.F ? View : null; return V && V.vis ? V.vis : []; }, mine = () => views().find(v => v.art === ART.arSable);
  CKW.under = (q, t) => {
    const v0 = mine(), k = v0 && v0.ckS ? v0.ckS.turn ?? 1 : 1; if (Math.abs(k) < 0.2) return;
    for (const v of views()) if (v !== v0 && v.st && v.st.w && v.u.side === 'hero' && !v.u.off) ckUnder(q, v.st, v.x, v.y, v.flip, 0.2 * (v.alpha == null ? 1 : v.alpha), t, { deep: -(v.lift || 0) });
    if (!v0 || !v0.ckS || !v0.ckS.w) return; const S = v0.ckS; S.w.forEach((w, i) => { if (w.h < 0.5 || w.al < 0.02) return; const e = clamp((1 - w.h) * 2, 0, 1); ckUnder(q, i ? S.st1 : v0.st, w.px ?? w.x, w.y, w.fl > 0.5, 0.86 * (1 - e) * w.al, t, { deep: 14 * e, sq: 0.94 * Math.abs(k) }); });
  };
  const stand = { c: null }, body = (q, st, w, t, L) => { const drop = w.h > 0.001 ? Math.round(w.h * 2 * 54) : 0, y = Math.round(w.y), up = w.roll > 90; q.save(); if (drop) { q.beginPath(); if (up) q.rect(-400, y, 1600, 900); else q.rect(-400, -600, 1600, 600 + y + 1); q.clip(); } sprDraw(q, st, w.px, y + (up ? -drop : drop) - Math.round(w.up), { flip: w.fl > 0.5, alpha: w.al, shade: L ? L.shade : 0, rimL: L ? L.rimL : 0, rimR: L ? L.rimR : 0, roll: w.roll ? w.roll * D2R : 0, piv: 0 }); q.restore(); };
  ART.arSable = Object.assign({}, ART.sableGC, {
    poses: CKP, draw: ckDraw, drawBack: null, actFx: null, cineCam: null, cineDark: null, ghosts: false, glowOf: null, idleFx: null, mass: 0.8, face: { x: 0, y: 0, size: 70 },
    state(v, p, t, a) {
      const S = ckSee(v, t, p), w = S.w[0], wh = S.over ? 1 : 0; for (const c in w.p) if (c in p || c === 'hx') p[c] = w.p[c]; p.wh = wh; p.nb = w.nb > 0.5 ? 1 : 0; p.nf = w.nf > 0.5 ? 1 : 0; p.bk = w.bk > 0.5 ? 1 : 0; p.sil = w.sil; p.roll = 0; const turn = S.turn ?? 1;
      const hx = q => (q.p.hx || 0) * (q.fl > 0.5 ? -1 : 1); w.px = Math.round(w.x + (S.a || S.src !== 'rest' ? hx(w) : 0)); if (S.src !== 'rest' || S.k < 1) { v.x = w.px; v.y = Math.round(w.y); v.lift = -Math.round(w.up); v.flip = w.fl > 0.5; }
      if (w.h > 0.001) { v.clipY = v.y + 1; v.lift += Math.round(w.h * 2 * 54); } v.shK = clamp(1 - w.h * 2.4, 0, 1) * Math.abs(turn); if (w.h >= 0.5) v.alpha = 0; else v.alpha *= w.al; v.ord = { t, y: w.y }; if (Math.abs(turn) < 1) v.alpha = 0; arTag(v, t);
      CKB.sm = ckSmear(w); p.smk = CKB.sm ? Math.round(w.s * 60) / 4 : 0;
      // and the other one
      const o = S.w[1], q = o.p, B = S.fake || (S.fake = { art: ART.arSable, x: 0, y: 0, lift: 0, cl: null }); o.px = Math.round(o.x + (S.a || S.src !== 'rest' ? hx(o) : 0)); q.wh = 1 - wh; q.nb = o.nb > 0.5 ? 1 : 0; q.nf = o.nf > 0.5 ? 1 : 0; q.bk = o.bk > 0.5 ? 1 : 0; q.sil = o.sil; B.x = o.px; B.y = o.y; B.lift = -o.up; if (Math.abs(o.px - (S.lx ?? o.px)) > 60) B.cl = null; S.lx = o.px;
      const cloth = View.clothOf(B, q, t), sm = ckSmear(o), key = Object.values(q).map(n => Math.round(n * 4)).join() + '|' + (cloth ? cloth.key : '') + (sm ? '|' + Math.round(o.s * 60) : ''); S.st1 = S.st1 || {}; if (S.key1 !== key) { S.key1 = key; const s0 = CKB.sm; CKB.sm = null; ckDraw(q, S.st1, { cloth, smear: sm }); CKB.sm = s0; }
      if (S.F !== View.F) { S.F = View.F; View.props = View.props || []; if (typeof ckProps === 'function') ckProps(v); View.props.push({ F: View.F, t0: -1e9, t1: 1e9, y: () => (S.w ? S.w[1].y + 0.5 : 0), draw: (g, tt) => { const z = S.w && S.w[1]; if (!z || z.h >= 0.5 || z.al < 0.02 || Math.abs(S.turn ?? 1) < 1) return; const L = Light.at(z.px); if (z.roll < 90) sprShadow(g, S.st1, z.px, Math.round(z.y), L.sx, L.sy, L.sh * clamp(1 - z.h * 2.4, 0, 1) * z.al); body(g, S.st1, z, tt, L); } },
        // going round with the clock: whoever's on top of it stands up on it, and the other one hangs from the underside
        { F: View.F, t0: -1e9, t1: 1e9, y: () => FIGHT_Y + 1, draw: (g, tt) => { const k = S.turn ?? 1; if (Math.abs(k) >= 1 || !S.w) return; for (const [i, st] of [[0, v.st], [1, S.st1]]) { const z = S.w[i], kk = i ? -Math.abs(k) : Math.abs(k), y = CKF.yc + (FIGHT_Y - CKF.yc) * (i ? Math.abs(k) : Math.abs(k)); if (!st || !st.w) continue; g.save(); g.imageSmoothingEnabled = false; g.translate(z.px, y); g.scale(z.fl > 0.5 ? -1 : 1, kk || 0.01); g.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); g.restore(); } } }); }
    },
    hurt(h, p) { const H = CKP[h.parry ? 'parry' : 'hurt'], o = {}; for (const c of ['ff', 'fb', 'drop', 'lean', 'tip', 'rEx', 'rEy', 'rHx', 'rHy', 'wa', 'lEx', 'lEy', 'lHx', 'lHy', 'wb', 'face']) o[c] = H[c]; return o; },
  });
}
