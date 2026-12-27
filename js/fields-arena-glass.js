'use strict';
// THE ARENA, GLASS, THE LAST ROUND: A SEA OF CLEAR GLASS, LATE AT NIGHT (docs/plan/88-arena-salt-glass-last.md 5.5). Loads after fields-arena-kit.js. The painting worker loads it too, so everything the painter needs is in here.
//   FIELDS.arglass        the glass, the deep water under it and the lighthouse standing down there with its lamp out. (The light itself is live: js/foes/ar-peacock.js)
//     .parts.lit          [the same floor with some light on it from below, with all of it]: 656 wide from y 198 down, x from -8. Laid over the picture where the lamp shines
//     .parts.fan          the fan, in pieces: [part 0 (left) .. 9 (right)][row 0 (the short feathers) .. 2 (the long ones)] = { c, x, y } a picture and where its corner is on the stage
//     .parts.mid .root    the middle one with its shaft, and the scales they all grow out of: { c, x, y }
//     .parts.dusk         [the same sky with the light on the horizon nearly gone (from -8, -8), the first strip of the floor under it (from y 198)]
//     .parts.sea          the water once the glass is gone, six pictures that go round, .parts.floe the pieces of glass that are left on it (both 656 wide from y 198 down)
//   pckFanAt(id)          where eye id (0 .. 99) of the fan is: { x, y, th (degrees from straight up), r, w half as wide as the eye, p its part, k its row }. 100 is the middle one. The rules (js/foes/ar-peacock-moves.js) only know the numbers
//   pckEyeAt(put, x, y, w, a, o)  an eye, any size, painted with put(x, y, color)
// THE EYE is what this fight is about: an almond of dark scales, a ring, and a slit. Shut it's gray. Lit it's one hard cold blue, and that always means a hit.
const PCKF = { hz: 198, c: [398, 222], mid: [398, 96], lamp: [346, 262] };
const PCK_NIGHT = arRamp(['#03050b', '#060a14', '#0a1120', '#0f192d', '#15233d', '#1d304f', '#294264', '#3b5a7e', '#5a7d9c', '#8aaabf']);
const PCK_STEEL = arRamp(['#03050a', '#070b13', '#0c121e', '#131c2c', '#1d2b40', '#2d425c', '#48647f', '#7898b0', '#bcd6e4', '#f0fbff']);          // (what it's made of: near black, and only the tips of it steel)
// (and what a black bird's feathers do when the light's behind them: green, copper and violet, as dark as the steel. Never blue: blue is an eye that's about to hit)
const PCK_GREEN = arRamp(['#02070a', '#051012', '#08191b', '#0a2726', '#0f3a35', '#185648', '#2b8062', '#58b086', '#a9e4b9', '#ecffee']), PCK_COPPER = arRamp(['#060406', '#0e090a', '#190f0f', '#291613', '#412516', '#653c1b', '#97662a', '#cc994a', '#f2cf85', '#fff4cf']), PCK_VIOLET = arRamp(['#05040c', '#0b0816', '#140f26', '#1f1738', '#302352', '#493472', '#6f529c', '#9c80c8', '#d3c0ec', '#f7f0ff']);
const PCK_GRAY = arRamp(['#07090e', '#12161e', '#1f262f', '#323c48', '#4c5967', '#73818d', '#a4b1ba']), PCK_BLUE = arRamp(['#03103a', '#0a2c86', '#1158dc', '#2f97ff', '#8bdaff', '#eafcff']);
const PCK_FAN = (() => {
  const C = PCKF.c, M = PCKF.mid, R = [56, 90, 126, 164, 202, 240, 278, 316, 354, 392, 430], L = [], X = [];
  R.forEach((r0, k) => { const n = Math.ceil(180 / ((k < 2 ? 30 + 3 * k : 36) / r0 * 180 / Math.PI)), w = 180 / n; for (let i = 0; i < n + 1; i++) {
    const th = -90 + w * (i + (k % 2 ? 0.5 : 0)) + (hash2(k, i, 71) - 0.5) * w * 0.16; if (th < -88 || th > 88) continue; const r = r0 * (1 + (hash2(k, i, 72) - 0.5) * 0.05), a = th * Math.PI / 180, x = C[0] + r * Math.sin(a), y = C[1] - r * Math.cos(a), e = { k, x, y, th, r, w: 7.6 + r * 0.0115 }; if (Math.hypot((x - M[0]) * 0.9, (y - M[1]) * 1.1) < 42) continue; (x < -6 || x > 646 || y < -4 ? X : L).push(e); } });
  L.sort((a, b) => b.y - a.y); X.push(...L.splice(100)); L.sort((a, b) => a.th - b.th); L.forEach((e, i) => { e.id = i; e.p = Math.floor(i / 10); }); const edge = Array.from({ length: 9 }, (_, p) => (L[p * 10 + 9].th + L[p * 10 + 10].th) / 2); for (const e of X) e.p = edge.filter(q => q < e.th).length;
  return { L, X: X.filter(e => e.x > -40 && e.x < 680 && e.y > -46), edge, mid: { id: 100, x: M[0], y: M[1], th: 0, r: C[1] - M[1], w: 22, p: -1, k: 2 } };
})(), pckFanAt = id => (id === 100 ? PCK_FAN.mid : PCK_FAN.L[id]), pckFanRow = e => (e.r < 145 ? 0 : e.r < 260 ? 1 : 2);
// ---------------------------------------------------------------- the eye
// x, y the middle · w half as wide · a turned by (radians) · o.k 'shut' gray, 'lit' blue, 'dead' put out for good · o.open 0..1 how far the lids are apart (lit: 1) · o.slit 0 thin .. 1 wide · o.lx o.ly where it's looking, -1..1 in its own frame · o.dim steps darker · o.bare no scales round it · o.fl 0..1 it's about to go off
function pckEyeAt(put, x, y, w, a, o = {}) {
  const h = w * 0.6, F = o.bare ? 1.5 : Math.min(9, 1.6 + w * 0.36), R = Math.ceil(w * 1.12 + F + 1), ca = Math.cos(a), sa = Math.sin(a), sd = (o.seed || 0) * 7 + 3, lit = o.k === 'lit', dead = o.k === 'dead', op = o.open ?? (lit ? 1 : 0), slit = o.slit ?? 0.6, lx = o.lx || 0, ly = o.ly || 0, dim = o.dim || 0, S = PCK_STEEL, G = PCK_GRAY, B = PCK_BLUE, nT = Math.max(8, Math.round(w * 4.1 / 4.4)), fl = o.fl || 0, X0 = Math.round(x), Y0 = Math.round(y);
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const X = X0 + i, Y = Y0 + j, dx = X - x, dy = Y - y, U = (dx * ca + dy * sa) / w, V = (dy * ca - dx * sa) / h, aV = Math.abs(V), s = (aV + Math.sqrt(aV * aV + 4 * U * U)) / 2, d = (s - 1) * w * 0.66, by = bayer(X & 7, Y & 7);
    if (s >= 1) {          // the scales round it, each pointed, and lit where it faces up and to the left. The ones over it are longer: a brow
      if (d > F) continue; const f = Math.atan2(V, U * 0.8) / (2 * Math.PI) + 0.5, q = f * nT, c = Math.floor(q), z = q - c, r = hash2(((c % nT) + nT) % nT, 5, sd), up = V < 0 ? 1 : 0.72, T = F * up * (0.5 + 0.5 * r) * (1 - 0.72 * Math.pow(Math.abs(2 * z - 1), 1.4)); if (d > T || (r < 0.07 && w > 6)) continue;
      const l = clamp((-dx * 0.62 - dy * 0.78) / (Math.hypot(dx, dy) || 1), -1, 1), tip = d > T - 1.3 ? 1.5 : 0, seam = z < 0.13 || z > 0.9 ? -1.4 : 0; let v = 2.3 + 1.5 * l + tip * (0.6 + 0.6 * l) + seam + (r - 0.5) - dim - (dead ? 0.8 : 0); if (lit && d < 1.6) { put(X, Y, B[clamp(Math.round(1.2 + 0.8 * op + by * 0.8), 0, 3)]); continue; } put(X, Y, S[clamp(Math.floor(v + by), 0, 9)]); continue;
    }
    const in_ = -d;          // (px in from the edge)
    if (in_ < (w > 9 ? 1.5 : 0.8) && !dead) { put(X, Y, lit ? B[in_ < 0.8 && w > 9 ? 3 : 4] : in_ < 0.8 || w < 8 ? S[Math.abs(U) > 0.86 ? 5 : 0] : S[clamp(Math.floor(3.4 - 2.3 * V - 1.1 * U + by - dim), 0, 7)]); continue; }          // the ring
    if (dead) { const m = U * 1.9 + 3.3, zz = (Math.abs(m - Math.floor(m) - 0.5) - 0.25) * 0.62, g = U * 0.92 + V * 0.6 + zz, wd = (w > 9 ? 1.2 : 0.8) / h, cr = Math.abs(g) < wd, ed = w > 7 && g >= wd && g < wd * 2.3; put(X, Y, cr ? G[clamp(5 - Math.floor(3.2 * Math.abs(V)), 1, 5)] : ed ? S[0] : in_ < 1.3 ? G[hash2(X >> 1, Y >> 1, sd) > 0.4 ? 1 : 0] : S[hash2(X, Y, sd) > 0.9 ? 2 : 1]); continue; }
    const lens = 1 - U * U, c0 = (w < 9 ? 0.26 : 0.42) * lens, lid = V > c0 - (c0 + lens * 0.94) * op && V < c0 + (lens * 0.94 - c0) * op;          // (it opens from the seam between its lids, low down)
    if (!lid) {
      const sm = (V - c0) * h; let v; if (op < 0.3 && Math.abs(sm) < 0.62) v = 0; else if (sm > 0) v = 4.6 - 1.6 * Math.abs(U + 0.2) - Math.max(0, sm - 1) * 1.1; else { const f = clamp((V + lens) / (c0 + lens), 0, 1); v = 5.2 - 2.9 * f - 1.7 * U * U - 0.8 * U; if (w > 9 && Math.abs(f - 0.34) * h < 0.6) v -= 1.4; if (op < 0.3 && sm > -1.7) v -= 0.8; }
      put(X, Y, G[clamp(Math.floor(v + by * 0.9 - dim * 0.7), 0, 6)]); continue;
    }
    if (!lit) { const px = U - lx * 0.34, py = V - ly * 0.3, wide = (w < 9 ? 0.15 : 0.11) * Math.sqrt(Math.max(0, 1 - py * py * 0.9)), rr = Math.hypot(px * 1.25, py * 0.8), st = arN(Math.atan2(py, px) * 5, rr * 2, 9) - 0.5; put(X, Y, Math.abs(px) < wide ? G[0] : G[clamp(Math.floor(4.9 - 2.2 * rr + 1.2 * st * (w > 9 ? 1 : 0.4) - (V < -0.45 * lens ? 1.3 : 0) + by * 0.8), 1, 6)]); continue; }          // (gray and awake: it looks, and that's all)
    const px = U - lx * 0.34, py = V - ly * 0.3, wide = lerp(0.055, 0.25, slit) * Math.sqrt(Math.max(0, 1 - py * py * 0.9)), ed = Math.abs(px) - wide, rr = Math.hypot(px * 1.25, py * 0.8), st = arN(Math.atan2(py, px) * 5, rr * 2, 9) - 0.5; let v = 3.9 - 2.4 * rr + 1.3 * st * (w > 9 ? 1 : 0.4) + 1.2 * (1 - slit) + 1.6 * fl - (V < -0.45 * lens ? 1.1 : 0);
    if (ed < 0) { put(X, Y, fl > 0.75 && ed < -0.02 ? B[5] : B[0]); continue; } if (ed < 0.09) v += 0.9; put(X, Y, B[clamp(Math.floor(v + by * 0.8), 1, 5)]);
  }
  if (lit && w > 7) { put(Math.round(x + (lx * 0.34 - 0.3) * w * ca), Math.round(y - h * 0.34), B[5]); }
}
{
  const [CX, CY] = PCKF.c, HZ = PCKF.hz, W = AW + 16, H = AH + 8 - HZ, P = PCK_STEEL;
  // ================================================================ the sky, and the glass
  // how light the floor is at (x, y) with the lamp's light l on it, 0 .. 1
  const LX = PCKF.lamp[0], LY = PCKF.lamp[1], WATER = arRamp(['#03070d', '#050b13', '#08121d', '#0c1b2a', '#132839', '#1d3a4c', '#2c5064', '#446d80', '#6d95a2', '#a9c6ca', '#e4f0ea']), LAMP = arRamp(['#050c12', '#09161d', '#0f232a', '#183439', '#264a4a', '#3d6459', '#61836a', '#92a883', '#c6cfa2', '#ebe9c4', '#fcfbe2']);
  // the lighthouse, standing on the bottom and leaning: how light it is at (x, y), or null
  function tower(x, y) {
    const q = y - LY, cx = LX + 0.085 * q, d = x - cx; if (q < -24) return null;
    if (q < -11) { const w = 9.5 * Math.sqrt(clamp(1 - Math.pow((-11 - q) / 11.5, 2), 0, 1)); return Math.abs(d) < w ? [0.5 - 0.13 * d - 0.1 * (q + 11), 1] : Math.abs(d) < 1 && q > -24 ? [1, 1] : null; }          // (the cap)
    if (q < 7) { if (Math.abs(d) > 9.4) return null; const bar = Math.abs(((d + 9.4) % 6.2) - 3.1) > 2.4 || q < -9.6; return [bar ? 0.2 : 1.9 - 0.13 * Math.abs(d), bar ? 1 : 2]; }          // (the glass of the lamp room)
    if (q < 12) return Math.abs(d) < 15.5 ? [q < 8.5 ? 2 - 0.05 * d : 0.3, 1] : null; if (q < 15) return Math.abs(d) < 12 ? [0.4, 1] : null;          // (the gallery)
    const w = 10.4 + 0.115 * (q - 15); if (Math.abs(d) > w) return null; const nx = d / w, band = Math.floor((q - 15 + 2.4 * nx * nx) / 22) % 2, win = Math.abs(d + 2) < 1.7 && (q + 6) % 31 < 5; return [(win ? 0 : band ? 0.8 : 2.2) - 1.5 * nx - 0.9 * nx * nx + 1.1 * (arN2(x / 4, y / 7, 27) - 0.5), 1];
  }
  // the breaks in it: long and straight like in lake ice, bending once or twice, with short ones coming off them. [points on the glass (x at the front edge, how far off), how light]
  const CR = [], brk = (x, z, a, n, l, b, sd) => { const L = [[x, z]]; for (let k = 0; k < n; k++) { const H = q => hash2(k, q, sd); a += (H(1) - 0.5) * (H(2) > 0.7 ? 0.9 : 0.16); const st = l * (0.6 + 0.8 * H(3)); x += Math.cos(a) * st; z += Math.sin(a) * st * 0.0062; if (z < 0.6 || z > 14) break; L.push([x, z]); if (b > 0 && H(4) > 0.45) brk(x, z, a + (H(5) > 0.5 ? 1 : -1) * (0.5 + 0.7 * H(6)), 2 + Math.round(3 * H(7)), l * 0.5, b - 1, sd * 7 + k); } CR.push([L, b]); };
  for (let i = 0; i < 9; i++) { const h = k => hash2(i, k, 41); brk(-420 + 1480 * h(1), 0.62 + 2.2 * h(2), (h(3) - 0.5) * 1.1 + (h(4) > 0.5 ? 3.14 : 0), 9, 62, 1, 90 + i); }
  const onGlass = (x, z) => [320 + (x - 320) / z, HZ + 162 / z];
  function ground(l) {
    const c = arPaint(W, H, 8, 0), V = new Float32Array(W * H), K = new Uint8Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = i - 8, y = j + HZ, d = j + 1.5, z = 116 / d, gx = (x - 320) * z / 60, k = j * W + i, far = Math.exp(-j / 9), n = arN2(gx * 0.9 + 40, z * 5, 21) - 0.5, m = arN2(x / 66 + 9, y / 21, 22) - 0.5, dl = Math.hypot((x - LX) / 210, (y - LY) / 92);
      const e = 0.62 + 0.38 * Math.sin(Math.PI * clamp((x + 60) / 760, 0, 1)); let v = 1.2 + e * (3.3 * Math.exp(-j / 16) + 2.7 * Math.exp(-j / 66)) + 1.2 * m + 0.9 * n * Math.min(1, j / 12) + l * (2.4 * Math.exp(-dl * dl * 1.1) + 1.1 + 1.3 * m); void far;          // (far away it shows the sky, and near you, you look down through it)
      const t = j > 20 ? tower(x, y) : null; if (t) { const fd = clamp(1 - (y - LY) / 118, 0.1, 1); v = lerp(v, 2.3 + (1.35 + 0.9 * l) * t[0] * (0.75 + 0.25 * fd), 0.34 + 0.6 * fd); K[k] = t[1]; }
      V[k] = v;
    }
    // flat streaks of what little light there is, long far off and short near you
    for (let i = 0; i < 260; i++) { const h = k => hash2(i, k, 23), y = Math.round(H * Math.pow(h(1), 1.7)), x = -8 + W * h(2), len = (8 + 70 * h(3) * h(3)) * (1 - 0.55 * y / H), b = 0.5 + 1.2 * h(4) * h(4) + (y < 14 ? 0.8 : 0); for (let q = -Math.round(len); q <= len; q++) { const X = Math.round(x + q) + 8; if (X >= 0 && X < W) V[y * W + X] += b * Math.pow(1 - Math.abs(q / len), 0.8); } }
    // the bubbles that never got out, in strings under the glass, flat as coins
    for (let i = 0; i < 34; i++) { const h = k => hash2(i, k, 24), y0 = 24 + (H - 30) * h(1), x0 = W * h(2), n = 3 + Math.round(6 * h(3)); for (let q = 0; q < n; q++) { const r = (0.8 + 3.4 * hash2(i, q, 25)) * (0.4 + y0 / H), X0 = x0 + (hash2(i, q, 26) - 0.5) * 26, Y0 = y0 + (hash2(i, q, 28) - 0.5) * 9; for (let b = -Math.ceil(r * 0.45); b <= r * 0.45; b++) for (let a = -Math.ceil(r); a <= r; a++) { const e = Math.hypot(a / r, b / (r * 0.45 + 0.3)); if (e > 1) continue; const X = Math.round(X0 + a), Y = Math.round(Y0 + b); if (X < 0 || Y < 0 || X >= W || Y >= H) continue; V[Y * W + X] += e > 0.62 ? (b < 0 ? 1.5 : 0.6) + 1.2 * l : 0.35; } } }
    for (const [L, q] of CR) for (let i = 1; i < L.length; i++) { const [ax, ay] = onGlass(...L[i - 1]), [bx, by] = onGlass(...L[i]), n = Math.ceil(Math.hypot(bx - ax, by - ay) * 1.2); for (let s = 0; s < n; s++) { const X = Math.round(lerp(ax, bx, s / n)) + 8, Yf = lerp(ay, by, s / n) - HZ, Y = Math.round(Yf); if (X < 0 || Y < 1 || X >= W || Y >= H - 5) continue; const b = (q ? 4.6 : 3.4) + 1.6 * l + 1.1 * (arN(X / 9, Y / 5, 42) - 0.5) - (Y < 9 ? 1 : 0), dp = q ? Math.round(1 + Y * 0.05) : 1; V[Y * W + X] = Math.max(V[Y * W + X], b); for (let k = 1; k <= dp; k++) { const j = (Y + k) * W + X; V[j] = Math.max(V[j], lerp(b - 1.4, 1.6 + l, k / (dp + 1)) - (hash2(X >> 1, k, 43) > 0.6 ? 0.7 : 0)); } } }          // (it goes down into the glass: a paler wall under the line)
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; c.P[k] = K[k] === 2 && l > 0 ? LAMP[clamp(Math.floor(5.2 + l * 1.6 + bayer(i, j)), 0, 10)] : arPick(l > 0 ? LAMP : WATER, V[k], i, j); }
    if (!l) for (let x = -8; x < AW + 8; x++) { const e = Math.sin(Math.PI * clamp((x + 8) / W, 0, 1)); for (let j = 0; j < 5; j++) if (bayer(x, j) < (0.8 - 0.17 * j) * e * (0.35 + arN(x / 9, j * 1.7, 30))) c.P[j * W + x + 8] = PK(j < 1 ? '#a8bccb' : j < 3 ? '#4f6a80' : '#22384c'); }          // (the line on the horizon, once more in the glass)
    return c.done();
  }
  function sky(S) {          // (S: anything with a put)
    // (the lines on the horizon light the air over them, and long thin clouds lie across that)
    for (let y = -8; y < HZ + 2; y++) for (let x = -8; x < AW + 8; x++) {
      const k = clamp(y / HZ, 0, 1), q = HZ - y, n = arN2(x / 150 + 3, y / 26, 33) - 0.5, e = 0.62 + 0.38 * Math.sin(Math.PI * clamp((x + 60) / 760, 0, 1)), cl = arN2(x / 96 + y / 60, y / 6.5, 34), bar = cl > 0.53 ? clamp((cl - 0.53) * 9, 0, 1) * clamp((q - 5) / 20, 0, 1) * clamp((112 - q) / 50, 0, 1) : 0, gl = 5.2 * Math.exp(-q / 34) + 1.7 * Math.exp(-q / 90);
      S.put(x, y, arPick(PCK_NIGHT, 0.6 + 0.9 * k + 0.8 * n + e * gl - bar * (0.5 + 0.42 * gl), x, y));
    }
    for (let i = 0; i < 210; i++) { const h = k => hash2(i, k, 35), x = Math.round(AW * h(1)), y = Math.round(176 * Math.pow(h(2), 1.15)), b = h(3); S.put(x, y, PK(b > 0.93 ? '#dcecf8' : b > 0.72 ? '#7f98b4' : '#3a4f6c')); if (y > 150) continue; if (b > 0.97) { for (const [u, w] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) S.put(x + u, y + w, PK('#4d6684')); } }
    arHorizon(S, -4, AW + 4, HZ - 2, 5, { soft: '#9fb8cc' });
  }
  // the same sky with next to no light on the horizon, for behind the fan: [the sky, the first strip of the floor under it]
  function dusk() {
    const c = arPaint(W, HZ + 10, 8, 8), dim = (v, k) => PK2(((v & 255) * k * 0.8) | 0, (((v >> 8) & 255) * k * 0.92) | 0, (((v >> 16) & 255) * k * 1.06) | 0); sky(c); for (let j = 0; j < c.h; j++) { const q = HZ - (j - 8), k = lerp(0.34, 0.86, smooth(clamp((q - 4) / 90, 0, 1))); for (let i = 0; i < W; i++) { const o = j * W + i; if (!c.P[o]) continue; if (q < 6 && (c.P[o] & 255) > 150) { const n = 0.55 + 0.75 * arN(i / 34, j, 37); c.P[o] = (j & 1) ? PK2(66 * n, 92 * n, 118 * n) : PK2(9, 14, 24); } else c.P[o] = dim(c.P[o], q < 5 ? 0.2 : k); } }
    const g = arPaint(W, 30, 8, 0), src = ground(0).getContext('2d').getImageData(0, 0, W, 30), D = new Uint32Array(src.data.buffer); for (let j = 0; j < 30; j++) for (let i = 0; i < W; i++) { const k = 0.3 + 0.7 * j / 30; if (bayer(i, j) < 1.25 - Math.max(0, j - 18) / 11) g.P[j * W + i] = dim(D[j * W + i], k); } return [c.done(), g.done()];
  }
  const PK2 = (r, g, b) => (255 << 24 | Math.min(255, b) << 16 | Math.min(255, g) << 8 | Math.min(255, r)) >>> 0;
  // water: black, and only the backs of the waves have any light on them. ph 0 .. 1 where it is in its round
  function sea(ph) {
    const c = arPaint(W, H, 8, 0), a = ph * 2 * Math.PI, ox = 0.55 * Math.cos(a), oy = 0.42 * Math.sin(a); for (let j = 0; j < H; j++) { const d = j + 1.5, z = 116 / d, w = Math.log(z) * 8.5, far = Math.exp(-j / 9), near = clamp(j / 60, 0, 1); for (let i = 0; i < W; i++) {
      const x = i - 8, gx = (x - 320) * z / 60, n = arN2(gx * 1.5 + w * 0.35 + ox, w * 1.05 + oy, 61), m = arN2(gx * 3.6 - w * 0.5 - ox * 1.6, w * 2.5 + 30 - oy * 1.4, 62), r = 1 - Math.abs(2 * n - 1), q = 1 - Math.abs(2 * m - 1), k = Math.pow(r, 5), f = n > 0.5 ? 1 : 0; let v = 1.0 + 1.1 * (n - 0.35) + 2.5 * k * (0.55 + 0.45 * near) + 1.0 * Math.pow(q, 6) + (f ? 0.5 : -0.35) + 1.3 * far - 0.5 * near; if (k > 0.72 && q > 0.45) v += 1.7; c.P[j * W + i] = arPick(WATER, v, i, j);
    } } return c.done();
  }
  // what's left of it to stand on. Thick, with a lit edge toward you
  function floe() {
    const c = arPaint(W, H, 8, 0), g = ground(0).getContext('2d').getImageData(0, 0, W, H), G = new Uint32Array(g.data.buffer), KEEP = [[222, 248, 30], [264, 289, 32], [220, 330, 38], [398, 236, 40], [240, 270, 20], [300, 292, 20], [186, 292, 16], [446, 239, 26], [496, 243, 40]], In = new Uint8Array(W * H), Ed = new Float32Array(W * H), at = (x, y) => { const z = 162 / Math.max(1.2, y - HZ); return [((x - 320) * z) / 104 * 0.62 / Math.pow(z, 0.62), Math.log(z) * 2.5]; };
    let sd = 64; const cell = (cx, cy) => [cx + 0.14 + 0.72 * hash2(cx, cy, sd), cy + 0.14 + 0.72 * hash2(cx, cy, sd + 1)], who = (u, w) => { let b = 1e9, b2 = 1e9, id = ''; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const X = Math.floor(u) + p, Y = Math.floor(w) + q, s = cell(X, Y), d = Math.hypot(s[0] - u, s[1] - w); if (d < b) { b2 = b; b = d; id = X + ',' + Y; } else if (d < b2) b2 = d; } return [b2 - b, id]; };
    { let best = -1, bs = 64; for (let k = 0; k < 40; k++) { sd = 64 + 20 * k; const m = Math.min(...[[222, 249], [264, 290], [220, 331], [392, 236], [404, 236], [496, 243]].map(q => who(...at(...q))[0])); if (m > best) { best = m; bs = sd; } } sd = bs; }
    const must = new Set(); for (const [x, y, r] of KEEP) for (let a = 0; a < 12; a++) for (const f of [0, 0.5, 1]) must.add(who(...at(x + r * f * Math.cos(a / 12 * 6.283), y + r * 0.3 * f * Math.sin(a / 12 * 6.283)))[1]);
    for (let j = 5; j < H; j++) for (let i = 0; i < W; i++) { const x = i - 8, y = j + HZ, [u, w] = at(x, y), [e, id] = who(u + 0.1 * (arN2(x / 9, y / 5, 66) - 0.5), w + 0.12 * (arN2(x / 7, y / 4, 67) - 0.5)), [a, b] = id.split(',').map(Number), on = must.has(id) || hash2(a, b, 68) > 0.56 + 0.2 * clamp((40 - j) / 40, 0, 1); if (on && e > 0.085) { In[j * W + i] = 1; Ed[j * W + i] = e - 0.085; } }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = j * W + i, T = Math.round(1.5 + j * 0.05); if (In[o]) { const e = Ed[o] * (6 + j * 0.42), up = j > 0 && !In[o - W], dn = j < H - 1 && !In[o + W]; if (dn) c.P[o] = arPick(WATER, 8.6 - 1.6 * Math.abs(arN2(i / 14, j, 69) - 0.5) * 2, i, j); else if (e < 1.6) c.P[o] = arPick(WATER, up ? 5.2 : 6.4, i, j); else { const v = G[o]; c.P[o] = e < 5 && bayer(i, j) > e / 6 ? arPick(WATER, 5, i, j) : v; } continue; } let d = 0; for (let k = 1; k <= T; k++) if (j - k >= 0 && In[o - k * W]) { d = k; break; } if (d) c.P[o] = d === T ? WATER[1] : arPick(WATER, lerp(5.6, 2.6, d / T) + (hash2(i >> 2, 3, 70) > 0.7 ? 1.2 : 0), i, j); else if (j - T - 1 >= 0 && In[o - (T + 1) * W] && hash2(i >> 1, j, 71) > 0.4) c.P[o] = WATER[6]; }
    return c.done();
  }
  // ================================================================ the fan
  // one feather: a thin cord of scales with a few thorns on it, and at the end of it a round plate of scales, row round row, with the eye in the middle
  function feather(c, e, o = {}) {
    const sd = 100 + Math.round(e.r * 3 + e.th * 7), h = (k, q = 0) => hash2(k, q, sd), a = e.th * Math.PI / 180, r0 = 18, bx = (o.cx ?? CX) + r0 * Math.sin(a), by = (o.cy ?? CY) - r0 * Math.cos(a), sg = Math.sign(e.th) || 1, sag = 0.05 * e.r * Math.sin(Math.abs(a)) + (h(1) - 0.5) * 7, mx = (bx + e.x) / 2 - Math.cos(a) * sag * sg, my = (by + e.y) / 2 - Math.sin(Math.abs(a)) * sag, n = Math.ceil(e.r * 1.4), at = u => { const v = 1 - u; return [v * v * bx + 2 * u * v * mx + u * u * e.x, v * v * by + 2 * u * v * my + u * u * e.y]; };
    const flat = Math.abs(e.th) > 45, dk = o.v || 0; let D = 0, th = 4 + 5 * h(2), pr = at(0), side = 1; for (let i = 1; i <= n; i++) {
      const u = i / n, [X, Y] = at(u), tx = X - pr[0], ty = Y - pr[1], d = Math.atan2(ty, tx); D += Math.hypot(tx, ty); pr = [X, Y]; const k = 5.4 - 1.7 * u + (Math.floor(D / 2) % 3 === 0 ? 1.3 : 0) + 1.2 * (h(3) - 0.5) + dk; const XX = Math.round(X), YY = Math.round(Y); c.put(XX + (flat ? 0 : 1), YY + (flat ? 1 : 0), P[1]); c.put(XX, YY, arPick(PCK_COPPER, k, XX, YY));
      if (D > th && u > 0.16) { th = D + 6 + 8 * h(i, 4); side = -side; const l = 3 + 5 * u + 3 * h(i, 5), a0 = d + side * 0.7; let x = X, y = Y, q = a0; for (let z = 0; z < l; z++) { x += Math.cos(q); y += Math.sin(q); q += side * 0.07; c.put(x, y, arPick(z > l - 2 ? PCK_COPPER : P, 1.9 + (z > l - 2 ? 2.4 : 0) - 0.5 * Math.sin(q) - 0.3 * Math.cos(q) + dk, Math.round(x), Math.round(y))); } }          // (a thorn)
    }
    const ux = Math.sin(a), uy = -Math.cos(a), nb = Math.round(clamp(e.r / 9, 5, 15)); for (let i = nb; i >= 1; i--) for (const q of [1, -1]) { const H = h(i, 20 + q), back = 5 + i * (e.w * 0.36) + 2 * H, sp = 0.95 + 0.25 * H - 0.02 * i, ln = (e.w * 1.5 + 5 * H) * (1 - 0.028 * i); let x = e.x - ux * back, y = e.y - uy * back, g = a - Math.PI / 2 + q * sp * 0.92; for (let z = 0; z < ln; z++) { x += Math.cos(g); y += Math.sin(g); g -= q * 0.034; const f = z / ln, X = Math.round(x), Y = Math.round(y), lt = -0.55 * Math.cos(g) - 0.7 * Math.sin(g); c.put(X, Y, arPick(f > 0.8 ? PCK_COPPER : i < nb * (0.45 + 0.3 * H) ? PCK_GREEN : PCK_VIOLET, 1.7 + 1.2 * lt + (f > 0.72 ? 1.7 : 0) + dk + 0.8 * (H - 0.5), X, Y)); if (f < 0.6) { const X2 = X + (Math.abs(Math.cos(g)) > 0.7 ? 0 : 1), Y2 = Y + (Math.abs(Math.cos(g)) > 0.7 ? 1 : 0); c.put(X2, Y2, P[0]); } } }
    plate(c, e.x, e.y, e.w, a, sd, dk); pckEyeAt(c.put, e.x, e.y, e.w, a * 0.5, { k: 'shut', seed: sd, dim: o.dim || 0, bare: true });
  }
  // two and a half rows of scales round the eye, the outer ones long and broken. Each is dark with a hard lit edge on the side toward the light
  function plate(c, x, y, w, a, sd, dk = 0) {
    const R0 = w * 0.74, R1 = w * 1.3, ROW = w > 15 ? 4 : 3, step = (R1 - R0) / ROW, R = Math.ceil(R1 * 1.5) + 2, ux = Math.sin(a), uy = -Math.cos(a);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const f = i * ux + j * uy, s = i * -uy + j * ux, sq = f < 0 ? 0.8 : 1, r = Math.hypot(s, f * sq), g = Math.atan2(s, f * sq); if (r < R0 * 0.5 || r > R1 * 1.42) continue; let hit = null; for (let k = 0; k <= ROW && !hit; k++) {          // (the row nearest the eye lies on top)
        const rk = R0 + step * k, N = Math.max(7, Math.round(rk * 6.28 / (w > 15 ? 6.4 : 5.2))), q = (g / 6.2832 + 1) * N + (k & 1 ? 0.5 : 0), m = Math.floor(q), z = (q - m) * 2 - 1, H = hash2(((m % N) + N) % N, k, sd), last = k === ROW, len = step * (last ? 0.7 + 1.5 * H * (f > 0 ? 1.15 : 0.7) : 1.15), tip = rk + len * (1 - 0.75 * Math.pow(Math.abs(z), last ? 1.1 : 1.9)); if (last && H < 0.16) continue; if (r <= tip) hit = { k, z, d: tip - r, H, g: g + a, last };
      } if (!hit) continue; const X = Math.round(x + i), Y = Math.round(y + j), nx = Math.sin(hit.g), ny = -Math.cos(hit.g), l = clamp(-0.6 * nx - 0.78 * ny, -1, 1), v = hit.d < 1.15 ? 3.5 + 2.3 * l + 0.9 * (hit.H - 0.5) - (Math.abs(hit.z) > 0.72 ? 1.3 : 0) : Math.abs(hit.z) > 0.8 ? 0.1 : 1.1 + 0.8 * l - 0.12 * hit.d + 0.6 * (hit.H - 0.5); c.put(X, Y, arPick(hit.k === 0 ? PCK_COPPER : hit.last ? (hit.H > 0.5 ? P : PCK_GREEN) : hit.k === 1 && hit.H < 0.35 ? PCK_COPPER : PCK_GREEN, v * 1.06 + 0.15 + dk - (hit.last ? 0.4 : 0), X, Y));
    }
  }
  function fan() {
    const out = Array.from({ length: 10 }, () => [null, null, null]), all = PCK_FAN.L.concat(PCK_FAN.X); for (let p = 0; p < 10; p++) for (let r = 0; r < 3; r++) {
      const E = all.filter(e => e.p === p && pckFanRow(e) === r).sort((a, b) => b.r - a.r); if (!E.length) continue; const c = arPaint(W, CY + 12, 8, 8); for (const e of E) { const q = Math.hypot((e.x - CX) / 58, (e.y - 178) / 62); feather(c, e, q < 1 ? { v: -1.7, dim: 3 } : { v: q < 1.5 ? -1 : 0.25 * (hash2(e.id || 0, e.k, 5) - 0.5), dim: q < 1.5 ? 1 : 0 }); } out[p][r] = trim(c);
    } return out;
  }
  // (cut down to what's on it)
  function trim(c) { let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let j = 0; j < c.h; j++) for (let i = 0; i < c.w; i++) if (c.P[j * c.w + i]) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } if (x1 < 0) return null; const w = x1 - x0 + 1, h = y1 - y0 + 1, d = arPaint(w, h); for (let j = 0; j < h; j++) d.P.set(c.P.subarray((j + y0) * c.w + x0, (j + y0) * c.w + x0 + w), j * w); return { c: d.done(), x: x0 - c.ox, y: y0 - c.oy }; }
  // where they all grow out of: rows of short scales, one over the other
  function root() {
    const c = arPaint(76, 50, 38, 40); for (let y = -11; y <= 7; y++) for (let x = -11; x <= 11; x++) if (Math.hypot(x, y) < 11) c.put(x, y, arPick(P, 0.7 + 0.9 * arN(x / 3, y / 2, 75), x, y)); for (let k = 3; k >= 0; k--) { const r = 11 + 6.4 * k, n = Math.round(5 + r * 0.42); for (let i = 0; i < n; i++) { const h = hash2(i, k, 74), a = (-96 + 192 * (i + (k & 1 ? 0.5 : 0)) / (n - 1)) * Math.PI / 180, ux = Math.sin(a), uy = -Math.cos(a), len = 8 + 6 * h, l = clamp(-0.6 * ux - 0.78 * uy, -1, 1); for (let z = 0; z <= len * 1.6; z++) { const f = z / (len * 1.6), hw = 3.4 * Math.sqrt(1 - f * f); for (let e = -hw; e <= hw; e += 0.6) { const X = Math.round(ux * (r - 5 + len * f) - uy * e), Y = Math.round(uy * (r - 5 + len * f) + ux * e); if (Y > 7) continue; c.put(X, Y, arPick(P, (f > 0.8 && Math.abs(e) > 0.8 ? 3.1 + 1.7 * l : 1.1 + 0.8 * l) - (Math.abs(e) > hw - 0.8 ? 0.9 : 0) + 0.7 * (h - 0.5), X, Y)); } } } } return { c: c.done(), x: CX - 38, y: CY - 40 };
  }
  function midOne() { const c = arPaint(90, 150, 45, 45), e = { x: 0, y: 0, th: 0, r: CY - PCKF.mid[1], w: PCK_FAN.mid.w, k: 2 }, m = { put: (x, y, q) => c.put(x, y, q) }; for (let y = 0; y < 104; y++) { m.put(0, y, P[y % 5 ? 4 : 6]); m.put(1, y, P[2]); m.put(-1, y, P[1]); m.put(2, y, P[0]); } plate(m, 0, 0, e.w, 0, 9); pckEyeAt(m.put, 0, 0, e.w, 0, { k: 'shut', seed: 9, bare: true }); return { c: c.done(), x: PCKF.mid[0] - 45, y: PCKF.mid[1] - 45 }; }
  globalThis.PCK_MAKE = { feather, plate, root, trim };          // (the same feathers for whoever calls it: js/fields-arena-called.js)
  FIELDS.arglass = {
    name: 'A Sea of Glass', sun: { x: 320, y: 196 }, sunCol: [190, 214, 236], amb: [1, 1, 1], lights: [],
    paint(ST) { const S = fieldCanvas(); sky(S); const g = ground(0), c = S.done(); c.getContext('2d').drawImage(g, 0, HZ + 8); ST.bg = c; ST.front = fieldCanvas().done(); this.parts = { lit: [ground(0.5), ground(1)], fan: fan(), mid: midOne(), root: root(), dusk: dusk(), sea: [0, 1, 2, 3, 4, 5].map(k => sea(k / 6)), floe: floe() }; },
  };
}
