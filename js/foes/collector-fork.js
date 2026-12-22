'use strict';
// THE COLLECTOR WITH THE WAR FORK (plan 45, 3.5; step 20): poses, how its moves look, effects, sounds, words. Their timings and
// the rule: collector2-moves.js. The tools: collector-kit.js.
// A farm tool. Its effects are the road and the barn: clods of dirt (cqClods) and straw that turns over as it falls (cqStraw).
{
  const S = { w: 6, wh: 0, gf: 1, fk: 17, gp: 13, ws: 1, adv: 1 }, A = (n, o) => cqPoseAdd(n, Object.assign({}, S, o));
  // ---- low, and under somebody
  A('fkLow', { ff: 14, fb: -12, drop: 7, lean: 3, tip: 6, rHx: -8, rHy: -29, wa: 24, face: 4 });
  A('fkRun', { ff: 17, fb: -13, drop: 8, lean: 9, tip: 6, rHx: -9, rHy: -29, wa: 22, face: 4, cfl: 0.5 });
  A('fkDip', { ff: 21, fb: -15, drop: 13, lean: 13, tip: 12, rHx: -4, rHy: -23, wa: 16, face: 4, cfl: 0.6 });
  A('fkLift', { ff: 17, fb: -13, drop: 5, lean: 4, tip: -4, rHx: -1, rHy: -35, wa: -30, face: 1, sho: 2 });
  A('fkLiftF', { ff: 14, fb: -12, drop: 1, lean: -4, tip: -14, rHx: -3, rHy: -42, wa: -56, face: 1, sho: 3 });
  A('fkHold', { ff: 15, fb: -13, drop: 6, lean: -5, tip: -16, rHx: -4, rHy: -40, wa: -64, face: 0, sho: 1 });
  A('fkCoil', { ff: 18, fb: -15, drop: 9, lean: -12, tip: -12, rHx: -12, rHy: -42, wa: -98, fk: 15, face: 4, tw: -0.6, sho: 2 });
  A('fkHeave', { ff: 23, fb: -14, drop: 5, lean: 9, tip: 2, rHx: 6, rHy: -50, wa: -44, face: 1, tw: 0.7, sho: 3, cfl: 0.7 });
  A('fkHeaveF', { ff: 23, fb: -13, fby: 4, drop: 5, lean: 14, tip: 2, rHx: 13, rHy: -42, wa: -8, face: 0, tw: 0.9, cfl: 0.4 });
  A('fkRest', { ff: 14, fb: -10, drop: 1, lean: 2, tip: 0, rHx: 2, rHy: -34, wa: -70, gp: 10, face: 2 });
  A('fkCarry', { ff: 12, fb: -10, drop: 2, lean: 2, tip: 4, rHx: 5, rHy: -34, wa: -124, gp: 13, gf: 0, lHx: 16, lHy: -26, face: 0 });
  // ---- Furrow
  A('fkUp', { ff: 11, fb: -11, drop: -2, lean: -3, tip: 0, rHx: 2, rHy: -60, wa: 64, gp: 16, fk: 13, sho: 4, face: 4 });
  A('fkStab', { ff: 20, fb: -13, drop: 12, lean: 12, tip: 18, rHx: 10, rHy: -41, wa: 54, gp: 16, fk: 12, face: 1 });
  A('fkPush', { ff: 22, fb: -18, drop: 13, lean: 15, tip: 10, rHx: -2, rHy: -32, wa: 38, gp: 10, fk: 18, face: 1, sho: 2, cfl: 0.6 });
  A('fkPush2', { ff: 24, fb: -19, drop: 15, lean: 18, tip: 12, rHx: 0, rHy: -31, wa: 37, gp: 10, fk: 18, face: 1, sho: 3, cfl: 0.9 });
  A('fkDig', { ff: 22, fb: -16, drop: 18, lean: 15, tip: 16, rHx: 2, rHy: -30, wa: 46, gp: 11, fk: 18, face: 4, cfl: 0.7 });
  A('fkFling', { ff: 21, fb: -15, drop: 9, lean: 4, tip: -4, rHx: 2, rHy: -36, wa: -22, gp: 11, fk: 18, face: 1, sho: 3, cfl: 0.7 });
  A('fkFlingF', { ff: 17, fb: -14, drop: 4, lean: -3, tip: -12, rHx: 0, rHy: -44, wa: -62, gp: 11, fk: 18, face: 0, sho: 3 });
  // ---- Pin
  A('fkHigh', { ff: 13, fb: -11, drop: 0, lean: -3, tip: 4, rHx: -6, rHy: -60, wa: 14, gp: 20, fk: 14, sho: 3, face: 4 });
  A('fkHighR', { ff: 17, fb: -13, drop: 3, lean: 6, tip: 8, rHx: -4, rHy: -60, wa: 24, gp: 20, fk: 14, sho: 3, face: 4, cfl: 0.6 });
  A('fkPin', { ff: 22, fb: -15, drop: 11, lean: 15, tip: 20, rHx: 16, rHy: -43, wa: 66, gp: 17, fk: 12, face: 1 });
  A('fkLean', { ff: 18, fb: -13, drop: 8, lean: 11, tip: 26, rHx: 21, rHy: -43, wa: 78, gp: 15, fk: 8, face: 5, sho: 1 });
  A('fkRear', { ff: 19, fb: -14, drop: 5, lean: -2, tip: -16, rHx: 18, rHy: -45, wa: 74, gp: 15, fk: 8, face: 1, sho: 3, bw: -1 });
  A('fkButt', { ff: 21, fb: -15, drop: 15, lean: 20, tip: 34, rHx: 22, rHy: -38, wa: 84, gp: 18, fk: 8, face: 3, bw: 11 });
  A('fkHaul', { ff: 20, fb: -11, drop: 12, lean: -4, tip: 8, rHx: 14, rHy: -40, wa: 62, gp: 17, fk: 12, face: 1, sho: 4 });
  A('fkRip', { ff: 18, fb: -13, drop: 2, lean: -2, tip: -8, rHx: 6, rHy: -56, wa: -34, gp: 17, fk: 12, face: 1, sho: 4 });
  A('fkRipF', { ff: 16, fb: -13, drop: 0, lean: -7, tip: -18, rHx: -2, rHy: -62, wa: -84, gp: 17, fk: 12, face: 0, sho: 4 });
  // ---- Hay Day
  A('fkSpit', { ff: 12, fb: -10, drop: 2, lean: 1, tip: 12, rHx: 9, rHy: -44, wa: -92, gp: 30, gf: 0, lHx: 15, lHy: -45, lfg: 0.6, face: 3 });
  A('fkTossU', { ff: 13, fb: -12, drop: -2, lean: -3, tip: -22, rHx: 4, rHy: -60, wa: -76, gp: 12, fk: 14, face: 0, sho: 5 });
  A('fkWait', { ff: 16, fb: -14, drop: 8, lean: -3, tip: -24, rHx: -2, rHy: -36, wa: -52, gp: 12, fk: 17, face: 5, sho: 1 });
  A('fkJug', { ff: 17, fb: -15, drop: 13, lean: 1, tip: -14, rHx: 0, rHy: -30, wa: -36, gp: 12, fk: 17, face: 1, sho: 0 });
  A('fkBat', { ff: 16, fb: -14, drop: 5, lean: -6, tip: -20, rHx: -12, rHy: -46, wa: -124, gp: 7, fk: 7, face: 5, tw: -0.8, sho: 2 });
  A('fkBat2', { ff: 22, fb: -15, drop: 10, lean: -13, tip: -10, rHx: -20, rHy: -45, wa: -158, gp: 7, fk: 7, face: 4, tw: -1, sho: 2 });
  A('fkSwing', { ff: 25, fb: -17, drop: 9, lean: 13, tip: 2, rHx: 14, rHy: -43, wa: -8, gp: 7, fk: 7, face: 1, tw: 1, cfl: 1 });
  A('fkSwingF', { ff: 25, fb: -16, fby: 5, drop: 8, lean: 10, tip: -6, rHx: 10, rHy: -52, wa: -118, gp: 7, fk: 7, ws: -1, face: 0, tw: 0.6, cfl: 0.7 });
}

// ---------------------------------------------------------------- effects
// clods of the road: heavy lumps, lit on top, that break smaller where they land. e.n, e.sp, e.dx dy which way, e.gy the ground
const CQ_DIRT = ['#a4764f', '#744e36', '#4e3224', '#2c1a14'];
function cqClod(q, x, y, r) { for (let m = -r; m <= r; m++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - m * m)) * 1.15); chPut(q, x - w, y + m, CQ_DIRT[m < -r * 0.45 ? 0 : m < r * 0.1 ? 1 : m < r * 0.6 ? 2 : 3], 2 * w + 1, 1); } }
FX_KINDS.cqClods = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const z = j => hash2(i, j, e.seed), v = e.sp * (0.3 + 0.9 * z(1)), an = Math.atan2(e.dy, e.dx) + (z(2) - 0.5) * (e.wide || 2.2), vx = Math.cos(an) * v, vy = Math.sin(an) * v, g = 380, r = (1 + 3.2 * z(3) * z(3)) * (1 - 0.5 * u), gy = e.gy + (z(4) - 0.5) * 9; let y = e.y + vy * dt + g * dt * dt / 2, x = e.x + vx * dt; if (y > gy) { const T = (-vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, gy - e.y))) / g; if (dt - T > 0.5) continue; x = e.x + vx * T + vx * 0.12 * (1 - Math.exp(-(dt - T) * 8)); y = gy; } cqClod(q, x, y, r); } };
// straw: thin stalks turning over in the air, quick out and then floating down. e.n, e.r how far, e.dx dy, e.gy
const CQ_HAY = ['#fff2c0', '#f4c860', '#d08c30', '#8a5420'];
FX_KINDS.cqStraw = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const z = j => hash2(i, j, e.seed), T = dt - 0.06 * z(7); if (T < 0) continue; const an = Math.atan2(e.dy, e.dx) + (z(1) - 0.5) * (e.wide || 2.6), o = 1 - Math.exp(-T * 6), R = e.r * (0.25 + 0.9 * z(2)), f = T * T * 26 * (0.5 + z(3)), life = 0.5 + 0.5 * z(4); if (u > life) continue;
    const x = e.x + Math.cos(an) * R * o + 5 * Math.sin(T * 4 + 9 * z(5)), y = Math.min(e.gy + 4 * z(3), e.y + Math.sin(an) * R * o + f), t = 9 * z(6) + T * (4 + 9 * z(5)) * (y >= e.gy ? 0 : 1), l = 2 + 4 * z(3), c = Math.cos(t), s = Math.sin(t) * 0.8; for (let k = -l; k <= l; k++) chPut(q, x + c * k, y + s * k, CQ_HAY[k < -l * 0.4 ? 0 : k < l * 0.4 ? 1 : 2]);
  }
};
// the furrow left behind: e.at(T) where the fork is in the ground, till e.T1; e.dir
FX_KINDS.cqGroove = (q, e, u, dt) => { const T = e.t0 + dt, n = Math.floor((Math.min(T, e.T1) - e.t0) * 90), die = clamp((T - e.T1 - 1.6) / 1.4, 0, 1); for (let i = 0; i < n; i++) { const T1 = e.t0 + i / 90, p = e.P[i] || (e.P[i] = e.at(T1)), z = j => hash2(i, j, e.seed); if (z(9) < die) continue; chPut(q, p.x - 2, p.y - 1, '#1a0e0a', 5, 2); if (z(7) < 0.3) cqClod(q, p.x + (z(1) - 0.5) * 8, p.y - 2 - 3.5 * z(2), 0.6 + 2 * z(3) * z(3)); if (z(8) < 0.36) cqClod(q, p.x + (z(4) - 0.5) * 8, p.y + 2 + 4 * z(5), 0.6 + 2.4 * z(6) * z(6)); } };
FX_FLOOR.add('cqGroove');
// a heap of it in the air, from A to the one it falls on at e.L: lumps holding together, dust coming off behind
FX_KINDS.cqHeap = (q, e, u, dt) => { const k = dt / e.D; if (k > 1) return; const at = s => ({ x: lerp(e.x, e.x1, s), y: lerp(e.y, e.y1, s) - 4 * e.up * s * (1 - s) }); for (let i = 0; i < 18; i++) { const z = j => hash2(i, j, e.seed), s = k - 0.03 - 0.22 * z(1); if (s < 0) continue; const p = at(s); cqClod(q, p.x + (z(2) - 0.5) * 16, p.y + (z(3) - 0.5) * 14, 0.8 + 1.4 * z(4)); } const p = at(k); for (let i = 0; i < 9; i++) { const a = i * 2.4 + k * 5, r = 5.4 * Math.sqrt(i / 9); cqClod(q, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.8, 4.4 - 0.25 * i); } };
// the swing of Hay Day: the whole arc of it full of straw and dirt, thrown off the tines, a wide orange sheet that comes apart
FX_KINDS.cqHarvest = (q, e, u, dt) => {
  const O = CQ_R.orange, go = easeOut(clamp(dt / 0.22, 0, 1)), die = clamp((dt - 0.3) / 0.55, 0, 1), a0 = -2.7, a1 = 0.75, d = e.dir;
  for (let a = a0; a < lerp(a0, a1, go); a += 0.011) {
    const f = (a - a0) / (a1 - a0), w = 34 * Math.pow(Math.sin(Math.min(1, f * 1.04) * Math.PI), 0.7) * (0.4 + 0.6 * f), R = e.r + 46 * easeOut(clamp((dt - 0.1) / 0.8, 0, 1)), c = Math.cos(a), s = Math.sin(a) * 0.62;
    for (let m = 0; m < w; m += 1) { const g = m / w, h = hash2(Math.round(a * 90), Math.round(m / 2), e.seed); if (h < die * 1.15 + 0.35 * g * die || (g > 0.5 && h > 1.5 - g)) continue; chPut(q, e.x + d * c * (R - m), e.y + s * (R - m), g < 0.1 ? '#ffffff' : g < 0.28 ? O[3] : g < 0.55 ? (Math.round(a * 60 + m) % 5 ? O[2] : CQ_HAY[1]) : Math.round(a * 60 - m) % 4 ? O[1] : CQ_HAY[2]); }
  }
};

// ---------------------------------------------------------------- the moves
// somebody on the tines: lying across them at T
const fkOn = (a, T, k = 47, roll = 62) => { const W = cqWhere(a, T), p = W.at(k); return { x: p.x, y: W.S.y + 1, up: W.S.y + 1 - p.y - 17, roll, pose: 'hurt' }; };
const cqBlend = (A, B, k) => { const o = {}; for (const c of ['x', 'y', 'up', 'roll']) o[c] = lerp(A[c] || 0, B[c] || 0, k); o.pose = k > 0.3 ? B.pose || A.pose : A.pose; return o; };
const cqGood = b => b && (b.grade === 'clean' || b.grade === 'good');
// thrown from A to B (both { x, y, up, roll }) between T0 and T1, h px over the higher of the two
const cqThrown = (A, B, T0, T1, T, h) => { const k = clamp((T - T0) / (T1 - T0), 0, 1); return { x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), up: cqArc(T - T0, T1 - T0, A.up, B.up, Math.max(A.up, B.up) + h), roll: lerp(A.roll || 0, B.roll || 0, k), pose: 'hurt' }; };
// put down hard: a bounce, and back on their feet at home by len
const cqTumble = (A, u, T0, T, len, r1) => { const k = clamp((T - T0) / len, 0, 1); return k >= 1 ? null : { x: lerp(A.x, u.x, smooth(k)), y: lerp(A.y, u.y, smooth(k)), up: lerp(A.up, 0, Math.min(1, k * 2)) + 17 * Math.abs(Math.sin(Math.min(1, k * 1.5) * Math.PI * (k < 0.667 ? 1 : 2))) * (1 - k), roll: lerp(A.roll, r1, easeOut(k)), pose: k < 0.7 ? 'hurt' : null }; };

cqMove('cqPitch', {
  path(a, H, B, E) { const u = cqTg(a, B[0]), s = cqBy(a, u, 37); return [[a.t0 + 0.24, H], [B[0].L - 0.14, s], [E + 0.7, s], [E + 1.4, H]]; },
  drag(a, T, u) {
    const A = a.blows[0], L = A.L, M = a.blows[1]; if (T < L - 0.05) return null; const d = View.dirOf(a.actor), c = a.cqCatch, cut = !M || (a.done && a.bi < a.blows.length && !a.blows.some(b => b.def.cq === 'land' && b.grade)), K = M ? M.L : L + 1, rel = K - 0.22, G = { x: u.x, y: u.y, up: 0, roll: 0 };
    if (cqTg(a, A) === u) {
      if (cut && a.done) { const A0 = fkOn(a, L + 0.1); return T < L + 0.1 ? cqBlend(G, fkOn(a, T), (T - L + 0.05) / 0.15) : cqTumble(A0, u, L + 0.1, T, 0.5, 360); }
      if (T < rel) return cqBlend(G, fkOn(a, T), clamp((T - L + 0.05) / 0.13, 0, 1));
      const A0 = fkOn(a, rel), z = c || u, ok = c && cqGood(M), Z = { x: z.x - d * (c ? 9 : 0), y: z.y + (c ? 1 : 0), up: c ? (ok ? 18 : 22) : 0, roll: c ? (ok ? 360 : 400) : 440 }; if (T < K) return cqThrown(A0, Z, rel, K, T, 26);
      if (ok) { const k = (T - K - 0.26) / 0.42; return T < K + 0.26 ? Object.assign(Z, { up: 18 - 5 * Math.sin((T - K) / 0.26 * Math.PI), pose: null, roll: 360 - 24 * (1 - (T - K) / 0.26) }) : k < 1 ? { x: lerp(Z.x, u.x, k), y: lerp(Z.y, u.y, k), up: lerp(18, 0, k) + 44 * k * (1 - k), roll: 0 } : null; }
      return cqTumble(Z, u, K, T, 0.7, 720);
    }
    if (c === u && M && T >= K && !cut) { const s = T - K; if (cqGood(M)) return s < 0.3 ? { up: -3 * Math.sin(s / 0.3 * Math.PI) } : null; return cqTumble({ x: u.x, y: u.y, up: 2, roll: 0 }, { x: u.x, y: u.y }, K, T, 0.62, 360); }
    return null;
  },
  fx(X) {
    const { a, dir } = X, A = a.blows[0], M = a.blows[1], L = A.L, c = X.hit(A, 14); X.say('dip', L - 0.2, 'cqScoop');
    if (c && X.live(A) && X.due('h0', L)) { X.play('cqTines', L); X.kind('cqClods', { x: c.x, y: c.fy - 4, dx: dir * 0.4, dy: -1, gy: c.fy, n: 15, sp: 150, t0: L, life: 1.1 }); X.kind('cqStraw', { x: c.x, y: c.fy - 16, dx: 0, dy: -1, gy: c.fy, n: 14, r: 46, t0: L, life: 1.2 }); X.kind('cqBar', { x: c.x, y: c.fy - 22, h: 18, sl: 10, t0: L, life: 0.24 }); X.shake(L, 3, 0.16, true); X.light(c.x, c.y, 70, L); }
    X.silk('a', L - 0.12, L + 0.3, { w: 6 }); if (!M || X.cut) return; const K = M.L, z = a.cqCatch || X.tg(M), ok = cqGood(M); X.say('gr', K - 0.8, 'chHaul'); X.say('th', K - 0.36, 'cqHeavy', { n: 0 }); X.silk('b', K - 0.42, K - 0.04, { w: 8, tail: 0.5 }); X.edge('b', K - 0.36, K - 0.1);
    if (X.due('ai', K - 0.22)) { const W = cqWhere(a, K - 0.22), p = W.at(47); X.kind('cqFlung', { x: p.x, y: p.y, x1: z.x - dir * 9, y1: z.y - 34, up: 18, D: 0.22, t0: K - 0.22, life: 0.5 }); }
    if (X.due('h1', K)) { const q = { x: z.x - dir * 7, y: z.y - 26 }; if (ok) { X.play('cqCaught', K); X.ring(z.x, z.y, 30, K); X.dust(z.x, z.y, K, 4); X.kind('cqStraw', { x: q.x, y: q.y, dx: 0, dy: -1, gy: z.y, n: 16, r: 40, t0: K, life: 1.3, wide: 6 }); } else { X.play('cqCrash', K); X.kind('cqClods', { x: q.x, y: z.y - 6, dx: dir * 0.5, dy: -1, gy: z.y, n: 22, sp: 190, t0: K, life: 1.2, wide: 2.8 }); X.kind('cqStraw', { x: q.x, y: q.y, dx: dir * 0.4, dy: -0.8, gy: z.y, n: 34, r: 70, t0: K, life: 1.5, wide: 5 }); X.star(q, K, 15); X.ring(z.x, z.y, 48, K); X.shake(K, 4.6, 0.26); X.light(q.x, q.y, 100, K, 0.28, 0.44, [255, 210, 150]); } }
  },
  cam(a, t, go) { const M = a.blows[1], u = cqTg(a, a.blows[0]), c = a.cqCatch; if (M && c) go(cqWin(t, M.L - 0.7, M.L + 0.3, 0.4, 0.5), (u.x + c.x) / 2 - View.dirOf(a.actor) * 26, (u.y + c.y) / 2 - 46, 1.2); },
});
// the line somebody was thrown along: two thin strokes of torn air, closing behind them
FX_KINDS.cqFlung = (q, e, u, dt) => { const k = Math.min(1, dt / e.D), b = clamp((dt - 0.06) / (e.life - 0.06), 0, 1); for (const [o, c] of [[-9, CQ_AIR[1]], [0, CQ_AIR[0]], [8, e.R[2]]]) for (let s = b * b; s < k; s += 0.008) { const x = lerp(e.x, e.x1, s), y = lerp(e.y, e.y1, s) - 4 * e.up * s * (1 - s) + o * (1 - 0.5 * s); chPut(q, x, y, c, 1, s > k - 0.2 ? 2 : 1); } };

// ---- Furrow
cqMove('cqFurrow', {
  path(a, H, B, E) { const K = [[a.t0 + 0.4, H.x, H.y], [a.t0 + 0.7, lerp(H.x, cqBy(a, cqTg(a, B[0]), 47).x, 0.14), lerp(H.y, cqTg(a, B[0]).y, 0.1)]], d = View.dirOf(a.actor); B.forEach((b, i) => { const s = cqBy(a, cqTg(a, b), 47); if (i) { const p = K[K.length - 1]; K.push([(p[0] + b.L) / 2, (p[1] + s.x) / 2 - d * 9, (p[2] + s.y) / 2]); } K.push([b.L, s.x, s.y]); }); return cqWay(K).concat([[E + 0.55, cqBy(a, cqTg(a, B[B.length - 1]), 47)], [E + 1.5, H]]); },
  fx(X) {
    const { a, dir, T0, E } = X, at = T => { const p = cqWhere(a, T).at(54); return { x: p.x, y: cqPathAt(a, T).y + 1, d: -dir, k: 0.8 }; }; X.say('st', T0 + 0.4, 'cqChop', { n: 2 }); X.say('pl', T0 + 0.46, 'cqPlough', { len: E.L - T0 - 0.5 });
    if (X.due('st', T0 + 0.4)) { const p = at(T0 + 0.42); X.kind('cqClods', { x: p.x, y: p.y, dx: dir, dy: -1.4, gy: p.y, n: 14, sp: 130, t0: T0 + 0.4, life: 1 }); X.shake(T0 + 0.4, 2.6, 0.14, true); X.kind('cqGroove', { at, P: [], t0: T0 + 0.42, T1: E.L, life: E.L - T0 + 2.6 }); X.kind('cqSpray', { at, t0: T0 + 0.46, T1: E.L - 0.05, life: E.L - T0 + 0.4 }); }
    X.B.forEach((b, i) => { const L = b.L, c = X.hit(b, 22); X.say('fl' + i, L - 0.12, 'cqScoop'); if (X.due('hp' + i, L - 0.1)) { const p = cqWhere(a, L - 0.06).at(50); X.kind('cqHeap', { x: p.x, y: p.y, x1: c.x, y1: c.y - 4, up: 15, D: 0.1, t0: L - 0.1, life: 0.12 }); }
      if (c && X.live(b) && X.due('h' + i, L)) { X.play('cqHeapS', L, { n: i }); X.kind('cqClods', { x: c.x, y: c.y - 6, dx: dir * 0.7, dy: -0.7, gy: c.fy, n: 26 + 4 * i, sp: 170, t0: L, life: 1.2, wide: 3.4 }); X.kind('cqStraw', { x: c.x, y: c.y, dx: dir, dy: -0.6, gy: c.fy, n: 12, r: 50, t0: L, life: 1.2, wide: 3 }); X.star(c, L, 10 + i); X.dust(c.x, c.fy, L, 6); X.shake(L, 2.8 + 0.6 * i, 0.18); X.light(c.x, c.y, 74, L, 0.2, 0.34, [255, 210, 150]); } });
  },
});

// ---- Pin
cqMove('cqPin', {
  path(a, H, B, E) { const u = cqTg(a, B[0]), r = cqBy(a, u, 35), s = cqBy(a, u, 27); return [[a.t0 + 0.24, H], [B[0].L - 0.1, r], [B[0].L + 0.2, r], [B[0].L + 0.55, s], [E + 0.6, s], [E + 1.5, H]]; },
  drag(a, T, u) {
    const B = a.blows, L = B[0].L, d = View.dirOf(a.actor); if (cqTg(a, B[0]) !== u || T < L) return null; const R = cqReal(a), full = R.length === B.length, K = full ? B[2].L : R[R.length - 1].L + 0.1, k = easeOut(clamp((T - L) / 0.14, 0, 1)), hb = R[1] ? cqWin(T, R[1].L, R[1].L + 0.1, 0.04, 0.16) : 0, P = { x: u.x + d * 3 * k, y: u.y, up: -12 * k - 2 * hb, roll: 74 * k + 5 * hb, pose: 'hurt' };
    if (T < K) return P; if (!full) return cqTumble(P, u, K, T, 0.5, 0); const s = T - K; if (s < 0.75) return { x: u.x + d * 3 * (1 - s / 0.75), y: u.y, up: cqArc(s, 0.75, -12, 0, 84), roll: 74 + 286 * smooth(s / 0.75), pose: 'hurt' }; return s < 1.0 ? { up: 6 * Math.sin((s - 0.75) / 0.25 * Math.PI) } : null;
  },
  fx(X) {
    const { a, dir } = X, [A, M, Z] = a.blows, L = A.L, u = X.tg(A), c = X.hit(A, 8); X.say('sw', L - 0.16, 'cqHeavy', { n: 1 }); X.edge('a', L - 0.14, L + 0.02); X.silk('a', L - 0.4, L + 0.05, { w: 6 });
    if (c && X.live(A) && X.due('h0', L)) { X.play('cqChop', L, { n: 1 }); X.play('cqTines', L + 0.01); X.kind('cqClods', { x: c.x, y: c.fy - 2, dx: -dir * 0.3, dy: -1, gy: c.fy, n: 18, sp: 150, t0: L, life: 1.1, wide: 3 }); X.crack(c.x - dir * 10, c.fy + 1, 30, L, { n: 3 }); X.ring(c.x, c.fy, 38, L); X.shake(L, 3.4, 0.2, true); X.light(c.x, c.y, 80, L); }
    if (!M || X.B.length < 2) return; const K = M.L; X.say('lk', L + 0.5, 'cqSit'); if (X.live(M) && X.due('h1', K)) { const q = { x: u.x + dir * 13, y: u.y - 20 }; X.play('cqNut', K); X.star(q, K, 16, 0.18); X.kind('cqKnock', { x: q.x, y: q.y, t0: K, life: 0.7 }); X.dust(u.x, u.y, K, 6); X.ring(u.x, u.y, 30, K); X.shake(K, 4.2, 0.2, true); X.light(q.x, q.y, 80, K, 0.2, 0.4); }
    if (!Z || X.cut) return; const R = Z.L; X.say('hl', R - 0.36, 'chHaul'); if (X.live(Z) && X.due('h2', R)) { X.play('cqScoop', R); X.play('cqCrack', R); X.kind('cqLift', { x: u.x, y: u.y, t0: R, life: 0.5, w: 30, h: 84 }); X.kind('cqClods', { x: u.x, y: u.y - 3, dx: -dir * 0.2, dy: -1, gy: u.y, n: 30, sp: 230, t0: R, life: 1.3, wide: 1.9 }); X.kind('cqStraw', { x: u.x, y: u.y - 22, dx: 0, dy: -1, gy: u.y, n: 26, r: 74, t0: R, life: 1.5, wide: 2.2 }); X.shake(R, 4, 0.22, true); X.light(u.x, u.y - 24, 90, R, 0.24, 0.4, [255, 210, 150]); } X.silk('c', R - 0.1, R + 0.3, { w: 9, tail: 0.5 });
    if (X.due('ld', R + 0.75)) { X.dust(u.x, u.y, R + 0.75, 5); X.play('cqSit', R + 0.75); }
  },
  cam(a, t, go) { const R = cqReal(a), u = cqTg(a, a.blows[0]), L = a.blows[0].L; if (R.length > 1) go(cqWin(t, L + 0.1, R[1].L + 0.2, 0.5, 0.5), u.x - View.dirOf(a.actor) * 16, u.y - 36, 1.45); },
});
// two hard heads: short thick strokes out of one place, and a ring that shakes
FX_KINDS.cqKnock = (q, e, u) => { const die = clamp((u - 0.2) / 0.8, 0, 1); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2, r0 = 7 + 14 * easeOut(u), L = (i % 2 ? 6 : 11) * (1 - die); for (let j = 0; j < L; j++) chPut(q, e.x + Math.cos(a) * (r0 + j), e.y + Math.sin(a) * (r0 + j) * 0.85, j < L * 0.4 ? '#ffffff' : e.R[3], 2, 2); } };

// ---- Hay Day
function fkHay(a) {
  const R = a.cqRow, U = a.blows.filter(b => b.def.cq === 'up'), Dn = a.blows.filter(b => b.def.cq === 'down'), bat = a.blows.find(b => b.def.cq === 'bat'), d = View.dirOf(a.actor), n = R.length, S = a.actor, m = R.reduce((q, h) => ({ x: q.x + h.x / n, y: q.y + h.y / n }), { x: 0, y: 0 });
  const P = { x: m.x - d * 66, y: m.y + 2 }, W = bat ? bat.L : Dn.length ? Dn[Dn.length - 1].L + 1.5 : U[U.length - 1].L + 1.5; a.fkW = a.fkW || W; return { R, U, Dn, d, P, W: a.fkW, bat };
}
const fkSpot = (Y, i) => ({ x: Y.P.x + Y.d * 33 + [0, -5, 5][i % 3], y: Y.P.y + [0, -6, 5][i % 3] });
cqMove('cqHay', {
  path(a, H, B, E) {
    const Y = fkHay(a), K = [[a.t0 + 0.6, H.x, H.y]]; Y.U.filter(b => B.includes(b)).forEach(b => { const s = cqBy(a, cqTg(a, b), 36); K.push([b.L, s.x, s.y]); }); const D = Y.Dn.filter(b => B.includes(b)); D.forEach((b, i) => { const q = fkSpot(Y, i); K.push([b.L, q.x - Y.d * 33, q.y]); }); const e = K[K.length - 1], Z = D.length ? { x: Y.P.x, y: Y.P.y } : { x: e[1], y: e[2] }; if (D.length) K.push([e[0] + 0.5, Z.x, Z.y]); const K1 = Math.max(E, e[0]) + 0.9;
    return cqWay(K).concat([[K1, Z], [Math.max(E, e[0]) + 2.1, H]]);
  },
  drag(a, T, u) {
    const Y = fkHay(a), i = Y.R.indexOf(u); if (i < 0) return null; const A = Y.U.find(b => cqTg(a, b) === u), real = cqReal(a); if (!A || !real.includes(A) || T < A.L - 0.05) return null; const j = Y.Dn.findIndex(b => cqTg(a, b) === u), D = Y.Dn[j], cut = a.done && a.bi < a.blows.length, G = { x: u.x, y: u.y, up: 0, roll: 0 };
    const L = A.L, rel = L + 0.1, at = fkOn(a, rel), q = fkSpot(Y, j < 0 ? i : j), C = { x: q.x, y: q.y, up: 26, roll: 360 + 62 };
    if (T < rel) return cqBlend(G, fkOn(a, T), clamp((T - L + 0.05) / 0.13, 0, 1)); if (!D || !real.includes(D)) { const k = (T - rel) / 0.9; return k < 1 ? cqThrown(at, { x: u.x, y: u.y, up: 0, roll: 360 }, rel, rel + 0.9, T, 60) : null; }
    const K = D.L, hang = 64 + 18 * (K - L - 1.2); if (T < K) return cqThrown(at, C, rel, K, T, hang);
    if (a.cqOut && a.cqOut[u.id]) { const k = (T - K) / 0.7; return k < 1 ? { x: lerp(C.x, u.x, k), y: lerp(C.y, u.y, k), up: cqArc(T - K, 0.7, 26, 0, 70), roll: 422 + (720 - 422) * smooth(k), pose: k > 0.75 ? null : 'hurt' } : k < 1.2 ? { up: -2 } : null; }
    const r2 = K + 0.1, B2 = fkOn(a, r2, 47, 422), W = Y.W, o = Math.max(0, j), Z = { x: Y.P.x + Y.d * (36 + 7 * o), y: Y.P.y + [0, -3, 3][o % 3], up: 26 + 13 * o, roll: 800 }; if (T < r2) return cqBlend(C, fkOn(a, T, 47, 422), (T - K) / 0.1);
    if (cut && !(Y.bat && Y.bat.grade)) { const k = (T - r2) / 1.1; return k < 1 ? cqThrown(B2, { x: u.x, y: u.y, up: 0, roll: 720 }, r2, r2 + 1.1, T, 70) : null; }
    if (T < W) return cqThrown(B2, Z, r2, W, T, 92 + 8 * o); const k = (T - W) / 0.62; if (k < 1) return cqThrown(Z, { x: u.x + Y.d * 30, y: u.y, up: 0, roll: 1500 }, W, W + 0.62, T, 24); return cqTumble({ x: u.x + Y.d * 30, y: u.y, up: 0, roll: 60 }, u, W + 0.62, T, 0.5, 0);
  },
  fx(X) {
    const { a, dir } = X, Y = fkHay(a); X.say('sp', X.T0 + 0.4, 'cqCloth');
    X.B.forEach((b, i) => {
      const L = b.L, c = X.hit(b, 16), k = b.def.cq; if (!c || k === 'bat') return; if (k === 'up') { X.say('d' + i, L - 0.2, 'cqScoop'); X.silk('u' + i, L - 0.12, L + 0.26, { w: 6 }); }
      if (!X.due('h' + i, L)) return; if (k === 'up') { if (X.live(b)) X.play('cqTines', L, { n: i }); X.kind('cqClods', { x: c.x, y: c.fy - 3, dx: 0, dy: -1, gy: c.fy, n: 16, sp: 170, t0: L, life: 1.1, wide: 2 }); X.kind('cqStraw', { x: c.x, y: c.fy - 22, dx: 0, dy: -1, gy: c.fy, n: 18, r: 64, t0: L, life: 1.5, wide: 2 }); X.kind('cqLift', { x: c.x, y: c.fy, t0: L, life: 0.45, w: 26, h: 90 }); X.shake(L, 2.8, 0.16, true); X.light(c.x, c.y, 70, L); }
      else { const ok = cqGood(b), q = { x: c.x, y: c.fy - 34 }; X.play(ok ? 'cqCaught' : 'cqTines', L, { n: 2 + i }); X.star(q, L, ok ? 8 : 13); X.kind('cqStraw', { x: q.x, y: q.y, dx: 0, dy: -1, gy: c.fy, n: ok ? 14 : 28, r: 62, t0: L, life: 1.6, wide: 4.4 }); if (!ok) { X.shake(L, 3, 0.16, true); X.ring(X.at(L).x, X.at(L).y, 34, L); } X.light(q.x, q.y, 74, L); }
    });
    const b = Y.bat; if (!b || X.cut && !b.grade) return; const W = b.L; X.say('wi', W - 0.7, 'chHaul'); X.say('sw', W - 0.16, 'cqHeavy', { n: 3 }); X.silk('w', W - 0.5, W + 0.24, { w: 13, tail: 0.8, fall: 24 }); X.edge('w', W - 0.14, W + 0.1, { k0: 14, k1: 60 });
    if (X.due('bat', W)) { const G = a.blows.filter(q => q.def.cq === 'bat').length, x = Y.P.x, y = Y.P.y; X.play('cqBat', W); X.kind('cqHarvest', { x: x + dir * 10, y: y - 40, r: 60, t0: W - 0.05, life: 0.95 }); X.kind('cqStraw', { x: x + dir * 46, y: y - 46, dx: dir, dy: -0.35, gy: y + 8, n: 150, r: 190, t0: W, life: 2.6, wide: 2.2 }); X.kind('cqClods', { x: x + dir * 36, y: y - 14, dx: dir, dy: -0.8, gy: y + 4, n: 34, sp: 300, t0: W, life: 1.5, wide: 1.5 }); for (let i = 0; i < G; i++) X.star({ x: x + dir * (36 + 7 * i), y: y - 48 - 13 * i }, W, 18 - 2 * i, 0.2); X.ring(x, y, 90, W); X.dust(x, y, W, 9); X.shake(W, 7.4, 0.42); X.light(x + dir * 40, y - 50, 180, W, 0.4, 0.6, [255, 206, 130]); }
    X.say('ld', W + 0.62, 'cqCrash'); if (X.due('ldd', W + 0.62)) for (const q of a.blows.filter(q => q.def.cq === 'bat')) { const u = X.tg(q); X.dust(u.x + dir * 30, u.y, W + 0.62, 7); X.kind('cqClods', { x: u.x + dir * 30, y: u.y - 2, dx: dir * 0.4, dy: -1, gy: u.y, n: 10, sp: 130, t0: W + 0.62, life: 1, seed: X.sd(u.id) }); }
  },
  cam(a, t, go) { const Y = fkHay(a), L = Y.Dn.length ? Y.Dn[0].L : 1e9; if (L > 1e8) return; go(cqWin(t, L - 0.8, Y.W - 0.1, 0.7, 0.4), Y.P.x + Y.d * 24, Y.P.y - 82, 1.12); go(cqWin(t, Y.W - 0.08, Y.W + 0.7, 0.08, 0.7), Y.P.x + Y.d * 60, Y.P.y - 54, 1.2); },
  dark(a, t) { const Y = fkHay(a); return 0.18 * cqWin(t, a.t0 + 1.2, Y.W + 0.5, 1, 0.6); },
  slow(a, t) { const Y = fkHay(a); return Y.bat ? 1 - 0.5 * cqWin(t, Y.W - 0.42, Y.W - 0.16, 0.12, 0.08) : 1; },
});

// ---------------------------------------------------------------- its words, its sounds
cqWord('cqFork', 'War Fork', 'He throws fighters at each other. Block in time as they land, and nobody is hurt.',
  "The Collector picks up one fighter with his fork and throws them at another. The mark is on the one who has to catch. Block in time as they land, and the two of them take no damage. In his ultimate, a block in time lets a fighter jump off the fork and land safely.",
  { pal: { a: '#ffffff', b: '#c8ccd8', c: '#7c8294', d: '#8a5428', e: '#f08428' }, rows: ['b..b..b', 'b..b..b', 'bc.b.cb', '.cbbbc.', '...d...', '..ede..', '...d...'] });
Object.assign(SOUNDS, {
  cqScoop(S, t) { S.scrape(t, { dur: 0.2, f0: 160, f1: 520, q: 1.8, gain: 0.22, flutter: 46, peak: 0.7 }); S.swish(t + 0.08, { dur: 0.22, f0: 260, fp: 900, f1: 400, q: 0.9, gain: 0.16, peak: 0.4, pan: 0 }); },
  cqTines(S, t, o = {}) { const n = (o && o.n) || 0; S.thump(t, { f0: 150, f1: 48, dur: 0.2, gain: 0.46 }); for (const f of [620, 930, 1410]) S.tone(t, 0.24, { type: 'triangle', f0: f * (1 + 0.05 * n), f1: f * 0.97, gain: 0.05, attack: 0.001 }); S.burst(t, { dur: 0.09, f: 1100, f1: 300, type: 'lowpass', gain: 0.22 }); },
  cqCaught(S, t) { S.thump(t, { f0: 120, f1: 60, dur: 0.12, gain: 0.3 }); S.swish(t, { dur: 0.2, f0: 700, fp: 1500, f1: 900, q: 0.8, gain: 0.14, peak: 0.3, pan: 0 }); S.tone(t + 0.02, 0.35, { type: 'triangle', f0: 523, f1: 523, gain: 0.07, attack: 0.005 }); S.tone(t + 0.09, 0.4, { type: 'triangle', f0: 784, f1: 784, gain: 0.07, attack: 0.005 }); },
  cqCrash(S, t) { S.thump(t, { f0: 170, f1: 34, dur: 0.36, gain: 0.7 }); S.burst(t, { dur: 0.16, f: 1500, f1: 200, type: 'lowpass', gain: 0.4 }); S.thump(t + 0.12, { f0: 110, f1: 40, dur: 0.2, gain: 0.36 }); },
  cqPlough(S, t, o = {}) { const n = (o && o.len) || 2; S.scrape(t, { dur: n, f0: 90, f1: 240, q: 1.3, gain: 0.34, flutter: 28, peak: 0.6 }); S.burst(t, { dur: n, f: 320, f1: 520, type: 'lowpass', gain: 0.12 }); },
  cqHeapS(S, t, o = {}) { const n = (o && o.n) || 0; S.thump(t, { f0: 130 - 8 * n, f1: 38, dur: 0.26, gain: 0.56 }); S.burst(t, { dur: 0.22, f: 900, f1: 160, type: 'lowpass', gain: 0.38 }); for (let i = 0; i < 6; i++) S.burst(t + 0.06 + 0.04 * i + 0.02 * Math.random(), { dur: 0.03, f: 300 + 500 * Math.random(), q: 3, gain: 0.1 }); },
  cqNut(S, t) { S.thump(t, { f0: 240, f1: 70, dur: 0.18, gain: 0.66 }); S.tone(t, 0.07, { type: 'square', f0: 420, f1: 260, gain: 0.12, attack: 0.001 }); S.burst(t, { dur: 0.03, f: 1700, q: 2, gain: 0.3 }); S.tone(t + 0.03, 0.5, { type: 'triangle', f0: 180, f1: 150, gain: 0.07, attack: 0.002 }); },
  cqBat(S, t) { S.thump(t, { f0: 210, f1: 28, dur: 0.7, gain: 0.9 }); S.burst(t, { dur: 0.05, f: 2100, q: 1, gain: 0.55 }); S.burst(t, { dur: 0.36, f: 1800, f1: 160, type: 'lowpass', gain: 0.5 }); S.thump(t + 0.03, { f0: 320, f1: 90, dur: 0.16, gain: 0.5 }); S.swish(t + 0.02, { dur: 0.8, f0: 900, fp: 2400, f1: 500, q: 0.6, gain: 0.26, peak: 0.2, pan: -0.4 }); for (const f of [165, 247, 330]) S.tone(t, 0.9, { type: 'triangle', f0: f, f1: f * 0.98, gain: 0.09, attack: 0.002 }); },
});
