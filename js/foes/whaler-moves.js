'use strict';
// THE WHALER (area 5 act 1's boss, plan 77 section 2): his moves, his rule, his mind (data and engine only). Drawn in whaler.js, effects in whaler-fx.js, the whale in whale.js.
// Names start with whl.
//
// Nine years ago he threw a harpoon at a whale and missed the boat home. In the morning it brought the harpoon back. They've done that every morning since. Then somebody comes by with a bright
// light, and it swims off after them. He isn't angry with the party. He's jealous.
//
// HIS RULE: ON THE LINE. Some blows are hooks (whlH). Take one without blocking it clean and you're on his line (h.whlOn). At the end of the round the whale takes up the slack: everybody on the
// line is pulled off their feet at once, and whoever doesn't block that clean goes to the back of the turn order. Block a hook clean and the harpoon sticks in the deck, the whale pulls the
// boat, and the deck leans the party's way next round. Break his stance and he drops the line.
//
//   whlMorning  Morning Throw      the way he's thrown it three thousand times (1 hook)
//   whlBack     Give It Back       he throws it over your heads. The whale hits it back at you, from behind; he takes it out of the air and uses it (2)
//   whlRail     Door to Door       past you on the front of a wave, and back, and past again (3)
//   whlRope     Short Rope         a loop round your middle, and he meets you half way (2: the second is the hook)
//   whlCut      Flensing           off the door: low, high, the butt of it, and round (4)
//   whlBoom     Mind the Boom      he pulls one knot, and the whole sail goes round the deck (his one sweep; twice round if the deck is leaning)
//   whlBlow     There She Blows    the whale breathes out under one of you, and he rides up the side of it (1)
//   whlWatch    Watching           it's looking at somebody else. His next move hits a third harder
//   whlSlack    The Slack          (the end of the round) everybody on the line
//   whlMine     THAT'S MY WHALE    (once, at 62%) it comes up under the boat. From here on they're all standing on it, he's off his door, and the lean is its breathing
//   whlOld      Old Ones           (up there) he runs along its back pulling out old harpoons (3 hooks)
//   whlSlide    Slide              (up there) down the side of it sitting down, feet first (1)
//   whlBig      THE BIG ONE        (once, under 25%) all of it, over the top of the boat, with him on it. Then it comes back, and the sea does (9)
const whlIs = u => !!u && u.kind === 'whaler', WHL_HALF = 0.62, WHL_LAST = 0.25, WHL_SORE = 1 / 3;
const WHL_LT = { wt: 6, str: 0.6 }, WHL_MD = { wt: 9, str: 0.86 }, WHL_HV = { wt: 13, str: 1.36, big: true };
const WHL_BT = {
  whlMorning: [0, 0.35, 0.8], whlBack: [0.55, 0.88, 1.2], whlRail: [[0, 0.74, 0.96], [0.15, 0.98, 0.72], [0, 0.72, 1.14]], whlRope: [[0, 0.62], [0.3, 0.95], [0.1, 1.3]], whlCut: [[0.32, 0.62, 0.36], [0.62, 0.32, 0.64], [0.34, 0.36, 0.8]],
  whlBoom: [[0, 0.46, 0.46], [0.4, 0.5, 0.46], [0.1, 0.46, 0.62]], whlBlow: [0, 0.45, 0.95], whlOld: [[0, 0.75, 0.5], [0, 0.5, 0.85], [0.3, 0.55, 0.55]], whlSlide: [0, 0.4, 0.95], whlSlack: [0, 0.35, 0.75],
  whlBig: [[0.62, 0.48, 0.52, 0.48, 1.2], [0.85, 0.56, 0.46, 0.56, 1.45], [0.55, 0.46, 0.62, 0.46, 1.05]],
};
// what every one of them goes through: if the whale has been looking at somebody else, the next thing he does hits harder
function whlSet(F, a, K, L, o) { if (a.actor.whlSore && L.length && a.id !== 'whlSlack') { a.whlSore = true; for (const b of L) if (b.def.str) b.def = Object.assign({}, b.def, { str: b.def.str * (1 + WHL_SORE) }); } sfkSet(F, a, K, L, o); }
const whlOnBack = F => !!(F && F.whlUp);
function whlMorningPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, WHL_BT.whlMorning), T = 1.1 + w, go = T - 0.24, up = whlOnBack(F), r = w > 0.5 ? 0.4 : 0;
  // (the long one: he rolls his shoulder twice)
  const K = [[0.2, 'thS', 0.18], [0.42 + w * 0.2, 'thR', 0.18]]; if (r) K.push([0.86, 'thS', 0.2], [1.12, 'thR', 0.2]); K.push([go - 0.26, 'thA', 0.2 + w * 0.12], [go - 0.05, 'thB', 0.2, 'out'], [go + 0.03, 'thC', 0.07, 'in'], [T + 0.02, 'thC', 0]);
  whlSet(F, a, K, [sfkB(a, T, g, Object.assign({ whlH: true }, WHL_HV, { str: 1.3 }))], { P: [[0.16, u.x, 0], [go - 0.05, u.x + 13, 0, 'out'], [go + 0.05, u.x - 9, 0, 'in']], fl: [[0, 1]], go, up, home: { at: 0.4, dur: 0.6, back: true } });
}
function whlBackPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, WHL_BT.whlBack), T1 = 1.4, T2 = T1 + w, gy = sfkGy(a, g, 1), up = whlOnBack(F), ca = T1 + 0.17;
  const K = [[0.22, 'gbA', 0.2], [0.4, 'gbA', 0], [0.5, 'gbB', 0.09, 'in'], [0.64, 'gbB', 0], [0.84, 'reC', 0.18], [T1 - 0.32, 'gbR', 0.2], [ca - 0.04, 'gbR', 0], [ca, 'gbK', 0.05, 'in'], [Math.min(T2 - 0.14, ca + 0.2), 'gbW', 0.15, 'out'], [T2 - 0.08, 'gbW', 0.1], [T2, 'gbC', 0.07, 'in']];
  whlSet(F, a, K, [sfkB(a, T1, g, Object.assign({ whlBk: true }, WHL_MD)), sfkB(a, T2, g, Object.assign({}, WHL_HV, { str: 1.15 }))], { P: [[0.4, u.x + 6, 0], [T1 - 0.42, u.x + 14, 0, 'out'], [ca, g.x + 60, gy, 'in'], [T2 - 0.12, g.x + 104, gy, 'out'], [T2, g.x + 87, gy, 'in']], fl: [[0, 1]], go: 0.48, slap: T1 - 0.24, ca, up, home: { at: 0.42, dur: 0.66, back: true, steps: up ? 3 : 0 } });
}
// past you, and back: which way he's going (-1 toward the party's end) and where he turns
function whlRailPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), G = jgBeat(F, a, WHL_BT.whlRail), T = [1.12 + G[0], 1.12 + G[0] + G[1], 1.12 + G[0] + G[1] + G[2]]; const at = (i, d) => W[i].x - d * 74, y = i => sfkGy(a, W[i], -5), D = [-1, 1, -1], P = [[0.14, u.x, 0], [0.44 + G[0], u.x + 34, -10, 'out'], [T[0], at(0, -1), y(0), 'in']], fl = [[0, 1]], K = [[0.24, 'thS', 0.2], [0.46 + G[0], 'rdT', 0.24, 'out'], [0.62 + G[0], 'rdA', 0.14]], turn = [];
  for (let i = 0; i < 3; i++) {
    const t = T[i], d = D[i]; K.push([t - 0.1, 'rdB', 0.12, 'out'], [t, 'rdC', 0.07, 'in'], [t + 0.1, 'rdF', 0.09, 'out']); if (i === 2) break;
    const g = T[i + 1] - t, nx = at(i + 1, D[i + 1]), far = clamp(g * 230, 66, 190), X = d < 0 ? clamp(Math.min(at(i, d) - far, nx - 46), 26, 560) : clamp(Math.max(at(i, d) + far, nx + 46), 26, 560), m = t + g * 0.62; turn.push({ t: m, x: X, d }); P.push([t + 0.15, at(i, d) + d * 5, y(i)], [m, X, (y(i) + y(i + 1)) / 2], [T[i + 1], nx, y(i + 1), 'in']); fl.push([m + 0.02, D[i + 1] < 0 ? 1 : 0]); K.push([m, 'rdT', Math.min(0.18, g * 0.3), 'out']); if (g > 0.92) K.push([m + Math.min(0.12, g * 0.24), 'rdA', 0.1]);
  }
  const z = T[2]; P.push([z + 0.13, at(2, -1) - 5, y(2)], [z + 0.58, -130, y(2) - 6, 'lin'], [z + 0.62, -130, y(2)], [z + 0.64, 760, -8, 'snap'], [z + 1.3, u.x - 14, 0, 'out'], [z + 1.56, u.x, 0]); fl.push([z + 0.63, 1]);
  whlSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ whlS: i === 1 }, i === 2 ? WHL_HV : WHL_MD, i === 2 ? { str: 1.1 } : { str: 0.74 }))), { P, fl, turn, past: true, ride: [0.6 + G[0], z + 1.1], home: { at: 9, dur: 1 } });
}
function whlRopePlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, h] = jgBeat(F, a, WHL_BT.whlRope), T1 = 1.12 + w, T2 = T1 + h + 0.12, up = whlOnBack(F), gy = sfkGy(a, g, 1), M = Math.round(lerp(g.x, u.x - 46, 0.46)), K = [[0.22, 'rpA', 0.2]]; for (let t = 0.4, i = 0; t < T1 - 0.5; t += 0.18, i++) K.push([t, i % 2 ? 'rpA' : 'rpA2', 0.16]);
  K.push([T1 - 0.3, 'rpB', 0.16, 'out'], [T1 - 0.19, 'rpC', 0.08, 'in'], [T1, 'rpC', 0], [T1 + 0.16, 'rpH', 0.13], [T1 + 0.3, 'rpH2', 0.12, 'out'], [T2 - 0.24, 'rpS', 0.16], [T2, 'rpK', 0.09, 'in']); if (h > 0.8) K.push([T1 + 0.52, 'rpH', 0.16], [T1 + 0.68, 'rpH2', 0.12, 'out']);
  whlSet(F, a, K, [sfkB(a, T1, g, Object.assign({ whlR: true }, WHL_LT, { str: 0.5 })), sfkB(a, T2, g, Object.assign({ whlH: true }, WHL_HV, { str: 1.2 }))], { P: [[T1 + 0.1, u.x, 0], [T2 - 0.26, u.x + 16, gy * 0.4, 'out'], [T2, M + 40, gy, 'in']], fl: [[0, 1]], lo: T1 - 0.2, drag: { id: g.id, x: M, t0: T1 + 0.14, t1: T2 }, up, home: { at: 0.4, dur: 0.6, back: true, steps: up ? 3 : 0 } });
}
function whlCutPlan(F, a) {
  const u = a.actor, g = sfkOne(a), G = jgBeat(F, a, WHL_BT.whlCut), T = [1.12]; for (const q of G) T.push(T[T.length - 1] + q); const gy = sfkGy(a, g, 1), X = [86, 78, 68, 92].map(d => g.x + d), K = [[0.18, 'thS', 0.16], [0.32, 'jpA', 0.12], [0.48, 'fnR', 0.12], [T[0] - 0.24, 'fnR', 0]], P = [[0.16, u.x, 0], [0.44, u.x - 50, gy * 0.3, null, 0, 20], [T[0] - 0.16, X[0] + 8, gy, 'walk']], fl = [[0, 1]];
  T.forEach((t, i) => { const n = 'f' + (i + 1), s = i ? T[i - 1] + 0.08 : t - 0.2; if (i === 3) { K.push([t - 0.28, 'f4a', Math.min(0.14, t - 0.28 - s), 'out'], [t - 0.13, 'f4b', 0.1]); fl.push([t - 0.17, 0], [t - 0.06, 1]); } else K.push([t - 0.09, n + 'a', Math.max(0.08, Math.min(0.2, t - 0.09 - s)), 'out']); K.push([t, n + 'c', 0.07, 'in']); if (i === 3) K.push([t + 0.12, 'f4f', 0.11, 'out']); else if (n !== 'f3' && T[i + 1] - t > 0.4) K.push([t + 0.11, n + 'f', 0.1, 'out']); P.push([t - 0.09, X[i] + 12, gy, 'out'], [t, X[i], gy, 'in']); });
  whlSet(F, a, K, T.map((t, i) => sfkB(a, t, g, Object.assign({ whlB: i === 2 }, i === 3 ? WHL_HV : WHL_LT, i === 3 ? { str: 1.0 } : { str: 0.52 }))), { P, fl, off: 0.24, home: { at: 0.5, dur: 0.66, back: true, steps: 3, hop: whlOnBack(F) ? 0 : 5 } });
}
// the boom turns about the mast. An angle from where it's tied (0: out over the wheel) round toward the camera; how far round somebody is
const WHL_MAST = { x: 398, y: 213, R: 322, sq: 0.5 }, whlLag = r => 22 * Math.pow(r / 330, 2), whlTurnOf = h => { const y = (h.y - WHL_MAST.y) / WHL_MAST.sq, x = WHL_MAST.x - h.x, a = Math.atan2(y, x) * 180 / Math.PI; return (a < 0 ? a + 360 : a) + whlLag(Math.hypot(x, y)); };          // (the far end of it trails behind, so whoever's farther out gets it later)
const whlSwing = (S, s) => { const Q = S.sw; if (s <= Q[0][0]) return 0; let i = 0; while (i < Q.length - 2 && s > Q[i + 1][0]) i++; const a = Q[i], b = Q[i + 1], k = clamp((s - a[0]) / (b[0] - a[0]), 0, 1); return lerp(a[1], b[1], i === 0 ? Math.pow(k, 1.9) : i === Q.length - 2 ? 1 - Math.pow(1 - k, 1.6) : k); };
function whlBoomPlan(F, a) {
  const u = a.actor, H = F.living('hero').slice().sort((p, q) => whlTurnOf(p) - whlTurnOf(q)), G = jgBeat(F, a, WHL_BT.whlBoom), two = leanOn(F) && F.roll !== 0, T = [1.62 + G[0]]; for (let i = 1; i < H.length; i++) T.push(T[i - 1] + G[Math.min(i, 2)]); const n = T.length, end = T[n - 1], lap = end - T[0] + 1.5, pull = T[0] - 0.62, L = T.map((t, i) => [t, H[i], 0]); if (two) for (let i = 0; i < n; i++) L.push([T[i] + lap, H[i], 1]);
  const sw = [[pull, 0]]; for (const [t, h, k] of L) sw.push([t, Math.max(sw[sw.length - 1][1] + 2, whlTurnOf(h) + 360 * k)]); const last = L[L.length - 1][0]; sw.push([last + 1.15, two ? 720 : 360]); const S = { sw }, X = WHL_MAST.x + 44, Y = WHL_MAST.y + 24 - u.y, me = whlTurnOf({ x: X, y: u.y + Y }), when = d => { for (let t = pull; t < last + 1.2; t += 0.02) if (whlSwing(S, t) >= d) return t; return last + 1; };
  const K = [[0.2, 'thS', 0.18], [Math.min(0.5, pull - 0.62), 'rdA', 0.18], [pull - 0.38, 'thS', 0.16], [pull - 0.14, 'bmA', 0.22, 'out'], [pull, 'bmB', 0.08, 'in'], [pull + 0.24, 'bmB', 0]]; const D = [when(me)]; if (two) D.push(when(me + 360)); D.forEach((t, i) => { K.push([t - 0.2, 'bmD', 0.14, 'out'], [t + 0.12, 'bmD', 0]); if (t + 0.4 < last || i === D.length - 1) K.push([t + 0.36, 'reC', 0.2]); });
  whlSet(F, a, K.filter(q => q[0] <= last), L.map(([t, h, k]) => sfkB(a, t, h, Object.assign({ whlBm: true }, WHL_MD, { str: two ? (k ? 0.72 : 0.62) : 0.98 }))), Object.assign(S, { P: [[0.14, u.x, 0], [pull - 0.34, X, Y, 'walk']], fl: [[0, 1]], pull, two, duck: D, last, home: { at: Math.max(1.0, D[D.length - 1] - last + 0.4), dur: 0.6, back: true } }));
  const late = D[D.length - 1] - last; a.move = Object.assign({}, a.move, { tail: late > 0 ? [[Math.max(0.02, late - 0.2), 'bmD', 0.14, 'out'], [late + 0.12, 'bmD', 0], [late + 0.4, 'reC', 0.22], [late + 1.1, 'idle', 0.3]] : [[0.4, 'reC', 0.2], [1.3, 'idle', 0.3]], end: Math.max(1.75, late + 1.2) });
}
function whlBlowPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, WHL_BT.whlBlow), T = 2.15 + w, up = T - 1.0, gy = sfkGy(a, g, 1), top = 92, back = whlOnBack(F);
  const K = [[0.24, 'wtA', 0.2], [0.62, 'thS', 0.2], [up - 0.3, back ? 'fnR' : 'rdA', 0.2], [up + 0.12, back ? 'jpA' : 'rdT', 0.16], [T - 0.46, back ? 'jpA' : 'rdT', 0], [T - 0.22, 'blA', 0.16, 'out'], [T - 0.08, 'blB', 0.12, 'out'], [T, 'blC', 0.08, 'in']];
  whlSet(F, a, K, [sfkB(a, T, g, Object.assign({ whlUp: true }, WHL_HV, { str: 1.62, wt: 15 }))], { P: [[up - 0.62, u.x + 8, 0], [up - 0.04, g.x + 134, gy, 'in'], [up + 0.3, g.x + 88, gy - 8, null, 46], [T - 0.34, g.x + 72, gy, null, top + 32], [T - 0.1, g.x + 84, gy, 'out', top + 40], [T, g.x + 66, gy, 'in', top - 14], [T + 0.05, g.x + 65, gy, null, top - 24], [T + 0.24, g.x + 62, gy, 'in', 0], [T + 0.8, g.x + 64, gy], [T + 1.42, u.x, 0]], fl: [[0, 1]], blow: { id: g.id, x: g.x, y: g.y, t0: up, t1: T - 0.3, t2: T + 0.5, h: top }, past: true, home: { at: 9, dur: 1 } });
}
function whlWatchPlan(F, a) {
  const u = a.actor; a.sf = { P: [[0.2, u.x, 0], [1.2, u.x + 16, -4], [3.2, u.x, 0]], fl: [[0, 1]], eye: [0.5, 2.9], home: { at: 9, dur: 1 } }; jgLead(a, (a.sf.K = [[0.3, 'wtA', 0.3], [1.0, 'wtA', 0], [1.34, 'wtB', 0.3], [1.74, 'wtB', 0], [2.02, 'wtH', 0.24], [2.34, 'wtH', 0], [2.62, 'wtC', 0.16, 'out'], [3.0, 'wtC', 0], [3.3, 'idle', 0.3]])); se5Due(F, a.t0 + 2.4, () => { if (!u.down) { u.whlSore = 1; fightEmit(F, 'whlSore', { unit: u }); } });
}
// ---- everybody who's on the line, at once
const whlCaught = F => F.living('hero').filter(h => h.whlOn && !h.off);
function whlSlackPlan(F, a) {
  const u = a.actor, L = whlCaught(F), H = L.length ? L : [a.target], w = jgBeat(F, a, WHL_BT.whlSlack), T = 1.15 + w; F.whlSl = H.map(h => h.id);
  whlSet(F, a, [[0.24, 'slA', 0.2], [T - 0.44, 'slA', 0.1], [T - 0.1, 'slB', 0.3, 'in'], [T, 'slB', 0]], H.map(h => sfkB(a, T, h, Object.assign({ crash: true, whlS2: true }, WHL_MD, { str: 0.72, big: true }))), { P: [[0.2, u.x, 0], [T - 0.1, u.x + 5, 0], [T, u.x + 26, 0, 'in']], fl: [[0, 1]], T, ids: H.map(h => h.id), home: { at: 0.4, dur: 0.5, back: true } });
}
// ---- half: it comes up under the boat
function whlMinePlan(F, a) {
  const u = a.actor; a.sf = { P: [[0.7, u.x + 10, 0, 'out'], [1.02, u.x + 4, 0], [1.6, u.x + 16, 0], [2.95, u.x + 16, 0], [3.3, u.x - 26, -2, null, 0, 34], [3.62, u.x - 26, 0], [3.98, u.x, 0, 'walk']], fl: [[0, 1]], up: [0.92, 3.1], swap: 2.18, off: 3.0, shout: 4.2, home: { at: 9, dur: 1 } };
  jgLead(a, (a.sf.K = [[0.26, 'thS', 0.2], [0.56, 'thA', 0.2], [0.84, 'thB', 0.18, 'out'], [1.0, 'hurt', 0.12, 'in'], [1.34, 'daze', 0.2], [2.7, 'daze', 0], [2.96, 'thS', 0.2], [3.08, 'jpA', 0.1], [3.3, 'ldA', 0.08, 'in'], [3.48, 'ldA', 0], [3.66, 'run', 0.12], [3.96, 'run', 0], [4.12, 'mineB', 0.14, 'out'], [4.3, 'mineB', 0], [4.42, 'mine', 0.08, 'in'], [5.5, 'mine', 0], [5.9, 'idle', 0.34]]));
  se5Due(F, a.t0 + 2.2, () => { if (!u.down) whlRise(F, u); });
}
// from now on they're standing on it
function whlRise(F, u) { F.whlUp = true; u.whlUp = true; if (!F.ln || !F.ln.on) return; if (F.whlWheel == null) F.whlWheel = F.ln.wheel; F.ln.wheel = false; F.ln.hold = 0; F.ln.left = lnRound(F); F.rollNext = -1; lnSet(F, 1, 'whale', u); }
function whlDive(F, u) { if (!F.whlUp) return; F.whlUp = false; u.whlUp = false; if (!F.ln || !F.ln.on) return; F.ln.wheel = !!F.whlWheel; F.whlWheel = null; F.ln.left = lnRound(F); F.rollNext = F.ln.rng() < 0.5 ? 1 : -1; lnSet(F, 0, 'whale', u); }
// the old ones he can reach: six of them, three at a time, in turn
const WHL_OLD = [[512, 222], [428, 216], [346, 219], [470, 214], [388, 221], [304, 216]];
function whlOldPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), G = jgBeat(F, a, WHL_BT.whlOld), T = [1.42 + G[0], 1.42 + G[0] + G[1], 1.42 + G[0] + G[1] + G[2]]; const k = (F.whlPk = ((F.whlPk || 0) + 1) % 2) ? 0 : 3, Q = [0, 1, 2].map(i => WHL_OLD[k + i]), P = [[0.2, u.x, 0], [0.34, u.x + 6, -4]], K = [[0.18, 'wtB', 0.16], [0.36, 'runE', 0.14]], X = i => Q[i][0] + 24, Y = i => Q[i][1] - u.y;
  T.forEach((t, i) => { const g = t - (i ? T[i - 1] : 0), pu = t - Math.min(0.52, i ? g - 0.06 : 0.52), go = t - 0.25; if (i || pu > 0.6) K.push([pu - 0.1, 'runE', 0.08]); const q = go - 0.02 - pu > 0.24; K.push([pu, 'opA', 0.09, 'in']); if (q) K.push([Math.min(go - 0.14, pu + 0.16), 'opB', 0.1, 'out']); K.push([go - 0.02, 'otB', q ? 0.12 : 0.15, 'out'], [go + 0.05, 'otC', 0.06, 'in']); P.push([pu, X(i), Y(i), 'walk'], [go, X(i) - 16, Y(i) + 3, 'walk']); });
  whlSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ whlH: true, whlO: i }, i === 2 ? WHL_HV : WHL_MD, { str: i === 2 ? 0.98 : 0.7 }))), { P, fl: [[0, 1]], T, Q, old: k, go: T.map(t => t - 0.25), pu: T.map((t, i) => t - Math.min(0.52, i ? t - T[i - 1] - 0.06 : 0.52)), plant: [0.3, 1.2], home: { at: 0.36, dur: 0.86, steps: 5 } });
}
function whlSlidePlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, WHL_BT.whlSlide), T = 1.95 + w, gy = sfkGy(a, g, 1), sit = T - 0.86 - w * 0.4, X = 566, Y = 214 - u.y;
  whlSet(F, a, [[0.18, 'wtC', 0.16], [0.36, 'run', 0.14], [sit - 0.24, 'run', 0], [sit - 0.08, 'jpA', 0.12], [sit + 0.06, 'sdA', 0.1, 'in'], [T - 0.12, 'sdA', 0], [T, 'sdC', 0.09, 'in']], [sfkB(a, T, g, Object.assign({}, WHL_HV, { str: 1.5, wt: 15 }))], { P: [[0.2, u.x, 0], [sit - 0.2, X, Y, 'walk'], [sit + 0.06, X - 12, Y + 1, null, 0, 26], [T, g.x + 50, gy, 'in'], [T + 0.42, g.x - 34, gy + 8, 'out'], [T + 0.62, g.x - 36, gy + 8], [T + 1.5, u.x, 0, 'walk']], fl: [[0, 1], [T + 0.56, 0], [T + 1.46, 1]], sit: sit + 0.06, past: true, home: { at: 9, dur: 1 } });
}
// ---------------------------------------------------------------- THE BIG ONE. Where it goes: up out of the sea at the right, past the whole side of the boat with him on it, and in again at the left. It's always on the other side of
// the rail (whaler-fx.js), so the boat's between it and them, until its tail comes over. u: how far along
const WHL_BIG = { L: 880, z: 0.82, C: [306, 366, 352, 196] }, WHL_TRK = (() => { const [cx, cy, rx, ry] = WHL_BIG.C, Q = []; let l = 0, was = null; for (let i = 0; i <= 180; i++) { const a = i * Math.PI / 180, p = { x: cx + rx * Math.cos(a), y: cy - ry * Math.sin(a) }; if (was) l += Math.hypot(p.x - was.x, p.y - was.y); Q.push([l, p.x, p.y]); was = p; } return Q; })(), WHL_TRL = WHL_TRK[180][0];
function whlTrk(u) { const Q = WHL_TRK; if (u <= 0) return { x: Q[0][1], y: Q[0][2] - u }; if (u >= WHL_TRL) return { x: Q[180][1], y: Q[180][2] + u - WHL_TRL }; let i = 0; while (u > Q[i + 1][0]) i++; const k = (u - Q[i][0]) / (Q[i + 1][0] - Q[i][0]); return { x: lerp(Q[i][1], Q[i + 1][1], k), y: lerp(Q[i][2], Q[i + 1][2], k) }; }
// how far its nose has got, s seconds into the move (b: when it broke the water). It's slower over the top
const WHL_NS = [[-0.3, -60], [0, -40], [0.35, 215], [0.8, 432], [1.1, 545], [2.75, 1000], [3.48, 1310], [4.3, 2150]];
function whlNose(b, s) { const d = s - b, Q = WHL_NS, n = Q.length - 1; if (d <= Q[0][0]) return Q[0][1]; if (d >= Q[n][0]) return Q[n][1] + (d - Q[n][0]) * 1100; let i = 0; while (d > Q[i + 1][0]) i++; const m = j => (j <= 0 || j >= n ? 0 : (Q[j + 1][1] - Q[j - 1][1]) / (Q[j + 1][0] - Q[j - 1][0])), h = Q[i + 1][0] - Q[i][0], k = (d - Q[i][0]) / h, k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * Q[i][1] + (k3 - 2 * k2 + k) * h * m(i) + (3 * k2 - 2 * k3) * Q[i + 1][1] + (k3 - k2) * h * (i === n - 1 ? 1100 : m(i + 1)); }
// where he is on it: a place on its back (0 its nose), and there on the stage: x, y of his feet, a which way that slopes
function whlSpine(b, s, k) { const n = whlNose(b, s), v = n - k * WHL_BIG.L * WHL_BIG.z, p = whlTrk(v), q = whlTrk(v - 6), r = whlTrk(v + 6), a = Math.atan2(q.y - r.y, q.x - r.x), h = WHL_TOP(k) * WHL_BIG.z - 3; return { x: p.x + Math.sin(a) * h, y: p.y - Math.cos(a) * h, a }; }
const WHL_TOP = k => { const Q = [[0, 3], [0.05, 46], [0.13, 66], [0.26, 80], [0.4, 84], [0.55, 74], [0.7, 54], [0.84, 32], [1, 14]]; let i = 0; while (i < Q.length - 2 && k > Q[i + 1][0]) i++; return lerp(Q[i][1], Q[i + 1][1], clamp((k - Q[i][0]) / (Q[i + 1][0] - Q[i][0]), 0, 1)); };
// he stays about where he is, up at the top, and it goes by underneath him: which part of it he's on
const whlRun = (b, s) => { const n = whlNose(b, s), at = lerp(262, 330, smooth(clamp((s - b - 0.8) / 1.8, 0, 1))); return clamp((n - at) / (WHL_BIG.L * WHL_BIG.z), 0.1, 0.94); };
// and it comes back: up out of the sea at the left, right over the deck behind everybody, and down over the other side. It's worked out the wrong way round (x is 640 less it), since it's drawn facing left
const WHL_OV = { z: 0.72, P: [[800, 390], [752, 262], [650, 194], [490, 174], [320, 168], [160, 172], [20, 196], [-90, 262], [-140, 400]], N: [[-0.2, -60], [0, 0], [0.3, 230], [0.7, 520], [1.0, 716], [1.4, 960], [2.0, 1330], [2.7, 1900]] }, WHL_OVT = (() => { const L = WHL_OV.P, g = (a, b, c, d, k) => 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k * k * k), Q = []; let l = 0, was = null; for (let i = 0; i < L.length - 1; i++) for (let j = 0; j < 20; j++) { const a = L[Math.max(0, i - 1)], b = L[i], e = L[i + 1], d = L[Math.min(L.length - 1, i + 2)], p = [0, 1].map(m => g(a[m], b[m], e[m], d[m], j / 20)); if (was) l += Math.hypot(p[0] - was[0], p[1] - was[1]); Q.push([l, p[0], p[1]]); was = p; } return Q; })();
function whlOvAt(u) { const Q = WHL_OVT, n = Q.length - 1; if (u <= 0) return { x: Q[0][1], y: Q[0][2] - u }; if (u >= Q[n][0]) return { x: Q[n][1] - (u - Q[n][0]) * 0.3, y: Q[n][2] + (u - Q[n][0]) }; let a = 0, b = n; while (b - a > 1) { const m = a + b >> 1; if (Q[m][0] <= u) a = m; else b = m; } const k = (u - Q[a][0]) / (Q[b][0] - Q[a][0]); return { x: lerp(Q[a][1], Q[b][1], k), y: lerp(Q[a][2], Q[b][2], k) }; }
const whlOvN = d => { const Q = WHL_OV.N; if (d <= Q[0][0]) return Q[0][1]; let i = 0; while (i < Q.length - 2 && d > Q[i + 1][0]) i++; return Q[i][1] + (Q[i + 1][1] - Q[i][1]) * (d - Q[i][0]) / (Q[i + 1][0] - Q[i][0]); }, whlOvK = d => lerp(0.15, 0.44, clamp((d - 0.4) / 1.4, 0, 1));
// him on it, on the stage. a: which way it slopes there
function whlOvHim(d) { const k = whlOvK(d), L = WHL_BIG.L * WHL_OV.z, v = whlOvN(d) - k * L, p = whlOvAt(v), q = whlOvAt(v - 7), r = whlOvAt(v + 7), a = Math.atan2(q.y - r.y, q.x - r.x), h = WHL_TOP(k) * WHL_OV.z - 3; return { x: 640 - (p.x + Math.sin(a) * h), y: p.y - Math.cos(a) * h, a: -a }; }
function whlBigPlan(F, a) {
  const u = a.actor, up = whlOnBack(F), W = jgWho(F, a, 7), G = jgBeat(F, a, WHL_BT.whlBig), d = up ? 0.5 : 0, T = [2.0 + d]; T.push(T[0] + G[0]); const lk = T[1] + 0.34, off = lk + 0.98, b = off + 0.62, t0 = b + 1.34; T.push(t0, t0 + G[1], t0 + G[1] + G[2], t0 + G[1] + G[2] + G[3]); const gone = T[5] + 0.3; T.push(T[5] + 1.12); const b2 = T[6] + G[4], T7 = b2 + 1.18, on2 = b2 + 0.4, up2 = b2 + 1.72, last = b2 + 3.15; T.push(T7, last);
  const H = F.living('hero'), R = sfkRow(F), rail = 200 - u.y, P = [[0.2, u.x, 0], [lk + 0.6, u.x, 0], [off - 0.02, u.x + 4, 0], [off + 0.22, u.x + 40, rail * 0.6, null, 34], [off + 0.46, u.x + 58, rail, 'in', -96], [b + 0.56, u.x + 58, rail, 'lin', -96]], X = R.cx + 104;
  for (let s = b + 0.6; s <= gone + 0.001; s += 0.06) { const q = whlSpine(b, s, whlRun(b, s)); P.push([s, q.x, 215 - u.y, 'lin', 215 - q.y]); } const e = P[P.length - 1]; P.push([gone + 0.34, e[1] + 10, e[2], 'out', e[4] + 170]); for (let s = on2; s <= up2 + 0.001; s += 0.06) { const q = whlOvHim(s - b2); P.push([s, q.x, 215 - u.y, s === on2 ? 'snap' : 'lin', 215 - q.y]); }
  // then the sea, with him on the front of it. He goes right through the row, turns it round, and rides what's running back off the deck
  P.push([last - 0.98, 640, -24, 'snap', 300], [last - 0.5, 556, -8, null, 206], [last, X, R.cy - u.y + 3, 'in', 0], [last + 0.34, R.x0 - 26, R.cy - u.y + 26, 'lin'], [last + 0.7, R.x0 - 62, R.cy - u.y + 40, 'out'], [last + 0.96, R.x0 - 50, R.cy - u.y + 44], [last + 1.7, R.cx + 60, 44, 'lin'], [last + 2.3, u.x, 0, 'out']);
  const K = [[0.24, up ? 'mineB' : 'shout', 0.2], [0.8, up ? 'mineB' : 'shout', 0], [1.02 + d, 'wtA', 0.22], [T[1] + 0.02, 'wtA', 0], [lk, 'ulL', 0.24], [lk + 0.3, 'ulL', 0], [lk + 0.46, 'ulK', 0.16], [lk + 0.68, 'ulK', 0], [lk + 0.86, 'ulU', 0.16], [off - 0.02, 'ulU', 0], [off + 0.14, 'ulB', 0.14], [b + 0.6, 'urA', 0]], O = T.slice(2, 6);
  O.forEach((t, i) => { const go = t - 0.26, pu = go - 0.24; K.push([pu, 'opA', 0.09, 'in'], [go - 0.04, 'urA', 0.12, 'out'], [go + 0.04, 'urC', 0.07, 'in'], [go + 0.12, 'urC', 0]); }); K.push([gone, 'opA', 0.1], [gone + 0.16, 'jpA', 0.12], [on2, 'ldA', 0], [on2 + 0.3, 'opA', 0.2], [T7 - 0.4, 'opA', 0], [T7 - 0.28, 'urA', 0.12, 'out'], [T7 - 0.2, 'urC', 0.07, 'in'], [T7 + 0.12, 'urC', 0], [T7 + 0.3, 'shout', 0.18], [up2 - 0.14, 'shout', 0], [up2 + 0.04, 'jpA', 0.14], [last - 1.0, 'blA', 0], [last - 0.3, 'blB', 0.4], [last - 0.12, 'blB', 0], [last, 'blC', 0.1, 'in']);
  const wt = i => (i < 2 ? { wt: 6, str: 0.5, whlLg: true } : i < 6 ? { wt: 7, str: 0.52, whlO: i - 2 } : 0), L = W.slice(0, 6).map((h, i) => sfkB(a, T[i], h, wt(i))); for (const h of H) L.push(sfkB(a, T[6], h, { crash: true, wt: 11, str: H.length > 1 ? 0.46 : 0.92, big: true, whlTl: true })); L.push(sfkB(a, T7, W[6], { wt: 8, str: 0.56, whlO: 4 })); for (const h of H) L.push(sfkB(a, last, h, { crash: true, wt: 16, str: 1.42, big: true, whlAll: true }));
  whlSet(F, a, K, L, { P, fl: [[0, 1], [b + 0.58, 0], [gone + 0.36, 1], [last + 0.82, 0], [last + 2.3, 1]], T, d, up, lk, off, b, gone, last, b2, T7, on2, up2, W, tl: T[6], x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy, o: O.map((t, i) => { const go = t - 0.26, q = whlSpine(b, go, whlRun(b, go)); return { go, pu: go - 0.24, k: whlRun(b, go - 0.24), x: q.x, y: q.y, bi: 2 + i }; }).concat((() => { const go = T7 - 0.26, q = whlOvHim(go - b2); return { go, pu: go - 0.24, x: q.x, y: q.y, bi: 6 + H.length }; })()), hid: [off + 0.46, b + 0.58], hid2: [gone + 0.36, on2], hid3: [up2 + 0.12, last - 1.0],
    // (what the sea does to them: over, along the deck with it, and back again with what's left of it)
    carry: (h, s, w, A) => { const b = A.blows.find(e => e.tgt === h && e.def.whlAll), i = Math.max(0, H.indexOf(h)), z = s - last - 0.03 * i; if (!b || z <= 0 || z > 1.9 || rfeOut(b)) return null; const cl = b.grade === 'clean', g = clamp(z / 0.5, 0, 1), k = 1 - smooth(clamp((z - 0.72) / 1.0, 0, 1)); return { dx: -(cl ? 20 : 74 + 9 * i) * (1 - Math.pow(1 - g, 2.4)) * k, up: cl ? 0 : 46 * Math.max(0, Math.sin(Math.PI * clamp(z / 0.62, 0, 1))) + 3 * Math.abs(Math.sin(z * 7 + i)) * (z > 0.62 ? k : 0) }; },
    past: true, home: { at: 9, dur: 1 } });
  se5Due(F, a.t0 + (up ? 0.86 : 0.3), () => { whlDive(F, u); for (const h of F.living('hero')) h.whlOn = 0; });
}
const WHL_ONE = [{ at: 1.2, input: 'guard', wt: 10, str: 1, big: true, keys: [] }], whlBare = n => Array.from({ length: n }, (_, i) => Object.assign({}, WHL_ONE[0], { at: 1 + i * 0.5 }));
Object.assign(MOVES, {
  whlMorning: { name: 'Morning Throw', who: 'whaler', ranged: true, delay: 1.05, camTall: 150, prep: whlMorningPlan, lead: [], blows: WHL_ONE, tail: [[0.14, 'thD', 0.13, 'out'], [0.34, 'thD', 0], [0.58, 'reA', 0.2], [0.76, 'reB', 0.14, 'out'], [0.92, 'reA', 0.12], [1.08, 'reB', 0.14, 'out'], [1.24, 'reC', 0.12], [1.36, 'thS', 0.1], [1.7, 'idle', 0.26]], end: 1.75 },
  whlBack: { name: 'Give It Back', who: 'whaler', ranged: true, delay: 1.15, camTall: 130, prep: whlBackPlan, lead: [], blows: whlBare(2), tail: [[0.14, 'gbC', 0], [0.34, 'rdF', 0.2], [0.6, 'thS', 0.2], [1.2, 'idle', 0.3]], end: 1.3 },
  whlRail: { name: 'Door to Door', who: 'whaler', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, camTall: 130, prep: whlRailPlan, lead: [], blows: whlBare(3), tail: [[0.12, 'rdF', 0.1, 'out'], [0.6, 'rdF', 0], [0.64, 'rdA', 0], [1.14, 'rdT', 0.18, 'out'], [1.4, 'idle', 0.24]], end: 1.65 },
  whlRope: { name: 'Short Rope', who: 'whaler', ranged: true, delay: 1.15, camTall: 150, prep: whlRopePlan, lead: [], blows: whlBare(2), tail: [[0.16, 'rpK', 0], [0.4, 'rpS', 0.2], [0.62, 'rpH', 0.2], [1.1, 'rpA', 0.2], [1.36, 'idle', 0.24]], end: 1.4 },
  whlCut: { name: 'Flensing', who: 'whaler', ranged: true, delay: 1.1, camTall: 130, prep: whlCutPlan, lead: [], blows: whlBare(4), tail: [[0.13, 'f4f', 0.12, 'out'], [0.34, 'f4f', 0], [0.56, 'guard', 0.2], [1.16, 'fnR', 0.1], [1.4, 'idle', 0.24]], end: 1.45 },
  whlBoom: { name: 'Mind the Boom', who: 'whaler', ranged: true, spread: 'row', mix: true, delay: 1.3, camTall: 130, prep: whlBoomPlan, lead: [], blows: whlBare(3), tail: [[1.3, 'idle', 0.3]], end: 1.75 },
  whlBlow: { name: 'There She Blows', who: 'whaler', el: 'water', ranged: true, delay: 1.2, camTall: 236, prep: whlBlowPlan, lead: [], blows: WHL_ONE, tail: [[0.22, 'blD', 0.16, 'in'], [0.3, 'ldA', 0.06, 'out'], [0.62, 'blD', 0.16], [0.9, 'rdA', 0.18], [1.36, 'rdT', 0.18, 'out'], [1.6, 'idle', 0.2]], end: 1.65 },
  whlWatch: { name: 'Watching', who: 'whaler', ranged: true, bare: true, delay: 0.7, prep: whlWatchPlan, lead: [], blows: [], tail: [], end: 3.4 },
  whlSlack: { name: 'The Slack', who: 'whaler', ranged: true, spread: 'row', mix: true, delay: 0.4, prep: whlSlackPlan, lead: [], blows: WHL_ONE, tail: [[0.16, 'slB', 0], [0.4, 'slA', 0.2], [0.8, 'idle', 0.3]], end: 1.1 },
  whlMine: { name: "THAT'S MY WHALE", who: 'whaler', ranged: true, bare: true, hint: "It comes up under the boat", delay: 0.6, prep: whlMinePlan, lead: [], blows: [], tail: [], end: 6.1 },
  whlOld: { name: 'Old Ones', who: 'whaler', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, camTall: 170, prep: whlOldPlan, lead: [], blows: whlBare(3), tail: [[0.2, 'otC', 0], [0.4, 'runE', 0.16], [1.18, 'runE', 0], [1.36, 'reC', 0.12], [1.6, 'idle', 0.22]], end: 1.65 },
  whlSlide: { name: 'Slide', who: 'whaler', ranged: true, delay: 1.15, camTall: 150, prep: whlSlidePlan, lead: [], blows: WHL_ONE, tail: [[0.1, 'sdC', 0], [0.36, 'sdA', 0.2], [0.58, 'sdE', 0.16], [0.76, 'run', 0.14], [1.46, 'run', 0], [1.7, 'idle', 0.22]], end: 1.75 },
  whlBig: { name: 'THE BIG ONE', who: 'whaler', ult: true, carryAll: true, ranged: true, spread: 'row', mix: true, wild: true, delay: 1.3, camTall: 236, prep: whlBigPlan, lead: [], blows: whlBare(9), tail: [[0.14, 'blD', 0.12, 'out'], [0.66, 'blD', 0], [0.94, 'thS', 0.26], [2.2, 'thS', 0], [2.6, 'idle', 0.32]], end: 2.7 },
});
function whlAi(F, u) {
  const m = u.mem, k = u.hp / u.hpMax, row = F.living('hero').length > 1, up = whlOnBack(F); if (u.whlSore === 2) u.whlSore = 0;
  const phase = KITS.whaler.phaseMove(F, u);
  if (phase) { u.whlHalf = true; return sfkSay(u, phase); }
  if (k <= WHL_LAST && !m.whlBig) { m.whlBig = true; return sfkSay(u, 'whlBig'); }
  if (!m.n) return sfkSay(u, 'whlMorning'); if (up && !m.whlUp1) { m.whlUp1 = 1; return sfkSay(u, 'whlOld'); } if (m.n > 4 && !up && !u.whlSore && sfkAgo(u, 'whlWatch') > 6 && m.last !== 'whlWatch' && F.rng() < 0.4) return sfkSay(u, 'whlWatch');
  if (!up && m.last === 'whlMorning' && sfkAgo(u, 'whlBack') > 3 && F.rng() < 0.7) return sfkSay(u, 'whlBack');
  return sfkPick(F, u, up ? [['whlOld', 1.3], ['whlSlide', 1.2], ['whlCut', 1], ['whlRope', 1], ['whlBlow', sfkAgo(u, 'whlBlow') > 2 ? 1.1 : 0], ['whlMorning', 0.8]] : [['whlMorning', 1], ['whlRail', row ? 1.3 : 0.9], ['whlRope', 1.1], ['whlCut', 1.1], ['whlBoom', row && sfkAgo(u, 'whlBoom') > 2 ? 1.2 : 0], ['whlBlow', sfkAgo(u, 'whlBlow') > 2 ? 1.1 : 0]]);
}
KITS.whaler = { name: 'The Whaler', art: 'whaler', boss: true, hp: 42000, stats: { str: 112, mag: 60, def: 32, res: 28, spd: 38, eva: 0 }, stagger: 96, weak: ['storm'], resist: ['water'], immune: ['sleep', 'frozen', 'confused', 'doom'], pickY: 52, pulNo: true, sfkNo: true,
  phaseMove: (F, u) => !u.whlHalf && u.hp / u.hpMax <= WHL_HALF ? 'whlMine' : null,
  moves: ['whlMorning', 'whlBack', 'whlRail', 'whlRope', 'whlCut', 'whlBoom', 'whlBlow', 'whlWatch', 'whlSlack', 'whlMine', 'whlOld', 'whlSlide', 'whlBig'], ai: whlAi };

// ---------------------------------------------------------------- the rule
if (typeof LN_KINDS !== 'undefined') LN_KINDS.add('whaler');
{
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = whlIs(u) && b.def && !b.whlSeen && b.grade, h = b.tgt || a.target; if (his) b.whlSeen = true; const r = fr0.apply(this, arguments); if (!his || !h) return r; const clean = se5Clean(b), out = b.key === 'dodge' && b.grade !== 'miss';
    if (b.def.whlH && !u.down) {
      if (clean) { b.whlK = true; fightEmit(F, 'whlStuck', { unit: h, by: u, at: b.L }); if (leanOn(F)) { F.whlPull = true; if (F.rollNext < 1) F.rollNext = 1; } }
      else if (!out && !h.down) { const was = !!h.whlOn; h.whlOn = F.t + 1e-6; b.whlC = true; if (!was) fightEmit(F, 'whlHook', { unit: h, by: u, at: b.L }); }
    }
    if (b.def.whlS2) { h.whlOn = 0; if (!clean && !h.down) { h.next = Math.max(h.next, ...F.units.filter(q => !q.down && !q.passive && q !== h).map(q => q.next)) + 0.001; fightEmit(F, 'whlLast', { unit: h, by: u, at: b.L }); } else if (clean) fightEmit(F, 'whlFree', { unit: h, by: u, at: b.L }); }
    return r;
  };
  const fe0 = fightEndAction; fightEndAction = function (F) { const a = F.act, r0 = a && whlIs(a.actor); if (r0 && a.id === 'whlSlack') { a.free = true; a.hasted = true; } if (r0 && a.whlSore) a.actor.whlSore = 0; return fe0.apply(this, arguments); };
  // the end of the round: the whale takes up the slack before the deck goes over. (Broken or stunned, he's let go of the line)
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    const L = F.ln, u = !F.over && !F.script && F.units.find(q => whlIs(q) && !q.down), H = u ? whlCaught(F) : []; if (!u) { if (F.whlUp || F.living('hero').some(h => h.whlOn)) for (const h of F.units.concat(F.bench || [])) h.whlOn = 0; return nt0.apply(this, arguments); }
    for (const h of F.bench || []) h.whlOn = 0; if (H.length && (u.broken || u.skip || (typeof fxHelpless === 'function' && fxHelpless(u)))) { for (const h of H) { h.whlOn = 0; fightEmit(F, 'whlFree', { unit: h, by: u, at: F.t, let: true }); } return nt0.apply(this, arguments); }
    if (L && L.on && L.left <= 0 && H.length) { fightStart(F, u, 'whlSlack', H[0]); if (F.act) { F.act.free = true; F.act.hasted = true; } return; } return nt0.apply(this, arguments);
  };
  // up there the lean is the whale's breathing: your way, their way, your way. (A harpoon left sticking in it, and it's your way whatever it was going to be)
  if (typeof lnDraw === 'function') { const ld0 = lnDraw; lnDraw = function (F) { if (!F.whlUp) return ld0.apply(this, arguments); F.whlPull = false; return F.rollNext > 0 ? -1 : 1; }; }
  const mf0 = makeFight; makeFight = function (def) {
    const F = mf0.apply(this, arguments), u = F.units.find(whlIs); if (!u) return F; if (def.whlHp) u.hp = Math.round(u.hpMax * def.whlHp); if (def.whlUp) { u.whlHalf = true; u.mem.whlUp1 = 0; whlRise(F, u); F.events = F.events.filter(e => e.type !== 'lnRoll'); } return F;
  };
}
// (to try him: tools/film.html?fight=whaler, whalerAct with three of you, whalerHalf just over half, whalerBack up on it, whalerLow just over the last of it, whalerOne the same alone)
se5Late(() => {
  sfkFights('whaler', 'The Whaler', { x: 456 }); const f = (n, from, o) => { if (FIGHTS[from]) FIGHTS[n] = Object.assign({}, FIGHTS[from], { field: 'opensea', lean: true }, o); }; f('whaler', 'whaler'); f('whalerAct', 'whalerAct');
  f('whalerHalf', 'whalerAct', { whlHp: 0.51 }); f('whalerBack', 'whalerAct', { whlHp: 0.48, whlUp: true, field: 'whaleback' }); f('whalerBack1', 'whaler', { whlHp: 0.48, whlUp: true, field: 'whaleback' }); f('whalerLow', 'whalerAct', { whlHp: 0.16, whlUp: true, field: 'whaleback' }); f('whalerOne', 'whaler', { whlHp: 0.16, whlUp: true, field: 'whaleback' });
  SFK_STAT.push((F, u, add) => { if (whlIs(u) && u.whlSore) add('whlSore'); if (u.side === 'hero' && u.whlOn) add('whlOn'); });
  sfkGloss([{ id: 'whlOn', name: 'On the Line', icon: 'whlOn', short: 'At the end of the round the whale pulls the line.', full: 'At the end of the round the whale takes up the slack and pulls everyone on the line off their feet. Blocking that CLEAN only breaks the line. Otherwise the fighter goes to the back of the turn order. Filling the Whaler\'s stagger bar makes him drop the line.' },
    { id: 'whlSore', name: 'Hat Down', icon: 'whlSore', short: 'His next move hits a third harder.', full: "The whale was looking at somebody else and he saw it. His next move hits a third harder." }]);
});

// THE BIG ONE gathers: he knocks for it with the end of the harpoon, three times, and it answers three times, each one a good deal nearer than the last
const WHL_KN = [-2.5, -1.62, -0.78];
GATHER.whlBig = { B: 2.9, tint: '#04101c', dark: 0.36, K: [[-2.72, 'knA', 0.2, 'out'], [WHL_KN[0], 'knB', 0.09, 'in'], [-2.12, 'knL', 0.26], [-1.92, 'knL', 0], [-1.72, 'knA', 0.18, 'out'], [WHL_KN[1], 'knB', 0.08, 'in'], [-1.3, 'knL', 0.24], [-0.96, 'knC', 0.24, 'out'], [-0.88, 'knC', 0], [WHL_KN[2], 'knD', 0.08, 'in'], [-0.6, 'knD', 0], [-0.24, 'wtB', 0.3]], P: [] };
