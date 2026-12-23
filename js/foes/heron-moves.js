'use strict';
// THE HERON (elite, area 4 act 1, plan 75): its moves, its rule, its mind (data and engine only). Drawn in heron.js, effects in heron-fx.js. Names start with hrn.
//
// Taller than any of you, up to one ankle in a sheet of still water. It isn't resting.
//
// ITS RULE: PATIENCE. It strikes once, faster than anything else out here, after a wait that's never the same. Just before, its neck folds down: that is always HRN_TELL
// seconds, and nothing else it does looks like it.
//  - press too soon, while it's still waiting, and you scare it: it jumps and strikes at once;
//  - block it clean three times in a row and it's had enough: up it goes, and comes down back where it was with its wings out and every feather up. Until its next turn
//    it takes half as much again.
//
//   hrnStill   Still          three long steps, and it waits. One strike.
//   hrnStill2  Still, Still   the same, then a second wait, for somebody else
//   hrnStep    Step           walks through the middle of you, lifting its feet, and strikes back over its own shoulder at one it has gone past. Then on the way home
//   hrnShade   Wing Shade     stands behind somebody and puts its wings round them like a tent. It's dark in there
//   hrnTake    Take Off       three wingbeats, each a wave at somebody, and then down out of the sky, bill first
//   hrnLow     Low Water      (once, under 30%) the whole floor goes to still water. The heron goes down into its own reflection, and a feather falls

const HRN_TELL = 0.36, HRN_OFF = 84, HRN_RUF = 1.5, HRN_LOW = 0.3, HRN_SCARE = 0.5;
const hrnIs = u => !!u && u.kind === 'heron';
const HRN_W = { wt: 9, str: 1.35, big: true };
const HRN_BT = { hrnStill: [1.0, 1.75, 2.5], hrnStill2: [[0.85, 1.5], [1.6, 0.8], [1.1, 1.2], [0.7, 2.1]], hrnShade: [0.75, 1.3, 1.95], hrnLow: [[0.6, 0.85, 0.6, 1.1, 0.65, 1.2], [0.85, 0.6, 1.05, 0.6, 0.8, 1.15], [0.6, 1.15, 0.6, 0.75, 0.65, 1.3]] };
// three steps to where it'll stand. from: the time it sets off
const hrnWalk = (P, t0, t1, x0, g0, x1, g1, n = 3) => { for (let i = 1; i <= n; i++) P.push([lerp(t0, t1, i / n), lerp(x0, x1, i / n), lerp(g0, g1, i / n), 'step']); };
// the strike at T: it goes on sinking all through the wait (s0 to s1), the neck folds, shakes, and is gone
const hrnHit = (K, s0, T, n = 'st') => K.push([s0, n + 'A', 0.24], [T - HRN_TELL, n + 'B', Math.max(0.1, T - HRN_TELL - s0), 'lin'], [T - HRN_TELL + 0.19, n + 'C', 0.17, 'out'], [T - 0.06, n + 'D', 0.09, 'lin'], [T, n + 'E', 0.055, 'in'], [T + 0.09, n + 'F', 0.09, 'out']);
const hrnBlow = (a, T, g, wait, x) => sfkB(a, T, g, Object.assign({ hrnW: wait }, HRN_W, x));

function hrnStillPlan(F, a) {
  const u = a.actor, g = sfkOne(a), W = jgBeat(F, a, HRN_BT.hrnStill), T = 1.35 + W, gy = sfkGy(a, g), K = [], P = [[0.12, u.x, 0]]; hrnWalk(P, 0.12, 1.1, u.x, 0, g.x + HRN_OFF, gy);
  hrnHit(K, 1.24, T); sfkSet(F, a, K, [hrnBlow(a, T, g, 1.2)], { P, fl: [[0, 1]], at: [T], home: { at: 0.62, dur: 0.86, steps: 3 } });
}
function hrnStill2Plan(F, a) {
  const u = a.actor, [A, B] = jgWho(F, a, 2), [w0, w1] = jgBeat(F, a, HRN_BT.hrnStill2), T0 = 1.35 + w0, far = Math.hypot(A.x - B.x, A.y - B.y) > 4, s1 = T0 + (far ? 0.95 : 0.6), T1 = s1 + 0.1 + w1, K = [], P = [[0.12, u.x, 0]]; hrnWalk(P, 0.12, 1.1, u.x, 0, A.x + HRN_OFF, sfkGy(a, A)); P.push([T0 + 0.34, A.x + HRN_OFF, sfkGy(a, A)]);
  if (far) hrnWalk(P, T0 + 0.34, s1 - 0.06, A.x + HRN_OFF, sfkGy(a, A), B.x + HRN_OFF, sfkGy(a, B), 2); hrnHit(K, 1.24, T0); hrnHit(K, s1, T1, 'su');
  sfkSet(F, a, K, [hrnBlow(a, T0, A, 1.2), hrnBlow(a, T1, B, s1 - 0.1)], { P, fl: [[0, 1]], at: [T0, T1], home: { at: 0.62, dur: 0.86, steps: 3 } });
}
// through the middle of you. X: where it stands when it's gone past somebody
function hrnStepPlan(F, a) {
  const u = a.actor, R = sfkRow(F), [A, B] = jgWho(F, a, 2), gy = Math.round(R.cy - u.y) + 3, end = R.x0 - 66, X = Math.max(end, A.x - 60), t0 = 0.14, v = 128, tA = t0 + Math.abs(u.x - X) / v, K = [], P = [[t0, u.x, 0]];
  const n = Math.max(2, Math.round(Math.abs(u.x - X) / 52)); hrnWalk(P, t0, tA, u.x, 0, X, A.y - u.y - 3, n); const TA = tA + 0.62; K.push([0.3, 'wkA', 0.3], [tA - 0.05, 'wkA', 0]); hrnHit(K, tA + 0.1, TA, 'bk');
  // it turns round, and goes home through you: the one it strikes is ahead of it or behind, and it doesn't say which
  const s2 = TA + 0.5, ahead = F.rng() < 0.5, X2 = B.x + (ahead ? -76 : 62), tB = s2 + 0.2 + Math.max(0.35, Math.abs(X2 - X) / 150), TB = tB + (ahead ? 0.7 : 0.6), fl = [[0, 1], [s2 + 0.04, 0]]; P.push([s2 + 0.1, X, A.y - u.y - 3]); hrnWalk(P, s2 + 0.1, tB, X, A.y - u.y - 3, X2, B.y - u.y + (ahead ? 2 : -3), Math.max(1, Math.round(Math.abs(X2 - X) / 50)));
  K.push([s2, 'wkA', 0.3], [tB - 0.04, 'wkA', 0]); hrnHit(K, tB + 0.1, TB, ahead ? 'st' : 'bk');
  sfkSet(F, a, K, [hrnBlow(a, TA, A, tA + 0.06, { sfS: -1, str: 1.0 }), hrnBlow(a, TB, B, tB + 0.06, { sfS: ahead ? -1 : 1, str: 1.0 })], { P, fl, gy, at: [TA, TB], home: { at: 0.5, dur: 0.8, steps: 3, walk: true } }); void gy;
}
function hrnShadePlan(F, a) {
  const u = a.actor, g = sfkOne(a), W = jgBeat(F, a, HRN_BT.hrnShade), T = 1.95 + W, gy = g.y - u.y - 5, X = g.x + 16, K = [[1.0, 'shR', 0.3, 'out'], [1.24, 'shU', 0.24], [1.5, 'shO', 0.2, 'in'], [1.62, 'shO2', 0.12, 'out'], [T - HRN_TELL, 'shB', T - HRN_TELL - 1.62, 'lin'], [T - HRN_TELL + 0.2, 'shC', 0.18, 'out'], [T - 0.06, 'shD', 0.1, 'lin'], [T, 'shE', 0.055, 'in'], [T + 0.1, 'shF', 0.1, 'out']], P = [[0.12, u.x, 0]];
  hrnWalk(P, 0.12, 0.98, u.x, 0, X, gy); sfkSet(F, a, K, [hrnBlow(a, T, g, 1.6, { str: 1.6, wt: 11 })], { P, fl: [[0, 1]], at: [T], open: 1.3, X: g.x, gy, with: true, home: { at: 0.7, dur: 0.62, hop: 28, fly: true } });
}
function hrnTakePlan(F, a) {
  const u = a.actor, R = sfkRow(F), W = jgWho(F, a, 4), X = Math.max(R.x1 + 118, u.x - 70), gap = F.rng() < 0.5 ? [0.62, 0.86] : [0.84, 0.6], b0 = 1.0, B = [b0, b0 + gap[0], b0 + gap[0] + gap[1]], fly = 0.4, K = [[0.2, 'toD', 0.18], [0.36, 'toD', 0]], P = [[0.36, u.x, 0], [0.8, X + 20, 0, 'out', 46]];
  B.forEach((t, i) => { K.push([t - 0.12, 'flU', i ? 0.26 : 0.3, 'out'], [t - 0.04, 'flU2', 0.08], [t + 0.05, 'flD', 0.09, 'in'], [t + 0.16, 'flD2', 0.1, 'out']); P.push([t - 0.04, X + 14 - i * 6, 0, null, 40 + i * 9], [t + 0.14, X + 20 - i * 6, 0, 'out', 58 + i * 9]); });
  const up = B[2] + 0.62, T = up + 0.86, g = W[3], gy = sfkGy(a, g); K.push([up - 0.2, 'flU', 0.24, 'out'], [up, 'flD', 0.16, 'in'], [up + 0.3, 'dvA', 0.24], [T - 0.2, 'dvA', 0], [T - 0.1, 'dvB', 0.12, 'in'], [T, 'dvE', 0.08, 'in'], [T + 0.12, 'dvF', 0.12, 'out']);
  P.push([up - 0.1, X, 0], [up + 0.36, g.x + 42, gy, 'out', 214], [T - 0.26, g.x + 25, gy, null, 224], [T, g.x + 19, gy, 'in', 0]);
  const gust = { wt: 5, str: 0.5, el: 'wind', gust: true, hrnG: true }; sfkSet(F, a, K, B.map((t, i) => sfkB(a, t + 0.05 + fly, W[i], gust)).concat(sfkB(a, T, g, { wt: 12, str: 1.7, big: true, hrnD: true })), { P, fl: [[0, 1]], beats: B, fly, up, dive: T, home: { at: 0.86, dur: 0.86, steps: 3 } });
}
// LOW WATER. at: when the feather touches. Then the strikes: each comes up out of the floor under its own reflection (0.42 s from the reflection stopping beside them),
// and the last falls out of the sky into the middle of it all
const HRN_RISE = 0.44;
function hrnLowPlan(F, a) {
  const u = a.actor, H = F.living('hero'), W = jgBeat(F, a, HRN_BT.hrnLow), fth = 3.2, Q = jgWho(F, a, 6), L = [], T = [], R = sfkRow(F), cx = Math.max(R.x1 + 80, u.x - 56); let t = fth + 0.12;
  for (const h of H) if (!Q.slice(0, 5).includes(h)) { const i = Q.findIndex((q, j) => j < 5 && Q.indexOf(q) !== j); if (i >= 0) Q[i] = h; }          // (one through each of you, at least)
  Q.forEach((g, i) => { t += W[i]; T.push(t); L.push(sfkB(a, t, g, i < 5 ? { wt: 7, str: 0.72, big: true, hrnL: true, hrnW: 1e9 } : { wt: 14, str: 2.0, big: true, hrnZ: true })); });
  const Z = T[5], z0 = T[4], g = Q[5], K = [[0.24, 'lwR', 0.24], [0.5, 'lwU', 0.24, 'out'], [0.66, 'lwD', 0.14, 'in'], [0.9, 'lwD', 0], [1.3, 'lwS', 0.36], [2.05, 'lwS2', 0.74, 'lin'], [2.28, 'lwN', 0.2, 'out'], [2.56, 'lwG', 0.24, 'in'], [z0 + 0.4, 'dvA', 0], [Z - 0.12, 'dvB', 0.1], [Z, 'dvE', 0.08, 'in'], [Z + 0.12, 'dvF', 0.12, 'out']];
  const P = [[0.1, u.x, 0], [0.6, cx, 0, 'out', 0, 34], [z0 + 0.44, cx, 0], [z0 + 0.45, g.x + 20, sfkGy(a, g), 'lin', 330], [Z - 0.3, g.x + 20, sfkGy(a, g), null, 330], [Z, g.x + 19, sfkGy(a, g), 'in', 0]];
  sfkSet(F, a, K, L, { P, fl: [[0, 1]], low: true, fth, T, cx, hid: [2.56, Z - 0.3], home: { at: 1.5, dur: 0.9, steps: 3 } });
}
const HRN_TAIL = n => [[0.4, n + 'F', 0], [0.66, 'wkA', 0.24], [1.36, 'wkA', 0], [1.62, 'idle', 0.26]], hrnOne = [Object.assign({ at: 2, input: 'guard', keys: [] }, HRN_W)];
Object.assign(MOVES, {
  hrnStill: { name: 'Still', who: 'heron', ranged: true, delay: 1, prep: hrnStillPlan, lead: [], blows: hrnOne, tail: HRN_TAIL('st'), end: 1.66 },
  hrnStill2: { name: 'Still, Still', who: 'heron', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1, prep: hrnStill2Plan, lead: [], blows: hrnOne, tail: HRN_TAIL('su'), end: 1.66 },
  hrnStep: { name: 'Step', who: 'heron', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1, prep: hrnStepPlan, lead: [], blows: hrnOne, tail: [[0.3, 'stF', 0.2], [0.54, 'wkA', 0.24], [1.2, 'wkA', 0], [1.46, 'idle', 0.26]], end: 1.5 },
  hrnShade: { name: 'Wing Shade', who: 'heron', ranged: true, delay: 1.1, prep: hrnShadePlan, lead: [], blows: hrnOne, tail: [[0.38, 'shF', 0], [0.6, 'shU', 0.2, 'out'], [0.74, 'flD', 0.13, 'in'], [1.0, 'flG', 0.2], [1.24, 'flU', 0.2], [1.36, 'flD2', 0.12, 'in'], [1.72, 'idle', 0.34]], end: 1.76 },
  hrnTake: { name: 'Take Off', who: 'heron', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, prep: hrnTakePlan, lead: [], blows: hrnOne, tail: [[0.34, 'dvF', 0], [0.42, 'dvG', 0.08], [0.6, 'dvH', 0.16, 'out'], [0.9, 'wkA', 0.26], [1.6, 'wkA', 0], [1.86, 'idle', 0.26]], end: 1.9 },
  hrnLow: { name: 'Low Water', who: 'heron', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.5, camTall: 200, prep: hrnLowPlan, lead: [], blows: hrnOne, tail: [[0.6, 'dvF', 0], [0.7, 'dvG', 0.1], [0.92, 'dvH', 0.2, 'out'], [1.3, 'lwT', 0.34], [1.5, 'wkA', 0.2], [2.36, 'wkA', 0], [2.64, 'idle', 0.28]], end: 2.7 },
});
// had enough: up off the floor from wherever it is, over, and down at home with its wings out
const HRN_UP = [[0.16, 'scA', 0.13, 'out'], [0.34, 'flU', 0.18], [0.44, 'flD', 0.1, 'in'], [0.6, 'flU', 0.16], [0.7, 'flD', 0.1, 'in'], [0.92, 'flG', 0.2], [1.12, 'flU', 0.2], [1.22, 'flD2', 0.1, 'in'], [1.5, 'ruf', 0.26, 'out']];

KITS.heron = { name: 'The Heron', art: 'heron', elite: true, hp: 2700, stats: { str: 68, mag: 60, def: 20, res: 22, spd: 32, eva: 4 }, stagger: 56, weak: ['fire'], resist: ['water'], pickY: 60,
  moves: ['hrnStill', 'hrnStill2', 'hrnStep', 'hrnShade', 'hrnTake', 'hrnLow'],
  ai: (F, u) => {
    if (u.hp <= u.hpMax * HRN_LOW && !u.mem.low) { u.mem.low = true; return sfkSay(u, 'hrnLow'); } if (!u.mem.n) return sfkSay(u, 'hrnStill');
    const row = F.living('hero').length > 1; return sfkPick(F, u, [['hrnStill', 1.2], ['hrnStill2', 1.1], ['hrnStep', row ? 1.1 : 0.7], ['hrnShade', 1], ['hrnTake', 1]]);
  } };
sfkFights('heron', 'The Heron', { low: 0.29, x: 460 });
{
  const fs0 = fightStart; fightStart = function (F, actor, id, target) { if (hrnIs(actor)) actor.hrnRuf = false; return fs0.apply(this, arguments); };
  // too soon: it's still waiting, its neck hasn't gone down yet, and you moved
  const fp0 = fightPress; fightPress = function (F, p) {
    const a = F.phase === 'act' ? F.act : null, b = a && !a.done && hrnIs(a.actor) ? a.blows[a.bi] : null;
    if (b && a.sf && !b.grade && b.def.hrnW < 1e8 && (p.key === 'act' || p.key === 'dodge') && p.t > a.t0 + b.def.hrnW && p.t < b.L - HRN_TELL - 0.12 && !b.hrnSc && b.L - F.t > HRN_SCARE + 0.12) { b.hrnSc = F.t; if (sfkPull(F, a, b.i, F.t + HRN_SCARE, HRN_TELL, a.id === 'hrnShade' ? 'shS' : 'scA')) fightEmit(F, 'hrnScare', { unit: a.actor, hero: b.tgt }); return; }
    return fp0.apply(this, arguments);
  };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = hrnIs(u), seen = b.hrnSeen; if (his && !seen && b.grade && !b.def.hrnG) {          // (the waves its wings throw don't count, one way or the other)
      b.hrnSeen = true; if (b.grade === 'clean' && b.key !== 'dodge') u.hrnC = (u.hrnC || 0) + 1; else if (b.grade !== 'clean') u.hrnC = 0;
      if (u.hrnC >= 3 && !u.down && a.id !== 'hrnLow') { u.hrnC = 0; u.hrnUp = true; sfkCut(a, b, HRN_UP, 1.7, { home: { at: 0.34, dur: 0.86, hop: 92, fly: true } }); }
    }
    const r = fr0.apply(this, arguments); if (his && u.hrnUp && !seen) { u.hrnUp = false; if (!u.down && !u.broken) { u.hrnRuf = true; fightPush(F, u, 0.35, 'push'); fightEmit(F, 'hrnUpset', { unit: u }); } } return r;
  };
}
SFK_DMG.push((F, u) => (hrnIs(u) && u.hrnRuf ? HRN_RUF : 1));
SFK_STAT.push((F, u, add) => { if (!hrnIs(u)) return; if (u.hrnRuf) add('hrnRuf'); else if (u.hrnC) add('hrnPat', u.hrnC); });
SFK_AUTO.push((F, u, id, m, t) => (hrnIs(t) && t.hrnRuf ? 34 + (m.cost || 0) * 8 : 0));
sfkGloss([
  { id: 'hrnPat', name: 'Losing Patience', icon: 'hrnPat', short: 'Clean blocks in a row. At three it gives up and flies home with its wings open.', full: 'The Heron waits before every strike, a different time each time. Its neck always folds down just before. Press too early and you scare it into striking at once. Block it clean three times in a row and it gives up: it flies back with its wings open and takes half as much damage again until its next turn.' },
  { id: 'hrnRuf', name: 'Ruffled', icon: 'hrnRuf', short: 'Its wings are open. It takes half as much damage again until its next turn.', full: 'The Heron was blocked clean three times in a row and lost its patience. Until its next turn it takes half as much damage again. Hit it with your best moves now.' },
]);
