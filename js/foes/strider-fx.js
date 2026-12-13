'use strict';
// THE STRIDER'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: strider-moves.js; body: strider.js).
//
// What's its own: the ash that comes off its coat in a sheet when it starts; hoofprints, split down the middle, that stay in the ground;
// the note of the bell, drawn; the red ribbons on its horns, which write the swing of its neck in the air; and a wave of ash that
// rolls along the ground and breaks over somebody.

const SRF_ASH = ['#8c6c62', '#604640', '#3a2824'], SRF_PALE = ['#c0a498', '#8c7068', '#5a443e', '#362624'], SRF_IRON = ['#e8e4f0', '#9a9aa8', '#585864'], SRF_RED = ['#f0a88c', '#ae463a', '#74261f'], SRF_HOT = ['#fff0b8', '#ffa030', '#d8480c'];
const strdAt = (v, q) => ({ x: v.x + View.dirOf(v.u) * q.x, y: v.y + (v.lift || 0) + q.y }), strdPt = (v, pick) => (v.skG ? strdAt(v, pick(v.skG)) : { x: v.x, y: v.y - 70 });

// ---------------------------------------------------------------- the pieces
FX_KINDS.srdPuff = (q, e, u, dt) => { const k = easeOut(u); krCloud(q, e.x + (e.dx || 0) * k, e.y + (e.dy || 0) * k, e.r * (0.55 + 0.75 * k), smooth(clamp(u * 1.3 - 0.3, 0, 1)) * 0.98, e.T || SRF_ASH, e.seed, dt); };
const strdPuffs = (x, y, T, n, r, o = {}) => { for (let i = 0; i < n; i++) { const H = j => hash2(i, j, 7 + (Math.round(x) & 31)), w = n > 1 ? i / (n - 1) * 2 - 1 : 0; Fx.kind('srdPuff', { x: x + w * r * 0.5, y: y - r * 0.3 * H(1), dx: w * r * (o.wide || 1.3) + (o.dx || 0), dy: (o.dy == null ? -r * 0.7 : o.dy) * (0.5 + H(2)), r: r * (0.42 + 0.25 * H(3)), t0: T + 0.02 * H(4), life: (o.life || 0.7) * (0.8 + 0.4 * H(5)), seed: i + 5, T: o.T, floor: !!o.floor }); } };
// a hoofprint: two toes pressed into the ash, the rim of it thrown up round them. It keeps its shape, and then the wind has it
FX_KINDS.srdPrint = (q, e, u) => {
  const a = 0.75 * (1 - smooth(clamp(u * 3 - 2, 0, 1))), k = e.k || 1; if (a < 0.05) return; for (const s of [-1, 1]) for (let y = -3; y <= 3; y++) for (let x = -7; x <= 7; x++) {
    const X = x / (6.2 * k) + 0.1, Y = (y - s * 1.9 * k) / (1.55 * k), d = X * X * (1 + 0.5 * (X > 0 ? X : 0)) + Y * Y; if (d > 1.7) continue; const n = hash2(x + 9, y + 9, e.seed); if (d > 1 && (y * s < 0 || n < 0.35)) continue; q.globalAlpha = a * (d > 1 ? 0.7 : 1); q.fillStyle = d > 1 ? '#b08878' : d > 0.55 ? '#2a1814' : '#180c0c'; q.fillRect(Math.round(e.x + x * e.d), Math.round(e.y + y * 0.8), 1, 1);
  } q.globalAlpha = 1;
};
// ash off the coat, all at once, in a sheet: it keeps the line of its back for a moment, and comes to pieces from the bottom up
FX_KINDS.srdSheet = (q, e, u, dt) => {
  const X = hmlTile(), L = e.L, f = 150 * dt * dt + 14 * dt, z = e.seed * 13; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], n = Math.max(1, Math.round(Math.abs(b.x - a.x))); for (let j = 0; j < n; j++) {
    const k = j / n, x = Math.round(lerp(a.x, b.x, k) + e.dx * easeOut(u)), y0 = lerp(a.y, b.y, k) - 4 * (1 - u), N = X[0][(z % 96) * 96 + ((x + 960) % 96)], F = f * (0.75 + 0.7 * N), top = y0 + F, H = e.h * (0.6 + 0.6 * N) * (1 - 0.35 * u); for (let y = Math.round(top); y < Math.min(e.fy, top + H); y++) { const v = (y - top) / H, g = X[1][(((y - Math.round(F)) * 2 + 960) % 96) * 96 + ((x * 2 + 960) % 96)], w = X[0][(((y - Math.round(F)) + 960 + z) % 96) * 96 + ((x + 960) % 96)]; if (w * 0.6 + g * 0.4 < 0.3 + u * 0.85 + v * 0.3) continue; q.fillStyle = g > 0.66 ? '#7c625a' : w > 0.5 ? '#54403a' : '#382a27'; q.fillRect(x, y, 1, 1); }
  } }
};
const strdSheet = (v, T, o = {}) => { const G = v.skG; if (!G) return; const P = [[-42, 0], [-34, -14], [-10, -19], [14, -17], [26, -14]].map(([a, y]) => strdAt(v, G.f(a, y))).sort((a, b) => a.x - b.x); Fx.kind('srdSheet', { L: P, h: o.h || 34, dx: o.dx || 0, fy: v.y + 2, t0: T, life: o.life || 0.8, seed: Math.floor(T * 11) & 31 }); };
// the note of the bell: two short arcs either side of it, going out
FX_KINDS.srdNote = (q, e, u) => { const P = e.v ? strdPt(e.v, G => ({ x: G.bell.x, y: G.bell.y + 6 })) : e, k = easeOut(u), m = e.k || 1; for (const s of [0, 180]) for (let i = 0; i < 3; i++) { const r = (9 + 6 * i + 13 * k) * m, w = (1 - u) * (2.2 - 0.45 * i), sp = 34 - 6 * i; if (w < 0.5) continue; for (let a = -sp; a <= sp; a += 3) { const ww = w * Math.cos(a / sp * Math.PI / 2); if (ww < 0.45) continue; q.fillStyle = SRF_IRON[ww > 1.4 ? 0 : u < 0.5 ? 1 : 2]; q.fillRect(Math.round(P.x + Math.cos((a + s) * D2R) * r), Math.round(P.y + Math.sin((a + s) * D2R) * r), Math.ceil(ww), Math.ceil(ww)); } } };
// a hoof landing on somebody: its own split shape, stamped in the air, opening
FX_KINDS.srdHoof = (q, e, u) => {
  const k = easeOut(u), R = e.r * (0.55 + 0.6 * k), th = e.r * 0.42 * (1 - u), c = Math.cos(e.an * D2R), s = Math.sin(e.an * D2R), ed = smooth(clamp(u * 1.6 - 0.6, 0, 1)); if (th < 0.8) return; for (const g of [-1, 1]) for (let a = -86; a <= 86; a += 2) {
    const A = a * D2R, w = th * Math.pow(Math.cos(A), 0.7), x0 = Math.cos(A) * R * 0.62, y0 = g * (R * 0.16 + (1 + g * Math.sin(A)) * R * 0.46); for (let j = 0; j < w; j++) { if (hash2(a + 90, j, g + 3) < ed) continue; const x = x0 - j, y = y0 + (hash2(a + 90, 1, 2) - 0.5); q.fillStyle = j < w * 0.3 ? '#fff8ec' : j < w * 0.65 ? '#f0d8c0' : '#b07868'; q.fillRect(Math.round(e.x + x * c - y * s), Math.round(e.y + x * s + y * c), 2, 1); }
  }
  for (let i = 0; i < 9; i++) { const an = (e.an + (i - 4) * 17 + 8 * (hash2(i, 1, 5) - 0.5)) * D2R, r0 = R * (0.9 + 0.9 * k), L = R * (0.3 + 0.7 * hash2(i, 2, 5)) * (1 - u); if (L > 2) A1FX.shard(q, e.x + Math.cos(an) * r0, e.y + Math.sin(an) * r0, an / D2R, L, 2.6, [null, '#8c6c62', '#d8bcac', '#fff8ec']); }
};
// the swing of its neck: the air it pulls round, broad and torn, and the two red ribbons on its horns written across it
FX_KINDS.srdSwing = (q, e, u, dt, t) => {
  const H = e.H || (e.H = []), v = e.v; if (t <= e.s1 && v.skG) { const G = v.skG, A = strdAt(v, G.H(-2, -18)), B = strdAt(v, G.H(5, -19)), C = strdAt(v, G.H(2, -8)), l = H[H.length - 1]; if (!l || t > l.t) H.push({ t, A, B, C }); } const K = 0.3; while (H.length && t - H[0].t > K) H.shift(); if (H.length < 2) return; let S = H; for (let n = 0; n < 2; n++) S = S.flatMap((p, i) => { const z = S[i + 1]; if (!z) return [p]; const m = w => ({ t: lerp(p.t, z.t, w), A: ntMix(p.A, z.A, w), B: ntMix(p.B, z.B, w), C: ntMix(p.C, z.C, w) }); return i ? [m(0.25), m(0.75)] : [p, m(0.75)]; });
  const N = hmlTile()[1]; for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i], sp = Math.hypot(b.C.x - a.C.x, b.C.y - a.C.y) / Math.max(0.001, b.t - a.t), n = Math.max(1, Math.ceil(Math.hypot(b.A.x - a.A.x, b.A.y - a.A.y) / 1.2)), p = clamp((sp - 120) / 300, 0, 1); if (p <= 0 || a.t < e.s0) continue;
    for (let j = 0; j < n; j++) { const z = j / n, age = (t - lerp(a.t, b.t, z)) / K, w = 12 * p * Math.pow(1 - age, 0.7), c = ntMix(a.C, b.C, z), m = Math.hypot(b.C.x - a.C.x, b.C.y - a.C.y) || 1, nx = -(b.C.y - a.C.y) / m, ny = (b.C.x - a.C.x) / m; for (let y = -w; y <= w; y++) { const X = Math.round(c.x + nx * y), Y = Math.round(c.y + ny * y), g = N[((Math.round(y * 5) + 960) % 96) * 96 + ((Math.round(i * 3 + z * 3) + 960) % 96)]; if (g < 0.34 + 0.6 * age || Math.abs(y) / w > 0.5 + g * 0.6) continue; q.fillStyle = g > 0.74 && age < 0.3 ? '#9c7c70' : g > 0.52 ? '#66504a' : '#40302c'; q.fillRect(X, Y, 1, 1); } } }
  for (const [P, o] of [['A', 0], ['B', 1.4]]) for (let i = 1; i < S.length; i++) { const a = S[i - 1][P], b = S[i][P], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y))); for (let j = 0; j < n; j++) { const s = lerp(S[i - 1].t, S[i].t, j / n), age = (t - s) / K, w = 3.2 * (1 - age), wy = 3 * age * Math.sin(s * 60 + o); if (w < 0.6) continue; q.fillStyle = SRF_RED[age < 0.3 ? 0 : age < 0.7 ? 1 : 2]; q.fillRect(Math.round(lerp(a.x, b.x, j / n)), Math.round(lerp(a.y, b.y, j / n) + wy), Math.ceil(w), Math.ceil(w)); } }
};
// a bank of ash rolling along the ground: low where it sets off, higher as it goes, its front tumbling over itself, and a long low tail
// of it settling behind. It breaks over whoever it was sent at. x0 y0 to x1 y1 in D seconds
FX_KINDS.srdWave = (q, e, u, dt, t) => {
  const P = k => ({ x: lerp(e.x0, e.x1, 0.3 * k + 0.7 * k * k), y: lerp(e.y0, e.y1, smooth(k)) }), k = clamp(dt / e.D, 0, 1), d = Math.sign(e.x1 - e.x0) || 1, over = Math.max(0, dt - e.D), br = clamp(over / (e.life - e.D), 0, 1), C = P(k), T = SRF_ASH;
  // the tail: where it has been, lying down again
  for (let i = 0; i < 24; i++) { const s = (i + 0.5) / 24, at = s * e.D; if (at > dt) break; const age = (dt - at) / 0.62; if (age > 1) continue; const p = P(s), r = (7 + 7 * s) * (0.75 + 0.5 * easeOut(age)) * (0.75 + 0.5 * hash2(i, 4, 6)); krCloud(q, p.x - d * 6, p.y - r * 0.4 - 3 * age, r, smooth(clamp(age * 1.2 - 0.15, 0, 1)), T, i * 3 + 1, t); }
  // the front: it goes round and over, so the top of it is always falling forward
  const h = e.h * (0.45 + 0.55 * smooth(clamp(dt / (e.D * 0.8), 0, 1))), go = br > 0 ? easeOut(br) * 20 : 0; if (br >= 1) return;
  for (let i = 0; i < 9; i++) { const a = (i / 9 + dt * 1.5) * TAU, up = Math.sin(a) * 0.5 + 0.5, r = h * (0.3 + 0.1 * hash2(i, 1, 3)), X = C.x - d * h * 0.42 - d * Math.cos(a) * h * 0.4 + d * h * 0.18 * up + d * go * (0.4 + up), Y = C.y - r * 0.6 - up * h * 0.62 * (1 - 0.6 * br); krCloud(q, X, Y, r, smooth(clamp(br * 1.25 - 0.05, 0, 1)), T, i + 4, t); }
  krCloud(q, C.x - d * h * 0.45 + d * go, C.y - h * 0.42 * (1 - 0.5 * br), h * 0.46, smooth(br), T, 2, t);
};
// breath, hanging in the air: it's run itself out
FX_KINDS.srdBreath = (q, e, u, dt) => { const k = easeOut(u); krCloud(q, e.x + e.d * 13 * k, e.y + 5 * k, 3 + 4 * k, 0.2 + 0.75 * u, ['#e8dcd4', '#c0aaa0', '#94786e'], e.seed, dt); };
for (const k of ['srdWave', 'srdPrint']) FX_FLOOR.add(k);          // (behind whoever it breaks on, so they're seen taking it)

// one hoof down: the sound, the print it leaves, and a bit of ash
function strdStep(A, v, p, n, g, t) {
  if (v.alpha < 0.2 || (v.lift || 0) < -3) return; const L = v.skG && v.skG.legs.find(l => l.k === n), q = L ? strdAt(v, L.P[3]) : { x: v.x, y: v.y }, d = View.dirOf(v.u) * (Math.cos(p.th * D2R) < 0 ? -1 : 1), y = v.y + (L ? L.z * 0.14 : 0);
  Sfx.play(g === 'gl' ? 'strGal' : 'strStep', 0, { i: 'ABCD'.indexOf(n), g: g === 'tr' ? 0.8 : 1 }); Fx.kind('srdPrint', { x: q.x + d * 2, y, d, t0: t, life: 5, seed: n.charCodeAt(0), floor: true, k: g === 'gl' ? 1.15 : 1 });
  if (g === 'gl') { strdPuffs(q.x - d * 6, y, t, 3, 11, { dx: -d * 18, dy: -10, life: 0.6, floor: true }); View.shake = { t0: t, amp: 1.1, dir: 0, len: 0.08 }; } else Fx.kind('srdPuff', { x: q.x - d * 3, y: y - 1, dx: -d * 7, dy: -3, r: g === 'tr' ? 5 : 3.6, t0: t, life: 0.45, seed: n.charCodeAt(0) & 7, floor: true });
}

// ---------------------------------------------------------------- its moves
ART.strider.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor); if (!v) return; const id = a.id, T0 = a.t0, u = a.actor, live = i => !(a.done && i >= a.bi), play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), shake = (t0, amp, len = 0.14, d = 0) => { V.shake = { t0, amp, dir: d, len }; }, light = (x, y, r, T, A, life, col = [255, 226, 200]) => V.lights.push({ x, y, r, col, a: A, t0: T, life }), tv = b => V.of(b.tgt || a.target);
  if (id === 'strdKick') {
    const B = a.blows; if (due('lk', T0 + 0.1)) play('strSnort', T0 + 0.12); if (due('tn', T0 + 1.42)) { play('strCloth', T0 + 1.42); strdPuffs(v.x, v.y, T0 + 1.5, 6, 12, { wide: 2.6, dy: -5, floor: true }); }
    B.forEach((b, i) => { const L = b.L, h = tv(b); if (due('sw' + i, L - 0.12)) play('strSwing', L - 0.12, { i }); if (h && live(i) && due('h' + i, L)) {
      const x = h.u.x - dir * 5, y = h.u.y - 30; play('strKick', L, { i }); Fx.kind('srdHoof', { x, y: y + (i ? 5 : 0), r: i ? 21 : 16, an: dir > 0 ? -8 : 188, t0: L, life: 0.34, floor: true }); if (i) Fx.kind('srdHoof', { x: x - dir * 3, y: y - 9, r: 17, an: dir > 0 ? -16 : 196, t0: L + 0.02, life: 0.34, floor: true }); strdPuffs(x, h.u.y, L, i ? 7 : 4, i ? 16 : 11, { dx: dir * 24, dy: -8, floor: true }); light(x, y, 70, L, 0.13, 0.18); shake(L, i ? 6 : 3.4, i ? 0.28 : 0.16, dir); if (i) strdSheet(v, L, { dx: -dir * 16, h: 24 });
    } });
    if (B[1] && live(1) && due('dn', B[1].L + 0.4)) { const T = B[1].L + 0.4; play('strLand', T, { g: 0.7 }); strdPuffs(v.x + dir * 24, v.y, T, 5, 11, { wide: 2, dy: -5, floor: true }); shake(T, 2); }
  }
  if (id === 'strdNeck') {
    const b = a.blows[0], L = b ? b.L : T0 + 2.75, h = b && tv(b); if (due('lk', T0 + 0.1)) play('strSnort', T0 + 0.12); if (due('st', T0 + 1.36)) { play('strLand', T0 + 1.38, { g: 0.5 }); strdPuffs(v.x, v.y, T0 + 1.38, 6, 11, { wide: 3.4, dy: -4, floor: true }); }
    if (due('tr', L - 1.1)) { Fx.kind('srdSwing', { v, s0: L - 0.18, s1: L + 0.05, t0: L - 1.1, life: 1.6 }); play('strRound', L - 1.05, { d: 0.8 }); }
    if (due('bl', L - 0.26)) { play('strBell', L - 0.26, { g: 1.2, big: 1 }); Fx.kind('srdNote', { v, k: 1.35, t0: L - 0.26, life: 0.55 }); } if (due('dn', L - 0.16)) play('strSwing', L - 0.17, { i: 2 });
    if (h && live(0) && due('h0', L)) { const x = h.u.x - dir * 4, y = h.u.y - 30; play('strNeck', L); Fx.star({ x, y, t0: L, size: 15, floor: true }); Fx.kind('srdHoof', { x, y, r: 24, an: dir > 0 ? 52 : 128, t0: L, life: 0.4, floor: true }); strdPuffs(x, h.u.y, L + 0.02, 10, 20, { wide: 2.6, dy: -10, life: 0.9, floor: true }); light(x, y, 90, L, 0.15, 0.2); shake(L, 7, 0.34, dir); strdSheet(v, L, { dx: dir * 14 }); }
  }
  if (id === 'strdRoll') {
    if (due('k1', T0 + 0.27)) { play('strLand', T0 + 0.27, { g: 0.5 }); strdPuffs(v.x + dir * 20, v.y, T0 + 0.27, 4, 10, { dy: -4, floor: true }); } if (due('k2', T0 + 0.6)) { play('strLand', T0 + 0.6, { g: 0.8 }); strdPuffs(v.x - dir * 6, v.y, T0 + 0.6, 7, 14, { wide: 3, dy: -6 }); shake(T0 + 0.6, 2.4); }
    if (due('gr', T0 + 0.9)) play('strGrunt', T0 + 0.94);
    // over it goes: down comes its back, and the ash goes out from under it
    a.blows.forEach((b, i) => { const L = b.L, S = L - 0.53, h = tv(b); if (!live(i) && !(a.done && i < a.bi)) return; if (h && due('w' + i, S)) { play('strRoll', S, { i }); strdPuffs(v.x - dir * 4, v.y, S, 8, 17, { wide: 2.4, dy: -14, life: 0.9, floor: true }); Fx.kind('srdWave', { x0: v.x + dir * 30, y0: v.y + 1, x1: h.u.x + dir * 2, y1: h.u.y + 2, h: i === 2 ? 46 : 40, D: 0.53, hit: L, t0: S, life: 0.95, floor: true }); play('strWave', S, { i }); shake(S, 3.2, 0.2); }
      if (h && live(i) && due('h' + i, L)) { const x = h.u.x, y = h.u.y - 24; play('strBreak', L, { i }); strdPuffs(x + dir * 6, h.u.y - 6, L, 9, 19, { wide: 2, dy: -24, dx: dir * 14, life: 0.95, floor: true }); Fx.sparks({ x: x - dir * 6, y, dx: dir, dy: -0.7, n: 8, speed: 130, t0: L, tones: ['#d8bcac', '#8c6c62', '#ff9430'], floor: true }); shake(L, 3.6 + 0.6 * i, 0.2, dir); } });
    if (a.done) { const E = a.lastL; if (due('up', E + 0.5)) play('strCloth', E + 0.5); if (due('sh', E + 1.08)) { play('strShake', E + 1.08); strdSheet(v, E + 1.1, { h: 40 }); strdSheet(v, E + 1.28, { h: 30, dx: 8 }); } }
  }
  if (id === 'strdBolt') {
    if (due('cr', T0 + 0.05)) { play('strCry', T0 + 0.06, { big: 1 }); strdSheet(v, T0 + 0.08); } if (due('re', T0 + 0.44)) { play('strCry', T0 + 0.5); play('strCloth', T0 + 0.44); } for (let i = 0; i < 6; i++) if (due('b' + i, T0 + 0.1 + i * 0.15)) { play('strBell', T0 + 0.1 + i * 0.15, { g: 0.6, i }); if (i % 2 === 0) Fx.kind('srdNote', { v, t0: T0 + 0.1 + i * 0.15, life: 0.3, k: 0.8 }); }
    if (due('ld', T0 + 1.04)) { play('strLand', T0 + 1.04); strdPuffs(v.x + dir * 22, v.y, T0 + 1.04, 7, 14, { wide: 2, dy: -8, floor: true }); shake(T0 + 1.04, 4, 0.2); }
    a.blows.forEach((b, i) => { const L = b.L, h = tv(b); if (h && live(i) && due('h' + i, L)) { const x = h.u.x - dir * 3, y = h.u.y - 24; play('strStomp', L, { i }); Fx.kind('srdHoof', { x, y: y + 4, r: 19 + i, an: dir > 0 ? 58 : 122, t0: L, life: 0.36, floor: true }); Fx.star({ x, y, t0: L, size: 11 + i, floor: true }); strdPuffs(x, h.u.y, L, 9, 18, { wide: 2.6, dy: -10, life: 0.8, floor: true }); light(x, y, 70, L, 0.14, 0.2); shake(L, 4.6 + 0.8 * i, 0.24, dir); play('strBell', L, { g: 0.7, i }); } if (live(i) && due('u' + i, L + 0.1)) play('strCloth', L + 0.1); });
    const hl = a.pcT == null ? 0 : 0.2; if (a.done && due('tr', a.lastL + 0.62 + hl)) play('strCry', a.lastL + 0.66 + hl, { soft: 1 });
  }
  if (id === 'strdGraze') { for (const s of [0.62, 1.0]) if (due('p' + s, T0 + s - 0.08)) { play('strTug', T0 + s - 0.08); const p = strdPt(v, G => G.nose); Fx.kind('srdPuff', { x: p.x, y: v.y - 2, dy: -5, r: 4, t0: T0 + s - 0.06, life: 0.5, seed: 4 }); } if (due('ch', T0 + 1.35)) play('strChew', T0 + 1.35); }
  if (id === 'strdPant') { if (due('sh', T0 + 1.24)) { play('strShake', T0 + 1.24, { g: 0.7 }); strdSheet(v, T0 + 1.28, { h: 22 }); } }
};

// ---------------------------------------------------------------- ridden (Come By)
// the glaive going round off its side: the ground the edge has covered in the last moment, on fire if the blade is lit
FX_KINDS.srdGlaive = (q, e, u, dt, t) => {
  const H = e.H || (e.H = []), v = e.v, K = 0.17; if (t <= e.s1 && v.p) { const G = awRig(v.p), d = v.flip ? -1 : 1, P = o => ({ x: v.x + d * o.x, y: v.y + (v.lift || 0) + o.y }); if (!H.length || t > H[H.length - 1].t) H.push({ t, A: P(G.at(AW_POLE + 2, 2)), B: P(G.at(AW_TIP + 1, 3)) }); } while (H.length && t - H[0].t > K) H.shift(); if (H.length < 3) return;
  let S = H; for (let n = 0; n < 2; n++) S = S.flatMap((p, i) => { const z = S[i + 1]; if (!z) return [p]; const m = w => ({ t: lerp(p.t, z.t, w), A: ntMix(p.A, z.A, w), B: ntMix(p.B, z.B, w) }); return i ? [m(0.25), m(0.75)] : [p, m(0.75)]; }); const N = hmlTile()[1], T = e.lit ? ['#ffe6a0', '#ff9a30', '#e0500c', '#8a2408'] : ['#f2eee6', '#c4bcae', '#847a68', '#3a3438'];
  for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i], n = Math.max(1, Math.ceil(Math.hypot(b.B.x - a.B.x, b.B.y - a.B.y))); if (n > 60) continue; for (let j = 0; j < n; j++) { const z = j / n, A = ntMix(a.A, b.A, z), B = ntMix(a.B, b.B, z), age = (t - lerp(a.t, b.t, z)) / K, L = Math.ceil(Math.hypot(B.x - A.x, B.y - A.y)); for (let r = 0; r <= L; r++) { const w = r / L, x = Math.round(lerp(A.x, B.x, w)), y = Math.round(lerp(A.y, B.y, w)), g = N[((y * 2 + 960) % 96) * 96 + ((x * 2 + 960) % 96)], k = w * 1.15 - age * 1.05 + (g - 0.5) * 0.35; if (k < 0.12) continue; q.fillStyle = T[k > 0.9 ? 0 : k > 0.62 ? 1 : k > 0.36 ? 2 : 3]; q.fillRect(x, y, 1, 1); } } }
};
// where it bit: one long cut the way the blade was going, opening in the middle and closing
FX_KINDS.srdCut = (q, e, u) => { const T = e.lit ? ['#fff6d8', '#ffb040', '#e0500c'] : ['#ffffff', '#d8d0c4', '#847a68'], L = e.r * (0.6 + 0.6 * easeOut(u)), th = e.r * 0.2 * (1 - u) ** 0.8, c = Math.cos(e.an * D2R), s = Math.sin(e.an * D2R); for (let j = -L; j <= L; j++) { const k = j / L, w = th * (1 - k * k), b = 5 * (1 - k * k); for (let i = -w; i <= w; i++) { q.fillStyle = T[Math.abs(i) < w * 0.4 ? 0 : Math.abs(i) < w * 0.75 ? 1 : 2]; q.fillRect(Math.round(e.x + c * j - s * (i + b)), Math.round(e.y + s * j + c * (i + b)), 1, 1); } } };
if (ART.ashwalker) {
  const fx0 = ART.ashwalker.actFx;
  ART.ashwalker.actFx = function (V, a, t, due, dir) {
    if (a.id !== 'awRide') return fx0.call(this, V, a, t, due, dir); const v = V.of(a.actor), S = a.skHorse && V.of(a.skHorse); if (!v || !S || !a.blows.length) return; const T0 = a.t0, B = a.blows, E = B[B.length - 1].L, lit = awLit(a.actor), play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), live = i => !(a.done && i >= a.bi);
    if (due('wh', T0 + 0.2)) { play('strWhistle', T0 + 0.22); Fx.kind('srdNote', { x: v.x + dir * 9, y: v.y - 40, k: 0.8, t0: T0 + 0.24, life: 0.4 }); Fx.kind('srdNote', { x: v.x + dir * 9, y: v.y - 40, k: 0.8, t0: T0 + 0.5, life: 0.4 }); } if (due('be', T0 + 0.42)) play('strBell', T0 + 0.42, { g: 0.7 });
    if (due('up', T0 + 1.3)) { play('strCloth', T0 + 1.3); strdPuffs(v.x, v.y, T0 + 1.32, 3, 7, { dy: -4, floor: true }); } if (due('st', T0 + 1.64)) { play('strLand', T0 + 1.64, { g: 0.35 }); play('strBell', T0 + 1.66, { g: 0.6 }); strdSheet(S, T0 + 1.66, { h: 18 }); }
    if (due('sn', T0 + 1.84)) play('strSnort', T0 + 1.84); if (due('tr', B[0].L - 0.24)) Fx.kind('srdGlaive', { v, lit, s1: E + 0.26, t0: B[0].L - 0.24, life: E - B[0].L + 0.8 });
    B.forEach((b, i) => { const L = b.L, h = V.of(b.tgt || a.target); if (live(i) && due('s' + i, L - 0.14)) play('awSwish', L - 0.14, { lit }); if (h && live(i) && due('h' + i, L)) { const x = h.u.x - dir * 4, y = h.u.y - 26; play('awHit', L, { big: i === 2 }); if (lit) play('awFlare', L); Fx.kind('srdCut', { x, y, r: 27 + 4 * i, an: dir > 0 ? -32 : 212, lit, t0: L, life: 0.3, floor: true }); Fx.sparks({ x, y, dx: dir, dy: -0.9, n: 9, speed: 150, t0: L, tones: lit ? AW_HOT : AW_GREY, floor: true }); V.lights.push({ x, y, r: 60, col: lit ? [255, 150, 70] : [255, 226, 200], a: 0.13, t0: L, life: 0.2 }); V.shake = { t0: L, amp: 3.6 + i, dir, len: 0.2 }; } });
    const of = E + 2.3 + (a.pcT == null ? 0 : 0.2); if (a.done && due('of', of)) { play('awKick', of); strdPuffs(a.actor.x, a.actor.y, of + 0.02, 4, 9, { wide: 2, dy: -4, floor: true }); }
  };
}

// ---------------------------------------------------------------- what happens outside its own moves
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), u = e.unit, T = e.t, v = u && this.of(u); if (!v || !String(e.type).startsWith('strd')) return r; const d = this.dirOf(u);
    if (e.type === 'strdHit' && !u.down) { if (v.skCry == null || T - v.skCry > 2.2) { v.skCry = T; Sfx.play('strCry', 0.06, { soft: 1 }); } strdSheet(v, T, { h: 14, life: 0.5, dx: -d * 8 }); }
    if (e.type === 'strdSpook' && !u.down) { Sfx.play('strSpook', 0.08, { n: e.n }); Fx.kind('srdNote', { v, t0: T + 0.1, life: 0.45 }); strdSheet(v, T + 0.06, { h: 20 + 7 * e.n }); this.num(u, null, 0, ['', 'NERVOUS', 'ABOUT TO RUN', 'IT BOLTS'][e.n] || 'IT BOLTS', 'weak', T + 0.16); }
    if (e.type === 'strdCalm') this.num(u, null, 0, e.n ? 'CALMER' : 'CALM', 'weak', T + 0.05);
    if (e.type === 'strdBlown') { Sfx.play('strPant', 0.1); this.num(u, null, 0, 'OUT OF BREATH', 'weak', T + 0.1); }
    if (e.type === 'strdTrample') { const y = v.y - 16; v.hit = { t0: T, amp: 7, dir: this.dirOf(e.by), fl: 0.6, hold: 0.04 }; this.num(u, null, 0, e.dmg, 'weak', T + 0.02); Sfx.play('strStomp', 0, { i: 1 }); Fx.kind('srdHoof', { x: v.x, y, r: 18, an: 90, t0: T, life: 0.34, floor: true }); strdPuffs(v.x, v.y, T, 8, 16, { wide: 2.4, dy: -10, floor: true }); this.shake = { t0: T, amp: 4, dir: 0, len: 0.2 }; }
    return r;
  };
  const up0 = View.update;
  View.update = function (t) {
    const r = up0.call(this, t); if (!this.F) return r;
    for (const u of this.F.units) {
      if (u.kind !== 'strider' || u.down) continue; const v = this.of(u); if (!v || !v.skG) continue; const d = this.dirOf(u), busy = this.F.act && this.F.act.actor === u, q = t + u.id * 1.7;
      // blown: its breath, once a heave
      if (u.skBlown && !(busy && this.F.act.id === 'strdBolt')) { const n = Math.floor(q * 7 / (2 * Math.PI)); if (v.skBr !== n) { v.skBr = n; const p = strdPt(v, G => G.nose); Fx.kind('srdBreath', { x: p.x, y: p.y, d, t0: t, life: 0.7, seed: n & 15 }); Sfx.play('strPant', 0, { g: 0.5 }); } }
      // frightened: ash shaken loose
      if (strdFr(u) >= 2 && !busy && t - (v.skSh || 0) > 0.9) { v.skSh = t; strdSheet(v, t, { h: 12, life: 0.6 }); Fx.kind('srdNote', { v, t0: t, life: 0.3, k: 0.7 }); }
      // at rest: the pull, and the chewing after it
      const C = q % 11, calm = !busy && !strdFr(u) && !u.skBlown && !u.broken && !(v.skA && v.skA.aim > 0.2); if (calm) for (const s of [4.12, 5.12]) if (v.skC < s && C >= s) { Sfx.play('strTug', 0); const p = strdPt(v, G => G.nose); Fx.kind('srdPuff', { x: p.x, y: v.y - 2, dy: -4, r: 3.4, t0: t, life: 0.45, seed: 4 }); } if (calm && v.skC < 6.5 && C >= 6.5) Sfx.play('strChew', 0); v.skC = C;
    }
    return r;
  };
}

// ---------------------------------------------------------------- its entrance and its fall
// It walks out of the haze, the legs first, as if there were nothing on top of them. It stops, and looks at you.
ARRIVE.strider = {
  len: 3.3, keys: [[0, 'enFar', 0], [2.1, 'enNear', 2.1, 'lin'], [2.4, 'enStop', 0.3], [2.85, 'enStop', 0], [3.3, 'idle', 0.4]],
  cues: [[2.2, (V, v, t) => { Sfx.play('strBell', 0, { g: 0.6 }); Fx.kind('srdNote', { v, t0: t, life: 0.5 }); }], [2.42, () => Sfx.play('strSnort')]],
};
// Beaten, it looks behind it for somebody. Then it gets down the way it would at night, front knees and back, and puts its head down.
// If nobody ever made it run, it isn't beaten, only finished with this: it turns round, has one more look at you, and goes home.
const STRD_FALL = {
  len: 3.7, lie: 0.7, keys: [[0, 'flHit', 0.1, 'out'], [0.3, 'flHit', 0], [0.72, 'flLook', 0.36], [1.12, 'flLook', 0], [1.58, 'flKnees', 0.42], [2.02, 'flDown', 0.4], [2.32, 'flDown', 0], [3.1, 'flRest', 0.74], [3.7, 'flRest', 0]],
  cues: [[0.02, (V, v, t) => { Sfx.play('strCry', 0, { big: 1 }); strdSheet(v, t); }], [1.5, (V, v, t) => { Sfx.play('strLand', 0, { g: 0.5 }); strdPuffs(v.x + V.dirOf(v.u) * 18, v.y, t, 4, 9, { dy: -4, floor: true }); }], [1.96, (V, v, t) => { Sfx.play('strLand', 0, { g: 0.8 }); strdPuffs(v.x, v.y, t, 8, 14, { wide: 3, dy: -6 }); }], [3.04, (V, v, t) => { Sfx.play('strBell', 0, { g: 1, big: 1 }); Fx.kind('srdNote', { v, t0: t, life: 0.7, k: 1.1 }); }]],
};
const STRD_LEAVE = {
  len: 5.1, lie: 0, keys: [[0, 'flHit', 0.1, 'out'], [0.3, 'flHit', 0], [0.66, 'enStop', 0.34], [1.0, 'enStop', 0], [1.46, 'gwTurn', 0.44], [1.8, 'gwBack', 0.3], [2.4, 'gwBack', 0], [2.7, 'gwTurn', 0.28], [5.1, 'gwGo', 2.4, 'lin']],
  cues: [[0.02, (V, v, t) => { Sfx.play('strCry', 0, { soft: 1 }); strdSheet(v, t); }], [1.1, () => Sfx.play('strCloth')], [1.9, (V, v, t) => { Sfx.play('strBell', 0, { g: 0.6 }); Fx.kind('srdNote', { v, t0: t, life: 0.5 }); }], [3.3, () => Sfx.play('strBell', 0, { g: 0.4 })], [4.2, () => Sfx.play('strBell', 0, { g: 0.22 })]],
};
Object.defineProperty(FALL, 'strider', { enumerable: true, configurable: true, get() { const F = typeof View !== 'undefined' && View.F, u = F && F.units.find(q => q.kind === 'strider'); return u && !u.skBolted ? STRD_LEAVE : STRD_FALL; } });

// ---------------------------------------------------------------- sounds: hooves on ash, an iron bell, an animal that's frightened
Object.assign(SOUNDS, {
  strStep(S, t, o = {}) { const k = [1, 1.12, 0.94, 1.06][o.i || 0], g = o.g || 1; S.thump(t, { f0: 150 * k, f1: 56, dur: 0.07, gain: 0.14 * g }); S.burst(t, { dur: 0.018, f: 900 * k, q: 1.4, gain: 0.07 * g }); S.noise(t + 0.015, 0.09, { filter: 'bandpass', f0: 1500, f1: 600, q: 0.7, gain: 0.035 * g, attack: 0.01 }); },
  strGal(S, t, o = {}) { const k = [1, 1.14, 0.92, 1.08][o.i || 0]; S.thump(t, { f0: 170 * k, f1: 44, dur: 0.12, gain: 0.4 }); S.burst(t, { dur: 0.025, f: 720 * k, q: 1.1, gain: 0.2 }); S.noise(t + 0.02, 0.14, { filter: 'lowpass', f0: 1100, f1: 260, gain: 0.1, attack: 0.01 }); },
  strLand(S, t, o = {}) { const g = o.g || 1; S.thump(t, { f0: 130, f1: 34, dur: 0.24, gain: 0.5 * g }); S.noise(t, 0.3, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.18 * g, attack: 0.01 }); S.burst(t + 0.05, { dur: 0.02, f: 620, q: 1.4, gain: 0.12 * g }); },
  // the bell: cheap iron, a clank and two notes that don't agree
  strBell(S, t, o = {}) { const g = (o.g || 1) * 0.5, k = (o.i || 0) % 2 ? 1.03 : 1, d = o.big ? 1.5 : 0.5; for (const [f, a, m] of [[612, 0.12, 1], [934, 0.08, 0.7], [1490, 0.05, 0.4], [2310, 0.025, 0.2]]) S.tone(t, d * m, { type: 'triangle', f0: f * k, f1: f * k * 0.995, gain: a * g * 1.6, attack: 0.001 }); S.burst(t, { dur: 0.012, f: 2600, q: 1.6, gain: 0.1 * g }); },
  strCry(S, t, o = {}) { const g = o.soft ? 0.5 : 1, n = o.big ? 9 : 6, k = o.big ? 1.12 : 1; for (let i = 0; i < n; i++) S.tone(t + i * 0.052, 0.062, { type: 'sawtooth', f0: (330 + 60 * Math.sin(i * 1.1)) * k * (1 - 0.03 * i), f1: (300 + 70 * Math.sin(i * 1.1 + 0.6)) * k * (1 - 0.03 * i), gain: 0.055 * g * Math.sin(Math.PI * (i + 1) / (n + 1.5)), attack: 0.012 }); S.noise(t, n * 0.052, { filter: 'bandpass', f0: 1300, f1: 800, q: 1.2, gain: 0.07 * g, attack: 0.05 }); },
  strSpook(S, t, o = {}) { const n = o.n || 1; S.noise(t, 0.2, { filter: 'bandpass', f0: 700, f1: 1500, q: 0.8, gain: 0.14, attack: 0.02 }); for (let i = 0; i < 2 + n * 2; i++) SOUNDS.strBell(S, t + 0.04 + i * 0.075, { g: 0.5 + 0.15 * n, i }); if (n > 1) SOUNDS.strCry(S, t + 0.06, { soft: n < 3, big: n > 2 }); },
  strSnort(S, t) { S.noise(t, 0.22, { filter: 'bandpass', f0: 620, f1: 320, q: 1.1, gain: 0.2, attack: 0.02 }); S.tone(t, 0.16, { type: 'sawtooth', f0: 92, f1: 66, gain: 0.04, attack: 0.02 }); },
  strWhistle(S, t) { S.tone(t, 0.16, { type: 'sine', f0: 1180, f1: 1620, gain: 0.07, attack: 0.02 }); S.tone(t + 0.17, 0.34, { type: 'sine', f0: 1640, f1: 1060, gain: 0.07, attack: 0.02 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 1700, f1: 1300, q: 5, gain: 0.03, attack: 0.03 }); },
  strCloth(S, t) { S.noise(t, 0.3, { filter: 'bandpass', f0: 320, f1: 900, q: 0.7, gain: 0.15, attack: 0.12 }); },
  strSwing(S, t, o = {}) { S.swish(t, { dur: o.i === 2 ? 0.26 : 0.19, f0: 200, fp: o.i === 2 ? 760 : 1100, f1: 260, q: 0.9, gain: o.i ? 0.34 : 0.24, peak: 0.75 }); },
  strKick(S, t, o = {}) { const b = o.i; S.thump(t, { f0: 210, f1: 34, dur: b ? 0.34 : 0.2, gain: b ? 0.72 : 0.5 }); S.burst(t, { dur: 0.03, f: 950, q: 0.8, gain: b ? 0.5 : 0.36 }); if (b) { S.burst(t + 0.028, { dur: 0.03, f: 780, q: 0.8, gain: 0.4 }); S.noise(t, 0.26, { filter: 'lowpass', f0: 1500, f1: 260, gain: 0.2, attack: 0.005 }); } },
  strRound(S, t, o = {}) { const d = o.d || 0.8; S.swish(t, { dur: d, f0: 110, fp: 420, f1: 170, q: 0.8, gain: 0.3, peak: 0.6 }); S.tone(t, d, { type: 'sine', f0: 52, f1: 84, gain: 0.1, attack: d * 0.6 }); },
  strNeck(S, t) { S.thump(t, { f0: 180, f1: 24, dur: 0.5, gain: 0.8 }); S.burst(t, { dur: 0.045, f: 560, q: 0.6, gain: 0.54 }); S.burst(t + 0.02, { dur: 0.02, f: 1500, q: 1, gain: 0.22 }); S.noise(t, 0.45, { filter: 'lowpass', f0: 1200, f1: 150, gain: 0.28, attack: 0.01 }); SOUNDS.strBell(S, t + 0.03, { g: 0.8 }); },
  strGrunt(S, t) { S.tone(t, 0.34, { type: 'sawtooth', f0: 104, f1: 72, gain: 0.07, attack: 0.05 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 500, f1: 240, gain: 0.14, attack: 0.05 }); },
  strRoll(S, t, o = {}) { S.thump(t, { f0: 96, f1: 28, dur: 0.36, gain: 0.6 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 800, f1: 180, gain: 0.26, attack: 0.02 }); SOUNDS.strBell(S, t + 0.04, { g: 0.5, i: o.i }); },
  strWave(S, t, o = {}) { S.noise(t, 0.56, { filter: 'bandpass', f0: 260, f1: 1300 + 120 * (o.i || 0), q: 0.6, gain: 0.3, attack: 0.36 }); },
  strBreak(S, t, o = {}) { S.noise(t, 0.6, { filter: 'lowpass', f0: 2300, f1: 260, gain: 0.34, attack: 0.008 }); S.thump(t, { f0: 130, f1: 40, dur: 0.24, gain: 0.46 }); S.burst(t, { dur: 0.04, f: 640 + 60 * (o.i || 0), q: 0.7, gain: 0.24 }); },
  strStomp(S, t, o = {}) { const k = 1 - 0.05 * (o.i || 0); S.thump(t, { f0: 190 * k, f1: 30, dur: 0.3, gain: 0.66 }); S.burst(t, { dur: 0.03, f: 820 * k, q: 0.8, gain: 0.4 }); S.burst(t + 0.035, { dur: 0.025, f: 700 * k, q: 0.9, gain: 0.3 }); S.noise(t, 0.3, { filter: 'lowpass', f0: 1200, f1: 220, gain: 0.2, attack: 0.006 }); },
  strTug(S, t) { S.noise(t, 0.1, { filter: 'bandpass', f0: 1700, f1: 2700, q: 1.4, gain: 0.05, attack: 0.04 }); S.burst(t + 0.09, { dur: 0.02, f: 1500, q: 1.6, gain: 0.06 }); },
  strChew(S, t) { for (let i = 0; i < 4; i++) S.noise(t + i * 0.21, 0.08, { filter: 'bandpass', f0: 900 + 150 * (i % 2), f1: 600, q: 1.5, gain: 0.04, attack: 0.02 }); },
  strShake(S, t, o = {}) { const g = o.g || 1; for (let i = 0; i < 6; i++) { S.noise(t + i * 0.07, 0.07, { filter: 'bandpass', f0: 700 + 200 * (i % 2), f1: 500, q: 0.8, gain: 0.13 * g, attack: 0.02 }); SOUNDS.strBell(S, t + 0.02 + i * 0.07, { g: 0.5 * g, i }); } },
  strPant(S, t, o = {}) { const g = o.g || 1; S.noise(t, 0.24, { filter: 'bandpass', f0: 900, f1: 420, q: 0.9, gain: 0.16 * g, attack: 0.05 }); S.noise(t + 0.34, 0.26, { filter: 'bandpass', f0: 420, f1: 760, q: 0.9, gain: 0.08 * g, attack: 0.14 }); },
});
