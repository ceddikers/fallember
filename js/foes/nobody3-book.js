'use strict';
// THE SECRET BOSS, FORM 3: READ IT TO ME (plan 51, section 6): Sophie's book, the size of a door. Blows: nobody3-moves.js (BOOK). Loads after nobody3-kit.js.

// ---------------------------------------------------------------- poses
{
  const P = NOB_POSES, pk = { pk: 1, pl: 1 }, A = (...o) => Object.assign({}, NOB_BASE, { pk: 0, pl: 0, bo: 1 }, ...o, { adv: 0 }), W = (a, b, o) => Object.assign({ wd: 1, w0: a, w1: b }, o), b = { fl: 0 }, C = (k, ...o) => A(NOB_POSES[k], { bo: 1 }, ...o);
  P.bkSee = A({ pl: 1, rHx: -8, rHy: -26, rt: 0, tip: 12, ff: 4, fb: -4, cl: 0.1 }); P.bkElW = A({ pl: 1, rHx: 9, rHy: -34, rt: 12, hx: 2, ff: 7, fb: -5, tip: 6, cl: 0.2 }); P.bkEl = A({ pl: 1, rHx: 3, rHy: -31, rt: -18, hx: -4, ff: 7, fb: -8, tip: 14, cl: 0.8 });
  P.bkDuck = A(pk, { rt: 34, drop: 9, hx: 1, ff: 8, fb: -7, tip: -24, ey: 1, cl: 0.9 }); P.bkStep = A(P.walk, { bo: 1, tip: -2 }); P.bkWait = A(pk, { ff: 4, fb: -4, rt: -3, tip: -4, cl: 0.15 });
  // a side foot, off the ground; a straight one; over his own head; and round, with all of it
  P.bkAw = C('pbKickW', { bo: 1 }); P.bkA = C('pbKick', { tip: 14 }); P.bkBw = C('stSideW'); P.bkB = C('stSide', { ey: 0 });
  P.bkCw = A(pk, { ff: 2, ffy: 12, fb: -5, fby: 9, air: 13, rt: -16, tip: 8, ey: 2, cl: 1 }); P.bkC = A(pk, { ff: 12, ffy: 41, fb: -5, fby: 12, air: 13, rt: -62, hx: 3, tip: 40, ey: 2, cl: 1.5 }, W(60, -70, { wr: 30 })); P.bkDw = A(pk, { ff: -8, ffy: 17, fb: 2, drop: 5, rt: 20, hx: -3, tip: -6, ey: 2, cl: 0.5 }); P.bkD = A(pk, { ff: 21, ffy: 25, fb: -4, fby: 3, air: 6, rt: -30, hx: 4, tip: 24, ey: 2, cl: 1.6 }, W(140, -20, { wr: 28 }));
  // the whole thing over his head, and off it goes
  P.bkHug = A(b, { rHx: 14, rHy: -33, lHx: 14, lHy: -18, rt: 12, drop: 4, ff: 9, fb: -6, tip: 2, cl: 0.2 }); P.bkOver = A({ rHx: -5, rHy: -50, lHx: 5, lHy: -50, rt: -16, hx: -2, drop: 3, ff: 9, fb: -8, tip: 12, cl: 0.3 }); P.bkThr = A({ rHx: 18, rHy: -38, lHx: 19, lHy: -34, rt: 32, hx: 6, drop: 5, ff: 15, fb: -11, tip: -18, cl: 1.4 });
  P.bkLow = A({ rHx: 13, rHy: -7, lHx: 15, lHy: -6, rt: 46, hx: -3, drop: 11, ff: 8, fb: -9, tip: -26, cl: 0.3 }); P.bkLift = A({ rHx: 14, rHy: -30, lHx: 14, lHy: -26, rt: 12, hx: 0, drop: 5, ff: 9, fb: -10, tip: -6, cl: 0.4 }); P.bkPush = A({ rHx: 10, rHy: -46, lHx: 13, lHy: -44, rt: 14, hx: 2, drop: 2, ff: 12, fb: -12, tip: -14, cl: 0.5 }); P.bkShove = A({ rHx: 20, rHy: -32, lHx: 20, lHy: -28, rt: 34, hx: 8, drop: 6, ff: 17, fb: -13, tip: -18, ey: 2, cl: 1.5 });
  P.bkCr = A({ rHx: -9, rHy: -20, lHx: -2, lHy: -19, rt: 24, drop: 9, ff: 7, fb: -7, tip: -10, cl: 0.4 }); P.bkSit = A({ rHx: 11, rHy: -22, lHx: -4, lHy: -10, rt: 10, hx: -4, drop: 16, ff: 14, ffy: 0, fb: 9, fby: 8, tip: 6, cl: 0.05 });
}

// ---------------------------------------------------------------- where it all is
function bkS(a) {
  const N = a.nb; if (N.S0) return N.S0; const H = a.actor, d = View.dirOf(H), R = N.R, f = R[0], z = R[R.length - 1], ys = R.map(u => u.y), bx = H.x - d * NobMetal.HOME.mage.back;
  const hx = f.x - d * 24, W = clamp(Math.abs(z.x - hx) + 26, 78, 180), y0 = Math.min(...ys) - 11, y1 = Math.max(y0 + 52, Math.max(...ys) + 7); return (N.S0 = { d, bx, by: H.y - 1, page: { x: bx + 3, y: H.y - 1, up: 42 }, K: { x: H.x + d * 15, y: H.y, up: 0 }, hx, W, y0, y1, ym: (y0 + y1) / 2 });
}
// the half he picks up: 0 lying open on his side of the spine, 180 shut on top of you
function bkTurn(a, t) {
  const G = BOOK, q = N3.how(a), E = N3.end(a, t); if (q === 'shut') return 150 * (1 - smooth(clamp(E / 0.3, 0, 1))) + (E < 0.1 ? N3.sh(t, 2) : 0); if (t < G.land) return 180 - 180 * clamp((t - G.land + 0.1) / 0.1, 0, 1); if (t < G.lift) { const s = t - G.land; return 10 * Math.exp(-6 * s) * Math.abs(Math.sin(s * 15)); }
  if (t < G.shut) { const s = t - G.lift; return nobKeyed([[0, 0], [0.26, 18, smooth], [0.62, 72, smooth], [0.76, 92], [G.shut - G.lift, 162, k => k * k]], s); } if (q === 'early') return 162;
  const o = E - 1.56; if (o > 0) return 178 * (1 - easeOut(clamp(o / 0.2, 0, 1))); return E < 0.1 ? 162 + 18 * easeOut(E / 0.1) - 0 : 178 + 2 * Math.exp(-8 * (E - 0.1)) - (E > 1.2 ? (Math.floor(E * 34) % 2) * 3 * clamp((E - 1.2) / 0.3, 0, 1) : 0);
}
NOB_WAY.nobBook = function (a, T) {
  const S = bkS(a), G = BOOK, d = S.d, H = a.actor, q = N3.how(a), m = N3.mix, h = { x: H.x, y: H.y, up: 0 }; let t = T - a.t0; if (q === 'early') t = Math.min(t, a.lastL - a.t0); const E = N3.end(a, t);
  if (q === 'big') { const p = { x: S.K.x - d * 18, y: S.K.y, up: 0 }; return m(m(Object.assign({}, S.K, { up: 9 }), p, easeOut(clamp(E / 0.3, 0, 1))), h, smooth(clamp((E - 1.25) / 0.55, 0, 1))); }
  if (t < 1.0) return h; if (t < 1.44) return m(h, S.K, smooth((t - 1) / 0.44)); const B = { x: S.bx + d * 34, y: H.y, up: 0 }, T0 = G.toss; if (t < T0 - 0.72) return S.K; if (t < T0 + 0.2) return m(S.K, B, smooth(clamp((t - T0 + 0.72) / 0.36, 0, 1)));
  const A = { x: S.hx - d * (S.W + 9), y: S.ym + 4, up: 0 }; if (t < G.lift) return m(B, A, smooth(clamp((t - T0 - 0.24) / (G.lift - T0 - 0.36), 0, 1)));
  // he goes in under it as it comes up
  const th = bkTurn(a, Math.min(t, G.shut)) * D2R, C = { x: S.hx - d * 15, y: S.ym + 4, up: 0 }, under = r => ({ x: S.hx - d * clamp(r, 15, S.W + 9), y: A.y, up: 0 }); if (t < G.shut) { const s = t - G.lift; if (s > 0.74) return C; const hi = 45, r = Math.sin(th) * S.W < hi ? S.W * Math.cos(th) + 9 : hi / Math.tan(th) + 9; return under(r); }
  if (q === 'shut') return m(m(C, { x: C.x - d * 34, y: C.y, up: 0 }, easeOut(clamp(E / 0.35, 0, 1))), h, smooth(clamp((E - 1.2) / 0.6, 0, 1))); if (q === 'early') return C;
  const O = { x: S.hx + d * S.W * 0.46, y: S.y1 + 3, up: 9 + S.y1 - S.ym }, Q = { x: S.hx - d * 30, y: S.y1 + 3, up: 0 }; if (E < 0.36) return C;          // (on top of it: a row in front of the lid, and as much higher)
  if (E < 0.68) return m({ x: C.x, y: O.y, up: O.y - C.y }, O, (E - 0.36) / 0.32, 22); if (E < 1.62) return O; if (E < 1.98) return m(O, Q, (E - 1.62) / 0.36, 26); return m(Q, h, smooth(clamp((E - 2.3) / 0.75, 0, 1)));
};
// what fell out of it, j-th: { x, y, up, el, big, k how much of it is out, fly }
function bkItem(a, j, t) {
  const S = bkS(a), G = BOOK, [L, el, big] = G.k[j], b = a.blows[j]; if (!b || b.def.k === 'shut') return null; const c = L - G.fly, s0 = c - (big ? 0.95 : 0.62), P = S.page, K = { x: S.K.x + S.d * (big ? (j > 3 ? 21 : 12) : 21), y: S.K.y + 1, up: big ? (j > 3 ? 27 : 62) : j === 1 || j === 3 ? 29 : 21 };
  if (t < s0 || a.done && a.bi <= j && a.lastL - a.t0 < L - 0.01) return null; if (t < c) { const k = (t - s0) / (c - s0), g = easeOut(clamp(k / 0.4, 0, 1)), z = N3.mix(P, K, smooth(clamp((k - 0.12) / 0.88, 0, 1)), big ? 12 : 17); return Object.assign(z, { el, big, k: g, hang: 1, vx: 0, vy: 1 }); }
  if (t < L) { const k = (t - c) / G.fly, u = b.tgt; return { x: lerp(K.x, u.x - S.d * 7, k), y: lerp(K.y, u.y + 1, k), up: lerp(K.up, 27, k), el, big, k: 1, fly: 1, vx: S.d, vy: 0 }; }
  // stopped: straight back where it came from
  const s = t - L; if (a.nobBrk === b && s < 0.3) { const k = s / 0.3, u = b.tgt; return { x: lerp(u.x, P.x, k), y: lerp(u.y, P.y, k), up: lerp(27, P.up, k), el, big, k: 1 - 0.5 * k, fly: 1, vx: -S.d, vy: 0 }; } return null;
}

// ---------------------------------------------------------------- the things, and the book
const BK = (function () {
  const hx = N3.hex, FI = ['#3a0a12', '#8a1a14', '#d8481a', '#ff9a2a', '#ffe070', '#fffbe0'].map(hx), IC = ['#16283c', '#2c5c86', '#5aa8d0', '#a8e4f4', '#ffffff'].map(hx), WI = ['#2a3c4a', '#6c9aa4', '#bfe6dc', '#ffffff'].map(hx);
  const END = hx('#3c365a'), PG = ['#221e36', '#544e70', '#8880a0', '#a29ab6'].map(hx);
  // one of them, r across, going (vx, vy)
  function thing(q, el, x, y, r, t, vx, vy, fast) {
    if (r < 1.5) return; const L = fast ? r * 3.2 : r * 1.5, R0 = Math.ceil(L + r + 3);
    N3.paint(q, x - R0, y - R0, R0 * 2, R0 * 2, put => {
      if (el === 'fire') for (let j = -R0; j < R0; j++) for (let i = -R0; i < R0; i++) {          // one body of it, with its tail the way it isn't going
        const al = fast ? -(i * vx + j * vy) : -j, ac = fast ? i * vy - j * vx : i, w = al < 0 ? r * Math.sqrt(Math.max(0, 1 - (al / r) ** 2)) : r * Math.pow(Math.max(0, 1 - al / L), 0.8), wob = al > 0 ? Math.sin(al * 0.42 - t * 26) * 0.2 * al * (r / 14) : 0, f = 1 - Math.abs(ac - wob) / Math.max(0.5, w) - 0.22 * Math.sin(ac * 0.8 + al * 0.5 - t * 20) * clamp(al / r + 0.4, 0, 1); if (w < 0.6 || f <= 0) continue; const h = f * (1 - 0.55 * clamp(al / L, 0, 1)); put(x + i, y + j, FI[h > 0.66 ? 5 : h > 0.5 ? 4 : h > 0.33 ? 3 : h > 0.17 ? 2 : h > 0.07 ? 1 : 0]); }
      else if (el === 'ice') { const an = fast ? t * 13 : t * 2.2; for (let j = -R0; j < R0; j++) for (let i = -R0; i < R0; i++) { const u = i * Math.cos(an) + j * Math.sin(an), v = -i * Math.sin(an) + j * Math.cos(an), a = Math.atan2(v, u), m = Math.hypot(u, v), k = ((a / TAU + 1) % 1) * 6, f = Math.floor(k), z = r * (0.82 + 0.34 * hash2(f, 3, 8)) * Math.cos(TAU / 12) / Math.cos((k - f - 0.5) * TAU / 6); if (m > z) continue; const l = Math.cos((f + 0.5) / 6 * TAU + an + 2.2); put(x + i, y + j, m > z - 1.3 ? IC[0] : Math.abs(k - f) < 0.07 && m > r * 0.3 ? IC[4] : m < r * 0.36 ? IC[l > 0 ? 4 : 3] : IC[l > 0.4 ? 3 : l > -0.3 ? 2 : 1]); }
        if (fast) for (let i = 0; i < 26; i++) { const k = hash2(i, Math.floor(t * 30), 4), g = r + k * L * 1.2, s = (hash2(i, 5, 6) - 0.5) * r * 1.6; put(x - vx * g - vy * s, y - vy * g + vx * s, IC[k < 0.4 ? 4 : 3]); } }
      else for (let n = 0; n < 5; n++) { const m = 60; for (let i = 0; i < m; i++) { const k = i / m, g = r * (0.2 + 0.95 * k) * (n % 2 ? 1 : 0.82), b = -t * 15 + n * TAU / 5 + k * 3.4, sq = 0.78, X = x + Math.cos(b) * g - (fast ? vx * k * r * 0.9 : 0), Y = y + Math.sin(b) * g * sq, c = k > 0.86 ? 0 : k > 0.6 ? 1 : k > 0.25 ? 2 : 3; put(X, Y, WI[c]); put(X, Y + 1, WI[c]); if (k < 0.6) put(X + 1, Y, WI[c]); } }
    });
  }
  // the book on its end, its cover this far open (0..1), a page going over (0..1, or -1), what is written on it
  function door(q, x, y, o, turn, el, hot, t) {
    const w = 50, h = 81, x0 = Math.round(x - 25), y0 = Math.round(y - h); if (o < 0.02) return NobMetal.draw(q, 'mage', x, y, -90, t, { floor: y }); const A = NobMetal.SH.mage.at, C = NobMetal.C, col = r => (r[1] ? N3.hue(r[1][0] + t * 0.9, r[1][1]) : C[r[0]]);
    const ph = o * 168 * D2R, cw = Math.cos(ph) * w, el3 = el === 'fire' ? FI : el === 'ice' ? IC : WI;
    N3.paint(q, x0 - w - 12, y0 - 10, w * 2 + 34, h + 16, put => {
      for (let j = 0; j < h; j++) for (let i = -4; i < w + 4; i++) { const ed = j < 2 || j > h - 3 || i < 0 || i > w + 2, e2 = i >= w - 4; put(x0 + i, y0 + j, ed ? (j === 0 ? C[5] : C[1]) : e2 ? C[(i + (j >> 3)) % 3 === 0 ? 3 : 5] : j < 4 || j > h - 5 ? PG[1] : i < 4 ? PG[1] : PG[i < 9 ? 2 : 3]); }
      // what it says: a few lines of it, and the picture
      if (turn < 0) { for (let l = 0; l < 4; l++) for (let i = 8; i < w - 9; i++) if (hash2(i >> 1, l, 7) < 0.72) for (const j of [8 + l * 4, h - 12 - l * 4 + 4]) put(x0 + i, y0 + j, PG[hash2(i, l, 3) < 0.4 ? 0 : 1]);
        const cx = x0 + 24, cy = y0 + 41, r = 15; for (let j = -r - 2; j <= r + 2; j++) for (let i = -r - 2; i <= r + 2; i++) { const m = Math.hypot(i, j), a = Math.atan2(j, i), g = el === 'fire' ? Math.abs(i) < (j < 4 ? (j + 11) * 0.5 : 8 - (j - 4) * 1.2) * (1 - 0.2 * Math.sin(j + t * 9)) : el === 'ice' ? Math.abs(((a / TAU * 6 + 6) % 1) - 0.5) > 0.42 && m < 12 || Math.abs(m - 7) < 1 : Math.abs(((a * 2.2 + m * 0.62 - t * 3) / TAU % 1 + 1) % 1 - 0.5) < 0.16 && m < 12; if (Math.abs(m - r) < 0.8) put(cx + i, cy + j, PG[0]); else if (g) put(cx + i, cy + j, hot > 0.1 ? el3[Math.min(el3.length - 1, 1 + Math.floor(hot * 3 + (1 - m / 12) * 1.6))] : PG[0]); else if (hot > 0.4 && m < r && hash2(i, j, Math.floor(t * 20)) < hot * 0.4) put(cx + i, cy + j, el3[el3.length - 2]); } }
      else for (let n = 0; n < 3; n++) { const k = clamp(turn * 1.5 - n * 0.22, 0, 1); if (k <= 0 || k >= 1) continue; const X = Math.cos(k * Math.PI) * (w - 6), up = 5 * Math.sin(k * Math.PI); for (let i = 0; i < Math.abs(X); i++) for (let j = 3; j < h - 3; j++) { const Y = y0 + j - up * Math.sin(i / Math.abs(X) * Math.PI * 0.5); put(x0 + Math.sign(X) * i, Y, PG[i > Math.abs(X) - 1.5 ? 1 : k < 0.5 ? 3 : 2]); } }
      // the cover, on its hinge
      const n = Math.max(2, Math.abs(cw)), tip = Math.sin(ph) * 8; for (let i = 0; i < n; i++) { const u = i / n, X = x0 - 2 + Math.sign(cw) * i, hi = tip * u; for (let j = -hi; j < h + hi * 0.6; j++) { const s = 81 - (j + hi) / (h + hi * 1.6) * 81, r = cw > 0 ? A(clamp(s, 1, 80), -24 + u * 48) : null; put(X, y0 + j, cw > 0 ? (r ? col(r) : C[1]) : j < -hi + 1.2 ? C[5] : u > 0.95 || j < -hi + 4 || j > h + hi * 0.6 - 4 ? C[2] : (() => { const z = Math.abs(((u * 2.4 + s * 0.02 + Math.sin(s * 0.09) * 0.3) % 1) - 0.5); return z < 0.05 ? N3.hue(s * 0.04 + t * 0.9, 1) : z < 0.09 ? PG[0] : END; })()); } }
    });
  }
  // half of it on the road: th degrees over from his side (0) to yours (180). fixed: the half under you
  function half(q, S, th, t, fixed) {
    const a = (fixed ? 180 : th) * D2R, c = Math.cos(a), s = Math.sin(a), D = S.y1 - S.y0, W = S.W, inner = fixed || th < 90, A = NobMetal.SH.mage.at, C = NobMetal.C, d = S.d, x1 = Math.ceil(Math.abs(c) * W), TH = 6;
    const X0 = Math.min(S.hx, S.hx - d * c * W) - TH - 2, Y0 = S.y0 - s * W - TH - 3; N3.paint(q, X0, Y0, x1 + TH * 2 + 6, D + s * W + TH * 2 + 8, put => {
      const st = Math.max(1, Math.ceil(W * 1.1)), col = (r, z) => { if (inner) { const l = Math.floor(z * 17); return r > W - 3 || z < 0.03 ? NobMetal.C[1] : r < 5 ? PG[1] : z < 0.06 || r > W - 7 ? PG[1] : l % 2 === 1 && r > 14 && r < W - 14 && hash2(Math.floor(r / 3), l, fixed ? 5 : 9) < 0.74 ? PG[hash2(Math.floor(r / 3), l, 2) < 0.4 ? 0 : 1] : PG[r < 12 ? 2 : 3]; } const g = A(clamp(81 - z * 81, 1, 80), clamp(-28 + r / W * 53, -28.5, 25)); return !g ? C[1] : g[1] ? N3.hue(g[1][0] + t * 0.9, g[1][1]) : z < 0.02 ? C[5] : C[g[0]]; };
      const lift = fixed || th < 1 ? 3 : 0; for (let j = 0; j <= D; j++) { const z = j / D; for (let i = 0; i <= st; i++) { const r = i / st * W; put(S.hx - d * c * r, S.y0 + j - s * r - lift - (inner ? 0 : TH * -c * 0.8), col(r, z)); } }
      // the near edge: the cover, and the paper in it
      for (let i = 0; i <= st * 1.3; i++) { const r = i / (st * 1.3) * W; for (let k = 0; k < TH; k++) { const o = inner ? k - TH + lift : k, X = S.hx - d * c * r + d * s * (inner ? -o : k - TH), Y = S.y1 - s * r - (inner ? c * o : 0) * (fixed ? -1 : 1) * 1 + (inner ? 0 : -k) * Math.abs(c) + (inner ? 0 : 1); put(X, Y, inner ? (k > TH - 3 ? PG[k % 2 ? 1 : 3] : C[k === 0 ? 0 : 1]) : k < 3 ? PG[k % 2 ? 1 : 3] : C[k === TH - 1 ? 4 : 1]); } }
    });
  }
  return { thing, door, half, FI, IC, WI };
})();
NobMetal.AT.nobBook = function (a, t, u) {
  if (!a.nb) return { home: 9 }; const S = bkS(a), G = BOOK, q = N3.how(a), E = N3.end(a, t), HB = G.k; if (t < G.open - 0.14 && !a.done) return { home: 9 };
  if (q === 'big') { if (E > 0.7) return { home: 9 }; } if (q === 'shut' && E > 1.1) return { home: E - 1.1 }; if (q === 'end' && E > 2.3) return { home: E - 2.3 };
  if (t < G.toss - 0.4 || q === 'big') return { row: u.y - 1.5, draw(g, T) {
    const shut = q === 'big' ? clamp((E - 0.3) / 0.2, 0, 1) : clamp((t - G.toss + 0.66) / 0.16, 0, 1), o = t < G.open - 0.1 ? 0 : t < G.open + 0.2 ? smooth((t - G.open + 0.1) / 0.3) : 1 - shut; let j = HB.findIndex((z, i) => t < z[0] - G.fly - (z[2] ? 0.95 : 0.62) + 0.2); if (j < 0) j = HB.length - 1; const z = HB[j], s0 = z[0] - G.fly - (z[2] ? 0.95 : 0.62), pv = j ? HB[j - 1][0] - G.fly - (HB[j - 1][2] ? 0.95 : 0.62) + 0.2 : -9, tn = j && t > pv && t < pv + 0.34 ? (t - pv) / 0.34 : -1; BK.door(g, S.bx, S.by, o, tn, z[1], clamp(1 - Math.abs(t - s0) / 0.25, 0, 1), T);
  } };
  // over his head; through the air, getting bigger; and open, on the road
  if (t < G.land) return { row: t < G.toss + 0.1 ? u.y + 1 : 1e8, draw(g, T) {
    const W = NOB_WAY.nobBook(a, a.t0 + t), ov = { x: W.x - S.d * 2, y: W.y, up: 47 + 30 }, k0 = smooth(clamp((t - G.toss + 0.4) / 0.22, 0, 1)), st = { x: S.bx, y: S.by, up: 41 }; let p = N3.mix(st, ov, k0), an = -90 + S.d * 90 * k0, sc = 1, sq = 1; if (t > G.toss - 0.18) { const w = smooth(clamp((t - G.toss + 0.18) / 0.1, 0, 1)) * (1 - clamp((t - G.toss + 0.06) / 0.06, 0, 1)); p = Object.assign({}, p, { x: p.x - S.d * 7 * w }); }
    if (t > G.toss) { const k = (t - G.toss) / (G.land - G.toss), z = { x: S.hx + S.d * S.W * 0.5, y: S.ym, up: 4 }; p = N3.mix(ov, z, k, 62); an += S.d * 540 * smooth(k); sc = lerp(1, S.W / 54, k); sq = lerp(1, 0.7, k); } NobMetal.draw(g, 'mage', p.x, p.y - p.up, an, T, { s: 41, sc, sq });
  } };
  const th = bkTurn(a, t), sk = q === 'shut' ? clamp((E - 0.8) / 0.3, 0, 1) : q === 'end' ? clamp((E - 2.0) / 0.3, 0, 1) : 0; a.nb.th = th;
  return { row: S.y0 - 1, draw(g, T) { g.save(); if (sk) g.globalAlpha = 1; const Z = sk ? Object.assign({}, S, { y0: lerp(S.y0, S.ym, sk), y1: lerp(S.y1, S.ym, sk), W: S.W * (1 - sk) }) : S; if (Z.y1 - Z.y0 < 2 || Z.W < 4) { g.restore(); return; } if (sk) NobMetal.pool(g, S.hx, S.ym, S.W * (1 - sk * 0.8), T); BK.half(g, Z, 0, T, true); if (th < 120) BK.half(g, Z, th, T); g.restore(); } };
};

// ---------------------------------------------------------------- where you are
NOB_TOSS.nobBook = function (a, T, u) {
  const S = bkS(a), d = S.d, t = T - a.t0, G = BOOK, b = nmLast(a, u, T), E = N3.end(a, t), K = a.nobBrk;
  if (b && b.def.k === 'shut') {
    const s = T - b.nobT, ok = nobSafe(b); if (K) return s < 0.5 ? { x: 0, up: 0, roll: 0, pose: 'guard', w: 0.8 * (1 - smooth(s / 0.5)) } : null; if (ok || u.down) return null;
    // shut in it, flat; thrown out again when he has finished sitting on it
    const f = 1.6, pr = smooth(clamp(s / 0.12, 0, 1)), i = a.nb.R.indexOf(u); if (s < f) return { x: 0, up: -13 * pr, roll: d * 90 * pr, pose: 'hurt' }; const D = 0.95, z = s - f, k = z / D, X = d * (14 + 8 * i); if (z < D) return { x: X * k, up: nobArc(z, D, -8, 0, 620), roll: d * lerp(90, 720, easeOut(k)), pose: k < 0.8 ? 'hurt' : 'kneel' }; const w = 1 - smooth(clamp((z - D - 0.25) / 0.4, 0, 1)); return w > 0.01 ? { x: X * w, up: 0, roll: 0, pose: 'kneel', w } : null;
  }
  if (!a.done && t > G.land && t < G.land + 0.36) { const s = t - G.land; return { x: 0, up: 3 + nobArc(s, 0.36, 0, 0, 620), roll: 0, pose: 'hurt', w: 1 - s / 0.36 }; } if (b && !nobSafe(b) && !u.down && b.def.k !== 'shut') {
    const s = T - b.nobT, j = a.blows.indexOf(b), el = (G.k[j] || [])[1], big = b.def.k === 'big'; if (!big) { const w = castBump(s, 0, el === 'ice' ? 0.62 : 0.46, 0.04, 0.3); if (w > 0.02) return el === 'wind' ? { x: d * 6 * w, up: 17 * w, roll: d * 360 * smooth(clamp(s / 0.46, 0, 1)), pose: 'hurt', w: 1 } : { x: d * (el === 'ice' ? 5 : 11) * w, up: 2 * w, roll: d * (el === 'ice' ? 9 : 19) * w, pose: 'hurt', w }; }
    else if (el === 'wind') { const D = 1.0, k = s / D; if (k < 1) return { x: d * 10 * Math.sin(k * Math.PI), up: nobArc(s, D, 0, 0, 560), roll: d * 1080 * (1 - (1 - k) ** 1.5), pose: 'hurt' }; } else { const X = d * 44, D = 0.5, k = s / D; if (k < 1) return { x: X * easeOut(k), up: nobArc(s, D, 0, 0, 500), roll: d * 360 * smooth(k), pose: 'hurt' }; const w = 1 - smooth(clamp((s - D - 0.35) / 0.45, 0, 1)); if (w > 0.01) return { x: X * w, up: 0, roll: 0, pose: 'kneel', w: Math.min(1, w * 1.5) }; } }
  return t > G.land && (!a.done || E < 0.6) && !u.down ? { x: 0, up: 3, roll: 0, pose: null } : null;
};

// ---------------------------------------------------------------- the camera, and what comes off it
N3.move('nobBook', {
  cam(a, s, c, E) {
    const S = bkS(a), G = BOOK, mid = a.nb.R.reduce((m, u) => m + u.x, 0) / a.nb.R.length, H = a.actor, K = [[0.15, 0.6, { x: S.bx + S.d * 16, y: H.y - 40, z: 1.8 }], [1.1, 1.5, { x: lerp(mid, S.bx, 0.5), y: H.y - 38, z: 1.14 }]];
    if (!a.done || s > G.toss) K.push([G.toss - 0.6, G.toss - 0.2, { x: S.bx - 40 * -S.d, y: H.y - 60, z: 1.3 }], [G.toss, G.land, { x: S.hx, y: S.ym - 40, z: 1.22 }], [G.lift, G.shut - 0.2, { x: S.hx + S.d * 20, y: S.ym - 46, z: 1.34 }]); if (a.done) { const e = a.lastL - a.t0, w = N3.how(a) === 'end' ? 2 : 0.6; K.push([e + w, e + w + 0.8, c]); } return K;
  },
  state(v, p, s, a, t) { const S = bkS(a), G = BOOK, q = N3.how(a), E = N3.end(a, s); if (s > G.lift - 0.2 && (q !== 'end' || E < 1.9)) v.ord = { t, y: v.y }; },
  act(a, d, Sp, e) {
    const G = BOOK, S = bkS(a), n3 = N3; Sp('nobKick', 0.64); Sp('bkOpen', 0.72); for (const [L, el, big] of G.k) { const c = L - G.fly; Sp('bkOut_' + el, c - (big ? 0.95 : 0.62)); Sp('nobKick', c); Sp('bkGo', c); } for (const j of [1, 2, 3, 4, 5]) Sp('bkFlip', G.k[j - 1][0] - G.fly - (G.k[j - 1][2] ? 0.95 : 0.62) + 0.2); Sp('nmThud', G.toss - 0.5); Sp('tbWhirl', G.toss); Sp('nmThud', G.land); Sp('tbStrain', G.lift); Sp('tbTip', G.lift + 0.2); Sp('tbFall', G.shut - 0.5);
    // (shut on you, the lid is in front of everybody but him)
    const F = View.F, on = () => { const t = N3.now(a), q = N3.how(a); return F.act === a && t > G.land && a.nb.th >= 120 && q !== 'shut' && !(q === 'end' && N3.end(a, t) > 1.95); }; (View.props = View.props || []).push({ F, t0: 0, t1: e.t + 15, y: () => (on() ? S.y1 + 1 : 1e9), draw(g, t) { if (on()) BK.half(g, S, a.nb.th, t); } });
    Fx.kind('bkThings', { a, t0: a.t0, life: 15 }); View.nmShake = [{ t: a.t0 + 0.66, amp: 2 }, { t: a.t0 + G.land, amp: 7 }]; for (const k of [0, 0.35, 0.7, 1]) n3.dust(S.hx + d * S.W * (0.9 - 1.8 * k), S.ym + 14, 6, G.land);
  },
  stop(a, d, Sp) { Sp('nmRing'); Sp('nmGrow', 1.1); if (N3.how(a) === 'big') Sp('bkShut', 0.36); },
  land(a, u, k, hit, d, Sp, e) {
    if (k === 'page' || k === 'big') { const [, el, big] = BOOK.k[e.blow.i]; Sp('bkHit_' + el); Fx.kind('bkPop', { hitBehind: hit ? u : null, x: u.x - d * 4, y: u.y - 27, fy: u.y, el, big, d, thin: !hit, t0: e.t, life: big ? 0.62 : 0.42, seed: e.blow.i }); N3.shake(big ? 8 : 4, d, big ? 0.35 : 0.2); if (hit && big) { if (el === 'wind') { N3.dust(u.x, u.y, 8, 1.0); Sp('nobFlat', 1.0); } else { for (const q of [0.15, 0.3, 0.45]) Fx.dust({ x: u.x + d * 44 * easeOut(q * 2), y: u.y, dir: -d, n: 5, t0: e.t + q }); Sp('nobSkid', 0.2); } } }
    if (k === 'shut' && !a.nb.f) { a.nb.f = 1; const S = bkS(a); Sp('bkShut'); Sp('nobQuake'); N3.shake(14, 0, 0.5); for (let i = 0; i < 7; i++) { const x = S.hx + d * S.W * i / 6; N3.dust(x, S.y1 + 2, 7, 0.01 * i); N3.dust(x, S.y0, 5, 0.01 * i); } Fx.kind('bkGust', { S, t0: e.t, life: 0.5 }); if (!a.nobBrk) { Sp('nobStep', 0.66); Sp('bkRattle', 1.2); Sp('bkOpen', 1.56); Sp('nobLift', 1.58); Sp('nobFlat', 2.5); Sp('nobWet', 2.0); View.nmShake = [{ t: e.t + 1.58, amp: 6 }, { t: e.t + 2.52, amp: 3 }]; for (const h of a.nb.R) N3.dust(h.x + d * 18, h.y, 6, 2.52); } }
  },
});
Object.assign(FX_KINDS, {
  bkThings(q, e) { const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const t = N3.now(a); for (let j = 0; j < 6; j++) { const z = bkItem(a, j, t); if (z) BK.thing(q, z.el, z.x, z.y - z.up, (z.big ? 15 : 8.5) * z.k, t, z.vx, z.vy, z.fly); } },
  // what each of them does when it gets there
  bkPop(q, e, u, dt) {
    const r0 = e.big ? 34 : 19, C = { fire: BK.FI, ice: BK.IC, wind: BK.WI }[e.el], g = easeOut(clamp(dt / 0.16, 0, 1)), R = r0 * 1.7; if (e.thin) return nobPopThin(q, e, u, C);
    N3.paint(q, e.x - R, e.y - R * 1.3, R * 2, R * 2.1, put => {
      // (one body of fire: puffs of it that run together, opening from the middle and going up)
      if (e.el === 'fire') { const B = []; for (let i = 0; i < 11; i++) { const h = k => hash2(i, e.seed + 2, k), an = h(1) * TAU, o = r0 * (0.2 + 0.75 * h(2)) * g; B.push([Math.cos(an) * o + e.d * 9 * g, Math.sin(an) * o * 0.8 - (14 + 26 * h(3)) * u, r0 * (0.34 + 0.3 * h(4)) * (0.5 + 0.5 * g) * (1 - 0.75 * Math.pow(u, 1.3 + h(5)))]); }
        for (let j = -R * 1.3; j < R * 0.8; j++) for (let i = -R; i < R; i++) { let f = 0; for (const [x, y, z] of B) { if (z < 1) continue; const m = ((i - x) ** 2 + (j - y) ** 2) / (z * z); if (m < 5) f += Math.exp(-1.9 * m); } f -= 0.09 * Math.sin(i * 0.21 + 1.7 * Math.sin(j * 0.16 + dt * 9)) + 0.1; if (f < 0.1) continue; const h = (f / (f + 0.75)) * (1.12 - 0.95 * u) + 0.13 * Math.sin(i * 0.3 + 2 * Math.sin(j * 0.22 + dt * 14) + e.seed) * (1 - 0.5 * u); put(e.x + i, e.y + j, C[h > 0.86 ? 5 : h > 0.7 ? 4 : h > 0.5 ? 3 : h > 0.31 ? 2 : h > 0.16 ? 1 : 0]); } }
      else if (e.el === 'ice') { const n = e.big ? 20 : 12; for (let i = 0; i < n; i++) { const h = k => hash2(i, e.seed + 3, k), an = h(1) * TAU, v = (60 + 120 * h(2)) * (e.big ? 1.3 : 1), x = e.x + Math.cos(an) * v * dt, y = e.y + Math.sin(an) * v * dt * 0.8 + 150 * dt * dt, s = (2 + 3.5 * h(3)) * (1 - u * 0.5); for (let b = -s; b <= s; b++) for (let c = -s * 0.5; c <= s * 0.5; c++) { const ca = Math.cos(an + dt * 9), sa = Math.sin(an + dt * 9); if (Math.abs(b) / s + Math.abs(c) / (s * 0.5) > 1) continue; put(x + b * ca - c * sa, y + b * sa + c * ca, C[c < 0 ? 4 : Math.abs(b) < s * 0.4 ? 3 : 2]); } } if (dt < 0.1) for (let i = -r0; i < r0; i++) { const w = 1 - Math.abs(i) / r0; put(e.x + i, e.y, C[4]); put(e.x, e.y + i * 0.8, C[4]); if (w > 0.6) { put(e.x + i, e.y + 1, C[3]); put(e.x + 1, e.y + i * 0.8, C[3]); } } }
      else for (let n = 0; n < (e.big ? 9 : 5); n++) { const y = e.y + 24 - n * (e.big ? 9 : 8) - 12 * u, w = (e.big ? 12 + n * 3 : 9 + n * 2) * (0.5 + 0.6 * g); for (let i = 0; i < 46; i++) { const b = i / 46 * TAU * 0.72 + dt * 24 + n * 1.3; if (hash2(i >> 2, n, 5) < u * 1.1) continue; const X = e.x + Math.cos(b) * w, Y = y + Math.sin(b) * w * 0.28; put(X, Y, C[i > 34 ? 3 : i > 16 ? 2 : 1]); if (i > 20) put(X, Y + 1, C[2]); } }
    });
  },
  // the air that was in it
  bkGust(q, e, u, dt) { const S = e.S, C = ['#f4f2f6', '#a8a4b8', '#5e5a72']; for (let i = 0; i < 34; i++) { const r = hash2(i, 2, 8), far = i % 3 === 0, x0 = S.hx + S.d * S.W * (i / 33), y0 = far ? S.y0 : S.y1, g = easeOut(clamp(dt / 0.3, 0, 1)), L = (24 + 46 * r), y = y0 + (far ? -1 : 1) * L * g * 0.55, dx = (i / 33 - 0.5) * S.d * 50 * g, n = 10 * (1 - u); for (let k = 0; k < n; k++) { q.fillStyle = i % 9 === 4 ? nobOilC(i) : C[Math.min(2, Math.floor(k / 4))]; q.fillRect(Math.round(x0 + dx * (1 - k * 0.02)), Math.round(y - (far ? -1 : 1) * k), 1, 1); } } },
});
// (blocked: it breaks round them)
function nobPopThin(q, e, u, C) { for (let i = 0; i < 18; i++) { const h = k => hash2(i, e.seed, k), up = i % 2 ? 1 : -1, x = e.x + e.d * (10 + 90 * u * (0.5 + h(1))), y = e.y + up * (9 + 20 * u * h(2)); q.fillStyle = '#' + (C[Math.min(C.length - 1, 1 + Math.floor(h(3) * C.length))] & 0xffffff).toString(16).padStart(6, '0').replace(/(..)(..)(..)/, '$3$2$1'); q.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(7 * (1 - u))), 1); } }
{
  const o = { fire: [(S, t) => { S.burst(t, { dur: 0.3, f: 500, f1: 1400, q: 0.7, gain: 0.2 }); }, (S, t) => { S.thump(t, { f0: 140, f1: 40, dur: 0.28, gain: 0.5 }); S.burst(t, { dur: 0.4, f: 900, f1: 220, type: 'lowpass', gain: 0.4 }); }], ice: [(S, t) => { for (let i = 0; i < 4; i++) S.tone(t + i * 0.05, 0.2, { type: 'sine', f0: 1400 + 350 * i, f1: 1500 + 350 * i, gain: 0.04, attack: 0.002 }); }, (S, t) => { S.burst(t, { dur: 0.12, f: 3600, q: 1.4, gain: 0.34 }); for (let i = 0; i < 6; i++) S.tone(t + 0.02 + i * 0.03, 0.25, { type: 'sine', f0: 2600 - 240 * i, f1: 2300 - 240 * i, gain: 0.04, attack: 0.001 }); S.thump(t, { f0: 170, f1: 60, dur: 0.16, gain: 0.35 }); }], wind: [(S, t) => { S.swish(t, { dur: 0.5, f0: 300, fp: 1600, f1: 900, q: 0.7, gain: 0.16, peak: 0.6 }); }, (S, t) => { S.swish(t, { dur: 0.6, f0: 1800, fp: 2600, f1: 400, q: 0.6, gain: 0.34, peak: 0.15 }); S.thump(t, { f0: 130, f1: 44, dur: 0.2, gain: 0.35 }); }] };
  for (const k in o) { SOUNDS['bkOut_' + k] = o[k][0]; SOUNDS['bkHit_' + k] = o[k][1]; }
}
Object.assign(SOUNDS, {
  bkOpen(S, t) { S.tone(t, 0.3, { type: 'sawtooth', f0: 70, f1: 160, gain: 0.05, attack: 0.03 }); S.swish(t, { dur: 0.3, f0: 300, fp: 1400, f1: 600, q: 0.6, gain: 0.24, peak: 0.6 }); S.thump(t + 0.24, { f0: 110, f1: 40, dur: 0.2, gain: 0.4 }); },
  bkFlip(S, t) { for (let i = 0; i < 4; i++) S.burst(t + i * 0.07, { dur: 0.05, f: 2600 - 260 * i, q: 0.9, gain: 0.14 }); }, bkGo(S, t) { S.swish(t, { dur: 0.2, f0: 500, fp: 2400, f1: 900, q: 0.8, gain: 0.22, peak: 0.4, pan: -0.3 }); },
  bkShut(S, t) { S.thump(t, { f0: 150, f1: 30, dur: 0.5, gain: 0.8 }); S.burst(t, { dur: 0.08, f: 900, f1: 260, type: 'lowpass', gain: 0.6 }); S.tone(t, 0.9, { type: 'sine', f0: 98, f1: 94, gain: 0.12, attack: 0.002 }); }, bkRattle(S, t) { for (let i = 0; i < 5; i++) S.thump(t + i * 0.07, { f0: 160, f1: 90, dur: 0.05, gain: 0.2 + 0.04 * i }); },
});
