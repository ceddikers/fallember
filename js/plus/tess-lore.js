'use strict';
// ONE MORE HIT FOR THE MOVES TESS LEARNED FROM MONSTERS (2026-12-29, docs/plan/91-every-move-again-tess.md).
// When every shot was clean, the monster she learned it from turns up itself, grown out of bark, moss and leaves, and shows them how it's really done; and she does it along with it.
// The moves themselves, up to there, are in js/plus/tess-lore-a.js to -d.js (TeM.lore, at the end of this file). Where one of those isn't there, PtK's oldLook keeps everything before the extra hit as it always was. M: { k the monster, pose [[z, its pose, in, ease]], at(S, z) → { x, y, up, sc, roll, flip }, from .. gone: when it comes together and apart, all in seconds
// before and after the hit (z 0) }.
if (typeof PtK !== 'undefined' && typeof TeM !== 'undefined' && typeof LORE !== 'undefined' && typeof DuoFoe !== 'undefined' && typeof View !== 'undefined' && !TeM.OLD) (() => {
  const s01 = TeL.s01, out = TeL.out, C = {}, FPS = 24;
  const ICE = ['#0e2a3c', '#1c5070', '#3c8cb4', '#78c4dc', '#b8ecf0', '#eafcf8', '#ffffff'], BOLT = ['#142050', '#2c4a9c', '#5a7ae0', '#8cb0ff', '#c4dcff', '#f0f8ff', '#ffffff'];
  // one picture of the monster in green, at its own time z; kept, and made a few at a time while she's still drawing her bow (warm)
  const pic = (M, z) => { const n = Math.round(clamp(z, M.from, M.gone + 0.36) * FPS), L = C[M.id] || (C[M.id] = {}); if (L[n]) return L[n]; const A = ART[M.k], K = M.K || (M.K = M.pose.map(k => ({ t: k[0], pose: k[1], in: k[2] == null ? 0.1 : k[2], ease: k[3] }))), p = Object.assign({}, poseAt(K, A.poses, A.rest || 'idle', n / FPS)), st = {}; A.draw(Object.assign({}, p), st, { tint: null, live: A.live && A.liveStill ? A.liveStill(p) : null }); const m = grown(st, M); const e = { m, roll: p.roll || 0, piv: p.piv || 20, fl: !!p.fl && !M.asIs }; if (M.hand) e.low = low(m); return (L[n] = e); };
  // that monster, grown: bark where it's hard, leaves lying over each other where it's soft (its own light and dark kept), a dark edge under it, light on its back, and its eyes lit
  const BK = ['#120a06', '#26170d', '#432a19', '#664225', '#8c6238', '#b98f58'], LF = ['#0a150a', '#15290f', '#284618', '#446a22', '#6e9632', '#a6c652'], EYE = ['#ffb83c', '#ffe9a0'];
  const grown = (st, M) => {
    const { c, g, im } = DuoFoe.px(st), D = new Uint32Array(im.data.buffer), P = im.data, W = st.w, H = st.h, n = D.length, Y = new Float32Array(n), b = Duo.ramp(BK), l = Duo.ramp(LF), ey = Duo.ramp(EYE), A = i => i >= 0 && i < n && P[i * 4 + 3] >= 60, k = st.sc || 1, ox = Math.round(st.ox / k), oy = Math.round(st.oy / k); let lo = 255, hi = 0;
    for (let i = 0; i < n; i++) if (A(i)) { const y = Y[i] = P[i * 4] * 0.35 + P[i * 4 + 1] * 0.5 + P[i * 4 + 2] * 0.15; if (y < lo) lo = y; if (y > hi) hi = y; }
    const Q = new Uint32Array(n), wood = M.wood == null ? 0.5 : M.wood, I = new Float64Array((W + 1) * (H + 1)), N = new Uint32Array((W + 1) * (H + 1)), T = new Int16Array(n);
    for (let y = 0; y < H; y++) for (let x = 0, a = 0, m = 0; x < W; x++) { const i = y * W + x, o = A(i); if (o) { a += Y[i]; m++; } I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + a; N[(y + 1) * (W + 1) + x + 1] = N[y * (W + 1) + x + 1] + m; T[i] = o ? (y ? T[i - W] : 0) + 1 : 0; }
    // how light it is where it was, against what's round it (so its shape stays: the lines in it, its ribs, its folds)
    const mean = (x, y, q) => { const x0 = Math.max(0, x - q), x1 = Math.min(W, x + q + 1), y0 = Math.max(0, y - q) * (W + 1), y1 = Math.min(H, y + q + 1) * (W + 1), m = N[y1 + x1] - N[y0 + x1] - N[y1 + x0] + N[y0 + x0]; return m ? (I[y1 + x1] - I[y0 + x1] - I[y1 + x0] + I[y0 + x0]) / m : 0; }, hot = i => { const v = P[i * 4 + 3] >= 60 ? Math.max(P[i * 4], P[i * 4 + 1], P[i * 4 + 2]) - Math.min(P[i * 4], P[i * 4 + 1], P[i * 4 + 2]) : 0; return v > 110 && Y[i] > 120; };
    for (let i = 0; i < n; i++) {
      if (!A(i)) continue; const x = i % W, y = (i / W) | 0, X = x + ox + 400, V = y + oy + 400, u0 = (Y[i] - lo) / Math.max(1, hi - lo), loc = (Y[i] - mean(x, y, 5)) / Math.max(24, (hi - lo) * 0.4), u = clamp(0.24 + 0.5 * Math.pow(u0, 0.75) + 0.42 * loc, 0, 1), top = !A(i - W) ? 1 : !A(i - 2 * W) ? 0.5 : 0, low = !A(i + W) || (x > 0 && !A(i - 1) && u < 0.5) || (x < W - 1 && !A(i + 1) && u < 0.5);
      if (M.eyes !== false && y < H * 0.5 && hot(i)) { let m = 0; for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) if (x + c >= 0 && x + c < W && y + a >= 0 && y + a < H && hot(i + a * W + c)) m++; if (m < 11) { Q[i] = ey[Y[i] > 190 ? 1 : 0]; continue; } }
      if (low || loc < -0.62) { Q[i] = b[0]; continue; }
      if (Duo.nz(X * 0.06, V * 0.07) * 0.62 + Duo.nz(X * 0.3 + 7, V * 0.24) * 0.2 + 0.3 * clamp(1 - T[i] / 16, 0, 1) < wood) { const f = Duo.nz(X * 0.42, V * 0.07 + 5), e = 0.6 + u * 3.6 + top * 1.1 + (f > 0.62 ? 0.8 : f < 0.36 ? -1.3 : 0); Q[i] = b[clamp(Math.round(e), 1, 5)]; continue; }
      // the leaf this is on: the one whose tip hangs lowest over it
      let z = -1, q = 0; const cy = Math.floor(V / 4); for (let j = 0; j >= -2; j--) for (let h = -1; h <= 1; h++) { const r = cy + j, w = Math.floor((X + (r & 1) * 3) / 6) + h, a = hash2(w, r, 91), lx = w * 6 - (r & 1) * 3 + 3 + (a - 0.5) * 3, ly = r * 4 + (hash2(w, r, 92) - 0.5) * 2, dy = (V - ly) / 7.5, dx = X - lx - (a - 0.5) * 2 * dy; if (dy < 0 || dy > 1) continue; const wd = 3.4 * Math.sin(Math.PI * Math.min(1, dy * 0.86 + 0.12)); if (Math.abs(dx) > wd) continue; const zz = ly; if (zz > z) { z = zz; q = Math.abs(dx) < 0.5 ? 0.5 : dx < 0 ? 0.35 : -0.5; if (dy > 0.8) q += 0.4; if (Math.abs(dx) > wd - 0.8 && dx > 0) q -= 0.9; q += (a - 0.5) * 1.3; } }
      Q[i] = l[clamp(Math.round(z < 0 ? 0.4 + u * 1.6 : 0.8 + u * 3.3 + q + top * 1.2), 0, 5)];
    }
    D.set(Q); g.putImageData(im, 0, 0); return { c, w: W, h: H, ox: st.ox, oy: st.oy, sc: st.sc, drawn: 0 };
  };
  // where the lowest bit of it is, from its own place on the floor (a hand that reaches down)
  const low = m => { const w = m.w, h = m.h, k = m.sc || 1, d = m.c.getContext('2d').getImageData(0, 0, w, h).data; let y1 = h - 1; const row = y => { let s = 0, n = 0; for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 80) { s += x; n++; } return n > 1 ? s / n : null; }; while (y1 > 0 && row(y1) == null) y1--; let y0 = 0; while (y0 < y1 && row(y0) == null) y0++; const c = row(Math.max(0, y1 - 5)); return [m.ox + (c == null ? w / 2 : c) * k, m.oy + y1 * k, m.oy + (y0 + y1) / 2 * k]; };
  const warm = M => { const L = C[M.id] || {}, a = Math.round(M.from * FPS), b = Math.round((M.gone + 0.36) * FPS); for (let n = a; n <= b; n++) if (!L[n]) { pic(M, n / FPS); return; } };
  // how it comes together and goes to pieces: leaf by leaf (8 steps)
  const MASK = []; const mask = n => { if (MASK[n]) return MASK[n]; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#000'; for (let i = 0; i < 26 * 26; i++) { const X = (i % 26) * 5, Y = Math.floor(i / 26) * 5; if (hash2(i, 4, 61) * 8 < n) for (let k = -2; k <= 3; k++) { const w = k < 0 ? 3 + k : 4 - k; g.fillRect(X + k, Y - (w >> 1) + (i % 3), 1, w + 1); } } if (n >= 8) g.fillRect(0, 0, 128, 128); return (MASK[n] = c); };
  let SC = null; const BW = 420, BH = 440;
  const beast = (q, S, M, z) => {
    if (z < M.from || z > M.gone + 0.34) return; const o = M.at(S, z), f = pic(M, z), sc = o.sc || 1, n = Math.round(8 * Math.max(M.burst ? 0 : 1 - s01((z - M.from) / 0.26), s01((z - M.gone) / 0.34))), O = { flip: (o.flip == null ? S.d > 0 : o.flip) !== f.fl, sc, roll: (f.roll + (o.roll || 0)) * D2R, piv: f.piv }, y = o.y - (o.up || 0);
    const put = (g, x, Y) => Duo.blit(g, f.m, x, Y, O);
    if (n <= 0) { put(q, o.x, y); return; } if (n >= 8) return; if (!SC) { SC = document.createElement('canvas'); SC.width = BW; SC.height = BH; } const g = SC.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, BW, BH); put(g, BW / 2, BH - 40); g.globalCompositeOperation = 'destination-out'; const m = mask(n); for (let X = 0; X < BW; X += 128) for (let Y = 0; Y < BH; Y += 128) g.drawImage(m, X, Y); g.globalCompositeOperation = 'source-over'; q.drawImage(SC, Math.round(o.x) - BW / 2, Math.round(y) - BH + 40);
  };
  // the leaves it's made of: they fly in to it, trail off it when it's fast, and are left when it's gone
  const leaves = (B, S, M, z) => {
    const box = o => { const A = ART[M.k], sc = o.sc || 1; return [o.x, o.y - (o.up || 0) - (A.hitY || 30) * sc * 0.9, (M.w || 34) * sc, (M.h || 26) * sc]; };
    if (!M.burst && z > M.from - 0.12 && z < M.from + 0.34) { const b = box(M.at(S, Math.max(z, M.from))); for (let i = 0; i < 26; i++) { const h = n => hash2(i, n, S.seed + 11), u = clamp((z - M.from + 0.12 - 0.1 * h(1)) / 0.32, 0, 1); if (u <= 0 || u >= 1) continue; const a = h(2) * TAU + 2.6 * (1 - u), r = 78 * (1 - u) ** 1.5 * (0.6 + 0.6 * h(3)); B.leaf(b[0] + (h(4) - 0.5) * 2 * b[2] * u + Math.cos(a) * r, b[1] + (h(5) - 0.5) * 2 * b[3] * u + Math.sin(a) * r * 0.7, 5 + 3 * h(6), a + 2 + u * 3, 0.5 + 0.5 * Math.sin(z * 20 + i), TeL.L); } }
    for (let i = 0; i < 30; i++) { const t0 = M.from + 0.2 + i * 0.045; if (t0 > M.gone || z < t0 || z > t0 + 0.5) continue; const a = M.at(S, t0), c = M.at(S, t0 - 0.03), v = Math.hypot(a.x - c.x, (a.up || 0) - (c.up || 0)); if (v < 3.5) continue; const b = box(a), d = z - t0, h = n => hash2(i, n, S.seed + 23); B.leaf(b[0] + (h(1) - 0.5) * b[2] - (a.x - c.x) * 2 * d, b[1] + (h(2) - 0.5) * 2 * b[3] + 26 * d + 30 * d * d, (5 + 3 * h(3)) * (1 - d * 1.1), h(4) * 6 + d * 7, 0.5 + 0.5 * Math.sin(d * 16 + i), TeL.L); }
    const g = z - M.gone; if (g > 0 && g < 1.1) { const o = M.at(S, M.gone), b = box(o); B.fling(b[0], b[1], g, 30, { a: M.blow == null ? -60 : M.blow, fan: 150, v: 86, g: 60, s: 7, life: 1.0, floor: S.tgt.y + 6, R: TeL.L, seed: S.seed + 5, w: b[2] * 1.6, h: b[3] * 1.8 }); }
  };
  const hw = S => { const v = S.foe().v, st = v.st || {}; return clamp((st.w || 60) * (st.sc || 1) * 0.36, 16, 72); }, ty = S => S.tgt.y, tx = S => S.tgt.x;
  const mid = S => { const L = S.J ? S.J.L : [S.tgt]; let x = 0, y = -1e9; for (const f of L) { x += f.x; y = Math.max(y, f.y); } return { x: x / L.length, y, x0: Math.min(...L.map(f => f.x)), x1: Math.max(...L.map(f => f.x)) }; };
  const rope = (B, a, b, sag, W = TeL.K) => { const K = Duo.ramp(W), N = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4); for (let i = 0; i <= N; i++) { const s = i / N, x = lerp(a[0], b[0], s), y = lerp(a[1], b[1], s) + sag * 4 * s * (1 - s), c = (i % 6) < 3 ? 4 : 2; B.put(x, y - 1, K[0]); B.put(x, y + 2, K[0]); B.put(x, y, K[c + 1]); B.put(x, y + 1, K[c]); } };
  const bolt = (B, P, w, seed, k = 1) => { let p = P[0]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = Math.max(2, Math.round(L / 11)); for (let j = 1; j <= n; j++) { const s = j / n, o = i === P.length - 1 && j === n ? 0 : (hash2(i * 9 + j, seed, 77) - 0.5) * 15, c = [lerp(a[0], b[0], s) - (b[1] - a[1]) / L * o, lerp(a[1], b[1], s) + (b[0] - a[0]) / L * o]; B.needle(p[0], p[1], c[0], c[1], w, BOLT, { ex: 0.15, v: k }); if (hash2(j, seed, 5) > 0.62) B.needle(c[0], c[1], c[0] + (hash2(j, seed, 6) - 0.5) * 34, c[1] + 6 + 18 * hash2(j, seed, 7), w * 0.5, BOLT, { v: k * 0.9, peak: 0.05 }); p = c; } } };
  const near = (S, o = {}) => { const X = S.x, x = tx(S) - S.d * (o.dx == null ? 34 : o.dx), y = ty(S) - (o.dy == null ? 40 : o.dy), z = o.z || 2.0, w = o.wide || 1.55; return [[X - (o.t0 || 0.76)], [X - (o.t1 || 0.4), lerp(S.x0, tx(S), o.at || 0.62), y + 2, w, 'io'], [X - 0.06, lerp(S.x0, tx(S), (o.at || 0.62) + 0.06), y, w * 1.04, 'lin'], [X + 0.05, x, y, z, 'out'], [X + (o.hold || 0.5), x, y - 2, z * 0.97, 'lin'], [X + (o.back || 0.95)]]; };
  const wide = (S, o = {}) => { const m = mid(S), X = S.x, z = clamp(AW / (m.x1 - m.x0 + (o.pad || 330)), 1.0, o.z || 1.5), x = lerp(m.x, AW / 2, 0.3), y = m.y - (o.dy == null ? 58 : o.dy); return [[X - 0.76], [X - 0.36, x - S.d * 30, y, z, 'io'], [X - 0.04, x - S.d * 18, y, z * 1.02, 'lin'], [X + 0.05, x, y + 4, z * 1.1, 'out'], [X + 0.52, x + S.d * 4, y, z * 1.07, 'lin'], [X + 1.0]]; };
  const ALL = {};
  const learnt = (id, M) => {
    if (!MOVES[id] || !ART[M.k]) return; M.id = id; ALL[id] = M; const old = M.old || 0.8;
    TeM.fin(id, M.gap, Object.assign({ wt: 12, wind: -0.1, keys: M.keys }, M.def), { tail: M.tail || [[0.6, 'settle', 0.24], [0.94, 'idle', 0.24]], end: M.end || 1.05, note: M.note });
    PtK.add(id, {
      oldLook: old, quiet: ['x'], after: 0.9, stops: { x: M.stop || 0.15 },
      foes(S, J) { if (S.x) M.foes(S, J, S.x); }, cam: S => (S.x ? M.cam(S) : [[0]]), ev: S => (S.x ? M.ev.map(e => [S.x + e[0], e[1]]) : []), dark: M.dark ? S => (S.x ? M.dark.map(e => [S.x + e[0], e[1]]) : [[0, 0]]) : null, tint: M.tint,
      tick(S, T) { if (S.x) { if (T < S.x + M.gone) warm(M); } else if (T > 0.3 && !(S.g.includes(0))) warm(M); },
      mid: S => [{ y: (T, s) => { if (!s.x) return 0; const z = T - s.x, y = M.at(s, clamp(z, M.from, M.gone)).y; return y + (M.z == null ? 1.5 : M.z); }, draw(q, T, s) { if (!s.x) return; beast(q, s, M, T - s.x); if (M.with) TeL.sheet(q, B => M.with(B, s, T - s.x)); } }],
      back: M.back ? (q, T, S) => { if (S.x) TeL.sheet(q, B => M.back(B, S, T - S.x, q)); } : null, floor: M.floor ? (q, T, S) => { if (S.x) TeL.sheet(q, B => M.floor(B, S, T - S.x, q)); } : null,
      front(q, T, S) { if (!S.x) return; const z = T - S.x; if (z < M.from - 0.2) return; TeL.sheet(q, B => { leaves(B, S, M, z); if (M.front) M.front(B, S, z, q); }); },
      hit(S, i, g) { if (i === 'x' && g) M.hit(S); },
    });
  };
  // -- her: whatever it does, she does
  TeM.P({
    lcRun: { from: 'idle', ff: 12, fb: -9, drop: 4, lean: 6, tip: 4, lHx: 12, lHy: -19, wa: 60, rEx: 6, rEy: -19, rHx: 13, rHy: -16 }, lcToss: { from: 'idle', ff: 7, fb: -6, lean: -4, tip: -16, lHx: 9, lHy: -32, wa: 80, rEx: 5, rEy: -27, rHx: 11, rHy: -34 },
    lcWgU: { from: 'idle', ff: 4, fb: -4, lean: -2, tip: -12, lHx: 11, lHy: -36, wa: 90, rEx: -7, rEy: -28, rHx: -12, rHy: -36 }, lcWgD: { from: 'idle', ff: 9, fb: -7, drop: 6, lean: 5, tip: 4, lHx: 12, lHy: -12, wa: 20, rEx: -7, rEy: -17, rHx: -13, rHy: -11 },
    lcHlA: { from: 'idle', ff: 11, fb: -7, drop: 4, lean: 4, tip: 0, lHx: 13, lHy: -17, wa: 60, rEx: 6, rEy: -19, rHx: 14, rHy: -20 }, lcHlB: { from: 'idle', ff: 14, ffy: 5, fb: -10, drop: 8, lean: -11, tip: -10, lHx: 2, lHy: -15, wa: 50, rEx: -10, rEy: -19, rHx: -9, rHy: -16 },
    lcBtC: { from: 'idle', ff: 8, fb: -8, drop: 5, lean: -4, tip: 0, lEx: -3, lEy: -24, lHx: -8, lHy: -27, wa: -40, rEx: -8, rEy: -22, rHx: -10, rHy: -26 }, lcBtS: { from: 'idle', ff: 12, fb: -8, drop: 5, lean: 5, tip: 2, lHx: 15, lHy: -22, wa: 88, rEx: 6, rEy: -19, rHx: 12, rHy: -19 }, lcBtF: { from: 'idle', ff: 12, fb: -7, drop: 3, lean: 1, tip: -10, lHx: 5, lHy: -34, wa: 150, rEx: 6, rEy: -26, rHx: 7, rHy: -32 },
    lcIn: { from: 'idle', ff: 6, fb: -5, lean: -5, tip: -12, rEx: -4, rEy: -22, rHx: -2, rHy: -15 }, lcBlow: { from: 'idle', ff: 9, fb: -7, drop: 3, lean: 8, tip: 6, rEx: 9, rEy: -22, rHx: 13, rHy: -31 },
    lcUp: { from: 'idle', ff: 5, fb: -5, lean: -2, tip: -18, lHx: 8, lHy: -35, wa: 90, rEx: 5, rEy: -31, rHx: 7, rHy: -42 }, lcDn: { from: 'idle', ff: 11, fb: -8, drop: 9, lean: 8, tip: 12, lHx: 14, lHy: -12, wa: 40, rEx: 8, rEy: -15, rHx: 13, rHy: -7 },
    lcBk: { from: 'idle', ff: 5, fb: -5, lean: -1, tip: -2, rEx: -8, rEy: -28, rHx: -7, rHy: -39 }, lcSh: { from: 'idle', ff: 5, fb: -5, lean: 1, tip: 8, rEx: -8, rEy: -24, rHx: -5, rHy: -29 },
    lcThC: { from: 'idle', ff: 9, ffy: 6, fb: -8, lean: -7, tip: -8, lHx: 11, lHy: -26, wa: 30, rEx: -10, rEy: -25, rHx: -12, rHy: -33 }, lcThF: { from: 'idle', ff: 13, fb: -9, drop: 6, lean: 8, tip: 4, lHx: 8, lHy: -16, wa: 20, rEx: 9, rEy: -18, rHx: 16, rHy: -15 },
  });

  // ---------------------------------------------------------------- GORE SHOT, the Tusker: it runs past her, gets its tusks under them, and up they go
  learnt('goreShot', {
    k: 'tusker', gap: 1.3, def: { str: 1.1, wt: 16 }, from: -0.8, gone: 0.6, blow: -20, w: 40, h: 20,
    keys: [[-0.74, 'teWh', 0.16], [-0.44, 'teWh', 0.1], [-0.3, 'lcRun', 0.12, 'in'], [-0.04, 'lcRun', 0.1], [0.03, 'lcToss', 0.07, 'in'], [0.4, 'lcToss', 0.2]],
    pose: [[-0.8, 'idle', 0.1], [-0.6, 'rkNose', 0.12], [-0.44, 'rkBack', 0.12], [-0.34, 'trot1', 0.08], [-0.26, 'trot2', 0.08], [-0.18, 'trot3', 0.08], [-0.06, 'rkPush', 0.1], [0, 'rkHook', 0.05, 'in'], [0.1, 'rkToss', 0.08, 'out'], [0.36, 'rkStick', 0.16], [0.6, 'rkDrop', 0.18]],
    at(S, z) { const D = S.d, a = S.x0 + D * 40, b = tx(S) - D * (hw(S) + 34), u = clamp((z + 0.42) / 0.42, 0, 1); return { x: z < 0 ? lerp(a, b, u ** 1.7) - D * 7 * Math.sin(clamp((z + 0.66) / 0.24, 0, 1) * Math.PI) : b + D * 18 * out(z / 0.14), y: lerp(S.y0 - 9, ty(S) + 1, s01(u * 1.2)), sc: 1.15 }; },
    foes(S, J, X) { const i = TeM.me(S, J), L = J.of(i); J.up(i, X, { t: 0.42, h: 118, dx: S.d * 16, spin: -S.d * 400 }); J.home(i, X + 0.98, 0.36); }, cam: S => near(S, { dx: 26, dy: 52, z: 1.85 }), end: 1.4, tail: [[0.7, 'settle', 0.24], [1.0, 'idle', 0.24]],
    ev: [[-0.72, s => s.snd('teWhistle')], [-0.62, s => s.snd('tSnort')], [-0.34, s => { s.snd('reSgBargeS'); s.shake(2, 0.4); }], [-0.3, s => Fx.dust({ x: s.x0 + s.d * 20, y: s.y0 + 8, dir: -s.d, n: 9, t0: View.F.t })], [-0.12, s => Fx.dust({ x: tx(s) - s.d * 110, y: ty(s), dir: -s.d, n: 9, t0: View.F.t })]],
    hit(S) { S.snd('teSlam', 0.9); S.snd('teCrack'); S.shake(8, 0.44); Fx.dust({ x: tx(S), y: ty(S), dir: S.d, n: 12, t0: View.F.t }); },
    front(B, S, z) { if (z > 0) { const f = S.foe(); B.chips(tx(S) - S.d * 6, ty(S) - 6, z, 22, { a: -90, fan: 70, v: 190, g: 420, s: 2.2, life: 0.8, floor: ty(S) + 4, R: TeL.W, seed: 4 }); } if (z > -0.02 && z < 0.34) { const x = tx(S) - S.d * (hw(S) - 6), y = ty(S); TeL.gust(B, SiL.curve([[x - S.d * 34, y - 10], [x + S.d * 4, y - 14], [x + S.d * 20, y - 60], [x + S.d * 6, y - 122]], 30), clamp((z - 0.08) / 0.24, 0, 1), clamp(z / 0.1, 0, 1), { n: 3, gap: 8, W: 3.4, t: z, seed: 3, R: TeL.L }); } },
  });

  // ---------------------------------------------------------------- WINGBEAT, the Duskwing: down over all of them, claws first
  learnt('wingbeat', {
    k: 'duskwing', gap: 1.3, def: { str: 0.42, mag: 0.36, wt: 8, all: true }, from: -0.82, gone: 0.36, blow: -40, w: 30, h: 34, z: 14,
    keys: [[-0.74, 'teWh', 0.16], [-0.5, 'lcWgU', 0.16], [-0.12, 'lcWgU', 0.2], [0, 'lcWgD', 0.09, 'in'], [0.36, 'lcWgD', 0.2]],
    pose: [[-0.82, 'glide', 0.1], [-0.6, 'rakeBack63', 0.16], [-0.42, 'rakeHang63', 0.14], [-0.2, 'rakeTop63', 0.16], [-0.02, 'rake1', 0.12, 'in'], [0.16, 'rake1F', 0.12, 'out'], [0.4, 'flyOut', 0.2]],
    at(S, z) { const m = mid(S), D = S.d, x0 = S.x0 + D * 50, y0 = 150; if (z < -0.24) { const u = (z + 0.82) / 0.58; return { x: x0 + D * 16 * u, up: y0 + 10 * Math.sin(u * 5), y: m.y, sc: 1.7 }; } const u = (z + 0.24) / 0.24, x = z < 0 ? lerp(x0 + D * 16, m.x - D * 24, u * u * 0.4 + u * 0.6) : m.x - D * 24 + D * 620 * z * (1 - 0.35 * z); return { x, up: z < 0 ? lerp(y0, 6, Math.sin(u * Math.PI / 2)) : 6 + 330 * z * z + 40 * z, y: m.y, sc: 1.7, roll: z > 0 ? -14 * Math.min(1, z * 4) : 10 * u }; },
    foes(S, J, X) { const m = mid(S); J.each((i, L) => { const t = X + clamp((L.x - m.x) * S.d / 700, -0.1, 0.18); J.up(i, t, { t: 0.36, h: 76 + 12 * (i % 3), dx: S.d * 20, spin: S.d * 300 }); J.home(i, X + 0.94 + 0.03 * i, 0.38); }); }, cam: S => wide(S, { dy: 74 }), end: 1.4, tail: [[0.7, 'settle', 0.24], [1.0, 'idle', 0.24]],
    ev: [[-0.72, s => s.snd('teWhistle')], [-0.6, s => s.snd('dFlap')], [-0.3, s => s.snd('dScreech')], [-0.18, s => s.snd('dDive')], [0.2, s => s.snd('dFlap')]],
    hit(S) { S.snd('teGale'); S.snd('teFlutter', 1, 0.1); S.shake(7, 0.46, S.d); const m = mid(S); for (let i = 0; i < 3; i++) Fx.dust({ x: lerp(m.x0, m.x1, i / 2), y: m.y, dir: S.d, n: 8, t0: View.F.t }); },
    front(B, S, z) { if (z < -0.14 || z > 0.5) return; const m = mid(S), P = []; for (let i = 0; i <= 26; i++) { const o = this.at(S, -0.22 + i * 0.024); P.push([o.x, o.y - o.up - 44]); } TeL.gust(B, P, clamp((z - 0.02) / 0.36, 0, 1), clamp((z + 0.16) / 0.42, 0, 1), { n: 5, gap: 15, W: 4.2, t: z, seed: 6, R: TeL.L }); },
  });

  // ---------------------------------------------------------------- TETHER SHOT, the Sackhead: it has the rope now, and it pulls
  learnt('tetherShot', {
    k: 'sackhead', gap: 1.4, def: { str: 1.0, wt: 14 }, from: -0.86, gone: 0.62, blow: 180, w: 24, h: 22, z: 1,
    keys: [[-0.72, 'lcHlA', 0.2], [-0.42, 'lcHlB', 0.2], [-0.26, 'lcHlA', 0.14], [-0.08, 'lcHlA', 0.1], [0.01, 'lcHlB', 0.08, 'in'], [0.44, 'lcHlB', 0.2]],
    pose: [[-0.86, 'skHaulA', 0.1], [-0.56, 'skHaulA', 0.16], [-0.38, 'skHaulB', 0.14], [-0.2, 'skHaulA', 0.14], [-0.06, 'skHaulB', 0.12], [0.01, 'skHaul', 0.06, 'in'], [0.14, 'skHaulF', 0.1, 'out'], [0.56, 'skHaulB', 0.24]],
    at: (S, z) => ({ x: tx(S) - S.d * (hw(S) + 78 + (z > 0 ? 8 * out(z / 0.12) : 0)), y: ty(S) + 3, sc: 1.35 }),
    foes(S, J, X) { const i = TeM.me(S, J), L = J.of(i), w = L.w; J.carry(i, X - 0.5, T => { const z = T - X; return { x: L.x - S.d * w * (z < -0.3 ? 5 * s01((z + 0.5) / 0.14) : 5 - 3 * s01((z + 0.3) / 0.1) + 6 * s01((z + 0.14) / 0.1)), up: 0, roll: -S.d * 5 * Math.sin((z + 0.5) * 9), air: false, hurt: 0.5 }; }); J.go(i, X, { x: L.x - S.d * 42, up: 10, t: 0.12, spin: -S.d * 74, then: 'fall' }); J.home(i, X + 0.9, 0.42); },
    cam: S => near(S, { dx: 58, dy: 36, z: 2.05, at: 0.7 }), end: 1.4, tail: [[0.7, 'settle', 0.24], [1.0, 'idle', 0.24]],
    ev: [[-0.84, s => s.snd('teTight')], [-0.42, s => s.snd('teTight')], [-0.1, s => s.snd('teTight')], [0, s => s.snd('sqYank')]],
    hit(S) { S.snd('teSlam', 0.8); S.shake(7, 0.4, -S.d); Fx.dust({ x: tx(S) - S.d * 30, y: ty(S), dir: -S.d, n: 13, t0: View.F.t }); },
    front(B, S, z) { if (z < -0.62 || z > 0.6) return; const o = this.at(S, z), f = S.foe(), a = [o.x + S.d * (z > 0 ? 0 : 9), o.y - 45], b = [f.x - S.d * (hw(S) * 0.35), f.y - f.up - f.h * 0.42], t = z < -0.5 ? 0 : z < 0.02 ? 1 : 0.9 - z, k = s01((z + 0.62) / 0.12); rope(B, a, [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], z > 0.02 ? 16 * Math.min(1, z * 5) : 9 * (1 - t) + 1.4 * Math.sin(z * 90) * (z > -0.42 ? 1 : 0)); },
  });

  // ---------------------------------------------------------------- BURROW SHOT, the Rockjaw: she stamps twice. Something under the floor hears it
  learnt('burrowShot', {
    k: 'rockjaw', burst: true, gap: 1.36, def: { str: 1.0, wt: 14 }, from: -0.06, gone: 0.74, blow: -90, w: 26, h: 34, z: 3,
    keys: [[-0.92, 'tePiU', 0.14], [-0.8, 'tePiD', 0.07, 'in'], [-0.64, 'tePiU2', 0.14], [-0.52, 'tePiD', 0.07, 'in'], [-0.1, 'tePiD', 0.1], [0.02, 'lcUp', 0.1, 'out'], [0.44, 'lcUp', 0.2]], old: 0.95,
    pose: [[-0.06, 'ruSpear', 0.05], [0.01, 'ruRise', 0.06, 'in'], [0.12, 'ruTower', 0.1, 'out'], [0.34, 'ruTower2', 0.16], [0.52, 'ruLook', 0.14], [0.7, 'ruFold', 0.16], [0.9, 'ruDown', 0.14]],
    at: (S, z) => ({ x: tx(S) - S.d * 3, y: ty(S) + 2, up: z < 0.02 ? -8 * (1 - (z + 0.06) / 0.08) : -3 * s01((z - 0.62) / 0.3), sc: 1.6 * clamp(TeM.k(S.foe()), 0.85, 1.25) }),
    foes(S, J, X) { const i = TeM.me(S, J), L = J.of(i); J.up(i, X, { t: 0.44, h: 134, dx: S.d * 30, spin: S.d * 420 }); J.home(i, X + 1.02, 0.38); }, cam: S => near(S, { dx: 18, dy: 58, z: 1.75, t0: 0.9, t1: 0.5 }), end: 1.44, tail: [[0.72, 'settle', 0.24], [1.02, 'idle', 0.24]],
    ev: [[-0.8, s => { s.snd('ogStep'); Fx.dust({ x: s.x0 + s.d * 8, y: s.y0, dir: s.d, n: 6, t0: View.F.t }); s.shake(2, 0.12); }], [-0.52, s => { s.snd('ogStep'); Fx.dust({ x: s.x0 + s.d * 8, y: s.y0, dir: s.d, n: 6, t0: View.F.t }); s.shake(2.5, 0.12); }], [-0.44, s => s.snd('rjRumble')], [0.76, s => s.snd('rjScrabble')]],
    hit(S) { S.snd('rjBurst'); S.snd('teSlam', 1); S.shake(10, 0.5); for (const d of [1, -1]) Fx.dust({ x: tx(S), y: ty(S) + 2, dir: d, n: 13, t0: View.F.t }); },
    floor(B, S, z) { // the floor humps up along the way it comes, and falls in behind it
      const u = clamp((z + 0.46) / 0.44, 0, 1), W = Duo.ramp(TeL.W), a = [S.x0 + S.d * 14, S.y0 + 3], b = [tx(S), ty(S) + 1], N = 26, end = 1 - s01((z - 0.7) / 0.4); if (z < -0.46 || end <= 0) return; for (let i = 0; i <= N * u; i++) { const s = i / N, x = lerp(a[0], b[0], s) + 4 * Math.sin(i * 1.7), y = lerp(a[1], b[1], s), l = (u - s) * 0.44, h = (l < 0.08 ? l / 0.08 : Math.max(0.3, 1 - (l - 0.08) * 3)) * (8 + 5 * hash2(i, 2, 3)) * end, r = 10 + 4 * hash2(i, 1, 3); for (let X = -r; X <= r; X++) { const e = X / r, H = h * Math.sqrt(1 - e * e); for (let Y = -H; Y <= 1.6; Y++) B.put(x + X, y + Y, W[Y > 0.4 ? 0 : Y < -H + 1.4 ? 3 : Math.abs(e + 0.2 * Math.sin(i * 3)) < 0.1 ? 0 : ((X * 3 + Y * 5 + i * 7) & 3) === 0 ? 1 : e < 0 ? 2 : 1], 0.3); } } },
    front(B, S, z) { if (z > 0) { B.chips(tx(S), ty(S), z, 34, { a: -90, fan: 100, v: 250, g: 560, s: 3.2, life: 1.0, floor: ty(S) + 5, R: TeL.W, seed: 8, w: 44, h: 8 }); } },
  });

  // ---------------------------------------------------------------- POP FLY, the Ogre: out of the ground. A while later they come down again
  learnt('popFly', {
    k: 'ogre', gap: 1.4, def: { str: 1.5, wt: 20 }, from: -0.84, gone: 0.8, blow: -120, w: 34, h: 38, z: 3,
    keys: [[-0.6, 'lcBtC', 0.22], [-0.12, 'lcBtC', 0.2], [0.0, 'lcBtS', 0.07, 'in'], [0.14, 'lcBtF', 0.12, 'out'], [0.7, 'lcBtF', 0.2]],
    pose: [[-0.84, 'btToss63', 0.1], [-0.56, 'btStance63', 0.18], [-0.3, 'btCock63', 0.18], [-0.08, 'btCock63', 0.1], [0, 'btSwat', 0.07, 'in'], [0.14, 'btSwatF', 0.12, 'out'], [0.5, 'btWatch62b_ogBat63lo', 0.24]],
    at: (S, z) => ({ x: tx(S) - S.d * (hw(S) + 36 - (z > -0.08 ? 10 * s01((z + 0.08) / 0.08) : 0)), y: ty(S) + 1, sc: 1.35 }),
    foes(S, J, X) { const i = TeM.me(S, J), L = J.of(i), w = L.w; J.carry(i, X, T => { const u = (T - X) / 0.34; return { x: L.x + S.d * w * (120 * Math.min(1, u) - 120 * s01((u - 1.1) / 0.7)), up: w * 330 * out(Math.min(1, u)), roll: S.d * 900 * (T - X), hurt: 1 }; }); J.go(i, X + 0.78, { x: L.x + S.d * 8, up: 0, t: 0.15, ease: 'in', spin: S.d * 60, then: 'bounce' }); J.home(i, X + 1.6, 0.4); },
    cam: S => [[S.x - 0.76], [S.x - 0.4, tx(S) - S.d * 60, ty(S) - 48, 1.75, 'io'], [S.x - 0.05, tx(S) - S.d * 52, ty(S) - 48, 1.8, 'lin'], [S.x + 0.1, tx(S) - S.d * 20, ty(S) - 76, 1.5, 'out'], [S.x + 0.74, tx(S) - S.d * 24, ty(S) - 70, 1.5, 'lin'], [S.x + 0.94, tx(S) - S.d * 30, ty(S) - 46, 1.7, 'in'], [S.x + 1.3, tx(S) - S.d * 30, ty(S) - 48, 1.66], [S.x + 1.8]], end: 2.05, tail: [[1.1, 'teGt', 0.2], [1.5, 'settle', 0.24], [1.8, 'idle', 0.24]], stop: 0.2,
    ev: [[-0.8, s => s.snd('ogGrab')], [-0.12, s => s.snd('ogSwoosh')], [0.62, s => s.snd('teStarFall')], [0.93, s => { s.snd('teSlam', 1); s.shake(9, 0.5); for (const d of [1, -1]) Fx.dust({ x: tx(s), y: ty(s), dir: d, n: 14, t0: View.F.t }); }]],
    hit(S) { S.snd('ogSwat'); S.snd('teCrack'); S.shake(9, 0.36, S.d); },
    front(B, S, z) { const x = tx(S) - S.d * 10, y = ty(S) - 30; if (z > -0.09 && z < 0.24) { const P = [], c = this.at(S, 0); for (let i = 0; i <= 24; i++) { const a = lerp(2.5, -0.5, i / 24); P.push([c.x + S.d * Math.cos(a) * 74, c.y - 46 + Math.sin(a) * 30]); } TeL.gust(B, P, clamp((z - 0.02) / 0.2, 0, 1), clamp((z + 0.09) / 0.12, 0, 1), { n: 4, gap: 6, W: 3.6, t: z, seed: 9, R: TeL.L }); } if (z > 0 && z < 0.6) B.chips(x, y, z, 18, { a: S.d > 0 ? -30 : -150, fan: 80, v: 230, g: 420, s: 2, life: 0.6, R: TeL.W, seed: 12 }); if (z > 0.93) B.chips(tx(S), ty(S), z - 0.93, 26, { a: -90, fan: 120, v: 200, g: 520, s: 2.6, life: 0.8, floor: ty(S) + 4, R: TeL.K, seed: 13, w: 40, h: 4 }); if (z > 0 && z < 0.4) { const f = S.foe(); TeL.gust(B, SiL.curve([[x, y], [x + S.d * 60, y - 110], [x + S.d * 100, y - 260]], 24), clamp((z - 0.1) / 0.3, 0, 1), clamp(z / 0.2, 0, 1), { n: 3, gap: 9, W: 3, t: z, seed: 14, R: TeL.A }); } },
  });

  // ---------------------------------------------------------------- GHOST HERD, the Stag: the last one, and it's the big one
  learnt('ghostHerd', {
    k: 'stag', R: ['#061a0c', '#0f3c20', '#1d7038', '#2c8a42', '#54b458', '#9ce280'], gap: 1.3, def: { str: 0.8, wt: 12, all: true }, from: -0.8, gone: 0.42, blow: -20, w: 50, h: 30, z: 6,
    keys: [[-0.74, 'teWh', 0.16], [-0.46, 'teWh', 0.1], [-0.28, 'tePt', 0.1, 'in'], [0.3, 'tePt', 0.2]],
    pose: [[-0.8, 'idle', 0.1], [-0.58, 'reTkSkid', 0.16], [-0.4, 'reTkLeap', 0.14], [-0.2, 'reTkFly', 0.16], [0, 'reTkHit', 0.1, 'in'], [0.16, 'reTkOn', 0.14], [0.36, 'reTkFly', 0.16]],
    at(S, z) { const m = mid(S), D = S.d, a = S.x0 + D * 6, b = m.x - D * 60, u = clamp((z + 0.46) / 0.46, 0, 1); return { x: z < 0 ? lerp(a, b, u ** 1.35) : b + D * 560 * z * (1 - 0.3 * z), y: lerp(S.y0 - 10, m.y + 2, s01(u)), up: z < 0 ? 26 * Math.sin(u * Math.PI) : z > 0.24 ? 60 * (z - 0.24) : 0, sc: 1.3 }; },
    foes(S, J, X) { const m = mid(S); J.each((i, L) => { const t = X + clamp((L.x - m.x) * S.d / 560, -0.12, 0.2); J.up(i, t, { t: 0.4, h: 92 + 14 * (i % 3), dx: S.d * 20, spin: S.d * 360 }); J.home(i, X + 1.0 + 0.03 * i, 0.38); }); }, cam: S => wide(S, { dy: 62 }), end: 1.45, tail: [[0.7, 'settle', 0.24], [1.02, 'idle', 0.24]],
    ev: [[-0.72, s => s.snd('teWhistle')], [-0.56, s => s.snd('reSgSnortS')], [-0.44, s => { s.snd('reSgRushS'); Fx.dust({ x: s.x0, y: s.y0 + 14, dir: -s.d, n: 10, t0: View.F.t }); }]],
    hit(S) { S.snd('reSgBargeS'); S.snd('teSlam', 0.9); S.shake(9, 0.5, S.d); const m = mid(S); for (let i = 0; i < 3; i++) Fx.dust({ x: lerp(m.x0, m.x1, i / 2), y: m.y, dir: S.d, n: 9, t0: View.F.t }); },
    front(B, S, z) { if (z < -0.4 || z > 0.5) return; const P = []; for (let i = 0; i <= 26; i++) { const o = this.at(S, -0.46 + i * 0.032); P.push([o.x, o.y - o.up - 40]); } TeL.gust(B, P, clamp((z + 0.2) / 0.6, 0, 1), clamp((z + 0.44) / 0.8, 0, 1), { n: 4, gap: 14, W: 3.4, t: z, seed: 16, R: TeL.L }); },
  });

  // ---------------------------------------------------------------- RIME COFFIN, the Bearer: it breathes on the ice, and there's more of it (not a blow, so the ice holds)
  learnt('rimeCoffin', {
    k: 'bearer', gap: 1.36, def: { str: 0, mag: 4, wt: 12 }, from: -0.86, gone: 0.66, blow: -100, w: 20, h: 26, z: 2, note: 'Make the shot Clean for one more hit. It does not break the ice.',
    keys: [[-0.5, 'lcIn', 0.3], [-0.14, 'lcIn', 0.2], [-0.02, 'lcBlow', 0.12, 'in'], [0.42, 'lcBlow', 0.2]],
    pose: [[-0.86, 'cfLook', 0.1], [-0.6, 'cfBow63', 0.18], [-0.34, 'cfInhale63', 0.22], [-0.12, 'cfInhaleH63', 0.14], [0, 'cfBreathe63', 0.08, 'in'], [0.2, 'cfBreatheL63', 0.12], [0.44, 'cfBreatheE', 0.16], [0.7, 'cfLook62b_fgCoffin63lo', 0.2]],
    at: S => ({ x: tx(S) - S.d * (hw(S) + 74), y: ty(S) + 2, sc: 1.35 }),
    foes(S, J, X) { const i = TeM.me(S, J), L = J.of(i); J.carry(i, X, T => ({ x: L.x + (T < X + 0.34 ? 2.2 * Math.sin((T - X) * 95) * (1 - (T - X) / 0.34) : 0), up: 0, air: false, hurt: 0 })); }, cam: S => near(S, { dx: 30, dy: 42, z: 2.1, at: 0.7 }), end: 1.3, tail: [[0.62, 'settle', 0.24], [0.94, 'idle', 0.24]],
    ev: [[-0.5, s => s.snd('cbInhale')], [-0.06, s => s.snd('fgFreeze')], [0.74, s => s.snd('fgGlint')]],
    hit(S) { S.snd('fgCrack'); S.snd('fgUp'); S.shake(6, 0.4); const f = S.foe(); S.light(f.cx, f.cy, 120, [159, 228, 244], 0.3, 0.4); S.rim(f.cx, 110, 0.6, 0.4); },
    front(B, S, z) { const o = this.at(S), D = S.d, f = S.foe(), k = clamp(f.h / 60, 0.8, 1.7); if (z > -0.08 && z < 0.56) { const a = [o.x + D * 16, o.y - 58], P = SiL.curve([a, [lerp(a[0], f.x, 0.5), a[1] + 6], [f.x + D * 8, f.y - f.h * 0.5]], 24); TeL.gust(B, P, clamp((z - 0.26) / 0.3, 0, 1), clamp((z + 0.08) / 0.12, 0, 1), { n: 4, gap: 8, W: 2.6, t: z * 2, seed: 21, R: ICE }); for (let i = 0; i < 60; i++) { const h = n => hash2(i, n, 44), t = (z + 0.08 + h(1) * 0.3) / 0.3 % 1; if (z > 0.3 + 0.2 * h(2)) continue; const p = P[Math.min(24, Math.floor(t * 24))]; B.dia(p[0] + (h(3) - 0.5) * 40 * t, p[1] + (h(4) - 0.5) * 44 * t, 1.6 + 1.8 * h(5), 1.2 + h(5), t * 6 + i, ICE, 0.6 + 0.35 * h(6)); } } ice(B, S, z, k, 1); },
    back(B, S, z) { ice(B, S, z, clamp(S.foe().h / 60, 0.8, 1.7), 0); },
  });
  // the ice round them: long clear splinters standing out of the floor, near ones low, far ones tall; they fall to bits at the end
  function ice(B, S, z, k, near) { if (z < -0.01 || z > 1.05) return; const f = S.foe(), I = Duo.ramp(ICE), n = near ? 7 : 8, go = (z - 0.78) / 0.27; for (let i = 0; i < n; i++) { const h = q => hash2(i + near * 20, q, 51), e = (i - (n - 1) / 2) / (n / 2), x = f.x + e * 46 * k + (h(1) - 0.5) * 8, y = f.y + (near ? 7 - 4 * Math.abs(e) : -5), H = (near ? 26 + 20 * Math.abs(e) + 14 * h(2) : 74 - 26 * Math.abs(e) + 18 * h(2)) * k * clamp((z + 0.01) / (0.06 + 0.05 * h(3)), 0, 1) * (1 + 0.1 * Math.max(0, 1 - Math.abs(z - 0.1) * 9)), w = (6 + 4 * h(4)) * k, ln = e * 0.42 + (h(5) - 0.5) * 0.2, g = clamp(go * 1.3 - 0.3 * h(6), 0, 1); if (g >= 1) continue; for (let v = 0; v <= H; v += 0.8) { const s = v / H, hw = w * (s < 0.12 ? 0.75 + s * 2 : 1 - (s - 0.12) / 0.88 * 0.96); if (g > 0 && hash2(i, Math.floor(v / 5), 52) < g) continue; for (let u = -hw; u <= hw; u += 0.8) { const q = u / hw, ed = Math.abs(q) > 0.86, c = ed ? 1 : q < -0.3 ? 5 : q < 0.02 ? 4 : q < 0.4 ? 2 : 3; B.put(x + u + ln * v, y - v, I[near || !(((x + u | 0) + (y - v | 0)) & 1) || ed ? c : Math.max(1, c - 1)], 0.42); } } } if (go > 0) B.chips(f.x, f.y - 30 * k, z - 0.78, 26, { a: -90, fan: 150, v: 90, g: 420, s: 3, life: 0.6, floor: f.y + 6, R: ICE, seed: 31, w: 90 * k, h: 60 * k }); }

  // ---------------------------------------------------------------- SNARE LINE, the one on the roof: a long arm comes down for them
  learnt('snareLine', {
    k: 'roof', hand: true, gap: 1.62, def: { str: 1.0, wt: 16 }, from: -1.06, gone: 0.34, blow: 90, w: 20, h: 60, z: 3, old: 1.12,
    keys: [[-0.94, 'lcUp', 0.18], [-0.74, 'lcUp', 0.1], [-0.62, 'lcHlB', 0.14, 'in'], [-0.42, 'lcUp', 0.14], [-0.14, 'lcUp', 0.1], [0, 'lcDn', 0.09, 'in'], [0.4, 'lcDn', 0.2]],
    pose: [[-1.06, 'snWatch', 0.1], [-0.76, 'snGrab', 0.16, 'in'], [-0.68, 'snGrabF', 0.08], [-0.5, 'snHaul63', 0.16], [-0.38, 'snShake63', 0.1], [-0.3, 'snShake263', 0.08], [-0.22, 'snShake63', 0.08], [-0.12, 'snFling63', 0.08, 'in'], [0.3, 'snWatch', 0.3]],
    // how high its hand is; and the rest of it hangs from there
    hold: S => clamp(S.foe().h, 40, 110) * 0.86, lift: S => 92 * (S.J ? S.J.of(TeM.me(S, S.J)).w : 1),
    reach(S, z) { const g = this.hold(S), t = this.lift(S); return z < -0.7 ? lerp(g + 170, g, s01((z + 1.06) / 0.32)) : z < -0.5 ? g + t * s01((z + 0.66) / 0.16) : z < -0.14 ? g + t + 5 * Math.sin(z * 44) : z < 0 ? lerp(g + t, g + t * 0.55, (z + 0.14) / 0.14) : lerp(g + t * 0.55, g + 250, s01(z / 0.6)); },
    at(S, z) { const w = pic(this, z).low, D = S.d; return { x: tx(S) + D * w[0], y: ty(S), up: this.reach(S, z) + w[1], sc: 1 }; },
    foes(S, J, X) { const i = TeM.me(S, J), L = J.of(i); J.carry(i, X - 0.7, T => { const z = T - X, k = s01((z + 0.66) / 0.16); return { x: L.x + (z > -0.5 && z < -0.14 ? 8 * L.w * Math.sin(z * 44) : 0), up: Math.max(0, this.reach(S, z) - this.hold(S)) * (L.w ? 1 : 0), roll: S.d * (z > -0.5 ? 26 * Math.sin(z * 44) : 40 * k), hurt: 1 }; }); J.go(i, X - 0.13, { x: L.x, up: 0, t: 0.13, ease: 'in', spin: S.d * 60, then: 'bounce' }); J.home(i, X + 0.86, 0.4); },
    cam: S => { const c = TeM.high(S, S.x - 0.6, ty(S) - 96, 1.55); return [[S.x - 1.08], c, [S.x - 0.13, c[1], c[2], c[3] * 1.03, 'lin'], [S.x + 0.03, tx(S) - S.d * 30, ty(S) - 40, 2.0, 'in'], [S.x + 0.5, tx(S) - S.d * 30, ty(S) - 44, 1.94], [S.x + 0.95]]; }, end: 1.36, tail: [[0.7, 'settle', 0.24], [1.0, 'idle', 0.24]],
    ev: [[-0.98, s => s.snd('rfScuttle')], [-0.78, s => s.snd('rfSwish')], [-0.7, s => { s.snd('rfGrab'); s.shake(4, 0.2); }], [-0.4, s => s.snd('rfRock')], [-0.13, s => s.snd('rfThrow')]],
    hit(S) { S.snd('teSlam', 1); S.snd('teCrack'); S.shake(11, 0.5); for (const d of [1, -1]) Fx.dust({ x: tx(S), y: ty(S), dir: d, n: 14, t0: View.F.t }); },
    front(B, S, z) { if (z > -0.13 && z < 0.2) TeL.gust(B, [[tx(S), ty(S) - 170], [tx(S) + 1, ty(S) - 90], [tx(S), ty(S) - 8]], clamp((z + 0.02) / 0.2, 0, 1), clamp((z + 0.13) / 0.13, 0, 1), { n: 4, gap: 15, W: 2.6, t: z, seed: 26, R: TeL.L }); if (z > 0) B.chips(tx(S), ty(S), z, 30, { a: -90, fan: 130, v: 220, g: 560, s: 2.8, life: 0.9, floor: ty(S) + 4, R: TeL.K, seed: 27, w: 40, h: 4 }); },
  });

  // ---------------------------------------------------------------- KNELL, the bell woman: all the way over, and down on its mouth
  learnt('knell', {
    k: 'bwtall', gap: 1.34, def: { str: 0.5, mag: 0.4, wt: 10, all: true }, from: -0.86, gone: 0.66, blow: -90, w: 26, h: 30, z: 5,
    keys: [[-0.5, 'lcUp', 0.24], [-0.12, 'lcUp', 0.2], [0, 'lcDn', 0.09, 'in'], [0.42, 'lcDn', 0.2]],
    pose: [[-0.86, 'rtLift', 0.1], [-0.6, 'rtHang', 0.16], [-0.34, 'rtOver', 0.2], [-0.14, 'rtOver2', 0.14], [0, 'rtKneel', 0.07, 'in'], [0.12, 'rtKneelQ', 0.08], [0.4, 'rtKneelF', 0.2], [0.7, 'rtRise', 0.2]],
    at(S) { const m = mid(S); return { x: m.x0 - S.d * 70, y: m.y + 3, sc: 1.5 }; },
    foes(S, J, X) { const b = this.at(S).x; J.each((i, L) => { const t = X + clamp(Math.abs(L.x - b) / 900, 0, 0.24); J.up(i, t, { t: 0.26, h: 44 + 8 * (i % 3), dx: S.d * 22, spin: S.d * 26 }); J.home(i, X + 0.86 + 0.03 * i, 0.36); }); }, cam: S => wide(S, { dy: 54, pad: 370 }), end: 1.32, tail: [[0.66, 'settle', 0.24], [0.98, 'idle', 0.24]],
    ev: [[-0.6, s => s.snd('bwHeave')], [-0.1, s => s.snd('bwSwish')]],
    hit(S) { S.snd('bwPeal'); S.snd('bwToll'); S.shake(9, 0.6); const o = this.at(S); for (const d of [1, -1]) Fx.dust({ x: o.x + S.d * 40, y: o.y, dir: d, n: 12, t0: View.F.t }); },
    front(B, S, z) { if (z < 0 || z > 0.8) return; const o = this.at(S), D = S.d, x = o.x + D * 34, y = o.y - 20, G = TeL.B; for (let i = 0; i < 4; i++) { const u = (z - i * 0.07) / 0.5; if (u <= 0 || u >= 1) continue; const r = 18 + 300 * u ** 0.8, k = (1 - u) ** 0.6, P = []; for (let j = 0; j <= 30; j++) { const a = lerp(-1.05, 0.3, j / 30) * (0.85 - 0.3 * u); P.push([x + D * Math.cos(a) * r, y + 8 + Math.sin(a) * r * 0.66]); } for (let j = 0; j < 30; j++) { const c = Math.sin(Math.PI * (j + 0.5) / 30); B.needle(P[j][0], P[j][1], P[j + 1][0], P[j + 1][1], (0.8 + 4.6 * k * c) * [1, 0.8, 0.6, 0.45][i], G, { ex: 0.12, v: 0.3 + 0.55 * k * c }); } } },
  });

  // ---------------------------------------------------------------- STILL SECOND, Sable: nothing moves but her. She's past them before the sword is away
  learnt('stillSecond', {
    k: 'sable', asIs: true, gap: 1.36, def: { str: 1.8, wt: 18 }, from: -0.86, gone: 0.5, blow: -100, w: 18, h: 22, z: 4, stop: 0.2, tint: '#0c1a16', dark: [[-0.76, 0], [-0.6, 0.72], [-0.04, 0.76], [0.02, 0.2], [0.24, 0]],
    keys: [[-0.56, 'lcBk', 0.24], [-0.12, 'lcBk', 0.2], [0, 'lcSh', 0.09, 'in'], [0.44, 'lcSh', 0.2]],
    pose: [[-0.86, 'idle', 0.1], [-0.56, 'n1G63', 0.18], [-0.42, 'n1G63', 0.1], [-0.34, 'n163', 0.05, 'in'], [-0.26, 'f1G63', 0.05], [-0.19, 'f163', 0.05, 'in'], [-0.12, 'eclBackA63', 0.06], [-0.04, 'eclBackA63', 0.1], [0, 'eclSheatheA', 0.04, 'in'], [0.5, 'settle63lo', 0.3]],
    at(S, z) { const h = hw(S), a = tx(S) - S.d * (h + 46), b = tx(S) + S.d * (h + 34); return { x: z < -0.4 ? a : z < -0.22 ? lerp(a, b, s01((z + 0.4) / 0.18)) : b, y: ty(S) + 3, sc: 1.45 }; },
    cuts: S => { const f = S.foe(), k = clamp(f.h / 60, 0.8, 1.6), y = f.y - f.up - f.h * 0.5; return [[-0.36, 18, 0], [-0.3, -34, -6], [-0.24, 62, 4], [-0.19, -8, 8]].map(([t, a, dy], i) => [t, SiL.thru(f.x, y + dy * k, a, 58 * k, S.d, 3.4, TeL.L), i]); },
    foes(S, J, X) { const i = TeM.me(S, J), L = J.of(i); J.up(i, X + 0.02, { t: 0.3, h: 58, dx: S.d * 10, spin: -S.d * 110 }); J.home(i, X + 0.92, 0.38); }, cam: S => near(S, { dx: 8, dy: 40, z: 2.15, at: 0.78, wide: 1.8 }), end: 1.36, tail: [[0.68, 'settle', 0.24], [1.0, 'idle', 0.24]],
    ev: [[-0.74, s => s.snd('saStop')], [-0.36, s => s.snd('rvSwish')], [-0.24, s => s.snd('rvSwish')], [-0.02, s => s.snd('rv2Sheath')]],
    hit(S) { S.snd('rvSnap'); S.snd('teCrack'); S.shake(8, 0.36); },
    front(B, S, z) { for (const [t, L, i] of S.mem.cu || (z > -0.4 ? (S.mem.cu = this.cuts(S)) : [])) B.hang(L, z - t, z - 0.02, { seed: i + 3, life: 0.5, fly: 26 }); },
  });

  // ---------------------------------------------------------------- THUNDERHEAD, the Storm Kite: it comes over, folds its wings, and everything it had saved up goes down through them
  learnt('thunderhead', {
    k: 'kite', hand: true, gap: 1.36, def: { str: 0.7, mag: 0.6, wt: 14 }, from: -0.86, gone: 0.46, blow: -40, w: 44, h: 16, z: 6, stop: 0.18, tint: '#0a1030', dark: [[-0.7, 0], [-0.3, 0.5], [-0.02, 0.56], [0.1, 0.3], [0.5, 0]],
    keys: [[-0.6, 'lcWgU', 0.24], [-0.12, 'lcWgU', 0.2], [0, 'lcWgD', 0.09, 'in'], [0.42, 'lcWgD', 0.2]],
    pose: [[-0.86, 'idle', 0.1], [-0.6, 'bSpread', 0.2], [-0.36, 'bArch', 0.18], [-0.18, 'bCup', 0.14], [-0.02, 'bSnap', 0.1, 'in'], [0.1, 'bDrop', 0.1, 'out'], [0.4, 'bArch2', 0.24], [0.7, 'bSpread', 0.24]],
    top: S => Math.min(S.foe().h, 96) + 40, at(S, z) { const u = s01((z + 0.86) / 0.62), t = this.top(S); return { x: tx(S) - S.d * lerp(110, 4, u) + (z > 0.3 ? S.d * 160 * (z - 0.3) : 0), y: ty(S), up: t + pic(this, z).low[2] * 1.35 + 22 * (1 - u) + (z > 0 ? 12 * out(z / 0.16) + 60 * Math.max(0, z - 0.2) : -4 * Math.sin(z * 8)), mid: t + 22 * (1 - u), sc: 1.35 }; },
    foes(S, J, X) { const i = TeM.me(S, J), L = J.of(i); J.carry(i, X, T => { const z = T - X, k = 1 - z / 0.4; return { x: L.x + 3.4 * Math.sin(z * 120) * k, up: L.w * 9 * Math.sin(Math.min(1, z / 0.36) * Math.PI), roll: 5 * Math.sin(z * 105) * k, hurt: 1 }; }); J.go(i, X + 0.38, { x: L.x + S.d * 6, up: 0, t: 0.16, spin: S.d * 84, then: 'rest' }); J.home(i, X + 0.98, 0.38); },
    cam: S => { const c = TeM.high(S, S.x - 0.36, ty(S) - 76, 1.6); return [[S.x - 0.78], c, [S.x - 0.04, c[1], c[2], c[3] * 1.03, 'lin'], [S.x + 0.05, tx(S) - S.d * 34, ty(S) - 66, 1.8, 'out'], [S.x + 0.5, tx(S) - S.d * 32, ty(S) - 60, 1.76], [S.x + 0.98]]; }, end: 1.42, tail: [[0.7, 'settle', 0.24], [1.04, 'idle', 0.24]],
    ev: [[-0.8, s => s.snd('ktWhoosh')], [-0.44, s => s.snd('ktCharge')]],
    hit(S) { S.snd('ktThunder'); S.snd('ktCrack'); S.shake(10, 0.5); const f = S.foe(); S.light(f.x, f.y - 40, 170, [140, 176, 255], 0.36, 0.36); S.rim(f.x, 130, 0.7, 0.3); },
    front(B, S, z) { const o = this.at(S, z), f = S.foe(), c = [o.x, o.y - o.mid + 4]; if (z > -0.44 && z < 0) for (let i = 0; i < 4; i++) { const n = Math.floor(z * 26) + i * 7; if (hash2(n, i, 9) < 0.35) continue; const a = hash2(n, 3, 9) * TAU, r = 34 + 22 * hash2(n, 4, 9); bolt(B, [[c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * 0.5], [c[0] + Math.cos(a + 0.7) * r * 0.5, c[1] + Math.sin(a + 0.7) * r * 0.3]], 1.1, n, 0.9); } if (z >= -0.01 && z < 0.3) { const n = Math.floor(z * 24), k = 1 - s01((z - 0.12) / 0.18), W = 5.4 * k + 0.6; bolt(B, [c, [f.x - 9, f.y - f.h * 0.9], [f.x + 7, f.y - f.h * 0.45], [f.x, f.y + 2]], W, 60 + n, 1); for (const s of [-1, 1]) bolt(B, [[f.x, f.y], [f.x + s * (26 + 34 * z * 6), f.y + 3 + s], [f.x + s * (44 + 60 * z * 6), f.y + 1]], 1.6 * k, 70 + n + s, 0.9); } },
  });

  // ---------------------------------------------------------------- VENT SHOT, the Beetle: it opens up its back, and lets it all out over them
  learnt('ventShot', {
    k: 'beetle', gap: 1.42, def: { str: 1.0, el: 'fire', wt: 14 }, from: -0.88, gone: 0.72, blow: -110, w: 40, h: 20, z: 3,
    keys: [[-0.56, 'lcIn', 0.26], [-0.14, 'lcIn', 0.2], [0, 'lcBlow', 0.1, 'in'], [0.5, 'lcBlow', 0.2]],
    pose: [[-0.88, 'reCbShut', 0.1], [-0.64, 'reCbSquat', 0.18], [-0.38, 'reCbLift', 0.2], [-0.14, 'reCbLift2', 0.18], [0, 'reCbOpen', 0.08, 'in'], [0.3, 'reCbLift3', 0.14], [0.6, 'reCbShut3', 0.16], [0.78, 'reCbDone', 0.14]],
    at: (S, z) => ({ x: tx(S) - S.d * (hw(S) + 78) - S.d * (z > 0 ? 8 * out(z / 0.2) : 0), y: ty(S) + 2 + (z > 0 && z < 0.4 ? Math.sin(z * 120) : 0), sc: 1.3 }),
    foes(S, J, X) { const i = TeM.me(S, J), L = J.of(i); J.go(i, X, { x: L.x + S.d * 34, up: 8, t: 0.3, spin: S.d * 24, then: 'rest', ease: 'out' }); J.go(i, X + 0.4, { x: L.x + S.d * 38, up: 0, t: 0.18, spin: S.d * 62, then: 'rest' }); J.home(i, X + 1.02, 0.42); }, cam: S => near(S, { dx: 30, dy: 38, z: 1.95, at: 0.7 }), end: 1.5, tail: [[0.78, 'settle', 0.24], [1.1, 'idle', 0.24]],
    ev: [[-0.6, s => s.snd('reCbHingeS')], [-0.44, s => s.snd('cbInhale')], [-0.02, s => s.snd('cbRoar')], [0.62, s => s.snd('reCbShutS')]],
    hit(S) { S.snd('cbBlast'); S.snd('cbWhump'); S.shake(8, 0.6, S.d); const f = S.foe(); S.light(f.x, f.y - 26, 140, [255, 154, 58], 0.34, 0.5); S.rim(f.x - S.d * 20, 110, 0.7, 0.5); },
    front(B, S, z) { // tongues of fire, rolling forward: thick at the root, curling up where they meet somebody
      if (z < -0.05 || z > 0.72) return; const o = this.at(S, z), D = S.d, f = S.foe(), a = [o.x + D * 18, o.y - 24], F = Duo.ramp(['#5c1408', '#a82c10', '#e8581c', '#ff9a34', '#ffd06a', '#fff0b8', '#fffbe8']), k = clamp((z + 0.05) / 0.12, 0, 1), e = clamp((z - 0.34) / 0.36, 0, 1), len = Math.abs(f.x - a[0]) + 50; for (let j = 0; j < 9; j++) { const h = n => hash2(j, n, 91), l = len * (0.7 + 0.45 * h(1)) * k, g = (j - 4) / 4; for (let s = e * (0.7 + 0.4 * h(2)); s <= 1; s += 1 / l) { if (s < 0) continue; const w = Math.sin(s * 9 - z * 34 + j * 1.9) * 1.6 + Math.sin(s * 21 - z * 52 + j * 3.1) * 0.8, x = a[0] + D * l * s, y = a[1] + g * (6 + 16 * s) + w * 4 * s - 34 * s * s * (0.4 + 0.6 * h(3)) + 10 * s, r = (3 + 8 * Math.sin(Math.PI * Math.min(1, s * 0.86 + 0.12)) * (0.6 + 0.6 * h(4))) * (1 - e * 0.6) * (1 - s * 0.35); const nz = Duo.nz(x * 0.09 - z * 26 * D, y * 0.14 + j * 2.3); if (nz < s * 0.6 + e * 0.5 - 0.06) continue; for (let v = -r; v <= r; v += 0.9) { const q = Math.abs(v) / r, c = 5.2 - 3.6 * q - 2.2 * s * (0.4 + q) - 1.6 * e + 2.6 * (nz - 0.55); B.put(x, y + v, F[clamp(Math.round(c), 0, 6)], clamp(0.44 + 0.06 * c, 0.3, 0.8)); } } } B.chips(a[0] + D * 30, a[1] + 4, z, 22, { a: D > 0 ? -16 : -164, fan: 60, v: 230, g: -40, s: 1.6, life: 0.7, R: TeL.B, seed: 33, h: 20 }); },
  });

  // ---------------------------------------------------------------- ROD ARROW, the Rodbearer: one on this side of them, one on that side, and the storm between
  learnt('rodArrow', {
    k: 'rodbearer', gap: 1.4, def: { str: 0.45, mag: 0.45, wt: 10 }, from: -0.92, gone: 0.6, blow: -110, w: 22, h: 30, z: -3, stop: 0.17, old: 0.95, tint: '#0a1030', dark: [[-0.3, 0], [-0.04, 0.44], [0.1, 0.3], [0.5, 0]],
    keys: [[-0.78, 'lcThC', 0.16], [-0.68, 'lcThF', 0.08, 'in'], [-0.48, 'lcThC', 0.14], [-0.36, 'lcThF', 0.08, 'in'], [-0.06, 'lcThF', 0.1], [0.02, 'lcUp', 0.12, 'out'], [0.42, 'lcUp', 0.2]],
    pose: [[-0.92, 'plDraw', 0.1], [-0.78, 'plCock', 0.12], [-0.68, 'plThrow', 0.07, 'in'], [-0.58, 'plFollow', 0.08], [-0.46, 'plCock', 0.12], [-0.36, 'plThrow', 0.07, 'in'], [-0.24, 'plFollow', 0.1], [0.1, 'plSettle', 0.24], [0.5, 'idle', 0.3]],
    at: S => ({ x: lerp(S.x0, tx(S), 0.4), y: ty(S) - 6, sc: 1.3 }), rods: S => [[-0.66, tx(S) - S.d * (hw(S) + 18), 9], [-0.34, tx(S) + S.d * (hw(S) + 22), -11]],
    foes(S, J, X) { const i = TeM.me(S, J), L = J.of(i); J.carry(i, X, T => { const z = T - X, k = 1 - z / 0.36; return { x: L.x + 3.6 * Math.sin(z * 118) * k, up: L.w * 5 * Math.sin(Math.min(1, z / 0.3) * Math.PI), roll: 5 * Math.sin(z * 100) * k, hurt: 1 }; }); J.go(i, X + 0.34, { x: L.x - S.d * 4, up: 0, t: 0.16, spin: -S.d * 70, then: 'rest' }); J.home(i, X + 0.94, 0.4); }, cam: S => near(S, { dx: 4, dy: 44, z: 2.0, at: 0.7, wide: 1.6, t0: 0.92, t1: 0.6 }), end: 1.4, tail: [[0.7, 'settle', 0.24], [1.02, 'idle', 0.24]],
    ev: [[-0.68, s => s.snd('rbThrow')], [-0.52, s => { s.snd('rbStick'); s.shake(2.5, 0.14); }], [-0.36, s => s.snd('rbThrow')], [-0.2, s => { s.snd('rbStick'); s.shake(2.5, 0.14); }], [-0.16, s => s.snd('rbHum')]],
    hit(S) { S.snd('rbBoom'); S.snd('rbCrack'); S.shake(8, 0.42); const f = S.foe(); S.light(f.x, f.y - 34, 150, [140, 176, 255], 0.36, 0.34); S.rim(f.x, 120, 0.7, 0.3); },
    front(B, S, z) { const o = this.at(S), D = S.d, I = Duo.ramp(TeL.I), A = Duo.ramp(TeL.B), T = []; this.rods(S).forEach(([t, x, ln], i) => { const d = z - t; if (d < 0) return; const y = ty(S) + (i ? -4 : 5), H = 56, fl = 0.15, gone = s01((z - 0.62) / 0.3); if (gone >= 1) return; let bx = x, by = y, a = ln * D2R + (d > fl ? 0.16 * Math.sin((d - fl) * 60) * Math.max(0, 1 - (d - fl) / 0.3) : 0); if (d < fl) { const u = d / fl; bx = lerp(o.x + D * 20, x, u); by = lerp(o.y - 52, y, u) - 60 * Math.sin(u * Math.PI); a = D * lerp(1.7, 0.1, u); } const ca = Math.cos(a), sa = Math.sin(a); for (let v = -6; v <= H; v += 0.7) { if (gone > 0 && hash2(Math.floor(v / 4), i, 7) < gone) continue; if (d >= fl && v < 0) continue; for (let u = -1.6; u <= 1.6; u += 0.7) B.put(bx + u * ca + v * sa * -1, by - v * ca + u * sa, I[Math.abs(u) > 1.2 ? 0 : u < 0 ? 5 : 3], 0.5); } const tp = [bx - (H + 3) * sa, by - (H + 3) * ca]; if (gone < 0.4) for (let u = -3; u <= 3; u += 0.7) for (let v = -3; v <= 3; v += 0.7) if (u * u + v * v < 10) B.put(tp[0] + u, tp[1] + v, A[u + v < -1 ? 5 : u + v > 2 ? 2 : 4], 0.5); T[i] = tp; });
      if (T[0] && T[1] && z > -0.18 && z < 0.34) { const n = Math.floor(z * 26), f = S.foe(), k = z < 0 ? 0.24 : 1 - s01((z - 0.14) / 0.2); if (z >= -0.01 || n % 2) bolt(B, [T[0], [f.x - D * 8, f.y - f.h * 0.5], [f.x + D * 6, f.y - f.h * 0.62], T[1]], 4.6 * k + 0.4, 90 + n, 1); if (z >= 0) { for (const p of T) bolt(B, [[p[0] + 14, p[1] - 150], [p[0] - 6, p[1] - 70], p], 2.2 * k, 96 + n, 0.9); } } },
  });

  // ---------------------------------------------------------------- SNATCH, the Gleaner: by the feet, and shaken. There's always something left in the pockets
  learnt('snatch', {
    k: 'gleaner', gap: 1.62, def: { str: 1.0, wt: 14 }, from: -1.04, gone: 0.66, blow: -120, w: 22, h: 24, z: 3, old: 1.1,
    keys: [[-0.84, 'lcHlA', 0.2], [-0.62, 'lcUp', 0.16], [-0.5, 'lcHlA', 0.1], [-0.4, 'lcUp', 0.1], [-0.3, 'lcHlA', 0.1], [-0.18, 'lcUp', 0.1], [0, 'lcDn', 0.1, 'in'], [0.42, 'lcDn', 0.2]],
    pose: [[-1.04, 'snLook', 0.1], [-0.84, 'snReach63', 0.14], [-0.76, 'snClamp', 0.06, 'in'], [-0.54, 'snLetGo', 0.18], [-0.14, 'snLetGo', 0.1], [0, 'snClamp', 0.08, 'in'], [0.12, 'snWrench', 0.1, 'out'], [0.4, 'snRoll1', 0.2], [0.6, 'snSit', 0.2]],
    at: (S, z) => ({ x: tx(S) - S.d * 62, y: ty(S) + 3, up: z > -0.5 && z < -0.12 ? 2 * Math.abs(Math.sin(z * 25)) : 0, sc: 1.7 }),
    foes(S, J, X) { const i = TeM.me(S, J), L = J.of(i), H = 36; J.carry(i, X - 0.76, T => { const z = T - X, k = s01((z + 0.72) / 0.2), sh = z > -0.52 ? 1 : 0; return { x: L.x + L.w * (4 * k + sh * 5 * Math.sin(z * 50)), up: L.w * (H * k + sh * 7 * Math.sin(z * 50 + 1)), roll: -S.d * (96 * k + sh * 12 * Math.sin(z * 50)), hurt: 1 }; }); const lo = L.w < 0.7 ? 0 : -Math.max(0, L.piv - 19), w0 = -S.d * 96; J.carry(i, X - 0.1, T => { const z = T - X, u = clamp((z + 0.1) / 0.1, 0, 1); return { x: L.x + 4 * L.w, up: z < 0 ? lerp(H * L.w, lo, u * u) : lerp(lo, 0, s01((z - 0.55) / 0.3)) + 9 * L.w * Math.max(0, Math.sin(z * 14)) * Math.max(0, 1 - z / 0.24), roll: w0 + S.d * 9 * u, air: z < 0.2, hurt: 1 }; }); J.home(i, X + 0.88, 0.42); }, cam: S => near(S, { dx: 24, dy: 48, z: 2.0, at: 0.76, wide: 1.8, t0: 1.06, t1: 0.7 }), end: 1.4, tail: [[0.7, 'settle', 0.24], [1.02, 'idle', 0.24]],
    ev: [[-0.98, s => s.snd('glSqueak')], [-0.76, s => { s.snd('glClamp'); s.shake(3, 0.16); }], [-0.6, s => s.snd('glWrench')], [-0.34, s => s.snd('glWrench')], [-0.4, s => s.snd('teTing')], [-0.2, s => s.snd('teTing')]],
    hit(S) { S.snd('teSlam', 0.9); S.snd('glHit'); S.shake(9, 0.44); for (const d of [1, -1]) Fx.dust({ x: tx(S), y: ty(S), dir: d, n: 12, t0: View.F.t }); },
    front(B, S, z) { // buttons, coins, a spoon: out they come
      const G = Duo.ramp(TeL.B), I = Duo.ramp(TeL.I), y0 = ty(S); for (let i = 0; i < 12; i++) { const h = n => hash2(i, n, 57), t = z + 0.52 - 0.034 * i; if (t < 0) continue; const vx = (h(1) - 0.5) * 120, H = 40 + 20 * h(2), g = 520, vy = -40 * h(3), tf = (-vy + Math.sqrt(vy * vy + 2 * g * H)) / g, b = 0.34, d = Math.min(t, tf + b), x = tx(S) + (h(4) - 0.5) * 30 + vx * d, y = d < tf ? y0 - H + vy * d + g * d * d / 2 : y0 - 70 * (d - tf) + 200 * (d - tf) ** 2, al = t > 1.0 + 0.2 * h(5); if (al && Math.floor(z * 26 + i) % 2) continue; if (t > 1.35) continue; const w = Math.abs(Math.cos(t * 17 + i * 2)) * 3 + 0.8, K = i % 3 ? G : I; for (let u = -w; u <= w; u += 0.7) for (let v = -3; v <= 3; v += 0.7) if ((u / w) ** 2 + (v / 3) ** 2 <= 1) B.put(x + u, Math.min(y, y0 + 3) - 3 + v, K[(u / w) ** 2 + (v / 3) ** 2 > 0.6 ? 1 : u + v < 0 ? 5 : 3], 0.6); } },
  });

  // ---------------------------------------------------------------- the move before its extra hit, made again (js/plus/tess-lore-a.js to -d.js). N: what PtK.add takes. Its own things run to the extra hit, then the monster's do.
  // N.extra: changes to the monster's part (whatever learnt() was given above: at, front, hit, cam ...). N.off: how long before the extra hit the camera, her body and the dark are the monster's (seconds)
  TeM.lore = (id, N) => {
    const M = ALL[id], O = M && PtK.K[id]; if (!MOVES[id]) return; if (!O) { PtK.add(id, N); return; } if (N.extra) Object.assign(M, N.extra); const K = Object.assign({}, N), off = N.off == null ? 0.76 : N.off, L = (S, f, S0) => (f == null ? null : typeof f === 'function' ? f(S) : f), before = (S, R, t) => (S.x ? R.filter(q => q[0] < S.x - t) : R);
    delete K.extra; delete K.off; delete K.oldLook; K.quiet = (N.quiet || []).concat('x'); K.after = Math.max(N.after || 0, 0.9); K.stops = Object.assign({}, N.stops, O.stops);
    K.foes = (S, J) => { if (N.foes) N.foes(S, J); O.foes(S, J); };
    K.ev = S => { const a = L(S, N.ev) || []; return a.map((e, i) => [e[0], e[1], e[2] || 'n' + i]).concat(S.x ? O.ev(S).map((e, i) => [e[0], e[1], 'x' + i]) : []); };
    if (N.cam) K.cam = S => { const a = L(S, N.cam); if (!S.x) return a; const b = before(S, a, off); return (b.length ? b : [[0]]).concat(O.cam(S).slice(1)); }; else K.cam = O.cam;
    if (N.dark || O.dark) K.dark = S => { const a = L(S, N.dark) || [[0, 0]]; if (!S.x) return a; const b = before(S, a, off), d = O.dark ? O.dark(S) : [[S.x - 0.3, b.length ? b[b.length - 1][1] : 0], [S.x + 0.5, 0]]; return b.concat(d); };
    if (N.act) K.act = S => { const a = L(S, N.act); if (!S.x) return a; const k = M.keys, t0 = k[0][0] - (k[0][2] || 0); return a.filter(q => q[0] < S.x + t0).concat(k.map(q => [S.x + q[0], q[1], q[2], q[3]])); };
    if (N.path) K.path = S => { const a = L(S, N.path); return S.x ? a.concat([[Math.max(a[a.length - 1][0] + 0.01, S.x + 0.3), a[a.length - 1][1], a[a.length - 1][2]]]) : a; };
    if (N.slow) K.slow = S => (L(S, N.slow) || []).concat(S.x ? [[S.x - 0.12, S.x + 0.24, 0.36]] : []);
    K.tick = (S, T, V, t) => { if (N.tick) N.tick(S, T, V, t); O.tick(S, T, V, t); }; K.hit = (S, i, g, ...r) => { if (i === 'x') { O.hit(S, i, g, ...r); if (N.hitX) N.hitX(S, g); } else if (N.hit) N.hit(S, i, g, ...r); };
    K.mid = S => (L(S, N.mid) || []).concat(O.mid(S)); for (const n of ['back', 'floor', 'front']) if (O[n]) { const f = N[n]; K[n] = f ? (q, T, S) => { f(q, T, S); O[n](q, T, S); } : O[n]; }
    delete PtK.K[id]; PtK.add(id, K);
  };
  // (the monsters of areas 3 to 6 are in js/plus/tess-lore-f.js)
  Object.assign(TeM, { learnt, camNear: near, camWide: wide, midOf: mid, rope, bolt });
})();
