'use strict';
// LORD HARU, "One of You, Please" (docs/plan/87-arena-stone-fire-sky.md 3.3), round 3 of Sky: the rules. How it looks: ar-haru*.js, the place: js/fields-arena-cherry.js.
//
// NO NEW RULE, the user asked for that when he was made ("i meant i wanted his moves to be fun to block"). You block, dodge and counter him like anybody else.
// All nineteen of his old attacks are here with the times you know (js/foes/haru-moves.js to haru5-moves.js lay them out), and so is his draw: a tick, one hop back,
// his front foot slides, and the cut comes HR_GO after the foot, always. New:
//
//   chySeven    Seven Steps       round you on the petals, a cut for every step, from the other side each time; then he draws
//   chyBranch   Branch and Blade  a flowering branch in one hand and the sword in the other: branch, sword, branch, sword
//   chyRow      Five in a Row     five swords made of petals hang in the air. He walks along and knocks each one at you with the flat of his own.
//                                 The gaps between them are the gaps between the hits, so the beat is there to be seen before he starts
//   chyHalf     BLOOM.            half: "Bloom." the way you know it, only the tree's the size of a hill, and then the clouds you're standing on let go too
//   chyTwo      And You, Too      the second half: two of his shorter ones in one turn, on two of you. He's already walking to the second as the first ends
//   chyOne      ONE OF YOU, PLEASE   ten cuts, all for one of you: whoever has blocked best
const CHY_BT = {
  chySeven: [{ B: [0.9, 1.35, 1.8, 2.4, 2.85, 3.3, 3.75], tick: 4.05, cut: 4.65 }, { B: [0.9, 1.35, 1.8, 2.25, 2.85, 3.45, 3.9], tick: 4.2, cut: 4.8 }, { B: [0.9, 1.5, 1.95, 2.4, 2.85, 3.45, 3.9], tick: 4.25, cut: 5.1 }],
  chyBranch: [[1.0, 1.5, 2.2, 2.65], [1.0, 1.7, 2.15, 2.85], [1.3, 1.75, 2.2, 2.95]],
  chyRow: [[1.2, 1.65, 2.3, 2.75, 3.6], [1.2, 1.9, 2.35, 3.1, 3.55], [1.2, 1.65, 2.1, 2.95, 3.6]],
};
const chyIs = u => !!u && u.kind === 'arHaru';
// from the flat of his sword to you, always; how far apart the swords hang for a second between them, px
const CHY_FLY = 0.32, CHY_ROW = 54;
// how much of a turn's hits each may take, as a share of the weakest fighter's full health at his own strength (tools/arena-dmg.js). CHY_K turns it into a blow's str
const CHY_K = 1.3, CHY_PCT = { one: 0.88, few: 0.7, fewBig: 0.77, row: 0.55, rowBig: 0.6, draw: 0.62, all: 0.6, ten: 0.39, tenth: 0.89 };
function chyTune(a) {
  if (a.id === 'chyTwo') { a.hr.subs.forEach(q => { chyTune(q); if (q.blows.length === 1) q.blows[0].def.str = CHY_K * CHY_PCT.fewBig; }); return; }
  const n = new Set(a.blows.map(b => Math.round(b.L * 200))).size, P = CHY_PCT;
  a.blows.forEach((b, i) => { const d = b.def, big = d.hrD || d.big; d.str = CHY_K * (a.id === 'chyOne' ? (i === 9 ? P.tenth : P.ten) : n === 1 ? P.one : d.crash ? P.all : n <= 3 ? (big ? P.fewBig : P.few) : d.hrD ? P.draw : big ? P.rowBig : P.row); });
}

// ---------------------------------------------------------------- the three new ones
// round you: in front going left, behind you going right, and up a little as he goes. A step for every cut
function chySevenPlan(F, a) {
  const u = a.actor, g = hrOnly(a), R = jgBeat(F, a, CHY_BT.chySeven), gy = hrGy(a, g), Q = ['hi', 'rt', 'lo', 'lf', 'rt', 'lo', 'hi'], up = [5, 9, 13, 16, 13, 9, 4], K = [[0.2, 'out', 0.18]], P = [[0.26, u.x, 0]], fl = [[0, 1]], L = [], S = [], st = [];
  R.B.forEach((T, i) => {
    const d = i % 2 ? -1 : 1, x = g.x + d * HR_REACH, n = Q[i], was = i ? R.B[i - 1] : 0.26, far = T - was > 0.5; S.push(d); P.push([T - 0.05, x, gy, 'walk', i ? (d < 0 ? 17 : -15) : 0, up[i]], [T + 0.09, x, gy, 'lin', 0, up[i]]); if (i) fl.push([(was + T) / 2 + 0.02, d > 0 ? 1 : 0]);
    K.push([T - 0.19, n + 'A', Math.min(0.18, T - was - 0.24)], [T - 0.1, n + 'A', 0], [T, n + 'C', 0.09, 'in'], [T + 0.11, n + 'T', 0.1]); st.push({ T, x, gy, z: up[i], far }); L.push(hrB(a, T, g, Object.assign({ hr: n, hrS: d }, HR_LT)));
  });
  P.push([R.tick - 0.03, g.x + HR_OFF, gy, 'out', 0, 0]); K.push([R.tick - 0.12, 'shA', 0.12]); hrDraw(K, R.tick, R.cut); hrLunge(P, g, gy, R.cut); S.push(1); L.push(hrB(a, R.cut, g, HR_HV));
  a.hr = Object.assign({}, R, { g, P, fl, S, seven: st, dusk: true }); jgLead(a, K); jgSet(F, a, L);
}
// a branch out of the tree into his other hand. It has fewer flowers on it every time you've had it across you
function chyBranchPlan(F, a) {
  const u = a.actor, g = hrOnly(a), B = jgBeat(F, a, CHY_BT.chyBranch), gy = hrGy(a, g), X = g.x + HR_REACH, [b0, b1, b2, b3] = B, n = ['br', 'bs', 'bv', 'bw'], K = [[0.22, 'brR', 0.2], [0.42, 'brR', 0], [0.52, 'brH', 0.1]], P = [[0.36, u.x, 0], [b0 - 0.14, X + 2, gy, 'walk'], [b0, X - 3, gy, 'in']], L = [];
  B.forEach((T, i) => {
    const was = i ? B[i - 1] : 0.56, k = n[i]; K.push([T - 0.12, k + 'A', Math.min(0.22, T - was - 0.24)], [T - 0.09, k + 'A', 0], [T, k + 'C', 0.09, 'in'], [T + 0.13, k + 'T', 0.12]);
    if (i) P.push([was + 0.14, X - 3, gy], [T - 0.12, X + (i === 3 ? 13 : 6), gy, 'out'], [T, X - 3, gy, 'in']); L.push(hrB(a, T, g, i % 2 ? (i === 3 ? Object.assign({ hr: 'bg', big: true }, HR_MD) : Object.assign({ hr: 'hi' }, HR_LT)) : Object.assign({ hr: k }, HR_LT)));
  });
  a.hr = { B, g, P, fl: [[0, 1]], S: [1, 1, 1, 1], twig: { t0: 0.3, hit: [b0, b2], n: 5 } }; jgLead(a, K); jgSet(F, a, L);
}
// the swords hang from his right to his left. x: where each one hangs, k: when he knocks it
function chyRowPlan(F, a) {
  const u = a.actor, g = hrOnly(a), B = jgBeat(F, a, CHY_BT.chyRow), gy = hrGy(a, g), k = B.map(T => T - CHY_FLY), x0 = Math.min(u.x, g.x + 268) - 24, X = k.map(q => x0 - (q - k[0]) * CHY_ROW), Y = k.map(q => gy * smooth(clamp((q - k[0]) / (k[4] - k[0]), 0, 1))), n = ['rt', 'lf', 'rt', 'lf', 'rt'], K = [[0.2, 'out', 0.2], [0.44, 'flA', 0.22], [0.52, 'flA', 0]], P = [[0.3, u.x, 0], [k[0], X[0] + 24, 0, 'walk']], L = [];
  k.forEach((T, i) => { const was = i ? k[i - 1] : 0.54; K.push([T - 0.1, n[i] + 'A', Math.min(0.2, T - was - 0.2)], [T - 0.07, n[i] + 'A', 0], [T, n[i] + 'C', 0.07, 'in'], [T + 0.11, n[i] + 'T', 0.1]); if (i) P.push([T, X[i] + 24, Y[i], 'walk']); L.push(hrB(a, B[i], g, Object.assign({ hr: 'row' }, i === 4 ? Object.assign({}, HR_MD, { big: true }) : HR_LT))); });
  K.push([B[4] + 0.05, n[4] + 'T', 0]); a.hr = { B, g, P, fl: [[0, 1]], S: [], dusk: true, row: { X, Y, k, y: 40 } }; jgLead(a, K); jgSet(F, a, L);
}

// ---------------------------------------------------------------- half: "Bloom." as you know it, three waves and all, and then everything lets go (CHY_LET seconds after the last)
const CHY_LET = [0.62, 2.7], CHY_HALF_END = 4.3;
function chyHalfPlan(F, a) { hrBloomPlan(F, a); a.hr.let = CHY_LET; a.actor.hrFell = a.actor.mem.fell = true; }

// ---------------------------------------------------------------- two of them in one turn. Each is laid out by its own plan on a stand-in for the action (chyPart) and then both go into the real one
const CHY_ONE = ['hrAfter', 'hrTaps', 'hrPass', 'hrBeats', 'hrRain', 'hrFing', 'hrShut', 'chyBranch', 'chyRow'], CHY_NEXT = ['hrAfter', 'hrTaps', 'hrPass', 'chyBranch'], CHY_GAP = 1.36;          // (from the last hit of the first to the first hit of the second)
const CHY_LONE = new Set(['hrAfter', 'hrTaps', 'hrPass', 'hrBeats', 'chyBranch']);          // (the ones that need nothing but a sword)
// dt: how long after the real one it starts. at: where he is by then, { x, gy }: the plan takes that for his place
function chyPart(F, a, id, who, dt, at) {
  const u = a.actor, U = Object.create(u), q = Object.create(a), m = MOVES[id]; if (at) { U.x = at.x; U.y = u.y + at.gy; }
  Object.assign(q, { id, want: who, target: who, t0: a.t0 + dt, actor: U, move: m, blows: [], hr: null, dt }); m.prep(F, q); q.actor = u; q.at = at; q.chyOf = a; return q;
}
// what the drawing asks a stand-in: how many of its own are settled, and whether it stopped there
function chyPartOf(a, q, last) {
  Object.defineProperty(q, 'bi', { get: () => { let n = 0; for (const b of q.blows) if (b.grade) n++; return n; } });
  Object.defineProperty(q, 'done', { get: () => a.done && (last || q.blows.some(b => !b.grade)) }); return q;
}
const chyFirst = id => ({ hrAfter: 1.8, hrTaps: 0.85, hrPass: 0.9, chyBranch: 1 })[id] || 0.9;
function chyTwoPlan(F, a) {
  const u = a.actor, m = u.mem, g1 = hrOnly(a), g2 = hrElse(F, g1), bare = !!u.hrBare, S = m.two || (m.two = {}), pick = L => { const Q = L.filter(id => !bare || CHY_LONE.has(id)).map(id => [id, 1 / (1 + 1.6 * (S[id] || 0))]); let r = F.rng() * Q.reduce((s, q) => s + q[1], 0); for (const [id, w] of Q) { r -= w; if (r <= 0) return id; } return Q[Q.length - 1][0]; };
  const i1 = m.chyTry ? m.chyTry[0] : pick(CHY_ONE), i2 = m.chyTry ? m.chyTry[1] : pick(CHY_NEXT.filter(id => id !== i1)); S[i1] = (S[i1] || 0) + 1; S[i2] = (S[i2] || 0) + 1;
  const p = chyPart(F, a, i1, g1, 0, null), T1 = Math.max(...p.blows.map(b => b.L)) - a.t0, e = p.hr.P[p.hr.P.length - 1], x1 = e[1], y1 = e[2], walk = i2 === 'hrAfter', gy2 = hrGy(a, g2), hx = g2.x + 92, w0 = T1 + 0.2;
  // the second: he goes from where the first left him, never from home
  const q = chyPart(F, a, i2, g2, 0, walk ? { x: x1, gy: y1 } : { x: hx, gy: gy2 }), t1 = Math.min(...q.blows.map(b => b.L)) - a.t0, dt = T1 + (walk ? CHY_GAP + t1 - chyFirst(i2) : CHY_GAP) - t1, oy = walk ? y1 : gy2; q.t0 = a.t0 + dt; q.dt = dt; for (const b of q.blows) b.L += dt;
  const P1 = p.hr.P.filter(k => k[0] <= T1 + 1e-6), P2 = q.hr.P.map(k => [k[0] + dt, k[1], k[2] + oy, ...k.slice(3)]), w1 = walk ? w0 : Math.max(w0 + 0.3, Math.min(t1 + dt - 0.42, w0 + 0.62)), mid = [[w0, x1, y1]]; if (!walk) mid.push([w1, hx, gy2, 'walk', Math.abs(hx - x1) > 24 ? 13 : 0]);
  const K1 = p.move.lead.filter(k => k[0] <= T1 + 1e-6), z = K1[K1.length - 1][1], K2 = q.move.lead.map(k => [k[0] + dt, ...k.slice(1)]).filter(k => k[0] > w0 + 0.24), far = !walk && hx > x1 + 26;
  a.hr = { P: P1.concat(mid, P2.filter(k => k[0] > mid[mid.length - 1][0] + 0.01)), fl: p.hr.fl.filter(k => k[0] <= T1).concat(far ? [[w0 + 0.03, 0], [w1 - 0.06, 1]] : [[w0, 1]], q.hr.fl.map(k => [k[0] + dt, k[1]]).filter(k => k[0] > w1)), S: [], subs: [chyPartOf(a, p, false), chyPartOf(a, q, true)], T1, w0, w1, ids: [i1, i2] };
  jgLead(a, K1.concat([[w0 - 0.02, z, 0], [w0 + 0.22, 'out', 0.2]], K2), { tail: q.move.tail, end: q.move.end }); const L = p.blows.concat(q.blows); jgSet(F, a, L); a.target = g1;
}

// ---------------------------------------------------------------- the big one. All of it at one place on the stage (CHY_AT): the petals carry whoever it's for over there (ar-haru-up.js), so the other two are clear of it
const CHY_AT = { x: 356, y: FIGHT_Y + 2 }, CHY_TEN = { T: [5.6, 6.05, 6.5, 7.3, 8.2, 8.65, 9.45, 10.75, 11.85, 14.05], draw: [[6.7, 3], [8.85, 6], [10.1, 7], [11.2, 8], [13.4, 9]], pull: [0.92, 1.36], bow: 2.5, hand: 3.15, ring: [2.9, 4.9], step: [2.5, 3.9], round: [12.42, 12.82], end: 3.6 };
function chyBest(F, u) { const N = u.chyN || {}, H = F.living('hero').slice(); H.sort((p, q) => (N[q.id] || 0) - (N[p.id] || 0) || q.hp - p.hp || p.id - q.id); return H[0]; }          // (as many clean blocks: the one with more health)
function chyOnePlan(F, a) {
  const u = a.actor, g = hrOnly(a), J = CHY_TEN, T = J.T, X = CHY_AT.x, gy = CHY_AT.y - u.y, stuck = !!u.hrBloom, [p0, p1] = J.pull, TX = HR_TREE.x - HR_TREE.w - 32, ty = HR_TREE.y - u.y + 5, K = [], P = [], fl = [[0, 1]], S = [1, 1, 1, 1, -1, -1, -1, 1, -1, 1], n = ['hi', 'lo', 'rt', 'draw', 'lf', 'hi', 'draw', 'draw', 'draw', 'draw'], L = [];
  // his own sword first, if it's still in the tree; then across, a bow, and a hand held out
  if (stuck) { P.push([0.14, u.x, 0], [p0 - 0.1, TX + 14, ty, 'walk'], [p1 - 0.05, TX, ty, 'in'], [p1 + 0.14, TX - 14, ty, 'out', 0, 8], [p1 + 0.3, TX - 18, ty, 'in']); fl.push([0.12, 0], [p1 + 0.02, 1]); K.push([0.3, 'home', 0.2], [p0, 'trB', 0.16], [p1 - 0.06, 'trA', p1 - p0 - 0.06, 'in'], [p1 + 0.1, 'ripU', 0.14, 'in'], [p1 + 0.36, 'ripU', 0], [p1 + 0.58, 'shA', 0.2], [p1 + 0.72, 'drH', 0.12, 'in'], [p1 + 0.86, 'home', 0.12]); }
  else { P.push([1.2, u.x, 0]); K.push([0.4, 'out', 0.24], [0.9, 'out', 0], [1.14, 'shA', 0.2], [1.3, 'drH', 0.12, 'in'], [1.5, 'home', 0.16]); }
  P.push([J.bow, X + 74, gy, 'walk'], [5.02, X + 74, gy], [T[0] - 0.12, X + HR_REACH, gy, 'out']); K.push([J.bow, 'home', 0], [J.bow + 0.3, 'bow', 0.26], [J.hand - 0.12, 'bow', 0], [J.hand + 0.22, 'giv', 0.3], [4.5, 'giv', 0], [4.8, 'home', 0.24], [5.06, 'drK', 0.1, 'in'], [5.34, 'hiA', 0.22, 'out']);
  // the first four, face to face: three and a draw that goes right by you
  const cut = (i, k) => { K.push([T[i] - 0.14, k + 'A', Math.min(0.2, i ? T[i] - T[i - 1] - 0.24 : 0.2)], [T[i] - 0.1, k + 'A', 0], [T[i], k + 'C', 0.09, 'in'], [T[i] + 0.12, k + 'T', 0.11]); };
  const draw = (tk, i, d, by) => { const c = T[i]; K.push([tk - 0.11, 'shA', 0.12]); hrDraw(K, tk, c); P.push([tk - 0.02, X + d * HR_OFF, gy, 'out'], [c - HR_GO, X + d * (HR_OFF + HR_COIL), gy, 'out'], [c - HR_GO + 0.13, X + d * (HR_OFF + HR_COIL - 4), gy], [c - 0.075, X + d * (HR_OFF - 2), gy, 'in']); if (by) { P.push([c, X + d * HR_BY, gy, 'in'], [c + 0.15, X - d * (HR_OFF + 4), gy, 'out']); K.push([c + 0.14, 'drT', 0.12], [c + 0.3, 'drT', 0]); } else P.push([c, X + d * HR_REACH, gy, 'in']); };
  cut(0, 'hi'); cut(1, 'lo'); cut(2, 'rt'); P.push([T[2] + 0.06, X + HR_REACH, gy]); draw(J.draw[0][0], 3, 1, true); fl.push([T[3] + 0.34, 0]);
  // they've changed sides: two and a draw, back the way he came
  P.push([T[3] + 0.42, X - HR_OFF - 4, gy], [T[4] - 0.12, X - HR_REACH, gy, 'out'], [T[5] + 0.06, X - HR_REACH, gy]); cut(4, 'lf'); cut(5, 'hi'); draw(J.draw[1][0], 6, -1, true); fl.push([T[6] + 0.36, 1]);
  // only the draws
  P.push([T[6] + 0.4, X + HR_OFF + 4, gy]); draw(J.draw[2][0], 7, 1, true); fl.push([T[7] + 0.26, 0]); P.push([T[7] + 0.3, X - HR_OFF - 4, gy]); draw(J.draw[3][0], 8, -1, true);
  // and right round the tree for the last one: in behind it, out in front of it
  const [r0, r1] = J.round, by = HR_TREE.y - u.y - 14; K.push([T[8] + 0.36, 'shA', 0.18], [T[8] + 0.5, 'dash', 0.14], [r1 + 0.3, 'dash', 0], [J.draw[4][0] - 0.16, 'dash', 0]); P.push([T[8] + 0.18, X + HR_OFF + 8, gy, 'lin'], [r0, 566, by, 'in'], [r1, 668, gy + 12, 'lin'], [T[9] - HR_GO - 0.24, X + 176, gy + 6, 'lin'], [J.draw[4][0], X + 142, gy, 'lin'], [T[9] - HR_GO, X + 116, gy, 'out'], [T[9] - HR_GO + 0.13, X + 112, gy], [T[9] - 0.075, X + HR_OFF, gy, 'in'], [T[9], X + HR_REACH, gy, 'in']); fl.push([r1, 1]);
  K.push([J.draw[4][0] - 0.02, 'drH', 0.12]); hrDraw(K, J.draw[4][0], T[9]); T.forEach((q, i) => L.push(hrB(a, q, g, n[i] === 'draw' ? Object.assign({}, HR_HV, { hrS: S[i], wt: i === 9 ? 14 : 9 }) : Object.assign({ hr: n[i], hrS: S[i] }, HR_LT))));
  a.hr = { T, g, P, fl, S, one: { stuck, pull: J.pull }, round: [r0, r1, T[9] - HR_GO - 0.26], dusk: true }; jgLead(a, K); jgSet(F, a, L);
  // (one stand-in for each draw, so that the tick, the foot and everything else that belongs to a draw works five times over)
  a.hr.subs = J.draw.map(([tk, i], k) => { const q = Object.create(a), from = k ? J.draw[k - 1][1] + 1 : 0; Object.assign(q, { chyOf: a, hr: { tick: tk, cut: T[i], P, fl, S, one: a.hr.one, part: k }, blows: a.blows.slice(from, i + 1), id: 'chyTen' }); return chyPartOf(a, q, k === 4); }); a.hr.T1 = 0;
}
// afterwards. He holds it, puts the sword away and goes back in one long step (the same as haru-moves.js has)
const chyTail = n => [[0.32, n, 0], [0.54, 'shA', 0.2], [0.68, 'drH', 0.12, 'in'], [0.86, 'back', 0.12], [1.12, 'back', 0], [1.36, 'idle', 0.24]];

// ---------------------------------------------------------------- which one
const CHY_STEEL = ['hrPass', 'hrBeats', 'hrTaps', 'hrRake', 'chyBranch'], CHY_PETAL = ['hrClean', 'hrRain', 'hrUp', 'hrFing', 'chyRow'], CHY_BOTH = ['hrBoth', 'hrTea', 'hrReach', 'hrShut', 'chySeven'], CHY_TREE = ['hrHelp', 'hrMore', 'hrBranch'], CHY_NEW = new Set(['chySeven', 'chyBranch', 'chyRow']);
const CHY_DRAWS = new Set(['hrAfter', 'hrPass', 'hrTaps', 'hrRain', 'hrUp', 'hrShut', 'chySeven']);          // (the ones that end on a draw for the one they were meant for)
function chyNext(F, u) {
  const m = u.mem, S = m.seen || (m.seen = {}), one = id => { m.n = (m.n || 0) + 1; m.prev = m.last; m.last = id; S[id] = (S[id] || 0) + 1; return id; };
  const pick = L => { const Q = L.map(([id, w]) => [id, id === m.last ? 0 : w * (S[id] ? 1 / (1 + S[id]) : 2.2) * (id === m.prev ? 0.5 : 1) * (CHY_NEW.has(id) && !S[id] ? 1.7 : 1)]).filter(q => q[1] > 0); let r = F.rng() * Q.reduce((s, q) => s + q[1], 0); for (const [id, w] of Q) { r -= w; if (r <= 0) return one(id); } return one(Q[Q.length - 1][0]); }, all = (L, w) => L.map(id => [id, w]);
  if (!m.n) return one('hrAfter');
  if (!u.arHalf) { if (!m.fell) return m.n >= 2 || u.hp < u.hpMax * 0.8 ? one('hrFall') : pick(all(CHY_STEEL, 1)); const was = CHY_PETAL.includes(m.last) || m.last === 'hrFall'; return pick(all(CHY_STEEL, 1).concat(all(CHY_PETAL, was ? 0.4 : 1.6), all(CHY_BOTH, 1.7))); }
  // the second half: two at a time, mostly. Something of the tree's in between, and "Thank You for Coming" once. With only one of you standing there's nobody to go to next, so then it's one attack at a time
  const lone = F.living('hero').length < 2; if (u.hrBare) return lone || m.last === 'chyTwo' ? pick([['hrAfter', 0.7], ['hrRake', 1], ['hrBeats', 1], ['hrPass', 1]]) : one('chyTwo');
  const twos = m.last === 'chyTwo' ? (m.prev === 'chyTwo' ? 2 : 1) : 0; if (!lone && (!twos || twos === 1 && F.rng() < 0.4)) return one('chyTwo'); const late = m.arL = (m.arL || 0) + 1; if (late >= 2 && !S.hrThank) return one('hrThank'); return pick(all(CHY_TREE.filter(id => u.hrBloom || id !== 'hrBranch'), 2).concat(all(['chySeven', 'hrClean', 'hrReach'], 0.7), lone ? all(['hrBeats', 'hrPass', 'hrTaps'], 0.9) : []));
}

{
  const load = () => {
    const P = { who: 'haru', ranged: true, delay: 1, camTall: 270, lead: [], blows: RFE_B1, tail: chyTail('drC'), end: 1.42 };
    Object.assign(MOVES, {
      chySeven: Object.assign({}, P, { name: 'Seven Steps', delay: 1.1, prep: chySevenPlan }), chyBranch: Object.assign({}, P, { name: 'Branch and Blade', delay: 1.05, prep: chyBranchPlan, tail: chyTail('bwC') }), chyRow: Object.assign({}, P, { name: 'Five in a Row', delay: 1.05, prep: chyRowPlan, tail: chyTail('rtT') }),
      chyHalf: Object.assign({}, P, { name: 'BLOOM.', spread: 'row', delay: 0.9, prep: chyHalfPlan, tail: [[0.4, 'flE', 0], [0.72, 'opn', 0.26], [2.6, 'opn', 0], [3.0, 'idle', 0.34]], end: CHY_HALF_END }),
      chyTwo: Object.assign({}, P, { name: 'And You, Too', spread: 'row', delay: 1.1, prep: chyTwoPlan }), chyOne: Object.assign({}, P, { name: 'ONE OF YOU, PLEASE', delay: 1.2, prep: chyOnePlan, end: CHY_TEN.end }),
    });
    const flags = (F, u, fell, bloom) => { if (fell) u.hrFell = u.mem.fell = true; if (bloom) u.hrBloom = u.mem.bloom = true; };
    arEnemy('arHaru', {
      name: 'Lord Haru', hp: 84000, str: 100, spd: 40, def: 24, res: 24, eva: 0, stagger: 110, weak: ['fire'], resist: ['wind'], x: 452, y: 0, half: 'chyHalf', big: 'chyOne', bigAt: 0.2, late: ['chyTwo', 'chyOne', 'hrThank'].concat(CHY_TREE),
      moves: ['hrAfter'].concat(CHY_STEEL, ['hrFall'], CHY_PETAL, CHY_BOTH, CHY_TREE, ['hrThank', 'chyHalf', 'chyTwo', 'chyOne']), drill: ['hrAfter'].concat(CHY_STEEL, ['hrFall'], CHY_PETAL, CHY_BOTH, CHY_TREE, ['hrThank', 'chyTwo', 'chyOne']),
      say: 'Watch his front foot. When he draws, the cut always comes just after it slides.',
      ai: chyNext, set: (F, u, id) => { if (CHY_PETAL.includes(id) || CHY_BOTH.includes(id)) flags(F, u, true, false); },
      setHalf: (F, u, quick) => { flags(F, u, true, !!quick); if (quick) u.chyUp = true; },
      start: (F, u, a) => { if (!a.hr) return; chyTune(a); if (a.id === 'hrFall') a.hr.hat = 1e9; },
      hit: (F, u, a, b) => { const h = b.struckU || b.tgt; if (!h || !arBlock(b)) return; const N = u.chyN || (u.chyN = {}); N[h.id] = (N[h.id] || 0) + 1; if (a.id === 'chyOne') { u.chyOff = (u.chyOff || 0) + 1; fightEmit(F, 'chyKnock', { unit: u, n: u.chyOff, at: b.L, from: h }); } },
      kit: { pickY: 34, bossy: true },
    });
    arFights('arHaru', 'archerry');
    const fs0 = fightStart; fightStart = function (F, u, id, target) {
      if (chyIs(u)) {
        if (id === 'chyOne') target = chyBest(F, u) || target;
        // no more than two draws running at one of you
        else if (target && target.side === 'hero' && CHY_DRAWS.has(id)) { const m = u.mem, H = F.living('hero'); if (m.drew === target.id && m.drewN >= 2 && H.length > 1) { const O = H.filter(h => h !== target); target = O[Math.floor(F.aimRng() * O.length)]; } m.drewN = m.drew === target.id ? m.drewN + 1 : 1; m.drew = target.id; }
      }
      return fs0.call(this, F, u, id, target);
    };
    const fr0 = fightResolve; fightResolve = function (F, a, b) {
      const his = chyIs(a.actor) && a.hr; if (his && a.id === 'chyOne' && b.i === 9 && a.blows.every((q, i) => i === 9 || q.grade === 'clean' && q.key === 'act')) a.allIn = true;          // (all ten clean, and the other two come in as well)
      const r = fr0.apply(this, arguments);
      // nobody's left that it was for: what he hadn't done yet, he doesn't do. He steps back and puts the sword away
      if (his && a.done && a.bi < a.blows.length && !a.chyCut) { a.chyCut = true; const z = b.L - a.t0 + 1e-6, L = a.move.lead.filter(k => k[0] <= z), n = L.length ? L[L.length - 1][1] : 'out'; a.move = Object.assign({}, a.move, { lead: L, tail: chyTail(n) }); a.endT = b.L + 1.5; }
      return r;
    };
    const mf0 = makeFight; makeFight = function (def, o) { const F = mf0.apply(this, arguments); if (F.units.some(chyIs)) { F.hrOn = true; F.hrTry = ''; } return F; };
    // (his old files clear these away after "Thank You for Coming". Here the tree's big enough to grow it all back, and he has his own sword again until the end)
    const fe0 = fightEndAction; fightEndAction = function (F) {
      const a = F.act, u = a && a.actor, his = chyIs(u) ? a.id : null, r = fe0.apply(this, arguments); if (!his) return r;
      if (his === 'chyHalf') u.hrBloom = u.mem.bloom = u.chyUp = true; if (his === 'hrThank') { u.hrBare = u.hrBloom = false; u.hrFell = true; F.hrGrowT = F.t; } if (his === 'chyOne') { u.hrBare = true; u.hrBloom = u.hrFell = false; } return r;
    };
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
