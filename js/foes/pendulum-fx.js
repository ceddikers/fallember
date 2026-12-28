'use strict';
// THE PENDULUM (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its effects and sounds. Names of its own start with pnd.
//
// WHERE THE BLADE GOES IT LEAVES A TRENCH, through whatever's there: sky, sea, boats, your own deck. It's black inside, it's hot along the edge while it's new, the sea runs down the walls of it, and about half a second
// later it falls shut. It's painted a pixel at a time from the same swing the body hangs on (pndTau: when the blade went past), so it's always exactly where the blade has been.
const PND_ICE = ['#1c3460', '#3c6494', '#80a8cc', '#d0e4f4', '#ffffff'], PND_STK = ['#0c1228', '#34406c', '#8c9cc8', '#e8f0ff', '#ffffff'], PND_WD = ['#1c1018', '#3c2a2c', '#6c4c3c', '#a47c54', '#e8c490'], PND_GDT = ['#6c4418', '#c08c58', '#ffd890', '#fff4d0', '#ffffff'];
Object.assign(SOUNDS, {
  // something as wide as a table, going past. k: how fast
  pndPass(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.swish(t, { dur: 0.42 / k, f0: 90 * k, fp: 760 * k, f1: 150, q: 0.9, gain: 0.62 * g, peak: 0.55 }); S.swish(t + 0.06 / k, { dur: 0.26 / k, f0: 420 * k, fp: 2600 * k, f1: 700, q: 1.6, gain: 0.2 * g, peak: 0.5 }); S.tone(t, 0.4 / k, { type: 'triangle', f0: 62 * k, f1: 118 * k, gain: 0.12 * g, attack: 0.12 }); },
  // the place it went, coming open
  pndOpen(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.burst(t, { dur: 0.05, f: 1500 * k, q: 0.8, gain: 0.34 * g }); S.swish(t, { dur: 0.24, f0: 3200 * k, fp: 1300 * k, f1: 320, q: 1.1, gain: 0.3 * g, peak: 0.2 }); S.noise(t + 0.02, 0.3, { filter: 'highpass', f0: 2600, gain: 0.06 * g }); },
  // and falling shut: a lot of water, and the thump under it
  pndShut(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.thump(t, { f0: 130 * k, f1: 38, dur: 0.26, gain: 0.66 * g }); S.burst(t, { dur: 0.16, f: 480 * k, q: 0.6, gain: 0.5 * g }); S.swish(t + 0.02, { dur: 0.5, f0: 1500, fp: 900, f1: 260, q: 0.6, gain: 0.26 * g, peak: 0.1 }); },
  // its hand shuts on nothing, and the nothing gives a bit
  pndGrip(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.burst(t, { dur: 0.01, f: 2300 * k, q: 3, gain: 0.4 * g }); S.ring(t, { f: 392 * k, dur: 0.5, gain: 0.09 * g, parts: [1, 2.02, 3.4, 5.2] }); S.thump(t, { f0: 170 * k, f1: 80, dur: 0.07, gain: 0.3 * g }); },
  pndLet(S, t, o = {}) { const g = o.g || 1; S.ring(t, { f: 587, dur: 0.28, gain: 0.06 * g, parts: [1, 2.02, 3.4] }); S.tone(t, 0.3, { type: 'sine', f0: 520, f1: 210, gain: 0.07 * g, attack: 0.01 }); },
  // iron, that stops being stopped by you
  pndClang(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.burst(t, { dur: 0.02, f: 900 * k, q: 1.4, gain: 0.6 * g }); S.ring(t, { f: 233 * k, dur: 1.1, gain: 0.14 * g, parts: [1, 1.48, 2.31, 3.9, 5.7] }); S.thump(t, { f0: 110 * k, f1: 48, dur: 0.18, gain: 0.5 * g }); },
  // round the ring, faster and faster
  pndRun(S, t, o = {}) { const L = o.L || 1; S.swish(t, { dur: L, f0: 200, fp: 3600, f1: 3800, q: 1.8, gain: 0.34, peak: 0.97 }); S.tone(t, L, { type: 'sawtooth', f0: 48, f1: 230, gain: 0.05, attack: L * 0.6 }); },
});
// whatever f puts on the stage, all in one layer, y deep. (Every a6Toss is a layer by itself, and forty of those at once is slow)
const pndAll = (y, f) => { const P = View.props = View.props || [], n = P.length; f(); const L = P.splice(n); if (L.length) P.push({ F: View.F, t0: Math.min(...L.map(e => e.t0)), t1: Math.max(...L.map(e => e.t1)), y: () => y, draw: (q, t) => { for (const e of L) if (t >= e.t0 && t < e.t1) e.draw(q, t); } }); };
// ---------------------------------------------------------------- what there is at a place: 0 sky, 1 water, 2 boards
function pndMat() {
  const id = String(Stage.field || ''), fl = /^fleet/.test(id) && typeof FLEET !== 'undefined', hz = fl ? FLEET.hz : /^six/.test(id) && typeof SIXO !== 'undefined' ? SIXO.hz : 168, sea = fl || /^six|sea|crossing|wave|fleet|ice/.test(id), E = []; for (let y = -10; y < AH + 12; y++) E.push(fl ? (y > FLEET.base ? FLEET.edge(y) : -99) : sea ? -99 : 9999);
  return (x, y) => (y <= hz ? 0 : x < E[clamp(Math.round(y) + 10, 0, E.length - 1)] ? 2 : 1);
}
// every pixel of a ring round its hand, half a degree at a time. The first is straight up, and they go round by way of the far side
const PND_RM = 198, PND_RI = 84, PND_CV = [];
// (this, and the big boat further down, take a while to work out. It's done once, a bit at a time, while it's hanging about: pndWarm, every frame, from pendulum-hooks.js. One that's wanted before it's done is finished there and then)
const PND_JB = {}, pndJob = (k, G, all = true) => { const j = PND_JB[k] || (PND_JB[k] = { g: G(), v: null }); while (!j.v) { const e = j.g.next(); if (e.done) j.v = e.value; if (!all) break; } return j.v; }, pndTb = () => pndJob('ring', pndTbG), pndWarm = () => { for (const [k, G] of [['ring', pndTbG], ['ship', pndShipG]]) if (!PND_JB[k] || !PND_JB[k].v) return pndJob(k, G, false); };
function* pndTbG() {
  const N = 720, C = new Int32Array(N + 1), L = []; for (let y = -PND_RM; y < PND_RM; y++) { if (y % 66 === 0) yield; for (let x = -PND_RM; x < PND_RM; x++) { const r = Math.sqrt(x * x + y * y); if (r < PND_RI || r > PND_RM) continue; const b = Math.floor((Math.atan2(-x, y) / D2R + 180) * 2) % N; L.push(b, x, y, r); C[b + 1]++; } } yield; for (let i = 0; i < N; i++) C[i + 1] += C[i];
  const n = L.length / 4, X = new Int16Array(n), Y = new Int16Array(n), R = new Float32Array(n), at = C.slice(); for (let i = 0; i < L.length; i += 4) { const k = at[L[i]]++; X[k] = L[i + 1]; Y[k] = L[i + 2]; R[k] = L[i + 3]; } return { S: C, X, Y, R };
}
const pndCv = k => { if (PND_CV[k]) return PND_CV[k]; const c = document.createElement('canvas'); c.width = c.height = PND_RM * 2; const g = c.getContext('2d'), im = g.createImageData(c.width, c.height); return (PND_CV[k] = { c, g, im, P: new Uint32Array(im.data.buffer) }); };
const PND_INK = { hw: PK('#ffffff'), cw: PK('#c8d4f0'), hg: PK('#ffdc98'), cg: PK('#6c7cb0'), li: PK('#ffe8b8'), lc: PK('#8c98c8'), k: PK('#01020a'), k2: PK('#04061a'), st: PK('#3c4c88'), wa: ['#040818', '#0c1c40', '#1c3c6c', '#4870a0', '#a0c4dc', '#f0f8ff'].map(PK), wb: ['#050a1c', '#10244a', '#2c5080', '#80a4c8'].map(PK), fo: ['#14305c', '#34649c', '#74a8d0', '#b4d8ec', '#f0faff', '#ffffff'].map(PK), wd: ['#0e080e', '#2c1c20', '#5c3c34', '#94684c', '#e0b080'].map(PK), sk: ['#070820', '#141240', '#2c2058', '#583c74', '#a0607c', '#ffb888'].map(PK) };
// one pixel of the inside of it. d1: how far in from the outside edge, d2: from the inside edge, w: how wide it is here, h: how new (0 to 1), m: what it's cut through, fl: how far the water's run, e: how long it's been open, su: how much of the dawn is on the edge of it here
function pndInk(X, Y, d1, d2, w, h, m, fl, e, su) {
  const I = PND_INK, hot = 0.25 + 0.75 * h;
  if (m === 1) {          // the sea. It runs off the one edge and breaks on the other
    const f1 = flbNoise(X * 0.21 + 40, (Y + fl) * 0.05, 67), F = Math.min(w * 0.5, (2.5 + 17 * Math.max(0, f1 - 0.32) * 1.5) * Math.min(1, e * 7)); if (d1 < 1.1 + 1.6 * hot + 1.4 * hash2(X >> 1, fl >> 4, 68)) return hot > 0.5 || hash2(X, Y, 69) > 0.35 ? I.fo[5] : I.fo[3]; if (d1 < F) return I.fo[clamp(Math.floor(4.7 - 4.2 * d1 / F + 1.9 * (hash2(X >> 1, (Y - (fl >> 2)) >> 1, 70) - 0.5) + bayer(X, Y) - 0.5), 0, 5)];
    if (d2 < 0.6 + 0.9 * hot) return hot > 0.6 || su > 0.55 ? I.li : I.lc; const q = (9 + 46 * hash2(X >> 1, 3, 62)) * Math.min(1, 0.45 + e * 2.6); if (d2 < q && hash2(X, 4, 62) > 0.2) return I.wa[clamp(Math.floor(4.7 - 4.3 * d2 / q + 1.7 * (hash2(X, (Y - fl) >> 2, 63) - 0.5) + bayer(X, Y) - 0.5), 0, 5)];
  } else if (m === 2) {          // boards, the ends of them, and the ribs they're nailed on
    if (d1 < 0.6 + 1.5 * hot) return hot > 0.55 ? I.hw : I.wd[3]; if (d2 < 0.6 + 0.9 * hot) return hot > 0.6 ? I.li : I.wd[4]; const E = hash2(Y >> 2, X >> 5, 71), q = 2.5 + 12 * E * E; if (d2 < q) return I.wd[clamp(Math.floor(3.9 - 3 * d2 / q + (hash2(X >> 2, Y, 72) - 0.5) * 1.4), 0, 4)]; if (d1 < 2 + 6 * hash2(Y >> 2, X >> 4, 73)) return I.wd[clamp(Math.floor(2.6 - d1 * 0.3), 0, 4)]; if ((X + 5) % 27 < 5 && d2 < w * 0.86) return I.wd[(X + 5) % 27 < 1 ? 2 : d2 < w * 0.45 ? 1 : 0];
  } else {          // and the sky. It's thicker than it looks
    if (d1 < 0.5 + 1.5 * hot) return hot > 0.55 ? I.hw : su > 0.5 ? I.sk[5] : I.cg; if (d2 < 0.6 + 0.9 * hot) return hot > 0.6 ? I.li : su > 0.35 ? I.sk[5] : I.lc; const n = flbNoise(X * 0.13, Y * 0.13, 74), D = Math.min(w * 0.42, 5 + 17 * n * n + (hash2((X + Y) >> 3, (X - Y) >> 4, 75) > 0.82 ? 6 : 0)), k = d2 / D; if (k < 1) return I.sk[clamp(Math.floor((1 - k) * (3 + 2 * su) + 0.7 * (hash2(X >> 1, Y >> 1, 76) - 0.5) + bayer(X, Y) - 0.35), 0, 5)]; const D1 = 2 + 5 * hash2((X - Y) >> 2, X >> 4, 77); if (d1 < D1) return I.sk[clamp(Math.floor((1 - d1 / D1) * 2.4 + bayer(X, Y) - 0.4), 0, 3)];
  }
  return hash2(X, Y, 64) > 0.9972 ? I.st : d2 > w * 0.5 ? I.k : I.k2;
}
// whoever's standing on the boards keeps the bit that's under them
const pndIsl = () => { const F = View.F, L = []; if (F) for (const v of View.vis) if (v && v.u && v.u.side === 'hero' && !v.u.down && v.alpha > 0.3 && v.u.x != null) L.push([v.u.x, v.u.y + 2]); return L; };
// a piece of the ring round (hx, hy), from half degree b0 to b1. fn(b): { o: where its outside edge is, w: how wide, h: how new }, or nothing
function pndCut(q, id, hx, hy, b0, b1, fn, t, mat) {
  const T = pndTb(), c = pndCv(id), P = c.P, W = PND_RM * 2, HX = Math.round(hx), HY = Math.round(hy), fl = Math.floor(t * 130), IS = pndIsl(), SX = 604 - HX, SY = 150 - HY; P.fill(0); let any = false;
  for (let b = b0; b <= b1; b++) {
    const g = fn(b); if (!g || g.w < 0.8) continue; any = true; const bb = ((b % 720) + 720) % 720, A = (bb / 2 - 179.75) * D2R, ro = Math.min(1, g.w / 34), n = (flbNoise(bb * 0.45, 3, 61) - 0.5) * 2.4 * (0.3 + g.h), n1 = ((flbNoise(bb * 0.09, 5, 78) - 0.5) * 7 + (hash2(bb >> 2, 6, 79) > 0.8 ? -2.5 : 0)) * ro, n2 = ((flbNoise(bb * 0.07, 9, 80) - 0.5) * 15 + (hash2(bb >> 3, 7, 81) > 0.78 ? 5 * hash2(bb, 8, 82) : 0)) * ro, o = g.o + n * 0.5 + n1, i0 = g.o - g.w + n * 0.5 + n2, z = T.S[bb + 1], su = clamp(((SX + Math.sin(A) * 150) * Math.sin(A) - (SY - Math.cos(A) * 150) * Math.cos(A)) / 200, 0, 1);
    for (let i = T.S[bb]; i < z; i++) {
      const r = T.R[i]; if (r > o + 3 || r < i0 - 3) continue; const X = HX + T.X[i], Y = HY + T.Y[i]; if (Y < -4 || Y > AH + 4 || X < -4 || X > AW + 4) continue; const m = mat(X, Y); let d1 = o - r, d2 = r - i0; if (m === 2) { d1 += (hash2(Y >> 2, X >> 4, 7) - 0.4) * 5 * Math.min(1, g.w / 16); d2 += (hash2(Y >> 2, X >> 3, 8) - 0.4) * 7 * Math.min(1, g.w / 16); let k = 9; for (const [x, y] of IS) { const u = (X - x) / 17, v = (Y - y) / 6.5; k = Math.min(k, u * u + v * v + (hash2(X >> 3, y, 9) - 0.5) * 0.3); } if (k < 1) continue; if (k < 1.9 && d1 > 1 && d2 > 1) { P[(T.Y[i] + PND_RM) * W + T.X[i] + PND_RM] = PND_INK.wd[k < 1.14 ? 4 : k < 1.45 ? 2 : 1]; continue; } }
      if (d1 < 0 || d2 < 0) continue; P[(T.Y[i] + PND_RM) * W + T.X[i] + PND_RM] = pndInk(X, Y, d1, d2, g.w, g.h, m, fl, g.e == null ? 1 : g.e, su);
    }
  }
  if (!any) return; c.g.putImageData(c.im, 0, 0); q.imageSmoothingEnabled = false; q.drawImage(c.c, HX - PND_RM, HY - PND_RM);
}
// when the blade was at each half degree of a swing, how fast, and how far out
function pndTau(m) {
  if (m.tau) return m.tau; const T = { b0: 0, b1: 0, t: [], s: [], o: [] }; let A0, A1, at; if (m.k === 'sw') { A0 = m.ah - m.dir * m.Bp; A1 = m.ah + m.dir * m.Bq; at = A => { const e = (A - m.ah) * m.dir, d = e < 0, z = clamp(e / Math.max(1e-6, d ? m.Bp : m.Bq), -1, 1), f = Math.asin(z) / (Math.PI / 2), c = Math.cos(f * Math.PI / 2); return [m.T + f * (d ? m.p : m.q), c, m.L - m.d * (1 - c)]; }; }
  else { A0 = m.a[0]; A1 = m.a[m.a.length - 1]; let vm = 0; const sp = m.a.map((a, i) => { const j = clamp(i, 1, m.a.length - 2), v = Math.abs(m.a[j + 1] - m.a[j - 1]) / Math.max(1e-6, m.t[j + 1] - m.t[j - 1]); vm = Math.max(vm, v); return v; }); at = A => { let j = 1; while (j < m.a.length - 1 && (m.a[j] - A) * (A1 - A0) < 0) j++; const u = clamp((A - m.a[j - 1]) / (m.a[j] - m.a[j - 1] || 1), 0, 1); return [m.t0 + lerp(m.t[j - 1], m.t[j], u), Math.min(1, lerp(sp[j - 1], sp[j], u) / vm * 1.15), lerp(m.l[j - 1], m.l[j], u)]; }; }
  T.b0 = Math.ceil((Math.min(A0, A1) + 180) * 2); T.b1 = Math.floor((Math.max(A0, A1) + 180) * 2); for (let b = T.b0; b <= T.b1; b++) { const r = at(b / 2 - 180 + 0.25); T.t.push(r[0]); T.s.push(r[1]); T.o.push(r[2] + PND_B); } return (m.tau = T);
}
// where the hand of a swing really is: moved, if the one it was for has gone down since
const pndMv = (a, m) => sfkShift(a, m.T != null ? m.T : (m.t0 + m.t1) / 2);
// the second of the move it is on the screen now
const pndZ = (a, t) => { if (a.lastL == null) return t - a.t0; const C = jgClock(null, a, t), L = a.lastL - a.t0; return C.w >= 0 ? L + C.w : a.done && (a.move.tail || []).length ? Math.min(C.s, L) : C.s; };
// ---------------------------------------------------------------- one swing's trench, the light along the edge of the blade, and what's thrown out of it
// o: w how wide (44), keep: how long it stays open, thr: 0 nothing's thrown
function pndTrench(a, m, id, o = {}) {
  const T0 = a.t0, T = pndTau(m), mat = pndMat(), W0 = o.w || 44, keep = o.keep || 0.3, F0 = View.F, n = T.t.length; if (n < 12) return; const M0 = pndMv(a, m);
  sfkStand(T0 + m.t0, m.t1 - m.t0 + keep + 0.6, -3e5, (q, s, t) => {
    if (View.F !== F0) return; const z = pndZ(a, t), M = pndMv(a, m), X = m.x + M.x, Y = m.y + M.y;
    pndCut(q, id, X, Y, T.b0, T.b1, b => { const i = b - T.b0, e = z - T.t[i]; if (e <= 0) return null; const sh = (e - keep) / 0.26; if (sh >= 1) return null; const sp = T.s[i]; return { o: T.o[i], w: W0 * Math.pow(sp, 0.7) * Math.min(1, e / 0.045) * (sh > 0 ? 1 - sh * sh : 1), h: Math.exp(-e * 5) * Math.min(1, sp * 1.2), e }; }, t, mat);
    // where it's shut there's a line of foam a moment longer
    for (let b = T.b0; b <= T.b1; b++) { const i = b - T.b0, e = z - T.t[i] - keep - 0.2; if (e < 0 || e > 0.32 || T.s[i] < 0.3) continue; const A = (b / 2 - 179.75) * D2R; for (let j = 0; j < 3; j++) { if (hash2(b, j, 5) < 0.2 + e * 2.4) continue; const r = T.o[i] - 1 - 4 * hash2(b, j, 6), x = X - Math.sin(A) * r, y = Y + Math.cos(A) * r, k = mat(x, y); fxPx(q, Math.round(x), Math.round(y - 12 * e * hash2(b, j, 7)), k === 1 ? PND_ICE[4 - Math.floor(e * 8)] : k === 2 ? PND_WD[3] : '#8c98c8'); } }
  });
  sfkStand(T0 + m.t0, m.t1 - m.t0 + 0.14, -2.9e5, (q, s, t) => {
    if (View.F !== F0) return; const z = pndZ(a, t), M = pndMv(a, m), w = Math.abs(pndSeg(m, Math.min(m.t1, z + 0.004)).A - pndSeg(m, Math.max(m.t0, z - 0.004)).A) / 0.008, sp = clamp(w / 260, 0, 1.3); if (sp < 0.25) return; const L = 0.12 + 0.05 * Math.min(1, sp), arc = (d, wd, k0, k1) => { const P = []; for (let i = 0; i <= 22; i++) { const k = lerp(k0, k1, i / 22), c = z - L * (1 - k); if (c < m.t0 || c > m.t1) continue; const W = pndSeg(m, c), r = W.L + PND_B + d, A = W.A * D2R; P.push([m.x + M.x - Math.sin(A) * r, m.y + M.y + Math.cos(A) * r, wd * Math.pow(i / 22, 1.2)]); } return P; };
    const P = arc(1, 12 * Math.min(1, sp), 0, 1); if (P.length > 2) hrBlade(q, P, PND_STK, 0.12, 3 + id, { side: m.dir > 0 ? -1 : 1, bits: Math.round(18 * sp) }); if (sp > 0.6) for (const [d, wd, k] of [[-14, 2.4, 0.9], [-28, 1.8, 0.8]]) { const Q = arc(d, wd, 0.1, k); if (Q.length > 2) hrStroke(q, Q, PND_STK, 0.25, 5 + d, 1); }
  });
  if (o.thr === 0) return; const sg = m.dir > 0 ? 1 : -1; for (const wet of [1, 2]) pndAll(wet === 1 ? -2.8e5 : m.gy != null ? a.actor.y + m.gy + 3 : 5e5, () => { for (let i = 6; i < n; i += 26) {
    if (T.s[i] < 0.42) continue; const A = (T.b0 + i) / 2 - 179.75, r = T.o[i], x = m.x + M0.x - Math.sin(A * D2R) * r, y = m.y + M0.y + Math.cos(A * D2R) * r; if (x < -10 || x > AW + 10 || y > AH + 6) continue; const k = mat(x, y), tan = Math.atan2(-Math.sin(A * D2R) * sg, -Math.cos(A * D2R) * sg) / D2R, q = T0 + T.t[i] + 0.01, sd = i + id * 7; if (k !== wet) continue;
    if (k === 1) { a6Toss(x, y, q, 9, PND_ICE, { a: tan, fan: 46, sp: 210 * T.s[i], g: 330, w: 16, len: 7, life: 0.6, y: -2.8e5, seed: sd }); a6Toss(x, y, q + keep + 0.24, 8, PND_ICE, { a: -90, fan: 60, sp: 120, g: 420, w: 26, life: 0.55, y: -2.8e5, seed: sd + 3 }); }
    else if (k === 2) a6Toss(x, y, q, 9, PND_WD, { a: tan - sg * 14, fan: 60, sp: 190 * T.s[i], g: 480, w: 14, len: 6, life: 0.7, hot: 4.2, seed: sd });
  } });
}
// ---------------------------------------------------------------- it drops: a slot, straight down, and the sea and the sky come in from both sides
function pndSlot(a, x, y0, m) {
  const T0 = a.t0, F0 = View.F, mat = pndMat(), W2 = 62, H2 = 380, c = pndCv('slot'), keep = 0.3; sfkStand(T0 + m.t0, m.t1 - m.t0 + keep + 0.75, -3e5, (q, s, t) => {
    if (View.F !== F0) return; const z = pndZ(a, t), M = pndMv(a, m), X0 = Math.round(x + M.x), P = c.P, W = PND_RM * 2, fl = Math.floor(t * 130); P.fill(0); const yb = z < m.t1 ? pndC(pndSeg(m, z)).y + 4 : m.y1 + PND_B - 2, V = 2 * (m.yc - m.y0) / (m.tc - m.t0) ** 2;
    for (let j = 0; j < H2; j++) {
      const Y = Math.round(y0 - 30 + M.y) + j; if (Y < -2 || Y > AH + 2 || Y > yb) continue; const e = z - m.t0 - Math.sqrt(Math.max(0, 2 * (Y - m.y0) / V)); if (e <= 0) continue; const sh = clamp((e - keep) / 0.34, 0, 1); if (sh >= 1) continue; const w = 23 * Math.min(1, e / 0.04) * (1 - sh * sh) * Math.min(1, (yb - Y) / 14 + 0.25), h = Math.exp(-e * 4.4), n0 = (flbNoise(Y * 0.3, 2, 65) - 0.5) * 4, n1 = (flbNoise(Y * 0.3, 7, 66) - 0.5) * 4; if (w < 1) continue;
      for (let i = -30; i <= 30; i++) { const X = X0 + i, k = mat(X, Y); let d1 = i + w + n0, d2 = w - i + n1; if (k === 2) { d1 += (hash2(Y >> 2, 1, 7) - 0.4) * 6; d2 += (hash2(Y >> 2, 2, 8) - 0.4) * 6; } if (d1 < 0 || d2 < 0) continue; P[j * W + i + W2] = pndInk(X, Y, 99, Math.min(d1, d2), w * 2, h, k, fl, e, 0.3); }
    }
    c.g.putImageData(c.im, 0, 0); q.imageSmoothingEnabled = false; q.drawImage(c.c, X0 - W2, Math.round(y0 - 30 + M.y));
  });
}
// ---------------------------------------------------------------- where it's holding on there are cracks in the air, gold ones. They're bigger while they're new
function pndCrack(q, x, y, s, al, sd) { if (al <= 0.02) return; const a0 = q.globalAlpha; for (const [i, [a, l]] of [[-64, 15], [24, 11], [118, 13], [190, 17], [-20, 7], [152, 8]].entries()) { const u = castAt({ x, y }, a + 40 * (hash2(i, sd, 4) - 0.5)); let p = u(1.5); const n = 4; for (let j = 1; j <= n; j++) { const e = u(l * s * j / n, (hash2(a + 90, j, 6 + sd) - 0.5) * 5 * Math.min(1.5, s)), m = Math.ceil(Math.hypot(e.x - p.x, e.y - p.y)); q.globalAlpha = a0 * al; for (let k = 0; k <= m; k++) fxPx(q, Math.round(lerp(p.x, e.x, k / m)), Math.round(lerp(p.y, e.y, k / m)), j < 2 ? '#ffffff' : j < 3 ? '#fff4d0' : '#c08c58'); p = e; } } q.globalAlpha = a0; }
ART.pendulum.drawOver = function (q, v, t) {
  if (!v.p || !v.pndB || v.alpha < 0.05) return; const B = v.pndB, G = v.pndG || (v.pndG = { on: true, t: t - 9, sd: 3, L: [] }), on = (v.p.gr == null || v.p.gr > 0.5) && !(v.u.down && v.fallT != null && t > v.fallT + 0.5); if (on !== G.on) { if (!on) G.L.push({ x: G.x, y: G.y, t, sd: G.sd }); else { G.t = t; G.sd = (G.sd + 5) % 97; } G.on = on; } G.L = G.L.filter(e => t >= e.t && t - e.t < 0.36); for (const e of G.L) { const k = (t - e.t) / 0.36; pndCrack(q, e.x, e.y, 1.1 + 0.5 * k, 1 - k, e.sd); }
  if (!on) return; G.x = B.hx; G.y = B.hy + 2; const e = t - G.t, b = Math.exp(-e * 7); pndCrack(q, G.x, G.y, 0.8 + 1.5 * b * clamp(e / 0.03, 0, 1) + 0.08 * Math.sin(t * 5), v.u.pndStop ? 0.5 : 1, G.sd);
};
ART.pendulum.glowOf = (v, t, out) => { if (v.pndB && v.alpha > 0.3 && !v.u.down && v.pndG && v.pndG.on) out.push({ x: v.pndB.hx, y: v.pndB.hy + 2, r: 26 + 34 * Math.exp(-(t - v.pndG.t) * 6), col: [255, 210, 130], a: (v.p && v.p.L < 118 ? 0.14 : 0.26) + 0.36 * Math.exp(-(t - v.pndG.t) * 6) }); };
// ---------------------------------------------------------------- the mark one of these leaves on you: a gap, with nothing in it
FX_KINDS.pndGap = (q, e, u, dt) => {
  const R = e.R, a = (e.a == null ? -0.35 : e.a), d = e.dir || 1, o = bxPop(dt, 0.05), sh = clamp((dt - 0.13) / 0.16, 0, 1), W = R * 0.29 * o * (1 - sh * sh), c = Math.cos(a), s = Math.sin(a), bend = 0.26 * R, P = (z, w) => { const x = z * R * 1.06 * o, y = bend * (0.4 - z * z) + w; return [e.x + d * (x * c - y * s), e.y + x * s + y * c]; }, hw = z => W * Math.pow(Math.max(0, 1 - z * z), 0.7);
  if (W > 0.8) for (let i = -60; i <= 60; i++) { const z = i / 60, h = hw(z) * (0.86 + 0.28 * hash2(i >> 2, 1, e.seed)); for (let j = -Math.ceil(h * 1.5); j <= h * 1.5; j++) { const w = j / 1.5, p = P(z, w); fxPx(q, Math.round(p[0]), Math.round(p[1]), hash2(i, j, e.seed) > 0.94 ? '#141c3c' : '#02030a'); } }
  const fd = bxFade(u, 0.3); for (const g of [-1, 1]) { const pts = []; for (let i = 0; i <= 14; i++) { const z = i / 7 - 1; pts.push([...P(z, g * (hw(z) + 0.6)), Math.max(0.5, R * (g < 0 ? 0.085 : 0.05) * Math.sin(Math.PI * i / 14) * (1 - 0.6 * u))]); } hrStroke(q, pts, g < 0 ? PND_STK : PND_GDT, fd, e.seed + g, 1); }
  for (let i = 0; i < 11; i++) { const h = k => hash2(i, k, e.seed + 40), z = h(1) * 2 - 1, v = 26 + 60 * h(2), p = P(z, (h(3) > 0.5 ? -1 : 1) * (hw(z) + 2 + v * dt * 1.6)); if (h(4) < u * 1.2) continue; fxPx(q, Math.round(p[0]), Math.round(p[1] + 60 * dt * dt), h(5) > 0.5 ? '#ffffff' : '#a0c4dc'); }
};
// and the one it leaves when it shuts on you: all the edge there was, in one line, and what was either side of it going up
FX_KINDS.pndSeam = (q, e, u, dt) => {
  const R = e.R, o = bxPop(dt, 0.05), fd = bxFade(u, 0.34), P = z => [e.x + (z * z - 0.4) * R * 0.34, e.y - 6 + z * R * o]; for (const [d, w, T] of [[7, 0.5, PND_ICE], [-6, 0.45, PND_ICE], [0, 1, PND_GDT]]) { const L = []; for (let i = 0; i <= 16; i++) { const z = i / 8 - 1, p = P(z * (d ? 0.8 : 1)); L.push([p[0] + d * (1 + dt * 5) * (1 - z * z), p[1], Math.max(0.5, R * 0.1 * w * Math.sin(Math.PI * i / 16) * (1 - 0.7 * u))]); } hrStroke(q, L, T, fd, e.seed + d, 1); }
  for (let i = 0; i < 16; i++) { const h = k => hash2(i, k, e.seed + 60), z = h(1) * 2 - 1, p = P(z), sd = h(2) > 0.5 ? 1 : -1, v = 40 + 90 * h(3); if (h(4) < u * 1.15) continue; const x = p[0] + sd * v * dt * 1.4, y = p[1] - 70 * h(5) * dt + 190 * dt * dt; fxPx(q, Math.round(x), Math.round(y), h(6) > 0.6 ? '#ffffff' : h(6) > 0.3 ? '#d0e4f4' : '#ffd890'); if (h(7) > 0.6) fxPx(q, Math.round(x) + 1, Math.round(y), '#80a8cc'); }
};
// ---------------------------------------------------------------- everything a move does
ART.pendulum.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { u, T0, at, play, shake } = X, S = a.sf, B = a.blows, id = a.id; if (!S || !S.M) return; const rd = S.rd, qk = 1 + 0.16 * (rd ? 2 : u.pndN || 0);
  S.M.forEach((m, i) => {
    if (m.k === 'hm') return at('home', T0 + m.t0, q => play('pndGrip', q, { k: 0.84 }));
    if ((m.k === 'sw' && i > 0) || (m.k === 'tb' && !m.round)) {
      const hi = m.L != null && m.L < 125, mid = m.k === 'sw' ? m.T : m.t0 + pndWhen(m, 0), k = clamp(1.1 / (m.t1 - m.t0), 0.8, 1.9), g = hi ? 0.5 : rd ? 0.6 + 0.1 * i : 0.85;
      at('tr' + i, T0 + m.t0, () => pndTrench(a, m, i % 6, hi ? { w: 22, keep: 0.16, thr: 0 } : rd ? { w: 36 + 3 * (m.i || 0), keep: 0.42 } : {})); at('wh' + i, T0 + mid - 0.22 / k, q => play('pndPass', q, { k, g })); if (!hi) { at('op' + i, T0 + mid + 0.02, q => play('pndOpen', q, { g: 0.6 * g, k: qk })); at('sh' + i, T0 + mid + (rd ? 0.64 : 0.52), q => { play('pndShut', q, { g: 0.5 * g, k: qk }); shake(q, 1.5, 0.12); }); }
    }
    if (m.k === 'fl') { at('le' + i, T0 + m.t0, q => play('pndLet', q, { g: 0.8 })); if (S.M[i + 1] && S.M[i + 1].k !== 'hm') at('gr' + i, T0 + m.t1, q => play('pndGrip', q, { k: 0.94 + 0.06 * (i % 3) })); }
    if (m.k === 'dr') { at('dl', T0 + m.t0, q => { pndSlot(a, m.x, m.y0, m); play('pndLet', q, { g: 1.4 }); play('pndPass', q - 0.06, { k: 1.7, g: 0.9 }); }); at('dc', T0 + m.t1, q => { const g = S.g; play('pndGrip', q, { k: 0.6, g: 1.7 }); play('pndClang', q, { g: 0.7, k: 1.2 }); shake(q, 9, 0.3); for (const e of [-1, 1]) a6Toss(g.x + e * 16, g.y - 2, q, 20, PND_WD, { a: -90 + e * 34, fan: 70, sp: 230, g: 520, w: 18, len: 8, life: 0.8, hot: 4.8, floor: g.y + 8, y: g.y + 4, seed: 4 + e }); }); at('ds', T0 + m.t1 + 0.44, q => play('pndShut', q, { g: 0.8 })); }
  });
  if (!rd) { const N = B.length; B.forEach((b, i) => X.hit(i, (h, x, y, d) => shake(h.L, d ? 2 : i === N - 1 ? 7 : 4.5, i === N - 1 ? 0.24 : 0.16))); return; }
  if (typeof pndRoundFx === 'function') pndRoundFx(X, V, a, t, S);
};
// how it comes in: three more of the same, and they shut behind it one after another
function pndComes(V, v, t) {
  const u = v.u, S = PND_AR.S(u), a = { t0: t - 0.02, pndDz: 0, actor: u, blows: [], sf: S }; S.M.forEach((m, i) => { if (m.k === 'sw') { pndTrench(a, m, i % 6, { w: 34, keep: 0.34 }); const k = i / 6; Sfx.play('pndPass', a.t0 + m.T - 0.2 - V.F.t, { k: 0.9 + 0.1 * k, g: 0.4 + 0.5 * k }); Sfx.play('pndShut', a.t0 + m.T + 0.6 - V.F.t, { g: 0.24 + 0.3 * k }); } if (m.k === 'fl') Sfx.play('pndGrip', a.t0 + m.t1 - V.F.t, { g: 0.5 + 0.1 * i }); });
}
// and it goes in the sea. On boards it goes to bits on them
function pndDrops(V, v, t) {
  const p = v.p || PND_POSES.stop, G = pndRig(p), st = v.st, F0 = V.F, mat = pndMat(), X = v.x, Y = v.y, sg = v.flip ? -1 : 1; if (!st || !st.c || !st.w) return; const sd = [{ a: G.hd, f: 1, r: 5 }, { a: clbMix(G.H, G.S, 0.55), b: G.S, r: 3 }, { a: G.H, r: 2 }, { a: clbMix(G.hs, G.he, 0.2), b: clbMix(G.hs, G.he, 0.8) }, { a: clbMix(G.he, G.hh, 0.2), b: G.hh }, { a: clbMix(G.fs, G.fe, 0.2), b: clbMix(G.fs, G.fe, 0.8) }, { a: clbMix(G.fe, G.fh, 0.2), b: G.fh }].concat([G.lF, G.lN].flatMap(l => [{ a: clbMix(l.h, l.k, 0.2), b: clbMix(l.h, l.k, 0.8) }, { a: clbMix(l.k, l.a, 0.2), b: clbMix(l.k, l.a, 0.7) }]), [{ a: G.c, r: PND_B - 2, bl: 1 }]);
  Sfx.play('pndLet', 0, { g: 1.6 }); if (mat(X, Y) !== 1) { mntBits(st, X, Y, v.flip, t, sd, {}); Sfx.play('pndClang', 0.2, { k: 0.7 }); return; }
  mntCut(st, sd).forEach((b, i) => {
    const s = sd[b.k], h = j => hash2(i, j, 27), wait = s.bl ? 0 : 0.1 + 0.34 * h(1) * (s.f ? 1.5 : 1), wy = Y + (s.bl ? 2 : (h(2) - 0.5) * 14), y0 = Y + b.y, T1 = Math.sqrt(2 * Math.max(4, wy - y0 - (s.bl ? 0 : 2)) / 700), vx = s.bl ? 0 : (h(4) - 0.5) * 70, sp = s.bl ? 0 : (h(5) - 0.5) * 8, x1 = X + sg * b.x + vx * T1, q1 = t + wait + T1;
    // each one goes under where it comes down
    sfkStand(t, wait + T1 + 0.9, wy, (q, e) => { if (V.F !== F0) return; const z = Math.max(0, e - wait), d = z < T1 ? 0 : z - T1, y = z < T1 ? y0 + 350 * z * z : wy + 30 * (1 - Math.exp(-d * 5)) + 26 * d, x = X + sg * b.x + vx * Math.min(z, T1 + 0.2), a = z < T1 ? sp * z : sp * T1 + sp * 0.3 * d; q.save(); q.beginPath(); q.rect(x - 90, -50, 180, wy + 50); q.clip(); q.translate(Math.round(x), Math.round(y)); q.scale(sg, 1); q.rotate(a); q.imageSmoothingEnabled = false; q.drawImage(b.c, -b.W / 2, -b.H / 2); q.restore(); });
    Sfx.play(s.bl ? 'pndShut' : 'mntFall', q1 - V.F.t, { k: 0.8 + 0.5 * h(8), g: s.bl ? 1.3 : 0.5 }); a6Toss(x1, wy - 1, q1, s.bl ? 54 : 11, PND_ICE, { a: -90, fan: s.bl ? 44 : 64, sp: s.bl ? 340 : 140, g: 520, w: s.bl ? 56 : 12, life: s.bl ? 1.2 : 0.7, len: s.bl ? 10 : 5, y: wy + 1, hot: 5, seed: i + 2 });
  });
}
ART.pendulum.cineCam = (V, a, t, c) => { const S = a.sf; if (!S || !S.M || mntCalm()) return null; return se5Frame(V, a, t, c, 0, AW, { z: 1, up: 100, ease: 3, stay: 0.5 }); };
// it stops dead, and it gets quicker
{ const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments); if (e && e.unit && pndIs(e.unit)) { const u = e.unit, t = this.F.t; if (e.type === 'pndStop') { Sfx.play('pndClang', 0.02, { g: 1.2 }); Sfx.play('mntStop', 0.06); this.num(u, null, 0, 'STOPPED', 'slow', t + 0.32); this.shake = { t0: t, amp: 6, dir: 1, len: 0.24 }; } if (e.type === 'pndUp') { for (let i = 0; i < 2; i++) Sfx.play('mntTick', 0.1 + 0.1 * i, { k: 0.9 + 0.12 * (e.n || 0), g: 0.7 }); } if (e.type === 'pndGo') Sfx.play('mntTock', 0.2, { g: 1 }); } return r; }; for (const k in on0) View.on[k] = on0[k]; }
// ================================================================ ALL THE WAY ROUND
// a big boat behind it all, with her lamps lit. She's painted once, and then she's cut in two with everything else
const pndShip = () => pndJob('ship', pndShipG);
function* pndShipG() {
  const W = 260, H = 214, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), s = 1.78, X0 = 118, Y0 = 186, SL = ['#0a0a1e', '#14142e', '#241d40', '#48304e', '#7c5060'], HL = ['#05050e', '#0a0a18', '#121126', '#231c32'], E = '#ffb070', P = (u, v) => [X0 + u * s, Y0 + v * s];
  const px = (x, y, k, w = 1, h = 1) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), w, h); }, ln = (a, b, k, w = 1) => { const [x0, y0] = P(...a), [x1, y1] = P(...b), n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) px(lerp(x0, x1, i / n), lerp(y0, y1, i / n), k, w, w > 1 ? 1 : 1); };
  const poly = (L, col) => { let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (const [x, y] of L) { a = Math.min(a, x); b = Math.max(b, x); d = Math.min(d, y); e = Math.max(e, y); } for (let y = Math.floor(d); y <= e; y++) for (let x = Math.floor(a); x <= b; x++) { let k = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const [x1, y1] = L[i], [x2, y2] = L[j]; if ((y1 > y + 0.5) !== (y2 > y + 0.5) && x + 0.5 < (x2 - x1) * (y + 0.5 - y1) / (y2 - y1) + x1) k = !k; } if (k) px(x, y, col(x, y, (x - a) / (b - a || 1), (y - d) / (e - d || 1))); } };
  const M = [[-26, 66], [2, 92], [28, 76]]; for (const [m, h] of M) for (const e of [-42, 46]) ln([m, -h * 0.96], [lerp(m, e, 0.6), -13], '#0c0c1a'); ln([28, -74], [66, -28], '#0c0c1a');
  for (const [m, h] of M) {
    ln([m, -10], [m - 1, -h - 4], '#0e0d1c', 3); for (let i = 2; i >= 0; i--) {
      yield; const v0 = -h * (0.96 - i * 0.29), v1 = -h * (0.7 - i * 0.27), w = 10 + 5 * i, q = a5Sp([[...P(m - w * 0.82, v0), 1], [...P(m + w * 0.82, v0), 1], P(m + w + 3.6, lerp(v0, v1, 0.55)), [...P(m + w * 0.98, v1), 1], [...P(m, v1 - 3), 0], [...P(m - w * 0.9, v1), 1], P(m - w + 2.6, lerp(v0, v1, 0.55))], 6).map(z => [z.x, z.y]);
      poly(q, (x, y, u, v) => { const sm = Math.abs(((u * w * 2 * s) % 11) - 0.5) < 0.7, n = hash2(x >> 1, y >> 3, m + 60 + i); return SL[clamp(Math.floor(0.2 + 3.1 * Math.pow(u, 1.7) + 1.1 * Math.sin(v * 2.6) + (n - 0.5) * 0.9 - (v < 0.07 ? 1.6 : 0) - (sm ? 0.8 : 0)), 0, 4)]; }); ln([m - w * 0.86, v0], [m + w * 0.86, v0], '#6c4450');
    }
  }
  yield; poly([[-46, -16], [-31, -11.5], [10, -10], [35, -13.5], [49, -19], [45, -6], [38, 1], [-36, 1], [-43, -5]].map(q => P(...q)), (x, y, u, v) => HL[clamp(Math.floor(2.9 - 2.4 * v + 0.9 * u + (hash2(x >> 3, y, 5) - 0.5) * 1.2 + (y % 5 ? 0 : -0.8)), 0, 3)]); ln([-45, -16], [-31, -11.8], '#4c3448'); ln([-31, -11.8], [35, -14], E); ln([35, -14], [49, -19.5], E); ln([47, -18], [67, -28.5], '#1c1628', 2);
  for (const [u, v] of [[-44, -18], [-15, -14.5], [17, -13.5], [47, -21], [-32, -6], [-20, -5.6], [-7, -5.2], [6, -5.2], [19, -5.6], [31, -6]]) { const [x, y] = P(u, v); px(x, y - 2, '#c8803c', 3, 4); px(x, y - 1, '#ffd890', 2, 2); }
  return { c, x: X0, y: Y0 };
}
// how far the cut has run shut again, in half degrees from where it went through you
const pndShutAt = (rd, z) => { const g = clamp((z - rd.big - 0.32) / (rd.shut - rd.big - 0.32), 0, 1); return 720 * (0.1 * g + 0.9 * Math.pow(g, 2.2)); };
function pndRing(a, m, rd) {
  const T0 = a.t0, F0 = View.F, mat = pndMat(), A0 = rd.a0, N = 720, tau = [], two = [], X = m.x, Y = m.y, O = PND_L + PND_B; for (let i = 0; i <= N; i++) { tau.push(m.t0 + pndWhen(m, A0 - i / 2)); two.push(A0 - 360 - i / 2 > m.a[m.a.length - 1] ? m.t0 + pndWhen(m, A0 - 360 - i / 2) : 99); }
  const b0 = Math.round((A0 + 180) * 2), life = rd.shut + 0.9 - rd.cut;
  sfkStand(T0 + rd.cut, life, -3e5, (q, s, t) => {
    if (View.F !== F0) return; const z = pndZ(a, t), run = pndShutAt(rd, z), wide = 45 + 5 * smooth(clamp((z - rd.big) / 0.5, 0, 1));
    pndCut(q, 'ring', X, Y, b0 - N + 1, b0, b => { const i = b0 - b, e = z - tau[i]; if (e <= 0) return null; let w = wide * Math.min(1, e / 0.045), h = Math.max(Math.exp(-e * 3.4), Math.exp(-Math.max(0, z - two[i]) * 4) * (z > two[i] ? 1 : 0)); if (z > rd.big + 0.32) { const c = i - run; if (c < 0) return null; if (c < 26) w *= c / 26; h = Math.max(h, 0.35, 1 - c / 60); } else if (z > rd.big) h = Math.max(h, 0.3); return { o: O, w, h, e }; }, t, mat);
    // the hours are on it, a mark for each, and they go off one after another as it goes by
    for (let k = 0; k < 12; k++) {
      const i = k * 60 + 30, e = z - tau[i], g = run - i, A = (A0 - i / 2) * D2R, on = z > rd.big + 0.32 && g > 0; if (e < 0.03) continue; const al = on ? Math.max(0, 1 - g / 130) : 1; if (al <= 0) continue; const b4 = k % 3 === 0, l = (b4 ? 21 : 13) * Math.min(1, (e - 0.03) / 0.07), w2 = b4 ? 2.4 : 1.4, ux = -Math.sin(A), uy = Math.cos(A), fl = Math.exp(-(e - 0.03) * 5), r0 = O - 25 - l / 2, a1 = q.globalAlpha; q.globalAlpha = a1 * al;
      for (let j = 0; j <= l; j++) for (let u = -w2 - 1; u <= w2 + 1; u += 0.7) { const wj = (w2 + 0.9) * (0.45 + 0.55 * j / Math.max(1, l)), h = hash2(j, Math.round(u * 3), k + 5), ed = Math.abs(u) > wj - 0.8; if (Math.abs(u) > wj || h < 0.05) continue; const x = Math.round(X + ux * (r0 + j) - uy * u), y = Math.round(Y + uy * (r0 + j) + ux * u); fxPx(q, x, y, on || fl > 0.55 ? '#ffffff' : u > wj - 1.1 ? '#6c4418' : u < 0.8 - wj ? '#fff8dc' : ed ? '#a87434' : h > 0.8 ? '#ffe8a0' : '#ecb050'); } q.globalAlpha = a1;
    }
    // it's gone through more than it meant to: there are cracks off the outside of it
    for (let k = 0; k < 17; k++) { const i = Math.floor(hash2(k, 1, 91) * 700) + 10, e = z - tau[i] - 0.04, g = run - i, on = z > rd.big + 0.32 && g > 0; if (e < 0 || g > 40) continue; const A = (A0 - i / 2), L0 = (7 + 24 * hash2(k, 2, 91)) * Math.min(1, e / 0.12) * (on ? 1 - g / 40 : 1), px = X - Math.sin(A * D2R) * (O + 1), py = Y + Math.cos(A * D2R) * (O + 1), u = castAt({ x: px, y: py }, A + 90 + 50 * (hash2(k, 3, 91) - 0.5)), m = mat(px, py), C = m === 1 ? ['#f0f8ff', '#80a8cc', '#3c6494'] : m === 2 ? ['#e8c490', '#0e080e', '#0e080e'] : ['#fff4d0', '#ffc878', '#8c5a38']; let p = u(0); for (let j = 1; j <= 5; j++) { const e1 = u(L0 * j / 5, (hash2(k, j, 92) - 0.5) * 7), n = Math.ceil(Math.hypot(e1.x - p.x, e1.y - p.y)); for (let f = 0; f <= n; f++) { const x = Math.round(lerp(p.x, e1.x, f / n)), y = Math.round(lerp(p.y, e1.y, f / n)); fxPx(q, x, y, C[j < 2 ? 0 : j < 4 ? 1 : 2]); if (m === 2 && j < 4) fxPx(q, x, y + 1, '#0e080e'); } p = e1; } }
    // where it's running shut: all the light there was along both edges, in one place
    if (z > rd.big + 0.32 && z < rd.shut + 0.02) { const P = []; for (let j = 0; j <= 24; j++) { const i = run - 46 * (1 - j / 24); if (i < 0) continue; const A = (A0 - i / 2) * D2R, r = O - 9 - 12 * (j / 24); P.push([X - Math.sin(A) * r, Y + Math.cos(A) * r, 1 + 9 * Math.pow(j / 24, 1.3)]); } if (P.length > 2) hrStroke(q, P, PND_GDT, 0, 9, 1); const A = (A0 - run / 2) * D2R, x = X - Math.sin(A) * (O - 21), y = Y + Math.cos(A) * (O - 21), f = Math.floor(t * 30); for (let j = 0; j < 9; j++) { const an = hash2(j, f, 4) * TAU, l = 7 + 17 * hash2(j, f, 5); for (let e = 3; e < l; e++) if (hash2(e, j, f) > e / l * 0.7) fxPx(q, Math.round(x + Math.cos(an) * e), Math.round(y + Math.sin(an) * e), e < l * 0.5 ? '#ffffff' : '#ffd890'); } }
  });
  // and the blade's own light, going round
  sfkStand(T0 + m.t0, m.t1 - m.t0, -2.9e5, (q, s, t) => { if (View.F !== F0) return; const z = pndZ(a, t), P = [], sp = clamp(Math.abs(pndSeg(m, z + 0.004).A - pndSeg(m, z - 0.004).A) / 0.008 / 300, 0, 1.4), L = 0.2; if (sp < 0.12) return; for (let i = 0; i <= 26; i++) { const c = z - L * (1 - i / 26); if (c < m.t0 || c > m.t1) continue; const W = pndSeg(m, c), A = W.A * D2R, r = W.L + PND_B + 1; P.push([X - Math.sin(A) * r, Y + Math.cos(A) * r, 13 * Math.min(1, sp) * Math.pow(i / 26, 1.2)]); } if (P.length > 2) hrBlade(q, P, PND_STK, 0.1, 3, { side: 1, bits: Math.round(26 * sp) }); for (const [d, w] of [[-14, 2.6], [-27, 2], [-38, 1.8]]) if (sp > 0.5 && P.length > 6) hrStroke(q, P.slice(2, -4).map((p, i, B) => { const k = (O + d) / (O + 1); return [X + (p[0] - X) * k, Y + (p[1] - Y) * k, w * Math.pow(i / B.length, 1.1)]; }), PND_STK, 0.25, 5 + d, 1); });
  // the sea comes in after it, and everything it went through goes up
  for (const go of [0, 1]) pndAll(go ? -2.7e5 : -2.8e5, () => { for (let i = 10; i < N; i += 22) { const A = A0 - i / 2, x = X - Math.sin(A * D2R) * O, y = Y + Math.cos(A * D2R) * O; if (x < -6 || x > AW + 6) continue; const k = mat(x, y), tan = Math.atan2(Math.sin(A * D2R), Math.cos(A * D2R)) / D2R; if (!go) { if (k) a6Toss(x, y, T0 + tau[i], 12, k === 2 ? PND_WD : PND_ICE, { a: tan, fan: 44, sp: 260, g: 340, w: 16, len: 9, life: 0.7, y: -2.8e5, seed: i, hot: k === 2 ? 4.3 : 4.8 }); continue; }
    let g = 0; while (g < 1 && pndShutAt(rd, lerp(rd.big + 0.32, rd.shut, g)) < i) g += 0.01; const q1 = T0 + lerp(rd.big + 0.32, rd.shut, g); a6Toss(x, y, q1, k ? 12 : 6, k === 2 ? PND_WD : k ? PND_ICE : PND_GDT, { a: k ? -90 : tan + 180, fan: 90, sp: k ? 190 : 120, g: k ? 420 : 160, w: 20, len: k ? 6 : 4, life: 0.7, y: -2.7e5, seed: i + 5, hot: 4.9 }); } });
}
function pndRoundFx(X, V, a, t, S) {
  const { u, T0, at, play, shake } = X, rd = S.rd, B = a.blows, m = S.M.find(q => q.round), F = V.F, calm = mntCalm(), R1 = PND_L + PND_B - 47;
  at('dk', T0 + 0.3, q => { sfkDark(q, rd.shut + 0.5 - 0.3, 0.26, { in: rd.cut - 0.4, out: 0.8, y: -3.4e5, c: '#03040e' }); });
  // she comes in behind it while it's getting going, and she's still there after
  at('sh', T0 + 0.2, q => { const s = pndShip(), end = rd.shut + 1.5; a6Pic(q, end, 'back', (C, e) => { const k = smooth(clamp(e / (rd.over - 1.4), 0, 1)), g = a6On(C), o = smooth(clamp((e - rd.shut - 0.1) / 1.2, 0, 1)), x = lerp(760, 468, k) + 260 * o * o, bob = calm ? 0 : 1.6 * Math.sin(e * 1.7), y = 208 + bob; g.drawImage(s.c, Math.round(x - s.x), Math.round(y - s.y)); g.globalAlpha = 0.34; for (let j = 0; j < 40; j += 2) { const sy = s.y - 2 - j * 2; g.drawImage(s.c, 0, sy, s.c.width, 2, Math.round(x - s.x + Math.sin(e * 2.4 + j * 0.5) * (1 + j * 0.08)), Math.round(208 + 2 + j), s.c.width, 2); } g.globalAlpha = 1; }, { z: -3 }); });
  // it's that heavy that the whole place goes with it, a bit further each time
  if (!calm) at('sw', T0 + rd.st, q => a6Pic(q, rd.shut - rd.st + 0.5, 'all', C => { const z = pndZ(a, C.t), k = smooth(clamp((z - rd.st) / (rd.cut - rd.st), 0, 1)), o = z > rd.shut ? Math.exp(-(z - rd.shut) * 9) : 1, zm = 1 + 0.012 * k * o, W = pndAt(S, Math.min(z, m.t1)), d = -2.1 * k * o * Math.sin(W.A * D2R) * (z > rd.big ? Math.exp(-(z - rd.big) * 2.4) : 1); const p = a6Pad(C, 'pndw'), g = C.g; g.translate(m.x, m.y); g.rotate(d * D2R); g.scale(zm, zm); g.translate(-m.x, -m.y); g.drawImage(p, -C.P / C.S, -C.P / C.S, C.W / C.S, C.H / C.S); }, { z: 5 }));
  at('hs', T0 + rd.over - 0.34, q => { if (typeof sfkHush === 'function') sfkHush(F, q, T0 + rd.big, 0.12); });
  at('w5', T0 + m.t0 + pndWhen(m, 0) - 0.24, q => { play('pndPass', q, { k: 1.4, g: 1 }); play('pndOpen', q + 0.24, { k: 0.8, g: 1 }); }); at('w6', T0 + rd.big - 0.44, q => { play('pndPass', q, { k: 1.15, g: 1.4 }); play('pndOpen', q + 0.4, { k: 0.6, g: 1.4 }); });
  at('ri', T0 + rd.cut, () => pndRing(a, m, rd));
  // the round piece it's cut out isn't held up by anything any more: it slips, and hangs there crooked, with half the sky in it
  if (!calm) at('pc', T0 + rd.big, q => a6Pic(q, rd.shut - rd.big + 0.3, 'back', C => { const z = pndZ(a, C.t), e = z - rd.big, k = z > rd.shut ? Math.max(0, 1 - (z - rd.shut) / 0.09) : 1, an = -8.5 * k * (1 - Math.exp(-3.6 * e) * Math.cos(6.5 * e)), dy = 7 * k * (1 - Math.exp(-4 * e) * Math.cos(6 * e)); if (Math.abs(an) < 0.05) return; const p = a6Pad(C, 'pnd'), g = a6On(C); g.beginPath(); g.arc(m.x, m.y, R1 + 3, 0, TAU); g.clip(); a6All(C, '#02030a'); g.translate(m.x, m.y + dy); g.rotate(an * D2R); g.translate(-m.x, -m.y); g.drawImage(p, -C.P / C.S, -C.P / C.S, C.W / C.S, C.H / C.S); }, { z: 2 }));
  at('gr', T0 + rd.big + 0.02, q => { play('pndClang', q, { k: 0.7, g: 0.9 }); play('pndShut', q + 0.05, { k: 0.7, g: 0.8 }); shake(q, 14, 0.4); for (const h of sfkRow(F).H) a6Toss(h.x, h.y - 3, q, 16, PND_WD, { a: 60, fan: 90, sp: 240, g: 460, w: 26, len: 8, life: 0.8, hot: 4.8, y: h.y + 3, seed: h.x & 31 }); });
  at('rn', T0 + rd.big + 0.32, q => play('pndRun', q, { L: rd.shut - rd.big - 0.32 })); for (let k = 0; k < 12; k++) { let g = 0; while (g < 1 && pndShutAt(rd, lerp(rd.big + 0.32, rd.shut, g)) < k * 60 + 30) g += 0.01; at('hr' + k, T0 + lerp(rd.big + 0.32, rd.shut, g), q => play(k % 3 === 2 ? 'mntTock' : 'mntTick', q, { k: 0.8 + 0.06 * k, g: 0.6 + 0.05 * k })); }
  // and shut, where you're standing
  at('sl', T0 + rd.shut, q => { play('pndShut', q, { k: 0.8, g: 1.6 }); play('pndClang', q, { k: 0.56, g: 0.8 }); play('mntTock', q, { k: 0.6, g: 1.4 }); shake(q, 13, 0.42); const R = sfkRow(F), A = rd.am * D2R; for (const h of R.H) { a6Toss(h.x, h.y - 2, q, 26, PND_ICE, { a: -90, fan: 50, sp: 330, g: 520, w: 30, len: 10, life: 0.9, y: h.y + 3, hot: 5, seed: h.y & 31 }); a6Toss(h.x, h.y - 2, q, 9, PND_WD, { a: -90, fan: 120, sp: 220, g: 520, w: 30, len: 6, life: 0.8, y: h.y + 4, seed: h.y & 15 }); }
    sfkStand(q, 0.5, -2.6e5, (c, s) => { const f = clamp((s - 0.16) / 0.34, 0, 1), L = []; for (let i = 0; i <= 26; i++) { const b = A + (0.62 - 1.24 * i / 26), r = PND_L + PND_B - 20; L.push([m.x - Math.sin(b) * r, m.y + Math.cos(b) * r, (3 + 11 * Math.sin(Math.PI * i / 26)) * (1 - 0.8 * f)]); } hrStroke(c, L, PND_GDT, f, 4, 1); hrStroke(c, L.map(p => [p[0] + 5, p[1] - 4, p[2] * 0.5]), PND_ICE, f, 7, 1); }); });
  B.forEach((b, i) => X.hit(i, h => { if (h.def.pndK != null) shake(h.L, 5, 0.16); }));
}
// the ones it goes through are swept along with it, and set down again
{ const k0 = (s, L) => (s <= 0 || s >= L ? 0 : s < L * 0.26 ? easeOut(s / (L * 0.26)) : 1 - smooth((s - L * 0.26) / (L * 0.74)));
  SE5_POS.push((v, t, o) => { const F = View.F, a = F && F.act; if (!a || a.id !== 'pndRound' || !a.sf || !a.sf.rd) return null; let x = 0, up = 0; for (const b of a.blows) { if (!(b.def.pndB || b.def.pndS) || (b.tgt || a.target) !== v.u || !b.grade || b.grade === 'dodge' || b.key === 'dodge') continue; const c = b.grade === 'clean' ? 0.16 : 1, s = t - b.L, L = 0.78; if (s <= 0 || s >= L) continue; x += (b.def.pndB ? 34 : -20) * c * k0(s, L); up += (b.def.pndB ? 20 : 30) * c * Math.sin(Math.PI * clamp(s / 0.44, 0, 1)); } if (!x && !up) return null; return { x: (o && o.x != null ? o.x : v.x) + x, y: o && o.y != null ? o.y : v.y, up: ((o && o.up) || 0) + up }; }); }
