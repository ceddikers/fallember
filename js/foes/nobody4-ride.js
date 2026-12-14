'use strict';
// THE SECRET BOSS, FORM 4: COMING THROUGH (plan 51, section 7). The long sword goes down flat in front of his boots, and he gets on it, with his hands in his pockets.
// Blows: nobody4-moves.js (RIDE). Everything comes from the one line he rides (rdLine: where his boots are); the sword lies along it, so it is the point of it that hits.
{
  const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 1, pl: 1, gl: 0, bo: 1 }, ...o, { adv: 0 }), S = (n, ...o) => { P[n] = A(...o); P[n + 'S'] = A(...o, { ey: 2 }); };
  P.rdLook = A({ tip: 18, rt: 4, cl: 0.2 }); P.rdSet = A({ ff: 12, ffy: 5, fb: -3, rt: -5, tip: 14, cl: 0.3 }); P.rdHop = A({ ff: 10, ffy: 8, fb: -6, fby: 9, rt: 6, tip: 4, cl: 0.7 });
  S('rdOn', { ff: 10, fb: -9, drop: 3, rt: -6, tip: 2, cl: 0.4 }); P.rdBack = A({ ff: 11, fb: -8, drop: 4, rt: -20, hx: -3, tip: 12, cl: 0.2 });
  S('rdLow', { ff: 13, fb: -11, drop: 8, rt: 20, hx: 1, tip: -10, cl: 1.2 }); P.rdCut = A({ ff: 13, fb: -12, drop: 6, rt: 10, hx: 2, tip: -4, ey: 2, cl: 1.5 });
  S('rdTurn', { ff: 10, fb: -10, drop: 7, rt: -24, hx: -4, tip: 8, cl: 1 }); S('rdTuck', { ff: 9, fb: -8, drop: 5, rt: -4, tip: -22, cl: 1.2 }); P.rdAll = A({ ff: 15, fb: -13, drop: 10, rt: 26, hx: 2, tip: -16, ey: 2, cl: 1.7 });
  P.rdStop = A({ ff: 14, fb: -7, drop: 8, rt: -28, hx: -5, tip: 16, ey: 1, cl: 0.9 }); P.rdKw = A({ ff: 4, ffy: 10, fb: -4, rt: 4, tip: 10, cl: 0.3 }); P.rdK = A({ ff: 12, fb: -5, drop: 3, rt: 2, tip: -10, cl: 0.6 });
}
// [t, x, y, up] all the way, and which way he is facing after each turn
function rdLine(a) {
  const N = a.nb; if (N.W) return N.W; const G = RIDE, H = a.actor, d = View.dirOf(H), M = N.M, n = M.length, R = N.R, cx = R.reduce((m, u) => m + u.x, 0) / R.length, my = Math.max(...R.map(u => u.y)), e = N.e, Z = N.Z, K = [[0.84, H.x, H.y, 0], [1.08, H.x - d * 4, H.y, 15], [1.62, H.x - d * 34, H.y, 30], [G.first - 0.46, H.x - d * 42, H.y, 36]], sd = i => (i % 2 ? -d : d), T = [];
  M.forEach((u, i) => { const t = G.first + G.gap * i, s = sd(i); K.push([t, u.x - s * 20, u.y + 1.5, 24], [t + 0.17, u.x + s * 62, u.y, 28]); if (i < n - 1) { const w = M[i + 1]; K.push([t + 0.42, u.x + s * 142, u.y - 6, 50], [t + 0.66, (u.x + w.x) / 2 + s * 168, (u.y + w.y) / 2 - 8, 60], [t + 0.94, w.x + s * 112, w.y - 2, 42]); T.push([t + 0.46, t + 0.86, sd(i + 1)]); } });
  // up, over the top on his head, and down the other side; then along the row, with the point of it in the road
  const Y = R.slice().sort((p, q) => p.y - q.y), y0 = Y[0], y1 = Y[Y.length - 1], s = sd(n - 1), l = M[n - 1], Lp = Math.min(150, s < 0 ? cx - 34 : 606 - cx); K.push([e + 0.36, cx + s * Lp * 0.86, l.y, 48], [e + 0.6, cx + s * Lp, l.y, 100], [e + 0.84, cx + s * Lp * 0.66, lerp(l.y, y0.y, 0.4), 148], [e + 1.08, cx, lerp(l.y, y0.y, 0.8), 160], [e + 1.34, cx - s * Lp * 0.7, y0.y, 130], [e + 1.6, cx - s * Lp * 0.9, y0.y, 72], [Z - 0.17, y0.x - s * 64, y0.y + 1, 30], [Z - 0.05, y0.x - s * 12, y0.y + 1.5, 16], [Z + 0.06, y1.x + s * 12, y1.y + 2, 11], [Z + 0.17, cx + s * Lp * 0.6, my + 2, 8], [Z + 0.36, cx + s * Lp * 0.93, my + 2, 4], [Z + G.skid, cx + s * Lp, my + 2, 3]);
  return (N.W = { K, at: N4.path(K), T, s, d, cx, my, Lp, Y, end: { x: cx + s * Lp, y: my + 2 } });
}
// which way along it (1 the way he always faces), how far round a turn he is (0 .. 1), and how far over he is leaning
function rdWay(a, t) {
  const W = rdLine(a), p = W.at(t), q = W.at(t + 0.016), o = W.at(t - 0.016), dx = q[0] - o[0], dy = (q[1] - o[1]) * 0.4 - (q[2] - o[2]), N = a.nb; let f = W.d, tn = -1; for (const [t0, t1, s] of W.T) { if (t >= (t0 + t1) / 2) f = s; if (t > t0 && t < t1) tn = (t - t0) / (t1 - t0); }
  const v = Math.hypot(dx, dy), loop = N4.U(t, N.e + 0.2, N.e + 0.4) * (1 - N4.U(t, N.Z - 0.12, N.Z)), full = v < 0.2 ? 0 : (f < 0 ? Math.atan2(-dy, -dx) : Math.atan2(dy, dx)) / D2R, sm = v < 0.5 ? 0 : clamp((f < 0 ? Math.atan2(-dy, Math.max(0.8, Math.abs(dx))) * -1 * -1 : Math.atan2(dy, Math.max(0.8, Math.abs(dx)))) / D2R, -30, 30) * Math.min(1, Math.abs(dx) / 3);
  let L = full; if (loop > 0 && t > N.e + 0.84) L = f < 0 ? (full < -20 ? full + 360 : full) : (full > 20 ? full - 360 : full); if (t > N.Z - 0.4) L = L + 360 * (L < -200 ? 1 : L > 200 ? -1 : 0);
  return { p, f, tn, lx: tn < 0 ? 1 : Math.max(0.16, Math.abs(Math.cos(tn * Math.PI))), roll: loop >= 1 ? L : loop > 0 ? lerp(sm, L, loop) : sm, v: v / 0.032 };
}
N4.add('nobRide', {
  way(a, t) {
    const G = RIDE, N = a.nb, H = a.actor, d = View.dirOf(H); if (t < 0.84) return { x: H.x, y: H.y, up: 0 }; const W = rdWay(a, t), r = W.roll * D2R, o = { x: W.p[0] + 24 * Math.sin(r), y: W.p[1], up: W.p[2] - 24 * (1 - Math.cos(r)), roll: W.roll, face: W.f === d ? 1 : -1 };
    const E = N3.end(a, t); if (N3.how(a) === 'end' && E > G.kick) { const k = smooth(N4.U(E, G.home, G.home + 0.96)); o.roll = 0; o.x = lerp(o.x, H.x, k); o.y = lerp(o.y, H.y, k); o.up = lerp(o.up, 0, k) + 4 * 58 * k * (1 - k); if (E > G.home) o.face = 1; } return o;
  },
  blades(a, t, v) {
    const G = RIDE, q = N3.how(a), E = N3.end(a, t), H = a.actor, d = View.dirOf(H); if (t < 0.3) return null; const on = t0 => { const W = rdWay(a, t0), an = (W.f > 0 ? 0 : 180) + W.roll, r = an * D2R, L = 23 * W.lx, n = W.roll * D2R; return { x: W.p[0] - Math.cos(r) * L - Math.sin(n) * 3, y: W.p[1] - W.p[2] - Math.sin(r) * L + Math.cos(n) * 3, a: an, sc: 1.5, lx: W.lx, wk: 0.62, row: W.p[1] + 0.8 }; };
    if (q && q !== 'end') { const o = on(a.lastL - a.t0), k = 1 - N4.U(E, 0.05, 0.75); return k <= 0 ? null : [Object.assign(o, { k, arc: 64, spin: 2 * -1 }), null, null]; }
    if (q === 'end' && E > G.kick) { const o = on(a.lastL - a.t0 + G.kick), k = 1 - N4.U(E, G.kick, G.kick + 0.72); return k <= 0 ? null : [Object.assign(o, { k, arc: 118, spin: 2 }), null, null]; }
    return [Object.assign(on(Math.max(t, 0.84)), { k: N4.U(t, 0.3, 0.72), arc: -6 }), null, null];
  },
  toss(a, T, u) {
    const b = nmLast(a, u, T); if (!b) return null; const s = T - b.nobT, N = a.nb, W = rdLine(a), k = b.def.k; if (nobSafe(b)) return N4.held(s); if (k === 'row') { const i = N.R.indexOf(u); return N4.fly(s, { D: 0.98, x: W.s * (22 + 5 * i), h: 74 + 8 * i, r: W.s * 2, lie: 0.5, dead: N4.out(a, u, T) }); }
    const i = b.i, f = i % 2 ? -W.d : W.d; return N4.fly(s, { D: 0.6, x: f * 17, h: 38, r: f, lie: 0.12, dead: N4.out(a, u, T) });
  },
  cam(a, s, c, E) {
    const N = a.nb, W = rdLine(a), H = a.actor, d = W.d, e = a.lastL - a.t0, p = N4.at(a, Math.min(s, N.Z + 0.3)), cx = W.cx, on = { x: lerp(p.x, cx, 0.5), y: lerp(p.y - p.up - 30, W.my - 42, 0.5), z: 1.42 }, K = [[0.1, 0.5, { x: H.x + d * 8, y: H.y - 34, z: 1.9 }], [1.0, 1.5, { x: p.x + d * 26, y: p.y - p.up - 30, z: 1.62 }], [1.9, 2.4, on]];
    K.push([N.e + 0.2, N.e + 0.6, { x: lerp(p.x, cx, 0.6), y: 188, z: 1.24 }], [N.Z - 0.2, N.Z, { x: cx, y: W.my - 60, z: 1.26 }]); if (N3.how(a) === 'end') K.push([N.Z + 0.5, N.Z + 0.9, { x: lerp(W.end.x, cx, 0.3), y: W.my - 40, z: 1.5 }], [N.Z + 1.35, N.Z + 1.9, c]); return a.done && N3.how(a) !== 'end' ? K.filter(z => z[0] < e).concat([[e + 0.7, e + 1.4, c]]) : K;
  },
  act(a, d, Sp) { const N = a.nb, G = RIDE; Sp('n4Leave', 0.3); Sp('nobCloth', G.on - 0.1); Sp('nobTok', 1.1); for (let i = 0; i < N.M.length; i++) { Sp('rdBy', G.first + G.gap * i - 0.34); if (i < N.M.length - 1) Sp('nobCloth', G.first + G.gap * i + 0.5); } Sp('rdUp', N.e + 0.2); Sp('rdDown', N.Z - 0.55); Fx.kind('rdWake', { a, t0: a.t0 + 1.2, life: 14 }); },
  stop(a, d, Sp) { Sp('nmRing'); Sp('nobLand', 0.4); Sp('n4Back', 0.2); },
  land(a, u, k, hit, d, Sp, e) {
    const W = rdLine(a), N = a.nb; if (k !== 'row') { const f = e.blow.i % 2 ? -d : d; Sp('n4Slice'); N3.shake(k === 'pass2' ? 7 : 5, f, 0.2); if (hit) { Fx.kind('n4Cut', { hitBehind: u, x: u.x + f * 12, y: u.y - 26, a: f > 0 ? 4 : 176, n: 5, L: 84, sd: e.blow.i + 2, t0: e.t, life: 0.42 }); N3.dust(u.x + f * 17, u.y, 5, 0.6); Sp('nobFlat', 0.6); } return; }
    if (!N.f1) { N.f1 = 1; Sp('rdRoad'); N3.shake(11, W.s, 0.45); if (!a.nobBrk) { Fx.kind('rdGouge', { floor: true, a, t0: e.t - 0.16, life: 2.6 }); for (let i = 0; i < 5; i++) Fx.kind('n4Rocks', { x: W.cx + W.s * (i * 34 - 10), y: W.my + 8, n: 2, v: 130 + 22 * i, d: W.s * 0.9, w: 44, sd: 11 + i, big: i % 2, t0: e.t + 0.025 * i, life: 1.1 }); Sp('rdSkid', 0.2); Sp('nobTok', RIDE.kick); Sp('n4Back', RIDE.kick + 0.2); for (let i = 0; i < 4; i++) Fx.dust({ x: W.end.x - W.s * 14 * i, y: W.my + 4, dir: W.s, n: 8, t0: e.t + 0.28 + 0.05 * i }); } }
    if (hit && !a.nobBrk) { Fx.kind('n4Cut', { hitBehind: u, x: u.x, y: u.y - 24, a: W.s > 0 ? -38 : 218, n: 7, L: 96, w: 5, gap: 8, sd: e.blow.i + 9, t0: e.t, life: 0.55 }); N3.dust(u.x + W.s * 24, u.y, 8, 0.98); Sp('nobFlat', 0.98); }
  },
});
Object.assign(FX_KINDS, {
  // the air behind it: the two edges of the sword, left standing for a moment along the line he rode, with the colours between them going round each other
  rdWake(q, e) {
    const a = e.a, t = View.F.act === a ? N3.now(a) : null; if (t == null) { e.life = 0; return; } const N = a.nb, q0 = N3.how(a), tl = a.lastL - a.t0, T = q0 ? Math.min(t, q0 === 'end' ? tl + 0.3 : tl) : t, SP = 0.46, n = 92; if (t - T > SP) return; let px = null;
    for (let i = 0; i <= n; i++) { const s = T - SP * i / n, k = i / n, age = t - s; if (s < 1.25 || age > SP) break; const W = rdWay(a, s); if (W.v < 60) { px = null; continue; } const w = W.roll * D2R, x = W.p[0] - Math.cos(w) * W.f * 20 * W.lx, y = W.p[1] - W.p[2] - Math.sin(w) * W.f * 20 * W.lx + 3, u = age / SP; if (px) { const m = Math.max(1, Math.ceil(Math.max(Math.abs(x - px.x), Math.abs(y - px.y)) / 2)); for (let j = 0; j < m; j++) { const X = lerp(px.x, x, j / m), Y = lerp(px.y, y, j / m), h = (3.6 + 5 * u) * (1 - u * 0.4), br = hash2(Math.floor((X + Y) / 7), 3, 8); if (br < u * 1.15 - 0.15) continue; q.fillStyle = u < 0.3 ? '#ffffff' : '#b8bcd8'; q.fillRect(Math.round(X), Math.round(Y - h), 2, 1); q.fillStyle = u < 0.3 ? '#9aa0ba' : '#4a4c68'; q.fillRect(Math.round(X), Math.round(Y + h), 2, 1); for (let z = 0; z < 2; z++) { q.fillStyle = N4.OIL[z * 2]; q.fillRect(Math.round(X), Math.round(Y + h * 0.7 * Math.sin(s * 26 + z * Math.PI)), 2, 1); } if (u < 0.22) { q.fillStyle = '#12121c'; q.fillRect(Math.round(X), Math.round(Y - h * 0.5), 2, Math.max(1, Math.round(h * (1 - u / 0.22)))); } } } px = { x, y }; }
    // the point of it in the road
    if (t > N.Z - 0.14 && t < N.Z + 0.56 && (!q0 || q0 === 'end')) { const W = rdWay(a, t), s = rdLine(a).s, x = W.p[0] + s * 36, y = W.p[1] + 2; for (let i = 0; i < 26; i++) { const h = k => hash2(i, Math.floor(t * 40), k), L = 10 + 34 * h(1), an = (s > 0 ? 180 : 0) + (s > 0 ? 1 : -1) * (8 + 42 * h(2)); q.fillStyle = h(3) < 0.4 ? '#ffffff' : h(3) < 0.7 ? '#ffe2a6' : N4.oil(i); q.fillRect(Math.round(x + Math.cos(an * D2R) * L), Math.round(y - Math.abs(Math.sin(an * D2R)) * L), 2, 1); } }
  },
  // the line it leaves in the road, right under all of you, with the edges turned up
  rdGouge(q, e, u, dt) {
    // (one torn line in a long bend, through the row of you and along the edge to where he stops, with broken stone each side)
    const W = rdLine(e.a), Y = W.Y, A = Y[0], B = Y[Y.length - 1], q0 = [A.x - W.s * 96, A.y - 2], q1 = [B.x - W.s * 4, B.y - 2], q2 = [W.end.x, W.end.y + 4], al = 1 - smooth(clamp((u - 0.7) / 0.3, 0, 1)), P = [], at = k => [0, 1].map(z => (1 - k) * (1 - k) * q0[z] + 2 * k * (1 - k) * q1[z] + k * k * q2[z]); let l = 0, a = at(0); for (let k = 0.002; k <= 1; k += 0.002) { const b = at(k), n = Math.hypot(b[0] - a[0], b[1] - a[1]); if (n < 1) continue; P.push([b[0], b[1], -(b[1] - a[1]) / n, (b[0] - a[0]) / n, l++]); a = b; }
    const N = Math.round(P.length * easeOut(clamp(dt / 0.42, 0, 1))), R = []; for (let k = 0; k < N; k++) { const [x, y, nx, ny, i] = P[k], z = hash2(i >> 2, 4, 6), z2 = hash2(i >> 3, 9, 2), w = (1.4 + 2.2 * z) * Math.min(1, i / 16) * Math.min(1, (P.length - i) / 40 + 0.15), o = 3.4 * (z2 - 0.5); R.push([x + nx * o, y + ny * o * 0.8, nx, ny, w, z, i]); }
    q.save(); q.globalAlpha = al; q.fillStyle = '#b094c0'; for (const [x, y, nx, ny, w, z] of R) { const a = w + 1.4 + (z > 0.6 ? 1.6 : 0); q.fillRect(Math.round(x + nx * a), Math.round(y + ny * a * 0.8), 2, 1); if (z > 0.3) q.fillRect(Math.round(x - nx * a), Math.round(y - ny * a * 0.8), 2, 1); } q.fillStyle = '#0c0816'; for (const [x, y, nx, ny, w] of R) for (let a = -w; a <= w; a += 0.8) q.fillRect(Math.round(x + nx * a), Math.round(y + ny * a * 0.8), 2, 1);
    if (dt < 1) for (const [x, y, , , w, , i] of R) { const g = (N - i) / 110 + dt * 0.9; if (g < 1 && w > 1.6) { q.fillStyle = g < 0.3 ? '#ffffff' : N4.oil(i / 14 + dt * 8); q.fillRect(Math.round(x), Math.round(y), 1, 1); } } q.restore();
  },
});
FX_FLOOR.add('rdGouge');
Object.assign(SOUNDS, {
  rdBy(S, t) { S.swish(t, { dur: 0.62, f0: 260, fp: 3000, f1: 420, q: 0.9, gain: 0.34, peak: 0.55, pan: -0.1 }); S.tone(t, 0.6, { type: 'sawtooth', f0: 96, f1: 210, gain: 0.04, attack: 0.2 }); },
  rdUp(S, t) { S.swish(t, { dur: 1.0, f0: 300, fp: 1700, f1: 2600, q: 0.8, gain: 0.22, peak: 0.8, pan: -0.2 }); S.tone(t, 1.0, { type: 'triangle', f0: 220, f1: 660, gain: 0.04, attack: 0.3 }); },
  rdDown(S, t) { S.swish(t, { dur: 0.6, f0: 3000, fp: 900, f1: 4200, q: 0.8, gain: 0.34, peak: 0.85 }); S.tone(t, 0.56, { type: 'sawtooth', f0: 420, f1: 70, gain: 0.06, attack: 0.03 }); },
  rdRoad(S, t) { S.burst(t, { dur: 0.06, f: 5200, f1: 1800, q: 1, gain: 0.5 }); S.burst(t, { dur: 0.55, f: 1900, f1: 300, q: 0.8, gain: 0.3 }); S.thump(t, { f0: 150, f1: 30, dur: 0.5, gain: 0.75 }); S.tone(t, 1.2, { type: 'sine', f0: 987, f1: 980, gain: 0.04, attack: 0.002 }); },
  rdSkid(S, t) { S.burst(t, { dur: 0.5, f: 2600, f1: 700, q: 1.3, gain: 0.2 }); S.tone(t, 0.45, { type: 'sawtooth', f0: 1400, f1: 500, gain: 0.02, attack: 0.02 }); },
});
