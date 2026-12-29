'use strict';
// LORD HARU's plain sword (plan 74, step 3): five attacks, blocked, dodged and countered like anybody's. There is no rule of his own.
// The body: haru.js. Where he goes, the blade's trail, petals and sounds: haru-fx.js.
//
//   hrAfter  After You          walks up, puts the sword away, and draws. One hit
//   hrPass   Excuse Me          three cuts going past you, from both sides, and a draw
//   hrBeats  Allow Me           seven, standing still: each one swings out of the bounce from the last
//   hrTaps   Stand Up Straight  two knocks with the scabbard, a nod, and a draw
//   hrRake   Mind the Gravel    five runs through the party. Each leaves a petal of a flower on the ground
//
// THE DRAW is the same in all of them: tick (his thumb pushes the guard), one hop back, then his front foot slides HR_GO seconds before it lands, always.

const HR_GO = 0.45, HR_REACH = 44, HR_BY = 30, HR_OFF = 60;          // (from the foot sliding to the hit; how far off he stands to cut, going past, and to wait)
const hrOnly = a => (a.want && !a.want.down ? a.want : a.target), hrIs = u => !!u && u.kind === 'haru';
const HR_BT = {
  hrAfter: [{ tick: 1.2, cut: 1.8 }, { tick: 1.2, cut: 1.95 }, { tick: 1.2, cut: 2.1 }],
  hrPass: [{ B: [0.9, 1.4, 1.9], tick: 2.5, cut: 3.1 }, { B: [0.9, 1.4, 2.2], tick: 2.8, cut: 3.7 }, { B: [0.9, 1.7, 2.15], tick: 2.75, cut: 3.5 }],
  hrBeats: [[0.9, 1.32, 1.74, 2.4, 2.82, 3.24, 4], [0.9, 1.32, 2, 2.42, 3.1, 3.52, 4.3], [0.9, 1.32, 1.74, 2.16, 2.9, 3.32, 4.2]],
  hrTaps: [{ B: [0.85, 1.35], tick: 1.8, cut: 2.4 }, { B: [0.85, 1.8], tick: 2.25, cut: 3.15 }, { B: [1.25, 1.7], tick: 2.15, cut: 2.9 }],
  hrRake: [[0.95, 1.45, 1.95, 2.45, 3.4], [0.95, 1.45, 2.35, 2.85, 3.6], [0.95, 1.8, 2.3, 3.2, 3.7]],
};

// ---------------------------------------------------------------- poses (the names: xxA wound up, xxC on the hit, xxT gone through)
if (typeof HR_POSES !== 'undefined') {          // (the balance tools load this file without his body)
  const X = { run: 0, sh: 0 }; for (const n in HR_POSES) if (HR_POSES[n].run == null) Object.assign(HR_POSES[n], X);
  const A = (n, o) => { HR_POSES[n] = Object.assign({}, CAST_BASE, HR_BASE, X, o); }, W = (n, m, o) => { HR_POSES[n] = Object.assign({}, HR_POSES[m], o); };
  const N = (a, b, c, d) => ({ rEx: a, rEy: b, rHx: c, rHy: d }), FAR = { lEx: 7, lEy: -25, lHx: 8, lHy: -18 }, ST = Object.assign({ ff: 11, fb: -10, drop: 4, lean: 2, sw: 1 }, FAR);
  // the draw: hand on the handle, thumb, foot, cut
  A('drH', Object.assign({ ff: 7, fb: -7, drop: 2, lean: 1, tip: 6, sa: -16, wa: 150 }, FAR, N(3, -28, 14, -26))); W('drK', 'drH', { op: 4, gl: 1, tip: 9 }); W('drW', 'drK', { gl: 0, drop: 3 }); W('drX', 'drK', { gl: 0, op: 8, ff: 12, fb: -11, drop: 9, lean: 6, tip: 12, sa: -28 });          // (drK to drX: he sinks as he hops back. There is no waiting you out: the user called it a silly "stop! gotcha")
 
  W('drL', 'drW', { ff: 19, fb: -14, drop: 10, lean: 9, tip: 4, sa: -8, rEx: 0, rHx: 11, rHy: -25 });
  A('drC', Object.assign({}, ST, { ff: 19, fb: -17, drop: 12, lean: 11, tip: 0, wa: -3 }, N(11, -33, 21, -34))); W('drT', 'drC', Object.assign({ wa: -72, lean: 7 }, N(10, -36, 18, -44)));
  A('shA', Object.assign({}, ST, { ff: 7, fb: -7, drop: 2, tip: 8, sa: -16, wa: 152 }, N(12, -31, 24, -33)));          // (the point back at the mouth of the scabbard)
  A('out', Object.assign({}, ST, { ff: 6, fb: -6, drop: 1, lean: 1, wa: 58 }, N(0, -24, 9, -20)));          // (sword low at his side)
  // standing in front of you: from above, from below, from each side, and the big one
  A('hiA', Object.assign({}, ST, { lean: -2, tip: -4, wa: -128 }, N(-4, -42, 1, -51))); A('hiC', Object.assign({}, ST, { lean: 5, wa: 20 }, N(10, -34, 19, -35))); W('hiT', 'hiC', Object.assign({ wa: 52, lean: 7 }, N(10, -29, 18, -24)));
  A('loA', Object.assign({}, ST, { drop: 7, lean: 4, wa: 118 }, N(-8, -25, -5, -17))); A('loC', Object.assign({}, ST, { drop: 5, lean: 4, wa: -6 }, N(9, -25, 19, -23))); W('loT', 'loC', Object.assign({ wa: -62, drop: 2 }, N(8, -36, 16, -44)));
  A('rtA', Object.assign({}, ST, { lean: -3, tip: 4, wa: 168 }, N(-12, -31, -13, -26))); A('rtC', Object.assign({}, ST, { lean: 5, wa: 3 }, N(9, -29, 20, -28))); W('rtT', 'rtC', Object.assign({ wa: -40, lean: 6 }, N(8, -34, 15, -36)));
  A('lfA', Object.assign({}, ST, { lean: -1, tip: 0, wa: -168 }, N(3, -40, 7, -45))); A('lfC', Object.assign({}, ST, { lean: 4, wa: 12 }, N(9, -32, 19, -32))); W('lfT', 'lfC', Object.assign({ wa: 36, lean: 6 }, N(8, -29, 14, -25)));
  A('bgA', Object.assign({}, ST, { ff: 7, fb: -14, lean: -6, tip: -6, wa: -142, lEx: 5, lEy: -44, lHx: 0, lHy: -54 }, N(-7, -45, -5, -55))); A('bgC', Object.assign({}, ST, { ff: 19, fb: -17, drop: 12, lean: 11, tip: 6, wa: 6, lEx: 12, lEy: -31, lHx: 17, lHy: -34 }, N(11, -36, 22, -36))); W('bgT', 'bgC', Object.assign({ wa: 58, lean: 13, lHx: 15, lHy: -24 }, N(11, -30, 20, -26)));
  // going past: long and low, the sword behind, across you, and out the other side. He stops dead with it there
  const GO = { ff: 19, fb: -18, drop: 12, lean: 13, tip: 2 };
  A('p0A', Object.assign({}, ST, GO, { wa: 160 }, N(-10, -26, -13, -18))); A('p0C', Object.assign({}, ST, GO, { wa: 1 }, N(8, -29, 16, -28))); A('p1A', Object.assign({}, ST, GO, { wa: -160 }, N(-6, -40, -6, -46))); A('p1C', Object.assign({}, ST, GO, { drop: 11, wa: 12 }, N(8, -36, 16, -38))); A('p2A', Object.assign({}, ST, GO, { wa: 176 }, N(-11, -32, -15, -29))); A('p2C', Object.assign({}, ST, GO, { wa: 0 }, N(8, -32, 17, -33)));
  const STOP = { ff: 13, fb: -15, drop: 7, lean: 5, tip: 10 }; W('p0T', 'p0C', Object.assign({}, STOP, { wa: -30 }, N(9, -34, 19, -38))); W('p1T', 'p1C', Object.assign({}, STOP, { wa: 48 }, N(8, -27, 17, -23))); W('p2T', 'p2C', Object.assign({}, STOP, { wa: -4 }, N(9, -31, 21, -32)));
  // with the scabbard, sword and all
  const TP = { sw: 0, sh: 1 }; A('tpU', Object.assign({}, ST, TP, { lean: 0, wa: -58 }, N(3, -28, 12, -30))); A('tpA', Object.assign({}, ST, TP, { lean: 0, wa: 112 }, N(0, -27, 8, -25))); A('tpC', Object.assign({}, ST, TP, { drop: 6, lean: 5, tip: 8, wa: 24 }, N(8, -27, 15, -24)));
  A('tqA', Object.assign({}, ST, TP, { drop: 6, lean: 3, wa: 68 }, N(5, -24, 12, -21))); A('tqC', Object.assign({}, ST, TP, { drop: 2, lean: 4, wa: -9 }, N(8, -26, 16, -23))); W('tqN', 'tqC', { tip: 20, lean: 6 });
  // knocked off his balance, and going backwards on his heels
  A('reel', Object.assign({}, ST, { ff: 13, fb: -9, drop: 3, lean: -10, tip: -18, ht: -8, wa: -118, lEx: 10, lEy: -34, lHx: 19, lHy: -38 }, N(-8, -42, -9, -52)));
  A('slid', Object.assign({}, ST, { ff: 18, fb: -6, drop: 10, lean: -9, tip: 10, ht: 6, shut: 1, wa: 130, lEx: 9, lEy: -28, lHx: 5, lHy: -24 }, N(-9, -27, -9, -17)));
  A('back', Object.assign({ ff: 16, fb: -10, drop: 5, lean: 4, tip: 5, sa: -20 }, FAR, N(-5, -26, 5, -25)));
}

// ---------------------------------------------------------------- laying each one out. a.hr: P where he is [t, x, gy, how he gets there, a bow in the path], fl which way he faces [t, 1 at the party]
// hrFor remembers the intended target. The Arena's fast chains cue the hand
// coming back as well as the swing, including inside And You, Too.
function hrB(a, T, tgt, def) {
  const d = Object.assign({ at: 0, input: 'guard', keys: [] }, def);
  if (a.actor.kind === 'arHaru' && (a.id === 'hrBeats' || (a.id === 'hrTaps' && !d.hrD))) {
    d.sfx = 'foeTell'; d.wind = -0.3;
  }
  return Object.assign(jgBlow(d, a.t0 + T, tgt), { hrFor: tgt });
}
const HR_LT = { wt: 4, str: 0.5 }, HR_MD = { wt: 7, str: 0.92 }, HR_HV = { wt: 11, str: 1.5, big: true, hrD: true, hr: 'draw' };
const hrGy = (a, g) => g.y - a.actor.y + 2;
const hrDraw = (K, tick, cut) => K.push([tick - 0.04, 'drH', 0.14], [tick, 'drK', 0.04, 'in'], [cut - HR_GO, 'drX', cut - HR_GO - tick, 'lin'], [cut - HR_GO + 0.13, 'drL', 0.13, 'out'], [cut - 0.075, 'drL', 0], [cut, 'drC', 0.075, 'in']);
const HR_COIL = 22;          // (the hop back as the sword goes home, so the lunge is a long one)
const hrLunge = (P, g, gy, cut) => P.push([cut - HR_GO, g.x + HR_OFF + HR_COIL, gy, 'out'], [cut - HR_GO + 0.13, g.x + HR_OFF + HR_COIL - 4, gy], [cut - 0.075, g.x + HR_OFF - 2, gy, 'in'], [cut, g.x + HR_REACH, gy, 'in']);

function hrAfterPlan(F, a) {
  const u = a.actor, g = hrOnly(a), first = !u.mem.hrMet; if (first && F.jgBeat == null) { (u.mem.jgBt = u.mem.jgBt || {}).hrAfter = 0; } const R = first && F.jgBeat == null ? HR_BT.hrAfter[0] : jgBeat(F, a, HR_BT.hrAfter), gy = hrGy(a, g); u.mem.hrMet = true;
  const K = [[0.16, 'out', 0.16], [R.tick - 0.4, 'out', 0], [R.tick - 0.2, 'shA', 0.18]], P = [[0.08, u.x, 0], [R.tick - 0.04, g.x + HR_OFF, gy, 'walk']]; hrDraw(K, R.tick, R.cut); hrLunge(P, g, gy, R.cut);
  a.hr = Object.assign({ P, fl: [[0, 1]], S: [1] }, R); jgLead(a, K); jgSet(F, a, [hrB(a, R.cut, g, HR_HV)]);
}
// one run past somebody. d: 1 going at the party's side of the stage, -1 coming back
function hrDashBy(K, P, fl, T, g, gy, from, to, n, d) {
  fl.push([T - 0.27, d > 0 ? 1 : 0]); P.push([T - 0.15, from.x, from.gy], [T, g.x + d * HR_BY, gy, 'in'], [T + 0.13, to, gy, 'out']);
  K.push([T - 0.17, 'p' + n + 'A', 0.13], [T - 0.1, 'p' + n + 'A', 0], [T, 'p' + n + 'C', 0.1, 'in'], [T + 0.11, 'p' + n + 'T', 0.11], [T + 0.2, 'p' + n + 'T', 0]); return { x: to, gy };
}
function hrPassPlan(F, a) {
  const u = a.actor, g = hrOnly(a), R = jgBeat(F, a, HR_BT.hrPass), gy = hrGy(a, g), K = [[0.2, 'out', 0.2], [0.42, 'shA', 0], [0.42, 'out', 0]], P = [[0, u.x, 0]], fl = [[0, 1]], L = [], S = []; K.splice(1, 1);
  let at = { x: u.x, gy: 0 }; R.B.forEach((T, i) => { const d = i % 2 ? -1 : 1; at = hrDashBy(K, P, fl, T, g, gy, at, g.x - d * HR_OFF, i, d); S.push(d); L.push(hrB(a, T, g, Object.assign({ hr: 'p' + i, hrS: d }, HR_LT))); });
  const e = R.B[2]; P.push([e + 0.22, at.x, gy], [R.tick - 0.1, g.x + HR_OFF, gy, 'round', 15]); fl.push([e + 0.24, 0], [R.tick - 0.13, 1]); K.push([e + 0.34, 'shA', 0.13], [R.tick - 0.16, 'shA', 0]);
  hrDraw(K, R.tick, R.cut); hrLunge(P, g, gy, R.cut); S.push(1); L.push(hrB(a, R.cut, g, HR_HV)); a.hr = Object.assign({}, R, { P, fl, S }); jgLead(a, K); jgSet(F, a, L);
}
const HR_SEQ = [['hi', 'lo', 'hi', 'rt', 'lf', 'rt'], ['hi', 'lo', 'lf', 'rt', 'hi', 'lo'], ['hi', 'lo', 'hi', 'lo', 'lf', 'rt']];
function hrBeatsPlan(F, a) {
  const u = a.actor, g = hrOnly(a), B = jgBeat(F, a, HR_BT.hrBeats), Q = HR_SEQ[HR_BT.hrBeats.indexOf(B)] || HR_SEQ[0], gy = hrGy(a, g), X = g.x + HR_REACH, z = B[6], K = [[0.2, 'out', 0.2], [0.42, 'out', 0]], P = [[0.3, u.x, 0], [0.62, X, gy, 'out'], [B[5] + 0.2, X, gy], [B[5] + 0.42, X + 13, gy, 'out'], [z - 0.13, X + 13, gy], [z, X, gy, 'in']];
  // In the Arena the blade carries through the last swing. Pull back on the next
  // beat's own clock so a long rest doesn't look like an imminent strike.
  const arena = u.kind === 'arHaru';
  if (!arena) K.push([0.66, Q[0] + 'A', 0.2]);
  B.forEach((T, i) => {
    const n = i < 6 ? Q[i] : 'bg';
    K.push([T - 0.1, n + 'A', arena ? 0.2 : 0], [T, n + 'C', 0.09, 'in']);
    if (i < 6) {
      if (arena) K.push([T + 0.12, n + 'T', 0.12, 'out']);
      else K.push([T + 0.24, (i < 5 ? Q[i + 1] : 'bg') + 'A', i < 5 ? 0.22 : 0.24]);
    }
  });
  a.hr = { B, P, fl: [[0, 1]], Q }; jgLead(a, K); jgSet(F, a, B.map((T, i) => hrB(a, T, g, i < 6 ? Object.assign({ hr: Q[i] }, HR_LT) : Object.assign({ hr: 'bg', big: true }, HR_MD))));
}
function hrTapsPlan(F, a) {
  const u = a.actor, g = hrOnly(a), R = jgBeat(F, a, HR_BT.hrTaps), [T0, T1] = R.B, gy = hrGy(a, g), X = g.x + HR_REACH + 2;
  // Give both scabbard taps the same visible preparation even on the late pattern.
  const K = [[0.24, 'tpU', 0.22], [0.5, 'tpU', 0]];
  if (u.kind === 'arHaru') K.push([T0 - 0.09, 'tpA', 0.21], [T0, 'tpC', 0.08, 'in'], [T1 - 0.08, 'tqA', 0.22]);
  else K.push([0.66, 'tpA', 0.16], [T0 - 0.09, 'tpA', 0], [T0, 'tpC', 0.08, 'in'], [T0 + 0.22, 'tqA', 0.18], [T1 - 0.08, 'tqA', 0]);
  K.push([T1, 'tqC', 0.07, 'in'], [T1 + 0.12, 'tqC', 0], [T1 + 0.22, 'tqN', 0.1], [T1 + 0.3, 'tqN', 0]);
  const P = [[0.24, u.x, 0], [0.58, X, gy, 'out'], [T1 + 0.18, X, gy], [R.tick - 0.02, g.x + HR_OFF, gy]]; hrDraw(K, R.tick, R.cut); hrLunge(P, g, gy, R.cut); a.hr = Object.assign({}, R, { P, fl: [[0, 1]] });
  jgLead(a, K); jgSet(F, a, [hrB(a, T0, g, Object.assign({ hr: 'tap' }, HR_LT)), hrB(a, T1, g, Object.assign({ hr: 'tap2' }, HR_LT)), hrB(a, R.cut, g, HR_HV)]);
}
function hrRakePlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, HR_BT.hrRake), W = jgWho(F, a, 5), H = F.living('hero'), x0 = Math.min(...H.map(h => h.x)) - HR_OFF, x1 = Math.max(...H.map(h => h.x)) + HR_OFF, K = [[0.2, 'out', 0.2], [0.44, 'out', 0]], P = [[0, u.x, 0]], fl = [[0, 1]], S = [], L = [];
  let at = { x: u.x, gy: 0 }; B.forEach((T, i) => {
    const d = i % 2 ? -1 : 1, g = W[i], gy = hrGy(a, g); S.push(d); L.push(hrB(a, T, g, i < 4 ? Object.assign({ hr: 'p' + i % 3, hrS: d }, HR_LT) : Object.assign({ hr: 'bg', big: true }, HR_MD)));
    if (i < 4) { at = hrDashBy(K, P, fl, T, g, gy, at, d > 0 ? x0 : x1, i % 3, d); return; }
    fl.push([T - 0.3, 1]); P.push([T - 0.2, at.x, at.gy], [T, g.x + HR_REACH, gy, 'in']); K.push([T - 0.34, 'bgA', 0.2], [T - 0.1, 'bgA', 0], [T, 'bgC', 0.09, 'in']);          // (the last from the front, and he stops there)
  });
  a.hr = { B, W, P, fl, S, C: { x: H.reduce((s, h) => s + h.x, 0) / H.length, y: H.reduce((s, h) => s + h.y, 0) / H.length } }; jgLead(a, K); jgSet(F, a, L);
}
// afterwards: he holds it, puts the sword away, and goes back in one long step, still facing you
const HR_HOME = { at: 0.74, dur: 0.42 }, hrTail = n => [[0.32, n, 0], [0.54, 'shA', 0.2], [0.68, 'drH', 0.12, 'in'], [0.86, 'back', 0.12], [1.12, 'back', 0], [1.36, 'idle', 0.24]], hrEnd = 1.42, hrOne = [Object.assign({ at: 1.5, input: 'guard', keys: [] }, HR_HV)];
Object.assign(MOVES, {
  hrAfter: { name: 'After You', who: 'haru', ranged: true, delay: 1, prep: hrAfterPlan, lead: [], blows: hrOne, tail: hrTail('drC'), end: hrEnd },
  hrPass: { name: 'Excuse Me', who: 'haru', ranged: true, delay: 1.1, prep: hrPassPlan, lead: [], blows: hrOne, tail: hrTail('drC'), end: hrEnd },
  hrBeats: { name: 'Allow Me', who: 'haru', ranged: true, delay: 1.1, prep: hrBeatsPlan, lead: [], blows: hrOne, tail: hrTail('bgC'), end: hrEnd },
  hrTaps: { name: 'Stand Up Straight', who: 'haru', ranged: true, delay: 1.05, prep: hrTapsPlan, lead: [], blows: hrOne, tail: hrTail('drC'), end: hrEnd },
  hrRake: { name: 'Mind the Gravel', who: 'haru', ranged: true, spread: 'row', delay: 1.15, prep: hrRakePlan, lead: [], blows: hrOne, tail: hrTail('bgC'), end: hrEnd },
});
const hrNames = () => {          // (those two files come after this one)
  if (typeof FOE_SHAPES !== 'undefined') {
  FOE_TONES.haru = ['#280818', '#6a1840', '#b83c70', '#ec7ca4', '#ffe8f0']; const S = { draw: ['enCut', { R: 48, a: -0.06 }], bg: ['enCut', { R: 44, a: 0.5 }], hi: ['enCut', { R: 34, a: 0.7 }], lo: ['enCut', { R: 34, a: -0.7 }], rt: ['enCut', { R: 34, a: 0.05 }], lf: ['enCut', { R: 34, a: -0.2 }], p0: ['enCut', { R: 36, a: -0.3 }], p1: ['enCut', { R: 36, a: 0.3 }], p2: ['enCut', { R: 36, a: 0 }], tap: ['enCrack', { R: 24 }], tap2: ['enCrack', { R: 26 }] };
  for (const id of ['hrAfter', 'hrPass', 'hrBeats', 'hrTaps', 'hrRake']) FOE_SHAPES[id] = (V, o) => { const q = S[o.b.def.hr]; if (q) o.put(q[0], q[1]); };
}
};
if (typeof FOE_SHAPES !== 'undefined') hrNames(); else if (typeof addEventListener === 'function') addEventListener('load', hrNames);

// ---------------------------------------------------------------- which one: After You first, never the same twice, sooner one you haven't seen. No more than two draws running at one fighter
const HR_DRAWS = new Set(['hrAfter', 'hrPass', 'hrTaps']);          // (the ones that end on a draw)
const HR_MOVES = ['hrAfter', 'hrPass', 'hrBeats', 'hrTaps', 'hrRake'];
function hrAi(F, u) {
  if (F.hrTry) return F.hrTry; const m = u.mem, S = m.seen || (m.seen = {}); if (!m.n) { m.n = 1; S.hrAfter = 1; return (m.last = 'hrAfter'); }
  const L = HR_MOVES.map(id => [id, id === m.last ? 0 : (S[id] ? 1 : 2.4) * (id === m.prev ? 0.6 : 1) * (id === 'hrAfter' ? 0.8 : 1)]); let r = F.rng() * L.reduce((s, q) => s + q[1], 0), id = 'hrBeats'; for (const [k, w] of L) { if (w <= 0) continue; id = k; r -= w; if (r < 0) break; }
  m.n++; m.prev = m.last; m.last = id; S[id] = 1; return id;
}
KITS.haru = { pickY: 34, topBar: true, name: 'Lord Haru', art: 'haru', bossy: true, hp: 30000, stats: { str: 88, mag: 88, def: 24, res: 24, spd: 40, eva: 4 }, stagger: 120, weak: [], resist: [], moves: HR_MOVES, ai: hrAi };
FIGHTS.haru = { name: 'Lord Haru', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'haru', x: 452, y: FIGHT_Y }], field: 'uppergate' };
if (typeof withParty === 'function') FIGHTS.haruAct = withParty(FIGHTS.haru, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);
for (const id of HR_MOVES) for (const n of ['haru', 'haruAct']) if (FIGHTS[n]) FIGHTS[n + id.slice(2)] = Object.assign({}, FIGHTS[n], { hrTry: id });          // (one move only: haruBeats, haruActRake)
{
  const mf0 = makeFight; makeFight = function (def, o) { const F = mf0(def, o); if (F.units.some(hrIs)) { F.hrOn = true; F.hrTry = def.hrTry || ''; } return F; };
  const fs0 = fightStart; fightStart = function (F, actor, id, target) {
    if (F.hrOn && hrIs(actor) && target && target.side === 'hero' && HR_DRAWS.has(id)) { const m = actor.mem, H = F.living('hero'); if (m.drew === target.id && m.drewN >= 2 && H.length > 1) { const O = H.filter(h => h !== target); target = O[Math.floor(F.aimRng() * O.length)]; } m.drewN = m.drew === target.id ? m.drewN + 1 : 1; m.drew = target.id; }
    return fs0.call(this, F, actor, id, target);
  };
}
