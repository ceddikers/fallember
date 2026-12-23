'use strict';
// THE SECRET BOSS, FORM 4: HOW HE IS (plan 51, section 7). Loads after nobody4-sky.js.
//
// The look the user picked: nothing about him has changed, the hair, the coat, both hands in his pockets. But his feet aren't on the road, three black blades are hanging in
// the air round him, and he has one white wing, held straight up, with a small one under it. Real feathers: the Shrouded Man's is steel.
//
// How he gets it: nobody4-turn.js.
// u.wing: the second he got it. v.nw: how far off the road he is (h), how far the wing is swept back (k), where each blade has got to (B).
const NobWing = (function () {
  const on = u => (u && u.side === 'enemy' && KITS[u.kind].art === 'nobody' && u.wing != null ? View.F.t - u.wing : -1);
  const WHT = ['#4c4a6c', '#807da2', '#aba8c8', '#d2d0e6'].map(PK), LINE = PK('#2a2740');
  // each wing two ways, up and swept back: the arm from his shoulder, and along it which way the feathers lie and how long they are
  const BIG = [
    { arm: [[0, 0], [-9, -12], [-13, -29], [-19, -45], [-30, -54]], dir: [[0, 112], [0.4, 142], [0.75, 168], [1, 208]], len: [[0, 17], [0.4, 26], [0.72, 36], [1, 37]] },
    { arm: [[0, 0], [-7, -15], [-18, -27], [-32, -28], [-43, -19]], dir: [[0, 98], [0.4, 108], [0.72, 128], [1, 152]], len: [[0, 17], [0.4, 25], [0.7, 37], [1, 41]] }];
  const LOW = [
    { arm: [[0, 0], [-6, -5], [-13, -6], [-19, -1]], dir: [[0, 84], [0.5, 100], [1, 132]], len: [[0, 12], [0.5, 18], [1, 23]] },
    { arm: [[0, 0], [-7, -2], [-14, -1], [-20, 4]], dir: [[0, 84], [0.5, 104], [1, 140]], len: [[0, 12], [0.5, 18], [1, 23]] }];
  // folded, as it is when it first comes out: the arm doubled up against his back, everything hanging
  const SHUT = { arm: [[0, 0], [-5, -7], [-9, -10], [-10, -4], [-8, 3]], dir: [[0, 138], [0.4, 130], [0.75, 125], [1, 122]], len: [[0, 10], [0.4, 15], [0.72, 20], [1, 23]] }, SHUTL = { arm: [[0, 0], [-3, -2], [-6, -1], [-7, 3]], dir: [[0, 140], [0.5, 135], [1, 130]], len: [[0, 7], [0.5, 9], [1, 11]] };
  const mixT = (A, B, k) => A.map((a, i) => a.map((z, j) => lerp(z, B[i][j], k))), at = (T, u) => { let i = 0; while (i < T.length - 2 && u > T[i + 1][0]) i++; return lerp(T[i][1], T[i + 1][1], smooth(clamp((u - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1))); };

  // one feather into D: soft, its light edge up, the next one's shade along the other. pl: where D is
  function feather(D, pl, x, y, d, l, w, b, T, sd, shaft) {
    const n = Math.ceil(l * 1.7); for (let i = 0; i <= n; i++) {
      const u = i / n, a = (d + b * u) * D2R, c = Math.cos(a), s = Math.sin(a), h = w * Math.min(1, 0.6 + u * 2) * (u > 0.72 ? Math.sqrt(Math.max(0, 1 - ((u - 0.72) / 0.28) ** 2)) * 0.94 + 0.06 : 1);
      for (let k = -h; k <= h; k += 0.5) { let X = pl.f * (x - s * k), Y = y + c * k; if (pl.r) { const a = X * pl.c - (Y + pl.p) * pl.s; Y = X * pl.s + (Y + pl.p) * pl.c - pl.p; X = a; } X = Math.floor(X + pl.x); Y = Math.floor(Y + pl.y); if (X < 1 || Y < 1 || X >= pl.w - 1 || Y >= pl.h - 1) continue; const v = k / Math.max(0.5, h); D[Y * pl.w + X] = v < -0.5 && u > sd * 0.8 ? T[3] : shaft && Math.abs(v + 0.02) < 0.17 && u > sd && u < 0.82 ? T[1] : v > 0.45 ? T[u < sd ? 0 : 1] : T[u < sd ? 1 : 2]; }
      x += c * l / n; y += s * l / n;
    }
  }
  let PAL = WHT;
  // gr: while it grows, { n: how much of the folded one has come out, o: how far it has opened since }
  function wing(D, pl, S, W, k, n, w, bend, t, tw, big, gr) {
    if (gr && gr.n <= 0.01) return; const Z = gr && gr.o < 1 ? (big ? SHUT : SHUTL) : null, z0 = gr ? Math.min(1, 0.15 + 0.85 * gr.n) * (gr.g || 1) : 1, op = gr ? gr.o : 1; w *= z0 > 1 ? z0 : Math.sqrt(z0);
    let A0 = mixT(W[0].arm, W[1].arm, k), dir = mixT(W[0].dir, W[1].dir, k), len = mixT(W[0].len, W[1].len, k); if (Z) { const ph = i => clamp(op * 1.5 - 0.5 * i, 0, 1.12), mx = (A, B) => A.map((a, i) => a.map((q, j) => lerp(q, B[i][j], A.length < 5 && j === 0 && A === Z.dir ? op : ph(i / (A.length - 1))))); A0 = mx(Z.arm, A0); dir = Z.dir.map((a, i) => [lerp(a[0], dir[i][0], clamp(op, 0, 1)), lerp(a[1], dir[i][1], ph(i / (dir.length - 1)))]); len = Z.len.map((a, i) => [lerp(a[0], len[i][0], clamp(op, 0, 1)), lerp(a[1], len[i][1], ph(i / (len.length - 1)))]); } if (z0 !== 1) { A0 = A0.map(a => a.map(q => q * z0)); len = len.map(a => [a[0], a[1] * z0]); } const bt = Math.sin(t * 1.7) * 2.6 + tw, c = Math.cos(bt * D2R), s = Math.sin(bt * D2R), A = A0.map(([a, b]) => ({ x: S.x + a * c - b * s, y: S.y + a * s + b * c })), pt = u => snPt2(A, u), lag = u => bt + 3 * Math.sin(t * 1.7 - 1.1 - u) * u;
    const put = (N, u0, u1, L, wd, sd, da, b, seed) => { for (let i = N - 1; i >= 0; i--) { const u = lerp(u0, u1, i / (N - 1)), r = hash2(i, seed, 7) - 0.5, p = pt(u); feather(D, pl, p.x, p.y, at(dir, u) + da + r * (b ? 3 : 6) + lag(u), at(len, u) * L * (1 + r * 0.1), wd, bend, PAL, sd, b && wd > 2); } };
    put(n, 0.1, 1, 1, w, 0.42, 0, true, 1); put(Math.round(n * 0.9), 0.06, 0.97, 0.56, w * 0.86, 0.36, 3, false, 2); put(Math.round(n * 0.95), 0.04, 0.95, 0.34, w * 0.74, 0.3, 6, false, 3); put(n, 0.02, 0.93, 0.18, w * 0.62, 0, 8, false, 4);
    const gz = W[0].sc || 1, M = big ? Math.round(60 * gz) : 24; for (let i = 0; i <= M; i++) { const p = pt(i / M * 0.97), r = (big ? 1.5 * gz : 1.1) * (1 - i / M * 0.8); for (let y = -r; y <= r; y += 0.5) for (let x = -r; x <= r; x += 0.5) { if (x * x + y * y > r * r) continue; let X = pl.f * (p.x + x), Y = p.y + y; if (pl.r) { const a = X * pl.c - (Y + pl.p) * pl.s; Y = X * pl.s + (Y + pl.p) * pl.c - pl.p; X = a; } X = Math.floor(X + pl.x); Y = Math.floor(Y + pl.y); if (X > 0 && Y > 0 && X < pl.w - 1 && Y < pl.h - 1) D[Y * pl.w + X] = y < -r * 0.2 ? PAL[3] : PAL[2]; } }
  }
  const snPt2 = (P, u) => { const z = clamp(u, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(z)), f = z - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], g = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f); return { x: g('x'), y: g('y') }; };
  const edge = (D, w, h, c) => { const A = D.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const o = y * w + x; if (!A[o] && (A[o - 1] || A[o + 1] || A[o - w] || A[o + w])) D[o] = c; } };

  // ------------------------------------------------ the three blades. A pixel of one: k along it from the hand, w across it (below 0 the edge)
  const MT = ['#040407', '#0d0e15', '#1c1e2b', '#6a7090'].map(PK), WRAP = ['#3a342f', '#746a5e', '#a89c8a'].map(PK), LIT = PK('#fcfbff'), HUE = [['#0c2c30', '#1c6c66', '#56d8b4'], ['#0c2440', '#22609c', '#68c0f4'], ['#16184a', '#3c3c9c', '#8488ec'], ['#2a1446', '#6a3290', '#c07ce0'], ['#3c1238', '#963a74', '#f694c4'], ['#201238', '#46307c', '#8c7ce0']].map(h => h.map(PK));
  const KIND = [{ L: 42, W: 2.8, B: 9 }, { L: 40, W: 4, B: 8 }, { L: 36, W: 5, B: 9 }];
  function steel(n, k, w, t) {
    const { L, W, B } = KIND[n]; if (k < -B - 2 || k > L) return 0; if (k < 7) return Math.abs(w) > 1.2 ? 0 : k < -B ? MT[3] : WRAP[((Math.floor((k - w) / 1.3) % 3) + 3) % 3];
    let a, b; if (n === 0) { a = k > L - 4 ? lerp(-0.9, 0.2, (k - L + 4) / 4) * W : -W * (k < 12 ? lerp(0.7, 1.2, (k - 7) / 5) : lerp(1.2, 0.95, (k - 12) / (L - 12))); b = k > L * 0.86 ? lerp(1, 0.2, (k / L - 0.86) / 0.14) * W : W * (k < 13 ? 1.4 : 0.9); }
    else if (n === 1) { a = k > L * 0.7 ? lerp(-1, -0.4, (k / L - 0.7) / 0.3) * W : -W * lerp(0.7, 1.1, Math.min(1, (k - 7) / 4)); b = k > L * 0.93 ? -0.35 * W : k > L * 0.66 ? lerp(1, 0.45, (k / L - 0.66) / 0.27) * W : W * 1.05; if (Math.abs(w) < W * 0.32 && k > 9 && k < L * 0.9) return hash2(Math.floor(k / 4), 2, 5) < 0.75 ? (Math.abs(w) < 0.65 ? LIT : HUE[Math.floor((k * 0.06 + t) % 6)][2]) : MT[0]; }
    else { a = -W * (k < 11 ? lerp(0.5, 1, (k - 7) / 4) : 0.97); b = k > 12 && k < 18 ? W * 0.6 : W * 0.95; }
    if (w < a || w > b) return 0; if (w < a + 1.05) return k < 10 ? MT[3] : LIT; if (w > b - 0.9) return MT[0];
    if (n !== 1 && k > 11 && k < L - 4) { const c = W * (0.22 * Math.sin(k * 0.09 + 1) + 0.05), q = W * 0.36 * (0.55 + 0.45 * Math.sin(k * 0.13 - t)), d = Math.abs(w - c); if (d < q) return HUE[Math.floor((k * 0.045 + w * 0.08 + t * 0.6 + 6) % 6)][d < q * 0.4 ? 2 : d < q * 0.75 ? 1 : 0]; }
    return w < 0 ? MT[2] : MT[1];
  }
  // wk: how much of its width you see, dim: how dark, round the back
  const DK = new Map(), dark = (c, k) => { const K = Math.round(k * 20), id = c * 32 + K; let o = DK.get(id); if (o == null) { const m = 1 - K / 20, r = (c & 255) * m, g = (c >>> 8 & 255) * m, b = (c >>> 16 & 255) * Math.min(1, m + 0.06); o = (255 << 24 | b << 16 | g << 8 | r) >>> 0; DK.set(id, o); } return o; };
  // sc: how big, lx: how much of its length you see, half: only one side of the split one (-1, 1)
  // side: which side of it the edge is on. 1: the side it goes to as an goes down, -1: as an goes up (a cut has the edge in front of it). Between the two it is turned over, and
  // you see less of its face. Not given: the edge is on top, as they are in the ring
  function blade(q, n, x, y, an, t, floor, wk = 1, dim = 0, sc = 1, lx = 1, half = 0, side = null) {
    if (side != null) wk *= Math.max(0.22, Math.abs(side));
    const K = KIND[n], c = Math.cos(an * D2R), s = Math.sin(an * D2R), R = Math.ceil(K.L * sc) + 3, zx = 1 / (sc * Math.max(0.12, lx)), hw = half * K.W * 0.66, x0 = Math.round(x) - R, y0 = Math.round(y) - R, up = side != null ? (side < 0 ? -1 : 1) : c < 0 ? -1 : 1; N3.paint(q, x0, y0, R * 2, R * 2, (put, D, w, h) => { const X0 = Math.floor(x0), Y0 = Math.floor(y0); for (let j = 1; j < h - 1; j++) { if (floor != null && j + Y0 > floor) break; for (let i = 1; i < w - 1; i++) { const dx = i + X0 + 0.5 - x, dy = j + Y0 + 0.5 - y, k = (dx * c + dy * s) * zx; if (k < -K.B - 3 || k > K.L) continue; const p = (-dx * s + dy * c) / sc * up / (k < 7 ? 1 : wk) + (k < 7 ? 0 : hw); if (p > 7 || p < -7 || half && k >= 7 && p * half < K.W * 0.3) continue; const z = steel(n, k, p, t); if (z) D[j * w + i] = dim > 0.02 ? dark(z, dim) : z; } } edge(D, w, h, MT[0]); });
  }
  // they go round him, all the time, points down: across in front of him to his right hand side of the picture, round behind him and the wing, and back. Closer in when he
  // is doing something. They are part of him: the ring stands on his chest and leans when he leans, goes over when he goes over, whips half round when he turns round, and
  // and they
  // have weight: each hangs a little crooked, rides up and down on its own, is slow to come along when he goes, and swings past and back when he stops. How far round they are: NobTurn.turns. ORB: [how far out, how deep the ring is, how far the points swing out from going round]
  const ORB = [[35, 13, 8], [29, 10, 13]], AT = [150, 270, 30].map(d => d * D2R), TIP = NOB.hip + 6;
  function spots(v, t) {
    const W = v.nw, u = v.u; if (!W || !v.p || u.down && W.B || W.Bt === t && W.B) return W && W.B; W.Bt = t; const Q = NobTurn.at(u), s = t - u.wing, G = nobRig(v.p), f = v.flip ? -1 : 1, c0 = G.B(0, -6), roll = v.p.roll || 0, pv = v.p.piv || 24, rot = (x, y, a) => { const r = a * D2R, c = Math.cos(r), z = Math.sin(r); return { x: x * c - y * z, y: x * z + y * c }; };
    const fw = f * (v.p.tn < 1 ? v.p.tn : 1), c1 = roll ? (q => ({ x: q.x, y: q.y - pv }))(rot(fw * c0.x, c0.y + pv, roll)) : { x: fw * c0.x, y: c0.y }, cx = v.x + c1.x, cy = v.y + (v.lift || 0) + c1.y, ph = fw * v.p.rt + roll, m = Q ? Q.m : 0, sp = (NobTurn.turns(s) - NobTurn.turns(s - 0.02)) / 0.02, ln0 = clamp(sp * 3.6, 0, 1.9), [rx, ry, ln] = ORB[0].map((z, i) => lerp(z, ORB[1][i], W.q) * (TK.w && i < 2 ? TK.w(v, t) : 1)), o = NobTurn.turns(s) * Math.PI * 2 - (W.hd + 1) * Math.PI / 2, hi = v.p.air - (v.lift || 0);
    const shv = Q ? Q.shv : 0, B = AT.map((z, i) => { const L = W.P[i], q = 1 - m, wv = (a, b, c) => Math.sin(t * a + i * 2.4 + c) * 0.6 + Math.sin(t * b + i * 4.1 + c * 2) * 0.4, th = z - o + 0.1 * q * wv(0.83, 1.31, 1), c = Math.cos(th), n = Math.sin(th), R = lerp(rx, 31, m) + q * 3.5 * wv(0.71, 1.17, 3) + 15 * shv + (Q ? Q.out : 0) * q, a = rot(R * c, (TIP - 50) * (1 - m) + lerp(ry, 31, m) * n + q * 4.5 * wv(1.27, 0.79, 0), ph); let an = 90 + ln * ln0 * n - c * (6 + 9 * Math.min(1.6, ln0) + 26 * shv) + q * ([-7, 5, 8][i] + 8 * wv(1.07, 1.73, 2)) + L.a, df = (((th / D2R - an) % 360) + 540) % 360 - 180; return { x: cx + a.x + L.x, y: cy + a.y + L.y, a: an + m * df + ph + 0.01, th, front: n > 0 && m < 0.5, w: lerp(0.42 + 0.58 * Math.abs(n), 1, m), dim: 0.26 * (1 - m) * (1 - n) / 2, fl: v.y + 2 + 0.9 * ry * n, sh: clamp(1 - (hi - 14) / 46, 0, 1), vy: 0 }; });
    // (while he is getting them: out of the road, grip first, over the top, and down to where they go round)
    if (Q) B.forEach((b, i) => { const z = Q.b[i]; b.no = z < 0; b.up = z; if (z < 1) b.y = lerp(b.fl + 14, b.y, easeOut(clamp(z * 1.7, 0, 1))) - 58 * Math.sin(Math.PI * smooth(clamp(z, 0, 1))); });
    W.sp = sp; W.cx = cx; W.cy = cy; W.ry = ry; W.rx = rx; return W.B = B;
  }

  // (a move that has one of them out says so here: f(him, t) -> for each, null or { k: how much of it is the move's, and not the ring's }. nobody4-kit.js draws it)
  // (and a move that uses the wing says what shape it is in: g(him, t) -> { arm, dir, len as in BIG, sc how big, m how much of it is the move's })
  const TK = { f: null, g: null };
  const u0f = u => !!u.turn;
  // ------------------------------------------------ what he is doing, a frame at a time
  function follow(v, t, a) {
    const u = v.u, W = v.nw || (v.nw = { t, h: 1, k: 0, B: null }), dt = clamp(t - W.t, 0, 0.05), me = !!(a && a.actor === u), f = v.flip ? -1 : 1; if (t < W.t - 0.01 || t > W.t + 1) W.B = null; W.t = t; const go = (x, to, r) => x + (to - x) * (1 - Math.exp(-r * dt));
    W.h = go(W.h, me || u.down ? 0 : 1, me || u.down ? 14 : 4); W.k = go(W.k, me || u.down ? 1 : 0, me ? 9 : 3); W.me = me;
    const Q = typeof NobTurn !== 'undefined' ? NobTurn.at(u) : null; if (Q) { W.h = Q.h; W.k = Q.k; }
    if (W.x == null || !W.P) { W.x = v.x; W.q = me ? 1 : 0; W.hd = f; W.y = v.y + (v.lift || 0); W.P = AT.map(() => ({ a: 0, va: 0, x: 0, vx: 0, y: 0, vy: 0 })); } W.q = go(W.q, me ? 1 : 0, 5); W.hd = go(W.hd, f, 9);
    { const Y = v.y + (v.lift || 0), dx = v.x - W.x, dy = Y - W.y; W.x = v.x; W.y = Y; W.P.forEach((L, i) => { const K = [95, 70, 55][i], far = Math.abs(dx) > 90; L.x = clamp(L.x - (far ? 0 : dx * 0.42), -26, 26); L.y = clamp(L.y - (far ? 0 : dy * 0.3), -16, 16); L.va += clamp(dx, -14, 14) * 22; const n = Math.max(1, Math.ceil(dt / 0.012)), e = dt / n; for (let j = 0; j < n; j++) { for (const [c, w, k, d] of [['x', 'vx', K, 11], ['y', 'vy', K * 1.2, 9], ['a', 'va', K * 0.8, 5]]) { L[w] += (-k * L[c] - d * L[w]) * e; L[c] += L[w] * e; } } L.a = clamp(L.a, -52, 52); }); }
    if (u.down && W.B) for (const [i, b] of W.B.entries()) { b.vy += 700 * dt; b.y = Math.min(b.fl - 39 + 3 * i, b.y + b.vy * dt); }
    return W;
  }
  if (typeof View !== 'undefined') {
    const b0 = ART.nobody.drawBack; ART.nobody.drawBack = function (q, v, t) {
      if (b0) b0.call(this, q, v, t); if (on(v.u) < 0 || !v.p || !v.nw || v.alpha <= 0) return; const W = v.nw, f = v.flip ? -1 : 1, G = nobRig(v.p), X = v.x, Y = v.y + (v.lift || 0), Q = NobTurn.at(v.u), big = Q && Q.g > 1.01, O = TK.g && TK.g(v, t), ro = v.p.roll || 0, bx = O ? Math.ceil(70 + 92 * O.sc) : 0, x0 = X - (O ? bx : big ? 200 : ro ? 170 : 110), y0 = Y - (O ? bx + 40 : big ? 290 : ro ? 190 : 170) - Math.round(v.p.air > 30 ? v.p.air : 0), tw = -G.rt * 0.5; q.save(); if (v.alpha < 1) q.globalAlpha *= v.alpha;
      N3.paint(q, x0, y0, O ? bx * 2 : big ? 400 : ro ? 340 : 220, (O ? bx * 2 + 10 : big ? 310 : ro ? 330 : 190), (put, D, w, h) => { const pl = { f: v.p.tn < 1 ? f * v.p.tn : f, x: X - Math.floor(x0), y: Y - Math.floor(y0), w, h, r: ro, c: Math.cos(ro * D2R), s: Math.sin(ro * D2R), p: v.p.piv || 24 }, S = { x: G.sR.x + 2.4, y: G.sR.y + 1.6 }, L = { x: G.sR.x + 1.4, y: G.sR.y + 7 }; if (O) { const A = { sc: O.sc, arm: mixT(mixT(BIG[0].arm, BIG[1].arm, W.k), O.arm, O.m), dir: mixT(mixT(BIG[0].dir, BIG[1].dir, W.k), O.dir, O.m), len: mixT(mixT(BIG[0].len, BIG[1].len, W.k), O.len, O.m) }; wing(D, pl, S, [A, A], 0, 18, 3 * O.sc * (O.w || 1), 10, t, tw, true, null); } else wing(D, pl, S, BIG, W.k, 18, 3, 10, t, tw, true, Q); wing(D, pl, L, LOW, W.k, 10, 2.5, 6, t - 0.4, tw, false, Q && { g: Q.g, n: clamp(Q.o * 2.5 - 0.5, 0, 1), o: clamp(Q.o * 1.6 - 0.6, 0, 1.1) }); if (Q && Q.dim > 0.02) for (let i = 0; i < D.length; i++) if (D[i]) D[i] = dark(D[i], Q.dim); edge(D, w, h, LINE); });
      q.restore();
    };
    // going fast enough, each of them leaves a piece of wall behind it: the steel, the white of the edge low down, a line of the shine
    const streaks = (q, W, front) => { if (!W.B || W.sp < 0.7) return; const N = Math.round(clamp((W.sp - 0.6) * 22, 0, 46)); q.save(); const A = q.globalAlpha; W.B.forEach((b, i) => { if (b.no || b.up != null && b.up < 1) return; const H = ['#58e8b4', '#f080c8', '#6a8cf8'][i], hot = typeof N4_HEAT !== 'undefined' ? Math.min(1, N4_HEAT.h / 7) : 0; for (let j = N; j > 0; j--) { const th = b.th + j * 0.045, n = Math.sin(th); if (n > 0 !== front) continue; const x = Math.round(b.x + W.rx * (Math.cos(th) - Math.cos(b.th))), y = Math.round(b.y + W.ry * (n - Math.sin(b.th))), k = (1 - j / N) ** 1.4 * (front ? 1 : 0.6); q.globalAlpha = A * (0.34 + 0.4 * hot) * k; q.fillStyle = '#8c92b8'; q.fillRect(x - 1, y + 9, 2, 26); q.globalAlpha = A * 0.8 * k; q.fillStyle = '#f4f2ff'; q.fillRect(x - 1, y + 33 - 3 * i, 2, 2); q.fillStyle = H; q.fillRect(x - 1, y + 17 + 4 * i, 2, 1); } }); q.restore(); };
    // (the one that has turned into what he is holding isn't in the air as well)
    const ring = (q, v, t, front) => { const W = v.nw, O = TK.f && TK.f(v, t); if (on(v.u) < 0 || !W || v.alpha <= 0 || !spots(v, t)) return; const N = typeof NobMetal !== 'undefined' ? NobMetal.now(t) : null, held = W.me && N && N.o; q.save(); if (!v.u.down) streaks(q, W, front); if (v.alpha < 1) q.globalAlpha *= v.alpha; W.B.forEach((b, i) => { if (held && i === 0 || b.no || O && O[i] && O[i].k > 0) return;
      if (!front) { const k = clamp(b.up == null ? 1 : b.up, 0, 1), m = Math.round(5 * k * (b.sh == null ? 1 : b.sh)), X = Math.round(b.x), Y = Math.round(b.fl); q.save(); q.globalAlpha *= 0.34 * k; q.fillStyle = '#0c0820'; q.fillRect(X - m, Y, m * 2, 1); q.fillRect(X - m + 2, Y - 1, Math.max(0, m * 2 - 4), 3); q.restore(); } if (b.front === front) blade(q, i, b.x, b.y, b.a, t, b.fl + (b.up != null && b.up < 1 ? 0 : 3), b.w, b.dim); }); q.restore(); };
    const bk = ART.nobody.drawBack; ART.nobody.drawBack = function (q, v, t) { ring(q, v, t, false); bk.call(this, q, v, t); };
    const ov = ART.nobody.drawOver; ART.nobody.drawOver = function (q, v, t) { if (ov) ov.call(this, q, v, t); ring(q, v, t, true); };
    const st0 = ART.nobody.state; ART.nobody.state = function (v, p, t, a) {
      st0.call(this, v, p, t, a); if (on(v.u) < 0) return; p.bo = 1; const W = follow(v, t, a), h = u0f(v.u) ? W.h : smooth(W.h), g = v.nobDg, dg = g && t >= g.t0 && t < g.t0 + 0.8 + (g.hold || 0); if (h < 0.01) return;
      { const Q = NobTurn.at(v.u); if (Q && Q.stir) { p.cl += Q.stir; p.sh = (p.sh || 0) - 1.2 * Q.stir; } if (Q && Q.up > 0.5) { v.lift = (v.lift || 0) - Q.up; v.shK = 0; W.shk = 1; } else if (W.shk) { v.shK = null; W.shk = 0; } }
      p.air += h * (14 + 2.2 * Math.sin(t * 1.7 - 0.5)); p.cl = Math.max(p.cl, 0.22 * h); if (dg || u0f(v.u) && Math.abs(p.rt) > 6) return; for (const [c, z] of [['ff', 3], ['ffy', 2], ['fb', -3], ['fby', -2]]) p[c] = lerp(p[c], z + (c === 'ffy' || c === 'fby' ? 0.8 * Math.sin(t * 1.7 + (c === 'ffy' ? 0 : 1)) : 0), h);
    };
    // a feather now and then, let go by itself
    const u0 = View.update; View.update = function (t) { const r = u0.call(this, t), F = this.F, u = F && nobOf(F); if (u && on(u) >= 0 && !u.down) { const n = Math.floor((F.t - u.wing) / 3.1); if (!u.turn && u.nwF !== n) { u.nwF = n; const v = this.of(u); if (v) Fx.kind('nwFall', { x: v.x + (v.flip ? 1 : -1) * (24 + 26 * hash2(n, 3, 1)), y: v.y - 84 + 26 * hash2(n, 3, 2), fl: v.y + 8, seed: n, t0: F.t, life: 4.6 }); } } return r; };
  }
  // a feather coming down: side to side, slower at the end of each swing, and it lies there a moment
  FX_KINDS.nwFall = (q, e, u, dt) => {
    const H = e.fl - e.y, s = dt * (e.v || 26), y = Math.min(e.fl, e.y + s + 3 * Math.sin(dt * 4.4)), dn = s >= H, z = dn ? H / (e.v || 26) : dt, x = e.x + 13 * Math.sin(z * 2.2 + e.seed) + (dn ? 0 : 0), a = dn ? 178 : 180 + 38 * Math.cos(z * 2.2 + e.seed), x0 = x - 16, y0 = y - 16; q.save(); q.globalAlpha *= 1 - smooth(clamp((u - 0.82) / 0.18, 0, 1));
    N3.paint(q, x0, y0, 32, 32, (put, D, w, h) => { feather(D, { f: 1, x: x - Math.floor(x0) + 5, y: y - Math.floor(y0), w, h }, 0, 0, a, 11, 1.5, 26, WHT, 0, false); edge(D, w, h, LINE); }); q.restore();
  };
  // one of its shapes (TK.g's) on its own, in any four colours: for what it leaves behind. The shoulder is at (120, 190)
  function shape(O, pal, line) { const c = document.createElement('canvas'); c.width = 420; c.height = 300; const g = c.getContext('2d'), im = g.createImageData(420, 300), D = new Uint32Array(im.data.buffer); PAL = pal.map(PK); wing(D, { f: 1, x: 120, y: 190, w: 420, h: 300 }, { x: 0, y: 0 }, [O, O], 0, 18, 3 * O.sc, 10, 0, 0, true, null); PAL = WHT; edge(D, 420, 300, PK(line)); g.putImageData(im, 0, 0); return c; }
  return { shape, on, blade, spots, TK, KIND, feather: (D, pl, x, y, d, l, w, b, sd, pal) => feather(D, pl, x, y, d, l, w, b, pal || WHT, sd, true), edge: (D, w, h) => edge(D, w, h, LINE), open(u, t) { u.wing = t; u.nwF = 0; const v = View.of(u); if (v) v.nw = null; } };
})();
