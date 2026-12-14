'use strict';
// THE SECRET BOSS, FORM 3: MAY I? (plan 51, section 6): Simon's needle, as long as a street, and he asks you to dance with it. Blows: nobody3-moves.js
// (DANCE). Everything comes from where he is round you (mdTh: 0 on his own side, 90 in front of you, 180 behind your back) and where his hand is: he only
// holds the last of it, so the other end is on the road somewhere behind him. Loads after nobody3-kit.js.
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 0, pl: 0, bo: 1 }, ...o, { adv: 0 }), W = (a, b, o) => Object.assign({ wd: 1, w0: a, w1: b }, o);
  P.mdBow = A({ rHx: 8, rHy: -20, lHx: -14, lHy: -30, rt: 46, hx: -3, drop: 2, ff: 9, fb: -5, tip: 14, cl: 0.1 }); P.mdTake = A({ rHx: -14, rHy: -38, lHx: 10, lHy: -22, rt: -10, hx: -2, ff: 5, fb: -5, tip: 10, cl: 0.4 });
  P.mdHold = A({ rHx: 2, rHy: -31, lHx: -13, lHy: -44, rt: -6, hx: -1, ff: 6, fb: -4, tip: -4, cl: 0.2 }); P.mdGo = A(P.walk, { pk: 0, rHx: -4, rHy: -24, bo: 1, pl: 1, tip: -6 });
  P.mdThW = A({ rHx: -11, rHy: -27, lHx: 11, lHy: -34, rt: -16, hx: -4, drop: 3, ff: 8, fb: -8, tip: 8, cl: 0.2 }); P.mdTh = A({ rHx: 21, rHy: -25, lHx: -15, lHy: -40, rt: 16, hx: 6, drop: 7, ff: 20, fb: -13, tip: -10, ey: 1, cl: 1.3 });
  // on his toes: one foot across the other, and the other way
  P.mdStA = A({ rHx: 3, rHy: -29, lHx: -12, lHy: -46, rt: -8, ff: 5, ffy: 3, fb: 2, fby: 2, air: 2, tip: 10, cl: 0.9 }); P.mdStB = A({ rHx: 3, rHy: -29, lHx: -13, lHy: -42, rt: 7, ff: -4, ffy: 2, fb: 7, fby: 6, air: 4, tip: -12, cl: 1.1 });
  P.mdSpW = A({ rHx: 6, rHy: -27, lHx: 9, lHy: -27, rt: 10, drop: 5, ff: 7, fb: -8, tip: -14, cl: 0.2 }); P.mdSp = A({ rHx: 12, rHy: -32, lHx: -15, lHy: -36, rt: -8, ff: 8, ffy: 12, fb: -1, tip: 12, ey: 1, cl: 1.6 });
  // an arm round your back; lower, and a good look at you; and his toe
  P.mdDip = A({ rHx: -11, rHy: -26, lHx: 15, lHy: -26, rt: 14, hx: 1, drop: 3, ff: 14, fb: -7, tip: 4, cl: 0.3 }); P.mdDipL = A({ rHx: -14, rHy: -30, lHx: 18, lHy: -18, rt: 34, hx: 2, drop: 8, ff: 18, fb: -10, tip: 8, ey: 1, cl: 0.1 }); P.mdToe = A({ rHx: -13, rHy: -32, lHx: 9, lHy: -40, rt: -22, hx: -1, ff: 18, ffy: 27, fb: -5, tip: 22, ey: 2, cl: 1.4 }, W(120, 20, { wr: 24 }));
  P.mdUpW = A({ rHx: 6, rHy: -21, lHx: -1, lHy: -20, rt: 20, drop: 10, ff: 9, fb: -8, tip: -34, ey: 1, cl: 0.2 }); P.mdUp = A({ rHx: 6, rHy: -51, lHx: 0, lHy: -51, rt: -6, air: 2, ff: 7, fb: -6, tip: -20, ey: 2, cl: 1.2 });
  P.mdPu = A(P.walk, { pk: 0, pl: 0, rHx: 7, rHy: -48, lHx: 1, lHy: -48, rt: 10, bo: 1, tip: -10, cl: 1 }); P.mdPole = A({ rHx: 11, rHy: -42, pl: 1, rt: -8, ff: 4, fb: -5, tip: -36, cl: 0.2 });
}
const MD_R = 46, MD_TH = [[0, 0], [2.42, 0], [2.92, 180, smooth], [3.17, 180], [3.67, 360, smooth], [6.12, 360], [6.4, 540, smooth], [6.57, 540], [6.85, 720, smooth]], MD_SP = [[0, 0], [4.12, 0], [4.46, -26, smooth], [DANCE.twirl, 180, k => k * k], [5.2, 360, easeOut]];
const mdTh = t => nobKeyed(MD_TH, t), mdSide = t => (Math.cos(mdTh(t) * D2R) >= 0 ? 1 : -1);
function mdS(a) { const N = a.nb; if (N.S0) return N.S0; const H = a.actor, d = View.dirOf(H), u = N.you; return (N.S0 = { d, u, Q: { x: u.x - d * 246, y: u.y + 2 } }); }
// 1 the way he always faces, -1 the other
function mdFace(a, t) { const q = N3.how(a), E = N3.end(a, t); if (q === 'end') return E < 0.08 || E > 0.96 ? 1 : -1; if (q) return 1; const sp = nobKeyed(MD_SP, t), s = mdSide(t); return Math.cos(sp * D2R) < -0.05 ? -s : s; }
// how far up it is standing, once he starts (E seconds)
const mdUpAn = E => lerp(11, 90, clamp(E < 0 ? 0 : E < 0.88 ? Math.pow(E / 0.88, 1.25) : 1, 0, 1)) + (E > 0.88 ? 3 * Math.exp(-6 * (E - 0.88)) * Math.sin((E - 0.88) * 26) : 0);
NOB_WAY.nobMay = function (a, T) {
  const S = mdS(a), G = DANCE, d = S.d, u = S.u, H = a.actor, q = N3.how(a), m = N3.mix, h = { x: H.x, y: H.y, up: 0 }; let t = T - a.t0; if (q === 'early') t = Math.min(t, a.lastL - a.t0); const E = N3.end(a, t), F = mdFace(a, t), out = (p, f = F) => Object.assign(p, { flip: f > 0 ? d < 0 : d > 0 });
  const at = z => { const th = mdTh(z) * D2R, r = nobKeyed([[0, MD_R], [7.2, MD_R], [7.42, 24, smooth], [7.9, 22], [G.dip, 26], [G.dip + 0.3, 31, smooth]], z); return { x: u.x - d * r * Math.cos(th), y: u.y + 1 + 13 * Math.sin(th), up: 0 }; };
  if (!q || q === 'early') { const K = at(t); if (q === 'early' && a.done) { const e = T - a.lastL; return out(m(K, h, smooth(clamp((e - 0.5) / 0.9, 0, 1)))); } return out(t < 1.26 ? h : t < 2.0 ? m(h, K, smooth((t - 1.26) / 0.74)) : K); }
  const K = at(a.lastL - a.t0); if (q !== 'end') return out(m(m(K, { x: u.x - d * 78, y: u.y, up: 0 }, easeOut(clamp(E / 0.3, 0, 1))), h, smooth(clamp((E - 1.25) / 0.6, 0, 1))));
  // up with it, hand over hand, towards the end that is on the road
  const an = mdUpAn(E) * D2R, P = { x: S.Q.x + d * Math.max(13, 49 / Math.tan(an)), y: S.Q.y - 1, up: 0 }; return out(m(m(K, P, smooth(clamp(E / 0.14, 0, 1))), h, smooth(clamp((E - 2.75) / 0.5, 0, 1))));
};
function mdHand(a, t, o) { const p = poseAt(actionKeys(a), ART.nobody.poses, ART.nobody.rest, a.t0 + t), G = nobRig(p), f = View.dirOf(a.actor) * mdFace(a, t); return { x: o.x + f * G.hand.x, y: o.y - (o.up || 0) + G.hand.y }; }
// the two ends of it: A the handle, down on the road; B the point. g: how high off the road A is (it is only ever dragged)
function mdEnds(a, t) {
  const S = mdS(a), G = DANCE, d = S.d, q = N3.how(a), E = N3.end(a, t), o = NOB_WAY.nobMay(a, a.t0 + t), h = mdHand(a, t, o), L = 250;
  if (q === 'end') { const an = mdUpAn(E) * D2R, w = smooth(clamp(E / 0.1, 0, 1)), z = mdLever(S, h); return { A: S.Q, B: { x: lerp(z.x, S.Q.x + d * L * Math.cos(an), w), y: lerp(z.y, S.Q.y - L * Math.sin(an), w) } }; }
  if (t > G.dip + 0.02 && !q) { const k = smooth(clamp((t - G.dip - 0.02) / 0.2, 0, 1)), y = mdYaw(a, t, o, h, S), z = mdLever(S, h); return { A: N3.mix(y.A, S.Q, k), B: N3.mix(y.B, z, k) }; } return mdYaw(a, t, o, h, S);
}
// (its far end stays put on the road, and his hand says how high the point is)
function mdLever(S, h) { const r = Math.max(40, Math.abs(h.x - S.Q.x)), k = Math.min(1.3, 246 / r); return { x: S.Q.x + (h.x - S.Q.x) * k, y: S.Q.y + (h.y - S.Q.y) * k }; }
function mdYaw(a, t, o, h, S) { const d = S.d, f = (mdTh(t) + nobKeyed(MD_SP, t)) * D2R, c = Math.cos(f), n = Math.sin(f), gy = o.y + 1 + n * 74; const A = { x: h.x - d * c * 224, y: gy }; return { A, B: { x: h.x + d * c * nobKeyed([[0, 25], [7.2, 25], [7.42, 5, smooth], [DANCE.dip, 5], [DANCE.dip + 0.2, 25, smooth]], t), y: h.y - n * 8 + (h.y - gy) * 0.05 * Math.abs(c) } }; }
NobMetal.AT.nobMay = function (a, t, u) {
  if (!a.nb) return { home: 9 }; const S = mdS(a), q = N3.how(a), E = N3.end(a, t), d = S.d; if (q === 'end' ? E > 2.55 : q ? E > 0.75 : t < 0.86) return { home: q ? E - (q === 'end' ? 2.55 : 0.75) : 9 };
  const Z = mdEnds(a, t), o = NOB_WAY.nobMay(a, a.t0 + t), sp = Math.sin((mdTh(t) + nobKeyed(MD_SP, t)) * D2R); return { row: q === 'end' ? o.y - 1 : sp > 0.3 ? Math.max(o.y, S.u.y) + 2 : o.y + (sp < -0.3 ? -2 : 1), draw(g, T) {
    let { A, B } = Z; if (t < 1.26) { const k = smooth(clamp((t - 0.86) / 0.4, 0, 1)), p = NobMetal.foot(u, 'duelist'), an = (90 + 9 * 1) * D2R, k2 = k * k, r = lerp(Math.PI / 2 - 9 * D2R, 0, k2), B0 = { x: p.x, y: p.y }, b = { x: lerp(B0.x, B.x, smooth(clamp((t - 1.0) / 0.26, 0, 1))), y: lerp(B0.y, B.y, smooth(clamp((t - 1.0) / 0.26, 0, 1))) }; A = { x: b.x - d * 250 * Math.cos(r), y: Math.min(lerp(b.y, A.y, k2), b.y - 250 * Math.sin(r) + (A.y - b.y) * k2) }; B = b; }
    if (q && q !== 'end') { const k = smooth(clamp((E - 0.45) / 0.3, 0, 1)); B = { x: B.x, y: lerp(B.y, A.y, k) }; NobMetal.pool(g, (A.x + B.x) / 2, A.y, 60 * k, T); if (E > 0.6) { const z = (E - 0.6) / 0.15; A = N3.mix(A, { x: (A.x + B.x) / 2, y: A.y }, z); B = N3.mix(B, A, z); } }
    if (q === 'end' && E > 2.2) { const s = ((E - 2.2) / 0.32) ** 2, dy = 250 * Math.min(1, s); NobMetal.pool(g, A.x, A.y, 18 * clamp((E - 2.1) / 0.12, 0, 1), T); if (dy > 246) return; g.save(); g.beginPath(); g.rect(-400, -400, 1600, A.y + 400); g.clip(); N3.stretch(g, 'duelist', { x: A.x, y: A.y + dy }, { x: B.x, y: B.y + dy }, T); g.restore(); return; } N3.stretch(g, 'duelist', A, B, T);
  } };
};

// ---------------------------------------------------------------- and you
NOB_TOSS.nobMay = function (a, T, u) {
  const S = mdS(a), G = DANCE, d = S.d, t = T - a.t0, q = N3.how(a), E = N3.end(a, t);
  if (u !== S.u) { const s = t - G.twirl + 0.16 + 0.05 * a.nb.all.indexOf(u); return !u.down && s > 0 && s < 0.5 && (!a.done || q === 'twirl') ? { x: 0, up: 22 * 4 * (s / 0.5) * (1 - s / 0.5), roll: 0, pose: null } : null; }
  if (q && q !== 'end') { const b = nmLast(a, u, T); if (!a.nobBrk || q !== 'dip' && q !== 'held') return null; const s = E, up0 = q === 'held' ? 24 : 4; if (s < 0.24) return { x: 0, up: up0 * (1 - (s / 0.24) ** 2), roll: 0, pose: 'guard' }; return null; }
  const flip = mdSide(t) > 0 ? null : true, b = nmLast(a, u, T), s = b ? T - b.nobT : 9, hurt = b && !nobSafe(b);
  // round, on one spot, and it takes a while to stop
  if (b && b.def.k === 'twirl' && s < 0.95) { const k = s / 0.95, n = Math.floor((1 - (1 - k) ** 2) * 9); return { x: d * 8 * Math.sin(k * Math.PI), up: 5 * Math.sin(k * Math.PI) + (n % 2 ? 1 : 0), roll: 0, flip: n % 2 === 1, pose: 'hurt', w: 0.75 }; }
  if (t > 7.24 && t < G.dip + 0.01) { const k = smooth(clamp((t - 7.24) / 0.4, 0, 1)), l = smooth(clamp((t - 7.54) / 0.2, 0, 1)); return { x: d * 3 * k, up: -2 * k - 3 * l, roll: d * (34 * k + 24 * l), pose: 'hurt', w: 0.6 * k }; }
  // his toe; the point, and the point; and the whole of it
  const A = [[G.dip, -5, 58], [G.up[0], 36, 360 + 88], [G.up[1], 36, 720 + 88], [G.raise, 30, 1080 + 90]], i = A.findIndex((z, j) => t >= z[0] && (j === 3 || t < A[j + 1][0])); if (i >= 0 && i < 3 && !q) { const [t0, u0, r0] = A[i], [t1, u1, r1] = A[i + 1], D = t1 - t0, z = t - t0; return { x: d * 4, up: nobArc(z, D, u0, u1, 1150), roll: d * lerp(r0, r1, easeOut(z / D) * 0.6 + z / D * 0.4), pose: 'hurt' }; }
  if (i === 3) {
    const tip = e => { const an = mdUpAn(e) * D2R; return { x: S.Q.x + d * 250 * Math.cos(an) - u.x, up: S.Q.y - u.y + 250 * Math.sin(an) - 16 }; }, off = 0.84; if (!q || E < off) { const e = Math.max(0, E), z = tip(e), z0 = mdEnds(a, t).B, w = smooth(clamp(e / 0.1, 0, 1)); return { x: lerp(z0.x - u.x, z.x, w), up: lerp(30, z.up, w), roll: d * (90 - 24 * clamp(e / off, 0, 1)), pose: 'hurt' }; }
    // off the end of it when it stops, and all the way back
    const z = E - off, D = 1.12, w = tip(off), X = d * 10; if (z < D) return { x: lerp(w.x, X, z / D), up: nobArc(z, D, w.up, -14, 760), roll: d * lerp(66, 90 + 720, z / D), pose: 'hurt' }; const r = z - D; if (u.down) return null; if (r < 0.6) return { x: X, up: -14 + 6 * Math.sin(Math.min(1, r / 0.16) * Math.PI), roll: d * 90, pose: 'hurt' }; const k = clamp((r - 0.6) / 0.4, 0, 1); return k < 1 ? { x: X * (1 - smooth(k)), up: -14 * (1 - k) + 16 * Math.sin(k * Math.PI), roll: d * 90 * (1 - smooth(k)), pose: 'hurt', w: 1 - k } : null;
  }
  if (b && b.def.k === 'thrust') { const w = castBump(s, 0, 0.42, 0.04, 0.26); if (hurt && w > 0.02) return { x: d * mdSide(b.L - a.t0) * 9 * w, up: 0, roll: d * mdSide(b.L - a.t0) * 13 * w, pose: 'hurt', w, flip }; }
  return flip ? { x: 0, up: 0, roll: 0, flip, pose: null } : null;
};
N3.move('nobMay', {
  state(v, p, s, a) { p.fl = mdFace(a, s) > 0 ? 1 : 0; },
  cam(a, s, c, E) {
    const S = mdS(a), G = DANCE, u = S.u, H = a.actor, d = S.d, K = [[0.1, 0.6, { x: H.x + d * 10, y: H.y - 44, z: 1.7 }], [0.9, 1.3, { x: lerp(H.x, u.x, 0.4), y: H.y - 60, z: 1.15 }], [1.6, 2.15, { x: u.x - d * 22, y: u.y - 34, z: 1.72 }], [G.twirl - 0.5, G.twirl - 0.1, { x: u.x - d * 30, y: u.y - 36, z: 1.35 }], [5.3, 5.9, { x: u.x - d * 12, y: u.y - 34, z: 1.8 }], [7.3, 7.8, { x: u.x - d * 10, y: u.y - 26, z: 2.15 }], [G.dip, G.dip + 0.3, { x: u.x - d * 60, y: u.y - 62, z: 1.35 }]];
    if (N3.how(a) === 'end') { const e = a.lastL - a.t0; K.push([e, e + 0.6, { x: u.x - d * 130, y: AH / 2 - 14, z: 1.02 }], [e + 1.5, e + 1.95, { x: u.x - d * 110, y: u.y - 70, z: 1.25 }], [e + 2.6, e + 3.3, c]); } else if (a.done) { const e = a.lastL - a.t0; K.push([e + 0.7, e + 1.4, c]); } return K;
  },
  act(a, d, Sp) {
    const G = DANCE, S = mdS(a); Sp('nobCloth', 0.1); Sp('nmThud', 1.24); Sp('mdDrag', 1.5); for (const t of [2.42, 3.17, 6.12, 6.57]) Sp('mdDrag', t); Sp('tbWhirl', G.twirl - 0.36); for (const t of [...G.at, ...G.qk]) Sp('mdStab', t - 0.06); Sp('nobCloth', 7.3); for (const t of G.up) Sp('mdStab', t - 0.06); Sp('tbStrain', G.raise - 0.1);
    Fx.kind('mdScratch', { a, t0: a.t0, life: 15 }); View.nmShake = [{ t: a.t0 + 1.26, amp: 4 }]; N3.dust(NobMetal.foot(a.actor, 'duelist').x - d * 236, a.actor.y, 9, 1.26);
  },
  stop(a, d, Sp) { Sp('nmRing'); Sp('nmGrow', 0.95); },
  land(a, u, k, hit, d, Sp, e) {
    const s = mdSide(e.blow.L - a.t0), c = { x: u.x, y: u.y - 28 };
    if (k === 'thrust') { Sp('mdHit'); Fx.kind('mdPierce', { hitBehind: hit ? u : null, x: c.x, y: c.y, dx: d * s, dy: 0.02, n: e.blow.i, t0: e.t, life: 0.34, thin: !hit }); N3.shake(4, d * s, 0.18); }
    if (k === 'twirl') { Sp('nmThud'); N3.shake(9, d, 0.3); for (let i = 0; i < 3; i++) Sp('nobCloth', 0.1 + 0.2 * i); Fx.kind('mdRibbon', { u, hitBehind: u, t0: e.t, life: 1.0 }); N3.dust(u.x, u.y, 7); }
    if (k === 'dip') { Sp('nobKick'); N3.shake(6, 0, 0.2); Fx.kind('mdPierce', { hitBehind: hit ? u : null, x: u.x, y: u.y - 16, dx: 0, dy: -1, n: 9, t0: e.t, life: 0.36, thin: !hit }); N3.dust(u.x, u.y, 6); }
    if (k === 'jab') { Sp('mdHit'); N3.shake(5, 0, 0.2); Fx.kind('mdPierce', { hitBehind: hit ? u : null, x: u.x, y: u.y - 54, dx: 0, dy: -1, n: e.blow.i, t0: e.t, life: 0.36, thin: !hit }); }
    if (k === 'held') { Sp('mdHit'); Sp('nobQuake'); N3.shake(12, 0, 0.4); Fx.kind('mdPierce', { hitBehind: hit ? u : null, x: u.x, y: u.y - 50, dx: 0, dy: -1, n: 3, big: 1, t0: e.t, life: 0.5, thin: !hit }); if (!a.nobBrk) { Sp('tbWhirl', 0.1); Sp('nmThud', 0.88); Sp('nobLift', 0.86); Sp('nobFlat', 1.97); N3.dust(mdS(a).Q.x, mdS(a).Q.y, 9, 0.9); for (const z of [0, 0.03]) N3.dust(u.x + d * 10, u.y, 8, 1.97 + z); View.nmShake = [{ t: e.t + 0.88, amp: 6 }, { t: e.t + 1.97, amp: 8 }]; Sp('nobWet', 2.2); } }
  },
});
Object.assign(FX_KINDS, {
  // what the handle of it does to the road, all the way round
  mdScratch(q, e) {
    const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const t = N3.now(a), n = 46, out = N3.how(a); if (t < 1.3) return; const N = a.nb; N.tr = N.tr || []; const TR = N.tr; if (!out && t < DANCE.dip && (!TR.length || t > TR[TR.length - 1].t + 0.008)) { const z = mdEnds(a, t).A, l = TR[TR.length - 1]; if (!l || Math.hypot(l.x - z.x, l.y - z.y) > 2) TR.push({ t, x: z.x, y: z.y, j: l && Math.hypot(l.x - z.x, l.y - z.y) < 90 }); }
    for (let i = 1; i < TR.length; i++) { const p = TR[i - 1], z = TR[i], g = t - z.t; if (!z.j || g > 1.5) continue; const m = Math.ceil(Math.max(Math.abs(z.x - p.x), Math.abs(z.y - p.y))); for (let k = 0; k < m; k++) { const x = Math.round(lerp(p.x, z.x, k / m)), y = Math.round(lerp(p.y, z.y, k / m)); if (g > 1 && hash2(x, y, 3) < (g - 1) * 2) continue; q.fillStyle = '#120c1c'; q.fillRect(x, y, 2, 2); q.fillStyle = g < 0.12 ? '#ffffff' : g < 0.5 ? nobOilC(Math.floor((x + y) / 14 + t * 6)) : '#6c5c84'; q.fillRect(x, y + 2, 1, 1); } }
  },
  // straight in and out of the other side: one black line with the shine in it, and the air it opened
  mdPierce(q, e, u, dt) {
    const L = e.big ? 190 : 78, g = easeOut(clamp(dt / 0.07, 0, 1)), z = clamp((dt - 0.07) / (e.life - 0.07), 0, 1), nx = -e.dy, ny = e.dx, w = (e.big ? 7 : 3.6) * (1 - z); if (e.thin) return; for (let i = -14; i < L * g; i++) { const k = i / L; if (k < z * 0.9 - 0.1) continue; const W = w * Math.min(1, (1 - k) * 2.2) * (i < 0 ? 0.6 : 1), x = e.x + e.dx * i, y = e.y + e.dy * i; for (let j = -W - 1; j <= W + 1; j++) { const a = Math.abs(j); q.fillStyle = a > W ? '#ffffff' : a > W * 0.55 ? nobOilC(Math.floor(i / 12 + e.n + dt * 20)) : '#08080e'; q.fillRect(Math.round(x + nx * j), Math.round(y + ny * j), 1, 1); } }
    for (const r of e.big ? [10, 22, 34] : [9]) { const R = (6 + r * 0.6) * (0.5 + 0.9 * easeOut(u)), X = e.x + e.dx * r * 1.6, Y = e.y + e.dy * r * 1.6; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; if (hash2(i >> 1, r, e.n) < u * 1.2) continue; const c = Math.cos(a) * R * 0.34, s = Math.sin(a) * R; q.fillStyle = i % 5 ? '#e8e6f0' : nobOilC(i); q.fillRect(Math.round(X + e.dx * c + nx * s), Math.round(Y + e.dy * c + ny * s), 1, 1); } }
  },
  mdRibbon(q, e, u, dt) { const x0 = e.u.x, y0 = e.u.y, C = ['#ffffff', '#c8c4d8', '#6e6a88']; for (let n = 0; n < 3; n++) for (let i = 0; i < 70; i++) { const k = i / 70, a = k * 4.6 + dt * (15 - 8 * u) + n * 2.1, r = 13 + 7 * Math.sin(k * 3 + n) + 6 * u, y = y0 - 6 - 44 * k - n * 2; if (hash2(i, n, 4) < u * u * 1.4 || k > dt * 5) continue; if (Math.sin(a) < 0 && n) continue; q.fillStyle = n === 1 ? nobOilC(Math.floor(i / 12 + dt * 8)) : C[k > 0.7 ? 0 : k > 0.35 ? 1 : 2]; q.fillRect(Math.round(x0 + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.3), 2, 1); } },
});
Object.assign(SOUNDS, {
  mdStab(S, t) { S.swish(t, { dur: 0.14, f0: 900, fp: 4200, f1: 1600, q: 1.2, gain: 0.2, peak: 0.6 }); }, mdHit(S, t) { S.burst(t, { dur: 0.05, f: 4200, q: 1.6, gain: 0.3 }); S.thump(t, { f0: 190, f1: 60, dur: 0.14, gain: 0.45 }); S.tone(t, 0.7, { type: 'sine', f0: 1180, f1: 1172, gain: 0.05, attack: 0.001 }); S.tone(t, 0.5, { type: 'sine', f0: 1771, f1: 1765, gain: 0.025, attack: 0.001 }); },
  mdDrag(S, t) { S.swish(t, { dur: 0.46, f0: 240, fp: 900, f1: 320, q: 0.8, gain: 0.2, peak: 0.5 }); S.tone(t, 0.46, { type: 'sawtooth', f0: 88, f1: 132, gain: 0.03, attack: 0.08 }); },
});
