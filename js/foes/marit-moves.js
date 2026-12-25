'use strict';
// MARIT (elite, area 5 act 2, docs/plan/82 section 5, 2026-12-25): her moves, her rule, her mind (data and engine only). Drawn in marit.js, effects in marit-fx.js. Names start with mrt.
//
// Long-legged, brown arms, a white streak in black hair, a long red scarf that's always moving. Folded flat on her back: four blades, each as long as she is, on one hub.
//
// HER RULE: IT COMES BACK. The star is a unit of its own (kind mrtstar): off the stage (u.off), so nobody can aim at it, and asleep (passive) while she has it.
//  - Thrown (u.mrtOut), it has its own place in the turn order. While it's out she has her feet, and hits on her do a third more damage.
//  - Block it clean when it comes round and it's knocked off its line (st.mrtBent): next time round it's coming for her (mrtOwn). Then it's stuck in the deck behind her (u.mrtStuck) until her next turn.
//
//   mrtOpen    Open               one full turn of her whole body, and it goes out flat over the roofs, through the row on the way (2, wild)
//   mrtRound   Coming Round       (the star's own turn) from behind you: once, or there and back
//   mrtOwn     Off Its Line       (the star's own turn) it's coming for her
//   mrtCatch   Catch              straight up a mast, takes it out of the air, lets it turn her over, brings it down (1 heavy)
//   mrtLegs    Long Legs          a cartwheel that doesn't stop (3, wild)
//   mrtHub     Hub                holds it by the middle, spinning, and walks (4, wild)
//   mrtFin     EVERY MAST IN SIGHT   (once, under 30%) she cuts down the town and runs along it as it falls (5 wild, and everyone)
const MRT_LOW = 0.3, MRT_OPEN = 1.33, MRT_SELF = 0.07, mrtIs = u => !!u && u.kind === 'marit', mrtStarIs = u => !!u && u.kind === 'mrtstar';
const MRT_BT = { mrtOpen: [[1.12, 0.62], [1.12, 0.96], [1.5, 0.56]], mrtRound: [[0.95], [0.95, 0.64], [1.42], [1.3, 0.86]], mrtCatch: [1.66, 2.14, 1.9], mrtLegs: [[0.66, 0.52, 0.7], [0.66, 0.74, 0.5], [0.86, 0.5, 0.54]], mrtHub: [[0.92, 0.5, 0.52, 0.7], [0.92, 0.72, 0.48, 0.56], [1.16, 0.48, 0.62, 0.48]], mrtFin: [[3.2, 1.24, 1.42], [3.2, 1.46, 1.2], [3.46, 1.2, 1.22]] };
// how far in front of the one she's hitting her own feet are: the leg, the wheel, the big one from above
const MRT_AT = { leg: 40, hub: 66, chop: 62 }, MRT_PV = 44;
// the masts: [foot x, foot y, how long]. Three on the far side of the canal, and the near one she runs up
const MRT_MASTS = [[340, 214, 300], [394, 212, 292], [448, 214, 370]], MRT_NEAR = [574, 270, 330], MRT_MAIN = [506, 218, 600];          // (the last one: the tallest in the harbor)
const mrtStar = (F, u) => F.units.find(q => q.kind === 'mrtstar' && (!u || q.mrtOf === u.id)) || null, mrtHer = (F, st) => F.units[st.mrtOf] || F.units.find(mrtIs) || null;
function mrtLet(F, u) { const st = mrtStar(F, u); u.mrtOut = true; u.mrtStuck = false; if (!st || u.down) return; st.down = false; st.passive = false; st.mrtBent = false; st.mrtN = 0; st.next = F.now + 100 / st.spd * 0.86; fightEmit(F, 'mrtLet', { unit: u, star: st }); }
function mrtHas(F, u) { const st = mrtStar(F, u); u.mrtOut = u.mrtStuck = false; if (!st) return; st.passive = true; st.next = 1e9; st.mrtBent = false; fightEmit(F, 'mrtHas', { unit: u, star: st }); }
const mrtLane = (a, h, d = 0) => h.y - a.actor.y + d;
// it's stuck in the boards behind her: she takes it out first. Gives back how long that took
function mrtPull(F, a, K) { const u = a.actor; if (!u.mrtStuck) return 0; K.push([0.16, 'puA', 0.14], [0.3, 'puB', 0.1, 'in']); se5Due(F, a.t0 + 0.26, () => mrtHas(F, u)); return 0.3; }
// off her back, and four clicks
function mrtDraw(K, t) { K.push([t + 0.14, 'drA', 0.14, 'out'], [t + 0.3, 'drB', 0.12], [t + 0.46, 'drC', 0.12]); return t + 0.46; }
function mrtOpenPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), [w, g1] = jgBeat(F, a, MRT_BT.mrtOpen), K = [], z = mrtPull(F, a, K), cl = z + 0.12, t = mrtDraw(K, z), T1 = z + w + 0.24, T2 = T1 + g1, rel = T1 - 0.3, X = Math.max(400, u.x - 56), G = W.map(h => ({ x: h.x, y: h.y - 26 })), R = sfkRow(F), mx = Math.min(G[0].x, G[1].x) - 92, my = Math.min(G[0].y, G[1].y) - 58;
  K.push([rel - 0.5, 'opW', Math.max(0.1, rel - 0.5 - t), 'out'], [rel - 0.42, 'opP', 0.08], [rel - 0.3, 'opT', 0.09, 'in'], [rel - 0.04, 'opT', 0], [rel, 'opR', 0.05, 'in'], [rel + 0.26, 'opR', 0], [rel + 0.5, 'opL', 0.2]);
  se5Due(F, a.t0 + rel, () => mrtLet(F, u));
  sfkSet(F, a, K, W.map((h, i) => sfkB(a, [T1, T2][i], h, { wt: 9, str: 0.98, big: true, ranged: true, mrtO: i })), { P: [[rel - 0.46, u.x, 0], [rel - 0.02, X, 0, 'in'], [rel + 0.3, X - 10, 0, 'out']], fl: [[0, 1]], spin: [[rel - 0.4, rel, 1]], cl, T: [T1, T2], rel, home: { at: 0.56, dur: 0.42, steps: 2, back: true },
    st: [[rel, X - 58, u.y - 46, 1, 0.3], [T1, G[0].x + 32, G[0].y, 1, 0.26], [T1 + 0.09, G[0].x - 20, G[0].y - 4, 1, 0.26], [(T1 + T2) / 2 + 0.04, mx, my, 0.84, 0.42], [T2, G[1].x - 32, G[1].y, 1, 0.26], [T2 + 0.09, G[1].x + 24, G[1].y - 6, 1, 0.3], [T2 + 0.24, G[1].x + 84, my - 20, 0.7, 0.5], [T2 + 0.52, R.cx + 40, 112, 0.34, 0.36]] }); stvStay(a); void 0;
}
function mrtCatchPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, MRT_BT.mrtCatch), [mx] = MRT_NEAR, gy = mrtLane(a, g, 3), X = g.x + MRT_AT.chop, c = 1.06, T = w, up = 132, dv = T - 0.27, K = [[0.12, 'rnA', 0.12], [0.36, 'rnA', 0], [0.44, 'clA', 0.08], [0.88, 'clA', 0], [0.96, 'ktA', 0.09, 'out'], [c, 'ktB', 0.08, 'in'], [dv - 0.1, 'ktC', Math.max(0.1, dv - 0.1 - c - 0.06)], [dv - 0.02, 'cdP', 0.08], [T - 0.07, 'cdP', 0], [T, 'cdC', 0.065, 'in'], [T + 0.26, 'cdC', 0], [T + 0.5, 'cdR', 0.18]];
  se5Due(F, a.t0 + c, () => { if (!u.down) mrtHas(F, u); });
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 15, str: 1.95, big: true, mrtC: true })], { P: [[0.06, u.x, 0], [0.36, mx - 58, -14, 'walk'], [0.44, mx - 50, -14, 'lin', 22], [0.88, mx - 50, -14, 'lin', up - 26], [c, mx - 118, -8, 'out', up], [dv, X + 70, gy, null, up - 6, 16], [T, X, gy, 'in', 0]], fl: [[0, 0], [0.9, 1]], climb: [0.4, 0.9], T, c, dv, rollK: [[0.36, 0], [0.45, -90], [0.88, -90], [0.92, 90], [c, 40], [dv, 720], [T - 0.1, 720], [T, 720]], home: { at: 0.6, dur: 0.46, hop: 34, fly: true, back: true },
    st: [[c - 0.8, 150, 108, 0.3, 0.3], [c - 0.34, 330, 82, 0.6, 0.5], [c, mx - 152, u.y - up - 66, 1, 1]] }); stvStay(a);
}
function mrtLegsPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), [t1, g1, g2] = jgBeat(F, a, MRT_BT.mrtLegs), same = (i, d) => (W[i] === W[i - 1] ? d : d + 0.02), T = [t1, t1 + same(1, g1), 0]; T[2] = T[1] + same(2, g2); const X = W.map(h => h.x + MRT_AT.leg), y = W.map(h => mrtLane(a, h, 3)), s0 = T[0] - 0.36, e = T[2] + 0.22, H = 12;
  const P = [[0.05, u.x, 0], [s0, Math.max(X[0] + 104, u.x - 150), y[0] * 0.6, 'walk'], [T[0], X[0], y[0], 'lin', H, 20]]; for (let i = 1; i < 3; i++) P.push([T[i] - 0.1, X[i] + 6, y[i], 'lin', H, 14], [T[i], X[i], y[i], 'lin', H]); P.push([T[2] + 0.06, X[2], y[2], 'lin', H], [e, X[2] + 16, y[2], 'in', 0]);
  sfkSet(F, a, [[0.12, 'rnB', 0.12], [s0, 'rnB', 0], [s0 + 0.12, 'cwA', 0.12], [T[2] + 0.08, 'cwA', 0], [e, 'skA', 0.12, 'in'], [e + 0.24, 'skA', 0], [e + 0.4, 'stO', 0.16]], W.map((h, i) => sfkB(a, T[i], h, { wt: 8, str: 0.72, big: true, mrtL: i })), { P, fl: [[0, 1]], T, s0, rollK: [[s0, 0], [T[0], 258], [T[1], 618], [T[2], 978], [e, 1080], [e + 0.01, 0]], home: { at: 0.62, dur: 0.46, hop: 30, fly: true, back: true } });
}
function mrtHubPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 4), B = jgBeat(F, a, MRT_BT.mrtHub), K = [], z = mrtPull(F, a, K), t = mrtDraw(K, z), T = []; B.forEach((g, i) => T.push(i ? T[i - 1] + g + (W[i] === W[i - 1] ? 0 : 0.02) : z + g + 0.1)); const X = W.map(h => h.x + MRT_AT.hub), y = W.map(h => mrtLane(a, h, 4)), P = [[t - 0.1, u.x, 0], [T[0] - 0.09, X[0] + 13, y[0], 'walk'], [T[0], X[0], y[0], 'in']], N = [['haA', 'haP', 'haB'], ['hbA', 'hbP', 'hbB']], S = [[t - 0.1, 0]]; let sp = 0;
  T.forEach((q, i) => { const [A, Q, C] = N[i & 1], gap = i ? q - T[i - 1] : 0.5; if (i) P.push([T[i - 1] + 0.12, X[i - 1], y[i - 1]], [q - 0.08, X[i] + 12, y[i], 'walk'], [q, X[i], y[i], 'in']); K.push([q - 0.16, A, Math.min(0.24, gap - 0.24), 'out'], [q - 0.07, Q, 0.08], [q, C, 0.06, 'in'], [q + 0.1, C, 0]); const f = i & 1 ? -1 : 1; S.push([q - 0.16, sp += f * 320 * Math.max(0.3, gap - 0.2)], [q - 0.07, sp -= f * 26], [q + 0.02, sp += f * 214], [q + 0.1, sp += f * 40]); });
  const TF = T[3]; S.push([TF + 0.6, sp += -300]); K.push([TF + 0.34, 'haA', 0.2], [TF + 0.7, 'drC', 0.24]);
  sfkSet(F, a, K, W.map((h, i) => sfkB(a, T[i], h, { wt: 8, str: 0.62, big: true, mrtH: i })), { P, fl: [[0, 1]], cl: z + 0.12, T, spinS: S, home: { at: 0.4, dur: 0.6, steps: 3, back: true } });
}
// its own turn. n: once, or there and back. It goes out over her head: she leans back and lets it
function mrtRoundPlan(F, a) {
  const st = a.actor, u = mrtHer(F, st), B = jgBeat(F, a, MRT_BT.mrtRound), W = jgWho(F, a, B.length), T = [B[0]]; if (B[1]) T.push(B[0] + B[1]); const G = W.map(h => ({ x: h.x, y: h.y - 26 })), R = sfkRow(F), ux = u ? u.x : 470, uy = u ? u.y : FIGHT_Y, S = [[0.0, 90, 112, 0.3, 0.3], [T[0] - 0.62, 26, 150, 0.52, 0.4], [T[0] - 0.4, -62, G[0].y - 58, 0.88, 0.4], [T[0], G[0].x, G[0].y, 1, 0.26]];
  if (!B[1]) S.push([T[0] + 0.3, ux - 2, uy - 78, 1, 0.24], [T[0] + 0.52, 640, 168, 0.8, 0.4], [T[0] + 0.86, 560, 104, 0.4, 0.3], [T[0] + 1.0, 500, 100, 0.34, 0.3]); else S.push([(T[0] + T[1]) / 2, Math.max(G[0].x, G[1].x) + 92, Math.min(G[0].y, G[1].y) - 60, 0.92, 0.5], [T[1], G[1].x, G[1].y, 1, 0.26], [T[1] + 0.26, G[1].x - 130, G[1].y - 60, 0.8, 0.46], [T[1] + 0.6, 60, 116, 0.34, 0.3]);
  a.sf = { K: [], P: [[0, st.x, 0]], fl: [[0, 1]], home: null, st: S, T, one: !B[1], over: B[1] ? null : T[0] + 0.3 }; jgSet(F, a, W.map((h, i) => sfkB(a, T[i], h, { wt: 11, str: B[1] ? 1.0 : 1.35, big: true, ranged: true, mrtR: i }))); stvStay(a); a.move = Object.assign({}, a.move, { end: B[1] ? 0.7 : 1.06 });
}
const MRT_OWN = { T: 1.2 };
function mrtOwnPlan(F, a) {
  const st = a.actor, u = mrtHer(F, st), T = MRT_OWN.T, ux = u ? u.x : 470, uy = u ? u.y : FIGHT_Y; a.sf = { K: [], P: [[0, st.x, 0]], fl: [[0, 1]], home: null, T: [T], own: true, st: [[0, 60, 116, 0.3, 0.3], [0.62, -40, 178, 0.8, 0.7], [0.92, 230, 176, 0.94, 0.5], [T, ux - 12, uy - 46, 1, 0.8], [T + 0.2, ux + 62, uy - 30, 1, 1]] };
  se5Due(F, a.t0 + T, () => { if (!u || u.down) return; const n = Math.max(1, Math.round(u.hpMax * MRT_SELF)), h0 = u.hp; fightHurt(F, u, n); F.stats.dealt += Math.max(0, h0 - u.hp); if (u.stagMax && !u.broken) u.stag = Math.min(u.stagMax * 0.96, u.stag + u.stagMax * 0.34); fightEmit(F, 'mrtSelf', { unit: u, star: st, dmg: Math.max(0, h0 - u.hp) }); });
  se5Due(F, a.t0 + T + 0.2, () => { if (!u || u.down) return; u.mrtStuck = true; st.passive = true; st.next = 1e9; st.mrtBent = false; });
}
// EVERY MAST IN SIGHT. She cuts them all in one throw, and then she's on them as they come down. M is one of them on its way: b [foot x, foot y, how long], g where it lands, T when, D how long it takes, e the way it ends up lying
const mrtMk = (b, g, T, D, p, w) => { let e = Math.atan2(g.y - 6 - b[1], g.x - b[0]) / D2R - 360; if (e < -300) e += 360; return { b, g, T, D, p, e, w }; };          // (degrees: -90 is straight up, and it comes down to the left)
const mrtFall = (M, s) => Math.pow(clamp((s - (M.T - M.D)) / M.D, 0, 1), M.p), mrtAng = (M, s) => { const q = lerp(-90, M.e, mrtFall(M, s)), e = s - M.T; return e > 0 ? q + (M.up || 6) * Math.exp(-e * 7) * Math.abs(Math.sin(e * 15)) : q; };
// which line across the deck it's drawn on: it comes over the top of them, and then it's lying behind them
const mrtLie = (M, s) => (s > M.T + 0.14 ? M.g.y - 7 : lerp(M.b[1] + 1, M.g.y + 8, clamp(mrtFall(M, s) * 1.7, 0, 1)));
// her on the wood, d along it: feet on the top side of it and the rest of her straight out from there. Then hanging by her hands off the end of a yard, turned r round from that
const mrtOn = (M, s, d) => { const q = mrtAng(M, s), r = q + 180, c = Math.cos(q * D2R), z = Math.sin(q * D2R), h = M.w / 2; return { x: M.b[0] + c * d + Math.sin(r * D2R) * (h + MRT_PV), y: M.b[1] - 11 + z * d - Math.cos(r * D2R) * (h + MRT_PV), r }; };
const mrtYard = (M, s) => { const q = mrtAng(M, s) * D2R, d = M.b[2] * 0.7, h = 45; return { x: M.b[0] + Math.cos(q) * d + Math.sin(q) * h, y: M.b[1] - 11 + Math.sin(q) * d - Math.cos(q) * h }; };
function mrtFinPlan(F, a) {
  const u = a.actor, R = sfkRow(F), [t1, g1, g2] = jgBeat(F, a, MRT_BT.mrtFin), out = u.mrtOut && !u.mrtStuck, K = [], z = out ? 0.36 : mrtPull(F, a, K), W = jgWho(F, a, 5), T = [z + t1, z + t1 + g1, z + t1 + g1 + g2]; for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((q, j) => W.indexOf(q) !== j); if (i >= 0) W[i] = h; }
  T.push(T[2] + 1.42, T[2] + 1.94); const rel = z + 2.0, cut = T[4] + 0.8, TF = cut + 2.4;
  const M = [2, 1, 0].map((m, i) => mrtMk(MRT_MASTS[m], { x: W[i].x, y: W[i].y }, T[i], i ? 1.6 : 1.16, 2.5, 12)), X = mrtMk(MRT_MAIN, { x: R.cx, y: R.cy - 4 }, TF, 1.86, 2.4, 20); X.up = 2.6;
  if (out) { K.push([0.2, 'ktA', 0.16], [0.36, 'drC', 0.1, 'in']); se5Due(F, a.t0 + 0.34, () => { if (!u.down) mrtHas(F, u); }); } else mrtDraw(K, z);
  K.push([z + 0.62, 'sp1', 0.18], [z + 1.02, 'sp1', 0], [z + 1.12, 'sp2', 0.1], [z + 1.46, 'sp2', 0], [z + 1.58, 'sp3', 0.12], [rel - 0.04, 'sp3', 0], [rel, 'spR', 0.05, 'in'], [rel + 0.2, 'spR', 0], [rel + 0.3, 'rnA', 0.1]); se5Due(F, a.t0 + rel, () => { u.mrtOut = true; const st = mrtStar(F, u); if (st) { st.passive = true; st.next = 1e9; } });
  const P = [[z + 0.5, u.x, 0], [z + 1.4, u.x + 4, 0], [rel, u.x + 10, 0], [rel + 0.2, u.x + 14, 0]], roll = [[rel + 0.4, 0]], runs = [], mid = (x, y, s, ln, r) => { P.push([s, x, ln - u.y, 'lin', ln - (y + MRT_PV)]); roll.push([s, -r]); }, far = (Q, i) => { const d = Math.hypot(W[i].x - Q.b[0], W[i].y - Q.b[1]); return clamp(d + 34, 120, Q.b[2] - 40); };
  // onto the first one and down it, as it goes
  const on = rel + 0.56, st = 0.04; P.push([on - 0.05, M[0].b[0] + 34, M[0].b[1] + 6 - u.y, 'walk']);
  M.forEach((Q, i) => {
    const e1 = far(Q, i), a0 = i ? T[i] - 0.38 : on, d0 = i ? Math.min(e1 - 58, Q.b[2] * 0.42) : 22, off = T[i] + 0.15; let s;
    if (i) {          // up to the end of its yard, right round it, and on
      const gr = T[i] - 0.78, A = P[P.length - 1], ax = A[1], ay = A[2] + u.y - A[4] - MRT_PV, r0 = -roll[roll.length - 1][1], hang = (s, r) => { const h = mrtYard(Q, s), k = r * D2R; return { x: h.x - 56 * Math.sin(k), y: h.y + 56 * Math.cos(k) }; };
      for (s = A[0] + st; s < gr - 0.01; s += st) { const k = (s - A[0]) / (gr - A[0]), h = hang(gr, -28), o = 1 - Math.pow(1 - k, 1.25); mid(lerp(ax, h.x, o), lerp(ay, h.y, o) - 10 * Math.sin(k * Math.PI), s, mrtLie(Q, gr) + 0.5, lerp(r0, -28, smooth(k))); }
      for (s = gr; s < a0 - 0.01; s += st) { const k = (s - gr) / (a0 - gr), G = mrtOn(Q, s, d0), r = lerp(-28, 360 + G.r, Math.pow(k, 1.12)), h = hang(s, r), w = smooth(clamp((k - 0.62) / 0.38, 0, 1)); mid(lerp(h.x, G.x, w), lerp(h.y, G.y, w), s, mrtLie(Q, s) + 0.5, r); }
      roll.push([a0 - 0.002, -360 - mrtOn(Q, a0, d0).r]); K.push([T[i - 1] + 0.3, 'jmA', 0.12, 'out'], [gr, 'hgA', 0.14], [gr + 0.16, 'hgA', 0], [a0 - 0.12, 'jmA', 0.1], [a0, 'rnA', 0.07]);
    } else K.push([on, 'rnA', 0.1]);
    for (s = a0; s < off + 0.001; s += st) { const k = clamp((s - a0) / (T[i] - a0), 0, 1), d = s < T[i] ? lerp(d0, e1, Math.pow(k, 1.15)) : e1 + 14 * (1 - Math.pow(1 - (s - T[i]) / 0.15, 2)), G = mrtOn(Q, s, d); mid(G.x, G.y, s, mrtLie(Q, s) + 0.5, G.r); }
    runs.push([a0, T[i] - 0.02]); K.push([T[i] - 0.05, 'rnA', 0], [T[i], 'skA', 0.05, 'in'], [off, 'skA', 0]);
  });
  // off the last one, over backward, and there it is
  const c = T[2] + 0.6, hx = R.cx + 84, G = W.map(h => mrtLane(a, h, 3)), wh = T[4] + 0.12, r9 = roll[roll.length - 1][1];
  K.push([T[2] + 0.28, 'jmA', 0.12, 'out'], [c - 0.06, 'ktA', 0.2], [c + 0.04, 'ktB', 0.08, 'in'], [T[3] - 0.38, 'hgA', 0.3], [T[3] - 0.26, 'whA', 0.1], [cut + 0.1, 'whA', 0], [cut + 0.24, 'jmA', 0.12], [cut + 0.34, 'clA', 0.08]);
  se5Due(F, a.t0 + c, () => { if (!u.down) mrtHas(F, u); }); P.push([c, hx + 10, 0, 'out', 176], [T[3] - 0.36, hx, 0, null, 184], [T[3] - 0.02, W[3].x + 30, G[3], 'in', 26], [T[3] + 0.08, W[3].x + 6, G[3], 'lin', 26], [T[4] - 0.02, W[4].x + (W[4].x >= W[3].x ? -30 : 30), G[4], null, 26, 26], [T[4] + 0.08, W[4].x, G[4], 'lin', 26]);
  roll.push([T[2] + 0.18, r9], [c, 330 + r9 * 0], [c + 0.01, -30], [T[3] - 0.36, 0], [T[3], 420], [wh, 1240]);
  // round, and back along the whole deck on it, through the foot of the big one
  const B = MRT_MAIN, x4 = W[4].x; P.push([wh + 0.14, x4 - 34, G[4] - 14, null, 26], [wh + 0.3, x4 + 20, lerp(G[4], B[1] + 8 - u.y, 0.4), null, 26], [cut, B[0] + 4, B[1] + 8 - u.y, 'lin', 26], [cut + 0.1, B[0] + 52, B[1] + 8 - u.y, 'out', 30]); roll.push([wh + 0.14, 1330], [cut + 0.1, 100], [cut + 0.3, -90]);
  // up the side of it, over backward off it while it makes up its mind, and down it with the star out in front of her
  const up = cut + 0.32, top = TF - 1.42, dn = TF - 0.88, dT = 160, dE = Math.hypot(R.cx + 34 - B[0], X.g.y - B[1]), ln = s => mrtLie(X, s) + 0.5; let s;
  for (s = up; s < top - 0.01; s += st) { const k = (s - up) / (top - up), q = mrtOn(X, s, lerp(34, dT, 1 - Math.pow(1 - k, 1.35))); mid(q.x, q.y, s, ln(s), q.r); }
  { const A = mrtOn(X, top, dT), E = mrtOn(X, dn, 116); for (s = top; s < dn - 0.01; s += st) { const k = (s - top) / (dn - top), o = Math.sin(Math.PI * k), r = lerp(A.r, 360 + E.r, smooth(k) * 0.6 + k * 0.4); mid(lerp(A.x, E.x, k) + 66 * o, lerp(A.y, E.y, k) - 10 * o, s, ln(s), r); } roll.push([dn - 0.002, -360 - E.r]); }
  for (s = dn; s < TF + 0.001; s += st) { const q = mrtOn(X, s, lerp(116, dE, Math.pow((s - dn) / (TF - dn), 1.3))); mid(q.x, q.y, s, ln(s), q.r); }
  for (s = TF + 0.02; s < TF + 0.6; s += st) { const q = mrtOn(X, s, dE + 44 * (1 - Math.pow(1 - (s - TF) / 0.6, 2.6))); mid(q.x, q.y, s, ln(s), q.r); } roll.push([TF + 0.9, roll[roll.length - 1][1]], [TF + 1.1, 0]);
  K.push([up, 'clA', 0], [top - 0.02, 'clA', 0], [top + 0.14, 'ktA', 0.14], [top + 0.36, 'ktB', 0.14], [dn - 0.04, 'haB', 0.12, 'in'], [TF - 0.08, 'haB', 0], [TF, 'cdF', 0.06, 'in'], [TF + 0.74, 'cdF', 0], [TF + 1.1, 'cdR', 0.26]); runs.push([up, top], [dn, TF - 0.04]);
  const SP = []; for (let s = T[3] - 0.36, d = 0; s <= cut + 0.12; s += 0.52, d += 620) SP.push([s, d]); { const d = SP[SP.length - 1][1], n = Math.ceil(d / 360) * 360; SP.push([cut + 0.2, n], [dn - 0.1, n], [TF, n + 1440]); }
  sfkSet(F, a, K, W.map((h, i) => sfkB(a, T[i], h, i < 3 ? { wt: 10, str: 0.62, big: true, ranged: true, mrtF: i } : { wt: 10, str: 0.66, big: true, mrtF: i })).concat(rfeAll(F, a, TF, { wt: 17, str: 1.7, mrtZ: true })), { P, fl: [[0, 1], [rel + 0.2, 1], [wh + 0.1, 0], [cut + 0.18, 1]], hid: null, runs, T, TF, W, M, X, rel, z, c, cut, up, top, dn, fin: true, cl: out ? null : z + 0.12, spin: [[z + 0.6, z + 1.08, 1], [z + 1.08, z + 1.54, 1], [z + 1.54, rel, 1]], rollK: roll, spinS: [[T[3] - 0.5, 0], ...SP], past: true, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy }, home: { at: 1.34, dur: 0.74, hop: 84, fly: true, back: true },
    st: (out ? [[0, 150, 108, 0.3, 0.3], [0.18, 300, 90, 0.6, 0.5], [0.34, u.x - 30, u.y - 88, 1, 1]] : []).concat([[rel, u.x - 38, u.y - 28, 1, 0.22], [rel + 0.08, 448, 213, 0.94, 0.2], [rel + 0.2, 330, 204, 0.84, 0.2], [rel + 0.34, 130, 194, 0.6, 0.2], [rel + 0.5, -50, 180, 0.4, 0.24], [rel + 0.86, 10, 152, 0.2, 0.3], [T[0] + 0.2, 170, 147, 0.17, 0.3], [T[1] + 0.2, 410, 147, 0.17, 0.3], [T[2] - 0.1, 660, 150, 0.24, 0.3], [T[2] + 0.28, 610, 128, 0.6, 0.6], [c, hx - 22, u.y - 176 - 82, 1, 1]]), gap: out ? [0.34, rel] : null }); stvStay(a);
}
// what comes after the last hit is hung on the last hit, so she goes home the way the plan says (2026-12-25: with nothing there she stood where she was, and was back in one frame when her turn ended)
function mrtAfter(a) {
  if (!a.blows.length || !a.sf || !a.sf.home || (a.move.tail || []).length) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1], P = a.sf.P; if (!z) return;
  a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]] }); if (a.sf.past == null && P[P.length - 1][0] > T + 0.01) a.sf.past = true;
}
const mrtM = (name, plan, o) => Object.assign({ name, who: 'marit', ranged: true, delay: 1, camTall: 170, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.1 }, o);
Object.assign(MOVES, {
  mrtOpen: mrtM('Open', mrtOpenPlan, RFE_ROW), mrtCatch: mrtM('Catch', mrtCatchPlan, { delay: 1.1, camTall: 260, end: 1.2 }), mrtLegs: mrtM('Long Legs', mrtLegsPlan, Object.assign({ end: 1.16 }, RFE_ROW)), mrtHub: mrtM('Hub', mrtHubPlan, Object.assign({ camTall: 190 }, RFE_ROW)),
  mrtRound: mrtM('Coming Round', mrtRoundPlan, Object.assign({ who: 'mrtstar', delay: 1 }, RFE_ROW)), mrtOwn: mrtM('Off Its Line', mrtOwnPlan, { who: 'mrtstar', delay: 1, bare: true, noCounter: true, blows: [], end: 2.1 }),
  mrtFin: mrtM('EVERY MAST IN SIGHT', mrtFinPlan, Object.assign({ delay: 1.3, camTall: 300, end: 2.3 }, RFE_ROW)),
});
KITS.marit = { name: 'Marit', art: 'marit', elite: true, hp: 3300, stats: { str: 82, mag: 40, def: 23, res: 20, spd: 36, eva: 0 }, stagger: 62, weak: ['wind'], resist: ['water'], immune: [], pickY: 56, pulNo: true, trNo: true, hvNo: true, moves: ['mrtOpen', 'mrtCatch', 'mrtLegs', 'mrtHub', 'mrtFin'],
  ai: (F, u) => {
    const m = u.mem, st = mrtStar(F, u); if (u.hp / u.hpMax <= MRT_LOW && !m.mrtFin) { m.mrtFin = true; return sfkSay(u, 'mrtFin'); }
    if (!u.mrtOut || u.mrtStuck) return !m.n ? sfkSay(u, 'mrtOpen') : sfkPick(F, u, [['mrtOpen', 1.4], ['mrtHub', 1]]);
    m.mrtF = (m.mrtF || 0); if (st && st.mrtBent) return sfkSay(u, 'mrtLegs'); if (!st || st.mrtN < 1) return sfkSay(u, 'mrtLegs'); return sfkAgo(u, 'mrtLegs') > 1 || m.last !== 'mrtLegs' ? sfkPick(F, u, [['mrtCatch', 1.3], ['mrtLegs', 1]]) : sfkSay(u, 'mrtCatch');
  } };
KITS.mrtstar = { name: 'Her Star', art: 'mrtstar', thing: true, passive: true, noScale: true, hp: 1, stats: { str: 82, mag: 0, def: 0, res: 0, spd: 37, eva: 0 }, stagger: 0, pickY: 40, pulNo: true, trNo: true, sfkNo: true, hvNo: true, weak: [], resist: [], immune: ['sleep', 'confused', 'stun', 'frozen', 'burn', 'poison', 'blind', 'silence', 'weak', 'vuln', 'paralyze', 'doom', 'slow', 'frost', 'bleed'], moves: ['mrtRound', 'mrtOwn'], ai: (F, u) => (u.mrtBent ? 'mrtOwn' : 'mrtRound') };
{
  const mf0 = makeFight; makeFight = function (def, o) {
    let d = def; const E = def.enemies || []; if (E.some(mrtIs) && !E.some(mrtStarIs)) { const en = []; for (const e of E) { en.push(e); if (mrtIs(e)) en.push({ kind: 'mrtstar', x: (e.x || 470) + 30, y: (e.y ?? FIGHT_Y) - 2 }); } d = Object.assign({}, def, { enemies: en }); }
    const F = mf0.call(this, d, o); let who = null; for (const u of F.units) { if (mrtIs(u)) who = u; else if (mrtStarIs(u)) { u.mrtOf = who ? who.id : 0; u.off = true; u.passive = true; u.next = 1e9; if (who) u.st.str = who.st.str; if (who && def.mrtOut) { who.mem.n = 1; mrtLet(F, who); u.mrtN = 1; u.mrtBent = !!def.mrtBent; u.next = def.mrtBent ? 0.01 : u.next; } if (who && def.mrtStuck) { who.mrtOut = who.mrtStuck = true; who.mem.n = 1; } } } return F;
  };
  // it can't be hurt, whoever's idea that was
  const fh0 = fightHurt; fightHurt = function (F, u) { if (u && u.kind === 'mrtstar') return; return fh0.apply(this, arguments); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const st = a.actor, its = mrtStarIs(st) && b.def.mrtR != null && b.grade && !b.mrtSeen; if (its) b.mrtSeen = true; const r = fr0.apply(this, arguments); if (!its) return r; if (se5Clean(b)) a.mrtCl = true; if (b.i < a.blows.length - 1) return r; st.mrtN = (st.mrtN || 0) + 1; if (!a.mrtCl) return r;
    // knocked off its line, up and away
    st.mrtBent = true; const T = b.L - a.t0, S = a.sf.st, i = S.findIndex(q => Math.abs(q[0] - T) < 0.02), k = i < 0 ? S[S.length - 1] : S[i]; a.sf.st = S.slice(0, i < 0 ? S.length : i + 1).concat([[T + 0.2, k[1] + 34, k[2] - 84, 0.96, 0.9], [T + 0.5, k[1] + 10, 128, 0.6, 0.7], [T + 0.8, k[1] - 20, 108, 0.36, 0.5]]); a.sf.over = null; a.sf.bent = T; a.move = Object.assign({}, a.move, { end: 1.0 }); fightEmit(F, 'mrtBent', { unit: mrtHer(F, st), star: st }); return r;
  };
  // she has gone down with it still up there, so the engine's own look at who's left has been and gone: it's won here
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const r = fu0.apply(this, arguments); if (F.mrtHas == null) F.mrtHas = F.units.some(mrtIs); if (!F.mrtHas) return r; for (const st of F.units) if (mrtStarIs(st) && !st.down) { const u = mrtHer(F, st); if (!u || u.down) { st.down = true; st.passive = true; st.next = 1e9; } else st.off = true; }
    if (!F.over && F.phase !== 'act' && !F.units.some(q => q.side === 'enemy' && !q.down)) { fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); } return r;
  };
  if (typeof dropsFor === 'function') { const df0 = dropsFor; dropsFor = function (r, units, ...rest) { return df0(r, units.filter(u => u.kind !== 'mrtstar'), ...rest); }; }
}
{ const load = () => {
  sfkFights('marit', 'Marit', { low: 0.29, x: 470 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['marit' + e]) FIGHTS['marit' + e] = Object.assign({}, FIGHTS['marit' + e], { field: 'raftdark' });
  // (for filming: the star's already out there, it's been knocked off its line, or it's stuck in the deck)
  const A = FIGHTS.maritAct || FIGHTS.marit; FIGHTS.maritOut = Object.assign({}, A, { mrtOut: true }); FIGHTS.maritBent = Object.assign({}, A, { mrtOut: true, mrtBent: true }); FIGHTS.maritStuck = Object.assign({}, A, { mrtStuck: true }); FIGHTS.mrtstar = FIGHTS.mrtstarAct = FIGHTS.maritOut;
  SFK_DMG.push((F, u) => (mrtIs(u) && u.mrtOut ? MRT_OPEN : 1)); SFK_AUTO.push((F, u, id, m, t) => (mrtIs(t) && t.mrtOut ? 20 : 0));
  SFK_STAT.push((F, u, add) => { if (!mrtIs(u)) return; const st = mrtStar(F, u); add(u.mrtOut ? 'mrtNo' : 'mrtSt'); if (st && st.mrtBent) add('mrtBent'); });
  sfkGloss([
    { id: 'mrtSt', name: 'It Comes Back', icon: 'mrtSt', short: 'When she throws her star, it gets its own turns. Hits on her do a third more damage until she has it back.', full: 'Once Marit throws her star it has its own place in the turn order. While it\'s out, hits on her do a third more damage. Block the star clean when it comes round, and next time it hits her.' },
    { id: 'mrtNo', name: 'Star Thrown', icon: 'mrtNo', short: 'She doesn\'t have her star. Hits on her do a third more damage.', full: 'Marit doesn\'t have her star, so hits on her do a third more damage. The star has its own turns. Block it clean when it comes round, and next time it hits her.' },
    { id: 'mrtBent', name: 'Off Its Line', icon: 'mrtBent', short: 'You knocked the star off its line. On its next turn it hits her.', full: 'You blocked the star clean and knocked it off its line. On its next turn it hits Marit instead of you.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
