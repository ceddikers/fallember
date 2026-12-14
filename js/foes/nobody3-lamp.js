'use strict';
// THE SECRET BOSS, FORM 3: HANG IN THERE (plan 51, section 6): Celestia's crook, as tall as a tree, and the lantern off it. Blows: nobody3-moves.js (HANG).
// Everything comes from where the foot of the crook is and how far over it leans (lnCrook), and how far the lantern has swung (lnSwing).
{
  const P = NOB_POSES, pk = { pk: 1, pl: 1 }, A = (...o) => Object.assign({}, NOB_BASE, { pk: 0, pl: 0, bo: 1 }, ...o, { adv: 0 }), W = (a, b, o) => Object.assign({ wd: 1, w0: a, w1: b }, o);
  P.lnLook = A({ pl: 1, rHx: 11, rHy: -36, rt: -4, tip: -26, ff: 5, fb: -4, cl: 0.1 }); P.lnTake = A({ rHx: 11, rHy: -34, lHx: 11, lHy: -22, rt: -14, hx: -2, drop: 3, ff: 9, fb: -6, tip: 8, cl: 0.5 }); P.lnWalk = A(P.walk, { pk: 0, pl: 1, rHx: 11, rHy: -35, bo: 1, tip: -4 }); P.lnPl = A({ rHx: 12, rHy: -32, lHx: 12, lHy: -22, rt: 12, hx: 2, drop: 5, ff: 10, fb: -7, tip: 2, cl: 0.9 });
  // on the pole: his hands behind him on it, and the rest of him straight out
  const on = { rHx: -15, rHy: -34, lHx: -14, lHy: -24 }; P.lnT = A(on, { rt: 4, ff: 8, ffy: 14, fb: 3, fby: 11, tip: -4, cl: 1.1 }); P.lnK = A(on, { rt: -48, hx: 0, ff: 23, ffy: 22, fb: 21, fby: 15, tip: 30, ey: 2, cl: 1.6 }, W(150, 20, { wr: 27 }));
  // over you with it; a good pull; and up
  P.lnUp = A({ rHx: 12, rHy: -38, lHx: 6, lHy: -28, rt: -16, hx: -3, drop: 3, ff: 10, fb: -8, tip: 6, cl: 0.6 }); P.lnOv = A({ rHx: 14, rHy: -26, lHx: 4, lHy: -24, rt: 14, hx: 3, drop: 5, ff: 12, fb: -9, tip: -4, ey: 1, cl: 0.9 }); P.lnYk = A({ rHx: 7, rHy: -26, lHx: -4, lHy: -23, rt: -22, hx: -5, drop: 7, ff: 13, fb: -9, tip: 18, ey: 2, cl: 1 }); P.lnHl = A(P.walk, { pk: 0, pl: 0, rHx: 12, rHy: -34, lHx: 10, lHy: -24, rt: 10, bo: 1, cl: 0.8 });
  P.lnKw = A(pk, { ff: -4, ffy: 16, fb: 0, drop: 2, rt: 12, hx: -2, tip: -18, cl: 0.2 }); P.lnKk = A(pk, { ff: 20, ffy: 22, fb: -4, rt: -24, hx: 2, tip: 4, ey: 2, cl: 1.2 }, W(130, 0, { wr: 24 }));
  // on the back of the lantern: leaning out for it, tucked in, and all of him behind it
  P.lnRb = A({ rHx: 7, rHy: -38, lHx: 6, lHy: -28, rt: -30, hx: -5, drop: 5, ff: 5, fb: 1, tip: 26, cl: 0.4 }); P.lnRf = A({ rHx: 7, rHy: -35, lHx: 8, lHy: -26, rt: 14, hx: -3, drop: 8, ff: 4, fb: -3, tip: -14, cl: 1.2 }); P.lnRx = A({ rHx: 6, rHy: -40, lHx: 7, lHy: -30, rt: 6, hx: -2, drop: 3, ff: 4, fb: -10, fby: 11, tip: 0, ey: 2, cl: 1.7 });
}
const LN_SC = 1.4, LN_CH = 26, LN_R = LN_CH + 49 * LN_SC;
function lnS(a) {
  const N = a.nb; if (N.S0) return N.S0; const H = a.actor, d = View.dirOf(H), u = N.you, X = d < 0 ? Math.max(34, u.x - 72) : Math.min(AW - 34, u.x + 72), P = { x: X - d * 130, y: u.y + 2 };
  return (N.S0 = { d, u, X, P, P0: { x: u.x - d * 37, y: u.y + 1 }, hm: NobMetal.foot(H, 'healer'), O: { x: u.x - d * 112, y: u.y + 2, up: 0 }, pv: { x: P.x + d * 38, y: P.y - 118 } });
}
// the foot of it, how steep it is (90: upright; less: over towards you)
function lnCrook(a, t) {
  const S = lnS(a), d = S.d, G = HANG, q = N3.how(a), E = N3.end(a, t); let x, y, b = 90; const Hk = { x: S.u.x + d * 9, y: S.u.y - 41 }, at = be => { const r = be * D2R, c = d * Math.cos(r), n = -Math.sin(r), k = d < 0 ? 1 : -1; return { x: Hk.x - c * 118 - n * k * 38, y: Hk.y - n * 118 + c * k * 38 }; };
  const o = t < 1.9 ? NOB_WAY.nobHang(a, a.t0 + t) : null, hk = at(24);
  if (t < 0.7) { x = S.hm.x; y = S.hm.y; } else if (t < 1.9) { const k = smooth(clamp((t - 0.7) / 0.24, 0, 1)), z = { x: o.x + d * 13, y: o.y + 1 - 5 * Math.sin(Math.min(1, (t - 0.7) / 1.2) * Math.PI) }, l = smooth(clamp((t - 1.72) / 0.16, 0, 1)); x = lerp(lerp(S.hm.x, z.x, k), S.P0.x, l); y = lerp(lerp(S.hm.y, z.y, k), S.P0.y, l); b = 90 - 5 * Math.sin(k * Math.PI) + 3 * Math.sin(t * 7) * k * (1 - l); }
  else if (t < 3.66) { x = S.P0.x; y = S.P0.y; } else if (t < G.hook - 0.06) { const k = smooth(clamp((t - 3.66) / 0.24, 0, 1)), l = smooth(clamp((t - 3.9) / 0.24, 0, 1)), M = { x: S.O.x + d * 12, y: S.O.y - 22 }; x = lerp(lerp(S.P0.x, M.x, k), hk.x, l); y = lerp(lerp(S.P0.y, M.y, k), hk.y, l); b = lerp(lerp(90, 74, k), 24, l * l); }
  else if (t < 4.95) { const k = (t - G.hook + 0.06) / (4.95 - G.hook + 0.06), l = k * k * (2.2 - 1.2 * k); x = lerp(hk.x, S.P.x, smooth(k)); y = lerp(hk.y, S.P.y, k * k); b = lerp(24, 90, l); }
  else { x = S.P.x; y = S.P.y; const s = t - 4.95; b = 90 + 4 * Math.exp(-6 * s) * Math.sin(s * 30); for (const r of G.r) if (t > r) b += 2.6 * Math.exp(-6 * (t - r)) * Math.sin((t - r) * 70); if (t > G.spin) b += 3 * Math.exp(-5 * (t - G.spin)) * Math.sin((t - G.spin) * 34); if (t > 8) b -= lnSwing(a, t) * 0.045; }
  if (q === 'hang') b += 26 * smooth(clamp(E / 0.3, 0, 1)); const r = b * D2R, c = d * Math.cos(r), n = -Math.sin(r), k = d < 0 ? 1 : -1; return { A: { x, y }, B: { x: x + c * 176, y: y + n * 176 }, wd: d < 0 ? -1 : 1, T: { x: x + c * 118 + n * k * 38, y: y + n * 118 - c * k * 38 } };
}
// degrees, at you
function lnSwing(a, t) {
  const G = HANG, q = N3.how(a), E = N3.end(a, t), K = [[7.9, 0], [8.5, -20, smooth], [G.miss[0], 21, smooth], [9.48, -44, smooth], [G.miss[1], 33, smooth], [10.5, -74, smooth], [G.lamp, 40, k => k * k * (1.6 - 0.6 * k)]]; if (q === 'lamp') return lerp(40, -70, easeOut(clamp(E / 0.45, 0, 1))) * (E > 0.45 ? Math.exp(-2 * (E - 0.45)) * Math.cos((E - 0.45) * 4.4) : 1);
  if (t <= G.lamp && !(q === 'end')) return nobKeyed(K, t); return E < 0.22 ? 40 + 30 * easeOut(E / 0.22) : 70 * Math.exp(-0.95 * (E - 0.22)) * Math.cos((E - 0.22) * 5.2);
}
function lnPhi(t) { return t < 5 ? nobKeyed([[2.06, 0], [HANG.k[0], 165, k => k * k], [HANG.k[1], 525], [3.5, 720, easeOut]], t) : nobKeyed([[6.24, 0], [HANG.spin, 885, k => k ** 1.4], [7.62, 1080, easeOut]], t); }
const lnOn = t => t > 2.12 && t < 3.5 || t > 6.3 && t < 7.62;
function lnFace(a, t) { if (N3.how(a)) return 1; if (lnOn(t)) return Math.cos(lnPhi(t) * D2R) > 0 ? -1 : 1; return 1; }
function lnRider(a, t) { const S = lnS(a), d = S.d, al = lnSwing(a, t) * D2R, T = lnCrook(a, t).T, r = LN_R - 5, s = 33; return { x: T.x + d * Math.sin(al) * r - d * Math.cos(al) * s, y: S.P.y + 1, up: S.P.y + 1 - (T.y + Math.cos(al) * r + Math.sin(al) * s) }; }
NOB_WAY.nobHang = function (a, T) {
  const S = lnS(a), G = HANG, d = S.d, H = a.actor, q = N3.how(a), m = N3.mix, h = { x: H.x, y: H.y, up: 0 }; let t = T - a.t0; if (q === 'early') t = Math.min(t, a.lastL - a.t0); const E = N3.end(a, t), f = lnFace(a, t), out = p => Object.assign(p, { flip: f > 0 ? d < 0 : d > 0 });
  // round the pole at P, so far off the road
  const pole = (P, z, up) => { const c = Math.cos(lnPhi(z) * D2R), n = Math.sin(lnPhi(z) * D2R); return { x: P.x - d * 15 * c, y: P.y + 5 * n, up }; }, I = { x: S.P0.x - d * 15, y: S.P0.y, up: 0 }, J = { x: S.P.x - d * 19, y: S.P.y, up: 0 };
  const way = z => {
    if (z < 0.9) return h; if (z < 2.06) return m(h, { x: S.P0.x - d * 14, y: S.P0.y, up: 0 }, smooth(clamp((z - 0.9) / 0.94, 0, 1))); if (z < 3.5) return pole(S.P0, z, 15 * smooth(clamp((z - 2.06) / 0.2, 0, 1)) + 7 * smooth(clamp((z - 2.6) / 0.5, 0, 1))); if (z < 3.62) return m(pole(S.P0, 3.5, 22), I, (z - 3.5) / 0.12);
    if (z < G.hook) return m(I, S.O, smooth(clamp((z - 3.64) / 0.34, 0, 1))); if (z < 6.24) return m(S.O, J, smooth(clamp((z - G.hook) / 0.5, 0, 1))); if (z < 7.62) return m(J, pole(S.P, z, 66 * smooth(clamp((z - 6.24) / 0.9, 0, 1))), smooth(clamp((z - 6.24) / 0.16, 0, 1))); return m(pole(S.P, 7.62, 66), lnRider(a, z), smooth(clamp((z - 7.62) / 0.4, 0, 1)), 8);
  };
  if (q === 'end') { if (E < 1.3) return out(lnRider(a, t)); const z = lnRider(a, G.lamp + 1.3), l = { x: S.P.x - d * 26, y: H.y, up: 0 }; return out(m(m(z, l, clamp((E - 1.3) / 0.34, 0, 1), 12), h, smooth(clamp((E - 1.9) / 0.9, 0, 1)))); }
  const K = way(q ? a.lastL - a.t0 : t); if (q === 'early') return out(m(K, h, smooth(clamp((T - a.lastL - 0.5) / 1, 0, 1)), 0)); if (!q) return out(K); return out(m(m(K, { x: K.x - d * (q === 'lamp' ? 110 : 44), y: K.y, up: 0 }, clamp(E / 0.36, 0, 1), K.up > 5 ? 14 : 4), h, smooth(clamp((E - 1.2) / 0.62, 0, 1))));
};
NobMetal.AT.nobHang = function (a, t, u) {
  if (!a.nb || t < 0.7) return { home: 9 }; const S = lnS(a), q = N3.how(a), E = N3.end(a, t), d = S.d, hm = q ? (q === 'end' ? 2.2 : 0.85) : 0; if (q && E > hm) return { home: E - hm }; const C = lnCrook(a, t), o = NOB_WAY.nobHang(a, a.t0 + t), bh = lnOn(t) && !q && Math.sin(lnPhi(t) * D2R) < -0.1;
  return { row: bh ? o.y + 2 : Math.min(o.y, C.A.y) - 2, draw(g, T) {
    const sk = q ? clamp((E - hm + 0.36) / 0.36, 0, 1) ** 2 : 0, dy = 182 * sk, fl = S.P.y + 1; if (sk) NobMetal.pool(g, C.A.x, C.A.y, 22 * Math.sin(Math.min(1, sk * 1.4) * Math.PI * 0.5) * (1 - sk * 0.6), T); g.save(); if (sk) { g.beginPath(); g.rect(-400, -400, 1600, C.A.y + 401); g.clip(); }
    N3.stretch(g, 'healer', { x: C.A.x, y: C.A.y + dy }, { x: C.B.x, y: C.B.y + dy }, T, C.wd);
    // a kick goes up it and comes down again
    for (const r of HANG.r) { const z = t - r; if (z > 0 && z < 0.4) for (const k of [0, 1]) { const s = 30 + (k ? 250 - 620 * z : 620 * z); if (s < 20 || s > 130) continue; const x = lerp(C.A.x, C.B.x, s / 176), y = lerp(C.A.y, C.B.y, s / 176); for (let j = -8; j <= 8; j++) for (const w of [-1, 1]) { g.fillStyle = Math.abs(j) < 3 ? '#ffffff' : nobOilC(j + Math.floor(t * 20)); g.fillRect(Math.round(x + w * (5 + 2 * Math.cos(j * 0.4))), Math.round(y + j), 1, 1); } } }
    // the chain, and the lantern on it: it runs down out of the end of the hook
    const home = t < 1.0 && !q, gr = home ? 1 - smooth(clamp((t - 0.7) / 0.26, 0, 1)) : t < 7.7 ? 0 : clamp((t - 7.7) / 0.34, 0, 1); if (gr > 0.02 && !(q && q !== 'end' && q !== 'lamp')) { const al = home ? 0 : lnSwing(a, t), r = al * D2R, n = home ? 11 : LN_CH * Math.min(1, gr * 1.5), D = { x: d * Math.sin(r), y: Math.cos(r) }, O = { x: C.T.x, y: C.T.y + dy }; for (let i = 0; i < n; i += 2) { const x = O.x + D.x * i, y = O.y + D.y * i; NobMetal.R(g, '#040408', x - 1, y - 1, 3, 3); NobMetal.R(g, i % 4 ? '#9aa0ba' : '#5a5e78', x, y - 1, 1, 2); }
      const sc = home ? gr : LN_SC * clamp(gr * 1.5 - 0.5, 0.1, 1); if (sc > 0.15) NobMetal.draw(g, 'lamp', O.x + D.x * n, O.y + D.y * n, -90 - d * al, T, { s: 49, sc, cut: a.nb.dark ? 0 : undefined }); } g.restore();
  } };
};

// ---------------------------------------------------------------- and you
NOB_TOSS.nobHang = function (a, T, u) {
  const S = lnS(a), G = HANG, d = S.d, t = T - a.t0, q = N3.how(a), E = N3.end(a, t), b = nmLast(a, u, T); if (u !== S.u || !b) return null; const s = T - b.nobT, hold = z => { const C = lnCrook(a, z), w = z - G.hook, sw = 26 * Math.exp(-1.6 * w) * Math.sin(w * 8) + 5 * Math.sin(z * 2.4) + G.r.reduce((m, r) => m + (z > r ? 15 * Math.exp(-5 * (z - r)) * Math.sin((z - r) * 46) : 0), 0); return { x: C.T.x - u.x, up: u.y - C.T.y - 35, roll: sw }; };
  if (q === 'hang') return E < 0.4 ? { x: 0, up: 10 * Math.sin(Math.min(1, E / 0.3) * Math.PI), roll: 0, pose: 'guard', w: 0.7 * (1 - E / 0.4) } : null;
  if (q === 'spin' || q === 'early' && t > G.hook) { const p = hold(a.lastL - a.t0), D = 0.42, k = E / D; return k >= 1 ? null : { x: p.x * (1 - smooth(k)), up: p.up * (1 - k * k), roll: p.roll * (1 - k), pose: q === 'early' ? 'hurt' : 'guard', w: 0.8 * (1 - k * k) }; }
  if (b.def.k === 'pole') { if (nobSafe(b)) return null; const w = castBump(s, 0, 0.46, 0.04, 0.3); return w > 0.02 ? { x: d * 11 * w, up: 2 * w, roll: d * 20 * w, pose: 'hurt', w } : null; }
  if (b.def.k === 'hang' || b.def.k === 'rattle') { const p = hold(t), w = smooth(clamp((t - G.hook) / 0.05, 0, 1)); return { x: p.x * w, up: Math.max(0, p.up * w), roll: p.roll * w, pose: 'hurt' }; }
  const XX = S.X - u.x; if (b.def.k === 'spin') { const p = hold(G.spin), D = 0.62, k = s / D; if (k < 1) return { x: lerp(p.x, XX, k), up: nobArc(s, D, p.up, 0, 640), roll: lerp(p.roll, d * 720, easeOut(k) * 0.5 + k * 0.5), pose: 'hurt' }; const r = s - D, ln = G.miss.reduce((m, z) => Math.max(m, castBump(t, z - 0.2, z + 0.4, 0.16, 0.3)), 0); return { x: XX + d * 5 * ln, up: 5 * Math.max(0, Math.sin(Math.min(1, r / 0.2) * Math.PI)), roll: d * 24 * ln + (r < 0.9 ? 3 * Math.sin(r * 9) : 0), pose: 'kneel', w: 1 - 0.35 * ln }; }
  if (b.def.k === 'lamp') {
    const bk = (z, x0, r0) => { const k = clamp(z / 0.5, 0, 1); return k >= 1 ? null : { x: x0 * (1 - smooth(k)), up: 26 * Math.sin(k * Math.PI), roll: r0 * (1 - smooth(Math.min(1, k * 1.5))), pose: k < 0.4 ? 'kneel' : null }; }; if (a.nobBrk) return s < 0.6 ? { x: XX, up: 0, roll: 0, pose: 'guard', w: 1 - s / 0.6 } : bk(s - 0.6, XX, 0);
    const D = 1.0, X2 = XX - d * 8, k = s / D; if (k < 1) return { x: lerp(XX, X2, k) + d * 12 * Math.sin(k * Math.PI), up: nobArc(s, D, 6, -14, 880), roll: d * (90 + 1080) * (1 - (1 - k) ** 1.4), pose: 'hurt' }; if (u.down) return { x: X2, up: 0, roll: 0 }; const r = s - D; if (r < 0.5) return { x: X2, up: -14 + 7 * Math.sin(Math.min(1, r / 0.16) * Math.PI), roll: d * 90, pose: 'hurt' }; const z = bk(r - 0.5, X2, d * 90); if (z) z.up -= 14 * (1 - clamp((r - 0.5) / 0.2, 0, 1)); return z;
  } return null;
};
N3.move('nobHang', {
  state(v, p, s, a) { const q = N3.how(a), E = N3.end(a, s); p.fl = lnFace(a, s) > 0 ? 1 : 0; if (!q && s > 7.7 || q === 'end' && E < 1.6) { const k = q ? 1 - clamp((E - 1.3) / 0.25, 0, 1) : smooth(clamp((s - 7.7) / 0.4, 0, 1)); p.roll = lnSwing(a, s) * -View.dirOf(a.actor) * k; p.piv = 2; } },
  cam(a, s, c, E) {
    const S = lnS(a), G = HANG, d = S.d, u = S.u, H = a.actor, e = a.lastL - a.t0, K = [[0.1, 0.5, { x: H.x, y: H.y - 78, z: 1.3 }], [1.0, 1.9, { x: u.x - d * 24, y: u.y - 44, z: 1.5 }], [3.6, 4.1, { x: u.x - d * 48, y: u.y - 56, z: 1.4 }], [4.42, 4.95, { x: S.P.x + d * 12, y: u.y - 72, z: 1.42 }], [G.spin, G.spin + 0.5, { x: lerp(S.P.x, S.X, 0.5), y: u.y - 62, z: 1.22 }], [G.miss[0] + 0.1, G.miss[1] - 0.1, { x: lerp(S.P.x, S.X, 0.55), y: u.y - 58, z: 1.34 }], [10.1, 10.6, { x: lerp(S.P.x, S.X, 0.45), y: u.y - 62, z: 1.2 }]].filter(z => !a.done || z[0] < e); if (a.done) K.push([e + 1.0, e + 1.8, c]); return K;
  },
  act(a, d, Sp) {
    const G = HANG, S = lnS(a), dust = N3.dust; Sp('nobGrip', 0.6); Sp('nobWet', 0.7); Sp('nmThud', 1.88); dust(S.P0.x, S.P0.y, 6, 1.88); for (const t of [2.3, 2.95, 6.5, 6.85]) Sp('nobCloth', t); Sp('tbWhirl', 3.95); Sp('nmThud', 4.94); dust(S.P.x, S.P.y, 9, 4.94); Sp('nobWet', 7.7); Sp('nmGrow', 7.72); for (const t of [8.5, 9.5, 10.5]) Sp('lnCreak', t); for (const t of G.miss) Sp('mdStab', t - 0.14); Sp('tbWhirl', 10.6); View.nmShake = [{ t: a.t0 + 1.88, amp: 3 }, { t: a.t0 + 4.94, amp: 6 }];
  },
  stop(a, d, Sp) { Sp('nmRing'); Sp('nmGrow', 1.05); },
  land(a, u, k, hit, d, Sp, e) {
    const S = lnS(a), y = u.y - 28, n = e.blow.i; if (k === 'pole') { Sp('nobKick'); Fx.kind('lnBoot', { hitBehind: hit ? u : null, x: u.x, y, d, n, t0: e.t, life: 0.36, r: 22 }); N3.shake(5, d, 0.2); }
    if (k === 'hang') { Sp('nmRing'); Sp('nobLift', 0.04); N3.shake(8, 0, 0.3); N3.dust(u.x, u.y, 7); if (!a.nobBrk) Fx.kind('lnUp', { a, u, t0: e.t, life: 0.6 }); }
    if (k === 'rattle') { Sp('lnBong'); Sp('nobKick'); N3.shake(4, 0, 0.3); Fx.kind('lnBoot', { x: S.P.x, y: S.P.y - 24, d, n, t0: e.t, life: 0.3, r: 14 }); Fx.kind('lnBoot', { hitBehind: hit ? u : null, x: S.pv.x, y: S.pv.y + 16, d: 0, n: n + 4, t0: e.t + 0.07, life: 0.4, r: 24 }); }
    if (k === 'spin') { Sp('nobKick'); Sp('nobLift'); N3.shake(11, d, 0.35); Fx.kind('lnBoot', { hitBehind: hit ? u : null, x: S.pv.x, y: S.pv.y + 14, d, n, t0: e.t, life: 0.5, r: 44 }); if (!a.nobBrk) { N3.dust(S.X, u.y, 8, 0.62); Sp('nobFlat', 0.62); Sp('nobStep', 0.82); } }
    if (k === 'lamp') { Sp('lnGlass'); Sp('nobQuake'); N3.shake(16, d, 0.5); if (!a.nobBrk) { a.nb.dark = true; Fx.kind('lnOut', { x: S.X - d * 10, y, d, t0: e.t, life: 1.0, hitBehind: hit ? u : null }); Sp('nobFlat', 1.0); N3.dust(S.X, u.y, 9, 1.0); View.nmShake = [{ t: e.t + 1.0, amp: 5 }]; Sp('nobStep', 1.64); Sp('nobWet', 1.9); } }
  },
});
Object.assign(FX_KINDS, {
  // a boot: wedges of it thrown out the far side, and nothing on the near one
  lnBoot(q, e, u, dt) { const g = easeOut(clamp(dt / 0.1, 0, 1)), n = 11; for (let i = 0; i < n; i++) { const h = k => hash2(i, e.n + 2, k), an = e.d ? Math.atan2((i / (n - 1) - 0.5) * 2.3, e.d) : i / n * TAU, r0 = e.r * (0.35 + 0.9 * u) , L = e.r * (0.5 + 0.9 * h(1)) * g * (1 - u), c = Math.cos(an), s = Math.sin(an) * 0.9; for (let k = 0; k < L; k++) { const w = (1 - k / L) * e.r * 0.13; for (let j = -w; j <= w; j++) { q.fillStyle = Math.abs(j) > w - 1 ? '#0a0a14' : i % 4 === 1 ? nobOilC(i + Math.floor(dt * 14)) : k < L * 0.5 ? '#ffffff' : '#b4aecc'; q.fillRect(Math.round(e.x + c * (r0 + k) - s * j), Math.round(e.y + s * (r0 + k) + c * j), 1, 1); } } } },
  // what you leave behind when you go up like that: your outline in the dust, for a moment
  lnUp(q, e, u, dt) { const S = lnS(e.a); for (let i = 0; i < 18; i++) { const h = k => hash2(i, 6, k), k0 = h(1), z = dt - 0.2 * k0; if (z < 0) continue; const C = lnCrook(e.a, HANG.hook + 0.5 * k0), x = C.T.x + (h(2) - 0.5) * 22, y = C.T.y + 14 + 24 * h(3) + 26 * z, L = (8 + 14 * h(4)) * (1 - u); for (let k = 0; k < L; k++) { q.fillStyle = i % 5 === 2 ? nobOilC(i) : k < 3 ? '#ffffff' : '#a8a0c4'; q.fillRect(Math.round(x), Math.round(y + k), 1, 1); } } },
  // the light in it, all of it at once, and then there isn't any
  lnOut(q, e, u, dt) {
    const g = easeOut(clamp(dt / 0.16, 0, 1)); for (let i = 0; i < 15; i++) { const h = k => hash2(i, 11, k), an = (i + 0.5 * h(1)) / 15 * TAU, L = (50 + 70 * h(2)) * g, r0 = L * clamp((dt - 0.1) / 0.42, 0, 1); if (r0 >= L) continue; const c = Math.cos(an), s = Math.sin(an) * 0.85, col = nobOilC(i); for (let k = r0; k < L; k++) { const w = 0.8 + 5.5 * (k / L) * (1 - clamp(dt / 0.5, 0, 1)); for (let j = -w; j <= w; j++) { if (Math.abs(j) > w * 0.6 && (Math.round(k) + Math.round(j)) & 1) continue; q.fillStyle = Math.abs(j) < w * 0.35 ? '#ffffff' : col; q.fillRect(Math.round(e.x + c * k - s * j), Math.round(e.y + s * k + c * j), 1, 1); } } }
    for (let i = 0; i < 22; i++) { const h = k => hash2(i, 12, k), an = h(1) * TAU, v = 70 + 190 * h(2), x = e.x + Math.cos(an) * v * dt + e.d * 40 * dt, y = Math.min(e.y + 30, e.y + Math.sin(an) * v * dt * 0.8 - 40 * dt + 320 * dt * dt), z = (2 + 4 * h(3)) * (1 - u), r = h(4) * 6 + dt * 12, c = Math.cos(r), s = Math.sin(r); for (let b = 0; b < z; b++) for (let j = -(z - b) * 0.5; j <= (z - b) * 0.5; j++) { q.fillStyle = j < -0.4 ? '#ffffff' : i % 3 ? '#c8ccdc' : nobOilC(i + Math.floor(dt * 10)); q.fillRect(Math.round(x + c * b - s * j), Math.round(y + s * b + c * j), 1, 1); } }
  },
});
Object.assign(SOUNDS, {
  lnBong(S, t) { for (const [f, g] of [[110, 0.16], [277, 0.08], [440, 0.05], [703, 0.03]]) S.tone(t, 1.1, { type: 'sine', f0: f, f1: f * 0.99, gain: g, attack: 0.002 }); S.burst(t, { dur: 0.04, f: 1400, q: 1.6, gain: 0.3 }); }, lnCreak(S, t) { S.tone(t, 0.5, { type: 'sawtooth', f0: 240, f1: 330, gain: 0.022, attack: 0.12 }); S.tone(t + 0.12, 0.3, { type: 'square', f0: 410, f1: 350, gain: 0.012, attack: 0.06 }); S.swish(t + 0.1, { dur: 0.5, f0: 220, fp: 900, f1: 300, q: 0.7, gain: 0.16, peak: 0.6 }); },
  lnGlass(S, t) { S.burst(t, { dur: 0.16, f: 5200, f1: 2600, q: 0.9, gain: 0.4 }); for (let i = 0; i < 9; i++) S.tone(t + 0.02 + i * 0.035, 0.3, { type: 'sine', f0: 2100 + 1900 * hash2(i, 3, 3), f1: 1900 + 1700 * hash2(i, 3, 3), gain: 0.035, attack: 0.001 }); S.thump(t, { f0: 180, f1: 34, dur: 0.4, gain: 0.8 }); S.tone(t + 0.1, 0.8, { type: 'sine', f0: 420, f1: 60, gain: 0.1, attack: 0.01 }); },
});
