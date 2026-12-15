'use strict';
// THE BLACK SUN'S ULTIMATE, THE SUN COMES DOWN (2026-12-12; the user: "build the ultimate"). Loads after blacksun2.js.
//
// An eclipse. He climbs to the wound and swims round and round it until the ring has opened to its full size and everything
// inside it is black: the wound is gone and he is the only light there is. Every fire on the field is drawn up into him.
//   1. The flares: six arms of fire lash down off the edge of him, two at each of them. One met perfectly breaks, and the sun
//      is weaker for it: each takes a twelfth off the landing.
//   2. Totality: the fire draws in to a thread, the field goes dark, and one bead of light swells on his edge. He roars.
//   3. He comes down. A dome of fire stands up where he lands, the ground splits toward each of them, and it goes up under
//      their feet, one after another.
const BLK_SUN = { x: 420, y: 112, r: 91, body: 73, land: 372, hush: 1.75 };          // (stage places; hush: how long before the landing it goes quiet)
const blkSunL = a => { const b = a.blows.find(q => q.def.land); return b ? b.L - 0.6 : a.t0 + 8; };          // when he hits the ground

BLK_WAYS.blkSun = function (u, a, t0) {
  const L = blkSunL(a), dir = u.side === 'enemy' ? -1 : 1, H = Math.max(L + 0.9, Math.max(...a.blows.map(b => b.L || 0)) + SLOW.hit + 0.14), t1 = H + 1.8, R = BLK_SUN.body, cx = (BLK_SUN.x - u.x) * dir, cy = BLK_SUN.y - u.y, lx = (BLK_SUN.land - u.x) * dir, y2 = 3 - BLK_SUN.r, B = blkStand(t0, 0), E = blkStand(t1, 0), ph = 1.2, n = (Math.PI - ph) / TAU + 3;
  const ring = (X, y, m, p0, ta, tb) => { const O = [], N = Math.round(m * 12); for (let i = 0; i <= N; i++) { const th = p0 + i / N * m * TAU; O.push([X + Math.sin(th) * R, y + Math.cos(th) * R, i === 0 ? ta : i === N ? tb : null, 0, 1]); } return O; };
  // (up, and round and round; then, once it is down, off the top of the circle and home)
  const A = blkWayMake(B, [[54, -126]].concat(ring(cx, cy, n, ph, t0 + 1.2, H)), null, t0 + 0.4, 0); A.sky = true;
  const Z = blkWayMake(null, ring(lx, y2, 1, -Math.PI, L + 0.05, H).concat([[lx - 70, y2 - R - 26, H + 0.5], [-70, -214], ...blkHomeBy(0)]), E, L + 0.05, t1);
  for (const w of [A, Z]) Object.assign(w, { cx, cy, lx, y2, L, ult: true, rise: -34, r: BLK_SUN.r }); A.until = H; Z.after = true; return [A, Z];
};
// where the sun is at time T, in his own places: its middle, how big, how far down it has come (f), how much of it there is
function blkSunAt(w, a, T) {
  const D = w.L, f = clamp((T - D + 0.46) / 0.46, 0, 1), up = w.rise * smooth(clamp((T - D + BLK_SUN.hush) / 1.2, 0, 1)), fall = f * f * f, cut = 1 - 0.04 * (a.blkCut || 0);
  return { x: lerp(w.cx, w.lx, fall), y: lerp(w.cy + up, w.y2, fall), dx: (w.lx - w.cx) * fall, dy: lerp(up, w.y2 - w.cy, fall), f, r: w.r * (0.9 + 0.1 * cut), on: smooth(clamp((T - a.t0 - 1.4) / 0.75, 0, 1)), k: 1 - smooth(clamp((T - D - 0.12) / 0.4, 0, 1)) };
}

// ---------------------------------------------------------------- fields of fire worked out from a formula
// at(x, y): how hot, 0 to about 1.3. Worked out on cells of 2 x 2, drawn at every pixel, in pal's six tones
function blkHeat(q, x0, y0, x1, y1, at, pal, big) {          // (big: work out every second cell and fill in between, for the ones that take the whole screen)
  x0 = Math.max(-30, Math.floor(x0)) & ~1; y0 = Math.max(-30, Math.floor(y0)) & ~1; x1 = Math.min(AW + 30, Math.ceil(x1)); y1 = Math.min(AH + 20, Math.ceil(y1)); const w = (x1 - x0 + 2) >> 1, h = (y1 - y0 + 2) >> 1; if (!(w > 1 && h > 1)) return;
  const B = blkHeat, n = w * h; if (!B.F || B.F.length < n) B.F = new Float32Array(n); const F = B.F;
  if (!big) for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) F[k] = at(x * 2 + x0, y * 2 + y0);
  else {
    for (let y = 0; y < h; y += 2) { const r = y * w; for (let x = 0; x < w; x += 2) F[r + x] = at(x * 2 + x0, y * 2 + y0); for (let x = 1; x < w; x += 2) F[r + x] = x < w - 1 ? (F[r + x - 1] + F[r + x + 1]) / 2 : F[r + x - 1]; }
    for (let y = 1; y < h; y += 2) { const r = y * w; if (y < h - 1) for (let x = 0; x < w; x++) F[r + x] = (F[r + x - w] + F[r + x + w]) / 2; else for (let x = 0; x < w; x++) F[r + x] = F[r + x - w]; }
  }
  const W = w * 2, H = h * 2; if (!B.cv || B.cv.width < W || B.cv.height < H) { B.cv = document.createElement('canvas'); B.cv.width = Math.max(W, 704); B.cv.height = Math.max(H, 400); B.cx = B.cv.getContext('2d'); }
  const im = B.cx.createImageData(W, H), px = new Uint32Array(im.data.buffer), C = pal || BLK_FIRE32;
  for (let y = 0; y < H; y++) {
    const fy = Math.max(0, y * 0.5 - 0.25), j0 = fy | 0, j1 = Math.min(h - 1, j0 + 1), ty = fy - j0, r0 = j0 * w, r1 = j1 * w, o = y * W;
    for (let i0 = 0; i0 < w; i0++) {
      const i1 = i0 < w - 1 ? i0 + 1 : i0, a = F[r0 + i0], b = F[r0 + i1], c = F[r1 + i0], d = F[r1 + i1]; if (a < 0.24 && b < 0.24 && c < 0.24 && d < 0.24) continue;
      const l = a + (c - a) * ty, r = b + (d - b) * ty; for (let n = 0; n < 2; n++) { const v = l + (r - l) * (n ? 0.75 : 0.25), x = i0 * 2 + 1 + n; if (v > 0.24 && x < W) px[o + x] = C[v > 1.06 ? 5 : v > 0.88 ? 4 : v > 0.7 ? 3 : v > 0.52 ? 2 : v > 0.36 ? 1 : 0]; }
    }
  }
  B.cx.putImageData(im, 0, 0); q.globalAlpha = 1; q.drawImage(B.cv, 0, 0, W, H, x0, y0, W, H);
}
const BLK_SUN32 = blkHexes(['#4a0c10', '#96200e', '#e05a14', '#ffa238', '#ffe39a', '#ffffff']);
// the fire standing off the edge of the sun: long rays and short ones, always moving outward; dragged up behind him as he falls.
// e.at(T): { x, y, r, k how far it stands off, up how hard it is dragged up }
FX_KINDS.blkCorona = (q, e, u, dt, t) => {
  const o = e.at(e.t0 + dt); if (!o || o.k <= 0.02) return; BLK_SUN.hole = o; const R = o.r, up = o.up || 0, M = (14 + 92 * o.k) * (1 + 0.5 * up), top = M * (1 + 1.1 * up), sd = e.seed;
  const ang = (a, m, z) => { const n = bzNoise((a + 4) * m, z, sd), g = clamp((a + Math.PI) / 0.5, 0, 1); return g < 1 ? lerp(bzNoise((a + 4 + TAU) * m, z, sd), n, g) : n; };          // (no seam where the circle closes)
  const N = 720, RAY = new Float32Array(N + 1), THIN = new Float32Array(N + 1); for (let i = 0; i <= N; i++) { const a = i / N * TAU - Math.PI; RAY[i] = ang(a, 2.1, t * 0.35); THIN[i] = ang(a, 7, t * 0.8 + 20); }
  blkHeat(q, o.x - R - M, o.y - R - top, o.x + R + M, o.y + R + M, (x, y) => {
    const X = x - o.x, Y = y - o.y, d = Math.hypot(X, Y), z = d - R; if (z < -7 || z > top) return 0; const side = clamp((R + M - Math.abs(X)) / 26, 0, 1) * clamp((R + M - Y) / 26, 0, 1); const a = Math.atan2(Y, X), i = Math.round((a + Math.PI) / TAU * N), ray = RAY[i], thin = THIN[i], len = o.k * (12 + 78 * ray * ray + 26 * thin * thin) * (1 + up * 2.2 * Math.max(0, -Y / d)) + 2; if (z > len * 1.45) return 0;
    return (1.34 - Math.max(0, z) / len) * (z > 8 ? 0.4 + 0.6 * side : 1) - (1 - side) * 0.5 + (ang(a, 11, (d - t * 85) / 20 + 40) - 0.5) * 0.75 * clamp(z / 9, 0.15, 1);
  }, BLK_SUN32);
};
// every fire on the field drawn up into him: a thread from each, loose at its foot, quick at its head
FX_KINDS.blkDraw = (q, e, u, dt, t) => {
  const T = e.t0 + dt, o = e.to(T); if (!o) return; const on = clamp(dt / 0.45, 0, 1), off = smooth(clamp((dt - e.hold) / 0.5, 0, 1)), S = [], n = 60; let s = 0, l = null;
  const an = Math.atan2(e.y - o.y, e.x - o.x), E = { x: o.x + Math.cos(an) * o.r, y: o.y + Math.sin(an) * o.r }, Q = { x: lerp(e.x, E.x, 0.2) + (e.seed % 2 ? 26 : -26), y: lerp(e.y, E.y, 0.62) };
  for (let i = 0; i <= n; i++) { const f = i / n, g = 1 - f; if (f > on * on * 1.02 || f < off) continue; const x = g * g * e.x + 2 * f * g * Q.x + f * f * E.x + Math.sin(f * 11 - T * 13 + e.seed) * 4 * Math.sin(Math.PI * f), y = g * g * e.y + 2 * f * g * Q.y + f * f * E.y; if (l) s += Math.hypot(x - l[0], y - l[1]); l = [x, y]; S.push([x, y, lerp(e.r, 2.6, Math.pow(f, 0.6)), 0.95 + 0.15 * f, s]); }
  if (S.length > 2) blkStream(q, S, { t, seed: e.seed, v: 520, curl: 3, pal: BLK_SUN32 });
};
// an arm of the sun: up off its edge, over, and down on them like a whip; it lets go of the sun and burns away into the ground.
// broke(): they broke it: it snaps where it is and falls apart from their end
// (2026-12-16: it burns away in 0.22 s, not 0.36: the first of two on one fighter was still lying on them as the second came in)
FX_KINDS.blkArmF = (q, e, u, dt, t) => {
  const T = e.t0 + dt, o = e.sun(T), B = e.to(); if (!o || !B) return; const c = Math.cos(e.an), s0 = Math.sin(e.an), A = { x: o.x + c * (o.r - 3), y: o.y + s0 * (o.r - 3) }, k = clamp(dt / (e.L - e.t0), 0, 1), far = Math.hypot(B.x - A.x, B.y - A.y), bow = lerp(1, 0.62, k * k) * Math.min(120, far * 0.8);
  const Q = { x: A.x + c * bow + e.side * -s0 * 34, y: A.y + s0 * bow * 0.7 - 26 * (1 - k) }, hd = Math.pow(k, 1.7), dead = clamp((T - e.L - 0.03) / 0.22, 0, 1), br = dead > 0 && e.broke(), S = [], n = Math.max(20, Math.ceil(far / 3)); let s = 0, l = null;
  for (let i = 0; i <= n; i++) { const f = i / n, g = 1 - f; if (f > hd || (br ? f > 1 - dead * 1.1 : f < dead)) continue; const x = g * g * A.x + 2 * f * g * Q.x + f * f * B.x, y = g * g * A.y + 2 * f * g * Q.y + f * f * B.y; if (l) s += Math.hypot(x - l[0], y - l[1]); l = [x, y]; const tip = clamp((hd - f) / 0.12, 0, 1); S.push([x, y, (lerp(11, 8, f) + 5 * Math.exp(-Math.pow((f - hd + 0.1) / 0.12, 2)) * k) * (0.35 + 0.65 * tip), 1.18 - 0.12 * f, s]); }
  if (S.length > 2) blkStream(q, S, { t, seed: e.seed, v: 620, curl: 7, cut: dead * 0.5, pal: BLK_SUN32 });
};
// the one bead of light left on his edge, and the glint off it
FX_KINDS.blkBead = (q, e, u, dt, t) => {
  const T = e.t0 + dt, o = e.at(T); if (!o) return; const k = smooth(clamp(dt / 0.8, 0, 1)) * (1 - clamp((T - e.T1) / 0.1, 0, 1)), b = k * (1 + 0.5 * bump(T, e.T1 - 0.3, 0.3)), x = o.x + Math.cos(e.an) * o.r, y = o.y + Math.sin(e.an) * o.r; if (b < 0.04) return;
  const S = []; for (let i = -8; i <= 8; i++) { const a = e.an + i * 0.05; S.push([o.x + Math.cos(a) * o.r, o.y + Math.sin(a) * o.r, (9.5 - Math.abs(i)) * b, 1.4 - Math.abs(i) * 0.09]); } bzBlaze(q, S, { t, seed: 3, lick: 4 });
  for (const [dx, dy, L] of [[1, 0, 96], [0, 1, 58], [0.7, 0.7, 24], [0.7, -0.7, 24]]) for (const s of [-1, 1]) { const len = L * b; for (let r = 2; r < len; r++) { const f = 1 - r / len, w = f > 0.6 ? 3 : 1; q.fillStyle = f > 0.5 ? '#ffffff' : f > 0.25 ? '#ffe39a' : '#ffa238'; q.globalAlpha = Math.min(1, f * 1.7); q.fillRect(Math.round(x + dx * r * s) - (w >> 1) * (dy ? 1 : 0), Math.round(y + dy * r * s) - (w >> 1) * (dx ? 1 : 0), dy ? w : 1, dx ? w : 1); } } q.globalAlpha = 1;
};
// the light gone out of the field: more of it the nearer he is to whole
FX_KINDS.blkNight = (q, e, u, dt) => { const T = e.t0 + dt, k = 0.5 * smooth(clamp(dt / 1, 0, 1)) + 0.34 * smooth(clamp((T - e.Q) / 0.7, 0, 1)), o = T < e.T1 ? 1 : 1 - smooth(clamp((T - e.T1) / 0.9, 0, 1)) * 0.9 - 0.1 * clamp((dt - e.life + 0.5) / 0.5, 0, 1); q.globalAlpha = k * (T < e.T1 ? 1 : 0.55 * o); q.fillStyle = '#05020a'; q.fillRect(-60, -80, AW + 120, AH + 160); q.globalAlpha = 1; };
// where it lands: a dome of fire stands up off the floor, white all through, and hollows until only its skin is left
FX_KINDS.blkDome = (q, e, u, dt, t) => {
  const R = e.R * (1 - Math.exp(-dt * 7.5)) + dt * 26, hol = clamp((dt - 0.07) / 0.3, 0, 1), die = clamp((dt - 0.3) / (e.life - 0.3), 0, 1), sd = e.seed;
  blkHeat(q, e.x - R * 1.1 - 14, e.y - R * 1.02 - 16, e.x + R * 1.1 + 14, e.y + 8, (x, y) => {
    const X = (x - e.x) / 1.1, Y = e.y - y, d = Math.hypot(X, Y) / R, low = clamp(1 + (Y - 9 * bzNoise(x / 11, 5, sd) * clamp(1.2 - Math.abs(X) / R, 0, 1)) / 9 + 0.6, 0, 1); if (d > 1.16 || low <= 0) return 0;
    if (hol >= 1 && d < 0.6 && Y > 34) return 0; const a = Math.atan2(Y, X), n = bzNoise(a * 7 + 9, (d * R - t * 130) / 19 + 60, sd) - 0.5, z = (d - 0.97) / ((0.03 + 0.05 * (1 - die)) * (0.5 + 1.1 * bzNoise(a * 5 + 70, t * 3, sd + 5))), skin = (1.5 - 1.15 * die) * Math.exp(-z * z) + (d > 0.97 ? 0 : 0.5 * Math.exp((d - 0.97) * 9) * (1 - die)), tear = clamp((bzNoise(a * 4 + 30, t * 2.4, sd + 8) - 0.2 - die * 0.8) * 5 + 2.2 * (1 - die), 0, 1), core = d < 1 ? 1.5 * (1 - hol) : 0, foot = d < 1 ? 1.05 * Math.exp(-Math.max(0, Y) / (20 * (1 - die) + 3)) * (1 - die * 1.1) : 0;
    return (Math.max(skin * tear, core, foot) + n * 0.85 - die * 0.35) * low;
  }, BLK_SUN32);
};
// the ground going up under one of them: a column of it higher than the screen, driven up from below, thinning from its foot.
// The most of it stands behind them; near: what comes up in front of their feet
FX_KINDS.blkPillar = (q, e, u, dt, t) => {
  const H = e.near ? 26 : 330 * easeOut(clamp(dt / 0.13, 0, 1)), off = smooth(clamp((dt - 0.34) / 0.5, 0, 1)), S = [], y0 = e.y + (e.near ? 6 : 0), n = Math.ceil(H / 3.4);
  for (let i = 0; i <= n; i++) { const f = i / Math.max(1, n), y = i * 3.4; if (!e.near && y / 330 < off * 0.9) continue; const w = (e.near ? 15 * (1 - f) + 3 : 16 + 16 * Math.exp(-y / 24) + 9 * (bzNoise(y / 24 - dt * 21, e.seed, 7) - 0.5) * 2 * Math.min(1, y / 40) + y * 0.05) * (1 - 0.75 * off); S.push([e.x + Math.sin(y / 23 - dt * 15 + e.seed) * 3.2, y0 - y, w * clamp(dt / 0.05, 0.4, 1), (e.near ? 1.02 : 1.16 - 0.42 * f) * (1 - 0.4 * off), y]); }
  if (S.length > 1) blkStream(q, S, { t, seed: e.seed, v: 760, cut: off * 0.7, pal: BLK_SUN32, floor: Math.round(e.y + (e.near ? 9 : 4)) });
};
FX_KINDS.blkPillarB = FX_KINDS.blkPillar;
for (const k of ['blkCorona', 'blkNight', 'blkPillarB']) FX_FLOOR.add(k);
// (the wound's own light is laid over everything in front of it, so it showed through him: nothing of it inside the sun)
if (!Stage.blk) { const f0 = Stage.drawFront; Stage.drawFront = function (g) { const h = BLK_SUN.hole; BLK_SUN.hole = null; if (!h) return f0.apply(this, arguments); g.save(); g.beginPath(); g.rect(-200, -200, AW + 400, AH + 400); g.arc(h.x, h.y, h.r + 5, 0, TAU); g.clip('evenodd'); f0.apply(this, arguments); g.restore(); }; Stage.blk = true; }

// ---------------------------------------------------------------- the move
function blkSunFx(V, a, t, due, dir, av, K) {
  const { play, shake, light, hit, sparks, wave, sd } = K, u = a.actor, T0 = a.t0, B = a.blows, live = i => !(a.done && i >= a.bi), F = B.filter(b => !b.def.land), D = B.filter(b => b.def.land); if (!D.length) return; const L = blkSunL(a), Q = L - BLK_SUN.hush, w = () => (a._way || [])[0];
  const sun = T => { const z = w(); if (!z) return null; const o = blkSunAt(z, a, T); return { x: u.x + dir * o.x, y: u.y + o.y, r: o.r, on: o.on, f: o.f }; }, broke = b => b.grade === 'clean';
  // up, and shut
  if (due('rr', T0 + 0.2)) { play('blkGlide', T0 + 0.2); play('blkDive', T0 + 0.42); } if (due('ds', T0 + 0.5)) { shake(T0 + 0.5, 2.6, 0.3); for (let i = -2; i <= 2; i++) Fx.dust({ x: u.x + i * 26, y: u.y, dir: i < 0 ? -1 : 1, n: 6, t0: T0 + 0.5 }); }
  if (due('nt', T0 + 1.3)) { Fx.kind('blkNight', { t0: T0 + 1.3, Q, T1: L, life: L + 2.4 - T0 - 1.3 }); play('blkRing', T0 + 1.5); play('blkRing', T0 + 2.2); play('blkHum', T0 + 1.9, { dur: Q - T0 - 1.7 }); }
  if (due('co', T0 + 1.6)) Fx.kind('blkCorona', { at: T => { const o = sun(T); if (!o) return null; let beat = 0; for (const b of F) beat = Math.max(beat, bump(T, b.L - 0.62, 0.5)); const hush = smooth(clamp((T - Q) / 0.7, 0, 1)), open = smooth(clamp((T - T0 - 2.1) / 0.9, 0, 1)); return { x: o.x, y: o.y, r: o.r, k: T > L + 0.1 ? 0 : open * (1 - 0.1 * (a.blkCut || 0)) * (0.8 + 0.12 * Math.sin(T * 2.1) + 0.3 * beat) * (1 - 0.9 * hush) + 1.1 * o.f, up: o.f * 1.6 }; }, t0: T0 + 1.6, life: L + 0.1 - T0 - 1.6, seed: sd(1) });
  // every fire on the field goes up to him; the burning places with them
  if (due('dw', T0 + 1.75)) {
    const pit = typeof HOLLOW_BASKETS !== 'undefined' && Stage.field === 'hollow', A = (pit ? HOLLOW_BASKETS.map(hollowTop) : typeof HILLS_BRAZIERS !== 'undefined' ? HILLS_BRAZIERS.map(([x, b, h]) => ({ x, y: b - h - 3 })) : []).concat(pit ? [] : [{ x: 108, y: 203 }, { x: 306, y: 206 }]); for (const h of V.F.living('hero')) if (h.place) A.push({ x: h.x, y: h.y - 2, r: 11 });
    A.forEach((p, i) => { const s = T0 + 1.95 + (i * 5 % A.length) * 0.11; Fx.kind('blkDraw', { x: p.x, y: p.y, r: p.r || 8, to: sun, hold: 0.7, t0: s, life: 1.3, seed: sd(50 + i) }); play('blkDrag', s, { i }); });
  }
  // the flares
  F.forEach((b, i) => {
    const s = b.L - 0.56, o = sun(s), c = hit(b, 14); if (o && c && due('f' + i, s)) { const an = Math.atan2(c.y - o.y, c.x - o.x) + (i % 2 ? 0.42 : -0.5); Fx.kind('blkArmF', { sun, to: () => hit(b, 12), an, side: i % 2 ? 1 : -1, L: b.L, broke: () => broke(b), t0: s, life: 1, seed: sd(i) }); play('blkLash', s, { i }); Fx.sparks({ x: o.x + Math.cos(an) * o.r, y: o.y + Math.sin(an) * o.r, dx: Math.cos(an), dy: Math.sin(an), n: 10, speed: 170, t0: s + 0.06, tones: ['#ffffff', '#ffe0a0', '#ff9030'] }); }
    if (c && live(b.i) && due('h' + i, b.L)) { play('blkLick', b.L, { i: i % 3, big: true }); shake(b.L, 2.6, 0.18); sparks(c.x, c.y, b.L, 18, 230, -0.9); light(c.x, c.y, 120, b.L, 0.3, 0.55); Fx.kind('blkStar', { x: c.x, y: c.fy + 2, R: 34, t0: b.L, life: 1.2, seed: sd(i + 20) }); }
  });
  // quiet; one bead of light; and down
  if (due('hu', Q)) { play('blkHush', Q); Fx.kind('blkBead', { at: sun, an: -2.45, T1: L - 0.36, t0: Q + 0.55, life: BLK_SUN.hush - 0.8 }); }
  if (due('bd', L - 1)) { play('blkPoint', L - 1.05); play('blkRoar', L - 0.8, { low: true }); } if (due('dv', L - 0.46)) play('blkDive', L - 0.46);
  if (due('ld', L)) {
    const x = BLK_SUN.land, y = u.y + 6; play('blkSlam', L, { big: true }); play('blkSlam', L + 0.07, { big: true }); play('blkBreath', L, { dur: 1.4, big: true }); shake(L, 9, 1); light(x - 120, y - 20, 300, L, 0.5, 0.6, [255, 214, 160]);
    Fx.kind('blkDome', { x, y, R: 128, t0: L, life: 1.5, seed: sd(7) }); Fx.kind('blkCrater', { x, y, R: 96, t0: L, life: 4, seed: sd(8) }); Fx.kind('pgRocks', { x, y: y - 4, n: 36, sp: 230, dir: 0, t0: L, life: 1.9, seed: sd(9) }); wave(x, y, 210, L, 1.2, sd(10));
    // (the ground splits: one way to each of them, as fast as it needs to be, and some that go nowhere)
    D.forEach((b, i) => { const c = hit(b); if (c) Fx.kind('blkLine', { x0: x - 40, y0: y - 3 + i * 3, x1: c.x, y1: c.fy + 2, r: 9, amp: 9, D: b.L - L - 0.1, lick: 9, t0: L + 0.08, life: b.L - L + 1.3, seed: sd(30 + i) }); });
    for (let i = 0; i < 4; i++) { const an = [0.15, 0.9, -0.5, 2.1][i]; Fx.kind('blkLine', { x0: x + Math.cos(an) * 40, y0: y + Math.sin(an) * 14, x1: x + Math.cos(an) * (150 + 20 * i), y1: y + Math.sin(an) * 46, r: 5, amp: 9, D: 0.4, lick: 7, t0: L + 0.05, life: 1.9, seed: sd(40 + i) }); }
  }
  D.forEach((b, i) => {
    const c = hit(b), T = b.L; if (!c) return; if (due('rm' + i, T - 0.36)) play('blkRumble', T - 0.36, { i });
    if (due('p' + i, T)) { for (const near of [false, true]) Fx.kind(near ? 'blkPillar' : 'blkPillarB', { x: c.x, y: c.fy, near, t0: T, life: 0.9, seed: sd(60 + i) }); play('blkErupt', T, { i }); play('blkHit', T, { i: 2 }); shake(T, 5.5, 0.4); sparks(c.x, c.y, T, 28, 320, -1.6); light(c.x, c.y, 150, T, 0.4, 0.6, [255, 190, 110]); Fx.kind('pgRocks', { x: c.x, y: c.fy, n: 12, sp: 150, dir: 0, t0: T, life: 1.4, seed: sd(70 + i) }); Fx.kind('blkStar', { x: c.x, y: c.fy + 2, R: 44, t0: T, life: 2, seed: sd(80 + i) }); }
  });
  { const H = Math.max(L + 0.9, ...a.blows.map(b => b.L + SLOW.hit + 0.14)); if (due('un', H)) play('blkGlide', H); if (due('hm', H + 1)) play('blkGlide', H + 1); }
}
{
  const c0 = ART.blackSun.cineCam;
  // The whole field for all of it; a slow lean toward him while it is quiet; out again as he drops.
  ART.blackSun.cineCam = function (V, a, t, c) {
    if (a.id === 'blkSun') { const L = blkSunL(a), E = a.blows[a.blows.length - 1].L, k = smooth(clamp((t - a.t0 - 0.35) / 0.7, 0, 1)) * (1 - smooth(clamp((t - E - 1.5) / 0.8, 0, 1))), z = 0.13 * smooth(clamp((t - L + BLK_SUN.hush) / 1.3, 0, 1)) * (1 - easeOut(clamp((t - L + 0.42) / 0.3, 0, 1))); return k <= 0 ? null : { x: lerp(c.x, lerp(AW / 2, 370, z * 4), k), y: lerp(c.y, lerp(AH / 2, 150, z * 4), k), z: lerp(c.z, 1 + z, k) }; }
    return c0.call(this, V, a, t, c);
  };
}
Object.assign(SOUNDS, {
  blkHum(S, t, o = {}) { const d = o.dur || 4; for (const [f, g] of [[55, 0.12], [82.5, 0.07], [110.6, 0.05]]) S.tone(t, d, { type: 'sine', f0: f, f1: f * 1.06, gain: g, attack: 1.2 }); S.fire(t, { dur: d, f0: 180, fp: 900, f1: 300, gain: 0.12, attack: 1, lick: 5 }); },
  blkLash(S, t, o = {}) { S.fire(t, { dur: 0.6, f0: 260, fp: 2300, f1: 420, gain: 0.2, attack: 0.3, peak: 0.8 }); S.swish(t + 0.2, { dur: 0.38, f0: 240, fp: 1500 + 120 * (o.i || 0), f1: 500, q: 0.9, gain: 0.2, peak: 0.85 }); },
  blkHush(S, t) { S.noise(t, 0.9, { filter: 'lowpass', f0: 1400, f1: 80, gain: 0.2, attack: 0.02 }); S.tone(t + 0.4, 1.3, { type: 'sine', f0: 41, f1: 36, gain: 0.2, attack: 0.6 }); },
  blkRumble(S, t) { S.noise(t, 0.4, { filter: 'lowpass', f0: 90, f1: 420, gain: 0.3, attack: 0.32 }); S.debris(t + 0.05, 10, 0.3, 300, 1200, 0.05); },
  blkErupt(S, t, o = {}) { S.thump(t, { f0: 130, f1: 26, dur: 0.7, gain: 0.55 }); S.fire(t, { dur: 0.9, f0: 300, fp: 3000 - 300 * (o.i || 0), f1: 240, gain: 0.3, attack: 0.02, lick: 10 }); S.debris(t + 0.05, 20, 0.8, 500, 2400, 0.06); },
});

// The party's answer to a string blocked clean goes to where his body is when it lands (he keeps moving: his flights run on
// the fight's own clock), not to where he stands when he is home: while the counter is set up he is put at the nearest part of it.
(() => {
  const land = View.enemyLands;
  View.enemyLands = function (e) {
    const a = e.act, u = a && a.actor, v = u && u.kind === 'blackSun' && e.counter ? this.of(u) : null, w = v && blkWayNow(u, a, e.t + SLOW.hit);
    if (!w || w.k < 0.5) return land.apply(this, arguments);
    const dir = u.side === 'enemy' ? -1 : 1, T = a.target, far = q => Math.abs(u.x + dir * q[0] - T.x) * 0.5 + Math.abs(q[1] + 46), P = w.P.slice(1).sort((m, n) => far(m) - far(n))[0];          // (the part of him nearest to hand)
    const x = u.x + dir * P[0], y = Math.min(u.y, u.y + P[1] + 46), was = [v.x, v.y], pose = this.poseOf;
    v.x = Math.round(x); v.y = Math.round(y);
    this.poseOf = function (q) { const r = pose.apply(this, arguments); return q === v ? Object.assign({}, r, { p: Object.assign({}, r.p, { adv: 0, bk: 0 }), dx: v.x - u.x }) : r; };
    try { return land.apply(this, arguments); } finally { this.poseOf = pose; v.x = was[0]; v.y = was[1]; }
  };
})();
