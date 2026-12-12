'use strict';
// THE COLLECTOR WITH THE LONG AXE (plan 45, 3.7; step 21): poses, how its moves look, effects, sounds, words. Their timings and
// the rule: collector2-moves.js. The tools: collector-kit.js.
// Few blows, each a heavy one. Its effects are stone: chips off it (cqChips), and the air and the road opened by one long cut
// (cqCleave).
// STUCK: the last blow guarded perfectly, and the head goes so deep that when he pulls it out a lump of the road comes with it.
// He drags that home (CQ_STUCK), and his next turn goes on knocking it off.
{
  const S = { w: 8, wh: 0, gf: 1, fk: 14, gp: 8, ws: -1, adv: 1 }, A = (n, o) => cqPoseAdd(n, Object.assign({}, S, o));
  // ---- Timber
  A('axSpit', { ff: 12, fb: -10, drop: 3, lean: 2, tip: 14, rHx: 14, rHy: -42, wa: 84, ws: 1, gf: 0, lHx: 13, lHy: -52, lfg: 0.8, face: 3 });
  A('axRub', { ff: 12, fb: -10, drop: 2, lean: 3, tip: 8, rHx: 15, rHy: -43, wa: 84, ws: 1, gf: 1, fk: -3, face: 0, sho: 2 });
  A('axGrip', { ff: 16, fb: -12, drop: 7, lean: 7, tip: 12, rHx: 15, rHy: -40, wa: 74, ws: 1, fk: 13, face: 4 });
  A('axStep', { ff: 15, fb: -12, drop: 4, lean: 2, tip: 4, rHx: 1, rHy: -35, wa: -104, fk: 16, face: 4, cfl: 0.4 });
  A('axUp', { ff: 14, fb: -13, drop: 1, lean: -4, tip: 0, rHx: 2, rHy: -62, wa: -98, fk: 9, face: 4, sho: 4 });
  A('axUp2', { ff: 11, fb: -16, drop: 0, lean: -11, tip: -6, rHx: -5, rHy: -65, wa: -146, fk: 7, face: 4, sho: 5, ffy: 3 });
  A('axDown', { ff: 26, fb: -17, drop: 15, lean: 18, tip: 22, rHx: 18, rHy: -33, wa: 38, gp: 5, fk: 9, face: 1, cfl: 1 });
  A('axDownF', { ff: 26, fb: -17, drop: 17, lean: 19, tip: 28, rHx: 18, rHy: -31, wa: 41, gp: 5, fk: 9, face: 3 });
  A('axLift', { ff: 19, fb: -12, drop: 8, lean: 2, tip: 8, rHx: 10, rHy: -36, wa: 18, gp: 7, fk: 14, face: 1, sho: 2 });
  A('axCarry', { ff: 12, fb: -10, drop: 2, lean: 2, tip: 4, rHx: 7, rHy: -35, wa: -126, gp: 9, gf: 0, ws: 1, lHx: 17, lHy: -26, face: 0 });
  // ---- Firewood
  A('axToe', { ff: 25, fb: -9, ffy: 2, drop: 6, lean: -2, tip: 18, rHx: 3, rHy: -36, wa: -120, fk: 15, face: 4 });
  A('axKick', { ff: 27, fb: -9, ffy: 21, drop: 1, lean: -8, tip: 2, rHx: 0, rHy: -38, wa: -124, fk: 15, face: 1 });
  A('axMid', { ff: 24, fb: -16, drop: 10, lean: 12, tip: 8, rHx: 17, rHy: -42, wa: 2, gp: 5, fk: 9, face: 1, tw: 0.8, cfl: 0.8 });
  A('axMidF', { ff: 25, fb: -17, drop: 14, lean: 16, tip: 14, rHx: 14, rHy: -32, wa: 50, gp: 5, fk: 9, face: 4, tw: 0.8 });
  A('axLean', { ff: 13, fb: -11, drop: 2, lean: 5, tip: -4, rHx: 17, rHy: -42, wa: 84, gp: 7, fk: 4, ws: 1, face: 5 });
  // ---- Short Grip
  const C = { gp: 34, fk: -15, ws: -1 };
  A('axChoke', Object.assign({}, C, { ff: 15, fb: -12, drop: 5, lean: 2, tip: 6, rHx: 6, rHy: -40, wa: -70, face: 4 }));
  A('axChokeR', Object.assign({}, C, { ff: 19, fb: -14, drop: 8, lean: 10, tip: 6, rHx: 0, rHy: -42, wa: -84, face: 4, cfl: 0.6 }));
  A('axC1', Object.assign({}, C, { ff: 19, fb: -14, drop: 8, lean: 5, tip: 2, rHx: 5, rHy: -57, wa: -92, face: 4, sho: 2 }));
  A('axC1h', Object.assign({}, C, { ff: 22, fb: -15, drop: 11, lean: 16, tip: 12, rHx: 21, rHy: -38, wa: 12, face: 1, tw: 0.8 }));
  A('axC2', Object.assign({}, C, { ff: 20, fb: -14, drop: 9, lean: 8, tip: 6, rHx: 6, rHy: -26, wa: 34, ws: 1, face: 4, tw: -0.5 }));
  A('axC2h', Object.assign({}, C, { ff: 21, fb: -14, drop: 7, lean: 12, tip: -2, rHx: 21, rHy: -48, wa: -34, ws: 1, face: 1, tw: 0.9, sho: 2 }));
  A('axLet', { ff: 16, fb: -14, drop: 7, lean: 1, tip: 2, rHx: 2, rHy: -38, wa: 34, gp: 26, fk: -8, ws: 1, face: 4, tw: -0.2 });
  A('axSlide', { ff: 17, fb: -16, drop: 8, lean: -6, tip: 2, rHx: -8, rHy: -39, wa: 112, gp: 12, fk: 10, ws: 1, face: 4, tw: -0.7 });
  A('axWide', { ff: 19, fb: -17, drop: 11, lean: -11, tip: 0, rHx: -17, rHy: -42, wa: 164, gp: 5, fk: 9, ws: 1, face: 4, tw: -1, sho: 1 });
  A('axSweep', { ff: 26, fb: -17, drop: 11, lean: 14, tip: 6, rHx: 17, rHy: -42, wa: 0, gp: 4, fk: 9, ws: 1, face: 1, tw: 1, cfl: 1 });
  A('axSweepF', { ff: 25, fb: -16, fby: 3, drop: 6, lean: 7, tip: -6, rHx: 8, rHy: -58, wa: -78, gp: 4, fk: 9, ws: 1, face: 0, tw: 1, cfl: 0.7 });
  // ---- The Tall Stone
  A('axHook', { ff: 25, fb: -16, drop: 15, lean: 16, tip: 20, rHx: 18, rHy: -34, wa: 36, gp: 5, fk: 9, face: 1 });
  A('axHeave', { ff: 25, fb: -8, drop: 15, lean: -6, tip: 2, rHx: 13, rHy: -33, wa: 30, gp: 6, fk: 10, face: 1, sho: 5 });
  A('axHeaveF', { ff: 22, fb: -13, drop: 1, lean: -15, tip: -14, rHx: -2, rHy: -61, wa: -54, gp: 6, fk: 10, face: 1, sho: 6 });
  A('axLookUp', { ff: 13, fb: -11, drop: 0, lean: -5, tip: -26, rHx: 6, rHy: -35, wa: -126, gp: 9, gf: 0, ws: 1, lHx: 16, lHy: -27, face: 5 });
  A('axBite', { ff: 25, fb: -16, drop: 11, lean: 12, tip: 8, rHx: 17, rHy: -42, wa: -2, gp: 4, fk: 9, ws: 1, face: 1, tw: 1, cfl: 0.8 });
  A('axBiteF', { ff: 24, fb: -16, drop: 12, lean: 8, tip: 6, rHx: 14, rHy: -41, wa: 4, gp: 5, fk: 10, ws: 1, face: 4, tw: 0.8, sho: 2 });
  A('axStepB', { ff: 14, fb: -15, drop: 6, lean: -4, tip: -14, rHx: -4, rHy: -34, wa: 128, gp: 16, gf: 0, ws: 1, lHx: 12, lHy: -42, face: 5 });
  const V = { rHx: -16, rHy: -30, wa: 152, gp: 20, gf: 0, ws: 1, lHx: 24, eL: 1 };
  A('axShove', Object.assign({}, V, { ff: 18, fb: -18, drop: 10, lean: 15, tip: 10, lHy: -46, face: 4, tw: 0.8, sho: 2, cfl: 0.5 }));
  A('axShove2', Object.assign({}, V, { ff: 12, fb: -26, drop: 13, lean: 21, tip: 8, lHx: 30, lHy: -48, face: 1, tw: 1, sho: 4 }));
  A('axShoveF', Object.assign({}, V, { ff: 23, fb: -19, drop: 8, lean: 22, tip: 2, lHx: 34, lHy: -52, face: 0, tw: 1, sho: 3, lfg: 1, cfl: 0.5 }));
  A('axRun', { ff: 18, fb: -14, drop: 6, lean: 13, tip: 2, rHx: -10, rHy: -36, wa: 158, gp: 8, fk: 12, ws: 1, face: 1, cfl: 1, tw: -0.4 });
  A('axJump', { ff: 8, fb: -12, ffy: 8, fby: 10, drop: -2, lean: 2, tip: -10, rHx: 1, rHy: -64, wa: -100, gp: 6, fk: 8, face: 1, sho: 5, cfl: 0.8 });
  A('axTop', { ff: 7, fb: -11, ffy: 12, fby: 17, drop: 1, lean: -13, tip: -8, rHx: -6, rHy: -66, wa: -158, gp: 5, fk: 7, face: 4, sho: 6, cfl: 1 });
  // ---- stuck
  A('axTug', { ff: 25, fb: -8, drop: 15, lean: 2, tip: 10, rHx: 13, rHy: -33, wa: 40, gp: 5, fk: 9, face: 1, sho: 4 });
  A('axTug2', { ff: 24, fb: -9, drop: 10, lean: -9, tip: -6, rHx: 10, rHy: -38, wa: 26, gp: 5, fk: 9, face: 1, sho: 6 });
  A('axDrag', { ff: 14, fb: -16, drop: 10, lean: -6, tip: 6, rHx: 10, rHy: -33, wa: 40, gp: 5, fk: 9, face: 1, sho: 3 });
}
const axHome = (a, E, s, H, t0, t1) => (a.cqStuckAt ? [[E + 1.2, s], [E + 2.4, H]] : [[E + t0, s], [E + t1, H]]);

// ---------------------------------------------------------------- effects
const CQ_STONE = ['#b08068', '#7a4e3e', '#4e312a', '#2c1b18', '#170d0c'];
// chips of stone: small sharp flakes, thrown hard one way, turning, bouncing once
FX_KINDS.cqChips = (q, e, u, dt) => { const C = e.C || CQ_STONE; for (let i = 0; i < e.n; i++) { const z = j => hash2(i, j, e.seed), an = Math.atan2(e.dy, e.dx) + (z(1) - 0.5) * (e.wide || 1.6), v = e.sp * (0.35 + 0.9 * z(2)), vx = Math.cos(an) * v, vy = Math.sin(an) * v, g = 420, gy = e.gy + (z(3) - 0.5) * 10, h = Math.max(0, gy - e.y), T = (-vy + Math.sqrt(vy * vy + 2 * g * h)) / g; let x, y, s = dt; if (u > 0.55 + 0.45 * z(8)) continue; if (dt < T) { x = e.x + vx * dt; y = e.y + vy * dt + g * dt * dt / 2; } else { s = dt - T; const b = 60 + 60 * z(4), t2 = 2 * b / g; x = e.x + vx * T + vx * 0.3 * Math.min(s, t2); y = s < t2 ? gy - b * s + g * s * s / 2 : gy; s = Math.min(dt, T + t2); } const t = z(5) * 6 + s * 14 * (z(6) - 0.5) * 2, l = 1 + 3.4 * z(7) * z(7), c = Math.cos(t), n = Math.sin(t); for (let k = -l; k <= l; k += 0.8) { const w = (1 - Math.abs(k) / (l + 0.5)) * l * 0.7; for (let m = -w; m <= w; m += 0.8) chPut(q, x + c * k - n * m, y + n * k + c * m, dt < 0.05 ? '#ffffff' : C[m < -w * 0.2 ? 0 : m < w * 0.5 ? 1 : 2]); } } };
// one long cut straight down: the air opens along it, a thin wedge from the sky to the road, white then violet-grey, and shuts
// again from the top; the road splits in front of it. e.h how tall, e.w how wide at the foot
FX_KINDS.cqCleave = (q, e, u, dt) => {
  const V = CQ_R.violet, go = clamp(dt / 0.05, 0, 1), die = clamp((dt - 0.1) / (e.life * 0.6 - 0.1), 0, 1), y1 = e.y + 2, y0 = y1 - e.h * go;
  for (let y = Math.max(y0, y1 - e.h * (1 - Math.pow(die, 1.6))); y <= y1; y++) { const f = (y1 - y) / e.h, w = e.w * Math.pow(1 - f, 0.6) * (1 - die * die) * (0.92 + 0.08 * hash2(Math.round(y), 1, e.seed)), x = e.x - e.dir * 0.06 * (y1 - y); for (let m = -w; m <= w; m++) chPut(q, x + m, y, Math.abs(m) > w - 1.2 ? V[3] : Math.abs(m) > w * 0.62 ? (die > 0.2 ? V[2] : '#ffffff') : die > 0.12 ? (Math.abs(m) < w * 0.35 ? '#120c14' : V[0]) : '#ffffff'); }
  for (let i = 0; i < 16; i++) { const z = j => hash2(i, j, e.seed + 9), s = i % 2 ? 1 : -1, f = z(1), y = y1 - e.h * 0.8 * f, o = easeOut(clamp((dt - 0.03) / 0.35, 0, 1)), l = (10 + 26 * z(2)) * (1 - u) * (1 - f * 0.6); if (l < 2) continue; for (let k = 0; k < l; k++) chPut(q, e.x + s * (e.w * 0.8 + 34 * o * z(3) + k), y - k * 0.22, k < l * 0.3 ? '#ffffff' : V[k < l * 0.7 ? 3 : 2]); }
};
// a lump of rock: r, turned; half 1 or -1: only that side of a straight cut through it. Lit from above
const CQ_LUMP = {};
function cqLump(q, x, y, r, turn, seed, half = 0, C = CQ_STONE) {
  const n = ((Math.round(turn / 0.2) % 31) + 31) % 31, key = r + '|' + n + '|' + seed + '|' + half + C[0]; let c = CQ_LUMP[key];
  if (!c) { c = CQ_LUMP[key] = document.createElement('canvas'); const R = Math.ceil(r * 1.3); c.width = c.height = 2 * R + 1; const g = c.getContext('2d'), t = n * 0.2, cs = Math.cos(t), sn = Math.sin(t), rad = a => r * (0.86 + 0.16 * Math.sin(a * 3 + seed) + 0.1 * Math.sin(a * 5 + seed * 2.3)); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const u = i * cs + j * sn, v = -i * sn + j * cs, d = Math.hypot(u, v), m = rad(Math.atan2(v, u)); if (d > m || (half && v * half < 0)) continue; const edge = d > m - 1.2 || (half && Math.abs(v) < 1), cut = half && Math.abs(v) < 4, fc = hash2(Math.floor((u + 40) / 5), Math.floor((v + 40 + 2 * Math.sin(u)) / 4), seed), L = -j / r * 0.7 - i / r * 0.25 + (fc - 0.5) * 0.6; g.fillStyle = edge ? C[4] : cut ? C[hash2(Math.round(u), 3, seed) < 0.3 ? 1 : 0] : C[L > 0.45 ? 0 : L > 0.05 ? 1 : L > -0.4 ? 2 : 3]; g.fillRect(i + R, j + R, 1, 1); } }
  q.drawImage(c, Math.round(x - (c.width >> 1)), Math.round(y - (c.width >> 1)));
}

// ---------------------------------------------------------------- the moves
cqMove('cqTimber', {
  path(a, H, B, E) { const s = cqBy(a, cqTg(a, B[0]), 49); return [[a.t0 + 0.8, H], [B[0].L - 0.6, s]].concat(axHome(a, E, s, H, 0.8, 1.8)); },
  fx(X) {
    const b = X.B[0], L = b.L, c = X.hit(b, 24), { dir } = X; X.say('sp', X.T0 + 0.22, 'cqSpit'); X.say('rb', X.T0 + 0.46, 'cqCloth'); X.say('up', L - 0.95, 'chHaul'); X.say('sw', L - 0.17, 'cqHeavy', { n: 0 }); X.silk('a', L - 1.0, L + 0.06, { w: 10, tail: 0.9, fall: 26 }); X.edge('a', L - 0.14, L + 0.02, { k0: 26, k1: 60 });
    if (c && X.due('h', L)) { X.play('cqTimberS', L); const y = c.fy; X.kind('cqCleave', { x: c.x, y, h: 210, w: 9, t0: L - 0.02, life: 0.75 }); X.crack(c.x - dir * 14, y + 1, 120, L, { n: 7, w: 6, dy: 4, life: 2.6 }); X.kind('cqChips', { x: c.x, y: y - 6, dx: dir * 0.5, dy: -1, gy: y, n: 34, sp: 240, wide: 2.4, t0: L, life: 1.5 }); X.ring(c.x, y, 74, L); X.rocks(c.x, y, 12, 120, L); X.dust(c.x, y, L, 9); X.shake(L, 7, 0.4, true); X.light(c.x, c.y, 140, L, 0.3, 0.5, [236, 220, 246]); }
  },
  cam(a, t, go) { const L = a.blows[0].L, u = cqTg(a, a.blows[0]); go(cqWin(t, L - 1.0, L - 0.04, 0.6, 0.06), u.x - View.dirOf(a.actor) * 34, u.y - 62, 1.3); },
});

// ---- Firewood: the stone he kicks up, its two halves
const FW = { t0: 0.66, r: 14 };
function fwAt(a, T) {          // (the stone, whole: till the cut)
  const d = View.dirOf(a.actor), H = { x: a.actor.x, y: a.actor.y }, c = a.blows[0].L - 0.36, t0 = a.t0 + FW.t0, g = { x: H.x + d * 36, y: H.y - 5 }, z = { x: H.x + d * 50, y: H.y - 41 }; if (T < t0) return { x: g.x, y: g.y, turn: 0, gy: H.y }; const k = (T - t0) / (c - t0); return { x: lerp(g.x, z.x, k), y: lerp(g.y, z.y, k) - 4 * 62 * k * (1 - k), turn: 7 * k, gy: H.y };
}
function fwHalf(a, i, T) {
  const b = a.blows[i] || a.blows[0], c = a.blows[0].L - 0.36, z = fwAt(a, c - 0.001), u = cqTg(a, b), k = clamp((T - c) / (b.L - c), 0, 1), up = i ? 96 : 12, x1 = u.x, y1 = u.y - 24; return { x: lerp(z.x, x1, k), y: lerp(z.y, y1, k) - 4 * up * k * (1 - k), turn: 7 + (i ? -9 : 12) * k, k };
}
cqMove('cqFirew', {
  world(q, D, near) {
    const { a, T } = D, c = a.blows[0].L - 0.36, t0 = a.t0 + FW.t0, R = cqReal(a); if (T < c) { if (near !== T >= t0) return; const p = fwAt(a, T), s = clamp((T - a.t0 - 0.2) / 0.3, 0, 1); if (T < t0) { q.save(); q.beginPath(); q.rect(p.x - 30, p.gy - 40, 60, 41); q.clip(); cqLump(q, p.x, p.gy + 4 - 9 * s + 6 * (1 - s), FW.r, p.turn, 5); q.restore(); } else cqLump(q, p.x, p.y, FW.r, p.turn, 5); return; }
    if (!near) return; for (let i = 0; i < 2; i++) { const b = a.blows[i]; if (b && R.includes(b) ? T < b.L : !b && T < a.blows[0].L + 0.6) { const p = fwHalf(a, i, T); if (!b) { p.x += View.dirOf(a.actor) * 60 * p.k; p.y = lerp(p.y, a.actor.y, p.k); } cqLump(q, p.x, p.y, FW.r, p.turn, 5, i ? 1 : -1); } }
  },
  fx(X) {
    const { a, dir } = X, B = a.blows, c = B[0].L - 0.36, z = fwAt(a, c - 0.001), H = X.at(X.T0); if (X.due('rise', X.T0 + 0.22)) { X.play('cqScoop', X.T0 + 0.3); X.dust(H.x + dir * 36, H.y, X.T0 + 0.3, 5); X.kind('cqClods', { x: H.x + dir * 36, y: H.y - 2, dx: 0, dy: -1, gy: H.y, n: 8, sp: 70, t0: X.T0 + 0.3, life: 0.8 }); }
    if (X.due('k', X.T0 + FW.t0)) { X.play('cqNut', X.T0 + FW.t0); X.kind('cqLift', { x: H.x + dir * 36, y: H.y, t0: X.T0 + FW.t0, life: 0.4, w: 20, h: 60 }); X.kind('cqClods', { x: H.x + dir * 36, y: H.y - 2, dx: dir * 0.2, dy: -1, gy: H.y, n: 16, sp: 150, t0: X.T0 + FW.t0, life: 1.1 }); X.shake(X.T0 + FW.t0, 2.6, 0.16, true); }
    X.say('sw', c - 0.15, 'cqHeavy', { n: 1 }); X.silk('a', c - 0.16, c + 0.2, { w: 9, tail: 0.5 }); X.edge('a', c - 0.12, c + 0.04, { k0: 26, k1: 58 });
    if (X.due('cut', c)) { X.play('cqSplitS', c); X.star(z, c, 17, 0.2); X.kind('cqBar', { x: z.x, y: z.y, h: 26, sl: -8, t0: c, life: 0.3 }); X.kind('cqChips', { x: z.x, y: z.y, dx: dir, dy: -0.4, gy: H.y, n: 30, sp: 220, wide: 3.6, t0: c, life: 1.3 }); X.shake(c, 4, 0.2); X.light(z.x, z.y, 90, c, 0.22, 0.4); X.kind('cqFlung', { x: z.x, y: z.y, x1: X.tg(B[0]).x, y1: X.tg(B[0]).y - 24, up: 12, D: 0.36, t0: c, life: 0.7 }); }
    X.B.forEach((b, i) => { const L = b.L, h = X.hit(b, 24); if (i) X.say('fall', L - 0.5, 'cqFall', { n: 1 }); if (h && X.live(b) && X.due('h' + i, L)) { X.play('cqStoneHit', L, { n: i }); X.star(h, L, 15); X.kind('cqChips', { x: h.x, y: h.y, dx: dir * (i ? 0.2 : 1), dy: i ? -1 : -0.5, gy: h.fy, n: 30, sp: 200, wide: 3, t0: L, life: 1.5 }); X.rocks(h.x, h.fy, 9, 100, L, dir); X.dust(h.x, h.fy, L, 8); if (i) X.ring(h.x, h.fy, 44, L); X.shake(L, 4.4, 0.24, i > 0); X.light(h.x, h.y, 90, L, 0.24, 0.4); } });
  },
});

// ---- Short Grip
cqMove('cqShort', {
  path(a, H, B, E) { const u = cqTg(a, B[0]), s = cqBy(a, u, 34), w = cqBy(a, u, 50), P = [[a.t0 + 0.24, H], [B[0].L - 0.14, s]]; if (B[3]) P.push([B[2].L + 0.12, s], [B[3].L - 0.2, w], [B[3].L, cqBy(a, u, 46)]); const e = P[P.length - 1][1]; return P.concat(axHome(a, E, e, H, 0.6, 1.5)); },
  fx(X) {
    const { a, dir } = X, u = X.tg(X.B[0]); X.B.slice(0, 3).forEach((b, i) => { const L = b.L, c = X.hit(b, 30 - 4 * (i % 2)); if (c && X.live(b) && X.due('h' + i, L)) { X.play('cqChopS', L, { n: i }); X.star({ x: c.x - dir * 5, y: c.y }, L, 9 + 2 * i, 0.1); X.kind('cqChips', { x: c.x - dir * 4, y: c.y, dx: -dir * 0.6, dy: i === 1 ? -1 : 0.2, gy: c.fy, n: 12, sp: 170, wide: 1.6, t0: L, life: 0.9 }); X.shake(L, 2 + 0.5 * i, 0.1); X.light(c.x, c.y, 60, L, 0.12, 0.34); } X.edge('e' + i, L - 0.07, L + 0.02, { k0: 34, k1: 60, tail: 0.08 }); });
    const b = X.B[3]; if (!b) return; const L = b.L, c = X.hit(b, 22), g = X.at(L); X.say('sl', L - 0.6, 'cqScrape', { n: 3 }); X.say('sw', L - 0.18, 'cqHeavy', { n: 0 }); X.silk('w', L - 0.24, L + 0.26, { w: 11, tail: 0.7, fall: 22 }); X.edge('w', L - 0.14, L + 0.14, { k0: 24, k1: 60, tail: 0.2 });
    if (X.due('skim', L - 0.1)) { X.kind('cqChips', { x: g.x + dir * 8, y: g.y - 2, dx: dir, dy: -0.5, gy: g.y, n: 20, sp: 200, wide: 0.9, t0: L - 0.08, life: 1.1 }); X.dust(g.x + dir * 10, g.y, L - 0.06, 7, dir); }
    if (c && X.live(b) && X.due('h3', L)) { X.play('cqStoneHit', L, { n: 2 }); X.star(c, L, 17, 0.2); X.kind('cqBar', { x: c.x, y: c.y, h: 28, sl: 4, t0: L, life: 0.36 }); X.kind('cqChips', { x: c.x, y: c.y, dx: dir, dy: -0.4, gy: c.fy, n: 26, sp: 260, wide: 1.4, t0: L, life: 1.3 }); X.dust(u.x, u.y, L, 8, dir); X.shake(L, 5.4, 0.28); X.light(c.x, c.y, 110, L, 0.26, 0.46, [236, 220, 246]); }
  },
});

// ---- The Tall Stone
const TS = { len: 262, w: 44, rise0: 0.62, rise1: 1.45, bite: 40 };
// the stone itself, lying along +x from its foot, its near side down: cuts 0..3 how many bites are out of it
const CQ_PILLAR = [];
const TS_SEAM = Array.from({ length: 9 }, (_, i) => [18 + i * 29 + 20 * (hash2(i, 1, 4) - 0.5), 0.7 * (hash2(i, 2, 4) - 0.5), hash2(i, 3, 4) < 0.6]);
const tsSeam = (x, y) => (TS_SEAM.some(([k, m, whole]) => Math.abs(x - k - m * y - 1.6 * Math.sin(y * 0.35 + k)) < 0.9 && (whole || y * m > -2)) ? 1 : Math.sin(x * 0.09 + y * 0.04) * 0.8);
function tsPic(cuts) {
  if (CQ_PILLAR[cuts]) return CQ_PILLAR[cuts]; const c = CQ_PILLAR[cuts] = document.createElement('canvas'); c.width = TS.len + 8; c.height = TS.w + 12; const g = c.getContext('2d'), C = CQ_STONE, m = c.height / 2;
  for (let x = 0; x < TS.len; x++) {
    const f = x / TS.len, hw = TS.w / 2 * (1.06 - 0.26 * f) + 2.2 * Math.sin(x * 0.07) + 1.6 * Math.sin(x * 0.19 + 2) + (hash2(x >> 2, 1, 7) - 0.5) * 3, tip = x > TS.len - 22 ? Math.sqrt(Math.max(0, (TS.len - x) / 22)) : 1; let a = -hw * tip, b = hw * tip;
    // (bites: from the far side, one over another round the place he cuts)
    for (let k = 0; k < cuts; k++) { const d = Math.abs(x - TS.bite - [0, 9, -6][k]); if (d < 10) b = Math.min(b, hw - (9 + 5 * k) * (1 - d / 10) - 1); }
    for (let y = Math.ceil(a); y <= b; y++) { const n = y / hw, st = tsSeam(x, y), fc = hash2(Math.floor((x + 3 * Math.sin(y * 0.3)) / 11), Math.floor((y + 40) / 9), 5), L = n * 0.75 + (fc - 0.5) * 0.7 + st * 0.12, e = y < a + 1.4 || y > b - 1.4; g.fillStyle = e ? C[4] : st > 0.93 ? C[4] : C[L > 0.5 ? 0 : L > 0.1 ? 1 : L > -0.35 ? 2 : 3]; g.fillRect(x, m + y, 1, 1); }
  }
  if (cuts > 2) for (let i = 0; i < 46; i++) { g.fillStyle = C[4]; g.fillRect(TS.bite + i * 0.4 + 3 * Math.sin(i * 0.8), m + TS.w / 2 - 16 - i * 0.7, 2, 2); }
  return c;
}
// drawn with its foot at (x, y), standing at an (90 straight up, less: leaning toward dir); from k0 to k1 of its length
function tsDraw(q, x, y, an, dir, cuts, sink = 0, k0 = 0, k1 = TS.len) { const P = tsPic(cuts); q.save(); if (sink > 0 || an > 60) { q.beginPath(); q.rect(x - 400, -400, 800, y + 402); q.clip(); } q.translate(Math.round(x), Math.round(y)); q.scale(dir, 1); q.rotate(-an * D2R); q.imageSmoothingEnabled = false; q.drawImage(P, k0, 0, k1 - k0, P.height, k0 - sink, -P.height / 2, k1 - k0, P.height); q.restore(); }
function tsRun(a) {
  const B = a.blows, d = View.dirOf(a.actor), H = { x: a.actor.x, y: a.actor.y }, S = B.filter(b => b.def.cq === 'slab'), P = B.filter(b => b.def.cq === 'pillar'), Z = B.find(b => b.def.cq === 'half'), R = cqReal(a), n = P.length, all = P.length ? P.map(b => cqTg(a, b)) : [cqTg(a, B[0])], m = all.reduce((q, u) => ({ x: q.x + u.x / all.length, y: q.y + u.y / all.length }), { x: 0, y: 0 });
  const o = { B, d, H, S, P, Z, R, m, b: { x: H.x + d * 54, y: H.y - 3 }, lp: P.length ? P[0].L : 1e9, lz: Z && R.includes(Z) ? Z.L : 1e9, cut: a.done && a.bi < B.length }; o.rest = Math.atan2(54 - 6, Math.abs(m.x - o.b.x) + 4) / D2R; o.z = Z ? cqTg(a, Z) : m; return o;
}
// how it stands at T: degrees from lying flat
function tsAngle(R, T) { const L = R.lp; if (R.cut && R.P.length && !R.R.includes(R.P[0])) return 90; if (T < L - 0.95) return 90 - 2 * clamp((T - (R.S[2] ? R.S[2].L : L - 1.8)) / 0.5, 0, 1); if (T < L - 0.5) return 88 - 3 * smooth((T - L + 0.95) / 0.45); if (T < L) return lerp(85, R.rest, Math.pow((T - L + 0.5) / 0.5, 2.1)); return R.rest + 2.4 * Math.exp(-(T - L) * 6) * Math.sin((T - L) * 26) * -1; }
// the height of its back over the road at x
const tsTop = (R, x, T) => { const an = tsAngle(R, T) * D2R; return Math.tan(an) * Math.abs(x - R.b.x) + TS.w * 0.44 / Math.cos(an) + 3; };
cqMove('cqStone', {
  path(a, H, B, E) {
    const R = tsRun(a), d = R.d; if (R.cut || R.lp > 1e8 || !B.includes(R.P[0])) return cqStand(a, H); const L = R.lp, bk = { x: H.x - d * 18, y: H.y }, sh = { x: R.b.x - d * 40, y: H.y }, K = [[L - 1.5, H], [L - 1.0, bk], [L - 0.52, sh], [L, { x: R.b.x - d * 30, y: H.y }], [L + 0.2, { x: R.b.x - d * 30, y: H.y }]];
    if (R.lz > 1e8) return K.concat([[L + 1.0, K[3][1]], [L + 1.8, H]]); const Z = R.lz, s = cqBy(a, R.z, 48), u = { x: lerp(R.b.x, s.x, 0.66), y: lerp(H.y, s.y, 0.66) }; return K.concat([[L + 0.36, { x: R.b.x - d * 24, y: H.y }], [Z - 0.46, u], [Z - 0.02, s]], axHome(a, Z, s, H, 1.1, 2.2));
  },
  air(a, T) {
    const R = tsRun(a), L = R.lp, Z = R.lz; if (Z > 1e8 || T < L + 0.3 || T >= Z) return null; const X = t => cqPathAt(a, t).x, t0 = L + 0.36, t1 = Z - 0.46; if (T < t1) { const k = clamp((T - t0) / 0.2, 0, 1), top = tsTop(R, X(T), T); return { up: T < t0 ? 0 : top * smooth(k) + 10 * 4 * k * (1 - k) * 0.6, roll: -4 * k }; }
    const h = tsTop(R, X(t1), t1), k = (T - t1) / (Z - t1); return { up: cqArc(T - t1, Z - t1, h, 0, h + 34), roll: lerp(-4, 0, k) + 12 * Math.sin(k * Math.PI) };
  },
  drag(a, T, u) { const R = tsRun(a), L = R.lp, e = R.lz < 1e8 ? R.lz : L + 1.0; if (R.cut && T < L || T < L - 0.12 || T > e + 0.1 || !R.P.some(b => cqTg(a, b) === u)) return null; const k = clamp((T - L + 0.12) / 0.12, 0, 1); return { x: u.x + (T > L ? Math.sin(T * 47 + u.id * 2) * 0.8 : 0), y: u.y, up: -2 * k, pose: T < e - 0.02 ? 'braced' : null }; },
  world(q, D, near) {
    const { a, T, dir, v } = D, R = tsRun(a), s = T - a.t0, b = R.b; if (s < TS.rise0) return; const cuts = R.S.filter(x => R.R.includes(x) && T >= x.L - 0.2).length, up = easeOut(clamp((s - TS.rise0) / (TS.rise1 - TS.rise0), 0, 1)), split = R.lz < 1e8 ? R.lz - 0.03 : R.lp + 1.0, front = T > R.lp - 0.5 && !R.cut, gone = R.lz < 1e8 ? 0.7 : 0.5;
    if (near !== front) { if (!near) tsStump(q, b, dir, T, R); return; }
    if (R.cut && T < R.lp) { tsDraw(q, b.x, b.y, 90, dir, cuts, TS.len * smooth(clamp((T - a.blows[a.bi].L - 0.5) / 0.8, 0, 1))); return; }
    if (T < split) { tsDraw(q, b.x + (s < TS.rise1 ? Math.sin(s * 90) * 1.2 * (1 - up) : 0), b.y, tsAngle(R, T), dir, cuts, TS.len * (1 - up), R.lp < 1e8 && T > R.lp - 0.5 ? 26 : 0); return; }
    // through the middle of it: each end goes its own way, and down to pieces
    const k = (T - split) / gone, an = R.rest, m = (Math.abs(R.z.x - b.x) + 10) / Math.cos(an * D2R); if (k < 1 && R.lz < 1e8) { const g = 150 * k * k * gone; q.save(); q.globalAlpha = 1; const cl = 1 - smooth(clamp((k - 0.5) / 0.5, 0, 1)); if (cl > 0) { tsDraw(q, b.x - dir * 8 * k, b.y + Math.min(6, g * 0.1), Math.max(2, an - 20 * k), dir, 3, 0, 26, 26 + (m - 32) * cl); tsDraw(q, b.x + dir * 34 * k, b.y + g * 0.2, an - 26 * k, dir, 3, 0, m + 6 + (TS.len - m) * (1 - cl), TS.len); } q.restore(); }
    tsStump(q, b, dir, T, R);
  },
  fx(X) {
    const { a, dir, T0 } = X, R = tsRun(a), b = R.b, up = T0 + TS.rise0; X.say('hk', T0 + 0.5, 'cqChop', { n: 1 }); if (X.due('hkd', T0 + 0.5)) { X.kind('cqChips', { x: b.x, y: b.y - 4, dx: -dir * 0.3, dy: -1, gy: b.y, n: 16, sp: 160, t0: T0 + 0.5, life: 1 }); X.crack(b.x - dir * 30, b.y + 2, 60, T0 + 0.5, { n: 4 }); X.shake(T0 + 0.5, 3, 0.16, true); }
    X.say('up', up, 'cqRise'); if (X.due('upd', up)) { X.shake(up, 3.4, 0.9, true); for (let i = 0; i < 4; i++) { X.rocks(b.x + (i - 1.5) * 12, b.y + 2, 6, 90, up + 0.18 * i); X.dust(b.x + (i % 2 ? 20 : -20), b.y, up + 0.18 * i, 7); } X.kind('cqClods', { x: b.x, y: b.y - 4, dx: 0, dy: -1, gy: b.y, n: 34, sp: 190, t0: up, life: 1.4, wide: 2.8 }); X.ring(b.x, b.y, 60, up + 0.1); }
    R.S.forEach((s, i) => {
      if (!R.R.includes(s)) return; const L = s.L, c = L - 0.2, y = b.y - TS.bite, h = X.hit(s, 26); X.say('sw' + i, c - 0.14, 'cqHeavy', { n: i }); X.edge('e' + i, c - 0.1, c + 0.02, { k0: 24, k1: 56 }); X.silk('s' + i, c - 0.14, c + 0.2, { w: 8 });
      if (X.due('c' + i, c)) { X.play('cqBiteS', c, { n: i }); X.star({ x: b.x - dir * 14, y }, c, 14); X.kind('cqChips', { x: b.x - dir * 12, y, dx: -dir, dy: -0.5, gy: b.y, n: 22, sp: 190, wide: 1.8, t0: c, life: 1.3 }); X.kind('cqSlab', { x: b.x + dir * 16, y, x1: h.x, y1: h.y, D: 0.2, t0: c, life: 0.21, n: i }); X.shake(c, 3.4 + 0.6 * i, 0.2); X.light(b.x, y, 80, c, 0.2, 0.36); for (let j = 0; j < 3; j++) X.rocks(b.x + dir * (6 - 9 * j), b.y - 1, 3, 40 + 20 * i, c + 0.1 + 0.07 * j); }
      if (X.live(s) && X.due('h' + i, L)) { X.play('cqStoneHit', L, { n: i }); X.star(h, L, 14); X.kind('cqChips', { x: h.x, y: h.y, dx: dir, dy: -0.4, gy: h.fy, n: 26, sp: 220, wide: 2.4, t0: L, life: 1.3 }); X.dust(h.x, h.fy, L, 6, dir); X.shake(L, 3.6, 0.2); X.light(h.x, h.y, 80, L); }
    });
    if (R.lp > 1e8 || R.cut && !R.P[0].grade) return; const L = R.lp, m = R.m; X.say('cr', L - 1.1, 'cqGroan'); X.say('tw', L - 0.6, 'cqHeave'); if (X.due('fall', L - 0.5)) { X.kind('cqChips', { x: b.x, y: b.y - TS.bite, dx: -dir, dy: -0.6, gy: b.y, n: 34, sp: 170, wide: 3, t0: L - 0.5, life: 1.6 }); X.dust(b.x, b.y, L - 0.46, 7); } X.say('wh', L - 0.46, 'cqFall', { n: 0 });
    if (X.due('land', L)) { X.play('cqPillar', L); X.ring(m.x, m.y, 120, L); for (const p of R.P) { const u = X.tg(p); X.dust(u.x, u.y, L, 8); X.kind('cqChips', { x: u.x, y: u.y - 50, dx: 0, dy: 1, gy: u.y, n: 18, sp: 120, wide: 3, t0: L, life: 1.4, seed: X.sd(u.id) }); X.crack(u.x + 10, u.y + 2, 26, L, { n: 3, seed: X.sd(u.id + 2) }); X.star({ x: u.x, y: u.y - 46 }, L, 13); } X.shake(L, 8, 0.5, true); X.light(m.x, m.y - 40, 170, L, 0.3, 0.5); }
    for (let i = 0; i < 7; i++) if (X.due('gr' + i, L + 0.2 + 0.2 * i) && L + 0.2 + 0.2 * i < R.lz - 0.1) X.kind('cqChips', { x: m.x - dir * (40 - 17 * i), y: m.y - 42, dx: 0, dy: 1, gy: m.y + 6, n: 6, sp: 40, wide: 2, t0: L + 0.2 + 0.2 * i, life: 1, seed: X.sd(i + 30) });
    if (R.lz > 1e8) return; const Z = R.lz, z = R.z, c = { x: z.x - dir * 6, y: z.y }; for (let i = 0; i < 4; i++) { const T = L + 0.56 + 0.15 * i; if (T < Z - 0.5) { X.say('st' + i, T, 'cqStep', { n: i }); if (X.due('sd' + i, T)) { const p = X.at(T); X.kind('cqChips', { x: p.x, y: p.y - tsTop(R, p.x, T), dx: -dir, dy: -0.7, gy: p.y, n: 6, sp: 90, t0: T, life: 0.8, seed: X.sd(i + 50) }); } } }
    X.say('hv', Z - 0.18, 'cqHeavy', { n: 0 }); if (X.due('sk', Z - 0.5)) X.kind('cqSilkB', { at: T => cqWhere(a, T).at(CQ_SLOT[8].L - 8), t0: Z - 0.5, T1: Z + 0.04, w: 13, tail: 1.1, fall: 40, life: 1.9 }); X.edge('z', Z - 0.14, Z + 0.02, { k0: 22, k1: 62 });
    if (X.due('hz', Z)) { const y0 = z.y - tsTop(R, z.x, Z - 0.1); X.play('cqSplitAll', Z); X.kind('cqCleave', { x: c.x, y: c.y, h: 330, w: 16, t0: Z - 0.04, life: 1.15 }); X.kind('cqFallen', { x: R.b.x, y: R.b.y, x1: R.b.x + dir * TS.len * Math.cos(R.rest * D2R), gy: z.y, h: t => t * Math.tan(R.rest * D2R), t0: Z, life: 1.9, dir }); X.crack(c.x - dir * 24, c.y + 1, 170, Z, { n: 9, w: 7, dy: 5, life: 3 }); X.crack(c.x + dir * 10, c.y + 2, -90, Z, { n: 5, w: 5, dy: -2, life: 3 }); X.kind('cqChips', { x: c.x, y: y0 + 20, dx: 0, dy: -1, gy: c.y, n: 80, sp: 330, wide: 3.4, t0: Z, life: 2 }); X.rocks(c.x, c.y, 26, 170, Z); X.ring(c.x, c.y, 130, Z); X.ring(c.x, c.y, 70, Z + 0.07); for (let i = 0; i < 5; i++) X.dust(c.x - dir * (70 - 40 * i), c.y, Z + 0.05 * i, 9); X.shake(Z, 10, 0.6, true); X.light(c.x, c.y - 50, 220, Z, 0.5, 0.66, [240, 226, 250]); }
  },
  cam(a, t, go) {
    const R = tsRun(a), s = t - a.t0, d = R.d, T = cqClock(a, t); go(cqWin(s, 0.5, 1.75, 0.5, 0.35), R.b.x - d * 10, R.b.y - 60 - 110 * smooth(clamp((s - 0.7) / 0.7, 0, 1)), 1.14); if (R.lp > 1e8 || R.cut) return; go(cqWin(t, R.lp - 1.3, R.lp + 0.3, 0.5, 0.5), (R.b.x + R.m.x) / 2, R.m.y - 88, 1.02);
    if (R.lz < 1e8) { const p = cqPathAt(a, T), u = (CQ_MV.cqStone.air(a, T) || { up: 0 }).up; go(cqWin(t, R.lp + 0.4, R.lz - 0.06, 0.5, 0.08), lerp(p.x, R.z.x, 0.45), R.z.y - 56 - u * 0.35, 1.16); go(cqWin(t, R.lz - 0.06, R.lz + 0.9, 0.06, 0.9), R.z.x - d * 20, R.z.y - 60, 1.24); }
  },
  dark(a, t) { const R = tsRun(a), e = R.lz < 1e8 ? R.lz : R.lp < 1e8 ? R.lp : a.t0 + 4; return 0.2 * cqWin(t, a.t0 + 1, e + 0.5, 1, 0.7); },
  slow(a, t) { const R = tsRun(a); return R.lz < 1e8 ? 1 - 0.55 * cqWin(t, R.lz - 0.46, R.lz - 0.16, 0.1, 0.08) : 1; },
});
// its foot, left where it broke off
function tsStump(q, b, dir, T, R) { if (T < R.lp - 0.5 || R.cut && T < R.lp) return; tsDraw(q, b.x, b.y, 90, dir, 3, 0, 0, TS.bite - 6); }
{ const b0 = ART.collector.drawBack; ART.collector.drawBack = function (q, v, t) { if (b0) b0.call(this, q, v, t); const a = View.F && View.F.act && View.F.act.actor === v.u ? View.F.act : null; if (a && a.id === 'cqStone' && a.blows.length) { const R = tsRun(a); if (R.lp < 1e8 && t > R.lp) v.cqStump = { b: R.b, d: R.d }; else v.cqStump = null; } else if (v.cqStump) tsDraw(q, v.cqStump.b.x, v.cqStump.b.y, 90, v.cqStump.d, 3, 0, 0, TS.bite - 6); }; const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); for (const v of this.vis || []) v.cqStump = null; return r; }; }
// a slab off it in the air
FX_KINDS.cqSlab = (q, e, u, dt) => { const k = dt / e.D; if (k > 1) return; cqLump(q, lerp(e.x, e.x1, k), lerp(e.y, e.y1, k) - 4 * 10 * k * (1 - k), 10 + e.n, k * 5 + e.n, 11 + e.n, 1); for (let i = 0; i < 12; i++) { const s = Math.max(0, k - 0.05 * i); chPut(q, lerp(e.x, e.x1, s), lerp(e.y, e.y1, s) + (hash2(i, 1, e.seed) - 0.5) * 14, CQ_AIR[1 + i % 2], 4, 1); } };
// the two ends of it, gone to pieces along where it lay: big lumps that drop, knock about and lie still, then sink into dust
FX_KINDS.cqFallen = (q, e, u, dt) => { for (let i = 0; i < 24; i++) { const z = j => hash2(i, j, e.seed), f = 0.1 + 0.9 * (i + z(1)) / 24, x0 = lerp(e.x, e.x1, f), h = e.h(Math.abs(x0 - e.x)), gy = lerp(e.y, e.gy, Math.min(1, f * 1.4)) + (z(2) - 0.5) * 16, s = Math.max(0, dt - 0.05 - 0.1 * z(3)), g = 460, v = 40 * z(4), T = (v + Math.sqrt(v * v + 2 * g * h)) / g, r = 5 + Math.round(8 * z(5)), vx = (z(6) - 0.5) * 70; let y, x; if (s < T) { x = x0 + vx * s; y = gy - h - v * s + g * s * s / 2; } else { const b = 70 + 50 * z(7), t2 = 2 * b / g, w = s - T; x = x0 + vx * T + vx * 0.4 * Math.min(w, t2); y = w < t2 ? gy - b * w + g * w * w / 2 : gy; } const die = clamp((u - 0.6 - 0.2 * z(8)) / 0.2, 0, 1); if (die >= 1) continue; q.save(); q.beginPath(); q.rect(x - 30, gy - 300, 60, 301); q.clip(); cqLump(q, x, y - r * 0.6 + die * r * 1.8, r, z(9) * 6 + Math.min(s, T + 0.3) * 5 * (z(6) - 0.5), 20 + i % 5); q.restore(); } };

// ---------------------------------------------------------------- stuck
// the lump of road on the head of it, while he has it (collector-kit.js: cqHeldDraw)
{
  const h0 = cqHeldDraw; cqHeldDraw = function (w, G, p, R, at, CL) { if (w === 8 && p.lump > 0) { cqWeapon(8, at, R, p.ws); const L = CQ_SLOT[8].L, r = 12 * p.lump, c = at(L, -3 * p.ws); prPart(); prEll(c, r, r * 0.86, R.hide, 1); for (const [x, y, k] of [[-6, -4, 5], [5, -5, 4.6], [7, 3, 4], [-5, 5, 4.6]]) { prPart(); prEll(cqOff(c, x * p.lump, y * p.lump), k * p.lump, k * 0.85 * p.lump, R.hide); } for (const [x, y] of [[-4, -8], [1, -9], [5, -7], [-8, -3]]) prDot(cqOff(c, x * p.lump, y * p.lump), R.skinF.h); cqTassel(cqTie(8, at), CL.k8, R.violet, 8); return true; } return h0.apply(this, arguments); };
  const s0 = ART.collector.state; ART.collector.state = function (v, p, t, a) { s0.apply(this, arguments); const L = v.cqLump; if (!L) return; if (v.u.wpn !== 8 || t < L.t0 - 0.01) { v.cqLump = null; return; } p.lump = smooth(clamp((t - L.t0 - CQ_STUCK.out) / 0.12, 0, 1)); if (a && a.id && L.act !== a) v.cqLump = null; };
  const on0 = View.on; View.on = function (e) {
    const r = on0.apply(this, arguments); if (e.unit && e.unit.kind === 'collector') { const v = this.of(e.unit), d = this.dirOf(e.unit);
      if (e.type === 'cqStuck') { const a = e.act, b = a.blows[a.blows.length - 1], T = b.L, p = cqWhere(a, T).at(CQ_SLOT[8].L), y = cqPathAt(a, T).y; v.cqLump = { t0: this.F.t, act: a }; Sfx.play('cqBiteS', 0, { n: 2 }); Fx.kind('cqClods', { x: p.x, y: y - 3, dx: 0, dy: -1, gy: y, n: 26, sp: 170, wide: 2.8, t0: this.F.t, life: 1.2, seed: 8 }); const t1 = this.F.t + CQ_STUCK.out; Sfx.play('cqGrunt', CQ_STUCK.out - 0.24); Sfx.play('cqRipS', CQ_STUCK.out); Fx.kind('cqClods', { x: p.x, y: y - 3, dx: -d * 0.4, dy: -1, gy: y, n: 34, sp: 190, wide: 2.4, t0: t1, life: 1.3, seed: 9 }); this.shake = { t0: t1, amp: 3.4, dir: d, len: 0.2, down: true }; }
      else if (e.type === 'cqFree') { const L = v.cqLump, x = v.x + d * 40, y = e.unit.y; v.cqLump = null; if (L) { Sfx.play('cqStoneHit', 0, { n: 1 }); Fx.kind('cqChips', { x, y: y - 9, dx: d * 0.3, dy: -1, gy: y, n: 40, sp: 190, wide: 3.4, t0: e.t, life: 1.4, seed: 5 }); Fx.kind('cqClods', { x, y: y - 9, dx: d * 0.3, dy: -1, gy: y, n: 24, sp: 150, wide: 3, t0: e.t, life: 1.2, seed: 6 }); Fx.dust({ x, y, dir: d, n: 7, t0: e.t }); } } }
    return r; };
}

// ---------------------------------------------------------------- its words, its sounds
cqWord('cqAxe', 'Long Axe', 'Guard the last hit of his move perfectly, and he loses his next turn.',
  "The Collector swings the long axe so hard that it can get stuck. Guard the last hit of any of his axe moves perfectly, and the axe comes out of the ground with a lump of rock on it. He loses his next turn knocking the rock off.",
  { pal: { a: '#ffffff', b: '#c8ccd8', c: '#7c8294', d: '#8a5428', e: '#b8a8c0' }, rows: ['..bbcd.', '.abbbd.', 'abbbcd.', '.abbcd.', '..bb.d.', '...eed.', '.....d.'] });
Object.assign(SOUNDS, {
  cqSpit(S, t) { S.burst(t, { dur: 0.05, f: 2600, q: 1.4, gain: 0.16 }); S.burst(t + 0.16, { dur: 0.05, f: 2300, q: 1.4, gain: 0.12 }); },
  cqTimberS(S, t) { S.thump(t, { f0: 190, f1: 24, dur: 0.75, gain: 0.95 }); S.burst(t, { dur: 0.04, f: 2800, q: 1.2, gain: 0.5 }); S.burst(t, { dur: 0.4, f: 1500, f1: 110, type: 'lowpass', gain: 0.55 }); S.thump(t + 0.05, { f0: 320, f1: 80, dur: 0.18, gain: 0.5 }); for (let i = 0; i < 8; i++) S.burst(t + 0.12 + 0.06 * i + 0.03 * Math.random(), { dur: 0.03, f: 500 + 900 * Math.random(), q: 4, gain: 0.12 * (1 - i / 10) }); },
  cqSplitS(S, t) { S.burst(t, { dur: 0.03, f: 3000, q: 1.5, gain: 0.5 }); S.thump(t, { f0: 420, f1: 90, dur: 0.16, gain: 0.6 }); S.burst(t, { dur: 0.16, f: 1800, f1: 400, type: 'lowpass', gain: 0.4 }); },
  cqStoneHit(S, t, o = {}) { const n = (o && o.n) || 0; S.thump(t, { f0: 180 - 14 * n, f1: 36, dur: 0.3, gain: 0.66 }); S.burst(t, { dur: 0.12, f: 2000, f1: 300, type: 'lowpass', gain: 0.42 }); for (let i = 0; i < 7; i++) S.burst(t + 0.05 + 0.045 * i + 0.02 * Math.random(), { dur: 0.025, f: 700 + 1100 * Math.random(), q: 4, gain: 0.12 * (1 - i / 9) }); },
  cqChopS(S, t, o = {}) { const n = (o && o.n) || 0; S.thump(t, { f0: 260 + 30 * n, f1: 80, dur: 0.1, gain: 0.5 }); S.burst(t, { dur: 0.025, f: 2400, q: 1.6, gain: 0.36 }); S.tone(t, 0.08, { type: 'triangle', f0: 760 + 60 * n, f1: 600, gain: 0.06, attack: 0.001 }); },
  cqBiteS(S, t, o = {}) { const n = (o && o.n) || 0; S.thump(t, { f0: 200, f1: 46, dur: 0.24, gain: 0.64 }); S.burst(t, { dur: 0.03, f: 3200, q: 1.8, gain: 0.4 }); S.tone(t, 0.3, { type: 'triangle', f0: 980 - 60 * n, f1: 940 - 60 * n, gain: 0.06, attack: 0.001 }); for (let i = 0; i < 5 + 2 * n; i++) S.burst(t + 0.1 + 0.07 * i + 0.03 * Math.random(), { dur: 0.03, f: 400 + 600 * Math.random(), q: 4, gain: 0.08 }); },
  cqRise(S, t) { S.scrape(t, { dur: 0.95, f0: 60, f1: 190, q: 1.2, gain: 0.5, flutter: 18, peak: 0.6 }); S.thump(t, { f0: 70, f1: 34, dur: 0.9, gain: 0.5 }); S.burst(t, { dur: 0.9, f: 260, f1: 420, type: 'lowpass', gain: 0.3 }); },
  cqGroan(S, t) { S.scrape(t, { dur: 0.7, f0: 110, f1: 62, q: 5, gain: 0.3, flutter: 9, peak: 0.5 }); for (let i = 0; i < 6; i++) S.burst(t + 0.1 * i + 0.05 * Math.random(), { dur: 0.03, f: 500 + 700 * Math.random(), q: 5, gain: 0.14 }); },
  cqPillar(S, t) { S.thump(t, { f0: 130, f1: 22, dur: 1.0, gain: 0.95 }); S.burst(t, { dur: 0.5, f: 900, f1: 90, type: 'lowpass', gain: 0.6 }); S.scrape(t + 0.1, { dur: 1.2, f0: 80, f1: 60, q: 4, gain: 0.16, flutter: 11, peak: 0.3 }); for (let i = 0; i < 10; i++) S.burst(t + 0.1 + 0.08 * i, { dur: 0.03, f: 400 + 800 * Math.random(), q: 4, gain: 0.1 * (1 - i / 12) }); },
  cqSplitAll(S, t) { S.burst(t, { dur: 0.05, f: 3400, q: 1, gain: 0.6 }); S.thump(t, { f0: 260, f1: 20, dur: 1.1, gain: 1 }); S.burst(t, { dur: 0.7, f: 2400, f1: 90, type: 'lowpass', gain: 0.65 }); for (const [f, g] of [[82, 0.2], [123, 0.14], [220, 0.08]]) S.tone(t, 1.3, { type: 'triangle', f0: f, f1: f * 0.94, gain: g, attack: 0.002 }); for (let i = 0; i < 22; i++) { const s = t + 0.18 + 0.05 * i + 0.04 * Math.random(); if (i % 4 === 0) S.thump(s, { f0: 110 + 60 * Math.random(), f1: 40, dur: 0.16, gain: 0.3 * (1 - i / 26) }); S.burst(s, { dur: 0.03, f: 400 + 1200 * Math.random(), q: 3, gain: 0.14 * (1 - i / 26) }); } },
  cqGrunt(S, t) { S.tone(t, 0.2, { type: 'sawtooth', f0: 92, f1: 78, gain: 0.05, attack: 0.03 }); S.scrape(t, { dur: 0.22, f0: 120, f1: 300, q: 3, gain: 0.16, flutter: 20, peak: 0.8 }); },
  cqRipS(S, t) { S.thump(t, { f0: 140, f1: 40, dur: 0.3, gain: 0.55 }); S.burst(t, { dur: 0.2, f: 1000, f1: 200, type: 'lowpass', gain: 0.36 }); },
});
