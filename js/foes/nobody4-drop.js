'use strict';
// THE SECRET BOSS, FORM 4: HEADS UP (plan 51, section 7). The heavy sword. A toe under it as it goes by, and it is gone, up out of the picture, and he watches it go. Blows:
// nobody4-moves.js (DROP). What comes back is a lot bigger. It stands in your end of the road, and the road is only lying on the air: it tips. Then he jumps on his end.
// dpTip: how far over the road is (NobSky tips the picture of it, and everybody on it is moved up or down by dpY).
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 1, pl: 1, gl: 0, bo: 1 }, ...o, { adv: 0 }), B = (...o) => A({ pk: 0, pl: 0 }, ...o), S = (n, ...o) => { P[n] = B(...o); P[n + 'S'] = B(...o, { ey: 2 }); };
  P.hdLook = A({ tip: 14, rt: 4, cl: 0.2 }); P.hdToeW = A({ ff: -4, ffy: 4, fb: 0, drop: 3, rt: 6, tip: 12, cl: 0.2 }); P.hdToe = A({ ff: 14, ffy: 24, fb: -3, rt: -18, tip: -6, cl: 0.9 }, { wd: 1, w0: 95, w1: 5, wr: 24 }); P.hdUp = A({ ff: 3, fb: -4, rt: -10, tip: -28, cl: 0.15 }); P.hdSee = A({ ff: 4, fb: -4, rt: 2, tip: 10, ey: 2, cl: 0.3 });
  P.hdRock = A({ ff: 10, fb: -9, drop: 3, rt: 12, tip: 2, cl: 0.3 }); P.hdSq = A({ ff: 6, fb: -6, drop: 9, rt: 24, tip: -8, cl: 0.1 }); P.hdJump = A({ ff: 4, ffy: 2, fb: -7, fby: 3, rt: -4, tip: -16, cl: 1.4 }); P.hdTuck = A({ ff: 7, ffy: 15, fb: 0, fby: 14, drop: 2, rt: 16, tip: 10, cl: 1 }); P.hdStamp = A({ ff: 7, fb: -7, drop: 9, rt: 14, tip: 6, ey: 2, cl: 1.7 });
  // both hands for it: out of the air over his head
  P.hdReach = B({ rHx: 2, rHy: -54, lHx: 8, lHy: -54, rt: -10, ff: 8, fb: -8, tip: -22, cl: 0.5 }); P.hdGrab = B({ rHx: 0, rHy: -44, lHx: 6, lHy: -47, rt: -14, hx: -3, ff: 11, fb: -11, drop: 7, tip: 2, cl: 1.3 });
  // along the road and up; over the top and down
  S('hdUw', { rHx: -13, rHy: -23, lHx: -6, lHy: -21, rt: -18, hx: -5, ff: 11, fb: -8, drop: 5, tip: 14, cl: 0.4 }); P.hdUm = B({ rHx: 3, rHy: -15, lHx: 9, lHy: -15, rt: 12, hx: 1, ff: 15, fb: -11, drop: 8, tip: -6, ey: 1, cl: 1 }); P.hdU = B({ rHx: 17, rHy: -26, lHx: 21, lHy: -28, rt: 14, hx: 5, ff: 18, fb: -13, drop: 6, tip: -4, ey: 2, cl: 1.4 }); P.hdUf = B({ rHx: 8, rHy: -50, lHx: 12, lHy: -52, rt: -14, hx: 4, ff: 17, fb: -9, drop: 2, tip: 8, cl: 1.5 });
  S('hdDw', { rHx: -6, rHy: -51, lHx: 1, lHy: -53, rt: -18, hx: -4, ff: 9, fb: -9, drop: 2, tip: 12, cl: 0.6 }); P.hdDm = B({ rHx: 11, rHy: -48, lHx: 15, lHy: -48, rt: 4, hx: 1, ff: 15, fb: -10, drop: 4, tip: 0, ey: 1, cl: 1 }); P.hdD = B({ rHx: 19, rHy: -32, lHx: 22, lHy: -33, rt: 22, hx: 5, ff: 19, fb: -13, drop: 8, tip: -10, ey: 2, cl: 1.4 }); P.hdDf = B({ rHx: 13, rHy: -15, lHx: 17, lHy: -15, rt: 34, hx: 5, ff: 19, fb: -13, drop: 10, tip: -18, cl: 1.5 });
  P.hdLoad = B({ rHx: -11, rHy: -25, lHx: -5, lHy: -23, rt: 18, hx: -2, ff: 9, fb: -9, drop: 10, tip: -6, cl: 0.2 }); S('hdHigh', { rHx: -5, rHy: -52, lHx: 1, lHy: -54, rt: -24, hx: -2, ff: 6, ffy: 12, fb: -7, fby: 9, tip: 22, cl: 1 }); P.hdOver = B({ rHx: 9, rHy: -51, lHx: 13, lHy: -51, rt: 2, ff: 10, ffy: 8, fb: -9, fby: 8, tip: 4, ey: 2, cl: 1.6 }); P.hdDown = B({ rHx: 17, rHy: -15, lHx: 20, lHy: -15, rt: 42, hx: 4, ff: 18, fb: -15, drop: 11, tip: -26, ey: 2, cl: 1.8 }); P.hdRise = A({ pl: 0, lHx: 15, lHy: -20, rt: 6, ff: 7, fb: -6, drop: 1, tip: 12, cl: 0.3 });
}
const DP_L = 150;
NobMetal.SH.n4slab = { L: DP_L, W: 18, at(s, w) {
  const a = Math.abs(w); if (s < 3) return a < 3.6 ? [3] : null; if (s < 31) return a < 2.7 ? [((s + w * 0.9) % 5 + 5) % 5 < 1.2 ? 6 : w < -1 ? 9 : w > 1.4 ? 7 : 8] : null; if (s < 36) return a < 6 ? [a > 4.6 ? 3 : 1] : null;
  const l = s < 46 ? lerp(7, 15, (s - 36) / 10) : 15, r = s > 60 && s < 78 ? 8.5 : s < 44 ? lerp(6, 14, (s - 36) / 8) : 14, en = 149 - (w + 15) * 0.5; if (w < -l || w > r || s > en) return null; if (w < -l + 1.4 || s > en - 1.4) return [5]; if (w < -l + 3.2) return [4]; if (w > r - 1.6) return [3]; if (Math.abs(w + 5.6) < 0.7 && s > 50) return [2];
  const c = 3 + 3.4 * Math.sin(s * 0.05 + 1), z = Math.abs(w - c), t = 5 * (0.55 + 0.45 * Math.sin(s * 0.08)); return [w < 0 ? 2 : 1, s > 50 && s < en - 8 && z < t ? [s * 0.028 + w * 0.05, z < t * 0.35 ? 2 : z < t * 0.7 ? 1 : 0] : null]; } };
// P: where it stands; B: where he lands on his end; Z: where he comes down with it (f: the furthest of you from him)
function dpS(a) {
  const N = a.nb; if (N.X) return N.X; const H = a.actor, d = View.dirOf(H), R = N.R, cx = R.reduce((m, u) => m + u.x, 0) / R.length, f = R.reduce((m, u) => (d * (u.x - m) > 0 ? u.x : m), R[0].x), my = R.reduce((m, u) => m + u.y, 0) / R.length;
  return (N.X = { d, cx, f, my, P: { x: clamp(f + d * 46, 46, 594), y: my }, B: { x: H.x - d * 34, y: H.y - 4 }, Z: { x: cx - d * 92, y: Math.max(...R.map(u => u.y)) - 4 } });
}
function dpTip(a, t) {
  const N = a.nb, d = View.dirOf(a.actor), q = N3.how(a), L = N.L, S = N.S, e = a.lastL - a.t0, w = z => 1 - Math.exp(-3.2 * z) * Math.cos(z * 9); if (t < L) return 0; if (q && q !== 'end' && e < S) return d * 3 * Math.exp(-4 * (t - L)) * Math.sin((t - L) * 14);
  const a0 = z => d * (7 * w(z) + 0.5 * Math.sin(z * 5)); if (t < S) return a0(t - L); const s = t - S, k = easeOut(clamp(s / 0.12, 0, 1)), rest = smooth(N4.U(s, 0.5, 1.5)); let r = lerp(a0(S - L), -d * 6.5 * (1 + 0.25 * Math.sin(s * 11) * Math.exp(-3 * s)), k) * (1 - rest);
  if (q === 'end') { const z = t - N.Z; if (z > 0) r += d * 3.4 * Math.exp(-2.6 * z) * Math.sin(z * 10); } return r;
}
// tip is clockwise on the stage: the far side of the middle goes down, this side up
const dpY = (tip, x) => Math.tan(tip * D2R) * (x - NobSky.TIP.x);
N4.TIP.nobDrop = dpTip;
// which way the sword is pointing while he has it (0 in front of him, 90 up)
function dpKeys(a) {
  const N = a.nb; if (N.K) return N.K; const G = DROP, K = [[N.S + G.grab, 96], [N.S + G.grab + 0.1, 112, easeOut]], e = N.e;
  // (up: round from behind him, along the road, and up in front of him. 206 to 440 is one sweep; then the same angle called 80)
  N.blow.forEach((t, i) => (i % 2 ? K.push([t - 0.22, 138, smooth], [t - 0.13, 138], [t, 2], [t + 0.12, -38, easeOut]) : K.push([t - 0.22, 206, smooth], [t - 0.13, 206], [t, 366], [t + 0.12, 440, easeOut], [t + 0.121, 80])));
  K.push([e + 0.62, 168, smooth], [e + 0.76, 168], [e + 0.98, 118, easeOut], [N.Z - 0.22, 128, smooth], [N.Z, 1]); return (N.K = K);
}
const dpSlab = (g, A, B, T, wd = 1) => N3.stretch(g, 'n4slab', A, B, T, Math.abs(wd) < 0.22 ? (wd < 0 ? -0.22 : 0.22) : wd);
// which side of it the edge is on (as NobWing.blade has it): in front of every cut, turned over in his hands on the way from one to the next
function dpSide(a, t) { const N = a.nb, d = View.dirOf(a.actor); let s = 1; N.blow.forEach((b, i) => { const l = i === N.blow.length - 1, to = l || !(i % 2) ? -1 : 1; s = lerp(s, to, smooth(N4.U(t, b + (l ? 0.4 : 0.14), b + (l ? 0.7 : 0.36)))); }); return s * d; }
N4.add('nobDrop', {
  way(a, t) {
    const X = dpS(a), N = a.nb, G = DROP, H = a.actor, d = X.d, tp = dpTip(a, t), on = (x, y) => ({ x, y: y + dpY(tp, x), up: 0, roll: tp * 0.7 }), S = N.S, j = S - G.jump, q = N3.how(a), E = N3.end(a, t); if (t < j) return on(H.x, H.y);
    if (t < S) { const s = t - j, k = s / G.jump, A = on(H.x, H.y), B = on(X.B.x, X.B.y); return { x: lerp(A.x, B.x, smooth(k)), y: lerp(A.y, B.y, k), up: 4 * 92 * k * (1 - k), roll: -d * 360 * smooth(N4.U(k, 0.2, 0.85)) }; }
    const e = N.e, o = on(X.B.x, X.B.y); if (t < e + 0.78) return o; const k = N4.U(t, e + 0.78, N.Z), B = on(X.Z.x, X.Z.y); if (k < 1) return { x: lerp(o.x, B.x, k), y: lerp(o.y, B.y, k), up: 4 * 87 * Math.pow(k, 0.8) * (1 - Math.pow(k, 1.5)), roll: 0 };
    if (q === 'end') { const h = smooth(N4.U(E, 1.36, 2.2)); return { x: lerp(B.x, H.x, h), y: lerp(B.y, H.y, h), up: 4 * 44 * h * (1 - h), roll: tp * 0.7 * (1 - h) }; } return B;
  },
  blades(a, t, v) {
    const X = dpS(a), N = a.nb, G = DROP, d = X.d, q = N3.how(a), E = N3.end(a, t), brk = q && q !== 'end', tp = dpTip(a, t), L = N.L, S = N.S, row = (y, draw) => [null, null, { k: 1, x: 0, y: 0, a: 0, row: y, draw }];
    const small = (k, x, y, an) => [null, null, { k, ease: true, x, y, a: an, sc: 1.1, wk: 1, row: N4.at(a, t).y + 0.8 }], back = k => { const p = N4.at(a, t); return k >= 1 ? null : small(1 - smooth(k), p.x, p.y - 340, 90); }; if (t < 0.3) return null;
    // up, off his toe
    if (t < G.up) { const p = N4.at(a, t); return small(smooth(N4.U(t, 0.3, 0.64)), p.x + d * 15, p.y - 2, -90); } if (t < G.up + 0.5) { const s = t - G.up, p = N4.at(a, G.up); return small(1, p.x + d * (15 + 30 * s), p.y - 18 - 1500 * s * (0.5 + s), -90 + d * 900 * s); }
    if (t < L - 0.24) return row(-1e9, () => {}); const pl = { x: X.P.x, y: X.P.y + dpY(tp, X.P.x) + 12 };
    // down: the point of it first, and half a yard into the road
    if (t < L) { const y = pl.y - 620 * (L - t) / 0.24; return row(X.P.y, (g, T) => dpSlab(g, { x: pl.x, y: y - DP_L }, { x: pl.x, y }, T)); }
    const lean = tp + d * 5 * (1 - Math.exp(-5 * (t - L)) * Math.cos((t - L) * 20)), stand = dy => row(X.P.y, (g, T) => { const r = lean * D2R, B = { x: pl.x, y: pl.y + dy }; g.save(); g.beginPath(); g.rect(-400, -600, 1600, 600 + pl.y - 10); g.clip(); dpSlab(g, { x: B.x + Math.sin(r) * DP_L, y: B.y - Math.cos(r) * DP_L }, B, T); g.restore(); });
    if (brk && a.lastL - a.t0 < S) return E < 0.5 ? stand(0) : E < 0.8 ? stand(170 * ((E - 0.5) / 0.3) ** 2) : E < 1 ? row(-1e9, () => {}) : back(N4.U(E, 1.0, 1.6));
    if (t < S) return stand(0);
    // and up again, over and over, and into his hands
    const gr = S + G.grab, H = N4.hands(a, t), y = N4.at(a, t).y; if (t < gr) { const s = t - S, k = s / G.grab, h1 = N4.hands(a, gr), x = lerp(pl.x, h1.h[0].x, k), yy = lerp(pl.y - 60, h1.h[0].y, k) - 4 * 190 * k * (1 - k), r = (N4.face(h1, 96) + d * 720 * (1 - k) + 180 * (1 - k)) * D2R, c = lerp(0.5, 0.07, k * k); return row(y - 1, (g, T) => dpSlab(g, { x: x - Math.cos(r) * DP_L * c, y: yy - Math.sin(r) * DP_L * c }, { x: x + Math.cos(r) * DP_L * (1 - c), y: yy + Math.sin(r) * DP_L * (1 - c) }, T, d)); }
    const tl = brk ? a.lastL - a.t0 : t, an = N4.face(H, nobKeyed(dpKeys(a), tl)) + (brk ? d * -150 * easeOut(N4.U(E, 0, 0.4)) : 0), r = an * D2R, h = H.h[0], A = { x: h.x - Math.cos(r) * 10, y: h.y - Math.sin(r) * 10 }, B = { x: h.x + Math.cos(r) * (DP_L - 10), y: h.y + Math.sin(r) * (DP_L - 10) };
    // done with it: a toe under it, up out of the picture, and what comes down is the one that goes round him
    if (q === 'end' && E > 0.66 || brk && E > 0.42) {
      const g0 = brk ? 0.42 : 1.08, s = E - g0, f = N4.at(a, brk ? tl + g0 : N.Z); if (s < 0) return row(y + 1, (g, T) => dpSlab(g, { x: f.x + d * 17, y: f.y - 1 }, { x: f.x + d * (17 + DP_L), y: f.y + 2 }, T, dpSide(a, tl)));
      if (s < 0.4) { const u = 1500 * s * (0.4 + s), rr = (d > 0 ? 0 : Math.PI) + d * 9 * s, m = { x: f.x + d * 92, y: f.y - u }; return row(y + 1, (g, T) => dpSlab(g, { x: m.x - Math.cos(rr) * 75, y: m.y - Math.sin(rr) * 75 }, { x: m.x + Math.cos(rr) * 75, y: m.y + Math.sin(rr) * 75 }, T, dpSide(a, tl))); } if (s < 0.5) return row(-1e9, () => {}); return back(N4.U(E, g0 + 0.5, g0 + 1.15));
    }
    const fl = y + 3; return row(y + 0.7, (g, T) => { g.save(); if (B.y > fl) { g.beginPath(); g.rect(-400, -600, 1600, 600 + fl); g.clip(); } dpSlab(g, A, B, T, dpSide(a, tl)); g.restore(); });
  },
  toss(a, T, u) {
    const X = dpS(a), N = a.nb, G = DROP, d = X.d, t = T - a.t0, q = N3.how(a), tp = dpTip(a, t), i = N.M.indexOf(u); if (t < N.L || i < 0) return null; const b = nmLast(a, u, T), brk = q && q !== 'end', yo = x => u.y + dpY(tp, u.x + x), on = o => (o ? Object.assign(o, { x: o.x || 0.01, y: yo(o.x || 0) }) : { x: 0.01, y: yo(0), up: 0, roll: tp * 0.6, pose: null });
    if (brk && a.nobBrk && a.nobBrk.def.k === 'fall') { const w = castBump(t - N.L, 0, 0.4, 0.05, 0.3); return on(b && a.nobBrk.tgt === u ? N4.held(t - N.L) : w > 0.02 ? { x: 0, up: 6 * w, roll: 0, pose: null } : null); }
    // the road goes over, and they slide down it to the sword
    const slide = z => d * 16 * smooth(N4.U(z, N.L + 0.4, N.S - 0.2));
    const h = a.blows.find(z => z.tgt === u && (z.def.k === 'swat' || z.def.k === 'swat2')), got = h && h.nobT != null;          // (got: he has reached them, though the picture may be held just short of it)
    if (t < N.S || N4.out(a, u, T) && !got && b && b.def.k === 'fall') { const s = t - N.L; if (N4.out(a, u, T)) return on(N4.fly(s, { D: 0.5, x: d * 4, h: 22, r: d, dead: true })); const w = castBump(s, 0, 0.5, 0.05, 0.3), m = smooth(N4.U(t, N.L + 0.5, N.L + 0.7)); return on({ x: slide(t), up: 9 * w, roll: tp * 0.6 - d * 8 * m * (0.8 + 0.2 * Math.sin(t * 9)), pose: w > 0.1 || m > 0 ? 'hurt' : null, w: Math.max(w, 0.55 * m) }); }
    // off the end of it, high, and over to where he is waiting. (A fighter who went down before this stays on the road)
    const A = N.A0 || (N.A0 = N.blow.map((h, j) => { const o = N4.at(a, h); return { x: o.x + d * 66, y: o.y, up: j % 2 ? 30 : 24 }; })), L = N.blow[i], C = A[i], x0 = slide(N.S), D = L - N.S, hs = got ? T - h.nobT : -1;
    if (N4.out(a, u, T) && !got && !(b && b.def.k === 'flat')) return on(null);
    if (b && b.def.k === 'flat') { const s = T - b.nobT; return on(nobSafe(b) ? N4.held(s) : N4.fly(s, { D: 0.9, x: d * (16 + 6 * i), h: 66 + 10 * i, r: d * 2, lie: 0.5, dead: N4.out(a, u, T) })); }
    if (hs < 0) { const s = t - N.S, k = Math.min(1, s / D); return { x: lerp(x0, C.x - u.x, Math.pow(k, 1.15)), y: lerp(yo(x0), C.y - 0.5, k), up: nobArc(Math.min(s, D), D, 0, C.up, 470 - 60 * i), roll: -d * (200 + 360 * (i + 1)) * k, pose: 'hurt' }; }
    // swatted: back where they came from
    const hk = nobSafe(h), DD = 0.66; if (hs < DD) { const k = hs / DD, x1 = N4.out(a, u, T) || hk ? 0.01 : d * 10; return { x: lerp(C.x - u.x, x1, k), y: lerp(C.y, yo(x1), k), up: nobArc(hs, DD, C.up, hk || N4.out(a, u, T) ? 0 : -14, i % 2 ? 300 : 620), roll: hk ? -d * 360 * smooth(k) : d * (N4.out(a, u, T) ? 360 : 630) * (0.3 * easeOut(k) + 0.7 * k), pose: hk && k > 0.7 ? 'guard' : 'hurt' }; } if (hk || N4.out(a, u, T)) return on(null);
    const z = hs - DD, w = (z - 0.3) / 0.42; return on(z < 0.3 ? { x: d * 10, up: -14 + 5 * Math.sin(Math.min(1, z / 0.18) * Math.PI), roll: d * 270, pose: 'hurt' } : w < 1 ? { x: d * 10 * (1 - smooth(w)), up: -14 * (1 - w) + 18 * Math.sin(w * Math.PI), roll: d * lerp(270, 360, smooth(w)), pose: w < 0.5 ? 'hurt' : null } : null);
  },
  cam(a, s, c, E) {
    const X = dpS(a), N = a.nb, H = a.actor, d = X.d, G = DROP, e = a.lastL - a.t0, K = [[0.2, 0.6, { x: H.x + d * 10, y: H.y - 34, z: 2 }], [G.up + 0.02, G.up + 0.3, { x: H.x + d * 10, y: H.y - 76, z: 1.6 }], [N.L - 0.5, N.L - 0.12, { x: lerp(X.cx, H.x, 0.35), y: 200, z: 1.2 }], [N.S - G.jump, N.S - 0.3, { x: 320, y: 178, z: 1.04 }], [N.S + 0.5, N.S + G.hit - 0.1, { x: X.B.x + d * 70, y: X.B.y - 52, z: 1.5 }], [N.e + 0.2, N.e + 0.7, { x: lerp(X.cx, X.B.x, 0.5), y: 192, z: 1.2 }], [N.Z - 0.24, N.Z, { x: X.cx - d * 20, y: X.my - 40, z: 1.5 }]];
    if (N3.how(a) === 'end') K.push([N.Z + 0.5, N.Z + 1, { x: X.Z.x + d * 40, y: X.my - 36, z: 1.5 }], [N.Z + 1.4, N.Z + 2.1, c]); return a.done && N3.how(a) !== 'end' ? K.filter(z => z[0] < e).concat([[e + 0.7, e + 1.4, c]]) : K;
  },
  act(a, d, Sp) { const N = a.nb, G = DROP; Sp('n4Leave', 0.3); Sp('nobKick', G.up); Sp('dpGone', G.up + 0.04); Sp('dpWhistle', N.L - 1.1); Fx.kind('dpShade', { floor: true, a, t0: a.t0 + N.L - 1.25, life: 1.25 }); Fx.kind('dpArc', { a, t0: a.t0 + N.S + G.grab, life: 12 }); },
  stop(a, d, Sp) { Sp('nmRing'); Sp('n4Back', 1.1); },
  land(a, u, k, hit, d, Sp, e) {
    const X = dpS(a), N = a.nb, G = DROP, b = e.blow;
    if (k === 'fall') {
      if (N.f1) return; N.f1 = 1; Sp('n4Break'); N3.shake(14, 0, 0.5); const p = X.P; for (let i = 0; i < 4; i++) N3.dust(p.x + (i - 1.5) * 16, p.y + 8, 9, 0.02 * i); Fx.kind('n4Rocks', { x: p.x, y: p.y + 8, n: 12, v: 190, w: 40, sd: 3, big: 2, t0: e.t, life: 1.4 }); if (a.nobBrk) return; Sp('dpGroan', 0.25);
      // (his end: he lands on it)
      const z = N.S - N.L; Sp('nobCloth', z - G.jump); Sp('n4Break', z); Sp('dpFling', z + 0.04); Sp('nmRing', z + G.grab); View.nmShake = [{ t: a.t0 + N.S, amp: 13 }, { t: a.t0 + N.S + G.grab, amp: 5 }]; for (let i = 0; i < 4; i++) N3.dust(X.B.x + (i - 1.5) * 18, X.B.y + 4, 9, z + 0.02 * i); Fx.kind('n4Rocks', { x: X.B.x, y: X.B.y + 6, n: 9, v: 170, w: 50, sd: 8, big: 2, t0: e.t + z, life: 1.3 }); Fx.kind('n4Rocks', { x: X.cx, y: X.my + 10, n: 14, v: 230, w: 150, sd: 21, big: 2, t0: e.t + z, life: 1.7 }); return;
    }
    if (k === 'swat' || k === 'swat2') { Sp('dpBat'); N3.shake(k === 'swat2' ? 10 : 7, d, 0.25); const C = (N.A0 || [])[N.M.indexOf(u)]; if (hit) { Fx.kind('dpStar', { hitBehind: u, x: C ? C.x : u.x, y: C ? C.y - C.up - 24 : u.y - 26, d, t0: e.t, life: 0.4, sd: b.i }); N3.dust(u.x + d * 10, u.y, 8, 0.66); Sp('nobFlat', 0.66); } return; }
    if (N.f2) return; N.f2 = 1; Sp('n4Break'); Sp('dpBat'); N3.shake(16, 0, 0.6); if (a.nobBrk) return; for (let i = 0; i < 7; i++) N3.dust(X.Z.x + d * (20 + i * 22), X.Z.y + 4, 9, 0.02 * i); Fx.kind('dpSplit', { floor: true, x: X.Z.x + d * 18, y: X.Z.y + 5, d, t0: e.t, life: 2.4 }); Fx.kind('n4Rocks', { x: X.Z.x + d * 90, y: X.Z.y + 4, n: 16, v: 200, w: 150, sd: 41, big: 2, t0: e.t, life: 1.5 }); Sp('nobFlat', 0.9); for (const h of N.R) N3.dust(h.x + d * 20, h.y, 6, 0.9); Sp('nobKick', 1.08); Sp('dpGone', 1.12); Sp('n4Back', 1.7);
  },
});
Object.assign(FX_KINDS, {
  // the shadow of it, on the road, getting bigger
  dpShade(q, e, u) { const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const X = dpS(a), k = u * u, w = 6 + 26 * k, h = 2 + 6 * k; q.save(); q.globalAlpha = 0.25 + 0.5 * k; q.fillStyle = '#07040f'; for (let j = -h; j <= h; j++) { const W = Math.round(w * Math.sqrt(Math.max(0, 1 - (j / (h + 0.5)) ** 2))); q.fillRect(Math.round(X.P.x - W), Math.round(X.P.y + 10 + j), W * 2, 1); } q.restore(); },
  // where the big one has just been
  dpArc(q, e) {
    const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const t = N3.now(a), N = a.nb, K = dpKeys(a), q0 = N3.how(a); if (q0 && q0 !== 'end') return; const H = [...N.blow, N.Z], L = H.find(z => t > z - 0.14 && t < z + 0.2); if (L == null) return; const fl = N4.at(a, L).y + 3, tt = Math.min(t, L + (L === N.Z ? 0 : 0.11)), fade = 1 - smooth(clamp((t - L - 0.06) / 0.13, 0, 1));
    N4.smear(q, s => { if (s < L - 0.14) return null; const h = N4.hands(a, s); return { x: h.h[0].x, y: h.h[0].y, a: N4.face(h, nobKeyed(K, s)) }; }, tt, 34, DP_L - 12, 0.11 * fade + 0.003, { hue: L * 5, floor: fl });
    // (dragged along the road on the way round: stone coming up off the point of it)
    if (L !== N.Z && N.blow.indexOf(L) % 2 === 0 && t < L + 0.02) { const h = N4.hands(a, t), an = N4.face(h, nobKeyed(K, t)) * D2R, s = Math.sin(an); if (s > 0.1) { const r = Math.min(DP_L, (fl - h.h[0].y) / s), x = h.h[0].x + Math.cos(an) * r; for (let i = 0; i < 22; i++) { const z = k => hash2(i, Math.floor(t * 40), k), l = 8 + 34 * z(1), w = -(20 + 140 * z(2)) * D2R; q.fillStyle = z(3) < 0.35 ? '#ffffff' : z(3) < 0.6 ? '#ffe2a6' : z(3) < 0.8 ? '#9c88b4' : N4.oil(i); q.fillRect(Math.round(x + Math.cos(w) * l), Math.round(fl + Math.sin(w) * l), 2, z(3) < 0.35 ? 1 : 2); } } }
  },
  // flat steel, all of it at once: a big torn black star behind them, lit round the edge, gone nearly as soon as it is there
  dpStar(q, e, u, dt) {
    const n = 13, g = easeOut(clamp(dt / 0.05, 0, 1)), k0 = clamp((dt - 0.06) / (e.life - 0.06), 0, 1), V = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, h = hash2(i, e.sd, 5), f = Math.cos(a) * e.d > 0 ? 1.45 : 0.8; V.push(i % 2 ? 15 + 7 * h : (34 + 34 * h) * f); }
    const R = Math.ceil(112 * g); if (R < 2) return; N3.paint(q, e.x - R, e.y - R, R * 2, R * 2, (put, D, w, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x - R, Y = y - R, r = Math.hypot(X, Y), a = ((Math.atan2(Y, X) / TAU) % 1 + 1) % 1 * n * 2, i = Math.floor(a), m = lerp(V[i % (n * 2)], V[(i + 1) % (n * 2)], a - i) * g * (1 + 0.15 * k0); if (r > m || r < m * k0 * 1.08) continue; const z = r / m; if (k0 > 0.3 && (x + y) & 1) continue; D[y * w + x] = z > 0.9 ? NobMetal.C[5] : z > 0.78 ? NobMetal.HUE[(Math.floor(a / 2 + dt * 20)) % 6][2] : z > 0.7 ? NobMetal.C[2] : NobMetal.C[0]; } });
  },
  // the road, split from end to end under where it came down
  dpSplit(q, e, u, dt) {
    const g = easeOut(clamp(dt / 0.12, 0, 1)), al = 1 - smooth(clamp((u - 0.7) / 0.3, 0, 1)), L = 190 * g; q.save(); q.globalAlpha = al;
    for (const p of [0, 1]) for (let i = -10; i < L; i++) { const r = hash2(i >> 3, 7, 2), w = Math.max(0.6, 5 * (1 - i / 195) * (0.6 + 0.5 * r)), y = e.y + 3 * Math.sin(i * 0.11) + 4 * (r - 0.5), X = Math.round(e.x + e.d * i); if (!p) { q.fillStyle = '#9c88b4'; q.fillRect(X, Math.round(y + w), 1, 1); if (r > 0.4) q.fillRect(X, Math.round(y - w) - 1, 1, 1); continue; } q.fillStyle = '#0a0714'; q.fillRect(X, Math.round(y - w), 1, Math.round(w * 2)); if (dt < 0.7 && w > 2 && hash2(i >> 1, Math.floor(dt * 20), 4) > dt * 1.3) { q.fillStyle = N4.oil(i / 18 + dt * 9); q.fillRect(X, Math.round(y), 1, 1); } }
    q.fillStyle = '#0a0714'; for (let j = 0; j < 9; j++) { const i0 = 16 + j * 20, s = j % 2 ? 1 : -1, n = 12 + 18 * hash2(j, 3, 3); if (i0 > L) continue; for (let i = 0; i < n * g; i++) q.fillRect(Math.round(e.x + e.d * (i0 + i * 1.1)), Math.round(e.y + s * i * 0.5 + 2 * hash2(i >> 2, j, 5)), 2, i < n * 0.5 ? 2 : 1); } q.restore();
  },
});
for (const k of ['dpShade', 'dpSplit']) FX_FLOOR.add(k);
Object.assign(SOUNDS, {
  dpGone(S, t) { S.swish(t, { dur: 0.6, f0: 700, fp: 3200, f1: 5200, q: 1.1, gain: 0.26, peak: 0.3, pan: 0.2 }); S.tone(t, 0.5, { type: 'triangle', f0: 420, f1: 1600, gain: 0.05, attack: 0.01 }); },
  dpWhistle(S, t) { S.tone(t, 1.08, { type: 'sine', f0: 1500, f1: 330, gain: 0.07, attack: 0.3 }); S.swish(t + 0.6, { dur: 0.5, f0: 300, fp: 900, f1: 2800, q: 0.7, gain: 0.3, peak: 0.95 }); },
  dpGroan(S, t) { S.tone(t, 1.1, { type: 'sawtooth', f0: 52, f1: 34, gain: 0.1, attack: 0.2 }); S.burst(t, { dur: 1.0, f: 260, f1: 110, type: 'lowpass', gain: 0.3 }); },
  dpFling(S, t) { S.swish(t, { dur: 0.7, f0: 240, fp: 2000, f1: 900, q: 0.7, gain: 0.36, peak: 0.35 }); },
  dpBat(S, t) { S.thump(t, { f0: 260, f1: 40, dur: 0.34, gain: 0.85 }); S.burst(t, { dur: 0.05, f: 3000, f1: 900, q: 1, gain: 0.5 }); for (const [f, g] of [[311, 0.09], [622, 0.05], [1040, 0.03]]) S.tone(t, 1.0, { type: 'sine', f0: f, f1: f * 0.99, gain: g, attack: 0.001 }); },
});
