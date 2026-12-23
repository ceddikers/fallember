'use strict';
// THE LINE WALKER (area 4 act 3, plan 75): his moves, his rule, his mind (data and engine only). Drawn in linewalker.js, effects in linewalker-fx.js. Names start with lwk.
//
// A docker who hasn't had both feet on the ground since he was nine. Barefoot, red sash, a cargo hook in each hand.
//
// HIS RULE: UP THERE. He's on the rope over your heads: swords hardly reach him (aloft). Then the pier heaves and he's hanging on by his hands, down where everybody can get at him
// (u.lwHow 'hang'), until his next turn. A clean block as he swings down pulls him off it altogether (u.lwHow 'floor').
//
//   lwkSwing  Swing Down  one long arc on a loose rope, hook first
//   lwkHooks  Two Hooks   hangs from the rope by his knees and goes along it over your heads: four, upside down
//   lwkLoad   Load        cuts the rope that's holding up a net full of barrels
//   lwkRope   Tightrope   runs, drops on somebody feet first, and the rope throws him up again: three
const LWK_UP = 78, lwkIs = u => !!u && u.kind === 'linewalker', lwkDown = u => !!u.lwHow;
const LWK_BT = { lwkSwing: [0.1, 0.75, 0.4], lwkHooks: [[0.1, 0.44, 0.44, 0.44], [0.4, 0.44, 0.76, 0.44], [0.1, 0.72, 0.44, 0.6]], lwkLoad: [0.2, 0.7, 1.1], lwkRope: [[0.1, 0.8, 0.8], [0.4, 0.66, 1.0], [0.1, 1.04, 0.66]] };
// getting back up there first, if he's down. s: how long that takes
function lwkFrom(F, a) {
  const u = a.actor, how = lwkDown(u) ? u.lwHow : null; u.lwHow = null; u.grounded = 0; a.lwFrom = how; if (how === 'hang') return { s: 0.42, K: [[0.14, 'hangB', 0.14, 'out'], [0.26, 'kip', 0.12, 'in'], [0.42, 'std', 0.14, 'out']], P: [[0, u.x, 0], [0.42, u.x, 0]] };
  if (how) return { s: 0.6, K: [[0.16, 'crA', 0.14], [0.26, 'jmp', 0.08, 'in'], [0.44, 'kip', 0.16], [0.6, 'std', 0.14, 'out']], P: [[0, u.x, 0, 'lin', -LWK_UP], [0.18, u.x, 0, 'lin', -LWK_UP], [0.5, u.x, 0, 'out', 10], [0.6, u.x, 0, 'in', 0]] }; return { s: 0, K: [], P: [[0, u.x, 0]] };
}
// a swing on a rope: from (x0, g0) standing on the line, through the bottom at (x1, g1) at T1, up the other side to k of the way, and back to the line by T3
function lwkArc(P, t0, x0, g0, T1, x1, g1, T2, k, T3, xe) {
  const d = x0 - x1, h = LWK_UP + 6, R = (d * d + h * h) / (2 * h), th = Math.asin(clamp(d / R, -1, 1)), at = (a, g, t, e = 'lin') => P.push([t, x1 + R * Math.sin(a), g, e, -LWK_UP - 0 + 2 + R * (1 - Math.cos(a))]); for (let i = 1; i <= 8; i++) { const q = i / 8; at(th * Math.cos(q * Math.PI / 2), lerp(g0, g1, smooth(q)), lerp(t0, T1, q)); }
  for (let i = 1; i <= 5; i++) { const q = i / 5; at(-th * k * Math.sin(q * Math.PI / 2), g1, lerp(T1, T2, q)); } const a2 = -th * k, m = (T2 + T3) / 2; for (let i = 1; i <= 4; i++) { const q = i / 4; at(a2 * Math.cos(q * Math.PI / 2), lerp(g1, g1 * 0.4, q), lerp(T2, m, q)); } for (let i = 1; i <= 6; i++) { const q = i / 6; at(th * Math.sin(q * Math.PI / 2), lerp(g1 * 0.4, 0, q), lerp(m, T3, q)); } void xe; return { x: x1, z: -LWK_UP + 2 + R, g0, g1, t0, T1, T3 };
}
function lwkSwingPlan(F, a) {
  const u = a.actor, B = lwkFrom(F, a), g = sfkOne(a), s = B.s, w = jgBeat(F, a, LWK_BT.lwkSwing), J = s + 0.74 + w, T = J + 0.6, y = sfkGy(a, g, 1), x1 = g.x + 25, P = B.P.slice(), K = B.K.concat([[s + 0.24, 'swA', 0.2], [s + 0.44, 'swA2', 0.2], [J - 0.06, 'swA2', 0], [J + 0.06, 'swB', 0.1, 'in'], [T - 0.16, 'swB', 0], [T - 0.07, 'swP', 0.09, 'out'], [T, 'swC', 0.07, 'in']]);
  P.push([s + 0.3, u.x, 0], [J - 0.05, u.x + 13, 0, 'out'], [J, u.x + 12, 0, 'in', 3]); const R = lwkArc(P, J, u.x + 12, 0, T, x1, y, T + 0.42, 0.62, T + 1.3);
  P.push([T + 1.42, u.x + 6, 0, 'out', 5], [T + 1.56, u.x, 0, 'in', 0]); sfkSet(F, a, K, [sfkB(a, T, g, { wt: 10, str: 1.35, big: true, lwS: true })], { P, fl: [[0, 1]], rope: R, past: true, home: { at: 1.58, dur: 0.1 } });
}
// upside down and along the line: over each of them in turn, one hook and then the other
function lwkHooksPlan(F, a) {
  const u = a.actor, B = lwkFrom(F, a), s = B.s, bt = jgBeat(F, a, LWK_BT.lwkHooks), Q0 = foeWild(F.living('hero'), 4, F.rng), Q = [0, 1, 2, 3].map(i => Q0[i % Q0.length]), K = B.K.slice(), P = B.P.slice(), L = []; let t = s + 0.24, x = Q[0].x + 40, y = sfkGy(a, Q[0], 1); K.push([t, 'cr', 0.18], [t + 0.12, 'rn', 0.08]); P.push([t, u.x, 0]); stvGo(P, t, t + 0.52, u.x, 0, x + 34, y * 0.7); t += 0.52; K.push([t, 'rn', 0], [t + 0.14, 'khA', 0.12, 'in'], [t + 0.3, 'khB', 0.16, 'out']); P.push([t + 0.3, x + 6, y, 'out']); t += 0.42 + bt[0]; const seq = ['khL', 'khR', 'khL', 'khX'];
  Q.forEach((g, i) => { const T = i ? L[i - 1].L - a.t0 + bt[i] : t + 0.14, big = i === 3, p = i % 2 ? 'khRw' : big ? 'khXw' : 'khLw', gx = g.x + (big ? 22 : 26), gy = sfkGy(a, g, 1); K.push([T - (big ? 0.12 : 0.1), big ? 'khXw' : p, i ? Math.min(0.24, bt[i] - 0.22) : 0.16, 'out'], [T, seq[i], 0.07, 'in'], [T + 0.09, seq[i] + '2', 0.09, 'out']); P.push([T - 0.05, gx + 4, gy], [T, gx, gy, 'in']); L.push(sfkB(a, T, g, { wt: big ? 9 : 6, str: big ? 0.8 : 0.5, big, lwH: i })); x = gx; y = gy; });
  P.sort((p, q) => p[0] - q[0]); sfkSet(F, a, K.sort((p, q) => p[0] - q[0]), L, { P, fl: [[0, 1]], knees: true, home: { at: 0.66, dur: 0.74, steps: 6 } });
}
function lwkLoadPlan(F, a) {
  const u = a.actor, B = lwkFrom(F, a), g = sfkOne(a), s = B.s, w = jgBeat(F, a, LWK_BT.lwkLoad), c = s + 0.8, T = c + 0.62 + w, K = B.K.concat([[s + 0.22, 'ldA', 0.2], [s + 0.44, 'ldB', 0.2], [c - 0.1, 'ldB', 0.12], [c, 'ldC', 0.07, 'in'], [c + 0.14, 'ldC2', 0.12, 'out'], [c + 0.4, 'ldD', 0.24], [T, 'ldD', 0]]), P = B.P.concat([[s + 0.2, u.x, 0], [s + 0.44, u.x + 14, 0]]);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 13, str: 1.5, big: true, ranged: true, lwN: true })], { P, fl: [[0, 1]], load: { c, T, in: s + 0.1 }, home: { at: 0.6, dur: 0.3 } });
}
// off the rope onto somebody and back up to it, and it gives a bit further every time
function lwkRopePlan(F, a) {
  const u = a.actor, B = lwkFrom(F, a), s = B.s, bt = jgBeat(F, a, LWK_BT.lwkRope), Q0 = foeWild(F.living('hero'), 3, F.rng), Q = [0, 1, 2].map(i => Q0[i % Q0.length]).sort((p, q) => (Q0.length > 2 ? 0 : 0)), K = B.K.slice(), P = B.P.slice(), L = []; let t = s + 0.24 + bt[0], x = u.x, y = 0, T = 0; const J0 = t + 0.5, x0 = Q[0].x + 74; K.push([s + 0.2, 'cr', 0.18], [t, 'rn', 0.1], [J0 - 0.04, 'rn', 0]); P.push([s + 0.2, u.x, 0], [t, u.x + 3, 0]); stvGo(P, t, J0, u.x + 3, 0, x0, sfkGy(a, Q[0]) * 0.4); x = x0; y = sfkGy(a, Q[0]) * 0.4;
  Q.forEach((g, i) => { const gy = sfkGy(a, g, 1), gx = g.x + 12, up = i ? T + Math.max(0.3, bt[i] * 0.52) : J0; if (i) { const mx = lerp(x, gx, 0.5) + 16; P.push([up - 0.08, mx, lerp(y, gy, 0.5), 'out', -4], [up, mx, lerp(y, gy, 0.5), 'out', -14]); K.push([T + 0.1, 'bcA', 0.08, 'in'], [up - 0.08, 'bcU', 0.16], [up, 'dip', 0.06, 'in']); if (i === 2) K.push([up + 0.14, 'flp', 0.12]); x = mx; } else { P.push([J0 + 0.05, x - 4, y, 'out', -12]); K.push([J0 + 0.05, 'dip', 0.06, 'in']); } T = up + (i ? bt[i] - (up - T) : 0.52); const h = 52 + 14 * i, m = lerp(up, T, 0.44); P.push([m, lerp(x, gx, 0.56), lerp(y, gy, 0.6), 'out', h], [T, gx, gy, 'in', -LWK_UP + (i ? 40 : 32)]); K.push([lerp(up, m, i === 2 ? 1 : 0.6), i === 2 ? 'flp2' : 'tuk', i === 2 ? 0.2 : 0.12], [T - 0.1, i === 2 ? 'stW3' : 'stW', Math.min(0.16, T - m - 0.1)], [T, i === 2 ? 'stK3' : 'stK', 0.07, 'in']); L.push(sfkB(a, T, g, { wt: i === 2 ? 11 : 7, str: i === 2 ? 1.0 : 0.6, big: true, lwT: i })); x = gx; y = gy; });
  P.push([T + 0.06, x, y, 'lin', -LWK_UP + 38], [T + 0.44, lerp(x, u.x, 0.4), y * 0.4, 'out', 34], [T + 0.72, lerp(x, u.x, 0.72), 0, 'in', -8], [T + 0.8, lerp(x, u.x, 0.76), 0, 'out', 0], [T + 1.2, u.x, 0, 'walk', 0]); sfkSet(F, a, K.sort((p, q) => p[0] - q[0]), L, { P, fl: [[0, 1], [T + 0.8, 0], [T + 1.22, 1]], past: true, home: { at: 1.24, dur: 0.1 } });
}
const lwkOne = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], LWK_ROW = { spread: 'row', mix: true, wild: true }, LWK_OFF = [[0.12, 'flA', 0.1, 'out'], [0.34, 'flB', 0.16, 'in'], [0.8, 'flB', 0], [1.1, 'floor', 0.3], [1.3, 'wkF', 0.16], [2.2, 'floor', 0.2]];
Object.assign(MOVES, {
  lwkSwing: { name: 'Swing Down', who: 'linewalker', delay: 1.1, ranged: true, prep: lwkSwingPlan, lead: [], blows: lwkOne, tail: [[0.1, 'swC2', 0.08, 'out'], [0.4, 'swD', 0.2], [0.8, 'swD', 0], [1.24, 'swE', 0.3], [1.42, 'cr', 0.12], [1.58, 'std', 0.12], [1.8, 'idle', 0.2]], end: 1.82 },
  lwkHooks: Object.assign({ name: 'Two Hooks', who: 'linewalker', delay: 0.95, ranged: true, prep: lwkHooksPlan, lead: [], blows: lwkOne, tail: [[0.34, 'khB', 0.2], [0.54, 'khA', 0.16, 'in'], [0.66, 'rnB', 0.12, 'out'], [1.4, 'rnB', 0], [1.6, 'idle', 0.2]], end: 1.6 }, LWK_ROW),
  lwkLoad: { name: 'Load', who: 'linewalker', delay: 1.15, ranged: true, prep: lwkLoadPlan, lead: [], blows: lwkOne, tail: [[0.1, 'ldE', 0.08, 'in'], [0.6, 'ldE', 0], [0.9, 'idle', 0.26]], end: 1.0 },
  lwkRope: Object.assign({ name: 'Tightrope', who: 'linewalker', delay: 1.05, ranged: true, prep: lwkRopePlan, lead: [], blows: lwkOne, tail: [[0.06, 'stK', 0], [0.2, 'flp', 0.12, 'out'], [0.44, 'flp2', 0.2], [0.46, 'bcU', 0], [0.66, 'bcU', 0], [0.74, 'dip', 0.06, 'in'], [0.86, 'rnB', 0.1], [1.2, 'rnB', 0], [1.4, 'idle', 0.2]], end: 1.42 }, LWK_ROW),
});
KITS.linewalker = { name: 'Line Walker', art: 'linewalker', hp: 1160, stats: { str: 62, mag: 36, def: 18, res: 18, spd: 36, eva: 0 }, stagger: 34, weak: ['wind'], resist: ['earth'], pickY: 104, wsNo: true, aloft: 0.35, aloftStag: true, moves: ['lwkSwing', 'lwkHooks', 'lwkLoad', 'lwkRope'],
  hvAfter: (F, u) => { if (u.down || u.broken) return; if (lwkDown(u)) return; u.grounded = 1; u.lwHow = 'hang'; fightEmit(F, 'lwkHang', { unit: u }); },
  ai: (F, u) => (!u.mem.n ? sfkSay(u, 'lwkSwing') : sfkPick(F, u, [['lwkSwing', 1.1], ['lwkHooks', 1], ['lwkLoad', sfkAgo(u, 'lwkLoad') > 2 ? 1 : 0.2], ['lwkRope', 1]])) };
{
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, off = lwkIs(u) && b.def && b.def.lwS && b.grade === 'clean' && b.key !== 'dodge' && !b.lwSeen && !u.down; if (off) b.lwSeen = true; const r = fr0.apply(this, arguments); if (!off || u.down) return r; const S = a.sf, z = b.L - a.t0;
    S.off = true; S.past = true; const q = { x: S.rope.x, gy: S.rope.g1 }; S.P = S.P.filter(p => p[0] <= z + 0.001).concat([[z + 0.14, q.x + 8, q.gy, 'out', -LWK_UP + 14], [z + 0.34, q.x + 26, q.gy, 'in', -LWK_UP], [z + 0.46, q.x + 34, q.gy, 'out', -LWK_UP + 5], [z + 0.56, q.x + 38, q.gy, 'in', -LWK_UP], [z + 1.2, q.x + 38, q.gy, 'lin', -LWK_UP]]); const n = 6; for (let i = 1; i <= n; i++) { const k = i / n; S.P.push([z + 1.2 + 0.95 * k, lerp(q.x + 38, u.x, k), q.gy * (1 - k), 'walk', -LWK_UP]); }
    S.fl = [[0, 1], [z + 1.16, 0], [z + 2.16, 1]]; S.home = { at: 2.3, dur: 0.1 }; a.move = Object.assign({}, a.move, { tail: LWK_OFF, end: 2.34 }); if (isFinite(a.endT)) a.endT = Math.max(a.endT, b.L + 2.34); u.lwHow = 'floor'; u.grounded = 2; fightEmit(F, 'lwkOff', { unit: u, hero: b.tgt || a.target }); fightPush(F, u, 0.3, 'push'); return r;
  };
  // whatever knocks him silly knocks him down here as well
const nt0 = fightNextTurn; fightNextTurn = function (F) { for (const u of F.units) if (lwkIs(u) && u.broken && !u.down && u.lwHow !== 'floor') { u.lwHow = 'floor'; u.grounded = Math.max(1, u.grounded || 0); fightEmit(F, 'lwkOff', { unit: u, broke: true }); } return nt0.apply(this, arguments); };
  sfkFights('linewalker', 'The Line Walker', { low: 0.5, x: 470 });
}
