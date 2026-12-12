'use strict';
// THE COLLECTOR, NINE RACK: the part of it that keeps growing (plan 45, section 4). The move and where each weapon is:
// collector-nine.js (nnSet, nnAt, nnRing); its times: NN in collector2-moves.js. Everything here is drawn from the time alone.
//   nnMarks   every cut he makes stays in the air behind them, in that weapon's colour, until the ring pulls it in
//   nnStorm   the ring grows upward out of itself: a ribbon of each colour, wound up past the top of the picture
//   nnSky     he lets go: it is wrung into a rope and goes up through the cloud. The cloud opens, and they come down out of the hole
//   nnReach   each weapon standing in the road sends its colour up to the hole; he comes down on the end of all of them
//   nnPillar  he lands, and every one of them answers

// a line of light along P: w(f) half its width, f 0 .. 1 along it. C: white, bright, deep
function nnStroke(q, P, w, C, o = {}) {
  const n = P.length; if (n < 2) return; const D = [0]; for (let i = 1; i < n; i++) D.push(D[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y)); const L = D[n - 1]; if (L < 2) return;
  const f0 = o.from || 0, f1 = o.to == null ? 1 : o.to, A = [[1, C[2]], [0.62, C[1]]]; if (o.core !== 0) A.push([0.28 * (o.core || 1), C[0]]);
  for (const [m, c] of A) { q.fillStyle = c; let i = 1; for (let s = L * f0; s <= L * f1;) { while (i < n - 1 && D[i] < s) i++; const f = s / L, h = w(f) * m, k = (s - D[i - 1]) / Math.max(0.001, D[i] - D[i - 1]); if (h >= 0.4) { const z = Math.max(1, Math.round(2 * h)), X = Math.round(lerp(P[i - 1].x, P[i].x, k) - z / 2), Y = Math.round(lerp(P[i - 1].y, P[i].y, k) - z / 2); if (z < 4) q.fillRect(X, Y, z, z); else { const e = Math.round(z * 0.22); q.fillRect(X + e, Y, z - 2 * e, z); q.fillRect(X, Y + e, z, z - 2 * e); } } s += Math.max(1.5, h * 0.36); } }
}
const nnE = a => (nnHas(a, 3) ? NN.end : NN.bare);          // (when he is down again: with the spear, or without)

// ---------------------------------------------------------------- every cut stays
const nnCurve = P => { let Q = P; for (let n = 0; n < 7; n++) Q = Q.map((p, i) => (i && i < Q.length - 1 ? { x: (Q[i - 1].x + 2 * p.x + Q[i + 1].x) / 4, y: (Q[i - 1].y + 2 * p.y + Q[i + 1].y) / 4, t: p.t } : p)); return Q; };
function nnMarkSet(a, S) {
  if (S.marks) return S.marks; let all = true; const M = {}, O = S.marks0 || {}, now = View.F.t;
  const run = (k, w, b0, b1, at, wd) => { const b = S.b(k); if (O[k] && O[k].T < now) { M[k] = O[k]; return; } if (!b || !nnHas(a, w)) return; const P = []; for (let s = b0; s <= b1 + 1e-6; s += 0.012) P.push(Object.assign(at(b.L + s, b.L), { t: b.L + s })); if (now < b.L + b1 + 0.02) all = false; M[k] = { w, P: nnCurve(P), T: b.L, wd }; };
  // (the way the head of it went, as far out again from his hand as the weapon is long)
  const tip = (w, sc, m = 4) => T => { const W = cqWhere(a, T), h = W.out(W.G.hand), p = W.at(CQ_SLOT[w].L - m); return { x: h.x + (p.x - h.x) * sc, y: h.y + (p.y - h.y) * sc }; };
  run('n1', 1, -0.42, 0.05, tip(1, 1.7), 9); run('n2', 2, -0.4, 0.24, T => nnBall(a, S, T), 7); run('n3', 8, -0.2, 0.02, tip(8, 2.1), 10);
  run('n6', 6, -0.13, 0.17, tip(6, 1.9), 8); run('n7', 7, -0.15, 0.15, tip(7, 2.2), 8);
  const b5 = S.b('n5'); if (b5) { const u = cqTg(a, b5), X = { x: u.x, y: u.y - 34 }; for (const [k, s] of [['n5', 1], ['n5b', -1]]) { if (O[k] && O[k].T < now) { M[k] = O[k]; continue; } if (!nnHas(a, 5)) continue; const P = []; for (let i = 0; i <= 18; i++) { const f = i / 18, g = (f - 0.5) * 2; P.push({ x: X.x + s * g * 74 + s * 14 * (1 - g * g), y: X.y + g * 62, t: b5.L - 0.13 + 0.16 * f }); } M[k] = { w: 5, P, T: b5.L, wd: 7 }; } }
  if (all) S.marks = M; return M;
}
function nnMarks(q, a, S, T) {
  const t0 = a.t0, s = T - t0; if (s < 3 || s > NN.go) return; const M = nnMarkSet(a, S), end = nnEnd(a), Q = s > NN.ring ? nnRing(a, S, T) : null, sg = -S.d, n = S.ring.length;
  for (const k in M) {
    const m = M[k], age = T - m.T, i = Math.max(0, S.ring.indexOf(m.w)), P = []; if (T < m.P[0].t) continue; const tp = t0 + NN.ring + 0.08 * i, out = T > end ? 1 - clamp((T - end) / 0.4, 0, 1) : 1; if (T > tp + 0.85 || out <= 0) continue;
    const c = m.P[Math.floor(m.P.length / 2)]; for (let j = 0; j < m.P.length; j++) {
      const p = m.P[j], f = j / (m.P.length - 1); if (p.t > T) break; const wv = 1.6 * smooth(clamp(age / 0.6, 0, 1)) * Math.sin(f * 8 - T * 3 + i), y = p.y + wv, x = p.x + (p.x - c.x) * 0.05 * clamp(age, 0, 1); if (!Q || T < tp) { P.push({ x, y }); continue; }
      const z = smooth(clamp((T - tp - 0.32 * (1 - f)) / 0.5, 0, 1)), g = nnRingAt(Q, Q.th + i / n * TAU - sg * 0.9 * (1 - f)); P.push({ x: lerp(x, g.x, z), y: lerp(y, g.y, z) - 22 * Math.sin(Math.PI * z) });
    }
    const hot = 1 - smooth(clamp((age - 0.06) / 0.5, 0, 1)), W = m.wd * (0.36 + 0.64 * hot) * out, pull = Q && T > tp; q.globalAlpha = (0.5 + 0.5 * Math.max(hot, pull ? 0.8 : 0)) * out; nnStroke(q, P, f => W * Math.pow(Math.sin(Math.PI * clamp(0.04 + f * 0.95, 0, 1)), 0.7), NN_T(m.w), { core: hot > 0.1 || pull ? 1 : 0 }); q.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- the ring stands up
// wrung: 0 .. 1 after he lets go, the whole of it twisted thin and gone up
function nnStorm(q, a, S, T, front) {
  const s = T - a.t0, n = S.ring.length, L9 = S.n9 ? S.n9.L - a.t0 : NN.L.n9, go = Math.min(NN.go, nnEnd(a) - a.t0), wr = clamp((s - go) / 0.55, 0, 1); if (s < L9 - 0.35 || wr >= 1 || go < L9 - 0.35 || !n) return;          // (nobody left to hit: it winds itself up and is gone from there)
  const up = smooth(clamp((Math.min(s, go) - L9 + 0.35) / (NN.go - L9), 0, 1)), Q = nnRing(a, S, Math.min(T, a.t0 + go - 0.004)), H = 24 + 350 * up, sg = -S.d, th = Q.th * 0.72 + sg * 26 * wr, f0 = Math.pow(wr, 1.6), wring = 1 - 0.94 * smooth(clamp(wr * 1.5, 0, 1)), base = Q.y + 6;
  for (let i = 0; i < n; i++) {
    const C = NN_T(S.ring[i]), R = NN_C(S.ring[i]), g0 = th + (i + 0.5) / n * TAU;
    for (let f = f0, st; f < 1; f += st) {
      const r = lerp(Q.r * 0.66, Q.r * 1.3, Math.pow(f, 0.7)) * wring + 5, h = f * H, y0 = base - h * (1 - 0.05 * Math.sin(T * 5 + f * 6)); st = Math.max(0.002, 3 / Math.hypot(r * 5.4, wr > 0 ? H * 1.4 : 0)); if (y0 < -30 - r * 0.3) break; const g = g0 - sg * f * 5.4, sn = Math.sin(g); if (sn >= 0 !== front) continue;
      const x = S.C.x + Math.cos(g) * r + 10 * Math.sin(T * 3.1 + f * 4) * f, y = y0 + sn * r * 0.3, w = (front ? 3.2 : 5.6) * (0.8 + 0.5 * f) * (0.25 + 0.75 * up) * Math.min(1, (f - f0) * 9 + 0.1) * Math.min(1, (1 - f) * 5) * (0.62 + 0.38 * Math.sin(f * 17 + i * 2.1 - T * 6)) * (1 + 1.3 * wr); if (w < 0.4) continue;
      const X = Math.round(x), W = Math.ceil(2 * w); q.fillStyle = front ? C[2] : R[1]; q.fillRect(X - 1, Math.round(y - w), 4, W); if (w > 1.1) { q.fillStyle = C[1]; q.fillRect(X - 1, Math.round(y - w * 0.5), 4, Math.max(1, Math.round(w))); if (w > 2.3 || wr > 0) { q.fillStyle = C[0]; q.fillRect(X - 1, Math.round(y - w * 0.16), 4, 1); } }
    }
  }
  // what it has picked up off the road, going round with it
  if (!wr) for (let i = 0; i < 70; i++) { const z = j => hash2(i, j, 31), r = Q.r * (0.62 + 0.75 * z(1)), g = Q.th * (0.5 + 0.3 * z(2)) + z(3) * TAU, sn = Math.sin(g); if (sn >= 0 !== front || z(4) > up * 1.3) continue; const h = (8 + 190 * z(5) * up) * (0.8 + 0.2 * Math.sin(T * 4 + i)), x = S.C.x + Math.cos(g) * r, y = base + sn * r * 0.3 - h, w = 1 + Math.floor(3 * z(6)); chPut(q, x - 1, y, '#1c100c', w + 2, w + 1); chPut(q, x, y, i % 3 ? '#6a4a38' : '#a88264', w, w); }
}

// ---------------------------------------------------------------- the hole in the cloud
const nnHoleAt = S => ({ x: S.C.x, y: 56 });
function nnSky(q, a, S, T) {
  const s = T - a.t0, o = NN.go + 0.3, E = nnE(a), k = easeOut(clamp((s - o) / 0.5, 0, 1)) * (1 - smooth(clamp((s - E - 0.5) / 0.9, 0, 1))), end = nnEnd(a); if (s < o || k <= 0.02 || end < a.t0 + o) return; const X = nnHoleAt(S), rx = 168 * k, ry = 25 * k, hot = clamp(1 - (s - o) / 0.5, 0, 1) + (nnHas(a, 3) ? cqWin(s, NN.reach + 0.1, E + 0.1, 0.6, 0.5) : 0), n = S.ring.length || 1;
  // light down out of it
  for (let i = 0; i < 7; i++) { const g = (i + 0.5) / 7 * 2 - 1, al = (0.05 + 0.07 * hot) * k * (0.6 + 0.4 * Math.sin(T * 1.7 + i * 2)), C = NN_T(S.ring[i % n] || 1); q.fillStyle = C[1]; q.globalAlpha = al; q.beginPath(); q.moveTo(X.x + g * rx * 0.7 - 9, X.y); q.lineTo(X.x + g * rx * 0.7 + 9, X.y); q.lineTo(X.x + g * rx * 1.15 + 26, 318); q.lineTo(X.x + g * rx * 1.15 - 26, 318); q.fill(); } q.globalAlpha = 1;
  // the cloud rolled back off it, and the sky inside
  for (let y = -ry; y <= ry; y += 2) { const w = rx * Math.sqrt(Math.max(0, 1 - y * y / (ry * ry))), f = Math.abs(y) / ry; q.fillStyle = '#2c0c14'; q.fillRect(Math.round(X.x - w), Math.round(X.y + y), Math.round(2 * w), 2); q.globalAlpha = clamp(0.5 + 0.3 * hot, 0, 1); for (const [m, c] of [[0.92, '#5c1a1c'], [0.78, '#94341f'], [0.6, '#d0622c'], [0.42, '#f0a050'], [0.24, '#ffe0a8']]) if (f < m) { const v = rx * m * Math.sqrt(1 - f * f / (m * m)) * (1 + 0.05 * Math.sin(y * 0.5 + T * 4 + m * 9)); q.fillStyle = c; q.fillRect(Math.round(X.x - v), Math.round(X.y + y), Math.round(2 * v), 2); } q.globalAlpha = 1; }
  for (let i = 0; i < 46; i++) { const z = j => hash2(i, j, 47), g = (i + 0.9 * z(7)) / 46 * TAU + T * 0.35 * -S.d, c = Math.cos(g), sn = Math.sin(g), R = (8 + 24 * z(1) * z(1) + 6 * Math.abs(c)) * (0.5 + 0.5 * k), x = X.x + c * (rx + 2 + 22 * z(2)), y = X.y + sn * (ry + 2 + 8 * z(3)), C = NN_T(S.ring[Math.floor(i / 46 * n) % n] || 1); for (const [m, col, ox, oy] of [[1, '#1c0910', 0, 0], [0.72, '#42141a', 0, -1], [0.34, sn < 0.2 ? '#9a3428' : '#6a2020', -c * R * 0.5, -sn * R * 0.2]]) { q.fillStyle = col; const h = R * m; for (let v = -h * 0.5; v < h * 0.5; v += 2) { const w = h * Math.sqrt(Math.max(0, 1 - 4 * v * v / (h * h))); q.fillRect(Math.round(x + ox - w), Math.round(y + oy + v), Math.round(2 * w), 2); } } if (hot > 0.2) chPut(q, x - c * R * 0.8, y - sn * R * 0.45, C[1], 3, 1); }
}

// ---------------------------------------------------------------- they all reach up for him, and he comes down
// (where he is and where the point of the spear is, as he falls)
function nnDive(a, T) { const W = cqWhere(a, T), p = W.at(CQ_SLOT[3].L - 2); return { x: p.x, y: p.y, bx: W.S.x, by: W.at(CQ_SLOT[3].b).y }; }
function nnReach(q, a, S, T, front) {
  const s = T - a.t0, E = NN.end; const cut = clamp((T - nnEnd(a)) / 0.3, 0, 1); if (!nnHas(a, 3) || s < NN.reach || s > E + 0.28 || cut >= 1) return; const X = nnHoleAt(S), L = Object.keys(S.land).filter(w => nnHas(a, w === 's' ? w : +w)).sort((p, r) => S.land[p].T - S.land[r].T), D = s > NN.dive && s < E + 0.02 ? nnDive(a, T) : s >= E ? { x: S.G.x, y: S.G.y, by: S.G.y - 30 } : null, gone = Math.max(cut, clamp((s - E) / 0.28, 0, 1));
  if (front) L.forEach((w, j) => {
    const Z = S.land[w], t1 = NN.reach + 0.07 * j, k = easeOut(clamp((s - t1) / 0.46, 0, 1)); if (k <= 0) return; const C = NN_T(w === 's' ? 's' : +w), h = nnHalf(w === 's' ? 's' : +w), g = Z.an * D2R, up = w === 's' || w === '2' ? 5 : Math.max(8, 2 * h * Math.sin(g) - 8), A = { x: Z.x - (up > 8 ? S.d * Math.cos(g) * 2 * h * 0.8 : 0), y: Z.y - up }, an = (j + 0.5) / L.length * TAU + T * 5 * -S.d, ro = D ? 7 : 22, B = D ? { x: D.x + Math.cos(an) * ro, y: Math.max(X.y - 30, D.y) + 6 + Math.sin(an) * 4 } : { x: X.x + Math.cos(an) * ro, y: X.y + Math.sin(an) * 6 };
    const c1 = { x: A.x + (A.x - B.x) * 0.12, y: lerp(A.y, B.y, 0.55) }, c2 = { x: lerp(A.x, B.x, 0.72), y: lerp(A.y, B.y, 0.82) }, P = []; for (let i = 0; i <= 26; i++) { const f = i / 26, v = 1 - f, wb = 5 * Math.sin(f * 9 - T * 8 + j * 2) * Math.sin(Math.PI * f); P.push({ x: v * v * v * A.x + 3 * v * v * f * c1.x + 3 * v * f * f * c2.x + f * f * f * B.x + wb, y: v * v * v * A.y + 3 * v * v * f * c1.y + 3 * v * f * f * c2.y + f * f * f * B.y }); }
    const wd = (2.6 + 1.6 * clamp((s - NN.dive) / 0.3, 0, 1)) * (1 - gone); nnStroke(q, P, f => wd * (0.7 + 0.75 * Math.pow(Math.max(0, Math.sin(f * 11 - T * 16 + j)), 3)) * Math.min(1, (k - f) * 8 + 0.2) * (D ? 1 - 0.7 * smooth(clamp((f - 0.6) / 0.4, 0, 1)) : 1), C, { to: k, from: 0, core: D ? 0.6 : 1 });
    const r = 6 * (1 - 0.5 * k) * (1 - gone); for (const [m, c] of [[1, C[2]], [0.6, C[1]], [0.25, C[0]]]) { q.fillStyle = c; q.fillRect(Math.round(A.x - r * m), Math.round(A.y - r * m * 0.5), Math.max(1, Math.round(2 * r * m)), Math.max(1, Math.round(r * m))); }
  });
  // behind him, all of them plaited; in front of the point, one blade as long as he is
  if (D && s < E) {
    const n = L.length, top = X.y; if (!front) L.forEach((w, j) => { const C = NN_T(w === 's' ? 's' : +w), P = []; for (let i = 0; i <= 30; i++) { const f = i / 30, y = lerp(D.by, top, f); P.push({ x: lerp(D.x, X.x, f) + Math.sin(y * 0.055 + j / n * TAU + T * 16) * (5 + 17 * Math.pow(f, 0.7)), y }); } if (D.by - top > 8) nnStroke(q, P, f => 3.6 * (1 - 0.5 * f), C, { core: 0 }); });
    const k = smooth(clamp((s - NN.dive - 0.08) / 0.3, 0, 1)), L0 = 70 * k; if (front) for (let y = -18; y < L0; y += 1) { const f = (y + 18) / (L0 + 18), w = 9 * k * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + f * 0.88)), 1.2), X0 = D.x, Y = Math.round(D.y + y - L0 * 0.15); for (let j = 0; j < n; j++) { const C = NN_T(L[j] === 's' ? 's' : +L[j]), m = 1 - j / n; q.fillStyle = C[j % 2 ? 1 : 2]; q.fillRect(Math.round(X0 - w * m), Y, Math.max(1, Math.round(2 * w * m)), 1); } q.fillStyle = '#ffffff'; q.fillRect(Math.round(X0 - w * 0.3), Y, Math.max(1, Math.round(w * 0.6)), 1); }
  }
}

// ---------------------------------------------------------------- the ground answers
// a column of its colour straight up out of the road, wide and then thin, its edges running upward. e.L: the colours, outside in
FX_KINDS.nnPillar = (q, e, u, dt) => {
  if (dt < 0) return; const go = easeOut(clamp(dt / 0.12, 0, 1)), w = e.w * (dt < 0.08 ? 0.5 + 0.7 * dt / 0.08 : 1.2 * Math.pow(1 - clamp((dt - 0.08) / (e.life - 0.08), 0, 1), 2.2)), top = lerp(e.y, -24, go), lo = e.y - Math.pow(clamp((u - 0.5) / 0.5, 0, 1), 2) * 250; if (w < 0.5) return; const n = e.L.length; q.globalAlpha = dt < 0.1 ? 1 : 0.82;
  const pass = []; e.L.forEach((k, i) => { const C = NN_T(k), m = 1 - i / n * 0.72; pass.push([m, C[2], i]); if (n < 2) pass.push([m * 0.5, C[1], i]); }); if (dt < 0.14) pass.push([0.2, '#ffffff', 9]);
  for (const [m, c, i] of pass) { q.fillStyle = c; for (let y = top; y < lo; y += 3) { const f = (e.y - y) / Math.max(1, e.y - top), b = 1 + 1.1 * Math.pow(Math.max(0, 1 - f * 5), 2), h = w * m * b * (1 - 0.3 * f) * (0.86 + 0.14 * Math.sin(y * 0.11 + dt * 34 + i * 1.7)); if (h < 0.5) continue; q.fillRect(Math.round(e.x - h + Math.sin(y * 0.05 + dt * 18 + i) * w * 0.12), Math.round(y), Math.max(1, Math.round(2 * h)), 3); } } q.globalAlpha = 1;
  for (let i = 0; i < (e.n || 6); i++) { const z = j => hash2(i, j, e.seed), s = (dt * (1.4 + z(1)) + z(2)) % 1, x = e.x + (z(3) - 0.5) * 4.6 * e.w * (1 - 0.4 * s), y = lerp(e.y, -10, s), l = 10 + 22 * z(4); if (u > 0.8) continue; const C = NN_T(e.L[i % n]); q.fillStyle = C[1]; q.fillRect(Math.round(x), Math.round(y - l), 1, Math.round(l * (1 - u))); }
};
// one of them home out of the hole: the road jumps up round it in its own colour
FX_KINDS.nnPin = (q, e, u, dt) => {
  const C = e.C, go = easeOut(clamp(dt / 0.26, 0, 1)); if (u < 0.7) { const r = (e.big || 34) * go, th = 3.4 * (1 - u / 0.7); for (const [m, c] of [[1, C[2]], [0.5, C[1]]]) { q.fillStyle = c; for (let g = 0; g < TAU; g += 2.4 / r) q.fillRect(Math.round(e.x + Math.cos(g) * r), Math.round(e.g + Math.sin(g) * r * 0.34 - th * m), 3, Math.max(1, Math.round(2 * th * m))); } }
  for (let i = 0; i < 13; i++) { const z = j => hash2(i, j, e.seed), g = (i + z(1)) / 13 * TAU, c = Math.cos(g), l = (20 + 34 * z(2)) * Math.sin(Math.PI * clamp(u * 1.25, 0, 1)), o = 8 + 20 * go * (0.5 + 0.5 * z(3)), x = e.x + c * o, y = e.g + Math.sin(g) * o * 0.34; for (let m = 0; m < l; m += 1.5) { const f = m / l, h = 2.6 * (1 - f); chPut(q, x + c * m * 0.5 - h / 2, y - m, f < 0.3 && u < 0.4 ? C[0] : f < 0.65 ? C[1] : C[2], Math.max(1, Math.round(h)), 2); } }
};
// after it: what is left of the colours, coming down slowly
FX_KINDS.nnMotes = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const z = j => hash2(i, j, e.seed), t = dt - 0.5 * z(1); if (t < 0) continue; const g = e.y + 46 * (z(2) - 0.5), y = g - 210 * z(3) - 14 + t * (34 + 34 * z(4)); if (y > g || u > 0.6 + 0.4 * z(5)) continue; const C = NN_T(e.L[i % e.L.length]), x = e.x + (z(6) - 0.5) * 2 * e.r + 7 * Math.sin(t * 2 + i); chPut(q, x, y, C[1], z(7) < 0.3 ? 2 : 1, 2); } };

// ---------------------------------------------------------------- its sounds
Object.assign(SOUNDS, {
  // the ring standing up: wind that climbs, and a low note under it getting nearer
  nnStormS(S, t) { S.swish(t, { dur: 1.7, f0: 120, fp: 1500, f1: 2600, q: 0.8, gain: 0.34, peak: 0.94, pan: 0.5 }); S.tone(t, 1.7, { type: 'sawtooth', f0: 49, f1: 98, gain: 0.1, attack: 0.8 }); for (let i = 0; i < 9; i++) S.swish(t + 0.2 + 0.17 * i - 0.005 * i * i, { dur: 0.2, f0: 500 + 90 * i, fp: 1700 + 120 * i, f1: 700, q: 1.2, gain: 0.07 + 0.012 * i, peak: 0.5, pan: i % 2 ? -0.6 : 0.6 }); },
  // up through the cloud
  nnBreak(S, t) { S.thump(t, { f0: 90, f1: 24, dur: 1.2, gain: 0.9 }); S.burst(t, { dur: 0.9, f: 500, f1: 90, type: 'lowpass', gain: 0.6 }); for (const [f, g] of [[220, 0.05], [330, 0.05], [440, 0.04], [660, 0.03]]) S.tone(t + 0.06, 1.8, { type: 'sine', f0: f, f1: f * 1.004, gain: g, attack: 0.5 }); },
  // one of them sending its colour up: a step of the scale each
  nnReachS(S, t, o = {}) { const f = [294, 349, 392, 440, 523, 587, 698, 784, 880][((o && o.n) || 0) % 9]; S.tone(t, 0.9, { type: 'triangle', f0: f, f1: f * 1.003, gain: 0.075, attack: 0.02 }); S.tone(t, 0.6, { type: 'sine', f0: f * 2, f1: f * 2, gain: 0.04, attack: 0.04 }); S.swish(t, { dur: 0.34, f0: 600, fp: 2600, f1: 3800, q: 1.4, gain: 0.1, peak: 0.6, pan: 0 }); },
  nnDiveS(S, t) { S.swish(t, { dur: 0.6, f0: 3600, fp: 2000, f1: 260, q: 1.2, gain: 0.4, peak: 0.85, pan: 0 }); S.tone(t, 0.58, { type: 'sawtooth', f0: 880, f1: 110, gain: 0.07, attack: 0.1 }); },
  nnAnswer(S, t, o = {}) { const f = [587, 784, 440, 880, 698, 523, 392, 349, 294][((o && o.n) || 0) % 9]; S.thump(t, { f0: 110, f1: 36, dur: 0.4, gain: 0.4 }); S.tone(t, 1.3, { type: 'triangle', f0: f, f1: f * 0.998, gain: 0.07, attack: 0.004 }); },
});
