'use strict';
// THE NIGHT CLERK'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: nightclerk-moves.js; body: nightclerk.js; doors, keys, light: porter.js).
//
// What is his: hotel doors with a number on them and warm light under them, a line of paper that signs you in, a red carpet, and brass keys. Light always
// comes from the other side of a door, low down, so an open one throws it across the floor.

const NCK_PAPER = ['#e6d4a4', '#ccb684', '#a08a5c', '#54442c'], NCK_INK = ['#0c1030', '#28346c', '#5870c0'], NCK_RUG = ['#2c0610', '#6c1020', '#a8202c', '#d84c44', '#ffb48c'], NCK_NUM = [12, 31, 27, 44, 19, 8, 63];

// ---------------------------------------------------------------- Your Key, Late Fee: a room key as tall as you are goes in, and turns
TWN_SHAPES.push(() => {
  Object.assign(EN_LIFE, { enKey: 0.72, enDoor: 0.78, enTear: 0.72, enRug: 0.7 }); EN_FLOOR.add('enRug');
  Object.assign(FX_KINDS, {
    // a big key drives into you, turns a quarter, and the light comes out of the lock
    enKey: EnPaint.wrap((q, e, u, dt) => {
      const T = e.T, R = e.R, fade = bxFade(u, 0.6), g = bxPop(dt, 0.06), tu = easeOut(clamp((dt - 0.07) / 0.12, 0, 1)), d = e.dir, a = (e.a ?? 0.35) * d, c = Math.cos(a) * d, s = Math.sin(a) * d, P = (x, y) => [e.x + (x * c - y * s * d) * 1, e.y + x * s * d * d + y * c * d], f = lerp(0.25, 1, tu), L = R * 0.98 * g;
      // the bow (a ring with a cross in it), the shank, the bit that comes round as it turns
      const r = R * 0.3, B = Array.from({ length: 19 }, (_, i) => { const an = i / 18 * TAU, p = P(-L - r * 0.4 + Math.cos(an) * r, Math.sin(an) * r * lerp(0.55, 1, tu)); return [p[0], p[1], 2.5]; }); bxStroke(q, B, T, fade, e.seed); bxStroke(q, [[...P(-L + r * 0.5, 0), 3], [...P(L * 0.2, 0), 2.6], [...P(L * 0.86, 0), 2.2]], T, fade, e.seed + 1);
      for (const [x, h, w] of [[0.42, 0.42, 3], [0.62, 0.3, 2.4], [0.8, 0.46, 3]]) bxStroke(q, [[...P(L * x, 0), w], [...P(L * x, R * h * f), w * 0.9]], T, fade, e.seed + 2 + x * 9); bxStroke(q, [[...P(L * 0.38, R * 0.44 * f), 1.6], [...P(L * 0.84, R * 0.46 * f), 1.6]], T, fade, e.seed + 7);
      if (dt > 0.1) for (let i = 0; i < 5; i++) bxShard(q, ...P(L * 0.6, 0), Math.atan2(s, c) + (i - 2) * 0.42, R * (0.5 + 0.3 * hash2(i, e.seed, 2)) * easeOut(clamp((dt - 0.1) / 0.1, 0, 1)), 3.2, T, fade + 0.15, e.seed + 20 + i); bxChips(q, e.x, e.y, e.dir > 0 ? 0 : Math.PI, 1.5, 9, 8, R, dt - 0.08, 0.4, T, e.seed + 9);
    }),
    // a door, slammed on you: its edge, its two panels and the number come out of the bang and go to splinters
    enDoor: EnPaint.wrap((q, e, u, dt) => {
      const T = e.T, R = e.R, fade = bxFade(u, 0.5), g = bxPop(dt, 0.06), w = R * 0.44 * g, h = R * 0.92 * g, k = 0.12 * e.dir, B = (x0, y0, x1, y1, W, n) => { const p = (x, y) => [e.x + x + y * k, e.y + y + x * 0.1 * e.dir, W]; bxStroke(q, [p(x0, y0), p(x1, y0)], T, fade, e.seed + n); bxStroke(q, [p(x1, y0), p(x1, y1)], T, fade, e.seed + n + 1); bxStroke(q, [p(x1, y1), p(x0, y1)], T, fade, e.seed + n + 2); bxStroke(q, [p(x0, y1), p(x0, y0)], T, fade, e.seed + n + 3); };
      B(-w, -h, w, h, 2.8, 1); B(-w * 0.62, -h * 0.8, w * 0.62, -h * 0.18, 1.3, 9); B(-w * 0.62, h * 0.06, w * 0.62, h * 0.8, 1.3, 14); enBall(q, e.x + w * 0.72 * e.dir, e.y + h * 0.02, 3.4, EN.gold, fade, e.seed);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.3, r0 = R * (0.72 + 0.25 * (i % 2)); bxShard(q, e.x + Math.cos(a) * r0 * 0.8, e.y + Math.sin(a) * r0, a, R * 0.34 * easeOut(clamp(dt / 0.1, 0, 1)), 3, T, fade + 0.1, e.seed + 30 + i); } bxChips(q, e.x, e.y, 0, 6.28, 12, 10, R * 1.1, dt, 0.5, T, e.seed + 5, 120);
    }),
    // paper torn off you: long strips that spin away, curling
    enTear: EnPaint.wrap((q, e, u, dt) => {
      const T = e.T, R = e.R, fade = bxFade(u, 0.66), g = easeOut(clamp(dt / 0.12, 0, 1)); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.4 * hash2(i, e.seed, 1), D = R * (0.5 + 0.7 * easeOut(clamp(dt / 0.4, 0, 1))) * (0.7 + 0.5 * hash2(i, e.seed, 2)), L = R * (0.5 + 0.35 * hash2(i, e.seed, 3)) * g, x = e.x + Math.cos(a) * D * 0.7, y = e.y + Math.sin(a) * D * 0.66 + 40 * dt * dt, P = []; for (let j = 0; j <= 7; j++) { const z = j / 7 - 0.5, b = a + 1.2 + 1.7 * z + dt * 5 * (i % 2 ? 1 : -1); P.push([x + Math.cos(b) * L * z, y + Math.sin(b) * L * z + Math.sin(z * 7 + dt * 16 + i) * 3.4, 2.6 * (1 - Math.abs(z))+ 1.2]); } bxStroke(q, P, T, fade, e.seed + i, 1); }
      bxChips(q, e.x, e.y, 0, 6.28, 16, 6, R * 1.2, dt, 0.55, T, e.seed + 3, 30);
    }),
    // the carpet comes up under you: a fold of it, with its gold edge, and dust out from both ends
    enRug: EnPaint.wrap((q, e, u, dt) => {
      const T = e.T, R = e.R, fade = bxFade(u, 0.55), g = bxPop(dt, 0.07) * (1 - 0.5 * smooth(clamp((dt - 0.1) / 0.4, 0, 1))); for (const [k, w, C] of [[1, 3.2, T], [0.82, 1.5, EN.gold], [0.56, 2.4, T]]) { const P = []; for (let i = 0; i <= 12; i++) { const z = i / 12 * 2 - 1; P.push([e.x + z * R * (0.5 + 0.44 * k), e.y - Math.pow(Math.cos(z * Math.PI / 2), 1.6) * R * 1.08 * k * g + (1 - k) * 5, w * (1 - 0.5 * Math.abs(z))]); } bxStroke(q, P, C, fade, e.seed + k * 10); }
      for (const s of [1, -1]) for (let i = 0; i < 3; i++) enPuff(q, e.x + s * (R * 0.8 + i * 12 * easeOut(u)), e.y - 4 - i * 4 * u, 7 - i, e.T, fade + i * 0.1, e.seed + i); 
    }),
  });
});

// ---------------------------------------------------------------- the paper
// a strip of paper along P ({x, y, w how wide, f 0..1: 1 we see its back}); ink from the front as far as `ink` (0..1 along it)
function nckPaper(q, P, ink, seed = 1) {
  let D = 0; for (let i = 1; i < P.length; i++) { const A = P[i - 1], B = P[i], L = Math.max(1, Math.abs(B.x - A.x), Math.abs(B.y - A.y)); for (let j = 0; j < L; j++) { const k = j / L, x = Math.round(lerp(A.x, B.x, k)), y = lerp(A.y, B.y, k), w = lerp(A.w, B.w, k), sl = (B.y - A.y) / Math.max(1, Math.abs(B.x - A.x)), back = lerp(A.f || 0, B.f || 0, k), y0 = Math.round(y - w / 2), h = Math.max(2, Math.round(w)), c = back > 0.5 ? 2 : sl > 0.5 ? 1 : sl < -0.6 ? 0 : 0; q.fillStyle = NCK_PAPER[c]; q.fillRect(x, y0, 1, h); q.fillStyle = NCK_PAPER[3]; q.fillRect(x, y0 - 1, 1, 1); q.fillRect(x, y0 + h, 1, 1); q.fillStyle = NCK_PAPER[Math.min(3, c + 1)]; q.fillRect(x, y0 + h - 1, 1, 1); D++; if (back < 0.5 && h > 4) { if (D % 9 < 6 && hash2(D >> 3, seed, 2) > 0.2) { q.fillStyle = '#a08a5c'; q.fillRect(x, y0 + 2, 1, 1); } const z = (i - 1 + k) / (P.length - 1); if (z < ink) { q.fillStyle = NCK_INK[(D >> 2) % 5 === 0 ? 2 : 0]; q.fillRect(x, Math.round(y + Math.sin(D * 0.55) * h * 0.22 + Math.sin(D * 0.21) * h * 0.12), 1, 2); } } } }
}
// the turns of it round somebody: k 0..1 how tight, half: which side of them (1 in front, -1 behind)
const nckCoil = (h, k, t, half, n = 3) => { const L = []; for (let s = 0; s < n; s++) { const P = [], r = lerp(27, 11 - s * 0.7, k), y = h.y - 12 - s * 11 + 3 * Math.sin(t * 5 + s) * (1 - k); for (let i = 0; i <= 9; i++) { const a = (half > 0 ? 0 : Math.PI) + i / 9 * Math.PI; P.push({ x: h.x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.3 + (i / 9 - 0.5) * 5 * half, w: 7.5, f: half < 0 ? 1 : 0 }); } L.push(P); } return L; };

// ---------------------------------------------------------------- the keys on you
function nckHung(V, h) {
  const st = [{}, {}, {}]; V.props.push({ F: V.F, t0: -1, t1: 1e9, nckOf: h, y: () => (V.of(h) && V.F.units.includes(h) ? (V.of(h).y || h.y) + 0.6 : 1e5), draw(q, t) {
    const n = nckKeysOn(h), v = V.of(h); if (!n || !v || h.down || !V.F.units.includes(h) || v.alpha < 0.3 || (v.lift || 0) > 14) return; const S = v.nckS || (v.nckS = { x: v.x, y: v.y, a: 0, va: 0, t }), dt = clamp(t - S.t, 0, 0.05), vx = dt > 0 ? (v.x - S.x) / dt : 0, vy = dt > 0 ? ((v.y + (v.lift || 0)) - S.y) / dt : 0; S.t = t; S.x = v.x; S.y = v.y + (v.lift || 0); S.va += (-S.a * 90 - S.va * 5 - clamp(vx, -400, 400) * 5 + clamp(vy, -300, 300) * 2 * (S.a >= 0 ? 1 : -1)) * dt; S.a = clamp(S.a + S.va * dt, -70, 70); const D = V.dirOf(h), y = v.y + (v.lift || 0) - 19;
    for (let i = 0; i < n; i++) { const T = v.nckHT && v.nckHT[i], k = T != null ? clamp((t - T) / 0.22, 0, 1) : 1; if (k < 1) continue; const x = Math.round(v.x - D * (i - 1) * 6 - D * 3), a = 90 + S.a * (1 + i * 0.12) + 5 * Math.sin(t * 2.3 + i * 1.4); clbStamp(q, st[i], String(Math.round(a / 6)), [-20, -8, 20, 22], () => twnKey({ x: 0, y: -2 }, Math.round(a / 6) * 6, 0.7, TWNK.brass, 1), x, y + (i === 1 ? 2 : 0), { rim: '#ffe8b8' }); if ((t * 0.9 + i * 0.37) % 1.9 < 0.07) Fx.star({ x: x, y: y + 8, t0: t, size: 3 }); }
  } });
}
// a key on its way, turning over and over
const nckFly = (A, B, t0, life, h = 26, o) => Fx.kind('edgThrow', Object.assign({ A, B, h, t0, life, spin: 3, box: [-18, -18, 18, 18], paint: an => { const u = castAt({ x: 0, y: 0 }, an); twnKey(u(-7), an, 0.95, TWNK.brass, 1); }, rim: '#fff2b0', tail: TWN_BRASS }, o));
function nckKeyFor(V, h, was, n, why, t) {
  const v = V.of(h); if (!v) return; if (!v.nckHT) v.nckHT = []; const D = V.dirOf(h), at = i => ({ x: v.x - D * (i - 1) * 7, y: v.y - 22 }), C = V.F.units.find(nckIs), c = C && V.of(C);
  if (n > was) for (let i = was; i < n; i++) { v.nckHT[i] = t; nckFly({ x: v.x + D * 30, y: v.y - 58 }, at(i), t, 0.22, 10); Sfx.play('nckHang', 0.2, { k: 1 + i * 0.12 }); edgDo(t + 0.22, 0.24, (q, u) => { const p = at(i); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + 0.4, r = 4 + 11 * easeOut(u); A1FX.ln(q, p.x + Math.cos(a) * r, p.y + 6 + Math.sin(a) * r, p.x + Math.cos(a) * (r + 4 * (1 - u)), p.y + 6 + Math.sin(a) * (r + 4 * (1 - u)), TWN_BRASS[j % 2], 1, 1); } }); }
  else for (let i = n; i < was; i++) { if (why === 'back' && c) { const e = c.nckHand || { x: c.x, y: c.y - 40 }; nckFly(at(i), { x: e.x, y: e.y }, t + 0.05, 0.42, 46); Sfx.play('twnKeys', 0.05, { n: 2, k: 1.3 }); Sfx.play('twnKeys', 0.46, { n: 4 }); } else nckFly(at(i), { x: v.x - 40 + i * 40, y: v.y + 4 }, t, 0.4, 50, { fade: true }); }
}

// ---------------------------------------------------------------- the carpet
function nckRugPic() {
  let st = nckRugPic.st; if (st) return st; const W = 96, H = 92, c = document.createElement('canvas'); c.width = W; c.height = H; const g = a4Ink(c); st = nckRugPic.st = { c, W, H };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(y, H - 1 - y), X = ((x + 4) % 48) - 24, Y = (y - H / 2) * 1.5, d = Math.abs(X) + Math.abs(Y), n = hash2(x, y, 4); let k = e < 2 ? NCK_RUG[0] : e < 5 ? TWN_R.brass[e === 2 ? 3 : 2] : e < 7 ? NCK_RUG[0] : e === 9 ? TWN_R.brass[1] : null; if (!k) k = d < 5 ? TWN_R.brass[2] : d > 12 && d < 15 ? TWN_R.brass[(X + Y) % 2 ? 1 : 2] : d < 12 ? NCK_RUG[n > 0.75 ? 3 : 2] : Math.abs(X) + Math.abs(Math.abs(Y) - 40) < 6 ? TWN_R.brass[1] : NCK_RUG[n < 0.12 ? 0 : n > 0.9 ? 2 : 1]; g.fillStyle = k; g.fillRect(x, y, 1, 1); }
  g.done(); return st;
}
// laid along the floor from x1 (his feet) as far as x0; H(x) how high it's lifted there
function nckRug(q, x0, x1, y, lift, o = 1) {
  const P = nckRugPic(), h = P.H; q.imageSmoothingEnabled = false; const s0 = q.globalAlpha; q.globalAlpha = s0 * o; for (let x = Math.round(x1); x >= x0; x--) { const z = lift(x), d = lift(x - 1) - lift(x + 1), sx = ((x % P.W) + P.W) % P.W, Y = Math.round(y - h / 2 - z); q.drawImage(P.c, sx, 0, 1, h, x, Y, 1, h); if (z > 0.6) { q.fillStyle = '#0a0410'; q.globalAlpha = s0 * o * 0.5; q.fillRect(x, Y + h, 1, Math.max(1, Math.round(z * 0.7))); q.globalAlpha = s0 * o; } if (Math.abs(d) > 0.7) { q.globalAlpha = s0 * o * Math.min(0.5, Math.abs(d) * 0.09); q.fillStyle = d > 0 ? '#ffd8a0' : '#10020c'; q.fillRect(x, Y, 1, h); q.globalAlpha = s0 * o; } } q.globalAlpha = s0;
}

// ---------------------------------------------------------------- the corridor
function nckWallPic(i) {
  const M = nckWallPic.m || (nckWallPic.m = {}); if (M[i]) return M[i]; const W = 94, H = NCK_WALL + 1, c = document.createElement('canvas'); c.width = W; c.height = H; const g = a4Ink(c), G = ['#0c1a22', '#12303a', '#1c4650', '#2c6468'], B = TWN_R.brass, w = TWN_R.woodF, rail = H - 58;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let k; const low = y / H, X = ((x + 6) % 24) - 12, Y = ((y + (Math.floor((x + 6) / 24) % 2) * 14) % 28) - 14, d = Math.abs(X) * 1.3 + Math.abs(Y), n = bayer(x, y);
    if (y > rail + 4) { const px = (x + 3) % 31, py = y - rail - 5; k = y >= H - 6 ? (y === H - 6 ? w[3] : w[1]) : px < 3 || py < 5 || y > H - 11 ? w[2] : px === 3 || py === 5 ? w[0] : px === 30 || y === H - 11 ? w[3] : hash2(x >> 1, y >> 3, 3) > 0.8 ? w[2] : w[1]; }
    else if (y >= rail) k = [w[3], B[1], w[2], w[1], w[0]][y - rail]; else { const lit = low * 1.35 + (d < 4 ? 0.7 : d > 9 && d < 11.5 ? 0.45 : 0) - 0.35; k = G[clamp(Math.floor(lit * 2 + n * 0.8), 0, 3)]; if (d < 2.4) k = B[low > 0.45 ? 1 : 0]; }
    g.fillStyle = k; g.fillRect(x, y, 1, 1); }
  g.done(); return (M[i] = { c, W, H });
}
function nckFloorPic() {
  let st = nckFloorPic.st; if (st) return st; const W = 640, H = 360 - NCK_WALL, c = document.createElement('canvas'); c.width = W; c.height = H; const g = a4Ink(c); st = nckFloorPic.st = { c, W, H };
  for (let y = 0; y < H; y++) { const z = 1 / (0.62 + y / H * 0.9), V0 = 520 * z; for (let x = 0; x < W; x++) { const X = (((x - 320) * z * 0.94 + 4096) % 56) - 28, Y = ((V0 + 4096) % 44) - 22, d = Math.abs(X) + Math.abs(Y) * 1.3, n = hash2(x, y, 9); let k = d < 6 ? TWN_R.brass[1] : d > 15 && d < 18.5 ? TWN_R.brass[y < 22 ? 0 : 1] : d < 15 ? NCK_RUG[y > 26 && n > 0.5 ? 2 : 1] : NCK_RUG[n > 0.86 ? 2 : n < 0.3 ? 0 : 1]; if (y < 2) k = '#080308'; else if (y < 8 && bayer(x, y) > y / 8) k = NCK_RUG[0]; g.fillStyle = k; g.fillRect(x, y, 1, 1); } }
  g.done(); return st;
}
// painted once, as the fight opens, so the corridor doesn't stop for them
{ const rs0 = View.reset; View.reset = function (F) { const r = rs0.apply(this, arguments); try { if (F && F.units && F.units.some(u => u.kind === 'nightclerk')) { nckRugPic(); nckWallPic(0); nckFloorPic(); for (const n of NCK_NUM) { twnDoorPic(40, 96, n); twnDoorPic(40, 92, n); } for (const n of [101, 27, 8]) twnDoorPic(112, 292, n, 'wood'); for (const n of [27, 8]) twnDoorPic(92, 236, n); twnDoorPic(34, 60, 0); } } catch (e) { console.error(e); } return r; }; }
const nckDrop = (t, T, h) => { const k = (t - T) / 0.2; if (k <= 0) return -h; if (k < 1) return -h * (1 - k * k); const b = (t - T - 0.2) / 0.16; return b < 1 ? -7 * Math.sin(b * Math.PI) : 0; };
function nckCorridor(V, a, P) {
  const F = V.F, T0 = a.t0, IN = T0 + 0.66, OUT = T0 + P.E + 0.95, D = P.D, wall = D.filter(d => d.y === 'wall'), order = [3, 2, 4, 1, 5, 0, 6], open = (d, t) => { const s = t - T0; return s < d.open ? 0 : s < d.shut ? easeOut(clamp((s - d.open) / 0.1, 0, 1)) : 1 - easeIn(clamp((s - d.shut) / 0.09, 0, 1)); }, lit = (d, t) => { const s = t - T0; return d.lit != null && s > d.lit && s < d.shut ? clamp((s - d.lit) / 0.12, 0, 1) * (0.8 + 0.2 * Math.sin(s * 40)) : 0; };
  for (const n of NCK_NUM) twnDoorPic(40, 96, n); for (const n of [101, 27, 8]) twnDoorPic(112, 292, n, 'wood');
  // the floor of it, then the wall in seven pieces that come down one after another, doors and all
  V.props.push({ F, t0: IN - 0.1, t1: OUT + 0.7, y: () => -1e5, draw(q, t) { const k = easeInOutN(clamp((t - IN + 0.1) / 0.5, 0, 1)), o = easeIn(clamp((t - OUT) / 0.5, 0, 1)), p = nckFloorPic(), w = Math.round(320 * k), z = Math.round(320 * o); q.save(); q.beginPath(); q.rect(320 - w, NCK_WALL, w - z, p.H); q.rect(320 + z, NCK_WALL, w - z, p.H); q.clip(); q.drawImage(p.c, 0, NCK_WALL); q.restore(); } });
  V.props.push({ F, t0: IN, t1: OUT + 0.8, y: () => NCK_WALL - 1.5, draw(q, t) {
    q.imageSmoothingEnabled = false; order.forEach((i, o) => { const pic = nckWallPic(0), up = clamp((t - OUT - o * 0.05) / 0.3, 0, 1), dy = nckDrop(t, IN + o * 0.055, pic.H + 40) - (pic.H + 40) * up * up; if (dy <= -pic.H - 30) return; const x = NCK_BACK[i] - 47; q.drawImage(pic.c, x, Math.round(dy), 94, pic.H); if (i === 6) q.drawImage(pic.c, x + 84, Math.round(dy), 94, pic.H); });
    q.save(); order.forEach((i, o) => { const pic = nckWallPic(0), up = clamp((t - OUT - o * 0.05) / 0.3, 0, 1), dy = nckDrop(t, IN + o * 0.055, pic.H + 40) - (pic.H + 40) * up * up; if (dy <= -pic.H - 30) return; const x = NCK_BACK[i], y = NCK_WALL + dy, lo = wall.filter(d => d.i === i && !d.hi), hi = wall.filter(d => d.i === i && d.hi); const O = Math.max(0, ...lo.map(d => open(d, t))), l = Math.max(0, ...lo.map(d => lit(d, t)));
      twnFrame(q, x, y, 40, 92, O, l, t); twnLeafIn(q, twnDoorPic(40, 92, NCK_NUM[i]), x - 20, y, O); if (O < 0.05 && l > 0) { twnBox(q, x - 19, y - 2, 38, 2, TWN_WARM[1]); twnBox(q, x - 20, y - 90, 1, 88, TWN_WARM[2]); twnBox(q, x + 19, y - 90, 1, 88, TWN_WARM[2]); }
      if (hi.length || i % 2) { const Y = y - 112, h = 60, o2 = Math.max(0, ...hi.map(d => open(d, t)), 0), l2 = Math.max(0, ...hi.map(d => lit(d, t)), 0); twnFrame(q, x, Y, 34, h, o2, 0, t, 0.3); twnLeafIn(q, twnDoorPic(34, h, 0), x - 17, Y, o2); if (l2 > 0 && o2 < 0.05) { twnBox(q, x - 16, Y - 2, 32, 2, TWN_WARM[1]); twnBox(q, x - 17, Y - h + 2, 1, h - 2, TWN_WARM[2]); twnBox(q, x + 16, Y - h + 2, 1, h - 2, TWN_WARM[2]); } twnBox(q, x - 24, Y, 48, 3, TWN_R.woodF[3]); twnBox(q, x - 24, Y + 3, 48, 2, TWN_R.woodF[0]); }
      const lx = x + 42, ly = y - 78; if (i < 6) { for (let r = 22; r > 3; r -= 3) { q.globalAlpha = 0.05; q.fillStyle = TWN_WARM[1]; q.beginPath(); q.arc(lx, ly - 4, r, 0, 7); q.fill(); } q.globalAlpha = 1; twnBox(q, lx - 1, ly, 3, 9, TWN_R.brass[1]); twnBox(q, lx - 5, ly - 10, 11, 10, TWN_WARM[1]); twnBox(q, lx - 3, ly - 12, 7, 2, TWN_WARM[2]); twnBox(q, lx - 5, ly - 1, 11, 1, TWN_WARM[3]); twnBox(q, lx - 2, ly - 8, 4, 6, TWN_WARM[0]); } }); q.restore();
  } });
  order.forEach((i, o) => { const T = IN + o * 0.055 + 0.2; Sfx.play('twnSlam', T - F.t, { k: 0.8 + i * 0.05 }); Fx.dust({ x: NCK_BACK[i], y: NCK_WALL + 2, dir: i % 2 ? 1 : -1, n: 6, t0: T }); });
  // the holes in the floor and over their heads, and the doors that stand out in the room
  for (const d of D) if (d.hatch) V.props.push({ F, t0: T0 + d.lit, t1: T0 + d.shut + 0.25, y: () => (d.hatch > 0 ? -9e4 : 1e4), draw(q, t) { const o = open(d, t), l = lit(d, t); if (d.hatch > 0) { if (o > 0) { twnHatch(q, d.x, d.y, 58, o); } else { twnBox(q, d.x - 25, d.y - 9, 50, 1, TWN_WARM[1]); twnBox(q, d.x - 28, d.y + 9, 56, 1, TWN_WARM[1]); twnBox(q, d.x - 27, d.y - 9, 1, 18, TWN_WARM[2]); twnBox(q, d.x + 27, d.y - 9, 1, 18, TWN_WARM[2]); } if (o > 0) nckBeam(q, d.x, d.y, 50, -66, o * 0.55); }
    else { twnHatch(q, d.x, d.y, 62, Math.max(o, 0.04), true); if (l > 0 || o > 0) nckBeam(q, d.x, d.y + 6, 52, d.fy - d.y - 8, Math.max(o * 0.4, l * 0.22)); } } });
  for (const d of D) if (d.near) { if (d.leaf) twnDoor({ x: d.x, y: d.y, W: 44, H: 98, n: 13, h: 1, t0: T0 + d.lit - 0.2, t1: T0 + d.shut + 0.45, lit: [[T0 + d.lit, 0], [T0 + d.lit + 0.1, 1]], open: [[T0 + d.open - 0.07, 0], [T0 + d.open, 0.96, 'in'], [T0 + d.open + 0.12, 0.86], [T0 + d.shut + 0.08, 0.7], [T0 + d.shut + 0.2, 0, 'in']] }); else twnDoor({ x: d.x, y: d.y, W: 40, H: 100, n: d.own ? 1 : 7 + (d.x | 0) % 80, h: d.h || 1, t0: T0 + (d.lit ?? d.open) - 0.22, t1: T0 + d.shut + 0.4, lit: d.lit != null ? [[T0 + d.lit, 0], [T0 + d.lit + 0.1, 1]] : null, open: [[T0 + d.open, 0], [T0 + d.open + 0.1, 0.9, 'out'], [T0 + d.shut, 0.9], [T0 + d.shut + 0.1, 0, 'in']] }); }
  // the tall ones
  P.tall.forEach((d, i) => { const big = i === P.tall.length - 1, W = big ? 112 : 92, H = big ? 292 : 236, pic = twnDoorPic(W, H, big ? 101 : [27, 8][i % 2]), at = twnFollow(a.blows[P.n + i], d.h, 0.2), up = T0 + P.last + 0.42 + i * 0.13, go = T0 + d.T - 0.34, ang = t => (t < go ? 0.02 * Math.sin((t - up) * 9) * Math.exp(-(t - up) * 3) : t < T0 + d.T ? Math.PI / 2 * Math.pow((t - go) / (T0 + d.T - go), 2.3) : Math.PI / 2);
    V.props.push({ F, t0: up, t1: T0 + d.T + 0.02, y: t => at(t).y + (ang(t) > 0.5 ? 12 : -4), draw(q, t) { const h = at(t), x = () => h.x, by = h.y - 7, k = easeOut(clamp((t - up) / 0.24, 0, 1)), a = ang(t); if (a < 0.03) { q.save(); q.beginPath(); q.rect(0, -400, 640, by + 401); q.clip(); const y = by + (1 - k) * H; twnBox(q, x() - W / 2 - 3, y - H - 3, W + 6, H + 3, TWN_R.woodF[0]); twnPic(q, pic, x() - W / 2, y); twnBox(q, x() - W / 2 + 2, y - 2, W - 4, 2, TWN_WARM[1]); q.restore(); nckBeamF(q, x(), by, W, 0.7 * k); } else nckTilt(q, pic, x(), by, a); } });
  });
}
const easeInOutN = k => smooth(k);
// a leaf that opens away from us, into the room behind
function twnLeafIn(q, pic, x, y, o) { const W = pic.W, H = pic.H, w = Math.max(3, Math.round(W * (1 - 0.86 * o))); if (o < 0.02) { twnPic(q, pic, x, y); return; } for (let i = 0; i < w; i++) { const u = i / w, s = 1 - 0.12 * o * u, sx = Math.min(W - 1, Math.floor(u * W)); q.drawImage(pic.c, sx - pic.ox, -H - pic.oy, 1, H, Math.round(x) + i, Math.round(y - H * s - (1 - s) * H * 0.2), 1, Math.round(H * s)); } const a0 = q.globalAlpha; q.globalAlpha = a0 * 0.4 * o; q.fillStyle = '#0a0a1c'; q.fillRect(Math.round(x), Math.round(y - H), w, H); q.globalAlpha = a0; }
// light standing up out of a hole (h < 0) or coming down out of one
function nckBeam(q, x, y, W, h, o) { const s0 = q.globalAlpha, n = Math.abs(Math.round(h)), d = Math.sign(h); for (let j = 0; j < n; j += 1) { const u = j / n, w = W * (0.5 + u * 0.22); q.globalAlpha = s0 * o * (d > 0 ? 0.55 : 1 - u); q.fillStyle = TWN_WARM[u < 0.3 ? 1 : 2]; for (let i = -Math.round(w); i < w; i += 2) if (bayer(Math.round(x + i), Math.round(y + d * j)) < 0.4) q.fillRect(Math.round(x + i + (j & 1)), Math.round(y + d * j), 1, 1); } q.globalAlpha = s0; }
function nckBeamF(q, x, y, W, o) { const s0 = q.globalAlpha; for (let j = 0; j < 22; j++) { const u = j / 22, w = W * (0.5 + u * 0.2); q.globalAlpha = s0 * o * (1 - u); q.fillStyle = TWN_WARM[u < 0.3 ? 1 : 2]; for (let i = -Math.round(w); i < w; i++) if (bayer(Math.round(x + i), Math.round(y + j)) > u) q.fillRect(Math.round(x + i), Math.round(y + j), 1, 1); } q.globalAlpha = s0; }
// a tall door going over toward us: a 0 standing .. PI/2 flat on the floor, its top nearest
function nckTilt(q, pic, x, y, a) {
  const W = pic.W, H = pic.H, c = Math.cos(a), s = Math.sin(a), at = v => y - H * v * c + H * v * s * 0.36, n = 60; q.imageSmoothingEnabled = false; const s0 = q.globalAlpha;
  q.globalAlpha = s0 * 0.45 * s; q.fillStyle = '#0a0610'; q.fillRect(Math.round(x - W * 0.52), Math.round(y - 4), Math.round(W * 1.04), Math.round(H * 0.36 * s) + 8); q.globalAlpha = s0;
  for (let i = 0; i < n; i++) { const v0 = i / n, v1 = (i + 1) / n, y0 = at(v0), y1 = at(v1), w = W * (1 + 0.42 * s * v0), sy = -H * v1 - pic.oy, lo = Math.min(y0, y1), hh = Math.max(1, Math.ceil(Math.abs(y1 - y0)) + 1); q.drawImage(pic.c, -pic.ox, Math.max(0, sy), W, H / n, Math.round(x - w / 2), Math.round(lo), Math.round(w), hh); }
  q.globalAlpha = s0 * 0.4 * s; q.fillStyle = '#0a0a1c'; const T = at(1), l = Math.min(y, T); q.fillRect(Math.round(x - W * 0.7), Math.round(l), 1, 1); q.globalAlpha = s0; const tw = W * (1 + 0.42 * s); twnBox(q, x - tw / 2, T - 1, tw, 3 + 4 * s, TWN_R.wood[3]); twnBox(q, x - tw / 2, T - 1, tw, 1, TWN_WARM[1]);
}
// planks: what's left of a door
const nckPlanks = (x, y, t0, n, sp = 260, seed = 3) => { const S = Array.from({ length: n }, () => ({})); Fx.kind('edgDo', { t0, life: 1.1, x, y, hitBehind: null, fn(q, u, dt) { for (let i = 0; i < n; i++) { const H = j => hash2(i, j, seed), f = A1FX.fly(x + (H(5) - 0.5) * 70, y - 6, (H(1) - 0.5) * sp, 110 + 150 * H(2), 520, dt, y + (H(6) - 0.5) * 18); if (u > 0.6 + 0.4 * H(4)) continue; const L = 9 + 15 * H(3), a = Math.round((f.landed ? H(7) * 14 - 7 : dt * 700 * (H(7) - 0.5) + i * 50) / 15) * 15, c = castAt({ x: 0, y: 0 }, a); clbStamp(q, S[i], String(a), [-28, -28, 28, 28], () => { prPart(); prPoly([c(-L, -2.6), c(L, -2), c(L + 3, 0.6), c(L - 1, 2.6), c(-L + 2, 2.4), c(-L - 2, 0)], TWNK.wood, 0.8); prLine(c(-L + 2, -1.4), c(L - 2, -1), TWNK.wood.h, true); if (i % 3 === 0) prDot(c(0, 0), TWNK.brass.h); }, f.x, f.y - 3); } } }); };

// ================================================================ the moves
ART.nightclerk.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, light, at } = X; if (!av) return; const id = a.id, B = a.blows, P = a.nckP || {}, F = V.F;
  const jangle = (T, o) => play('twnKeys', T, o), sw = (i, s, k, d = 0.2) => X.pre(i, s, 'w', (b, T) => { play('edgSwish', T, { k, dur: d }); jangle(T, { n: 5 }); });
  if (id === 'nckKey') {
    at('up', T0 + 0.4, T => jangle(T, { n: 5 })); for (let i = 0; i < 4; i++) { const T = T0 + 0.62 + i * 0.22; if (T < B[0].L - 0.3) at('r' + i, T, T => { play('edgSwish', T, { k: 0.7 + i * 0.08, dur: 0.2 }); jangle(T, { n: 3, g: 0.6 }); }); }
    for (const i of [0, 1]) { sw(i, 0.12, i ? 0.8 : 1); edgStreak(X, i, 0.1, 0.34, TWN_BRASS, { wide: 1 }); edgLand(X, i, { snd: 'nckClout', snO: { k: i ? 0.86 : 1 }, amp: i ? 4.6 : 3, spray: TWN_BRASS, then: (b, x, y) => { jangle(b.L, { n: 9 }); light(x, y, 60, b.L, 0.3, 0.3); } }); }
    X.pre(1, 0.34, 'dr', (b, T) => { play('nckDrag', T); edgDo(T, 0.3, (q, uu) => { const c = av.nckRingAt; if (!c) return; for (let i = 0; i < 6; i++) if (hash2(i, Math.floor(uu * 20), 4) > 0.4) A1FX.ln(q, c.x - dir * (4 + i * 5), u.y + 2 - i, c.x - dir * (9 + i * 8), u.y + 1 - i * 2, TWN_WARM[i % 3], 1, 1); }); });
  }
  if (id === 'nckSign') {
    const g = P.g, A = B[0], B1 = B[1], C = B[2], go = A.L - 0.3; at('tk', T0 + 0.2, T => play('nckRustle', T)); at('bk', go - 0.14, T => play('nckRustle', T, { k: 1.3 }));
    at('rb', go, T => { play('nckPaper', T); const h0 = (B[0].tgt || a.target), st = {}; for (const half of [1, -1]) V.props.push({ F, t0: T, t1: C.L + 0.02, y: () => h0.y + half * 1.5, draw(q, tt) {
      const v = V.of(h0), H = av.nckHandL || { x: u.x + dir * 26, y: u.y - 46 }; if (!v || a.done && tt < C.L - 0.05 && !X.live(2)) return; const p = { x: v.x, y: v.y + (v.lift || 0) }, k = clamp((tt - go) / (A.L - go), 0, 1), tight = tt >= A.L ? easeOut(clamp((tt - A.L) / 0.1, 0, 1)) : 0, ink = clamp((tt - A.L - 0.24) / (B1.L - A.L - 0.24), 0, 1), pull = tt > C.L - 0.34 ? 1 : 0;
      if (half > 0) { const n = 26, L = [], E = { x: p.x + (H.x > p.x ? 1 : -1) * lerp(24, 10, tight), y: p.y - 30 }, tail = easeOut(k); for (let i = 0; i <= n * tail; i++) { const z = i / n, wv = Math.sin(z * 9 - tt * 15) * 9 * (1 - tight) * Math.sin(z * Math.PI) + (tight ? Math.sin(z * 20 + tt * 70) * 1.6 * Math.max(0, 1 - (tt - A.L) * 5) + 7 * Math.sin(z * Math.PI) * (1 - pull) * clamp((tt - A.L) * 3, 0, 1) : 0); L.push({ x: lerp(H.x, E.x, z), y: lerp(H.y, E.y, z) + wv, w: 8 - 1.5 * (1 - tight) * Math.sin(z * 9 - tt * 15), f: !tight && Math.sin(z * 9 - tt * 15 + 1) > 0.7 ? 1 : 0 }); } if (L.length > 1) nckPaper(q, L, ink * 1.35); }
      if (k > 0.72) for (const L of nckCoil(p, tight, tt, half)) nckPaper(q, L, half > 0 && ink >= 0.74 ? (ink - 0.74) * 5 : 0, 3);
    } }); });
    edgLand(X, 0, { snd: 'nckWrap', amp: 1.6, star: 0 }); at('pn', A.L + 0.18, T => { play('nckPen', T); const h = av.nckHand; if (h) Fx.star({ x: h.x, y: h.y - 12, t0: T, size: 7 }); }); for (let i = 0; i < 4; i++) { const T = A.L + 0.34 + i * 0.13; if (T < B1.L - 0.1) at('sc' + i, T, T => play('nckScratch', T, { k: 1 + (i % 2) * 0.2 })); }
    X.pre(1, 0.09, 'd', (b, T) => play('edgSwish', T, { k: 1.8, dur: 0.1 })); edgLand(X, 1, { snd: 'nckStampS', amp: 2.2, star: 0, then: (b, x, y, v) => edgDo(b.L, 0.5, (q, uu, dt) => { for (let i = 0; i < 14; i++) { const f = A1FX.fly(x, y - 8, (hash2(i, 1, 3) - 0.5) * 190, 40 + 100 * hash2(i, 2, 3), 420, dt, v.u.y); if (uu > 0.5 + 0.5 * hash2(i, 3, 3)) continue; A1FX.px(q, f.x, f.y, NCK_INK[i % 3]); A1FX.px(q, f.x, f.y - 1, NCK_INK[0]); } }) });
    X.pre(2, 0.32, 'g', (b, T) => { play('nckRustle', T, { k: 0.8 }); play('edgWind', T, { dur: 0.26, k: 1.2 }); }); edgLand(X, 2, { snd: 'nckRip', amp: 5, then: (b, x, y, v) => { light(x, y, 70, b.L, 0.3, 0.3, [240, 230, 200]); edgDo(b.L, 1.5, (q, uu, dt) => { for (let i = 0; i < 16; i++) { const H = j => hash2(i, j, 7), x0 = v.u.x + (H(1) - 0.5) * 90 + dt * 24 * dir * -1 + Math.sin(dt * 5 + i) * 7, y0 = v.u.y - 60 - 40 * H(2) + dt * (38 + 26 * H(3)); if (y0 > v.u.y + 4 || uu > 0.95) continue; const w = Math.abs(Math.sin(dt * 7 + i)) * 4 + 1; q.fillStyle = NCK_PAPER[i % 3]; q.fillRect(Math.round(x0 - w / 2), Math.round(y0), Math.round(w), 3); } }); } });
  }
  if (id === 'nckFloor') {
    const T = T0 + P.T, h = B[0].tgt || a.target, D1 = P.D1, on = T0 + P.on, D2 = () => ({ x: h.x - 52, y: h.y - 3 });
    at('d1', T0 + 0.04, T1 => { twnDoor({ x: D1.x, y: D1.y, W: 38, H: 98, n: 7, h: 1, t0: T1, t1: T + 2.0, open: [[T0 + 0.42, 0], [T0 + 0.56, 0.86, 'out'], [T0 + 1.0, 0.86], [T0 + 1.1, 0, 'in'], [T + 1.1, 0], [T + 1.22, 0.86, 'out'], [T + 1.62, 0.86], [T + 1.72, 0, 'in']] }); play('twnOpen', T0 + 0.42); play('twnSlam', T0 + 1.1); });
    // his light is under the other one before he is behind it
    at('d2', on - 0.62, T1 => { twnDoor({ x: D2().x, y: D2().y, W: 38, H: 98, n: 7, h: -1, t0: T1, t1: T + 1.5, lit: [[T1 + 0.18, 0], [T1 + 0.26, 1]], open: [[on - 0.02, 0], [on + 0.1, 0.9, 'out'], [T + 1.0, 0.9], [T + 1.1, 0, 'in']] }); }); for (const s of [0.36, 0.2]) at('kn' + s, on - s, T1 => play('nckStep', T1, { k: s > 0.3 ? 1 : 1.15 }));
    at('op', on - 0.02, T1 => { play('twnOpen', T1, { k: 1.2 }); light(D2().x, D2().y - 30, 90, T1, 0.45, 1.2); }); at('sl', T + 1.1, T1 => play('twnSlam', T1)); at('sl2', T + 1.72, T1 => play('twnSlam', T1, { k: 1.1 }));
    sw(0, 0.12, 0.9); edgStreak(X, 0, 0.1, 0.36, TWN_BRASS, { wide: 1.1 }); edgLand(X, 0, { snd: 'nckClout', amp: 5, spray: TWN_BRASS, then: b => jangle(b.L, { n: 9 }) });
  }
  if (id === 'nckRing') {
    at('bl', T0 + 0.93, T => { play('nckBell', T); const c = av.nckHandL || { x: u.x + dir * 24, y: u.y - 56 }; for (const [r, d] of [[60, 0], [130, 0.07], [240, 0.16]]) Fx.kind('wndRing', { x: c.x, y: c.y - 6, r0: 8, r, T: TWN_BRASS, t0: T + d, life: 0.6 }); Fx.star({ x: c.x, y: c.y - 10, t0: T, size: 11 }); light(c.x, c.y, 100, T, 0.4, 0.5); shake(T, 1.4); });
    at('ds', T0 + 1.0, T => { P.H.forEach((h, j) => {
      const M = P.L.map((q, i) => (q === h ? B[i].L : null)).filter(q => q != null), W = 38, op = [[M[0] - 0.12, 0]], sh = t => { let d = 0; for (const m of M) if (t > m - 0.38 && t < m - 0.12) d = Math.round(Math.sin(t * 95) * 1.6); return d; }, hide = s => P.H.concat(F.living('hero')).reduce((n, o) => n + (o.y < h.y - 4 && Math.abs(h.x + s * 25 - o.x) < 32 ? 32 - Math.abs(h.x + s * 25 - o.x) : 0), 0), s = hide(-1) <= hide(1) ? -1 : 1;          // (on whichever side of them it hides nobody else)
      M.forEach(m => { op.push([m - 0.12, 0], [m, 1.3, 'in'], [m + 0.07, 1.42], [m + 0.2, 1.15], [m + 0.28, 1.05], [m + 0.4, 0, 'in']); }); twnDoor({ x: t => h.x + s * 25 + sh(t), y: h.y - 2, W, H: 90, n: NCK_NUM[(h.id * 3 + j) % 7], h: s, over: h.y + 1.2, t0: T + j * 0.07, t1: M[M.length - 1] + 0.75, lit: [[T + 0.3, 0], [T + 0.4, 1]], open: op }); }); });
    B.forEach((b, i) => { X.pre(i, 0.34, 'k', (q, T) => play('nckRattle', T)); X.pre(i, 0.08, 'o', (q, T, v) => { play('twnOpen', T, { k: 1.3 }); }); edgLand(X, i, { snd: 'twnSlam', snO: { k: 1.1 - i * 0.04 }, amp: b.def.big ? 4.6 : 3, spray: TWN_WARM, any: (q, x, y, o, v) => { light(v.u.x, v.u.y - 30, 80, b.L - 0.02, 0.5, 0.4); play('nckBell', b.L, { k: 1.26 + i * 0.1, g: 0.35 }); } }); });
  }
  if (id === 'nckFee') {
    for (let i = 0; i < P.n; i++) at('c' + i, T0 + P.c0 + i * 0.2, T => { play('nckCount', T, { k: 1 + i * 0.19 }); const h = av.nckHandL; if (h) { const c = { x: h.x, y: h.y - 16 }; edgDo(T, B[0].L - T, (q, uu, dt) => { const g = bxPop(dt, 0.08), x = Math.round(av.x + dir * 42 - dir * (i - (P.n - 1) / 2) * 14), y = Math.round(av.y - 74 - 3 * Math.sin(dt * 7 + i)), o = clamp((1 - uu) * 8, 0, 1); q.globalAlpha = o; clbStamp(q, a['nckS' + i] || (a['nckS' + i] = {}), 'k', [-9, -6, 9, 20], () => twnKey({ x: 0, y: -4 }, 90, 0.95, TWNK.brass, i === P.n - 1 ? 0 : 1), x, y - 8 * g + 4, {}); q.globalAlpha = 1; }); Fx.star({ x: c.x, y: c.y, t0: T, size: 5 }); } });
    P.S.forEach((k, i) => { const smash = k === 'smash'; X.pre(i, smash ? 0.12 : 0.1, 'w', (b, T) => { play('edgSwish', T, { k: { jab: 1.3, slap: 1.1, kick: 0.9, smash: 0.7 }[k], dur: 0.16 }); if (smash) jangle(T, { n: 7 }); }); edgStreak(X, i, 0.1, smash ? 0.36 : 0.2, TWN_BRASS, { wide: smash ? 1.1 : 0.5 }); edgLand(X, i, { snd: { jab: 'nckClout', slap: 'nckSlap', kick: 'nckKickS', smash: 'nckClout' }[k], snO: { k: smash ? 0.76 : 1.2 }, amp: smash ? 5.4 : 2, spray: k === 'jab' || smash ? TWN_BRASS : TWN_COOL, then: b => { if (smash || k === 'jab') jangle(b.L, { n: smash ? 12 : 5 }); } }); });
    at('dst', B[B.length - 1].L + 0.75, T => play('nckRustle', T, { k: 1.4 }));
  }
  if (id === 'nckHall') {
    at('rl', T0 + 0.46, T => { play('nckUnroll', T); play('nckKickS', T); const h = F.living('hero'), y = u.y - 4, x1 = u.x + 34, far = Math.min(...h.map(o => o.x)) - 62, S = 1150, end = T0 + P.end + 0.9; V.props.push({ F, t0: T, t1: end + 0.45, y: () => -9.5e4, draw(q, tt) {
      const roll = tt < end ? x1 - (tt - T) * S : x1 - 1e4, x0 = Math.max(far, roll), o = smooth(clamp((tt - end) / 0.4, 0, 1)), cut = lerp(far, x1, o), hump = x => { let z = 0; for (const w of P.W) { const s = tt - T0 - w.go; if (s < 0) continue; const c = P.X0 - s * NCK_RUN, at0 = w.h.x; let H = c > at0 ? lerp(8, 17, clamp((P.X0 - c) / Math.max(30, P.X0 - at0), 0, 1)) : 26 * Math.max(0, 1 - (s - (P.X0 - at0) / NCK_RUN) / 0.32), cc = Math.max(c, at0), d = (x - cc) / 22; if (H > 0 && Math.abs(d) < 1) z = Math.max(z, H * Math.pow(Math.cos(d * Math.PI / 2), 1.4)); } return z; };
      nckRug(q, Math.max(x0, cut), x1, y, hump, 1); if (x0 > far + 1) { const r = 5 + (x0 - far) * 0.03, Y = y - 46; for (let i = -r; i <= r; i++) { const k = i / r; q.fillStyle = NCK_RUG[k < -0.5 ? 1 : k < 0 ? 2 : k < 0.5 ? 1 : 0]; q.fillRect(Math.round(x0 + i), Math.round(Y - r * (1 - k * k)), 1, 92); q.fillStyle = TWN_R.brass[2]; q.fillRect(Math.round(x0 + i), Math.round(Y - r * (1 - k * k) + 3), 1, 2); q.fillRect(Math.round(x0 + i), Math.round(Y - r * (1 - k * k) + 87), 1, 2); } }
    } }); });
    P.W.forEach((w, i) => { at('y' + i, T0 + w.go, T => { play('nckYank', T, { k: 1 + i * 0.08 }); shake(T, 1.4); const c = av.nckHand; if (c) Fx.dust({ x: u.x - dir * 4, y: u.y, dir, n: 6, t0: T }); }); edgLand(X, i, { snd: 'nckTumble', snO: { k: 1 - i * 0.05 }, amp: b0(B[i]) ? 4.4 : 3, star: 0, any: (b, x, y, o, v) => { for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 10, y: v.u.y + 2, dir: s, n: 9, t0: b.L }); } }); });
  }
  if (id === 'nckOut') {
    const h = P.g, hv = V.of(h); at('ts', T0 + 0.56, T => { play('edgSwish', T, { k: 1.6, dur: 0.14 }); const c = av.nckHandL || { x: u.x, y: u.y - 60 }; if (hv) nckFly({ x: c.x, y: c.y }, { x: hv.x, y: hv.y - 26 }, T, P.key + 0.02 - 0.56, 12); }); at('kc', T0 + P.key, T => { play('twnKeys', T, { n: 4 }); play('nckHang', T); if (hv) Fx.star({ x: hv.x, y: hv.y - 26, t0: T, size: 8 }); });
    at('kt', T0 + 0.94, T => { play('nckLock', T); });
    at('op', T0 + P.open, T => { play('twnOpen', T, { k: 0.8 }); if (!hv) return; const x = h.x, y = h.y + 1, sh = T0 + P.top - 0.12, up = T0 + P.T - 0.72; V.props.push({ F, t0: T, t1: sh + 0.12, y: () => -9e4, draw(q, tt) { const o = Math.min(easeOut(clamp((tt - T) / 0.09, 0, 1)), 1 - easeIn(clamp((tt - sh) / 0.1, 0, 1))); twnHatch(q, x, y, 60, o); nckBeam(q, x, y, 50, -54, o * 0.6); } });
      V.props.push({ F, t0: up, t1: T0 + P.T + 0.5, y: () => 1e4, draw(q, tt) { const o = Math.min(easeOut(clamp((tt - up - 0.1) / 0.12, 0, 1)), 1 - easeIn(clamp((tt - T0 - P.T - 0.2) / 0.2, 0, 1))); twnHatch(q, x, 20, 66, Math.max(0.03, o), true); nckBeam(q, x, 28, 54, y - 36, o * 0.34); } });
      V.props.push({ F, t0: up, t1: T0 + P.T, y: () => -8.9e4, draw(q, tt) { const k = clamp((tt - up) / (T0 + P.T - up), 0, 1), w = 8 + 16 * k; q.globalAlpha = 0.25 + 0.4 * k; q.fillStyle = '#0a0610'; for (let j = -4; j <= 4; j++) { const c = w * Math.sqrt(1 - j * j / 20); q.fillRect(Math.round(x - c), y + j, Math.round(c * 2), 1); } q.globalAlpha = 1; } }); });
    at('fl', T0 + P.drop, T => play('nckFall', T)); at('cl', T0 + P.top - 0.06, T => play('twnSlam', T, { k: 0.8 })); at('up', T0 + P.T - 0.6, T => play('twnOpen', T, { k: 1.3 })); at('dn', T0 + P.top, T => play('nckFall', T, { k: 1.4 }));
    edgLand(X, 0, { snd: 'edgHeavy', amp: 8, any: (b, x, y, o, v) => { if (o) play('edgHeavy', b.L, { k: 1.2 }); Fx.kind('edgLumps', { x: v.u.x, y: v.u.y, n: 14, t0: b.L, life: 0.9, seed: 6 }); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 12, y: v.u.y, dir: s, n: 12, t0: b.L }); jangle(b.L, { n: 14 }); } });
  }
  if (id === 'nckDoors') {
    at('bl', T0 + 0.64, T => { play('nckBell', T, { k: 0.8 }); const c = av.nckHandL || { x: u.x, y: u.y - 56 }; for (const [r, d] of [[80, 0], [180, 0.08], [340, 0.18]]) Fx.kind('wndRing', { x: c.x, y: c.y - 6, r0: 8, r, T: TWN_BRASS, t0: T + d, life: 0.7 }); Fx.star({ x: c.x, y: c.y - 10, t0: T, size: 13 }); shake(T, 2.6, 0.5); play('nckRumble', T); }); at('co', T0 + 0.6, () => nckCorridor(V, a, P)); at('run', T0 + 1.14, T => play('nckFeet', T, { n: 5 }));
    for (const d of P.D) { const k = (d.i ?? 'n') + '_' + d.open; at('o' + k, T0 + d.open, T => { play('twnOpen', T, { k: d.hatch ? 0.8 : 1.15 }); const x = d.x ?? NCK_BACK[d.i], y = d.y === 'wall' ? NCK_WALL - (d.hi ? 130 : 34) : d.fy || d.y; light(x, y, 80, T, 0.5, 0.5); }); at('s' + k, T0 + d.shut + 0.08, T => play('twnSlam', T, { k: 1.1 })); if (d.lit != null) at('l' + k, T0 + d.lit, T => play('nckRattle', T, { g: 0.7 })); }
    for (let i = 0; i < P.n; i++) { const k = B[i].def.nk; X.pre(i, 0.26, 'f', (b, T) => play(k === 'leap' || k === 'down' ? 'edgWind' : 'nckFeet', T, k === 'leap' || k === 'down' ? { dur: 0.24, k: 1.3 } : { n: 3 })); if (k !== 'leaf') { X.pre(i, 0.1, 'w', (b, T) => { play('edgSwish', T, { k: 1.1, dur: 0.14 }); jangle(T, { n: 5 }); }); edgStreak(X, i, 0.1, 0.28, k === 'leap' ? TWN_COOL : TWN_BRASS, { wide: 0.9 }); } edgLand(X, i, { snd: k === 'leaf' ? 'twnSlam' : k === 'leap' ? 'nckKickS' : 'nckClout', snO: { k: 1.1 - i * 0.05 }, amp: 3 + i * 0.3, spray: k === 'leaf' ? TWN_WARM : TWN_BRASS, then: b => jangle(b.L, { n: 6 }) }); }
    at('gr', T0 + P.last + 0.4, T => { play('nckRumble', T, { k: 0.7 }); shake(T, 2, 0.7); }); P.tall.forEach((d, j) => { at('ri' + j, T0 + P.last + 0.42 + j * 0.13, T => { play('twnDoorUp', T, { k: 0.5 }); for (const s of [1, -1]) Fx.dust({ x: d.h.x + s * 40, y: d.h.y, dir: s, n: 9, t0: T }); }); });
    at('tp', T0 + P.F0 - 0.26, T => { play('nckCount', T, { k: 0.8 }); });
    P.tall.forEach((d, j) => { const i = P.n + j, big = j === P.tall.length - 1; X.pre(i, 0.36, 'c', (b, T) => { play('nckCreak', T, { k: big ? 0.7 : 1 }); play('edgWind', T + 0.1, { dur: 0.3, k: big ? 0.7 : 1 }); }); X.hit(i, (b, x, y, o, v) => { play('nckFlat', b.L, { k: big ? 0.72 : 1 }); play('twnSlam', b.L, { k: big ? 0.5 : 0.7 }); shake(b.L, big ? 11 : 6, big ? 0.45 : 0.25); const gx = v.u.x, gy = v.u.y + (big ? 40 : 30); nckPlanks(gx, gy - 14, b.L, big ? 26 : 14, big ? 460 : 300, 3 + j); for (let q = 0; q < (big ? 6 : 3); q++) for (const s of [1, -1]) Fx.dust({ x: gx + s * (24 + q * 18), y: gy - 18 + q * 5, dir: s, n: big ? 9 : 6, t0: b.L + q * 0.03 }); light(gx, gy - 30, big ? 170 : 90, b.L, 0.7, 0.6); if (!o) Fx.star({ x, y, t0: b.L, size: big ? 16 : 11 }); }); });
    at('off', T0 + P.E + 0.95, T => { play('edgWind', T, { dur: 0.5 }); play('nckBell', T, { k: 1.26, g: 0.5 }); });
  }
};
const b0 = b => b && b.def.big;
// whoever has been dropped through the floor: down out of sight, nothing for a while, then out over the stage and down
ART.nightclerk.carryOf = function (v, t, a) {
  if (a.id === 'nckHall' && a.nckP) { let y = 0; for (const w of a.nckP.W) if (w.h === v.u) { const s = t - a.t0 - w.T; if (s > -0.02 && s < 0.4) { const b = a.blows.find(q => q.twFor === v.u), out = b && b.grade && b.grade !== 'miss'; y = -(out ? 11 : 24) * Math.sin(clamp((s + 0.02) / 0.42, 0, 1) * Math.PI); } } return y ? { x: 0, y } : null; }
  if (a.id !== 'nckOut' || !a.nckP || v.u !== a.nckP.g) return null; const P = a.nckP, s = jgNow(v, a, t) - 0; if (s < P.drop || s >= P.T) return null; const d = s - P.drop; if (s < P.top) { const y = d * d * 900 + d * 40; v.clipY = v.u.y + 6; if (y > 78) { v.alpha = 0; v.shK = 0; v.nckGone = true; return { x: 0, y: 78 }; } return { x: 0, y }; } const k = clamp((s - P.top) / (P.T - P.top), 0, 1); return { x: 0, y: -(v.u.y + 30) * (1 - k * k) };
};
const jgNow = (v, a, t) => t - a.t0;
ART.nightclerk.cineCam = function (V, a, t, c) {
  const s = t - a.t0, P = a.nckP; if (!P) return null; if (a.id === 'nckDoors') { const k = smooth(clamp((s - 0.5) / 0.6, 0, 1)) * (1 - smooth(clamp((s - P.E - 1.1) / 0.7, 0, 1))); return { z: lerp(c.z, 1, k), x: lerp(c.x, 320, k), y: lerp(c.y, 180, k) }; }
  if (a.id === 'nckOut') { const k = smooth(clamp((s - 1.3) / 0.4, 0, 1)) * (1 - smooth(clamp((s - P.T - 0.5) / 0.6, 0, 1))); return { z: lerp(c.z, 1, k), x: lerp(c.x, 320, k), y: lerp(c.y, 180, k) }; } return null;
};
{
  const s0 = ART.nightclerk.state; ART.nightclerk.state = function (v, p, t, a) {
    s0.call(this, v, p, t, a); const V = View, F = V.F; if (F && V.props && v.nckF !== F) { v.nckF = F; for (const h of F.units.concat(F.bench || [])) if (h.side === 'hero') nckHung(V, h); }
    if (v.nckDropT != null && v.fallT !== null && t >= v.nckDropT) { v.clipY = v.u.y + 5; if (t > v.nckDropT + 0.24) v.shK = 0; }
  };
  const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments); if (e.type === 'nckKeys') nckKeyFor(this, e.unit, e.was, e.n, e.why, e.t); return r; };
}

// ---------------------------------------------------------------- in by a door, of course; and out through the floor
ARRIVE.nightclerk = {
  len: 3.1, keys: [[0, 'arOff', 0], [0.86, 'arOff', 0], [0.87, 'dorIn', 0], [0.95, 'dorIn', 0], [1.35, 'dorOut', 0.3], [1.62, 'arBell', 0.26], [1.8, 'arBell', 0], [1.9, 'blUp', 0.12], [2.0, 'blHit', 0.07, 'in'], [2.2, 'blHitF', 0.16, 'out'], [2.5, 'glas', 0.24], [2.7, 'glas', 0], [3.06, 'idle', 0.34]],
  at(v, s) { const k = clamp((s - 0.92) / 0.5, 0, 1); return { dx: 14 * (1 - smooth(k)), dy: 0 }; },
  cues: [[0.02, (V, v, t) => { twnDoor({ x: v.u.x + 16, y: v.u.y - 3, W: 38, H: 98, n: 1, h: 1, t0: t + 0.1, t1: t + 2.5, lit: [[t + 0.34, 0], [t + 0.44, 1]], open: [[t + 0.84, 0], [t + 0.98, 0.9, 'out'], [t + 1.7, 0.9], [t + 1.82, 0, 'in']] }); Sfx.play('twnOpen', 0.84); Sfx.play('twnSlam', 1.82); Sfx.play('nckStep', 1.05); Sfx.play('nckStep', 1.3, { k: 1.1 }); }], [1.98, (V, v, t) => { Sfx.play('nckBell'); const c = v.nckHandL || { x: v.x, y: v.y - 50 }; for (const [r, d] of [[40, 0], [90, 0.07]]) Fx.kind('wndRing', { x: c.x, y: c.y - 5, r0: 6, r, T: TWN_BRASS, t0: t + d, life: 0.5 }); Fx.star({ x: c.x, y: c.y - 8, t0: t, size: 7 }); }], [2.52, (V, v, t) => { if (v.nckEye) Fx.star({ x: v.nckEye.x, y: v.nckEye.y, t0: t, size: 6 }); }]],
};
FALL.nightclerk = {
  len: 4.1, lie: 0.2, keys: [[0, 'flHit', 0.1, 'out'], [0.3, 'flHit', 0], [0.6, 'flCatch', 0.2], [0.74, 'jabA', 0.1], [0.88, 'flCatch', 0.1], [1.0, 'slapA', 0.1], [1.14, 'flCatch', 0.1], [1.5, 'flKnee', 0.3, 'in'], [1.9, 'flKnee', 0], [2.2, 'glas', 0.24], [2.6, 'glas', 0], [2.86, 'ouLook', 0.2], [3.0, 'ouLook', 0], [3.1, 'fnUpA', 0.1], [4.1, 'fnUpA', 0]],
  at(v, s) { const d = Math.max(0, s - 3.06); return { dx: 0, dy: Math.min(140, d * d * 700 + d * 20) }; },
  cues: [[0.02, (V, v, t) => { const c = v.nckRingAt || { x: v.x, y: v.y - 30 }; Sfx.play('twnKeys', 0, { n: 16 }); Sfx.play('nckClout', 0, { k: 1.3 }); for (let i = 0; i < 16; i++) nckFly({ x: c.x, y: c.y }, { x: v.x + (hash2(i, 1, 4) - 0.5) * 170, y: v.y - 2 + 14 * hash2(i, 2, 4) }, t + i * 0.02, 0.6 + 0.5 * hash2(i, 3, 4), 60 + 50 * hash2(i, 4, 4), { spin: 2 + 2 * hash2(i, 5, 4), tail: null }); Sfx.play('twnKeys', 0.7, { n: 12, k: 0.8 }); Sfx.play('twnKeys', 1.0, { n: 9, k: 0.9 });
    const S = {}; V.props.push({ F: V.F, t0: t + 0.7, t1: t + 9, y: () => v.u.y - 20, draw(q, tt) { for (let i = 0; i < 16; i++) { const T = t + i * 0.02 + 0.6 + 0.5 * hash2(i, 3, 4); if (tt < T) continue; clbStamp(q, S[i] || (S[i] = {}), 'k', [-16, -8, 16, 8], () => twnKey({ x: -7, y: 0 }, (hash2(i, 6, 4) - 0.5) * 50 + (i % 2 ? 180 : 0), 0.82, TWNK.brass, 0), v.u.x + (hash2(i, 1, 4) - 0.5) * 170, v.u.y - 2 + 14 * hash2(i, 2, 4)); } } }); }],
  [1.42, (V, v, t) => { Sfx.play('nckStep'); for (const s of [1, -1]) Fx.dust({ x: v.x + s * 8, y: v.u.y, dir: s, n: 5, t0: t }); }], [2.24, (V, v, t) => { if (v.nckEye) Fx.star({ x: v.nckEye.x, y: v.nckEye.y, t0: t, size: 5 }); Sfx.play('nckBell', 0.36, { k: 0.9, g: 0.6 }); }],
  [2.96, (V, v, t) => { v.nckDropT = t; Sfx.play('twnOpen', 0, { k: 0.8 }); Sfx.play('nckFall', 0.1); Sfx.play('twnSlam', 0.86, { k: 0.8 }); V.props.push({ F: V.F, t0: t, t1: t + 1.0, y: () => -9e4, draw(q, tt) { const o = Math.min(easeOut(clamp((tt - t) / 0.09, 0, 1)), 1 - easeIn(clamp((tt - t - 0.76) / 0.1, 0, 1))); twnHatch(q, v.x, v.u.y + 1, 58, o); nckBeam(q, v.x, v.u.y, 48, -50, o * 0.6); } }); }]],
};

Object.assign(SOUNDS, {
  nckBell(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.burst(t, { dur: 0.007, f: 5200, q: 1.2, gain: 0.2 * g }); S.ring(t, { f: 1760 * k, dur: 1.9, gain: 0.16 * g, parts: [1, 2.01, 2.98, 4.2] }); S.ring(t + 0.004, { f: 1764 * k, dur: 1.5, gain: 0.07 * g, parts: [1, 5.4] }); },
  nckHang(S, t, o = {}) { const k = o.k || 1; S.ring(t, { f: 2350 * k, dur: 0.35, gain: 0.07, parts: [1, 2.76, 5.4] }); S.burst(t, { dur: 0.01, f: 3000, q: 3, gain: 0.12 }); },
  nckClout(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 210 * k, f1: 62 * k, dur: 0.13, gain: 0.46 }); S.burst(t, { dur: 0.03, f: 1700 * k, q: 1.4, gain: 0.34 }); for (let i = 0; i < 4; i++) S.ring(t + i * 0.012, { f: (1500 + i * 640) * k, dur: 0.3, gain: 0.05, parts: [1, 2.7, 4.3] }); },
  nckDrag(S, t) { S.noise(t, 0.24, { filter: 'bandpass', f0: 2600, f1: 4200, q: 3, gain: 0.12, attack: 0.03 }); S.ring(t + 0.1, { f: 2900, dur: 0.2, gain: 0.03, parts: [1, 1.7] }); },
  nckRustle(S, t, o = {}) { const k = o.k || 1; for (let i = 0; i < 4; i++) S.noise(t + i * 0.035, 0.04, { filter: 'highpass', f0: (2400 + 700 * i) * k, f1: 3000 * k, q: 0.7, gain: 0.08, attack: 0.004 }); },
  nckPaper(S, t) { S.noise(t, 0.34, { filter: 'bandpass', f0: 1100, f1: 3600, q: 0.8, gain: 0.2, attack: 0.03 }); for (let i = 0; i < 7; i++) S.burst(t + i * 0.042, { dur: 0.012, f: 2600 + 200 * i, q: 2, gain: 0.08 }); },
  nckWrap(S, t) { for (let i = 0; i < 3; i++) { S.noise(t + i * 0.045, 0.05, { filter: 'bandpass', f0: 2000 + i * 500, f1: 1200, q: 0.9, gain: 0.26, attack: 0.002 }); S.thump(t + i * 0.045, { f0: 240, f1: 110, dur: 0.05, gain: 0.16 }); } },
  nckPen(S, t) { S.burst(t, { dur: 0.012, f: 3400, q: 5, gain: 0.16 }); S.burst(t + 0.05, { dur: 0.012, f: 4400, q: 5, gain: 0.12 }); },
  nckScratch(S, t, o = {}) { const k = o.k || 1; S.noise(t, 0.09, { filter: 'bandpass', f0: 3400 * k, f1: 5200 * k, q: 4, gain: 0.12, attack: 0.01 }); },
  nckStampS(S, t) { S.burst(t, { dur: 0.014, f: 2600, q: 2, gain: 0.3 }); S.thump(t, { f0: 320, f1: 120, dur: 0.07, gain: 0.3 }); S.noise(t + 0.01, 0.1, { filter: 'bandpass', f0: 900, f1: 400, q: 1, gain: 0.14, attack: 0.004 }); },
  nckRip(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 1500, f1: 5600, q: 0.7, gain: 0.42, attack: 0.002 }); for (let i = 0; i < 9; i++) S.burst(t + i * 0.024, { dur: 0.01, f: 2400 + 350 * i, q: 1.5, gain: 0.2 }); S.thump(t, { f0: 190, f1: 60, dur: 0.14, gain: 0.34 }); },
  nckStep(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.012, f: 1900 * k, q: 3, gain: 0.16 }); S.thump(t, { f0: 230 * k, f1: 110, dur: 0.05, gain: 0.16 }); },
  nckFeet(S, t, o = {}) { for (let i = 0; i < (o.n || 4); i++) { S.burst(t + i * 0.075, { dur: 0.01, f: 1700 + (i % 2) * 300, q: 3, gain: 0.13 }); S.thump(t + i * 0.075, { f0: 210, f1: 100, dur: 0.04, gain: 0.12 }); } },
  nckRattle(S, t, o = {}) { const g = o.g || 1; for (let i = 0; i < 6; i++) { S.burst(t + i * 0.042, { dur: 0.012, f: 1250 + (i % 2) * 320, q: 5, gain: 0.17 * g }); S.thump(t + i * 0.042, { f0: 170, f1: 110, dur: 0.03, gain: 0.08 * g }); } },
  nckCount(S, t, o = {}) { const k = o.k || 1; S.ring(t, { f: 1046 * k, dur: 0.45, gain: 0.1, parts: [1, 2.8, 5.1] }); S.burst(t, { dur: 0.01, f: 2400, q: 3, gain: 0.1 }); },
  nckSlap(S, t) { S.burst(t, { dur: 0.02, f: 1900, q: 0.8, gain: 0.44 }); S.noise(t, 0.06, { filter: 'highpass', f0: 1800, f1: 900, q: 0.7, gain: 0.2, attack: 0.001 }); S.thump(t, { f0: 260, f1: 120, dur: 0.05, gain: 0.2 }); },
  nckKickS(S, t) { S.thump(t, { f0: 180, f1: 56, dur: 0.14, gain: 0.5 }); S.burst(t, { dur: 0.03, f: 1000, q: 1.4, gain: 0.3 }); },
  nckUnroll(S, t) { S.noise(t, 0.42, { filter: 'lowpass', f0: 320, f1: 900, q: 0.8, gain: 0.32, attack: 0.03 }); for (let i = 0; i < 6; i++) S.thump(t + i * 0.055, { f0: 110 + i * 8, f1: 60, dur: 0.05, gain: 0.14 }); },
  nckYank(S, t, o = {}) { const k = o.k || 1; S.noise(t, 0.1, { filter: 'bandpass', f0: 700 * k, f1: 1700 * k, q: 0.8, gain: 0.36, attack: 0.002 }); S.thump(t, { f0: 150, f1: 60, dur: 0.12, gain: 0.32 }); S.swish(t + 0.05, { dur: 0.3, f0: 240, fp: 700, f1: 300, q: 0.8, gain: 0.2, peak: 0.6 }); },
  nckTumble(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 160 * k, f1: 50, dur: 0.16, gain: 0.46 }); S.noise(t, 0.12, { filter: 'lowpass', f0: 1100 * k, f1: 300, q: 0.7, gain: 0.34, attack: 0.002 }); },
  nckLock(S, t) { S.burst(t, { dur: 0.01, f: 1500, q: 6, gain: 0.26 }); S.burst(t + 0.07, { dur: 0.016, f: 900, q: 5, gain: 0.34 }); S.thump(t + 0.07, { f0: 170, f1: 80, dur: 0.06, gain: 0.26 }); },
  nckFall(S, t, o = {}) { const k = o.k || 1; S.swish(t, { dur: 0.5, f0: 1300 * k, fp: 700 * k, f1: 260 * k, q: 1.6, gain: 0.2, peak: 0.2 }); },
  nckRumble(S, t, o = {}) { const k = o.k || 1; S.noise(t, 0.9, { filter: 'lowpass', f0: 160 * k, f1: 260 * k, q: 1, gain: 0.44, attack: 0.1 }); for (let i = 0; i < 5; i++) S.thump(t + i * 0.13, { f0: 74 * k, f1: 40, dur: 0.14, gain: 0.24 }); },
  nckCreak(S, t, o = {}) { const k = o.k || 1; for (let i = 0; i < 9; i++) S.burst(t + i * 0.032 * (1 - i * 0.03), { dur: 0.02, f: (340 + 46 * i) * k, q: 9, gain: 0.24 }); },
  nckFlat(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 120 * k, f1: 30, dur: 0.42, gain: 0.72 }); S.noise(t, 0.34, { filter: 'lowpass', f0: 1800 * k, f1: 180, q: 0.7, gain: 0.5, attack: 0.002 }); S.burst(t, { dur: 0.05, f: 900 * k, q: 1, gain: 0.4 }); for (let i = 0; i < 7; i++) S.burst(t + 0.05 + i * 0.05, { dur: 0.018, f: 700 + 900 * Math.random(), q: 4, gain: 0.12 }); },
});
