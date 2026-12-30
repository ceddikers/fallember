'use strict';
// THE STRANGER, THE LAST TIME: part three, the lamp. It's quiet, and nothing in it glows but the lamp. One thin line for a cut, and then all the grass along it comes down, slowly.
// He taps it and it hums, and the grass lies down in a pattern. The Bearer's Cut goes through the picture: the sky, the sea and the hill are all out by a hand's breadth, and then they go back.
// Whoever runs in comes from behind him: their whole go at it is worked out as if he were facing the other way, and drawn in a mirror. Part four: strangerlast4-fx.js
Object.assign(SOUNDS, {
  slzEdge(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.swish(t, { dur: 0.09, f0: 3600 * k, fp: 8200 * k, f1: 5200 * k, q: 2.2, gain: 0.34 * g, peak: 0.7 }); S.burst(t + 0.05, { dur: 0.007, f: 6000, q: 2, gain: 0.34 * g }); S.ring(t + 0.05, { f: 2349 * k, dur: 1.2, gain: 0.05 * g, parts: [1, 2.76, 5.4], attack: 0.001, air: 0.9, vary: 0 }); S.thump(t + 0.05, { f0: 190, f1: 80, dur: 0.08, gain: 0.34 * g }); },
  slzMow(S, t, o = {}) { const g = o.g || 1, L = o.L || 0.6; S.noise(t, L, { filter: 'bandpass', f0: 5600, f1: 2400, q: 0.6, gain: 0.22 * g, attack: 0.02 }); for (let i = 0; i < 14; i++) S.burst(t + L * 0.06 * i, { dur: 0.008, f: 2600 + ((i * 1733) % 3200), q: 4, gain: (0.1 - 0.006 * i) * g }); },
  slzStop(S, t, o = {}) { const g = o.g || 1; S.burst(t, { dur: 0.02, f: 760, q: 1.4, gain: 0.3 * g }); S.ring(t + 0.02, { f: 392, dur: 1.1, gain: 0.08 * g, parts: [1, 2.0, 3.01], attack: 0.01, air: 0.9, vary: 0 }); },
  slzSlip(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.5, { filter: 'bandpass', f0: 1900, f1: 700, q: 0.7, gain: 0.3 * g, attack: 0.03 }); },
  slzTear(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 74, f1: 24, dur: 1.1, gain: 1.2 * g }); S.noise(t + 0.02, 1.5, { filter: 'bandpass', f0: 260, f1: 1000, q: 0.5, gain: 0.5 * g, attack: 0.05 }); S.swish(t, { dur: 0.5, f0: 6400, fp: 7200, f1: 700, q: 0.9, gain: 0.5 * g, peak: 0.1 }); S.ring(t + 0.03, { f: 1174.7, dur: 2.8, gain: 0.1 * g, parts: [1, 1.5, 2.0, 3.0], attack: 0.02, air: 1, vary: 0 }); },
  slzShut(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 96, f1: 44, dur: 0.3, gain: 0.8 * g }); S.burst(t, { dur: 0.014, f: 1300, q: 3, gain: 0.26 * g }); },
});
const SLZ_ST = ['#1c2c58', '#6c8cc0', '#b8d4f0', '#f0f8ff', '#ffffff'], SLZ_BLD = [['#14304a', '#2c5c5e', '#6c9868'], ['#2c5c58', '#7ca068', '#f4e494'], ['#6c9868', '#d8cc78', '#fff8d0']];
// ---------------------------------------------------------------- one clean line. P: [[x, y], ...]. All of it's there at once, and then it goes from where it began
function slzCutLn(q, P, s, L, w = 2, sd = 3) {
  const n = P.length - 1, go = clamp((s - 0.06) / Math.max(0.01, L - 0.06), 0, 1), up = clamp(s / 0.03, 0, 1); for (let i = 0; i < n; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[i + 1], dx = x1 - x0, dy = y1 - y0, m = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))), st = Math.abs(dy) > Math.abs(dx); for (let j = 0; j < m; j++) {
      const z = (i + j / m) / n; if (z > up || z < go * 1.2 - 0.2 * hash2(i * 9 + (j >> 1), 3, sd)) continue; const W = w * Math.pow(Math.sin(Math.PI * clamp(0.05 + 0.92 * z, 0, 1)), 0.7) * (1 - 0.6 * go), x = Math.round(x0 + dx * j / m), y = Math.round(y0 + dy * j / m), b = Math.max(1, Math.round(W)), a = st ? 1 : 0; if (W < 0.25) continue;
      if (W > 0.9) { q.fillStyle = SLZ_ST[1]; q.fillRect(x + a * b, y + (1 - a) * b, 1, 1); } q.fillStyle = W > 1.5 ? SLZ_ST[4] : W > 0.8 ? SLZ_ST[3] : SLZ_ST[2]; q.fillRect(x, y, a ? b : 1, a ? 1 : b); if (W > 2.2) { q.fillStyle = SLZ_ST[2]; q.fillRect(x - a, y - (1 - a), 1, 1); }
    }
  }
}
// the way each cut goes round him, standing at x, y: from behind him or over his head to where it lands, and on
const SLZ_WAY = {
  c1: (x, y) => [-118, 26, -4, -58, 92, 88], c2: () => [152, -34, -6, -46, 90, 56], c3: () => [204, -6, -4, -50, 95, 15], cb: () => [6, 188, 0, -48, 92, 18], br: () => [-156, 32, -8, -54, 104, 98],
};
const slzWay = (j, x, y) => { const [a0, a1, cx, cy, rx, ry] = SLZ_WAY[j](x, y), P = []; for (let i = 0; i <= 18; i++) { const a = lerp(a0, a1, i / 18) * D2R; P.push([x + cx - Math.cos(a) * rx, y + cy + Math.sin(a) * ry]); } return P; };
// what it goes on through, past whoever it's landed on
const SLZ_ON = { c1: h => [h.x + 34, h.y - 56, h.x - 176, h.y + 6], c2: h => [h.x + 40, h.y - 12, h.x - 170, h.y - 92], c3: h => [h.x + 46, h.y - 42, h.x - 210, h.y - 42], cb: h => [h.x - 46, h.y - 42, h.x + 200, h.y - 38], br: h => [h.x + 60, h.y - 92, h.x - 120, h.y + 10] };
// ---------------------------------------------------------------- the tops of the grass, all along it, a moment later. They go up against the light, and they come down slowly
const SLZ_TOPS = [['#2c5c58', '#9cb468', '#fff4b8'], ['#6c9868', '#fce89c', '#ffffff'], ['#a88c48', '#ffe89c', '#fffbe4']];
function slzMow(x0, x1, y, t0, n, o = {}) {
  const L = o.L || 1.9, N = Math.abs(x1 - x0), D = N / (o.v || 1500), sd = 9100 + (o.sd || 0), Z = Math.sign(x1 - x0) || 1, W = o.w || 7; sfkStand(t0, L + D, o.d == null ? -2.4e4 : o.d, (q, s) => {
    // what's left standing: a furrow that wanders, dark, with short pale stalks in it here and there
    for (let i = 0; i < N; i++) {
      const u = i / N, a = s - u * D; if (a < 0) continue; const X = Math.round(x0 + Z * i), go = clamp((a - 0.8) / 0.9, 0, 1), e = W * Math.pow(Math.sin(Math.PI * clamp(0.02 + 0.96 * u, 0, 1)), 0.6) * (0.35 + 0.9 * flbNoise(X / 11, 3, sd)), Y = y + (o.sl || 0) * i + 7 * (flbNoise(X / 34, 1, sd) - 0.5) + 3 * (flbNoise(X / 8, 2, sd) - 0.5), m = Math.round(e / 2);
      if (a < 0.07) { q.fillStyle = '#ffffff'; q.fillRect(X, Math.round(Y), 1, 1); continue; }
      for (let j = -m; j <= m; j++) { const h = hash2(X, Math.round(Y) + j, sd); if (h < go * 1.05 || h > 0.86 - 0.5 * Math.abs(j) / (m + 1)) continue; q.fillStyle = j < 0 ? '#0a1830' : '#102640'; q.fillRect(X, Math.round(Y + j), 1, 1); }
      const h = hash2(i, 41, sd); if (h > 0.3 && h > go) { const n = 1 + Math.round(2.4 * hash2(i, 42, sd)), yy = Math.round(Y + (hash2(i, 43, sd) - 0.4) * e); q.fillStyle = '#5e8a60'; q.fillRect(X, yy, 1, n); if (h > 0.62) { q.fillStyle = h > 0.86 ? '#fcec9c' : '#cfc674'; q.fillRect(X, yy, 1, 1); } }
    } });
  sfkStand(t0, L + D, y + 9, (q, s) => {
    for (let i = 0; i < n; i++) {
      const h = k => hash2(i, k, sd), u = h(1), a = s - u * D - 0.03 * h(9), l = L * (0.6 + 0.4 * h(2)); if (a < 0 || a > l) continue; const T = 0.27, e = T * (1 - Math.exp(-a / T)), vy = -(o.up || 300) * (0.3 + 1.0 * h(3) * h(12)), X = x0 + (x1 - x0) * u + Z * (40 + 170 * h(4)) * e + 6 * Math.sin(a * 4.4 + h(5) * 6), Y = y - 5 - 6 * h(8) + vy * e + (30 + 30 * h(7)) * (a - e); if (Y > y + 5) continue;
      const A = h(6) * 3.1 + a * (2.4 + 5 * h(7)) * (h(8) > 0.5 ? 1 : -1), m = 6 + 8 * h(10), C = SLZ_TOPS[h(11) > 0.6 ? 2 : h(11) > 0.22 ? 1 : 0], c = Math.cos(A), z = Math.sin(A), go = clamp((a / l - 0.75) * 4, 0, 1); for (let j = 0; j < m; j++) { if (hash2(i, j, 5) < go) continue; const b = 1.6 * Math.pow(j / m - 0.5, 2) * 4; q.fillStyle = C[j < m * 0.24 ? 0 : j < m * 0.6 ? 1 : 2]; q.fillRect(Math.round(X + c * (j - m / 2) - z * b), Math.round(Y + z * (j - m / 2) + c * b), 1, j > m * 0.5 && h(13) > 0.4 ? 2 : 1); }
    }
  });
}
// where he's walked, it's lying down to both sides
function slzLane(V, a, L) { const u = a.actor; sfkStand(a.t0, L, -2.6e4, (q, s, t) => { const v = V.of(u); if (!v || Math.abs(v.x - u.x) < 12 || a.done && t > a.lastL + 1.2) return; const Z = Math.sign(u.x - v.x), N = Math.abs(u.x - v.x); for (let i = 4; i < N; i += 2) { const X = v.x + Z * i, h = k => hash2(Math.round(X) >> 1, k, 9131), k = i / 190; if (h(1) < k * 0.9) continue; const y0 = lerp(v.y, u.y, i / N); for (const f of [-1, 1]) { const m = 7 + 6 * h(f + 4), C = SLZ_BLD[h(f + 6) > 0.7 ? 2 : 1]; for (let j = 0; j < m; j++) { const e = j / m; q.fillStyle = C[e < 0.35 ? 0 : e < 0.75 ? 1 : 2]; q.fillRect(Math.round(X + Z * j * 0.55), Math.round(y0 + f * (3 + 3 * h(f + 8) + j * 0.62) - (f > 0 ? 0 : 1)), 1, 1); } } } }); }
// ---------------------------------------------------------------- it hums. The grass goes over in lines, the way sand does on a drum, and at the second note the lines are somewhere else
function slzChladni(x, y, t0, n1, n2, end) {
  // f: how far that bit of ground is from the nearest line, in pixels (what it is, over how steep it is)
  const M1 = [1.5, 3.5], M2 = [2.5, 5.5], K = 88, map = M => { const w = 640, h = 190, A = new Float32Array(w * h), F = (X, Y) => Math.cos(M[0] * X) * Math.cos(M[1] * Y) - Math.cos(M[1] * X) * Math.cos(M[0] * Y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = (i - x) / K, Y = (j + 186 - y) * 2.3 / K, v = F(X, Y), e = 0.004, gx = (F(X + e, Y) - v) / e / K, gy = (F(X, Y + e) - v) / e / K * 2.3; A[j * w + i] = v / Math.max(0.0045, Math.hypot(gx, gy)); } return A; }, A1 = map(M1), A2 = map(M2);
  sfkStand(t0, end + 0.7, -2.7e4, (q, s) => {
    const a = clamp((s - n1) / 0.12, 0, 1), b = clamp((s - n2) / 0.12, 0, 1), go = clamp((s - end) / 0.7, 0, 1); if (a <= 0) return; const z = b > 0 ? s - n2 : s - n1, tr = 1.5 * Math.sin(s * 74) * Math.exp(-z * 3), r = 30 + z * 640; hesBuf(q, 0, 186, 640, 190, put => {
      for (let j = 0; j < 190; j++) for (let i = 0; i < 640; i++) {
        const Y = 186 + j; if (Y < duneHill(i) + 5) continue; const d = Math.hypot(i - x, (Y - y) * 2.3), n = hash2(i, Y, 9141); if (b <= 0 && d > r) continue; const two = b > 0 && d < r, far = clamp((d - 250) / 260, 0, 1), f = (two ? A2 : A1)[j * 640 + i] + tr, e = Math.abs(f), fr = r - d; if (n < go * 1.05 + far * 0.8) continue;
        // it goes out from him, and every blade jumps as it gets there
        if (fr < 9 && fr >= 0 && n > 0.62) { put(i, Y, PK(n > 0.86 ? '#fffbe0' : '#cfc674')); continue; }
        // a line's a place where it's all lying the one way: combed, a shade of its own on the far side
        const cb = hash2(Math.round((i + Y * 1.7) / 5), Math.round((Y * 1.2 - i * 0.55) / 1.5), 9143), w = 2.5 + 1.6 * cb; if (e < w) put(i, Y, PK(e < 0.9 && cb > 0.42 ? '#fcec9c' : cb > 0.56 ? '#cfc674' : cb > 0.24 ? '#93ab66' : '#5e8a60')); else if (f > 0 && f < w + 3.4) { if (n > 0.3) put(i, Y, PK(f < w + 1.6 ? '#0a1830' : '#102640'), 210); } else if (f < 0 && e < w + 2.2 && n > 0.5) put(i, Y, PK('#3a6c5c'));
      }
    }); });
  // and what's lying on it hops
  sfkStand(t0, end, -2.65e4, (q, s) => { const z = s < n2 ? s - n1 : s - n2; if (z < 0) return; for (let i = 0; i < 110; i++) { const h = k => hash2(i, k, 9147), X = x + (h(1) - 0.62) * 520, Y = y + (h(2) - 0.45) * 160, d = Math.hypot(X - x, (Y - y) * 2.3), w = z - d / 760; if (w < 0 || Y < duneHill(X) + 8) continue; const H = 11 * Math.exp(-w * 3.4) * Math.abs(Math.sin(w * (17 + 8 * h(3)))); q.fillStyle = h(4) > 0.5 ? '#fff8d0' : '#d8cc78'; q.fillRect(Math.round(X), Math.round(Y - H), 1, H > 4 ? 2 : 1); } });
}
// ---------------------------------------------------------------- THE BEARER'S CUT. All of it's cut: the sky, the sea and the hill
function slzCutAll(x, y, T, o = {}) {
  const A = o.a == null ? -43 : o.a, D = o.d || 22; a6Pic(T - 0.005, 1.7, 'back', (C, s) => { const k = easeOut(clamp(s / 0.12, 0, 1)) * (1 - smooth(clamp((s - 1.02) / 0.42, 0, 1))); a6Slide(C, { x, y, a: A }, { side: -1, d: -D * k, n: 3.6 * k, gap: h => { h.fillStyle = '#2c2c5c'; h.fillRect(-LPAD, -LPAD, AW + 2 * LPAD, AH + 2 * LPAD); const c = Math.cos(A * D2R), z = Math.sin(A * D2R); for (let j = -720; j < 720; j++) { const m = 3.6 * k * (0.4 + 0.6 * flbNoise(j / 23, 4, 9153)) * clamp(1.15 - Math.abs(j) / 520, 0.25, 1), X = x + c * j, Y = y + z * j; h.fillStyle = m > 1.5 ? '#ffe9a8' : '#e0b484'; h.fillRect(Math.round(X), Math.round(Y - m), 1, Math.max(1, Math.round(m))); } } }); if (k > 0.05) { const g = C.g, c = Math.cos(A * D2R), z = Math.sin(A * D2R); for (let j = -720; j < 720; j++) { const X = x + c * j, Y = y + z * j; g.fillStyle = hash2(j >> 1, 5, 9155) > 0.2 ? '#fffbe4' : '#ffd890'; g.fillRect(Math.round(X), Math.round(Y), 1, 1); } } });
  a6Pic(T - 0.005, 0.3, 'all', (C, s) => { const g = C.g, u = s / 0.3, c = Math.cos(A * D2R), z = Math.sin(A * D2R); for (let j = -720; j < 720; j++) { if (hash2(j >> 2, 3, 9151) < u * u * 1.1) continue; const X = Math.round(x + c * j), Y = Math.round(y + z * j); g.fillStyle = '#ffffff'; g.fillRect(X, Y, 1, u < 0.3 ? 2 : 1); } });
}
// ---------------------------------------------------------------- what he does in part three
const slz3Cl = (h, b) => (b.def.slzJ === 'cb' ? -1 : 1);
function slz3Play(V, a, t, due, dir, X) {
  const { av, u, T0, play, shake, light, at } = X, J = a.sf.kd, F = V.F, B = a.blows, big = J.m === 'bear'; if (J.m === 'top' || J.m === 'over') return typeof slz4His === 'function' ? slz4His(V, a, t, X) : true; if (!J.J || !SLZ_WAY[J.J[0]]) return false; slzOnce(a, 'lane', () => slzLane(V, a, 4.4));
  if (J.T[0] > 0.6) at('g~h', T0 + Math.max(0.05, J.T[0] - 0.5), () => sfkHush(F, T0 + J.T[0] - 0.5, T0 + J.T[0] + (big ? 0.9 : 0.12), big ? 0.04 : 0.3)); if (J.T[0] > 0.8 && J.m !== 'hum') for (let i = 0; i < 3; i++) at('g~s' + i, T0 + 0.12 + i * (J.T[0] - 0.4) / 3, () => play('step', T0 + 0.12 + i * (J.T[0] - 0.4) / 3, { g: 0.6 }));
  B.forEach((b, i) => {
    const j = b.def.slzJ, g = b.tgt || a.target; if (!j || !g) return; const S = { x: g.x + (SLZ_C[j] || 94) * (j === 'cb' ? 1 : 1), y: g.y }, Z = j === 'cb' ? -1 : 1;
    X.pre(i, 0.05, 'ln', q => { const T = q.L - 0.05, P = slzWay(j, S.x, S.y), O = SLZ_ON[j](g); play('slzEdge', T, { k: { c1: 1, c2: 1.12, c3: 0.94, cb: 1.06, br: 0.7 }[j], g: j === 'br' ? 1.5 : 1 }); sfkStand(T, 0.42, g.y + 4, (c, s) => slzCutLn(c, P, s, 0.42, j === 'br' ? 4.4 : 2.8, i + 3)); sfkStand(q.L - 0.01, j === 'br' ? 0.6 : 0.34, g.y - 1, (c, s) => slzCutLn(c, [[O[0], O[1]], [O[2], O[3]]], s, j === 'br' ? 0.6 : 0.34, j === 'br' ? 3.4 : 2.2, i + 7)); });
    X.hit(i, (q, x, y, out) => {
      const h = q.tgt || a.target; shake(t, j === 'br' ? 10 : 4, j === 'br' ? 0.3 : 0.14); play('slzMow', t + 0.05, { g: j === 'br' ? 1.6 : 1, L: j === 'br' ? 1.2 : 0.6 });
      // and the grass
      const y1 = j === 'c3' || j === 'cb' ? h.y - 17 : j === 'c2' ? h.y - 5 : h.y + 8, x0 = h.x + Z * 30, x1 = h.x - Z * (j === 'br' ? 300 : 190); slzMow(x0, clamp(x1, 8, 632), y1, t + 0.03, j === 'br' ? 210 : 110, { sd: i * 13 + 1, up: j === 'c2' ? 440 : j === 'br' ? 480 : 320, L: j === 'br' ? 2.4 : 1.8, w: j === 'br' ? 13 : 7 }); slzGust(t, 0.7, j === 'br' ? 3.4 : 2, h.x, h.x - Z * 420, 70);
      if (!out) sfkStand(t - 0.01, 0.12, h.y + 5, (c, s) => { const u2 = s / 0.12, A = { c1: 24, c2: -24, c3: 0, cb: 2, br: -43 }[j] * D2R, L = (j === 'br' ? 60 : 34) * (1 - u2 * u2); for (let m = -L; m < L; m++) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(x - Z * Math.cos(A) * m), Math.round(y - Math.sin(A) * m * (j === 'br' ? -1 : -1)), 1, Math.abs(m) < L * 0.4 ? 2 : 1); } });
      if (j === 'br') { slzCutAll(x, y, t); play('slzTear', t, { g: 1 }); play('slzShut', t + 1.32); a.slzSh = t + 1.26; slzMow(h.x + 40, h.x + 170, h.y + 8, t + 0.03, 50, { sd: 77, up: 340, w: 9 }); }
    });
  });
  // (the cut closes again. His turn may be over by then, so its sound is set off with the blow)
  if (a.slzSh) at('g~sh', a.slzSh, T => shake(T, 3, 0.2));
  if (J.m === 'care') { const c = T0 + J.c, g = J.g; at('g~sl', c - 0.36, () => { play('slzSlip', c - 0.36); a6Toss(g.x + 8, g.y + 3, c - 0.34, 26, SLZ_T, { a: 168, fan: 40, sp: 70, g: 120, life: 0.8, w: 18, seed: 3, y: g.y + 4 }); }); at('g~tk', c + 0.02, () => { play('slzKnock', c + 0.02, { g: 0.5 }); slzTalk(V, u, 'Mind your feet.', c + 0.02, 0.95); });
    sfkHush(F, c - 0.1, T0 + J.T[0] + 0.1, 0.15); }
  if (J.m === 'hum') { const L = J.T[3]; at('g~n', T0 + J.n1, () => { play('slzTap', T0 + J.n1, { gap: J.n2 - J.n1, g: 1.8 }); sfkHush(F, T0 + J.n1 - 0.1, T0 + J.T[0] - 0.1, 0.05); }); slzOnce(a, 'chl', () => slzChladni(u.x - 14, u.y, T0, J.n1, J.n2, J.T[1] + 0.1)); void L;
    [J.n1, J.n2].forEach((n, i) => at('g~l' + i, T0 + n, () => { const p = slzHand(av, true); light(p.x, p.y - 5, 150 + 60 * i, T0 + n, 0.36, 0.9, [255, 214, 140]); V.lights[V.lights.length - 1].in = 0.12; slzGust(T0 + n, 1.1, i ? -2.4 : 2.4, u.x, u.x - 520, 60); slzGust(T0 + n, 1.1, i ? -2.4 : 2.4, u.x, u.x + 420, 60); })); }
  return true;
}
const SLZ3_CM = { cut: 1, turn: 1, walk: 1, care: 1, hum: 1, bear: 1 };
function slz3Cam(V, a, t, c) {
  const J = a.sf.kd, v = V.of(a.actor), s = t - a.t0, R = sfkRow(V.F); if (J.m === 'top' || J.m === 'over') return null; if (!SLZ3_CM[J.m]) return undefined;          // (only his sword's: this used to catch every move he has, and the oar's own cameras never ran)
  if (J.m === 'bear') { const w = s > J.T[0] - 0.04; return sfkFrame(V, a, t, c, w ? 60 : J.g.x - 70, w ? 600 : v.x + 90, { z: w ? 1.12 : 1.7, up: w ? 92 : 56, ease: w ? 11 : 4, min: 1, stay: 1.0, y: w ? 268 : J.g.y }); }
  if (J.m === 'care') { const n = s > J.c - 0.3 && s < J.T[0] - 0.24; return sfkFrame(V, a, t, c, n ? J.g.x - 60 : J.g.x - 110, n ? v.x + 60 : v.x + 80, { z: n ? 2.3 : 1.7, up: 44, ease: 5, y: J.g.y, stay: 0.5 }); }
  if (J.m === 'hum') { const n = s < J.n2 + 0.3; return sfkFrame(V, a, t, c, n ? v.x - 250 : R.x0 - 60, n ? v.x + 110 : Math.max(R.x1 + 150, v.x + 60), { z: n ? 1.5 : 1.46, up: n ? 40 : 50, ease: 4, stay: 0.4 }); }
  return sfkFrame(V, a, t, c, Math.min(R.x0 - 40, v.x - 150), Math.max(v.x + 84, J.m === 'turn' && s > J.T[0] + 0.2 ? R.x1 + 60 : 0), { z: 1.72, up: 48, ease: 4.4, stay: 0.5 });
}
// ---------------------------------------------------------------- somebody runs in, and it's from behind him
const SLZ_BK = { off: 700, x: 122, run: 0.64, go: { inDuelist: 0.34, inArcher: 0.4, inMage: 0.24, inHealer: 0.38 } }, slzBack = a => !!(a && a.comeIn && a.target && slzIs(a.target) && View.F && View.F.slzP === 3 && a.blows.length);
// (comein-fx.js loads after this, so it's put in the first time his fight starts)
function slzBackOn() { if (slzBackOn.on || typeof CiFx === 'undefined') return; slzBackOn.on = true;
  // as if he were looking the other way: they've got a place of their own behind him to come back to
  const at0 = CiFx.at, home = a => { const e = a.target, r = Math.min(596, e.x + SLZ_BK.x); return 2 * e.x - r; }, un = (a, T) => { const u = a.actor, x = u.x; u.x = home(a); try { return at0.call(CiFx, a, T); } finally { u.x = x; } };
  CiFx.at = function (a, T) { return slzBack(a) ? un(a, T) : at0.apply(this, arguments); };
  const pt0 = CiFx.path; CiFx.path = function (v, t) {
    const a = this.actOf(v); if (!slzBack(a)) return pt0.apply(this, arguments); const e = a.target, T = View.dispTime(a, t) - a.t0, B = a.blows[a.blows.length - 1].L - a.t0, R0 = B + SLZ_BK.go[a.id], h = a.actor, M = P => { let x = 2 * e.x - P.x; if (x > 652) x = 652 + (x - 652) * 0.12; return Object.assign({}, P, { x, flip: P.flip !== true }); }; v.ciWait = 0;
    if (T <= R0) return M(un(a, T)); const P = M(un(a, R0)), k = clamp((T - R0) / SLZ_BK.run, 0, 1), z = smooth(k), far = P.y > e.y - 2 ? 1 : -1; return { x: lerp(P.x, h.x, z), y: lerp(P.y, h.y, z) + far * 24 * Math.sin(Math.PI * Math.min(1, k * 1.1)), up: (P.up || 0) * (1 - k), run: Math.min(1, k * 9, (1 - k) * 7), flip: k < 0.96 };
  };
  // everything they set off is worked out in front of him and drawn behind him
  const V2 = (V, a) => ({ of: q => { const v = V.of(q); return v && q === a.actor ? Object.assign(Object.create(v), { x: 2 * a.target.x - v.x, flip: false }) : v; }, contactAt: b => V.contactAt(b), bladeAt: v => { const r = V.of(a.actor), b = V.bladeAt(r); return { x: v.x + Math.abs(b.x - r.x), y: b.y }; }, dirOf: q => V.dirOf(q), get F() { return V.F; } });
  const add0 = Fx.add; Fx.add = function (o) { const F = View.F, a = F && F.act; if (a && slzBack(a) && o.slzM === undefined && F.t < a.blows[a.blows.length - 1].L + 0.6) { o.slzM = Math.round(a.target.x); if (o.V && o.a === a) o.V = V2(View, a); } return add0.call(this, o); };
  const dr0 = Fx.drawOne; Fx.drawOne = function (q, e, t) { if (e.slzM == null) return dr0.apply(this, arguments); q.save(); q.translate(2 * e.slzM, 0); q.scale(-1, 1); try { dr0.apply(this, arguments); } finally { q.restore(); } };
  const up0 = View.update; View.update = function (t) { const r = up0.apply(this, arguments), a = this.F && this.F.act; if (a && slzBack(a)) for (const l of this.lights) if (!l.slzM && l.t0 >= a.t0 && l.x < a.target.x - 2) { l.slzM = true; l.x = 2 * a.target.x - l.x; } return r; }; for (const k in up0) View.update[k] = up0[k];
  const cm0 = slzCamOf; slzCamOf = function (V, t) { const a = V.F && V.F.act; if (a && slzBack(a)) { const L = a.blows[a.blows.length - 1].L, s = t - a.t0, B = L - a.t0; return s > B + 0.9 ? null : slzKeyCam([[0, 470, 236, 1.36], [B - 0.2, 480, 234, 1.5], [B + 0.05, 476, 236, 1.7, 'out'], [B + 0.4, 450, 236, 1.5], [B + 0.9, 380, 236, 1.4]], s); } return cm0.apply(this, arguments); };
}
if (typeof View !== 'undefined') { const rs0 = View.reset; View.reset = function (F) { if (F && F.units && F.units.some(slzIs)) slzBackOn(); return rs0.apply(this, arguments); }; for (const k in rs0) View.reset[k] = rs0[k]; }
// ---------------------------------------------------------------- it stopped, by itself. And which way he's holding it
{
  const on0 = View.on; View.on = function (e) {
    const F = this.F; if (e.type === 'slzNo') { const v = this.of(e.unit); if (v) { this.num(e.unit, null, 6, 'Stopped', 'word', e.t); Sfx.play('slzStop', 0); const p = slzHand(v, true); this.lights.push({ x: p.x, y: p.y - 5, r: 90, col: [255, 214, 140], a: 0.36, t0: e.t, life: 0.7 }); } return; }
    if (e.type === 'slzTurnL') { Sfx.play('slzKnock', 0, { g: 0.6 }); return; } if (e.type === 'slzPart') { if (e.n === 3) Sfx.play('slzTap', 0.2, { g: 1 }); return; } void F; return on0.apply(this, arguments);
  }; for (const k in on0) View.on[k] = on0[k];
}
