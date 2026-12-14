'use strict';
// THE SECRET BOSS, FORM 4, THE RALLY (plan 51, section 7): the rules and the blows, data only. Loads after nobody4b-moves.js. How it looks: nobody4-answer.js, nobody4-keep.js,
// and nobody4-rally.js for the count.
//
// He doesn't wait for a turn any more. Hit him, and he hits back there and then: one short link, on whoever it was.
//   Block the last of it perfectly: the next of you goes straight in and does 10% more, and so on up to 100% more (F.rally.n, unit.rally). His answers get RALLY.his stronger each time too.
//   A press of yours that wasn't perfect: he does Mine or your own move instead, as ever. Block the last of that perfectly and the rally goes on.
//   Anything less and it's over: a whole combo, at once. Then one attack of yours he lets go (F.rally.calm), and it starts again.
//   Something that isn't an attack (a heal, an item): the rally is over, and nothing comes of it. His turn comes when it comes.
// While it goes on his own turn never comes: every answer puts it back.
// F.rally: { n, best, calm, on: what he is answering with }. u.mem.ans: { to, id } until he has. Event 'nobRally' { n, how: 'up' | 'miss' | 'left' | 'calm' }.
const RALLY = { up: 0.1, most: 10, his: 0.12, str: 1.35 };
const N4_ANS = ['nobKneeA', 'nobPalmA', 'nobHeelA', 'nobHeadA', 'nobWristA'];
// each: h: when its first blows land, e: its last one, late: how much later that one sometimes is, see: how long he looks at you first
const N4_AN = {
  nobKneeA: { h: [0.86], e: 1.86, late: 0.22, K: (G, e) => [[0.2, 'anSq', 0.16], [0.36, 'anRun', 0.1, 'out'], [0.66, 'wcCoil', 0.16], [0.86, 'wcKnee', 0.08, 'in'], [0.96, 'wcKnee', 0], [1.1, 'wcTuck', 0.12], [1.28, 'anDown', 0.14], [e - 0.2, 'anDown', 0], [e - 0.1, 'anDown2', 0.08], [e, 'anUp', 0.07, 'in'], [e + 0.12, 'anUp', 0]] },
  nobPalmA: { h: [0.84, 1.24], e: 2.16, late: 0.3, K: (G, e) => [[0.2, 'anSq', 0.16], [0.36, 'anRun', 0.1, 'out'], [0.7, 'anSlapW', 0.2], [0.76, 'anSlapW', 0], [0.84, 'anSlap', 0.07, 'in'], [0.94, 'anSlapF', 0.08, 'out'], [1.1, 'anSlapF', 0], [1.24, 'anSlap2', 0.1, 'in'], [1.36, 'anSlap2F', 0.1, 'out'], [1.62, 'anStop', 0.2], [e - 0.22, 'anStop', 0], [e - 0.09, 'anPushW', 0.12], [e, 'anPush', 0.07, 'in'], [e + 0.24, 'anPush', 0]] },
  nobHeelA: { h: [1.12], e: 1.96, late: 0.26, K: (G, e) => [[0.2, 'anWalk', 0.16], [0.84, 'anWalk', 0], [1.0, 'anHeelW', 0.14], [1.12, 'anHeel', 0.08, 'in'], [1.24, 'anHeel', 0], [1.42, 'anBack', 0.16], [e - 0.32, 'anBack', 0], [e - 0.1, 'anMuleW', 0.2], [e, 'anMule', 0.07, 'in'], [e + 0.16, 'anMule', 0]] },
  nobHeadA: { h: [], e: 1.66, late: 0.5, K: (G, e) => [[0.2, 'anSq', 0.16], [0.36, 'anRun', 0.1, 'out'], [0.74, 'anNose', 0.2], [1.0, 'anNose', 0], [1.34, 'anLean', 0.3], [e - 0.12, 'anLean', 0], [e, 'anBonk', 0.09, 'in'], [e + 0.16, 'anBonk', 0]] },
  nobWristA: { h: [1.62, 1.98, 2.34], e: 3.12, late: 0.2, K: (G, e) => [[0.2, 'anSq', 0.16], [0.36, 'anRun', 0.1, 'out'], [0.62, 'anCatch', 0.12, 'in'], [0.8, 'anCatch', 0], [0.94, 'anNoL', 0.12], [1.1, 'anNoR', 0.14], [1.26, 'anNoL', 0.14], [1.4, 'anCatch', 0.1], ...[1.62, 1.98, 2.34].flatMap(t => [[t - 0.1, 'anTapW', 0.12], [t, 'anTap', 0.06, 'in'], [t + 0.1, 'anTapW', 0.1]]), [e - 0.42, 'anTurn', 0.18], [e - 0.24, 'anTurn', 0], [e, 'anThrow', 0.2, 'in'], [e + 0.2, 'anThrow', 0]] },
};
function n4AnsPlan(F, a) {
  const D = a.move.blows, G = N4_AN[a.id], u = a.target, e = G.e + (nobRoll(F, 101) < 0.45 ? G.late : 0), B = G.h.map(t => nobMk(a, D[0], t, u)); B.push(nobMk(a, D[D.length - 1], e, u)); for (const b of B) b.def.str *= RALLY.str * (1 + RALLY.his * nobRally(F).n); a.nb = { id: 'ans', own: true, quick: 1.55, R: [u], M: [u], h: G.h, e, G }; nobSet(a, B, G.K(G, e));
}
// the combo for a broken rally: up with the first of you, off them on to the next, and he isn't down again till the end of it
const N4_KEEP = { first: 1.5, gap: 0.4, slam: 0.56, cut: 0.98, axe: 0.6, kick: 1.3, drop: 0.86, round: 1.06, lift: 0.82, last: 2.0, home: 0.9 };
function nobKeepPlan(F, a) {
  const D = a.move.blows, G = N4_KEEP, R = nobFront(F, a), M = nobRow(F, a, true), n = M.length, T = [M[0], M[1 % n], M[2 % n]], O = R.slice().sort((x, y) => (nobRoll(F, 111) < 0.5 ? 1 : -1) * (x.y - y.y)), B = [], three = (t, k, u) => [0, 1, 2].map(i => { B.push(nobMk(a, D[k], t + G.gap * i, u)); return t + G.gap * i; });
  const P = three(G.first, 0, T[0]), e1 = P[2] + G.slam; B.push(nobMk(a, D[1], e1, T[0])); const C = three(e1 + G.cut, 2, T[1]), e2 = C[2] + G.axe; B.push(nobMk(a, D[3], e2, T[1])); const S = three(e2 + G.kick, 4, T[2]), e3 = S[2] + G.drop; B.push(nobMk(a, D[5], e3, T[2]));
  const W = O.map((h, i) => e3 + G.round + G.gap * i); O.forEach((h, i) => B.push(nobMk(a, D[6], W[i], h))); const e4 = W[n - 1] + G.lift, Z = e4 + G.last; R.forEach((h, i) => B.push(nobMk(a, D[7], e4 + 0.001 * i, h))); R.forEach((h, i) => B.push(nobMk(a, D[8], Z + 0.001 * i, h)));
  const K = [[0.3, 'kpRoll', 0.24], [0.62, 'kpRoll', 0], [0.8, 'anSq', 0.14], [0.94, 'anRun', 0.1, 'out'], [P[0] - 0.14, 'wcCoil', 0.18], [P[0], 'wcKnee', 0.08, 'in'], [P[0] + 0.1, 'wcKnee', 0], [P[1] - 0.12, 'kpSideW', 0.14], [P[1], 'ovSide', 0.07, 'in'], [P[1] + 0.1, 'ovSide', 0], [P[2] - 0.12, 'kpSideW', 0.14], [P[2], 'ovHeel', 0.07, 'in'], [P[2] + 0.08, 'ovHeel', 0], [e1 - 0.28, 'ovAxeW', 0.18], [e1 - 0.09, 'ovAxeW', 0], [e1, 'ovAxe', 0.08, 'in'], [e1 + 0.16, 'ovAxe', 0], [e1 + 0.4, 'kpTake', 0.2], [C[0] - 0.22, 'hfAw', 0.16]];
  C.forEach((t, i) => (i % 2 ? K.push([t - 0.1, 'hfAf', 0.1], [t, 'hfA', 0.07, 'lin'], [t + 0.12, 'hfAw', 0.1, 'out']) : K.push([t - 0.09, 'hfAw', 0], [t - 0.04, 'hfAm', 0.05, 'lin'], [t, 'hfA', 0.05, 'lin'], [t + 0.1, 'hfAf', 0.09, 'out'])));
  K.push([e2 - 0.24, 'kpHigh', 0.2], [e2 - 0.08, 'kpHigh', 0], [e2, 'hfA', 0.07, 'in'], [e2 + 0.12, 'hfAf', 0.1, 'out'], [e2 + 0.5, 'kpFloat', 0.24]); S.forEach((t, i) => K.push([t - 0.42, 'kpSideW', 0.12], [t - 0.3, i === 1 ? 'ovHeel' : 'ovSide', 0.08, 'in'], [t - 0.2, i === 1 ? 'ovHeel' : 'ovSide', 0], [t - 0.06, 'kpFloat', 0.1]));
  K.push([e3 - 0.56, 'wcHang', 0.2], [e3 - 0.1, 'wcHang', 0], [e3, 'ovBoth', 0.08, 'in'], [e3 + 0.12, 'ovBoth', 0], [e3 + 0.36, 'wcTuck', 0.16]); W.forEach((t, i) => K.push([t - 0.12, 'kpSideW', 0.14], [t, i % 2 ? 'ovHeel' : 'ovLow', 0.07, 'in'], [t + 0.12, i % 2 ? 'ovHeel' : 'ovLow', 0]));
  K.push([e4 - 0.4, 'nlkIdle', 0.2], [e4 - 0.1, 'nlkDip', 0.2], [e4, 'nlkRise', 0.08, 'in'], [e4 + 0.2, 'nlkRise', 0], [e4 + 0.5, 'wcRise', 0.2], [Z - 1.0, 'kpWait', 0.26], [Z - 0.3, 'kpWait', 0], [Z - 0.14, 'wcHang', 0.14], [Z, 'wcStamp', 0.1, 'in']); a.nb = { id: 'keep', own: true, R, M, T, O, P, C, S, W, e1, e2, e3, e4, Z }; nobSet(a, B, K);
}
{
  const mk = (id, name, hit, end) => Object.assign({ name, who: 'nobody', reach: 25, delay: 1.0, ranged: true, links: true, plan: (F, a) => n4AnsPlan(F, a), aimAt: (F, u) => (u.mem.ans && !u.mem.ans.to.down && F.units.includes(u.mem.ans.to) ? u.mem.ans.to : F.living('hero')[0]), lead: [],
    blows: [...(hit ? [Object.assign({ at: 0.86, input: 'guard', keys: [[0, 'wcKnee', 0.1]], wt: 5, str: 0.12, body: true }, hit)] : []), Object.assign({ at: 1.8, input: 'guard', end: true, last: 1, keys: [[0, 'wcKnee', 0.1]], wt: 11, str: 0.34, big: true, body: true }, end)], tail: [[0.4, 'anOff', 0.2], [0.62, 'anOff', 0], [0.76, 'n4Fly', 0.14], [1.2, 'n4Fly', 0], [1.34, 'n3Land', 0.1], [1.5, 'idle', 0.16]], end: 1.52 }, { stopTail: [[0.12, 'n3Off', 0.1, 'out'], [0.32, 'n3Off', 0], [0.6, 'n3OffD', 0.24], [0.86, 'n3Walk', 0.2], [1.2, 'n3Walk', 0], [1.38, 'idle', 0.18]], stopEnd: 1.4 });
  Object.assign(MOVES, {
    nobKneeA: mk('nobKneeA', 'Right Back', { k: 'knee1', str: 0.16, wt: 8 }, { k: 'chin4', str: 0.32 }),
    nobPalmA: mk('nobPalmA', 'Stay', { k: 'slapA', str: 0.1 }, { k: 'palm', str: 0.34 }),
    nobHeelA: mk('nobHeelA', 'Behind You', { k: 'heelA', str: 0.16, wt: 8 }, { k: 'mule', str: 0.32 }),
    nobHeadA: mk('nobHeadA', 'Hello', null, { k: 'bonk', str: 0.42, wt: 13 }),
    nobWristA: mk('nobWristA', 'No', { k: 'tapA', str: 0.05, wt: 2 }, { k: 'throwA', str: 0.4, wt: 14 }),
    nobKeep: Object.assign({ name: 'Keep Up', banner: true, who: 'nobody', reach: 25, delay: 1.1, ranged: true, links: true, spread: 'row', mix: true, plan: (F, a) => nobKeepPlan(F, a), lead: [],
      blows: [{ at: 1.5, input: 'guard', k: 'kUp', keys: [[0, 'wcKnee', 0.1]], wt: 6, str: 0.12, body: true }, { at: 2.9, input: 'guard', end: true, k: 'kSlam', keys: [[0, 'ovAxe', 0.1]], wt: 11, str: 0.28, big: true, body: true }, { at: 3.8, input: 'guard', k: 'kCut', keys: [[0, 'hfA', 0.1]], wt: 6, str: 0.12 }, { at: 5.2, input: 'guard', end: true, k: 'kAxe', keys: [[0, 'hfA', 0.1]], wt: 11, str: 0.28, big: true },
        { at: 6.5, input: 'guard', k: 'kBlade', keys: [[0, 'ovSide', 0.1]], wt: 7, str: 0.13 }, { at: 8, input: 'guard', end: true, k: 'kDrop', keys: [[0, 'ovBoth', 0.1]], wt: 12, str: 0.28, big: true, body: true }, { at: 9, input: 'guard', k: 'kPass', keys: [[0, 'ovLow', 0.1]], wt: 7, str: 0.18, body: true }, { at: 10.5, input: 'guard', end: true, crash: 1, k: 'kLift', keys: [[0, 'nlkRise', 0.1]], wt: 12, str: 0.26, big: true }, { at: 12.5, input: 'guard', end: true, crash: 1, last: 1, k: 'kLast', keys: [[0, 'wcStamp', 0.1]], wt: 19, str: 0.54, big: true }],
      tail: [[0.6, 'wcStamp', 0], [0.86, 'kpRoll', 0.24], [1.12, 'kpRoll', 0], [1.26, 'n4Fly', 0.14], [1.8, 'n4Fly', 0], [1.96, 'n3Land', 0.12], [2.26, 'idle', 0.28]], end: 2.35 }, N4_OFF),
  });
}
N4_MOVE.push('nobKeep'); KITS.nobody4.moves.push('nobKeep', ...N4_ANS);
const nobRally = F => F.rally || (F.rally = { n: 0, best: 0, calm: 0, L: [] });
function nobRallySet(F, n, how) {
  const R = nobRally(F), was = R.n; R.n = Math.min(RALLY.most, n); R.best = Math.max(R.best, R.n); R.t = F.t; R.how = how; for (const u of F.units.concat(F.bench || [])) if (u.side === 'hero') u.rally = 1 + RALLY.up * R.n; if (was || R.n || how === 'calm') fightEmit(F, 'nobRally', { unit: nobOf(F), n: R.n, was, how });
}
{
  const ai0 = KITS.nobody4.ai; KITS.nobody4.ai = (F, u) => { const m = u.mem, R = nobRally(F); if (m.mine || !m.ans) { if (!m.mine && !R.seen && R.broke) { R.seen = true; m.n4 = 'nobKeep'; } return ai0(F, u); } return m.ans.id; };
  const fd0 = fightDamage; fightDamage = function (from, to) { const r = fd0.apply(this, arguments); return from.rally > 1 && from.side === 'hero' && to.side === 'enemy' ? Math.round(r * from.rally) : r; };
  const fe0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, r = fe0(F), B = nobOf(F); if (!B || !u || !KITS[B.kind].four || F.over || B.down) return r; const R = nobRally(F), m = B.mem;
    if (u.side === 'hero') {
      if (a.free) return r; const hit = !a.move.ally && a.blows.some(b => !b.def.beat); if (!hit) { if (R.n) nobRallySet(F, 0, 'left'); R.calm = 0; return r; } if (B.broken || B.skip || fxHelpless(B)) return r; if (R.calm) { R.calm = 0; return r; }
      R.on = true; if (m.mine) return r; const P = N4_ANS.filter(k => !R.L.includes(k)), id = P[Math.floor(nobRoll(F, 121) * P.length)]; R.L = [...R.L, id].slice(-3); m.ans = { to: u, id }; B.next = F.now; return r;
    }
    if (u !== B) return r; const ans = N4_ANS.includes(a.id), mine = a.id === 'nobMine' || a.id === 'nobTake' && !m.all && !a.n4More; if (ans) m.ans = null; if (!ans && !mine || !R.on) return r; if (!ans && m.mine) return r; R.on = false;
    const b = a.blows[a.blows.length - 1], t = a.target, ok = !!b && a.blows.some(q => q.def.last && q.grade === 'clean' || !ans && q === b && q.grade === 'clean') && !t.down; if (!ok) { nobRallySet(F, 0, 'miss'); R.calm = 1; R.broke = true; B.next = F.now; return r; }
    nobRallySet(F, R.n + 1, 'up'); B.next = Math.max(B.next, F.now + 100 / B.spd); const L = F.living('hero').filter(h => !h.off), N = L.filter(h => h !== t), h = (N.length ? N : L).sort((p, q) => p.next - q.next)[0]; if (h) h.next = F.now; return r;
  };
}
