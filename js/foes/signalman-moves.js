'use strict';
// THE SIGNALMAN (elite, area 4 act 3, plan 75): his moves, his rule, his mind (data and engine only). Drawn in signalman.js, effects in signalman-fx.js. Names start with sgm.
//
// He's nineteen and he's good at it. He tells the ships what's coming. He's telling you as well, and it isn't his fault if you can't read.
//
// HIS RULE: HE NEVER LIES. Before each of his four he holds the flags in one position for a moment.
//  - the position says HOW it comes, and that never changes: red up is at once, blue across is late, both down is twice, crossed is a leap that hits two of you;
//  - it also says WHO: the one at the front, in the middle or at the back. That's dealt out when the fight starts and stays the same until it ends;
//  - from half health he holds two positions, one after the other, and then does both.
//
//   sgmRed    Red Up          the red one, like a spear, and he hardly waits
//   sgmBlue   Blue Across     he waits. Then the blue one, along the floor
//   sgmBoth   Both Down       both poles on your head, and again
//   sgmCross  Crossed         vaults on his poles onto one of you, and off that one onto another
//   sgmAgain  Say Again       no flags this time. Whatever he did last, he does it again, to the same one
//   sgmOut    Out             a flag round somebody, and he pulls: they spin off and their turn comes later
//   sgmAll    Every Flag We Have   (once, under 30%) forty of them on a line. Six light up. Remember the order
const SGM_LOW = 0.3, SGM_ID = ['sgmRed', 'sgmBlue', 'sgmBoth', 'sgmCross'], SGM_OUT = 0.4, sgmIs = u => !!u && u.kind === 'signalman', SGM_Z = 146;
const SGM_BT = { sgmRed: [0, 0.12, 0.05], sgmBlue: [0.75, 1.1, 1.45], sgmBoth: [0.6, 0.95, 1.3], sgmCross: [0, 0.2, 0.4], sgmOut: [[0.1, 0.6], [0.5, 1.0], [0.3, 0.8]], sgmAll: [[0.74, 0.74, 1.05, 0.74, 0.92], [0.92, 0.74, 0.74, 1.08, 0.74], [0.74, 1.05, 0.74, 0.74, 1.0]] };
const sgmRow = F => F.living('hero').slice().sort((p, q) => q.x - p.x), sgmWho = (F, u, id) => { const R = sgmRow(F), w = (u.mem.sgWho || [0, 1, 2, 0])[SGM_ID.indexOf(id)]; return R[R.length === 1 ? 0 : R.length === 2 ? (w === 2 ? 1 : w === 1 ? 1 : 0) : w]; };
const sgmBig = u => u.hp <= u.hpMax * 0.5;
// one position, held: poses, and what the effects need
function sgmSign(S, K, t, id, hold) { const n = SGM_ID.indexOf(id) + 1; K.push([t + 0.1, 'sg0', 0.1, 'in'], [t + 0.2, 's' + n, 0.1, 'in'], [t + 0.32, 's' + n + 'b', 0.12, 'out'], [t + 0.2 + hold, 's' + n + 'b', 0]); S.sig.push([t + 0.2, id, t + 0.2 + hold]); return t + 0.24 + hold; }
// what each one does, from s seconds in and x0 (where he's standing): gives back when and where he's finished
const SGM_DO = {
  sgmRed(F, a, s, x, gy0, K, P, L, g, w) {
    const T = s + 0.5 + w, gy = sfkGy(a, g, 1); K.push([s + 0.2, 'rdA', 0.18, 'out'], [T - 0.12, 'rdB', Math.max(0.08, T - s - 0.34), 'lin'], [T, 'rdC', 0.08, 'in'], [T + 0.12, 'rdD', 0.1, 'out']); P.push([s, x, gy0], [T - 0.2, lerp(x, g.x + 92, 0.8), lerp(gy0, gy, 0.8), 'step'], [T, g.x + 50, gy, 'in'], [T + 0.16, g.x + 46, gy, 'out']);
    L.push(sfkB(a, T, g, { wt: 9, str: 1.05, big: true, sgR: true })); return [T + 0.34, g.x + 46, gy];
  },
  sgmBlue(F, a, s, x, gy0, K, P, L, g, w) {
    const T = s + 0.72 + w, gy = sfkGy(a, g, 1); let z = s + 0.3; K.push([z, 'blA', 0.26]); for (let i = 0; z + 0.3 < T - 0.44; i++) K.push([z += 0.3, i % 2 ? 'blA3' : 'blA2', 0.29]); /* he sways while he waits */ K.push([T - 0.16, 'blB', Math.max(0.1, T - 0.18 - z), 'lin'], [T, 'blC', 0.1, 'in'], [T + 0.16, 'blD', 0.13, 'out']); P.push([s, x, gy0], [s + 0.62, g.x + 78, gy, 'step'], [T - 0.18, g.x + 58, gy, 'lin'], [T, g.x + 38, gy, 'in'], [T + 0.18, g.x + 34, gy, 'out']);
    L.push(sfkB(a, T, g, { wt: 10, str: 1.15, big: true, sgL: true })); return [T + 0.36, g.x + 34, gy];
  },
  sgmBoth(F, a, s, x, gy0, K, P, L, g, w) {
    const T = s + 0.86, T2 = T + w, gy = sfkGy(a, g, 1); K.push([s + 0.18, 'cr0', 0.16], [s + 0.4, 'bdA', 0.16, 'out'], [T - 0.1, 'bdB', 0.26, 'lin'], [T, 'bdC', 0.08, 'in'], [T + 0.12, 'bdD', 0.1, 'out'], [T2 - 0.24, 'bdE', Math.min(0.24, w - 0.3), 'out'], [T2 - 0.08, 'bdF', 0.14, 'lin'], [T2, 'bdC', 0.07, 'in'], [T2 + 0.14, 'bdD', 0.12, 'out']);
    P.push([s, x, gy0], [s + 0.2, x - 10, gy0], [T - 0.1, g.x + 46, gy, null, 26, 40], [T, g.x + 38, gy, 'in', 0], [T2 - 0.36, g.x + 42, gy], [T2 - 0.1, g.x + 44, gy, 'out', 12], [T2, g.x + 36, gy, 'in', 0]); L.push(sfkB(a, T, g, { wt: 7, str: 0.62, sgD: 1 }), sfkB(a, T2, g, { wt: 9, str: 0.78, big: true, sgD: 2 })); return [T2 + 0.34, g.x + 36, gy];
  },
  sgmCross(F, a, s, x, gy0, K, P, L, g, w) {
    const R = sgmRow(F), h = R.length > 1 ? R[(R.indexOf(g) + 1) % R.length] : g, gy = sfkGy(a, g, 1), hy = sfkGy(a, h, 1), pl = s + 0.5, T = pl + 0.82 + w * 0.3, T2 = T + 0.78 + w, up = 0.3;
    K.push([s + 0.16, 'cr0', 0.14], [pl - 0.12, 'cr0', 0], [pl, 'crP', 0.1, 'in'], [pl + 0.2, 'crV', 0.18, 'out'], [pl + 0.44, 'crX', 0.18], [T - 0.08, 'crY', Math.max(0.08, T - pl - 0.56), 'lin'], [T, 'crC', 0.08, 'in'], [T + 0.14, 'crP', 0.1], [T + 0.22, 'crP', 0], [T + 0.4, 'crV', 0.16, 'out'], [T2 - 0.24, 'crX', 0.16], [T2 - 0.08, 'crY', 0.14, 'lin'], [T2, 'crC', 0.07, 'in'], [T2 + 0.14, 'crD', 0.12, 'out']);
    P.push([s, x, gy0], [pl, lerp(x, g.x, 0.42), lerp(gy0, gy, 0.3), 'step'], [pl + 0.1, lerp(x, g.x, 0.5), lerp(gy0, gy, 0.4), 'lin'], [T - up, g.x + 44, gy, 'out', 74], [T - 0.13, g.x + 42, gy, null, 70], [T, g.x + 34, gy, 'in', 0], [T + 0.24, g.x + 36, gy], [T2 - up, h.x + 42, hy, 'out', 66, 14], [T2 - 0.13, h.x + 40, hy, null, 62], [T2, h.x + 34, hy, 'in', 0]);
    L.push(sfkB(a, T, g, { wt: 8, str: 0.75, big: true, sgX: 1 }), sfkB(a, T2, h, { wt: 9, str: 0.8, big: true, sgX: 2 })); return [T2 + 0.34, h.x + 34, hy];
  },
};
const sgmHome = { at: 0.5, dur: 0.86, steps: 4 };
function sgmPlan(ids, sign) {
  return (F, a) => {
    const u = a.actor, S = { sig: [], fl: [[0, 1]], home: sgmHome }, K = [], P = [[0, u.x, 0], [0.1, u.x, 0]], L = [], list = typeof ids === 'function' ? ids(F, u) : ids, G = list.map(id => (sign ? sgmWho(F, u, id) : u.mem.sgG && !u.mem.sgG.down ? u.mem.sgG : sgmWho(F, u, id))); let t = 0.12;
    if (sign) list.forEach((id, i) => { t = sgmSign(S, K, t, id, list.length > 1 ? 0.5 : 0.62); void i; }); else { K.push([0.2, 'agA', 0.14, 'out'], [0.28, 'agB', 0.07, 'in'], [0.42, 'agA', 0.12, 'out'], [0.5, 'agB', 0.07, 'in']); S.clk = [0.28, 0.5]; t = 0.56; }
    let z = [t, u.x, 0]; list.forEach((id, i) => { const n = L.length; z = SGM_DO[id](F, a, z[0], z[1], z[2], K, P, L, G[i], jgBeat(F, { actor: a.actor, id }, SGM_BT[id])); for (let j = n; j < L.length; j++) L[j].def.sgI = id; if (i < list.length - 1) { K.push([z[0] + 0.02, 'cr0', 0.16]); P.push([z[0], z[1] + 22, z[2], 'out']); z = [z[0] + 0.02, z[1] + 22, z[2]]; } });
    if (sign) { u.mem.sgLast = list[list.length - 1]; u.mem.sgG = G[G.length - 1]; } S.P = P; sfkSet(F, a, K, L, S);
  };
}
function sgmOutPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w1, w2] = jgBeat(F, a, SGM_BT.sgmOut), gy = sfkGy(a, g, 1), T = 1.0 + w1, T2 = T + w2, K = [[0.24, 'ouA', 0.2], [T - 0.16, 'ouA2', Math.max(0.1, T - 0.42), 'lin'], [T - 0.02, 'ouB', 0.12, 'in'], [T + 0.14, 'ouC', 0.14, 'out'], [T2 - 0.1, 'ouC2', Math.max(0.06, w2 - 0.26), 'lin'], [T2, 'ouD', 0.09, 'in'], [T2 + 0.16, 'ouE', 0.14, 'out']];
  const P = [[0.1, u.x, 0], [0.8, g.x + 96, gy, 'step'], [T - 0.1, g.x + 92, gy], [T, g.x + 80, gy, 'in'], [T2 - 0.1, g.x + 88, gy, 'lin'], [T2, g.x + 102, gy, 'in']];
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 4, str: 0.4, ranged: true, sgO: 1 }), sfkB(a, T2, g, { wt: 9, str: 0.95, big: true, ranged: true, sgO: 2 })], { P, fl: [[0, 1]], sig: [], wrap: [T - 0.02, T2], home: { at: 0.6, dur: 0.5, steps: 2, back: true },
    carry: (h, s, w) => { const b = a.blows[1]; if (h !== (b && b.tgt) || s < T) return null; if (s < T2) return a.blows[0].grade === 'clean' ? null : { dx: 5 * smooth((s - T) / 0.3) + Math.round((hash2(Math.floor(s * 30), 1, 3) - 0.5) * 2) }; const k = s - T2; if (!b.grade || (b.grade === 'clean' && b.key !== 'dodge') || b.key === 'dodge' || k > 1.3) return null; const go = 1 - Math.pow(1 - clamp(k / 0.5, 0, 1), 2), bk = smooth(clamp((k - 0.8) / 0.45, 0, 1)); void w; return { dx: 40 * go * (1 - bk), up: 10 * Math.sin(Math.PI * clamp(k / 0.42, 0, 1)), fl: k < 0.62 ? (Math.floor(k * 11) % 2 ? 1 : 0) : undefined }; } });
}
// EVERY FLAG WE HAVE. up: when the line goes up; lit: when each of the six lights; Q: who each is for; T: the blows
function sgmAllPlan(F, a) {
  const u = a.actor, R = sgmRow(F), n = R.length, G = jgBeat(F, a, SGM_BT.sgmAll), Q = foeWild(R, 6, F.rng), K = [[0.26, 'fnA', 0.22], [0.42, 'fnA2', 0.14], [0.56, 'fnT', 0.09, 'in'], [0.86, 'fnT', 0]], P = [[0, u.x, 0], [0.1, u.x, 0], [0.5, u.x + 6, 0], [2.6, u.x + 6, 0]]; for (const h of R) if (!Q.includes(h)) { const i = Q.findIndex((q, j) => Q.indexOf(q) !== j); if (i >= 0) Q[i] = h; }
  for (let i = 0; i < 5; i++) K.push([1.02 + i * 0.26, i % 2 ? 'fnH2' : 'fnH1', 0.18, 'in']); K.push([2.36, 'fnW', 0.2, 'out'], [2.6, 'fnW', 0]); const lit = Array.from({ length: 6 }, (_, i) => 2.76 + 0.36 * i), dark = 5.1; lit.forEach((t, i) => { const c = 'fnC' + Math.max(0, R.indexOf(Q[i])) % 3; K.push([t - 0.07, 'fnU', 0.13], [t + 0.02, c, 0.08, 'in'], [t + 0.16, c, 0]); }); /* he gives the line its signals, one arm or the other or both, by whose it is */ K.push([dark - 0.1, 'fnW', 0.18], [dark + 0.14, 'cr0', 0.2]);
  const go = dark + 0.2, T = [go + 1.2]; for (const g of G) T.push(T[T.length - 1] + g); const X = h => h.x + 34, Y = h => sfkGy(a, h, 1), Z = SGM_Z, fl = [[0, 1]]; K.push([go + 0.16, 'fnJ', 0.12, 'out'], [go + 0.5, 'fnR1', 0.16]); P.push([go, u.x, 0, 'step'], [go + 0.42, u.x - 34, 0, 'out', Z + 14], [go + 0.52, u.x - 40, 0, 'in', Z]); let x = u.x - 40, t0 = go + 0.52;
  T.forEach((t, i) => { const h = Q[i], tx = X(h) + 8, far = Math.max(1, Math.round((t - 0.24 - t0) / 0.11)); fl.push([t0, tx > x + 3 ? 0 : 1], [t - 0.26, 1]); for (let j = 1; j <= far; j++) K.push([t0 + (t - 0.26 - t0) * j / far, j % 2 ? 'fnR2' : 'fnR1', 0.09]); P.push([t - 0.24, tx, lerp(0, Y(h), 0.6), 'lin', Z], [t - 0.17, tx + 1, lerp(0, Y(h), 0.8), 'out', Z + 9], [t, X(h), Y(h), 'in', 0]);
    K.push([t - 0.16, 'fnD', 0.08, 'out'], [t, 'crC', 0.1, 'in'], [t + 0.08, 'crP', 0.07]); if (i < 5) { P.push([t + 0.09, X(h) + 2, Y(h)], [t + 0.32, X(h) + 14, lerp(0, Y(h), 0.5), 'out', Z]); K.push([t + 0.24, 'fnJ', 0.12, 'out'], [t + 0.34, 'fnR1', 0.1]); x = X(h) + 14; t0 = t + 0.34; } });
  // the last: every flag there is goes one colour, and he comes down with all of them
  const g7 = n > 1 ? R.find(h => h !== Q[5]) || Q[5] : Q[5], t6 = T[5], up7 = t6 + 0.42, T7 = up7 + 1.5; K.push([t6 + 0.26, 'fnJ', 0.12, 'out'], [t6 + 0.5, 'fnG', 0.14], [T7 - 0.5, 'fnG', 0], [T7 - 0.3, 'bdA', 0.16, 'out'], [T7 - 0.1, 'bdB', 0.18, 'lin'], [T7, 'bdC', 0.08, 'in'], [T7 + 0.16, 'bdD', 0.14, 'out']); fl.push([t6 + 0.4, 1]);
  P.push([t6 + 0.1, X(Q[5]) + 2, Y(Q[5])], [up7, lerp(X(Q[5]), X(g7), 0.4) + 10, 0, 'out', Z - 2], [T7 - 0.5, X(g7) + 16, lerp(0, Y(g7), 0.6), null, Z - 2], [T7 - 0.24, X(g7) + 12, Y(g7), 'out', Z + 30], [T7, X(g7) + 4, Y(g7), 'in', 0]);
  const L = T.map((t, i) => sfkB(a, t, Q[i], { wt: 8, str: 0.62, big: true, sgF: i })).concat(sfkB(a, T7, g7, { wt: 14, str: 1.7, big: true, sgZ: true })); sfkSet(F, a, K, L, { P, fl, low: true, sig: [], row: R, line: [0.56, 2.3], lit, dark, T, T7, Q, g7, home: { at: 1.4, dur: 0.9, steps: 4 } });
}
const sgmOne = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], SGM_ROW = { spread: 'row', mix: true, wild: true }, SGM_TAIL = n => [[0.36, n, 0], [0.56, 'wkA', 0.2], [1.36, 'wkA', 0], [1.62, 'idle', 0.26]];
{
  const two = (F, u) => { const A = SGM_ID.filter(i => i !== u.mem.sgLast), x = A[Math.floor(F.rng() * A.length)], B = SGM_ID.filter(i => i !== x); return [x, B[Math.floor(F.rng() * B.length)]]; }, M = (id, name, tail) => { MOVES[id] = Object.assign({ name, who: 'signalman', ranged: true, delay: 1.05, prep: sgmPlan([id], true), lead: [], blows: sgmOne, tail: SGM_TAIL(tail), end: 1.64, camTall: id === 'sgmCross' ? 224 : 0 }, SGM_ROW); };
  M('sgmRed', 'Red Up', 'rdD'); M('sgmBlue', 'Blue Across', 'blD'); M('sgmBoth', 'Both Down', 'bdD'); M('sgmCross', 'Crossed', 'crD');
  Object.assign(MOVES, {
    sgmTwo: Object.assign({ name: 'Two Signals', who: 'signalman', ranged: true, delay: 1.3, prep: sgmPlan(two, true), lead: [], blows: sgmOne, tail: SGM_TAIL('blD'), end: 1.64, camTall: 224 }, SGM_ROW),
    sgmAgain: Object.assign({ name: 'Say Again', who: 'signalman', ranged: true, delay: 0.95, prep: (F, a) => sgmPlan([a.actor.mem.sgLast || 'sgmRed'], false)(F, a), lead: [], blows: sgmOne, tail: SGM_TAIL('blD'), end: 1.64, camTall: 224 }, SGM_ROW),
    sgmOut: { name: 'Out', who: 'signalman', ranged: true, delay: 1, prep: sgmOutPlan, lead: [], blows: sgmOne, tail: [[0.5, 'ouE', 0], [0.74, 'wkA', 0.2], [1.1, 'wkA', 0], [1.4, 'idle', 0.26]], end: 1.42 },
    sgmAll: Object.assign({ name: 'Every Flag We Have', who: 'signalman', ranged: true, delay: 1.5, prep: sgmAllPlan, lead: [], blows: sgmOne, tail: [[0.9, 'bdD', 0], [1.2, 'fnW', 0.24], [1.4, 'wkA', 0.2], [2.24, 'wkA', 0], [2.5, 'idle', 0.24]], end: 2.52, camTall: 210 }, SGM_ROW),
  });
}
KITS.signalman = { name: 'The Signalman', art: 'signalman', elite: true, hp: 2620, stats: { str: 68, mag: 40, def: 18, res: 18, spd: 30, eva: 4 }, stagger: 58, weak: ['fire'], resist: ['wind'], pickY: 44,
  moves: ['sgmRed', 'sgmBlue', 'sgmBoth', 'sgmCross', 'sgmTwo', 'sgmAgain', 'sgmOut', 'sgmAll'],
  ai: (F, u) => {
    if (u.hp <= u.hpMax * SGM_LOW && !u.mem.low) { u.mem.low = true; return sfkSay(u, 'sgmAll'); } const seen = u.mem.n || 0; if (seen < 2) return sfkSay(u, seen ? (u.mem.last === 'sgmBlue' ? 'sgmBoth' : 'sgmBlue') : F.rng() < 0.5 ? 'sgmRed' : 'sgmBlue');
    const b = sgmBig(u), z = u.mem.sgLast ? 1 : 0; return sfkPick(F, u, [['sgmRed', b ? 0.3 : 1], ['sgmBlue', b ? 0.3 : 1], ['sgmBoth', b ? 0.3 : 1], ['sgmCross', b ? 0.3 : 1], ['sgmTwo', b ? 2 : 0], ['sgmAgain', z && u.mem.last !== 'sgmOut' ? 0.8 : 0], ['sgmOut', sfkAgo(u, 'sgmOut') > 3 ? 0.9 : 0]]);
  } };
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (sgmIs(u)) { const D = [0, 1, 2], r = F.rng; for (let i = 2; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [D[i], D[j]] = [D[j], D[i]]; } u.mem = u.mem || {}; u.mem.sgWho = [D[0], D[1], D[2], D[Math.floor(r() * 3)]]; } return F; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) { const his = sgmIs(a.actor) && b.grade && !b.sgSeen, h = b.tgt || a.target; if (his) b.sgSeen = true; const r = fr0.apply(this, arguments); if (his && b.def.sgO === 2 && b.grade !== 'clean' && b.key !== 'dodge' && h && !h.down) { fightPush(F, h, SGM_OUT, 'push'); fightEmit(F, 'sgmOff', { unit: h, from: a.actor }); } return r; };
  sfkFights('signalman', 'The Signalman', { low: 0.29, x: 470 }); SFK_STAT.push((F, u, add) => { if (sgmIs(u)) add('sgmTrue'); });
  sfkGloss([{ id: 'sgmTrue', name: 'He Never Lies', icon: 'sgmTrue', short: 'Each flag position always means the same thing: who he attacks, and how the hit comes.', full: 'The Signalman holds his flags in a position before he attacks. Red up comes at once. Blue across comes late. Both down hits twice. Crossed hits two fighters. Each position also picks one place in the party\'s row, and that place stays the same for the whole fight.' }]);
}
