'use strict';
// LORD HARU, three more with the sword and the petals together (plan 74, step 5), all from "Fall." on. Block, dodge, counter, as ever. How it looks: haru4-fx.js.
//
//   hrTea    Tea Break      (the user's) two cuts, then the petals stand up as a second him and carry on while he strolls back to his tea. It falls apart, the cup's empty, and he throws it at your head
//   hrReach  Long Reach     the sword whirled on a ribbon of petals: out at one of you, out and back through another from behind; then it's planted, and he pulls himself along to it and cuts
//   hrShut   Closing Time   a flower as big as a room opens under one of you. Its petals shut one at a time, and he cuts it in two with you inside
//
// a.hr.V is the loose sword's path: [t, x, y of the guard, which way the point is (radians, not wrapped), how it gets there, how far the path bows up]

Object.assign(HR_BT, {
  hrTea: [{ B: [0.95, 1.4], C: [2.4, 2.85, 3.3, 3.75], cut: 5.1 }, { B: [0.95, 1.4], C: [2.4, 2.85, 3.5, 3.95], cut: 5.45 }, { B: [0.95, 1.55], C: [2.55, 3.2, 3.65, 4.1], cut: 5.4 }],
  hrReach: [{ B: [1.3, 1.95, 2.45, 3.1, 3.6], pl: 4.1, cut: 4.8 }, { B: [1.3, 1.85, 2.5, 3.05, 3.55], pl: 4.05, cut: 4.9 }, { B: [1.55, 2.2, 2.7, 3.25, 3.9], pl: 4.4, cut: 5.15 }],
  hrShut: [{ B: [1.35, 1.95, 2.4, 2.85], tick: 3.3, cut: 3.9 }, { B: [1.35, 1.8, 2.4, 2.85], tick: 3.3, cut: 4.2 }, { B: [1.65, 2.1, 2.55, 3.2], tick: 3.65, cut: 4.4 }],
});
if (typeof HR_POSES !== 'undefined') {
  const A = (n, o) => { HR_POSES[n] = Object.assign({}, CAST_BASE, HR_BASE, { run: 0, sh: 0, ns: 0 }, o); }, N = (a, b, c, d) => ({ rEx: a, rEy: b, rHx: c, rHy: d }), Y = (a, b, c, d) => ({ lEx: a, lEy: b, lHx: c, lHy: d }), ST = { ff: 8, fb: -8, drop: 2, lean: 1, sw: 0 }, LAP = Y(8, -25, 12, -24);
  // strolling off; on the bench: a look in the cup, shaken for the last drop, thrown overarm without getting up; and a new one out of his sleeve
  const SIT = { ff: 13, fb: 7, drop: 11 }; A('strl', Object.assign({}, ST, { ff: 6, fb: -6, drop: 0, lean: -1, tip: -4 }, N(-7, -25, -9, -17), Y(5, -25, -2, -20)));
  A('peer', Object.assign({}, SIT, { cup: 1, lean: 2, tip: 22 }, LAP, N(1, -27, 10, -30))); A('shkA', Object.assign({}, HR_POSES.peer, { tip: 18 }, N(4, -31, 13, -39))); A('shkB', Object.assign({}, HR_POSES.peer, { tip: 24 }, N(4, -27, 13, -29)));
  A('yeA', Object.assign({}, SIT, { cup: 1, lean: -9, tip: -8, ff: 17 }, N(-13, -37, -19, -47), Y(10, -30, 19, -34))); A('yeC', Object.assign({}, SIT, { lean: 11, tip: 8, ff: 21, ffy: 7, fb: 3 }, N(12, -35, 24, -33), Y(1, -25, -6, -23)));
  A('slv', Object.assign({}, SIT, { lean: 1, tip: 6 }, N(1, -25, 9, -27), Y(9, -25, 14, -26))); A('newC', Object.assign({}, SIT, { cup: 1, tip: 2 }, LAP, N(0, -26, 11, -33))); A('setC', Object.assign({}, SIT, { cup: 1, lean: -1, tip: 2 }, N(-8, -27, -14, -24), LAP)); A('setD', Object.assign({}, HR_POSES.setC, { cup: 0 }));
  // the ribbon: whirled overhead, let out, pulled back in, and himself pulled along it
  A('whA', Object.assign({}, ST, { sw: 1, lean: -2, tip: -8, ff: 10, fb: -10 }, N(1, -44, 7, -57), Y(8, -26, 10, -19))); A('thr', Object.assign({}, ST, { sw: 1, lean: 9, tip: 2, ff: 17, fb: -14, drop: 8 }, N(11, -36, 23, -38), Y(3, -25, -4, -22))); A('yk', Object.assign({}, ST, { sw: 1, lean: -7, tip: 0, ff: 15, fb: -9, drop: 7 }, N(-9, -32, -6, -28), Y(9, -30, 5, -29)));
}

// ---------------------------------------------------------------- the loose sword. Each cut: [which side of you, the way the point is as it lands, how far round it's wound up]
const HR_SW = { fh: [1, Math.PI - 0.3, 2], fl: [1, Math.PI + 0.28, -2], bh: [-1, 0.3, -2], bl: [-1, -0.28, 2] };
const hrVLast = V => V[V.length - 1], hrVTurn = (V, a) => { const w = hrVLast(V)[3]; return a + TAU * Math.round((w - a) / TAU); };
function hrVCut(V, T, g, n) {          // (wound up, held back a hair, snapped in, and it sticks)
  const [sd, an, back] = HR_SW[n], c = { x: g.x, y: g.y - 27 }, was = hrVLast(V), at = r => ({ x: c.x - Math.cos(an) * r, y: c.y - Math.sin(an) * r }), H = at(27), W = { x: at(27).x + sd * 24, y: at(27).y + (back * sd > 0 ? -16 : 6) };
  const wa = hrVTurn(V, an + back), t0 = T - 0.17; if (t0 - was[0] > 0.12 && Math.abs(was[1] - W.x) > 60 && Math.abs(was[1] - c.x) < 130) V.push([(was[0] + t0) / 2, c.x, c.y - 74, (was[3] + wa) / 2, 'lin']);
  V.push([t0, W.x, W.y, wa, 'out'], [T - 0.09, W.x + sd * 5, W.y, wa + Math.sign(back) * 0.16], [T, H.x, H.y, wa - back, 'in'], [T + 0.06, H.x, H.y, wa - back]);
}
function hrVWhirl(V, t0, t1, c, r) {          // (round and round his raised hand, over the top towards you)
  if (t1 - t0 < 0.1) return; const w = hrVLast(V), a0 = hrVTurn(V, Math.atan2(w[2] - c.y, w[1] - c.x)), n = Math.ceil((t1 - t0) / 0.02), turns = Math.max(1, Math.round((t1 - t0) * 2.6)), end = -Math.PI / 2; let sweep = ((a0 - end) % TAU + TAU) % TAU + TAU * (turns - 1);
  for (let i = 0; i <= n; i++) { const a = a0 - sweep * i / n; V.push([t0 + (t1 - t0) * i / n, c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * 0.8, a, 'lin']); }
}
const hrSwB = (a, T, g, n) => hrB(a, T, g, Object.assign({ hr: 'swd', hrS: HR_SW[n][0], hrR: -Math.sign(HR_SW[n][2]) }, HR_LT));

const HR_YEET = 0.34;          // (the cup leaves his hand this long before it hits, always)
function hrTeaPlan(F, a) {
  const u = a.actor, g = hrOnly(a), R = jgBeat(F, a, HR_BT.hrTea), gy = hrGy(a, g), X = g.x + HR_REACH, sx = u.x + 21, T = R.cut, [b0, b1] = R.B, C = R.C, e = C[3], n = ['rt', 'lf', 'hi', 'bg'], seat = e - 0.85, go = T - HR_YEET;
  const K = [[0.2, 'out', 0.18], [0.76, 'hiA', 0.2], [b0 - 0.1, 'hiA', 0], [b0, 'hiC', 0.09, 'in'], [b1 - 0.12, 'loA', 0.2], [b1, 'loC', 0.09, 'in'], [b1 + 0.12, 'loC', 0], [b1 + 0.34, 'opn', 0.2], [b1 + 0.5, 'opn', 0], [b1 + 0.66, 'strl', 0.16], [seat - 0.1, 'strl', 0], [seat + 0.08, 'rchA', 0.18], [seat + 0.2, 'rchA', 0], [seat + 0.22, 'cupUp', 0.02], [seat + 0.46, 'sip', 0.22], [e + 0.2, 'sip', 0], [e + 0.36, 'peer', 0.16], [e + 0.46, 'peer', 0]];
  for (let t = e + 0.54, i = 0; t < go - 0.24; t += 0.09, i++) K.push([t, i % 2 ? 'shkB' : 'shkA', 0.08]); K.push([go - 0.08, 'yeA', 0.16, 'out'], [go - 0.06, 'yeA', 0], [go, 'yeC', 0.06, 'in'], [T, 'yeC', 0]);
  const P = [[0.44, u.x, 0], [b0 - 0.12, X, gy, 'out'], [b1 + 0.14, X, gy], [b1 + 0.46, X + 26, gy - 4, 'out'], [b1 + 0.52, X + 26, gy - 4], [seat - 0.06, sx, 0, 'walk']], K2 = [[0, 'opn', 0], [C[0] - 0.44, 'opn', 0]], P2 = [[b1 + 0.2, X + 8, gy + 3], [C[0] - 0.12, X, gy + 3, 'out'], [e + 1, X, gy + 3]];
  C.forEach((t, i) => K2.push([Math.max(t - 0.2, i ? C[i - 1] + 0.24 : 0), n[i] + 'A', 0.2], [t - 0.1, n[i] + 'A', 0], [t, n[i] + 'C', 0.09, 'in'], [t + 0.05, n[i] + 'C', 0])); K2.push([e + 0.12, 'bgC', 0], [e + 0.34, 'bow', 0.2]);
  a.hr = { B: R.B, g, P, fl: [[0, 1], [b1 + 0.52, 0], [seat - 0.04, 1]], dusk: true, two: { K: K2, P: P2, d: 1, from: b1 + 0.2, to: e + 0.3 }, gone: [b1 + 0.24, e + 0.95], mug: { go, T, x0: sx - 25, y0: u.y - 27, seat, e } }; jgLead(a, K);
  jgSet(F, a, [hrB(a, b0, g, Object.assign({ hr: 'hi' }, HR_LT)), hrB(a, b1, g, Object.assign({ hr: 'lo' }, HR_LT))].concat(C.map((t, i) => hrB(a, t, g, Object.assign({ hr: n[i] }, HR_LT, { cp: true, hrS: 1 }))), hrB(a, T, g, Object.assign({ hr: 'cup', big: true }, HR_MD))));
}
function hrReachPlan(F, a) {
  const u = a.actor, R = jgBeat(F, a, HR_BT.hrReach), W = jgWho(F, a, 3), g = hrElse(F, W[2]), gy = hrGy(a, g), X = g.x + HR_REACH, B = R.B, T = R.cut, pl = R.pl, c = { x: u.x - 7, y: u.y - 57 }, V = [[0.42, u.x - 9, u.y - 20, 2.13], [0.62, c.x - 44, c.y + 4, Math.PI, 'out']], L = [], K = [[0.2, 'out', 0.18], [0.4, 'out', 0], [0.6, 'whA', 0.18]];
  const who = [W[0], W[1], W[1], W[2], W[2]], Q = ['fh', 'fh', 'bh', 'fh', 'bh'], home = (t0, t1) => { const w = hrVLast(V); V.push([t0 + 0.18, c.x - 30, c.y - 28, hrVTurn(V, Math.atan2(-28, -30)), 'out']); hrVWhirl(V, t0 + 0.18, t1, c, 42); void w; };
  hrVWhirl(V, 0.62, B[0] - 0.3, c, 42);
  B.forEach((t, i) => { const back = i === 2 || i === 4; if (i && !back) home(B[i - 1] + 0.06, t - 0.3); hrVCut(V, t, who[i], Q[i]); L.push(hrSwB(a, t, who[i], Q[i])); K.push(back ? [t - 0.12, 'thr', 0] : [t - 0.14, 'whA', 0.16], [t, back ? 'yk' : 'thr', 0.1, 'in']); if (i === 0 || i === 2) K.push([t + 0.24, 'whA', 0.18]); });
  V.push([pl - 0.16, (c.x + X) / 2, g.y - 150, hrVTurn(V, Math.PI * 0.75), 'out'], [pl, X - 6, g.y - 35, hrVTurn(V, Math.PI * 0.55), 'in'], [pl + 0.5, X - 6, g.y - 35, hrVTurn(V, Math.PI * 0.55)]); K.push([pl - 0.16, 'whA', 0.16], [pl, 'thr', 0.1, 'in'], [pl + 0.1, 'yk', 0.1], [pl + 0.2, 'p2C', 0.1], [pl + 0.42, 'p2C', 0], [T - 0.18, 'bgA', Math.min(0.2, T - 0.6 - pl + 0.12)], [T - 0.1, 'bgA', 0], [T, 'bgC', 0.09, 'in']);
  const P = [[pl + 0.1, u.x, 0], [pl + 0.3, (u.x + X) / 2 - 10, gy * 0.6, 'lin', 0, 50], [pl + 0.5, X + 12, gy, 'lin', 0, 0], [T - 0.1, X + 15, gy], [T, X, gy, 'in']]; L.push(hrB(a, T, g, Object.assign({}, HR_HV, { hr: 'bg', hrD: false })));
  a.hr = { B, V, P, fl: [[0, 1]], dusk: true, gone: [0.42, pl + 0.5], roll: [[pl + 0.14, pl + 0.46]], pl, arm: 'taut', plant: { x: X - 14, y: g.y } }; jgLead(a, K); jgSet(F, a, L);
}
const HR_LEAF = [[1, -0.2], [0.74, -0.8], [-0.74, -0.8], [-1, -0.2]];          // (the flower's petals: which way each lies)
function hrShutPlan(F, a) {
  const u = a.actor, g = hrOnly(a), R = jgBeat(F, a, HR_BT.hrShut), gy = hrGy(a, g), O = [0, 1, 2, 3], K = [[0.24, 'fuA', 0.22], [0.46, 'fuA', 0], [0.58, 'fuC', 0.1, 'in'], [0.8, 'fuC', 0]], X = g.x + HR_OFF, P = [[0.84, u.x, 0], [R.tick - 0.06, X, gy, 'walk']], L = []; for (let i = 3; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [O[i], O[j]] = [O[j], O[i]]; }
  R.B.forEach((T, i) => { K.push([T - 0.12, 'fiA', i ? 0.14 : 0.2], [T, 'fiC', 0.07, 'in'], [T + 0.12, 'fiC', 0]); L.push(hrB(a, T, g, Object.assign({ hr: 'shut', hrS: HR_LEAF[O[i]][0] < 0 ? -1 : 1 }, HR_LT))); });
  hrDraw(K, R.tick, R.cut); hrLunge(P, g, gy, R.cut); L.push(hrB(a, R.cut, g, HR_HV)); a.hr = Object.assign({}, R, { g, P, fl: [[0, 1]], dusk: true, leaf: O, open: 0.58 }); jgLead(a, K); jgSet(F, a, L);
}
{
  const P = { who: 'haru', ranged: true, lead: [], blows: hrOne, end: hrEnd }, N4 = ['hrTea', 'hrReach', 'hrShut'];
  Object.assign(MOVES, {
    hrTea: Object.assign({}, P, { name: 'Tea Break', delay: 1.15, prep: hrTeaPlan, tail: [[0.24, 'yeC', 0], [0.38, 'slv', 0.14], [0.5, 'slv', 0], [0.52, 'newC', 0.02], [0.6, 'newC', 0], [0.72, 'setC', 0.12], [0.74, 'setD', 0.01], [0.94, 'rise', 0.18], [1.16, 'back', 0.18], [1.36, 'idle', 0.2]] }),
    hrReach: Object.assign({}, P, { name: 'Long Reach', spread: 'row', delay: 1.15, prep: hrReachPlan, tail: hrTail('bgC') }),
    hrShut: Object.assign({}, P, { name: 'Closing Time', delay: 1.1, prep: hrShutPlan, tail: hrTail('drC') }),
  });
  HR_BOTH.push(...N4); HR_MOVES.push(...N4); HR_DRAWS.add('hrShut');
  for (const id of N4) for (const n of ['haru', 'haruAct']) if (FIGHTS[n]) FIGHTS[n + id.slice(2)] = Object.assign({}, FIGHTS[n], { hrTry: id });
}
const hrNames4 = () => {
  if (typeof FOE_SHAPES !== 'undefined') { const S = { swd: ['enCut', { R: 36, a: 0.3 }], shut: ['enCut', { R: 38, a: 1.3 }], bg: ['enCut', { R: 44, a: 0.5 }], hi: ['enCut', { R: 34, a: 0.7 }], lo: ['enCut', { R: 34, a: -0.7 }], rt: ['enCut', { R: 34, a: 0.05 }], lf: ['enCut', { R: 34, a: -0.2 }], cup: ['enCrack', { R: 32 }], draw: ['enCut', { R: 48, a: -0.06 }] }; for (const id of ['hrTea', 'hrReach', 'hrShut']) FOE_SHAPES[id] = (V, o) => { const q = S[o.b.def.hr]; if (q) o.put(q[0], q[1]); }; }
};
if (typeof FOE_SHAPES !== 'undefined') hrNames4(); else if (typeof addEventListener === 'function') addEventListener('load', hrNames4);
// everybody it was for is down before the end: whatever he hadn't done yet, he doesn't do
{ const fr0 = fightResolve; fightResolve = function (F, a, b) { const r = fr0(F, a, b); if (a.hr && hrIs(a.actor) && a.done && a.bi < a.blows.length && !a.hrCut) { a.hrCut = true; const z = b.L - a.t0 + 1e-6; a.move = Object.assign({}, a.move, { lead: a.move.lead.filter(k => k[0] <= z) }); } return r; }; }
