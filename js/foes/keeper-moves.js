'use strict';
// THE KEEPER (area 5 act 3's boss, plan 77 section 5.3): his moves, his rule, his mind (data and engine only). Drawn in keeper.js, the rest in keeper-fx.js. Names start with kpr.
// He's sixty-five and he's had them all in for tea. There are eleven hundred boats out there and he put them there.
//
// HIS RULE: HE WINDS IT. At the end of each of his turns he winds the clock one click, and the lit place in the turn order (js/foes/beam-moves.js) comes one step toward his own next turn. His moves
// have a bit more in them when he's the one in the light. Some of them are done with the crank or the chain (b.def.kprW on the last hit): block that one clean and the crank stops, he doesn't wind,
// and the light goes one step toward whoever stopped it.
// FIRST HALF: the floor is a lift. It drops to the bottom of the tower as the fight starts and comes up as he winds: F.kprN clicks, two to a room: the stores, the kitchen, the spare room, the clock.
// SECOND HALF: SHE GETS IN (F.kprHalf). The lit place counts double, for both sides, and there are six turns in her (F.kprLeft): every turn that does damage from the lit place uses one. At nothing
// the lamp goes out (F.kprOut), and nobody's in the light any more. What's left is kept: Bank.story.a5Light.
//
//   kprCrank   Crank                 low, up under your chin, and down again on the return (2)
//   kprTen     Ten Times a Day       round the wall in his slippers, and a kick each time he comes past (4, wild)
//   kprPolish  Brass Polish          a rub, a flash, and the crank comes out of the flash (1)
//   kprHeads   Mind Your Heads       he kicks out the brake: two tonnes of lead on a chain, and he winds it up again (3, wild)
//   kprRail    The Railings          down the banister backwards with the crank across his knees (his one sweep)
//   kprShut    Shutters              they come down in a row, and he's behind the last one. Then he's behind another one (2)
//   kprTea     A Cup of Tea          on the kitchen floor. He's back to where he was two turns ago
//   kprTop     THE LAMP ROOM         half: all the way up, and she gets in
//   kprBeam    Lighting Up           he swings the light along the row by hand and comes along behind it (3, wild)
//   kprStorm   Storm Door            he opens the gallery door, and walks at somebody through what comes in (1)
//   kprUlt     LIGHTING-UP TIME      all four hundred and thirteen steps (8)
const KPR_HALF = 0.5, KPR_LAST = 0.15, KPR_TURNS = 6, KPR_TOP = 7, kprIs = u => !!(u && u.kind === 'keeper'), kprHim = F => F.units.find(kprIs), kprRoom = F => Math.min(3, Math.floor((F.kprN || 0) / 2));
const KPR_HIT = { crank: 94, kick: 94, down: 104 };          // how far off he stands for the end of the crank to be in them, for each way he swings it (tools/hitsync.js)
const KPR_SOCK = 35, KPR_WALL = 214;          // (how far in front of him the ring in the floor is that the crank fits in, and the foot of the wall)
const KPR_LT = { wt: 6, str: 0.5 }, KPR_MD = { wt: 9, str: 0.8 }, KPR_HV = { wt: 13, str: 1.4, big: true };
const KPR_BT = {
  kprCrank: [0.42, 0.72, 1.0], kprTen: [[0.44, 1.0, 0.36], [0.34, 1.2, 0.46], [0.56, 0.95, 0.32]], kprPolish: [0, 0.42, 0.9], kprHeads: [[0, 0.62, 0.62], [0.2, 0.86, 0.5], [0.1, 0.5, 0.94]], kprRail: [0, 0.4, 0.75], kprShut: [[0, 0.86], [0.35, 1.25], [0.15, 0.68]],
  kprBeam: [[0, 0.56, 0.62], [0.3, 0.44, 0.9], [0.1, 0.84, 0.46]], kprStorm: [0, 0.45, 0.95], kprUlt: [[0.64, 0.54, 0.5, 0.42, 0.38], [0.54, 0.66, 0.44, 0.48, 0.36], [0.6, 0.5, 0.58, 0.38, 0.4]],
};
// running: four drawings, over and over, from a to b
const kprRun = (K, a, b, n = 'rn', st = 0.075) => { let i = 0; for (let t = a; t < b - 0.02; t += st) K.push([t + st, n + (1 + (i++ % 4)), st]); };
function kprCrankPlan(F, a) {
  const u = a.actor, lit = bmLit(F, u), g = sfkOne(a), gap = jgBeat(F, a, KPR_BT.kprCrank), T = 1.15, T2 = T + gap, gy = sfkGy(a, g, 1), nx = lit ? F.living('hero').filter(h => h !== g).sort((p, q) => Math.abs(p.x - g.x) - Math.abs(q.x - g.x))[0] : null, K = [];
  kprRun(K, 0.12, T - 0.46); K.push([T - 0.34, 'crA', 0.14], [T - 0.12, 'crA2', 0.2], [T, 'crB', 0.07, 'in'], [T + 0.12, 'crC', 0.1, 'out'], [T2 - 0.2, 'crC2', Math.max(0.06, gap - 0.36)], [T2, 'crD', 0.07, 'in'], [T2 + 0.14, 'crE', 0.12, 'out']);
  const L = [sfkB(a, T, g, Object.assign({ kprC: 0 }, KPR_MD, { str: 0.72 })), sfkB(a, T2, g, Object.assign({ kprC: 1, kprW: !nx }, KPR_HV, { str: 0.98 }))]; if (nx) L.push(sfkB(a, T2 + 0.34, nx, Object.assign({ kprC: 2, kprW: true }, KPR_MD, { str: 0.8 })));
  const P = [[0.1, u.x, 0], [T - 0.36, g.x + 134, gy, 'lin'], [T - 0.12, g.x + 142, gy, 'out'], [T, g.x + KPR_HIT.crank, gy, 'in'], [T + 0.14, g.x + 98, gy, 'out'], [T2 - 0.14, g.x + 124, gy, 'out'], [T2, g.x + KPR_HIT.down, gy, 'in']]; if (nx) { P.push([T2 + 0.34, nx.x + KPR_HIT.crank, sfkGy(a, nx, 1), 'out']); K.push([T2 + 0.34, 'crF', 0.16, 'out']); }
  sfkSet(F, a, K, L, { P, fl: [[0, 1]], T, T2, home: { at: 0.6, dur: 0.72, back: true, steps: 5 } });
}
// round behind everybody, along the wall, and back through them
function kprTenPlan(F, a) {
  const u = a.actor, row = F.living('hero').length > 1, lit = bmLit(F, u), W = jgWho(F, a, lit && row ? 5 : 4), G = jgBeat(F, a, KPR_BT.kprTen), T = [1.55], far = KPR_WALL - u.y, K = [], fl = [[0, 1]], P = [[0.16, u.x, 0], [0.34, 584, far * 0.7, 'lin'], [0.46, 592, far, 'lin', 24], [0.62, 500, far, 'lin', 56], [1.02, 150, far, 'lin', 60]], roll = [[0.36, 1.12, -1]];
  for (const q of G) T.push(T[T.length - 1] + q); if (W.length > 4) { if (W[4] === W[3]) W[4] = F.living('hero').find(h => h !== W[3]) || W[4]; T.push(T[3] + 0.001); }
  let d = 1; P.push([1.2, 52, far * 0.45, 'lin', 22], [1.3, 56, sfkGy(a, W[0], 1), 'out', 0]); fl.push([1.2, 0]); const kick = i => { const g = W[i], gy = sfkGy(a, g, 1), t = T[i]; P.push([t - 0.1, g.x - d * 66, gy, 'lin', 8], [t, g.x - d * 26, gy, 'in', 3], [t + 0.12, g.x + d * 30, gy + 3, 'out', 0]); K.push([t - 0.1, 'kkA', 0.08], [t, i % 2 ? 'kkB2' : 'kkB', 0.05, 'in'], [t + 0.1, 'kkC', 0.08, 'out']); };
  kick(0); if ((W[1].x - W[0].x) * d < 24) { P.push([T[0] + G[0] * 0.5, W[0].x + d * 74, sfkGy(a, W[0], 4), 'out']); fl.push([T[0] + G[0] * 0.5, d > 0 ? 1 : 0]); d = -d; } kick(1);
  // the second time round, the way he's going
  const s = T[1] + 0.12, e = T[2] - 0.12, A = d > 0 ? 588 : 52, B = d > 0 ? 52 : 588, at = k => lerp(s, e, k); P.push([at(0.2), A, far * 0.55, 'lin', 16], [at(0.32), A - d * 16, far, 'lin', 46], [at(0.7), B + d * 40, far, 'lin', 60], [at(0.84), B, far * 0.5, 'lin', 24]); fl.push([at(0.22), d > 0 ? 1 : 0], [at(0.82), d > 0 ? 0 : 1]); roll.push([at(0.24), at(0.8), d > 0 ? -1 : 1]);
  kick(2); if ((W[3].x - W[2].x) * d < 24) { P.push([T[2] + G[2] * 0.5, W[2].x + d * 70, sfkGy(a, W[2], 4), 'out']); fl.push([T[2] + G[2] * 0.5, d > 0 ? 1 : 0]); d = -d; } kick(3); P.push([T[3] + 0.34, clamp(W[3].x + d * 74, 40, 600), sfkGy(a, W[3], 4), 'out']);
  const busy = (x, y) => K.some(k => k[0] > x - 0.09 && k[0] < y + 0.02); let i = 0; for (let t = 0.12; t < T[3] - 0.12; t += 0.07) if (!T.some(q => t + 0.07 > q - 0.12 && t < q + 0.12)) K.push([t + 0.07, 'rn' + (1 + (i++ % 4)), 0.07]); void busy;
  sfkSet(F, a, K, T.map((t, j) => sfkB(a, t, W[j], Object.assign({ kprK: j }, j >= 3 ? KPR_HV : KPR_MD, { str: j >= 3 ? 0.95 : 0.56 }))), { P, fl, roll, T, far, end: d, home: { at: 0.56, dur: 0.9, steps: 6 } });
}
function kprPolishPlan(F, a) {
  const u = a.actor, lit = bmLit(F, u), g = sfkOne(a), w = jgBeat(F, a, KPR_BT.kprPolish), T = 1.5 + w, fz = T - (lit ? 0.72 : 0.5), gy = sfkGy(a, g, 1), K = [[0.2, 'poA', 0.18]]; for (let t = 0.32, i = 0; t < fz - 0.24; t += 0.14) K.push([t + 0.1, i++ % 2 ? 'poA' : 'poB', 0.1]);
  K.push([fz - 0.02, 'poC', 0.12, 'out'], [T - 0.1, 'poD', 0], [T, 'poT', 0.06, 'in']);
  sfkSet(F, a, K, [sfkB(a, T, g, Object.assign({ kprP: true }, KPR_HV, { str: lit ? 1.35 : 1.25 }))], { P: [[0.2, u.x, 0], [fz, u.x - 6, 0], [T - 0.13, u.x - 40, gy * 0.5, 'lin'], [T - 0.12, g.x + 176, gy, 'lin'], [T, g.x + KPR_HIT.crank, gy, 'in']], fl: [[0, 1]], hid: [[fz + 0.05, T - 0.09]], fz, lit, home: { at: 0.6, dur: 0.72, back: true, steps: 5 } });
}
function kprHeadsPlan(F, a) {
  const u = a.actor, lit = bmLit(F, u), W = jgWho(F, a, lit ? 4 : 3), G = jgBeat(F, a, KPR_BT.kprHeads), T = [1.5 + G[0]]; T.push(T[0] + G[1]); T.push(T[1] + G[2]); if (lit) T.push(T[2] + 0.72); const K = [], n = T.length;
  K.push([0.36, 'wd1', 0.2], [T[0] - 0.62, 'wd2', 0.16], [T[0] - 0.44, 'bkA', 0.14, 'out'], [T[0] - 0.3, 'bkB', 0.07, 'in']); T.forEach((t, i) => { if (i >= 3) { K.push([t - 0.3, 'chA', 0.14, 'out'], [t - 0.1, 'chB', 0.08, 'in']); return; } const nx = T[i + 1]; if (!nx || i >= 2) return; let j = 0; for (let s = t + 0.05; s < nx - 0.34; s += 0.075) K.push([s + 0.075, 'wd' + (1 + (j++ % 4)), 0.075]); K.push([nx - 0.26, 'bkA', 0.08, 'out'], [nx - 0.18, 'bkB', 0.07, 'in']); });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ kprG: i, kprW: i === n - 1 }, i === n - 1 ? KPR_HV : KPR_MD, { str: i === n - 1 ? 1.0 : 0.76 }))), { P: [[0.4, u.x, 0]], fl: [[0, 1]], T, W, lead: T.slice(0, 3), chain: lit ? T[3] : null, carry: (h, s) => { let up = 0; T.slice(0, 3).forEach((t, i) => { const d = s - t; if (d > 0 && d < 0.3 && W[i] !== h) up = Math.max(up, 11 * Math.sin(Math.PI * d / 0.3)); }); return { dx: 0, up, dy: 0 }; }, home: { at: 0.6, dur: 0.3 } });
}
// up the stairs, and down them another way
function kprRailPlan(F, a) {
  const u = a.actor, lit = bmLit(F, u), H = F.living('hero').slice().sort((p, q) => p.x - q.x), w = jgBeat(F, a, KPR_BT.kprRail), T0 = 2.0 + w, far = KPR_WALL - u.y, R = sfkRow(F), y0 = R.cy + 12 - u.y, T = [T0]; H.forEach((h, i) => { if (i) T.push(T[i - 1] + clamp((h.x - H[i - 1].x) / 300, 0.3, 0.52)); }); const X = h => h.x - 62, K = [], P = [[0.14, u.x, 0], [0.4, 590, far * 0.7, 'lin'], [0.52, 600, far, 'lin', 40], [0.86, 596, far, 'lin', 330]];
  kprRun(K, 0.1, 0.86); K.push([1.0, 'slA', 0], [T0 - 0.1, 'slA', 0]); const slope = x => clamp((KPR_RX(H) - x) * 0.34, 0, 400); P.push([T0 - 0.74, -90, y0, 'lin', 300]); for (const k of [0.4, 0.7]) { const x = lerp(-90, X(H[0]), k); P.push([lerp(T0 - 0.74, T0, k), x, y0, 'lin', kprRailY(H, x)]); } T.forEach((t, i) => { P.push([t, X(H[i]), y0, 'lin', kprRailY(H, X(H[i]))]); K.push([t - 0.03, 'slB', 0.06, 'in'], [t + 0.14, 'slA', 0.1]); }); const last = T[T.length - 1], ex = X(H[H.length - 1]); void slope;
  P.push([last + 0.24, ex + 110, y0, 'lin', kprRailY(H, ex + 110)], [last + 0.44, ex + 196, y0 * 0.7, 'out', 26], [last + 0.6, Math.max(u.x - 26, ex + 224), y0 * 0.4, 'in', 0], [last + 0.8, Math.max(u.x - 20, ex + 230), y0 * 0.4]); K.push([last + 0.26, 'slB', 0.1], [last + 0.42, 'jpA', 0.1], [last + 0.6, 'ldA', 0.06, 'in'], [last + 0.8, 'ldA', 0]);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, H[i], Object.assign({ kprR: i }, KPR_MD, { str: lit ? 1.12 : 0.92, big: i === T.length - 1 }))), { P, fl: [[0, 1], [0.12, 1]], T, lit, ids: H.map(h => h.id), hid: [[0.86, T0 - 0.72]], rail: [0.5, last + 0.7], past: true, home: { at: 0.86, dur: 0.6, steps: 3, back: true } });
}
const KPR_RX = H => H[H.length - 1].x + 70;
// how high the rail is over the row's own line: steep on the left, nearly level where they stand, and a turned-up end
const kprRailY = (H, x) => { const a = H[0].x - 20, b = H[H.length - 1].x + 60; return x < a ? 22 + 0.0062 * (a - x) * (a - x) + 0.16 * (a - x) : x < b ? lerp(22, 15, (x - a) / (b - a)) : 15 + 0.003 * (x - b) * (x - b); };
function kprShutPlan(F, a) {
  const u = a.actor, lit = bmLit(F, u), g = sfkOne(a), [w, gap] = jgBeat(F, a, KPR_BT.kprShut), T = 1.75 + w, T2 = T + gap, gy = sfkGy(a, g, 0), far = KPR_WALL - u.y, X1 = g.x + 106, X2 = Math.max(24, g.x - 100), K = []; kprRun(K, 0.1, 0.4);
  K.push([0.5, 'poD', 0], [T - 0.36, 'ovA', 0], [T - 0.12, 'ovA2', 0.2], [T, 'crD', 0.07, 'in'], [T + 0.14, 'crE', 0.1], [T2 - 0.34, 'crA', 0], [T2 - 0.12, 'crA2', 0.18], [T2, 'crB', 0.07, 'in'], [T2 + 0.13, 'crC', 0.1, 'out']);
  sfkSet(F, a, K, [sfkB(a, T, g, Object.assign({ kprS: 0 }, KPR_MD, { str: 0.8 })), sfkB(a, T2, g, Object.assign({ kprS: 1 }, KPR_HV, { str: lit ? 1.3 : 1.1 }))], { P: [[0.12, u.x, 0], [0.42, 556, far + 8, 'lin'], [0.6, 556, far + 8], [0.62, X1, gy - 3, 'lin'], [T - 0.1, X1 + 6, gy - 3], [T, X1 - 6, gy, 'in'], [T + 0.24, X1, gy - 2], [T + 0.3, X2, gy - 3, 'lin'], [T2 - 0.1, X2 - 4, gy - 3], [T2, X2 + 4, gy, 'in']], fl: [[0, 1], [T + 0.31, 0]], hid: [[0.46, T - 0.42], [T + 0.24, T2 - 0.4]], doors: [{ x: X1, y: g.y - 6, up: T - 0.44, dn: T + 0.2 }, { x: X2, y: g.y - 6, up: T2 - 0.42, dn: T2 + 0.7 }], slam: T - 0.72, far: KPR_WALL, home: { at: 0.72, dur: 0.86, steps: 5 } });
}
function kprTeaPlan(F, a) {
  const u = a.actor, lit = bmLit(F, u), g = sfkOne(a); u.mem.tea = (u.mem.tea || 0) + 1;
  a.sf = { P: [[0.3, u.x, 0], [lit ? 1.9 : 0.4, u.x, 0], ...(lit ? [[2.4, g.x + 62, sfkGy(a, g, 0), 'walk'], [3.1, g.x + 62, sfkGy(a, g, 0)], [3.7, u.x, 0, 'walk']] : [])], fl: [[0, 1]], tea: true, lit, id: g.id, home: { at: 99, dur: 1 } }; jgLead(a, (a.sf.K = [[0.24, 'teA', 0.2], [0.6, 'teA', 0], [0.8, 'teP', 0.18], [1.2, 'teP', 0], [1.42, 'teD', 0.2], [1.8, 'teD', 0], ...(lit ? [[2.0, 'teA', 0.2], [2.5, 'teO', 0.2], [3.1, 'teO', 0], [3.7, 'teA', 0.2]] : [[1.96, 'teA', 0.2]])])); a.move = Object.assign({}, a.move, { end: lit ? 4.1 : 2.5 });
  se5Due(F, a.t0 + 1.62, () => { if (u.down) return; const n = Math.min(u.hpMax - u.hp, Math.round(u.hpMax * 0.04)); if (n > 0) { u.hp += n; fightEmit(F, 'heal', { unit: u, heal: n }); } }); if (lit) se5Due(F, a.t0 + 2.9, () => { if (u.down || g.down) return; fightGain(g, 99); fightEmit(F, 'kprCup', { unit: g, by: u }); });
}
// ---- up at the top
function kprBeamPlan(F, a) {
  const u = a.actor, lit = bmLit(F, u), W = jgWho(F, a, 3), G = jgBeat(F, a, KPR_BT.kprBeam), T = [1.6 + G[0]]; T.push(T[0] + G[1]); T.push(T[1] + G[2]); const K = [], P = [[0.12, u.x, 0], [0.46, 398, 222 - u.y, 'lin'], [T[0] - 0.62, 388, 222 - u.y, 'out']], fl = [[0, 1]], D = []; kprRun(K, 0.1, 0.42); K.push([0.56, 'puA', 0.14], [T[0] - 0.86, 'puA', 0], [T[0] - 0.62, 'puB', 0.16, 'in']);
  let px = 398; T.forEach((t, i) => { const g = W[i], gy = sfkGy(a, g, 1), d = i ? (px > g.x + 8 ? 1 : px < g.x - 8 ? -1 : D[i - 1] * -1) : 1; D.push(d); const go = t - Math.min(0.42, i ? t - T[i - 1] - 0.1 : 0.42); fl.push([go, d > 0 ? 1 : 0]); P.push([go, i ? P[P.length - 1][1] : 388, i ? P[P.length - 1][2] : 222 - u.y], [t - 0.1, g.x + d * 140, gy, 'lin'], [t, g.x + d * KPR_HIT.crank, gy, 'in'], [t + 0.12, g.x + d * 98, gy, 'out']); K.push([go + 0.08, 'dgA', 0.08], [t - 0.1, 'dgB', 0.1], [t, 'crB', 0.07, 'in'], [t + 0.12, 'crC', 0.09, 'out']); px = g.x + d * 112; });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ kprB: i }, i === 2 ? KPR_HV : KPR_MD, { str: i === 2 ? 1.0 : 0.74 }))), { P, fl, T, D, lit, shove: T[0] - 0.62, home: { at: 0.6, dur: 0.76, steps: 5 } });
}
function kprStormPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, KPR_BT.kprStorm), T = 2.6 + w, gy = sfkGy(a, g, 1), K = [], y1 = 236 - u.y; kprRun(K, 0.1, 0.44); K.push([0.62, 'drA', 0.12], [0.84, 'drB', 0.12, 'in']); for (let t = 1.0, i = 0; t < T - 0.5; t += 0.2) K.push([t + 0.2, i++ % 2 ? 'stA' : 'stB', 0.2]); K.push([T - 0.34, 'ovA', 0.16], [T - 0.1, 'ovA2', 0.2], [T, 'crD', 0.07, 'in'], [T + 0.14, 'crE', 0.12, 'out']);
  sfkSet(F, a, K, [sfkB(a, T, g, Object.assign({ kprD: true }, KPR_HV, { str: 1.6, wt: 15 }))], { P: [[0.12, u.x, 0], [0.46, 578, y1, 'lin'], [0.98, 578, y1], [T - 0.42, g.x + 158, gy, 'lin'], [T - 0.12, g.x + 162, gy, 'out'], [T, g.x + KPR_HIT.down, gy, 'in']], fl: [[0, 1], [0.44, 0], [0.92, 1]], open: 0.84, T, carry: (h, s, z) => { const k = smooth(clamp((s - 1.0) / 0.6, 0, 1)) * (1 - smooth(clamp((z < 0 ? 0 : z - 0.5) / 0.5, 0, 1))); return { dx: -7 * k - 2 * k * Math.sin(s * 5 + h.x), up: 0, dy: 0 }; }, home: { at: 0.7, dur: 0.8, steps: 5, back: true } });
}
// ---- all the way up. She's been standing on it the whole time
const KPR_IN = 4.1;
function kprTopPlan(F, a) {
  const u = a.actor, K = [[0.36, 'wd1', 0.2]]; let j = 0; for (let s = 0.5; s < 2.7; s += lerp(0.12, 0.06, clamp((s - 0.5) / 1.4, 0, 1))) K.push([s + 0.1, 'wd' + (1 + (j++ % 4)), 0.07]);
  K.push([3.0, 'ldA', 0.08, 'in'], [3.3, 'wd1', 0.2], [KPR_IN + 0.2, 'wd2', 0.2], [KPR_IN + 0.9, 'awe', 0.4], [7.1, 'awe', 0], [7.4, 'spA', 0.3], [7.6, 'spB', 0.16], [7.8, 'spA', 0.16], [8.0, 'spB', 0.16], [8.2, 'spA', 0.16], [8.5, 'awe', 0.3], [9.2, 'awe', 0], [9.5, 'idle', 0.3]);
  a.sf = { P: [[KPR_IN + 0.8, u.x, 0], [KPR_IN + 1.5, u.x - 26, -4, 'walk'], [9.2, u.x - 26, -4], [9.8, u.x, 0, 'walk']], fl: [[0, 1]], rise: 0.7, top: 2.95, inn: KPR_IN, home: { at: 99, dur: 1 } }; jgLead(a, a.sf.K = K.sort((p, q) => p[0] - q[0])); a.move = Object.assign({}, a.move, { end: 10.0 });
  se5Due(F, a.t0 + 0.7, () => { if (!u.down) { F.kprN = KPR_TOP + 1; fightEmit(F, 'kprRise', { unit: u }); } }); se5Due(F, a.t0 + KPR_IN, () => { if (!u.down) kprLight(F, u); });
}
function kprLight(F, u) { F.kprHalf = true; F.kprLeft = KPR_TURNS; F.kprN = KPR_TOP + 1; if (F.bm) { F.bm.mul = 2; F.bm.dark = 0; if (F.bm.who) F.bm.who.bmM = null; } fightEmit(F, 'kprIn', { unit: u }); }
// ---- the whole tower, from the bottom step up, and the lamp last. One thing leads to the next: he puts the lights out (dark), goes down the chain (off) and up all the stairs
// (out..back), and round the dark room with the crank. Every hit fills the lamp a sixth. When it's full he winds it round (wind) till it's pointing at them (one), jumps up in front
// of it, black against it (up), and comes down on everybody (all)
function kprUltPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 6), G = jgBeat(F, a, KPR_BT.kprUlt), T = [5.9], far = KPR_WALL - u.y, R = sfkRow(F); for (const q of G) T.push(T[T.length - 1] + q); const z = T[5], S = { chain: 0.86, dark: 1.12, off: 1.5, out: 2.0, back: T[0] - 0.72, wind: z + 0.74, one: z + 2.9, up: z + 3.86, all: z + 4.9 };
  const K = [[0.2, 'caA', 0.2], [0.44, 'caB', 0.14], [0.6, 'caA', 0.14], [0.84, 'cnA', 0.2], [S.dark - 0.04, 'cnA', 0], [S.dark + 0.02, 'cnB', 0.06, 'in'], [S.dark + 0.2, 'cnA', 0.14], [S.off - 0.1, 'cnA', 0], [S.off, 'cnB', 0.1]], P = [[0.3, u.x, 0], [0.86, 560, 238 - u.y, 'walk'], [S.off - 0.06, 560, 238 - u.y], [S.off + 0.06, 580, 236 - u.y, 'out', 14], [S.off + 0.4, 584, 236 - u.y, 'in', -210], [S.back - 0.04, 620, far, 'lin', 40], [S.back, 640, far, 'lin', 40]], fl = [[0, 1], [0.3, 0], [0.84, 1]], roll = []; let d = -1;
  // he comes in at the right, and every time round it's a bit sooner. d: which way he's going when he comes through
  T.forEach((t, i) => { const g = W[i], gy = sfkGy(a, g, 1), was = i ? T[i - 1] : S.back, X = i % 2 ? KPR_HIT.kick : KPR_HIT.crank; if (i) d = -d; const s = i ? was + 0.1 : was, A = d < 0 ? 612 : 28, h = i ? 30 : 40; if (i) P.push([lerp(s, t, 0.46), A, far * 0.6, 'lin', h], [lerp(s, t, 0.6), A + d * 14, far * 0.4, 'lin', h * 0.8]); fl.push([i ? lerp(s, t, 0.44) : 0.9, d < 0 ? 1 : 0]); if (i) roll.push([lerp(s, t, 0.3), lerp(s, t, 0.62), d]); P.push([t - 0.08, g.x - d * (X + 34), gy, 'lin', 4], [t, g.x - d * X, gy, 'in', 0], [t + 0.1, g.x + d * 20, gy + 5, 'lin']); let n = 0; for (let q = s; q < t - 0.14; q += 0.06) K.push([q + 0.06, 'rn' + (1 + (n++ % 4)), 0.06]); K.push([t - 0.08, i % 2 ? 'dgB' : 'swA', 0.06], [t, i % 2 ? 'crB' : 'swB', 0.05, 'in'], [t + 0.1, i % 2 ? 'crC' : 'swC', 0.07, 'out']); });
  // home, the crank in its ring, and round
  const e = clamp(W[5].x + d * 90, 50, 600); P.push([z + 0.24, e, far * 0.4, 'lin', 8], [S.wind - 0.1, u.x, 0, 'lin'], [S.one + 0.36, u.x, 0]); fl.push([z + 0.22, e > u.x ? 1 : 0], [S.wind - 0.16, 1]); let n = 0; for (let q = z + 0.12; q < S.wind - 0.16; q += 0.06) K.push([q + 0.06, 'rn' + (1 + (n++ % 4)), 0.06]); K.push([S.wind, 'wd1', 0.1, 'in']);
  for (let q = S.wind + 0.06, i = 1; q < S.one - 0.06; q += lerp(0.15, 0.06, clamp((q - S.wind) / 1.3, 0, 1))) K.push([q + 0.1, 'wd' + (1 + (i++ % 4)), 0.08]); K.push([S.one, 'wd1', 0.08, 'in'], [S.one + 0.36, 'wd1', 0], [S.one + 0.54, 'crG', 0.16]); for (let q = S.one + 0.58, i = 0; q < S.up - 0.16; q += 0.075) K.push([q + 0.075, 'rn' + (1 + (i++ % 4)), 0.075]);
  // up in front of the glass, where he stops, and down
  P.push([S.one + 0.56, u.x, 0], [S.up - 0.08, 384, -4, 'lin'], [S.up + 0.02, 372, -6, 'out'], [S.up + 0.4, 326, 218 - u.y, 'out', 46], [S.all - 0.2, 321, 218 - u.y, 'lin', 54], [S.all, R.cx + KPR_HIT.down, R.cy - u.y + 2, 'in', 0]); K.push([S.up - 0.04, 'ldA', 0.08], [S.up + 0.16, 'jpA', 0.14, 'out'], [S.all - 0.3, 'ovA2', 0.34], [S.all - 0.16, 'ovA2', 0], [S.all, 'crD', 0.06, 'in'], [S.all + 0.14, 'crE', 0.12, 'out']);
  const L = T.map((t, i) => sfkB(a, t, W[i], Object.assign({ kprU: i }, KPR_LT, { str: 0.5 }))), H = F.living('hero'); for (const h of H) L.push(sfkB(a, S.one, h, Object.assign({ crash: true, kprE: true, el: 'light' }, KPR_MD, { str: H.length > 1 ? 0.5 : 0.8, big: true }))); for (const h of H) L.push(sfkB(a, S.all, h, Object.assign({ crash: true, kprAll: true }, KPR_HV, { str: H.length > 1 ? 1.25 : 1.45, wt: 15 })));
  sfkSet(F, a, K, L, Object.assign(S, { P, fl, roll, T, z, W, hid: [[S.off + 0.4, S.back]], ult: true, home: { at: 2.0, dur: 0.9, steps: 5, back: true } }));
}
const KPR_ONE = [{ at: 1.2, input: 'guard', wt: 10, str: 1, big: true, keys: [] }], kprBare = n => Array.from({ length: n }, (_, i) => Object.assign({}, KPR_ONE[0], { at: 1 + i * 0.4 }));
Object.assign(MOVES, {
  kprCrank: { name: 'Crank', who: 'keeper', ranged: true, delay: 1.1, camTall: 140, prep: kprCrankPlan, lead: [], blows: kprBare(2), tail: [[0.3, 'crE', 0], [0.6, 'crG', 0.22], [1.2, 'idle', 0.3]], end: 1.45 },
  kprTen: { name: 'Ten Times a Day', who: 'keeper', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.15, camTall: 140, prep: kprTenPlan, lead: [], blows: kprBare(4), tail: [[0.12, 'kkC', 0], [0.34, 'rnE', 0.12, 'out'], [0.6, 'rnE', 0], [1.5, 'idle', 0.3]], end: 1.6 },
  kprPolish: { name: 'Brass Polish', who: 'keeper', ranged: true, delay: 1.1, camTall: 140, prep: kprPolishPlan, lead: [], blows: KPR_ONE, tail: [[0.16, 'poT', 0], [0.5, 'crG', 0.22], [1.2, 'idle', 0.3]], end: 1.45 },
  kprHeads: { name: 'Mind Your Heads', who: 'keeper', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, camTall: 210, prep: kprHeadsPlan, lead: [], blows: kprBare(3), tail: [[0.2, 'wd1', 0.1], [0.5, 'wd2', 0.12], [1.1, 'idle', 0.3]], end: 1.35 },
  kprRail: { name: 'The Railings', who: 'keeper', ranged: true, spread: 'row', mix: true, delay: 1.2, camTall: 170, prep: kprRailPlan, lead: [], blows: KPR_ONE, tail: [[0.9, 'ldA', 0], [1.3, 'idle', 0.3]], end: 1.55 },
  kprShut: { name: 'Shutters', who: 'keeper', ranged: true, delay: 1.15, camTall: 170, prep: kprShutPlan, lead: [], blows: kprBare(2), tail: [[0.3, 'crC', 0], [0.66, 'crG', 0.22], [1.4, 'idle', 0.3]], end: 1.65 },
  kprTea: { name: 'A Cup of Tea', who: 'keeper', ranged: true, bare: true, delay: 0.6, prep: kprTeaPlan, lead: [], blows: [], tail: [], end: 2.5 },
  kprTop: { name: 'THE LAMP ROOM', who: 'keeper', ranged: true, bare: true, hint: 'He winds it all the way up', delay: 0.6, prep: kprTopPlan, lead: [], blows: [], tail: [], end: 10 },
  kprBeam: { name: 'Lighting Up', who: 'keeper', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.15, camTall: 170, prep: kprBeamPlan, lead: [], blows: kprBare(3), tail: [[0.3, 'crC', 0], [0.6, 'crG', 0.22], [1.3, 'idle', 0.3]], end: 1.55 },
  kprStorm: { name: 'Storm Door', who: 'keeper', el: 'wind', ranged: true, delay: 1.2, camTall: 150, prep: kprStormPlan, lead: [], blows: KPR_ONE, tail: [[0.4, 'crE', 0], [0.8, 'crG', 0.24], [1.5, 'idle', 0.3]], end: 1.7 },
  kprUlt: { noCounter: true, name: 'LIGHTING-UP TIME', who: 'keeper', ult: true, ranged: true, spread: 'row', mix: true, wild: true, delay: 1.5, camTall: 220, prep: kprUltPlan, lead: [], blows: kprBare(8), tail: [[0.4, 'crC', 0], [0.7, 'crG', 0.24], [0.96, 'slpA', 0.12, 'in'], [1.5, 'slpA', 0], [2.2, 'idle', 0.3]], end: 3.0 },
});
function kprAi(F, u) {
  const m = u.mem, k = u.hp / u.hpMax, row = F.living('hero').length > 1;
  if (k <= KPR_HALF && !u.kprHalf) { u.kprHalf = true; return sfkSay(u, 'kprTop'); } if (F.kprHalf && k <= KPR_LAST && !m.kprUlt) { m.kprUlt = true; return sfkSay(u, 'kprUlt'); }
  if (F.kprHalf) { if (!m.kprB1) { m.kprB1 = 1; return sfkSay(u, 'kprBeam'); } return sfkPick(F, u, [['kprBeam', 1.3], ['kprStorm', 1.2], ['kprCrank', 1], ['kprTen', 1.1], ['kprPolish', 1], ['kprShut', 0.7]]); }
  if (!m.n) return sfkSay(u, 'kprCrank'); if (kprRoom(F) === 1 && !m.tea && k < 0.97) return sfkSay(u, 'kprTea');
  return sfkPick(F, u, [['kprCrank', 1.1], ['kprTen', 1.2], ['kprPolish', 1], ['kprHeads', 1.3], ['kprRail', row && sfkAgo(u, 'kprRail') > 2 ? 1.2 : 0], ['kprShut', 1]]);
}
KITS.keeper = { name: 'The Keeper', art: 'keeper', boss: true, hp: 44000, stats: { str: 112, mag: 70, def: 32, res: 34, spd: 40, eva: 0 }, stagger: 100, weak: ['frost'], resist: ['light'], immune: ['sleep', 'frozen', 'confused', 'doom'], pickY: 56, pulNo: true, sfkNo: true,
  moves: ['kprCrank', 'kprTen', 'kprPolish', 'kprHeads', 'kprRail', 'kprShut', 'kprTea', 'kprTop', 'kprBeam', 'kprStorm', 'kprUlt'], ai: kprAi,
  // somebody has done something in the light. It's her
  bmHit(F, u) { if (!F.kprHalf || F.kprOut || F.kprLeft <= 0 || F.kprTk === F.bm.n) return; F.kprTk = F.bm.n; F.kprLeft--; fightEmit(F, 'kprBurn', { unit: u, left: F.kprLeft }); } };

// ---------------------------------------------------------------- the rule
BM_KINDS.add('keeper');
{
  const mf0 = makeFight; makeFight = function (def) {
    const F = mf0.apply(this, arguments), u = F.units.find(kprIs); if (!u) return F; F.kprN = def.kprN || 0; F.kprHalf = false; F.kprOut = false; F.kprLeft = 0; F.kprTk = -1;
    if (def.kprHalf) { u.kprHalf = true; u.mem.kprB1 = 0; const E = F.events.slice(); kprLight(F, u); F.events = E; if (def.kprLeft != null) F.kprLeft = def.kprLeft; } return F;
  };
  const fr0 = fightResolve; fightResolve = function (F, a, b) { const r = fr0.apply(this, arguments); if (kprIs(a.actor) && b.def && b.def.kprW && b.grade && !b.kprSeen) { b.kprSeen = true; const h = b.tgt || a.target; if (b.grade === 'clean' && h && !a.actor.down) { a.kprStop = h.id; fightEmit(F, 'kprStop', { unit: a.actor, by: h, at: b.L }); } } return r; };
  // he winds it; or somebody has stopped him, and it goes their way
  const fe0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor; if (a && kprIs(u) && !a.kprWd && !u.down && a.id !== 'kprTop' && !F.kprOut) { a.kprWd = true; const h = a.kprStop != null && F.units.find(q => q.id === a.kprStop); if (h && !h.down) bmToward(F, h, 1); else if (h == null || !h) { if (!F.kprHalf) F.kprN = Math.min(KPR_TOP, F.kprN + 1); bmToward(F, u, 1); fightEmit(F, 'kprWind', { unit: u, n: F.kprN }); } }
    return fe0.apply(this, arguments);
  };
  // the last of her: the turn waits for it
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const r = fu0.apply(this, arguments); if (F.kprHalf && !F.kprOut && F.kprLeft <= 0 && F.bm) { const a = F.act; if (a && !a.done) return r; const u = kprHim(F) || F.units.find(q => q.kind === 'nell'); F.kprOut = true; F.bm.dark = 1e9; if (a) a.endT = Math.max(a.endT || 0, F.t + 3.2); fightEmit(F, 'kprOut', { unit: u, by: a && a.actor }); }
    if (F.over === 'won' && F.kprHalf && !F.kprKept) { F.kprKept = true; if (typeof App !== 'undefined' && App.runKind && App.runKind !== 'lesson' && typeof Bank !== 'undefined' && Bank.story) { Bank.story.a5Light = F.kprLeft; Bank.save(); } } return r;
  };
  sfkFights('keeper', 'The Keeper', { low: 0.17, x: 462 }); for (const k of ['keeper', 'keeperAct', 'keeperLow', 'keeperOne']) if (FIGHTS[k]) FIGHTS[k] = Object.assign({}, FIGHTS[k], { field: 'lamproom', act: 3, area: 5 }); for (const k of ['keeperLow', 'keeperOne']) if (FIGHTS[k]) FIGHTS[k] = Object.assign({}, FIGHTS[k], { kprHalf: true });
  if (FIGHTS.keeperAct) { FIGHTS.keeperUp = Object.assign({}, FIGHTS.keeperAct, { kprHalf: true }); FIGHTS.keeperTea = Object.assign({}, FIGHTS.keeperAct, { kprN: 2 }); FIGHTS.keeperDim = Object.assign({}, FIGHTS.keeperAct, { kprHalf: true, kprLeft: 1, bmAt: 1 }); FIGHTS.keeperLit = Object.assign({}, FIGHTS.keeperAct, { bmAt: 1, kprN: 5 }); }          // (for looking at: her in it already; the kitchen; the last of her; him in the light)
}
