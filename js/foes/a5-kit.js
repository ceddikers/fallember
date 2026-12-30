'use strict';
// SHARED DRAWING PARTS FOR AREA 5, THE CROSSING (plans 76 and 77; from the first looks in tools/area5looks/). Loaded in the pages only (not in the node
// tools: nothing in a -moves.js file may use it). Every name starts with a5 or A5. Bodies face right, toward the party; the stage turns them round.
//
//   a5R(tones)              a colour as five to seven tones, dark to light, usable by the game's own prCap and friends too
//   a5Mass(parts, R, o)     one solid thing made of capsules and curved outlines run together, lit from the front (the deck lamp), with drawn folds and
//                           short brush strokes. parts: ['c', a, b, ra, rb] and ['p', outline, how round, how flat].  o: folds, dir, grain, tone, seed, amb, soft
//   a5Sp(points)            a curved outline through points; a third number of 1 makes that point a sharp corner
//   a5Limb a5Ik a5Hand a5Foot a5Palm a5Grip a5Rope a5Ribbon a5Map a5Foam a5Lock a5Recol a5Uv    hands, feet, rope, cloth, faces in letters, foam, hair, patterns on cloth
//   a5eRig a5eSleeve a5eArm a5eBoot a5eTrouser a5eFace a5eGlow a5eSpark                         people: bones, sleeves, boots, faces
//   a5cRig a5cTube a5cSide a5cLine a5cEye a5cBoards                                             small people, tapering things, eyes, boards
//   a5Light(o)              last of all: warm along the front of the figure, cool sea light along its back, darker toward the floor
//   a5Art(kind, poses, paint, o)   at the end: the body, wired to the stage (sfkArt with a limit on how often it's painted)

const a5R = L => { const t = L.map(PK), n = t.length - 1; return { t, d: t[0], m: t[Math.round(n * 0.36)], l: t[Math.round(n * 0.7)], h: t[n], sep: t[0], rgb: hexRGB(L[Math.round(n * 0.5)]) }; };
const a5P = q => (Array.isArray(q) ? { x: q[0], y: q[1], c: q[2] } : q);

function a5Sp(L, n = 6, open = false) {
  const P = L.map(a5P), N = P.length, out = [];
  for (let i = 0; i < (open ? N - 1 : N); i++) {
    const a = P[open ? Math.max(0, i - 1) : (i + N - 1) % N], b = P[i], c = P[open ? i + 1 : (i + 1) % N], d = P[open ? Math.min(N - 1, i + 2) : (i + 2) % N];
    const bx = b.x, by = b.y, cx = c.x, cy = c.y, mx = b.c ? (cx - bx) * 0.5 : (cx - a.x) / 2, my = b.c ? (cy - by) * 0.5 : (cy - a.y) / 2, nx = c.c ? (cx - bx) * 0.5 : (d.x - bx) / 2, ny = c.c ? (cy - by) * 0.5 : (d.y - by) / 2;
    for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t, h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = 3 * t2 - 2 * t3, h3 = t3 - t2; out.push({ x: h0 * bx + h1 * mx + h2 * cx + h3 * nx, y: h0 * by + h1 * my + h2 * cy + h3 * ny }); }
  }
  if (open) out.push(P[N - 1]); return out;
}

const A5L = { x: 0.64, y: -0.56, z: 0.53 };          // where the lamp is, seen from the body: in front and above
let A5BOX = null;          // (where the last mass went: which part, and its corners)
let A5B = { E: new Float64Array(0), H: new Float64Array(0), G: new Float64Array(0), D: new Float32Array(0), lo: new Int32Array(512), hi: new Int32Array(512) };          // (kept from one mass to the next: a body is thirty of them)
function a5Mass(parts, R, o = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const Q = [];
  for (const p of parts) {
    if (p[0] === 'c') { const a = a5P(p[1]), b = a5P(p[2]), r = p[3], q = p[4] ?? r, m = Math.max(r, q); Q.push({ a, b, r, q, m, z: p[5] || 0 }); x0 = Math.min(x0, a.x - m, b.x - m); x1 = Math.max(x1, a.x + m, b.x + m); y0 = Math.min(y0, a.y - m, b.y - m); y1 = Math.max(y1, a.y + m, b.y + m); }
    else { const P = p[1].map(a5P); Q.push({ P, r: p[2] || 6, f: p[3] ?? 0.8 }); for (const v of P) { x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } }
  }
  const [a0, b0, a1, b1] = prBox(x0 - 1, y0 - 1, x1 + 1, y1 + 1); if (a1 < a0 || b1 < b0) return; const W = a1 - a0 + 3, Hh = b1 - b0 + 3, N = W * Hh, K = o.k || 0.7, OX = a0 - 0.5 + PR.ox, OY = b0 - 0.5 + PR.oy;
  if (A5B.E.length < N) { const n = Math.ceil(N * 1.5); A5B = { E: new Float64Array(n), H: new Float64Array(n), G: new Float64Array(n), D: new Float32Array(n), lo: A5B.lo, hi: A5B.hi }; } const { E, H, G, D, lo, hi } = A5B; E.fill(0, 0, N); H.fill(0, 0, N); for (let y = 0; y < Hh; y++) { lo[y] = W; hi[y] = -1; }          // (lo, hi: how far each row is filled)
  for (const p of Q) {
    if (p.a) {          // (only where this one is)
      const ax = p.a.x, ay = p.a.y, ex = p.b.x - ax, ey = p.b.y - ay, L2 = ex * ex + ey * ey || 1e-6, ya = Math.max(1, Math.floor(Math.min(ay, p.b.y) - p.m - OY)), yb = Math.min(Hh - 2, Math.ceil(Math.max(ay, p.b.y) + p.m - OY)), xa = Math.max(1, Math.floor(Math.min(ax, p.b.x) - p.m - OX)), xb = Math.min(W - 2, Math.ceil(Math.max(ax, p.b.x) + p.m - OX)), dr = p.q - p.r;
      for (let y = ya; y <= yb; y++) {          // (and only along the stretch of the row it can reach)
        const Y = y + OY - ay; let s0 = 0, s1 = 1; if (ey > 0.001 || ey < -0.001) { const u = (Y - p.m - 0.01) / ey, v = (Y + p.m + 0.01) / ey; s0 = Math.max(0, Math.min(u, v)); s1 = Math.min(1, Math.max(u, v)); if (s0 > s1) continue; }
        const e0 = ax + ex * s0, e1 = ax + ex * s1, xc = Math.max(xa, Math.floor(Math.min(e0, e1) - p.m - OX)), xd = Math.min(xb, Math.ceil(Math.max(e0, e1) + p.m - OX)), Ye = Y * ey; if (xc > xd) continue; if (xc < lo[y]) lo[y] = xc; if (xd > hi[y]) hi[y] = xd;
        for (let x = xc, i = y * W + xc; x <= xd; x++, i++) { const X = x + OX - ax; let t = (X * ex + Ye) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; const r = p.r + dr * t, u = X - ex * t, v = Y - ey * t, d = r * r - u * u - v * v; if (d > 0) E[i] += Math.exp(K * (Math.sqrt(d) + p.z + 0.01)); }
      }
    } else {
      const P = p.P, n = P.length, X = []; D.fill(0, 0, N); let y0 = Hh, y1 = 0, x0 = W, x1 = 0;          // inside: how far from the edge, two passes
      for (let y = 1; y < Hh - 1; y++) { const Y = y + OY; X.length = 0; for (let i = 0, j = n - 1; i < n; j = i++) if ((P[i].y > Y) !== (P[j].y > Y)) X.push((P[j].x - P[i].x) * (Y - P[i].y) / (P[j].y - P[i].y) + P[i].x); if (!X.length) continue; X.sort((u, v) => u - v); for (let i = 0; i + 1 < X.length; i += 2) { const e = Math.min(W - 2, Math.floor(X[i + 1] - a0 + 0.5 - PR.ox)), b = Math.max(1, Math.ceil(X[i] - a0 + 0.5 - PR.ox)); if (b > e) continue; for (let x = b; x <= e; x++) D[y * W + x] = 99; if (b < x0) x0 = b; if (e > x1) x1 = e; if (b < lo[y]) lo[y] = b; if (e > hi[y]) hi[y] = e; if (y < y0) y0 = y; y1 = y; } }
      for (let y = y0; y <= y1; y++) for (let x = x0, i = y * W + x0; x <= x1; x++, i++) if (D[i]) { let m = D[i], q = D[i - 1] + 1; if (q < m) m = q; q = D[i - W] + 1; if (q < m) m = q; q = D[i - W - 1] + 1.41; if (q < m) m = q; q = D[i - W + 1] + 1.41; if (q < m) m = q; D[i] = m; }
      for (let y = y1; y >= y0; y--) for (let x = x1, i = y * W + x; x >= x0; x--, i--) if (D[i]) { let m = D[i], q = D[i + 1] + 1; if (q < m) m = q; q = D[i + W] + 1; if (q < m) m = q; q = D[i + W + 1] + 1.41; if (q < m) m = q; q = D[i + W - 1] + 1.41; if (q < m) m = q; D[i] = m; }
      const f = p.r * p.f, top = Math.exp(K * (f + 0.4)); for (let y = y0; y <= y1; y++) for (let i = y * W + x0, e = y * W + x1; i <= e; i++) if (D[i]) { const k = 1 - D[i] / p.r; E[i] += k <= 0 ? top : Math.exp(K * (f * Math.sqrt(1 - k * k) + 0.4)); }
    }
  }
  for (let y = 1; y < Hh - 1; y++) for (let i = y * W + lo[y], e = y * W + hi[y]; i <= e; i++) if (E[i] > 0) H[i] = Math.log(E[i]) / K || 1e-9;
  for (let s = 0; s < (o.soft ?? 1); s++) { G.set(H.subarray(0, N)); for (let y = 1; y < Hh - 1; y++) for (let i = y * W + lo[y], e = y * W + hi[y]; i <= e; i++) { if (!G[i]) continue; let q = G[i] * 2, w = 2; if (G[i - 1]) { q += G[i - 1]; w++; } if (G[i + 1]) { q += G[i + 1]; w++; } if (G[i - W]) { q += G[i - W]; w++; } if (G[i + W]) { q += G[i + W]; w++; } H[i] = q / w; } }
  const F = (o.folds || []).map(f => { const P = (f.sp === false ? f.p.map(a5P) : a5Sp(f.p, 5, true)), w = f.w || 3; let fx = 1e9, fy = 1e9, gx = -1e9, gy = -1e9; for (const q of P) { if (q.x < fx) fx = q.x; if (q.x > gx) gx = q.x; if (q.y < fy) fy = q.y; if (q.y > gy) gy = q.y; } return { P, w, d: f.d ?? 0.3, end: f.end ?? 1, x0: fx - w - 0.5, x1: gx + w - 0.5, y0: fy - w - 0.5, y1: gy + w - 0.5 }; });
  // (2026-12-30) each fold's pieces with what never changes about them, so a dot only looks at those within reach of it
  const L0 = o.light || A5L; for (const f of F) { const n = f.P.length - 1, q = f.S = new Float64Array(n * 12); f.n = n; f.N = new Int32Array(n); for (let i = 0; i < n; i++) { const A = f.P[i], B = f.P[i + 1], ex = B.x - A.x, ey = B.y - A.y, L2 = ex * ex + ey * ey || 1e-6, Ln = Math.sqrt(L2), nx = -ey / Ln, ny = ex / Ln, m = f.w + 0.01, j = i * 12; q[j] = A.x; q[j + 1] = A.y; q[j + 2] = ex; q[j + 3] = ey; q[j + 4] = L2; q[j + 5] = nx; q[j + 6] = ny; q[j + 7] = nx * L0.x + ny * L0.y > 0 ? 1 : -1; q[j + 8] = Math.min(A.x, B.x) - m; q[j + 9] = Math.max(A.x, B.x) + m; q[j + 10] = Math.min(A.y, B.y) - m; q[j + 11] = Math.max(A.y, B.y) + m; } }
  const T = R.t, Nt = T.length, S = o.seed || 1, len = o.len || 9, wid = o.wid || 1.7, gr = o.grain ?? 0.16, at = o.at ? a5P(o.at) : { x: 0, y: 0 }, ax = Math.round(at.x), ay = Math.round(at.y), light = o.light || A5L, lx = light.x, ly = light.y, lz = light.z, amb = o.amb ?? 0.2, gain = o.gain ?? 0.56, dirF = typeof o.dir === 'function', dc = dirF ? 0 : Math.cos(o.dir || 0), ds = dirF ? 0 : Math.sin(o.dir || 0), nF = F.length, tone = o.tone, sep = o.sep || R.sep, SW = PR.SW, col = PR.col, pid = PR.id; prPart(); const id = PR.cur; A5BOX = [id, a0, b0, a1, b1];
  let ln0 = NaN, qf0 = NaN, hl = 0, hs = 0; const nosep = o.nosep, OX2 = PR.ox, OY2 = PR.oy, PW = PR.w;          // (hl, hs: the grain's own numbers for a lane and a stroke, kept till the next one)
  for (let y = 1; y < Hh - 1; y++) { const py = y + b0 - 1; if (py < 0 || py >= PR.h) continue; for (let z = 0; z < nF; z++) { const f = F[z], q = f.S, Yy = py + PR.oy + 0.5; f.nn = 0; for (let i = 0; i < f.n; i++) if (Yy >= q[i * 12 + 10] && Yy <= q[i * 12 + 11]) f.N[f.nn++] = i; } const xa = Math.max(1, Math.min(lo[y] - 1, lo[y - 1], lo[y + 1])), xb = Math.min(W - 2, Math.max(hi[y] + 1, hi[y - 1], hi[y + 1])); for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
    const px = x + a0 - 1; if (px < 0 || px >= PW) continue; const h = H[i], j = py * SW + px;
    if (!h) { const pj = pid[j]; if (pj && pj !== id && pj !== SMEAR && !nosep && (H[i - 1] || H[i + 1] || H[i - W] || H[i + W])) col[j] = sep; continue; }
    const l = H[i - 1] || h - 1.4, r = H[i + 1] || h - 1.4, u = H[i - W] || h - 1.4, d = H[i + W] || h - 1.4, gx = (r - l) / 2, gy = (d - u) / 2, m = 1 / Math.sqrt(gx * gx + gy * gy + 1), X = px + OX2, Y = py + OY2, s1 = -gx * lx - gy * ly + lz, s2 = gx * 0.8 + 0.3;
    let t = amb + (s1 > 0 ? gain * s1 * m : 0) + (s2 > 0 ? 0.1 * s2 * m : 0);
    for (let z = 0; z < nF; z++) {          // a fold: dark in the crease, light on the side of it that faces the lamp
      const f = F[z]; if (X < f.x0 || X > f.x1 || Y < f.y0 || Y > f.y1) continue;
      if (!f.nn) continue; let b = 1e9, sd = 0, at0 = 0; const n = f.n, Q = f.S, N = f.N, Xx = X + 0.5, Yy = Y + 0.5; for (let e = 0; e < f.nn; e++) { const q = N[e], j = q * 12; if (Xx < Q[j + 8] || Xx > Q[j + 9]) continue; const ax = Q[j], ay = Q[j + 1], ex = Q[j + 2], ey = Q[j + 3]; let k = ((Xx - ax) * ex + (Yy - ay) * ey) / Q[j + 4]; k = k < 0 ? 0 : k > 1 ? 1 : k; const dx = Xx - ax - ex * k, dy = Yy - ay - ey * k, dd = dx * dx + dy * dy; if (dd < b) { b = dd; at0 = (q + k) / n; sd = (dx * Q[j + 5] + dy * Q[j + 6]) * Q[j + 7]; } }
      b = Math.sqrt(b); if (b > f.w) continue; const k = (1 - b / f.w) * Math.pow(1 - at0 * f.end, 0.6); t += b < 0.75 ? -f.d * 1.1 * Math.sqrt(1 - at0 * f.end * 0.8) : sd < 0 ? f.d * 0.75 * k : -f.d * 0.6 * k;
    }
    if (tone) t += tone(X, Y);
    if (gr) { let c = dc, s = ds; if (dirF) { const a = o.dir(X, Y); c = Math.cos(a); s = Math.sin(a); } const U = (X - ax) * c + (Y - ay) * s, V = (Y - ay) * c - (X - ax) * s, ln = Math.floor(V / wid); if (ln !== ln0) { ln0 = ln; qf0 = NaN; hl = hash2(ln, 3, S) * len; } const q = (U + hl) / len, qf = Math.floor(q), fr = q - qf; if (qf !== qf0) { qf0 = qf; hs = hash2(ln, qf, S); } t += (hs - 0.5) * gr * 1.8 + (fr > 0.8 ? gr * 0.5 : fr < 0.14 ? -gr * 0.5 : 0); }
    const n = Math.floor(t * Nt); col[j] = T[n < 0 ? 0 : n >= Nt ? Nt - 1 : n]; pid[j] = id;
  } }
}
// a line drawn only on the thing just drawn; curved through its points
const a5Ln = (L, c, sp = true) => { const P = sp && L.length > 2 ? a5Sp(L, 6, true) : L.map(a5P); for (let i = 1; i < P.length; i++) prLine(P[i - 1], P[i], c, true); };
const a5Dot = (x, y, c) => { const X = Math.floor(x - PR.ox), Y = Math.floor(y - PR.oy); if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h) return; const i = Y * PR.SW + X; if (PR.id[i] === PR.cur) PR.col[i] = c; };
// a limb: shoulder or hip, joint, end; one mass
const a5Limb = (a, b, c, r0, r1, r2, R, o = {}) => a5Mass([['c', a, b, r0, r1], ['c', b, c, r1, r2]], R, Object.assign({ dir: Math.atan2(a5P(c).y - a5P(a).y, a5P(c).x - a5P(a).x), grain: 0.14, at: a }, o));
// the joint of an arm or leg with halves l1, l2 (side: which way it bends); the end pulled in if it is out of reach. [joint, end]
const a5Ik = (s, h, l1, l2, side) => { s = a5P(s); h = a5P(h); const D = Math.hypot(h.x - s.x, h.y - s.y), m = l1 + l2 - 0.4, e = D > m ? clbMix(s, h, m / D) : h; return [clbBend(s, e, l1, l2, side), e]; };
// a fist round a bar that lies along ang: the back of the hand first (a5Palm), then the bar, then the fingers over it (a5Grip). side: which side the fingers come from
const a5Palm = (h, ang, R, s = 1, side = 1) => { const u = castAt(h, ang); a5Mass([['c', u(-2.4 * s, -1.4 * s * side), u(2.4 * s, -1.4 * s * side), 2.7 * s, 2.7 * s]], R, { grain: 0 }); };
const a5Grip = (h, ang, R, s = 1, side = 1, thumb = 1) => { const u = castAt(h, ang); for (let i = 0; i < 4; i++) { const k = (i - 1.5) * 1.9 * s; a5Mass([['c', u(k, -2.4 * s * side), u(k + 0.2, (2.1 - (i === 3 ? 0.5 : 0)) * s * side), 1.15 * s, 1.0 * s]], R, { grain: 0, soft: 0, amb: 0.3 }); } if (thumb) a5Mass([['c', u(3.6 * s * thumb, -1.8 * s * side), u(1.6 * s * thumb, 1.7 * s * side), 1.2 * s, 0.9 * s]], R, { grain: 0, soft: 0, amb: 0.36 }); };
// an open hand along ang; F: [which way, how long] for each finger, the thumb last
const a5Hand = (h, ang, R, s = 1, F = [[-24, 6.4], [-8, 7.6], [8, 7.2], [22, 5.6], [-62, 4.8]]) => { const u = castAt(h, ang); for (const [d, l] of F) { const f = castAt(u(1 * s), ang + d); a5Mass([['c', f(1.4 * s), f(l * s), 1.15 * s, 0.8 * s]], R, { grain: 0, soft: 0, amb: 0.28 }); } a5Mass([['c', u(-0.6 * s), u(1.8 * s), 2.3 * s, 2.5 * s]], R, { grain: 0, amb: 0.24 }); };
// a bare foot flat on something that slopes by tilt degrees: heel under the ankle, toes ahead
const a5Foot = (a, R, s = 1, tilt = 0) => { a = a5P(a); const f = clbFrame({ x: a.x, y: a.y }, tilt); a5Mass([['c', f(-1.6 * s, 1.6 * s), f(0.8 * s, 0.4 * s), 2.0 * s, 2.1 * s], ['c', f(0.6 * s, 0.6 * s), f(7.4 * s, 2.4 * s), 2.0 * s, 1.2 * s]], R, { grain: 0, amb: 0.2 }); for (let i = 0; i < 3; i++) { const q = f((7.6 + i * 0.4) * s, (0.9 + i * 0.95) * s); a5Dot(q.x, q.y, R.t[R.t.length - 2]); const k = f((6.4 + i * 0.3) * s, (1.3 + i * 0.95) * s); a5Dot(k.x, k.y, R.t[1]); } };
// a rope through points: its twist showing
function a5Rope(P, w, R, step = 3) { const S = a5Sp(P, 8, true), Q = clbAlong(S, 1.2); prPart(); prNoRim(); for (let i = 0; i < Q.length; i++) { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L; for (let k = -w; k <= w; k += 0.5) { const v = ((i * 1.2 + k * 1.4) % step + step) % step / step; prDot({ x: Q[i].x + nx * k, y: Q[i].y + ny * k }, R.t[clamp(Math.round((v < 0.3 ? 0.6 : v < 0.7 ? 2.4 : 3.4) + (ny * k + nx * k * -0.6 < 0 ? 0.8 : -0.5)), 0, R.t.length - 1)]); } } }
// a ribbon or strap of cloth through points: w how wide, W(u) shapes it along its length; twist: it turns over on its way
function a5Ribbon(P, w, R, o = {}) {
  const S = a5Sp(P, 8, true), Q = clbAlong(S, 0.8), n = Q.length - 1; prPart(); if (o.norim !== false) prNoRim();
  for (let i = 0; i <= n; i++) { const u = i / n, a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)], L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L, tw = o.twist ? Math.cos(u * o.twist + (o.ph || 0)) : 1, W = Math.max(0.5, w * Math.abs(tw) * (o.W ? o.W(u) : 1)); for (let k = -W; k <= W; k += 0.5) { const e = k / W, t = (tw < 0 ? 1.0 : 2.8) + (ny > 0 ? -e : e) * 0.9 + 0.8 * Math.sin(u * 9 + (o.ph || 0)) + (o.up || 0); if (o.end !== 0 && u > 0.93 && Math.abs(e) < (u - 0.93) * 13) continue; prDot({ x: Q[i].x + nx * k, y: Q[i].y + ny * k }, R.t[clamp(Math.round(t * (R.t.length - 1) / 4), 0, R.t.length - 1)]); } }
}
// rows of letters: a face drawn by hand. (nx, ny): the letter that sits on the point (x, y); tip: turned about it
function a5Map(rows, pal, x, y, nx, ny, tip = 0) { prPart(); prArtRot(rows, pal, Math.round(x - nx), Math.round(y - ny), Math.round(tip / 6) * 6, Math.round(x), Math.round(y)); }
const a5Pal = o => { const c = {}; for (const k in o) c[k] = PK(o[k]); return c; };

// ---------------------------------------------------------------- what a blow leaves in the air: whole pixels, no outline
const a5Sm = (x, y, c, over = false) => { const X = Math.floor(x - PR.ox), Y = Math.floor(y - PR.oy); if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h) return; const i = Y * PR.SW + X; if (PR.col[i] && PR.id[i] !== SMEAR && !over) return; PR.col[i] = c; PR.id[i] = SMEAR; };
// a crescent about c from angle a0 to a1 (degrees; a1 is where the weapon is now), r how far out, w how thick; torn at the old end. T light to dark
function a5Arc(c, r, w, a0, a1, T, o = {}) {
  const sq = o.sq || 1, n = Math.ceil(Math.abs(a1 - a0) * D2R * r * 1.6), C = T.map(PK), S = o.seed || 3;
  for (let i = 0; i <= n; i++) { const u = i / n, a = lerp(a0, a1, u) * D2R, W = w * Math.pow(Math.sin(Math.PI * clamp(u * (o.full || 0.72) + 0.02, 0, 1)), 0.8), rr = r + (o.grow || 0) * u; for (let k = 0; k <= W; k += 0.6) { const z = k / Math.max(1, W), st = hash2(Math.floor(k * 0.8), 1, S); if (z > 0.5 && u < 0.25 + 0.55 * st) continue; if (u < 0.5 && st > 0.35 + u * 1.5) continue; const q = z * 3.0 + (1 - u) * 1.3 + (st - 0.5) * 0.7; a5Sm(c.x + Math.cos(a) * (rr - k), c.y + Math.sin(a) * (rr - k) * sq, C[clamp(Math.floor(q), 0, C.length - 1)], o.over); } }
}

// ---------------------------------------------------------------- the light, last of all
const A5W = hexRGB('#ffd08a'), A5C = hexRGB('#6cc8f4'), A5N = hexRGB('#060d24');
let A5SI = new Uint8Array(0);
function a5Light(o = {}) {
  // Neighbours contribute only their occupancy. Read each colour in place
  // just before replacing it, without copying the entire sprite.
  const { SW, col, id, w, h, nr } = PR, k = o.k ?? 1, N = SW * h; if (A5SI.length < N) A5SI = new Uint8Array(N);
  const src = col, on = A5SI; let top = h, bot = 0;
  for (let y = 0; y < h; y++) for (let x = 0, i = y * SW; x < w; x++, i++) { const s = col[i] && id[i] !== SMEAR ? 1 : 0; on[i] = s; if (s) { if (y < top) top = y; if (y > bot) bot = y; } } const H = bot - top || 1;
  let r = 0, g = 0, b = 0; const mix = (T, q) => { r = Math.round(r * (1 - q) + T[0] * q); g = Math.round(g * (1 - q) + T[1] * q); b = Math.round(b * (1 - q) + T[2] * q); };
  for (let y = top; y <= bot; y++) for (let x = 0, i = y * SW; x < w; x++, i++) {
    const c0 = src[i]; if (!on[i] || nr[id[i]]) continue; const F = x + 1 >= w || !on[i + 1], F2 = x + 2 >= w || !on[i + 2], B = x < 1 || !on[i - 1], B2 = x < 2 || !on[i - 2], U = y < 1 || !on[i - SW], D = y + 1 >= h || !on[i + SW], deep = (y - top) / H; if (!(F || F2 || B || B2 || U || D || deep > 0.45)) continue;
    r = c0 & 255; g = (c0 >> 8) & 255; b = (c0 >> 16) & 255; const lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255, brk = F || F2 || B || B2 || U ? hash2(Math.floor((x + y) / 5), Math.floor((y - x) / 7), 9) : 0;
    if (deep > 0.45) mix(A5N, 0.2 * (deep - 0.45) * k);
    if (F && brk > 0.16) mix(A5W, (0.36 + 0.24 * lum) * k * (1 - deep * 0.35)); else if (F2 && brk > 0.4) mix(A5W, 0.18 * k); else if (B && brk > 0.12) mix(A5C, (0.4 + 0.2 * lum) * k); else if (B2 && brk > 0.4) mix(A5C, 0.2 * k); else if (U && brk > 0.3) mix(x > 0 && on[i - 1] && !(x + 1 < w && y > 0 && on[i - SW + 1]) ? A5W : A5C, 0.22 * k); else if (D) mix(A5N, 0.3 * k);
    col[i] = packRGB(r, g, b);
  }
}
// what is under it, upside down, in the wet: a finished sprite again below its feet, broken into lines
function a5Mirror(g, st, x, y, a = 0.24, len = 0.42) { const h = Math.min(st.h, Math.round(st.h * len)), q0 = g.globalAlpha; for (let j = 0; j < h; j++) { const sy = Math.round(-st.oy) - 1 - j; if (sy < 0) break; if (hash2(j, 3, 7) > 0.82) continue; g.globalAlpha = a * (1 - j / h); g.drawImage(st.c, 0, sy, st.w, 1, Math.round(x + st.ox + Math.sin(j * 0.7) * (0.4 + j / h * 1.6)), Math.round(y + 1 + j), st.w, 1); } g.globalAlpha = q0; }

// ---------------------------------------------------------------- the sea, in a picture: water that runs along its own shape, with foam on its edge
const A5SEA = a5R(['#041020', '#07203a', '#0c3a58', '#146078', '#2c94a0', '#7cd8cc', '#e4fff4']), A5FOAM = a5R(['#2c6c88', '#68b0bc', '#aee4dc', '#e8fff6', '#ffffff']);
function a5Foam(P, R, o = {}) { const S = clbAlong(a5Sp(P, 8, true), 2.2), n = S.length, M = []; S.forEach((q, i) => { const h = hash2(i, 2, o.seed || 4), r = (o.r || 2.4) * (0.45 + 0.9 * h) * (o.W ? o.W(i / n) : 1); if (h < (o.gap ?? 0.12)) return; M.push(['c', { x: q.x, y: q.y - r * 0.3 }, { x: q.x + 1, y: q.y - r * 0.4 }, Math.max(0.7, r), Math.max(0.7, r)]); }); if (M.length) a5Mass(M, R || A5FOAM, { grain: 0.1, amb: 0.34, soft: 0, k: 1.4 }); }
// the foot of a piece of water: below y0 it comes apart into lines, narrower as it goes down to y1
function a5Dissolve(y0, y1, seed = 1) { for (let y = y0; y <= y1 + 3; y++) { const u = (y - y0) / (y1 - y0), Y = y - PR.oy; if (Y < 0 || Y >= PR.h) continue; let a = 1e9, b = -1e9; for (let x = 0; x < PR.w; x++) if (PR.col[Y * PR.SW + x]) { a = Math.min(a, x); b = Math.max(b, x); } for (let x = a; x <= b; x++) { const seg = Math.floor((x + 40 * hash2(y, 1, seed)) / (9 + 14 * hash2(y, 2, seed))), e = Math.min(x - a, b - x) / Math.max(1, (b - a) / 2), i = Y * PR.SW + x; if (hash2(seg, y, seed) < u * 0.95 - e * 0.25 || e < u * 0.55) { PR.col[i] = 0; PR.id[i] = 0; } else if (u > 0.2) PR.id[i] = SMEAR; } } }
const a5Spray = (c, n, w, h, s = 1, T = A5FOAM.t) => { for (let i = 0; i < n; i++) { const a = hash2(i, 1, s), b = hash2(i, 2, s), x = c.x + (a - 0.5) * w, y = c.y - b * b * h, r = hash2(i, 3, s); a5Sm(x, y, T[r > 0.6 ? 4 : r > 0.3 ? 3 : 2]); if (r > 0.75) { a5Sm(x + 1, y, T[3]); a5Sm(x, y + 1, T[2]); } } };

// ================================================================ cloth with a pattern in it, and things made of light
// the part just drawn, coloured again: f(x, y) gives another ramp (or nothing, to leave it). The light and the folds stay as they were
function a5Recol(A, f) {
  const T = A.t, n = T.length - 1, { SW, col, id, cur } = PR, B = A5BOX && A5BOX[0] === cur ? A5BOX : [cur, 0, 0, PR.w - 1, PR.h - 1];
  for (let y = Math.max(0, B[2]); y <= Math.min(PR.h - 1, B[4]); y++) for (let x = Math.max(0, B[1]), i = y * SW + x, e = Math.min(PR.w - 1, B[3]); x <= e; x++, i++) { if (id[i] !== cur) continue; const c = col[i]; if (!c) continue; let k = 0; while (k <= n && T[k] !== c) k++; if (k > n) continue; const R = f(x + PR.ox + 0.5, y + PR.oy + 0.5); if (R) col[i] = R.t[Math.round(k / n * (R.t.length - 1))]; }
}
// where a point is on a piece of cloth hung from a to b (its top edge) and c to d (its foot): u across 0..1, v down 0..1
const a5Uv = (a, b, c, d) => {
  a = a5P(a); b = a5P(b); c = a5P(c); d = a5P(d); let u = 0.5, v = 0.5;          // (it starts from where the last point was: the next one is beside it)
  return (x, y) => { if (!(u > -2 && u < 3 && v > -2 && v < 3)) u = v = 0.5; for (let i = 0; i < 6; i++) { const tx = a.x + (b.x - a.x) * u, ty = a.y + (b.y - a.y) * u, wx = c.x + (d.x - c.x) * u, wy = c.y + (d.y - c.y) * u, ex = x - tx - (wx - tx) * v, ey = y - ty - (wy - ty) * v; if (ex * ex + ey * ey < 0.004) break; const ux = lerp(b.x - a.x, d.x - c.x, v), uy = lerp(b.y - a.y, d.y - c.y, v), vx = wx - tx, vy = wy - ty, D = ux * vy - uy * vx || 1e-6; u += (ex * vy - ey * vx) / D; v += (ux * ey - uy * ex) / D; } return [u, v]; };
};
// a fair-weather sky: the lining of everything Foul has on
const A5SKY = a5R(['#123a78', '#1c5cac', '#2f88d8', '#56b4f4', '#94dcff', '#d8f8ff']), A5CLOUD = a5R(['#5c88b8', '#90b8dc', '#c4e0f4', '#ecf8ff', '#ffffff', '#ffffff']);
const a5Clouds = (L, s = 1) => {
  const Q = []; for (const [a, b, r] of L) for (const [dx, dy, k] of [[0, 0, 1], [-1.0, 0.25, 0.7], [1.05, 0.2, 0.75], [-0.4, -0.35, 0.7], [1.8, 0.45, 0.45], [-1.8, 0.45, 0.4]]) Q.push(a, dx * r * s, b, dy * r * s, (r * k * s) ** 2, b + r * 0.55 * s); const n = Q.length;
  return (x, y) => { for (let i = 0; i < n; i += 6) { if (y >= Q[i + 5]) continue; const X = x - Q[i] - Q[i + 1], Y = (y - Q[i + 2] - Q[i + 3]) * 1.25; if (X * X + Y * Y < Q[i + 4]) return A5CLOUD; } return null; };
};
// a filled shape of light, whole pixels: f(x, y) gives a colour (packed) or nothing
const a5Fill = (P, f, over = false) => { P = P.map(a5P); const y0 = Math.floor(Math.min(...P.map(q => q.y))), y1 = Math.ceil(Math.max(...P.map(q => q.y))); for (let y = y0; y <= y1; y++) { const X = [], Y = y + 0.5; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i].y > Y) !== (P[j].y > Y)) X.push((P[j].x - P[i].x) * (Y - P[i].y) / (P[j].y - P[i].y) + P[i].x); X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.ceil(X[i] - 0.5); x <= Math.floor(X[i + 1] - 0.5); x++) { const c = f(x + 0.5, Y); if (c) a5Sm(x + 0.5, Y, c, over); } } };
// a lock of hair, a flame, a feather: thick at the root, drawn out to a point, along a curve
const a5Lock = (P, w, tip = 0.5, n = 5) => { const S = a5Sp(P, n, true), m = S.length - 1, W = u => Math.max(tip, w * Math.pow(Math.sin(Math.PI * clamp(0.28 + u * 0.72, 0, 1)), 0.8)); return S.slice(0, -1).map((q, i) => ['c', q, S[i + 1], W(i / m), W((i + 1) / m)]); };

// ================================================================ people (from the nine elites)
// AREA 5's NINE ELITES, first looks (docs/plan/77-area-5-enemies.md): what they share. A body with bones, sleeves, boots, and faces in rows of letters. Names start with a5e.
//   a5eRig(p, L)   p: hx hy hips, cx cy cl chest and its lean, ff ffu fb fbu feet, tip nod, rx ry near hand, lx ly far hand, er el elbows
//                  L: sw half the shoulders, sy how high they are in the chest, ua fa upper arm and forearm, th ca thigh and calf, hw half the hips, nk how long a neck
const a5eRig = (p, L = {}) => {
  const o = Object.assign({ sw: 9, sy: -9, ua: 15, fa: 14.6, th: 18, ca: 18, hw: 3, nk: -13, hd: -8 }, L), C = clbFrame({ x: p.cx, y: p.cy }, p.cl), G = { C, o, H: { x: p.hx, y: p.hy } };
  [G.kF, G.aF] = a5Ik([p.hx + o.hw, p.hy], [p.ff, -4 - (p.ffu || 0)], o.th, o.ca, -1); [G.kB, G.aB] = a5Ik([p.hx - o.hw, p.hy], [p.fb, -4 - (p.fbu || 0)], o.th, o.ca, -1);
  G.sR = C(-o.sw, o.sy); G.sL = C(o.sw, o.sy - 0.4); [G.eR, G.hR] = a5Ik(G.sR, [p.rx, p.ry], o.ua, o.fa, p.er || 1); [G.eL, G.hL] = a5Ik(G.sL, [p.lx, p.ly], o.ua, o.fa, p.el || 1);
  G.n = C(0.6, o.nk); G.hd = { x: G.n.x + 2 + (p.tip || 0) * 0.08, y: G.n.y + o.hd }; G.h = (x, y) => ({ x: p.hx + x, y: p.hy + y }); G.hh = (x, y) => ({ x: G.hd.x + x, y: G.hd.y + y }); return G;
};
const a5ePt = (q, c) => { q = a5P(q); return [q.x, q.y, c]; };
// an arm in cloth, wrinkled at the elbow, with a cuff: how far down the forearm it comes is k
function a5eSleeve(s, e, h, r, R, o = {}) {
  const w = clbMix(e, h, o.k ?? 0.78), r1 = r * (o.r1 ?? 0.9), r2 = r * (o.r2 ?? 0.78); a5Mass([['c', s, e, r, r1], ['c', e, w, r1, r2]], R, Object.assign({ dir: Math.atan2(e.y - s.y, e.x - s.x), len: 8, wid: 1.6, grain: 0.16, amb: 0.16, at: s, folds: [{ p: [clbOff(clbMix(s, e, 0.8), -r, 0), clbOff(e, r * 0.7, 1)], w: 2.8, d: 0.26, sp: false }, { p: [clbOff(clbMix(e, w, 0.4), -r, -1), clbOff(clbMix(e, w, 0.55), r * 0.5, 1)], w: 2.4, d: 0.2, sp: false }] }, o.m || {})); if (o.f) o.f();
  if (o.cuff) { const u = castAt(w, Math.atan2(h.y - e.y, h.x - e.x) / D2R); a5Mass([['c', u(0, -r2 * 0.94), u(0, r2 * 0.94), o.cw || 1.7, o.cw || 1.7]], o.cuff, { grain: 0.1, amb: 0.26 }); }
}
// a bare arm with a smith's forearm
const a5eArm = (s, e, h, r, R, o = {}) => a5Mass([['c', s, clbMix(s, e, 0.45), r, r * 1.06], ['c', clbMix(s, e, 0.45), e, r * 1.06, r * 0.72], ['c', e, clbMix(e, h, 0.38), r * 0.8, r * 0.98], ['c', clbMix(e, h, 0.38), h, r * 0.98, r * 0.5]], R, Object.assign({ dir: Math.atan2(h.y - s.y, h.x - s.x), len: 6, wid: 1.4, grain: 0.1, amb: 0.14, at: s, folds: [{ p: [clbOff(clbMix(s, e, 0.6), -r * 0.6, 1), clbOff(clbMix(s, e, 0.95), 0, 1)], w: 2.4, d: 0.2 }] }, o));
// a boot: a = the ankle, t = how far its toe points down
function a5eBoot(a, R, o = {}) { a = a5P(a); const s = o.s || 1, f = clbFrame({ x: a.x, y: a.y }, o.t || 0), H = o.h ?? 9; a5Mass([['c', f(-0.6 * s, -H * s), f(-0.4 * s, 0), 3.6 * s, 3.1 * s], ['c', f(-1.8 * s, 0.8 * s), f(5.6 * s, 1.2 * s), 2.9 * s, 2.5 * s]], R, Object.assign({ dir: 1.4, len: 5, wid: 1.2, grain: 0.18, amb: 0.14, folds: [{ p: [f(-3 * s, -2.4 * s), f(2.6 * s, -1.6 * s)], w: 2, d: 0.3, sp: false }] }, o.m || {})); if (o.top) a5Mass([['c', f(-3.4 * s, -H * s - 1), f(3 * s, -H * s - 1), 1.5 * s, 1.5 * s]], o.top, { grain: 0.1, amb: 0.24 }); a5Mass([['c', f(-3.6 * s, 3.5 * s), f(7 * s, 3.6 * s), 0.9, 0.9]], o.sole || R, { grain: 0, soft: 0, amb: -0.06 }); }
const a5eTrouser = (h, k, a, r, R, o = {}) => a5Mass([['c', h, k, r, r * 0.84], ['c', k, clbMix(k, a, o.k ?? 0.8), r * 0.84, r * (o.r2 ?? 0.8)]], R, Object.assign({ dir: 1.5, len: 9, wid: 1.7, grain: 0.2, amb: 0.12, at: h, folds: [{ p: [clbOff(clbMix(h, k, 0.7), -r, 0), clbOff(k, r * 0.7, 1)], w: 2.6, d: 0.24, sp: false }, { p: [clbOff(clbMix(k, a, 0.5), r, 0), clbOff(clbMix(k, a, 0.7), -r * 0.6, 2)], w: 2.6, d: 0.2, sp: false }] }, o.m || {}));
// a face, three quarters on: 15 letters by 13. a shade, s S T skin from dark to light, b brow, k lash, i eye, w its light, q cheek. eyes: 'open', 'shut', 'happy', 'none'
const A5EF = { top: ['....aaSSSSSs...', '...aasSSSSSSSs.', '..aassSSSSSSSSs'], low: ['..aaaqqSSSSTTqs', '...aaasqSSSSTq.', '....aaassSSSSs.', '.....aaassSSs..', '......aaasss...'] };
const A5EE = { open: ['..aasSbbbbSSbbb', '..aasSSkkkSSkkk', '..aassSwikSSwik', '..aassSSSSSTSST'], calm: ['..aasSbbbSSSbbb', '..aasSSSSSSSSSS', '..aassSkkkSSkkk', '..aassSSikSTSik'], shut: ['..aasSbbbSSSbbb', '..aasSSSSSSSSSS', '..aassSSSSSSSSS', '..aassSkkkSTkkk'], happy: ['..aasSbbbSSSbbb', '..aasSSkkSSSkkS', '..aassSkSSkSkSS', '..aassSSSSSTSST'], hard: ['..aasSbbSSSSSbb', '..aasSkkbbSbbkk', '..aassSkkkSSkkk', '..aassSSikSTSik'], none: ['..aasSSSSSSSSSS', '..aasSSSSSSSSSS', '..aassSSSSSSSSS', '..aassSSSSSTSST'] };
const a5eFace = (c, pal, eyes, tip = 0) => a5Map([...A5EF.top, ...A5EE[eyes], '..aaaaSSSSSTTSs', ...A5EF.low], pal, c.x, c.y, 8, 6, tip);
const A5EBR = a5R(['#3a2006', '#7c4c10', '#bc8024', '#f0bc4c', '#fff4bc']), A5EST = a5R(['#0c1826', '#2c4458', '#6088a0', '#a4ccd8', '#ecfcff', '#ffffff']), A5EIR = a5R(['#07090f', '#161b26', '#2c3442', '#505c6c', '#8c9cac', '#d0dce4']), A5EWD = a5R(['#1c0c08', '#40200f', '#6c3c1c', '#9c6030', '#cc9050', '#f0c484']), A5EGLOW = a5R(['#c04c10', '#ff9a28', '#ffd860', '#fff8c0', '#ffffff']);
const a5eGlow = (c, r, R = A5EGLOW) => { prPart(); prNoRim(); prEll(c, r, r, R); };
// a spark: four thin arms and a white middle
const a5eSpark = (c, r, T = ['#ffffff', '#fff0a0', '#ffb030', '#e05818']) => { c = a5P(c); const C = T.map(PK); for (let i = 0; i < 8; i++) { const l = r * (i & 1 ? 0.55 : 1), u = castAt(c, i * 45 + 8); for (let k = 0; k < l; k += 0.6) a5Sm(u(k).x, u(k).y, C[clamp(Math.floor(k / l * 4), 0, 3)], true); } for (const [x, y] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) a5Sm(c.x + x, c.y + y, C[0], true); };
const a5eDraw = f => (p, st) => { f(p); a5Light(); sprKeep(st, true, null); return st; };

// ================================================================ small people and small things (from the fifteen common enemies)
// AREA 5's FIFTEEN COMMON ENEMIES, first looks (docs/plan/77-area-5-enemies.md): what they share on top of elites.js, and ACT 1's five. Names start with a5c (shared), then swf, wal, cnn, brd, jel.
const A5CL = { sw: 6.8, sy: -6, ua: 10.4, fa: 10, th: 12.6, ca: 12.4, hw: 2.4, nk: -9.4, hd: -7 };          // a small body: head as big as anybody's, everything else shorter
const a5cRig = (p, more) => a5eRig(p, Object.assign({}, A5CL, more || {}));
// a tapering thing along a curve: P its points, W(u) how thick at u
const a5cTube = (P, W, R, o = {}) => { const S = a5Sp(P, o.n || 8, true), n = S.length - 1; a5Mass(S.slice(0, -1).map((q, i) => ['c', q, S[i + 1], W(i / n), W((i + 1) / n)]), R, o); return S; };
// where (x, y) is against a curve S: how far along it (0..1) and how far to one side
const a5cSide = (S, x, y) => { let b = 1e9, u = 0, v = 0; const n = S.length - 1; for (let i = 0; i < n; i++) { const A = S[i], B = S[i + 1], ex = B.x - A.x, ey = B.y - A.y, L = ex * ex + ey * ey || 1e-6, k = clamp(((x - A.x) * ex + (y - A.y) * ey) / L, 0, 1), dx = x - A.x - ex * k, dy = y - A.y - ey * k, d = dx * dx + dy * dy; if (d < b) { b = d; u = (i + k) / n; v = (dx * -ey + dy * ex) / Math.sqrt(L); } } return [u, v]; };
const a5cLine = (a, b, c) => { prPart(); prNoRim(); prLine(a5P(a), a5P(b), c); };
const a5cEye = (c, r, col = '#0c0a10') => { c = a5P(c); prPart(); prNoRim(); prEll(c, r, r, a5R([col, col, col])); prDot(clbOff(c, r * 0.4, -r * 0.4), PK('#ffffff')); };
// boards to stand something in
const a5cBoards = (x0, x1, h = 6) => { a5Mass([['p', [[x0, 0], [x1, 0], [x1 + 2, h], [x0 - 2, h]], 2.4, 0.5]], A5EWD, { dir: 0, len: 16, wid: 1.6, grain: 0.32, amb: 0.14 }); for (let x = x0 + 9; x < x1 - 4; x += 14) a5Ln([[x, 0], [x, h]], A5EWD.t[0], false); };

// ================================================================ the body, wired to the stage
// a5Art(kind, poses, paint, o): sfkArt (js/foes/flatfoot.js: it goes where its move's plan says, js/foes/edge-body.js has the rest) with two things more:
//  - paint(p, st, d) only draws the parts; the deck lamp (a5Light) goes on last by itself. o.dark: true leaves it off (somebody who is their own light), o.lamp: its options
//  - these bodies cost more to paint than most, so one is painted o.hz times a second (30 as usual) and every frame just round a blow. Where it stands moves every frame anyway
// (where a head, a hand or a tip is on the stage is noted as the body is painted. An effect that asks before the first painting gets the middle of the body)
const A5_PTS = { admiralred: ['admH', 'admHd', 'admTip', 'admL'], admiralblue: ['admH', 'admHd', 'admTip', 'admW', 'admL'], castaway: ['casHd'], glassblower: ['gblB'], keeper: ['kprE'], lodger: ['ldgHead'], modeller: ['mdlHd'], postman: ['pstHL', 'pstHR'], stallholder: ['stlL', 'stlR'], swordfish: ['swfTp'] };
if (typeof View !== 'undefined') { const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); for (const v of this.vis || []) if (v && v.u) for (const n of A5_PTS[v.u.kind] || []) if (!v[n]) v[n] = { x: v.u.x, y: v.u.y - 60 }; return r; }; }
function a5Art(k, POSES, paint, o = {}) {
  const A = sfkArt(k, POSES, (p, st, d) => { paint(p, st, d); if (!o.dark) a5Light(o.lamp || {}); }, Object.assign({ rim: '#bcdcff' }, o)), dr = A.draw, s0 = A.state, gap = 1 / (o.hz || 30) - 0.004;
  A.state = function (v) { v.st.a5V = v; return s0.apply(this, arguments); };
  A.draw = function (p, st, d = {}) {
    const v = st.a5V, F = v && typeof View !== 'undefined' && View.F, t = F ? F.t : 0, k2 = d.tint ? d.tint.color + d.tint.a : '';
    if (v && F && st.c && st.a5K === k2 && st.a5F === F && t >= st.a5T && t - st.a5T < gap) { const a = F.act, near = a && a.actor === v.u && a.blows.some(b => Math.abs(b.L - t) < 0.12); if (!near) { v.key = ''; return st; } }
    st.a5T = t; st.a5K = k2; st.a5F = F; return dr.call(this, p, st, d);
  };
  return A;
}

// THE STREAK BEHIND SOMETHING ON ITS WAY (2026-12-24): a coconut, a plate, a cat. One brush stroke along where it has been, thin at the back, with a strand or two that have come away from it.
//   a5Streak(t0, t1, P, o)   from t0 to t1. P(t): where it is now, {x, y} (null: not yet). It's asked every picture, so it can be something that nobody knows the path of beforehand.
//   o: w how thick at the thing, len how many seconds of it, y how near (a number, or a function), T five tones dark to light, hot: 1 a white middle, 0 none, k0: how much of the front to leave clear
const A5_TR = { nut: ['#3c1c0c', '#8c5428', '#dca868', '#f8dca8', '#fffcf0'], china: ['#1c3c78', '#3c74c4', '#8cc0ec', '#d0ecfc', '#ffffff'], cat: ['#6c2c10', '#c86820', '#f4a040', '#ffd890', '#fff8e0'], sea: ['#143c74', '#2c78bc', '#6cc0ec', '#c0ecfc', '#ffffff'], feather: ['#343c58', '#5c6888', '#8c9cb8', '#b8c4dc', '#f0f6ff'], brass: ['#5c300c', '#b06c18', '#f0b83c', '#ffe48c', '#fffce4'], dust: ['#5c4c30', '#a88c50', '#e4c878', '#fff0b8', '#fffce8'], fruit: ['#48184c', '#98409c', '#e07cd0', '#ffc4ec', '#ffffff'], fire: ['#6c1c0c', '#d0481c', '#ff9c30', '#ffdc78', '#fffce0'] };
function a5Streak(t0, t1, P, o = {}) {
  const H = [], len = o.len || 0.2, F0 = View.F; if (!BOOST) return; if (!o.seed) o.seed = (Math.round(t0 * 37) % 89) + 3;
  sfkStand(t0, t1 - t0 + len, o.y != null ? o.y : 5e5, (q, s, t) => {
    if (View.F !== F0) return; if (H.length && t < H[H.length - 1].t) H.length = 0;
    if (t <= t1 && (!H.length || t > H[H.length - 1].t)) { const p = P(t); if (p) H.push({ t, x: p.x, y: p.y }); } while (H.length && t - H[0].t > len) H.shift(); a5Wake(q, H, t, o);
  });
}
// what a blade leaves: pts [x, y, depth] is where its edge went, first to last. The edge is bright and whole, and behind it, on the inside of the curve, it trails off in strands, darker the further back
// o.side: 1 or -1, which side it trails on. o.col(z, h, l): a color of your own (z 1 at the edge, 0 at the back; h which strand; l 0-4 how light). o.bits: how many bits come off the outside. o.bit(q, x, y, a, i, h): how one's drawn
function hrBlade(q, pts, T, fade, seed = 0, o = {}) {
  const n0 = pts.length, sd = (seed | 0) + 6400; if (n0 < 2) return; let D = 0, turn = 0; const L = [0]; for (let i = 1; i < n0; i++) { D += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(D); if (i > 1) turn += (pts[i - 1][0] - pts[i - 2][0]) * (pts[i][1] - pts[i - 1][1]) - (pts[i - 1][1] - pts[i - 2][1]) * (pts[i][0] - pts[i - 1][0]); }
  if (D < 5) return; const sg = o.side || (turn >= 0 ? 1 : -1), B = [];
  for (let i = 1; i < n0; i++) {
    const [x0, y0, w0] = pts[i - 1], [x1, y1, w1] = pts[i], G = L[i] - L[i - 1]; if (G < 0.01) continue; const nx = -(y1 - y0) / G * sg, ny = (x1 - x0) / G * sg, m = Math.ceil(G * 1.15);
    for (let s = 0; s < m; s++) {
      const z = s / m, d = L[i - 1] + G * z, k = d / D, dep = w0 + (w1 - w0) * z, x = x0 + (x1 - x0) * z, y = y0 + (y1 - y0) * z; if (dep < 0.4) continue;
      if (hash2(d / 6 | 0, 1, sd) > fade + 0.12) fxPx(q, Math.round(x - nx), Math.round(y - ny), T[0]);
      for (let j = 0; j <= dep; j++) {
        const n = hash2(j >> 1, 3, sd), n2 = hash2(j, 4, sd), b = j / dep; if (b > 0.42 + 0.62 * n) continue;
        if (j > 0 && 0.7 * hash2(Math.floor(d / (7 + 12 * n2) + 7 * n2), j, sd + 1) + 0.3 * hash2(d | 0, j, sd + 2) < fade * 1.15 + 0.62 * b * b + 0.3 * Math.max(0, 0.3 - k) / 0.3 * b) continue; if (j === 0 && hash2(d / 5 | 0, 5, sd) < fade * 0.9) continue;
        const l = clamp(4.5 - 4.6 * Math.pow(b, 0.62) + 1.2 * (n - 0.5) - 1.1 * (1 - k) * (0.4 + b) - 1.1 * fade, 0, 4); fxPx(q, Math.round(x + nx * j), Math.round(y + ny * j), o.col ? o.col(1 - b, n, l, k) : T[Math.round(l)]);
      } } }
  if (o.bits) { let i = 1; for (let b = 0; b < o.bits; b++) { const h = m => hash2(b, m, sd + 5), d = D * (0.12 + 0.86 * (b + h(1)) / o.bits); while (i < n0 - 1 && L[i] < d) i++; const G = Math.max(0.01, L[i] - L[i - 1]), z = clamp((d - L[i - 1]) / G, 0, 1), ux = (pts[i][0] - pts[i - 1][0]) / G, uy = (pts[i][1] - pts[i - 1][1]) / G; if (h(2) < fade * 0.95) continue; const off = -(1 + (5 + 16 * h(3)) * (0.25 + 1.5 * fade)), x = lerp(pts[i - 1][0], pts[i][0], z) - uy * sg * off, y = lerp(pts[i - 1][1], pts[i][1], z) + ux * sg * off; if (o.bit) o.bit(q, x, y, Math.atan2(uy, ux), b, h, d / D); else { const l = 2 + 5 * h(4); for (let e = 0; e < l; e++) fxPx(q, Math.round(x + ux * e), Math.round(y + uy * e), T[h(5) > 0.5 ? 4 : 3]); } } }
}
// water thrown up along a line, as one bank with a broken skyline (never a row of teeth). PL: [x, half width, height, lean, how far gone 0-1]. dn: -1 it goes up from y, 1 it hangs down
function hrSpray(q, PL, y, T, o = {}) {
  const dn = o.dn || -1, sd = (o.seed | 0) + 6200; let x0 = 1e9, x1 = -1e9; for (const p of PL) { x0 = Math.min(x0, p[0] - p[1]); x1 = Math.max(x1, p[0] + p[1]); } x0 = Math.max(-24, Math.floor(x0 / 2) * 2); x1 = Math.min(AW + 24, x1);
  const bar = (X, a, b, col) => { const A = Math.round(y + dn * a), B = Math.round(y + dn * b); q.fillStyle = col; q.fillRect(X, Math.min(A, B), 2, Math.max(1, Math.abs(B - A))); };
  for (let x = x0; x <= x1; x += 2) {
    let H = 0, ln = 0, u = 0; for (const p of PL) { const z = (x - p[0]) / p[1]; if (z <= -1 || z >= 1) continue; const h = p[2] * Math.pow(1 - z * z, 0.75); if (h > H) { H = h; ln = p[3]; u = p[4] || 0; } } if (H < 1.5) continue;
    const c = x >> 1, r1 = hash2(c, 1, sd), r2 = hash2(c >> 1, 2, sd), h = H * (0.58 + 0.34 * r2 + 0.22 * r1), X = k => Math.round(x + ln * k * k); let k0 = 0;
    for (let j = 0; j < 7; j++) { const k1 = j === 6 ? 1 : (j + 1) / 7 + 0.06 * (hash2(c >> 1, j, sd + 1) - 0.5); if (!(j > 0 && hash2(c >> 1, j, sd + 2) < u * 1.25 - 0.3 + 0.24 * k1 * k1)) { const l = clamp(Math.floor(0.5 + 3.3 * k1 + 1.1 * (hash2(c >> 1, 9, sd + 3) - 0.45) + 0.5 * (hash2(c, j, sd + 4) - 0.5) - 1.1 * u), 0, 4); bar(X((k0 + k1) / 2), h * k0, h * k1, T[l]); } k0 = k1; }
    if (H > 10 && r1 < 0.34) bar(X(1.05), h * (1.08 + 0.5 * r2), h * (1.08 + 0.5 * r2) + 2, T[3 + (c & 1)]); if (H > 22 && r1 > 0.8) bar(X(1.2), h * (1.2 + 0.9 * r2), h * (1.2 + 0.9 * r2) + 1, T[4]);
  }
}
// (2026-12-25, "make all visuals look better") the brush for the hits in the Small Hours fights. It's called the same way as bxStroke, and what it leaves is a torn one:
// one hot edge, on the outside of the bend, long strands behind that, each with its own beginning and end, a dark line round the outside, and as it goes it lets go in dashes
function hrStroke(q, pts, T, fade, seed = 0, light = 1) {
  let wm = 0, D = 0, turn = 0; const n0 = pts.length, L = [0]; for (let i = 0; i < n0; i++) { if (pts[i][2] > wm) wm = pts[i][2]; if (i) { D += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(D); } if (i > 1) turn += (pts[i - 1][0] - pts[i - 2][0]) * (pts[i][1] - pts[i - 1][1]) - (pts[i - 1][1] - pts[i - 2][1]) * (pts[i][0] - pts[i - 1][0]); }
  if (wm < 1.5 || D < 6) return bxStroke(q, pts, T, fade, seed, light); const out = turn > 0.01 ? -1 : 1, bend = Math.min(1, Math.abs(turn) / (D * 0.6 + 1)), hot = 0.62 * bend, sd = (seed | 0) + 4450;
  for (let pass = 0; pass < 2; pass++) for (let i = 1; i < n0; i++) {
    const [x0, y0, w0] = pts[i - 1], [x1, y1, w1] = pts[i], G = L[i] - L[i - 1]; if (G < 0.01) continue; const ux = (x1 - x0) / G, uy = (y1 - y0) / G, nx = -uy * out, ny = ux * out, n = Math.ceil(G * 1.4);
    for (let s = 0; s < n; s++) {
      const z = s / n, d = L[i - 1] + G * z, k = d / D, w = (w0 + (w1 - w0) * z) * 1.12, x = x0 + (x1 - x0) * z, y = y0 + (y1 - y0) * z; if (!pass) { if (w > 1.2 && k > 0.04 && k < 0.96 && hash2(d / 7 | 0, 1, sd) >= fade) { fxPx(q, Math.round(x + nx * (w + 1)), Math.round(y + ny * (w + 1)), T[0]); if (hash2(d / 11 | 0, 2, sd) < 0.55) fxPx(q, Math.round(x - nx * (w + 0.6)), Math.round(y - ny * (w + 0.6)), T[0]); } continue; }
      const m = Math.max(1, Math.ceil(w * 1.3)); for (let j = -m; j <= m; j++) {
        const f = j / m, st = Math.round(f * w * 0.8), h = hash2(st, 3, sd), h2 = hash2(st, 4, sd), g = Math.abs(f - hot), edge = g < 0.24 || wm < 2.6; // which strand, and how long it is
        if (!edge && (k < 0.26 * h * Math.min(1, g) || k > 1 - 0.32 * h2 * Math.min(1, g))) continue; if (fade > 0 && hash2((d / (4 + 5 * h)) | 0, st, sd + 1) < fade * (edge ? 0.9 : 1.15)) continue; if (!edge && wm > 3 && hash2((d / (6 + 9 * h2)) | 0, st, sd + 2) < 0.1 + 0.2 * g) continue;
        const l = (g < 0.2 * light && w > 1.1 ? 4.2 : 3.5 - 1.7 * g) + 1.1 * (h - 0.5) - 1.1 * Math.max(0, 0.16 - Math.min(k, 1 - k)) / 0.16 - fade * 1.3; fxPx(q, Math.round(x + nx * w * f), Math.round(y + ny * w * f), T[l > 3.7 ? 4 : l > 2.7 ? 3 : l > 1.7 ? 2 : 1]);
      } } }
  // and what comes off the outside of it
  if (wm > 2.4) { const n = Math.min(12, D / 9 | 0); for (let i = 0; i < n; i++) { const h = hash2(i, 5, sd), h2 = hash2(i, 6, sd), d = D * (0.12 + 0.8 * (i + h) / n); let e = 1; while (e < n0 - 1 && L[e] < d) e++; const z = (d - L[e - 1]) / (L[e] - L[e - 1] || 1), A = pts[e - 1], B = pts[e], G = L[e] - L[e - 1] || 1, ux = (B[0] - A[0]) / G, uy = (B[1] - A[1]) / G, r = lerp(A[2], B[2], z) + 2 + (4 + 16 * h2) * (0.25 + fade), X = lerp(A[0], B[0], z) - uy * out * r, Y = lerp(A[1], B[1], z) + ux * out * r; if (fade > 0.55 + 0.45 * h) continue; fxPx(q, Math.round(X), Math.round(Y), T[h > 0.5 ? 4 : 3]); if (h2 > 0.35) fxPx(q, Math.round(X - ux * 1.4), Math.round(Y - uy * 1.4), T[2]); if (h2 > 0.7) fxPx(q, Math.round(X - ux * 2.8), Math.round(Y - uy * 2.8), T[2]); } }
}
// the same, for anybody who keeps the places themselves: H, [{t, x, y}], oldest first
function a5Wake(q, H, t, o = {}) {
  const len = o.len || 0.2, W = o.w || 4, T = o.T || A5_TR.feather, seed = o.seed || 3, n = H.length - 1; if (n < 1) return;
  // smooth through every place it has been
  const L = [], at = (i, k) => { const b = H[i], c = H[i + 1], a = H[i - 1] || { x: 2 * b.x - c.x, y: 2 * b.y - c.y }, d = H[i + 2] || { x: 2 * c.x - b.x, y: 2 * c.y - b.y }, h = z => 0.5 * (2 * b[z] + (c[z] - a[z]) * k + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * k * k + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * k * k * k); return [h('x'), h('y')]; };
  for (let i = 0; i < n; i++) { const g = Math.hypot(H[i + 1].x - H[i].x, H[i + 1].y - H[i].y); if (g > 170) { L.length = 0; continue; } const m = Math.max(1, Math.round(g / 5)); for (let j = 0; j < m + (i === n - 1 ? 1 : 0); j++) { const k = j / m, [x, y] = at(i, k); L.push({ x, y, a: clamp((t - lerp(H[i].t, H[i + 1].t, k)) / len, 0, 1) }); } }
  for (let i = 1; i < L.length; i++) {
    const p = L[i - 1], c = L[i], g = Math.hypot(c.x - p.x, c.y - p.y); if (g < 0.4) continue; const op = z => (BOOST ? 0.16 + 0.84 * Math.pow(clamp(z / (L.length - 1) / 0.6, 0, 1), 0.8) : 1), w = (a, z = i) => (BOOST ? 1.22 : 1) * op(z) * W * Math.pow(1 - a, 0.85) * (o.k0 ? clamp(a / o.k0, 0.25, 1) : 1), fade = clamp((c.a - 0.5) / 0.5, 0, 1) * 0.8, nx = -(c.y - p.y) / g, ny = (c.x - p.x) / g;
    bxStroke(q, [[p.x, p.y, w(p.a, i - 1)], [c.x, c.y, w(c.a)]], !BOOST ? (c.a > 0.55 ? [T[0], T[0], T[1], T[2], T[3]] : T) : c.a > 0.62 ? [T[0], T[0], T[1], T[1], T[2]] : c.a > 0.36 ? [T[0], T[0], T[1], T[2], T[2]] : c.a > 0.16 ? [T[0], T[1], T[2], T[2], T[3]] : T, fade, seed, o.hot === 0 ? 0 : 1);
    // (it's cut into strands, more of them the older it is, and bits come off the outside)
    if (BOOST && W > 2.2) { const lw = w(c.a); for (let j = 0; j < g; j++) { const z = j / g, X = lerp(p.x, c.x, z), Y = lerp(p.y, c.y, z); for (const e of [-0.62, 0.5, 0.8]) { const h = hash2(Math.floor((i * 5 + j) / 9), Math.round(e * 10), seed); if (h < 0.35 + 0.5 * c.a) fxPx(q, Math.round(X + nx * lw * e), Math.round(Y + ny * lw * e), T[c.a > 0.4 ? 0 : 1]); } } if (i % 3 === 0 && c.a > 0.06) { const h = hash2(i, seed, 4431), sd = h > 0.5 ? 1 : -1, u = lw + 2 + 20 * c.a * hash2(i, seed, 4432), X = c.x + nx * u * sd, Y = c.y + ny * u * sd + 12 * c.a * c.a; fxPx(q, Math.round(X), Math.round(Y), T[c.a < 0.45 ? 4 : 3]); if (h > 0.25 && h < 0.75) fxPx(q, Math.round(X - (c.x - p.x) / g * 1.5), Math.round(Y - (c.y - p.y) / g * 1.5), T[2]); } }
    if (W > 2.6) for (const [k, u0, u1] of [[1.5, 0.1, 0.6], [-1.35, 0.3, 0.92]]) { if (p.a < u0 || p.a > u1 || c.a < u0) continue; const d = z => W * k * (1 - 0.35 * z) * Math.pow(Math.max(0, Math.sin(Math.PI * clamp((z - u0) / (u1 - u0), 0, 1))), 0.6), w1 = 0.5 + 0.4 * (1 - c.a); bxStroke(q, [[p.x + nx * d(p.a), p.y + ny * d(p.a), w1], [c.x + nx * d(c.a), c.y + ny * d(c.a), w1]], T, 0, seed + 1, 0); }
  }
}
