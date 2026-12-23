'use strict';
// LORD HARU, sword and petals together, and "Bloom." (plan 74, step 5). The user: "more sword more petal and moves that utilize both".
// Still only block, dodge and counter. How it looks: haru3-fx.js. Before this: haru-moves.js (the sword), haru2-moves.js (the petals).
//
//   hrBoth    Both Hands        from "Fall." on. He cuts from the front, the petals come from behind, by turns; then his draw and all of them at once
//   hrBloom   Bloom.            once, at 45%. The sword goes into the dead tree, it flowers over the whole stage, and three waves come: from the right, from the left, from both
//   hrHelp    Help Yourself     he pulls a sword down out of the blossom, cuts, and it flies on as petals into somebody else HR_FLY seconds later. Three times, then a long one: a draw
//   hrMore    One More Thing    the petals stand up as a second him. They cut by turns; he draws, and the other one draws right after him
//   hrBranch  Watch the Branch  up the trunk, out over your heads, he cuts the branch off and rides it down on everybody; then out of the blossom at one after another

const HR_FLY = 0.45, HR_AT2 = 0.45, HR_TREE = { x: 548, y: FIGHT_Y - 12, w: 13 };          // (from his cut to its petals landing; when "Bloom." comes; the trunk's foot)
const HR_BOTH = ['hrBoth', 'hrHelp', 'hrMore', 'hrBranch'], HR_TREES = ['hrHelp', 'hrMore', 'hrBranch'];
Object.assign(HR_BT, {
  hrBoth: [{ B: [1, 1.42, 1.84, 2.26, 2.9, 3.32], tick: 3.85, cut: 4.45 }, { B: [1, 1.42, 2, 2.42, 2.84, 3.26], tick: 3.8, cut: 4.7 }, { B: [1, 1.6, 2.02, 2.62, 3.04, 3.46], tick: 4, cut: 4.75 }],
  hrBloom: [[4.4, 5.4, 6.9], [4.4, 5.9, 6.9], [4.7, 5.7, 7.3]],
  hrHelp: [{ B: [0.95, 2, 3.05], tick: 4.1, cut: 4.7 }, { B: [0.95, 1.85, 3.05], tick: 4.1, cut: 5 }, { B: [1.25, 2.15, 3.05], tick: 4.1, cut: 4.85 }],
  hrMore: [{ B: [0.95, 1.4, 2, 2.45], tick: 2.95, cut: 3.55, tick2: 3.4, cut2: 4.15 }, { B: [0.95, 1.4, 1.85, 2.3], tick: 2.8, cut: 3.55, tick2: 3.55, cut2: 4.3 }, { B: [0.95, 1.55, 2.15, 2.6], tick: 3.1, cut: 3.7, tick2: 3.4, cut2: 4.15 }],
  hrBranch: [[2.2, 3, 3.45, 4.3], [2.7, 3.4, 4.1, 4.6], [2.2, 3.3, 3.75, 4.5]],
});
if (typeof HR_POSES !== 'undefined') {
  for (const n in HR_POSES) if (HR_POSES[n].ns == null) HR_POSES[n].ns = 0;
  const A = (n, o) => { HR_POSES[n] = Object.assign({}, CAST_BASE, HR_BASE, { run: 0, sh: 0, ns: 0 }, o); }, N = (a, b, c, d) => ({ rEx: a, rEy: b, rHx: c, rHy: d }), Y = (a, b, c, d) => ({ lEx: a, lEy: b, lHx: c, lHy: d }), ST = { ff: 8, fb: -8, drop: 2, lean: 1, sw: 1 };
  // the sword into the tree: held back level, pushed in, let go of, and one finger on the end of it
  A('trA', Object.assign({}, ST, { wa: 0, tip: 4 }, N(-9, -29, -4, -31), Y(4, -31, 0, -32))); A('trB', Object.assign({}, ST, { ff: 16, fb: -13, drop: 7, lean: 8, wa: 0, tip: 5 }, N(8, -33, 18, -34), Y(8, -33, 14, -34)));
  A('trS', Object.assign({}, ST, { ff: 5, fb: -5, drop: 0, tip: 4 }, N(-4, -25, -2, -17), Y(7, -25, 8, -18))); A('trT', Object.assign({}, ST, { ff: 6, fb: -6, drop: 1, lean: 2, tip: 4 }, N(6, -31, 17, -33), Y(6, -25, 6, -18)));
  // his arms opened to it; a hand up into the blossom; a bow; riding the branch
  A('opn', Object.assign({}, ST, { ff: 6, fb: -7, drop: 0, lean: -5, tip: -16 }, N(-11, -34, -20, -42), Y(11, -36, 20, -44))); A('rch', Object.assign({}, ST, { lean: -2, tip: -14, wa: -86 }, N(1, -45, 5, -57), Y(7, -25, 8, -18)));
  A('bow', Object.assign({}, ST, { sw: 0, ff: 3, fb: -4, drop: 1, lean: 13, tip: 34, sa: -30 }, N(3, -24, 9, -18), Y(8, -23, 11, -16))); A('ride', Object.assign({}, ST, { ff: 14, fb: -13, drop: 11, lean: 3, tip: 10, wa: -148 }, N(-8, -35, -13, -43), Y(10, -33, 18, -38)));
}

// who a draw is for: whoever was asked for, unless they've had the last two
function hrDrawAt(F, u, g) { const m = u.mem, H = F.living('hero'); if (m.drew === g.id && m.drewN >= 2 && H.length > 1) { const O = H.filter(h => h !== g); g = O[Math.floor(F.rng() * O.length)]; } m.drewN = m.drew === g.id ? m.drewN + 1 : 1; m.drew = g.id; return g; }
const hrElse = (F, g) => { const O = F.living('hero').filter(h => h !== g); return O.length ? O[Math.floor(F.rng() * O.length)] : g; };
const HR_HEAVE = { wt: 9, str: 1.2, big: true };

function hrBothPlan(F, a) {
  const u = a.actor, g = hrDrawAt(F, u, hrOnly(a)), R = jgBeat(F, a, HR_BT.hrBoth), gy = hrGy(a, g), X = g.x + HR_REACH, Q = ['hi', 'lo', 'rt'], K = [[0.2, 'out', 0.2], [0.5, 'cdL', 0.2], [0.8, 'hiA', 0.18]], P = [[0.4, u.x, 0], [0.84, X, gy, 'out']], L = [], V = [[0.3, u.x - 4, u.y - 24], [0.52, u.x - 40, u.y - 92], [0.86, g.x + 10, g.y - 122], [R.B[1] - 0.22, g.x - 88, g.y - 70]];
  R.B.forEach((T, i) => {
    if (i % 2 === 0) { const n = Q[i / 2]; K.push([T - 0.1, n + 'A', 0], [T, n + 'C', 0.09, 'in']); L.push(hrB(a, T, g, Object.assign({ hr: n }, HR_LT))); return; }          // (and his free hand sends them in)
    const n = i < 5 ? Q[(i + 1) / 2] : ''; K.push([T - 0.05, 'cdL', 0.16]); if (n) K.push([T + 0.2, n + 'A', 0.18]); L.push(hrB(a, T, g, Object.assign({ hr: 'riv', hrS: -1 }, HR_LT)));
    V.push([T, g.x - 3, g.y - 24], [T + 0.17, g.x - 26, g.y - 92]); V.push(i < 5 ? [(T + R.B[i + 2]) / 2 + 0.1, g.x - 104, g.y - 66] : [R.tick + 0.05, g.x - 128, g.y - 54]);
  });
  const hold = R.cut - HR_GO - R.tick - 0.1; V.push([R.cut - hold, g.x + 6, g.y - 26], [R.cut - hold + 0.3, g.x + 150, g.y - 70]);
  P.push([R.B[5] + 0.12, X, gy], [R.tick - 0.06, g.x + HR_OFF, gy, 'out']); K.push([R.tick - 0.16, 'shA', 0.18]); hrDraw(K, R.tick, R.cut); hrLunge(P, g, gy, R.cut); L.push(hrB(a, R.cut, g, HR_HV));
  a.hr = Object.assign({}, R, { g, P, fl: [[0, 1]], riv: V, rivEnd: R.cut + 0.1, hold: [R.tick + 0.1, hold], both: true }); jgLead(a, K); jgSet(F, a, L);
}
function hrBloomPlan(F, a) {
  const u = a.actor, W = jgBeat(F, a, HR_BT.hrBloom), T = W[0], X = HR_TREE.x - HR_TREE.w - 32, gy = HR_TREE.y - u.y + 5, C = hrMid(F.living('hero')), K = [[0.2, 'out', 0.2], [0.95, 'out', 0], [1.2, 'trA', 0.24], [1.36, 'trA', 0], [2, 'trB', 0.62, 'lin'], [2.16, 'trB', 0], [2.38, 'trS', 0.2], [2.54, 'trT', 0.12, 'in'], [2.66, 'trT', 0], [2.86, 'trS', 0.18], [3.3, 'opn', 0.36], [T - 0.62, 'opn', 0]], L = [];
  W.forEach((t, i) => { K.push([t - 0.4, i === 1 ? 'cdR' : 'flD', 0.2], [t - 0.12, i === 1 ? 'cdR' : 'flD', 0], [t, 'flE', 0.12, 'in']); L.push(...hrAll(F, a, t, { hr: 'wave', hrS: i === 1 ? -1 : 1 })); });
  u.mem.bloom = true; a.hr = { B: W, C, waves: W.map((t, i) => ({ T: t, d: ['r', 'l', 'rl'][i] })), P: [[0.24, u.x, 0], [1.05, X, gy, 'walk'], [1.36, X, gy], [2, X + 14, gy], [2.2, X + 14, gy], [2.42, X, gy, 'out'], [2.78, X, gy], [3.4, u.x + 8, 0, 'walk']], fl: [[0, 1], [0.22, 0], [2.8, 1]], tree: { push: [1.36, 2], go: 2.2, tap: 2.54, bud: 2.7, grow: [2.9, T - 0.35] } }; jgLead(a, K); jgSet(F, a, L);
}
function hrHelpPlan(F, a) {
  const u = a.actor, R = jgBeat(F, a, HR_BT.hrHelp), W = jgWho(F, a, 3), Z = W.map(g => hrElse(F, g)), g = hrDrawAt(F, u, hrElse(F, Z[2])), gy = hrGy(a, g), Q = ['hi', 'rt', 'lf'], K = [[0.2, 'rel', 0.18]], P = [[0.2, u.x, 0]], L = [], blade = [], fly = []; let at = 0.2;
  R.B.forEach((T, i) => { const h = W[i], n = Q[i], y = hrGy(a, h), alone = Z[i] === h; K.push([T - 0.42, 'rch', 0.16], [T - 0.3, 'rch', 0], [T - 0.1, n + 'A', 0.18], [T, n + 'C', 0.09, 'in'], [T + 0.13, n + 'T', 0.12], [T + 0.26, n + 'T', 0]); P.push([Math.max(at, T - 0.52), P[P.length - 1][1], P[P.length - 1][2]], [T - 0.14, h.x + HR_REACH, y, 'round']); at = T + 0.16; P.push([at, h.x + HR_REACH, y]);
    blade.push([T - 0.44, T - 0.2, T + 0.05, 36]); fly.push({ T, L: T + HR_FLY, from: h, to: Z[i], alone }); L.push(hrB(a, T, h, Object.assign({ hr: n }, HR_LT)), hrB(a, T + HR_FLY, Z[i], Object.assign({ hr: 'fly', hrS: alone ? -1 : 1 }, HR_LT))); });
  P.push([R.tick - 0.5, P[P.length - 1][1], P[P.length - 1][2]], [R.tick - 0.14, g.x + HR_OFF, gy, 'round']); K.push([R.tick - 0.42, 'rch', 0.2], [R.tick - 0.32, 'rch', 0], [R.tick - 0.12, 'shA', 0.18]); hrDraw(K, R.tick, R.cut); hrLunge(P, g, gy, R.cut); blade.push([R.tick - 0.56, R.tick - 0.22, R.cut + 0.5, 54]); L.push(hrB(a, R.cut, g, HR_HV));
  a.hr = Object.assign({}, R, { P, fl: [[0, 1]], blade, fly, W }); jgLead(a, K); jgSet(F, a, L);
}
function hrMorePlan(F, a) {
  const u = a.actor, R = jgBeat(F, a, HR_BT.hrMore), g1 = hrOnly(a), g2 = hrDrawAt(F, u, hrElse(F, g1)), alone = g1 === g2, d = alone ? -1 : 1, y1 = hrGy(a, g1), y2 = hrGy(a, g2), X1 = g1.x + HR_REACH, X2 = g2.x + d * HR_REACH, off = g2.x + d * HR_OFF, [b0, b1, b2, b3] = R.B;
  const K = [[0.2, 'out', 0.18], [0.44, 'opn', 0.2], [0.76, 'hiA', 0.22], [b0 - 0.1, 'hiA', 0], [b0, 'hiC', 0.09, 'in'], [b0 + 0.13, 'hiC', 0], [b0 + 0.36, 'loA', 0.2], [b2 - 0.1, 'loA', 0], [b2, 'loC', 0.09, 'in'], [b2 + 0.14, 'loC', 0], [R.tick - 0.16, 'shA', 0.2]], P = [[0.46, u.x, 0], [b0 - 0.12, X1, y1, 'out'], [b2 + 0.14, X1, y1], [R.tick - 0.08, g1.x + HR_OFF, y1]];
  hrDraw(K, R.tick, R.cut); hrLunge(P, g1, y1, R.cut); const c = R.cut; K.push([c + 0.18, 'drC', 0], [c + 0.34, 'shA', 0.16], [c + 0.46, 'drH', 0.1, 'in'], [c + 0.62, 'bow', 0.15], [R.cut2 + 0.1, 'bow', 0]); P.push([c + 0.2, X1, y1], [c + 0.5, g1.x + HR_OFF + 16, y1, 'out']);
  const K2 = [[0, 'opn', 0], [0.6, 'opn', 0], [0.86, 'rtA', 0.2], [b1 - 0.1, 'rtA', 0], [b1, 'rtC', 0.09, 'in'], [b1 + 0.13, 'rtC', 0], [b1 + 0.36, 'lfA', 0.2], [b3 - 0.1, 'lfA', 0], [b3, 'lfC', 0.09, 'in'], [b3 + 0.2, 'lfC', 0], [b3 + 0.44, 'shA', 0.2], [R.tick2 - 0.16, 'shA', 0]], P2 = [[0.46, u.x, 0], [0.62, u.x + d * 16, 10], [b1 - 0.14, X2, y2, 'round'], [b3 + 0.18, X2, y2], [b3 + 0.5, off, y2, 'out']]; hrDraw(K2, R.tick2, R.cut2);
  P2.push([R.tick2, off, y2], [R.cut2 - HR_GO, off + d * HR_COIL, y2, 'out'], [R.cut2 - HR_GO + 0.13, off + d * (HR_COIL - 4), y2], [R.cut2 - 0.075, off - d * 2, y2, 'in'], [R.cut2, X2, y2, 'in']); K2.sort((p, q) => p[0] - q[0]);
  a.hr = Object.assign({}, R, { P, fl: [[0, 1]], two: { K: K2, P: P2, d, from: 0.4 }, g1, g2 }); jgLead(a, K); const cp = { cp: true, hrS: d };
  jgSet(F, a, [hrB(a, b0, g1, Object.assign({ hr: 'hi' }, HR_LT)), hrB(a, b1, g2, Object.assign({ hr: 'rt' }, HR_LT, cp)), hrB(a, b2, g1, Object.assign({ hr: 'lo' }, HR_LT)), hrB(a, b3, g2, Object.assign({ hr: 'lf' }, HR_LT, cp)), hrB(a, R.cut, g1, Object.assign({}, HR_HV, { wt: 7, str: 0.92 })), hrB(a, R.cut2, g2, Object.assign({}, HR_HV, cp))]);
}
const HR_UP = 176;          // (how high the branch he runs along is)
function hrBranchPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, HR_BT.hrBranch), T = B[0], W = jgWho(F, a, 3), C = hrMid(F.living('hero')), X = HR_TREE.x - HR_TREE.w - 5, gy = HR_TREE.y - u.y + 4, out = 290, cy = C.y - u.y + 2, K = [[0.2, 'out', 0.18], [1.36, 'cdL', 0.14], [T - 0.82, 'bgA', 0.18], [T - 0.72, 'bgA', 0], [T - 0.6, 'bgC', 0.1, 'in'], [T - 0.5, 'bgC', 0], [T - 0.36, 'ride', 0.14], [T, 'ride', 0], [T + 0.2, 'out', 0.18]], L = hrAll(F, a, T, Object.assign({ hr: 'wood' }, HR_HEAVE));
  const P = [[0.2, u.x, 0], [0.55, X, gy, 'walk'], [0.95, X, gy, 'walk', 0, HR_UP], [T - 0.86, out, cy, 'walk', 0, HR_UP + 4], [T - 0.56, out, cy, 'walk', 0, HR_UP + 4], [T, C.x + 64, cy, 'in', 0, 36], [T + 0.3, C.x + 104, cy, 'out', 0, 0]], fl = [[0, 1], [0.18, 0], [0.97, 1], [T - 0.86, 0], [T - 0.5, 1]], n = [['p0', 1], ['p1', -1], ['bg', 1]]; let at = { x: C.x + 104, gy: cy };
  const H = F.living('hero'), x0 = Math.min(...H.map(h => h.x)) - HR_OFF, x1 = Math.max(...H.map(h => h.x)) + HR_OFF;
  for (let i = 0; i < 3; i++) { const t = B[i + 1], g = W[i], y = hrGy(a, g), [k, d] = n[i]; if (i < 2) { at = hrDashBy(K, P, fl, t, g, y, at, d > 0 ? x0 : x1, i, d); L.push(hrB(a, t, g, Object.assign({ hr: k, hrS: d }, HR_LT))); continue; } fl.push([t - 0.3, 1]); P.push([t - 0.2, at.x, at.gy], [t, g.x + HR_REACH, y, 'in']); K.push([t - 0.32, 'bgA', 0.18], [t - 0.1, 'bgA', 0], [t, 'bgC', 0.09, 'in']); L.push(hrB(a, t, g, Object.assign({ hr: 'bg', big: true }, HR_MD))); }
  a.hr = { B, C, P, fl, W, wood: T, climb: [0.55, 0.95], blade: [[T - 1.12, T - 0.86, 99, 38]] }; jgLead(a, K); jgSet(F, a, L);
}
{
  const P = { who: 'haru', ranged: true, lead: [], blows: hrOne, end: hrEnd }, go = n => [[0.34, n, 0], [0.56, 'opn', 0.2], [0.72, 'opn', 0], [0.9, 'back', 0.14], [1.12, 'back', 0], [1.36, 'idle', 0.24]];
  Object.assign(MOVES, {
    hrBoth: Object.assign({}, P, { name: 'Both Hands', delay: 1.1, prep: hrBothPlan, tail: hrTail('drC') }),
    hrBloom: Object.assign({}, P, { name: 'Bloom.', spread: 'row', delay: 0.9, prep: hrBloomPlan, tail: [[0.4, 'flE', 0], [0.7, 'opn', 0.24], [1, 'opn', 0], [1.36, 'idle', 0.3]] }),
    hrHelp: Object.assign({}, P, { name: 'Help Yourself', spread: 'row', delay: 1.15, prep: hrHelpPlan, tail: go('drC') }),
    hrMore: Object.assign({}, P, { name: 'One More Thing', spread: 'row', delay: 1.1, prep: hrMorePlan, tail: [[0.66, 'bow', 0], [0.9, 'back', 0.2], [1.12, 'back', 0], [1.36, 'idle', 0.24]] }),
    hrBranch: Object.assign({}, P, { name: 'Watch the Branch', spread: 'row', delay: 1.15, prep: hrBranchPlan, tail: go('bgC') }),
  });
}
const hrNames3 = () => {
  if (typeof FOE_SHAPES !== 'undefined') { const S = { wave: ['enCut', { R: 40, a: 0.9 }], riv: ['enCut', { R: 38, a: 0.1 }], fly: ['enCut', { R: 38, a: -0.15 }], wood: ['enCut', { R: 46, a: 1.4 }], bg: ['enCut', { R: 44, a: 0.5 }], draw: ['enCut', { R: 48, a: -0.06 }], hi: ['enCut', { R: 34, a: 0.7 }], lo: ['enCut', { R: 34, a: -0.7 }], rt: ['enCut', { R: 34, a: 0.05 }], lf: ['enCut', { R: 34, a: -0.2 }], p0: ['enCut', { R: 36, a: -0.3 }], p1: ['enCut', { R: 36, a: 0.3 }] }; for (const id of ['hrBloom'].concat(HR_BOTH)) FOE_SHAPES[id] = (V, o) => { const q = S[o.b.def.hr]; if (q) o.put(q[0], q[1]); }; }
};
if (typeof FOE_SHAPES !== 'undefined') hrNames3(); else if (typeof addEventListener === 'function') addEventListener('load', hrNames3);

// ---------------------------------------------------------------- which one. The ones with both in them come up most, as soon as he has them
HR_MOVES.push(...HR_BOTH);
KITS.haru.ai = function (F, u) {
  if (F.hrTry) return F.hrTry; const m = u.mem, S = m.seen || (m.seen = {}), one = id => { m.n = (m.n || 0) + 1; m.prev = m.last; m.last = id; S[id] = 1; return id; };
  if (!m.fell && u.hp <= u.hpMax * HR_AT) return one('hrFall'); if (m.fell && !m.bloom && u.hp <= u.hpMax * HR_AT2) return one('hrBloom'); if (!m.n) return one('hrAfter');
  const was = HR_PETALS.includes(m.last) || m.last === 'hrFall', L = HR_MOVES.map(id => { const p = HR_PETALS.includes(id), b = HR_BOTH.includes(id), has = b ? (HR_TREES.includes(id) ? m.bloom : m.fell) : !p || m.fell; return [id, !has || id === m.last || (p && was) ? 0 : (S[id] ? 1 : 2.4) * (b ? 3.2 : p ? 2.2 : 1) * (id === m.prev ? 0.6 : 1) * (id === 'hrAfter' ? 0.8 : 1)]; });
  let r = F.rng() * L.reduce((s, q) => s + q[1], 0), id = 'hrBeats'; for (const [k, w] of L) { if (w <= 0) continue; id = k; r -= w; if (r < 0) break; } return one(id);
};
for (const id of ['hrBloom'].concat(HR_BOTH)) for (const n of ['haru', 'haruAct']) if (FIGHTS[n]) FIGHTS[n + id.slice(2)] = Object.assign({}, FIGHTS[n], { hrTry: id });
// (how far into the fight he is, for trying one move alone)
function hrSkipTo(u, id) { if (id === 'hrThank') { u.hrFell = u.mem.fell = u.hrBloom = u.mem.bloom = true; } if (id && !HR_PLAIN.includes(id)) u.hrBare = false; if (id === 'hrBloom' || HR_BOTH.includes(id)) u.hrFell = u.mem.fell = true; if (HR_TREES.includes(id)) u.hrBloom = u.mem.bloom = true; }
{
  const mf0 = makeFight; makeFight = function (def, o) { const F = mf0(def, o), u = F.units.find(hrIs); if (u) { hrSkipTo(u, def.hrTry); if (def.hrPart > 2) { u.hrFell = u.mem.fell = true; u.hp = Math.round(u.hpMax * HR_AT2); } } return F; };
  const en0 = fightEndAction; fightEndAction = function (F) { const a = F.act, r = en0.apply(this, arguments); if (a && a.id === 'hrBloom') a.actor.hrBloom = true; return r; };
}
