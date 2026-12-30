'use strict';
// THE RIVAL, DUEL 4: OVER THE ROOFS (area 5 act 2, optional, plan 77 section 7): his moves, his rule, his mind (data and engine only). Drawn in rival4.js, effects in
// rival4-fx.js. Names start with r4. Ash alone against him, from deck to deck across the whole of the Raft on a festival night. It's a race. Nobody is angry. He has an
// ordinary sword that he sharpens himself, and he calls his moves out again, for fun, and this time they're all true.
//
// HIS RULE: KEEP UP (u.mem.r4.gap: how far ahead he is, 0 to 3). The further ahead he is, the less Ash's hits do.
//  - block everything in one of his moves clean and Ash has caught him up: hits do more;
//  - block it all, not all of it clean: he's one ahead;
//  - miss anything: he's one further;
//  - three ahead, he sits down and eats somebody's apple until Ash gets there.
//
//   r4Gap    Mind the Gap        both of them jump, and he cuts at the top
//   r4Wash   Washing Day         through the sheets. You can see his shadow
//   r4Sail   Down the Sail       both of them sliding down the canvas, trading
//   r4Cross  Same as Last Time   Lightning Cross. He waits for the lightning
//   r4Foot   Your Left Foot      a cut, and then he kicks it
//   r4Hilt   Hilt First          the pommel, the elbow, and the cut on his way out  (2026-12-25, plan 82, section 5.2: from here down)
//   r4Bind   Bind                the swords lock. Face to face, pushing, and then his shoulder
//   r4Elb    Elbow               his sister's move. He's been watching her teach it
//   r4Sit    Waiting for You     no attack
//   r4Pie    (out. Still here, and he never does it)
//   r4One    One Cut             (once, at a quarter) the top of the tallest mast in the town, on one foot each. One press
const R4_AT = [396, 452, 494, 534], R4_TAKE = [1.3, 0.8, 0.55, 0.55], R4_Q = 0.25, R4_RUN = 1.05, R4_SLOPE = 0.4, r4Is = u => !!u && u.kind === 'rival4', r4M = u => u.mem.r4 || (u.mem.r4 = { gap: 1, i: 0 });
const R4_BT = { r4Gap: [0, 0.45, 0.85], r4Wash: [[0, 0, 0], [0.4, 0.3, -0.15], [0.15, 0.6, 0.3], [0.6, -0.15, 0.5]], r4Sail: [[0.62, 0.62, 0.95], [0.95, 0.5, 0.62], [0.5, 0.95, 0.5], [0.55, 0.5, 1.2]], r4Cross: [[0, 0, 0], [0.35, -0.1, 0.4], [0.1, 0.45, 0.1]], r4Foot: [[0, 0], [0.35, 0.5], [0.15, 0.95]], r4Pie: [0, 0.42, 0.84], r4Hilt: [[0, 0, 0], [0.35, 0.2, -0.12], [0.12, 0.5, 0.4], [0.2, 0, 0.62]], r4Bind: [[0, 0], [0.3, 0.6], [0.12, -0.35], [0.45, 0.25]], r4Elb: [0, 0.4, 0.75], r4One: [0, 0.4, 0.95] };
// WHERE THEY ARE (2026-12-24, the user: "the rival fight feels a little weird skipping around so much"). m.i: which roof. m.on: whether the gap between two roofs is between them
// or behind them both. They stay on a roof and fight on it: after a round he only stands closer or further off. The roofs go by when Ash catches him up across a gap, when he
// runs for the next gap (Mind the Gap), and on Down the Sail, which goes right across the town. He doesn't run twice in a row (m.n: his turns since the last time).
const r4At = m => { if (m.on == null) m.on = m.gap > 0; return m; };
// they run on to the next roof, both of them, with the town going by underneath
const r4On = (F, a, gap, n = 1, till = R4_RUN) => { const u = a.actor, m = r4At(r4M(u)); m.i += n; m.on = gap; m.n = 0; fightEmit(F, 'r4Run', { unit: u, i: m.i, gap: gap ? 1 : 0, t0: a.t0 + 0.12, t1: a.t0 + till }); return R4_RUN; };
// where they are will do: he gets ready where he stands
const R4_HERE = 0.42, R4_GO = [[0.12, 'rnA', 0.1], [R4_RUN - 0.1, 'rnA', 0]], R4_STAY = [[0.14, 'ready', 0.12], [0.3, 'ready', 0]], r4Go = u => [[0, u.x, 0], [0.1, u.x, 0], [0.55, Math.min(u.x + 46, 560), 0, 'step']], r4Stay = u => [[0, u.x, 0], [0.2, u.x, 0]], R4_HOP = { at: 0.16, dur: 0.52, hop: 16, fly: true };
// ---------------------------------------------------------------- the edge of one roof, the edge of the next, and nothing in between
function r4GapPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, R4_BT.r4Gap), go = !r4At(r4M(u)).on, R = go ? r4On(F, a, true) : R4_HERE, r = R + 0.62 + w, T = r + 0.44, X = g.x + 68, K = (go ? R4_GO : R4_STAY).concat([[R + 0.08, 'r4Edge', 0.16, 'out'], [r - 0.18, 'r4Edge', 0], [r - 0.03, 'lkCr', 0.13], [r + 0.06, 'lkUp', 0.08, 'out'], [r + 0.18, 'bdTuckA', 0.1], [r + 0.3, 'bdTuckB', 0.1], [T - 0.07, 'sfG', 0.07], [T, 'r4Top', 0.05, 'in'], [T + 0.12, 'r4TopF', 0.1, 'out']]);
  for (let z = R + 0.36, i = 0; z < r - 0.24; z += 0.22, i++) K.push([z, i % 2 ? 'r4Edge' : 'r4Edge2', 0.18]); K.sort((p, q) => p[0] - q[0]);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 11, str: 1.25, big: true, r4G: true })], { P: (go ? r4Go(u) : r4Stay(u)).concat([[R, 404, 0, 'step'], [r, 402, 0], [T, X, 1, 'lin', 58, 9], [T + 0.12, X + 3, 1, 'lin', 55]]), fl: go ? [[0, 0], [R - 0.02, 1]] : [[0, 1]], run: go ? [0.12, R] : null, flip: [r + 0.05, T - 0.1], past: true, home: { at: 0.14, dur: 0.56, hop: 20, fly: true }, r,
    carry: (h, s, k) => { if (h !== g || s < r) return null; if (k < 0) { const z = clamp((s - r) / 0.44, 0, 1); return { dx: 30 * z, up: 46 * (1 - (1 - z) * (1 - z)) }; } const z = clamp(k / 0.4, 0, 1); return z >= 1 ? null : { dx: 30 * (1 - smooth(z)), up: 46 * (1 - z * z) }; } });
}
// ---------------------------------------------------------------- somebody's sheets. Two cuts out of them, and then he comes through one with it over his head
function r4WashPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w1, w2, w3] = jgBeat(F, a, R4_BT.r4Wash), R = 0.86, T1 = R + 0.92 + w1, T2 = T1 + 0.85 + w2, T3 = T2 + 1.05 + w3, X = g.x + 40, B = g.x + 44, A = g.x + 132;
  sfkSet(F, a, [[0.16, 'ready', 0.14], [0.34, 'rnHiG', 0.14, 'out'], [0.44, 'rnHi', 0.05, 'in'], [0.56, 'rnHiF', 0.1, 'out'], [R, 'rnB', 0.16], [T1 - 0.34, 'r4Sneak', 0.2], [T1 - 0.1, 'rnHiG', 0.14], [T1, 'rnHi', 0.05, 'in'], [T1 + 0.12, 'rnHiF', 0.1, 'out'], [T1 + 0.36, 'r4Sneak', 0.16], [T2 - 0.12, 'rnLoG', 0.16], [T2, 'rnLo', 0.05, 'in'], [T2 + 0.12, 'rnLoF', 0.1, 'out'], [T2 + 0.4, 'r4Sneak', 0.18], [T3 - 0.4, 'r4Ghost', 0.16], [T3 - 0.2, 'rnOhG', 0.14], [T3, 'rnOh', 0.06, 'in'], [T3 + 0.12, 'rnOhF', 0.1, 'out']],
    [sfkB(a, T1, g, { wt: 7, str: 0.62, r4W: 0 }), sfkB(a, T2, g, { wt: 7, str: 0.62, r4W: 1 }), sfkB(a, T3, g, { wt: 10, str: 0.95, big: true, r4W: 2 })],
    { P: r4Stay(u).concat([[0.7, u.x, 0], [R + 0.3, A, -5, 'step'], [T1 - 0.16, B + 26, -5, 'step'], [T1, X, -5, 'in'], [T1 + 0.14, X, -5], [T1 + 0.46, A - 22, -5, 'step'], [T2 - 0.16, B + 30, -5, 'step'], [T2, X, -5, 'in'], [T2 + 0.14, X, -5], [T2 + 0.5, A - 8, -5, 'step'], [T3 - 0.42, B + 44, -5, 'step'], [T3 - 0.06, X + 12, 1, 'step'], [T3, X, 1, 'in']]), fl: [[0, 1]], wash: { x: g.x + 25, T: [T1, T2, T3], snip: 0.44, down: 0.78 }, home: R4_HOP });
}
// ---------------------------------------------------------------- a sail pulled tight from a masthead to a rail, and the pair of them on it
function r4SailPlan(F, a) {
  const u = a.actor, g = sfkOne(a), G = jgBeat(F, a, R4_BT.r4Sail), R = R4_RUN, T = [R + 1.0]; for (const q of G) T.push(T[T.length - 1] + q); r4On(F, a, r4M(u).gap > 0, 4, T[3] + 0.6);          // (the town goes by underneath the whole way down)
  const S = [['rnHiG', 'rnHi', 'rnHiF'], ['rnLoG', 'rnLo', 'rnLoF'], ['rbG', 'rb', 'rbF'], ['rnOhG', 'rnOh', 'rnOhF']], K = R4_GO.concat([[R + 0.16, 'rnSlide', 0.16]]), y = x => (x - g.x) * R4_SLOPE, P = r4Go(u).concat([[R - 0.12, 430, 0, 'step'], [R + 0.16, 386, y(386), 'out', 0, 12]]);
  T.forEach((t, i) => { const [A, B, C] = S[i]; K.push([t - 0.15, A, i ? Math.min(0.15, G[i - 1] - 0.34) : 0.2], [t, B, 0.05, 'in'], [t + 0.11, C, 0.09, 'out']); if (i < 3 && G[i] > 0.55) K.push([t + 0.32, 'rnSlide', 0.15]); const X = g.x + 40, far = i ? 44 + 22 * (G[i - 1] - 0.5) : 90; P.push([t - 0.17, X + far * 0.55, y(X + far * 0.55), 'walk'], [t, X, y(X), 'in'], [t + 0.12, X + 4, y(X + 4)]); if (i < 3) P.push([t + G[i] * 0.52, X + 30 + 34 * G[i], y(X + 30 + 34 * G[i]), 'out']); }); K.sort((p, q) => p[0] - q[0]);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, g, { wt: i === 3 ? 10 : 6, str: i === 3 ? 0.85 : 0.5, big: i === 3, r4S: i })), { P, fl: [[0, 0], [R + 0.06, 1]], run: [0.12, R - 0.1], sail: { on: R - 0.34, foot: R + 0.02 }, home: { at: 0.5, dur: 0.55, hop: 18, fly: true } });
}
// ---------------------------------------------------------------- the sword up, as if there was lightning to come. There isn't. He goes anyway
function r4CrossPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w1, w2, w3] = jgBeat(F, a, R4_BT.r4Cross), T1 = 1.5 + w1, T2 = T1 + 0.72 + w2, T3 = T2 + 1.02 + w3;
  sfkSet(F, a, [[0.26, 'r4Up', 0.22, 'out'], [0.62, 'r4Up', 0], [0.86, 'r4Up2', 0.2], [T1 - 0.52, 'r4Up2', 0], [T1 - 0.34, 'xsG', 0.16], [T1, 'xs', 0.05, 'in'], [T1 + 0.09, 'xsF', 0.06, 'out'], [T2 - 0.3, 'xsG', 0.14], [T2, 'xs2', 0.05, 'in'], [T2 + 0.09, 'xsF2', 0.06, 'out'], [T2 + 0.32, 'xBack', 0.14], [T2 + 0.44, 'xBackF', 0.04, 'in'], [T2 + 0.62, 'xBackF', 0], [T3 - 0.16, 'swG', 0.16], [T3, 'sw', 0.05, 'in'], [T3 + 0.12, 'swF', 0.1, 'out']],
    [sfkB(a, T1, g, { wt: 6, str: 0.6, r4X: 0 }), sfkB(a, T2, g, { wt: 6, str: 0.6, r4X: 1 }), sfkB(a, T3, g, { wt: 10, str: 0.95, big: true, r4X: 2 })],
    { P: [[0, u.x, 0], [T1 - 0.18, u.x, 0], [T1, g.x + 20, 3, 'in'], [T1 + 0.1, g.x - 62, 4, 'out'], [T2 - 0.16, g.x - 62, 4], [T2, g.x - 14, 3, 'in'], [T2 + 0.1, g.x + 48, 2, 'out'], [T3 - 0.12, g.x + 52, 2], [T3, g.x + 40, 1, 'in']], fl: [[0, 1], [T1 + 0.2, 0], [T3 - 0.24, 1]], up: 0.26, home: R4_HOP });
}
// ---------------------------------------------------------------- he's told you about it before
function r4FootPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w1, w2] = jgBeat(F, a, R4_BT.r4Foot), T1 = 1.3 + w1, T2 = T1 + 0.78 + w2, K = [[0.18, 'ready', 0.16], [0.34, 'dash', 0.12], [T1 - 0.44, 'dash', 0], [T1 - 0.2, 'fcG', 0.16], [T1, 'fc', 0.05, 'in'], [T1 + 0.12, 'fcF', 0.1, 'out'], [T1 + 0.36, 'r4Look', 0.18], [T2 - 0.2, 'r4Look', 0], [T2 - 0.08, 'r4KickG', 0.1], [T2, 'r4Kick', 0.05, 'in'], [T2 + 0.16, 'r4KickF', 0.1, 'out']];
  if (w2 > 0.4) K.push([T1 + 0.6, 'r4Look2', 0.12], [T1 + 0.8, 'r4Look', 0.14]); K.sort((p, q) => p[0] - q[0]);
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 7, str: 0.7, r4F: 0 }), sfkB(a, T2, g, { wt: 8, str: 0.75, big: true, r4F: 1 })], { P: [[0, u.x, 0], [0.24, u.x, 0], [T1 - 0.34, g.x + 72, 2, 'step'], [T1, g.x + 40, 2, 'in'], [T1 + 0.5, g.x + 44, 2], [T2 - 0.1, g.x + 42, 2], [T2, g.x + 27, 2, 'in'], [T2 + 0.2, g.x + 30, 2]], fl: [[0, 1]], home: R4_HOP });
}
// ---------------------------------------------------------------- it's somebody's supper. toss: when it goes up off his hand, before the one that counts
function r4PiePlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, R4_BT.r4Pie), R = R4_HERE, r = R + 0.98 + w, T = r + 0.36, K = R4_STAY.concat([[R + 0.1, 'r4Reach', 0.16, 'out'], [R + 0.34, 'r4Pie', 0.18]]), toss = []; for (let z = R + 0.46; z + 0.4 < r - 0.12; z += 0.42) { toss.push(z); K.push([z + 0.08, 'r4PieT', 0.08, 'out'], [z + 0.3, 'r4PieT', 0], [z + 0.4, 'r4Pie', 0.1]); } K.push([r - 0.1, 'r4PieG', 0.14], [r, 'r4Throw', 0.06, 'in'], [r + 0.16, 'r4ThrowF', 0.12, 'out']); K.sort((p, q) => p[0] - q[0]);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 7, str: 0.9, ranged: true, r4P: true, inflict: { id: 'blind', n: 1 } })], { P: r4Stay(u).concat([[R, u.x + 4, 0, 'step'], [r - 0.12, u.x + 6, 0], [r, u.x - 10, 0, 'in'], [T, u.x - 10, 0]]), fl: [[0, 1]], pie: { at: R + 0.16, r, T, toss }, home: { at: 0.4, dur: 0.4, steps: 1 } });
}
function r4SitPlan(F, a) { const u = a.actor, K = [[0.3, 'ready', 0.2], [0.6, 'r4Wait', 0.24, 'out'], [1.3, 'r4Wait', 0], [1.5, 'r4Come', 0.16, 'out'], [1.62, 'r4Come2', 0.1], [1.76, 'r4Come', 0.1], [2.0, 'r4Come', 0], [2.3, 'idle', 0.24]]; a.sf = { P: [[0, u.x, 0], [4, u.x, 0]], K, fl: [[0, 1]], wait: 1.5 }; jgLead(a, K); }
// ---------------------------------------------------------------- too close for a sword, so he uses the other end of it. The cut's for on his way out
function r4HiltPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w1, w2, w3] = jgBeat(F, a, R4_BT.r4Hilt), T1 = 1.0 + w1, T2 = T1 + 0.54 + w2, T3 = T2 + 0.74 + w3;
  sfkSet(F, a, [[0.18, 'ready', 0.16], [0.36, 'dash', 0.12], [T1 - 0.34, 'dash', 0], [T1 - 0.12, 'r4HiltG', 0.16], [T1, 'r4Hilt', 0.05, 'in'], [T1 + 0.14, 'r4Hilt', 0], [T2 - 0.12, 'r4ElbG', 0.16], [T2, 'r4Elb', 0.05, 'in'], [T2 + 0.16, 'r4Elb', 0], [T3 - 0.16, 'xsG', 0.18], [T3, 'xs', 0.05, 'in'], [T3 + 0.1, 'xsF', 0.07, 'out']],
    [sfkB(a, T1, g, { wt: 6, str: 0.55, r4H: 0 }), sfkB(a, T2, g, { wt: 7, str: 0.6, r4H: 1 }), sfkB(a, T3, g, { wt: 10, str: 0.95, big: true, r4H: 2 })],
    { P: [[0, u.x, 0], [0.24, u.x, 0], [T1 - 0.26, g.x + 62, 1, 'step'], [T1, g.x + 24, 1, 'in'], [T1 + 0.18, g.x + 27, 1], [T2 - 0.1, g.x + 32, 1], [T2, g.x + 19, 1, 'in'], [T2 + 0.2, g.x + 22, 1], [T3 - 0.14, g.x + 40, 3, 'out'], [T3, g.x + 18, 3, 'in'], [T3 + 0.1, g.x - 58, 4, 'out']], fl: [[0, 1]], home: R4_HOP, past: true });
}
// ---------------------------------------------------------------- the two swords meet and stay met. r4bd: from when to when. The point where they cross slides down to the guards
function r4BindPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w1, w2] = jgBeat(F, a, R4_BT.r4Bind), T1 = 1.02 + w1, T2 = T1 + 1.45 + w2, X = g.x + 37, K = [[0.18, 'ready', 0.16], [0.36, 'rnOhG', 0.14], [T1 - 0.16, 'rnOhG', 0], [T1, 'r4Bind', 0.06, 'in']], P = [[0, u.x, 0], [0.26, u.x, 0], [T1 - 0.2, g.x + 84, 1, 'step'], [T1, X, 1, 'in']];
  for (let z = T1 + 0.26, i = 0; z < T2 - 0.34; z += 0.3, i++) { K.push([z, i % 2 ? 'r4Bind' : 'r4Bind2', 0.24]); P.push([z, X - 5 - 3 * i + (i % 2 ? 4 : 0), 1, 'walk']); }
  const x1 = P[P.length - 1][1]; K.push([T2 - 0.1, 'r4ShovG', 0.18], [T2, 'r4Shove', 0.05, 'in'], [T2 + 0.16, 'r4Shove', 0]); P.push([T2 - 0.1, x1 + 5, 1], [T2, x1 - 9, 1, 'in'], [T2 + 0.2, x1 - 8, 1]);
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 8, str: 0.75, r4B: 0 }), sfkB(a, T2, g, { wt: 10, str: 1.0, big: true, r4B: 1 })], { P, fl: [[0, 1]], bind: [T1, T2 - 0.06], home: R4_HOP,
    carry: (h, s, k) => { if (h !== g || s < T1) return null; const d = clamp((s - T1) / (T2 - T1), 0, 1), b = k < 0 ? 0 : smooth(clamp((k - 0.3) / 0.4, 0, 1)); return b >= 1 ? null : { dx: -(12 * d + (k > 0 ? 10 * Math.min(1, k / 0.1) : 0)) * (1 - b) }; } });
}
// ---------------------------------------------------------------- one step, half a turn, and it's the point of his elbow
function r4ElbPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, R4_BT.r4Elb), T = 0.98 + w;
  sfkSet(F, a, [[0.16, 'ready', 0.14], [0.36, 'dash', 0.12], [T - 0.36, 'dash', 0], [T - 0.12, 'r4ElbG', 0.18], [T, 'r4Elb', 0.05, 'in'], [T + 0.2, 'r4Elb', 0]], [sfkB(a, T, g, { wt: 9, str: 1.1, big: true, r4H: 1 })], { P: [[0, u.x, 0], [0.22, u.x, 0], [T - 0.2, g.x + 50, 1, 'step'], [T, g.x + 18, 1, 'in'], [T + 0.24, g.x + 21, 1]], fl: [[0, 1]], home: R4_HOP });
}
// ---------------------------------------------------------------- THE TALLEST MAST IN THE TOWN. up: when they're on it
const R4_MAST = { up: 1.5, hx: 288, rx: 356 };
function r4OnePlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, R4_BT.r4One), T = 5.3 + w, X = g.x + (R4_MAST.hx - 232) + 40, K = [[0.14, 'rnA', 0.1], [1.2, 'rnA', 0], [1.44, 'r4Edge', 0.16], [1.7, 'r4Mast', 0.2], [2.9, 'r4Mast', 0], [3.3, 'r4MastS', 0.4], [T - 0.16, 'r4MastS', 0], [T - 0.06, 'r4MastG', 0.1], [T, 'r4MastC', 0.05, 'in'], [T + 0.2, 'r4MastC', 0]];
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 15, str: 1.9, big: true, oneCut: true, tight: 0.6, r4O: true })], { P: [[0, u.x, 0], [0.12, u.x, 0], [0.7, u.x + 30, 0, 'step'], [1.3, R4_MAST.rx + 24, 0, 'step'], [1.5, R4_MAST.rx, 0, 'out', 0, 8], [T - 0.12, R4_MAST.rx, 0], [T, X, 0, 'in', 0, 5]], fl: [[0, 0], [0.7, 0], [1.36, 1]], run: [0.12, 1.3], one: { T }, past: true, home: { at: 1.5, dur: 0.5, fly: true },
    carry: (h, s, k) => { if (h !== g || s < 0.5) return null; const e = smooth(clamp((s - 0.6) / 0.8, 0, 1)), b = k < 0 ? 0 : smooth(clamp((k - 1.5) / 0.5, 0, 1)); return b >= 1 ? null : { dx: (R4_MAST.hx - 232) * e * (1 - b), up: s < 1.5 ? 8 * 4 * clamp((s - 1.3) / 0.2, 0, 1) * (1 - clamp((s - 1.3) / 0.2, 0, 1)) : 0 }; } });
}
const r4B = [{ at: 2, input: 'guard', wt: 9, str: 1, big: true, keys: [] }], r4T = L => L.concat([[0.7, 'r4Land', 0.12, 'in'], [0.96, 'idle', 0.24]]);
Object.assign(MOVES, {
  r4Gap: { name: 'Mind the Gap', call: 'MIND THE GAP.', who: 'rival4', ranged: true, delay: 1.0, prep: r4GapPlan, lead: [], blows: r4B, tail: r4T([[0.24, 'r4TopF', 0], [0.4, 'bdTuckA', 0.14], [0.56, 'lkAir', 0.12]]), end: 1.0, camTall: 120 },
  r4Wash: { name: 'Washing Day', call: 'WASHING DAY.', who: 'rival4', ranged: true, delay: 1.1, prep: r4WashPlan, lead: [], blows: r4B, tail: r4T([[0.24, 'rnOhF', 0], [0.42, 'lkUp', 0.14]]), end: 1.0 },
  r4Sail: { name: 'Down the Sail', call: 'DOWN THE SAIL.', who: 'rival4', ranged: true, delay: 1.2, prep: r4SailPlan, lead: [], blows: r4B, tail: [[0.4, 'rnSlide', 0.2], [0.6, 'lkUp', 0.12], [1.02, 'r4Land', 0.12, 'in'], [1.3, 'idle', 0.24]], end: 1.34 },
  r4Cross: { name: 'Same as Last Time', call: 'SAME AS LAST TIME.', who: 'rival4', ranged: true, delay: 1.1, prep: r4CrossPlan, lead: [], blows: r4B, tail: r4T([[0.22, 'swF', 0], [0.42, 'lkUp', 0.14]]), end: 1.0 },
  r4Foot: { name: 'Your Left Foot', call: 'YOUR LEFT FOOT.', who: 'rival4', ranged: true, delay: 1.0, prep: r4FootPlan, lead: [], blows: r4B, tail: r4T([[0.24, 'r4KickF', 0], [0.42, 'lkUp', 0.14]]), end: 1.0 },
  r4Pie: { name: 'Pie', call: 'PIE.', who: 'rival4', ranged: true, delay: 0.9, prep: r4PiePlan, lead: [], blows: r4B, tail: [[0.3, 'r4ThrowF', 0], [0.6, 'r4Shrug', 0.2], [1.1, 'r4Shrug', 0], [1.36, 'idle', 0.24]], end: 1.4 },
  r4Hilt: { name: 'Hilt First', call: 'HILT FIRST.', who: 'rival4', ranged: true, delay: 1.0, prep: r4HiltPlan, lead: [], blows: r4B, tail: r4T([[0.22, 'xsF', 0], [0.42, 'lkUp', 0.14]]), end: 1.0 },
  r4Bind: { name: 'Bind', call: 'BIND.', who: 'rival4', ranged: true, delay: 1.1, prep: r4BindPlan, lead: [], blows: r4B, tail: r4T([[0.26, 'r4Shove', 0], [0.44, 'lkUp', 0.14]]), end: 1.0 },
  r4Elb: { name: 'Elbow', call: 'ELBOW.', who: 'rival4', ranged: true, delay: 0.85, prep: r4ElbPlan, lead: [], blows: r4B, tail: r4T([[0.26, 'r4Elb', 0], [0.44, 'lkUp', 0.14]]), end: 1.0 },
  r4Sit: { name: 'Waiting for You', who: 'rival4', ranged: true, bare: true, delay: 0.7, prep: r4SitPlan, lead: [], blows: [], tail: [], end: 2.4 },
  r4One: { name: 'One Cut', call: 'ONE CUT.', who: 'rival4', ranged: true, delay: 1.0, prep: r4OnePlan, lead: [], blows: r4B, tail: [[0.62, 'r4MastC', 0], [0.9, 'r4Teeter', 0.2], [1.2, 'r4Teeter2', 0.22], [1.44, 'r4Teeter', 0.18], [1.66, 'r4Drop', 0.14], [1.96, 'r4Land', 0.1, 'in'], [2.3, 'idle', 0.3]], end: 2.4, camTall: 150 },
});
KITS.rival4 = { name: 'The Rival', art: 'rival4', bossy: true, immune: ['stun'], hp: 9000, stats: { str: 74, mag: 14, def: 24, res: 16, spd: 30, eva: 0 }, stagger: 60, weak: [], resist: [], hvNo: true,
  moves: ['r4Gap', 'r4Wash', 'r4Sail', 'r4Cross', 'r4Foot', 'r4Hilt', 'r4Bind', 'r4Elb', 'r4Sit', 'r4One'],
  ai: (F, u) => {
    const m = r4M(u); if (u.hp <= u.hpMax * R4_Q + 1 && !m.one) { m.one = true; return sfkSay(u, 'r4One'); } if (m.gap >= 3) return sfkSay(u, 'r4Sit'); if (!u.mem.n) return sfkSay(u, 'r4Gap'); const w = m.n = (m.n || 0) + 1;
    return sfkPick(F, u, [['r4Gap', m.on !== false ? 1.1 : w < 2 ? 0 : 1], ['r4Wash', 1.1], ['r4Sail', w < 3 ? 0 : w < 4 ? 1.4 : 2.4], ['r4Cross', 0.9], ['r4Foot', 0.7], ['r4Hilt', 1.2], ['r4Bind', u.mem.n < 2 ? 0.4 : 1.2], ['r4Elb', 0.8]]);
  } };
{
  // how far ahead he is, and where that puts him. After the last blow of each of his moves
  const to = (F, u, n) => { const m = r4At(r4M(u)), was = m.gap, on = m.on; n = clamp(n, 0, 3); m.gap = n; if (!n) m.on = false; u.x = R4_AT[n]; fightEmit(F, 'r4Gap', { unit: u, was, gap: n, i: m.i, go: on !== m.on }); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = r4Is(u) && b.grade && !b.r4Seen, h = b.tgt || a.target; if (his) b.r4Seen = true; const r = fr0.apply(this, arguments); if (!his || u.down) return r; const bad = q => !q.grade || q.grade === 'miss' || q.grade === 'wrong';
    if (b.def.r4F === 1 && bad(b) && h && !h.down) { fightPush(F, h, 0.35, 'push'); fightEmit(F, 'r4Trip', { unit: h }); }
    if (b.def.r4O) { a.r4one = b.grade === 'clean' ? 'won' : bad(b) ? 'lost' : 'both'; fightEmit(F, 'r4One', { act: a, unit: u, how: a.r4one }); if (a.r4one !== 'won') to(F, u, a.r4one === 'both' ? 0 : 1); return r; }
    if (b.i === a.blows.length - 1) { const m = r4M(u), L = a.blows; to(F, u, L.every(q => q.grade === 'clean') ? 0 : L.some(bad) ? Math.max(1, m.gap) + 1 : 1); } return r;
  };
  const fe0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u0 = F.units.find(r4Is);
    if (a && a.r4one && !a.r4paid && u0 && !u0.down) { const u = u0; a.r4paid = true; u.minHp = 0; fightHurt(F, u, a.r4one === 'won' ? Math.max(1, u.hp) : Math.max(1, Math.round(u.hpMax * (a.r4one === 'both' ? 0.08 : 0)))); }          // (clean, and that's the fight. Any other way they both fall off, and it goes on. Before the turn is over, so the fight knows)
    const r = fe0.apply(this, arguments); if (!a) return r; const u = u0; if (!u || u.down) return r;
    if (a.id === 'r4Sit' && a.actor === u) to(F, u, 1);
    if (!a.r4one && a.actor !== u && !r4M(u).one && u.hp <= u.hpMax * R4_Q + 1 && !u.broken) u.next = F.now;          // (they've run out of roofs)
    return r;
  };
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (r4Is(u)) { u.minHp = Math.ceil(u.hpMax * R4_Q); u.x = R4_AT[1]; } return F; };
  SFK_DMG.push((F, u) => (r4Is(u) && !(F.act && F.act.r4one) ? R4_TAKE[r4M(u).gap] : 1));
  FIGHTS.rival4 = { name: 'The Rival, over the roofs', area: 5, field: 'rooftops5', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'rival4', x: R4_AT[1], y: FIGHT_Y }] }; FIGHTS.rival4Low = Object.assign({}, FIGHTS.rival4, { sfkLow: 0.27 });
  SFK_STAT.push((F, u, add) => { if (r4Is(u)) { const n = r4M(u).gap; add(n ? 'r4Ahead' : 'r4Level', n || undefined); } });
  sfkGloss([
    { id: 'r4Ahead', name: 'Ahead', icon: 'r4Ahead', short: 'How far ahead he is. The further he gets, the weaker {hero}\'s hits. Block a whole attack CLEAN to catch up.', full: 'This is how far ahead of {hero} the rival is, from one to three. At one, {hero}\'s hits do 20% less damage. At two or three, they do 45% less. Blocking every hit of one of his attacks CLEAN lets {hero} catch up. A missed block puts him further ahead. At three he stops and waits.' },
    { id: 'r4Level', name: 'Caught Up', icon: 'r4Level', short: 'Caught up with him. Hits do 30% more damage.', full: '{hero} has caught up with the rival. {hero}\'s hits do 30% more damage until the rival\'s next attack.' },
  ]);
}
