'use strict';
// THE GIANT'S HANDS: the poses of their moves, how each finger finds the one it is after, effects, sounds, arrival and fall.
// (moves: hands-moves.js; bodies: hands.js)
//
// What is theirs alone: the steel trail five swords leave when a finger moves fast; a floor that breaks in one piece round wherever they touch it;
// embers shaken out from between the plates; and letters, written on the sky by a fingertip, that the ground obeys.

// ---------------------------------------------------------------- poses (places on the stage, with the one they are after standing at 232, 288)
hndPose('R', 'hdCreep', { m: [548, 166], rot: -2, f0: [352, 296, 98], f1: [318, 264, 102], f2: [350, 240, 98], f3: [392, 226, 96], t: [446, 322, 118], w: [640, 148], eye: 1.1 });
hndPose('R', 'hdOver', { m: [452, 142], rot: -4, f0: [306, 290, 98], f1: [290, 262, 100], f2: [320, 240, 96], f3: [352, 226, 94], t: [372, 318, 112], w: [560, 124], eye: 1.3, lit: 0.2 });
hndPose('R', 'hdOverUp', { m: [462, 112], rot: 4, f0: [314, 286, 98], f1: [294, 260, 100], f2: [324, 238, 96], f3: [356, 224, 94], t: [378, 316, 112], w: [566, 100], eye: 1.5, lit: 0.5 });
hndPose('R', 'hdBack', { m: [586, 150], rot: 5, f0: [392, 290, 98], t: [480, 318, 118], eye: 0.9 });
// Flick: it comes right up to them; the first finger hooks back behind the thumb
hndPose('R', 'hdFlA', { m: [446, 160], rot: 2, f0: [300, 262, 112], f1: [330, 250, 98], f2: [352, 238, 98], f3: [384, 228, 96], t: [318, 290, 152], w: [556, 142], eye: 1.2 });
hndPose('R', 'hdFlHook', { m: [440, 164], rot: 5, f0: [314, 258, 22], f1: [316, 178, 196], f2: [326, 148, 200], f3: [350, 126, 206], t: [290, 246, 190], w: [550, 144], eye: 1.4, lit: 0.45, fan: 0.4 });
hndPose('R', 'hdFlHold', { m: [452, 162], rot: 9, f0: [330, 258, 12], f1: [320, 170, 200], f2: [332, 138, 206], f3: [358, 116, 212], t: [300, 246, 192], w: [562, 142], eye: 1.5, lit: 0.9, fan: 0.6 });
hndPose('R', 'hdFlGo', { m: [438, 166], rot: 0, f0: [222, 254, 184], f1: [312, 176, 196], f2: [324, 144, 200], f3: [350, 122, 206], t: [302, 280, 170], w: [548, 146], eye: 1.5, lit: 1, fan: 0.4 });
hndPose('R', 'hdFlUp', { m: [446, 158], rot: 8, f0: [226, 148, 222], f1: [322, 186, 180], f2: [336, 160, 184], f3: [362, 142, 186], t: [320, 290, 160], w: [556, 140], eye: 1.1, lit: 0.4, fan: 0.6 });
// Hammer: thrown open, shut finger by finger, up out of sight, and down
hndPose('R', 'hdOpen', { m: [566, 136], rot: 44, fan: 1.1, f0: [372, 130, 150], f1: [352, 66, 166], f2: [392, 22, 176], f3: [452, 4, 190], t: [430, 250, 160], w: [640, 186], eye: 1.4, lit: 0.3 });
const HND_FIST = (x, y, o) => Object.assign({ m: [x, y], rot: 10, f0: [x - 52, y + 50, 14], f1: [x - 50, y + 34, 14], f2: [x - 40, y + 20, 14], f3: [x - 22, y + 14, 14], t: [x - 78, y + 62, 178], w: [x + 92, y - 46], eye: 1.5 }, o);
hndPose('R', 'hdFist', HND_FIST(556, 130, { lit: 0.5, w: [640, 120] })); hndPose('R', 'hdHigh', HND_FIST(330, -70, { lit: 0.7, w: [440, -110], rot: 18 })); hndPose('R', 'hdHighB', HND_FIST(318, -96, { lit: 1, w: [428, -140], rot: 22, ay: -150 }));
hndPose('R', 'hdDown', HND_FIST(296, 224, { lit: 1, w: [404, 150], rot: -2, ay: -170 })); hndPose('R', 'hdSink', HND_FIST(296, 232, { lit: 0.6, w: [408, 164], rot: -6, eye: 1.2, ay: -160 })); hndPose('R', 'hdLift', HND_FIST(392, 160, { lit: 0.2, w: [500, 110], rot: 6, eye: 1, ay: -80 }));
// The left hand: up to write, held, and a lift of the finger for each stone
hndPose('L', 'hlReady', { m: [396, 24], rot: -4, f0: [232, 96, 134], f1: [344, 112, 12], f2: [362, 122, 6], f3: [356, 92, 0], t: [280, 106, 144], w: [446, -26], lit: 0.5, eye: 1.2 });
hndPose('L', 'hlHold', { m: [404, 34], rot: -10, f0: [238, 130, 112], f1: [350, 124, 12], f2: [368, 134, 6], f3: [364, 102, 0], t: [290, 124, 130], w: [452, -20], lit: 0.8, eye: 1.5 });
hndPose('L', 'hlLift', { m: [402, 8], rot: 14, f0: [226, 40, 206], f1: [346, 92, 350], f2: [366, 104, 350], f3: [360, 74, 0], t: [290, 74, 170], w: [452, -42], lit: 1, eye: 1.6 });
hndPose('L', 'hlWipe', { m: [410, 30], rot: 8, fan: 0.7, f0: [260, 76, 172], f1: [262, 108, 158], f2: [286, 132, 146], f3: [372, 94, 0], t: [304, 60, 190], w: [458, -24], lit: 0.2, eye: 1 });

// ---------------------------------------------------------------- how a hand finds them
const hndHi = v => { const F = View.F, H = F && F.hnd, b = H && v && H.base[F.units.indexOf(v.u)]; return b == null ? 0 : Math.max(0, b - v.u.y); };          // (how far off the floor a fighter's place is)
const hndAim = (v, b, a) => { const V = View.of(b.tgt || a.target), o = b.key === 'dodge' && b.grade && b.grade !== 'miss'; return V && { x: V.u.x + (o ? 20 : 0), y: V.u.y }; };
// a pose moved over, whole, by (dx, dy)
const hndShift = (p, dx, dy, k = 1) => { for (const c of ['mx', 'x0', 'x1', 'x2', 'x3', 'xt']) p[c] += dx * k; p.wx += dx * k * 0.9; for (const c of ['my', 'y0', 'y1', 'y2', 'y3', 'yt']) p[c] += dy * k; p.wy += dy * k * 0.8; };
const hndK = (T, a, b) => clamp((T - a) / (b - a), 0, 1), hndOrd = a => { const s = Math.floor(a.t0 * 53), o = [0, 1, 2, 3], r = []; while (o.length) r.push(o.splice(Math.floor(hndHash(r.length, s, 9) * o.length), 1)[0]); return r; };
// Written Stone: how high the block has them, s seconds after it lands
const hndSlabUp = (s, H = 46) => (s < 0 ? 0 : s < 0.07 ? H * easeOut(s / 0.07) : s < 0.34 ? H + 5 * Math.sin((s - 0.07) / 0.27 * Math.PI) : Math.max(0, H * (1 - Math.pow((s - 0.34) / 0.15, 2))));          // (H: higher for one who is hanging in the air)
Object.assign(HND_LIVE, {
  hndDrum(v, p, T, a) {
    const O = hndOrd(a), B = a.blows, t0 = a.t0, E = B[B.length - 1].L, on = smooth(hndK(T, t0 + 0.5, t0 + 1.2)) * (1 - smooth(hndK(T, E + 0.4, E + 0.8)));
    // the order, shown: each finger picks itself up in turn and stays up
    O.forEach((f, k) => { const b = B[k], c = b && hndAim(v, b, a); const s = t0 + 0.55 + k * 0.16, up = smooth(hndK(T, s, s + 0.2)), gone = b ? b.L : E; if (T < gone) { p['y' + f] -= (34 + k * 5) * up; p['x' + f] -= 10 * up; p['c' + f] -= 10 * up; } if (!c) return;
      const X = c.x - v.u.x, Y = c.y - v.u.y, h = smooth(hndK(T, b.L - 0.44, b.L - 0.14)), d = Math.pow(hndK(T, b.L - 0.11, b.L), 2), r = smooth(hndK(T, b.L + 0.2, b.L + 0.48)), w = h * (1 - r); if (w <= 0) return; const hi = b.def.big ? 128 : 100;
      p['x' + f] = lerp(p['x' + f], X + lerp(16, 0, d), w); p['y' + f] = lerp(p['y' + f], Y - lerp(hi, 3, d), w); p['c' + f] = lerp(p['c' + f], lerp(104, 94, d), w); p.my += 12 * d * w; });
    let i = 0; while (i < B.length - 1 && T > B[i].L + 0.14) i++; const A = B[Math.max(0, i - 1)], c = hndAim(v, B[i], a), o = i ? hndAim(v, A, a) : c; if (c) { const k = i ? smooth(hndK(T, A.L + 0.14, B[i].L - 0.1)) : 1, x = lerp(o.x, c.x, k), dx = (x - 232) * 0.62, dy = (lerp(o.y, c.y, k) - 288) * 0.35; p.mx += dx * on; p.wx += dx * on * 0.8; p.my += dy * on; }
  },
  hndFlick(v, p, T, a) {
    const b = a.blows[0], c = hndAim(v, b, a), E = b.L; if (!c) return; const on = smooth(hndK(T, a.t0 + 0.35, a.t0 + 0.85)) * (1 - smooth(hndK(T, E + 0.65, E + 1.1))); hndShift(p, c.x - 232, c.y - 288, on);
    const s = hndK(T, a.t0 + 1.15, E - 0.05), w = T < E - 0.05 ? s * s : 0; if (w > 0) { const z = Math.sin(T * 92) * 2.2 * w; p.x0 += z; p.y0 += Math.cos(T * 77) * 1.6 * w; p.xt += z * 0.8; p.mx += z * 0.4; }          // (it shakes with how hard it is held)
  },
  hndHammer(v, p, T, a) {
    const b = a.blows[0], c = hndAim(v, b, a), E = b.L; if (!c) return; const on = smooth(hndK(T, a.t0 + 0.7, a.t0 + 1.2)) * (1 - smooth(hndK(T, E + 0.75, E + 1.2))); hndShift(p, c.x - 232, (c.y - 288) * (T > E - 0.2 ? 1 : 0.3), on);
    if (T > E) { const z = Math.exp(-(T - E) * 9); p.my += 5 * z * Math.cos((T - E) * 46); p.wy += 9 * z * Math.cos((T - E) * 40 - 0.6); }
  },
  hndStone(v, p, T, a, t) {
    for (const b of a.blows) { const tv = View.of(b.tgt || a.target), k = t - b.L; if (tv && k >= 0 && k < 0.49 && !(b.key === 'dodge' && b.grade && b.grade !== 'miss')) tv.lift = (tv.lift || 0) - Math.round(Math.max(0, hndSlabUp(k, 46 + hndHi(tv)) - hndHi(tv))); }          // (they go up with it)
    const s = a.t0 + 0.34, e = a.t0 + 1.6, w = smooth(hndK(T, s - 0.16, s)) * (1 - smooth(hndK(T, e, e + 0.16))); if (w <= 0) return; const q = hndSignAt(hndK(T, s, e)), X = HND_SIGN.x + q[0] - v.u.x, Y = HND_SIGN.y + q[1] - v.u.y;
    const dx = (X - p.x0) * w, dy = (Y - p.y0) * w; p.x0 += dx; p.y0 += dy; p.mx += dx * 0.45; p.my += dy * 0.4; p.wx += dx * 0.2; for (const c of ['x1', 'x2', 'x3', 'xt']) p[c] += dx * 0.5; for (const c of ['y1', 'y2', 'y3', 'yt']) p[c] += dy * 0.45; p.rot += dy * 0.12 * w;
  },
});

// ---------------------------------------------------------------- the letter: strokes from point to point (null: the finger lifts)
const HND_SIGN = { x: 214, y: 92, P: [[-30, -8], [-8, -34], [16, -10], [-12, 10], [20, 26], [-20, 34], [-34, 12], null, [-4, -44], [0, 46]] };
{ let s = 0; const Q = HND_SIGN.Q = []; HND_SIGN.P.forEach((b, i) => { const a = HND_SIGN.P[i - 1] || (b && HND_SIGN.P[i - 2]); if (!b || !i) return; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), up = !HND_SIGN.P[i - 1]; Q.push({ a, b, s0: s, l, up }); s += l * (up ? 0.6 : 1); }); HND_SIGN.L = s; }
function hndSignAt(k, G = HND_SIGN) { const s = k * G.L; let q = G.Q[0]; for (const z of G.Q) if (s >= z.s0) q = z; const u = clamp((s - q.s0) / (q.l * (q.up ? 0.6 : 1)), 0, 1), e = u * u * (3 - 2 * u); return [lerp(q.a[0], q.b[0], e), lerp(q.a[1], q.b[1], e) - (q.up ? 12 * Math.sin(Math.PI * u) : 0)]; }
const HNDF = ['#fff2c0', '#ffd880', '#ffae40', '#f07c24', '#d05a14', '#a83a0c', '#7a2408'], HNDS = ['#ffffff', '#e6ecf0', '#a3abb8', '#6a7184', '#434859'];
// e.k(t) how much of it is written; it burns on as it hangs, flares at each of e.hits, and falls to ash at e.T1
FX_KINDS.hndSign = (q, e, u, dt, t) => {
  const G = e.S || HND_SIGN, k = clamp(dt / e.w, 0, 1), S = k * G.L, out = clamp((t - e.T1) / 0.6, 0, 1); let fl = 0; for (const h of e.hits) if (t >= h) fl = Math.max(fl, Math.exp(-(t - h) * 7));
  // the sky it writes on is nearly white: each stroke scorches it dark first, so the sign can be read
  for (const [R, C] of [[7.5, '#3c1c48'], [5, '#1a0a22']]) G.Q.forEach((z, i) => { if (z.up) return; const f = clamp((S - z.s0) / z.l, 0, 1), n = Math.ceil(z.l * 0.8); q.fillStyle = C; for (let j = 0; j <= n * f; j++) { const g = j / n, hs = hash2(j, i, 6); if (hs < out * 1.4) continue; const r = (R + (hs - 0.5) * 3) * (0.55 + 0.45 * Math.sin(Math.PI * g)) * (1 - 0.5 * out) + 1.5 * fl, x = Math.round(e.x + lerp(z.a[0], z.b[0], g)), y = Math.round(e.y + lerp(z.a[1], z.b[1], g)); for (let Y = -Math.round(r); Y <= r; Y++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - Y * Y))); q.fillRect(x - w, y + Y, w * 2 + 1, 1); } } });
  G.Q.forEach((z, i) => { if (z.up) return; const f = clamp((S - z.s0) / z.l, 0, 1), n = Math.ceil(z.l * 1.3); for (let j = 0; j <= n * f; j++) { const g = j / n, age = clamp((S - z.s0 - z.l * g) / 60, 0, 1), x = e.x + lerp(z.a[0], z.b[0], g), y = e.y + lerp(z.a[1], z.b[1], g), b = Math.sin(Math.PI * g), wd = (1.2 + 2 * b * (0.6 + 0.4 * hash2(i, 1, 4))) * (1 + 0.5 * fl) * (1 - 0.6 * out), hs = hash2(j, i, 5); if (hs < out * 1.3) continue; const fy = out * 26 * hs * out, lick = Math.sin(t * 13 + j * 0.5 + i) * 0.9;
    for (let v = -wd - 1.4; v <= wd + 1.4; v += 0.8) { const m = Math.abs(v) / wd, c = m > 1 ? (hash2(j, Math.round(v * 3), Math.floor(t * 12)) < 0.5 ? 5 : -1) : Math.round(m * 2.6 + age * 1.1 - fl * 1.6 + out * 3); if (c < 0 && m > 1) continue; q.fillStyle = HNDF[clamp(c, 0, 6)]; q.fillRect(Math.round(x + v * 0.65), Math.round(y + v + lick + fy), 1, 1); }
    if (hash2(j, i, 8) < 0.14) { const r = (t * 0.9 + hash2(j, i, 9)) % 1; q.fillStyle = HNDF[2 + Math.floor(r * 4)]; q.fillRect(Math.round(x + Math.sin(t * 5 + j) * 2), Math.round(y - 4 - 16 * r), 1, 1); } } });
};
// steel and fire behind the points of a finger that moves fast: the way it has really come
FX_KINDS.hndTrail = (q, e, u, dt, t) => {
  const H = e.v.hndTips; if (!H || H.length < 3) return; const A = H.filter(h => h.t >= t - 0.13 && h.t >= e.t0 && h.t <= e.T1).map(h => h.f[e.i]); const f1 = clamp((e.t0 + e.life - t) / 0.12, 0, 1); for (let i = 1; i < A.length; i++) { const a = A[i - 1], b = A[i], d = Math.hypot(b.x - a.x, b.y - a.y); if (d < 3) continue; const g = i / A.length, n = Math.ceil(d), nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d;
    for (let j = 0; j < n; j++) { const s = j / n, x = lerp(a.x, b.x, s), y = lerp(a.y, b.y, s); for (const [o, w, C] of [[-7, 1.2, 1], [0, 2.4, 0], [7, 1.2, 1]]) { const ww = w * g * f1 * (e.big ? 1.5 : 1); for (let v = -ww; v <= ww; v += 0.9) { const c = Math.abs(v) / (ww || 1); q.fillStyle = C ? HNDS[c > 0.5 ? 3 : 2] : c > 0.6 ? HNDF[3] : c > 0.3 ? HNDF[1] : HNDS[0]; q.fillRect(Math.round(x + nx * (o + v)), Math.round(y + ny * (o + v)), 1, 1); } } } }
};
// the floor, broken in one piece: cracks out from where it was hit, plates of it lifted at the rim, fire down in the breaks
FX_KINDS.hndBreak = (q, e, u, dt, t) => {
  const g = easeOut(clamp(dt / 0.1, 0, 1)), die = clamp((dt - e.life + 0.6) / 0.6, 0, 1), n = e.n || 9, heat = Math.exp(-dt * 1.6); for (let i = 0; i < n; i++) {
    const a = (i + 0.6 * hash2(i, 1, e.seed)) / n * TAU, L = e.r * (0.6 + 0.6 * hash2(i, 2, e.seed)) * g; let x = e.x, y = e.y, an = a; const m = 7; for (let s = 0; s < m; s++) { const l = L / m, nx = x + Math.cos(an) * l, ny = y + Math.sin(an) * l * 0.36, w = Math.round(3 * (1 - s / m)) + 1; for (let j = 0; j <= l; j++) { const X = Math.round(lerp(x, nx, j / l)), Y = Math.round(lerp(y, ny, j / l)); if (hash2(X, Y, 3) < die) continue; q.fillStyle = '#0a0610'; q.fillRect(X - (w >> 1), Y, w, 1); q.fillStyle = '#6a5c80'; q.fillRect(X - (w >> 1), Y + 1, w, 1); if (heat > s / m * 0.9 + 0.12 && w > 1) { q.fillStyle = HNDF[clamp(Math.round(5 - heat * 4 + s * 0.4), 0, 6)]; q.fillRect(X, Y, 1, 1); } } x = nx; y = ny; an = a + (hash2(i, s + 3, e.seed) - 0.5) * 1.5; }
  }
  for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, r = e.r * 0.62, up = e.up * (0.5 + 0.8 * hash2(i, 4, e.seed)) * Math.min(1, dt / 0.07) * (1 - smooth(clamp((dt - 0.3) / 0.5, 0, 1)) * 0.75) * (1 - die), x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r * 0.36, w = 6 + 7 * hash2(i, 5, e.seed); if (up < 1) continue; for (let X = -w; X <= w; X++) { const h = up * (1 - Math.abs(X) / w * 0.55) + (X * Math.cos(a) > 0 ? 2 : 0); q.fillStyle = '#b09cc0'; q.fillRect(Math.round(x + X), Math.round(y - h), 1, 2); q.fillStyle = '#5c4c78'; q.fillRect(Math.round(x + X), Math.round(y - h + 2), 1, Math.max(0, Math.round(h - 2))); q.fillStyle = '#2a2040'; q.fillRect(Math.round(x + X), Math.round(y - 1), 1, 1); } }
};
// pieces of the floor, thrown
FX_KINDS.hndBits = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const z = j => hash2(i, j, e.seed), f = A1FX.fly(e.x + (z(7) - 0.5) * e.r, e.y, (z(1) - 0.5) * e.sp * 1.5, e.sp * (0.45 + 0.8 * z(2)), 420, dt, e.y + 5 * z(4)); if (f.landed && z(5) < u * 1.5 - 0.4) continue; const s = 1 + Math.round(2.4 * z(3) * z(3)) + (e.big ? 1 : 0); q.fillStyle = '#1c1430'; q.fillRect(Math.round(f.x) - s, Math.round(f.y) - s, s * 2 + 1, s * 2); q.fillStyle = z(6) < 0.2 ? HNDF[2] : '#8a78a0'; q.fillRect(Math.round(f.x) - s, Math.round(f.y) - s, s * 2 - 1, 1); q.fillStyle = '#4c3e68'; q.fillRect(Math.round(f.x) - s + 1, Math.round(f.y) - s + 1, s, Math.max(1, s)); } };
// embers shaken out from between the plates
FX_KINDS.hndEmbers = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const z = j => hash2(i, j, e.seed), k = dt / (e.life * (0.5 + 0.5 * z(5))); if (k > 1) continue; const x = e.x + (z(1) - 0.5) * e.w + (z(2) - 0.5) * e.sp * k + Math.sin(dt * 6 + i) * 3, y = e.y + (z(3) - 0.5) * e.h + (e.fall || 0) * k * k - (e.rise || 0) * k; q.fillStyle = HNDF[clamp(Math.floor(k * 5 + z(4) * 2), 0, 6)]; q.fillRect(Math.round(x), Math.round(y), k < 0.4 && z(6) < 0.4 ? 2 : 1, k < 0.6 ? 2 : 1); } };
// the fist's shadow, closing in under it
FX_KINDS.hndShade = (q, e, u, dt, t) => { const c = e.at(), k = smooth(clamp(dt / (e.L - e.t0), 0, 1)), o = t > e.L ? 1 - clamp((t - e.L) / 0.6, 0, 1) : 1, rx = lerp(26, 74, k), ry = rx * 0.3; if (!c) return; for (let y = -ry; y <= ry; y++) { const w = rx * Math.sqrt(1 - y * y / (ry * ry)); q.globalAlpha = (0.16 + 0.42 * k) * o; q.fillStyle = '#05020c'; q.fillRect(Math.round(c.x - w), Math.round(c.y + y), Math.round(w * 2), 1); const i2 = w * 0.66; q.fillRect(Math.round(c.x - i2), Math.round(c.y + y), Math.round(i2 * 2), 1); } q.globalAlpha = 1; };
// the air it pushes out along the floor: a low broken wall of dust, going out
FX_KINDS.hndWave = (q, e, u, dt) => {
  const R = e.r * easeOut(u), n = Math.ceil(R * 0.5) + 18, P = []; for (let i = 0; i < n; i++) { const a = (i + 0.7 * hash2(i, 5, e.seed)) / n * TAU, k = 1.04 - 0.34 * Math.pow(hash2(i, 3, e.seed), 1.6), gap = hndNoise(i / 3.5, e.seed, 4); if (gap < 0.3) continue; P.push([e.x + Math.cos(a) * R * k, e.y + Math.sin(a) * R * 0.32 * k, (2.5 + 10 * gap * hash2(i, 1, e.seed)) * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.2)), i]); }
  P.sort((a, b) => a[1] - b[1]); for (const [x, y, r, i] of P) { if (r < 1) continue; for (let Y = -r; Y <= r * 0.5; Y++) { const w = Math.sqrt(r * r - Y * Y) * (Y > 0 ? 1.2 : 1), f = Y / r; for (let X = -w; X <= w; X++) { const h = hash2(Math.round(X), Math.round(Y), i & 31); if (h < u * 1.7 - 0.75) continue; const v = -f * 0.8 - X / r * 0.5 + (h - 0.5) * 0.35; q.fillStyle = v > 0.95 ? '#bca8c4' : v > 0.4 ? '#8a769c' : v > -0.2 ? '#5e4d76' : '#3c2f54'; q.fillRect(Math.round(x + X), Math.round(y - r * 0.4 + Y), 1, 1); } } }
};
// Written Stone: a block of the floor with the letter's own line burning on its face; it shudders, jumps out from under them, hangs, and drops back
FX_KINDS.hndSlab = (q, e, u, dt, t) => {
  const T = t - e.L, warn = clamp((t - e.t0) / (e.L - e.t0), 0, 1), up = T < 0 ? 2.5 * Math.abs(Math.sin(t * 40)) * warn * warn : hndSlabUp(T, 46 + (e.more || 0)), o = clamp((T - 0.75) / 0.4, 0, 1); if (o >= 1) return; const W = 25, D = 8, x0 = Math.round(e.x), y0 = Math.round(e.y + 3 - up);
  for (let x = -W; x <= W; x++) { const f = Math.abs(x) / W, top = Math.round(D * (1 - Math.max(0, f - 0.62) / 0.38)), jag = Math.round(3 * hash2(x >> 2, 1, e.seed)), hb = Math.max(0, Math.round(up) - jag);
    for (let y = -top; y <= top; y++) { if (hash2(x, y, 6) < o) continue; const joint = (x + (y > 1 ? 9 : 0)) % 17 === 0 || y === 1; q.fillStyle = y === -top ? '#d8c4dc' : joint ? '#2c2244' : y < 1 ? '#75658e' : '#64557e'; q.fillRect(x0 + x, y0 + y, 1, 1); }
    if (hb > 0) for (let y = 0; y < hb; y++) { const g = y / Math.max(1, hb), cr = Math.floor(y / 9), j2 = (x + cr * 11 + 50) % 19 === 0 || y % 9 === 0; q.fillStyle = y === 0 ? '#9a88ae' : j2 ? '#150e26' : x < -W * 0.4 ? '#54466e' : x > W * 0.5 ? '#251b3a' : g > 0.75 ? '#2c2144' : '#3e3258'; q.fillRect(x0 + x, y0 + top + y + 1, 1, 1); } }
  const gl = Math.max(warn * (T < 0 ? 1 : 0), T >= 0 ? Math.exp(-T * 2.4) : 0); if (gl > 0.08) HND_SIGN.Q.forEach((z, i) => { if (z.up) return; for (let j = 0; j <= 12; j++) { const g = j / 12, x = lerp(z.a[0], z.b[0], g) * 0.5, y = lerp(z.a[1], z.b[1], g) * 0.15; if (hash2(i, j, 7) > gl * 1.3) continue; q.fillStyle = HNDF[clamp(Math.round(4 - gl * 4), 0, 6)]; q.fillRect(Math.round(x0 + x), Math.round(y0 + y), 2, 1); } });
};
for (const k of ['hndBreak', 'hndShade', 'hndSlab']) FX_FLOOR.add(k);

// ---------------------------------------------------------------- the moves, moment by moment
function hndFx(V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, light, at } = X; if (!av) return; const id = a.id, B = a.blows, C = [255, 140, 60], E = B.length ? B[B.length - 1].L : T0;
  const tip = i => { const G = av.hndG, f = G && (i === 4 ? G.T : G.F[i]), q = f && f[f.length - 1]; return q ? { x: u.x + q[0], y: u.y + q[1] } : { x: u.x - 100, y: u.y - 20 }; }, mid = () => ({ x: u.x + (av.hndG ? av.hndG.M[0] : 80), y: u.y + (av.hndG ? av.hndG.M[1] : -120) });
  const ground = (x, y, T, k) => { Fx.kind('hndBreak', { x, y, r: 24 + 26 * k, up: 4 + 9 * k, n: Math.round(6 + 3 * k), t0: T, life: 1.6 + 0.7 * k, seed: X.sd(Math.round(x)) }); Fx.kind('hndBits', { x, y, r: 16 * k, n: Math.round(8 + 10 * k), sp: 90 + 70 * k, big: k > 1.4, t0: T, life: 1.3, seed: X.sd(Math.round(y)) }); };
  const shed = (x, y, T, n, o) => Fx.kind('hndEmbers', Object.assign({ x, y, w: 70, h: 50, sp: 50, n, fall: 60, t0: T, life: 1.1, seed: X.sd(n) }, o));
  if (id === 'hndDrum') {
    const O = hndOrd(a); at('cr', T0 + 0.08, T => { play('hndCreak', T); shed(mid().x, mid().y, T, 14); });
    O.forEach((f, k) => at('lf' + k, T0 + 0.58 + k * 0.16, T => { play('hndLift', T, { i: k }); const p = tip(f); Fx.dust({ x: p.x, y: p.y, dir: 1, n: 3, t0: T }); }));
    B.forEach((b, k) => { const big = !!b.def.big; X.pre(k, 0.13, 's', (q, T) => { play('hndFall', T, { i: k, big }); Fx.kind('hndTrail', { v: av, i: O[k], t0: T, T1: b.L + 0.02, life: 0.3, big }); });
      X.hit(k, (q, x, y, o, v) => { const gx = v.u.x + (o ? 20 : 0), gy = v.u.y; play('hndStab', b.L, { i: k, big }); ground(gx, gy + 2, b.L, big ? 1.5 : 0.5); if (big) Fx.kind('hndWave', { x: gx, y: gy, r: 90, t0: b.L, life: 0.55, seed: 4 }); shake(b.L, big ? 5.4 : 2.6, big ? 0.34 : 0.14); light(gx, gy - 20, big ? 150 : 90, b.L, 0.28, 0.4, C); if (!o) Fx.sparks({ x, y, dx: -1, dy: -0.7, n: big ? 22 : 12, speed: big ? 230 : 170, t0: b.L, tones: HNDF }); }); });
  }
  if (id === 'hndFlick') {
    at('cr', T0 + 0.05, T => play('hndCreak', T)); at('go', T0 + 0.4, T => { play('hndDrag', T); for (let i = 0; i < 3; i++) { const p = tip(i + 1); Fx.dust({ x: p.x, y: p.y, dir: 1, n: 3, t0: T + i * 0.07 }); } }); at('hk', T0 + 1.12, T => { play('hndHook', T); const p = tip(0); Fx.sparks({ x: p.x, y: p.y, dx: 0, dy: -1, n: 8, speed: 90, t0: T, tones: HNDF }); });
    for (let i = 0; i < 7; i++) at('sk' + i, T0 + 1.24 + i * 0.08, T => { const p = tip(0); shed(p.x, p.y, T, 2 + i, { w: 16, h: 14, rise: 16 + i * 3, fall: 0, life: 0.6, seed: X.sd(i) }); if (i % 2) play('hndStrain', T, { k: 1 + i * 0.07 }); });
    X.pre(0, 0.06, 's', (b, T) => { play('hndFling', T); Fx.kind('hndTrail', { v: av, i: 0, t0: T, T1: b.L + 0.16, life: 0.42, big: true }); });
    X.hit(0, (b, x, y, o, v) => { play('hndCrack', b.L); shake(b.L, o ? 2.4 : 6, 0.3); light(x, y, 170, b.L, 0.4, 0.4, C); if (!o) { Fx.star({ x, y, t0: b.L, size: 17 }); Fx.sparks({ x, y, dx: -1, dy: -1.1, n: 30, speed: 290, t0: b.L, tones: HNDF }); Fx.kind('hndBits', { x: v.u.x, y: v.u.y + 2, r: 14, n: 12, sp: 130, t0: b.L, life: 1.1, seed: 5 }); for (let i = 0; i < 3; i++) Fx.dust({ x: v.u.x - 8 * i, y: v.u.y, dir: -1, n: 5, t0: b.L + i * 0.05 }); } });
  }
  if (id === 'hndHammer') {
    at('op', T0 + 0.05, T => { play('hndCreak', T); shed(mid().x, mid().y, T, 20); }); [0, 1, 2, 3].forEach(i => at('sh' + i, T0 + 0.4 + i * 0.07, T => play('hndShut', T, { i }))); at('up', T0 + 0.7, T => { play('hndRise', T); shed(mid().x, mid().y + 30, T, 34, { w: 110, fall: 130, life: 1.5 }); });
    const b = B[0], aim = () => b && hndAim(av, b, a); if (b && X.live(0)) { at('sd', T0 + 1.05, T => Fx.kind('hndShade', { at: aim, L: b.L, t0: T, life: b.L - T + 0.6 })); at('hm', b.L - 0.62, T => play('hndLoom', T)); for (let i = 0; i < 4; i++) at('gr' + i, b.L - 0.8 + i * 0.17, T => { const c = aim(); if (c) shed(c.x, 30, T, 5 + i, { w: 80, h: 10, sp: 10, fall: 260, life: 0.7, seed: i }); }); }
    X.pre(0, 0.2, 'f', (q, T) => play('hndFall', T, { big: true, i: 3 }));
    X.hit(0, (q, x, y, o, v) => { const gx = v.u.x + 4, gy = v.u.y + 2, L = b.L; play('hndHammer', L); shake(L, 9, 0.6); ground(gx, gy, L, 2.6); for (const [s, d] of [[150, 0], [230, 0.07]]) Fx.kind('hndWave', { x: gx, y: gy, r: s, t0: L + d, life: 0.7, seed: s }); light(gx, gy - 30, 300, L, 0.55, 0.5, C); shed(gx + 30, gy - 70, L, 46, { w: 130, h: 60, sp: 170, rise: 50, fall: 40, life: 1.4 }); if (!o) { Fx.star({ x, y, t0: L, size: 20 }); Fx.sparks({ x: gx, y: gy - 6, dx: 0, dy: -1, n: 36, speed: 300, t0: L, tones: HNDF }); }
      // (both ends of the floor jump, a moment after)
      for (const ex of [70, 560]) { Fx.kind('hndBits', { x: ex, y: gy + 10, r: 70, n: 10, sp: 110, t0: L + 0.12, life: 1.2, seed: ex & 63 }); Fx.dust({ x: ex, y: gy + 8, dir: ex < 300 ? 1 : -1, n: 8, t0: L + 0.12 }); } });
  }
  if (id === 'hndStone') {
    const s = T0 + 0.34, w = 1.26; at('wr', s, T => { play('hndWrite', T, { d: w }); Fx.kind('hndSign', { x: HND_SIGN.x, y: HND_SIGN.y, w, hits: B.map(b => b.L), T1: E + 0.35, t0: T, life: E + 0.95 - T }); }); for (let i = 0; i < 12; i++) at('wl' + i, s + i * 0.105, T => { const p = tip(0); light(p.x, p.y, 80, T, 0.2, 0.2, C); Fx.sparks({ x: p.x, y: p.y, dx: 0, dy: 0.5, n: 3, speed: 60, t0: T, tones: HNDF }); });
    B.forEach((b, k) => { const c = hndAim(av, b, a); X.pre(k, 0.46, 'g', (q, T, v) => { if (v) { Fx.kind('hndSlab', { x: v.u.x, y: v.u.y + hndHi(v), more: hndHi(v), L: b.L, t0: T, life: 1.7, seed: X.sd(k) }); play('hndGrind', T); Fx.dust({ x: v.u.x - 16, y: v.u.y + 4, dir: -1, n: 3, t0: T + 0.1 }); Fx.dust({ x: v.u.x + 16, y: v.u.y + 4, dir: 1, n: 3, t0: T + 0.18 }); } }); X.pre(k, 0.1, 'u', (q, T) => { play('hndLift', T, { i: k + 2 }); Fx.kind('hndTrail', { v: av, i: 0, t0: T, T1: b.L + 0.05, life: 0.34 }); light(HND_SIGN.x, HND_SIGN.y, 130, T, 0.36, 0.3, C); });
      X.hit(k, (q, x, y, o, v) => { play('hndSlabUp', b.L, { i: k }); shake(b.L, 3.6 + k * 0.5, 0.2); Fx.kind('hndBits', { x: v.u.x, y: v.u.y + 4, r: 44, n: 16, sp: 150, t0: b.L, life: 1.2, seed: X.sd(k + 7) }); light(v.u.x, v.u.y - 10, 110, b.L, 0.3, 0.35, C); if (!o) Fx.sparks({ x: v.u.x, y: v.u.y - 18, dx: 0, dy: -1.2, n: 14, speed: 190, t0: b.L, tones: HNDF }); (a.hndDn || (a.hndDn = {}))[k] = v.u; }); const w = a.hndDn && a.hndDn[k]; if (w) at('dn' + k, b.L + 0.49, T => { play('hndSlabDn', T); shake(T, 2.4, 0.16); for (const s of [-1, 1]) Fx.dust({ x: w.x + s * 24, y: w.y + 4, dir: s, n: 4, t0: T }); }); });
  }
}
ART.handR.actFx = hndFx; ART.handL.actFx = hndFx;

// ---------------------------------------------------------------- arriving, and letting go
// The right hand comes over the edge of the world one finger at a time, and pulls itself up. The left comes down out of the sky.
hndPose('R', 'arOff', { m: [800, 190], w: [900, 170], f0: [660, 300, 120], f1: [650, 270, 120], f2: [664, 246, 120], f3: [680, 232, 120], t: [760, 330, 120], eye: 0 }); hndPose('R', 'arReach', { m: [690, 120], w: [800, 130], rot: 14, fan: 0.8, f0: [520, 190, 130], f1: [490, 120, 130], f2: [520, 96, 130], f3: [560, 90, 130], t: [640, 250, 130], eye: 0 });
hndPose('R', 'arDig', { m: [650, 214], w: [760, 220], rot: -8, f0: [482, 302, 104], f1: [452, 268, 106], f2: [486, 242, 104], f3: [528, 228, 102], t: [590, 330, 118], eye: 0 }); hndPose('R', 'arHaul', { m: [588, 190], w: [676, 176], rot: -6, f0: [420, 300, 104], f1: [384, 268, 106], f2: [420, 242, 102], f3: [462, 228, 100], t: [508, 326, 118], eye: 0.2 }); hndPose('R', 'arRoar', { m: [576, 140], w: [654, 136], rot: 5, f0: [392, 294, 100], f1: [352, 262, 104], f2: [388, 236, 100], f3: [432, 222, 98], t: [478, 320, 118], eye: 1.8, lit: 1 });
hndPose('L', 'arOff', { m: [470, -150], w: [520, -220], f0: [400, -60, 110], f1: [420, -50, 90], f2: [440, -50, 90], f3: [452, -80, 90], t: [420, -70, 110], eye: 0 }); hndPose('L', 'arDown', { m: [430, 30], w: [476, -26], rot: -8, fan: 0.6, f0: [310, 128, 110], f1: [336, 140, 104], f2: [366, 144, 98], f3: [396, 106, 90], t: [340, 120, 120], eye: 0 });
ARRIVE.handR = { len: 3.2, cam: { z: 0.68, dx: -140, dy: -112 }, keys: [[0, 'arOff', 0], [0.5, 'arReach', 0.5, 'out'], [0.78, 'arDig', 0.22, 'in'], [1.15, 'arDig', 0], [1.95, 'arHaul', 0.7], [2.25, 'arHaul', 0], [2.6, 'arRoar', 0.3, 'out'], [2.85, 'arRoar', 0], [3.2, 'idle', 0.35]], at: () => ({ dx: 0, dy: 0 }),
  cues: [[0.2, () => Sfx.play('hndCreak')]].concat([0, 1, 2, 3].map(i => [0.78 + i * 0.05, (V, v, t) => { const x = [482, 452, 486, 528][i], y = [302, 268, 242, 228][i]; Sfx.play('hndStab', 0, { i }); Fx.kind('hndBreak', { x, y, r: 26, up: 7, n: 7, t0: t, life: 1.6, seed: i + 2 }); Fx.kind('hndBits', { x, y, r: 12, n: 9, sp: 110, t0: t, life: 1, seed: i }); V.shake = { t0: t, amp: 3.4, dir: 0, len: 0.2 }; }]), [1.3, 1.6].map(s => [s, (V, v, t) => { Sfx.play('hndDrag'); for (let i = 0; i < 4; i++) Fx.dust({ x: 400 + 36 * i, y: 300 - 18 * i, dir: 1, n: 5, t0: t }); V.shake = { t0: t, amp: 1.6, dir: 0, len: 0.3 }; }]), [[2.4, (V, v, t) => { Sfx.play('hndWake'); V.shake = { t0: t, amp: 3, dir: 0, len: 0.5 }; V.lights.push({ x: 480, y: 190, r: 260, col: [255, 140, 60], a: 0.6, t0: t, life: 0.7 }); Fx.kind('hndEmbers', { x: 500, y: 190, w: 200, h: 90, sp: 120, n: 50, rise: 50, t0: t, life: 1.4, seed: 3 }); }]]) };
ARRIVE.handL = { len: 3.2, keys: [[0, 'arOff', 0], [1.5, 'arOff', 0], [2.1, 'arDown', 0.6, 'out'], [2.5, 'arDown', 0], [3.1, 'idle', 0.6]], at: () => ({ dx: 0, dy: 0 }), cues: [[1.6, () => Sfx.play('hndCreak')]] };
// The right hand's fall (plan 54, Let Go): hit, and then the fingers open one at a time until nothing is holding it
hndPose('R', 'flHit', { m: [590, 138], rot: 14, fan: 0.9, f0: [402, 264, 120], f1: [366, 222, 124], f2: [402, 198, 118], f3: [446, 190, 112], t: [494, 308, 124], eye: 1.8, lit: 1 }); hndPose('R', 'flHold', { m: [600, 216], w: [688, 214], rot: -8, f0: [412, 302, 112], f1: [372, 270, 116], f2: [408, 244, 112], f3: [452, 230, 108], t: [506, 328, 122], eye: 0.9, lit: 0.4 });
const HND_LG = [{ f3: [520, 216, 176] }, { f3: [520, 216, 176], f2: [480, 238, 178] }, { f3: [520, 216, 176], f2: [480, 238, 178], f1: [446, 268, 178] }].map(o => Object.assign({ m: [606, 224], w: [694, 226], rot: -8, f0: [418, 304, 112], f1: [380, 272, 116], f2: [416, 246, 112], t: [514, 330, 122], eye: 0.6, lit: 0.2 }, o)); HND_LG.forEach((o, i) => hndPose('R', 'flGo' + i, o));
hndPose('R', 'flSlip', { m: [660, 280], w: [760, 290], rot: -6, f0: [500, 322, 176], f1: [486, 290, 180], f2: [520, 262, 180], f3: [560, 240, 180], t: [570, 344, 160], eye: 0 }); hndPose('R', 'flGone', { m: [860, 470], w: [960, 500], rot: -20, f0: [700, 440, 200], f1: [690, 420, 200], f2: [710, 410, 200], f3: [740, 400, 200], t: [780, 480, 200], eye: 0 });
FALL.handR = { len: 4.2, lie: 0, keys: [[0.1, 'flHit', 0.1, 'out'], [0.4, 'flHit', 0], [0.8, 'flHold', 0.36], [1.2, 'flHold', 0], [1.36, 'flGo0', 0.14, 'out'], [1.8, 'flGo0', 0], [1.96, 'flGo1', 0.14, 'out'], [2.4, 'flGo1', 0], [2.56, 'flGo2', 0.14, 'out'], [3.1, 'flGo2', 0], [3.3, 'flSlip', 0.2], [4.1, 'flGone', 0.75, 'in'], [4.2, 'flGone', 0]],
  cues: [[0, () => Sfx.play('hndCrack')], [0.5, (V, v, t) => { Sfx.play('hndDrag'); V.shake = { t0: t, amp: 4, dir: 0, len: 0.5 }; }]].concat([1.24, 1.84, 2.44].map((s, i) => [s, (V, v, t) => { Sfx.play('hndLift', 0, { i: 2 - i }); const [x, y] = [[452, 230], [408, 244], [372, 270]][i]; Fx.dust({ x, y, dir: 1, n: 5, t0: t }); }]), [[3.12, (V, v, t) => { Sfx.play('hndDrag'); for (let i = 0; i < 12; i++) Fx.dust({ x: 420 + i * 16, y: 306, dir: -1, n: 3, t0: t + i * 0.05 }); Fx.kind('hndEmbers', { x: 540, y: 250, w: 160, h: 70, sp: 60, n: 50, rise: 90, t0: t, life: 2, seed: 8 }); }], [4, (V, v, t) => { Sfx.play('hndHammer', 0, { k: 0.4 }); V.shake = { t0: t, amp: 4, dir: 0, len: 0.8 }; }]]) };

// ---------------------------------------------------------------- sounds: a lot of old iron moving at once, and a great deal of weight
const hndIron = (S, t, n, d, g, f = 1) => { for (let i = 0; i < n; i++) { const z = t + d * i / n + 0.02 * Math.random(); S.tone(z, 0.12 + 0.1 * Math.random(), { type: 'triangle', f0: (380 + 900 * Math.random()) * f, f1: (340 + 700 * Math.random()) * f, gain: g * (0.5 + 0.5 * Math.random()), attack: 0.002 }); S.burst(z, { dur: 0.012, f: 1800 * f, q: 1.2, gain: g }); } };
Object.assign(SOUNDS, {
  hndCreak(S, t) { S.tone(t, 0.6, { type: 'sawtooth', f0: 62, f1: 44, gain: 0.07, attack: 0.15 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 420, f1: 240, q: 3, gain: 0.18, attack: 0.16 }); hndIron(S, t + 0.04, 9, 0.5, 0.03); },
  hndLift(S, t, o = {}) { const k = Math.pow(2, (o.i || 0) / 12 * 2); S.noise(t, 0.16, { filter: 'bandpass', f0: 500 * k, f1: 1100 * k, q: 1.4, gain: 0.12, attack: 0.08 }); hndIron(S, t, 3, 0.1, 0.035, k); },
  hndFall(S, t, o = {}) { const k = o.big ? 0.65 : 1; S.swish(t, { dur: o.big ? 0.26 : 0.17, f0: 300 * k, fp: 1500 * k, f1: 420 * k, q: 0.9, gain: o.big ? 0.32 : 0.22, peak: 0.8 }); },
  hndStab(S, t, o = {}) { const g = o.big ? 1.3 : 1, k = Math.pow(2, (o.i || 0) / 12); S.thump(t, { f0: 150 * k, f1: 36, dur: o.big ? 0.42 : 0.2, gain: 0.46 * g }); S.burst(t, { dur: 0.04, f: 1500, q: 1, gain: 0.26 * g }); S.ring(t, { f: 620 * k, dur: 0.5, gain: 0.05 * g, parts: [1, 2.76, 5.4] }); S.debris(t + 0.03, o.big ? 26 : 10, o.big ? 0.8 : 0.35, 500, 2200, 0.05 * g); },
  hndDrag(S, t) { S.noise(t, 0.5, { filter: 'lowpass', f0: 900, f1: 260, q: 0.8, gain: 0.3, attack: 0.1 }); S.thump(t + 0.05, { f0: 90, f1: 30, dur: 0.3, gain: 0.34 }); hndIron(S, t + 0.05, 8, 0.4, 0.03); },
  hndHook(S, t) { S.burst(t, { dur: 0.03, f: 1100, q: 1.2, gain: 0.3 }); S.ring(t, { f: 440, dur: 0.4, gain: 0.07, parts: [1, 2.7, 4.2] }); },
  hndStrain(S, t, o = {}) { const k = o.k || 1; S.tone(t, 0.16, { type: 'sawtooth', f0: 88 * k, f1: 104 * k, gain: 0.07, attack: 0.04 }); S.noise(t, 0.14, { filter: 'bandpass', f0: 700 * k, f1: 900 * k, q: 4, gain: 0.14, attack: 0.04 }); },
  hndFling(S, t) { S.swish(t, { dur: 0.2, f0: 500, fp: 3600, f1: 900, q: 0.9, gain: 0.36, peak: 0.35 }); },
  hndCrack(S, t) { S.burst(t, { dur: 0.03, f: 2400, q: 0.8, gain: 0.5 }); S.thump(t, { f0: 210, f1: 34, dur: 0.4, gain: 0.64 }); S.ring(t, { f: 760, dur: 0.9, gain: 0.08, parts: [1, 2.76, 5.4] }); S.debris(t + 0.05, 14, 0.6, 700, 2800, 0.05); },
  hndShut(S, t, o = {}) { const k = 1 - 0.1 * (o.i || 0); S.burst(t, { dur: 0.03, f: 900 * k, q: 0.9, gain: 0.26 }); S.thump(t, { f0: 130 * k, f1: 60, dur: 0.1, gain: 0.26 }); },
  hndRise(S, t) { S.noise(t, 0.7, { filter: 'lowpass', f0: 240, f1: 1100, gain: 0.3, attack: 0.3 }); hndIron(S, t, 12, 0.6, 0.025, 0.8); },
  hndLoom(S, t) { S.tone(t, 0.6, { type: 'sawtooth', f0: 34, f1: 58, gain: 0.16, attack: 0.4 }); S.noise(t, 0.6, { filter: 'bandpass', f0: 160, f1: 620, gain: 0.24, attack: 0.5 }); },
  hndHammer(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 120, f1: 18, dur: 1.1, gain: 0.9 * k }); S.burst(t, { dur: 0.08, f: 620, q: 0.6, gain: 0.5 * k }); S.noise(t, 0.9, { filter: 'lowpass', f0: 1800, f1: 120, q: 0.6, gain: 0.44 * k, attack: 0.003 }); S.debris(t + 0.06, 46, 1.4, 300, 1900, 0.08 * k); hndIron(S, t + 0.02, 14, 0.5, 0.04 * k, 0.7); },
  hndWrite(S, t, o = {}) { const d = o.d || 1.2; S.fire(t, { dur: d + 0.2, f0: 700, fp: 3200, f1: 800, gain: 0.14, attack: 0.05, hold: d * 0.8 }); for (let i = 0; i < 7; i++) S.tone(t + d * i / 7, 0.5, { type: 'sine', f0: [294, 349, 440, 392, 523, 440, 587][i], f1: [294, 349, 440, 392, 523, 440, 587][i], gain: 0.05, attack: 0.02 }); },
  hndGrind(S, t) { S.noise(t, 0.46, { filter: 'lowpass', f0: 240, f1: 700, q: 1, gain: 0.3, attack: 0.3 }); S.debris(t + 0.1, 10, 0.34, 400, 1600, 0.05); },
  hndSlabUp(S, t, o = {}) { const k = Math.pow(2, (o.i || 0) / 12 * 2); S.thump(t, { f0: 170 * k, f1: 40, dur: 0.3, gain: 0.56 }); S.burst(t, { dur: 0.05, f: 760, q: 0.7, gain: 0.36 }); S.debris(t + 0.02, 18, 0.5, 500, 2000, 0.07); S.tone(t, 0.5, { type: 'sine', f0: 440 * k, f1: 436 * k, gain: 0.05, attack: 0.004 }); },
  hndSlabDn(S, t) { S.thump(t, { f0: 90, f1: 30, dur: 0.24, gain: 0.4 }); S.noise(t, 0.2, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.24, attack: 0.003 }); },
  hndWake(S, t) { S.tone(t, 1.2, { type: 'sawtooth', f0: 46, f1: 38, gain: 0.2, attack: 0.08 }); S.noise(t, 1.2, { filter: 'bandpass', f0: 300, f1: 160, q: 1.4, gain: 0.34, attack: 0.08 }); S.fire(t, { dur: 1.3, f0: 260, fp: 1800, f1: 240, gain: 0.28, attack: 0.06, hold: 0.4 }); hndIron(S, t, 24, 0.9, 0.03); },
});
if (typeof NUM_STYLE !== 'undefined' && NUM_STYLE.pilgrim) { NUM_STYLE.handR = NUM_STYLE.pilgrim; NUM_STYLE.handL = NUM_STYLE.pilgrim; }
