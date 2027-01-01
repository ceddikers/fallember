'use strict';
// THE KITE FIGHTER (elite, area 5 act 2, plan 77 item 16): his moves, his rule, his mind (data and engine only). Drawn in kitefighter.js, effects in kitefighter-fx.js. Names start with kfr (him) and kfk (his kite).
//
// A thin man on the end of a string. On the other end there's a dragon, and it's forty meters long and made of paper.
//
// HIS RULE: HIM OR IT. The kite is a target of its own (kind kfkite).
//  - while it flies he takes half from everything: it comes down and gets in the way;
//  - its string has three strands. A clean press on the kite cuts one, two at the most from one attack. With none left it drifts off;
//  - then he takes half as much again, and his next turn goes on running after it. He ties it back on with one strand more than last time (five at the most);
//  - Up You Come: miss the landing and he trades places in the turn order with whoever it was, if that gets him his turn sooner;
//  - on the Raft you can trade for a go on it: 2 Focus, and you hold the string until his next turn. It won't get in anybody's way for him (RFE_TRADES.kfrGo).
//
//   kfrStoop   Stoop                up it goes, and him with it. Then he lets himself fall and it comes straight down
//   kfrString  String               round and round with the line out. It comes down at one of you every time round
//   kfrTails   Nine Tails           it's gone past, and here comes the tail. Every crack is a yank of his
//   kfrUp      Up You Come          a loop of tail, a ride round the masts, and it lets go
//   kfrFoot    Footwork             one hand on the line and three kicks
//   kfrRun     Come Back            (it's got away) he runs after it
//   kfrFin     Every Kite in Town   (once, under 30%) he whistles, and everybody puts one up
//
const KFR_LOW = 0.3, KFR_N = 3, KFR_MAX = 5, KFR_HALF = 0.5, KFR_OPEN = 1.5, KFK_AT = { x: -86, y: -2 }, KFR_DROP = 0.44, KFR_DIVE = 0.56, kfrIs = u => !!u && u.kind === 'kitefighter';
const KFR_BT = { kfrStoop: [0.1, 0.56, 1.04], kfrString: [[0, 0.78, 1.1], [1, 1.02, 0.74], [0, 1.2, 0.86]], kfrTails: [[0.1, 0.56, 0.94, 0.5], [0.5, 0.86, 0.5, 0.7], [0.3, 0.52, 0.52, 1.1]], kfrUp: [[0.2, 0.84, 1], [0.7, 1.5, 3], [0.1, 1.86, 3]], kfrFoot: [[0, 0.52, 1.08], [1, 0.98, 0.66], [2, 0.6, 0.84]], kfrFin: [[0.86, 0.62, 1.04, 0.7, 0.6], [0.62, 1.1, 0.6, 0.66, 0.94], [0.98, 0.6, 0.76, 1.12, 0.58]] };
const kfrMv = (name, prep, more) => Object.assign({ name, who: 'kitefighter', ranged: true, delay: 1, prep, lead: [], blows: RFE_B1, tail: [], end: 1, camTall: 176 }, more || {}), kfrHome = o => Object.assign({ at: 0.6, dur: 0.5, steps: 3, back: true }, o || {});
const kfrKite = (F, u) => F.units.find(q => q.kind === 'kfkite' && q.kfrOf === u.id) || null, kfrUpNow = (F, u) => { const k = kfrKite(F, u); return !!k && !k.down; };

// w: how long the two of them hang about up there. The drop is always the same
function kfrStoopPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, KFR_BT.kfrStoop), X = Math.min(u.x - 78, g.x + 186), go = 1.26 + w, T = go + KFR_DIVE, K = [[0.2, 'hlA', 0.18], [0.36, 'hlB', 0.09, 'in'], [0.52, 'hlA', 0.12], [0.68, 'hlB', 0.09, 'in'], [0.86, 'hnA', 0.16, 'out']];
  for (let t = 1.1, i = 0; t < go - 0.1; t += 0.23, i++) K.push([t, i & 1 ? 'hnA' : 'hnB', 0.2]); K.push([go + 0.04, 'hnC', 0.12], [go + 0.22, 'flA', 0.12], [go + 0.32, 'flB', 0.07, 'in'], [T, 'flB', 0]);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 12, str: 1.5, big: true, kfrSt: true })], { P: [[0.02, u.x, 0], [0.34, X, 0, 'walk'], [0.74, X, 0], [1.06, X - 6, 0, 'out', 30], [go + 0.06, X - 8, 0, null, 36], [go + 0.32, X + 16, 0, 'in', 0], [T + 0.2, X + 18, 0]], fl: [[0, 1]], kd: { m: 'stoop', go, T, g }, home: kfrHome({ at: 0.78, dur: 0.4, steps: 2 }) }); stvStay(a);
}
// round and round, him in the middle. n: turns over everybody's head before the first of them. Each time round it comes down for one of you
function kfrStringPlan(F, a) {
  const u = a.actor, R = sfkRow(F), W = jgWho(F, a, 3), [n, g1, g2] = jgBeat(F, a, KFR_BT.kfrString), D = F.rng() < 0.5 ? 1 : -1, X = Math.min(u.x - 20, R.x1 + 96), Y = R.cy, A = h => { let q = Math.atan2((h.y - Y) / 0.46, h.x - X) / D2R; if (q < 0) q += 360; return D > 0 ? q : 360 - q; };
  const T = [1.62 + 0.62 * n]; T.push(T[0] + g1, T[0] + g1 + g2); const Q = [[0.62, 150]]; T.forEach((t, i) => { let q = A(W[i]) - 11 + (i ? 360 * Math.floor(Q[i][1] / 360) : 360 * n); while (q < Q[i][1] + (i ? 200 : 250)) q += 360; Q.push([t, q]); }); Q.push([T[2] + 0.6, Q[3][1] + 210]);
  const at = s => { let i = 1; while (i < Q.length - 1 && s > Q[i][0]) i++; const p = Q[i - 1], q = Q[i], h = q[0] - p[0], m = j => (j <= 0 ? 200 : j >= Q.length - 1 ? 260 : 1.45 * (Q[j + 1][1] - Q[j - 1][1]) / (Q[j + 1][0] - Q[j - 1][0])), k = clamp((s - p[0]) / h, 0, 1), k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * p[1] + (k3 - 2 * k2 + k) * h * m(i - 1) + (3 * k2 - 2 * k3) * q[1] + (k3 - k2) * h * m(i); };
  const fl = [[0, 1]], K = [[0.2, 'rn', 0.18], [0.6, 'rn', 0], [0.78, 'spA', 0.16]]; let side = 1; for (let s = 0.7; s < T[2] + 0.5; s += 0.02) { const e = Math.cos(at(s) * D2R) < 0 ? 1 : 0; if (e !== side) { side = e; fl.push([s, e]); } } fl.push([T[2] + 0.56, 1]); for (let s = 0.98, i = 0; s < T[2] + 0.4; s += 0.17, i++) { const near = T.some(t => s > t - 0.16 && s < t + 0.12); K.push([s, i & 1 ? 'spA' : 'spB', 0.15]); void near; } T.forEach(t => K.push([t, 'spC', 0.09, 'in'], [t + 0.09, 'spC', 0])); K.sort((p, q) => p[0] - q[0]);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], { wt: 8, str: 0.62, big: true, kfrG: i })), { P: [[0.16, u.x, 0], [0.66, X, Y - u.y, 'walk'], [T[2] + 0.4, X, Y - u.y]], fl, kd: { m: 'string', T, W, X, Y, D, at, t0: 0.62, t1: T[2] + 0.6 }, home: kfrHome({ at: 0.66, dur: 0.46 }) }); stvStay(a);
}
// it goes over your heads and stops. What's left of it doesn't
function kfrTailsPlan(F, a) {
  const u = a.actor, R = sfkRow(F), W = foeWild([sfkOne(a)].concat(R.H.filter(h => h !== sfkOne(a))), 4, F.rng), G = jgBeat(F, a, KFR_BT.kfrTails), T = [1.36 + G[0]]; for (let i = 1; i < 4; i++) T.push(T[i - 1] + G[i]); const X = Math.min(u.x - 78, R.x1 + 158), K = [[0.18, 'hlA', 0.16], [0.36, 'hlB', 0.1, 'in'], [0.6, 'rn', 0.16]];
  T.forEach((t, i) => { const c = i & 1 ? 'yb' : 'ya'; K.push([t - 0.24, c + 'A', Math.min(0.2, i ? G[i] - 0.3 : 0.2)], [t - 0.13, c + 'A2', 0.08], [t - 0.05, c + 'B', 0.07, 'in'], [t + 0.12, c + 'C', 0.12, 'out']); });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], { wt: 6, str: 0.48, big: i === 3, kfrT: i })), { P: [[0.1, u.x, 0], [0.7, X, 0, 'walk'], [T[3], X, 0], [T[3] + 0.2, X + 6, 0, 'out']], fl: [[0, 1]], kd: { m: 'tails', T, W, x: R.cx + 14, y: R.cy - 168 }, home: kfrHome({ at: 0.4, dur: 0.46, steps: 2 }) }); stvStay(a);
}
// w: how long the loop hangs over you. r: how long the ride is, n: how many half turns that comes to. It lets go at the top, and it's always as long as this to the floor
function kfrUpPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, r, n] = jgBeat(F, a, KFR_BT.kfrUp), T1 = 1.3 + w, on = T1 + 0.14, off = on + r, T2 = off + KFR_DROP, X = Math.min(u.x - 78, g.x + 196), K = [[0.18, 'hlA', 0.16], [0.36, 'hlB', 0.1, 'in'], [0.7, 'ybA', 0.2], [T1 - 0.18, 'ybA', 0], [T1 - 0.08, 'ybA2', 0.09], [T1, 'yaB', 0.07, 'in']];
  const N = Math.max(4, Math.round(r / 0.17)); for (let i = 1; i < N; i++) K.push([on + r * i / N, 'rl' + 'ABCD'[i % 4], r / N]); K.push([off, 'lgA', 0.08, 'out'], [T2, 'lgA', 0], [T2 + 0.2, 'lgB', 0.16]);
  const ph = s => Math.PI * n * smooth(clamp((s - on) / (off - on), 0, 1)) * 0.5 + Math.PI * n * clamp((s - on) / (off - on), 0, 1) * 0.5, ride = s => { const f = ph(Math.min(s, off)), q = smooth(clamp((s - T1 - 0.02) / 0.3, 0, 1)); return { dx: 78 * Math.sin(f) * q + 6 * (1 - q), up: (90 - 48 * Math.cos(f)) * q, roll: -f / D2R, f }; };
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 6, str: 0.62, big: true, kfrU: 1 }), sfkB(a, T2, g, { wt: 9, str: 0.82, big: true, kfrU: 2 })], { P: [[0.1, u.x, 0], [0.6, X, 0, 'walk'], [T1 - 0.05, X, 0], [T1 + 0.1, X + 8, 0, 'out'], [off, X + 4, 0], [T2, X, 0]], fl: [[0, 1]], kd: { m: 'up', T1, on, off, T2, g, ride }, home: kfrHome({ at: 0.5, dur: 0.44, steps: 2 }),
    carry: (h, s, w2, A) => { const J = A.sf.kd; if (h !== J.g || s < J.T1 || s > J.T2 + 0.02 || !A.blows[1] || !A.blows[0].grade || h.down) return null; const q = J.ride(s), f = clamp((s - J.off) / KFR_DROP, 0, 1); return f <= 0 ? { dx: q.dx, up: q.up, roll: 16 * Math.sin(q.f), piv: 22 } : { dx: q.dx * (1 - f), up: q.up * (1 - f * f), roll: -360 * f * (1 - 0.1 * f) + 0, piv: 20 }; } });
}
// n: how many times it swings him back and forth first. Then in with both feet, round with the heel, and up and over
function kfrFootPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [n, g1, g2] = jgBeat(F, a, KFR_BT.kfrFoot), gy = sfkGy(a, g, 1), X = g.x + 40, S = 0.42, T1 = 1.62 + S * n, T2 = T1 + g1, T3 = T2 + g2, K = [[0.18, 'rn', 0.16], [0.66, 'rn', 0], [0.8, 'hnC', 0.12, 'out']], P = [[0.14, u.x, 0], [0.68, X + 92, gy, 'walk'], [0.96, X + 118, gy, 'out', 38]];
  for (let i = 0; i < n; i++) { const t = 0.96 + S * (i + 1), far = i & 1; P.push([t, X + (far ? 122 : 62), gy, null, far ? 40 : 34]); K.push([t - S * 0.5, 'hnA', 0.18], [t, far ? 'hnC' : 'hnB', 0.18]); } if (n & 1) P.push([T1 - 0.3, X + 122, gy, null, 42]); else P.push([T1 - 0.3, X + 124, gy, null, 44]);
  K.push([T1 - 0.26, 'hnC', 0.12], [T1 - 0.1, 'k1A', 0.12], [T1, 'k1B', 0.07, 'in'], [T1 + 0.1, 'k1B', 0], [T1 + 0.24, 'k2A', 0.12]); P.push([T1, X - 5, gy, 'in', -3], [T1 + 0.2, X + 14, gy, 'out', 0], [T2 - 0.12, X + 14, gy], [T2, X + 2, gy, 'in'], [T2 + 0.16, X + 6, gy, 'out']);
  K.push([T2 - 0.16, 'k2A', 0], [T2 - 0.07, 'k2A2', 0.08], [T2, 'k2B', 0.06, 'in'], [T2 + 0.1, 'k2B', 0]); const j = T3 - 0.52; if (j > T2 + 0.3) K.push([T2 + 0.26, 'spA', 0.14], [j, 'hlB', 0.12]); P.push([j, X + 10, gy], [T3 - 0.16, X + 24, gy, 'out', 70], [T3, X + 5, gy, 'in', 4], [T3 + 0.16, X + 8, gy, 'out', 0]); K.push([j + 0.12, 'hnC', 0.1, 'out'], [T3 - 0.15, 'k3A', 0.16], [T3, 'k3B', 0.07, 'in'], [T3 + 0.12, 'k3C', 0.1, 'out']);
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 7, str: 0.56, big: true, kfrF: 0 }), sfkB(a, T2, g, { wt: 6, str: 0.48, kfrF: 1 }), sfkB(a, T3, g, { wt: 9, str: 0.7, big: true, kfrF: 2 })], { P, fl: [[0, 1]], heft: [[T2 + 0.26, j]], kd: { m: 'foot', T: [T1, T2, T3], g, up: 0.72, j, n, S }, home: { at: 0.4, dur: 0.66, hop: 60, fly: true } });
}
// it's got away from him. He jumps for the end of the string and misses it, and jumps again
const KFR_RT = { go: 0.42, j1: 0.96, d1: 1.24, j2: 1.78, on: 1.98, back: 2.62 };
function kfrRunPlan(F, a) { const u = a.actor, q = KFR_RT; a.sf = { K: [], P: [[q.go, u.x, 0], [q.j1, 540, -6, 'walk'], [q.d1, 562, -4, 'lin', 0, 34], [q.d1 + 0.12, 562, -4], [q.j2, 452, 18, 'walk'], [q.on, 430, 18, 'out', 52], [q.back - 0.06, u.x - 6, 0, 'lin', 40, 30], [q.back + 0.1, u.x, 0, 'in', 0]], fl: [[0, 0], [q.d1 + 0.1, 1]], kd: { m: 'run' }, home: null }; }

// THE DRAGON COMES DOWN. wh: he whistles; up: it comes round behind him and he jumps; on: he's on its back; k: the first of them. lp: how long after the sixth it pulls up into a loop, lt: how long that takes, cl: the way up from there;
// dn: how long it falls, ly: how long it lies there afterwards. T: each of them (0, 3 and 5 are the dragon itself; the others are kites off its string); TT: it's at the top, folded up; TF: down. Where it flies: kfkWay (kitefighter-fx.js)
const KFR_FT = { wh: 0.34, up: 1.54, on: 1.76, k: 3.5, lp: 0.33, lt: 1, cl: 0.46, dn: 0.44, ly: 1.6 }, KFR_FLY = 0.62, KFR_SELF = [0, 3, 5];
function kfrFinPlan(F, a) {
  const u = a.actor, ft = KFR_FT, R = sfkRow(F), G = jgBeat(F, a, KFR_BT.kfrFin), W = foeWild(R.H, 6, F.rng), T = [ft.k]; for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((q, j) => W.indexOf(q) !== j); if (i >= 0) W[i] = h; } for (const g of G) T.push(T[T.length - 1] + g);
  const lE = T[5] + ft.lp + ft.lt, TT = lE + ft.cl, TF = TT + 0.4 + 0.4 * F.rng() + ft.dn, own = i => KFR_SELF.includes(i), L = T.map((t, i) => sfkB(a, t, W[i], own(i) ? { wt: 9, str: 0.56, big: true, ranged: true, kfrK: 10 + i } : { wt: 7, str: 0.48, big: true, ranged: true, kfrK: i })).concat(rfeAll(F, a, TF, { wt: 15, str: 1.4, kfrF9: true }));
  // on its back he's never still: arms out for the turns, right down on its neck when it dives
  const K = [[0.26, 'whA', 0.2], [ft.wh + 0.1, 'whB', 0.12], [ft.wh + 0.52, 'whB', 0], [1.14, 'hlA', 0.2], [1.4, 'hlB', 0.14], [ft.up + 0.04, 'jpA', 0.1, 'out'], [ft.on - 0.04, 'jpA', 0], [ft.on + 0.06, 'onC', 0.08, 'in'], [ft.on + 0.36, 'onA', 0.24]]; let t = ft.on + 0.36, n = 0; const rock = to => { while (t + 0.3 < to) { t += 0.3; K.push([t, n++ & 1 ? 'onA' : 'onB', 0.28]); } };
  for (const i of KFR_SELF) { rock(T[i] - 0.26); K.push([T[i] - 0.1, 'onC', 0.15], [T[i] + 0.1, 'onC', 0], [T[i] + 0.36, 'onA', 0.24]); t = T[i] + 0.36; }
  K.push([T[5] + ft.lp + 0.12, 'onC', 0.08], [lE - 0.1, 'onC', 0], [lE + 0.16, 'onB', 0.2], [TT, 'onC', 0.2], [TF - ft.dn - 0.2, 'onC', 0], [TF - ft.dn - 0.03, 'tpA2', 0.15, 'out'], [TF - ft.dn + 0.12, 'tpB', 0.1, 'in'], [TF, 'tpB', 0]);
  sfkSet(F, a, K, L, { P: [[0, u.x, 0], [ft.up, u.x, 0]], fl: [[0, 1]], low: true, kd: { m: 'fin', T, W, X: u.x, Y: u.y, lp: T[5] + ft.lp, lE, TT, TF, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy, y0: Math.min(...R.H.map(h => h.y)), y1: Math.max(...R.H.map(h => h.y)) } }, home: { at: 1.62, dur: 0.6 } }); stvStay(a);
}
Object.assign(MOVES, {
  kfrStoop: kfrMv('Stoop', kfrStoopPlan, { delay: 1.1, tail: [[0.34, 'flB', 0], [0.58, 'flC', 0.18, 'out'], [0.8, 'hlB', 0.16], [1.18, 'idle', 0.24]], end: 1.2, camTall: 248 }),
  kfrString: Object.assign(kfrMv('String', kfrStringPlan, { delay: 1.05, tail: [[0.4, 'spA', 0.16], [0.7, 'rn', 0.18], [1.14, 'idle', 0.2]], end: 1.16, camTall: 150 }), RFE_ROW),
  kfrTails: Object.assign(kfrMv('Nine Tails', kfrTailsPlan, { delay: 1.05, tail: [[0.24, 'ybC', 0], [0.46, 'rn', 0.16], [0.9, 'idle', 0.2]], end: 0.94, camTall: 214 }), RFE_ROW),
  kfrUp: kfrMv('Up You Come', kfrUpPlan, { delay: 1.1, tail: [[0.44, 'lgB', 0], [0.6, 'rn', 0.14], [0.96, 'idle', 0.2]], end: 1, camTall: 226 }),
  kfrFoot: kfrMv('Footwork', kfrFootPlan, { delay: 0.95, tail: [[0.28, 'k3C', 0], [0.42, 'jpA', 0.12, 'out'], [0.98, 'jpA', 0], [1.1, 'jpB', 0.08, 'in'], [1.34, 'idle', 0.22]], end: 1.36, camTall: 190 }),
  kfrRun: { name: 'Come Back', who: 'kitefighter', ranged: true, bare: true, delay: 0.9, prep: kfrRunPlan, lead: [[0.22, 'lkU', 0.16], [KFR_RT.go, 'lkU', 0], [KFR_RT.go + 0.12, 'rnF', 0.12], [KFR_RT.j1 - 0.08, 'rnF', 0], [KFR_RT.j1 + 0.08, 'jpR', 0.1, 'out'], [KFR_RT.d1 - 0.04, 'jpR', 0], [KFR_RT.d1 + 0.04, 'jpB', 0.07, 'in'], [KFR_RT.d1 + 0.26, 'rnF', 0.14], [KFR_RT.j2 - 0.06, 'rnF', 0], [KFR_RT.j2 + 0.1, 'jpR', 0.1, 'out'], [KFR_RT.on, 'hnA', 0.1], [KFR_RT.on + 0.3, 'hnB', 0.24], [KFR_RT.back - 0.04, 'hnC', 0.24], [KFR_RT.back + 0.1, 'spA', 0.1, 'in'], [KFR_RT.back + 0.36, 'spA', 0], [KFR_RT.back + 0.62, 'idle', 0.24]], blows: [], tail: [], end: KFR_RT.back + 0.66, camTall: 206 },
  kfrFin: Object.assign(kfrMv('THE DRAGON COMES DOWN', kfrFinPlan, { delay: 1.5, tail: [[0.03, 'tpB', 0], [0.14, 'jpA', 0.1, 'out'], [0.4, 'jpA', 0], [0.5, 'jpB', 0.07, 'in'], [0.84, 'jpB', 0], [1.1, 'lkU', 0.24], [1.54, 'lkU', 0], [1.72, 'jpA', 0.14, 'out'], [2.12, 'jpA', 0], [2.24, 'jpB', 0.08, 'in'], [2.56, 'lgB', 0.2], [2.96, 'idle', 0.26]], end: 2.98, camTall: 262 }), RFE_ROW),
});
KITS.kitefighter = { name: 'The Kite Fighter', art: 'kitefighter', elite: true, hp: 2400, stats: { str: 75, mag: 38, def: 22, res: 24, spd: 27, eva: 0 }, stagger: 62, weak: ['fire'], resist: ['wind'], pickY: 56, hvNo: true, trFav: 'turn',
  moves: ['kfrStoop', 'kfrString', 'kfrTails', 'kfrUp', 'kfrFoot', 'kfrRun', 'kfrFin'],
  ai: (F, u) => {
    if (u.kfrLoose) return sfkSay(u, 'kfrRun'); if (u.hp <= u.hpMax * KFR_LOW && !u.mem.low) { u.mem.low = true; return sfkSay(u, 'kfrFin'); } if (!u.mem.n) return sfkSay(u, ['kfrStoop', 'kfrString', 'kfrTails'][Math.floor(F.rng() * 3)]);
    return sfkPick(F, u, [['kfrStoop', 1], ['kfrString', 1], ['kfrTails', 1], ['kfrUp', 1], ['kfrFoot', 1]]);
  } };
// the kite: what it's got is strands of string, and a hit that isn't clean only makes it bob
KITS.kfkite = { name: 'The Dragon Kite', art: 'kfkite', thing: true, hp: KFR_N, stats: { str: 80, mag: 0, def: 0, res: 0, spd: 21, eva: 0 }, stagger: 0, passive: true, noScale: true, barCol: '#54d0c0', pickY: 62, trNo: true, immune: ['sleep', 'confused', 'stun', 'frozen', 'burn', 'poison', 'blind', 'silence', 'weak', 'vuln', 'paralyze', 'doom', 'slow', 'frost', 'bleed'], weak: [], resist: [], moves: [], ai: () => null };
{
  const sleep = k => Object.assign(k, { down: true, hp: 0, fx: {}, stag: 0, broken: false, next: 1e9, passive: true }), wake = (k, n) => Object.assign(k, { down: false, hp: n, fx: {}, next: 1e9, passive: true });
  const own = (F, k) => F.units.find(q => q.id === k.kfrOf);
  // a strand's gone. The last one, and so is the kite
  const cut = (F, k, by) => { if (k.down) return; const u = own(F, k); k.hp = Math.max(0, k.hp - 1); fightEmit(F, 'kfrCut', { unit: k, by, n: k.hp }); if (k.hp > 0 || !u) return; sleep(k); u.kfrLoose = true; fightEmit(F, 'kfrGone', { unit: u, kite: k, by }); };
  // he's got hold of it again. held: it was only lent
  const back = (F, u, held) => { const k = kfrKite(F, u); if (!k) return; if (held) { wake(k, Math.max(1, u.kfrHad || 1)); u.kfrHeld = null; } else { k.hpMax = Math.min(KFR_MAX, k.hpMax + 1); wake(k, k.hpMax); u.kfrLoose = false; } fightEmit(F, 'kfrBack', { unit: u, kite: k, held: !!held, n: k.hp }); };
  const mf0 = makeFight; makeFight = function (def, o) {
    let d = def; if ((def.enemies || []).some(e => e.kind === 'kitefighter') && !def.enemies.some(e => e.kind === 'kfkite')) { const en = []; for (const e of def.enemies) { en.push(e); if (e.kind === 'kitefighter') en.push({ kind: 'kfkite', x: (e.x || 492) + KFK_AT.x, y: (e.y ?? FIGHT_Y) + KFK_AT.y }); } d = Object.assign({}, def, { enemies: en }); }
    const F = mf0.call(this, d, o); let who = null; for (const u of F.units) { if (kfrIs(u)) who = u; else if (u.kind === 'kfkite') { u.kfrOf = who ? who.id : -1; u.hpMax = u.hp = KFR_N; u.next = 1e9; u.passive = true; if (who && def.kfrGone) { sleep(u); who.kfrLoose = true; } } } return F;
  };
  const fs0 = fightStart; fightStart = function (F, actor, id, target) { if (kfrIs(actor) && actor.kfrHeld) back(F, actor, true); return fs0.apply(this, arguments); };
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const a = F.act; if (a && a.id === 'kfrRun' && !a.kfrGot && kfrIs(a.actor) && F.t >= a.t0 + KFR_RT.on) { a.kfrGot = true; if (!a.actor.down) back(F, a.actor); }
    const r = fu0.apply(this, arguments); for (const k of F.units) if (k.kind === 'kfkite') { const u = own(F, k); if (u && u.kfrHeld && (u.kfrHeld.down || u.down)) { if (u.down) u.kfrHeld = null; else back(F, u, true); } if (!k.down && (!u || u.down)) { sleep(k); fightEmit(F, 'kfrFell', { unit: k }); } }
    // (he fell with it still up there, so the engine's own look at who's left has been and gone: it's won here)
    if (!F.over && F.phase !== 'act' && F.units.some(kfrIs) && !F.living('enemy').length) { fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); } return r;
  };
  const fh0 = fightHurt; fightHurt = function (F, u) { if (u.kind !== 'kfkite') return fh0.apply(this, arguments); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, h = b.tgt || a.target, first = b.grade && !b.kfrSeen; if (first) b.kfrSeen = true;
    if (first && b.def.kfrU === 1 && kfrIs(u) && rfeOut(b)) sfkCut(a, b, [[0.1, 'yaB', 0], [0.34, 'lgB', 0.2], [0.6, 'rn', 0.16], [1, 'idle', 0.2]], 1.04, { kd: Object.assign({}, a.sf.kd, { cut: b.L - a.t0 }) });          // (it closed on nothing)
    const r = fr0.apply(this, arguments); if (!first) return r;
    if (u.side === 'hero' && !a.move.ally) { const k = [h, b.struckU].concat(F.units).find(q => q && q.kind === 'kfkite' && (q === h || q === b.struckU || a.move.spread)); if (k && !k.down) { a.kfrN = a.kfrN || 0; const last = b.i >= a.blows.length - 1, any = last && !a.kfrN && (b.input === 'auto' || (typeof fightPresses === 'function' && fightPresses(a).some(q => q.grade === 'clean'))); if (a.kfrN < 2 && (b.grade === 'clean' || any)) { a.kfrN++; cut(F, k, u); } else if (!a.kfrN && last) fightEmit(F, 'kfrBob', { unit: k, by: u }); } }
    if (b.def.kfrU === 2 && kfrIs(u) && h && !h.down && !rfeOut(b)) a.kfrTrade = h; return r;
  };
  // you come down in his place, and he's gone off with yours
  const en0 = fightEndAction; fightEndAction = function (F) { const a = F.act, h = a && a.kfrTrade, u = a && a.actor, r = en0.apply(this, arguments); if (h && u && !u.down && !h.down && !F.over && h.next < u.next - 1e-6 && typeof trSwap === 'function') { a.kfrTrade = null; trSwap(F, u, h, 'turn'); } return r; };
  if (typeof dropsFor === 'function') { const df0 = dropsFor; dropsFor = function (r, units, ...rest) { return df0(r, units.filter(u => u.kind !== 'kfkite'), ...rest); }; }
  RFE_TRADES.kfrGo = { name: 'A go on the kite', icon: { pal: { a: '#0c0914', b: '#3a3048', c: '#f4c02c', p: '#d0302c', y: '#f4c02c' }, rows: ['...b...', '..bcb..', '.bcccb.', 'bcccccb', '.bcccb.', '..bcb..', '..p.y..'] }, foes: true, can: (F, a, b) => kfrIs(b) && kfrUpNow(F, b) && !b.kfrHeld && (a.focus || 0) >= 2, go(F, a, b) { a.focus -= 2; const k = kfrKite(F, b); if (!k || k.down) return; b.kfrHad = k.hp; b.kfrHeld = a; sleep(k); fightEmit(F, 'kfrLent', { unit: b, to: a, kite: k }); }, note: () => 'NO KITE UNTIL HIS TURN', hint: 'Give the Kite Fighter 2 Focus to take the string. His kite stops protecting him until his next turn', done: 'YOU HOLD THE STRING' };
  rfeReady(() => {
    sfkFights('kitefighter', 'The Kite Fighter', { low: 0.29, x: 484 }); rfeField('kitefighter'); FIGHTS.kitefighterLoose = Object.assign({}, FIGHTS.kitefighterAct || FIGHTS.kitefighter, { kfrGone: true });          // (for filming: it's got away already)
    SFK_DMG.push((F, u) => (!kfrIs(u) ? 1 : u.kfrLoose ? KFR_OPEN : kfrUpNow(F, u) ? KFR_HALF : 1));
    SFK_STAT.push((F, u, add) => { if (u.kind === 'kfkite' && !u.down) add('kfrStrand', u.hp); if (kfrIs(u) && !u.down) { if (u.kfrLoose) add('kfrOpen'); else if (kfrUpNow(F, u)) add('kfrFly'); } if (u.side === 'hero' && !u.down && F.units.some(q => kfrIs(q) && q.kfrHeld === u)) add('kfrHold'); });
    // the string first, with whatever gives you the most presses, unless he's as good as done
    SFK_AUTO.push((F, u, id, m, t) => { if (t.kind !== 'kfkite') return 0; const o = own(F, t); if (!o || o.hp < o.hpMax * 0.12) return -80; return 150 + 16 * Math.min(3, (m.blows || []).filter(b => b.input !== 'auto').length) - 14 * (m.cost || 0); });
    sfkGloss([
      { id: 'kfrFly', name: 'Behind the Kite', icon: 'kfrFly', short: 'Takes half damage while his kite flies. Cut its string.', full: 'The Kite Fighter takes half damage from everything while his kite flies. A clean press on the kite cuts 1 strand of its string, up to 2 in one attack. With no strands left it flies away.' },
      { id: 'kfrStrand', name: 'String', icon: 'kfrStrand', short: 'Strands left. A clean press cuts 1, up to 2 in one attack.', full: 'The number is how many strands hold the kite. A clean press on the kite cuts 1, up to 2 in one attack. When they are all gone the kite flies away and the Kite Fighter loses his next turn. He ties it back with 1 strand more, up to 5.' },
      { id: 'kfrOpen', name: 'Lost His Kite', icon: 'kfrOpen', short: 'Takes 50% more damage, and spends his next turn getting the kite back.', full: 'His kite flew away. The Kite Fighter takes 50% more damage until he has it back, and he spends his whole next turn running after it.' },
      { id: 'kfrHold', name: 'Holding the String', icon: 'kfrHold', short: 'Holds the kite until his next turn. It does not protect him.', full: 'This fighter traded for the kite. Until the Kite Fighter\'s next turn he takes full damage. Then he takes the kite back.' },
    ]);
  });
}

// (2026-12-24) EVERY KITE IN TOWN gathers: the wind drops, and it all comes down. Then it gets up behind him, and every gust (KFR_GUST) is worse than the last one. kfrGu: how hard it's blowing
const KFR_GUST = [-1.72, -1.16, -0.72, -0.38], kfrGu = s => { if (s < KFR_GUST[0] - 0.08) return 0; let g = 0.16 + 0.66 * clamp((s + 1.8) / 1.6, 0, 1); for (const q of KFR_GUST) { const z = s - q; g += z < -0.08 ? 0 : z < 0 ? 0.34 * (z + 0.08) / 0.08 : 0.34 * Math.exp(-z * 6); } return Math.min(1.2, g) * (s > 0 ? Math.exp(-s * 5) : 1); };
GATHER.kfrFin = { B: 2.75, tint: '#081226', dark: 0.34, go: 0.5, cam: { x0: 0, x1: 640, pad: 30, z: 1.1, in: 1.04, up: 104 }, K: [[-2.4, 'wdA', 0.26], [-1.98, 'wdA', 0], [-1.8, 'wdB', 0.14, 'out'], [-1.62, 'gyA', 0.1, 'in'], [-1.34, 'gyB', 0.2, 'out'], [-1.06, 'gyA', 0.09, 'in'], [-0.86, 'gyB', 0.16, 'out'], [-0.63, 'hnA', 0.1, 'in'], [-0.46, 'hnB', 0.14], [-0.28, 'hnC', 0.12, 'out'], [-0.14, 'flA', 0.09], [-0.03, 'flB', 0.08, 'in']],
  P: (F, a) => { const x = a.actor.x; return [[-1.72, x, 0], [-1.6, x - 13, 0, 'out'], [-1.22, x - 7, 0], [-1.05, x - 27, 0, 'out'], [-0.8, x - 18, 0], [-0.58, x - 34, 0, 'out', 24], [-0.42, x - 32, 0, null, 20], [-0.24, x - 42, 0, 'out', 46], [-0.03, x, 0, 'in', 0]]; } };
