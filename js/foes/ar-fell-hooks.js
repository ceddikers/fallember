'use strict';
// THE ONE WHO FELL, "Whoever Didn't Make It", in the rest of the game (docs/plan/88, 4.3): the line under each move's name, the shape that's left where a hit lands and what that sounds like, the plate that says
// which of your runs it is, the mark for the moves of its you know. Loads after ar-fell-up.js
//   fwnK…   the hit shapes. They're all made of its own fire (ar-fell.js), so they're one body with a wispy top like everything else about it: a cut that fire comes out of, two tongues of it out of the stones,
//           a spear of it, most of a hoop, a mark burnt into you, a wing, a sun coming up, an ember going through
const fwnHexOf = T => Array.from(T, v => typeof v === 'string' ? v : '#' + [v & 255, v >> 8 & 255, v >> 16 & 255].map(c => c.toString(16).padStart(2, '0')).join('')), FWN_RH = fwnHexOf(FWN_R), FWN_BH = fwnHexOf(FWN_B).slice(1);
const fwnKf = (u, a = 0.34, b = 0.98) => 1 - smooth(clamp((u - a) / (b - a), 0, 1));
if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // a: which way it went · w: how wide it opens · bow · fl: how high the fire out of it gets · late: it only opens then · jag · drip · streak · two · lean
  fwnKCut(q, e, u, dt, t) {
    const s = dt - (e.late || 0), R = e.R, a = e.a || 0, co = Math.cos(a) * e.dir, si = Math.sin(a), f = fwnKf(u); if (f <= 0) return; let nx = -si, ny = co; if (ny > 0) { nx = -nx; ny = -ny; } const B = (e.bow ?? 0.16) * R, g = easeOut(clamp(dt / 0.05, 0, 1)), o = s <= 0 ? 0.12 : easeOut(clamp(s / 0.1, 0, 1)) * f, W = (e.w ?? 0.12) * R;
    const at = (k, n = 0) => { const c = 2 * k - 1, b = B * (1 - c * c) + n; return [e.x + co * c * R + nx * b, e.y + si * c * R + ny * b]; }, body = k => Math.pow(Math.max(0, 4 * k * (1 - k)), 0.7);
    if (s > 0 && e.fl !== 0) { const H = (e.fl ?? 0.62) * R * easeOut(clamp(s / 0.13, 0, 1)), P = []; for (let k = 0.08; k <= Math.min(0.93, g); k += 0.06) { const [x, y] = at(k); P.push([x, y + 1, H * (0.3 + 0.7 * body(k)) * (0.75 + 0.5 * hash2(k * 50 | 0, 3, e.seed)), (0.5 + 0.42 * body(k)) * (0.35 + 0.65 * f)]); } if (P.length > 2) { fwnBox(P.map(p => [p[0], p[1] - H * 0.5]), H * 0.75 + 18); fwnCurtain(P, t, e.seed % 11, e.lean ?? -14 * co); fwnFire1(q, FWN_B, 0.3 + 0.3 * (1 - f)); } }
    if (e.streak && f > 0.2) { q.globalAlpha = 1; for (let i = 0; i < 5; i++) { const n = (i - 2) * 7.5 + 2, L = R * (1 + 0.5 * hash2(i, 1, e.seed)) * (1 - clamp(u * 1.9 - 0.1, 0, 1)), k0 = R * (0.35 * i % 1 - 0.55) + 90 * dt; for (let l = 0; l < L; l++) { const x = Math.round(e.x + co * (k0 - l) + nx * n), y = Math.round(e.y + si * (k0 - l) + ny * n); q.fillStyle = FWN_RH[l < 5 ? 5 : l < L * 0.4 ? 4 : 2]; q.fillRect(x, y, 1, i === 2 || i === 1 ? 2 : 1); } } }
    const cut = (T, off, tilt, s0) => { const n = Math.ceil(R * 2.6), oo = s0 <= 0 ? 0.12 : easeOut(clamp(s0 / 0.1, 0, 1)) * f, gg = easeOut(clamp((dt - (s - s0)) / 0.05, 0, 1)); for (let i = 0; i <= n; i++) { const k = i / n; if (k > gg) break; const jg = e.jag ? 0.45 + 1.1 * Math.abs(((k * 5.5) % 1) * 2 - 1) : 1, w = Math.max(0.5, W * body(k) * oo * jg), [x, y] = at(k, off + tilt * (k - 0.5)), m = Math.ceil(w * 2); if (f < 0.5 && Math.abs(2 * k - 1) > f * 2.1) continue; for (let j = 0; j <= m; j++) { const z = m ? j / m * 2 - 1 : 0, X = Math.round(x + nx * z * w), Y = Math.round(y + ny * z * w); q.fillStyle = T[w < 1 ? (f > 0.6 ? 6 : 4) : z > 0.72 ? 6 : z > 0.42 ? 5 : z < -0.74 ? 4 : z < -0.4 ? 2 : f > 0.75 && dt < 0.12 ? 3 : 1]; q.fillRect(X, Y, 1, 1); } } };
    q.globalAlpha = 1; if (e.two) cut(FWN_BH, -9, 16, s - 0.05); cut(FWN_RH, e.two ? 9 : 0, e.two ? -16 : 0, s);
    if (e.drip && s > 0.05) for (let i = 0; i < 6; i++) { const h = c => hash2(i, c, e.seed + 5), k = 0.16 + 0.68 * (i + h(1)) / 6, d = s - 0.05 - 0.1 * h(2); if (d < 0) continue; const [x, y] = at(k), Y = y + W * body(k) + 260 * d * d; if (Y > e.fy + 3 || f < 0.15) continue; const L = Math.min(9, 2 + 34 * d); q.fillStyle = FWN_RH[3]; q.fillRect(Math.round(x), Math.round(Y - L), 1, Math.round(L)); q.fillStyle = FWN_RH[5]; q.fillRect(Math.round(x) - 1, Math.round(Y) - 1, 3, 3); q.fillStyle = FWN_RH[6]; q.fillRect(Math.round(x), Math.round(Y) - 1, 1, 2); }
  },
  // out of the stones on both sides of somebody, and low all along between
  fwnKLick(q, e, u, dt, t) {
    const R = e.R, f = fwnKf(u, 0.3), g = easeOut(clamp(dt / 0.13, 0, 1)), y = e.y - 8 * (1 - f), k = 0.34 + 0.5 * f, d = e.dir; if (f <= 0) return; fwnFire0(e.x - R * 1.25 - 24, y - R * 1.95 * g - 20, R * 2.5 + 48, R * 1.95 * g + 36); const P = []; for (let i = 0; i <= 10; i++) { const c = i / 5 - 1; P.push([e.x + c * R, y + 3 * (1 - c * c), R * 0.42 * g * (0.55 + 0.45 * Math.abs(c)), k]); } fwnCurtain(P, t, e.seed % 9, 12 * d);
    fwnFlame(e.x - R * 0.7, y + 2, R * 0.2, R * (d < 0 ? 1.6 : 1.15) * g, 10 * d, t, 2, k); fwnFlame(e.x + R * 0.7, y + 2, R * 0.2, R * (d < 0 ? 1.15 : 1.6) * g, 10 * d, t, 5, k); if (e.big) { fwnFlame(e.x - R * 1.02, y + 3, R * 0.14, R * 0.8 * g, 6 * d, t, 7, k); fwnFlame(e.x + R * 1.02, y + 3, R * 0.14, R * 0.75 * g, 6 * d, t, 8, k); } fwnFire1(q, FWN_B, 0.3 + 0.24 * (1 - f));
  },
  // straight in at the front, and out behind them, with the fire blown back out of where it went in
  fwnKSpear(q, e, u, dt, t) {
    const R = e.R, d = e.dir, f = fwnKf(u, 0.3), g = easeOut(clamp(dt / 0.07, 0, 1)), x0 = e.x - d * R * 0.34, L = R * (0.5 + 1.75 * g), y = e.y - 1; if (f <= 0) return; fwnFire0(e.x - R * 2.3, y - R, R * 4.6, R * 2); const k = 0.3 + 0.66 * f, P = []; for (let i = 0; i <= 16; i++) { const c = i / 16; P.push([x0 + d * L * (1 - c), y + 1.6 * Math.sin(c * 9 + t * 30) * c]); } fwnHeat(P, R * 0.21, t, 3, k, 0.35);
    for (let j = 0; j < 6; j++) { const an = (j - 2.5) * 0.42, l = R * (0.95 - 0.1 * Math.abs(j - 2.5)) * easeOut(clamp(dt / 0.16, 0, 1)), Q = []; for (let i = 0; i <= 8; i++) { const c = i / 8; Q.push([x0 - d * Math.cos(an) * l * c * (1 - 0.25 * c), y + Math.sin(an) * l * c - 9 * c * c]); } fwnHeat(Q, R * 0.13, t, 5 + j, k * 0.92, 0.7); } fwnFire1(q, FWN_B, 0.28 + 0.26 * (1 - f));
    const n = Math.round(L * 0.86 * clamp(f * 1.6, 0, 1)); for (let i = 0; i < n; i++) { const c = i / n, w = 2.6 * (1 - c); for (let j = Math.floor(-w); j <= w; j++) { q.fillStyle = FWN_RH[Math.abs(j) < 1 ? 6 : Math.abs(j) < 2 ? 5 : 3]; q.fillRect(Math.round(x0 + d * i), Math.round(y + j), 1, 1); } }
  },
  // most of the way round them
  fwnKHoop(q, e, u, dt, t) {
    const R = e.R, d = e.dir, f = fwnKf(u, 0.32), g = easeOut(clamp(dt / 0.17, 0, 1)), y = e.y + 5; if (f <= 0) return; const P = [], T = [], a1 = 0.5 + 4.7 * g + 0.7 * dt, n = 46, len = 4.5 * g * (0.3 + 0.7 * f); for (let i = 0; i <= n; i++) { const an = a1 - len * i / n, X = e.x + d * Math.cos(an) * R, Y = y - Math.sin(an) * R * 0.36; P.push([X, Y]); T.push([X, Y, R * 0.36 * (1 - i / n) * (0.5 + 0.5 * Math.sin(an)), (0.42 + 0.44 * f) * (1 - 0.4 * i / n)]); }
    fwnBox(P.map(p => [p[0], p[1] - R * 0.15]), R * 0.36 + 14); fwnHeat(P, R * 0.13, t, 2, 0.36 + 0.6 * f, 0.6); fwnCurtain(T, t, 4, 0); fwnFire1(q, FWN_B, 0.29 + 0.25 * (1 - f)); q.fillStyle = FWN_RH[5]; for (let i = 0; i < n * 0.6 * f; i++) { const p = P[i], r = P[i + 1], m = Math.max(1, Math.ceil(Math.hypot(r[0] - p[0], r[1] - p[1]))); for (let j = 0; j < m; j++) q.fillRect(Math.round(lerp(p[0], r[0], j / m)), Math.round(lerp(p[1], r[1], j / m)), 1, i < 9 ? 2 : 1); }
  },
  // a flame, burnt into them. White-hot, then red, then black, and it falls to bits
  fwnKBrand(q, e, u, dt, t) {
    const z = 1 + 0.4 * (1 - easeOut(clamp(dt / 0.07, 0, 1))), R = e.R * z, f = fwnKf(u, 0.45), hot = 1 - clamp((dt - 0.1) / 0.5, 0, 1), sd = e.seed; if (f <= 0) return;
    // (its outline as one closed curve: broad at the bottom, a tip that bends over, a smaller tongue at the side; and the same again inside, small)
    const L = [[[0.02, 0.98], [0.52, 0.8], [0.74, 0.3], [0.6, -0.12], [0.5, -0.42], [0.3, -0.16], [0.24, -0.6], [-0.02, -0.92], [-0.3, -1.16], [-0.16, -0.72], [-0.34, -0.36], [-0.66, 0.0], [-0.74, 0.42], [-0.46, 0.84], [0.02, 0.98]], [[0.02, 0.72], [0.3, 0.5], [0.26, 0.18], [0.08, -0.14], [-0.02, 0.16], [-0.26, 0.34], [-0.24, 0.6], [0.02, 0.72]]];
    if (dt > 0.04 && f > 0.05) { const P = [], H = R * 0.62 * easeOut(clamp((dt - 0.04) / 0.16, 0, 1)); for (let i = 0; i <= 8; i++) { const c = i / 4 - 1; P.push([e.x + c * R * 0.6, e.y + R * 0.05 - R * 0.5 * (1 - c * c), H * (1 - 0.45 * Math.abs(c)), 0.42 + 0.3 * f]); } fwnBox(P.map(p => [p[0], p[1] - R * 0.3]), R * 0.5 + 12); fwnCurtain(P, t, 6, 0); fwnFire1(q, FWN_B, 0.33 + 0.2 * (1 - f)); }
    for (const [n, l] of L.entries()) { const S = arSpine(l.map(p => ({ x: e.x + p[0] * R, y: e.y - 1 + p[1] * R * 0.86, r: 1, z: 0 })), n ? 90 : 220), w = n ? 1.5 : 2.4; for (let pass = 0; pass < 2; pass++) for (const p of S) { const r = pass ? w * 0.55 : w; for (let j = Math.floor(-r); j <= r; j++) for (let k = Math.floor(-r); k <= r; k++) { if (j * j + k * k > r * r + 0.3) continue; const X = Math.round(p.x + k), Y = Math.round(p.y + j); if (f < 1 && hash2(X >> 1, Y >> 1, sd) > f * 1.2) continue; q.fillStyle = FWN_RH[clamp(Math.round((pass ? 2.6 : 0.9) + 3.4 * hot), 0, 6)]; q.fillRect(X, Y, 1, 1); } } }
  },
  // a wing of it, on the side it came from. The last time, both of them. sd: which side
  fwnKWing(q, e, u, dt, t) {
    const R = e.R, f = fwnKf(u, 0.3), g = easeOut(clamp(dt / 0.12, 0, 1)); if (f <= 0) return; fwnFire0(e.x - R * 1.7, e.y - R * 1.75, R * 3.4, R * 2.5); const k = 0.3 + 0.62 * f; for (const sd of e.sd ? [e.sd] : [-1, 1]) for (let j = 0; j < 5; j++) { const an = -0.12 - 0.3 * j, l = R * (1.45 - 0.13 * j) * g, P = []; for (let i = 0; i <= 14; i++) { const c = i / 14, b = an - 0.55 * c * (1 - 0.1 * j) + 0.12 * Math.sin(t * 9 + j) * c; P.push([e.x + sd * (5 + Math.cos(b) * l * c), e.y + 9 - 3 * j * 0.6 + Math.sin(b) * l * c]); } fwnHeat(P, R * 0.145, t, j + (sd > 0 ? 6 : 0), k * (1 - 0.06 * j), 0.62); } fwnFire1(q, FWN_B, 0.28 + 0.27 * (1 - f));
  },
  // half a sun, on the stones behind them
  fwnKDawn(q, e, u, dt, t) {
    const R = e.R, f = fwnKf(u, 0.32), g = easeOut(clamp(dt / 0.14, 0, 1)), r = R * 0.66 * (0.5 + 0.5 * g), k = 0.3 + 0.6 * f; if (f <= 0) return; fwnFire0(e.x - R * 1.7, e.y - R * 1.7, R * 3.4, R * 1.7 + 14); for (const sd of [-1, 1]) { const P = []; for (let i = 0; i <= 16; i++) { const an = Math.PI / 2 * (1 + sd * (1 - i / 16)); P.push([e.x - Math.cos(an) * r, e.y + 1 - Math.sin(an) * r]); } fwnHeat(P.reverse(), R * 0.1, t, 2 + sd, k, 0.12); }
    for (let j = 0; j < 7; j++) { const an = Math.PI * (0.07 + 0.86 * j / 6), l = R * (j & 1 ? 0.5 : 0.92) * g * (0.5 + 0.5 * f), P = []; for (let i = 0; i <= 8; i++) { const c = r + 5 + l * i / 8; P.push([e.x - Math.cos(an) * c, e.y + 1 - Math.sin(an) * c]); } fwnHeat(P, R * 0.1, t, 5 + j, k * 0.95, 0.8); } fwnFire1(q, FWN_B, 0.28 + 0.26 * (1 - f));
  },
  // an ember, through them and on
  fwnKEmber(q, e, u, dt, t) {
    const R = e.R, f = fwnKf(u, 0.25), g = easeOut(clamp(dt / 0.1, 0, 1)), k = 0.34 + 0.6 * f; if (f <= 0) return; fwnFire0(e.x - R * 1.5, e.y - R * 1.5, R * 3, R * 2.4); for (let j = 0; j < 5; j++) { const an = -Math.PI / 2 + (j - 2) * 0.62, l = R * (1.1 - 0.14 * Math.abs(j - 2)) * g, P = []; for (let i = 0; i <= 9; i++) { const c = i / 9; P.push([e.x + Math.cos(an) * (7 + l * c), e.y + 4 + Math.sin(an) * (5 + l * c) - 5 * c * c]); } fwnHeat(P, R * 0.15, t, 3 + j, k, 0.8); } fwnFire1(q, FWN_AMB, 0.28 + 0.27 * (1 - f));
  },
});
// which way each of its cuts goes through you
const FWN_AN = { a: 0.78, b: -0.62, c: 1.08, q: 0.05, r: -1.1, s: 1.24, w: -0.06, x: 0.24, z: 0.02 };
if (typeof sfkHook === 'function') {
  const cut = (V, o, R, m) => o.put('fwnKCut', Object.assign({ R, a: FWN_AN[o.b.def.fw] ?? 0.4, life: 0.62 }, m)), end = o => o.last;
  sfkHook('arFell', {
    tones: ['#0a1026', '#1c3a8c', '#3c7ce8', '#9ccaff', '#f4faff'], drops: [], note: 'It was my own Three Cuts, and I pressed late on the third one.',
    tells: {
      fwnChain: 'The gaps are the ones you press yourself', fwnQuick: 'One cut, right out of its crouch', fwnRise: 'One going up, then one coming down', fwnHeart: 'It leans right back before it stabs', fwnWheel: 'It goes round twice and hits all of you', fwnBrand: 'The second cut lands on the mark',
      fwnRush: 'Through you, back, and through you again', fwnSpiral: 'Five quick ones, then one from above', fwnSun: 'It throws a whole sun down on all of you', fwnBack: 'It goes over you and cuts from behind', fwnRelay: 'Two for {T}, then one for somebody else', fwnBreak: 'It skids in low, then it comes down hard',
      fwnLast: 'Four quick cuts, then everything it has', fwnTwin: 'A second sword, made of its own fire', fwnFurn: 'Three cuts, then two, then the big one', fwnFirst: 'It drops to one knee and comes up swinging', fwnHome: 'Block the embers, or they heal it', fwnFell: 'One cut for each hit of what beat you',
      fwnUp: "It rises as a different version of you", fwnBig: 'The fire under the doors goes to it', fwnAll: 'Eight of you come at you, one cut each',
    },
    shapes: {
      fwnChain: (V, o) => cut(V, o, [44, 46, 62][o.i] || 46, end(o) ? { fl: 0.85, w: 0.15 } : { fl: 0.5 }), fwnQuick: (V, o) => cut(V, o, 72, { bow: 0, w: 0.075, fl: 0.34, late: 0.11, life: 0.75 }),
      fwnRise: (V, o) => (o.i ? cut(V, o, 56, { fl: 0.75 }) : o.put('fwnKLick', { R: 36, y: 'floor', life: 0.7 })), fwnHeart: (V, o) => o.put('fwnKSpear', { R: 42, life: 0.72 }), fwnWheel: (V, o) => o.put('fwnKHoop', { R: o.last || o.i > 2 ? 50 : 42, life: 0.72 }),
      fwnBrand: (V, o) => (o.i ? o.put('fwnKBrand', { R: 32, life: 0.95 }) : cut(V, o, 44, { fl: 0.4 })), fwnRush: (V, o) => cut(V, o, end(o) ? 56 : 46, { streak: true, bow: 0.05, fl: end(o) ? 0.7 : 0.26 }), fwnSpiral: (V, o) => (end(o) ? o.put('fwnKWing', { R: 46, life: 0.85 }) : o.put('fwnKWing', { R: 42, sd: o.i & 1 ? 1 : -1, life: 0.6 })),
      fwnSun: (V, o) => o.put('fwnKDawn', { R: 44, y: 'floor', life: 0.85 }), fwnBack: (V, o) => cut(V, o, end(o) ? 58 : 50, { lean: -70 * o.dir, fl: end(o) ? 0.8 : 0.6, w: 0.1 }), fwnRelay: (V, o) => cut(V, o, 48, { fl: [0.4, 0.62, 1.05][o.i] || 0.6 }), fwnBreak: (V, o) => (o.i ? cut(V, o, 58, { fl: 0.55, jag: true, w: 0.15 }) : o.put('fwnKLick', { R: 40, y: 'floor', big: true, life: 0.7 })),
      fwnLast: (V, o) => cut(V, o, end(o) ? 74 : 42, end(o) ? { fl: 0.9, w: 0.17, life: 0.85 } : { fl: 0.42, life: 0.5 }), fwnTwin: (V, o) => cut(V, o, end(o) ? 62 : 46, { two: true, fl: end(o) ? 0.6 : 0.34, w: 0.1 }), fwnFurn: (V, o) => cut(V, o, end(o) ? 68 : 42, { drip: true, fl: end(o) ? 0.7 : 0.3, w: 0.16, life: end(o) ? 0.85 : 0.6 }),
      fwnFirst: (V, o) => cut(V, o, 64, { fl: 1.05, w: 0.14, life: 0.8 }), fwnHome: (V, o) => o.put('fwnKEmber', { R: o.i === 3 ? 38 : 32, life: 0.6 }), fwnFell: (V, o) => cut(V, o, end(o) ? 62 : 46, { jag: true, fl: end(o) ? 0.7 : 0.36, w: 0.15 }),
      fwnUp: (V, o) => o.put('fwnKLick', { R: 42, y: 'floor', big: true, life: 0.8 }), fwnBig: (V, o) => cut(V, o, 66, { a: 0.03, fl: 0.6, w: 0.13, life: 0.8 }), fwnAll: (V, o) => cut(V, o, o.b.def.fw === 'z' ? 76 : 44, o.b.def.fw === 'z' ? { fl: 0.7, w: 0.15, life: 0.9 } : { fl: 0.45, life: 0.55 }),
    },
    snd: {}, hits: { fwnChain: 3, fwnQuick: 1, fwnRise: 2, fwnHeart: 1, fwnWheel: 2, fwnBrand: 2, fwnRush: 3, fwnSpiral: 6, fwnSun: 1, fwnBack: 2, fwnRelay: 3, fwnBreak: 2, fwnLast: 5, fwnTwin: 3, fwnFurn: 6, fwnFirst: 1, fwnHome: 4, fwnFell: '1-5', fwnUp: 1, fwnBig: 1, fwnAll: 9 }, rhythm: {},
  });
  // what each hit sounds like goes by the kind of cut it is, and by how long the sword is just then
  const snds = () => { if (typeof FOE_HIT_SND !== 'undefined') for (const id of KITS.arFell ? KITS.arFell.moves || [] : []) Object.defineProperty(FOE_HIT_SND, id, { configurable: true, enumerable: true, set() {}, get() {
    const F = typeof View !== 'undefined' && View.F, a = F && F.act; if (!a || a.id !== id || !a.sf || !a.sf.st) return ''; const T = a.sf.st.tall, n = a.blows.length;
    return a.blows.map((b, i) => { const f = b.def.fw; if (i && Math.abs(a.blows[i - 1].L - b.L) < 0.02) return ''; const big = i === n - 1 || b.L > a.blows[n - 1].L - 0.02; return f === 'e' ? 'fwnEmbS' : f === 'u' ? 'fwnWaveS' : f === 't' ? (T ? 'fwnBiteTB' : 'fwnStabS') : id === 'fwnBrand' && i ? 'fwnMarkS' : f === 'z' || f === 'v' || id === 'fwnSun' ? 'fwnBiteTB' : (T && id !== 'fwnAll' ? 'fwnBiteT' : 'fwnBite') + (big && n > 1 || n === 1 ? 'B' : ''); });
  } }); }; if (typeof sfkFights === 'function') snds(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(snds);
}
Object.assign(SOUNDS, {
  // the edge of it, and what comes out of where it went
  fwnBite(S, t, k = 1) { k = typeof k === 'number' ? k : 1; S.burst(t, { dur: 0.05, f: 4200 * k, f1: 2000, type: 'highpass', gain: 0.2 }); S.noise(t, 0.26, { filter: 'bandpass', f0: 1500 * k, f1: 560, q: 0.8, gain: 0.3, attack: 0.004 }); S.thump(t, { f0: 210 * k, f1: 70, dur: 0.13, gain: 0.42 }); },
  fwnBiteB(S, t, k = 1) { k = typeof k === 'number' ? k : 1; S.burst(t, { dur: 0.06, f: 3600 * k, f1: 1500, type: 'highpass', gain: 0.22 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 1200 * k, f1: 380, q: 0.7, gain: 0.38, attack: 0.004 }); S.thump(t, { f0: 170 * k, f1: 46, dur: 0.24, gain: 0.62 }); S.ring(t, { f: 740 * k, dur: 0.4, gain: 0.03, parts: [1, 1.5, 2.7] }); },
  fwnBiteT(S, t, k = 1) { k = typeof k === 'number' ? k : 1; S.burst(t, { dur: 0.07, f: 2600 * k, f1: 1000, type: 'highpass', gain: 0.18 }); S.noise(t, 0.4, { filter: 'bandpass', f0: 900 * k, f1: 260, q: 0.7, gain: 0.4, attack: 0.004 }); S.thump(t, { f0: 130 * k, f1: 36, dur: 0.28, gain: 0.7 }); S.ring(t, { f: 392 * k, dur: 0.4, gain: 0.035, parts: [1, 1.5, 2.7] }); },
  fwnBiteTB(S, t, k = 1) { k = typeof k === 'number' ? k : 1; S.burst(t, { dur: 0.08, f: 2200 * k, f1: 800, type: 'highpass', gain: 0.2 }); S.noise(t, 0.7, { filter: 'bandpass', f0: 760 * k, f1: 200, q: 0.6, gain: 0.46, attack: 0.004 }); S.thump(t, { f0: 110 * k, f1: 28, dur: 0.44, gain: 0.85 }); S.debris(t + 0.05, 8, 0.4, 700, 2400, 0.05); S.ring(t, { f: 294 * k, dur: 0.6, gain: 0.04, parts: [1, 1.5, 2.7] }); },
  fwnStabS(S, t, k = 1) { k = typeof k === 'number' ? k : 1; S.burst(t, { dur: 0.05, f: 5000 * k, f1: 2600, type: 'highpass', gain: 0.22 }); S.noise(t + 0.02, 0.6, { filter: 'bandpass', f0: 2400 * k, f1: 420, q: 0.8, gain: 0.36, attack: 0.02 }); S.thump(t, { f0: 180 * k, f1: 44, dur: 0.26, gain: 0.62 }); },
  fwnMarkS(S, t, k = 1) { k = typeof k === 'number' ? k : 1; S.thump(t, { f0: 150 * k, f1: 48, dur: 0.24, gain: 0.62 }); S.noise(t + 0.02, 0.8, { filter: 'highpass', f0: 3400, f1: 2200, q: 0.7, gain: 0.17, attack: 0.03 }); S.noise(t, 0.4, { filter: 'bandpass', f0: 1100, f1: 420, q: 0.8, gain: 0.34, attack: 0.004 }); },
  fwnEmbS(S, t, k = 1) { k = typeof k === 'number' ? k : 1; S.noise(t, 0.36, { filter: 'bandpass', f0: 560 * k, f1: 1500, q: 0.8, gain: 0.36, attack: 0.01 }); S.thump(t, { f0: 160 * k, f1: 62, dur: 0.15, gain: 0.42 }); S.tone(t, 0.36, { type: 'triangle', f0: 392 * k, f1: 587 * k, gain: 0.06, attack: 0.01 }); },
  fwnWaveS(S, t, k = 1) { k = typeof k === 'number' ? k : 1; S.thump(t, { f0: 100 * k, f1: 30, dur: 0.42, gain: 0.75 }); S.noise(t, 0.9, { filter: 'bandpass', f0: 420 * k, f1: 1300, q: 0.6, gain: 0.44, attack: 0.03 }); S.noise(t + 0.05, 0.7, { filter: 'lowpass', f0: 700, f1: 160, q: 0.7, gain: 0.3, attack: 0.02 }); },
  // it has one of your moves again, and you know this one
  fwnTwoS(S, t) { S.tone(t, 0.4, { type: 'triangle', f0: 784, f1: 784, gain: 0.125, attack: 0.004 }); S.tone(t + 0.09, 0.5, { type: 'triangle', f0: 1175, f1: 1175, gain: 0.15, attack: 0.004 }); },
  fwnKnowS(S, t) { for (const [i, f] of [587, 784, 1175].entries()) S.tone(t + i * 0.07, 0.4, { type: 'triangle', f0: f, f1: f, gain: 0.112, attack: 0.004 }); },
});
if (typeof clbIcons === 'function') clbIcons(A => { A.fwnKnow = { pal: { r: '#ff6a4a', w: '#fff0dc', b: '#5a9cf4', c: '#d4ecff', g: '#8a6a3c' }, rows: ['w.....c', 'rw...cb', '.rw.cb.', '..rcb..', '.gb.rg.', 'gb...rg', 'b.....r'] }; });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.arFell = { slant: 0, line: '#060a1c', drop: '#101c44', under: ['#ffc0ac', '#ec4438', '#8c1820', '#360a14'], fill: ['#ffffff', '#f2f8ff', '#c4e2ff', '#74b0f8', '#2f62cc'] };

// ================================================================ whose life it is, under its health bar. Point at it and it shows what that run had
const FWN_PL = { hov: false, box: null, t: 0, k: 0 };
function fwnPlate(bx, by, BW, u, v, t) {
  const R = fwnNowRun(u), g = UI.g, n = u.fwnLife || 0; if (!R || u.down) return; const m = typeof App !== 'undefined' && App.mouse, txt = R.say, W = uiTextW(txt), x1 = bx + BW + 14, x0 = x1 - W - 26, y = by + 13, L = v.fwLf, z = L ? t - L.t : 99, nu = z >= 0 && z < 1.6 ? 1 - z / 1.6 : 0, B = FWN_PL.box, inb = (b, p = 0) => m && b && m[0] >= b[0] - p && m[0] < b[2] + p && m[1] >= b[1] - p && m[1] < b[3] + p;
  const on = !!(inb([x0, y, x1 + 4, y + 13]) || FWN_PL.hov && inb(B, 3)); FWN_PL.hov = on; if (!on) FWN_PL.box = null; const dt = clamp(t - FWN_PL.t, 0, 0.1); FWN_PL.t = t; FWN_PL.k = clamp(FWN_PL.k + (on ? dt : -dt) * 8, 0, 1);
  slab(g, x0, y, x1 - x0, 13, 4, on ? 'rgba(26,34,66,0.95)' : 'rgba(12,12,22,0.88)'); uiBox(x0 + 3, y, x1 - x0 - 3, 1, nu > 0 && Math.floor(t * 10) % 2 ? '#f4faff' : '#5a9cf4');
  // (a little flame of it)
  [[2, '#2c5cc8'], [3, '#4c8cf0'], [5, '#8cc4ff'], [5, '#d8f0ff'], [3, '#ffffff']].forEach(([w, c], i) => uiBox(x0 + 11 - Math.floor(w / 2) + (i < 2 ? Math.round(Math.sin(t * 7)) : 0), y + 3 + i * 1.4 | 0, w, 2, c)); uiText(txt, x0 + 18, y + 9, { color: nu > 0 ? '#ffffff' : on ? '#ffffff' : '#bcd8ff' });
  if (!on || FWN_PL.k < 0.5) return; const N = R.boons.length, S = typeof BOON_SLAB !== 'undefined' ? BOON_SLAB : 22, pw = Math.max(190, N * (S + 4) + 20), px = clamp(x1 - pw, 6, AW - pw - 6), py = y + 15, hot = R.boons.findIndex((b, i) => m && m[0] >= px + 10 + i * (S + 4) && m[0] < px + 10 + i * (S + 4) + S && m[1] >= py + 16 && m[1] < py + 16 + S), H = hot >= 0 ? BOONS[R.boons[hot]] : null;
  const say = H ? uiWrapLines(H.text || '', pw - 20) : [], ph = 22 + S + (N ? 0 : -6) + (H ? 13 + say.length * 10 : 13); FWN_PL.box = [px, y, px + pw, py + ph]; slab(g, px, py, pw, ph, 6, 'rgba(12,12,24,0.96)'); uiBox(px + 5, py, pw - 5, 1, '#5a9cf4'); uiText(N ? 'WHAT THAT RUN HAD' : 'THAT RUN HAD NO BOONS', px + 12, py + 11, { color: '#8cc4ff', track: 1 });
  R.boons.forEach((b, i) => boonIconDraw(b, px + 10 + i * (S + 4), py + 16, { on: i === hot })); if (H) { uiText(H.name, px + 12, py + 28 + S, { color: HY.gold }); say.forEach((l, i) => uiText(l, px + 12, py + 38 + S + i * 10, { color: HY.cream })); } else { const O = [...R.skills, R.ult].map(k => FWN_OF[k] && FWN_OF[k].name).filter(Boolean); uiText('Uses ' + O.slice(0, 2).join(', ') + (O.length > 2 ? ' and more' : ''), px + 12, py + 28 + S, { color: HY.dim }); }
}
{
  const load = () => {
    const K = KITS.arFell; if (!K) return; const b0 = K.bar2; K.bar2 = function (bx, by, BW, u, v, t) {
      // (its lives, not halves: the mark in the middle goes, there's one at each place it gets up)
      if (b0) b0.apply(this, arguments); { const f = clamp(foeHpShown(v, t) / u.hpMax, 0, 1), x = bx + Math.round(BW / 2); for (let j = -1; j < 6; j++) uiBox(x, by + j, 1, 1, j < 0 || j > 4 ? '#0a0607' : f > 0.5 ? (j === 0 ? toneOf(HY.scarf, 0.6, 110) : j === 4 ? toneOf(HY.scarf, 0.62) : HY.scarf) : j === 0 ? '#2a1e20' : '#1a1214'); }
      for (const [i, s] of [FWN_STOP, FWN_LAST].entries()) { const x = bx + Math.round((BW - 7) * s), past = (u.fwnLife || 0) > i; uiBox(x, by - 1, 1, 7, '#0a0607'); uiBox(x - 1, by - 3, 3, 2, past ? '#5a9cf4' : '#2c3c6c'); uiBox(x, by - 4, 1, 1, past ? '#d8f0ff' : '#4a62a0'); }
      fwnPlate(bx, by, BW, u, v, t);
      // one you know: the mark of it over its head, as it starts
      const T = v.fwTw, z = T != null ? t - T : 9; if (z >= 0 && z < 1.25 && typeof STATUS_ART !== 'undefined' && STATUS_ART.fwnKnow) { const S = v.fwS || {}, h = S.tag ? [S.tag[0], S.tag[1] + 8] : [S.x || u.x, (S.y || u.y) - (S.z || 0) - 66], p = View.toUI(h[0], h[1]), c = z < 0.1 ? 1 + Math.floor(z / 0.034) : z < 0.16 ? 4 : 3, A = STATUS_ART.fwnKnow, X = Math.round(p.x - 3.5 * c), Y = Math.round(p.y - 7 * c); UI.g.globalAlpha = 1 - clamp((z - 0.95) / 0.3, 0, 1); for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) if (A.rows[j][i] !== '.') uiBox(X + i * c - 1, Y + j * c - 1, c + 2, c + 2, '#0a0c1c'); for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { const w = A.rows[j][i]; if (w !== '.') uiBox(X + i * c, Y + j * c, c, c, A.pal[w]); } UI.g.globalAlpha = 1; }
    };
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
  // while it grows as tall as the houses, comes apart and gets back up, and when it's over, the plates and bars are out of the way
  if (typeof View !== 'undefined') { const h0 = View.sceneHide; View.sceneHide = function (F, t) { const z = h0 ? h0.apply(this, arguments) || 0 : 0, u = F && F.units.find(fwnIs), v = u && View.of(u), S = v && v.fwS; if (!S) return z; const a = F.act, id = a && a.actor === u ? a.id : S.sc ? S.sc.id : '', on = (p, q) => smooth(clamp((S.s - p) / 0.35, 0, 1)) * (1 - smooth(clamp((S.s - q) / 0.35, 0, 1))); return Math.max(z, id === 'fwnBig' ? on(2.6, 4.95) : id === 'fwnAll' ? Math.max(on(1.25, 4.75), on(10, 11.45)) : id === 'fall' ? on(0.35, 5.1) : 0); }; }
  if (typeof View !== 'undefined' && View.on) { const o0 = View.on; View.on = function (e) { const r = o0.apply(this, arguments); if (!this.F || !e.unit || !fwnIs(e.unit)) return r; const v = this.of(e.unit), t = e.t ?? this.F.t; if (!v) return r; if (e.type === 'fwnLife' && !e.quick) v.fwLf = { t, n: e.n }; if (e.type === 'fwnTwo') { v.fwTw = t + 0.1; Sfx.play('fwnTwoS', 0.1); } if (e.type === 'fwnKnow') Sfx.play('fwnKnowS', 0.5); return r; }; }
}
