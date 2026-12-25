'use strict';
// THE KEG RUNNER'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: kegrunner-moves.js; body: kegrunner.js).
//
// Black powder. A lit fuse is a hard white point that leaves a line of light behind it. A bang is one ball of fire that goes
// white, orange, then soot, with a hard ring ahead of it; the keg's red hoops fly out of it and roll away, and the floor stays
// black where it was for the rest of the fight.

const KRF_FIRE = ['#ffffff', '#fff0a8', '#ffc23c', '#ff7c1c', '#d63a16', '#7a1c12', '#33201d', '#1a1214'], KRF_STAVE = ['#0a0808', '#2c2320', '#5e4a3c', '#b08a62'], KRF_FUSE = ['#ffffff', '#ffe08a', '#ff8c28'];
const KRF_SMOKE = ['#6a5c58', '#463a3a', '#2a2226'];
// smoke: a soft torn lump, lit along its upper left, eaten from the rim as k goes 0..1. T = [lit, mid, shade]
function krCloud(q, x, y, r, k, T, seed, t = 0) {
  const R = Math.ceil(r * 1.2), c = Math.max(3, r * 0.42);
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const n = krVn((i + 60) / c, (j + 60 + t * 9) / c, seed) * 0.7 + krVn((i + 60) / (c * 0.4), (j + 60) / (c * 0.4), seed + 3) * 0.3, d = Math.hypot(i, j * 1.15) / r, e = 1 - d + (n - 0.5) * 0.95 - k * 1.25; if (e < 0) continue;
    if (k > 0.35 && e < 0.16 && (i + j) & 1) continue; const l = (n - 0.5) * 1.5 - (i + j * 1.5) / (r * 2.4); q.fillStyle = l > 0.4 ? T[0] : l > -0.2 ? T[1] : T[2]; q.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1);
  }
}

// ---------------------------------------------------------------- the keg, drawn once at each of 24 turns
const KRF_KEG = [];
function krKegSprite(k) {
  if (KRF_KEG[k]) return KRF_KEG[k]; castRamps(KRK); const st = {};
  prBegin(-14, -14, 14, 14); krKeg({ x: 0, y: 0 }, k * 15, KRK.R, { end: true }); sprKeep(st, true, null, '#ffe0b8'); return (KRF_KEG[k] = st);
}
// a short-rayed white point: the end of a burning fuse
function krPoint(q, x, y, t, s = 1) {
  const k0 = Math.floor(t * 24);
  for (let i = 0; i < 8; i++) { const a = (i * 45 + hash2(k0, i, 3) * 34) * D2R, l = ((i % 2 ? 2 : 4) + 2 * hash2(k0, i, 4)) * s; A1FX.ln(q, x, y, x + Math.cos(a) * l * 0.55, y + Math.sin(a) * l * 0.55, KRF_FUSE[1]); A1FX.px(q, x + Math.cos(a) * l, y + Math.sin(a) * l, KRF_FUSE[2]); }
  q.fillStyle = '#ffffff'; q.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); q.fillRect(Math.round(x), Math.round(y) - 1, 1, 3);
}
// where the end of the fuse is, for a keg at x, y turned to ang with fl of its fuse left (1 a full one)
const krFuseEnd = (x, y, ang, fl) => { const a = ang * D2R, f = (ang - 30) * D2R, l = 2 + 9 * fl; return { x: x + Math.cos(a) * 7 + Math.cos(f) * l, y: y + Math.sin(a) * 7 + Math.sin(f) * l }; };
function krDrawKeg(q, x, y, ang, t, fl) {
  const k = ((Math.round(ang / 15) % 24) + 24) % 24, s = krKegSprite(k), A = k * 15;
  if (fl != null) { const a = A * D2R, e = krFuseEnd(x, y, A, fl), b = { x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 6 }; A1FX.ln(q, b.x, b.y + 1, e.x, e.y + 1, '#2a2220'); A1FX.ln(q, b.x, b.y, e.x, e.y, '#e8e4d6'); }
  q.drawImage(s.c, 0, 0, s.w, s.h, Math.round(x) + s.ox, Math.round(y) + s.oy, s.w, s.h);
  if (fl != null) { const e = krFuseEnd(x, y, A, fl); krPoint(q, e.x, e.y, t, 0.9); }
}

// ---------------------------------------------------------------- the pieces
// a keg on its way. e.P(t) -> { x, y, ang, fl, fy } or null (not there). Its fuse writes a line of light behind it
FX_KINDS.krFlight = (q, e, u, dt, t) => {
  const p = e.P(t); if (!p) return;
  if (p.fy != null) { const h = clamp((p.fy - p.y) / 70, 0, 1), w = 8 - 3 * h; A1FX.al(q, 0.5 - 0.25 * h); q.fillStyle = '#08060a'; q.fillRect(Math.round(p.x - w), Math.round(p.fy), Math.round(w * 2), 2); q.globalAlpha = 1; }
  if (p.fl != null && !p.calm) {
    let a = null; for (let i = 13; i >= 0; i--) { const g = e.P(t - i * 0.016); if (!g || g.fl == null || g.n !== p.n) { a = null; continue; } const b = krFuseEnd(g.x, g.y, g.ang, g.fl); if (a) { const k = 1 - i / 13; A1FX.ln(q, a.x, a.y, b.x, b.y, k > 0.7 ? '#ffffff' : k > 0.4 ? '#ffe08a' : '#ff8c28', 1, k > 0.6 ? 2 : 1); } a = b; }
  }
  krDrawKeg(q, p.x, p.y, p.ang, t, p.fl);
  // Only the keg about to burst grows a white-hot fuse.
  if (e.hit && t > e.hit - 0.39 && t < e.hit) {
    const tip = krFuseEnd(p.x, p.y, p.ang, p.fl), k = 1 - (e.hit - t) / 0.39;
    const r = Settings.motion === 'reduced' ? 6 : Math.round(2 + 7 * k);
    const x = Math.round(tip.x), y = Math.round(tip.y);
    q.save(); q.globalAlpha = 0.45 + 0.55 * k; q.fillStyle = '#ff9428';
    q.fillRect(x - r, y - 1, r * 2 + 1, 3); q.fillRect(x - 1, y - r, 3, r * 2 + 1);
    q.fillStyle = '#fffbe0'; q.fillRect(x - r, y, 2 * r + 1, 1); q.fillRect(x, y - r, 1, 2 * r + 1); q.restore();
  }
};
// the ball of fire. e.r how big; e.s seed. One body: hottest in its middle, its edge torn, going up as it goes black
const krVn = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), fx = smooth(x - X), fy = smooth(y - Y), h = (i, j) => hash2(X + i & 255, Y + j & 255, s); return lerp(lerp(h(0, 0), h(1, 0), fx), lerp(h(0, 1), h(1, 1), fx), fy); };
// (each of its pictures is worked out once, 16 to a ball, at a few sizes and four shapes, and kept)
const KRF_BALL = new Map();
function krBall(r, s, f) {
  const key = r * 1000 + s * 100 + f; let B = KRF_BALL.get(key); if (B) return B;
  const u = (f + 0.5) / 16, dt = u * 0.85, R = r * (0.35 + 0.65 * easeOut(clamp(dt / 0.13, 0, 1))) * (1 + 0.16 * u), n = Math.ceil(R * 1.15), c = document.createElement('canvas'); c.width = 2 * n + 2; c.height = 2 * n + 1; const g = c.getContext('2d');
  for (let y = -n; y <= n; y++) for (let x = -n, run = -n, c0 = -1; x <= n + 1; x++) {
    let c = -1;
    if (x <= n) {
      // (it narrows below as it lifts: a ball on a stalk)
      const w = 1 + Math.max(0, y / R) * u * 1.3, d = Math.hypot(x * w, y * 1.06) / R;
      if (d < 1.32) {
        const nz = krVn(x / (r * 0.17) + s * 7, (y + dt * r * 1.6) / (r * 0.17), s) * 0.6 + krVn(x / (r * 0.07) + s, (y + dt * r * 2.2) / (r * 0.07), s + 1) * 0.4, edge = 1 - d + (nz - 0.5) * 0.62;
        if (edge > 0 && !(u > 0.42 && nz < (u - 0.42) * 1.75)) { const heat = edge * 1.25 + (nz - 0.5) * 0.35 + 0.62 - u * 2.1; c = heat > 1.02 ? 0 : heat > 0.82 ? 1 : heat > 0.6 ? 2 : heat > 0.4 ? 3 : heat > 0.2 ? 4 : heat > 0 ? 5 : heat > -0.35 ? 6 : 7; }
      }
    }
    if (c !== c0) { if (c0 >= 0) { g.fillStyle = KRF_FIRE[c0]; g.fillRect(run + n, y + n, x - run, 1); } run = x; c0 = c; }
  }
  B = { c, n }; KRF_BALL.set(key, B); return B;
}
FX_KINDS.krBoom = (q, e, u) => {
  const r = Math.max(12, Math.round(e.r / 4) * 4), B = krBall(r, (e.seed || 1) % 3, Math.min(15, Math.floor(u * 16))), up = e.r * 0.95 * u * u + e.r * 0.2 * u, y = Math.round(e.y - up) - B.n, h = Math.min(B.c.height, Math.round(e.fy) + 4 - y);
  if (h > 0) q.drawImage(B.c, 0, 0, B.c.width, h, Math.round(e.x) - B.n, y, B.c.width, h);
};
// the hard ring that goes ahead of it, and a lower one along the floor
FX_KINDS.krRing = (q, e, u) => {
  const k = easeOut(u), w = Math.max(1.6, 8 * (1 - u)); A1FX.band(q, e.x, e.y, e.r * (0.4 + 1.1 * k), w, 0, 360, 1, 1, ['#ffffff', '#ffe6b0', '#ff9a3a'], clamp(u * 2 - 1.05, 0, 1), e.seed || 1);
};
FX_KINDS.krFloorRing = (q, e, u) => { const k = easeOut(u); A1FX.band(q, e.x, e.y, e.r * (0.5 + 1.5 * k), Math.max(3, 14 * (1 - u)), 0, 360, 0.26, 1, ['#ffffff', '#ffd27a', '#c8401c'], clamp(u * 1.8 - 0.8, 0, 1), e.seed || 1); };
// black on the floor, for the rest of the fight
function krSootArt(R, s, hot) {
  const c = document.createElement('canvas'), w = Math.ceil(R), h = Math.ceil(R * 0.36); c.width = 2 * w + 1; c.height = 2 * h + 1; const g = c.getContext('2d');
  for (let y = -h; y <= h; y++) for (let x = -w; x <= w; x++) {
    const an = Math.atan2(y / 0.34, x), d = Math.hypot(x, y / 0.34) / R, ray = 0.52 + 0.46 * hash2(Math.floor((an / TAU + 0.5) * 22), 3, s), n = hash2(x >> 1, y, s + 5); if (d > ray - n * 0.16) continue;
    const C = d < 0.5 ? (hot > 0.2 && n < hot * 0.7 - d ? (hot > 0.7 ? '#ff8c28' : '#a83214') : '#0c0a0e') : n < 0.65 ? '#141118' : null; if (!C) continue; g.globalAlpha = d < 0.5 ? 0.75 : 0.5; g.fillStyle = C; g.fillRect(x + w, y + h, 1, 1);
  }
  return { c, w, h };
}
FX_KINDS.krSoot = (q, e, u, dt) => { const k = Math.min(4, Math.floor(dt / 0.25)), A = (e.art || (e.art = []))[k] || (e.art[k] = krSootArt(e.r, e.seed || 1, 1 - k / 4)); q.drawImage(A.c, Math.round(e.x) - A.w, Math.round(e.y) - A.h); };
// its red hoops: thrown up turning over, down, a bounce, and off along the floor on their rims
FX_KINDS.krHoops = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const H = j => hash2(i, j, e.seed || 1), side = e.dir ? (H(0) < 0.75 ? e.dir : -e.dir) : i % 2 ? 1 : -1, vx = side * (40 + 70 * H(1)), v0 = 130 + 90 * H(2), g = 460, r = 5, fy = e.fy + Math.round((H(3) - 0.4) * 10), y0 = fy - r - e.y, T1 = (v0 + Math.sqrt(v0 * v0 + 2 * g * Math.max(0, y0))) / g, v1 = v0 * 0.34, T2 = 2 * v1 / g;
    let y; if (dt < T1) y = e.y - v0 * dt + g * dt * dt / 2; else if (dt < T1 + T2) { const s = dt - T1; y = fy - r - v1 * s + g * s * s / 2; } else y = fy - r;
    const roll = Math.max(0, dt - T1), x = e.x + vx * Math.min(dt, T1) + vx * 0.6 * (1 - Math.exp(-roll * 1.6)) / 1.6, end = clamp((u - 0.8) / 0.2, 0, 1), tip = dt < T1 + T2 ? Math.abs(Math.cos(dt * (9 + 5 * H(4)) + i)) : 1 - 0.72 * smooth(clamp((roll - 0.7) / 0.6, 0, 1)), fall = dt > T1 + T2 ? smooth(clamp((roll - 0.7) / 0.6, 0, 1)) : 0, rx = r * (0.35 + 0.65 * (fall ? 1 : tip)), ry = r * (fall ? 1 - 0.7 * fall : 1);
    if (end >= 1) continue;
    for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, X = x + Math.cos(a) * rx, Y = y + (fall ? r * 0.7 * fall : 0) + Math.sin(a) * ry; if (end && hash2(k, i, 9) < end) continue; A1FX.px(q, X, Y + 1, '#48080a'); A1FX.px(q, X, Y, a > Math.PI ? '#ff6a48' : '#c82c1c'); }
  }
};
// powder on the floor: drifts of black grain over the whole of it, spreading from where the keg broke. e.wash / e.burn: when it goes
let KRF_POW = null;
function krPowderArt() {
  if (KRF_POW) return KRF_POW; const c = document.createElement('canvas'), w = 460, h = 64; c.width = w; c.height = h; const g = c.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ed = Math.min(1, Math.min(x, w - x) / 60, Math.min(y, h - y) / 13), v = krVn(x / 19, y / 4.6, 11) * 0.62 + krVn(x / 6, y / 2, 12) * 0.38, r = hash2(x, y, 13); if (v * 0.9 + r * 0.22 < 0.86 - 0.36 * ed) continue;
    const deep = v * ed > 0.52; g.fillStyle = r > 0.985 ? '#8c86a4' : r > 0.9 ? '#4a4458' : deep ? '#0a080e' : r > 0.45 ? '#16121c' : '#221c28'; if (!deep && r < 0.22) continue; g.fillRect(x, y, 1, 1);
  }
  return (KRF_POW = c);
}
FX_KINDS.krPowder = (q, e, u, dt, t) => {
  if (e.burn && t > e.burn + 0.5) return; const c = krPowderArt(), X = 110, Y = FIGHT_Y - 34, W = 460, done = dt > 1.15 && !e.burn && !e.wash; q.globalAlpha = 0.92;
  if (done) { q.drawImage(c, X, Y); q.globalAlpha = 1; return; }
  // (its edge runs ahead in some places and lags in others)
  const k = easeOut(clamp(dt / 1.1, 0, 1)) * 520, b = e.burn ? clamp((t - e.burn) / 0.42, 0, 1) * 460 : 0, w = e.wash ? X - 30 + 540 * clamp((t - e.wash) / 0.6, 0, 1) : -1e3;
  for (let y = 0; y < 64; y += 2) {
    const n = (krVn(y / 7, 3, 31) - 0.5) * 70 + (hash2(y, 1, 8) - 0.5) * 14, put = (a, z) => { a = Math.round(Math.max(X, a)); z = Math.round(Math.min(X + W, z)); if (z > a) q.drawImage(c, a - X, y, z - a, 2, a, Y + y, z - a, 2); };
    if (e.burn) { put(X, e.bx - b - n * 0.4); put(e.bx + b + n * 0.4, X + W); } else put(Math.max(e.x - k + n, w + n * 0.5), e.x + k + n);
  }
  q.globalAlpha = 1;
};
// smoke off something moving: puffs left where it has been. e.P(t), run: how long it leaves them
FX_KINDS.krTrail = (q, e, u, dt, t) => {
  const st = 0.012, n = Math.floor(Math.min(dt, e.run) / st);
  for (let i = 0; i <= n; i++) { const T = e.t0 + i * st, age = t - T, L = 0.62; if (age > L) continue; const p = e.P(T); if (!p) continue; const k = age / L, r = (e.r || 7) * (0.5 + 0.75 * easeOut(k)) * (0.75 + 0.5 * hash2(i, 3, 4)); A1FX.puff(q, p.x + (hash2(i, 1, 4) - 0.5) * 5, p.y - 10 * k * hash2(i, 2, 4), r, k, age < 0.07 ? ['#ffffff', '#ffe08a', '#ff8c28'] : age < 0.16 ? ['#ffc23c', '#ff7c1c', '#8a2414'] : KRF_SMOKE, i); }
};
// what he hits it with going by: the flat of the shovel, a thick pale sickle
FX_KINDS.krSwipe = (q, e, u) => { const [a0, a1] = e.up ? [70, -62] : [-95, 60], k = easeOut(Math.min(1, u * 2.4)); A1FX.band(q, e.x, e.y, e.r || 34, 9 * (1 - 0.5 * u), lerp(a0, a1, clamp(u * 1.5 - 0.5, 0, 1)), lerp(a0, a1, k), 0.95, e.dir, ['#ffffff', '#c8d4dc', '#6c7a86'], clamp(u * 1.6 - 0.6, 0, 1), 3); };
// the cart: rolls up behind him, gives him its kegs, and rolls off. e.X(t), e.n(t): how many are in it
let KRF_CART = null;
function krCartArt() {
  if (KRF_CART) return KRF_CART; castRamps(KRK); const R = KRK.R, st = {}; prBegin(-30, -34, 30, 6);
  prPart(); prPoly([{ x: -22, y: -24 }, { x: 22, y: -24 }, { x: 16, y: -7 }, { x: -16, y: -7 }], R.iron, 0.8); for (const x of [-17, -6, 6, 17]) ntLine([{ x, y: -23 }, { x: x * 0.76, y: -8 }], R.iron.d, true);
  prPart(); prCap({ x: -23, y: -24 }, { x: 23, y: -24 }, 1.8, 1.8, R.wood); prLine({ x: -23, y: -25 }, { x: 23, y: -25 }, R.wood.h, true); prPart(); prCap({ x: -18, y: -6.5 }, { x: 18, y: -6.5 }, 1.6, 1.6, R.wood);
  for (const x of [-11, 11]) { prPart(); prEll({ x, y: -3.5 }, 4.6, 4.6, R.iron); prPart(); prEll({ x, y: -3.5 }, 1.6, 1.6, R.brass); }
  for (const x of [-18, -6, 6, 18]) prDot({ x: x * 0.95, y: -20 }, R.iron.h); sprKeep(st, true, null, '#ffe0b8'); return (KRF_CART = st);
}
function krDrawCart(q, x, y, n, t, go) {
  const s = krCartArt(), j = go ? Math.round(Math.sin(t * 34)) * 0.6 : 0; for (let i = 0; i < n; i++) krDrawKeg(q, x - 13 + 13 * (i % 3) + (i > 2 ? 2 : 0), y - 28 - (i > 2 ? 9 : 0) + j, -90, t, null);
  q.drawImage(s.c, 0, 0, s.w, s.h, Math.round(x) + s.ox, Math.round(y + j) + s.oy, s.w, s.h);
}
// lit from the inside: the crawler with a keg in it
FX_KINDS.krGlow = (q, e, u, dt, t) => {
  const v = e.v; if (!v.u.krFed || v.u.down || !v.p || v.p.hx == null) return; const d = View.dirOf(v.u), J = mcJoints(v.p), at = c => ({ x: v.x + d * c.x, y: v.y - c.h + c.d * MC.tilt });
  // (it goes down the throat a plate at a time and sits there, and the plates round it glow)
  const g = 1 + 7 * smooth(clamp(dt / 1.4, 0, 1)), b = 0.5 + 0.5 * Math.sin(t * 11), j0 = Math.floor(g), c = mcMix(J.segs[j0].c, J.segs[j0 + 1].c, g - j0), o = at(c), r = 9 + 2 * b;
  for (let i = -11; i <= 11; i++) for (let j = -11; j <= 11; j++) { const k = Math.hypot(i, j * 1.1) / r; if (k > 1 || (k > 0.6 && (i + j) & 1)) continue; A1FX.px(q, o.x + i, o.y + j, k < 0.3 ? '#fff0a8' : k < 0.6 ? '#ff9a30' : '#c8341a', k < 0.3 ? 1 : k < 0.6 ? 0.75 : 0.5); }
  const P = mcHeadPts(v.p).mouth, m = { x: v.x - d * P.x, y: v.y + P.y }; A1FX.ln(q, m.x - d * 3, m.y, m.x + d * 3, m.y + 5, '#e8e4d6'); krPoint(q, m.x + d * 3, m.y + 6, t);
};

// ---------------------------------------------------------------- a bang, whole. k its size (1 a keg)
function krBoomAt(V, x, y, fy, T, k = 1, o = {}) {
  const d = Math.max(0, T - V.F.t), s = (Math.floor(T * 31) + Math.round(x)) & 63, r = 30 * k;
  Fx.kind('krFloorRing', { x, y: fy + 1, r, t0: T, life: 0.4, floor: true, seed: s }); Fx.kind('krBoom', { x, y: Math.min(y, fy - r * 0.35), fy, r, t0: T, life: 0.85, seed: s + 1 }); Fx.kind('krRing', { x, y, r: r * 1.15, t0: T, life: 0.26, seed: s });
  Fx.kind('krHoops', { x, y: y - 4, fy, n: o.hoops == null ? 2 : o.hoops, t0: T, life: 2.6, seed: s }); Fx.kind('syChips', { x, y, fy, n: Math.round(11 * k), sp: 190, up: 190, T: KRF_STAVE, t0: T, life: 1.6, big: 1.5, seed: s });
  if (o.soot !== 0) { const L = V.krSoots || (V.krSoots = []); L.push(Fx.kind('krSoot', { x, y: fy + 2, r: 30 * Math.min(1.5, k), t0: T, life: 1e6, floor: true, seed: s })); if (L.length > 9) L.shift().life = 0; }
  V.lights.push({ x, y, r: 120 * k, col: [255, 190, 110], a: o.light == null ? 0.5 : o.light, t0: T, life: 0.4 }); V.shake = { t0: T, amp: 2.6 + 2.6 * k, dir: 0, len: 0.3 }; Sfx.play('krBoom', d, { k });
}
const krHurtNum = (V, h, T, by) => { const v = V.of(h.unit); if (!v) return; if (h.unit.side === 'enemy') v.hit = { t0: T, amp: 5, dir: h.dir || 1, fl: 0.8, hold: 0.04 }; else if (!h.unit.down) v.react = { kind: 'hurt', t0: T, w: 0.7, hold: 0.06 }; v.flashT = T; V.num(h.unit, null, 0, h.dmg, h.unit.side === 'enemy' ? 'counter' : 'taken', T + 0.04, by ? { by } : {}); };
// a point of his body at T in this move
function krAt(a, T, pick) {
  const p = poseAt(actionKeys(a), KR_POSES, 'idle', T), P = pick(krRig(p)), S = View.strikeAt(a), d = View.dirOf(a.actor), fy = lerp(a.actor.y, S.y, p.adv || 0); return { x: lerp(a.actor.x, S.x, p.adv || 0) + d * P.x, y: fy + P.y - (p.air || 0) * 0, fy };
}
const krArc = (A, B, h, k) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) - h * 4 * k * (1 - k), fy: lerp(A.fy, B.fy, k) });

// Serve: where the keg is at t, all the way through
function krServePath(V, a, dir) {
  const T0 = a.t0, drop = krAt(a, T0 + 1.1, G => G.held), pan = krAt(a, T0 + KR_SERVED, G => G.pan), fy = a.actor.y, tg = () => { const v = V.of(a.blows[0].tgt || a.target), u = v ? v.u : a.target; return { x: u.x - dir * 8, y: u.y - 20, fy: u.y }; };
  const low = { x: lerp(drop.x, pan.x, 0.5), y: fy - 7, fy };
  return t => {
    const s = t - T0; if (s < 1.1) return null;
    if (s < 1.25) { const k = (s - 1.1) / 0.15; return { x: lerp(drop.x, low.x, k), y: lerp(drop.y, low.y, k * k), ang: -90 - dir * 20 * k, fl: 1, fy, n: 0 }; }
    if (s < KR_SERVED) { const k = (s - 1.25) / (KR_SERVED - 1.25); return { x: lerp(low.x, pan.x, k), y: lerp(low.y, pan.y, 1 - (1 - k) * (1 - k)), ang: -90 - dir * (20 + 70 * k), fl: 0.95, fy, n: 0 }; }
    const L0 = a.blows[0].L, B = tg(), w = dir * 620, H = a.krHold || [0, 0], leg = (A, C, h, t0, t1, n, spin) => { const k = clamp((t - t0) / Math.max(0.05, t1 - t0), 0, 1), p = krArc(A, C, h, k); return { x: p.x, y: p.y, fy: p.fy, ang: -90 + spin * (t - t0) + n * 70, fl: 0.9 - 0.16 * n - 0.12 * k, n }; };
    if (!a.krBack || t <= L0 + H[0]) {
      const b = a.blows[0]; if (t > L0 && b.grade && !a.krBack) { if (b.key !== 'dodge' || b.grade === 'miss') return null; const k = clamp((t - L0) / 0.3, 0, 1); return k >= 1 ? null : { x: B.x + dir * 50 * k, y: lerp(B.y, B.fy - 7, k * k), ang: w * (t - L0), fl: 0.3, fy: B.fy, n: 1 }; }
      return t > L0 + 0.2 && !a.krBack ? null : leg(pan, B, 44, T0 + KR_SERVED, L0, 0, w * 0.8);
    }
    const t1 = L0 + KR_FLY[1], pan2 = { x: pan.x + dir * 4, y: pan.y, fy }, b = a.blows[1]; if (t < t1) return leg(B, pan2, 34, L0 + H[0], t1, 1, -w * 1.3);
    const L1 = b ? b.L : t1 + KR_FLY[2];
    if (a.krBack < 2 || t <= L1 + H[1]) {
      if (b && t > L1 && b.grade && a.krBack < 2) { if (b.key !== 'dodge' || b.grade === 'miss') return null; const k = clamp((t - L1) / 0.26, 0, 1); return k >= 1 ? null : { x: B.x + dir * 60 * k, y: lerp(B.y, B.fy - 7, k * k), ang: w * (t - L1), fl: 0.2, fy: B.fy, n: 3 }; }
      return t > L1 + 0.2 && a.krBack < 2 ? null : leg(pan2, B, 15, t1, L1, 2, w * 1.8);
    }
    const home = { x: a.actor.x + dir * 4, y: fy - 26, fy }, end = L1 + KR_FLY[3]; return t >= end ? null : leg(B, home, 26, L1 + H[1], end, 3, -w * 2);
  };
}

// ---------------------------------------------------------------- his moves
ART.kegrunner.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av) return;
  const id = a.id, T0 = a.t0, live = i => !(a.done && i >= a.bi), play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), shake = (t0, amp, len = 0.12) => { V.shake = { t0, amp, dir, len }; };
  const tv = b => V.of(b.tgt || a.target), spark = (p, T, n = 9, dx = dir) => Fx.sparks({ x: p.x, y: p.y, dx, dy: -0.6, n, speed: 150, t0: T, tones: KRF_FUSE });
  const take = T => { if (due('tk' + T, T0 + T)) play('krRattle', T0 + T); }, light = T => { if (due('li' + T, T0 + T)) { play('krFizz', T0 + T, { d: 0.9 }); const p = krAt(a, T0 + T, G => G.candle); spark({ x: p.x + dir * 2, y: p.y - 6 }, T0 + T, 7); } };
  // (it goes off in front of whoever it was for, unless they got out of its way: then behind them)
  const burst = (b, k, late) => { const v = tv(b); if (!v || !b.grade) return; const out = b.key === 'dodge' && b.grade !== 'miss', T = b.L + (out ? late : 0.02); krBoomAt(V, v.u.x + (out ? dir * 54 : -dir * 9), v.u.y - (out ? 12 : 19), v.u.y, T, out ? k * 0.85 : b.grade === 'clean' ? k * 0.8 : k); };
  const bat = (T, i) => { const p = krAt(a, T, G => G.pan), h = krAt(a, T, G => G.s1); play('krBat', T, { i }); Fx.kind('krSwipe', { x: h.x, y: h.y + 2, dir, up: true, r: 37, t0: T - 0.07, life: 0.26 }); Fx.star({ x: p.x, y: p.y, t0: T, size: 8 }); spark(p, T, 16 + 5 * i); shake(T, 1.6 + i * 0.8); Fx.dust({ x: av.u.x - dir * 8, y: av.u.y, dir: -dir, n: 5, t0: T }); };

  if (id === 'krServe') {
    take(0.34); light(0.8);
    if (due('fl', T0 + 1.1)) Fx.kind('krFlight', { P: krServePath(V, a, dir), t0: T0 + 1.1, life: 5 });
    if (due('bo', T0 + 1.25)) { play('krKnock', T0 + 1.25); const p = krAt(a, T0 + 1.25, G => G.pan); Fx.dust({ x: p.x, y: av.u.y, dir, n: 4, t0: T0 + 1.25 }); }
    if (due('b0', T0 + KR_SERVED)) bat(T0 + KR_SERVED, 0);
    a.blows.forEach((b, i) => {
      const back = a.krBack > i; if (due('h' + i, b.L + 0.03) && live(i)) { if (back) return; if (b.grade) burst(b, i ? 1.15 : 1, 0.28); else a.krWait = i; }
      if (a.krWait === i && b.grade) { a.krWait = null; if (!back) burst(b, i ? 1.15 : 1, 0.28); }
    });
    if (a.krBack && due('b1', a.blows[0].L + KR_FLY[1])) bat(a.blows[0].L + KR_FLY[1], 2);
  }
  if (id === 'krRoll') {
    if (due('st', T0 + 0.2)) { play('krKnock', T0 + 0.2, { iron: 1 }); Fx.dust({ x: av.u.x + dir * 20, y: av.u.y, dir, n: 3, t0: T0 + 0.2 }); }
    if (!a.krRows) {          // which keg each blow is, and where each one comes to rest
      a.krRows = a.blows.map((b, j) => ({ b, i: a.krPerm ? a.krPerm[j] : j })); const seen = new Map(); for (const r of a.krRows) { const k = seen.get(r.b.tgt) || 0; r.off = k ? 15 : 0; seen.set(r.b.tgt, k + 1); }
    }
    for (const r of a.krRows) {
      const T = T0 + KR_BOWL[r.i], b = r.b; if (!due('r' + r.i, T)) continue; const P0 = krAt(a, T, G => G.held), go = 1.25;
      play('krRoll', T + 0.1); play('krFizz', T, { d: 1.2 });
      const P = s => { if (s < T || (s >= b.L && (b.grade || s > b.L + 0.2))) return null; const u = r.u || (r.u = b.tgt || a.target), w = b.tgt && b.tgt !== u ? (r.w = r.w || { u: b.tgt, t: s }) : r.w, g = w ? smooth(clamp((s - w.t) / 0.35, 0, 1)) : 0, X = lerp(u.x, w ? w.u.x : 0, g) - dir * (13 + r.off), uy = lerp(u.y, w ? w.u.y : 0, g), k = clamp((s - T) / go, 0, 1), e = 1 - Math.pow(1 - k, 1.9), dr = clamp((s - T) / 0.09, 0, 1), fy = lerp(av.u.y, uy + (r.off ? 5 : 1), e), x = lerp(P0.x, X, e); return { x, y: lerp(P0.y, fy - 6, dr * dr), fy: fy + 1, ang: -90 + dir * 360 * Math.max(1, Math.round(Math.abs(X - P0.x) / 60)) * e, fl: clamp((b.L - s) / 1.9, 0.05, 1.8), n: 0, calm: k >= 1 }; };
      (V.props || (V.props = [])).push({ F: V.F, t0: T, t1: b.L + 0.4, y: s => (P(s) || { fy: 0 }).fy + 1, draw: (q, s) => FX_KINDS.krFlight(q, { P, hit: b.L }, 0, s - T, s) });
      Fx.dust({ x: P0.x, y: av.u.y, dir: -dir, n: 4, t0: T + 0.05 });
    }
    for (const j of [0, 1, 2]) take(+(KR_BOWL[j] - 0.3).toFixed(2));
    a.blows.forEach((b, i) => { if (due('h' + i, b.L + 0.02) && live(i)) { const v = tv(b); if (!v) return; krBoomAt(V, v.u.x - dir * 12, v.u.y - 10, v.u.y + 1, b.L, i === 2 ? 1.1 : 0.95); } });
  }
  if (id === 'krRide') {
    const b = a.blows[0], B = T0 + KR_BLAST, v = tv(b); take(0.34);
    if (due('se', T0 + 0.5)) { play('krKnock', T0 + 0.5); Fx.dust({ x: av.u.x, y: av.u.y, dir, n: 4, t0: T0 + 0.5 }); }
    for (const [k, T] of [['p1', 1.12], ['p2', 1.32]]) if (due(k, T0 + T)) { play('krTap', T0 + T); if (k === 'p1') play('krFizz', T0 + T, { d: 0.75 }); }
    if (due('bl', B)) { krBoomAt(V, av.u.x, av.u.y - 8, av.u.y, B, 1.15); play('krFlyOff', B); Fx.kind('krTrail', { P: s => s < b.L - 0.02 ? krAt(a, s, G => ({ x: -6, y: -G.air - 8 })) : null, run: b.L - B, r: 8, t0: B, life: 1.4 }); }
    if (due('wh', b.L - 0.22)) play('krFall', b.L - 0.22);
    if (v && live(0) && due('h0', b.L)) { const x = v.u.x - dir * 10, fy = v.u.y; play('krSlam', b.L); Fx.kind('krFloorRing', { x, y: fy + 1, r: 34, t0: b.L, life: 0.42, floor: true, seed: 5 }); Fx.star({ x, y: fy - 14, t0: b.L, size: 11 }); spark({ x, y: fy - 10 }, b.L, 22); for (const s of [1, -1]) Fx.dust({ x, y: fy, dir: s, n: 9, t0: b.L }); Fx.kind('syChips', { x, y: fy - 3, fy, n: 13, sp: 170, up: 190, T: ['#0c0a10', '#2c2834', '#4c4654', '#8a8494'], t0: b.L, life: 1.3, seed: 8 }); const h = krAt(a, b.L, G => G.s1); Fx.kind('krSwipe', { x: h.x, y: h.y, dir, r: 40, t0: b.L - 0.08, life: 0.3 }); shake(b.L, 5.4, 0.34); }
  }
  if (id === 'krDust') {
    const K = T0 + 0.96; take(0.34); if (due('se', T0 + 0.5)) play('krKnock', T0 + 0.5);
    if (due('ki', K)) {
      const x0 = av.u.x + dir * 15, y0 = av.u.y, X = av.u.x + dir * 74; play('krKnock', K); play('krRoll', K, { d: 0.3 }); play('krBreak', K + 0.36); play('krSpill', K + 0.3);
      Fx.kind('krFlight', { P: s => { const k = (s - K) / 0.36; return k < 0 || k > 1 ? null : { x: lerp(x0, X, k), y: y0 - 6 - 13 * Math.sin(Math.PI * k), fy: y0, ang: -90 + dir * 430 * k, n: 0 }; }, t0: K, life: 0.5 });
      Fx.star({ x: x0, y: y0 - 7, t0: K, size: 5 }); Fx.kind('krHoops', { x: X, y: y0 - 8, fy: y0, n: 2, t0: K + 0.36, life: 2.6, seed: 4 }); Fx.kind('syChips', { x: X, y: y0 - 8, fy: y0, n: 14, sp: 130, up: 140, T: KRF_STAVE, t0: K + 0.36, life: 1.7, big: 1.6, seed: 6 }); shake(K + 0.36, 1.8, 0.16);
      for (let i = 0; i < 13; i++) Fx.kind('krPuff', { x: X, y: y0 - 4, tx: X + (hash2(i, 1, 7) - 0.5) * 330, r: 7 + 7 * hash2(i, 2, 7), t0: K + 0.36 + 0.02 * i, life: 0.8 + 0.5 * hash2(i, 3, 7), seed: i });
    }
  }
  if (id === 'krFeed') {
    take(0.34); light(0.8); const u = a.krBug, K = T0 + 1.14, E = T0 + 1.72;
    if (u && due('to', K)) { const p = krAt(a, K, G => G.pan), o = V.of(u), d2 = V.dirOf(u), M = { x: u.x + d2 * 44, y: u.y - 26, fy: u.y }, aim = () => { if (o && o.p && o.p.hx != null) { const h = mcHeadPts(o.p).mouth; M.x = o.x - d2 * h.x; M.y = u.y + h.y; } return M; }; play('krBat', K, { i: 0, soft: 1 }); Fx.kind('krFlight', { P: s => { if (s < K || s > E) return null; const k = (s - K) / (E - K), q = krArc(p, aim(), 40, k); return { x: q.x, y: q.y, fy: q.fy, ang: -90 + dir * 540 * k, fl: 0.7, n: 0 }; }, t0: K, life: 0.7 }); spark(p, K, 8, 0); if (o) { play('krGulp', E); o.hit = { t0: E, amp: 2.5, dir, fl: 0.3, hold: 0.02 }; spark(M, E, 10, 0); } }
  }
  if (id === 'krLoad') {
    for (const [k, T] of [['a', 0.5], ['b', 0.84], ['c', 1.18]]) if (due(k, T0 + T)) { play('krTap', T0 + T, { iron: 1 }); const x = av.u.x + dir * 20; Fx.sparks({ x, y: av.u.y - 2, dx: 0, dy: -1, n: 5, speed: 80, t0: T0 + T, tones: ['#ffffff', '#ffe08a', '#ff8c28'] }); }
    if (due('ct', T0 + 0.72)) krCart(V, av, T0 + 0.72, T0 + 1.36, T0 + 2.16, s => clamp(KR_FULL - Math.floor((s - (T0 + 1.42)) / 0.12) - 1, 0, KR_FULL), dir);
    for (let i = 0; i < KR_FULL; i++) if (due('k' + i, T0 + 1.42 + i * 0.12)) { play('krKnock', T0 + 1.42 + i * 0.12, { i }); Fx.dust({ x: av.u.x - dir * 8, y: av.u.y, dir: -dir, n: 2, t0: T0 + 1.42 + i * 0.12 }); }
  }
};
// powder thrown out of the keg, hanging black in the air and going out along the floor
FX_KINDS.krPuff = (q, e, u, dt) => { const k = easeOut(u); krCloud(q, lerp(e.x, e.tx, k), e.y - 13 * Math.sin(Math.PI * Math.min(1, u * 1.2)) * hash2(e.seed, 4, 1) - 4, e.r * (0.6 + 0.8 * k), smooth(u) * 0.9, ['#4a4458', '#2a2434', '#14101c'], e.seed, dt); };
// the mine cart: in from behind him to his back (t0 to t1), stands, and away again from t2
function krCart(V, av, t0, t1, t2, n, dir) {
  const E = LIFE.edge(av, 60), X = t => av.u.x - dir * 46 - dir * Math.abs(E) * (t < t1 ? Math.pow(1 - clamp((t - t0) / (t1 - t0), 0, 1), 1.5) : Math.pow(clamp((t - t2) / 0.9, 0, 1), 1.7)), y = av.u.y - 5;
  Sfx.play('krCart', Math.max(0, t0 - V.F.t), { d: t1 - t0 }); Sfx.play('krKnock', Math.max(0, t1 - V.F.t), { iron: 1 }); Sfx.play('krCart', Math.max(0, t2 - V.F.t), { d: 0.8 });
  (V.props || (V.props = [])).push({ F: V.F, t0, t1: t2 + 0.95, y: () => y, draw: (q, t) => krDrawCart(q, X(t), y, n(t), t, t < t1 || t > t2) });
}

// ---------------------------------------------------------------- what happens outside his own moves
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), u = e.unit, v = u ? this.of(u) : null, T = e.t;
    if (e.type === 'krBack') {
      const a = e.act, b = a.blows[e.i], H = a.krHold || (a.krHold = [0, 0]); if (b) H[e.i] = clamp(T - b.L, 0, 0.3); Sfx.play('krBat', 0, { i: 1 + e.i });
      if (v) { const d = this.dirOf(a.actor); Fx.sparks({ x: v.x - d * 10, y: v.u.y - 20, dx: -d, dy: -0.7, n: 18, speed: 210, t0: T, tones: KRF_FUSE }); this.num(u, null, 0, e.i ? 'SENT HOME' : 'SENT BACK', 'weak', T + 0.05); }
    }
    if (e.type === 'krHome' && v) {
      const d = this.dirOf(u); krBoomAt(this, u.x + d * 4, u.y - 24, u.y, T, 1.2, { hoops: 3, light: 0.35 });
      for (let i = 0; i < e.kegs; i++) krBoomAt(this, u.x - d * (10 + 9 * (i % 3)) + (hash2(i, 1, 3) - 0.5) * 18, u.y - 16 - 13 * (i >> 1), u.y, T + 0.09 + 0.085 * i, 0.62 + 0.09 * i, { soot: 0, hoops: i % 2 ? 2 : 1, light: 0.1 });
      this.num(u, null, 0, e.dmg, 'counter', T + 0.06, { by: e.by }); v.hit = { t0: T, amp: 8, dir: -d, fl: 1.1, hold: 0.05 }; v.flashT = T; this.shake = { t0: T, amp: 7, dir: 0, len: 0.6 }; if (!u.down) this.breaks(u, T + 0.42);
    }
    if (e.type === 'krPowder' && v) { const d = this.dirOf(u); this.krDustFx = Fx.kind('krPowder', { x: u.x + d * 74, t0: T + 0.34, life: 1e6, floor: true }); this.num(u, null, 0, 'POWDER', 'weak', T + 0.5); }
    if (e.type === 'krWash') { const D = this.krDustFx; if (D) { D.wash = T; D.life = T - D.t0 + 0.7; this.krDustFx = null; } Sfx.play('krWash', 0); for (let i = 0; i < 9; i++) Fx.kind('ntRings', { x: 150 + i * 44, y: FIGHT_Y + (i % 3 - 1) * 12, r: 24, k: 2, t0: T + i * 0.06, life: 0.6 }); }
    if (e.type === 'krFlash') {
      const D = this.krDustFx, a = this.F.act, x = a && a.target ? a.target.x : 340; if (D) { D.burn = T; D.bx = x; D.life = T - D.t0 + 0.6; this.krDustFx = null; } Sfx.play('krFlash', 0);
      // (the powder goes up a heap at a time, running out both ways from where it caught)
      for (let i = 0; i < 40; i++) {
        const X = 124 + 11 * i + (hash2(i, 1, 6) - 0.5) * 12, y = FIGHT_Y + [-20, 14, -4, 24, -13, 6][i % 6] + (hash2(i, 2, 6) - 0.5) * 7, r = 15 + 11 * hash2(i, 3, 6), t0 = T + Math.abs(X - x) / 900 + 0.05 * hash2(i, 4, 6), life = 0.5 + 0.25 * hash2(i, 5, 6);
        (this.props || (this.props = [])).push({ F: this.F, t0, t1: t0 + life, y: () => y, draw: (q, t) => { const dt = t - t0; if (dt >= 0 && dt < life) FX_KINDS.krBoom(q, { x: X, y: y - r * 0.45, fy: y, r, seed: i + 2 }, 0.16 + 0.84 * dt / life, dt); } });
        if (i % 4 === 0) Sfx.play('krPop', Math.max(0, t0 - T), { i: i / 4 });
      }
      this.lights.push({ x, y: FIGHT_Y - 10, r: 240, col: [255, 150, 70], a: 0.3, t0: T, life: 0.8 }); this.shake = { t0: T, amp: 5, dir: 0, len: 0.5 }; for (const h of e.hits) krHurtNum(this, h, T + 0.06 + Math.abs(h.unit.x - x) / 900);
    }
    if (e.type === 'krEaten' && v) { v.krGlow = Fx.kind('krGlow', { v, t0: T, life: 1e6 }); this.num(u, null, 0, 'ATE A KEG', 'weak', T + 0.1); }
    if (e.type === 'krBelly' && v) {
      if (v.krGlow) { v.krGlow.life = 0; v.krGlow = null; } krBoomAt(this, v.x, u.y - 14, u.y, T, 1.4, { hoops: 3 }); if (e.dmg) krHurtNum(this, { unit: u, dmg: e.dmg }, T + 0.03); for (const h of e.hits) krHurtNum(this, h, T + 0.12);
    }
    // after a blow lands on him between moves, he checks the kegs
    if (e.type === 'actEnd' && e.act && e.act.actor.side === 'hero' && e.act.target && krIs(e.act.target) && !e.act.target.down && e.act.blows.some(b => b.dmg > 0)) { const n = this.of(e.act.target); if (n && !(n.krCount > this.F.t - 4)) { n.krCount = this.F.t + 0.25; Sfx.play('krTap', 0.75); Sfx.play('krTap', 1.2); } }
    return r;
  };
}

// the pictures of the fire are made one a frame from the start of his fight, so the first big bang costs nothing
{
  const todo = []; for (const r of [28, 24, 20, 16, 36, 32, 40]) for (let i = 0; i < 48; i++) todo.push([r, Math.floor(i / 16), i % 16]);
  const up0 = View.update;
  View.update = function (t) { const r = up0.call(this, t); if (todo.length && this.F && this.F.units.some(krIs)) { const b = todo.shift(); krBall(b[0], b[1], b[2]); } return r; };
}

// ---------------------------------------------------------------- his entrance and his fall
// A bang, and there he is in the smoke of it with his fingers in his ears. He coughs, waves it off, and the cart he forgot about
// rolls into the back of him.
ARRIVE.kegrunner = {
  len: 2.9, keys: [[0, 'arCrouch', 0], [0.55, 'arCrouch', 0], [0.78, 'arCough', 0.2], [0.9, 'arCoughB', 0.1], [1.02, 'arCough', 0.1, 'in'], [1.14, 'arCoughB', 0.1], [1.36, 'arWave', 0.2], [1.5, 'arWaveB', 0.13], [1.64, 'arWave', 0.13], [1.8, 'arWaveB', 0.13], [1.98, 'loSet', 0.16], [2.12, 'arBump', 0.08, 'out'], [2.32, 'arBump', 0], [2.7, 'idle', 0.34]],
  at(v, s) { return { dx: 0, dy: 0, alpha: s > 0.1 ? 1 : 0 }; },
  cues: [
    [0.0, (V, v, t) => { v.krHole = t; krBoomAt(V, v.u.x, v.u.y - 18, v.u.y, t, 1.5, { hoops: 1 }); for (let i = 0; i < 10; i++) Fx.kind('krSmoke', { x: v.u.x + (hash2(i, 1, 2) - 0.5) * 44, y: v.u.y - 6 - 34 * hash2(i, 2, 2), r: 11 + 8 * hash2(i, 3, 2), t0: t + 0.12 + 0.02 * i, life: 1.1 + 0.6 * hash2(i, 4, 2), seed: i }); }],
    [0.78, () => Sfx.play('krCough')], [1.02, () => Sfx.play('krCough', 0, { i: 1 })], [1.4, () => Sfx.play('krWave')],
    [1.5, (V, v, t) => krCart(V, v, t, t + 0.6, t + 1.1, () => 6, V.dirOf(v.u))], [2.12, () => Sfx.play('krRattle')],
    [2.5, (V, v, t) => { Sfx.play('krFizz', 0, { d: 0.2 }); const s = V.dirOf(v.u); Fx.star({ x: v.u.x + s * 6, y: v.u.y - 57, t0: t, size: 4 }); }]],
};
FX_KINDS.krSmoke = (q, e, u, dt) => krCloud(q, e.x + 12 * u * (hash2(e.seed, 5, 1) - 0.5), e.y - 26 * u * (0.5 + hash2(e.seed, 6, 1)), e.r * (0.8 + 0.7 * u), smooth(u) * 0.95, KRF_SMOKE, e.seed, dt);
// Down on his backside. One fuse is still burning behind him. He sees it, sticks his fingers in his ears and waits. It fizzles.
FALL.kegrunner = {
  len: 3.9, lie: 0.2, keys: [[0, 'flHit', 0.1, 'out'], [0.2, 'flHit', 0], [0.5, 'flSit', 0.3, 'in'], [0.95, 'flSit', 0], [1.16, 'flSee', 0.2], [1.42, 'flSee', 0], [1.58, 'flEars', 0.14], [2.45, 'flEars', 0], [2.7, 'flPeek', 0.25], [3.1, 'flPeek', 0], [3.45, 'flDone', 0.35, 'in'], [3.9, 'flDone', 0]],
  cues: [[0.0, (V, v, t) => { v.krFall = t; Sfx.play('krRattle'); }],
    [0.5, (V, v, t) => { Sfx.play('krSit'); for (const s of [1, -1]) Fx.dust({ x: v.u.x, y: v.u.y, dir: s, n: 5, t0: t }); }],
    [0.85, () => Sfx.play('krFizz', 0, { d: 1.4 })],
    [2.3, (V, v, t) => { Sfx.play('krDud'); const s = V.dirOf(v.u); for (let i = 0; i < 3; i++) Fx.kind('krSmoke', { x: v.u.x - s * (20 + 3 * i), y: v.u.y - 52 - 3 * i, r: 4, t0: t + 0.08 * i, life: 1, seed: i + 3 }); }]],
};

// ---------------------------------------------------------------- sounds: wood, iron hoops, powder
Object.assign(SOUNDS, {
  krStep(S, t) { S.thump(t, { f0: 130, f1: 52, dur: 0.09, gain: 0.14 }); S.burst(t + 0.01, { dur: 0.03, f: 500, q: 1.5, gain: 0.05 }); },
  krRattle(S, t) { for (let i = 0; i < 4; i++) { S.thump(t + i * 0.045, { f0: 260 + 60 * Math.random(), f1: 130, dur: 0.05, gain: 0.07 }); S.burst(t + i * 0.045, { dur: 0.025, f: 900, q: 4, gain: 0.05 }); } },
  krKnock(S, t, o = {}) { const k = 1 + 0.07 * (o.i || 0); S.thump(t, { f0: 290 * k, f1: 120 * k, dur: 0.1, gain: 0.26 }); S.burst(t, { dur: 0.04, f: 720 * k, q: 3, gain: 0.16 }); if (o.iron) S.ring(t, { f: 480, dur: 0.22, gain: 0.05, parts: [1, 2.4, 3.9] }); },
  krTap(S, t, o = {}) { S.burst(t, { dur: 0.03, f: 640, q: 3, gain: 0.13 }); S.thump(t, { f0: 220, f1: 120, dur: 0.05, gain: 0.12 }); if (o.iron) S.ring(t, { f: 900, dur: 0.25, gain: 0.07, parts: [1, 2.63, 4.1] }); },
  krFizz(S, t, o = {}) { const d = o.d || 0.8; S.noise(t, d, { filter: 'bandpass', f0: 5200, f1: 6800, q: 1.2, gain: 0.05, attack: 0.02 }); for (let i = 0; i < d * 16; i++) S.burst(t + i / 16 + Math.random() * 0.03, { dur: 0.012, f: 4200 + 2600 * Math.random(), q: 3, gain: 0.045 }); },
  // the flat of a coal shovel on a full keg
  krBat(S, t, o = {}) { const i = o.i || 0, k = 1 + 0.12 * i, g = o.soft ? 0.5 : 1; S.burst(t, { dur: 0.05, f: 1300 * k, q: 1, gain: 0.3 * g }); S.thump(t, { f0: 240 * k, f1: 70, dur: 0.16, gain: 0.4 * g }); S.ring(t, { f: 520 * k, dur: 0.5, gain: 0.11 * g, parts: [1, 2.31, 3.87] }); S.swish(t + 0.02, { dur: 0.22, f0: 600, fp: 1900 * k, f1: 500, q: 1, gain: 0.12 * g, peak: 0.3 }); },
  krRoll(S, t, o = {}) { const d = o.d || 1.1; S.noise(t, d, { filter: 'lowpass', f0: 420, f1: 180, gain: 0.16, attack: 0.04 }); for (let i = 0; i < d * 11; i++) S.thump(t + i * i * 0.006 + i * 0.06, { f0: 150, f1: 90, dur: 0.04, gain: 0.07 }); },
  krBoom(S, t, o = {}) { const k = Math.min(1.5, o.k || 1); S.burst(t, { dur: 0.03, f: 2600, q: 0.6, gain: 0.34 }); S.thump(t, { f0: 170 / k, f1: 26, dur: 0.42 * k, gain: 0.6 }); S.noise(t, 0.7 * k, { filter: 'lowpass', f0: 3400, f1: 120, gain: 0.34, attack: 0.002 }); S.noise(t + 0.08, 0.9 * k, { filter: 'bandpass', f0: 420, f1: 110, q: 0.7, gain: 0.14, attack: 0.05 }); S.debris(t + 0.16, 9, 0.6, 600, 1900, 0.045); S.ring(t + 0.5, { f: 760, dur: 0.3, gain: 0.03, parts: [1, 2.4, 3.9] }); },
  krFlyOff(S, t) { S.swish(t, { dur: 0.5, f0: 300, fp: 1500, f1: 2300, q: 1, gain: 0.2, peak: 0.6 }); S.tone(t, 0.42, { type: 'triangle', f0: 260, f1: 720, gain: 0.04, attack: 0.02 }); },
  krFall(S, t) { S.swish(t, { dur: 0.26, f0: 2200, fp: 1400, f1: 300, q: 1.2, gain: 0.2, peak: 0.5 }); },
  krSlam(S, t) { S.thump(t, { f0: 200, f1: 30, dur: 0.36, gain: 0.6 }); S.burst(t, { dur: 0.06, f: 1500, q: 0.8, gain: 0.34 }); S.ring(t, { f: 430, dur: 0.6, gain: 0.13, parts: [1, 2.31, 3.87] }); S.debris(t + 0.06, 14, 0.5, 400, 1500, 0.06); },
  krBreak(S, t) { for (let i = 0; i < 6; i++) S.burst(t + i * 0.018, { dur: 0.035, f: 500 + 900 * Math.random(), q: 2, gain: 0.18 }); S.thump(t, { f0: 260, f1: 70, dur: 0.14, gain: 0.3 }); S.ring(t + 0.12, { f: 820, dur: 0.4, gain: 0.04, parts: [1, 2.4, 3.9] }); },
  krSpill(S, t) { S.noise(t, 1.1, { filter: 'bandpass', f0: 3000, f1: 1500, q: 0.8, gain: 0.09, attack: 0.12 }); },
  krFlash(S, t) { S.noise(t, 0.9, { filter: 'lowpass', f0: 900, f1: 4200, gain: 0.3, attack: 0.05 }); S.thump(t + 0.05, { f0: 130, f1: 28, dur: 0.6, gain: 0.5 }); S.noise(t + 0.3, 0.8, { filter: 'bandpass', f0: 700, f1: 200, q: 0.7, gain: 0.16, attack: 0.08 }); for (let i = 0; i < 10; i++) S.burst(t + i * 0.05, { dur: 0.02, f: 3000 + 2000 * Math.random(), q: 2, gain: 0.07 }); },
  krPop(S, t, o = {}) { S.thump(t, { f0: 150 - 5 * (o.i || 0), f1: 40, dur: 0.16, gain: 0.2 }); S.noise(t, 0.2, { filter: 'lowpass', f0: 2400, f1: 260, gain: 0.12, attack: 0.002 }); },
  krWash(S, t) { S.noise(t, 0.8, { filter: 'bandpass', f0: 700, f1: 1900, q: 0.8, gain: 0.16, attack: 0.12 }); for (let i = 0; i < 5; i++) S.drop(t + 0.1 + i * 0.1, 700 + 130 * i, 0.04); S.noise(t + 0.2, 0.5, { filter: 'highpass', f0: 4000, f1: 5000, gain: 0.04, attack: 0.1 }); },
  krGulp(S, t) { S.burst(t, { dur: 0.04, f: 700, q: 1, gain: 0.26 }); S.thump(t + 0.02, { f0: 190, f1: 60, dur: 0.16, gain: 0.3 }); S.tone(t + 0.14, 0.16, { type: 'sine', f0: 320, f1: 110, gain: 0.1, attack: 0.02 }); },
  krCart(S, t, o = {}) { const d = o.d || 0.6; S.noise(t, d, { filter: 'bandpass', f0: 320, f1: 520, q: 1.2, gain: 0.14, attack: 0.08 }); for (let i = 0; i < d * 9; i++) S.ring(t + i / 9, { f: 640 + 50 * (i % 2), dur: 0.07, gain: 0.025, parts: [1, 2.7] }); },
  krCough(S, t, o = {}) { const k = o.i ? 0.9 : 1; S.noise(t, 0.12, { filter: 'bandpass', f0: 900 * k, f1: 420 * k, q: 1.6, gain: 0.2, attack: 0.004 }); S.tone(t, 0.1, { type: 'sawtooth', f0: 150 * k, f1: 95 * k, gain: 0.05, attack: 0.004 }); },
  krWave(S, t) { for (let i = 0; i < 3; i++) S.swish(t + i * 0.14, { dur: 0.13, f0: 400, fp: 900, f1: 400, q: 1, gain: 0.06, peak: 0.5 }); },
  krSit(S, t) { S.thump(t, { f0: 150, f1: 40, dur: 0.22, gain: 0.4 }); for (let i = 0; i < 4; i++) S.burst(t + 0.04 + i * 0.05, { dur: 0.03, f: 700, q: 3, gain: 0.08 }); },
  krDud(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 2600, f1: 500, q: 1.4, gain: 0.1, attack: 0.01 }); S.tone(t + 0.03, 0.2, { type: 'sine', f0: 300, f1: 130, gain: 0.05, attack: 0.02 }); },
});
