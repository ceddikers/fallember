'use strict';
// AREA 5, FIRST LOOKS (2026-12-24, plans 76 and 77): the brush the three act bosses are drawn with. Not loaded by the game: tools/area5looks.html.
// It sits on the game's own rasteriser (js/pix.js: prBegin, prPart, prLine, prDot, prArtRot, sprKeep) and its bones (js/foes/clb-kit.js, clb-body.js:
// clbFrame, clbBend, clbMix, clbOff, clbSmooth). Bodies face right, toward the party, as every enemy's does; the stage (and this page) turns them round.
//
//   a5R(tones)              a colour as five to seven tones, dark to light, usable by the game's own prCap and friends too
//   a5Mass(parts, R, o)     one solid thing made of capsules and curved outlines run together, lit from the front (the deck lamp), with drawn folds and
//                           short brush strokes. parts: ['c', a, b, ra, rb] and ['p', outline, how round, how flat].  o: folds, dir, grain, tone, seed
//   a5Sp(points)            a curved outline through points; a third number of 1 makes that point a sharp corner
//   a5Light(o)              last of all: warm along the front of the figure, cool sea light along its back, darker toward the floor
// Every name starts with a5.

const a5R = L => { const t = L.map(PK), n = t.length - 1; return { t, d: t[0], m: t[Math.round(n * 0.36)], l: t[Math.round(n * 0.7)], h: t[n], sep: t[0], rgb: hexRGB(L[Math.round(n * 0.5)]) }; };
const a5P = q => (Array.isArray(q) ? { x: q[0], y: q[1], c: q[2] } : q);
const A5 = {};          // the looks: { name, line, move, poses, draw }

function a5Sp(L, n = 6, open = false) {
  const P = L.map(a5P), N = P.length, g = i => (open ? P[clamp(i, 0, N - 1)] : P[((i % N) + N) % N]), out = [];
  for (let i = 0; i < (open ? N - 1 : N); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), m0 = b.c ? { x: (c.x - b.x) * 0.5, y: (c.y - b.y) * 0.5 } : { x: (c.x - a.x) / 2, y: (c.y - a.y) / 2 }, m1 = c.c ? { x: (c.x - b.x) * 0.5, y: (c.y - b.y) * 0.5 } : { x: (d.x - b.x) / 2, y: (d.y - b.y) / 2 };
    for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t, h = k => (2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * m0[k] + (3 * t2 - 2 * t3) * c[k] + (t3 - t2) * m1[k]; out.push({ x: h('x'), y: h('y') }); }
  }
  if (open) out.push(P[N - 1]); return out;
}

const A5L = { x: 0.64, y: -0.56, z: 0.53 };          // where the lamp is, seen from the body: in front and above
function a5Mass(parts, R, o = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const Q = [];
  for (const p of parts) {
    if (p[0] === 'c') { const a = a5P(p[1]), b = a5P(p[2]), r = p[3], q = p[4] ?? r, m = Math.max(r, q); Q.push({ a, b, r, q, z: p[5] || 0 }); x0 = Math.min(x0, a.x - m, b.x - m); x1 = Math.max(x1, a.x + m, b.x + m); y0 = Math.min(y0, a.y - m, b.y - m); y1 = Math.max(y1, a.y + m, b.y + m); }
    else { const P = p[1].map(a5P); Q.push({ P, r: p[2] || 6, f: p[3] ?? 0.8 }); for (const v of P) { x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } }
  }
  const [a0, b0, a1, b1] = prBox(x0 - 1, y0 - 1, x1 + 1, y1 + 1); if (a1 < a0 || b1 < b0) return; const W = a1 - a0 + 3, Hh = b1 - b0 + 3, N = W * Hh, H = new Float32Array(N), K = o.k || 0.7;
  const add = (i, h) => { H[i] = H[i] ? Math.log(Math.exp(K * H[i]) + Math.exp(K * h)) / K : h; };
  for (const p of Q) {
    if (p.a) { const ex = p.b.x - p.a.x, ey = p.b.y - p.a.y, L2 = ex * ex + ey * ey || 1e-6; for (let y = 1; y < Hh - 1; y++) for (let x = 1; x < W - 1; x++) { const X = x + a0 - 0.5 + PR.ox, Y = y + b0 - 0.5 + PR.oy, t = clamp(((X - p.a.x) * ex + (Y - p.a.y) * ey) / L2, 0, 1), r = p.r + (p.q - p.r) * t, d = r * r - (X - p.a.x - ex * t) ** 2 - (Y - p.a.y - ey * t) ** 2; if (d > 0) add(y * W + x, Math.sqrt(d) + p.z + 0.01); } }
    else {
      const D = new Float32Array(N), P = p.P, n = P.length;          // inside: how far from the edge, two passes
      for (let y = 1; y < Hh - 1; y++) { const Y = y + b0 - 0.5 + PR.oy, X = []; for (let i = 0, j = n - 1; i < n; j = i++) if ((P[i].y > Y) !== (P[j].y > Y)) X.push((P[j].x - P[i].x) * (Y - P[i].y) / (P[j].y - P[i].y) + P[i].x); X.sort((u, v) => u - v); for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.max(1, Math.ceil(X[i] - a0 + 0.5 - PR.ox)); x <= Math.min(W - 2, Math.floor(X[i + 1] - a0 + 0.5 - PR.ox)); x++) D[y * W + x] = 99; }
      for (let y = 1; y < Hh - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (D[i]) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - W] + 1, D[i - W - 1] + 1.41, D[i - W + 1] + 1.41); }
      for (let y = Hh - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; if (D[i]) D[i] = Math.min(D[i], D[i + 1] + 1, D[i + W] + 1, D[i + W + 1] + 1.41, D[i + W - 1] + 1.41); }
      for (let i = 0; i < N; i++) if (D[i]) { const k = 1 - Math.min(1, D[i] / p.r); add(i, p.r * p.f * Math.sqrt(1 - k * k) + 0.4); }
    }
  }
  for (let s = 0; s < (o.soft ?? 1); s++) { const G = H.slice(); for (let y = 1; y < Hh - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!G[i]) continue; let q = G[i] * 2, w = 2; for (const j of [i - 1, i + 1, i - W, i + W]) if (G[j]) { q += G[j]; w++; } H[i] = q / w; } }
  const F = (o.folds || []).map(f => { const P = (f.sp === false ? f.p.map(a5P) : a5Sp(f.p, 5, true)); return { P, w: f.w || 3, d: f.d ?? 0.3, end: f.end ?? 1 }; }), T = R.t, Nt = T.length, S = o.seed || 1, len = o.len || 9, wid = o.wid || 1.7, gr = o.grain ?? 0.16, at = o.at ? a5P(o.at) : { x: 0, y: 0 }, ax = Math.round(at.x), ay = Math.round(at.y), light = o.light || A5L; prPart(); const id = PR.cur;
  for (let y = 1; y < Hh - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, h = H[i], px = x + a0 - 1, py = y + b0 - 1; if (px < 0 || py < 0 || px >= PR.w || py >= PR.h) continue; const j = py * PR.SW + px;
    if (!h) { if ((H[i - 1] || H[i + 1] || H[i - W] || H[i + W]) && PR.id[j] && PR.id[j] !== id && PR.id[j] !== SMEAR && !o.nosep) PR.col[j] = o.sep || R.sep; continue; }
    const l = H[i - 1] || h - 1.4, r = H[i + 1] || h - 1.4, u = H[i - W] || h - 1.4, d = H[i + W] || h - 1.4, gx = (r - l) / 2, gy = (d - u) / 2, m = 1 / Math.hypot(gx, gy, 1), X = px + PR.ox, Y = py + PR.oy;
    let t = (o.amb ?? 0.2) + (o.gain ?? 0.56) * Math.max(0, (-gx * light.x - gy * light.y + light.z) * m) + 0.1 * Math.max(0, (gx * 0.8 + 0.3) * m);
    for (const f of F) {          // a fold: dark in the crease, light on the side of it that faces the lamp
      let b = 1e9, sd = 0, at0 = 0; const n = f.P.length - 1; for (let q = 0; q < n; q++) { const A = f.P[q], B = f.P[q + 1], ex = B.x - A.x, ey = B.y - A.y, L2 = ex * ex + ey * ey || 1e-6, k = clamp(((X + 0.5 - A.x) * ex + (Y + 0.5 - A.y) * ey) / L2, 0, 1), dx = X + 0.5 - A.x - ex * k, dy = Y + 0.5 - A.y - ey * k, dd = dx * dx + dy * dy; if (dd < b) { b = dd; at0 = (q + k) / n; const Ln = Math.sqrt(L2), nx = -ey / Ln, ny = ex / Ln; sd = (dx * nx + dy * ny) * (nx * light.x + ny * light.y > 0 ? 1 : -1); } }
      b = Math.sqrt(b); if (b > f.w) continue; const k = (1 - b / f.w) * Math.pow(1 - at0 * f.end, 0.6); t += b < 0.75 ? -f.d * 1.1 * Math.pow(1 - at0 * f.end * 0.8, 0.5) : sd < 0 ? f.d * 0.75 * k : -f.d * 0.6 * k;
    }
    if (o.tone) t += o.tone(X, Y);
    if (gr) { const a = typeof o.dir === 'function' ? o.dir(X, Y) : o.dir || 0, c = Math.cos(a), s = Math.sin(a), U = (X - ax) * c + (Y - ay) * s, V = (Y - ay) * c - (X - ax) * s, ln = Math.floor(V / wid), q = (U + hash2(ln, 3, S) * len) / len, fr = q - Math.floor(q); t += (hash2(ln, Math.floor(q), S) - 0.5) * gr * 1.8 + (fr > 0.8 ? gr * 0.5 : fr < 0.14 ? -gr * 0.5 : 0); }
    PR.col[j] = T[clamp(Math.floor(t * Nt), 0, Nt - 1)]; PR.id[j] = id;
  }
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
function a5Light(o = {}) {
  const { SW, col, id, w, h } = PR, k = o.k ?? 1, src = col.slice(0, SW * h), ids = id.slice(0, SW * h); let top = h, bot = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (src[y * SW + x] && ids[y * SW + x] !== SMEAR) { if (y < top) top = y; if (y > bot) bot = y; } const H = bot - top || 1, solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[y * SW + x] && ids[y * SW + x] !== SMEAR;
  const mix = (c, T, q) => packRGB((c & 255) * (1 - q) + T[0] * q, ((c >> 8) & 255) * (1 - q) + T[1] * q, ((c >> 16) & 255) * (1 - q) + T[2] * q);
  for (let y = top; y <= bot; y++) for (let x = 0; x < w; x++) {
    const i = y * SW + x, c0 = src[i]; if (!c0 || ids[i] === SMEAR || PR.nr[ids[i]]) continue; let c = c0; const lum = ((c0 & 255) * 0.3 + ((c0 >> 8) & 255) * 0.59 + ((c0 >> 16) & 255) * 0.11) / 255, brk = hash2(Math.floor((x + y) / 5), Math.floor((y - x) / 7), 9);
    const F = !solid(x + 1, y), F2 = !solid(x + 2, y), B = !solid(x - 1, y), B2 = !solid(x - 2, y), U = !solid(x, y - 1), D = !solid(x, y + 1), deep = (y - top) / H;
    if (deep > 0.45) c = mix(c, A5N, 0.2 * (deep - 0.45) * k);
    if (F && brk > 0.16) c = mix(c, A5W, (0.36 + 0.24 * lum) * k * (1 - deep * 0.35)); else if (F2 && brk > 0.4) c = mix(c, A5W, 0.18 * k); else if (B && brk > 0.12) c = mix(c, A5C, (0.4 + 0.2 * lum) * k); else if (B2 && brk > 0.4) c = mix(c, A5C, 0.2 * k); else if (U && brk > 0.3) c = mix(c, solid(x - 1, y) && !solid(x + 1, y - 1) ? A5W : A5C, 0.22 * k); else if (D) c = mix(c, A5N, 0.3 * k);
    col[i] = c;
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
