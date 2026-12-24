'use strict';
// THE SHIPWRIGHT (elite, area 5 act 2, plan 77 item 15): her moves, her rule, her mind (data and engine only). Drawn in shipwright.js, effects in shipwright-fx.js. Names start with spw.
//
// She can't stand next to a pile of wood without making something of it. She's got half a ship behind her and she'd like to get back to it.
//
// HER RULE: SHE'S BUILDING SOMETHING. What she builds stands beside her and is a target of its own (kind spwork).
//  - at the end of each of her turns she knocks another piece onto it. The rest is there in chalk, so you can see what it's going to be. Three pieces and it works;
//  - an attack on it knocks a piece off. Every press clean, and it's two. With less than three it stops working, with none it's gone and she starts on something else;
//  - A Wall: she takes half. The Swing-saw, the Catapult and the Rocking Horse take turns of their own;
//  - nothing she makes lasts: two goes for the saw and the horse, one for the catapult (it's fired itself), three of her turns for the wall;
//  - whoever she nails to the deck can't Trade places or be moved until they've had a turn (u.trStuck), and each nail that goes in makes that turn come a little later;
//  - on the Raft you can trade her for a plank: 2 Focus, and a piece comes off (RFE_TRADES.spwPlank).
//
//   spwHammer   Hammer          over her shoulder, both feet off the floor, and down
//   spwNail     Nail Down       five nails round somebody's boots: two in front, over the top, two behind, and back over for the last one
//   spwPlane    Plane           up and down the deck with a big plane, through everybody's shins (her one sweep)
//   spwMeasure  Measure Twice   a thumb up at you. And again. Then she throws the mallet, exactly there
//   spwOffcuts  Offcuts         kicks three bits of wood up in the air and hits them with the flat of a saw
//   spwFin      The Launch      (once, under 30%) under the sheet with it. It's a whole ship
//   spwSaw spwCata spwHorse     what the things do
//
const SPW_LOW = 0.3, SPW_FULL = 3, SPW_WALL = 0.5, SPW_LATE = 0.07, SPW_AT = { x: -72, y: -14 }, spwIs = u => !!u && u.kind === 'shipwright';
// what she can make. goes: how many times it works before it's worn out
const SPW_THINGS = [{ id: 'wall', name: 'The Wall', goes: 3 }, { id: 'saw', name: 'The Swing-saw', goes: 2, move: 'spwSaw' }, { id: 'cata', name: 'The Catapult', goes: 1, move: 'spwCata' }, { id: 'horse', name: 'The Rocking Horse', goes: 2, move: 'spwHorse' }];
const SPW_BT = { spwHammer: [0.16, 0.62, 1.2], spwNail: [[0.34, 0.72, 0.34, 0.86], [0.52, 0.64, 0.34, 1.16], [0.34, 1.04, 0.52, 0.68]], spwPlane: [[0.1, 0.72, 1.02], [0.5, 1.06, 0.7], [0.3, 0.7, 0.7]], spwMeasure: [[0.5, 0.3], [0.34, 1.0], [0.86, 0.56]], spwOffcuts: [[0.1, 0.56, 0.98], [0.4, 0.94, 0.52], [0.2, 0.7, 0.7]], spwFin: [[0.72, 1.08, 0.64], [1.02, 0.66, 0.9], [0.66, 0.84, 1.16]], spwSaw: [[0.0, 1.1], [0.5, 0.86], [0.24, 1.4]], spwCata: [[0.1, 0.66, 1.3], [0.4, 1.0, 1.0], [0.0, 0.62, 1.7]], spwHorse: [0, 1, 2] };
const spwMv = (name, prep, more) => Object.assign({ name, who: 'shipwright', ranged: true, delay: 1, prep, lead: [], blows: RFE_B1, tail: [], end: 1, camTall: 130 }, more || {}), spwHome = o => Object.assign({ at: 0.42, dur: 0.56, steps: 3, back: true }, o || {});
const spwWork = (F, u) => F.units.find(q => q.kind === 'spwork' && q.spwOf === u.id) || null, spwN = (F, u) => { const w = spwWork(F, u); return w && !w.down ? w.hp : 0; }, spwUp = (F, u) => spwN(F, u) >= SPW_FULL;

// home again, and if it isn't finished another piece goes on. H: how long after the last hit she's back. T: poses on the way
function spwTail(F, a, T, H) {
  const on = !a.actor.spwLast && !spwUp(F, a.actor), L = T.concat(on ? [[H + 0.2, 'bdA', 0.18], [H + 0.32, 'bdA2', 0.1], [H + 0.4, 'bdB', 0.06, 'in'], [H + 0.56, 'bdB', 0], [H + 0.8, 'idle', 0.22]] : [[H + 0.24, 'idle', 0.22]]);
  a.move = Object.assign({}, a.move, { tail: L, end: H + (on ? 0.84 : 0.28) }); a.spwAt = on ? H + 0.4 : null;
}
// w: how long she stands there with it behind her. The jump itself is always the same
function spwHammerPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, SPW_BT.spwHammer), gy = sfkGy(a, g, 1), X = g.x + 64, T = 1.42 + w, K = [[0.22, 'rn', 0.2], [0.76, 'rn', 0], [0.98, 'hmA', 0.2], [T - 0.52, 'hmA', 0], [T - 0.4, 'hmA2', 0.11], [T - 0.28, 'hmJ', 0.1, 'out'], [T - 0.1, 'hmJ2', 0.16], [T, 'hmB', 0.08, 'in'], [T + 0.12, 'hmB2', 0.1, 'out'], [T + 0.24, 'hmB2', 0]];
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 12, str: 1.5, big: true, spwH: true })], { P: [[0.18, u.x, 0], [0.84, X + 34, gy, 'walk'], [T - 0.38, X + 34, gy], [T, X, gy, 'lin', 0, 54], [T + 0.2, X + 4, gy, 'out']], fl: [[0, 1]], heft: [[0.98, T - 0.52]], home: spwHome() }); spwTail(F, a, [[0.4, 'hmB2', 0], [0.56, 'rn', 0.16], [0.98, 'rn', 0]], 0.98);
}
// G: between one nail and the next. She goes over their head between the second and the third, and again before the fifth
function spwNailPlan(F, a) {
  const u = a.actor, g = sfkOne(a), G = jgBeat(F, a, SPW_BT.spwNail), gy = sfkGy(a, g, 2), T = [1.1]; for (const x of G) T.push(T[T.length - 1] + x); const [t1, t2, t3, t4, t5] = T, X = g.x + 37, Y = g.x - 35, K = [[0.22, 'rn', 0.2], [0.7, 'rn', 0], [0.92, 'nlR', 0.2]];
  for (const t of [t1, t2, t3, t4]) K.push([t - 0.08, 'nlA', 0.1], [t, 'nlB', 0.05, 'in'], [t + 0.1, 'nlR', 0.09]); const go3 = Math.max(t2 + 0.13, t3 - 0.56), go5 = Math.max(t4 + 0.16, t5 - 0.46); if (go3 > t2 + 0.3) K.push([t2 + 0.26, 'nlA', 0.16], [go3 - 0.02, 'nlA', 0]); K.push([go3 + 0.09, 'jpA', 0.1, 'out'], [t3 - 0.24, 'jpA', 0], [t3 - 0.15, 'nlR', 0.08]); if (go5 > t4 + 0.32) K.push([t4 + 0.32, 'hmA2', 0.2], [go5 - 0.02, 'hmA2', 0]); K.push([go5 + 0.1, 'hmJ', 0.1, 'out'], [t5 - 0.1, 'hmJ2', 0.16], [t5, 'nlM', 0.08, 'in'], [t5 + 0.14, 'nlM2', 0.1, 'out']);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, g, { wt: i === 4 ? 7 : 3, str: 0.03, big: i === 4, spwNl: i })), { P: [[0.18, u.x, 0], [0.78, X, gy, 'walk'], [go3, X, gy], [t3 - 0.14, Y, gy, 'lin', 0, 48], [go5, Y, gy], [t5, g.x + 55, gy, 'lin', 0, 58], [t5 + 0.2, g.x + 60, gy, 'out']], fl: [[0, 1], [go3 + 0.2, 0], [go5 + 0.2, 1]], heft: [[t2 + 0.2, go3 - 0.02], [t4 + 0.24, go5 - 0.02]], nail: { T, g, go3, go5 }, home: spwHome() }); spwTail(F, a, [[0.36, 'nlM2', 0], [0.54, 'rn', 0.16], [0.98, 'rn', 0]], 0.98);
}
// one stroke each, to the left and then back to the right, from the far one to the near one or the other way. Alone: there and back
function spwPlanePlan(F, a) {
  const u = a.actor, H = sfkRow(F).H.slice().sort((p, q) => p.y - q.y); if (F.rng() < 0.5) H.reverse(); if (H.length === 1) H.push(H[0]); const G = jgBeat(F, a, SPW_BT.spwPlane), T = [1.16 + G[0]]; for (let i = 1; i < H.length; i++) T.push(T[i - 1] + G[Math.min(2, i)]); const P = [[0.18, u.x, 0]], fl = [[0, 1]], K = [[0.24, 'pnA', 0.22], [0.8, 'pnA', 0]];
  T.forEach((t, i) => { const g = H[i], d = i % 2 ? -1 : 1, gy = sfkGy(a, g, 1); if (!i) P.push([0.82, g.x + 124, gy, 'walk'], [t - 0.3, g.x + 124, gy], [t - 0.22, g.x + 130, gy]); else { P.push([t - 0.24, g.x + d * 116, gy, 'out']); fl.push([T[i - 1] + 0.26, d > 0 ? 1 : 0]); } P.push([t, g.x + d * 46, gy, 'in'], [t + 0.2, g.x - d * 66, gy, 'lin']); K.push([t - 0.3, 'pnA2', 0.16], [t - 0.12, 'pnB', 0.1, 'in'], [t, 'pnC', 0.08, 'in'], [t + 0.2, 'pnC', 0]); if (i < T.length - 1) K.push([t + 0.36, 'pnA', 0.14]); });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, H[i], { wt: 7, str: 0.62, big: true, spwP: i })), { P, fl, plane: { T, H }, home: spwHome({ at: 0.46 }) }); stvStay(a); spwTail(F, a, [[0.24, 'pnC', 0], [0.44, 'pnA', 0.18], [1.02, 'pnA', 0]], 1.02);
}
// p: between the first thumb and the second. w: how long she looks at you after that. The throw is always the same
function spwMeasurePlan(F, a) {
  const u = a.actor, g = sfkOne(a), [p, w] = jgBeat(F, a, SPW_BT.spwMeasure), m2 = 0.62 + p + 0.34, rel = m2 + 0.52 + w, T = rel + 0.42, X = Math.min(u.x, g.x + 236), K = [[0.3, 'msA', 0.2, 'out'], [0.5 + p, 'msA', 0], [m2 - 0.1, 'msN', 0.2], [m2 + 0.12, 'msB', 0.16, 'out'], [rel - 0.42, 'msB', 0], [rel - 0.18, 'thA', 0.2], [rel - 0.07, 'thA2', 0.1], [rel, 'thB', 0.06, 'in'], [rel + 0.14, 'thB2', 0.12, 'out'], [T, 'thB2', 0]];
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 11, str: 1.45, big: true, spwM: true })], { P: [[0.02, u.x, 0], [0.4, X, 0, 'walk'], [rel - 0.1, X, 0], [rel, X - 10, 0, 'in'], [rel + 0.2, X - 6, 0, 'out']], fl: [[0, 1]], meas: { m1: 0.3, m2: m2 + 0.12, rel, T, g }, home: spwHome({ at: 0.6, dur: 0.4, steps: 2 }) }); stvStay(a); spwTail(F, a, [[0.26, 'thB2', 0], [0.4, 'ctA', 0.14], [0.5, 'ctB', 0.06, 'in'], [0.66, 'rn', 0.12], [1.0, 'rn', 0]], 1.02);
}
// B: when she hits each of them. They all fly for as long as one another
const SPW_FLY = 0.38;
function spwOffcutsPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), G = jgBeat(F, a, SPW_BT.spwOffcuts), B = [1.14 + G[0]]; B.push(B[0] + G[1]); B.push(B[1] + G[2]); const X = Math.min(u.x - 6, sfkRow(F).x1 + 176), K = [[0.22, 'rn', 0.18], [0.36, 'ocA', 0.14], [0.52, 'ocK', 0.09, 'out'], [0.76, 'swA', 0.2]];
  B.forEach((b, i) => { const n = ['sw', 'sx', 'sy'][i]; if (i) K.push([b - 0.3, n + 'A', Math.min(0.2, G[i] - 0.36)]); K.push([b - 0.07, n + 'A2', 0.12], [b, n + 'B', 0.05, 'in'], [b + 0.12, n + 'C', 0.1, 'out']); });
  sfkSet(F, a, K, B.map((b, i) => sfkB(a, b + SPW_FLY, W[i], { wt: 7, str: 0.56, big: true, spwO: i })), { P: [[0.08, u.x, 0], [0.4, X, 0, 'walk'], [B[2], X, 0], [B[2] + 0.2, X - 8, 0, 'out']], fl: [[0, 1]], off: { kick: 0.48, B, W }, home: spwHome({ at: 0.14, dur: 0.4, steps: 2 }) }); stvStay(a); spwTail(F, a, [[0.1, 'syC', 0], [0.24, 'rn', 0.14], [0.52, 'rn', 0]], 0.54);
}
// THE LAUNCH. up: the sheet goes over it; B: bangs, and it's bigger each time; out: she's out in front; pull: the sheet comes off; k: each prop; bt: the bottle; on: she's in the bow; go: it's moving; TF: it's here
const SPW_FT = { up: 0.44, in: 0.74, B: [0.98, 1.24, 1.42, 1.72], out: 1.96, pull: 2.32, done: 2.72 }, SPW_PX = [50, 12, -28, -68], SPW_PF = 0.5;
function spwFinPlan(F, a) {
  const u = a.actor, R = sfkRow(F), G = jgBeat(F, a, SPW_BT.spwFin), W = foeWild(R.H, 4, F.rng), k = [3.24], ft = SPW_FT; for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((q, j) => W.indexOf(q) !== j); if (i >= 0) W[i] = h; } for (const g of G) k.push(k[k.length - 1] + g);
  const bt = k[3] + 1.0, on = bt + 0.74, go = on + 0.5 + 0.4 * F.rng(), TF = go + 0.8, L = k.map((t, i) => sfkB(a, t + SPW_PF, W[i], { wt: 8, str: 0.62, big: true, spwL: i })).concat(rfeAll(F, a, TF, { wt: 15, str: 1.45, spwF: true })), px = i => u.x + SPW_PX[i] + 66, gy = -2;
  const K = [[0.2, 'shA', 0.18], [ft.up - 0.06, 'shA', 0], [ft.up + 0.06, 'shB', 0.1, 'out'], [ft.in, 'jpA', 0.12], [ft.in + 0.14, 'gone', 0], [ft.out - 0.12, 'gone', 0], [ft.out, 'jpA', 0], [ft.out + 0.18, 'shC', 0.12, 'in'], [ft.pull - 0.05, 'shC', 0], [ft.pull + 0.1, 'shD', 0.12, 'out'], [ft.done, 'shD', 0], [ft.done + 0.2, 'swgA', 0.18]];
  k.forEach((t, i) => K.push([t - 0.16, 'swgA', i ? 0.16 : 0.1], [t - 0.07, 'swgA2', 0.09], [t, 'swgB', 0.05, 'in'], [t + 0.14, 'swgC', 0.1, 'out'], [t + 0.34, 'rn', 0.16])); K.push([bt - 0.52, 'rn', 0], [bt - 0.3, 'btA', 0.16], [bt - 0.08, 'btA2', 0.12], [bt, 'btB', 0.05, 'in'], [bt + 0.18, 'btB', 0], [bt + 0.32, 'jpA', 0.12, 'out'], [on - 0.06, 'jpA', 0], [on + 0.06, 'jpB', 0.08, 'in'], [on + 0.34, 'fold', 0.2]);
  const P = [[0.1, u.x, 0], [ft.up + 0.1, u.x + 2, 0], [ft.in + 0.14, u.x + 14, -18, 'lin', 0, 16], [ft.out - 0.12, u.x - 60, -14, 'lin'], [ft.out + 0.16, u.x - 88, gy, 'out', 0, 22], [ft.pull, u.x - 88, gy], [ft.done, u.x + 96, gy, 'out'], [k[0] - 0.2, px(0), gy, 'walk'], [k[0] + 0.12, px(0), gy]]; for (let i = 1; i < 4; i++) P.push([k[i] - 0.16, px(i), gy, 'walk'], [k[i] + 0.12, px(i), gy]);
  P.push([bt - 0.36, u.x - 134, gy, 'walk'], [bt, u.x - 128, gy, 'lin', 0, 30], [bt + 0.16, u.x - 126, gy], [on, u.x - 82, -20, 'lin', 84, 26], [go, u.x - 82, -20, null, 84]);
  sfkSet(F, a, K, L, { P, fl: [[0, 1], [ft.pull + 0.02, 0], [k[0] - 0.22, 1], [bt - 0.44, 0], [on - 0.2, 1]], low: true, k, bt, on, go, TF, W, X0: u.x + 4, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy, y0: Math.min(...R.H.map(h => h.y)) }, home: { at: 0.3, dur: 0.8, hop: 60, fly: true } }); stvStay(a);
}
// ---------------------------------------------------------------- what the things do
// it rolls over to somebody and swings, rolls on to the next and swings again
function spwSawPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), G = jgBeat(F, a, SPW_BT.spwSaw), T = [1.3 + G[0]]; T.push(T[0] + G[1]); const P = [[0.2, u.x, 0]], K = [[0.24, 'sa1', 0.22]]; T.forEach((t, i) => { const g = W[i], gy = sfkGy(a, g, 1), X = g.x + 38; P.push([i ? t - 0.34 : 0.9, X + 8, gy, 'step'], [t - 0.16, X + 8, gy], [t, X, gy, 'in'], [t + 0.16, X + 5, gy, 'out']); K.push([t - 0.42, 'sa1', i ? 0.26 : 0.16], [t - 0.17, 'sa2', 0.22], [t, 'sa3', 0.14, 'in'], [t + 0.18, 'sa4', 0.16, 'out']); });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], { wt: 8, str: 0.58, big: true, spwS: i })), { P, fl: [[0, 1]], saw: { T, W }, home: { at: 0.4, dur: 0.6, back: true } }); stvStay(a);
}
// two hats off the bench, and then the bench
function spwCataPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), h = jgWho(F, a, 1)[0], G = jgBeat(F, a, SPW_BT.spwCata), r = [0.8 + G[0]]; r.push(r[0] + G[1]); r.push(r[1] + G[2]); const Q = [W[0], W[1], h], K = [[0.3, 'ca1', 0.26]]; r.forEach((t, i) => { K.push([t - 0.12, 'ca2', 0.14], [t, 'ca3', 0.05, 'in'], [t + 0.14, 'ca4', 0.1, 'out']); if (i < 2) K.push([Math.min(t + 0.5, r[i + 1] - 0.16), 'ca1', 0.3]); });
  sfkSet(F, a, K, r.map((t, i) => sfkB(a, t + (i < 2 ? 0.5 : 0.62), Q[i], { wt: i < 2 ? 5 : 11, str: i < 2 ? 0.42 : 1.05, big: true, spwC: i })), { P: [[0, u.x, 0]], fl: [[0, 1]], cata: { r, W: Q }, home: null }); stvStay(a);
}
// n: how many times it rocks on the spot before it goes. The run is always the same
function spwHorsePlan(F, a) {
  const u = a.actor, g = sfkOne(a), n = 1 + jgBeat(F, a, SPW_BT.spwHorse), gy = sfkGy(a, g, 1), go = 0.5 + 0.4 * n, T = go + 0.66, K = [[0.2, 'ho1', 0.18]]; for (let i = 0; i < n; i++) K.push([0.4 + 0.4 * i, 'ho2', 0.19], [0.6 + 0.4 * i, 'ho1', 0.19]); K.push([go + 0.16, 'ho2', 0.14], [go + 0.34, 'ho1', 0.14], [T - 0.14, 'ho3', 0.14, 'out'], [T, 'ho4', 0.08, 'in'], [T + 0.2, 'ho4', 0]);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 11, str: 1.3, big: true, spwR: true })], { P: [[go, u.x, 0], [go + 0.24, lerp(u.x, g.x + 64, 0.4), gy * 0.5, 'lin', 0, 14], [go + 0.46, g.x + 84, gy, 'lin', 0, 18], [T, g.x + 52, gy, 'lin', 0, 26], [T + 0.16, g.x + 60, gy, 'out']], fl: [[0, 1]], horse: { n, go, T, g }, home: { at: 0.34, dur: 0.7, back: true, hop: 6 } });
}
Object.assign(MOVES, {
  spwHammer: spwMv('Hammer', spwHammerPlan, { delay: 1.1, camTall: 206 }),
  spwNail: spwMv('Nail Down', spwNailPlan, { delay: 0.95, camTall: 212, noHop: () => true }),
  spwPlane: Object.assign(spwMv('Plane', spwPlanePlan, { delay: 1.1 }), RFE_ROW),
  spwMeasure: spwMv('Measure Twice', spwMeasurePlan, {}),
  spwOffcuts: Object.assign(spwMv('Offcuts', spwOffcutsPlan, { delay: 1.05, camTall: 150 }), RFE_ROW),
  spwFin: Object.assign(spwMv('The Launch', spwFinPlan, { delay: 1.5, tail: [[0.3, 'fold', 0], [0.4, 'jpA', 0.12, 'out'], [0.96, 'jpA', 0], [1.12, 'jpB', 0.08, 'in'], [1.34, 'lk', 0.2], [2.0, 'lk', 0], [2.24, 'up', 0.2], [2.8, 'up', 0], [3.04, 'idle', 0.22]], end: 3.06, camTall: 226, noHop: () => true }), RFE_ROW),
  spwSaw: Object.assign(spwMv('Swing', spwSawPlan, { who: 'spwork', tail: [[0.4, 'sa1', 0.3], [1.0, 'idle', 0.3]], end: 1.04 }), RFE_ROW),
  spwCata: Object.assign(spwMv('Everything Must Go', spwCataPlan, { who: 'spwork', delay: 1.2, tail: [[0.3, 'ca4', 0], [0.6, 'idle', 0.24]], end: 0.7, camTall: 170 }), RFE_ROW),
  spwHorse: spwMv('Giddy-up', spwHorsePlan, { who: 'spwork', delay: 1.1, tail: [[0.34, 'ho1', 0.2], [0.6, 'ho2', 0.2], [0.84, 'ho1', 0.2], [1.06, 'idle', 0.2]], end: 1.1, noHop: () => true }),
});
KITS.shipwright = { name: 'The Shipwright', art: 'shipwright', elite: true, hp: 3600, stats: { str: 88, mag: 44, def: 28, res: 22, spd: 25, eva: 0 }, stagger: 68, weak: ['fire'], resist: ['earth'], pickY: 56, hvNo: true,
  moves: ['spwHammer', 'spwNail', 'spwPlane', 'spwMeasure', 'spwOffcuts', 'spwFin'],
  ai: (F, u) => {
    if (u.hp <= u.hpMax * SPW_LOW && !u.mem.low) { u.mem.low = true; return sfkSay(u, 'spwFin'); } if (!u.mem.n) return sfkSay(u, ['spwHammer', 'spwOffcuts', 'spwMeasure'][Math.floor(F.rng() * 3)]);
    const H = F.living('hero'), free = H.some(h => !h.trStuck); return sfkPick(F, u, [['spwHammer', 1.1], ['spwMeasure', 1], ['spwOffcuts', 1], ['spwPlane', H.length > 1 ? 1 : 0.6], ['spwNail', free ? 0.8 : 0]]);
  } };
// what she's making: a piece for a hit of its HP, and it never feels a thing
KITS.spwork = { name: 'What She Is Building', art: 'spwork', thing: true, hp: SPW_FULL, stats: { str: 80, mag: 0, def: 0, res: 0, spd: 21, eva: 0 }, stagger: 0, passive: true, noScale: true, barCol: '#e8bc74', pickY: 34, immune: ['sleep', 'confused', 'stun', 'frozen', 'burn', 'poison', 'blind', 'silence', 'weak', 'vuln', 'paralyze', 'doom', 'slow', 'frost', 'bleed'], weak: [], resist: [], moves: ['spwSaw', 'spwCata', 'spwHorse'],
  ai: (F, u) => { const m = (SPW_THINGS[u.spwK] || {}).move; return m && (u.mem.last = m); } };
{
  const sleep = w => Object.assign(w, { down: true, hp: 0, fx: {}, stag: 0, broken: false, next: 1e9, passive: true, spwT: 0 });
  // another piece. what: which thing (a new one), n: how many
  const add = (F, u, n = 1, what) => {
    const w = spwWork(F, u); if (!w || u.down) return; if (w.down) { const L = SPW_THINGS.map((_, i) => i).filter(i => i !== w.spwK), k = what ?? (u.mem.spwN ? L[Math.floor(F.rng() * L.length)] : 1 + Math.floor(F.rng() * 3)); u.mem.spwN = (u.mem.spwN || 0) + 1; Object.assign(w, { down: false, hp: 0, spwK: k, name: SPW_THINGS[k].name, x: u.x + SPW_AT.x - (k === 2 ? 28 : 0), y: u.y + SPW_AT.y, fx: {}, next: 1e9, passive: true, spwGo: SPW_THINGS[k].goes }); }
    w.hp = Math.min(SPW_FULL, w.hp + n); const ok = w.hp >= SPW_FULL; if (ok && SPW_THINGS[w.spwK].move) { w.passive = false; w.next = F.now + 62 / w.spd; } fightEmit(F, 'spwOn', { unit: w, by: u, n: w.hp, ok });
  };
  // off it comes: n pieces, by whom, how: hit, plank (traded away), worn (it's done), fell (she's down)
  const off = (F, w, n, how, by) => { if (w.down) return; const k = w.hp; w.hp = Math.max(0, w.hp - n); if (w.hp < SPW_FULL) { w.passive = true; w.next = 1e9; } fightEmit(F, 'spwOff', { unit: w, by, n: w.hp, lost: k - w.hp, how, was: k >= SPW_FULL }); if (w.hp <= 0) sleep(w); };
  const mf0 = makeFight; makeFight = function (def, o) {
    let d = def; if ((def.enemies || []).some(e => e.kind === 'shipwright') && !def.enemies.some(e => e.kind === 'spwork')) { const en = []; for (const e of def.enemies) { en.push(e); if (e.kind === 'shipwright') en.push({ kind: 'spwork', x: (e.x || 492) + SPW_AT.x, y: (e.y ?? FIGHT_Y) + SPW_AT.y }); } d = Object.assign({}, def, { enemies: en }); }
    const F = mf0.call(this, d, o); let own = null; for (const u of F.units) { if (spwIs(u)) own = u; else if (u.kind === 'spwork') { u.spwOf = own ? own.id : -1; u.hpMax = SPW_FULL; if (own) u.st = Object.assign({}, u.st, { str: own.st.str }); sleep(u); if (own && def.spwStart) add(F, own, def.spwStart[1], def.spwStart[0]); } } return F;
  };
  const fs0 = fightStart; fightStart = function (F, actor, id, target) {
    // whoever's nailed down gets themselves loose when they act; a nailed one is nobody's idea of who to nail next
    if (actor.spwNl) { actor.spwNl = 0; actor.trStuck = false; fightEmit(F, 'spwLoose', { unit: actor }); } if (id === 'spwNail' && target && target.trStuck) target = F.living('hero').find(h => !h.trStuck && !h.off) || target;
    const r = fs0.call(this, F, actor, id, target), a = F.act; if (!a || a.actor !== actor) return r; if (spwIs(actor)) { const w = spwWork(F, actor); if (w && !w.down && w.spwK === 0 && w.hp >= SPW_FULL && --w.spwGo < 0) off(F, w, 9, 'worn'); } return r;
  };
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const a = F.act; if (a && a.done && a.spwAt != null && spwIs(a.actor) && F.t >= a.lastL + a.spwAt) { a.spwAt = null; if (!a.actor.down && !a.actor.broken) add(F, a.actor); }
    if (a && a.done && a.actor.kind === 'spwork' && !a.spwDid && F.t >= a.lastL + a.move.end - 0.06) { a.spwDid = true; if (--a.actor.spwGo <= 0) off(F, a.actor, 9, 'worn'); }
    const r = fu0.apply(this, arguments); for (const w of F.units) if (w.kind === 'spwork' && !w.down) { const o = F.units.find(q => q.id === w.spwOf); if ((!o || o.down) && !(F.act && F.act.actor === w && F.phase === 'act' && !F.act.done)) off(F, w, 9, 'fell'); }
    // (she fell with something still standing, so the engine's own look at who's left has been and gone: it's won here)
    if (!F.over && F.phase !== 'act' && F.units.some(spwIs) && !F.living('enemy').length) { fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); } return r;
  };
  // a blow on it does it no harm. It's the attack that counts: one piece, two if every press was clean
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) { if (u.kind !== 'spwork') return fh0.apply(this, arguments); if (dmg > 0 && !u.down && !(F.act && F.act.actor.side === 'hero')) off(F, u, 1, 'hit'); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, h = b.tgt || a.target, first = b.grade && !b.spwSeen; if (first) b.spwSeen = true; const r = fr0.apply(this, arguments); if (!first) return r;
    if (u.side === 'hero' && !a.move.ally) { const w = [h, b.struckU].concat(F.units).find(q => q && q.kind === 'spwork' && (q === h || q === b.struckU || a.move.spread)); if (w && !w.down && b.grade !== 'miss' && b.dmg !== 0) { if (!a.spwHit) { a.spwHit = true; off(F, w, 1, 'hit', u); } if (!w.down && !a.spwTwo && b.i >= a.blows.length - 1 && rfeClean(a)) { a.spwTwo = true; off(F, w, 1, 'hit', u); } } }
    if (b.def.spwNl != null && spwIs(u) && h) { if (!rfeOut(b)) a.spwIn = (a.spwIn || 0) + 1; if (b.def.spwNl === 4 && a.spwIn && !h.down) { h.trStuck = true; h.spwNl = a.spwIn; fightPush(F, h, SPW_LATE * a.spwIn); fightEmit(F, 'spwStuck', { unit: h, n: a.spwIn }); } } return r;
  };
  // nailed to the deck: nothing pushes them back and nothing else shoves them about
  const fp0 = fightPush; fightPush = function (F, u, p, kind) { if (u && u.spwNl && p > 0 && kind !== 'spw') { const own = F.act && spwIs(F.act.actor) && F.act.move.name === 'Nail Down'; if (!own) return { unit: u, kind: kind || 'push', n: 0, less: true, capped: false }; } return fp0.apply(this, arguments); };
  if (typeof dropsFor === 'function') { const df0 = dropsFor; dropsFor = function (r, units, ...rest) { return df0(r, units.filter(u => u.kind !== 'spwork'), ...rest); }; }
  RFE_TRADES.spwPlank = { name: 'A plank', icon: { pal: { a: '#40200f', b: '#9c6030', c: '#e8bc74', d: '#6088a0' }, rows: ['.....cc', '....cbb', '...cdba', '..cbba.', '.cdba..', 'cbba...', 'bba....'] }, foes: true, can: (F, a, b) => spwIs(b) && spwN(F, b) > 0 && (a.focus || 0) >= 2, go(F, a, b) { a.focus -= 2; const w = spwWork(F, b); if (w) off(F, w, 1, 'plank', a); }, note: () => 'A PIECE COMES OFF', hint: 'Give the Shipwright 2 Focus for a piece of what she is building', done: 'ONE PLANK SOLD' };
  rfeReady(() => {
    sfkFights('shipwright', 'The Shipwright', { low: 0.29, x: 492 }); rfeField('shipwright'); SPW_THINGS.forEach((q, i) => { FIGHTS['shipwright' + q.id[0].toUpperCase() + q.id.slice(1)] = Object.assign({}, FIGHTS.shipwrightAct || FIGHTS.shipwright, { spwStart: [i, 3] }); });          // (for filming: what she has up already)
    SFK_DMG.push((F, u) => (spwIs(u) && F.units.some(w => w.kind === 'spwork' && w.spwOf === u.id && !w.down && w.spwK === 0 && w.hp >= SPW_FULL) ? SPW_WALL : 1));
    SFK_STAT.push((F, u, add2) => { if (u.kind === 'spwork' && !u.down) add2(u.hp >= SPW_FULL ? 'spwWorks' : 'spwBuild', u.hp); if (u.spwNl && !u.down) add2('spwNailed'); if (spwIs(u) && spwUp(F, u) && spwWork(F, u).spwK === 0) add2('spwBehind'); });
    // worth a hit when it's working, or would be after her next turn
    SFK_AUTO.push((F, u, id, m, t) => (t.kind === 'spwork' ? (t.hp >= SPW_FULL ? (t.spwK === 0 ? 190 : 230) : t.hp === 2 ? 120 : -60) - 14 * (m.cost || 0) : 0));
    sfkGloss([
      { id: 'spwBuild', name: 'Being Built', icon: 'spwBuild', short: 'She adds a piece after each of her turns. At 3 it works. Hit it to knock a piece off.', full: 'The Shipwright adds a piece to this after each of her turns, and the chalk shows what it will be. With 3 pieces it works. An attack on it knocks 1 piece off, or 2 if every press is clean.' },
      { id: 'spwWorks', name: 'It Works', icon: 'spwWorks', short: 'All 3 pieces are on. Hit it to knock a piece off and it stops.', full: 'The Wall halves the damage the Shipwright takes. The Swing-saw, the Catapult and the Rocking Horse take turns and attack you. An attack on it knocks 1 piece off, or 2 if every press is clean. With fewer than 3 pieces it stops working.' },
      { id: 'spwNailed', name: 'Nailed Down', icon: 'spwNailed', short: 'Boots nailed to the deck. Cannot swap turns until they act.', full: 'The Shipwright nailed this fighter down. They cannot swap turns, and nothing can push their turn back. It ends when they act. Each nail that got in made that turn come a little later.' },
      { id: 'spwBehind', name: 'Behind the Wall', icon: 'spwBehind', short: 'Takes half damage while the Wall is up. Knock a piece off the Wall.', full: 'The Shipwright takes half damage from everything while her Wall has all 3 pieces. Attack the Wall to knock a piece off.' },
    ]);
  });
}

// (2026-12-24) THE LAUNCH gathers: before the sheet goes over it she shows you what it's going to be. A bang on the front of it, one on the back, one straight down on the middle, and a flick of her
// mallet: each knocks another piece of the ship out of the wood in chalk (spwGhost). SPW_GB: when, x from her own place, which piece of SPW_SHIP. The sheet has to fill all of it
const SPW_GB = [[-1.42, -36, [3, 2]], [-0.92, 40, [1]], [-0.4, -6, [0]]], SPW_GF = -0.1;
GATHER.spwFin = { B: 1.85, tint: '#0c1230', dark: 0.42, go: 0, cam: { pad: 60, x0: 250, x1: 640, z: 1.24, in: 1.04, up: 104 }, P: (F, a) => { const u = a.actor, X = i => u.x + SPW_GB[i][1], [b0, b1, b2] = SPW_GB.map(g => g[0]); return [[-1.85, u.x, 0], [b0 - 0.1, X(0) - 4, 1, 'out'], [b0 + 0.14, X(0), 1], [b1 - 0.1, X(1) + 2, 1, 'io'], [b1 + 0.1, X(1), 1], [b1 + 0.15, X(1), 1], [b2 - 0.13, X(2) + 6, 0, 'out', 58], [b2, X(2), 0, 'in', 0], [b2 + 0.12, X(2), 0], [-0.02, u.x, 0]]; }, fl: [[-1.85, 1], [SPW_GB[0][0] + 0.16, 0], [SPW_GB[1][0] + 0.12, 1]],
  K: () => { const [b0, b1, b2] = SPW_GB.map(g => g[0]); return [[b0 - 0.2, 'bgA', 0.18], [b0 - 0.09, 'bgA', 0], [b0, 'bgB', 0.07, 'in'], [b0 + 0.13, 'bgC', 0.1, 'out'], [b1 - 0.19, 'bgA', 0.14], [b1 - 0.08, 'bgA', 0], [b1, 'bgB', 0.06, 'in'], [b1 + 0.1, 'bgC', 0.08, 'out'], [b1 + 0.24, 'hmJ', 0.1, 'out'], [b2 - 0.09, 'hmJ2', 0.12], [b2, 'hmB', 0.07, 'in'], [b2 + 0.13, 'hmB2', 0.1, 'out'], [SPW_GF - 0.08, 'swgA2', 0.12], [SPW_GF, 'swgB', 0.06, 'in'], [SPW_GF + 0.1, 'swgC', 0.08, 'out']]; } };
