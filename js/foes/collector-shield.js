'use strict';
// THE COLLECTOR WITH THE TOWER SHIELD AND SPEAR (plan 45, 3.3; step 18): poses, how its moves look, effects, sounds, words. Their
// timings and the rule: collector2-moves.js. The tools: collector-kit.js.
// Its colours are the beaten sun on the shield: bronze ringing, yellow rays (cqSun), sparks off the rim (cqRim).
{
  const S = { w: 3, wh: 0, sh: 1, ws: 1, gp: 17, lHx: 22, lHy: -22 }, A = (n, o) => cqPoseAdd(n, Object.assign({ adv: 1 }, S, o));
  // ---- behind it, walking
  A('swUp', { drop: 8, lean: 7, tip: 8, ff: 14, fb: -12, rHx: -8, rHy: -36, wa: -6, lHx: 22, lHy: -27, face: 4 });
  A('swWalk', { drop: 8, lean: 8, tip: 6, ff: 14, fb: -12, rHx: -8, rHy: -36, wa: -5, lHx: 22, lHy: -27, face: 4 });
  // the door opened, the hook through it, and the door
  A('swOpen', { drop: 7, lean: 2, tip: 6, ff: 15, fb: -13, rHx: -16, rHy: -38, wa: -3, lHx: 20, lHy: -30, sht: 0.3, tw: 0.2, face: 4 });
  A('swOpen2', { drop: 8, lean: -3, tip: 4, ff: 16, fb: -14, rHx: -22, rHy: -38, wa: -2, gp: 20, lHx: 13, lHy: -31, sht: -0.6, shx: 1, tw: -0.4, face: 4 });
  A('swHook', { drop: 8, lean: 13, tip: 8, ff: 23, fb: -16, rHx: 14, rHy: -38, wa: -2, gp: 15, lHx: 2, lHy: -32, sht: -0.85, shx: -2, tw: 0.8, face: 1 });
  A('swHookB', { drop: 9, lean: 6, tip: 8, ff: 20, fb: -14, rHx: -6, rHy: -36, wa: -4, gp: 20, lHx: 0, lHy: -33, sht: -0.85, shx: -2, tw: 0.3, face: 4 });
  A('swBack', { drop: 10, lean: -3, tip: 4, ff: 17, fb: -14, rHx: -18, rHy: -33, wa: -12, gp: 20, lHx: -3, lHy: -35, sht: -0.9, shx: -4, tw: -0.6, face: 4 });
  A('swBack2', { drop: 12, lean: -6, tip: 2, ff: 18, fb: -15, rHx: -20, rHy: -31, wa: -18, gp: 20, lHx: -8, lHy: -37, sht: -1, shx: -5, tw: -1, face: 4, sho: 1 });
  A('swSlam', { drop: 8, lean: 16, tip: 12, ff: 25, fb: -17, rHx: -14, rHy: -34, wa: -30, gp: 20, lHx: 24, lHy: -32, sht: 1, sha: -84, tw: 1, face: 1, cfl: 0.7 });
  A('swSlamF', { drop: 10, lean: 18, tip: 16, ff: 25, fb: -17, rHx: -15, rHy: -32, wa: -34, gp: 20, lHx: 24, lHy: -30, sht: 1, sha: -80, tw: 1, face: 4 });
  // ---- the shield spun on its edge, and stamped on
  A('spnUp', { drop: 1, lean: -2, tip: 2, ff: 12, fb: -9, rHx: -8, rHy: -32, wa: -84, gp: 24, lHx: 18, lHy: -42, tw: 0.2, face: 4 });
  A('spnSet', { drop: 9, lean: 9, tip: 14, ff: 19, fb: -13, rHx: -10, rHy: -32, wa: -80, gp: 24, lHx: 25, lHy: -27, sht: 0.95, tw: 0.6, face: 4 });
  A('spnCoil', { drop: 10, lean: 6, tip: 12, ff: 19, fb: -13, rHx: -12, rHy: -32, wa: -78, gp: 24, lHx: 20, lHy: -28, sht: -0.7, shx: 8, tw: -0.5, face: 4 });
  A('spnGo', { drop: 8, lean: 11, tip: 8, ff: 21, fb: -13, rHx: -12, rHy: -33, wa: -78, gp: 24, lHx: 27, lHy: -38, lfg: 0.8, tw: 1, face: 1 });
  A('spnWatch', { drop: 1, lean: 1, tip: 8, ff: 11, fb: -9, rHx: -8, rHy: -33, wa: -86, gp: 24, lHx: 17, lHy: -27, lfg: 0.4, face: 2 });
  A('spnWatch2', { drop: 2, lean: 3, tip: 2, ff: 11, fb: -9, rHx: -8, rHy: -33, wa: -85, gp: 24, lHx: 19, lHy: -30, lfg: 0.6, face: 2 });
  A('spnRun', { drop: 5, lean: 12, tip: 8, ff: 18, fb: -13, rHx: -14, rHy: -32, wa: -24, gp: 24, lHx: 17, lHy: -38, tw: 0.3, face: 4, cfl: 0.7 });
  A('spnHigh', { drop: -2, lean: -7, tip: 10, ff: 18, fb: -7, ffy: 19, rHx: -16, rHy: -40, wa: -40, gp: 24, lHx: 14, lHy: -52, tw: 0.1, sho: 2, face: 4 });
  A('spnStamp', { drop: 10, lean: 9, tip: 18, ff: 24, fb: -13, rHx: -15, rHy: -30, wa: -22, gp: 24, lHx: 15, lHy: -34, tw: 0.6, face: 1 });
  A('spnStampF', { drop: 8, lean: 4, tip: 4, ff: 22, fb: -13, rHx: -15, rHy: -31, wa: -26, gp: 24, lHx: 17, lHy: -38, tw: 0.5, face: 4 });
  A('spnFlip', { drop: 2, lean: 1, tip: -6, ff: 14, fb: -10, rHx: -10, rHy: -31, wa: -40, gp: 22, lHx: 18, lHy: -48, lfg: 0.8, tw: 0.4, face: 0 });
  A('spnTake', { drop: 6, lean: 2, tip: 4, ff: 14, fb: -12, rHx: -8, rHy: -34, wa: -10, lHx: 21, lHy: -30, tw: 0.4, face: 4 });
  // ---- over his head
  const O = { sha: -179, sht: 0.5, shx: 9, shy: -6, lHx: 7, lHy: -70, eL: -1 };
  A('srUp', Object.assign({}, O, { drop: 2, lean: 0, tip: -4, ff: 13, fb: -11, rHx: -10, rHy: -30, wa: -2, tw: 0.4, face: 0, sho: 3 }));
  A('srRun', Object.assign({}, O, { drop: 14, lean: 9, tip: 2, ff: 18, fb: -13, rHx: -12, rHy: -32, wa: -2, lHx: 3, lHy: -71, tw: 0.4, face: 4, sho: 2 }));
  A('srDuck', Object.assign({}, O, { drop: 19, lean: 12, tip: 8, ff: 20, fb: -13, rHx: -13, rHy: -33, wa: 0, lHx: 3, lHy: -69, tw: 0.4, face: 4, sho: -1 }));
  A('srHeave', Object.assign({}, O, { drop: -2, lean: 2, tip: -14, ff: 12, fb: -9, fby: 3, rHx: -14, rHy: -36, wa: 10, lHx: 8, lHy: -76, tw: 0.6, face: 1, sho: 6 }));
  A('srHeaveF', Object.assign({}, O, { drop: -3, lean: -1, tip: -18, ff: 11, fb: -8, fby: 4, rHx: -14, rHy: -36, wa: 14, lHx: 8, lHy: -77, tw: 0.6, face: 0, sho: 6 }));
  A('srBack', { drop: 5, lean: -4, tip: -12, ff: 14, fb: -12, rHx: -14, rHy: -38, wa: -30, gp: 22, lHx: 16, lHy: -44, sha: -110, shx: 5, shy: 10, tw: 0, face: 0 });
  A('srCoil', { drop: 10, lean: -7, tip: -8, ff: 18, fb: -15, rHx: -22, rHy: -36, wa: 152, gp: 34, ws: -1, lHx: 12, lHy: -38, sht: 0.4, shx: 2, shy: 14, tw: -0.9, face: 4, sho: 1 });
  A('srSwat', { drop: 5, lean: 12, tip: 2, ff: 24, fb: -16, rHx: 14, rHy: -42, wa: 4, gp: 20, ws: -1, lHx: -2, lHy: -34, sht: -0.7, shx: -4, tw: 1, face: 1, cfl: 0.8 });
  A('srSwatF', { drop: 2, lean: 8, tip: -4, ff: 22, fb: -13, fby: 3, rHx: 8, rHy: -56, wa: -62, gp: 20, ws: -1, lHx: -4, lHy: -33, sht: -0.7, shx: -4, tw: 1, face: 0, cfl: 0.6 });
  // ---- Downhill
  A('shTurn', { drop: 1, lean: 0, tip: 4, ff: 10, fb: -8, rHx: 2, rHy: -38, wa: -112, gp: 16, lHx: 18, lHy: -28, face: 0 });
  A('shGo', { drop: 1, lean: 5, tip: 6, ff: 12, fb: -9, rHx: 3, rHy: -39, wa: -118, gp: 14, lHx: 19, lHy: -28, face: 0 });
  A('shLook', { drop: 0, lean: 0, tip: -2, ff: 11, fb: -9, rHx: 3, rHy: -39, wa: -114, gp: 14, lHx: 21, lHy: -30, face: 5 });
  A('shDrop', { drop: 6, lean: 8, tip: 14, ff: 17, fb: -11, rHx: -4, rHy: -36, wa: -100, gp: 18, lHx: 22, lHy: -18, sha: -20, sht: 0.5, face: 4 });
  const R = { ff: 15, fb: -12, gp: 10, ws: 1, lfg: 0.6 };
  A('shStep', Object.assign({}, R, { drop: 4, lean: 5, tip: 8, fby: 6, rHx: -8, rHy: -36, wa: 150, lHx: 19, lHy: -42, face: 4 }));
  A('shRide', Object.assign({}, R, { drop: 11, lean: 8, tip: 4, rHx: -20, rHy: -33, wa: 156, lHx: 20, lHy: -44, tw: 0.2, face: 4, cfl: 0.8 }));
  A('shRide2', Object.assign({}, R, { drop: 13, lean: 9, tip: 4, rHx: -21, rHy: -32, wa: 158, lHx: 19, lHy: -47, tw: 0.2, face: 1, cfl: 1 }));
  A('shLean', Object.assign({}, R, { drop: 15, lean: -4, tip: 2, rHx: -23, rHy: -36, wa: 168, gp: 14, lHx: 15, lHy: -48, tw: -0.6, face: 4, cfl: 1 }));
  A('shLean2', Object.assign({}, R, { drop: 15, lean: 12, tip: 6, rHx: -20, rHy: -46, wa: 204, gp: 14, lHx: 21, lHy: -40, tw: -0.4, face: 4, cfl: 1 }));
  A('shHit', Object.assign({}, R, { drop: 12, lean: 14, tip: 6, rHx: 13, rHy: -42, wa: 8, gp: 18, lHx: 4, lHy: -42, tw: 1, face: 1, cfl: 1 }));
  A('shHit2', Object.assign({}, R, { drop: 11, lean: 4, tip: 0, rHx: 10, rHy: -50, wa: -26, gp: 18, lHx: 6, lHy: -44, tw: 1, face: 1, cfl: 1 }));
  A('shCrouch', Object.assign({}, R, { drop: 19, lean: 8, tip: 10, rHx: -18, rHy: -34, wa: 160, gp: 16, lHx: 14, lHy: -36, tw: 0, face: 4, cfl: 0.6 }));
  const U = { gp: 34, gf: 1, fk: -14, ws: 1, tw: 0.4 };
  A('shJump', Object.assign({}, U, { drop: -3, lean: 3, tip: -10, ff: 8, fb: -10, ffy: 3, fby: 8, rHx: 0, rHy: -62, wa: -60, face: 1 }));
  A('shAir', Object.assign({}, U, { drop: 2, lean: -8, tip: 8, ff: 10, fb: -2, ffy: 15, fby: 12, rHx: 2, rHy: -68, wa: 40, face: 4, cfl: 0.7 }));
  A('shAir2', Object.assign({}, U, { drop: 4, lean: -10, tip: 14, ff: 9, fb: 0, ffy: 17, fby: 14, rHx: 4, rHy: -68, wa: 66, face: 4, cfl: 1, sho: 2 }));
  A('shSpike', Object.assign({}, U, { drop: 14, lean: 12, tip: 22, ff: 22, fb: -14, rHx: 18, rHy: -44, wa: 84, gp: 33, face: 1, cfl: 1 }));
  A('shSpikeF', Object.assign({}, U, { drop: 17, lean: 13, tip: 28, ff: 23, fb: -15, rHx: 18, rHy: -40, wa: 85, gp: 33, face: 3 }));
  A('shPull', { drop: 3, lean: -2, tip: 2, ff: 15, fb: -11, rHx: 2, rHy: -48, wa: -30, gp: 22, lHx: 18, lHy: -40, lfg: 0.6, face: 0 });
}

// ---------------------------------------------------------------- effects
// the beaten sun, rung: its rays thrown out flat and long, every other one short, the disc behind them going to rings
FX_KINDS.cqSun = (q, e, u) => {
  const go = easeOut(clamp(u / 0.3, 0, 1)), die = clamp((u - 0.25) / 0.75, 0, 1), ky = e.ky || 1, Y = CQ_R.yellow, B = CQ_R.bronze, n = e.n || 16;
  const ring = (r, th, c) => { for (let a = 0; a < TAU; a += 0.8 / r) for (let m = 0; m < th; m++) { if (die > 0.2 && hash2(Math.round(a * 40), m, e.seed) < die * 1.1) continue; chPut(q, e.x + Math.cos(a) * (r - m), e.y + Math.sin(a) * (r - m) * ky, c); } };
  ring(e.r * (0.3 + 0.35 * go + 0.2 * u), Math.max(1, e.r * 0.09 * (1 - die)), u < 0.16 ? '#ffffff' : Y[3]); if (u > 0.05) ring(e.r * (0.16 + 0.75 * easeOut(u)), 1, B[2]);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + (e.tilt || 0), long = i % 2 === 0, L = e.r * (long ? 1.25 : 0.72) * go, r0 = e.r * (0.34 + 0.5 * die), w = (long ? 4.4 : 2.8) * e.r / 30 * (1 - die); if (w < 0.4) continue;
    for (let j = 0; j < L; j += 0.8) { const f = j / L, h = w * (1 - f) * (f < 0.12 ? f / 0.12 : 1), r = r0 + j; for (let m = -h; m <= h; m += 0.8) chPut(q, e.x + Math.cos(a) * r - Math.sin(a) * m, e.y + (Math.sin(a) * r + Math.cos(a) * m) * ky, f < 0.3 && die < 0.3 ? '#ffffff' : Math.abs(m) < h * 0.4 ? Y[3] : f < 0.6 ? Y[2] : Y[1]); }
  }
};
// sparks fed off an iron edge along the ground: e.at(T) where it touches, e.d which way they go
FX_KINDS.cqRim = (q, e, u, dt) => { const T = e.t0 + dt; for (let k = 0; k < 26; k++) { const n = Math.floor(T * 80) - k, T1 = n / 80; if (T1 < e.t0 || T1 > e.T1) continue; const p = e.at(T1), s = T - T1, z = j => hash2(n, j, e.seed), vx = e.d * (40 + 130 * z(2)), vy = -(20 + 90 * z(3)), x = p.x + vx * s, y = p.y + vy * s + 260 * s * s, l = 1 + Math.round(4 * z(4) * (1 - s / 0.32)); if (s > 0.12 + 0.2 * z(5)) continue; chPut(q, x, y, s < 0.06 ? '#ffffff' : s < 0.14 ? CQ_R.yellow[3] : CQ_R.yellow[2], Math.max(1, l), 1); } };
// dirt thrown up in a wave behind something sliding: e.at(T) { x, y, d which way it is thrown, k how big }
FX_KINDS.cqSpray = (q, e, u, dt) => {
  const T = e.t0 + dt, C = ['#c89a74', '#8a6248', '#5c4032', '#33241e'];
  for (let k = 0; k < 90; k++) { const n = Math.floor(T * 130) - k, T1 = n / 130; if (T1 < e.t0 || T1 > e.T1) continue; const s = T - T1, z = j => hash2(n, j, e.seed), life = 0.22 + 0.45 * z(5); if (s > life) continue; const p = e.at(T1), g = p.k == null ? 1 : p.k, x = p.x + p.d * (18 + 120 * z(1)) * g * s + (z(6) - 0.5) * 16 * g, up = (30 + 130 * z(2)) * g, y = Math.min(p.y + 6 * g * (z(3) - 0.4) + 3, p.y - up * s + 330 * g * s * s + 4), r = (1.4 + 3.4 * z(4)) * g * (1 - s / life * 0.7); for (let m = -r; m <= r; m++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - m * m)) * 1.3); chPut(q, x - w, y + m, C[m < -r * 0.3 ? (s < 0.12 ? 0 : 1) : m < r * 0.4 ? 2 : 3], 2 * w + 1, 1); } }
};
FX_FLOOR.add('cqSpray');
// nicked by a point going through: a thin white line and two flecks
FX_KINDS.cqNick = (q, e, u) => { const go = easeOut(clamp(u / 0.3, 0, 1)), L = e.r * 2.4 * (1 - u * 0.5); for (let j = 0; j < L; j++) { const f = j / L, h = 2.6 * Math.sin(f * Math.PI) * (1 - u); for (let m = -h; m <= h; m++) chPut(q, e.x + e.dir * (j - L * 0.4 + 12 * go), e.y + m, Math.abs(m) < h * 0.5 ? '#ffffff' : CQ_STEEL[2]); } for (const s of [-1, 1]) for (let j = 0; j < 8 * (1 - u); j++) chPut(q, e.x + e.dir * (4 + j + 14 * go), e.y + s * (3 + j * 0.7 + 9 * go), j < 3 ? '#ffffff' : e.R[2]); };
// something shot straight up off the ground: a column of torn air, wide at the foot
FX_KINDS.cqLift = (q, e, u) => { for (let i = 0; i < 26; i++) { const z = j => hash2(i, j, e.seed), s = clamp((u - 0.2 * z(1)) / 0.75, 0, 1); if (s <= 0 || s >= 1) continue; const x = e.x + (z(2) - 0.5) * e.w * (1.2 - 0.7 * s), y = e.y - e.h * easeOut(s) * (0.4 + 0.8 * z(3)), l = (8 + 26 * z(4)) * Math.sin(s * Math.PI), c = z(5) < 0.3 ? [e.R[3], e.R[2]] : [CQ_AIR[0], CQ_AIR[1]]; for (let m = 0; m < l; m++) chPut(q, x, y + m, c[m < l * 0.4 ? 0 : 1]); } };
// the last of Downhill: the sun off the shield comes up out of the split ground, half of it, as wide as the party, its rays
// standing up one after another from the middle out, and goes down again as dust
FX_KINDS.cqSunUp = (q, e, u, dt) => {
  const Y = CQ_R.yellow, go = easeOut(clamp(dt / 0.2, 0, 1)), die = clamp((dt - 0.5) / 0.7, 0, 1), R0 = 30 * go * (1 - 0.35 * die), n = 13, x0 = Math.round(e.x), y0 = Math.round(e.y + 2);
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (1 + i / (n - 1)), off = Math.abs(i - (n - 1) / 2), s = clamp((dt - 0.025 * off) / 0.2, 0, 1), long = i % 2 === 0, L = (long ? 92 : 54) * easeOut(s) * (1 - 0.3 * die), w = (long ? 11 : 7) * (1 - die) * (s < 1 ? 1.3 - 0.3 * s : 1); if (L < 2 || w < 0.5) continue; const c = Math.cos(a), k = Math.sin(a);
    for (let j = 0; j < L; j += 0.8) { const f = j / L, h = w * (1 - f) * 0.5, r = R0 * 1.18 + j + 24 * die; for (let m = -h; m <= h; m += 0.8) { const x = x0 + c * r * 1.15 - k * m, y = y0 + (k * r + c * m) * 0.92; if (y > y0 || (die > 0.1 && hash2(Math.round(x) >> 1, Math.round(y), e.seed) < die * 1.2)) continue; chPut(q, x, y, dt < 0.1 || (f < 0.35 && Math.abs(m) < h * 0.5 && die < 0.25) ? '#ffffff' : m < 0 ? Y[3] : f < 0.7 ? Y[2] : Y[1]); } }
  }
  for (let y = -R0; y <= 0; y++) { const w = Math.sqrt(Math.max(0, R0 * R0 - y * y)) * 1.15; for (let x = -w; x <= w; x++) { const r = Math.hypot(x / 1.15, y) / R0; if (die > 0 && hash2(Math.round(x), Math.round(y), e.seed + 1) < die * 1.3) continue; chPut(q, x0 + x, y0 + y, dt < 0.12 ? '#ffffff' : r > 0.9 ? CQ_R.bronze[2] : r > 0.8 ? Y[3] : r > 0.55 ? Y[2] : r > 0.45 ? Y[1] : '#fff4c8'); } }
  const g = 120 * go * (1 - 0.4 * die); for (let i = -g; i <= g; i++) { const f = Math.abs(i) / g, h = 5 * (1 - f) * (1 - die); if (h < 0.6) continue; const y = y0 - h / 2 + 2 * Math.sin(i * 0.2 + e.seed); chPut(q, x0 + i, y, '#0a0706', 1, Math.ceil(h)); chPut(q, x0 + i, y - 1, die < 0.4 ? Y[3] : '#8a6248'); }
};

// ---------------------------------------------------------------- the moves
// the shield let out of his hand and back in it: where its middle is on him
const shHeld = (a, T) => { const W = cqWhere(a, T), p = W.p, f = { x: W.G.handL.x + p.shx, y: W.G.handL.y + p.shy }, c = castAt(f, p.sha)(16); return W.out(c); };
const shBack = (a, T, t0, t1, from, up) => { const k = clamp((T - t0) / (t1 - t0), 0, 1), z = shHeld(a, t1), e = k * (1.3 - 0.3 * k); return { x: lerp(from.x, z.x, e), y: lerp(from.y, z.y, e) - 4 * up * e * (1 - e), ang: lerp(from.ang, from.end == null ? -91 : from.end, e), turn: lerp(from.turn, 0.85, e) }; };
const SH_GOLD = [255, 226, 150];

cqMove('cqWall', {
  path(a, H, B, E) { const u = cqTg(a, B[0]), r = cqBy(a, u, 60), s = cqBy(a, u, 41); return B[1] ? [[a.t0 + 0.26, H], [B[0].L - 0.3, r], [B[0].L + 0.2, r], [B[1].L - 0.2, cqBy(a, u, 46)], [B[1].L, s], [E + 0.6, s], [E + 1.6, H]] : [[a.t0 + 0.26, H], [B[0].L - 0.3, r], [E + 0.6, r], [E + 1.6, H]]; },
  drag(a, T, u) { const B = a.blows; if (cqTg(a, B[0]) !== u || !B[1] || T < B[0].L) return null; const d = View.dirOf(a.actor), k = cqWin(T, B[0].L, B[1].L, 0.28, 0.4); return k > 0 ? { x: u.x - d * 9 * k, up: T > B[1].L ? 8 * Math.sin(Math.min(1, (T - B[1].L) / 0.4) * Math.PI) : 0 } : null; },
  fx(X) {
    const [A, M] = X.a.blows, L = A.L, c = X.hit(A, 28), { a, dir } = X; for (let i = 0; i < 3; i++) X.say('st' + i, X.T0 + 0.5 + 0.36 * i, 'cqScrape', { n: i });
    if (X.due('rim', X.T0 + 0.45)) X.kind('cqRim', { at: T => { const s = cqPathAt(a, T); return { x: s.x + dir * 25, y: s.y }; }, d: -dir, t0: X.T0 + 0.45, T1: L - 0.34, life: L - X.T0 - 0.4 });
    X.say('op', L - 0.36, 'cqHinge'); X.silk('a', L - 0.16, L + 0.1, { w: 5, tail: 0.3 }); X.edge('a', L - 0.12, L + 0.03, { k0: 40, k1: 60 });
    if (c && X.live(A) && X.due('h0', L)) { X.play('cqCut', L, { n: 2 }); X.kind('cqNick', { x: c.x, y: c.y, r: 15, t0: L, life: 0.3 }); X.sparks(c, L, 9); X.shake(L, 2); X.light(c.x, c.y, 70, L); }
    if (!M || X.cut) return; const K = M.L, e = X.hit(M, 27); X.say('hb', L + 0.14, 'chHaul'); X.say('sw', K - 0.2, 'cqHeavy', { n: 0 });
    if (e && X.live(M) && X.due('h1', K)) { X.play('cqGong', K); X.kind('cqSun', { x: e.x - dir * 8, y: e.y, r: 34, t0: K, life: 0.5, tilt: 0.2 }); X.ring(e.x, e.fy, 44, K); X.sparks(e, K, 16); X.dust(X.at(K).x + dir * 10, X.gy, K, 5); X.shake(K, 4.4, 0.24); X.light(e.x, e.y, 110, K, 0.3, 0.5, SH_GOLD); }
  },
});

// ---- Spinning Plate
function spnPlan(a) {
  const R = cqReal(a), sig = R.map(b => cqTg(a, b).id).join() + a.blows.length; if (a.spn && a.spn.sig === sig) return a.spn;
  const B = R, cut = B.length < a.blows.length, d = View.dirOf(a.actor), H = { x: a.actor.x, y: a.actor.y }, t0 = a.t0 + 0.9, W = cut ? B : B.slice(0, -1), E = cut ? null : a.blows[a.blows.length - 1], K = [[t0, H.x + d * 30, H.y]];
  W.forEach((b, i) => { const u = cqTg(a, b), s = cqBy(a, u, 13, 2); if (i) { const p = K[K.length - 1]; K.push([(p[0] + b.L) / 2, (p[1] + s.x) / 2 - d * 26, (p[2] + s.y) / 2 + (i % 2 ? 9 : -9)]); } else K.push([lerp(t0, b.L, 0.55), lerp(K[0][1], s.x, 0.5), lerp(H.y, s.y, 0.5) + 14]); K.push([b.L, s.x, s.y]); });
  const e = K[K.length - 1], z = E ? cqBy(a, cqTg(a, E), 33, 1) : { x: e[1] - d * 26, y: e[2] }, t1 = E ? E.L - 0.1 : e[0] + 0.6; K.push([lerp(e[0], t1, 0.55), lerp(e[1], z.x, 0.5) - d * 16, lerp(e[2], z.y, 0.5) + 8], [t1 - 0.14, z.x, z.y]); return (a.spn = { sig, K, z, t0, t1, E, e: e[0] });
}
const spnEnd = a => cqReal(a)[cqReal(a).length - 1].L + 0.72;
// the plate at T: { x, y (its middle), ang, turn, gy }
function spnAt(a, T) {
  const P = spnPlan(a), d = View.dirOf(a.actor), E = P.E;
  if (T < P.t1) {
    const q = cqSpl(P.K, T), s = clamp((T - P.t0) / (P.t1 - P.t0), 0, 1), ph = 30 * (T - P.t0) - 2.6 * (T - P.t0) * (T - P.t0), w = 0.04 + 0.5 * Math.pow(s, 2.2), fl = clamp((T - P.t1 + 0.2) / 0.2, 0, 1), ang = -90 + 90 * w * Math.sin(ph * 0.55) * (1 - fl) - 86 * fl;
    return { x: q.x, y: q.y - 17 + 15 * fl, ang, turn: lerp(Math.cos(ph), 0.4, fl), gy: q.y };
  }
  const back = spnEnd(a);
  if (E && T < E.L) { const k = (T - P.t1) / 0.1, u = cqTg(a, E); return { x: lerp(P.z.x, u.x - d * 8, k), y: lerp(P.z.y - 2, u.y - 34, k), ang: lerp(-176, -270, k), turn: 0.6, gy: P.z.y, fly: true }; }
  const u = E ? cqTg(a, E) : null, from = E ? { x: u.x - d * 8, y: u.y - 34, ang: 90, turn: 0.6, end: -91 - 360 } : { x: P.z.x, y: P.z.y - 2, ang: -176, turn: 0.4, end: -91 }; return Object.assign(shBack(a, T, E ? E.L : Math.max(P.t1, back - 0.4), back, from, 50), { gy: P.z.y, fly: true });
}
cqMove('cqPlate', {
  path(a, H, B, E) { const b = a.blows[a.blows.length - 1]; if (B.length < a.blows.length) return cqStand(a, H); const s = cqBy(a, cqTg(a, b), 56); return [[B[B.length - 2] ? B[B.length - 2].L + 0.06 : a.t0 + 1, H], [E - 0.3, s], [E + 0.8, s], [E + 1.6, H]]; },
  body: (a, T) => ({ sh: T >= a.t0 + 0.9 && T < spnEnd(a) }),
  world(q, D, near) { const { a, T } = D; if (near || T < a.t0 + 0.9 || T >= spnEnd(a)) return; const P = spnAt(a, T); if (!P.fly) { q.globalAlpha = 0.45; q.fillStyle = '#0a0606'; for (let i = -1; i <= 1; i++) q.fillRect(Math.round(P.x - 11 + Math.abs(i) * 3), Math.round(P.gy + i), 22 - Math.abs(i) * 6, 1); q.globalAlpha = 1; } cqDoor(q, D.S, P.x, P.y, P.ang, P.turn, D.dir); },
  fx(X) {
    const { a, dir } = X, P = spnPlan(a), B = a.blows, W = P.E ? B.slice(0, -1) : X.B, at = T => { const q = spnAt(a, T); return { x: q.x, y: q.gy }; };
    X.say('set', X.T0 + 0.46, 'cqDoor'); if (X.due('setd', X.T0 + 0.46)) { X.dust(X.v.x + dir * 30, X.gy, X.T0 + 0.46, 3); X.shake(X.T0 + 0.46, 1.4, 0.12, true); } X.say('go', P.t0, 'cqCoin');
    if (X.due('rim', P.t0)) for (const d of [1, -1]) X.kind('cqRim', { at, d, t0: P.t0, T1: P.t1 - 0.16, life: P.t1 - P.t0 + 0.3, seed: 20 + d });
    for (let T = P.t0 + 0.15, i = 0; T < P.t1; T += lerp(0.17, 0.1, clamp((T - P.t0) / (P.t1 - P.t0), 0, 1)), i++) X.say('wob' + i, T, 'cqWobble', { n: i });
    W.forEach((b, i) => { const L = b.L, c = X.hit(b, 20); if (c && X.live(b) && X.due('h' + i, L)) { X.play('cqPing', L, { n: i }); X.kind('cqSun', { x: c.x - dir * 6, y: c.y, r: 19 + 2 * i, n: 12, t0: L, life: 0.38, tilt: i }); X.sparks(c, L, 11, -0.7); X.dust(c.x, c.fy, L, 5, dir); X.shake(L, 2 + 0.4 * i); X.light(c.x, c.y, 76, L, 0.22, 0.36, SH_GOLD); } });
    if (P.E && !X.cut) { const L = P.E.L, c = X.hit(P.E, 33), z = P.z; X.say('up', L - 0.5, 'cqHeave'); if (X.due('stp', P.t1)) { X.play('cqChop', P.t1, { n: 1 }); X.ring(z.x, z.y, 40, P.t1); X.rocks(z.x, z.y, 10, 100, P.t1, dir); X.crack(z.x - dir * 8, z.y + 1, 34, P.t1, { n: 3 }); X.shake(P.t1, 3.2, 0.2, true); } if (c && X.live(P.E) && X.due('he', L)) { X.play('cqGong', L, { n: 1 }); X.kind('cqSun', { x: c.x - dir * 4, y: c.y, r: 32, t0: L, life: 0.5, tilt: 0.1 }); X.sparks(c, L, 15, -1.4); X.shake(L, 4, 0.22); X.light(c.x, c.y, 105, L, 0.3, 0.5, SH_GOLD); } }
    X.say('tk', spnEnd(a), 'cqSlot');
  },
});

// ---- Under the Roof
cqMove('cqRoof', {
  path(a, H, B, E) { const u = cqTg(a, B[0]), r = cqBy(a, u, 14), s = cqBy(a, u, 60); return [[a.t0 + 0.3, H], [B[0].L - 0.16, r], [B[0].L + 0.18, r], [B[0].L + 0.5, s], [E + 0.6, s], [E + 1.5, H]]; },
  drag(a, T, u) {
    const [A, M] = a.blows; if (cqTg(a, A) !== u) return null; const d = View.dirOf(a.actor), L = A.L, cut = cqReal(a).length < 2, s = T - L; if (s < -0.05) return null;
    if (s < 0) return { up: 26 * (s + 0.05) / 0.05 }; const K = cut ? L + 0.8 : M.L; if (T < K) { const k = s / (K - L); return { x: u.x - d * 7 * k, up: cqArc(s, K - L, 26, cut ? 0 : 22, 84), roll: 300 * smooth(k), pose: 'hurt' }; }
    if (cut) return null; const e = (T - K) / 0.5; return e < 1 ? { x: u.x - d * 7 * (1 - e) + d * 30 * Math.sin(e * Math.PI), up: 22 * (1 - e) + 16 * Math.sin(e * Math.PI), roll: 300 + 420 * smooth(e), pose: 'hurt' } : null;
  },
  fx(X) {
    const [A, M] = X.a.blows, L = A.L, c = X.hit(A, 4), { dir } = X; X.say('up', X.T0 + 0.1, 'cqHinge'); X.say('run', X.T0 + 0.5, 'cqSwing');
    X.say('w', L - 0.1, 'cqHeavy', { n: 0 }); if (c && X.due('h0', L)) { if (X.live(A)) X.play('cqGong', L, { n: 2 }); X.kind('cqLift', { x: c.x, y: c.fy, t0: L, life: 0.5, w: 34, h: 96 }); X.kind('cqSun', { x: c.x, y: c.fy - 70, r: 26, ky: 0.36, t0: L, life: 0.42, tilt: 0 }); X.ring(X.v.x, c.fy, 50, L); X.rocks(X.v.x, c.fy, 9, 95, L); X.shake(L, 3.8, 0.22, true); X.light(c.x, c.fy - 60, 100, L, 0.28, 0.42, SH_GOLD); }
    if (X.cut || !M) return; const K = M.L, e = X.hit(M, 24); X.say('sw', K - 0.16, 'cqHeavy', { n: 2 }); X.edge('b', K - 0.13, K + 0.14, { k0: 6, k1: 46 }); X.silk('b', K - 0.14, K + 0.2, { w: 6 });
    if (e && X.live(M) && X.due('h1', K)) { X.play('cqCrack', K); X.star({ x: e.x - dir * 4, y: e.y }, K, 14); X.kind('cqBar', { x: e.x, y: e.y, h: 22, sl: 6, t0: K, life: 0.3 }); X.sparks(e, K, 13, -0.9); X.shake(K, 3.6, 0.2); X.light(e.x, e.y, 90, K); } if (X.due('ld', K + 0.5)) { const u = X.tg(M); X.dust(u.x, u.y, K + 0.5, 5); X.play('cqSit', K + 0.5); }
  },
  cam(a, t, go) { const B = cqReal(a), u = cqTg(a, B[0]), d = View.dirOf(a.actor); go(cqWin(t, B[0].L - 0.1, (B[1] ? B[1].L : B[0].L + 0.8) - 0.1, 0.3, 0.4), u.x - d * 34, u.y - 78, 1.22); },
});

// ---- Downhill
const SH_UP = { t0: 0.34, t1: 1.8, sc: 0.36 };
function shRun(a) {
  const B = cqReal(a), sig = B.map(b => (b.tgt ? b.tgt.id : 0) + b.L.toFixed(2)).join(); if (a.shR && a.shR.sig === sig) return a.shR; const d = View.dirOf(a.actor), H = { x: a.actor.x, y: a.actor.y }, F = { x: H.x - d * 62, y: H.y - 92 }, W = B.filter(b => b.def.cq === 'ride'), G = a.blows.find(b => b.def.cq === 'gong'), full = B.includes(G), S = a.blows.find(b => b.def.cq === 'sun'), K = [[a.t0 + 2.6, F.x, F.y], [a.t0 + 3.0, F.x + d * 26, F.y + 20], [W[0].L - 0.28, lerp(F.x, cqTg(a, W[0]).x, 0.6), H.y - 22]];
  W.forEach((b, i) => { const u = cqTg(a, b), s = i % 2 ? -1 : 1; K.push([b.L, u.x - d * 21, u.y + 7 * s]); if (W[i + 1]) { const n = cqTg(a, W[i + 1]); K.push([b.L + 0.28, (u.x + n.x) / 2 + (s > 0 ? -d : d) * 40, (u.y + n.y) / 2 + 12 * s]); } });
  const e = W[W.length - 1]; let J = null, Z = null;
  if (full) { const z = cqTg(a, G), l = cqTg(a, e); J = { x: z.x - d * 104, y: z.y + 5 }; K.push([e.L + 0.22, l.x - d * 52, l.y - 15], [G.L - 0.56, J.x - d * 26, J.y - 8], [G.L - 0.4, J.x, J.y]); Z = { x: z.x - d * 40, y: z.y }; } else { const l = cqTg(a, e); K.push([e.L + 0.3, l.x - d * 64, l.y + 8]); J = { x: l.x - d * 64, y: l.y + 8 }; }
  return (a.shR = { sig, K, F, H, J, Z, G: full ? G : null, S: full && B.includes(S) ? S : null, S0: S, W, e, t0: a.t0 + 2.6, tj: full ? G.L - 0.4 : e.L + 0.3, d });
}
const shLast = a => { const B = cqReal(a); return B[B.length - 1].L; };
function shPos(a, T) {
  const R = shRun(a), s = T - a.t0, H = R.H; if (s < SH_UP.t1) { const k = smooth(clamp((s - SH_UP.t0) / (SH_UP.t1 - SH_UP.t0), 0, 1)); return { x: lerp(H.x, R.F.x, k), y: lerp(H.y, R.F.y, k) }; }
  if (T < R.t0) return R.F; if (T < R.tj) return cqSpl(R.K, T); const E = shLast(a), A = R.Z || R.J, k = smooth(clamp((T - E - 1.75) / 0.85, 0, 1));
  if (R.G && T < R.S0.L) { const j = clamp((T - R.tj) / (R.S0.L - R.tj), 0, 1); return { x: lerp(R.J.x, R.Z.x, j), y: lerp(R.J.y, R.Z.y, j) }; }
  return { x: lerp(A.x, H.x, k), y: lerp(A.y, H.y, k) };
}
const shScale = (a, T) => { const s = T - a.t0, R = shRun(a); return s < SH_UP.t1 ? lerp(1, SH_UP.sc, smooth(clamp((s - SH_UP.t0) / (SH_UP.t1 - SH_UP.t0), 0, 1))) : T < R.t0 ? SH_UP.sc : lerp(SH_UP.sc, 1, Math.pow(clamp((T - R.t0) / (R.W[0].L - 0.12 - R.t0), 0, 1), 1.8)); };
// which way he is going (he faces it)
const shWay = (a, T) => { const R = shRun(a); if (T < R.t0 || T >= R.tj - 0.05) return 1; const A = cqSpl(R.K, T - 0.07), B = cqSpl(R.K, T + 0.07); return (B.x - A.x) * R.d < -4 ? -1 : 1; };
cqMove('cqHill', {
  path(a, H) { const P = [], E = shLast(a); for (let T = a.t0; T < E + 2.7; T += 0.02) P.push([T, shPos(a, T)]); return P; },
  sc: shScale, flip: (a, T) => (T - a.t0 > 0.3 && T - a.t0 < 1.98) || shWay(a, T) < 0,
  air(a, T) {
    const R = shRun(a), L = R.S0.L; if (T >= R.t0 - 0.1 && T < R.tj) return { up: 4 * shScale(a, T), roll: 10 * Math.sin(T * 7) * clamp((T - R.t0) / 0.4, 0, 1), piv: 4 };
    if (!R.G || T < R.tj || T >= L) return null; const k = (T - R.tj) / (L - R.tj); return { up: 4 * 104 * k * (1 - k), roll: -14 * Math.sin(k * Math.PI) };
  },
  body(a, T) { const s = T - a.t0, R = shRun(a); return { sh: s >= 2.2 && T < shLast(a) + 1.74, still: T >= a.t0 + 2.3 && T < R.tj }; },
  world(q, D, near) {
    const { a, T, S } = D, s = T - a.t0, R = shRun(a), back = shLast(a) + 1.74; if (s < 2.2 || T >= back || near) return;
    if (T < R.tj) { const p = shPos(a, T), k = shScale(a, T), A = cqSpl(R.K, T - 0.05), B = cqSpl(R.K, T + 0.05), sl = clamp((B.y - A.y) * 1.6, -14, 14), f = clamp((s - 2.2) / 0.2, 0, 1); cqDoor(q, S, p.x + R.d * 3 * k, p.y - 2 * k, -180 + 6 * Math.sin(T * 9) + sl * shWay(a, T), 0.42 * f + 0.2, D.dir * shWay(a, T), k); return; }
    const G = R.G, u = G && cqTg(a, G);
    if (G && T < G.L) { const k = (T - R.tj) / (G.L - R.tj), z = { x: u.x - R.d * 12, y: u.y }; cqDoor(q, S, lerp(R.J.x, z.x, k * k), lerp(R.J.y, z.y, k) - 3 - 14 * k * k, -180 + 34 * k * k, 0.45, D.dir); return; }
    const h = G ? { x: u.x - R.d * 12, y: u.y - 18 } : { x: R.J.x, y: R.J.y - 3 }, L = G ? { x: R.Z.x - R.d * 30, y: R.Z.y - 3 } : h, t1 = G ? G.L + 0.62 : R.tj;
    if (G && T < t1) { const k = (T - G.L) / (t1 - G.L); cqDoor(q, S, lerp(h.x, L.x, k), lerp(h.y, L.y, k) - 4 * 42 * k * (1 - k), -146 - 398 * k, 0.5, D.dir); return; }
    const k0 = back - 0.36; if (T < k0) { cqDoor(q, S, L.x, L.y, -184, 0.45, D.dir); return; } const p = shBack(a, T, k0, back, { x: L.x, y: L.y, ang: -184, turn: 0.45, end: -451 }, 30); cqDoor(q, S, p.x, p.y, p.ang, p.turn, D.dir);
  },
  fx(X) {
    const { a, dir, T0 } = X, R = shRun(a), sl = T => { const p = shPos(a, T), w = shWay(a, T), k = shScale(a, T); return { x: p.x - dir * w * 14 * k, y: p.y, d: -dir * w, k }; };
    for (let i = 0; i < 4; i++) X.say('ft' + i, T0 + 0.55 + 0.32 * i, 'cqStep', { n: i }); X.say('dp', T0 + 2.2, 'cqDoor'); if (X.due('dpd', T0 + 2.2)) X.dust(R.F.x, R.F.y, T0 + 2.2, 2);
    X.say('on', T0 + 2.42, 'cqStep'); X.say('ride', R.t0, 'cqRide'); if (X.due('spr', R.t0)) { X.kind('cqSpray', { at: sl, t0: R.t0, T1: R.tj, life: R.tj - R.t0 + 0.7 }); X.kind('cqRim', { at: T => { const p = cqWhere(a, T).at(CQ_SLOT[3].L + 8); return { x: p.x, y: Math.min(p.y, shPos(a, T).y + 2) }; }, d: -dir, t0: R.t0 + 0.4, T1: R.tj, life: R.tj - R.t0 }); }
    if (X.due('wake', R.t0 + 0.5)) X.kind('cqSilk', { at: T => cqWhere(a, T).at(40), t0: R.t0 + 0.5, T1: R.tj + 0.1, w: 8, tail: 0.6, fall: 10, life: R.tj - R.t0 + 1 });
    R.W.forEach((b, i) => { const L = b.L, c = X.hit(b, 26); X.say('w' + i, L - 0.18, 'cqHeavy', { n: i }); X.edge('e' + i, L - 0.12, L + 0.05, { k0: 24, k1: 60 }); if (c && X.live(b) && X.due('h' + i, L)) { X.play('cqGong', L, { n: 3 - i }); X.kind('cqSun', { x: c.x, y: c.y, r: 24 + 3 * i, n: 14, t0: L, life: 0.42, tilt: 0.3 * i }); X.sparks(c, L, 12, -0.5); X.dust(c.x, c.fy, L, 8, dir); X.shake(L, 3 + 0.6 * i, 0.2); X.light(c.x, c.y, 90, L, 0.25, 0.4, SH_GOLD); } });
    if (!R.G) return; const G = R.G, g = X.hit(G, 24); X.say('jp', R.tj, 'cqHeave'); if (X.due('jpd', R.tj)) { X.dust(R.J.x, R.J.y, R.tj, 8); X.ring(R.J.x, R.J.y, 44, R.tj); X.shake(R.tj, 2.4, 0.14, true); const z = X.tg(G); X.kind('cqSpray', { at: T => { const k = clamp((T - R.tj) / (G.L - R.tj), 0, 1); return { x: lerp(R.J.x, z.x - dir * 16, k * k), y: lerp(R.J.y, z.y, k), d: -dir, k: 1 }; }, t0: R.tj, T1: G.L, life: 1.1, seed: 9 }); }
    if (g && X.live(G) && X.due('hg', G.L)) { X.play('cqGong', G.L, { n: 0 }); X.kind('cqSun', { x: g.x - dir * 6, y: g.y, r: 38, t0: G.L, life: 0.5, tilt: 0.1 }); X.sparks(g, G.L, 18, -0.8); X.shake(G.L, 5, 0.26); X.light(g.x, g.y, 120, G.L, 0.3, 0.5, SH_GOLD); } X.say('lie', G.L + 0.62, 'cqDoor');
    const S = R.S; if (!S) return; const L = S.L, c = X.hit(S, 22); X.say('fl', L - 0.5, 'cqFall', { n: 1 }); X.edge('sp', L - 0.14, L + 0.02, { k0: 10, k1: 60 });
    if (X.due('up', R.tj)) X.kind('cqSilkB', { at: T => cqWhere(a, T).at(36), t0: R.tj, T1: L, w: 10, tail: 1.1, fall: 60, life: 2.4 });
    if (c && X.due('hs', L)) { const z = X.tg(S), x = z.x - dir * 4, y = z.y; X.play('cqSunrise', L); X.kind('cqSunUp', { x, y, t0: L, life: 1.25 }); X.ring(x, y, 110, L); X.ring(x, y, 64, L + 0.06); X.rocks(x, y, 22, 150, L); X.sparks({ x, y: y - 14 }, L, 26, -1.2); X.shake(L, 8, 0.46, true); X.light(x, y - 24, 190, L, 0.5, 0.62, [255, 222, 140]); }
  },
  cam(a, t, go) {
    const R = shRun(a), s = t - a.t0, T = cqClock(a, t), p = shPos(a, T), d = R.d, L = shLast(a); go(cqWin(s, 0.5, 3.0, 1.1, 0.4), R.F.x + d * 16, R.F.y + 6, 1.7); go(cqWin(t, R.t0 + 0.3, R.tj + 0.06, 0.45, 0.3), lerp(p.x, R.W.reduce((m, b) => m + cqTg(a, b).x, 0) / R.W.length, 0.45), 246, 1.26);
    if (R.S) { const up = (CQ_MV.cqHill.air(a, T) || { up: 0 }).up; go(cqWin(t, R.tj + 0.06, L - 0.06, 0.3, 0.1), lerp(p.x, R.Z.x, 0.4) + d * 20, R.Z.y - 46 - up * 0.45, 1.24); go(cqWin(t, L - 0.08, L + 0.8, 0.08, 0.8), R.Z.x + d * 30, R.Z.y - 44, 1.36); }
  },
  dark(a, t) { return 0.2 * cqWin(t, a.t0 + 0.6, shLast(a) + 0.5, 1.2, 0.6); },
  slow(a, t) { const R = shRun(a); return R.S ? 1 - 0.45 * cqWin(t, R.S.L - 0.5, R.S.L - 0.2, 0.1, 0.1) : 1; },
});

// ---------------------------------------------------------------- its words, its sounds
cqWord('cqShield', 'Shield and Spear', 'He faces one fighter. Their hits on him do half damage, and he attacks them next.',
  "The Collector turns his shield to one fighter at a time, and that fighter gets this icon by their name. While he faces them, their attacks do half damage to him, and they are the one he attacks next. He turns to someone else after each of his turns. Attack him with the others.",
  { pal: { a: '#ffffff', b: '#e4b468', c: '#a06c30', d: '#a4504a', e: '#ffe880' }, rows: ['.bbbbb.', 'bdddddb', 'bdeaedb', 'bdaeadb', 'bdeaedb', '.bdddb.', '..bcb..'] });
Object.assign(SOUNDS, {
  cqScrape(S, t, o = {}) { const n = (o && o.n) || 0; S.scrape(t, { dur: 0.22, f0: 220 + 20 * n, f1: 340, q: 4, gain: 0.12, flutter: 40, peak: 0.5 }); S.thump(t + 0.14, { f0: 96, f1: 44, dur: 0.14, gain: 0.26 }); },
  cqHinge(S, t) { S.scrape(t, { dur: 0.2, f0: 380, f1: 620, q: 7, gain: 0.1, flutter: 26, peak: 0.6 }); cqClink(S, t + 0.14, 480, 0.06); },
  cqGong(S, t, o = {}) { const n = (o && o.n) || 0, k = 1 + 0.16 * n; S.thump(t, { f0: 150, f1: 42, dur: 0.3, gain: 0.6 }); S.burst(t, { dur: 0.04, f: 1300, q: 1.2, gain: 0.36 }); for (const [f, g, d] of [[196, 0.2, 1.1], [311, 0.15, 0.9], [523, 0.1, 0.7], [741, 0.06, 0.5], [1174, 0.04, 0.35]]) S.tone(t, d, { type: 'triangle', f0: f * k, f1: f * k * 0.985, gain: g, attack: 0.001 }); },
  cqCoin(S, t) { S.swish(t, { dur: 0.3, f0: 500, fp: 1900, f1: 700, q: 1.2, gain: 0.2, peak: 0.4, pan: 0 }); cqClink(S, t, 880, 0.1); S.scrape(t, { dur: 0.5, f0: 900, f1: 500, q: 5, gain: 0.08, flutter: 60, peak: 0.2 }); },
  cqWobble(S, t, o = {}) { const n = Math.min(22, (o && o.n) || 0); S.burst(t, { dur: 0.035, f: 900 - 26 * n, q: 3, gain: 0.07 + 0.008 * n }); S.tone(t, 0.12, { type: 'triangle', f0: 620 - 15 * n, f1: 600 - 15 * n, gain: 0.03 + 0.004 * n, attack: 0.001 }); if (n > 10) S.thump(t, { f0: 110, f1: 60, dur: 0.07, gain: 0.02 * (n - 8) }); },
  cqPing(S, t, o = {}) { const n = (o && o.n) || 0; S.thump(t, { f0: 180, f1: 60, dur: 0.16, gain: 0.4 }); S.burst(t, { dur: 0.03, f: 2600, q: 1.6, gain: 0.28 }); for (const [f, g] of [[784, 0.12], [1245, 0.08], [1975, 0.04]]) S.tone(t, 0.5, { type: 'triangle', f0: f * (1 - 0.08 * n), f1: f * (1 - 0.08 * n) * 0.985, gain: g, attack: 0.001 }); },
  cqRide(S, t) { S.scrape(t, { dur: 2.9, f0: 130, f1: 380, q: 1.6, gain: 0.3, flutter: 34, peak: 0.55 }); S.swish(t, { dur: 2.8, f0: 200, fp: 1100, f1: 500, q: 0.7, gain: 0.2, peak: 0.6, pan: 0.2 }); S.burst(t + 0.2, { dur: 2.4, f: 420, f1: 700, type: 'lowpass', gain: 0.1 }); },
  cqSunrise(S, t) { S.thump(t, { f0: 160, f1: 24, dur: 0.9, gain: 0.95 }); S.burst(t, { dur: 0.3, f: 1600, f1: 120, type: 'lowpass', gain: 0.6 }); for (const [f, g, d] of [[98, 0.22, 1.8], [147, 0.18, 1.6], [196, 0.16, 1.5], [294, 0.13, 1.3], [392, 0.1, 1.1], [587, 0.07, 0.9]]) S.tone(t, d, { type: 'triangle', f0: f, f1: f * 0.99, gain: g, attack: 0.002 }); for (let i = 0; i < 12; i++) S.burst(t + 0.2 + 0.07 * i + Math.random() * 0.04, { dur: 0.03, f: 600 + 800 * Math.random(), q: 4, gain: 0.1 * (1 - i / 14) }); },
});
