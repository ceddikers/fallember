'use strict';
// THE COLLECTOR WITH THE IRON STAFF (plan 45, 3.6; step 23): poses, how its moves look, effects, sounds, words. Their timings and
// the rule: collector2-moves.js. The tools: collector-kit.js.
// He hardly uses his strength. Its effect is one clean thin ring, as if a bell had been touched (cqChime), and white glints.
{
  const S = { w: 7, wh: 0, gf: 1, fk: 15, gp: 14, ws: 1, adv: 1 }, A = (n, o) => cqPoseAdd(n, Object.assign({}, S, o));
  A('stTake', { ff: 10, fb: -9, drop: 2, lean: 1, tip: 4, rHx: 8, rHy: -35, wa: -74, gp: 22, fk: 12, face: 4 });
  A('stRun', { ff: 16, fb: -13, drop: 5, lean: 8, tip: 3, rHx: 2, rHy: -37, wa: -152, gp: 20, gf: 0, lHx: 16, lHy: -30, face: 4, cfl: 0.4 });
  // ---- Long and Short
  A('stWind', { ff: 17, fb: -15, drop: 8, lean: -4, tip: 2, rHx: -9, rHy: -40, wa: -38, gp: 12, fk: 17, face: 4, tw: -0.5 });
  A('stRib', { ff: 23, fb: -15, drop: 9, lean: 11, tip: 4, rHx: 13, rHy: -37, wa: 8, gp: 9, fk: 12, face: 1, tw: 0.9, cfl: 0.6 });
  A('stSho', { ff: 24, fb: -14, drop: 7, lean: 13, tip: 0, rHx: 15, rHy: -47, wa: 166, gp: 36, fk: -15, face: 1, tw: 0.6, sho: 2 });
  A('stRest', { ff: 14, fb: -12, drop: 3, lean: 0, tip: 4, rHx: 10, rHy: -38, wa: 94, gp: 28, fk: -8, face: 0, tw: 0.1 });
  A('stSlide', { ff: 17, fb: -16, drop: 10, lean: -6, tip: 4, rHx: -11, rHy: -39, wa: 4, gp: 3, fk: 22, face: 4, tw: -0.7 });
  A('stLong', { ff: 29, fb: -17, drop: 13, lean: 17, tip: 2, rHx: 24, rHy: -41, wa: -2, gp: 2, gf: 0, lHx: -6, lHy: -44, face: 1, tw: 1, cfl: 1 });
  A('stLongF', { ff: 27, fb: -16, drop: 10, lean: 11, tip: 2, rHx: 20, rHy: -44, wa: -12, gp: 4, gf: 0, lHx: -2, lHy: -40, face: 0, tw: 0.9, cfl: 0.5 });
  // ---- Top of the Post
  A('stSet', { ff: 13, fb: -11, drop: 8, lean: 8, tip: 12, rHx: 18, rHy: -42, wa: -88, gp: 36, gf: 1, fk: 8, face: 4 });
  const T = { w: 7, wh: 0, gf: 0, adv: 1, fb: 0, fby: 0 }, B = (n, o) => cqPoseAdd(n, Object.assign({}, T, o));
  B('stHop', { fb: -6, fby: 12, ff: 10, ffy: 18, drop: 2, lean: 10, tip: 8, rHx: 14, rHy: -20, lHx: 18, lHy: -22, face: 1, cfl: 0.9 });
  B('stTop', { ff: 7, ffy: 13, drop: 2, lean: 0, tip: 2, rHx: -21, rHy: -47, lHx: 25, lHy: -50, rgr: 1, lfg: 1, face: 4 });
  B('stTip', { ff: 5, ffy: 19, drop: 4, lean: -9, tip: 2, rHx: -18, rHy: -56, lHx: 22, lHy: -58, rgr: 1, lfg: 1, face: 4, sho: 2 });
  B('stKick', { ff: 31, ffy: 13, drop: 2, lean: -15, tip: -2, rHx: -22, rHy: -42, lHx: 14, lHy: -58, rgr: 1, lfg: 1, face: 1, cfl: 0.6, tw: 0.4 });
  B('stKick2', { ff: 31, ffy: 13, drop: 2, lean: -15, tip: -2, rHx: -16, rHy: -58, lHx: 20, lHy: -38, rgr: 1, lfg: 1, face: 5, cfl: 0.6, tw: 0.4 });
  B('stDown', { ff: 12, fb: -10, ffy: 8, fby: 10, drop: 2, lean: 4, tip: 10, rHx: -14, rHy: -54, lHx: 24, lHy: -52, rgr: 1, lfg: 1, face: 4, cfl: 0.9 });
  // ---- Leave It Standing
  A('stStand', { ff: 11, fb: -9, drop: 1, lean: 0, tip: 4, rHx: 19, rHy: -38, wa: -89, gp: 32, gf: 0, lHx: 14, lHy: -27, face: 0 });
  A('stStroll', { w: 0, ff: 13, fb: -11, drop: 1, lean: -3, tip: -5, rHx: -12, rHy: -25, gf: 0, lHx: 8, lHy: -24, face: 5 });
  A('stSlap0', { w: 0, ff: 17, fb: -13, drop: 4, lean: -4, tip: 0, rHx: -20, rHy: -50, gf: 0, lHx: 16, lHy: -34, rgr: 1, fgr: 1, face: 4, tw: -0.8 });
  A('stSlap', { w: 0, ff: 21, fb: -14, drop: 5, lean: 9, tip: 2, rHx: 24, rHy: -44, gf: 0, lHx: -6, lHy: -34, rgr: 1, fgr: 1, face: 1, tw: 1 });
  A('stSlapF', { w: 0, ff: 20, fb: -13, drop: 4, lean: 5, tip: -2, rHx: 19, rHy: -56, gf: 0, lHx: -4, lHy: -32, rgr: 1, fgr: 1, face: 5, tw: 0.9 });
  A('stReach', { ff: 18, fb: -14, drop: 4, lean: -5, tip: -2, rHx: -22, rHy: -40, wa: -58, gp: 40, gf: 0, lHx: 17, lHy: -36, rgr: 1, face: 5, tw: -0.9 });
  A('stGrab', { ff: 18, fb: -16, drop: 9, lean: -8, tip: 0, rHx: -15, rHy: -54, wa: 46, gp: 42, gf: 0, lHx: 19, lHy: -38, face: 1, tw: -0.8, sho: 3 });
  A('stRound', { ff: 25, fb: -17, drop: 11, lean: 14, tip: 8, rHx: 9, rHy: -44, wa: 190, gp: 43, gf: 1, fk: -7, face: 1, tw: 1, cfl: 1 });
  A('stRoundF', { ff: 24, fb: -16, drop: 10, lean: 11, tip: 6, rHx: 8, rHy: -34, wa: 222, gp: 42, gf: 1, fk: -7, face: 0, tw: 0.9, cfl: 0.6 });
  // ---- Three Pieces
  A('stHold', { ff: 14, fb: -13, drop: 4, lean: 1, tip: 10, rHx: -9, rHy: -42, wa: 3, gp: 5, fk: 30, face: 4 });
  A('stTwist', { ff: 16, fb: -14, drop: 7, lean: 4, tip: 12, rHx: -8, rHy: -40, wa: 5, gp: 5, fk: 29, face: 1, sho: 4, tw: 0.3 });
  const P = { s3: 1, gf: 0, gp: 5 };
  A('stDrop', Object.assign({}, P, { ff: 15, fb: -13, drop: 4, lean: 0, tip: 10, rHx: 10, rHy: -46, wa: 18, wb: 62, wc: 12, lHx: 15, lHy: -27, face: 5 }));
  A('st3A', Object.assign({}, P, { ff: 17, fb: -15, drop: 7, lean: -8, tip: 2, rHx: -6, rHy: -60, wa: -126, wb: -40, wc: -38, lHx: 20, lHy: -42, face: 4, tw: -0.8, sho: 3 }));
  A('st3Ak', Object.assign({}, P, { ff: 24, fb: -16, drop: 9, lean: 13, tip: 6, rHx: 17, rHy: -47, wa: -24, wb: 24, wc: 34, lHx: -6, lHy: -36, face: 1, tw: 1, cfl: 0.8 }));
  A('st3B', Object.assign({}, P, { ff: 18, fb: -15, drop: 9, lean: -5, tip: 4, rHx: -14, rHy: -35, wa: 138, wb: 34, wc: 30, lHx: 19, lHy: -40, face: 4, tw: -0.8 }));
  A('st3Bk', Object.assign({}, P, { ff: 24, fb: -16, drop: 10, lean: 12, tip: 2, rHx: 18, rHy: -38, wa: 12, wb: -26, wc: -36, lHx: -5, lHy: -34, face: 1, tw: 1, cfl: 0.8 }));
  A('st3W', Object.assign({}, P, { ff: 15, fb: -13, drop: 5, lean: -2, tip: 4, rHx: 2, rHy: -56, wa: -64, wb: 14, wc: 10, lHx: 18, lHy: -34, face: 4, sho: 2 }));
  A('stAim', { ff: 24, fb: -19, drop: 14, lean: -6, tip: 6, rHx: -15, rHy: -39, wa: 1, gp: 4, fk: 26, face: 4, tw: -0.9, sho: 2 });
  A('stDrive', { ff: 33, fb: -20, drop: 16, lean: 18, tip: 2, rHx: 25, rHy: -38, wa: 0, gp: 2, gf: 0, lHx: -9, lHy: -46, face: 1, tw: 1, cfl: 1, sho: 2 });
  A('stDriveF', { ff: 32, fb: -19, drop: 15, lean: 17, tip: 4, rHx: 24, rHy: -38, wa: 0, gp: 2, gf: 0, lHx: -8, lHy: -42, face: 4, tw: 1, cfl: 0.4 });
}

// ---------------------------------------------------------------- effects
const CQ_WH = ['#ffffff', '#e4ecf8', '#b4bccc', '#7c8496'];
// one thin clean ring, open in a few places, and a glint where it was struck; e.flat: how far over it lies (1 facing us)
FX_KINDS.cqChime = (q, e, u, dt) => {
  for (let k = 0; k < (e.n || 1); k++) { const s = dt - 0.07 * k; if (s < 0) continue; const r = e.r * (0.25 + 0.75 * easeOut(clamp(s / (e.life * 0.8), 0, 1))) * (1 - 0.22 * k), die = clamp(s / e.life, 0, 1), th = die < 0.35 ? 1.6 : 0.8; for (let a = 0; a < TAU; a += 0.7 / r) { const gap = Math.sin(a * 3 + e.seed + k) + 0.5 * Math.sin(a * 7 + e.seed * 2); if (gap < -1.5 + 2.6 * die) continue; for (let m = 0; m < th; m += 0.8) chPut(q, e.x + Math.cos(a) * (r - m) * (e.flat || 1), e.y + Math.sin(a) * (r - m), CQ_WH[die < 0.3 ? 0 : die < 0.65 ? 1 : 2]); } }
  if (dt < 0.2) { const l = (e.gl || 15) * (1 - dt / 0.2); for (let i = -l; i <= l; i++) { const w = Math.abs(i) < l * 0.3 ? 1 : 0; for (let m = -w; m <= w; m++) { chPut(q, e.x + i, e.y + m, '#ffffff'); chPut(q, e.x + m, e.y + i * 0.8, '#ffffff'); } } }
};
// a light running along the staff, end to end
FX_KINDS.cqGleam = (q, e, u) => { const [A, B] = e.ends(), k = u * 1.2 - 0.1; for (let i = 0; i < 40; i++) { const f = k - i * 0.006 * (1 + i * 0.1); if (f < 0 || f > 1) continue; const w = i < 8 ? 2 : 1; for (let m = -w; m <= w; m++) chPut(q, lerp(A.x, B.x, f), lerp(A.y, B.y, f) + m, i < 12 ? '#ffffff' : CQ_WH[1]); } };
// the last of Three Pieces: the air driven out ahead of the end of it in one straight lane. Rings stand across the way it went,
// one after another, each wider than the last, and streaks run on through them
FX_KINDS.cqDrive = (q, e, u, dt) => {
  for (let i = 4; i >= 0; i--) { const s = dt - i * 0.045; if (s < 0) continue; const f = i / 4, k = clamp(s / (e.life * (0.5 + 0.3 * f)), 0, 1); if (k >= 1) continue; const x = e.x + e.dir * (e.len * f + 16 * k), R = (12 + e.r * Math.pow(f, 0.7)) * (0.5 + 0.5 * easeOut(Math.min(1, s / 0.14))) * (1 + 0.14 * k), y = lerp(e.y, e.y1, f); for (let a = 0; a < TAU; a += 0.7 / R) { if (Math.sin(a * 4 + i * 1.7) + 0.6 * Math.sin(a * 9 + i) < -1.6 + 3 * k) continue; const nr = Math.cos(a) * e.dir > 0 ? 0 : 1; for (let m = 0; m < (nr ? 1.4 : 3.6) * (1 - k); m++) chPut(q, x + Math.cos(a) * (R - m) * 0.3, y + Math.sin(a) * (R - m), CQ_WH[Math.min(3, nr + (k < 0.3 ? 0 : k < 0.65 ? 1 : 2))]); } }
  const go = easeOut(clamp(dt / 0.16, 0, 1)), die = clamp((dt - 0.1) / 0.4, 0, 1); if (die < 1) for (let i = 0; i < e.len * 1.2 * go; i++) { const f = i / (e.len * 1.2); if (f < die * 0.9) continue; const w = 5 * Math.sin(Math.min(1, f + 0.12) * Math.PI) * (1 - die); for (let m = -w; m <= w; m++) chPut(q, e.x + e.dir * i, lerp(e.y, e.y1, f) + m, Math.abs(m) < w * 0.6 ? '#ffffff' : CQ_WH[1]); }
  for (let i = 0; i < 34; i++) { const z = j => hash2(i, j, e.seed), s = clamp((dt - 0.16 * z(1)) / 0.5, 0, 1); if (s <= 0 || s >= 1) continue; const L = (20 + 46 * z(2)) * Math.sin(s * Math.PI), x = e.x + e.dir * (e.len * 1.5 * easeOut(s) * (0.4 + 0.7 * z(3)) + 10), y = lerp(e.y, e.y1, s) + (z(4) - 0.5) * e.r * 1.9 * (0.25 + 0.75 * s); for (let j = 0; j < L; j++) chPut(q, x - e.dir * j, y, CQ_WH[j < L * 0.3 ? 0 : j < L * 0.7 ? 1 : 2]); }
};
// the staff itself from A to B, at any length (leaning away from us it is shorter)
function stBar(q, A, B) { const L = Math.hypot(B.x - A.x, B.y - A.y) || 1, nx = -(B.y - A.y) / L, ny = (B.x - A.x) / L, I = CQ_R.iron, Z = CQ_R.bronze; for (let i = 0; i <= L; i += 0.6) { const f = i / L, cap = i < 5 || i > L - 5, C = cap ? Z : I, w = cap ? 2.4 : 2; for (let m = -w; m <= w; m += 0.6) { const n = m / w, up = nx + ny * -1 < 0 ? n : -n; chPut(q, lerp(A.x, B.x, f) + nx * m, lerp(A.y, B.y, f) + ny * m, Math.abs(n) > 0.8 ? C[0] : C[up > 0.3 ? 3 : up > -0.3 ? 2 : 1]); } } }
// the far end of it in three pieces
const stEnd = (a, T) => { const W = cqWhere(a, T); if (!(W.p.s3 > 0.5)) return W.at(CQ_SLOT[7].L); return W.out(cqPieces(W.G, W.p)[2][1]); };
const stNear = (a, T) => cqWhere(a, T).at(CQ_SLOT[7].b);
function stHit(X, b, i, big, up = 30, n = 1) { const L = b.L, c = X.hit(b, up); if (!c || !X.live(b) || !X.due('h' + i, L)) return; X.play('cqStaffS', L, { n: i, big }); X.kind('cqChime', { x: c.x, y: c.y, r: big ? 38 : 22, n: big ? 2 : n, gl: big ? 22 : 14, t0: L, life: big ? 0.6 : 0.42 }); X.sparks(c, L, big ? 12 : 6, -0.3); if (big) X.dust(c.x, c.fy, L, 5, X.dir); X.shake(L, big ? 3.6 : 1.8, big ? 0.18 : 0.1); X.light(c.x, c.y, big ? 100 : 60, L, 0.22, 0.4, [232, 240, 255]); return c; }

// ---------------------------------------------------------------- the moves
cqMove('cqEnds', {
  path(a, H, B, E) { const u = cqTg(a, B[0]), s = cqBy(a, u, 50), n = cqBy(a, u, 41), f = cqBy(a, u, 62), P = [[a.t0 + 0.14, H], [B[0].L - 0.12, s]]; if (B[1]) P.push([B[0].L + 0.06, s], [B[1].L - 0.02, n]); if (B[2]) P.push([B[1].L + 0.14, n], [B[2].L - 0.24, f]); const e = P[P.length - 1][1]; return P.concat([[E + 0.5, e], [E + 1.35, H]]); },
  fx(X) { const { a, B } = X; B.forEach((b, i) => { const L = b.L; X.say('w' + i, L - 0.12, i === 2 ? 'cqHeavy' : 'cqSwing', { n: 3 }); if (i === 1) { if (X.due('nr', L - 0.12)) X.kind('pgTrail', { at: T => { const W = cqWhere(a, T); return [W.at(24), W.at(6), W.out(W.G.H)]; }, t0: L - 0.12, T1: L + 0.02, tail: 0.14, life: 0.36, tones: CQ_WH, slow: 3 }); } else X.edge('e' + i, L - 0.12, L + 0.02, { k0: 42, k1: 62, tones: CQ_WH }); stHit(X, b, i, i === 2, [26, 42, 34][i]); }); X.silk('a', X.T0 + 0.9, B[0].L + 0.1, { w: 5 }); if (B[2]) { X.say('sl', B[2].L - 0.3, 'cqSlideS'); X.silk('b', B[2].L - 0.14, B[2].L + 0.2, { w: 8, tail: 0.5 }); if (X.due('gl', B[2].L - 0.22)) X.kind('cqGleam', { ends: () => { const W = cqWhere(a, View.F.t); return [W.at(8), W.at(58)]; }, t0: B[2].L - 0.22, life: 0.22 }); } },
});
// ---- Top of the Post
const ST_H = 54;
function postRun(a) {
  const R = cqReal(a), sig = R.map(b => (b.tgt ? b.tgt.id : 0)).join() + R.length; if (a.pstR && a.pstR.sig === sig) return a.pstR; const d = View.dirOf(a.actor), P = a.blows.map(b => { const u = cqTg(a, b); return { x: u.x - d * 33, y: u.y }; }), m = P.reduce((q, p) => ({ x: q.x + p.x / P.length, y: q.y + p.y / P.length }), { x: 0, y: 0 }); m.x -= d * 8;
  const W = P.map(p => { const ox = p.x - m.x, oy = p.y - m.y, l = Math.hypot(ox, oy) || 1, k = Math.min(1, 46 / l), j = Math.max(1, 26 / l) > 1 && l < 26 ? { x: p.x + d * -26, y: p.y } : null; return j ? { b: j, p } : { b: { x: p.x - ox * k, y: p.y - oy * k }, p }; }); return (a.pstR = { sig, d, m, W, up: a.t0 + 0.8, top: a.t0 + 1.22, E: R[R.length - 1].L, R });
}
// where the foot of it is, and his own foot on the top of it
function postAt(a, T) {
  const P = postRun(a), { R, W, m } = P, K = [[P.top, m, { x: m.x, y: m.y }]]; R.forEach((b, i) => { const w = W[i]; K.push([b.L - 0.24, i ? { x: (W[i - 1].b.x + w.b.x) / 2, y: (W[i - 1].b.y + w.b.y) / 2 } : m, null], [b.L, w.b, w.p], [b.L + 0.06, w.b, w.p]); }); const z = W[R.length - 1].b; K.push([P.E + 0.34, z, z]); K.forEach((k, i) => { if (!k[2]) { const b = k[1]; k[2] = { x: b.x - P.d * 5, y: b.y }; } });
  let i = 0; while (i < K.length - 2 && T >= K[i + 1][0]) i++; const A = K[i], B = K[i + 1], k = clamp((T - A[0]) / (B[0] - A[0]), 0, 1), land = R.some(b => Math.abs(b.L - B[0]) < 0.001), f = land ? k * k * k : smooth(k), b = { x: lerp(A[1].x, B[1].x, smooth(k)), y: lerp(A[1].y, B[1].y, smooth(k)) }, p = { x: lerp(A[2].x, B[2].x, f), y: lerp(A[2].y, B[2].y, f) }, o = Math.hypot(p.x - b.x, (p.y - b.y)); return { b, p, h: Math.sqrt(Math.max(400, ST_H * ST_H - o * o)) };
}
cqMove('cqPole', {
  path(a) { const P = postRun(a), H = { x: a.actor.x, y: a.actor.y }, s = { x: P.m.x - P.d * 19, y: P.m.y }, K = [[a.t0 + 0.1, H], [a.t0 + 0.72, s], [P.up, s]]; for (let T = P.top; T <= P.E + 0.34; T += 0.02) K.push([T, postAt(a, T).p]); const z = postAt(a, P.E + 0.34).b, e = { x: z.x - P.d * 19, y: z.y }; return K.concat([[P.E + 0.36, z], [P.E + 0.62, e], [P.E + 0.86, e], [P.E + 1.62, H]]); },
  air(a, T) { const P = postRun(a), dn = P.E + 0.36; if (T < P.up || T > dn + 0.26) return null; if (T < P.top) { const k = (T - P.up) / (P.top - P.up); return { up: cqArc(k, 1, 0, ST_H, ST_H + 30), roll: 14 * Math.sin(k * Math.PI) }; } if (T > dn) { const k = (T - dn) / 0.26; return { up: cqArc(k, 1, ST_H, 0, ST_H + 14), roll: 0 }; } const q = postAt(a, T), x = (q.p.x - q.b.x) * P.d; return { up: q.h, roll: clamp(x * 0.35, -10, 14) + 2 * Math.sin(T * 5), piv: 0 }; },
  body(a, T) { const P = postRun(a); return { out: T >= P.up && T < P.E + 0.74, still: T >= P.up && T < P.E + 0.7 }; },
  world(q, D, near) { const { a, T } = D, P = postRun(a); if (near || T < P.up || T >= P.E + 0.74) return; const Q = postAt(a, clamp(T, P.top, P.E + 0.34)), w = T > P.E + 0.4 ? 3 * Math.exp(-(T - P.E - 0.4) * 5) * Math.sin(T * 34) : T < P.top ? 2 * Math.sin((T - P.up) * 40) * Math.exp(-(T - P.up) * 6) : 0; q.fillStyle = 'rgba(0,0,0,0.35)'; q.fillRect(Math.round(Q.b.x - 5), Math.round(Q.b.y), 10, 2); stBar(q, { x: Q.b.x, y: Q.b.y + 1 }, { x: Q.p.x + w, y: Q.p.y - Q.h + 1 }); },
  fx(X) {
    const { a, B } = X, P = postRun(a); X.say('set', P.up, 'cqTapS'); if (X.due('sd', P.up)) { X.ring(P.m.x, P.m.y, 24, P.up); X.rocks(P.m.x, P.m.y, 3, 60, P.up); X.shake(P.up, 1.6, 0.1, true); } X.say('hp', P.up + 0.08, 'cqSwing', { n: 2 }); X.say('on', P.top, 'cqTapS', { n: 2 }); X.say('wb', P.top + 0.1, 'cqCreak', { n: 1 });
    B.forEach((b, i) => { X.say('k' + i, b.L - 0.14, 'cqSwing', { n: 3 }); if (X.due('ft' + i, b.L - 0.13)) X.kind('pgTrail', { at: T => { const W = cqWhere(a, T), f = W.out(W.G.front.F), n = W.out({ x: W.G.front.F.x - 7, y: W.G.front.F.y - 3 }); return [n, f, W.out(W.G.front.H)]; }, t0: b.L - 0.13, T1: b.L + 0.02, tail: 0.14, life: 0.36, tones: CQ_WH, slow: 3 }); stHit(X, b, i, i === B.length - 1, 40); if (i && X.due('fh' + i, b.L - 0.22)) { const w = P.W[i].b; X.play('cqTapS', b.L - 0.12, { n: 1 }); X.ring(w.x, w.y, 16, b.L - 0.12); } });
    const e = P.E + 0.62; X.say('ld', e, 'cqPlant'); if (X.due('ldd', e)) { const s = X.at(e); X.ring(s.x, s.y, 34, e); X.shake(e, 2, 0.12, true); }
  },
  cam(a, t, go) { const P = postRun(a); go(cqWin(t, P.up, P.E + 0.4, 0.5, 0.6), P.m.x + P.d * 12, P.m.y - 56, 1.22); },
});
// ---- Leave It Standing
function leaveAt(a) { const d = View.dirOf(a.actor), b = a.blows[1], u = cqTg(a, a.blows[0]), L = b ? b.L : a.blows[0].L + 0.9, p = cqBy(a, u, 27), G = cqRig(CQ_POSES.stReach), h = { x: p.x + d * G.hand.x, y: p.y + G.hand.y }; return { d, L, C: L - 0.28, b: { x: h.x - d * Math.cos(58 * D2R) * 40, y: p.y - 4 }, u, p, go: a.t0 + 0.62 }; }
cqMove('cqLeave', {
  path(a, H, B, E) { const V = leaveAt(a), s = { x: V.b.x - V.d * 19, y: V.p.y }; return [[a.t0 + 0.06, H], [a.t0 + 0.52, s], [V.go + 0.04, s], [B[0].L - 0.14, V.p], [E + 0.5, B[1] ? V.p : V.p], [E + 1.35, H]]; },
  body(a, T) { const V = leaveAt(a); return { out: T >= V.go && T < V.C && (cqReal(a).length > 1 || T < a.blows[0].L + 0.6) }; },
  world(q, D, near) { const { a, T, dir } = D, V = leaveAt(a), one = cqReal(a).length < 2 && a.blows.length > 1, end = one ? a.blows[0].L + 0.6 : V.C; if (!near === T < a.t0 + 1.5) { if (T < V.go || T >= end) return; const s = T - V.go, k = clamp((T - a.blows[0].L + 0.25) / (V.C - a.blows[0].L + 0.25), 0, 1), an = 90 - 32 * k * k * k + (1 - k) * 2.6 * Math.sin(s * 8) * Math.exp(-s * 0.9), A = { x: V.b.x, y: V.b.y + 4 }; q.fillStyle = 'rgba(0,0,0,0.35)'; q.fillRect(Math.round(A.x - 5), Math.round(A.y), 10, 2); stBar(q, A, { x: A.x + dir * Math.cos(an * D2R) * 52, y: A.y - Math.sin(an * D2R) * 52 }); } },
  fx(X) {
    const { a, B, dir } = X, V = leaveAt(a), A = B[0], M = B[1], L = A.L, c = X.hit(A, 42); X.say('st', V.go, 'cqTapS'); if (X.due('std', V.go)) X.ring(V.b.x, V.b.y + 4, 18, V.go); X.say('wv', L - 0.12, 'cqSwing', { n: 2 }); X.say('tip', L - 0.1, 'cqCreak', { n: 0 });
    if (c && X.live(A) && X.due('h0', L)) { X.play('cqSlapS', L); X.star(c, L, 11); X.kind('cqChime', { x: c.x, y: c.y, r: 17, gl: 9, t0: L, life: 0.3 }); X.shake(L, 2.2, 0.12); }
    if (!M) return; X.say('ct', V.C, 'cqCatchS'); if (X.due('ctd', V.C)) { const W = cqWhere(a, V.C), h = W.out(W.G.hand); X.kind('cqChime', { x: h.x, y: h.y, r: 13, gl: 12, t0: V.C, life: 0.3 }); } X.say('sw', M.L - 0.14, 'cqHeavy', { n: 1 }); if (X.due('rd', M.L - 0.26)) X.kind('cqSilk', { at: T => stNear(a, T), t0: M.L - 0.26, T1: M.L + 0.2, w: 8, tail: 0.5, fall: 18, life: 1.2 }); if (X.due('re', M.L - 0.14)) X.kind('pgTrail', { at: T => { const W = cqWhere(a, T); return [W.at(26), W.at(5), W.out(W.G.H)]; }, t0: M.L - 0.14, T1: M.L + 0.03, tail: 0.16, life: 0.4, tones: CQ_WH, slow: 3 }); stHit(X, M, 1, true, 30);
  },
});
// ---- Three Pieces
function threeRun(a) { const R = cqReal(a), d = View.dirOf(a.actor), Z = a.blows.filter(b => b.def.cq === 'drive'), P = R.filter(b => b.def.cq === 'bend'), all = Z.length ? Z.map(b => cqTg(a, b)) : [cqTg(a, a.blows[0])], xs = all.map(u => u.x * d), m = { x: d * Math.min(...xs), y: all.reduce((s, u) => s + u.y / all.length, 0), x1: d * Math.max(...xs) }, L = Z.length && R.includes(Z[0]) ? Z[0].L : 0; return { R, d, P, Z, all, m, L, s0: { x: m.x - d * 96, y: m.y }, s1: { x: m.x - d * 66, y: m.y } }; }
cqMove('cqThree', {
  path(a, H, B, E) { const V = threeRun(a), K = [[a.t0 + 1.55, H.x, H.y]]; V.P.forEach((b, i) => { const s = cqBy(a, cqTg(a, b), 56 + 5 * (i % 2)); K.push([b.L - 0.04, s.x, s.y], [b.L + 0.06, s.x, s.y]); }); const P = cqWay(K), e = P[P.length - 1]; if (!V.L) return P.concat([[E + 0.8, e[1]], [E + 1.7, H]]); return P.concat([[V.L - 0.82, e[1]], [V.L - 0.4, V.s0], [V.L - 0.11, V.s0], [V.L, V.s1], [E + 1.0, V.s1], [E + 1.9, H]]); },
  drag(a, T, u) { const V = threeRun(a); if (!V.L || T < V.L || T > V.L + 1.1) return null; const b = V.Z.find(b => cqTg(a, b) === u && V.R.includes(b)); if (!b) return null; const s = T - V.L, k = cqGood(b) ? 13 : 24, o = s < 0.3 ? easeOut(s / 0.3) : 1 - smooth(clamp((s - 0.55) / 0.5, 0, 1)); return { x: u.x + V.d * k * o, y: u.y }; },
  fx(X) {
    const { a, B, dir, T0 } = X, V = threeRun(a), ends = () => { const W = cqWhere(a, View.F.t); return [W.at(6), W.at(60)]; }; X.say('ck', T0 + 0.86, 'cqClick'); X.say('un', T0 + 1.2, 'cqUnfold'); if (X.due('ckd', T0 + 0.86)) { const W = cqWhere(a, T0 + 0.86); for (const k of [22, 41]) { const p = W.at(k); X.kind('cqChime', { x: p.x, y: p.y, r: 12, gl: 12, t0: T0 + 0.86, life: 0.34, seed: k }); } }
    V.P.forEach((b, i) => { const L = b.L; X.say('w' + i, L - 0.13, 'cqLinkW', { n: i }); if (X.due('tr' + i, L - 0.15)) X.kind('cqSilk', { at: T => stEnd(a, T), t0: L - 0.15, T1: L + 0.12, w: 6, tail: 0.36, fall: i % 2 ? -10 : 14, life: 0.8, seed: X.sd(i) }); if (X.due('tp' + i, L - 0.14)) X.kind('pgTrail', { at: T => { const W = cqWhere(a, T), P = cqPieces(W.G, W.p); return [W.out(P[2][0]), W.out(P[2][1]), W.out(P[1][0])]; }, t0: L - 0.14, T1: L + 0.03, tail: 0.15, life: 0.4, tones: CQ_WH, slow: 3 }); stHit(X, b, i, false, i % 2 ? 30 : 38, 1 + (i > 3)); });
    if (!V.L) return; const L = V.L, m = V.m; X.say('wh', L - 0.86, 'cqLinkW', { n: 5 }); X.say('lk', L - 0.6, 'cqLock'); if (X.due('gl', L - 0.6)) { X.kind('cqGleam', { ends, t0: L - 0.6, life: 0.26 }); X.shake(L - 0.6, 1.6, 0.1); const W = cqWhere(a, L - 0.6), p = W.at(32); X.kind('cqChime', { x: p.x, y: p.y, r: 30, n: 2, t0: L - 0.6, life: 0.5 }); } X.say('br', L - 0.36, 'cqHeave'); X.say('sh', L - 0.1, 'cqHeavy', { n: 0 });
    if (X.due('hit', L)) { const W = cqWhere(a, L), p = W.at(58); X.play('cqDriveS', L); X.kind('cqDrive', { x: p.x, y: p.y, y1: m.y - 34, len: Math.abs(m.x1 - p.x) + 40, r: 74, t0: L - 0.02, life: 0.95 }); X.kind('cqGleam', { ends, t0: L, life: 0.16 }); for (const b of V.Z) { const c = X.hit(b, 32); if (c) { X.kind('cqChime', { x: c.x, y: c.y, r: 34, n: 2, gl: 20, t0: L + 0.02, life: 0.6, seed: X.sd(Math.round(c.x + c.y)) }); X.dust(c.x, c.fy, L, 7, dir); X.sparks(c, L, 12, -0.1); } } const s = X.at(L); X.ring(s.x, s.y, 60, L); X.dust(s.x - dir * 18, s.y, L, 8, -dir); X.crack(s.x - dir * 16, s.y + 2, 46, L, { n: 4 }); X.rocks(m.x, m.y, 12, 120, L, dir); X.shake(L, 8, 0.4); X.light(m.x, m.y - 30, 200, L, 0.4, 0.6, [232, 242, 255]); }
  },
  cam(a, t, go) { const V = threeRun(a), s = t - a.t0; go(cqWin(s, 0.1, 1.5, 0.5, 0.4), a.actor.x + V.d * 10, a.actor.y - 44, 1.42); if (V.L) { go(cqWin(t, V.L - 0.6, V.L - 0.04, 0.4, 0.08), V.s0.x + V.d * 40, V.m.y - 46, 1.4); go(cqWin(t, V.L - 0.04, V.L + 0.8, 0.06, 0.8), V.m.x + V.d * 10, V.m.y - 46, 1.16); } },
  dark(a, t) { const V = threeRun(a); return 0.22 * cqWin(t, a.t0 + 0.6, (V.L || a.t0 + 5) + 0.6, 0.6, 0.6); },
  slow(a, t) { const V = threeRun(a); return V.L ? 1 - 0.5 * cqWin(t, V.L - 0.4, V.L - 0.12, 0.12, 0.06) : 1; },
});
// ---- Seen It
cqMove('cqAnswer', {
  path(a, H, B, E) { const s = cqBy(a, cqTg(a, B[0]), 62); return [[a.t0 + 0.08, H], [B[0].L - 0.1, s], [E + 0.4, s], [E + 1.12, H]]; },
  fx(X) { const { a, B } = X, b = B[0], L = b.L; X.say('sn', X.T0 + 0.04, 'cqSeenS'); if (X.due('eye', X.T0 + 0.02)) { const p = X.at(X.T0); X.kind('cqChime', { x: p.x + X.dir * 7, y: p.y - 62, r: 11, gl: 13, t0: X.T0 + 0.02, life: 0.34 }); } X.say('sw', L - 0.13, 'cqHeavy', { n: 3 }); X.edge('e', L - 0.12, L + 0.02, { k0: 40, k1: 62, tones: CQ_WH }); X.silk('a', L - 0.3, L + 0.1, { w: 6 }); stHit(X, b, 0, true, 34); },
});

// ---------------------------------------------------------------- its words, its sounds
cqWord('cqStaff', 'Iron Staff', 'A skill he has already seen does a quarter of its damage, and he hits back right away.',
  "With the iron staff, the Collector remembers every attack and skill each fighter uses on him. Use the same one again and it does a quarter of its damage, and he hits that fighter back right away. Ultimates and pair moves always work. Fill his stagger bar to knock the staff away.",
  { pal: { a: '#ffffff', b: '#c8ccd8', c: '#5c6474', d: '#20242c' }, rows: ['.......', '..bbb..', '.baaab.', 'ba.d.ab', '.baaab.', '..bbb..', '.......'] });
Object.assign(SOUNDS, {
  cqStaffS(S, t, o = {}) { const n = (o && o.n) || 0, big = o && o.big, f = [880, 988, 1175, 1319, 1480, 1760][n % 6]; S.thump(t, { f0: big ? 210 : 240, f1: big ? 48 : 84, dur: big ? 0.26 : 0.12, gain: big ? 0.6 : 0.36 }); S.burst(t, { dur: 0.02, f: 3000, q: 1.8, gain: 0.28 }); S.tone(t, big ? 1.1 : 0.55, { type: 'sine', f0: f, f1: f * 0.998, gain: big ? 0.12 : 0.08, attack: 0.001, air: 0.3 }); S.tone(t, big ? 0.7 : 0.34, { type: 'sine', f0: f * 2.76, f1: f * 2.75, gain: 0.035, attack: 0.001 }); },
  cqSlideS(S, t) { S.scrape(t, { dur: 0.2, f0: 900, f1: 2600, q: 6, gain: 0.12, flutter: 0, peak: 0.7 }); },
  cqTapS(S, t, o = {}) { const n = (o && o.n) || 0; S.thump(t, { f0: 170 + 40 * n, f1: 60, dur: 0.12, gain: 0.36 }); S.tone(t, 0.5, { type: 'sine', f0: 660 + 110 * n, f1: 656 + 110 * n, gain: 0.07, attack: 0.001, air: 0.3 }); },
  cqSlapS(S, t) { S.burst(t, { dur: 0.03, f: 2100, q: 0.9, gain: 0.5 }); S.burst(t + 0.004, { dur: 0.06, f: 1100, q: 1.2, gain: 0.4 }); S.thump(t, { f0: 240, f1: 110, dur: 0.08, gain: 0.24 }); },
  cqCatchS(S, t) { S.burst(t, { dur: 0.03, f: 700, q: 1.6, gain: 0.3 }); S.tone(t, 0.6, { type: 'sine', f0: 784, f1: 780, gain: 0.08, attack: 0.001, air: 0.3 }); },
  cqClick(S, t) { for (const [d, f] of [[0, 2600], [0.06, 3100]]) S.burst(t + d, { dur: 0.018, f, q: 4, gain: 0.34 }); S.tone(t + 0.06, 0.5, { type: 'sine', f0: 1320, f1: 1316, gain: 0.06, attack: 0.001, air: 0.3 }); },
  cqUnfold(S, t) { for (let i = 0; i < 8; i++) cqClink(S, t + 0.03 * i + 0.01 * Math.random(), 1500 + 900 * Math.random(), 0.06 * (1 - i / 11)); S.thump(t + 0.2, { f0: 150, f1: 70, dur: 0.1, gain: 0.2 }); },
  cqLinkW(S, t, o = {}) { const n = (o && o.n) || 0; S.swish(t, { dur: 0.17, f0: 900 + 80 * n, fp: 3000 + 140 * n, f1: 1000, q: 0.9, gain: 0.2, peak: 0.5, pan: n % 2 ? 0.25 : -0.25 }); for (let i = 0; i < 4; i++) cqClink(S, t + 0.03 * i, 1900 + 500 * Math.random(), 0.04); },
  cqLock(S, t) { S.burst(t, { dur: 0.02, f: 2400, q: 3, gain: 0.4 }); S.burst(t + 0.045, { dur: 0.025, f: 1500, q: 3, gain: 0.5 }); S.tone(t + 0.045, 1.1, { type: 'sine', f0: 1046, f1: 1044, gain: 0.12, attack: 0.001, air: 0.3 }); S.thump(t + 0.045, { f0: 200, f1: 90, dur: 0.12, gain: 0.34 }); },
  cqDriveS(S, t) { S.thump(t, { f0: 230, f1: 24, dur: 0.8, gain: 0.95 }); S.burst(t, { dur: 0.04, f: 3200, q: 1.1, gain: 0.5 }); S.swish(t, { dur: 0.6, f0: 2600, fp: 1500, f1: 260, q: 0.6, gain: 0.4, peak: 0.1, pan: -0.4 }); for (const [f, g] of [[523, 0.13], [784, 0.1], [1319, 0.07], [2093, 0.04]]) S.tone(t, 1.9, { type: 'sine', f0: f, f1: f * 0.998, gain: g, attack: 0.001, air: 0.4 }); },
  cqSeenS(S, t) { S.tone(t, 0.4, { type: 'sine', f0: 1568, f1: 1564, gain: 0.08, attack: 0.001, air: 0.3 }); S.tone(t + 0.07, 0.5, { type: 'sine', f0: 2349, f1: 2344, gain: 0.05, attack: 0.001, air: 0.3 }); },
});
