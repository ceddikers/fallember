'use strict';
// THE ONE WHO FELL (docs/plan/88-arena-salt-glass-last.md 4.3), the small one: Ash's own model with his colors burned white and blue. Only the scarf and the sword are still red. The rules: ar-fell-moves.js, the tall one: ar-fell-up.js.
//
// Everything it does is worked out from the plan and the time, never from the frame before. A move is a way through the street (fwnWay: hops, runs, turns in the air) and a list of Ash's poses (fwnPosed), so the scarf can look up where its neck was a moment ago.
//   fwnFire*          blue fire: every flame of one body goes into one field of heat, so they melt into each other, and it's painted once
//   fwnRibbon         the scarf: it follows the way the neck went, and the wind has it when it's standing still
//   fwnMan(q, S)      one of them. S = { x, y the floor under it, z how high, fl 1 facing left, roll (degrees), P the pose in numbers, t, neck(ago) where the neck was, id, hot 0..1, a how solid }
const FWN_B = ['#081036', '#0e2068', '#173aa4', '#2a66e4', '#4c98ff', '#86c8ff', '#c4ecff', '#ffffff'].map(PK), FWN_R = ['#2c0308', '#6a0810', '#ae1420', '#e62e2a', '#ff6440', '#ffa678', '#ffe6d2'].map(PK);
const FWN_PAL = Object.assign({}, GCH.pal, {
  hair: ['#1c48b4', '#4a90f2', '#90d0ff', '#d4f2ff', '#ffffff'], streak: ['#e8faff', '#ffffff'], skin: ['#5c9ae8', '#b4e2ff', '#f4fdff'], eye: '#0a1238', iris: '#1c3a9c', coat: ['#050a2a', '#102668', '#2150c0', '#4488f0', '#a8dcff'], lining: ['#1a48c0', '#5cacff'], trim: ['#4a90f2', '#d4f2ff'], shirt: ['#1a3a8c', '#5c9ef0'],
  leather: ['#0c1c54', '#2a5cc0'], belt: '#081238', buckle: '#e8faff', legs: ['#071038', '#16348a', '#3a78e0'], boots: ['#060c2c', '#143080', '#4c94f4'], scarf: ['#7c0a14', '#d81e26', '#ff6448'], steel: ['#2c0308', '#8c0e16', '#f03a2c', '#ffd0b0'], grip: '#40080e', guard: ['#0c1c54', '#4a90f2', '#d4f2ff'], soul: ['#c81a1c', '#ff5236', '#ffdcb8'], edgeGlow: '#ff5236', scarfEnds: [],
});
// the pose's numbers. Ash's poses are looked up as they're used (some of them come with files that load later)
const FWN_CH = GCH.ch.concat(['rest', 'lunge', 'coil', 'face']), FWN_PC = {};
function fwnPz(n) { if (typeof n !== 'string') return n; const C = FWN_PC[n], q = GCH.poses[n] || GCH.poses.idle; if (C && C.q === q) return C.p; const p = {}; for (const c of FWN_CH) p[c] = q[c] || 0; FWN_PC[n] = { q, p }; return p; }

// ================================================================ blue fire
const FWN_F = { w: 0, h: 0, H: null, c: null, g: null, img: null, P: null, ox: 0, oy: 0, b: [0, 0, 0, 0] };
function fwnFire0(ox, oy, w, h) {
  const F = FWN_F; w = Math.max(1, Math.ceil(w)); h = Math.max(1, Math.ceil(h)); if (!F.H || F.W < w || F.HH < h) { F.W = Math.max(w, F.W || 0, 200); F.HH = Math.max(h, F.HH || 0, 160); F.H = new Float32Array(F.W * F.HH); F.c = document.createElement('canvas'); F.c.width = F.W; F.c.height = F.HH; F.g = F.c.getContext('2d'); F.img = new ImageData(F.W, F.HH); F.P = new Uint32Array(F.img.data.buffer); F.b = [0, 0, 0, 0]; }
  for (let y = F.b[1]; y <= F.b[3]; y++) F.H.fill(0, y * F.W + F.b[0], y * F.W + F.b[2] + 1); F.ox = Math.floor(ox); F.oy = Math.floor(oy); F.w = w; F.h = h; F.b = [w, h, -1, -1]; return F;
}
// one flame, from (x, y) up: w half as wide as it is at the foot, h high, lean how far its top blows over, k how hot
function fwnFlame(x, y, w, h, lean, t, seed, k = 1) {
  const F = FWN_F, H = F.H, S = F.W, y1 = Math.min(F.h - 1, Math.ceil(y - F.oy + w * 0.5)), y0 = Math.max(0, Math.floor(y - F.oy - h * 1.15)), b = F.b, up = t * 1.9 + seed; if (w < 0.6 || h < 2) return;
  for (let j = y0; j <= y1; j++) {
    const u = (y - F.oy - j) / h, uu = u < 0 ? 0 : u, cx = x - F.ox + lean * uu * (0.35 + 0.65 * uu) + Math.sin(uu * 5.2 - t * 9 + seed * 2.1) * w * 0.32 * uu, W = u < 0 ? w * Math.sqrt(Math.max(0, 1 + u * h / (w * 0.5))) : w * (1.02 + 0.5 * uu) * Math.pow(Math.max(0, 1.12 - uu), 0.82); if (W < 0.4) continue;
    const x0 = Math.max(0, Math.floor(cx - W - 1)), x1 = Math.min(F.w - 1, Math.ceil(cx + W + 1)); if (x1 < x0) continue; if (x0 < b[0]) b[0] = x0; if (x1 > b[2]) b[2] = x1; if (j < b[1]) b[1] = j; if (j > b[3]) b[3] = j;
    for (let i = x0; i <= x1; i++) { const a = (i - cx) / W, m = 1 - a * a; if (m <= 0) continue; const n = flbNoise(a * 2.1 + 9, uu * h / 13 - up * 3.2, 7001 + seed), rid = 1 - Math.abs(2 * n - 1), tip = flbNoise(i / 3.6 + seed * 9, up * 2.4, 7003), v = k * (0.14 + (0.62 + 0.7 * rid) * Math.sqrt(m) * (1.26 - uu * (0.8 + 0.44 * tip))); const o = j * S + i; if (v > H[o]) H[o] = v; }
  }
}
// a place that glows: a round of heat (the root of a flame, a hand it comes out of)
function fwnCoal(x, y, r, k) { const F = FWN_F, H = F.H, S = F.W, X = x - F.ox, Y = y - F.oy, b = F.b, x0 = Math.max(0, Math.floor(X - r)), x1 = Math.min(F.w - 1, Math.ceil(X + r)), y0 = Math.max(0, Math.floor(Y - r)), y1 = Math.min(F.h - 1, Math.ceil(Y + r)); if (x1 < x0 || y1 < y0) return; if (x0 < b[0]) b[0] = x0; if (x1 > b[2]) b[2] = x1; if (y0 < b[1]) b[1] = y0; if (y1 > b[3]) b[3] = y1; for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const d = 1 - ((i - X) * (i - X) + (j - Y) * (j - Y)) / (r * r); if (d > 0) { const v = k * d, o = j * S + i; if (v > H[o]) H[o] = v; } } }
// -> onto q. T its colors, cut how much heat it takes to be seen at all
function fwnFire1(q, T = FWN_B, cut = 0.2, a = 1) {
  const F = FWN_F, b = F.b, S = F.W, n = T.length - 1; if (b[2] < b[0] || b[3] < b[1]) return; for (let j = b[1]; j <= b[3]; j++) for (let i = b[0]; i <= b[2]; i++) { const o = j * S + i, v = F.H[o]; F.P[o] = v <= cut + 0.07 * bayer(i, j) ? 0 : T[Math.max(0, Math.min(n, Math.floor((v - cut) / (1.12 - cut) * n + bayer(i, j) * 0.9)))]; }
  F.g.putImageData(F.img, 0, 0, b[0], b[1], b[2] - b[0] + 1, b[3] - b[1] + 1); const g0 = q.globalAlpha; if (a < 1) q.globalAlpha = g0 * a; q.drawImage(F.c, b[0], b[1], b[2] - b[0] + 1, b[3] - b[1] + 1, F.ox + b[0], F.oy + b[1], b[2] - b[0] + 1, b[3] - b[1] + 1); q.globalAlpha = g0;
}

// ================================================================ the scarf, the blade
// a band of cloth along P [[x, y]], w wide. It's folded along its length, lit from above, and ends in two points
const FWN_RB = { c: null, g: null, img: null, P: null, w: 0, h: 0 }, FWN_RI = new Int32Array(60000), FWN_RT = {};
// (across a long one: the sines of where it's folded, once)
function fwnRibT(w) { const M = Math.max(8, Math.ceil(w * 1.1 / 0.7)); if (FWN_RT[M]) return FWN_RT[M]; const N = 2 * M + 1, R = { N, a: new Float32Array(N), s1: new Float32Array(N), c1: new Float32Array(N), s2: new Float32Array(N), c2: new Float32Array(N) }; for (let i = 0; i < N; i++) { const a = R.a[i] = (i - M) / M; R.s1[i] = Math.sin(a * 4.4); R.c1[i] = Math.cos(a * 4.4); R.s2[i] = Math.sin(a * 0.9); R.c2[i] = Math.cos(a * 0.9); } return FWN_RT[M] = R; }
// o.buf: a picture of its own to keep it in
function fwnRibbon(q, P, w, T, t, o = {}) {
  if (P.length < 3) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } const m = w * 1.6 + 3; x0 = Math.floor(x0 - m); y0 = Math.floor(y0 - m); const W = Math.ceil(x1 + m) - x0 + 1, H = Math.ceil(y1 + m) - y0 + 1; if (!(W > 0 && H > 0) || W > 900 || H > 600) return;
  const B = o.buf || FWN_RB; if (!B.c || B.w < W || B.h < H) { B.w = Math.max(W, B.w); B.h = Math.max(H, B.h); B.c = document.createElement('canvas'); B.c.width = B.w; B.c.height = B.h; B.g = B.c.getContext('2d'); B.img = new ImageData(B.w, B.h); B.P = new Uint32Array(B.img.data.buffer); } const D = B.P, bw = B.w; for (let y = 0; y < H; y++) D.fill(0, y * bw, y * bw + W);
  let L = 0, cnt = 0; const A = [0], IX = FWN_RI, mx = IX.length; for (let i = 1; i < P.length; i++) { const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1]; L += Math.sqrt(dx * dx + dy * dy); A.push(L); } const n = T.length - 1, tail = o.tail ?? 0.2, seed = o.seed || 0, v0 = 2.5 + (o.v || 0), F = o.long ? fwnRibT(w) : null;
  for (let i = P.length - 2; i >= 0; i--) {
    const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy); if (l < 0.01) continue; const nx = -dy / l, ny = dx / l, st = Math.max(1, Math.ceil(l * (F ? 1.35 : 1.6))), flip = nx * -0.35 + ny * -0.94 > 0 ? 1 : -1;
    for (let k = 0; k <= st; k++) {
      const f = k / st, s = A[i] + l * f, u = s / L, cx = a[0] + dx * f - x0 + 0.5, cy = a[1] + dy * f - y0 + 0.5, wd = F ? w * Math.min(1, 0.55 + s / 60) * (0.84 + 0.26 * Math.sin(s * 0.05 - t * 3.4 + seed)) : w * (0.5 + 0.62 * Math.sin(Math.PI * Math.min(1, 0.14 + u * 0.86))) * (1 - 0.18 * u) * (0.86 + 0.22 * Math.sin(s * 0.17 - t * 7 + seed)), notch = u > 1 - tail ? (u - 1 + tail) / tail : 0;
      if (F) {
        const q1 = 1.5 * Math.sin(s * 0.021 - t * 1.3) + s * 0.01, a1 = 0.75 * Math.sin(q1), b1 = 0.75 * Math.cos(q1), q2 = s * 0.052 - t * 3.4, a2 = 0.8 * Math.sin(q2), b2 = 0.8 * Math.cos(q2), N = F.N;
        for (let j = 0; j < N; j++) { const an = F.a[j], ab = an < 0 ? -an : an; if (notch > 0 && (ab < notch * 0.95 || notch > 0.85 && ab < 0.6)) continue; const X = (cx + nx * an * wd) | 0, Y = (cy + ny * an * wd) | 0; if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) continue; const v = v0 + 1.05 * (F.s1[j] * b1 + F.c1[j] * a1 + a2 * F.c2[j] + b2 * F.s2[j]) + 1.15 * an * flip + (ab > 0.86 ? (an * flip > 0 ? 0.9 : -1.4) : 0), z = Math.floor(v + bayer(X, Y) * 0.8), g = Y * bw + X; if (!D[g] && cnt < mx) IX[cnt++] = g; D[g] = T[z < 0 ? 0 : z > n ? n : z]; }
      } else for (let e = -wd; e <= wd; e += 0.5) { const an = e / wd, ab = an < 0 ? -an : an; if (notch > 0 && (ab < notch * 0.95 || notch > 0.85 && ab < 0.6)) continue; const X = (cx + nx * e) | 0, Y = (cy + ny * e) | 0; if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) continue; const v = v0 + 1.05 * Math.sin(s * 0.21 - t * 7.5 + an * 1.5 + seed) + 1.15 * an * flip + (ab > 0.86 ? (an * flip > 0 ? 0.9 : -1.4) : 0), z = Math.floor(v + bayer(X, Y) * 0.8), g = Y * bw + X; if (!D[g] && cnt < mx) IX[cnt++] = g; D[g] = T[z < 0 ? 0 : z > n ? n : z]; }
    }
  }
  // a dark line round it, so it reads against anything
  if (o.ink !== 0) { const I = o.ink || PK('#1c0206'); for (let i = 0; i < cnt; i++) { const k = IX[i]; if (!D[k - 1]) D[k - 1] = I; if (!D[k + 1]) D[k + 1] = I; if (!D[k - bw]) D[k - bw] = I; if (!D[k + bw]) D[k + bw] = I; } }
  B.x0 = x0; B.y0 = y0; B.W = W; B.H = H; B.g.putImageData(B.img, 0, 0, 0, 0, W, H); q.drawImage(B.c, 0, 0, W, H, x0, y0, W, H);
}
// inside the model's own picture, before it's kept: the sword is a third longer than Ash's, and it burns
function fwnBlade(st, hot, T = FWN_R) {
  const E = st.edge; if (!E) return; const a = E[0], b = E[1], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); if (l < 2) return; const L = l * 1.34, ux = dx / l, uy = dy / l; prPart();
  for (let k = 0; k <= L; k += 0.5) { const u = k / L, w = 1.9 * (u < 0.08 ? 0.7 : 1) * (u > 0.74 ? (1 - u) / 0.26 : 1), X = a.x + ux * k, Y = a.y + uy * k; for (let e = -w; e <= w; e += 0.5) { const an = w > 0.4 ? e / w : 0, v = (Math.abs(an) < 0.45 ? 4.2 + 1.6 * hot : Math.abs(an) < 0.8 ? 3 + 0.8 * hot : 1.7) + (u > 0.7 ? 0.7 : 0); prDot({ x: X - uy * e, y: Y + ux * e }, T[Math.min(6, Math.floor(v + bayer(Math.round(X + 40), Math.round(Y + 40)) * 0.7))]); } }
}

// ================================================================ one of them
const FWN_RIG = new Map();
// the picture of a pose (kept while nothing in it moves by much): its feet at (0, 0), facing +x
function fwnSprite(P, hot, key, twin) {
  let S = FWN_RIG.get(key); if (!S) { if (FWN_RIG.size > 14) FWN_RIG.delete(FWN_RIG.keys().next().value); S = { st: {}, sig: '' }; FWN_RIG.set(key, S); } let sig = Math.round(hot * 4) + '|' + Math.round((twin || 0) * 5) + '|'; for (const c of FWN_CH) sig += Math.round((P[c] || 0) * 14) + ','; if (S.sig === sig) return S; S.sig = sig;
  const J = gcSolve(P), f = gcFrameInfo(P, J, 0, P.stOn > 0.5, {}); GC.hunterFrame(S.st, J, FWN_PAL, twin < 0 ? Object.assign({}, f, { sheathed: 'down' }) : f, { rim: '#cfeaff', post: (st, hn) => {
    // where its head is: the middle of its hair
    let hx = 0, hy = 0, n = 0, top = 1e9; const h = FWN_HAIR; for (let y = 0; y < PR.h; y++) { const o = y * PR.SW; for (let x = 0; x < PR.w; x++) { const c = PR.col[o + x]; if (c && (c === h[0] || c === h[1] || c === h[2] || c === h[3])) { hx += x; hy += y; n++; if (y < top) top = y; } } }
    S.head = n > 6 ? { x: hx / n + PR.ox, y: hy / n + PR.oy, top: top + PR.oy } : { x: 2, y: -32, top: -37 }; if (twin > 0.05 && st.edge && hn) { const e = st.edge, d = Math.atan2(e[1].y - e[0].y, e[1].x - e[0].x) - 0.62, l = Math.hypot(e[1].x - e[0].x, e[1].y - e[0].y) * (0.4 + 0.6 * twin); fwnBlade({ edge: [hn.L, { x: hn.L.x + Math.cos(d) * l, y: hn.L.y + Math.sin(d) * l }] }, 1, FWN_B); } if (!(twin < 0)) fwnBlade(st, hot);
  } }); S.edge = S.st.edge; return S;
}
const FWN_HAIR = FWN_PAL.hair.map(PK);
// a point of its picture (feet at 0, 0, facing +x) on the stage
function fwnPt(S, x, y) { const d = S.fl > 0 ? -1 : 1; if (!S.roll) return [S.x + d * x, S.y - S.z + y]; const r = S.roll * D2R, c = Math.cos(r), s = Math.sin(r), X = x, Y = y + 20; return [S.x + d * (X * c - Y * s), S.y - S.z - 20 + X * s + Y * c]; }
function fwnMan(q, S) {
  const hot = S.hot || 0, K = (S.K = fwnSprite(S.P, hot, S.id || 'me', S.twin)), t = S.t, a = S.a ?? 1; if (a <= 0.01) return; const hd = fwnPt(S, K.head.x, K.head.y), nk = fwnPt(S, K.head.x - 3, K.head.y + 9), dir = S.fl > 0 ? 1 : -1, w = S.wind ?? 1; S.nk = nk; S.hd = hd;
  // the scarf: where the neck was, a little at a time, and the wind on top of that
  if (S.scarf !== 0) { const L = S.len || 62, P = [[nk[0], nk[1]]], n0 = S.neck ? S.neck(0) : [0, 0]; let l = 0; for (let i = 1; i < 40 && l < L; i++) { const g = i * 0.016, p = S.neck ? S.neck(g) : n0, wv = Math.sin(t * 7.4 - i * 0.52 + (S.seed || 0)) * Math.min(4.6, i * 0.42), x = nk[0] + (p[0] - n0[0]) + dir * w * 152 * g * (1 - 0.25 * g), y = Math.min(nk[1] + (p[1] - n0[1]) - 10 * g * i * 0.3 + wv + (S.sag || 0) * i, S.sag ? S.y + 2 + 1.5 * Math.sin(i * 0.7) : 1e9), b = P[P.length - 1], d = Math.hypot(x - b[0], y - b[1]); if (d < 0.6) continue; l += d; P.push([x, y]); } if (a < 1) { q.save(); q.globalAlpha *= a; } fwnRibbon(q, P, S.sw || 3.4, FWN_R, t, { seed: S.seed || 0 }); if (a < 1) q.restore(); }
  // its hair goes up in one flame, and leans the way it's blown
  const p = S.neck ? [S.neck(0), S.neck(0.05)] : [[0, 0], [0, 0]], vx = (p[1][0] - p[0][0]) / 0.05, vy = (p[1][1] - p[0][1]) / 0.05, ln = clamp(vx * 0.05 + dir * 7 * w, -26, 26), hh = (S.fire ?? 1) * clamp(24 + 6 * hot + clamp(-vy * 0.02, -10, 6), 8, 34);
  if (hh > 2) { fwnFire0(hd[0] - 52, hd[1] - 54, 104, 78); fwnCoal(hd[0] + dir, hd[1] - 1, 10, 1.25); fwnFlame(hd[0] + dir * 0.5, hd[1] + 3, 9.4, hh, ln, t, 1 + (S.seed || 0), 1.12); fwnFlame(hd[0] + dir * 5.5, hd[1] + 6, 6, hh * 0.78, ln * 1.1 + dir * 4, t, 4 + (S.seed || 0), 1.05); fwnFlame(hd[0] - dir * 4.5, hd[1] + 1, 4.6, hh * 0.62, ln * 0.7, t, 7 + (S.seed || 0), 1.05); fwnFire1(q, FWN_B, 0.24, a); }
  sprDraw(q, K.st, S.x, S.y - S.z, { flip: S.fl > 0, alpha: a, shade: 0.94 * (S.dim || 0), rimL: 0.34 * (1 - (S.dim || 0) * 0.7), rimR: 0.34 * (1 - (S.dim || 0) * 0.7), roll: S.roll ? S.roll * D2R * 1 : 0, piv: 20 }); if (S.give > 0) fwnGive(q, S, a);
}
// the sword turned round in its hand, till it's held by the blade and the handle's toward you. S.give 0..1 (twin: -1 leaves the one in the picture out)
const FWN_GV = ['#101a3c', '#3d5fae', '#6ea8ff', '#d8efff'].map(PK);
function fwnGive(q, S, a) {
  const k = S.give, d = S.fl > 0 ? -1 : 1, e = smooth(k), an = lerp(-0.5, Math.PI - 0.1, e), ux = d * Math.cos(an), uy = -Math.sin(an), g = lerp(-4, 5, smooth(clamp((k - 0.5) / 0.5, 0, 1))), hx = S.x + d * lerp(7, 12, e), hy = S.y - (S.z || 0) - lerp(10, 13.5, e) - 5 * Math.sin(Math.PI * e), D = 1 - 0.35 * (S.dim || 0), T = { }; void T;
  const px = (l, w, c) => { const X = Math.round(hx + ux * (l - g) - uy * w), Y = Math.round(hy + uy * (l - g) + ux * w); q.fillStyle = c; q.fillRect(X, Y, 1, 1); }, hex = v => 'rgb(' + Math.round((v & 255) * D) + ',' + Math.round((v >> 8 & 255) * D) + ',' + Math.round((v >> 16 & 255) * D) + ')', R = FWN_R.map(hex), H = FWN_GV.map(hex); q.save(); q.globalAlpha *= a;
  for (let l = -11; l <= 36; l += 0.5) { const w = l < 0 ? 1.1 : 2 * (l > 27 ? (36 - l) / 9 : 1), o = l < 0 ? 0 : w; for (let i = -Math.ceil(w) - 1; i <= w + 1; i += 0.5) { const m = Math.abs(i); if (m > w + 1) continue; px(l, i, m > w ? '#0a0f26' : l < -9.2 ? H[3] : l < 0 ? H[Math.floor((l + 11) / 1.6) % 2 ? 1 : 2] : R[Math.min(6, Math.floor((m < o * 0.4 ? 4.6 : m < o * 0.75 ? 3.2 : 1.9) + (l > 26 ? 0.8 : 0) + (i < 0 ? 0.4 : 0)))]); } }
  for (let w = -4.5; w <= 4.5; w += 0.5) for (let l = -0.6; l <= 1; l += 0.5) px(l, w, H[Math.abs(w) > 3.4 ? 3 : 2]); q.restore();
}

// ================================================================ how it gets about
const FWN_EZ = { lin: k => k, in: k => k * k, in3: k => k * k * k, out: k => 1 - (1 - k) * (1 - k), out3: k => 1 - (1 - k) * (1 - k) * (1 - k), io: k => k * k * (3 - 2 * k) };
// W: [[from, till, { x, y, z }, { hop how high over the straight line, turn somersaults (+ forward), e which ease, fl which way it faces from there on (1 left, at the share fs of the way), r leaning into it (degrees), run }]]
function fwnWay(W, H) {
  return s => {
    let A = H, fl = H.fl || 1; for (const [t0, t1, B, o] of W) {
      if (s < t0) break; const k = clamp((s - t0) / Math.max(1e-3, t1 - t0), 0, 1); if (o.fl && k >= (o.fs ?? 0)) fl = o.fl; if (k >= 1) { A = B; continue; }
      const e = (FWN_EZ[o.e] || FWN_EZ.lin)(k), c = 4 * k * (1 - k), n = o.turn ? smooth(clamp((k - 0.04) / 0.84, 0, 1)) : 0; return { x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e) + (o.cy || 0) * c, z: Math.max(0, lerp(A.z || 0, B.z || 0, e) + (o.hop || 0) * c), fl, roll: (o.turn || 0) * 360 * n + (o.r || 0) * Math.min(1, c * 1.6), run: o.run ? Math.hypot(B.x - A.x, B.y - A.y) * e : 0, o };
    } return { x: A.x, y: A.y, z: A.z || 0, fl, roll: 0, run: 0, o: null };
  };
}
// K: [[when it's there, which of Ash's poses, how long it takes to get there, ease]]. 'idle': whatever it does when nothing's going on (rest)
function fwnPosed(K, s, rest) {
  let i = 0; while (i < K.length && s >= K[i][0]) i++; const of = n => (n === 'idle' ? rest : fwnPz(n)), a = i ? of(K[i - 1][1]) : rest, B = K[i], p = {}; if (!B || s <= B[0] - B[2]) { for (const c of FWN_CH) p[c] = a[c]; return p; }
  const k = (FWN_EZ[B[3]] || FWN_EZ.io)((s - B[0] + B[2]) / B[2]), b = of(B[1]); for (const c of FWN_CH) p[c] = a[c] + (b[c] - a[c]) * k; return p;
}
const FWN_IDLE = {}; function fwnRest(t, id = 0) { const p = Object.assign(FWN_IDLE[id] || (FWN_IDLE[id] = {}), fwnPz('idle')); ART.heroGC.idle(p, t, id * 1.7 + 0.4, {}); return p; }
// one of them at s seconds into its part C { W, K, H, cuts, hot }: everything fwnMan wants to know
function fwnFig(C, s, t, id, o = {}) {
  if (!C.way) { C.K.sort((a, b) => a[0] - b[0]); C.W.sort((a, b) => a[0] - b[0]); C.way = fwnWay(C.W, C.H); } const w = C.way(s), P = fwnPosed(C.K, s, fwnRest(t, o.n || 0));
  if (w.run) { const h = w.run / 46 * TAU, c = Math.cos(h), n = Math.sin(h); P.sLf = 5 + 14 * c; P.sRf = -4 - 14 * c; P.sLu = 8 * Math.max(0, -n); P.sRu = 8 * Math.max(0, n); P.sth = 8 + 2 * Math.abs(n); P.crouch = 13; }
  // (it shakes with it, the moment before it cuts)
  let hot = 0.2, jx = 0; for (const c of C.cuts) { const d = s - c.t; if (d > -0.34 && d < 0.5) hot = Math.max(hot, d < 0 ? 0.2 + 0.8 * clamp((d + 0.34) / 0.3, 0, 1) : 1 - 1.5 * d); if (d > -0.2 && d < -0.06 && !w.o) jx = (Math.floor(t * 40) & 1 ? 0.5 : -0.5); }
  const F = { x: w.x + jx, y: w.y, z: w.z, fl: w.fl, roll: w.roll, P, t, id, C, s, seed: o.n || 0, hot, fire: C.fire ? C.fire(s) : 1, moving: !!w.o };
  F.neck = g => { const q = C.way(s - g), h = F.K ? F.K.head : { x: 2, y: -32 }; return fwnPt({ x: q.x, y: q.y, z: q.z, fl: q.fl, roll: q.roll }, h.x - 3, h.y + 9); }; return Object.assign(F, o.more);
}
// heat along a way P [[x, y]], from its front to its tail: a comet. w how thick at the front
function fwnHeat(P, w, t, seed = 1, k = 1, back = 0.5) {
  const F = FWN_F, H = F.H, S = F.W, bb = F.b; let L = 0; const A = [0]; for (let i = 1; i < P.length; i++) { L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); A.push(L); } if (L < 3) return;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 0.01) continue; const nx = -dy / l, ny = dx / l, n = Math.max(1, Math.ceil(l * 1.5)); for (let j = 0; j < n; j++) {
      const f = j / n, d = A[i] + l * f, u = d / L, hw = w * Math.pow(1 - u, back) * (d < w ? Math.sqrt(1 - Math.pow(1 - d / w, 2)) : 1) * (0.8 + 0.4 * flbNoise(d / 13 - t * 7, seed, 7011)); for (let e = -hw; e <= hw; e += 0.7) {
        const an = e / hw, X = Math.round(a[0] + dx * f + nx * e - F.ox), Y = Math.round(a[1] + dy * f + ny * e - F.oy); if (X < 0 || Y < 0 || X >= F.w || Y >= F.h) continue; const r = 1 - Math.abs(2 * flbNoise(d / 19 + t * 5, an * 2.3 + 9, 7012 + seed) - 1), v = k * (1.12 - 0.92 * u) * Math.sqrt(Math.max(0, 1 - an * an)) * (0.42 + 0.72 * r), o = Y * S + X; if (v > H[o]) H[o] = v; if (X < bb[0]) bb[0] = X; if (X > bb[2]) bb[2] = X; if (Y < bb[1]) bb[1] = Y; if (Y > bb[3]) bb[3] = Y;
      } } }
}
// a curtain of fire standing on a line P [[x, y, how high, how hot]]: every column of it comes out of the same noise, so it's one sheet with a torn top, however long it is
function fwnCurtain(P, t, seed = 0, lean = 0) {
  const F = FWN_F, H = F.H, S = F.W, b = F.b; for (let i = 0; i < P.length - 1; i++) {
    const A = P[i], B = P[i + 1], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), n = Math.max(1, Math.ceil(l * 1.1)); for (let j = 0; j < n; j++) {
      const f = j / n, x = A[0] + dx * f, y = A[1] + dy * f, h0 = A[2] + (B[2] - A[2]) * f, k = A[3] + (B[3] - A[3]) * f; if (h0 < 1.5 || k < 0.05) continue; const a = flbNoise(x / 12 + seed * 7, t * 1.7, 7031), c = flbNoise(x / 5.2 + t * 1.5, t * 3 + seed, 7032), h = h0 * (0.34 + 0.44 * a + 0.62 * c * c), sw = 5 * Math.sin(x / 17 + t * 4.4 + seed);
      for (let e = -2; e <= h; e++) { const u = e < 0 ? 0 : e / h, X = Math.round(x + (lean * h0 * 0.01 + sw) * u * u - F.ox), Y = Math.round(y - e - F.oy); if (X < 0 || Y < 0 || X >= F.w || Y >= F.h) continue; const r = 1 - Math.abs(2 * flbNoise(x / 4.4 + 3, e / 12 - t * 7.5, 7033 + seed) - 1), v = k * (1.06 - 0.94 * Math.pow(u, 1.2)) * (0.44 + 0.62 * r) * (e < 0 ? 0.8 : 1), o = Y * S + X; if (v > H[o]) H[o] = v; if (X < b[0]) b[0] = X; if (X > b[2]) b[2] = X; if (Y < b[1]) b[1] = Y; if (Y > b[3]) b[3] = Y; }
    } }
}
function fwnBox(P, m) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } x0 = Math.max(-40, x0 - m); y0 = Math.max(-40, y0 - m); return fwnFire0(x0, y0, Math.ceil(Math.min(AW + 40, x1 + m) - x0), Math.ceil(Math.min(AH + 40, y1 + m) - y0)); }
// when it's fast its own fire can't keep up with it
function fwnComet(q, F) { const { C, s, t } = F, P = []; let L = 0; for (let g = 0; g <= 0.2; g += 0.0125) { const w = C.way(s - g), p = [w.x, w.y - w.z - 19]; if (P.length) L += Math.hypot(p[0] - P[P.length - 1][0], p[1] - P[P.length - 1][1]); P.push(p); } if (L < 44) return; const k = clamp((L - 44) / 60, 0, 1), B = fwnBox(P, 22); if (!(B.w > 1 && B.h > 1)) return; fwnHeat(P, 9 + 5 * k, t, 3 + (F.seed | 0), 0.65 + 0.5 * k, 0.62); fwnFire1(q, FWN_B, 0.26); }
// what its blade leaves in the air: from where it was to where it is, red-hot at the front, licks of blue outside it
let FWN_SB = null;
function fwnSlash(q, F, c) {
  const { C, s, t } = F, life = c.big ? 0.26 : 0.18; if (s < c.a || s > c.b + life) return; if (!c.E) { c.E = []; const n = 40; for (let i = 0; i <= n; i++) { const T = lerp(c.a, c.b, i / n), w = C.way(T), e = ART.heroGC.geom(fwnPosed(C.K, T, fwnPz('idle'))).edge, S = { x: w.x, y: w.y, z: w.z, fl: w.fl, roll: w.roll }, g = e[0], p = e[1], k = c.reach || (c.big ? 2.1 : 1.75); c.E.push([T, fwnPt(S, g.x + (p.x - g.x) * 0.35, g.y + (p.y - g.y) * 0.35), fwnPt(S, g.x + (p.x - g.x) * k, g.y + (p.y - g.y) * k)]); } }
  if (F.twin > 0.5 && !F.tw2) { q.save(); q.translate(F.fl > 0 ? 7 : -7, -11); fwnSlash(q, Object.assign({}, F, { tw2: true, s: s - 0.035 }), Object.assign(c.two || (c.two = {}), c, { E: c.E, two: null })); q.restore(); }
  const RP = F.tw2 ? FWN_B : FWN_R, E = c.E, B = FWN_SB || (FWN_SB = arBuf(330, 260)); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const e of E) { if (e[0] > s) break; for (const p of [e[1], e[2]]) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } } if (x1 < x0) return; B.begin(Math.max(x0 - 6, (x0 + x1) / 2 - 165), Math.max(y0 - 6, (y0 + y1) / 2 - 130));
  for (let i = 1; i < E.length; i++) {
    const a = E[i - 1], b = E[i]; if (b[0] > s) break; const un = i / E.length, h = (1 - (s - b[0]) / life) * Math.min(1, 0.3 + un * 2.2); if (h <= 0) continue; const u0 = 0.86 * Math.pow(1 - Math.min(1, un * 1.5), 1.3), len = Math.hypot(b[2][0] - b[1][0], b[2][1] - b[1][1]), arc = Math.hypot(b[2][0] - a[2][0], b[2][1] - a[2][1]), n = Math.max(1, Math.ceil(arc * 1.2)), m = Math.ceil(len * 1.25); for (let j = 0; j < n; j++) { const f = j / n, gx = lerp(a[1][0], b[1][0], f), gy = lerp(a[1][1], b[1][1], f), dx = lerp(a[2][0], b[2][0], f) - gx, dy = lerp(a[2][1], b[2][1], f) - gy, T = lerp(a[0], b[0], f); for (let r = 0; r <= m; r++) { const u = r / m; if (u < u0) continue; const nz = flbNoise(u * 15 + 3, T * 26, 7021 + c.i), w = (u - u0) / (1 - u0); if (nz > h * 1.5 + 0.14 || w < 0.62 * (1 - h) * nz * 2) continue; const v = u > 0.955 ? 6.4 * h : u > 0.9 ? 5 * h : (0.6 + 3.9 * w * w) * Math.pow(h, 0.8) + 1.3 * (nz - 0.5), X = gx + dx * u, Y = gy + dy * u; B.dot(X, Y, RP[clamp(Math.floor(v + bayer(Math.round(X), Math.round(Y)) * 0.9), 0, 6)], u + un); } }
  }
  B.end(q);
}
