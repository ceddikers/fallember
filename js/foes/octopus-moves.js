'use strict';
// THE OCTOPUS (elite, area 5 act 1, plan 77 item 6): its moves, its rule, its mind (data and engine only). Drawn in octopus.js, effects in octopus-fx.js. Names start with oct.
//
// It got in under the tarpaulin at the harbour and it has been there ever since. Eight arms, and it has found something for every one of them.
//
// ITS RULE: PUT THAT DOWN. What it holds is what it hits with (u.octH: one for each arm, 1 held, 0 lying on the deck, -1 over the side).
//  - block one clean and that arm drops its thing;
//  - it picks one up again at the start of each of its turns;
//  - a big swell washes everything that's lying about over the side for good (KITS.octopus.lnSwell);
//  - with nothing left at all it can only slap, and it takes a quarter more.
// It waits for the hill: going downhill it uses everything at once, going up it would sooner throw ink or shake hands.
//
//   octPan octMop octSabre octChair octBrolly octSlap   One of Those   whichever arm's nearest, each with its own time: slow; there and back; quick; off the deck first; when it opens
//   octRum     Rummage               up to four arms, four things, one after another at anybody
//   octHide    Where Did It Go       it's the deck. Then it isn't, and it's behind whoever hit it last
//   octShake   Eight Handshakes      gets hold of one of you and keeps them. One attack with every press clean and it lets go
//   octDown    Eight Handshakes      (the turn after) puts them down
//   octInk     Ink                   a bucket of it. The line under a move's name can't be read for its next two turns
//   octFin     All Hands             (once, under 30%) over the side, and then the arms come up, and then the rest of it does
const OCT_ARM = ['brolly', 'chair', 'pan', 'hat', 'mop', 'bucket', 'sabre', 'lamp'], OCT_LOW = 0.3, OCT_BARE = 1.25, octIs = u => !!u && u.kind === 'octopus';
const octHas = u => u.octH || (u.octH = OCT_ARM.map(() => 1)), octN = u => octHas(u).filter(q => q === 1).length, octGot = (u, k) => octHas(u)[OCT_ARM.indexOf(k)] === 1;
const OCT_BT = { octPan: [0.75, 1.2, 1.65], octMop: [[0.5, 0.52], [0.85, 0.9], [1.0, 0.44]], octSabre: [0.36, 0.7, 1.2], octChair: [0.55, 0.95, 1.4], octBrolly: [[0.6, 0.36], [0.9, 0.66], [0.62, 1.0]], octSlap: [0.5, 0.85, 1.25], octRum: [[0.56, 0.74, 0.6], [0.86, 0.5, 0.8], [0.5, 0.6, 1.05]], octHide: [0.6, 1.05, 1.5], octShake: [0.6, 1.0, 1.4], octDown: [0.5, 0.95, 1.4], octInk: [0.4, 0.8, 1.2], octFin: [[0.6, 0.5, 0.8, 0.55], [0.5, 0.82, 0.52, 0.66], [0.78, 0.52, 0.6, 0.5]] };
// one press for everybody: a blow for each of them at the same moment, def.crash. The first takes the press, the rest are given it (used by all three elites of the act)
const octAll = (F, a, T, def) => F.living('hero').slice().sort((p, q) => !!fxHelpless(p) - !!fxHelpless(q)).map(h => sfkB(a, T, h, Object.assign({ crash: true, big: true, ranged: true }, def)));
// (after a blow is settled) the next of the same moment is given this one's press; and whoever is down already has none coming: the engine hands theirs to somebody else, who'd be hit twice
function octCrash(F, a, b) {
  const own = ['octopus', 'rocketeer', 'theeight'].includes(a.actor.kind); if (!own || !b.grade || a.done) return; const n0 = a.blows[a.bi]; if (!n0 || !n0.def.crash) return; const same = q => q.def.crash && !q.grade && Math.abs(q.L - n0.L) < 1e-6; let cut = false;
  for (let j = a.blows.length - 1; j >= a.bi; j--) { const q = a.blows[j]; if (same(q) && (q.tgt.down || a.blows.some((p, i) => i !== j && i >= a.bi && same(p) && p.tgt === q.tgt))) { a.blows.splice(j, 1); cut = true; } else if (same(q) && b.def.crash && Math.abs(b.L - q.L) < 1e-6 && q.tgt === b.tgt) { a.blows.splice(j, 1); cut = true; } }
  if (cut) { a.blows.forEach((q, i) => (q.i = i)); if (a.bi >= a.blows.length) { a.done = true; a.endT = b.L + a.move.end; return; } } const n = a.blows[a.bi]; a.target = n.tgt;
  if (b.def.crash && Math.abs(n.L - b.L) < 1e-6 && !n.grade) { const no = fxHelpless(n.tgt); n.pressT = no ? null : b.pressT; n.d = b.d; n.key = no ? null : b.key; n.grade = no ? 'miss' : b.grade; }
}
const octClean = a => { const P = typeof fightPresses === 'function' ? fightPresses(a) : a.blows.filter(b => b.input !== 'auto'); return P.length > 0 && P.every(b => b.grade === 'clean'); };

// ---------------------------------------------------------------- where an arm goes with each thing. T when it lands, W how long before that it starts, g: who for.
// a key: [seconds, 0 from where the arm rests or 1 from their feet (x: past them, y: down), x, y, which way the thing points, ease, how the arm bows, umbrella open 0..1]
const OCT_KEYS = {
  pan: (T, W) => [[T - W, 0, 0, 0, null], [T - W * 0.62, 0, -14, 14, -40], [T - W * 0.3, 1, -58, -92, -150, 'out', 14], [T - 0.13, 1, -64, -101, -164, 'lin', 18], [T, 1, -19, -36, 38, 'in', 6], [T + 0.05, 1, -17, -29, 48, null, 0], [T + 0.2, 1, -28, -62, -6, 'out', 12], [T + 0.62, 0, 0, 0, null]],
  sabre: (T, W) => [[T - W, 0, 0, 0, null], [T - 0.2, 1, -66, -74, -118, 'out', 16], [T - 0.08, 1, -72, -78, -128, 'lin', 18], [T, 1, -33, -33, 22, 'in', 4], [T + 0.07, 1, -27, -12, 60, 'out', -4], [T + 0.26, 1, -38, -26, 34], [T + 0.62, 0, 0, 0, null]],
  mop: (T, W, T2) => [[T - W, 0, 0, 0, null], [T - 0.3, 1, -84, -30, -36, 'out', 12], [T - 0.12, 1, -90, -24, -30, 'lin', 14], [T, 1, -42, -13, 13, 'in', 4], [T + 0.1, 1, -16, -13, 9, 'out', 0], [T2 - 0.16, 2, -8, -15, 5, null, 0], [T2, 2, -30, -13, 12, 'in', 2], [T2 + 0.1, 2, -62, -14, 14, 'out', 6], [T2 + 0.6, 0, 0, 0, null]],
  // dropped on its legs in front of them, and it bounces
  chair: (T, W) => [[T - W, 0, 0, 0, null], [T - W * 0.45, 1, -62, -104, -14, 'out', 12], [T - 0.5, 1, -66, -110, -24, 'lin', 14], [T - 0.4, 1, -44, -23, 6, 'in', 4], [T - 0.37, 1, -44, -21, 6], [T - 0.14, 1, -30, -90, 128, 'out', 10], [T, 1, -3, -48, 178, 'in', 8], [T + 0.06, 1, -1, -40, 190], [T + 0.24, 1, -34, -64, 120, 'out', 10], [T + 0.7, 0, 0, 0, null]],
  // the point first, shut, right up to their nose; then it opens
  brolly: (T, W, O) => [[T - W, 0, 0, 0, null, null, 0, 1], [T - O - 0.36, 1, -112, -44, 70, 'out', 10, 0], [T - O - 0.1, 1, -120, -40, 82, 'lin', 12, 0], [T - O, 1, -58, -29, 92, 'in', 2, 0], [T - 0.12, 1, -60, -29, 93, null, 2, 0], [T, 1, -34, -28, 91, 'in', 0, 1.12], [T + 0.1, 1, -28, -28, 90, 'out', 0, 1], [T + 0.34, 1, -36, -32, 84, null, 4, 1], [T + 0.8, 0, 0, 0, null, null, 0, 1]],
  lamp: (T, W) => [[T - W, 0, 0, 0, null], [T - 0.2, 1, -74, -24, 44, 'out', -10], [T - 0.1, 1, -80, -26, 54, 'lin', -12], [T, 1, -14, -40, -34, 'in', 4], [T + 0.08, 1, -10, -62, -84, 'out', 8], [T + 0.55, 0, 0, 0, null]],
  bucket: (T, W) => [[T - W, 0, 0, 0, null], [T - 0.3, 1, -44, -104, 0, 'out', 16], [T - 0.1, 1, -46, -112, 0, 'lin', 18], [T, 1, -2, -50, 0, 'in', 10], [T + 0.2, 1, -2, -46, 5], [T + 0.36, 1, -14, -80, -14, 'out', 12], [T + 0.7, 0, 0, 0, null]],
  hat: (T, W) => [[T - W, 0, 0, 0, null], [T - 0.22, 1, -52, -84, -74, 'out', 14], [T - 0.1, 1, -58, -88, -84, 'lin', 16], [T, 1, -10, -36, 30, 'in', 6], [T + 0.1, 1, -2, -16, 62, 'out', 0], [T + 0.55, 0, 0, 0, null]],
  slap: (T, W) => [[T - W, 0, 0, 0, null], [T - 0.26, 1, -62, -92, 0, 'out', 18], [T - 0.09, 1, -70, -98, 0, 'lin', 22], [T, 1, 1, -24, 0, 'in', 10], [T + 0.06, 1, 4, -13, 0], [T + 0.28, 1, -30, -36, 0, 'out', 8], [T + 0.62, 0, 0, 0, null]],
};
const OCT_REACH = { pan: 88, sabre: 98, mop: 104, chair: 86, brolly: 102, lamp: 84, bucket: 82, hat: 84, slap: 78 };
const octUse = (k, T, W, g, more, g2) => ({ k, i: k === 'slap' ? more : OCT_ARM.indexOf(k), T, g, g2, K: OCT_KEYS[k](T, W, more) });
// it doesn't walk, it pours. In three pulls
const octGo = (P, t0, t1, x0, x1, gy) => { for (let i = 1; i <= 3; i++) P.push([lerp(t0, t1, i / 3), lerp(x0, x1, i / 3), gy * i / 3, 'step']); };
const octHome = { at: 0.5, dur: 0.78, steps: 3, back: true };
const octBody = (arr, T) => { const K = [[0.18, 'go', 0.16], [arr - 0.02, 'go', 0], [arr + 0.2, 'up', 0.2, 'out']]; for (let t = arr + 0.46, i = 0; t < T - 0.3; t += 0.24, i++) K.push([t, i % 2 ? 'up' : 'upB', 0.2]); K.push([T - 0.08, 'up2', 0.14], [T, 'in', 0.08, 'in'], [T + 0.14, 'in2', 0.12, 'out']); return K; };
const OCT_D = { pan: { wt: 11, str: 1.35, big: true }, sabre: { wt: 8, str: 1.05, big: true }, mop: { wt: 7, str: 0.68 }, chair: { wt: 10, str: 1.3, big: true }, brolly: { wt: 8, str: 1.15, big: true }, slap: { wt: 7, str: 0.8, big: true } };
function octOnePlan(k) {
  return (F, a) => {
    const u = a.actor, two = k === 'mop' ? jgWho(F, a, 2) : null, g = two ? two[0] : sfkOne(a), R = jgBeat(F, a, OCT_BT['oct' + k[0].toUpperCase() + k.slice(1)]), X = Math.min(u.x, g.x + OCT_REACH[k]), arr = 0.24 + Math.max(0.3, (u.x - X) / 270), gy = sfkGy(a, g, 1), P = [[0, u.x, 0], [0.16, u.x, 0]];
    octGo(P, 0.16, arr, u.x, X, gy); let T, arms, L; const d = OCT_D[k], w = Array.isArray(R) ? R[0] : R;
    if (k === 'mop') { const B = two[1], T2 = arr + w + R[1] + (B !== g ? 0.14 : 0); T = arr + w; arms = [octUse('mop', T, w + 0.2, g, T2, B)]; L = [sfkB(a, T, g, Object.assign({ octT: 'mop', ranged: true }, d)), sfkB(a, T2, B, Object.assign({ octT: 'mop', ranged: true }, d, { wt: 8, str: 0.78, big: true }))]; if (B !== g) P.push([T + 0.12, X, gy], [T2 - 0.06, B.x + OCT_REACH.mop, sfkGy(a, B, 1)]); const K = octBody(arr, T); K.push([T2 - 0.1, 'up', 0.16], [T2, 'in', 0.08, 'in'], [T2 + 0.14, 'in2', 0.12, 'out']); sfkSet(F, a, K, L, { P, fl: [[0, 1]], arms, home: octHome }); return; }
    if (k === 'brolly') { T = arr + w + R[1]; arms = [octUse('brolly', T, w + R[1] + 0.2, g, R[1])]; const K = octBody(arr, T - R[1]).concat([[T - 0.08, 'up2', 0.12], [T, 'in', 0.08, 'in'], [T + 0.14, 'in2', 0.12, 'out']]); sfkSet(F, a, K, [sfkB(a, T, g, Object.assign({ octT: k, ranged: true }, d))], { P, fl: [[0, 1]], arms, poke: T - R[1], home: octHome }); return; }
    T = arr + w + (k === 'chair' ? 0.5 : 0); const E = [6, 7, 5, 4, 3, 2, 1, 0].filter(i => octHas(u)[i] !== 1); arms = [octUse(k, T, T - arr + 0.18, g, k === 'slap' ? E[0] ?? 6 : 0)]; if (k === 'slap' && E.length !== 1) arms.push(octUse('slap', T + 0.02, T - arr + 0.1, g, E[1] ?? 7));
    sfkSet(F, a, octBody(arr, T), [sfkB(a, T, g, Object.assign({ octT: k, ranged: true }, d))], { P, fl: [[0, 1]], arms, home: octHome });
  };
}
// everything it can find. Two bare arms if there's nothing
function octRumPlan(F, a) {
  const u = a.actor, H = octHas(u), have = OCT_ARM.filter((k, i) => H[i] === 1), G = jgBeat(F, a, OCT_BT.octRum), R = sfkRow(F), Q = []; while (have.length && Q.length < 4) Q.push(have.splice(Math.floor(F.rng() * have.length), 1)[0]); const bare = [6, 7, 5, 4].filter(i => H[i] !== 1); while (Q.length < 2) Q.push('slap');
  // (the heaviest last)
  const wt = { chair: 5, pan: 4, bucket: 3, sabre: 3, mop: 2, brolly: 2, lamp: 2, slap: 1, hat: 0 }; Q.sort((p, q) => wt[p] - wt[q]); if (Q.length > 2) { const m = Q.splice(0, Q.length - 1); m.sort((p, q) => hash2(OCT_ARM.indexOf(p), a.t0 * 7 | 0, 3) - hash2(OCT_ARM.indexOf(q), a.t0 * 7 | 0, 3)); Q.unshift(...m); }
  const n = Q.length, W = foeWild(R.H, n, F.rng), X = Math.min(u.x, R.x1 + 88), arr = 0.24 + Math.max(0.3, (u.x - X) / 270), P = [[0, u.x, 0], [0.16, u.x, 0]], K = [[0.18, 'go', 0.16], [arr - 0.02, 'go', 0], [arr + 0.2, 'up', 0.2, 'out'], [arr + 0.44, 'upB', 0.2], [arr + 0.62, 'up', 0.16]], arms = [], L = []; octGo(P, 0.16, arr, u.x, X, sfkGy(a, { y: R.cy }, 0));
  let T = arr + 1.0; Q.forEach((k, i) => { if (i) T += G[i - 1]; const last = i === n - 1, late = k === 'chair' ? 0.12 : 0; T += late; const more = k === 'slap' ? bare.shift() ?? 6 : k === 'mop' ? T + 0.3 : 0.3; arms.push(octUse(k, T, k === 'chair' ? 1.0 : k === 'brolly' ? 0.95 : 0.78, W[i], more, W[i])); L.push(sfkB(a, T, W[i], { wt: last ? 9 : 6, str: (last ? 0.85 : 0.58) * (k === 'slap' ? 0.7 : k === 'hat' ? 0.5 : 1), big: last, ranged: true, octT: k })); K.push([T - 0.08, i % 2 ? 'upB' : 'up2', 0.12], [T, i % 2 ? 'inB' : 'in', 0.08, 'in'], [T + 0.16, 'up', 0.14]); });
  K.push([T + 0.3, 'in2', 0.12]); sfkSet(F, a, K, L, { P, fl: [[0, 1]], arms, rum: [arr, arr + 0.72], home: octHome });
}
// it's the deck. what it had stays behind, standing about by itself
function octHidePlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, OCT_BT.octHide), X = Math.max(58, g.x - 62), go = 0.6, arr = go + (u.x - X) / 330, T = arr + w, gy = sfkGy(a, g, 1);
  sfkSet(F, a, [[0.16, 'up', 0.14], [0.4, 'sink', 0.22, 'in'], [0.5, 'flat', 0.1], [T - 0.4, 'flat', 0], [T - 0.22, 'rise', 0.16, 'out'], [T - 0.08, 'up2', 0.12], [T, 'in', 0.08, 'in'], [T + 0.14, 'in2', 0.12, 'out']], [sfkB(a, T, g, { wt: 12, str: 1.4, big: true, ranged: true, octH: true })],
    { P: [[0, u.x, 0], [go, u.x, 0], [lerp(go, arr, 0.5), lerp(u.x, X, 0.52), gy * 0.4, 'step'], [arr, X, gy, 'step'], [T - 0.5, X + 7, gy], [T, X + 6, gy]], fl: [[0, 1], [0.6, 0]], arms: [octUse('slap', T, 0.3, g, 6), octUse('slap', T + 0.015, 0.28, g, 7)], hide: [0.42, arr, T], home: { at: 0.82, dur: 0.9, ease: 'lin', back: true } });
}
// one of them alone: up, all eight, and down again, in one go
function octShakePlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, OCT_BT.octShake), solo = F.living('hero').length < 2, X = Math.min(u.x, g.x + 84), arr = 0.24 + Math.max(0.3, (u.x - X) / 270), gy = sfkGy(a, g, 1), P = [[0, u.x, 0], [0.16, u.x, 0]], T = arr + w + 0.3; octGo(P, 0.16, arr, u.x, X, gy);
  const K = [[0.18, 'go', 0.16], [arr - 0.02, 'go', 0], [arr + 0.24, 'bow', 0.22]]; for (let t = arr + 0.5, i = 0; t < T - 0.24; t += 0.26, i++) K.push([t, i % 2 ? 'bow' : 'bowB', 0.2]); K.push([T - 0.1, 'up', 0.14], [T, 'in', 0.09, 'in'], [T + 0.3, 'up', 0.24, 'out']);
  const arms = [{ k: 'grab', i: 7, T, g, K: [[arr - 0.1, 0, 0, 0, null], [arr + 0.24, 1, -40, -24, 0, 'out', -6], [T - 0.12, 1, -46, -24, 0, 'lin', -8], [T, 1, -3, -20, 0, 'in', 4], [T + 0.05, 1, 0, -20, 0]] }], L = [sfkB(a, T, g, { wt: 6, str: 0.6, ranged: true, octG: solo ? 2 : 1, big: true })];
  if (solo) { const T2 = T + 2.0 + 0.5 * (w - 0.6); for (let t = T + 0.55, i = 0; t < T2 - 0.4; t += 0.22, i++) K.push([t, i % 2 ? 'up' : 'upB', 0.16]); K.push([T2 - 0.09, 'up2', 0.2], [T2, 'in', 0.09, 'in'], [T2 + 0.16, 'in2', 0.12, 'out']); L.push(sfkB(a, T2, g, { wt: 12, str: 1.1, big: true, ranged: true, octD: true })); a.octDn = T2; }
  sfkSet(F, a, K, L, { P, fl: [[0, 1]], arms, solo, grab: T, down: solo ? a.octDn : null, home: { at: solo ? 0.6 : 0.5, dur: 0.9, steps: 3, back: true } });
}
// all eight, while it carries them back over to where they were standing
function octDownPlan(F, a) {
  const u = a.actor, g = F.living('hero').find(h => h.octBy === u) || sfkOne(a), w = jgBeat(F, a, OCT_BT.octDown), T = 1.6 + w, X = Math.min(u.x, g.x + 88), gy = sfkGy(a, g, 1), P = [[0, u.x, 0], [0.7, u.x, 0]], K = [[0.2, 'upB', 0.18]]; octGo(P, 0.7, 1.5, u.x, X, gy); for (let t = 0.44, i = 0; t < T - 0.44; t += 0.24, i++) K.push([t, i % 2 ? 'upB' : 'up', 0.18]); K.push([T - 0.09, 'up2', 0.28], [T, 'in', 0.09, 'in'], [T + 0.16, 'in2', 0.12, 'out']);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 13, str: 1.3, big: true, ranged: true, octD: true })], { P, fl: [[0, 1]], arms: [], down: T, grab: -1, home: octHome });
}
function octInkPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, OCT_BT.octInk), R = sfkRow(F), X = Math.min(u.x, Math.max(R.x1 + 118, g.x + 130)), gy = sfkGy(a, g, 1) * 0.5, th = 1.3 + w, T = th + 0.34, hold = octGot(u, 'bucket'), K = [[0.18, 'go', 0.16], [0.6, 'up', 0.2]]; for (let t = 0.84, i = 0; t < th - 0.3; t += 0.2, i++) K.push([t, i % 2 ? 'up' : 'sq', 0.16]); K.push([th - 0.09, 'up2', 0.18], [th, 'in', 0.09, 'in'], [th + 0.2, 'in2', 0.16, 'out']); const P = [[0, u.x, 0], [0.16, u.x, 0]]; octGo(P, 0.16, 0.6, u.x, X, gy);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 6, str: 0.8, big: true, ranged: true, octI: true })], { P, fl: [[0, 1]], ink: [0.7, th, T, hold], arms: [{ k: hold ? 'bucket' : 'slap', i: 5, T, g, K: [[0.4, 0, 0, 0, null], [0.72, 0, 26, -10, 0], [th - 0.34, 0, 26, -8, 0], [th - 0.1, 0, -4, -50, 40, 'out', 14], [th, 0, 118, -62, -96, 'in', 14], [th + 0.1, 0, 124, -44, -124, 'out', 6], [th + 0.7, 0, 0, 0, null]] }], home: octHome });
}
// ALL HANDS. over: when it goes over the side; up: when the arms come up. W: what each of them brings, Q: who for
function octFinPlan(F, a) {
  const u = a.actor, R = sfkRow(F), G = jgBeat(F, a, OCT_BT.octFin), Q = foeWild(R.H, 5, F.rng), T = [3.15]; for (const h of R.H) if (!Q.includes(h)) { const i = Q.findIndex((q, j) => Q.indexOf(q) !== j); if (i >= 0) Q[i] = h; } for (const g of G) T.push(T[T.length - 1] + g); const TS = T[4] + 1.05, TM = TS + 2.05, tb = TM + 2.85;
  const L = T.map((t, i) => sfkB(a, t, Q[i], { wt: 8, str: 0.62, big: true, ranged: true, octF: i })).concat(octAll(F, a, TS, { wt: 7, str: 0.5, octS: true }), octAll(F, a, TM, { wt: 12, str: 0.7, octM: true }), octAll(F, a, tb, { wt: 16, str: 0.92, octE: true }));
  sfkSet(F, a, [[0.2, 'up', 0.18], [0.44, 'go', 0.18], [0.94, 'up', 0.2], [1.06, 'sink', 0.12, 'in'], [1.2, 'gone', 0.02], [tb + 0.1, 'gone', 0]], L, { P: [[0, u.x, 0], [0.36, u.x, 0], [0.92, 540, -80, 'lin', 6, 14], [1.02, 548, -84, 'lin', 18], [1.2, 552, -84, 'in', -80], [tb, 552, -84, null, -80]], fl: [[0, 1]], arms: [], low: true, over: 1.12, up: 2.05, T, TS, TM, tb, Q, W: ['bell', 'barrel', 'hatch', 'wheel', 'anchor'], home: { at: 2.36, dur: 0.84, hop: 26, back: true } }); stvStay(a);
}
const octOneB = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], OCT_ROW = { spread: 'row', mix: true, wild: true }, OCT_TAIL = [[0.3, 'in2', 0], [0.52, 'go', 0.2], [1.24, 'go', 0], [1.5, 'idle', 0.24]], octOne = (k, more) => Object.assign({ name: 'One of Those', who: 'octopus', ranged: true, delay: 1.05, prep: octOnePlan(k), lead: [], blows: octOneB, tail: OCT_TAIL, end: 1.52, camTall: 112 }, more || {});
Object.assign(MOVES, {
  octPan: octOne('pan'), octMop: octOne('mop', OCT_ROW), octSabre: octOne('sabre', { delay: 0.95 }), octChair: octOne('chair'), octBrolly: octOne('brolly'), octSlap: octOne('slap'),
  octRum: Object.assign({ name: 'Rummage', who: 'octopus', ranged: true, delay: 1.2, prep: octRumPlan, lead: [], blows: octOneB, tail: [[0.34, 'in2', 0], [0.6, 'go', 0.2], [1.3, 'go', 0], [1.56, 'idle', 0.24]], end: 1.58, camTall: 112 }, OCT_ROW),
  octHide: { name: 'Where Did It Go', who: 'octopus', ranged: true, delay: 1.15, prep: octHidePlan, lead: [], blows: octOneB, tail: [[0.46, 'in2', 0], [0.7, 'sink', 0.2, 'in'], [0.8, 'flat', 0.1], [1.74, 'flat', 0], [2.0, 'rise', 0.2, 'out'], [2.3, 'idle', 0.26]], end: 2.32 },
  octShake: { name: 'Eight Handshakes', who: 'octopus', ranged: true, delay: 0.85, prep: octShakePlan, lead: [], blows: octOneB, tail: [[0.46, 'up', 0.2], [1.36, 'go', 0.2], [1.62, 'idle', 0.24]], end: 1.64, camTall: 112 },
  octDown: { name: 'Eight Handshakes', who: 'octopus', ranged: true, delay: 1, prep: octDownPlan, lead: [], blows: octOneB, tail: OCT_TAIL, end: 1.52, camTall: 130 },
  octInk: { name: 'Ink', who: 'octopus', ranged: true, delay: 0.9, prep: octInkPlan, lead: [], blows: octOneB, tail: OCT_TAIL, end: 1.52, camTall: 112 },
  octFin: Object.assign({ name: 'All Hands', who: 'octopus', ranged: true, delay: 1.5, prep: octFinPlan, lead: [], blows: octOneB, tail: [[2.3, 'gone', 0], [2.36, 'sink', 0.02], [2.62, 'up', 0.2, 'out'], [3.18, 'go', 0.2], [3.5, 'idle', 0.26]], end: 3.52, camTall: 190 }, OCT_ROW),
});
KITS.octopus = { name: 'The Octopus', art: 'octopus', elite: true, hp: 3300, stats: { str: 82, mag: 44, def: 26, res: 26, spd: 26, eva: 0 }, stagger: 66, weak: ['storm'], resist: ['water'], pickY: 46, hvNo: true,
  moves: ['octPan', 'octMop', 'octSabre', 'octChair', 'octBrolly', 'octSlap', 'octRum', 'octHide', 'octShake', 'octDown', 'octInk', 'octFin'],
  ai: (F, u) => {
    if (F.living('hero').some(h => h.octBy === u)) return sfkSay(u, 'octDown'); if (u.hp <= u.hpMax * OCT_LOW && !u.mem.low) { u.mem.low = true; return sfkSay(u, 'octFin'); }
    const n = octN(u), hill = typeof lnK === 'function' ? Math.sign(lnK(F, u)) : 0, row = F.living('hero').length > 1, one = k => (octGot(u, k) ? 0.55 : 0); if (!u.mem.n) return sfkSay(u, ['octPan', 'octMop', 'octChair'][Math.floor(F.rng() * 3)]);
    return sfkPick(F, u, [['octPan', one('pan')], ['octMop', one('mop')], ['octSabre', one('sabre')], ['octChair', one('chair')], ['octBrolly', one('brolly')], ['octSlap', n < 2 ? 1 : n < 7 ? 0.7 : 0], ['octRum', (n > 2 ? 1 : n ? 0.5 : 0.8) * (hill > 0 ? 2.2 : hill < 0 ? 0.4 : 1)], ['octHide', hill > 0 ? 1.4 : 0.8], ['octShake', sfkAgo(u, 'octShake') > 3 ? (row ? 1 : 0.5) * (hill < 0 ? 1.5 : 0.8) : 0], ['octInk', !u.octInk && sfkAgo(u, 'octInk') > 3 ? (hill < 0 ? 1.4 : 0.6) : 0]]);
  },
  // whatever's lying about when the big one comes goes with it
  lnSwell(F, u, v) { const H = octHas(u), L = []; H.forEach((q, i) => { if (q === 0) { H[i] = -1; L.push(i); } }); if (L.length) fightEmit(F, 'octGone', { unit: u, list: L, way: Math.sign(v) }); } };
// where a dropped thing comes to rest: always within reach of the arm it came out of
const OCT_LIE = [[-84, 22], [-34, 36], [6, 30], [74, 20], [34, 38], [60, 33], [-60, 30], [-10, 22]];
{
  const letGo = (F, h, how) => { const u = h.octBy; if (!u) return; h.octBy = null; if (how === 'down') h.octLastAt = null; if (how === 'free') h.next = Math.max(F.now, Math.min(h.next, F.now + 0.01)); fightEmit(F, 'octLet', { unit: h, by: u, how }); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = octIs(u) && b.grade && !b.octSeen, h = b.tgt || a.target; if (his) b.octSeen = true; if (his && b.def.octG === 2 && (b.grade === 'clean' || (b.key === 'dodge' && b.grade !== 'miss'))) sfkCut(a, b, [[0.2, 'up', 0.16], [0.5, 'go', 0.2], [1.24, 'go', 0], [1.5, 'idle', 0.24]], 1.52, { down: null, home: octHome });          // (slipped out of it: there's nobody to put down)
    const T = a.target, mine = !his && u.side === 'hero' && octIs(T) && b.grade, r = fr0.apply(this, arguments);
    octCrash(F, a, b);
    if (his) {
      const ok = b.grade === 'clean' && b.key !== 'dodge', d = b.def, i = d.octT ? OCT_ARM.indexOf(d.octT) : -1, H = octHas(u);
      if (ok && i >= 0 && H[i] === 1 && !u.down) { const more = a.blows.some(q => !q.grade && q.def.octT === d.octT); if (!more || a.id !== 'octMop') { H[i] = 0; fightEmit(F, 'octDrop', { unit: u, i, hero: h, left: octN(u) }); } }
      if (d.octG && b.grade !== 'clean' && !(b.key === 'dodge' && b.grade !== 'miss') && !h.down && !u.down) { h.octBy = u; h.octT0 = F.t; if (d.octG === 1) h.next = Math.max(h.next, u.next + 0.01); fightEmit(F, 'octHold', { unit: h, by: u, solo: d.octG === 2 }); }
      if (d.octD) letGo(F, h, 'down'); if (d.octI && b.grade !== 'clean' && !u.down) { u.octInk = 2; u.octInkT = F.t; fightEmit(F, 'octInked', { unit: u, hero: h }); }
      if (u.down || u.broken) for (const q of F.units) if (q.octBy === u) letGo(F, q, 'free');
    }
    if (mine) { T.octLast = u; const held = F.units.filter(q => q.octBy === T); if (held.length && (T.down || T.broken || (b.i === a.blows.length - 1 && octClean(a)))) for (const q of held) letGo(F, q, 'free'); }
    return r;
  };
  // up there you wait for it to finish: their turn comes after its next one
  const tp0 = turnPick; turnPick = function (F) { for (const h of F.units) if (h.octBy) { if (h.octBy.down || h.down || !F.units.includes(h.octBy)) letGo(F, h, 'free'); else h.next = Math.max(h.next, h.octBy.next + 0.01); } return tp0.apply(this, arguments); };
  const fs0 = fightStart; fightStart = function (F, actor, id, target) {
    let got = -1; if (octIs(actor)) { const H = octHas(actor); if (id !== 'octFin' && id !== 'octDown') { got = H.indexOf(0); if (got >= 0) H[got] = 1; } if (actor.octInk > 0) { actor.octInk--; if (!actor.octInk) actor.octInk = 0; }
      if (id === 'octDown') target = F.living('hero').find(h => h.octBy === actor) || target; if (id === 'octHide' && actor.octLast && !actor.octLast.down && F.units.includes(actor.octLast)) target = actor.octLast; }
    const r = fs0.call(this, F, actor, id, target); if (got >= 0) { if (F.act) F.act.octGot = got; fightEmit(F, 'octPick', { unit: actor, i: got }); } return r;
  };
  sfkFights('octopus', 'The Octopus', { low: 0.29, x: 470 }); for (const k of ['octopus', 'octopusAct', 'octopusLow', 'octopusOne']) if (FIGHTS[k]) FIGHTS[k].field = 'opensea';
  SFK_DMG.push((F, u) => (octIs(u) && octN(u) === 0 ? OCT_BARE : 1));
  SFK_STAT.push((F, u, add) => { if (octIs(u)) { const n = octN(u); add(n ? 'octArm' : 'octBare', n || undefined); if (u.octInk > 0) add('octInk', u.octInk); } if (u.octBy) add('octGrab'); });
  SFK_AUTO.push((F, u, id, m, t) => (octIs(t) && F.units.some(h => h.octBy === t) ? 12 : 0));
  sfkGloss([
    { id: 'octArm', name: 'Full Hands', icon: 'octArm', short: 'How many things it is holding. Block a hit clean and it drops the one it hit with.', full: 'The number is how many things the Octopus is holding. Block a hit clean and that arm drops what it hit with. It picks one thing back up every turn, but a big swell washes anything lying on the deck over the side for good. With nothing left it can only slap.' },
    { id: 'octBare', name: 'Empty Hands', icon: 'octBare', short: 'It has nothing left to hold. It takes 25% more damage.', full: 'The Octopus has nothing left to hold. It can only slap, and it takes 25% more damage.' },
    { id: 'octInk', name: 'Ink', icon: 'octInk', short: 'There is ink over the line that says what each move does. The number is how many of its turns that lasts.', full: 'The Octopus threw ink. For its next two turns you can read the name of its move, but not the line under it. The marks over your fighters still show.' },
    { id: 'octGrab', name: 'Held Up', icon: 'octGrab', short: 'The Octopus has this fighter. Land an attack on it with every press clean and it lets go.', full: 'The Octopus is holding this fighter in the air, and they miss their turn. Land an attack on it with every press clean and it lets go, and they get to act right away. If nobody does, it puts them down hard on its next turn.' },
  ]);
}

// (2026-12-24) ALL HANDS gathers: everything it's holding, on the deck, one side and then the other, faster and faster. The last one is with all of them
const OCT_DRUM = [-2.3, -1.86, -1.48, -1.16, -0.9, -0.7, -0.53];
GATHER.octFin = { B: 2.8, tint: '#061018', K: [[-2.56, 'up2', 0.22, 'out']].concat(OCT_DRUM.map((s, i) => [s, i % 2 ? 'drR' : 'drL', Math.min(0.2, i ? (s - OCT_DRUM[i - 1]) * 0.6 : 0.16), 'in']), [[-0.3, 'drU', 0.2, 'out'], [-0.1, 'drU', 0], [0, 'sq', 0.09, 'in']]), P: [] };
