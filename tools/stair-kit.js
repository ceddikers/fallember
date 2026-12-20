'use strict';
// Shared parts for the looks of area 3 act 1's enemies (plan 54, section 11, step 2). Not loaded by the game: tools/stair.html.
// Uses tools/roadboss-kit.js, the masses and fire of tools/emberhills-concept.js and the bodies of tools/boss5-concept.js.

const a3P = L => L.map(([x, y]) => ({ x, y }));
const A3_G = ['#4c1206', '#a83408', '#f07818', '#ffc450', '#fff2b8'].map(PK);          // embers, dark to white hot
const A3_BONE = ['#4a3c38', '#8c7a6c', '#cfc0a8', '#fff6e0'].map(PK);
const a3Tones = L => L.map(PK);
// hide in clumps of strokes along dir (radians, or a function of the place), over the light of a mass
const a3Fur = (T, dir, seed = 1, len = 9, wid = 1.7) => (x, y, l) => {
  const a = typeof dir === 'function' ? dir(x, y) : dir, u = x * Math.cos(a) + y * Math.sin(a), v = y * Math.cos(a) - x * Math.sin(a), lane = Math.floor(v / wid), off = hash2(lane, 3, seed) * len, k = (u + off) / len, f = k - Math.floor(k);
  return T[clamp(Math.round(l * (T.length - 1) + (hash2(lane, Math.floor(k), seed) - 0.5) * 1.8 + (f > 0.74 ? 0.9 : f < 0.16 ? -0.9 : 0)), 0, T.length - 1)];
};
// smooth wet skin with a few speckles
const a3Skin = (T, seed = 1, sp = 0.06) => (x, y, l) => T[clamp(Math.round(l * (T.length - 1) + (hash2(x, y, seed) < sp ? 1 : 0) + (ehNz(x / 6, y / 6, seed) - 0.5) * 1.1), 0, T.length - 1)];
// a limb or a body along points P with radii r, all one mass
function a3Limb(P, r, paint, more = []) {
  const B = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(L / Math.max(1.2, Math.min(r[i], r[i + 1]) * 0.6))); for (let k = i ? 1 : 0; k <= n; k++) { const q = rbMix(a, b, k / n), R = lerp(r[i], r[i + 1], k / n) + 0.4; B.push([q.x, q.y, R, R, R * 0.8]); } }
  ehMass(B.concat(more), paint);
}
// quills: [x, y, angle, length, half width]
function a3Quills(L, R) { for (const [x, y, a, l, w] of L) { const u = castAt({ x, y }, a); prPart(); prNoRim(); prPoly([u(-1, -w), u(l * 0.55, -w * 0.5), u(l), u(l * 0.5, w * 0.6), u(-1, w)], R, 0.8); prLine(u(1, -w * 0.4), u(l - 1), R.l, true); } }
// teeth from a to b, pointing to one side (s)
function a3Teeth(a, b, n, l, s, c = A3_BONE) { const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / L * s, ny = (b.x - a.x) / L * s; for (let i = 0; i < n; i++) { const q = rbMix(a, b, (i + 0.5) / n), h = l * (0.65 + 0.5 * hash2(i, n, 5)); prPart(); prNoRim(); for (let k = 0; k <= h; k += 0.5) { const p = rbOff(q, nx * k, ny * k); prDot(p, c[k > h - 1.2 ? 3 : 2]); if (k < h * 0.5) prDot(rbOff(p, (b.x - a.x) / L, (b.y - a.y) / L), c[1]); } } }
// the window in its side: a dark hollow, n ribs across it, the first `lit` of them burning. hot: the glow of the hollow
function a3Ribs(c, rx, ry, turn, n, lit, hot, T) {
  prPart(); prNoRim(); const m = Math.max(rx, ry) + 1, [x0, y0, x1, y1] = prBox(c.x - m, c.y - m, c.x + m, c.y + m), C = Math.cos(turn * D2R), S = Math.sin(turn * D2R);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const X = x + 0.5 + PR.ox - c.x, Y = y + 0.5 + PR.oy - c.y, dx = (X * C + Y * S) / rx, dy = (Y * C - X * S) / ry, r = Math.hypot(dx, dy); if (r > 1) continue;
    const k = (1 - dx) / 2 * n - dy * dy * 0.35 + dy * 0.12, i = Math.floor(k), f = Math.abs(k - i - 0.5), w = Math.max(0.17, 1.15 / (2 * rx / n)), on = i >= 0 && i < lit, near = (Math.floor(k - 0.35) < lit && k > 0) ? 1 : 0, o = y * PR.SW + x; let v;
    if (r > 0.9) v = T[dy < 0 ? 1 : 0];
    else if (f < w && i >= 0 && i < n) v = on ? A3_G[r > 0.75 ? 3 : 4] : T[Math.max(0, T.length - 2 - (r > 0.7 ? 1 : 0))];
    else { const q = hot * (1.25 - r) * 2.6 + near * (1 - r * 0.7) * 1.6 + (ehNz((X + c.x) / 3, (Y + c.y) / 3, 4) - 0.5) * 0.9; v = q < 0.35 ? PK('#1c0806') : A3_G[clamp(Math.floor(q), 0, 3)]; }
    PR.col[o] = v; PR.id[o] = PR.cur;
  }
}
// a clear belly with embers swimming in it: L how bright, E the embers [dx, dy, r] in halves of the belly
function a3Belly(c, rx, ry, L, E, rim) {
  prPart(); const [x0, y0, x1, y1] = prBox(c.x - rx, c.y - ry, c.x + rx, c.y + ry);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = (x + 0.5 + PR.ox - c.x) / rx, dy = (y + 0.5 + PR.oy - c.y) / ry, r = Math.hypot(dx, dy); if (r > 1) continue; const o = y * PR.SW + x; let v = L * (1.5 - r * 1.15) * 1.9 + (ehNz(dx * rx / 5, dy * ry / 5, 9) - 0.5) * 1.1, c1;
    for (const [ex, ey, er] of E) { const d = Math.hypot((dx - ex) * rx, (dy - ey) * ry); v = Math.max(v, (er + 2.6 - d) * 1.1); }
    const vein = Math.abs(Math.sin(dx * 5 + ehNz(dx * 4, dy * 4, 3) * 5 + dy * 2)) < 0.07;
    c1 = r > 0.94 ? rim : v < 0.4 ? PK('#3a120a') : A3_G[clamp(Math.floor(v) - (vein && v < 3.4 ? 1 : 0), 0, 4)];
    if (dx < -0.25 && dy < -0.35 && Math.abs(r - 0.78) < 0.035) c1 = A3_G[4];
    PR.col[o] = c1; PR.id[o] = PR.cur;
  }
}
const a3Ember = (p, r = 2) => { for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { const d = Math.hypot(x, y); if (d <= r + 0.6) rbSpeck(rbOff(p, x, y), A3_G[d < r * 0.45 ? 4 : d < r * 0.85 ? 3 : 2], 0, true); } };
const a3Sparks = (p, n, w, h, s = 1) => { for (let i = 0; i < n; i++) rbSpeck({ x: p.x + (hash2(i, 1, s) - 0.5) * w, y: p.y - hash2(i, 2, s) * h }, A3_G[2 + Math.floor(hash2(i, 3, s) * 3)], hash2(i, 4, s) > 0.86 ? 1 : 0); };
// evenly spaced points along a line of points
function a3Along(P, step) { const out = [P[0]]; let d = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b.x - a.x, b.y - a.y); let k = step - d; while (k <= L) { out.push(rbMix(a, b, k / L)); k += step; } d = (d + L) % step; } return out; }
// a smooth line through a few points, n steps between each two
function a3Smooth(L, n = 4) { const P = a3P(L), g = i => P[clamp(i, 0, P.length - 1)], out = []; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); out.push({ x: f('x'), y: f('y') }); } out.push(P[P.length - 1]); return out; }
// a line hanging between two points
const a3Hang = (a, b, sag, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) + sag * 4 * k * (1 - k) }; });
// stair chain: links seen flat and edge-on by turns
function a3Chain(P, R, s = 1) {
  const Q = a3Along(P, 4.1 * s);
  for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1], m = rbMix(a, b, 0.5), L = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / L, uy = (b.y - a.y) / L, p = rbOff(m, -ux * 2.1 * s, -uy * 2.1 * s), q = rbOff(m, ux * 2.1 * s, uy * 2.1 * s);
    prPart(); if (i % 2) { prCap(p, q, 1.05 * s, 1.05 * s, R); } else { prCap(p, q, 2 * s, 2 * s, R); prLine(rbOff(m, -ux * s, -uy * s), rbOff(m, ux * s, uy * s), R.d, true); } prDot(rbOff(m, -0.6, -1.2 * s), R.h); }
}
function a3Lock(c, s, R, turn = 0, B = R) {
  const u = castAt(c, turn), q = (x, y) => u(x * s, y * s);
  prPart(); prChain([q(-3, 0), q(-3, -4), q(0, -6.4), q(3, -4), q(3, 0)], [1.1 * s, 1.1 * s, 1.1 * s, 1.1 * s, 1.1 * s], R);
  prPart(); prPoly([q(-5, -1), q(5, -1), q(5.6, 3), q(4.4, 8), q(-4.4, 8), q(-5.6, 3)], B, 0.85); prLine(q(-4, 0), q(3.6, 0), B.h, true); prLine(q(-4.4, 1), q(-3.6, 7), B.l, true);
  prEllHole(q(0, 3), 1.1 * s); prLine(q(0, 3), q(0, 5.8), A3_T0);
}
const A3_T0 = PK('#050407');
function prEllHole(c, r) { for (let y = -Math.ceil(r); y <= r; y++) for (let x = -Math.ceil(r); x <= r; x++) if (Math.hypot(x, y) <= r + 0.2) prDot(rbOff(c, x, y), A3_T0); }
// wing feathers, fanned from the bone root→wrist→tip. n of them, the last ones longest. Each is its own part
function a3Wing(bone, n, dir0, dir1, l0, l1, w, R, R2) {
  const B = a3Along(bone, 1), at = k => B[Math.min(B.length - 1, Math.round(k * (B.length - 1)))];
  for (let i = 0; i < n; i++) { const k = i / (n - 1), p = at(k), a = lerp(dir0, dir1, k), l = lerp(l0, l1, Math.pow(k, 0.8)) * (0.92 + 0.14 * hash2(i, n, 3)), u = castAt(p, a); prPart(); prPoly([u(0, -w * 0.7), u(l * 0.5, -w), u(l * 0.9, -w * 0.6), u(l), u(l * 0.86, w * 0.7), u(l * 0.4, w * 0.9), u(0, w * 0.6)], R, 0.75); prLine(u(1, -w * 0.5), u(l * 0.88, -w * 0.45), R.l, true); prLine(u(l * 0.3), u(l * 0.95), R.d, true); prDot(u(l - 1), R.h); }
  for (let i = 0; i < n * 1.3; i++) { const k = i / (n * 1.3 - 1), p = at(k), a = lerp(dir0, dir1, k) + 4, l = lerp(l0, l1, k) * 0.42, u = castAt(p, a); prPart(); prNoRim(); prPoly([u(-1, -w * 0.8), u(l * 0.7, -w * 0.8), u(l), u(l * 0.7, w * 0.8), u(-1, w * 0.8)], R2 || R, 0.8); prLine(u(0, -w * 0.3), u(l - 1, -w * 0.3), (R2 || R).l, true); }
  prPart(); prChain(bone, bone.map((_, i) => 2.6 - 1.2 * i / bone.length), R2 || R);
}
// a held stick: from k0 to k1 along ang
function a3Stick(h, ang, k0, k1, r, W) { const u = castAt(h, ang); prPart(); prCap(u(k0), u(k1), r, r * 0.9, W); prLine(u(k0 + 1, -r * 0.5), u(k1 - 1, -r * 0.5), W.l, true); return u; }
const a3Look = (k, name, C, poses, o, draw) => { C.pal = C.pal || {}; C.ramps = C.ramps || {}; rbLook(k, name, C, poses, o, draw); };

// a kneeling body: the robe pooled on the floor, the torso and head over it. The rig's hip is low; the legs aren't drawn
function a3Kneel(C, p, R, G, ch, o) {
  const L = G.lean, y = G.hipY;
  if (o.back) o.back();
  castArm(G.sL, G.elL, G.handL, R[o.armF], R[o.handF || 'skin'], 2); if (o.sleeve) { prPart(); prCap(G.elL, rbMix(G.elL, G.handL, 0.85), 2.4, 3.4, R[o.armF]); }
  const W = o.robe || [[-6, y - 2], [6, y - 2], [11, -8], [19, -5], [20, 0.6], [-17, 0.6], [-19, -3], [-11, -9]];
  prPart(); prPoly(W.map(([x, v], i) => ({ x: x + (i < 2 ? L * 0.3 : 0), y: v })), R[o.cloth], 0.95);
  for (const [a, b, c] of [[-3, -13, 'd'], [0, -4, 'l'], [2, 5, 'd'], [4, 13, 'l'], [-5, -8, 'm']]) prLine({ x: a, y: y + 1 }, { x: b, y: -1 }, R[o.cloth][c], true);
  if (o.trim) for (let x = -16; x < 20; x++) if (PR.id[(Math.floor(-0.5 - PR.oy)) * PR.SW + Math.floor(x - PR.ox)] === PR.cur) prDot({ x, y: -0.5 }, R[o.trim][x % 4 ? 'm' : 'l']);
  castTorso(C, G, C.torso, ch);
  if (o.mid) o.mid();
  prPart(); prArtRot(C.head, ch, G.headX - 4, G.headY - 3, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16);
  if (o.held) o.held();
  castArm(G.sR, G.elR, G.hand, R[o.arm], R[o.hand || 'skin'], 2.2); if (o.sleeve) { prPart(); prCap(G.elR, rbMix(G.elR, G.hand, 0.85), 2.6, 3.8, R[o.arm]); rbFold(G.elR, rbOff(G.hand, -1, 2), R[o.arm].d); }
  if (o.front) o.front();
}
// a bead on a string: dark wood, or lit once it has been counted
function a3Bead(p, r, lit, R) { prPart(); if (lit) { prNoRim(); prEll(p, r, r, R.lit); prDot(rbOff(p, -r * 0.4, -r * 0.4), R.lit.h); } else { prEll(p, r, r, R.bead); prDot(rbOff(p, -r * 0.4, -r * 0.5), R.bead.h); prDot(rbOff(p, 0, 0), R.bead.d); } }
