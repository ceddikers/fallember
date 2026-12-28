'use strict';
// THE UNSEEN (area 6 act 2, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with usn.
//
// There's nobody there. There's a shadow with a very long sword, and prints that turn up in the wet sand one after another, and nobody making them.
//
// THE RULE: YOU CAN'T SEE THEM (u.usnS: there's sand on them). Any hit of yours that lands throws sand up, and it sticks: from then till their next turn's over there's half a swordsman standing there,
// all grains and gaps, and they take USN_WEAK as much. The prints tell you when: they stop, and the cut comes some time after the last one.
//
//   usnStep   Steps              straight at you, and they stop                                                1
//   usnBack   Around the Back    past you, with a cut on the way by. Then they turn                            2
//   usnSea    Along the Water    the tide comes in and they run through it, in and out between you             3, wild
//   usnAll    NOBODY THERE       on their second or third turn. Prints from everywhere, and they all stop at once           5, wild
const USN_WEAK = 1.5, USN_LOW = 0.6, USN_ST = 27, usnIs = u => !!u && u.kind === 'unseen';
const USN_BT = {
  // how long after the last print
  usnStep: [0.3, 0.55, 0.85],
  // how long they stand there before the first, and how long after the last print the second comes
  usnBack: [[0, 0.62], [0.3, 0.34], [0.12, 1.0], [0.42, 0.62]],
  // between one and the next
  usnSea: [[0.66, 1.02], [1.0, 0.68], [0.74, 0.74], [1.12, 0.66]],
  // after everything's stopped: the first, what's between them, and the last one, a long time coming
  usnAll: [[0.8, 0.86, 0.5, 0.94, 2.5], [1.15, 0.52, 0.9, 0.6, 2.7], [0.7, 0.58, 0.58, 1.12, 2.35]],
};
// where their feet are when the last bit of the blade is a good way through you: cut from over the top, straight out, and flat around them
const USN_RC = { cut: 137, stab: 139, flat: 118 };
const usnB = (a, T, g, def) => sfkB(a, T, g, Object.assign({ wt: 10, big: true, ranged: true }, def));
const usnSf = o => Object.assign({ fl: [[0, 1]], past: true }, o);
// what comes after the last hit is hung on the last hit
function usnAfter(a, end) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]], end: end || a.move.end }); }
// how long it takes to get d along
const usnRun = (d, v = 210) => Math.max(0.42, Math.abs(d) / v);

// STEPS. a.sf: go they're off, tl the last print, T the cut
function usnStepPlan(F, a) {
  const u = a.actor, g = sfkOne(a), gy = sfkGy(a, g), w = jgBeat(F, a, USN_BT.usnStep), X = g.x + USN_RC.cut + 15, d = u.x - X, go = 0.34, n = clamp(Math.round(d / USN_ST), 3, 8), tl = go + n * 0.17, T = tl + w, hm = T + 1.42, bk = T + 0.62;
  const K = [[go - 0.04, 'rn', 0.26], [tl, 'rn', 0], [tl + 0.16, 'aA', 0.16, 'out'], [T - 0.13, 'aW', Math.max(0.05, w - 0.31)], [T - 0.045, 'aS', 0.075, 'in'], [T, 'aB', 0.045, 'lin'], [T + 0.26, 'aB', 0], [T + 0.5, 'aC', 0.22], [bk + 0.14, 'rn', 0.14], [hm - 0.1, 'rn', 0], [hm + 0.24, 'idle', 0.32]];
  sfkSet(F, a, K, [usnB(a, T, g, { str: 1.6, wt: 15, usn: 'cut' })], usnSf({ m: 'step', n, g, go, tl, T: [T], stop: [tl], back: bk, P: [[0, u.x, 0], [go, u.x, 0], [tl, X, gy, 'lin'], [T - 0.1, X + 3, gy], [T, g.x + USN_RC.cut, gy, 'in'], [bk, g.x + USN_RC.cut, gy], [hm, u.x, 0, 'lin']], fl: [[0, 1], [bk + 0.06, 0], [hm - 0.02, 1]], home: { at: hm - T, dur: 0.01 } })); usnAfter(a, hm - T + 0.3);
}
// AROUND THE BACK. by: they go by, st: the last print, behind you
function usnBackPlan(F, a) {
  const u = a.actor, g = sfkOne(a), gy = sfkGy(a, g), [w0, w1] = jgBeat(F, a, USN_BT.usnBack), X1 = g.x + USN_RC.flat + 14, go = 0.3, t1 = go + usnRun(u.x - X1), T1 = t1 + w0 + 0.2, X2 = g.x - USN_RC.stab - 14, st = T1 + 0.72, T2 = st + w1, bk = T2 + 0.6, hm = bk + 0.95;
  const K = [[go - 0.04, 'rn', 0.24], [t1 - 0.02, 'rn', 0], [T1 - 0.1, 'pA', Math.max(0.1, T1 - t1 - 0.1)], [T1, 'pB', 0.07, 'in'], [T1 + 0.07, 'pB', 0], [T1 + 0.24, 'pC', 0.15, 'out'], [T1 + 0.4, 'rn', 0.16], [st - 0.05, 'rn', 0], [st + 0.13, 'tA', 0.17, 'out'], [T2 - 0.12, 'tW', Math.max(0.05, w1 - 0.27)], [T2, 'tB', 0.055, 'in'], [T2 + 0.24, 'tB', 0], [T2 + 0.46, 'tC', 0.2], [bk + 0.14, 'rn', 0.16], [hm - 0.1, 'rn', 0], [hm + 0.24, 'idle', 0.3]];
  sfkSet(F, a, K, [usnB(a, T1, g, { str: 0.84, wt: 9, usn: 'flat' }), usnB(a, T2, g, { str: 1.02, wt: 11, usn: 'stab' })], usnSf({ m: 'back', g, go, by: T1, st, T: [T1, T2], stop: [t1, st], back: bk,
    P: [[0, u.x, 0], [go, u.x, 0], [t1, X1, gy + 4, 'lin'], [T1 - 0.08, X1, gy + 4], [T1, X1 - 14, gy + 5, 'lin'], [T1 + 0.09, X1 - 30, gy + 8, 'lin'], [T1 + 0.36, g.x - 10, gy + 15, 'lin'], [T1 + 0.56, X2 + 34, gy + 9, 'lin'], [st, X2, gy + 1, 'lin'], [T2 - 0.09, X2 - 3, gy], [T2, X2 + 14, gy, 'in'], [bk, X2 + 14, gy], [bk + 0.4, g.x - 10, gy - 13, 'lin'], [hm, u.x, 0, 'lin']],
    fl: [[0, 1], [st - 0.04, 0], [hm - 0.02, 1]], home: { at: hm - T2, dur: 0.01 } })); usnAfter(a, hm - T2 + 0.3);
}
// a line through points [when, x, y], bent the way somebody running bends it. In short straight pieces
function usnBend(Q, st = 0.045) {
  const out = [], n = Q.length, v = i => { const p = Q[Math.max(0, i - 1)], q = Q[Math.min(n - 1, i + 1)], d = q[0] - p[0] || 1; return [(q[1] - p[1]) / d, (q[2] - p[2]) / d]; };
  for (let i = 0; i < n - 1; i++) { const a = Q[i], b = Q[i + 1], h = b[0] - a[0], m = Math.max(1, Math.round(h / st)), A = v(i), B = v(i + 1); for (let j = i ? 1 : 0; j <= m; j++) { const z = j / m, z2 = z * z, z3 = z2 * z, c = [2 * z3 - 3 * z2 + 1, z3 - 2 * z2 + z, -2 * z3 + 3 * z2, z3 - z2]; out.push([a[0] + h * z, c[0] * a[1] + c[1] * h * A[0] + c[2] * b[1] + c[3] * h * B[0], c[0] * a[2] + c[1] * h * A[1] + c[2] * b[2] + c[3] * h * B[1], 'lin']); } } return out;
}
// ALONG THE WATER. In through one of you, out the other side, around, and in again. sd: which side of each of you they come from (1 the right)
function usnSeaPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, USN_BT.usnSea), W = jgWho(F, a, 3), R = USN_RC.flat, sd = [1, -1, 1], T0 = 1.42, T = [T0, T0 + B[0], T0 + B[0] + B[1]], go = 0.36, Y = g => sfkGy(a, g, 3), at = (i, x) => W[i].x + sd[i] * x;
  const hm = T[2] + 1.72, Q = [[go, u.x, 0], [go + 0.42, u.x - 24, 40], [T[0] - 0.3, at(0, R + 74), Y(W[0]) + 8], [T[0], at(0, R), Y(W[0])]];
  for (let i = 0; i < 3; i++) { const g = W[i], y = Y(g); Q.push([T[i] + 0.16, at(i, R - 74), y + 9]); if (i < 2) { const h = W[i + 1], gap = T[i + 1] - T[i], x = Math.min(at(i, 0), at(i + 1, 0)), X = Math.max(at(i, 0), at(i + 1, 0)), far = sd[i] > 0 ? Math.max(22, x - 176) : Math.min(478, X + 176), ym = (y + Y(h)) / 2; Q.push([T[i] + 0.16 + (gap - 0.3) * 0.5, far, ym + (Y(h) > y ? 10 : -8)], [T[i + 1] - 0.13, at(i + 1, R + 34), Y(h) - 2], [T[i + 1], at(i + 1, R), Y(h)]); } }
  Q.push([T[2] + 0.5, W[2].x - 58, Y(W[2]) + 20], [T[2] + 0.8, W[2].x + 16, Math.min(62, Y(W[2]) + 38)], [hm - 0.2, u.x - 26, 8], [hm, u.x, 0]);
  const K = [[go, 'rn', 0.3]]; T.forEach((t, i) => K.push([t - 0.26, 'rn', 0], [t - 0.11, 'wA', 0.15], [t - 0.05, 'wS', 0.06, 'in'], [t, 'wB', 0.05, 'lin'], [t + 0.05, 'wB', 0], [t + 0.2, 'wC', 0.14, 'out'], [t + 0.33, 'rn', 0.13])); K.push([hm - 0.06, 'rn', 0], [hm + 0.24, 'idle', 0.3]);
  const turn = i => T[i] + 0.16 + (T[i + 1] - T[i] - 0.3) * 0.5;
  sfkSet(F, a, K, W.map((g, i) => usnB(a, T[i], g, { str: [0.6, 0.64, 0.74][i], wt: 8, usn: 'flat' })), usnSf({ m: 'sea', W, go, T, sd, wet: [0.1, T[2] + 0.75], P: [[0, u.x, 0], [go - 0.01, u.x, 0], ...usnBend(Q)], fl: [[0, 1], [turn(0), 0], [turn(1), 1], [T[2] + 0.5, 0], [hm - 0.02, 1]], home: { at: hm - T[2], dur: 0.01 } })); usnAfter(a, hm - T[2] + 0.3);
}
// NOBODY THERE. a.sf: gone they go, r0 the first print, hush they all stop, dry the water's gone, T the five cuts, fall when the sand starts to come down, Z when it has
function usnAllPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, USN_BT.usnAll), W = jgWho(F, a, 5), R = sfkRow(F), gone = 0.62, r0 = 0.66, hush = 3.0, dry = hush + 0.75, T = [hush + B[0]]; for (let i = 1; i < 5; i++) T.push(T[i - 1] + B[i]);
  for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((x, j) => j && W.indexOf(x) !== j); if (i >= 0) W[i] = h; }          // (nobody's left out)
  const g = W[4], gy = sfkGy(a, g), TF = T[4], X = g.x + USN_RC.cut, fall = T[3] + 1.02, Z = TF + 0.95, bk = Z + 0.35, hm = bk + 0.9, K = [[0.3, 'bA', 0.28], [gone, 'bB', 0.28], [gone + 0.012, 'gone', 0], [TF - 0.002, 'gone', 0], [TF, 'aB', 0], [TF + 0.24, 'aB', 0], [Z, 'aC', 0.4], [bk + 0.12, 'rn', 0.12], [hm - 0.1, 'rn', 0], [hm + 0.26, 'idle', 0.34]];
  sfkSet(F, a, K, T.map((t, i) => usnB(a, t, W[i], { str: [0.42, 0.44, 0.44, 0.48, 0.82][i], wt: i > 3 ? 20 : 11, usn: 'all', usnI: i })), usnSf({ m: 'all', fin: true, W, gone, r0, hush, dry, T, TF, fall, Z, wet: [0.2, hush + 0.05], R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy }, back: bk,
    P: [[0, u.x, 0], [gone, u.x, 0], [gone + 0.02, X, gy, 'lin'], [bk, X, gy], [hm, u.x, 0, 'lin']], fl: [[0, 1], [bk + 0.06, 0], [hm - 0.02, 1]], home: { at: hm - TF, dur: 0.01 } }));
  a.blows.forEach((b, i) => { if (i < 4) b.sfkFor = null; }); usnAfter(a, hm - TF + 0.34);          // (for the first four they're nowhere)
}
const usnM = (name, plan, o) => Object.assign({ name, who: 'unseen', ranged: true, delay: 0.95, camTall: 160, prep: plan, lead: [], blows: [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], tail: [], end: 1.6, carryAll: true }, o), USN_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  usnStep: usnM('Steps', usnStepPlan), usnBack: usnM('Around the Back', usnBackPlan), usnSea: usnM('Along the Water', usnSeaPlan, USN_ROW), usnAll: usnM('NOBODY THERE', usnAllPlan, Object.assign({ delay: 1.2, end: 2.6, camTall: 176 }, USN_ROW)),
});
KITS.unseen = { name: 'The Unseen', art: 'unseen', hp: 1850, stats: { str: 74, mag: 30, def: 17, res: 20, spd: 39, eva: 0 }, stagger: 46, weak: ['water'], resist: ['wind'], pickY: 56, moves: ['usnStep', 'usnBack', 'usnSea', 'usnAll'],
  ai: (F, u) => { const m = u.mem; if (!m.usnA && (u.hp <= u.hpMax * USN_LOW || m.n > 1 || (m.n === 1 && F.rng() < 0.85))) { m.usnA = 1; return sfkSay(u, 'usnAll'); } return sfkPick(F, u, [['usnStep', m.n ? 1 : 2], ['usnBack', 1.1], ['usnSea', 1.1], ['usnAll', m.usnA && sfkAgo(u, 'usnAll') > 4 ? 1 : 0]]); } };

// ---------------------------------------------------------------- the sand
function usnStick(F, u) { const was = !!u.usnS; u.usnS = 1; u.usnAt = F.t; fightEmit(F, 'usnSand', { unit: u, on: true, first: !was }); }
function usnOff(F, u) { if (!u.usnS) return; u.usnS = 0; fightEmit(F, 'usnSand', { unit: u, on: false }); }
{
  const fh0 = fightHurt; fightHurt = function (F, u) { if (!usnIs(u) || u.down) return fh0.apply(this, arguments); const hp = u.hp, r = fh0.apply(this, arguments); if (F.act && hp > u.hp) usnStick(F, u); return r; };
  // after their turn it falls off, if it was on before that turn started
  const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments), a = F.act; if (F.usnLast === undefined) F.usnLast = null; if (a !== F.usnLast) { const p = F.usnLast; F.usnLast = a; if (p && usnIs(p.actor) && !p.actor.down && p.actor.usnAt < p.t0) usnOff(F, p.actor); } return r; };
}
{ const load = () => {
  RFE_KINDS.add('unseen'); sfkFights('unseen', 'The Unseen', { low: 0.5, enemies: [{ kind: 'unseen', x: 500, y: FIGHT_Y }] }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['unseen' + e]) FIGHTS['unseen' + e] = Object.assign({}, FIGHTS['unseen' + e], { field: 'lastbeach' });
  SFK_DMG.push((F, u) => (usnIs(u) && u.usnS ? USN_WEAK : 1)); SFK_STAT.push((F, u, add) => { if (usnIs(u)) add(u.usnS ? 'usnSand' : 'usnNot'); });
  SFK_AUTO.push((F, u, id, m, t) => (usnIs(t) && t.usnS ? 3 : 0));          // (now that there's somebody to hit)
  sfkGloss([{ id: 'usnNot', name: 'Unseen', icon: 'usnNot', short: 'Hit them and sand sticks to them.', full: 'You cannot see them. Watch for their footprints and their shadow. Any hit makes sand stick to them, and then they take half again as much.' }, { id: 'usnSand', name: 'Covered in Sand', icon: 'usnSand', short: 'They take half again as much until their next turn is over.', full: 'Sand is stuck to them, so you can see them, and they take half again as much. It falls off when their next turn is over.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
