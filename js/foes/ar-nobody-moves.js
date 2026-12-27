'use strict';
// SUPER ??? (plan 88, the last tournament, round 4): the rules and the blows, data only (tools/check.js loads this in Node). Loads after ar-kit-moves.js and,
// for its first form, after nobody*-moves.js. How it looks: ar-nobody.js, -fx, -up, -big, -hooks.
//
// The game's own ???, over again. His rule is the one he always had: a press that isn't perfect he catches, and does back to whoever it was. He has three
// healths, one after the other, and puts something down after each:
//   arNobody    his fourth form: one wing, three swords. Eight of the combos people know, at the times they know. At the end he sticks the swords in the ground
//   arNobodyB   half the Ash Knight's sword, in one hand. At the end he gives it back
//   arNobodyC   his hands, out of his pockets. At a quarter of it: NOBODY'S TURN
// He is drawn as ??? is (KITS[..].art is 'nobody'), and none of ???'s own fight goes for him (his interest, the rally, the road in the sky, the way it ends):
// while the engine is working something out (ANB_RULES above 0) his kits don't say they are his.
const ANB_KINDS = ['arNobody', 'arNobodyB', 'arNobodyC'], anbIs = u => !!u && ANB_KINDS.includes(u.kind), anbOf = F => (F && F.units ? F.units.find(anbIs) : null), anbForm = u => ANB_KINDS.indexOf(u.kind) + 1;
let ANB_RULES = 0;
const ANB_HP = 35000, ANB_STR = 200, ANB_K = 84.7;          // (ANB_K: what str 1 takes off the weakest of you, in % of their health)
const ANB_SET = [null, ['nobRide', 'nobHalf', 'nobDrop', 'nobBack', 'nobSeat', 'nobWhich', 'nobKeep', 'nobLast'], ['anbMind', 'anbBehind', 'anbTop', 'anbRound'], ['anbOne', 'anbLR', 'anbAll', 'anbPock']];
const anbFormOf = id => (id === 'anbTurn' ? 3 : Math.max(1, ANB_SET.findIndex(L => L && L.includes(id))));
// what each hit takes, in % of the weakest one's health, by the blow's own name (k)
const ANB_PCT = {
  nobRide: { pass: 56, pass2: 62, row: 72 }, nobHalf: { cut: 40, late: 56, chin: 44, air: 36, shut: 66 }, nobDrop: { fall: 60, swat: 54, swat2: 58, flat: 72 }, nobBack: { slap: 56, slap2: 60, broom: 58, wing: 72 }, nobSeat: { boot: 54, heel2: 54, round: 54, round2: 58, chair: 72 },
  nobWhich: { pop: 58, dom: 58, stamp: 72 }, nobKeep: { kUp: 50, kSlam: 54, kCut: 46, kAxe: 54, kBlade: 50, kDrop: 54, kPass: 50, kLift: 50, kLast: 70 }, nobLast: { cut: 52, shut: 78 },
  anbMind: 72, anbBehind: { knee: 68, blade: 78 }, anbTop: 86, anbRound: { r: 56, rz: 62 }, anbOne: 85, anbLR: { l: 54, r: 58, rz: 62 }, anbAll: { w: 54, wz: 60 }, anbPock: { p: 70, pz: 76 }, anbTurn: { blk: 55, fin: 89 },
};
const ANB_BACK = [0, 74, 60, 54, 46, 42, 38];          // (your own move, done back: by how many hits it has)
// his own combos, where two hits are closer than anyone can press (0.42 s). Only while this fight is on: the other one keeps its times
const ANB_SLOW = (() => {
  let was = null; const L = () => [[HALF, 'pair', 0.42], [HALF, 'air', [0.5, 0.92, 1.34, 1.76]], [HALF, 'shut', 2.74], [N4_KEEP, 'gap', 0.42], [N4_SEAT, 'tap', 0.42], [N4_LAST, 'L', [[4.35, 4.87, 5.65, 6.08, 6.86], [4.35, 5.15, 5.58, 6.38, 6.80]]]];
  return on => { if (on === !!was || typeof HALF === 'undefined') return; if (on) { const l = L(); was = l.map(([o, k]) => [o, k, o[k]]); for (const [o, k, v] of l) o[k] = v; } else { for (const [o, k, v] of was) o[k] = v; was = null; } };
})();
// nearest to him first; always n of them (with fewer standing the last ones are on the same one again)
const anbNear = F => F.living('hero').slice().sort((p, q) => q.x - p.x), anbRow = (F, n) => { const R = anbNear(F); return Array.from({ length: n }, (_, i) => R[Math.min(i, R.length - 1)]); };
const anbOne1 = (F, a) => (a.blows[0] && a.blows[0].tgt) || a.target;

// ---------------------------------------------------------------- the second form: the long half of the knight's sword. a.nb: { T: the hits, W: who each is for }
// (home: he jumps back with it, and stands it in the ground next to him)
const ANB_STOW = k => [[k + 0.18, 'anbLeap', 0.16], [k + 0.86, 'anbLeap', 0], [k + 1.06, 'anbPlantW', 0.18], [k + 1.18, 'anbPlant', 0.08, 'in'], [k + 1.32, 'anbPlant', 0], [k + 1.48, 'n3Land', 0.12], [k + 1.72, 'idle', 0.22]];
const ANB_OUT2 = { stopTail: [[0.12, 'n3Off', 0.1, 'out'], [0.5, 'n3Off', 0], [0.9, 'n3OffD', 0.3], [1.3, 'n3Walk', 0.24], [1.8, 'n3Walk', 0], [2.1, 'idle', 0.3]], stopEnd: 2.15 };
// Mind if I?: he tries what it weighs. The first swing goes over his shoulder, the wrong way
const ANB_MIND = [[1.5, 2.0, 2.6], [1.5, 2.3, 2.9], [1.9, 2.4, 2.9]];
function anbMindPlan(F, a) {
  const D = a.move.blows, T = jgBeat(F, a, ANB_MIND), W = anbRow(F, 3), [p, q, r] = T; a.nb = { id: 'anbMind', own: true, R: nobFront(F, a), T, W };
  nobSet(a, T.map((t, i) => nobMk(a, D[i], t, W[i])), [[0.22, 'anbGrip', 0.2], [0.34, 'anbGrip', 0], [0.56, 'anbHeft', 0.2, 'out'], [0.7, 'anbHeftD', 0.12], [0.86, 'anbHeft', 0.14, 'out'], [p - 0.52, 'anbHeft', 0], [p - 0.3, 'anbSwW', 0.2], [p - 0.1, 'anbSwW', 0], [p - 0.05, 'anbSwM', 0.05, 'lin'], [p, 'anbSw', 0.05, 'lin'], [p + 0.13, 'anbSwF', 0.13, 'out'],
    [q - 0.24, 'anbRtW', 0.14], [q - 0.1, 'anbRtW', 0], [q - 0.05, 'anbRtM', 0.05, 'lin'], [q, 'anbRt', 0.05, 'lin'], [q + 0.13, 'anbRtF', 0.13, 'out'], [r - 0.3, 'anbOvW', 0.18], [r - 0.1, 'anbOvW', 0], [r - 0.05, 'anbOvM', 0.05, 'lin'], [r, 'anbOv', 0.05, 'lin']]);
}
// Behind Him: he walks up with it dragging. He gets there first. Then it does
const ANB_BEHIND = [[1.4, 2.2], [1.4, 2.6], [1.8, 2.4]];
function anbBehindPlan(F, a) {
  const D = a.move.blows, T = jgBeat(F, a, ANB_BEHIND), z = anbOne1(F, a), [p, q] = T; a.nb = { id: 'anbBehind', own: true, R: [z], T, W: [z, z] };
  nobSet(a, T.map((t, i) => nobMk(a, D[i], t, z)), [[0.2, 'anbGrip', 0.18], [0.4, 'anbDrag', 0.18], [p - 0.34, 'anbDrag', 0], [p - 0.16, 'anbKnW', 0.16], [p - 0.07, 'anbKnW', 0], [p, 'anbKn', 0.07, 'in'], [p + 0.18, 'anbKn', 0], [p + 0.42, 'anbDuck', 0.2], [q - 0.4, 'anbDuck', 0], [q - 0.2, 'anbHaulW', 0.18], [q - 0.1, 'anbHaulW', 0], [q, 'anbHaul', 0.09, 'in']]);
}
// On Top: he throws it up, runs up it as it comes down, and rides it into the ground. All of you
const ANB_TOP = [[2.3], [2.8], [2.0]];
function anbTopPlan(F, a) {
  const D = a.move.blows, [t] = jgBeat(F, a, ANB_TOP), R = nobFront(F, a); a.nb = { id: 'anbTop', own: true, R, T: [t], W: R };
  nobSet(a, R.map((h, i) => nobMk(a, D[0], t + 0.001 * i, h)), [[0.2, 'anbGrip', 0.18], [0.42, 'anbTossW', 0.18], [0.5, 'anbTossW', 0], [0.6, 'anbTossU', 0.08, 'in'], [0.8, 'anbTossU', 0], [t - 1.24, 'anbLookU', 0.14], [t - 1.1, 'anRun', 0.12], [t - 0.52, 'anRun', 0], [t - 0.4, 'anbStand', 0.12], [t - 0.16, 'anbStand', 0], [t - 0.06, 'anbRideD', 0.1], [t, 'anbRideD', 0]]);
}
// Swung Round: he holds on, and it swings him
const ANB_ROUND = [[1.2, 1.7, 2.3, 2.8, 3.5], [1.2, 1.8, 2.3, 3.0, 3.5], [1.6, 2.1, 2.6, 3.3, 3.8]];
function anbRoundPlan(F, a) {
  const D = a.move.blows, T = jgBeat(F, a, ANB_ROUND), W = foeWild(nobRow(F, a, true), 5, F.rng), K = [[0.2, 'anbGrip', 0.18], [0.46, 'anbWhW', 0.2], [T[0] - 0.24, 'anbWhW', 0], [T[0] - 0.06, 'anbWh', 0.16, 'in']]; a.nb = { id: 'anbRound', own: true, R: nobFront(F, a), T, W };
  T.forEach((t, i) => { const l = i === 4; if (i) K.push([t - 0.12, i % 2 ? 'anbWhU' : 'anbWh', 0.14]); K.push([t, l ? 'anbOv' : i % 2 ? 'anbWhU' : 'anbWh', l ? 0.1 : 0.05, 'lin']); if (l) K.push([t - 0.34, 'anbWhH', 0.2], [t - 0.12, 'anbWhH', 0]); }); K.sort((p, q) => p[0] - q[0]);
  nobSet(a, T.map((t, i) => nobMk(a, D[i === 4 ? 1 : 0], t, W[i])), K);
}
// ---------------------------------------------------------------- the third form: his hands
const ANB_OUT3 = { stopTail: [[0.12, 'n3Off', 0.1, 'out'], [0.5, 'n3Off', 0], [0.9, 'n3OffD', 0.3], [1.3, 'anbWalk', 0.24], [1.8, 'anbWalk', 0], [2.1, 'anbIdle', 0.3]], stopEnd: 2.15 }, ANB_STEP = k => [[k + 0.12, 'anbBackS', 0.1], [k + 0.5, 'anbBackS', 0], [k + 0.62, 'n3Land', 0.1], [k + 0.96, 'anbIdle', 0.28]];
// One: he walks up and hits you, once. The arm says when: back by his ribs, or all the way back
const ANB_ONE = [[1.7], [2.2]];
function anbOnePlan(F, a) {
  const D = a.move.blows, [t] = jgBeat(F, a, ANB_ONE), z = anbOne1(F, a), far = t > 2; a.nb = { id: 'anbOne', own: true, R: [z], T: [t], W: [z], far };
  nobSet(a, [nobMk(a, D[0], t, z)], [[0.18, 'anbWalk', 0.18], [1.06, 'anbWalk', 0], [1.2, 'anbAim', 0.14]].concat(far ? [[1.3, 'anbAim', 0], [1.72, 'anbDraw2', 0.36], [t - 0.07, 'anbDraw2', 0]] : [[1.24, 'anbAim', 0], [1.4, 'anbDraw', 0.15], [t - 0.07, 'anbDraw', 0]], [[t, 'anbHit', 0.07, 'in']]));
}
// Left, Right: both of them, twice
const ANB_LR = [[1.0, 1.45, 2.1, 2.55], [1.0, 1.6, 2.05, 2.7], [1.3, 1.75, 2.2, 2.9]];
function anbLRPlan(F, a) {
  const D = a.move.blows, T = jgBeat(F, a, ANB_LR), z = anbOne1(F, a), [p, q, r, s] = T; a.nb = { id: 'anbLR', own: true, R: [z], T, W: [z, z, z, z] };
  nobSet(a, T.map((t, i) => nobMk(a, D[i], t, z)), [[0.2, 'anbCrouch', 0.18], [0.34, 'anbCrouch', 0], [0.46, 'anbDash', 0.1, 'out'], [p - 0.24, 'anbDash', 0], [p - 0.12, 'anbJabW', 0.12], [p - 0.06, 'anbJabW', 0], [p, 'anbJab', 0.06, 'in'], [p + 0.12, 'anbJab', 0], [q - 0.16, 'anbHookW', 0.14], [q - 0.07, 'anbHookW', 0], [q, 'anbHook', 0.07, 'in'], [q + 0.14, 'anbHook', 0],
    [r - 0.3, 'anbBob', 0.14], [r - 0.18, 'anbUpW', 0.1], [r - 0.07, 'anbUpW', 0], [r, 'anbUp', 0.07, 'in'], [r + 0.12, 'anbUp', 0], [s - 0.17, 'anbDraw', 0.14], [s - 0.07, 'anbDraw', 0], [s, 'anbHit', 0.07, 'in']]);
}
// All of You: straight through the three of you, and he never walks any faster
const ANB_ALL3 = [[1.1, 1.6, 2.2, 2.7, 3.4, 3.9], [1.1, 1.6, 2.1, 2.8, 3.3, 4.0]], ANB_WAYS = [['anbElbW', 'anbElb'], ['anbBkW', 'anbBk'], ['anbPmW', 'anbPm'], ['anbJabW', 'anbJab'], ['anbElbW', 'anbElb'], ['anbDraw', 'anbHit']];
function anbAllPlan(F, a) {
  const D = a.move.blows, T = jgBeat(F, a, ANB_ALL3), W = foeWild(nobRow(F, a, true), 6, F.rng), K = [[0.18, 'anbWalk', 0.18]]; a.nb = { id: 'anbAll', own: true, R: nobFront(F, a), T, W };
  T.forEach((t, i) => { const [w, h] = ANB_WAYS[i]; K.push([t - 0.24, 'anbWalk', 0], [t - 0.13, w, 0.11], [t - 0.06, w, 0], [t, h, 0.06, 'in'], [t + 0.1, h, 0]); if (i < 5) K.push([t + 0.22, 'anbWalk', 0.12]); }); nobSet(a, T.map((t, i) => nobMk(a, D[i === 5 ? 1 : 0], t, W[i])), K);
}
// Pocket: one hand goes back in. The kick is from that side
const ANB_POCK = [[1.2, 2.0], [1.2, 2.4], [1.6, 2.2]];
function anbPockPlan(F, a) {
  const D = a.move.blows, T = jgBeat(F, a, ANB_POCK), z = anbOne1(F, a), [p, q] = T, n = nobRoll(F, 61) < 0.5; a.nb = { id: 'anbPock', own: true, R: [z], T, W: [z, z], near: [n, !n] };
  const one = (t, near) => (near ? [[t - 0.18, 'anbKkW', 0.14], [t - 0.07, 'anbKkW', 0], [t, 'anbKk', 0.07, 'in'], [t + 0.16, 'anbKk', 0]] : [[t - 0.18, 'anbSpW', 0.14], [t - 0.07, 'anbSpW', 0], [t, 'anbSp', 0.07, 'in'], [t + 0.16, 'anbSp', 0]]), pk = k => (k ? 'anbPkN' : 'anbPkF');
  nobSet(a, T.map((t, i) => nobMk(a, D[i], t, z)), [[0.24, pk(n), 0.22], [0.42, pk(n), 0], [0.56, n ? 'anbSlN' : 'anbSlF', 0.12, 'out'], [p - 0.32, n ? 'anbSlN' : 'anbSlF', 0], ...one(p, n), [p + 0.4, pk(!n), 0.22], [q - 0.32, pk(!n), 0], ...one(q, !n)]);
}
// ---------------------------------------------------------------- NOBODY'S TURN. You hit him, he hits you, by turns. T: one of you swings (Space, and only a clean one lands),
// B: he does (Space or Shift, whoever swung last), Z: all of you. All fourteen clean, and the last one: the three of you are already swinging (the party counter).
const ANB_TURN = { neck: [0.55, 1.15], grab: 1.7, off: 2.35, drop: 2.75, land: 3.1, nod: 3.95, T: [5.4, 7.15, 8.45, 9.75, 11.05, 12.35, 13.65], B: [6.5, 7.8, 9.1, 10.4, 11.7, 13.0, 14.3], Z: 16.0, end: 2.6 };
const ANB_TAKE = ['anbTkA', 'anbTkB', 'anbTkC', 'anbTkA', 'anbTkB', 'anbTkC', 'anbTkA'], ANB_GIVE = [['anbDraw', 'anbHit'], ['anbUpW', 'anbUp'], ['anbSpW', 'anbSp'], ['anbHookW', 'anbHook'], ['anbKkW', 'anbKk'], ['anbPmW', 'anbPm'], ['anbDraw2', 'anbHit']];
function anbTurnPlan(F, a) {
  const D = a.move.blows, G = ANB_TURN, H = anbNear(F), n = H.length, who = G.T.map((_, i) => H[i % n]), B = [], K = [[G.neck[0] - 0.2, 'anbNk0', 0.24], [G.neck[0], 'anbNk1', 0.08, 'in'], [G.neck[1] - 0.2, 'anbNk1', 0], [G.neck[1], 'anbNk2', 0.1, 'in'], [1.36, 'anbNk2', 0], [G.grab, 'anbCtA', 0.24], [G.grab + 0.24, 'anbCtA', 0], [G.off, 'anbCtB', 0.3], [G.off + 0.16, 'anbCtC', 0.12, 'out'], [G.drop, 'anbCtC', 0], [G.drop + 0.16, 'anbIdle', 0.2], [G.nod - 0.2, 'anbIdle', 0], [G.nod, 'anbNod', 0.14], [G.nod + 0.14, 'anbNod', 0], [G.nod + 0.36, 'anbIdle', 0.18], [4.6, 'anbIdle', 0], [4.9, 'anbReady', 0.26]];
  G.T.forEach((t, i) => { const p = nobMk(a, D[0], t, who[i]), q = nobMk(a, D[1], G.B[i], who[i]); p.def.n = q.def.n = i; B.push(p, q); const b = G.B[i], [w, h] = ANB_GIVE[i]; K.push([t - 0.12, 'anbReady', i ? 0.14 : 0], [t, 'anbReady', 0], [t + 0.05, ANB_TAKE[i], 0.05, 'out'], [t + 0.2, ANB_TAKE[i], 0], [b - 0.26, w, 0.16], [b - 0.07, w, 0], [b, h, 0.07, 'in'], [b + 0.16, h, 0]); });
  K.push([14.75, 'anbDuck3', 0.2], [15.0, 'anbDuck3', 0], [15.3, 'anbDraw2', 0.26], [G.Z - 0.07, 'anbDraw2', 0], [G.Z, 'anbHit', 0.07, 'in']); nobFront(F, a).forEach((h, i) => B.push(nobMk(a, D[2], G.Z + 0.001 * i, h)));
  a.nb = { id: 'anbTurn', own: true, R: nobFront(F, a), who, T: G.T, B: G.B, Z: G.Z, ok: 0, hit: [], blk: [] }; nobSet(a, B, K);
}
// somebody is down: the turns still to come are for whoever is standing
function anbTurnWho(F, a) { const L = anbNear(F), N = a.nb; if (!L.length) return; for (let i = 0, j = 0; i < 7; i++) { const p = a.blows[2 * i], q = a.blows[2 * i + 1]; if (q.grade || !N.who[i].down) continue; const h = L[(i + j) % L.length]; if (!p.grade) p.tgt = h; q.tgt = h; N.who[i] = h; } const n = a.blows[a.bi]; if (n) a.target = n.tgt; }
const anbCaster = h => h.kind === 'mage' || h.kind === 'healer';
function anbTap(F, a, b) {
  const u = a.actor, h = b.tgt, ok = b.grade === 'clean' && b.key !== 'dodge', d = anbCaster(h) ? { mag: 1.5, wt: 0 } : { str: 1.5, wt: 0 }; let dmg = 0; b.nobT = F.t; b.struckU = h; a.nb.hit[b.def.n] = ok; if (ok) { a.nb.ok++; dmg = Math.round(fightDamage(h, u, d, { who: h.kind }, 1, F.K)); fightHurt(F, u, dmg); F.stats.dealt += dmg; }
  a.bi++; a.lastL = b.L; const n = a.blows[a.bi]; if (n) a.target = n.tgt; fightEmit(F, 'anbTap', { act: a, unit: h, by: h, to: u, ok, dmg, n: b.def.n, blow: b });
}

// ---------------------------------------------------------------- between the forms. ANB_DOWN: the swords go in, over to the knight, and the big one out of his hand. ANB_GIVEB: back again
const ANB_DOWN = { stick: [0.9, 1.3, 1.7], wing: 2.0, go: 2.7, at: 4.3, hand: 4.7, open: 5.9, pull: 6.3, out: 6.9, kind: 7.0, back: 7.5, home: 8.6, plant: 9.0, end: 9.4 };
const ANB_GIVEB = { grip: 0.4, go: 0.7, at: 1.9, put: 2.3, fing: [2.9, 3.2, 3.5], back: 3.9, home: 5.1, out: 5.6, kind: 6.6, dust: 6.6, end: 7.8 };
const ANB_ONCE = { hit: 0.86, end: 2.1 };
const anbBare = (name, end, keys) => ({ name, who: 'nobody', reach: 25, ranged: true, links: true, delay: 0.8, bare: true, noCounter: true, prep: (F, a) => { a.nb = { id: a.id, own: true, R: [] }; a.callKeys = keys.map(k => [a.t0 + k[0], k[1], k[2], k[3]]); }, lead: [], blows: [], tail: [], end });
function anbTo(F, u, n, quick) {
  const k = ANB_KINDS[n - 1]; if (!k || u.kind === k) return; const m = u.mem; u.kind = k; u.hp = u.hpMax; u.arHalf = u.arBig = false; u.arLate = 0; u.arNew = u.arTurn || 0; u.arOpen = false;
  u.fx = {}; u.stag = 0; u.broken = u.skip = false; u.bleed = null; u.marks = 0; u.stance = null; u.haste = u.slow = 0; m.mine = m.mineNext = m.last = null; m.anbIn = false; fightEmit(F, 'anbForm', { unit: u, n, quick: !!quick });
}
function anbAi(F, u) {
  const n = anbForm(u), m = u.mem, A = F.anb || (F.anb = {}); if (m.mine) { const once = !A.shown && !A.met; A.shown = true; return once ? 'anbShow' : n < 3 && nobCanTake(m.mine) ? 'nobTake' : 'nobMine'; }
  if (!m.anbIn) { m.anbIn = true; return sfkSay(u, ANB_SET[n][0]); } return sfkPick(F, u, ANB_SET[n].map(id => [id, 1]));
}
function anbStart(F, u, a) {
  const id = a.id, P = ANB_PCT[id]; if (id === 'nobMine' || id === 'nobTake') { const p = ANB_BACK[Math.min(6, a.blows.length)]; a.blows.forEach(b => { b.def = Object.assign({}, b.def, { str: p / ANB_K }); }); }
  if (P) for (const b of a.blows) { const p = typeof P === 'number' ? P : P[b.def.k]; if (p) b.def.str = p / ANB_K; } if (id === 'nobLast') a.move = Object.assign({}, a.move, { blows: a.move.blows.map((d, i) => (i === 1 ? Object.assign({}, d, { str: P.shut / ANB_K }) : d)) });
  if (id === 'anbDown') se5Due(F, a.t0 + ANB_DOWN.kind, () => anbTo(F, u, 2)); if (id === 'anbBack') se5Due(F, a.t0 + ANB_GIVEB.kind, () => anbTo(F, u, 3));
}
{
  const load = () => {
    const G = { input: 'guard', keys: [] }, W = Object.assign({ who: 'nobody', reach: 25, ranged: true, links: true, delay: 1.1, lead: [] }), mv = (name, plan, blows, tail, end, o) => Object.assign({ name, banner: true, plan, blows: blows.map((b, i) => Object.assign({ at: 1 + 0.5 * i }, G, b)), tail, end }, W, o), ROW = { spread: 'row', mix: true };
    Object.assign(MOVES, {
      anbMind: mv('Mind if I?', anbMindPlan, [{ k: 'm1', wt: 12, big: true }, { k: 'm2', wt: 12, big: true }, { k: 'm3', wt: 16, big: true, end: true, last: 1 }], [[0.4, 'anbOv', 0], ...ANB_STOW(0.42)], 2.1, Object.assign({}, ROW, ANB_OUT2)),
      anbBehind: mv('Behind Him', anbBehindPlan, [{ k: 'knee', wt: 10, body: true }, { k: 'blade', wt: 18, big: true, end: true, last: 1 }], [[0.44, 'anbHaul', 0], ...ANB_STOW(0.46)], 2.15, ANB_OUT2),
      anbTop: mv('On Top', anbTopPlan, [{ k: 'top', wt: 20, big: true, crash: 1, end: true, last: 1 }], [[0.7, 'anbRideD', 0], ...ANB_STOW(0.72)], 2.4, Object.assign({}, ROW, ANB_OUT2)),
      anbRound: mv('Swung Round', anbRoundPlan, [{ k: 'r', wt: 11, big: true }, { k: 'rz', wt: 17, big: true, end: true, last: 1 }], [[0.42, 'anbOv', 0], ...ANB_STOW(0.44)], 2.15, Object.assign({}, ROW, ANB_OUT2)),
      anbOne: mv('One', anbOnePlan, [{ k: 'one', wt: 20, big: true, body: true, end: true, last: 1 }], [[0.52, 'anbHit', 0], ...ANB_STEP(0.6)], 1.65, Object.assign({}, ANB_OUT3, { stopEnd: 2.55 })),
      anbLR: mv('Left, Right', anbLRPlan, [{ k: 'l', wt: 9, body: true }, { k: 'r', wt: 11, body: true, big: true }, { k: 'l', wt: 10, body: true }, { k: 'rz', wt: 16, body: true, big: true, end: true, last: 1 }], [[0.42, 'anbHit', 0], ...ANB_STEP(0.44)], 1.5, ANB_OUT3),
      anbAll: mv('All of You', anbAllPlan, [{ k: 'w', wt: 10, body: true }, { k: 'wz', wt: 15, body: true, big: true, end: true, last: 1 }], [[0.42, 'anbHit', 0], ...ANB_STEP(0.44)], 1.6, Object.assign({}, ROW, ANB_OUT3)),
      anbPock: mv('Pocket', anbPockPlan, [{ k: 'p', wt: 12, body: true, big: true }, { k: 'pz', wt: 15, body: true, big: true, end: true, last: 1 }], [[0.3, 'n3Land', 0.12], ...ANB_STEP(0.36)], 1.5, ANB_OUT3),
      anbTurn: mv('NOBODY\'S TURN', anbTurnPlan, [{ k: 'tap', anbTap: true, beat: true, noEvade: true, str: 0, wt: 0 }, { k: 'blk', wt: 11, body: true, anb: true }, { k: 'fin', wt: 22, body: true, big: true, crash: 1, last: 1, anb: true }], [[0.7, 'anbHit', 0], ...ANB_STEP(1.0)], ANB_TURN.end, Object.assign({ delay: 1.2, calm: true }, ROW, ANB_OUT3)),
      anbDown: anbBare('Puts Them Down', ANB_DOWN.end, [[0.3, 'mnUp', 0.2], [0.9, 'hdLook', 0.2], [1.9, 'hdLook', 0], [2.2, 'anbShrug', 0.2], [2.5, 'idle', 0.24], [ANB_DOWN.go + 0.2, 'n3Walk', 0.2], [ANB_DOWN.at - 0.1, 'n3Walk', 0], [ANB_DOWN.at + 0.1, 'n3Stand', 0.2], [ANB_DOWN.hand - 0.2, 'n3Stand', 0], [ANB_DOWN.hand, 'anbHold', 0.24], [ANB_DOWN.pull - 0.1, 'anbHold', 0], [ANB_DOWN.pull + 0.1, 'anbHoldL', 0.2], [ANB_DOWN.out, 'anbLift', 0.3, 'out'], [ANB_DOWN.back, 'anbLift', 0], [ANB_DOWN.back + 0.24, 'anbShoul', 0.24], [ANB_DOWN.home, 'anbShoul', 0], [ANB_DOWN.plant - 0.14, 'anbPlantW', 0.2], [ANB_DOWN.plant, 'anbPlant', 0.08, 'in'], [ANB_DOWN.plant + 0.14, 'anbPlant', 0], [ANB_DOWN.end - 0.04, 'idle', 0.2]]),
      anbBack: anbBare('Gives It Back', ANB_GIVEB.end, [[0.24, 'anbGrip', 0.22], [ANB_GIVEB.go, 'anbShoul', 0.24], [ANB_GIVEB.at, 'anbShoul', 0], [ANB_GIVEB.at + 0.24, 'anbLift', 0.22], [ANB_GIVEB.put, 'anbHoldL', 0.14], [2.6, 'anbHoldL', 0], [2.8, 'anbFing', 0.18], [3.6, 'anbFing', 0], [3.8, 'n3Stand', 0.18], [ANB_GIVEB.back + 0.2, 'n3Walk', 0.2], [ANB_GIVEB.home, 'n3Walk', 0], [ANB_GIVEB.home + 0.24, 'idle', 0.22], [ANB_GIVEB.out, 'idle', 0], [ANB_GIVEB.out + 0.5, 'anbOutA', 0.4], [ANB_GIVEB.kind - 0.1, 'anbOutA', 0], [ANB_GIVEB.kind + 0.06, 'anbOutB', 0.12, 'out'], [7.2, 'anbOutB', 0], [ANB_GIVEB.end - 0.06, 'anbIdle', 0.4]]),
      anbShow: Object.assign(anbBare('Just the Once', ANB_ONCE.end, [[0.1, 'mnUp', 0.1, 'out'], [0.2, 'mnUp', 0], [0.36, 'mnRun', 0.14, 'in'], [0.6, 'mnRun', 0], [0.7, 'wA', 0.14, 'out'], [0.78, 'wA', 0], [ANB_ONCE.hit, 'cA', 0.08, 'in'], [1.1, 'cA', 0], [1.4, 'mnOut', 0.26], [1.9, 'idle', 0.3]]), { delay: 0.2 }),
    });
    const N = ANB_SET[1].concat(ANB_SET[2], ANB_SET[3], 'anbTurn'), kits = { leans: true, bossy: true, pickY: 78, arLeft: u => (3 - anbForm(u) + clamp(u.hp / u.hpMax, 0, 1)) / 3 };
    const base = {
      name: '???', hp: ANB_HP, str: ANB_STR, spd: 60, def: 30, res: 28, stagger: 100, x: 452, y: 0, ai: anbAi, moves: N, drill: N, start: anbStart, kit: kits,
      say: 'Only a perfect press touches him. Anything less he catches, and does it back to whoever it was. Block the last hit of an attack clean and it stops there. He has three healths. After each he puts something down, and gets harder.',
      set: (F, u, id) => anbTo(F, u, anbFormOf(id), true),
      // (in the big move your turns can't finish him, only the last of it can)
      floor: F => { const a = F.act; return a && a.id === 'anbTurn' && !a.nb.fin ? 1 : null; },
      end: (F, u, a) => { if (a.id === 'anbDown' && anbForm(u) === 1) anbTo(F, u, 2); if (a.id === 'anbBack' && anbForm(u) === 2) anbTo(F, u, 3); },
      stat: (F, u, add) => { add('anbForm' + anbForm(u)); add('anbCatch'); },
      // (auto-battle: everything it misses comes back, so the fewer presses the better. And nothing big just before one of his healths runs out: what is left over is lost)
      auto: (F, u, id, m, t) => { if (!m || m.ally) return 0; const n = (m.blows || []).filter(b => b.input !== 'auto' && !b.beat).length, f = Math.max(0, t.hp - arFloor(F, t)) / t.hpMax; return (m.ult || m.pair) && f < 0.06 ? -30 : -1.2 * Math.max(0, n - 3); },
    };
    arEnemy('arNobody', Object.assign({}, base, { half: 'anbDown', halfAt: 1 / ANB_HP }));
    arEnemy('arNobodyB', Object.assign({}, base, { half: 'anbBack', halfAt: 1 / ANB_HP }));
    arEnemy('arNobodyC', Object.assign({}, base, { big: 'anbTurn', bigAt: 0.25 }));
    const big = KITS.arNobodyC.arBig; KITS.arNobody.arBig = KITS.arNobodyB.arBig = (F, u) => { anbTo(F, u, 3, true); big(F, u); };
    ANB_KINDS.forEach((k, i) => { for (const [n, on, off] of [['art', 'nobody', 'anbNobody'], ['four', i === 0, false]]) Object.defineProperty(KITS[k], n, { get: () => (ANB_RULES > 0 ? off : on), enumerable: true, configurable: true }); });
    // the engine at work: nothing of ???'s own fight goes for him
    const rule = f => function (F) { if (!F || !F.anb) return f.apply(this, arguments); ANB_RULES++; try { return f.apply(this, arguments); } finally { ANB_RULES--; } };
    fightUpdate = rule(fightUpdate); fightHurt = rule(fightHurt); fightPress = rule(fightPress);
    const fs0 = fightStart; fightStart = function (F) { if (!F || !F.anb) return fs0.apply(this, arguments); const was = ANB_RULES; ANB_RULES = 0; try { return fs0.apply(this, arguments); } finally { ANB_RULES = was; } };          // (his answer with one of the three swords asks which form he is in)
    const mf0 = makeFight; makeFight = function () {
      ANB_RULES++; let F; try { F = mf0.apply(this, arguments); } finally { ANB_RULES--; } const u = anbOf(F); ANB_SLOW(!!u); if (!u) return F;
      F.anb = { met: typeof secFaced === 'function' && secFaced('nobody') }; F.nobFrom = 0; F.nobSeen = F.nobBare = true; u.wing = -30; return F;
    };
    const fr0 = fightResolve; fightResolve = function (F, a, b) {
      if (!a || a.id !== 'anbTurn' || !anbIs(a.actor)) return fr0.apply(this, arguments); if (b.def.anbTap) return anbTap(F, a, b); const N = a.nb, fin = b.def.k === 'fin';
      if (fin && !N.fin) { const all = N.all = N.ok >= 14 && b.grade === 'clean'; N.fin = true; a.allIn = all; a.move = Object.assign({}, a.move, { noCounter: !all }); if (all) for (const q of a.blows) if (q.def.k === 'fin' && q.key === 'dodge') q.key = 'act'; }
      const r = fr0.apply(this, arguments); if (!fin) { const ok = nobSafe(b); N.blk[b.def.n] = ok; if (ok) N.ok++; if (F.living('hero').length) { if (F.units.some(q => q.side === 'hero' && q.down)) anbTurnWho(F, a); } } return r;
    };
    const fe0 = fightEndAction; fightEndAction = function (F) {
      const a = F.act, u = a && a.actor, r = fe0.apply(this, arguments); if (!u || !anbIs(u) || a.id !== 'anbShow') return r;
      const m = u.mem; m.mine = null; if (m.mineNext != null) u.next = Math.max(m.mineNext, F.now + 0.01); m.mineNext = null; if (!F.over) arWaits(F, u); return r;          // (shown once, next to you, and that was the whole of it)
    };
    for (const k of ANB_KINDS) arFights(k, 'arflat');
    sfkGloss([
      { id: 'anbCatch', name: 'Only Perfect', icon: 'anbCatch', short: 'Only a perfect press touches him. He catches the rest and does it back.', full: 'Only a perfect press touches him. Anything less he catches, and does the same thing back to whoever pressed it. Block every hit of that perfectly and it lands on him after all.' },
      { id: 'anbForm1', name: 'Three Healths Left', icon: 'anbForm1', short: 'When this one is empty he puts his swords down.', full: 'He has three healths, one after the other. When this one is empty he puts his three swords down and goes on with something bigger. An attack of his stops where you block the last hit of a part of it clean.' },
      { id: 'anbForm2', name: 'Two Healths Left', icon: 'anbForm2', short: 'When this one is empty he gives the sword back.', full: 'He has two healths left, this one and one more. He is using half of the Ash Knight\'s sword. When this one is empty he gives it back. Block the last hit of an attack clean and it stops there.' },
      { id: 'anbForm3', name: 'Last Health', icon: 'anbForm3', short: 'His hands are out of his pockets. This is the last of him.', full: 'This is the last of his health, and his hands are out of his pockets. Once a quarter of it is left he does Nobody\'s Turn: you hit him and he hits you, by turns. Only a clean press lands a hit on him there.' },
    ]);
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
