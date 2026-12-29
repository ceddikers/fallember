'use strict';
// THE PILOT, the second half (docs/plan/75-area-4-enemies.md 6.1): the fog comes in, her light goes out, and she hauls a wreck up on its end behind her.
// The first half: pilot-moves.js. How this looks: pilot2-fx.js. The lantern she plants still works, and the tide still comes.
//
//   pltFogIn   Fog                she looks at the sky, her light goes out, and she hauls the wreck up (once, at 58%)
//   pltWhich   Which Light?       four lights in the fog. The one that flares is hers, and she comes out of there (4)
//   pltHaul    Haul Away          she pulls, and it leans, and it goes over: the bow, on one of you and then another (2)
//   pltAlong   Along the Top      up the side of it and off the bow: heel after heel, and the lantern last (4)
//   pltWalk    I'll Walk You In   under 22%, once: the lights come on all the way out to the horizon, and she takes them quicker and quicker; then she goes
//                                 up until she's a star, and all the light there is makes a ship, and she comes in on the front of it (9)

const PL2_W = { x: 566, y: 258, len: 300, rest: 58, lie: 7 };          // (the wreck: where its stern is stuck, how long, how it leans)
const pl2At = (k, a, t = 0) => { const r = (180 + a) * D2R; return { x: PL2_W.x + Math.cos(r) * k - Math.sin(r) * t, y: PL2_W.y + Math.sin(r) * k + Math.cos(r) * t }; };
const PL2_STAR = { x: 330, y: 98 }, PL2_COME = 1.35;          // (where she hangs once she's only a star, clear of everything along the top; and how long the ship takes to come in, which is always the same)
const PL2_BT = {
  pltWhich: [[0.86, 0.86, 0.86], [1.15, 0.72, 0.95], [0.74, 0.74, 1.25]], pltHaul: [[2, 0.72], [3, 0.95], [2, 1.2]], pltAlong: [[0.62, 0.62, 0.9], [0.6, 0.86, 1.15], [0.84, 0.6, 1.4]],
  pltWalk: [[0.8, 0.7, 0.6, 0.52, 0.44, 0.38, 0.38, 3.25], [0.76, 0.76, 0.54, 0.54, 0.4, 0.38, 0.38, 3.65], [0.9, 0.64, 0.64, 0.46, 0.44, 0.36, 0.36, 4.1]],
};

function pltFogPlan(F, a) {
  const u = a.actor, X = u.x + 6; a.pl2 = { out: 1.05, H: [2.05, 2.55, 3.05], up: 3.12 };
  a.tw = { P: [[0, u.x, 0], [1.4, u.x, 0], [1.78, X, -4, 'walk'], [2.05, X, -4], [2.13, X - 9, -4, 'out'], [2.5, X - 9, -4], [2.62, X - 19, -4, 'out'], [3.0, X - 19, -4], [3.12, X - 32, -4, 'out'], [3.7, X - 32, -4], [4.1, u.x, 0, 'walk']], fl: [[0, 1]], home: { at: 9, dur: 0.1 } };
  const K = [[0.4, 'fgA', 0.3], [0.95, 'fgA', 0], [1.15, 'fgB', 0.2], [1.44, 'fgB', 0], [1.62, 'poA', 0.18], [1.86, 'haA', 0.2]]; for (const [i, t] of a.pl2.H.entries()) K.push([t, 'haA', i ? 0.2 : 0], [t + 0.09, 'haB', 0.09, 'in'], [t + 0.26, 'haB', 0]); K.push([3.42, 'haC', 0.2], [3.72, 'haC', 0], [3.95, 'idle', 0.24]); jgLead(a, K);
}
// which of the four lights is hers this time, and where they hang
function pltWhichPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 4), G = jgBeat(F, a, PL2_BT.pltWhich), T0 = 1.75, T = [T0, T0 + G[0], T0 + G[0] + G[1], T0 + G[0] + G[1] + G[2]], P = [[0.1, u.x, 0], [0.6, u.x + 60, -10, 'walk']], hid = [[0.52, T[0] - 0.26]], K = [[0.3, 'runH', 0.2], [0.55, 'runH', 0]];
  T.forEach((t, i) => { const h = W[i], y = twnGy(a, h), X = h.x + 66, n = 'f' + (i + 1); P.push([t - 0.3, X + 84, y - 1], [t - 0.09, X + 14, y, 'out'], [t, X, y, 'in'], [t + 0.12, X - 2, y], [t + 0.36, X + 84, y + 1, 'in']); if (i < 3) hid.push([t + 0.34, T[i + 1] - 0.26]); K.push([t - 0.28, n + 'a', i ? 0.1 : 0.02], [t - 0.07, n + 'a', 0], [t, n + 'c', 0.065, 'in'], [t + 0.12, n + 'f', 0.11, 'out'], [t + 0.34, 'hoA', 0.16]); });
  K.push([T[3] + 0.35, 'f4z', 0]); const S = [0, 1, 2, 3].map(i => ({ x: W[i].x + 138 + 22 * F.rng(), y: W[i].y - 58 - 10 * F.rng() })); a.pltP = { T, W, S };
  twnSet(F, a, { after: true, P: P.concat([[T[3] + 0.8, u.x + 40, 0]]), hid, home: { at: 0.8, dur: 0.4, face: 0 } }, K, T.map((t, i) => twnB(a, t, W[i], Object.assign({ pk: 'lamp', pltN: i }, i === 3 ? PLT_HV : PLT_MD))));
}
function pltHaulPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), [n, g] = jgBeat(F, a, PL2_BT.pltHaul), H = [], P = [[0.1, u.x, 0], [0.42, u.x + 6, -4, 'walk']], K = [[0.2, 'poA', 0.18], [0.56, 'haA', 0.24]]; let t = 0.98, x = u.x + 6;
  for (let i = 0; i < n; i++) { H.push(t); K.push([t, 'haA', i ? 0.18 : 0], [t + 0.09, 'haB', 0.09, 'in'], [t + 0.24, 'haB', 0]); P.push([t, x, -4], [t + 0.08, x -= 9, -4, 'out']); t += 0.5; } H.push(t); const go = t, A = go + 0.52, B = A + g; K.push([t, 'haA', 0.18], [t + 0.12, 'haB', 0.1, 'in'], [t + 0.34, 'haD', 0.16], [B + 0.2, 'haD', 0]); P.push([t, x, -4], [t + 0.12, x - 12, -4, 'out'], [t + 0.36, x + 26, 14, 'out']);
  a.pltP = { H, go, A, B, W, len: PL2_W.len }; twnSet(F, a, { after: true, P, home: { at: 0.8, dur: 0.4, face: 1 } }, K, [twnB(a, A, W[0], Object.assign({ pk: 'bow', far: true }, PLT_HV, { str: 1.3 })), twnB(a, B, W[1], Object.assign({ pk: 'bow', far: true, sink: true }, PLT_HV, { str: 1.3 }))]);
}
// up it goes: over the bow, down on you, off you, and down on somebody else
function pltAlongPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 4), G = jgBeat(F, a, PL2_BT.pltAlong), R = PL2_W.rest, foot = 0.78, top = 1.5, T = [top + 0.62]; for (const g of G) T.push(T[T.length - 1] + g);
  const on = (k, t = 44) => { const p = pl2At(k, R, t); return [p.x, 0, u.y - p.y]; }, P = [[0.08, u.x, 0], [0.5, PL2_W.x - 22, -20, 'walk']], K = [[0.24, 'runH', 0.2], [0.5, 'runH', 0], [0.56, 'upA', 0.1]]; { const q = on(24); P.push([foot - 0.1, q[0], q[1], null, q[2]]); }
  for (let i = 1; i <= 8; i++) { const q = on(24 + i / 8 * 158); P.push([foot - 0.1 + (top - foot) * i / 8, q[0], q[1], 'lin', q[2]]); K.push([foot - 0.1 + (top - foot) * (i - 0.5) / 8, i % 2 ? 'upB' : 'upA', 0.07]); } { const q = on(190); P.push([top + 0.14, q[0], q[1], null, q[2]]); } K.push([top + 0.04, 'stF', 0.12], [top + 0.18, 'stU', 0.14]);
  T.forEach((t, i) => { const h = W[i], y = twnGy(a, h, 1), last = i === 3; if (!last) { P.push([t - 0.14, h.x + 62, y, null, 80], [t, h.x + 16, y + 2, 'in', 0], [t + (T[i + 1] - t) * 0.46, (h.x + W[i + 1].x) / 2 + 66, (y + twnGy(a, W[i + 1], 1)) / 2, 'out', i === 2 ? 104 : 92]); K.push([t - 0.12, 'dt' + i, 0.24], [t, 'dv' + i, 0.09, 'in'], [t + 0.1, 'dv' + i, 0]); }
    else { K.push([t - G[2] * 0.54 + 0.02, 'dt3', 0.24], [t - G[2] * 0.54 + 0.03, 'dtT', 0], [t - 0.12, 'twBb', 0.16]); P.push([t - 0.13, h.x + 66, y, null, 96], [t, h.x + 60, y, 'in', 0]); K.push([t, 'twBc', 0.08, 'in'], [t + 0.14, 'twBf', 0.12, 'out']); } });
  a.pltP = { T, W, foot, top }; twnSet(F, a, { after: true, P, fl: [[0, 0], [foot - 0.16, 1]], home: { at: 0.56, dur: 0.72, face: 0 } }, K, T.map((t, i) => twnB(a, t, W[i], Object.assign({ pk: i === 3 ? 'lamp' : 'foot' }, i === 3 ? PLT_HV : PLT_MD, i === 3 ? { str: 1.2 } : {}))));
}
// I'LL WALK YOU IN. Q: the posts she goes by (one on either side of each of you), in the order she takes them
function pltWalkPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 9), G = jgBeat(F, a, PL2_BT.pltWalk), Z = 2.25, KN = [0.72, 1.2, 1.6, 1.92, 2.18, 2.38, 2.55], T = [3.1 + Z]; G.forEach((g, i) => T.push(T[i] + (i < 7 && W[i] !== W[i + 1] ? Math.max(0.46, g) : g))); const side = i => (i % 2 ? -1 : 1), H = 38, post = (h, s) => ({ x: h.x + s * 60, y: h.y - 7 });
  const Q = [post(W[0], 1)]; for (let i = 0; i < 8; i++) Q.push(post(W[i], -side(i))); const P = [[0.1, u.x, 0], ...KN.flatMap((k, i) => { const d = i ? k - KN[i - 1] : 0.34; return [[k - d * (i ? 0.8 : 1), u.x, 0], [k, u.x, 0, null, 0, 7 + 30 * d]]; }), [2.2 + Z, u.x, 0], [2.36 + Z, u.x + 6, 0], [2.68 + Z, Q[0].x, Q[0].y - u.y, null, H, 60], [T[0] - 0.12, Q[0].x, Q[0].y - u.y, null, H]], fl = [[0, 1]], K = [[0.3, 'knB', 0.2], ...KN.flatMap((k, i) => { const d = i ? k - KN[i - 1] : 0.34; return [[k - d * 0.45, 'knA', d * 0.4], [k, 'knB', Math.min(0.09, d * 0.4), 'in']]; }), [2.86, 'arU', 0.2], [3.24, 'arU', 0], [3.62, 'knL', 0.34], [4.02, 'knL', 0], [4.12, 'knU', 0.07, 'in'], [4.4, 'knU', 0], [2.36 + Z, 'hoA', 0.16], [2.52 + Z, 'hoB', 0.14], [2.66 + Z, 'hoC', 0.14], [2.67 + Z, 'hoD', 0]];
  for (let i = 0; i < 8; i++) {
    const h = W[i], s = side(i), t = T[i], nx = Q[i + 1], next = T[i + 1], y = h.y - u.y - 3, n = 'f' + (i % 4 + 1), g = Math.min(next - t, 0.7); K.push([t - 0.075, n + 'a', Math.min(0.18, i ? (t - T[i - 1]) * 0.4 : 0.3)], [t, n + 'c', 0.06, 'in'], [t + 0.09, n + 'f', 0.08, 'out']); if (i % 4 === 3) K.push([t + 0.095, 'f4z', 0]); fl.push([t - g * 0.2, s > 0 ? 1 : 0]);
    P.push([t, h.x + s * 44, y, 'in', 5]); if (i < 7) P.push([t + g * 0.18, h.x + s * 14, y - 4, null, 48], [t + g * 0.52, nx.x, nx.y - u.y, 'out', H], [next - g * 0.3, nx.x, nx.y - u.y, null, H]);
  }
  // off the last post and away over the sands, turning, until she is only a star; and then in on the front of the ship, and down off it. (pilot2-fx.js draws her in between, a long way off)
  const g = W[8], L = T[7], E = T[8], gy = twnGy(a, g, 1), z = Q[8];
  P.push([L + 0.14, W[7].x + side(7) * 14, W[7].y - u.y - 7, null, 48], [L + 0.36, z.x, z.y - u.y, 'out', H], [L + 0.54, z.x, z.y - u.y, null, H - 3], [L + 0.8, lerp(z.x, PL2_STAR.x, 0.4), lerp(z.y, 250, 0.4) - u.y, 'out', 112], [E - 0.5, g.x + 78, gy, null, 104], [E - 0.2, g.x + 78, gy, null, 104], [E, g.x + 62, gy, 'in', 0]);
  fl.push([L + 0.3, 1]); K.push([L + 0.36, 'hoD', 0.16], [L + 0.52, 'hoA', 0.12], [L + 0.72, 'hoB', 0.14], [E - 0.5, 'twBb', 0.1], [E - 0.08, 'twBb', 0], [E, 'twBc', 0.07, 'in'], [E + 0.16, 'twBf', 0.14, 'out']);
  a.pltP = { T, Q, W, H, Z, KN, back: [3.24, 4.12], on: 0.72, L, E }; const S = i => (i === 8 ? Object.assign({}, PLT_HV, { str: 2.1, wt: 15 }) : i > 4 ? PLT_LT : Object.assign({}, PLT_LT, { str: 0.66 }));
  twnSet(F, a, { after: true, P, fl, hid: [[L + 0.7, E - 0.2]], home: { at: 2.5, dur: 0.72, face: 0 } }, K, T.map((t, i) => twnB(a, t, W[i], Object.assign({ pk: i === 8 ? 'star' : 'walk', pltN: i }, S(i)))));
}

Object.assign(MOVES, {
  pltFogIn: { name: 'Fog', who: 'pilot', hint: 'Her light has gone out, and now she has a wreck to throw at you', ranged: true, bare: true, delay: 0.5, prep: pltFogPlan, lead: [], blows: [], tail: [], end: 4.2 },
  pltWhich: { name: 'Which Light?', who: 'pilot', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, prep: pltWhichPlan, lead: [], blows: pltBare(4), tail: [[0.8, 'runH', 0.2], [1.1, 'runH', 0], [1.36, 'idle', 0.26]], end: 1.4, camTall: 120 },
  pltHaul: { name: 'Haul Away', who: 'pilot', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, prep: pltHaulPlan, lead: [], blows: pltBare(2), tail: [[0.4, 'haD', 0], [0.7, 'haC', 0.24], [1.0, 'haC', 0], [1.3, 'idle', 0.26]], end: 1.36, camTall: 190 },
  pltAlong: { name: 'Along the Top', who: 'pilot', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.25, prep: pltAlongPlan, lead: [], blows: pltBare(4), tail: pltTail('twBf'), end: 1.5, camTall: 190 },
  pltWalk: { name: 'I\'LL WALK YOU IN', who: 'pilot', ult: true, ranged: true, spread: 'row', mix: true, wild: true, delay: 1.5, prep: pltWalkPlan, lead: [], blows: pltBare(9), tail: [[0.5, 'twBf', 0], [0.95, 'arU', 0.36], [2.3, 'arU', 0], [2.5, 'runH', 0.2], [3.12, 'runH', 0], [3.36, 'idle', 0.24]], end: 3.4, camTall: 150 },
});
KITS.pilot.phaseMove = (F, u) => !u.pltHalf && u.hp / u.hpMax <= PLT_HALF ? 'pltFogIn' : null;
function plt2Ai(F, u) {
  const m = u.mem, k = u.hp / u.hpMax, phase = KITS.pilot.phaseMove(F, u);
  if (phase) { u.pltHalf = true; m.plt2 = 0; return phase; }
  if (!u.pltHalf) return null;
  if (k <= PLT_LAST && !m.pltUlt) { m.pltUlt = true; return twnDid(u, 'pltWalk'); } if (!m.plt2) { m.plt2 = 1; return twnDid(u, F.rng() < 0.5 ? 'pltWhich' : 'pltHaul'); } return null;
}
const plt2List = (F, u) => (u.pltHalf ? [['pltWhich', 1.7], ['pltHaul', 1.6], ['pltAlong', 1.7]] : []);
KITS.pilot.moves.push('pltFogIn', 'pltWhich', 'pltHaul', 'pltAlong', 'pltWalk');
// the fog puts her light out; the last of her lanterns lifts it
{ const up1 = fightUpdate; fightUpdate = function (F) { const r = up1.apply(this, arguments), a = F.act; if (a && a.id === 'pltFogIn' && !a.pl2Did && F.t >= a.t0 + 1.05) { a.pl2Did = true; a.actor.pltFog = true; fightEmit(F, 'pltFog', { unit: a.actor }); } if (a && a.id === 'pltWalk' && !a.pl2Did && F.t >= a.t0 + 0.95) { a.pl2Did = true; a.actor.pltFog = false; fightEmit(F, 'pltClear', { unit: a.actor }); } return r; }; }
