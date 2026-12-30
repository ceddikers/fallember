'use strict';
// THE SWARM, AGAIN (area 1 act 3; docs/plan/90-areas-1-to-3-again.md). Loaded last. Its rules are js/foes/swarm-moves.js; how each bat chases its place on a spring,
// how it hangs from the roof and how it comes and goes are still the ideas of js/foes/swarm.js and swarm-fx.js.
//
// One mind that borrows shapes. Its only material is itself: every bat is a bat, with an arm, fingers and a skin between them, and they're lit by what is really there,
// the lamp over the tunnel from one side and the crystals from the other. So a hand made of them is round like a hand, and a finger has a light side and a dark one.
// At the rim they're always loose.
//
//   The Hand        it pours up and over them, wrist first, the fingers last. The finger that's next lifts, thickens and comes straight down behind whoever it's for;
//                   its foot breaks on the slabs and runs off low to one side, then climbs back up into the wrist. The slabs keep the prints
//   The Jaw         a long head, low along the floor, that rears open round one of them. It doesn't shut: the upper half shoots down past them, the lower half up past it
//   The Wheel       it winds itself up on the spot, rolls through them and up the wall; the loose ones come back from behind
//   Lights Out      (the moment) everything it has goes up over the roof and pours down onto the lamp. The light comes through in slats that jump and get narrower; then
//                   none. Rows of eyes, and all of them turn at once
//   Round the Lamp  a black wreath round a small light: half of it goes behind the moth, half in front, lit from inside
//
// Channels besides the old ones: hp the head turned as a whole (degrees, down is plus) · lo how far it has come apart · ey how open the eye is

const RESW_R = [
  ['#08060e', '#15101f', '#251d34', '#382d4c', '#4c4064', '#66587f', '#8c7ca2', '#bcacca'],
  ['#0a070d', '#18101c', '#2b1f2e', '#46323e', '#6c4a46', '#9a6a4c', '#cc965c', '#f4cc90'],
  ['#07070f', '#11121f', '#1d2236', '#2a3a52', '#346070', '#458c98', '#70bcc0', '#b2e8e2'],
  ['#08060e', '#141022', '#221c3a', '#352e58', '#4c4478', '#6a609c', '#968ac2', '#ccc0e8']].map(L => Uint32Array.from(L.map(PK)));
const RESW_K = PK('#040308'), RESW_E1 = PK('#ff3a20'), RESW_E2 = PK('#ffb890'), RESW_E3 = PK('#8a1c12'), RESW_NT = ['#0c2230', '#143e52', '#1f6676', '#4ea6a8'].map(PK);
const RESW_B = Array.from({ length: FLK_N }, (_, i) => { const h = n => hash2(i, n, 113); return { rim: h(1), out: h(2), z: h(3), sz: h(4) < 0.46 ? 0 : h(4) < 0.88 ? 1 : 2, way: h(5) < 0.5 ? 1 : -1, eye: h(6), a: h(8) * TAU, side: h(9) < 0.5 ? -1 : 1, ord: h(10) }; });
const RESW_Z = Array.from({ length: FLK_N }, (_, i) => i).sort((a, b) => RESW_B[a].z - RESW_B[b].z);

// ---------------------------------------------------------------- one bat, seen from the front (view 0), flying past (1, sixteen ways), or hanging with its wings shut (2)
// each kept once: [dx, dy, which part]. Parts: 0 its body, 1 the skin, 3 a finger in it, 4 the front edge of the wing, 5 the far wing
const RESW_SP = new Map(), RESW_SZ = [0.54, 0.76, 1, 1.36], RESW_ST = [0.95, 0.5, -0.2, -0.85, -0.5, 0.3];
function reSwMake(view, size, ph, an) {
  const s = RESW_SZ[size], N = 49, m = 24, G = new Int8Array(N * N).fill(-1), a = RESW_ST[ph], th = view === 0 ? (an - 2) * 0.3 : view === 1 ? an / 16 * TAU : 0, left = view === 1 && Math.cos(th) < -0.01, ro = left ? th - Math.PI : th, c = Math.cos(ro), n = Math.sin(ro);
  const T = p => { const x = left ? -p[0] : p[0], y = view === 2 && an ? -p[1] : p[1]; return [m + (x * c - y * n) * s, m + (x * n + y * c) * s]; };
  const poly = (P, k) => { const Q = P.map(T); let y0 = N, y1 = 0; for (const q of Q) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(N - 1, Math.ceil(y1)); y++) for (let x = 0; x < N; x++) { let on = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) if ((Q[i][1] > y) !== (Q[j][1] > y) && x < (Q[j][0] - Q[i][0]) * (y - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) on = !on; if (on) G[y * N + x] = k; } };
  const line = (P, k) => { const Q = P.map(T); for (let i = 1; i < Q.length; i++) { const A = Q[i - 1], B = Q[i], L = Math.max(1, Math.ceil(Math.max(Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1])))); for (let j = 0; j <= L; j++) { const x = Math.round(lerp(A[0], B[0], j / L)), y = Math.round(lerp(A[1], B[1], j / L)); if (x >= 0 && y >= 0 && x < N && y < N) G[y * N + x] = k; } } };
  const oval = (x, y, rx, ry, k) => poly(Array.from({ length: 12 }, (_, i) => [x + Math.cos(i / 12 * TAU) * rx, y + Math.sin(i / 12 * TAU) * ry]), k), mid = (p, q, w, k = 0.3) => [lerp((p[0] + q[0]) / 2, w[0], k), lerp((p[1] + q[1]) / 2, w[1], k)], pol = (p, l, r, d) => [p[0] + d * Math.cos(r) * l, p[1] - Math.sin(r) * l];
  let E = [];
  const skin = (rt, el, wr, t1, t2, t3, hip, k, kb, ke) => { poly([rt, el, wr, t1, mid(t1, t2, wr), t2, mid(t2, t3, wr), t3, mid(t3, hip, el, 0.4), hip], k); if (kb && s > 0.7) { line([wr, t2], kb); line([wr, t3], kb); } line([rt, el, wr, t1], ke); };
  if (view === 0) {
    for (const d of [-1, 1]) { const rt = [1.1 * d, -0.9], el = pol(rt, 2.9, 0.2 + 0.85 * a, d), wr = pol(el, 2.9, 0.2 + 0.55 * a, d), g = -0.3 + 0.75 * a, t1 = pol(wr, 4.6, g, d), t2 = pol(wr, 4.8, g - 0.75, d), t3 = pol(wr, 4.4, g - 1.45, d); skin(rt, el, wr, t1, t2, t3, [0.9 * d, 3], 1, 3, 4); }
    oval(0, 0.8, 1.6, 2.7, 0); oval(0, -2, 1.5, 1.4, 0); line([[-1, -2.6], [-1.3, -4.3]], 0); line([[1, -2.6], [1.3, -4.3]], 0); E = [[-0.9, -2.1], [0.9, -2.1]];
  } else if (view === 1) {
    const wing = (rt, f, k, kb, ke) => { const v0 = a * f, v = Math.abs(v0) < 0.3 ? (v0 < 0 ? -0.3 : 0.3) : v0, el = [rt[0] + 1.2, rt[1] - 3.2 * v], wr = [el[0] + 1.7, el[1] - 3.3 * v], t1 = [wr[0] - 3.4, wr[1] - 4.8 * v], t2 = [wr[0] - 6, wr[1] - 1.6 * v], t3 = [el[0] - 6.6, el[1] + 0.8 * v]; skin(rt, el, wr, t1, t2, t3, [rt[0] - 4.2, rt[1] + 0.6], k, kb, ke); };
    wing([1.5, -0.8], 0.82, 5, 0, 5); oval(0.1, 0.2, 3.4, 1.6, 0); oval(3.6, -0.5, 1.5, 1.4, 0); line([[3.2, -1.4], [2.6, -3.5]], 0); line([[4.2, -1.4], [4.1, -3.3]], 0); poly([[-2.4, -0.5], [-5.4, 0.9], [-2.4, 1.3]], 1); wing([0.6, -0.4], 1, 1, 3, 4); E = [[4.3, -0.6]];
  } else { poly([[-0.8, -4.6], [0.8, -4.6], [2.6, -1], [2.3, 2], [0.9, 3.4], [-0.9, 3.4], [-2.3, 2], [-2.6, -1]], 1); line([[-0.8, -4.6], [-2.6, -1], [-2.3, 2], [-0.9, 3.4]], 4); line([[0, -3.6], [0.3, 2.6]], 0); oval(0, 4, 1.5, 1.4, 0); line([[-0.9, 5], [-1.1, 6.3]], 0); line([[0.9, 5], [1.1, 6.3]], 0); E = [[-0.7, 4], [0.8, 4]]; }
  const dx = [], dy = [], k = [], gx = [], gy = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const g = G[y * N + x]; if (g >= 0) { dx.push(x - m); dy.push(y - m); k.push(g); } else if ((x && G[y * N + x - 1] >= 0) || (x < N - 1 && G[y * N + x + 1] >= 0) || (y && G[(y - 1) * N + x] >= 0) || (y < N - 1 && G[(y + 1) * N + x] >= 0)) { gx.push(x - m); gy.push(y - m); } }
  return { n: k.length, dx: Int8Array.from(dx), dy: Int8Array.from(dy), k: Int8Array.from(k), g: gx.length, gx: Int8Array.from(gx), gy: Int8Array.from(gy), E: E.map(p => { const q = T(p); return [Math.round(q[0]) - m, Math.round(q[1]) - m]; }) };
}
const reSwBat = (view, size, ph, an) => { const key = view * 4096 + size * 512 + ph * 32 + an; let S = RESW_SP.get(key); if (!S) RESW_SP.set(key, S = reSwMake(view, size, ph, an)); return S; };
// folds of wing in it, so that nowhere's just a flat patch
const reSwGrain = m => { const f = m % 4.6; return f < 1.3 ? -15 : f > 3.5 ? 9 : 0; };
// dark crumbs of the crowd behind them: small ones, a fraction bigger than the gaps
const RESW_BL = [0, 1, 2, 3, 4, 5].map(s => { const X = [], Y = [], D = [], w = s > 3 ? 3 : 5, h = s > 3 ? 2.6 : 4.2; for (let y = -4; y <= 4; y++) for (let x = -5; x <= 5; x++) if (Math.hypot(x / w, y / h) < 0.7 + 0.4 * hash2(x >> 1, y >> 1, s + 31)) { X.push(x); Y.push(y); D.push(reSwGrain(Math.abs(x + (s & 1 ? 1 : -1)) * 0.75 + y * 1.1 + 20 + s * 1.3)); } return [Int8Array.from(X), Int8Array.from(Y), Int8Array.from(D)]; });
// B: { P colors, I part numbers or null, W its row length, w h how much of it may be used, n this part's number, gx gy where its corner is on the stage, E and Y: lists of edges and eyes for the dark }
// Everybody is put down as how much lighter or darker than the crowd they are (128: just as it); the light comes after, over the lot of them as one body (reSwLit)
const RESW_TB = new Uint8Array(440 * 440), RESW_H1 = new Uint16Array(440 * 440), RESW_H2 = new Uint16Array(440 * 440), reSwOpen = B => { const { w, h, W } = B; for (let y = 0; y < h; y++) RESW_TB.fill(0, y * W, y * W + w); B.y = []; return B; }, reSwC = v => 128 + Math.round(v * 20);
function reSwStamp(B, S, X, Y, t, gap) {
  const { W, w, h } = B, D = RESW_TB, c = Math.round(t * 20) + 128, T = [c - 24, c - 4, c, c + 7, c + 30, c - 18];
  if (gap) for (let i = 0; i < S.g; i++) { const x = X + S.gx[i], y = Y + S.gy[i]; if (x >= 0 && y >= 0 && x < w && y < h && D[y * W + x]) D[y * W + x] = c - 34; }
  for (let i = 0; i < S.n; i++) { const x = X + S.dx[i], y = Y + S.dy[i]; if (x >= 0 && y >= 0 && x < w && y < h) D[y * W + x] = T[S.k[i]]; }
}
function reSwCrumb(B, k, X, Y, c) { const { W, w, h } = B, [A, D, F] = RESW_BL[k]; for (let i = 0; i < A.length; i++) { const x = X + A[i], y = Y + D[i]; if (x >= 0 && y >= 0 && x < w && y < h) RESW_TB[y * W + x] = c + F[i]; } }
// the light, over all of them at once: how thick the crowd is about each dot says which way its skin faces there. Where the lamp and the crystals are is worked out once for every 16 dots
const RESW_CS = new Uint16Array(440), RESW_TL = new Float32Array(28 * 28 * 6);
function reSwLit(B, r = 5) {
  const { P, I, W, w, h, n } = B, D = RESW_TB, A = RESW_H1, H = RESW_H2, S = RESW_CS, d = 2 * r + 1, E = B.E, L = RESW_L, G = RESW_TL, hue = L.hue, cold = RESW_R[hue], warm = RESW_R[1], dull = RESW_R[0];
  let yA = h, yB = -1, xA = w, xB = -1; for (let y = 0; y < h; y++) { const o = y * W; let a = 0; while (a < w && !D[o + a]) a++; if (a === w) continue; let b = w - 1; while (!D[o + b]) b--; if (yA > y) yA = y; yB = y; if (a < xA) xA = a; if (b > xB) xB = b; } if (yB < 0) return;
  const X0 = Math.max(0, xA - 3), X1 = Math.min(w - 1, xB + 3), Y0 = Math.max(0, yA - 3), Y1 = Math.min(h - 1, yB + 3);
  for (let y = yA; y <= yB; y++) { const o = y * W; let s = 0; for (let x = X0; x < Math.min(w, X0 + r); x++) if (D[o + x]) s++; for (let x = X0; x <= X1; x++) { if (x + r < w && D[o + x + r]) s++; if (x - r - 1 >= X0 && D[o + x - r - 1]) s--; A[o + x] = s; } }
  S.fill(0); for (let y = Y0 - r; y <= Y1; y++) { const p = y + r, m = y - r - 1; if (p >= yA && p <= yB) { const o = p * W; for (let x = X0; x <= X1; x++) S[x] += A[o + x]; } if (m >= yA && m <= yB) { const o = m * W; for (let x = X0; x <= X1; x++) S[x] -= A[o + x]; } if (y >= Y0) { const o = y * W; for (let x = X0; x <= X1; x++) H[o + x] = S[x]; } }
  for (let j = Y0 >> 4; j <= Y1 >> 4; j++) for (let i = X0 >> 4; i <= X1 >> 4; i++) { const o = (j * 28 + i) * 6, x = B.gx + i * 16 + 8, y = B.gy + j * 16 + 8; let dx = L.x - x, dy = L.y - y, m = Math.hypot(dx, dy) || 1, k = L.warm * clamp(1.22 - m / 430, 0.25, 1); G[o] = dx / m * 0.92 * k; G[o + 1] = dy / m * 0.92 * k; G[o + 2] = 0.2 * k; const C = L.C[x < 322 ? 0 : 1]; dx = C[0] - x; dy = C[1] - y; m = Math.hypot(dx, dy) || 1; k = L.cold * clamp(1.2 - m / 330, 0.25, 1); G[o + 3] = dx / m * 0.95 * k; G[o + 4] = dy / m * 0.95 * k; G[o + 5] = 0.06 * k; }
  const q = 3, kk = 1.35 / (d * d) * (d / (2 * q));
  for (let y = yA; y <= yB; y++) { const up = Math.max(Y0, y - q) * W, dn = Math.min(Y1, y + q) * W, o0 = y * W, jt = (y >> 4) * 28; for (let x = xA; x <= xB; x++) {
    const o = o0 + x, c = D[o]; if (!c) continue; let nx = (H[o0 + (x - q < X0 ? X0 : x - q)] - H[o0 + (x + q > X1 ? X1 : x + q)]) * kk, ny = (H[up + x] - H[dn + x]) * kk; const l = nx * nx + ny * ny; let nz = 0; if (l > 1) { const m = 1 / Math.sqrt(l); nx *= m; ny *= m; } else nz = Math.sqrt(1 - l);
    const g = (jt + (x >> 4)) * 6; let a = nx * G[g] + ny * G[g + 1]; a = (a > 0 ? a : 0) + nz * G[g + 2]; let b = nx * G[g + 3] + ny * G[g + 4]; b = (b > 0 ? b : 0) + nz * G[g + 5];
    const t = 2 + 3.3 * (a > b * 0.94 ? a : b * 0.94) + 0.8 * nz - (ny > 0 ? 0.6 * ny : 0) + (c - 128) / 20; P[o] = (a > b ? (a > 0.2 ? warm : dull) : b > 0.17 ? cold : dull)[t < 0 ? 0 : t > 7 ? 7 : t + 0.5 | 0]; if (I) I[o] = n; if (E && c > 145) E.push(x, y, t);
  } }
  for (const [x, y, j] of B.y) if (x >= 0 && y >= 0 && x < w && y < h) { P[y * W + x] = j ? RESW_E2 : RESW_E1; if (I) I[y * W + x] = n; if (B.Y) B.Y.push(x, y, j); }
}

// ---------------------------------------------------------------- the light in the room: warm from the lamp, cold from the crystals. A bat turned that way catches it
const RESW_L = { x: 320, y: 90, warm: 1, C: [[70, 176], [574, 172]], cold: 1, hue: 2 };
function reSwLights(t) { const p = flkLamp(t), m = Stage.field === 'mine'; RESW_L.x = p.x; RESW_L.y = p.y; RESW_L.warm = 1 - 0.92 * flkNightK(); RESW_L.hue = m ? 2 : 3; RESW_L.cold = m ? 1 : 0.7; }

// ---------------------------------------------------------------- the shapes: limbs [points, how thick at each, share of the bats, { ring | L x y side: a finger }]. x toward the party, up is minus
const RESW_PL = new Map(), RESW_O = { x: 0, y: 0, nx: 0, ny: 0, nz: 1, tx: 1, ty: 0 };
function reSwPlaces(key, S) {
  const id = key + ':' + S.length; let L = RESW_PL.get(id); if (L) return L;
  const A = S.map(([P, r, w]) => { let a = 0; for (let i = 0; i + 1 < P.length; i++) a += Math.hypot(P[i + 1].x - P[i].x, P[i + 1].y - P[i].y) * (r[i] + r[i + 1]); return (a + Math.PI * r[0] * r[0] * 0.5) * (w || 1); }), T = A.reduce((n, a) => n + a, 0);
  L = []; let acc = 0; for (let l = 0; l < S.length; l++) { const n0 = Math.round(acc / T * FLK_N); acc += A[l]; const n1 = Math.round(acc / T * FLK_N); for (let i = n0; i < n1; i++) { const j = i - n0, n = n1 - n0, s = (j + 0.5) / n; L.push({ l, s, u: (((j * 0.6180339) % 1) * 2 - 1) * 0.97, pr: l === 0 ? s * 0.16 : l === 1 ? 0.14 + 0.24 * s : 0.36 + 0.5 * s + 0.05 * l }); } }
  for (const q of L) { const o = reSwSpot(S, q, 0, 0, -1); q.o = o.x + o.y * 0.35; } L.sort((a, b) => a.o - b.o); RESW_PL.set(id, L); return L;
}
// where a place is, which way it faces (nx ny nz) and which way the limb runs there. way: it goes round, up one side of the limb and back down the other. ext: that far outside the skin
function reSwSpot(S, q, ds, way, ext) {
  const Z = S[q.l], P = Z[0], r = Z[1], n = P.length - 1, O = RESW_O; let u = q.u, s, g = 1;
  if (n < 1) { const a = q.s * TAU + ds * 4, d = Math.sqrt(Math.abs(u)), c = Math.cos(a), v = Math.sin(a), R = ext >= 0 ? r[0] + ext : d * r[0]; O.x = P[0].x + c * R; O.y = P[0].y + v * R; O.nx = c * (ext >= 0 ? 1 : d); O.ny = v * (ext >= 0 ? 1 : d); O.nz = ext >= 0 ? 0 : Math.sqrt(1 - d * d); O.tx = -v; O.ty = c; O.r = r[0]; return O; }
  if (way) { let m = (way > 0 ? q.s : 2 - q.s) + ds; m -= 2 * Math.floor(m / 2); g = m < 1 ? 1 : -1; s = m < 1 ? m : 2 - m; } else { s = q.s + ds; s -= Math.floor(s); }
  const k = Math.min(n - 1, Math.floor(s * n)), f = s * n - k, a = P[k], b = P[k + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, tx = dx / d, ty = dy / d, R = lerp(r[k], r[k + 1], f); if (ext >= 0) u = Z[3] && Z[3].out ? -Z[3].out : u < 0 ? -1 : 1;
  const nz = Math.sqrt(Math.max(0, 1 - u * u)), e = Z[3] && Z[3].ring ? 0 : k === 0 && f < 0.14 ? -(0.14 - f) / 0.14 : k === n - 1 && f > 0.86 ? (f - 0.86) / 0.14 : 0, W = ext >= 0 ? R + ext : R, cp = e * (ext >= 0 ? 0.5 * W : 0.6 * R * nz);
  O.x = a.x + dx * f - ty * u * W + tx * cp; O.y = a.y + dy * f + tx * u * W + ty * cp; O.nx = -ty * u + tx * e * nz; O.ny = tx * u + ty * e * nz; O.nz = nz; O.tx = tx * g; O.ty = ty * g; O.r = R; return O;
}
const RESW_SH = {
  // at rest: a wave that has reared up and doesn't break. The thick of it travels along it, the way a turn goes through starlings; what's left over trails along the floor
  cloud(o) {
    const t = o.t, c = o.sc, w = (a, f, k) => a * Math.sin(t * f + k), y = o.gy + w(2, 0.8, 0), x = o.gx + w(3, 0.5, 1), m = (a, b) => ({ x: x + a * c, y: y + b * c }), g = i => 1 + 0.24 * Math.sin(t * 1.15 - i * 0.95);
    return [[[m(32 + w(5, 0.9, 0.3), -44 + w(5, 0.8, 0.9)), m(33 + w(4, 0.9, 0), -62 + w(3, 0.8, 0.5)), m(17 + w(3, 0.9, 5.6), -76 + w(2, 0.8, 0)), m(-5, -71), m(-20, -53), m(-25, -32), m(-42 + w(2, 1, 1), -17), m(-66 + w(4, 1, 1.8), -20 + w(5, 0.8, 1.2))], [1.5, 8, 14.5, 17.5, 18, 15, 9, 2].map((q, i) => q * c * g(i)), 1.3], [[m(-23, -30), m(-9, -16), m(8, -11 + w(2, 1, 1)), m(24, -12 + w(2, 1, 2)), m(36 + w(3, 0.9, 0), -18 + w(4, 1, 2.6))], [13, 11, 8, 4.5, 1].map((q, i) => q * c * g(i + 5)), 1.1]];
  },
  // the hand, from behind and above: the arm from the dark over the tunnel, its back, four fingers and a thumb. The one that's next is up above its knuckle
  hand(o) {
    const T = o.tips, n0 = Math.max(0, ...T.map(q => q.f)), sh = T.reduce((n, q) => n + Math.max(0, q.f) * (q.x - o.mid) * 0.1, 0), mx = o.mid + sh, py = -150 + 2.5 * Math.sin(o.t * 1.7) + 12 * n0, S = [[flkP([mx - 158, py - 66], [mx - 118, py - 52], [mx - 84, py - 34], [mx - 58, py - 16]), [4, 7, 8.5, 9.5], 1], [flkP([mx - 52, py - 11], [mx - 24, py - 4], [mx + 10, py - 1], [mx + 44, py + 4]), [12, 15.5, 15.5, 11], 1.15]];
    for (let n = 0; n < 4; n++) {
      const q = T[n], kx = mx - 32 + 27 * n, ky = py + [10, 13, 12, 8][n], out = (n - 1.4) * 7, f = q ? q.f : -0.1 * n0, up = Math.max(0, -f), dn = Math.max(0, f), sw = 1.6 * Math.sin(o.t * 2.1 + n * 1.7), len = [1, 1.06, 1, 0.8][n];
      let A = { x: kx + out * 1.15 + 3 * up, y: ky + 21 * len - 36 * up }, B = { x: kx + out * 1.3 + sw * 0.6 + 9 * up, y: ky + 41 * len - 58 * up }, E = { x: kx + out * 0.7 + sw - 3 * up, y: ky + 60 * len - 62 * up };
      if (dn > 0) { const X = q.x + q.qv, Y = q.y - 6, bow = q.bow; A = { x: lerp(A.x, lerp(kx, X, 0.34) + bow * 0.8, dn), y: lerp(A.y, lerp(ky, Y, 0.34), dn) }; B = { x: lerp(B.x, lerp(kx, X, 0.7) + bow, dn), y: lerp(B.y, lerp(ky, Y, 0.7), dn) }; E = { x: lerp(E.x, X, dn), y: lerp(E.y, Y, dn) }; }
      const k = 1 + 0.26 * Math.max(up, dn); S.push([[{ x: kx, y: ky }, A, B, E], [7.6 * k, 7.4 * k, 6 * k, (4 + 4 * dn) * k], 3, q ? { L: q.L, x: q.x, y: q.y, side: q.side, big: q.big } : {}]);
    }
    S.push([flkP([mx - 50, py + 3], [mx - 70, py + 22 - 5 * n0], [mx - 71, py + 43 - 6 * n0], [mx - 60, py + 57 - 8 * n0]), [7.5, 7, 5.6, 3], 1.7]); return S;
  },
  // shut, and kept: four fingers rolled in, one under the other, the thumb across them
  fist(o) {
    const y = -48 + 2 * Math.sin(o.t * 1.4) + o.gy, x = o.gx + 2, S = [[flkP([x - 66, y - 44], [x - 46, y - 32], [x - 26, y - 14]), [3, 7, 10]], [flkP([x - 13, y - 2], [x + 5, y + 1]), [16.5, 16.5]]];
    for (let i = 0; i < 4; i++) { const k = [0, 2.5, 1.5, -2][i]; S.push([flkP([x + 1, y - 19 + i * 11.5], [x + 21 + k, y - 20 + i * 11.8], [x + 26 + k, y - 13 + i * 11.6], [x + 12 + k, y - 9.5 + i * 11.2]), [5, 5.2, 4.6, 3.4], 2.1]); }
    S.push([flkP([x - 12, y + 15], [x + 5, y + 23], [x + 22, y + 21], [x + 30, y + 12]), [7.5, 6.5, 5.2, 3], 1.5]); return S;
  },
  // a long head with nothing behind it but what it trails: brow, muzzle, the lower jaw, two ears laid back
  head(o) {
    const x = o.gx - 12, y = -50 + 2 * Math.sin(o.t * 1.6) + o.gy, h = o.hp || 0, turn = (px, py, a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return { x: x + px * c - py * s, y: y + px * s + py * c }; }, U = (px, py) => turn(px, py, h - o.ju), L = (px, py) => turn(px, py, h + o.jl), N = (px, py, k) => turn(px, py, h * k), w = k => Math.sin(o.t * 2.6 - k);
    const S = [[[N(-26, -4, 0.6), N(-48, 1 + 2 * w(0), 0.35), N(-74, 2 + 4 * w(1.1), 0.15), N(-104, 7 + 7 * w(2.2), 0)], [12, 9, 5, 1], 0.9], [[turn(-32, -7, h - o.ju * 0.4), turn(-16, -11, h - o.ju * 0.6), U(0, -14)], [8, 13.5, 14.5], 1.1], [[U(0, -14), U(20, -14), U(42, -10), U(60, -5), U(70, -1)], [13.5, 10.5, 7.5, 5, 2.4], 1.4, { out: 1 }], [[U(5, -25), U(19, -25), U(32, -19)], [3, 4, 2], 1.7], [[L(-10, 5), L(12, 12), L(36, 11), L(57, 4)], [9, 7, 5.4, 2.6], 1.6, { low: 1, out: -1 }], [[U(-6, -24), U(-22, -39), U(-41, -46)], [6, 4, 1], 1.5], [[U(-14, -20), U(-33, -28), U(-54, -29)], [5, 3.4, 1], 1.4]];
    S.eye = U(14, -17); S.ea = (h - o.ju) * D2R; return S;
  },
  // a rim, and three arms from the middle out past it, bent back from the way it turns
  wheel(o) {
    const R = o.R, P = [], r = [], sq = o.sq || 0, at = (d, b) => ({ x: o.gx + Math.cos(b) * d * (1 + 0.1 * sq) - Math.sin(b) * d * 0.16 * sq, y: o.gy + Math.sin(b) * d * (1 - 0.13 * sq) + 3 * sq }); for (let i = 0; i <= 14; i++) { P.push(at(R, i / 14 * TAU)); r.push(o.th); } const S = [[P, r, 2.3, { ring: 1 }]];
    for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + (o.rot || 0); S.push([[at(3, a + 1.3), at(R * 0.36, a + 0.72), at(R * 0.7, a + 0.32), at(R, a), at(R + 9, a - 0.3), at(R + 17, a - 0.72)], [5.5, 5, 4.4, 5, 3.4, 0.8], 1.45]); } return S;
  },
  man: o => FLK_SH.man(o), heap: o => FLK_SH.heap(o),
};
for (const k of ['cloud', 'fist', 'head']) FLK_SH[k] = RESW_SH[k];          // (whoever still asks for the old ones)

// ---------------------------------------------------------------- the mind: which shape, where, how tight
// W: { key, S the shape · grip how hard each pulls for its place · wob how much it drifts · rimN the share of them that's loose at the rim, rim how far out · flow, loop round the limbs · lag: further off than
// this and it's drawn as one of its own · eyes the share with their eyes open · tight wings half shut · rip light running through them · H holes [x, y, r] · lo coming apart }
const reSwEase = (s, a, b) => smooth(clamp((s - a) / (b - a), 0, 1));
function reSwWant(v, p, t, a) {
  const u = v.u, F = View.F, dir = View.dirOf(u), mine = a && a.actor === u, q = mine ? t - a.t0 : 0, X = x => (x - u.x) * dir, o = { t, sc: p.sc * (u.flkRing ? 0.74 : 1), gx: (v.x - u.x) * dir + p.gx, gy: p.gy, ju: p.ju, jl: p.jl, hp: p.hp || 0 };
  const W = { grip: 8, wob: 2.6, flow: 0.045, loop: 1, rimN: 0.24, rim: 13, lag: 13, eyes: 0.08, rip: 1, lo: 0, lane: 0 }, set = (key, S, w) => Object.assign(W, w, { key, S }), at = b => { const g = b.tgt || a.target; return { x: X(g.x), y: g.y - u.y }; };
  if (v.flkFall != null) {
    const f = t - v.flkFall; if (f < 1.15) { o.k = smooth(clamp((f - 0.55) / 0.4, 0, 1)); o.gy = 0; return set('man', RESW_SH.man(o), { grip: 13, loop: 0, flow: 0, rimN: 0.14, rim: 5, rip: 0, eyes: 0.3, wob: 2 + 5 * reSwEase(f, 0.9, 1.15) }); }
    W.leave = f - 1.15; return set('cloud', RESW_SH.cloud(o), { grip: 4, wob: 12, lag: -1, rip: 0 });
  }
  if (v.flkArr != null && t - v.flkArr < 2.3) { const s = t - v.flkArr; if (s < 0.6) W.hang = 1; else W.drop = s - 0.6; return set('cloud', RESW_SH.cloud(o), { grip: 7, wob: 4, lag: s < 1.6 ? -1 : 13, eyes: 0.5, rip: 0 }); }
  if (v.dazeT != null && t >= v.dazeT && !v.rise) return set('heap', RESW_SH.heap(o), { grip: 9, wob: 0.6, flow: 0, loop: 0, rimN: 0.1, rim: 3, eyes: 0.06, rip: 0, limp: 1 });
  if (u.flkLost && !mine || mine && a.flkBurst) return set('cloud', RESW_SH.cloud(o), { grip: 3.2, wob: 30, lost: 1, lag: -1, rip: 0 });
  if (mine && a.id === 'flkHand' && !a.cut && a.blows.length > 2) {
    const B = a.blows, L2 = B[B.length - 1].L, E = L2 + 0.5;
    if (q > 0.3 && t < E) {
      const xs = B.map(b => at(b)), mid = (Math.min(...xs.map(h => h.x)) + Math.max(...xs.map(h => h.x))) / 2 - 2, heroes = F.living('hero'), ord = [0, 1, 2].sort((i, j) => xs[i].x - xs[j].x || i - j);
      // (they fly to where the finger is and get there 0.05 s behind it, so it comes down that much before the blow)
      o.tips = ord.map((i, n) => {
        const L = B[i].L, s = t - L, same = xs.filter(h => Math.abs(h.x - xs[i].x) < 4), sh = same.length > 1 ? (same.indexOf(xs[i]) - 1) * 6 : 0, g = B[i].tgt || a.target, f = s < -0.62 ? 0 : s < -0.17 ? -easeOut(clamp((s + 0.62) / 0.34, 0, 1)) : s < 0.17 ? lerp(-1, 1, Math.pow(clamp((s + 0.17) / 0.115, 0, 1), 1.8)) : 1 - reSwEase(s, 0.17, 0.5);
        const bow = heroes.some(h => h !== g && h.y < g.y - 6 && Math.abs(h.x - g.x) < 30) ? 27 : 9, qv = (s < 0 && s > -0.32 ? 1.6 * Math.sin(s * 78) : 0) + (s >= 0 && s < 0.17 ? 2.4 * Math.sin(s * 66) * (1 - s / 0.17) : 0);
        return { x: xs[i].x + sh - 3, y: xs[i].y, f, L, bow, qv, side: i === 0 ? 1 : i === 1 ? -1 : 0, big: [0.8, 1, 1.35][i], i };
      });
      o.mid = mid; v.flkTips = o.tips; const hot = B.some(b => t > b.L - 0.62 && t < b.L + 0.24), c = Object.assign({}, o, { sc: 0.78, gy: 8, gx: 0 });
      W.S0 = RESW_SH.cloud(c); W.key0 = 'cloud'; W.pour = q - 0.3; return set('hand', RESW_SH.hand(o), { grip: hot ? 34 : lerp(8, 17, reSwEase(q, 0.4, 1.3)), wob: 1, flow: 0, loop: 0, rimN: 0.17, rim: 6, lag: 30, eyes: 0.06, tight: 1, rip: 0.5 });
    }
    if (q > 0.3) { const e = reSwEase(t, E + 0.1, E + 0.78), xs = B.map(b => at(b).x); o.gx = lerp((Math.min(...xs) + Math.max(...xs)) / 2, 0, e); o.gy = lerp(-64, 0, e) - 22 * Math.sin(Math.PI * e); return set('fist', RESW_SH.fist(o), { grip: 12, wob: 1, flow: 0, loop: 0, rimN: 0.16, rim: 6, tight: 1, lag: 26, rip: 0.4 }); }
  }
  if (mine && a.id === 'flkJaw' && q > 0.06) { const lo = p.lo || 0; return set('head', RESW_SH.head(o), { grip: q < 0.55 ? 11 : 33 - 12 * lo, wob: 1 + 5 * lo, flow: 0, loop: 0, rimN: 0.2 + 0.4 * lo, rim: 7 + 12 * lo, lag: 24, tight: 1, eyes: 0.05, rip: 0.4, lo, front: q > 0.9 }); }
  if (mine && a.id === 'flkWheel' && q > 0.1) {
    const b = a.blows[0], L0 = b.L - a.t0, L1 = a.blows[1].L - a.t0, h = at(b), tx = h.x, ty = h.y, wall = X(24), tight = reSwEase(q, 0.55, 1.25), G = L0 - 0.36, grow = reSwEase(q, 0.08, 0.6);
    o.R = lerp(10, 34, grow) - 4 * tight; o.th = lerp(8, 5.4, tight); const go = q > G; v.flkSpin = v.flkSpinT != null && t - v.flkSpinT < 0.5 && q > 0.12 ? (v.flkSpin || 0) + clamp(t - v.flkSpinT, 0, 0.05) * (go ? 21 : lerp(3, 17, reSwEase(q, 0.2, G))) : 0; v.flkSpinT = t; o.rot = v.flkSpin;
    const dist = Math.abs(wall - tx), sp = Math.max(1, tx) / 0.36, E = L0 + dist / sp; W.lane = Math.max(0, ty);
    if (q < E) {
      const k = go ? (q - G) / 0.36 : 0, back = 30 * reSwEase(q, G - 0.42, G - 0.08) * (1 - clamp((q - G) / 0.05, 0, 1)), low = o.R + o.th + 4, hop = 9 * bump(q, L0 + 0.03, 0.13); o.gx = go ? tx * k : -back; o.gy = -low + ty * reSwEase(k, 0, 0.62) - hop - 3 * back / 30; o.sq = go ? (hop > 1 ? 0.2 : 1) : 0.5 * back / 30 + 0.16 * tight; if (go) o.gx += 2;
      return set('wheel', RESW_SH.wheel(o), { spin: o.rot / TAU, grip: q < 0.6 ? 12 : 44, wob: 0.8, rimN: 0.1, rim: 4, tight: 1, lag: 30, eyes: 0.04, rip: 0, loop: 0, flow: 0 });
    }
    W.burst = { s: q - E, x: wall, y: ty, back: q - (L1 - 0.42), tx, ty, home: q - (L1 + 0.1) }; return set('cloud', RESW_SH.cloud(o), { grip: q > L1 + 0.1 ? 7 : 13, wob: 4, lag: q > L1 + 0.5 ? 13 : -1, rip: 0 });
  }
  if (mine && a.id === 'flkDark') { W.river = q; return set('cloud', RESW_SH.cloud(o), { grip: 10, eyes: q < 0.4 ? 0.7 : 0.4, lag: 13, wob: q < 0.36 ? 0.8 : 2.4, rip: 0 }); }
  if (u.flkHold && !mine) { const f = u.flkHold === 'flkFist'; if (f) return set('fist', RESW_SH.fist(o), { grip: 10, wob: 1.1, flow: 0, loop: 0, rimN: 0.18, rim: 7, tight: 1, eyes: 0.12, rip: 0.8 }); o.ju = 3 + 3 * Math.sin(t * 1.3); o.jl = 4 + 3 * Math.sin(t * 1.3 + 0.4); o.hp = 3 * Math.sin(t * 0.7); return set('head', RESW_SH.head(o), { grip: 11, wob: 1.1, flow: 0, loop: 0, rimN: 0.2, rim: 7, tight: 1, eyes: 0.05, rip: 0.8 }); }
  if (v.flkMan) { o.gy = -2; o.k = v.flkMan; return set('man', RESW_SH.man(o), { grip: 9, wob: 1.6, flow: 0, loop: 0, rimN: 0.16, rim: 6, tight: 1, eyes: 0.16, rip: 0.6 }); }
  const rg = u.flkRing ? 0 : 1, h1 = 9 * rg * Math.max(0, Math.sin(t * 0.62)), h2 = rg * 8 * Math.max(0, Math.sin(t * 0.47 + 2)); return set('cloud', RESW_SH.cloud(o), { grip: mine ? 12 : 7, eyes: v.reAim ? 0.4 : F.flkDark && F.flkDark.by === u.id ? 0.5 : 0.08, H: [[o.gx - 17 + 6 * Math.sin(t * 0.31), -46 + 9 * Math.cos(t * 0.37) + o.gy, h1], [o.gx + 5 + 6 * Math.sin(t * 0.4), -72 + 4 * Math.cos(t * 0.3) + o.gy, h2 * 0.8]] });
}
const reSwBez = (a, b, c, d, k) => { const m = 1 - k; return m * m * m * a + 3 * m * m * k * b + 3 * m * k * k * c + k * k * k * d; };
// one step of all of them, 60 a second
function reSwFly(v, W, t, dt) {
  const M = v.flkM, u = v.u, F = View.F, dir = View.dirOf(u), X = x => (x - u.x) * dir, PL = reSwPlaces(W.key, W.S), PA = W.S0 ? reSwPlaces(W.key0, W.S0) : null, dark = F.flkDark && F.flkDark.by === u.id, ring = u.flkRing && View.of(F.units.find(q => q.id === u.flkRing.id)), L = dark || W.river != null ? flkLamp(t) : null, H = v.flkHole, floor = -2, lo = W.lo;
  const alive = 0.5 + 0.5 * clamp(v.hpLag / u.hpMax, 0, 1); let hr = 0; if (H) { const s = t - H.t0; hr = H.r * smooth(clamp(s / 0.07, 0, 1)) * (H.hold ? 1 : 1 - smooth(clamp((s - 0.16) / 0.4, 0, 1))); }
  const lx = L ? X(L.x) : 0, ly = L ? L.y - u.y : 0, low = W.key === 'hand' && v.flkTips ? floor + Math.max(0, ...v.flkTips.map(q => q.y)) : floor + (W.lane || 0);
  for (let i = 0; i < FLK_N; i++) {
    const b = M[i], C = FLK_B[i], Q = RESW_B[i]; let w = W.grip * (0.8 + 0.4 * C.out), wob = W.wob, loose = 0, tx, ty; b.fold = 0; b.fr = 0; b.lamp = 0; b.ring = 0;
    if (C.last >= alive && !b.dead && u.hp < u.hpMax && v.flkFall == null) { b.dead = t; b.vy -= 40 * C.out; b.vx += (C.k - 0.5) * 120; }
    if (b.dead || b.fell) {          // knocked out of the air: down to the floor, and up again if it isn't finished
      const s = t - (b.dead || b.fell); const fy = floor - 7 + 13 * Q.ord; if (b.y < fy) { b.vy += 620 * dt; b.vx *= 1 - 1.5 * dt; b.down = 0; } else { b.y = fy; b.vy = 0; b.vx *= 0.7; b.down = 1; } b.x += b.vx * dt; b.y += b.vy * dt; b.fold = 1; b.loose = 1; if (b.fell && s > 0.75 + 0.5 * C.k) { b.fell = 0; b.vy = -90; } continue;
    }
    const q = PL[i], G = W.S[q.l][3], rg = G && G.ring, rim = Q.rim < W.rimN; let o;
    o = reSwSpot(W.S, q, rg ? W.spin : W.loop ? W.flow * t * (0.6 + 0.8 * C.k) : 0, W.loop && !rg ? Q.way : 0, rim ? W.rim * (0.12 + 0.88 * Q.out) * (0.75 + 0.35 * Math.sin(t * 1.1 + Q.a)) : -1); tx = o.x; ty = o.y; b.nx = -o.nx; b.ny = o.ny; b.nz = o.nz; b.hx = -o.tx; b.hy = o.ty; b.r = o.r; b.s = q.s; b.lo = 0; if (rim) loose = 1;
    // it pours from one shape into another: whoever's turn hasn't come still waits in the old one
    if (PA) { const k = W.pour - 0.62 * q.pr - 0.07 * C.k; if (k < 0) { o = reSwSpot(W.S0, PA[i], 0, 0, -1); tx = o.x; ty = o.y; b.nx = -o.nx; b.ny = o.ny; b.nz = o.nz; w = 10; loose = 0; } else if (k < 0.46) { const z = k / 0.46; ty -= 54 * Math.sin(Math.PI * z) * (1 - z); tx -= 26 * Math.sin(Math.PI * z) * (1 - z); w = lerp(7, w, z * z); loose = 1; } }
    // the foot of a finger that has come down: it breaks on the slabs, runs off low and climbs back
    if (G && G.L != null) { const s = t - G.L; if (s > -0.17 && s < 0.3) b.lo = 1; if (q.s > 0.52 && s > 0.1 && s < 1) { if (s < 0.5) { const k = clamp((s - 0.1 - 0.06 * C.k) / 0.26, 0, 1), sd = G.side || Q.side, e = 1 - (1 - k) * (1 - k); if (k > 0) { tx = G.x + sd * (5 + (30 + 44 * C.k) * e * G.big); ty = G.y - 3 - (5 + 26 * C.out * C.out * G.big) * Math.sin(Math.PI * 0.62 * k) - 46 * k * k * C.k * (0.3 + Q.ord); tx += 16 * (Q.ord - 0.5) * k; w = 26; wob = 1; loose = 1; } } else { w = Math.min(w, 11); loose = 1; } } }
    if (lo > 0) { const k = lo * (0.4 + Q.out); tx += k * 24 * Math.sin(t * 2.3 * C.jf + C.jx); ty += k * 17 * Math.sin(t * 2 * C.jf + C.jy); if (Q.out < lo * 0.8) loose = 1; w *= 1 - 0.4 * lo; }
    if (W.front && G && G.low && ty > -17 && !loose) b.fr = 1;
    if (W.lost) { const k = t * (0.7 + C.k) + C.jx; tx = (C.out - 0.5) * 150 + 30 * Math.cos(k * 1.3); ty = -58 + (C.k - 0.5) * 86 + 18 * Math.sin(k * 1.7); wob = 8; w = 4; loose = 1; }
    if (W.hang) { [tx, ty] = flkRoof(i, u, X); w = 60; wob = 0; b.fold = 2; }
    if (W.drop != null && W.drop < 1.3) { const go = flkGo(i); loose = 1; if (W.drop < go) { [tx, ty] = flkRoof(i, u, X); w = 60; wob = 0; b.fold = 2; } else if (W.drop < go + 0.24) { b.vy += 900 * dt; b.y += b.vy * dt; b.fold = 3; b.loose = 1; continue; } }
    if (W.leave != null) { loose = 1; if (C.last < 0.1) { const s = Math.max(0, W.leave - 0.5 - 1.4 * C.k); tx = 26 * Math.sin(t * 1.4 + C.jx) - 20; ty = s > 0 ? -380 : -70 - 30 * C.k; w = s > 0 ? 2.4 : 4; } else if (W.leave > 0.5 * C.k) { b.dead = t; b.vx += (C.k - 0.5) * 160; b.vy -= 70 * C.out; continue; } }
    if (W.burst) {
      const B = W.burst, hi = (C.out + C.roll + 0.25) / 1.5 + 0.1, dl = 0.34 * (0.55 * C.k + 0.45 * Math.abs(hi - 0.5) * 2); if (B.home > dl * 0.6) { w = 7; } else if (B.back > dl - 0.16) { const k = clamp((B.back - dl + 0.16) / 0.52, 0, 1.25); tx = lerp(B.x, B.tx - 34, k); const bow = Math.sin(Math.PI * Math.min(1, k)); tx += 26 * (C.k - 0.5) * (0.4 + bow); ty = B.ty - 34 - (hi - 0.5) * (30 + 46 * bow) - 10 * bow * Math.sin(C.jx); w = 30; wob = 2; } else { tx = B.x - 14 + 44 * C.k * (1 - C.out); ty = B.ty - 3 - 124 * Math.pow(C.out, 1.7) * smooth(clamp(B.s / 0.22, 0, 1)); w = 24; }
    }
    // everything it has goes up over the roof and comes down on the lamp; two in five stay there
    const stay = i % 5 < 2;
    if (W.river != null) {
      const d0 = 0.36 + 0.42 * (0.6 * i / FLK_N + 0.4 * C.k), k = clamp((W.river - d0) / 0.46, 0, 1), across = 13 * (Q.out - 0.5) * Math.sin(Math.PI * k) * 2.4;
      if (k > 0 && k < 1) { const e = k * k * (3 - 2 * k) * 0.4 + k * 0.6; tx = reSwBez(tx, -34, 26, lx, e) + across; ty = reSwBez(ty, -150, -262, ly, e) + across * 0.7; w = 26; wob = 1.4; loose = 1; } else if (k >= 1 && !stay) { const z = clamp((W.river - d0 - 0.46) / 0.72, 0, 1), e = smooth(z); tx = reSwBez(lx, lx + 46, 70, tx, e) + 12 * (Q.out - 0.5) * (1 - z); ty = reSwBez(ly, ly + 66, -92, ty, e); w = 12; loose = z < 0.9 ? 1 : loose; }
      if (k >= 1 && stay) b.lamp = 1;
    } else if (dark && stay) b.lamp = 1;
    if (b.lamp) { const k = (i * 0.6180339) % 1 * TAU, d = 2 + 12 * Math.sqrt(C.k); tx = lx + Math.cos(k) * d; ty = ly + Math.sin(k) * d * 0.95; w = 16; wob = 0.5; b.nx = -Math.cos(k); b.ny = Math.sin(k); b.nz = 0.3; if (Math.hypot(b.x - tx, b.y - ty) < 8) { b.fold = C.k < 0.55 ? 2 : 0; w = 24; } loose = 1; }
    if (ring && i % 2) { const k = t * 2.6 + i * 2.399, d = 44 + 9 * C.k; tx = X(ring.x + 16) + Math.cos(k) * d; ty = ring.y - u.y + (ring.lift || 0) - 54 + Math.sin(k) * d * 0.34 + (C.out - 0.5) * 11 + Math.cos(k) * 5; w = 20; wob = 1; b.ring = Math.sin(k) < 0 ? -1 : 1; b.nx = Math.cos(k) * 0.9; b.ny = -Math.sin(k) * 0.3; b.nz = b.ring < 0 ? 0.6 : 0; loose = 1; }
    if (wob) { const k = t * C.jf * (wob > 6 ? 1.4 : 2.1); tx += wob * Math.sin(k + C.jx); ty += wob * 0.8 * Math.sin(k * 1.27 + C.jy); }
    if (!b.lamp && !b.ring) { if (hr > 1) { const dx = tx - H.x, dy = ty - H.y, d = Math.hypot(dx, dy) || 1; if (d < hr) { const k = hr + 4 * C.k; tx = H.x + dx / d * k; ty = H.y + dy / d * k; w = Math.max(w, 30); } } if (W.H) for (const h of W.H) if (h[2] > 1.5) { const dx = tx - h[0], dy = ty - h[1], d = Math.hypot(dx, dy) || 1; if (d < h[2]) { const k = h[2] * (0.9 + 0.25 * C.k); tx = h[0] + dx / d * k; ty = h[1] + dy / d * k; } } }
    if (ty > low) ty = low - 2 * C.k; if (w > 44) w = 44;          // (any harder and the spring overshoots for good)
    b.vx += ((tx - b.x) * w * w - b.vx * 2 * w * 0.86) * dt; b.vy += ((ty - b.y) * w * w - b.vy * 2 * w * 0.86) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.off = Math.hypot(tx - b.x, ty - b.y); b.loose = loose || b.off > W.lag ? 1 : 0;
  }
}

// ---------------------------------------------------------------- all of them, put down in one picture. fx: where x 0 of theirs is on the paper; wx, wy: how far the paper's own middle is from the stage's corner
// pick(b): which of them
function reSwPut(B, M, W, t, fx, pick) {
  const gone = b => b.dead && t - b.dead > 1.5, sd = W.tight ? 1 : 0, rip = W.rip || 0, wave = (x, y) => { const c = Math.cos(x * 0.058 + y * 0.034 - t * 1.9); return c > 0 ? rip * c ** 9 : 0; }; reSwOpen(B);
  const one = (i, far) => {
    const b = M[i], C = FLK_B[i], Q = RESW_B[i], sx = fx - b.x, X = Math.round(sx) - B.ox, Y = Math.round(b.y) - B.oy, vx = -b.vx, sp = Math.hypot(b.vx, b.vy); let fl = 0, an = 0, ph, size = Q.sz, off = 0;
    if (b.fold === 1) { fl = 1; ph = b.down ? 3 + (i & 1) : 4; an = b.down ? [0, 8, 1, 7, 15, 9][i % 6] : Math.floor(t * 9 * (0.6 + C.k) + i) & 15; off = b.down ? -0.6 : 0.2; size = Math.min(1, size); }
    else if (b.fold) { fl = 2; ph = 0; an = b.fold === 2 ? 0 : 1; }
    else if (b.loose) {
      size = Math.min(3, size + (Q.z > 0.86 && !W.tight ? 1 : 0)); if (sp > 62) { fl = 1; an = Math.round(Math.atan2(b.vy, vx) / TAU * 16) & 15; } else an = clamp(Math.round(2 + vx / 34 + C.roll), 0, 4); ph = Math.sin(t * 0.9 + Q.a) > 0.72 && sp < 150 ? 2 : Math.floor((t * (5 + 2 * C.k + Math.min(5, sp / 130)) + C.ph) * 6) % 6; off = 0.5;
      if (far) { off = -0.8; size = Math.max(0, size - 1); } if (b.lamp) off = -1.4;
    } else { if (Q.z < 0.3) return; const r = wave(sx, b.y); off = r * 1.3; size = b.r < 4.5 ? 0 : clamp(size - (sd && Q.sz > 1 ? 1 : 0) + (r > 0.5 ? 1 : 0), 0, 2); fl = W.tight || Q.z < 0.58 ? 1 : 0; an = fl ? Math.round(Math.atan2(b.hy, b.hx) / TAU * 16) & 15 : clamp(Math.round(2 + (b.hx || 0) * 1.4), 0, 4); ph = Math.floor((t * 2 - b.s * 2.4 + 0.2 * C.k + 40) * 6) % 6; }
    const S = reSwBat(fl, size, fl === 2 ? 0 : ph, an); reSwStamp(B, S, X, Y, off, !far);
    const open = b.dead || b.fell || b.fold === 3 ? 0 : b.lamp ? 0.7 : b.loose ? Math.max(0.34, W.eyes) : W.eyes; if (Q.eye < open && !far && hash2(i, Math.floor(t * 0.8 + C.k), 9) > 0.1) for (let j = 0; j < S.E.length; j++) B.y.push([X + S.E[j][0], Y + S.E[j][1], j]);
  };
  const ok = b => !gone(b) && !(b.dead && t - b.dead > 1 && hash2(Math.round(b.x), 3, 7) < (t - b.dead - 1) * 2) && pick(b);
  for (const i of RESW_Z) if (M[i].loose && RESW_B[i].z < 0.34 && !M[i].lamp && ok(M[i])) one(i, 1);
  for (const i of RESW_Z) { const b = M[i]; if (b.loose || !ok(b)) continue; const c = reSwC(0.4 * RESW_B[i].z - 0.55), X = Math.round(fx - b.x) - B.ox, Y = Math.round(b.y) - B.oy, z = RESW_B[i].side * 5; const k = b.r < 5.5 ? 4 + (i & 1) : i & 3, k2 = b.r < 5.5 ? 5 - (i & 1) : (i + 1) & 3, hx = b.hx || 0, hy = b.hy || 0; reSwCrumb(B, k, X, Y, c); reSwCrumb(B, k2, X + Math.round(hx * z), Y + Math.round(hy * z), c); if (b.lo) for (const m of [-10, 10]) reSwCrumb(B, k, X + Math.round(hx * m), Y + Math.round(hy * m), c); }
  for (const i of RESW_Z) if (!M[i].loose && ok(M[i])) one(i, 0);
  for (const i of RESW_Z) if (M[i].loose && (RESW_B[i].z >= 0.34 || M[i].lamp) && ok(M[i])) one(i, 0);
  reSwLit(B);
}
let RESW_BUF = null; const reSwPaper = (x, y) => { const A = RESW_BUF || (RESW_BUF = arBuf(440, 400)); A.begin(x, y); return A; }, reSwOn = A => ({ P: A.P, I: null, W: A.W, w: A.W, h: A.H, ox: A.ox, oy: A.oy, gx: A.ox, gy: A.oy, n: 0 });
// some of them on their own, among the fighters: what's in front of whoever stands there, or behind
function reSwLayer(q, v, pick, lit) {
  const M = v.flkM, W = v.flkW; if (!M || !W) return; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const fx = (v.x - v.u.x) * View.dirOf(v.u); for (const b of M) if (pick(b)) { x0 = Math.min(x0, fx - b.x); x1 = Math.max(x1, fx - b.x); y0 = Math.min(y0, b.y); y1 = Math.max(y1, b.y); } if (x1 < x0) return;
  const A = reSwPaper(v.x + x0 - 16, v.y + (v.lift || 0) + y0 - 16); A.box(A.ox, A.oy, v.x + x1 + 16, v.y + (v.lift || 0) + y1 + 16); const B = reSwOn(A), L = RESW_L, was = [L.x, L.y, L.warm]; B.w = A.x1; B.h = A.y1; B.ox -= Math.round(v.x); B.oy -= Math.round(v.y + (v.lift || 0)); if (lit) { L.x = lit.x; L.y = lit.y; L.warm = 1.15; } reSwPut(B, M, W, v.flkAtT || 0, fx, pick); [L.x, L.y, L.warm] = was; A.end(q);
}

// ---------------------------------------------------------------- its poses, and how it's drawn
for (const k in FLK_POSES) Object.assign(FLK_POSES[k], { hp: 0, lo: 0, ey: 1 });
rePoses(['swarm'], FLK_POSES.idle, {
  flkRise: { gy: 13, sc: 0.76 }, flkLamp: { sc: 0.88, gy: 2 },
  reSwCoil: { adv: -0.05, gx: -26, gy: 6, ju: 2, jl: 2, hp: -9 }, reSwCoil2: { adv: -0.07, gx: -34, gy: 14, ju: 2, jl: 2, hp: -15 },
  reSwRush: { adv: 0.72, gx: 0, gy: 27, ju: 7, jl: 6, hp: 2 }, reSwRear: { adv: 1, gx: -16, gy: 2, ju: 48, jl: 20, hp: -6 }, reSwGape: { adv: 1, gx: -20, gy: 5, ju: 62, jl: 27, hp: -5 }, reSwGape2: { adv: 1, gx: -23, gy: 4, ju: 68, jl: 30, hp: -6 },
  reSwTop: { adv: 1, gx: 0, gy: 10, ju: -27, jl: 30, hp: 0 }, reSwTopT: { adv: 1, gx: 6, gy: 14, ju: -47, jl: 34, hp: 0, lo: 0.1 }, reSwLow: { adv: 1, gx: -3, gy: 14, ju: -40, jl: 43, hp: 0, lo: 0.14 },
  reSwBite: { adv: 1, gx: 4, gy: 8, ju: -40, jl: 2, hp: 0, lo: 0.14 }, reSwBiteT: { adv: 1, gx: 10, gy: 4, ju: -46, jl: -44, hp: 0, lo: 0.3 }, reSwPast: { adv: 1, gx: 8, gy: 2, ju: -30, jl: -36, hp: 0, lo: 0.8, ey: 0 },
  reSwBack: { adv: 0.45, gx: 0, gy: -4, ju: 16, jl: 12, hp: -4, lo: 0.55, ey: 0 }, reSwWhole: { adv: 0, gx: 0, gy: 0, ju: 4, jl: 5, hp: 0, lo: 0, ey: 1 },
});
{
  const AS = ART.swarm, idle0 = AS.idle; Object.assign(AS, { wide: 70, camTall: 112, tall: 92, front: 22 }); MOVES.flkHand.camTall = 214; MOVES.flkJaw.camTall = 150;
  reKeys('flkJaw', { lead: [[0.3, 'reSwCoil', 0.3, 'out'], [0.6, 'reSwCoil2', 0.3], [0.98, 'reSwRush', 0.34, 'in'], [1.18, 'reSwRear', 0.2, 'out']], blows: [
    [[-0.22, 'reSwGape', 0.12, 'out'], [-0.14, 'reSwGape2', 0.08], [-0.045, 'reSwTop', 0.095, 'in'], [0.06, 'reSwTopT', 0.105, 'out'], [0.14, 'reSwTopT', 0.08]], [[-0.15, 'reSwLow', 0.09, 'out'], [-0.13, 'reSwLow', 0.02], [-0.045, 'reSwBite', 0.085, 'in'], [0.07, 'reSwBiteT', 0.115, 'out'], [0.16, 'reSwBiteT', 0.09]]], tail: [[0.4, 'reSwPast', 0.24, 'out'], [0.82, 'reSwBack', 0.42], [1.1, 'reSwWhole', 0.28, 'out']] });
  AS.idle = function (p, t, id, c) { const v = c && c.flkV; if (v) v.reAim = !!c.aimed; return idle0.apply(this, arguments); };
  AS.state = function (v, p, t, a) {
    const act = a && a.actor === v.u ? a : null, W = reSwWant(v, p, t, act), F = View.F; reSwLights(t);
    const M = v.flkM; if (!M || t < v.flkAtT - 1e-6 || t - v.flkAtT > 0.6) {          // the first time, or after a jump in time: everyone in their place
      const PL = reSwPlaces(W.key, W.S), N = v.flkM = M || FLK_B.map(() => ({})); N.forEach((b, i) => { const o = reSwSpot(W.S, PL[i], W.spin || 0, 0, -1); Object.assign(b, { x: o.x, y: o.y, nx: -o.nx, ny: o.ny, nz: o.nz, hx: -o.tx, hy: o.ty, s: PL[i].s, vx: 0, vy: 0, off: 0, fell: 0, loose: 0, dead: b.dead || 0 }); }); v.flkAtT = t; for (let i = 0; i < 24; i++) reSwFly(v, W, t, 1 / 60);
    }
    // a blow that lands knocks a dozen of them out of the air and shoves the rest the way it went
    const h = v.hit; if (h && h !== v.flkHit && t >= h.t0) { v.flkHit = h; const x = 4 + (v.x - v.u.x) * View.dirOf(v.u), y = -42; let n = 6 + Math.round(clamp(h.amp, 0, 8)); for (let i = 0; i < FLK_N; i++) { const b = v.flkM[(i * 37) % FLK_N], d = Math.hypot(b.x - x, b.y - y); if (d < 54 && !b.dead) { b.vx -= 230 * (1 - d / 54); b.vy -= 90 * (hash2(i, 3, 5) - 0.35); if (n > 0 && d < 32 && !b.fell) { n--; b.fell = t; b.vy = -60 - 80 * hash2(i, 4, 5); b.vx = -90 * hash2(i, 5, 5) + 20; } } } }
    const n = Math.min(36, Math.floor((t - v.flkAtT) * 60 + 1e-6)); for (let i = 0; i < n; i++) reSwFly(v, W, v.flkAtT + (i + 1) / 60, 1 / 60); v.flkAtT += n / 60;
    v.flkW = W; v.flkForm = v.flkKey !== W.key ? 0 : Math.min(1, (v.flkForm || 0) + n / 50); v.flkKey = W.key;
    p.flkM = v.flkM; p.flkT = t; p.clk = Math.round(t * 60); p.flkF = (v.x - v.u.x) * View.dirOf(v.u); p.flkV = v; v.flkP = p;          // (clk: View only draws a fighter again when a number in its pose has moved by a quarter; they never stop moving)
    // behind whoever it's for; and what has to be in front of them, or go round the moth, has a place of its own among the fighters
    if (act && !act.done && act.blows.length && act.id !== 'flkRound') { const B = act.blows, b = B[Math.min(act.bi, B.length - 1)], g = b.tgt || act.target, lo = Math.min(...F.living('hero').map(o => o.y), 1e9), on = act.id === 'flkHand' ? t > b.L - 0.2 || (act.bi > 0 && t < B[act.bi - 1].L + 0.3) : t > b.L - 0.42, w = act.id === 'flkHand' && t < b.L - 0.2 && act.bi > 0 ? (B[act.bi - 1].tgt || act.target) : g; if (act.id !== 'flkHand' && on) v.ord = { t, y: w.y - 1 }; if (act.id === 'flkHand' && t > act.t0 + 0.5) v.ord = { t, y: on ? w.y - 1 : lo - 1 }; } else if (act && act.done && act.blows.length && t < act.lastL + 1.15) { const b = act.blows[act.blows.length - 1], g = b.tgt || act.target; v.ord = { t, y: g.y - 1 }; }
    const need = (k, on, y, pick, lit) => { const P = v.reP || (v.reP = {}); if (!on) return; const o = P[k]; if (o && o.F === F && View.props && View.props.includes(o)) { o.t1 = t + 0.12; o.yy = y; } else { const z = P[k] = { F, t0: t - 0.01, t1: t + 0.12, yy: y, y: () => z.yy, draw: q => reSwLayer(q, v, pick, lit && lit()) }; (View.props || (View.props = [])).push(z); } };
    if (v.alpha == null || v.alpha > 0) { const g = act && act.blows.length ? (act.blows[Math.min(act.bi, act.blows.length - 1)].tgt || act.target) : null; need('f', g && v.flkM.some(b => b.fr), g ? g.y + 0.5 : 0, b => b.fr); const o = v.u.flkRing && F.units.find(x => x.id === v.u.flkRing.id); const m = o && View.of(o), L = () => ({ x: m.x + 22, y: m.y + (m.lift || 0) - 46 }); need('b', !!m, o ? o.y - 0.5 : 0, b => b.ring < 0, L); need('n', !!m, o ? o.y + 0.5 : 0, b => b.ring > 0, L); }
  };
  AS.draw = function (p, st, o = {}) {
    let M = p.flkM, W = p.flkV && p.flkV.flkW, S = W && W.S; const t = p.flkT || 0, fw = p.flkF || 0, v = p.flkV;
    if (!M || !W) { S = RESW_SH.head({ t: 0, gx: 0, gy: 0, ju: 5, jl: 7, hp: 0 }); W = { tight: 1, eyes: 0, rip: 0, S }; const PL = reSwPlaces('head', S), k0 = RESW_L.warm; RESW_L.x = 320; RESW_L.y = 90; RESW_L.warm = 1; RESW_L.hue = 2; RESW_L.cold = 1; void k0; M = FLK_B.map((C, i) => { const rim = RESW_B[i].rim < 0.2, q = reSwSpot(S, PL[i], 0, 0, rim ? 6 * RESW_B[i].out : -1); return { x: q.x, y: q.y, nx: -q.nx, ny: q.ny, nz: q.nz, hx: -q.tx, hy: q.ty, s: PL[i].s, vx: 0, vy: 0, off: 0, loose: rim ? 1 : 0 }; }); }          // (a picture of it, for the turn strip: the head)
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const mine = b => !b.fr && !b.ring; for (const b of M) { if ((b.dead && t - b.dead > 1.5) || !mine(b)) continue; x0 = Math.min(x0, b.x); x1 = Math.max(x1, b.x); y0 = Math.min(y0, b.y); y1 = Math.max(y1, b.y); }
    if (x1 < x0) { x0 = x1 = 0; y0 = y1 = -40; } [x0, x1] = [fw - x1, fw - x0]; const c = (x0 + x1) / 2; x0 = Math.max(x0, c - 204); x1 = Math.min(x1, c + 204); y0 = Math.max(y0, -400);
    prBegin(x0 - 15, y0 - 15, x1 + 15, y1 + 15); prPart(); PR.nr[PR.cur] = 1; const nk = v ? flkNightK() : 0, B = { P: PR.col, I: PR.id, W: PR.SW, w: PR.w, h: PR.h, ox: PR.ox, oy: PR.oy, n: PR.cur, gx: Math.round(v ? v.x : 456) + PR.ox, gy: Math.round(v ? v.y : 288) + PR.oy, E: nk > 0.02 ? [] : null, Y: nk > 0.02 ? [] : null };
    reSwPut(B, M, W, t, fw, mine);
    // the one eye the head has: a slit they leave open, with something behind it
    const e = S && S.eye, k = e ? (v ? smooth(clamp((v.flkForm - 0.3) * 2.2, 0, 1)) * clamp(p.ey == null ? 1 : p.ey, 0, 1) : 1) : 0; if (k > 0.05) { const X = Math.round(fw - e.x) - B.ox, Y = Math.round(e.y) - B.oy, ca = Math.cos(S.ea), sa = Math.sin(S.ea); for (let y = -7; y <= 7; y++) for (let x = -9; x <= 9; x++) { const a = x * ca - y * sa, b = x * sa + y * ca, m = Math.hypot(a / 7.4, (b - 0.022 * a * a) / (3.4 * k + 0.4)); if (m > 1.12) continue; const i = (Y + y) * B.W + X + x; if (X + x < 0 || Y + y < 0 || X + x >= B.w || Y + y >= B.h) continue; B.P[i] = m > 0.8 ? RESW_K : m > 0.52 ? RESW_E3 : m > 0.26 || Math.abs(a) > 3.4 ? RESW_E1 : RESW_E2; B.I[i] = B.n; if (B.Y && m < 0.6 && ((x + y) & 1)) B.Y.push(X + x, Y + y, m < 0.26 ? 1 : 0); } }
    if (v) { v.reE = B.E; v.reY = B.Y; v.reO = [B.ox, B.oy]; }
    sprKeep(st, false, o.tint, '#d8c8f0');
  };
}

// ---------------------------------------------------------------- what a blow leaves in the air: a band of them going past, solid in the middle, lit along the side that faces the light
let RESW_FB = null; const reSwFx = (x, y) => { const A = RESW_FB || (RESW_FB = arBuf(360, 260)); A.begin(x, y); return A; };
const reSwCurve = (P, n) => { const L = [], m = P.length - 1, g = i => P[clamp(i, 0, m)]; for (let i = 0; i <= n; i++) { const s = i / n * m, k = Math.min(m - 1, Math.floor(s)), f = s - k, c = j => { const a = g(k - 1)[j], b = g(k)[j], d = g(k + 1)[j], e = g(k + 2)[j]; return b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a))); }; L.push([c(0), c(1)]); } return L; };
// P: the way they go, x away from it, up is minus, 0 0 at the feet of whoever's hit · w how thick · n how many · m mirrored
const RESW_PA = {
  h1: [{ P: [[-10, -5], [14, -8], [42, -9], [68, -21], [80, -50]], w: [5, 11, 13, 9, 3], n: 44 }],
  h2: [{ P: [[-10, -5], [14, -8], [44, -9], [73, -24], [84, -58]], w: [5, 12, 14.5, 10, 3], n: 50, m: 1 }],
  h3: [{ P: [[-8, -6], [16, -9], [45, -11], [74, -29], [82, -70]], w: [6, 13, 16, 11, 3], n: 50 }, { P: [[-8, -6], [16, -9], [43, -11], [68, -26], [80, -62]], w: [6, 13, 15, 10, 3], n: 44, m: 1 }],
  j1: [{ P: [[-44, -100], [-24, -66], [0, -34], [30, -11], [70, -8]], w: [5, 11, 14, 11, 4], n: 48 }],
  j2: [{ P: [[-56, -6], [-24, -11], [6, -33], [31, -66], [42, -106]], w: [5, 13, 17, 13, 4], n: 62 }],
  w1: [{ P: [[-28, -10], [6, -12], [44, -15], [84, -20], [116, -25]], w: [7, 11, 16, 20, 14], n: 66, flat: 1 }],
  w2: [{ P: [[-70, -24], [-32, -35], [4, -40], [40, -35], [78, -44]], w: [2, 6, 8.5, 6, 2], n: 34 }],
};
FX_KINDS.reSwBand = (q, e, u, dt) => {
  const sc = e.R / 46, A = reSwFx(e.x - 180, e.fy - 200), B = reSwOpen(reSwOn(A)), t0 = View.F ? View.F.t : dt; let any = 0;
  for (const [z, S] of RESW_PA[e.v].entries()) {
    const D = e.dir * (S.m ? -1 : 1), C = S.C || (S.C = reSwCurve(S.P, 60)), N = 60, head = 0.46 + 0.54 * easeOut(clamp(dt / 0.15, 0, 1)), k0 = clamp((dt - 0.1) / Math.max(0.1, e.life - 0.17), 0, 1), tail = k0 * k0 * 0.5 + k0 * 0.5, wd = s => { const f = s * (S.w.length - 1), i = Math.min(S.w.length - 2, Math.floor(f)); return lerp(S.w[i], S.w[i + 1], f - i) * sc * Math.min(1, 0.25 + (s - tail) / 0.16) * Math.min(1, 0.25 + (head - s) / 0.13) * (1 - 0.35 * k0); };
    const at = s => { const f = clamp(s, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)), g = f - i, a = C[i], b = C[i + 1], tx = (b[0] - a[0]) * D, ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [e.x + lerp(a[0], b[0], g) * D * sc, e.fy + lerp(a[1], b[1], g) * sc, tx / l, ty / l]; };
    if (head - tail < 0.03) continue; any = 1; const box = [1e9, 1e9, -1e9, -1e9], n = Math.ceil((head - tail) * 300 * sc);
    for (let j = 0; j <= n; j++) { const s = lerp(tail, head, j / n), [x, y] = at(s), w = wd(s) + 14; box[0] = Math.min(box[0], x - w); box[1] = Math.min(box[1], y - w); box[2] = Math.max(box[2], x + w); box[3] = Math.max(box[3], y + w); } A.box(...box); B.w = A.x1; B.h = A.y1;
    // the body of it
    for (let j = 0; j <= n; j++) {
      const s = lerp(tail, head, j / n), [x, y, tx, ty] = at(s), w = wd(s), up = tx > 0 ? 1 : -1, nx = ty * up, ny = -tx * up, r = A2FX.vn(s * 26 + z * 9, 1, 5) * 0.34, c = reSwC(-0.15);
      for (let d = -w; d <= w; d += 0.7) { if (Math.abs(d / w) > 0.8 + r) continue; const X = Math.round(x - nx * d) - A.ox, Y = Math.round(y - ny * d) - A.oy; if (X >= 0 && Y >= 0 && X < A.W && Y < A.H && Y + A.oy <= e.fy + 2) RESW_TB[Y * A.W + X] = c + reSwGrain(s * 150 * sc + Math.abs(d + (j % 3)) * 0.9 + 40); }
    }
    // and everyone in it
    for (let i = 0; i < S.n; i++) {
      const h = j => hash2(i, j, 211 + z), rim = i % 5 === 0, s = lerp(tail, head, 0.03 + 0.95 * ((i * 0.6180339) % 1)), [x, y, tx, ty] = at(s), w = wd(s), b = rim ? (h(1) < 0.62 ? -1 : 1) * (1 + (1 + 6 * h(2)) / Math.max(4, w)) : (h(1) * 2 - 1) * 0.92, up = tx > 0 ? 1 : -1, X = Math.round(x - ty * up * b * w), Y = Math.round(Math.min(e.fy - 2, y + tx * up * b * w)); if (rim && h(5) < k0 * 0.8) continue;
      const an = Math.round((Math.atan2(ty, tx) + (rim ? (h(3) - 0.5) * 0.9 : (h(3) - 0.5) * 0.3)) / TAU * 16) & 15; reSwStamp(B, reSwBat(1, clamp((!rim && h(4) < 0.3 ? 0 : 1) + (h(6) > 0.6 ? 1 : 0) - (k0 > 0.75 ? 1 : 0), 0, 2), Math.floor((t0 * 9 + h(7)) * 6) % 6, an), X - A.ox, Y - A.oy, rim ? 0.5 : 0, true);
    }
  }
  if (any) reSwLit(B);
  A.end(any ? q : null);
};
// a handful of them let go: out along a heading (deg, 0 to the right, 90 down), each on its own way
FX_KINDS.flkGust = (q, e, u, dt) => {
  const n = Math.round((e.n || 7) * 1.5), A = reSwFx(e.x - 180, e.y - 130), B = reSwOpen(reSwOn(A)), T = View.F ? View.F.t : dt; A.box(A.ox, A.oy, A.ox + A.W, A.oy + A.H);
  for (let i = 0; i < n; i++) { const h = j => hash2(i, j, (e.seed || 1) + 300); if (h(8) < (u - 0.6) * 2.4) continue; const a = (e.ang + (h(1) - 0.5) * (e.fan || 60)) * D2R + (h(2) - 0.5) * 1.5 * u, d = e.r * (0.15 + (0.6 + 0.9 * h(3)) * easeOut(u)), x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d * (e.flat || 1) - 16 * u * h(4), an = Math.round(a / TAU * 16) & 15; reSwStamp(B, reSwBat(1, h(6) < 0.5 || u > 0.6 ? 0 : 1, Math.floor((T * 8 + h(7)) * 6) % 6, an), Math.round(x) - A.ox, Math.round(y) - A.oy, 0.4, true); }
  reSwLit(B);
  A.end(q);
};

// what the wheel rolls into the slabs: one dark smear, worn through where it bore down, scuffed by the wings
FX_KINDS.reSwRut = (q, e, u, dt) => {
  const T = e.T || (e.T = RE_G()), D = Math.sign(e.x1 - e.x), n = Math.abs(e.x1 - e.x), sd = e.seed, k = Math.floor(n * clamp(dt / e.run, 0, 1)), x0 = Math.floor(Math.min(e.x, e.x1)) - 14, y0 = Math.floor(Math.min(e.y, e.y0)) - 16;
  if (!e.cv) { e.cv = document.createElement('canvas'); e.cv.width = Math.ceil(n) + 28; e.cv.height = Math.ceil(Math.abs(e.y0 - e.y)) + 32; e.i = 0; } const g = e.cv.getContext('2d'), px = (x, y, c) => { g.fillStyle = c; g.fillRect(x - x0, y - y0, 1, 1); };
  for (; e.i <= k; e.i++) {          // (each stretch of it is painted once, as it's rolled)
    const i = e.i, X = Math.round(e.x + D * i), y = e.y + (e.y0 - e.y) * (1 - smooth(clamp(i / (n * 0.24), 0, 1))) + 1.6 * Math.sin(i * 0.045), w = 6.4 * Math.min(1, i / 14) * (0.75 + 0.5 * A2FX.vn(i * 0.06, 2, sd));
    for (let d = -Math.ceil(w); d <= w; d++) { const Y = Math.round(y + d), z = Math.abs(d) / w, v = A2FX.vn(X * 0.16, Y * 0.42, sd), h = hash2(X, Y, sd); if (z > 0.62 + 0.5 * v || h > 0.72 + 0.5 * v - 0.3 * z) continue; px(X, Y, d > w * 0.5 && v > 0.5 ? T[2] : v > 0.34 ? T[1] : T[0]); }
    if (hash2(i, 5, sd) > 0.94) { const s = hash2(i, 7, sd) < 0.5 ? -1 : 1, L = 3 + 5 * hash2(i, 8, sd); for (let j = 0; j < L; j++) px(X + Math.round(D * j * 1.3), Math.round(y + s * (w * 0.8 + j * 0.45)), T[j < L * 0.5 ? 0 : 1]); }
  }
  q.globalAlpha = 1 - Math.floor(bxFade(u, 0.55) * 8) / 8; q.drawImage(e.cv, x0, y0); q.globalAlpha = 1;
};
if (typeof FX_FLOOR !== 'undefined') FX_FLOOR.add('reSwRut');

// ---------------------------------------------------------------- lights out
// how far the lamp's light is gone: it goes in jumps while they're still landing on it
{
  const k0 = flkNightK; flkNightK = function () { const F = View.F, a = F && F.act; let k = k0(); if (a && a.id === 'flkDark' && F.t < a.t0 + 1.5) k = Math.max(k, reSwShut(F.t - a.t0) * 0.86); return k; };
}
const reSwShut = s => { const k = clamp((s - 0.56) / 0.56, 0, 1), j = Math.floor(s * 13); return k <= 0 ? 0 : k >= 1 ? 1 : clamp(k * (0.75 + 0.5 * hash2(j, 3, 71)), 0, 0.94); };
// what still gets out between the wings: slats of it over the wall and the floor, that jump, and get narrower
FX_KINDS.reSwSlats = (q, e, u, dt) => {
  const s = dt + 0.5, k = reSwShut(s), out = 1 - smooth(clamp((s - 1.12) / 0.3, 0, 1)); if (k <= 0 || out <= 0) return; const p = flkLamp(View.F.t), j = Math.floor(s * 13), R = [], L = 460;
  for (let i = 0; i < 6; i++) { const h = m => hash2(i, m, 73), a = 0.32 + (i + 0.5) / 6 * 2.5 + (hash2(i, j, 74) - 0.5) * 0.12, w = (0.2 + 0.13 * h(2)) * (1 - k) + 0.018; if (k > 0.35 + 0.6 * h(3)) continue; const z = R[R.length - 1]; if (z && a - w < z[1]) z[1] = Math.max(z[1], a + w); else R.push([a - w, a + w]); }
  const ray = ([a, b]) => { q.moveTo(p.x, p.y); q.lineTo(p.x + Math.cos(a) * L, p.y + Math.sin(a) * L); q.lineTo(p.x + Math.cos(b) * L, p.y + Math.sin(b) * L); q.closePath(); };
  q.save(); q.globalAlpha = 0.5 * Math.min(1, k * 1.6) * out; q.fillStyle = '#05040c'; q.beginPath(); q.rect(-300, -300, AW + 600, AH + 600); for (const r of R) ray(r); q.fill('evenodd'); q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.2 * out * Math.min(1, k * 2); q.fillStyle = '#ffae58'; q.beginPath(); for (const r of R) ray(r); q.fill(); q.restore();
};
if (typeof FX_FLOOR !== 'undefined') FX_FLOOR.add('reSwSlats');
// the dark itself: not over the crystals. Painted once
let RESW_NC = null;
function reSwNight() {
  if (RESW_NC) return RESW_NC; const c = document.createElement('canvas'); c.width = AW; c.height = AH; const g = c.getContext('2d'), I = g.createImageData(AW, AH), D = I.data, mine = Stage.field === 'mine', C = mine ? [[70, 168, 215], [574, 164, 200], [24, 262, 110], [614, 268, 110], [168, 56, 80], [466, 44, 80]] : [];
  for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) { let l = 0; for (const [a, b, r] of C) l = Math.max(l, (r > 100 ? 1 : 0.7) * Math.max(0, 1 - Math.hypot(x - a, (y - b) * 1.25) / r)); l = Math.floor(l * 7 + bayer(x, y) * 0.9) / 7; const i = (y * AW + x) * 4; D[i] = 5 + 2 * l; D[i + 1] = 5 + 22 * l; D[i + 2] = 13 + 30 * l; D[i + 3] = 255 * (0.68 - 0.5 * Math.min(1, l)); }
  g.putImageData(I, 0, 0); RESW_NC = { c, f: Stage.field }; return RESW_NC;
}
// the eyes it has besides its own: in clumps, over the roof and down the walls. [x, y] of each, when it opens, how big, how long it stays, which way it looks till then
const RESW_RF = [[150, 40, 5], [205, 78, 5], [262, 26, 5], [382, 30, 6], [438, 74, 6], [498, 46, 5], [548, 92, 4], [128, 98, 4], [330, 14, 3], [300, 62, 3], [590, 30, 4], [96, 30, 4]].flatMap(([cx, cy, n], g) => Array.from({ length: n }, (_, i) => { const h = j => hash2(i + g * 9, j, 91), a = i / n * TAU + h(1), d = 8 + 15 * h(2); return { x: Math.round(cx + Math.cos(a) * d * 1.5), y: Math.round(cy + Math.sin(a) * d * 0.75), on: 0.04 + 0.03 * g + 0.2 * h(3), big: h(4) < 0.55, off: 1.05 + 0.6 * h(5), keep: h(6) < 0.2, look: Math.floor(h(7) * 3) }; }));
FX_KINDS.flkNight = (q, e, u, dt) => {
  const k = smooth(clamp(dt / 0.16, 0, 1)) * (e.off != null ? 1 - smooth(clamp((dt - (e.off - e.t0)) / 0.45, 0, 1)) : 1); if (k <= 0.01) return; if (RESW_NC && RESW_NC.f !== Stage.field) RESW_NC = null;
  q.globalAlpha = k; q.drawImage(reSwNight().c, 0, 0); q.globalAlpha = 0.68 * k; q.fillStyle = '#05050d'; q.fillRect(-300, -300, AW + 600, 300); q.fillRect(-300, AH, AW + 600, 300); q.fillRect(-300, 0, 300, AH); q.fillRect(AW, 0, 300, AH); q.globalAlpha = 1;
  const V = View, v = V.of(e.u), T = e.t0 + dt; if (!v || k < 0.3) return;
  // the wings that still catch the crystals, and every eye it has; never over whoever it's going for
  if (v.reE && v.alpha !== 0) {
    const vx = Math.round(v.x), vy = Math.round(v.y + (v.lift || 0)), [ox, oy] = v.reO, a = V.F && V.F.act, g = a && a.actor === e.u && a.blows.length ? (a.blows[Math.min(a.bi, a.blows.length - 1)].tgt || a.target) : null, gx = g ? g.x : 1e6, gy = g ? g.y : 0, hid = (x, y) => Math.abs(x - gx) < 15 && y < gy + 3 && y > gy - 54, A = reSwPaper(vx + ox, vy + oy);
    for (let i = 0; i < v.reE.length; i += 3) { const x = vx + ox + v.reE[i], y = vy + oy + v.reE[i + 1], n = v.reE[i + 2]; if (n < 1.7 || hid(x, y)) continue; A.put(x, y, RESW_NT[n > 4.2 ? 3 : n > 3.2 ? 2 : n > 2.4 ? 1 : 0]); }
    for (let i = 0; i < v.reY.length; i += 3) { const x = vx + ox + v.reY[i], y = vy + oy + v.reY[i + 1]; if (!hid(x, y)) { A.put(x, y, v.reY[i + 2] ? RESW_E2 : RESW_E1); if (!(i % 4)) A.put(x, y + 1, RESW_E1); } } A.end(q);
  }
  // what's left of the lamp: slits between the wings
  if (e.off == null) { const p = flkLamp(T); for (let i = 0; i < 9; i++) if (hash2(i, Math.floor(T * 7 + i * 0.37), 77) > 0.45) fxPx(q, Math.round(p.x + (hash2(i, 1, 78) - 0.5) * 20), Math.round(p.y + (hash2(i, 2, 78) - 0.5) * 20), i % 3 ? '#c8702a' : '#ffc070'); }
  // the roof has eyes too. They open one after another, looking anywhere; then all of them look the same way at once
  const turn = 0.44, all = dt >= turn, hot = all && dt < turn + 0.7; for (const o of RESW_RF) {
    const s = dt - o.on; if (s < 0 || e.off != null && dt > e.off - e.t0 || dt > o.off && !(o.keep && Math.sin(T * 0.9 + o.x) > -0.3)) continue; const w = o.big ? 4 : 2, h = s < 0.06 ? 1 : o.big ? 2 : 1, gap = w + 2, c = s < 0.06 ? '#6a1610' : hot ? '#ff4226' : all ? '#c02a1a' : '#8e2216';
    for (const z of [0, gap]) { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) fxPx(q, o.x + z + i, o.y + j - (o.big && j && (i === (z ? w - 1 : 0)) ? 1 : 0), c); if (hot && o.big) for (let i = 1; i < 4; i++) fxPx(q, o.x + z + i - (z ? 1 : 0), o.y - 1, '#7a1a10'); if (s > 0.06) fxPx(q, o.x + z + (all ? 0 : o.look % w), o.y, hot ? '#ffe2c4' : all ? '#ff9a70' : '#e0563a'); }
  }
};
if (typeof FIELD_ANIM !== 'undefined' && FIELD_ANIM.mine && FIELD_ANIM.mine.glow) { const M = FIELD_ANIM.mine, g0 = M.glow, off = Object.assign(Object.create(M), { lamp: () => ({ x: -999, y: -999, a: 0 }) }); M.glow = function () { return g0.apply(flkNightK() > 0.5 ? off : this, arguments); }; }
// the draft off its wings: the lamp swings
let RESW_DR = null; const reSwDraft = k => { if (Settings.motion !== 'reduced') RESW_DR = { t: App.wall || 0, k }; };
if (typeof FIELD_ANIM !== 'undefined' && FIELD_ANIM.mine && FIELD_ANIM.mine.lamp) { const l0 = FIELD_ANIM.mine.lamp; FIELD_ANIM.mine.lamp = function (t) { const p = l0.call(this, t), D = RESW_DR; if (!D) return p; const s = t - D.t; if (!(s >= 0 && s < 5)) return p; const a = p.a + D.k * Math.sin(s * 3.3) * Math.exp(-s * 0.9), L = 98; return { x: 320 + Math.sin(a) * L, y: -8 + Math.cos(a) * L, a }; }; }

// ---------------------------------------------------------------- the moves
Object.assign(MOVES.flkDark, { lead: [[0.34, 'flkRise', 0.34], [0.56, 'flkLamp', 0.14], [2.0, 'flkLamp', 0]], end: 2.2 });
Object.assign(FOE_SHAPES, {
  flkHand: (V, o) => o.put('reSwBand', { v: ['h1', 'h2', 'h3'][Math.min(2, o.last ? 2 : o.i)], R: o.last ? 46 : 57, y: 'floor', life: 0.6 }),
  flkJaw: (V, o) => o.put('reSwBand', { v: o.i ? 'j2' : 'j1', R: o.i ? 44 : 57, y: 'floor', life: 0.58 }),
  flkWheel: (V, o) => (o.i ? o.put('reSwBand', { v: 'w2', R: 50, dir: -o.dir, y: 'floor', life: 0.46 }) : o.put('reSwBand', { v: 'w1', R: 43, y: 'floor', life: 0.62 })),
});
ART.swarm.cineCam = function (V, a, t, c) {
  if (Settings.motion === 'reduced') return null; const v = V.of(a.actor), H = V.F.living('hero'); if (!v || !H.length) return null; const s = t - a.t0, C = v.reCam && v.reCam.a === a ? v.reCam : (v.reCam = { a, off: null }); if (C.off == null) { if (!a.blows.length) C.off = a.t0 + (a.move.end || 2); else if (a.done) C.off = t; } let R = null; const mn = Math.min(...H.map(h => h.x)), mx = Math.max(...H.map(h => h.x)), B = a.blows, L0 = B.length ? B[0].L : 0;          // [x, how far up, zoom, from, how long after]
  if (a.id === 'flkHand' && B.length) R = [(mn + mx) / 2 + 74, 86, 1.36, 0.2, 0.35];
  else if (a.id === 'flkJaw' && B.length) { const g = B[0].tgt || a.target, z = smooth(clamp((t - L0 + 0.75) / 0.5, 0, 1)); R = [lerp((g.x + v.u.x) / 2, g.x + 66, z), lerp(62, 78, z), lerp(1.32, 1.56, z), 0.2, 0.25]; }
  else if (a.id === 'flkWheel' && B.length) { const z = smooth(clamp((t - L0 + 0.34) / 0.5, 0, 1)); R = [lerp(312, 236, z), lerp(74, 66, z), lerp(1.2, 1.36, z), 0.25, 0.3]; }
  else if (a.id === 'flkDark') R = [324, 112, 1.03, 0.3, 0.1];
  else if (a.id === 'flkRound' && v.u.flkRing) { const m = V.F.units.find(o => o.id === v.u.flkRing.id); if (m) R = [m.x - 40, 82, 1.4, 0.5, 0.2]; }
  if (!R) return null;
  const k = smooth(clamp((s - R[3]) / 0.6, 0, 1)) * (C.off == null || t < C.off ? 1 : 1 - smooth(clamp((t - C.off - R[4]) / 0.7, 0, 1))); return k > 0 ? { x: lerp(c.x, R[0], k), y: lerp(c.y, FIGHT_Y - R[1], k), z: lerp(c.z, R[2], k) } : null;
};
ART.swarm.actFx = function (V, a, t, due, dir) {
  const K = reDo(V, a, t, due, dir), { av, u, T0 } = K; if (!av) return; const id = a.id, B = a.blows, snd = (key, T, n, o) => K.once(key, T, () => K.play(n, T, o)), gust = (key, T, x, y, ang, o) => K.once(key, T, () => Fx.kind('flkGust', Object.assign({ x, y, ang, r: 40, fan: 60, n: 5, t0: T, life: 0.5, seed: Math.round(T * 41) % 71 }, o)));
  snd('ga', T0 + 0.1, 'flkWings', { d: 0.6 }); snd('sq', T0 + 0.2, 'flkSqueak', { up: 1 });
  if (id === 'flkHand' && B.length > 2) {
    snd('po', T0 + 0.34, 'flkRush', { d: 1 });
    B.forEach((b, i) => {
      if (K.live(i)) { snd('up' + i, b.L - 0.52, 'flkSqueak', { up: 1, i: i + 1 }); snd('dn' + i, b.L - 0.15, 'reSwFallS', { i }); }
      K.hit(i, (_, x, y, out, v) => { const X = v.u.x + 3 - 3 * dir, Y = v.u.y; K.play('reSwFootS', b.L, { i }); Fx.kind('reBreak', { x: X, y: Y, R: [17, 20, 28][i], ry: 0.34, n: [8, 9, 13][i], t0: b.L, life: 3.6, floor: true, seed: 5 + i * 3 }); Fx.kind('gaSkirt', { x: X, y: Y + 1, R: [19, 22, 27][i], t0: b.L, life: 0.7, T: RE_G(), seed: 11 + i, dir: i === 0 ? dir : i === 1 ? -dir : 0 }); K.jolt('j' + i, b.L, [2.4, 3, 4.6][i], { dir, len: [0.13, 0.14, 0.2][i] }); if (i === 2) reSwDraft(0.3); });
    });
    const E = B[2].L + 0.55; if (!a.cut && B[2].grade) { snd('fi', E, 'flkRush', { d: 0.5 }); snd('fg', E + 0.55, 'flkGrip'); }
  }
  if (id === 'flkJaw' && B.length > 1) {
    for (const e of Fx.list) if (e.type === 'dust' && e.t0 >= T0 && e.y === u.y) e.life = 0.0001;          // (it has no feet to kick any up with)
    const [A, C] = B, g = A.tgt || a.target; snd('gr', T0 + 0.6, 'flkRush', { d: 0.6 }); for (let i = 0; i < 3; i++) { const T = T0 + 0.72 + 0.09 * i; K.dust('ru' + i, T, lerp(u.x, g.x, 0.25 + 0.24 * i), lerp(u.y, g.y, 0.3 + 0.3 * i), 16, { life: 0.55, dir: -dir }); }
    if (K.live(0)) { snd('op', A.L - 0.42, 'flkGape'); snd('os', A.L - 0.4, 'flkSqueak', { up: 1, i: 2 }); }
    [A, C].forEach((b, i) => K.hit(i, (_, x, y, out, v) => { K.play('reSwPastS', b.L, { i }); K.jolt('j' + i, b.L, i ? 4.4 : 2.6, { dir, len: i ? 0.2 : 0.13 }); if (!out) K.dust('d' + i, b.L, v.u.x + dir * (i ? -14 : 26), v.u.y + 1, i ? 24 : 20, { dir: i ? 0 : dir }); }));
  }
  if (id === 'flkWheel' && B.length > 1) {
    const [A, C] = B, h = A.tgt || a.target, G = A.L - 0.36, sp = Math.max(1, Math.abs(u.x - h.x)) / 0.36, E = A.L + Math.abs(h.x - 24) / sp; snd('ti', T0 + 0.4, 'flkSpin', { d: Math.max(0.3, G - T0 - 0.4) });
    if (K.live(0)) { snd('go', G, 'flkRoll', { d: E - G }); K.dust('gd', G, u.x + 14, u.y + 1, 30, { dir: -dir }); if (t >= G) { K.once('tr', G, () => Fx.kind('reSwRut', { x: u.x - 4, x1: 32, y: h.y + 1, y0: u.y, run: E - G, t0: G, life: 4.6, floor: true, seed: 7 })); } }
    K.hit(0, (_, x, y, out, v) => { K.play('reSwPastS', A.L, { i: 1 }); K.play('flkSlap', A.L, { i: 1 }); K.jolt('j0', A.L, 4.6, { dir, len: 0.2 }); if (!out) K.dust('d0', A.L, v.u.x + dir * 12, v.u.y + 1, 26, { dir }); });
    if (K.live(1) && A.grade) { snd('wa', E, 'flkSplat'); K.jolt('jw', E, 3); K.dust('dw', E, 34, h.y + 1, 26, { dir: -dir }); gust('gw', E, 32, h.y - 40, -80, { r: 50, fan: 100, n: 7 }); snd('bk', C.L - 0.4, 'flkSqueak', { up: 1, i: 3 }); snd('bw', C.L - 0.36, 'flkWings', { d: 0.7 }); }
    K.hit(1, () => { K.play('reSwPastS', C.L, { i: 0, k: 1.3 }); K.jolt('j1', C.L, 1.8, { dir: -dir }); });
  }
  if (id === 'flkDark') { K.once('sl', T0 + 0.5, T => Fx.kind('reSwSlats', { x: 320, y: 90, t0: T, life: 1.0, floor: true })); snd('gl', T0 + 0.34, 'flkRush', { d: 0.8 }); K.once('dr', T0 + 0.8, () => reSwDraft(0.22)); snd('on', T0 + 0.86, 'flkLand'); snd('tu', T0 + 1.12 + 0.44, 'reSwLookS'); }
  if (id === 'flkRound') { snd('rr', T0 + 0.6, 'flkRush', { d: 0.9 }); const m = a.flkM; if (m) gust('rg', T0 + 0.75, u.x + 20, u.y - 50, 0, { r: 60, fan: 40, n: 6 }); }
};

// ---------------------------------------------------------------- sounds: leather, wind, and what's under it
Object.assign(SOUNDS, {
  // the finger coming down: the air goes out from under it
  reSwFallS(S, t, o = {}) { const i = o.i || 0; S.swish(t, { dur: 0.17, f0: 420, fp: 1250 - 120 * i, f1: 240, q: 0.8, gain: 0.24 + 0.03 * i, peak: 0.8 }); },
  // its foot on the slabs, and the wings running off
  reSwFootS(S, t, o = {}) { const k = [1, 1.1, 1.35][o.i || 0]; S.thump(t, { f0: 150 / k, f1: 36, dur: 0.2 * k, gain: 0.4 }); S.noise(t, 0.12, { filter: 'lowpass', f0: 1500, f1: 260, gain: 0.24, attack: 0.002 }); for (let j = 0; j < 3; j++) S.burst(t + 0.012 * j, { dur: 0.02, f: 760 - 150 * j, q: 2.4, gain: 0.1 * k }); S.noise(t + 0.03, 0.42 * k, { filter: 'bandpass', f0: 1500, f1: 420, q: 0.9, gain: 0.13, attack: 0.03 }); this.flkWings(S, t + 0.05, { d: 0.42 * k }); },
  // a stream of them going past
  reSwPastS(S, t, o = {}) { const i = o.i || 0, k = o.k || 1; S.swish(t, { dur: 0.24 + 0.06 * i, f0: 700 * k, fp: 1500 * k, f1: 320, q: 0.7, gain: 0.26, peak: 0.12 }); S.thump(t, { f0: 170 - 30 * i, f1: 44, dur: 0.14 + 0.05 * i, gain: (0.26 + 0.12 * i) / k }); this.flkWings(S, t + 0.02, { d: 0.34 + 0.12 * i }); this.flkSqueak(S, t + 0.06, { i: 1 + i, soft: 1 }); },
  // all of them, at once
  reSwLookS(S, t) { for (let j = 0; j < 5; j++) S.burst(t + 0.006 * j, { dur: 0.012, f: 2100 + 330 * j, q: 5, gain: 0.07 }); S.tone(t, 0.34, { type: 'sine', f0: 92, f1: 58, gain: 0.12, attack: 0.006 }); },
});

// everything that takes a moment to make is made while it stands there, a little at a time
{
  const L = []; for (let s = 0; s < 3; s++) for (let p = 0; p < 6; p++) for (let a = 0; a < 16; a++) L.push([1, s, p, a]); for (let s = 0; s < 4; s++) for (let p = 0; p < 6; p++) for (let a = 0; a < 5; a++) L.push([0, s, p, a]); let i = 0; const st0 = ART.swarm.state;
  ART.swarm.state = function (v, p, t, a) { if (i < L.length) for (let n = 0; n < 5 && i < L.length; n++) reSwBat(...L[i++]); else if (!a && (!RESW_NC || RESW_NC.f !== Stage.field)) { RESW_NC = null; reSwNight(); } return st0.apply(this, arguments); };
}
