'use strict';
// THE FIRE CHIEF (elite, area 5 act 2, plan 77 item 14): her moves, her rule, her mind (data and engine only). Drawn in firechief.js, effects in firechief-fx.js. Names start with frc.
//
// Fire chief of a town made of wood. Nine years, and not one fire. Then somebody walks into the square with one in his hand.
//
// HER RULE: PUT IT OUT. She can't leave a fire alone, wherever it is.
//  - anyone of yours with Burn is who she goes for, and after them Ash, the more Heat he has the likelier;
//  - her water (Full Pressure, Bucket Chain, the end of Everybody Out) puts out 2 of his Heat more unless it's blocked clean. It puts Burn out as well;
//  - a fire on her side has to be dealt with first. Burn on her, or on a friend of hers, costs her that whole turn, and then she's soaked: nothing burns her for two turns;
//  - on the Raft you can trade her one: 2 of Ash's Heat, or anybody's Burn, and it's her problem now (TR_THINGS.frcLight).
//
//   frcLadder  Ladder           four clicks and it reaches you. Then it shuts, and it's round the back of somebody
//   frcPole    Down the Pole    up the ladder, a look round, and down on you with both boots
//   frcAxe     Open Up          a door's two hinges, and then the door
//   frcJet     Full Pressure    the hose lifts one of you and keeps you up there. Then she shuts it off
//   frcChain   Bucket Chain     five neighbors, one bucket. The last one throws the bucket
//   frcDouse   Cold Shower      (somebody's on fire over there) she puts it out
//   frcFin     Everybody Out    (once, under 30%) the bell, the whole town, and the ladder with her on the end of it
//
// ---------------------------------------------------------------- FIRST: PARTS SHARED BY THE THREE ELITES OF THE RAFT (rfe)
const RFE_KINDS = new Set(['firechief', 'shipwright', 'kitefighter', 'spwork']);
// one press for everybody: a blow for each of them at the same moment (def.crash). The first takes the press and the rest are given it, as octAll and octCrash do for the elites of the open sea. (2026-12-26) It goes by def.crash alone, whoever's move it is. It used to go by RFE_KINDS, and twenty enemies who weren't in there hit two of you through a clean block
const rfeAll = (F, a, T, def) => F.living('hero').slice().sort((p, q) => !!fxHelpless(p) - !!fxHelpless(q)).map(h => sfkB(a, T, h, Object.assign({ crash: true, big: true, ranged: true }, def)));
function rfeCrash(F, a, b) {
  if (a.actor.side === 'hero' || !b.grade || a.done) return; const n0 = a.blows[a.bi]; if (!n0 || !n0.def.crash || !n0.tgt) return;          // (no tgt: ???'s blows for one of you alone. There's nobody to share it with, and asking stopped the game in Hang In There)
  const same = q => q.def.crash && !q.grade && Math.abs(q.L - n0.L) < 1e-6; let cut = false;
  for (let j = a.blows.length - 1; j >= a.bi; j--) { const q = a.blows[j]; if (same(q) && (q.tgt.down || a.blows.some((p, i) => i !== j && i >= a.bi && same(p) && p.tgt === q.tgt))) { a.blows.splice(j, 1); cut = true; } else if (same(q) && b.def.crash && Math.abs(b.L - q.L) < 1e-6 && q.tgt === b.tgt) { a.blows.splice(j, 1); cut = true; } }
  if (cut) { a.blows.forEach((q, i) => (q.i = i)); if (a.bi >= a.blows.length) { a.done = true; a.endT = b.L + a.move.end; return; } } const n = a.blows[a.bi]; a.target = n.tgt;
  if (b.def.crash && Math.abs(n.L - b.L) < 1e-6 && !n.grade) { const no = fxHelpless(n.tgt); n.pressT = no ? null : b.pressT; n.d = b.d; n.key = no ? null : b.key; n.grade = no ? 'miss' : b.grade; }
}
const rfeOut = b => b.grade === 'clean' || (b.key === 'dodge' && b.grade && b.grade !== 'miss');          // (it never touched them)
const rfeClean = a => { const P = typeof fightPresses === 'function' ? fightPresses(a) : a.blows.filter(b => b.input !== 'auto'); return P.length > 0 && P.every(b => b.grade === 'clean'); };
const RFE_B1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], RFE_ROW = { spread: 'row', mix: true, wild: true };
const rfeField = kind => { for (const k of ['', 'Act', 'Low', 'One']) if (FIGHTS[kind + k]) FIGHTS[kind + k].field = 'raftmarket'; };
// (tools/check.js loads the *-moves files in the order of their names, so what this file needs from later ones has to wait for them: the rules of the shore elites come with
// flatfoot-moves.js, which runs SFK_WAIT; what can be traded comes with trade-moves.js, and is there by the first fight)
const rfeReady = f => { if (typeof sfkFights === 'function') f(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(f); }, RFE_TRADES = {};
{ const mf0 = makeFight; makeFight = function () { if (typeof TR_THINGS !== 'undefined') for (const k in RFE_TRADES) if (!TR_THINGS[k]) TR_THINGS[k] = RFE_TRADES[k]; return mf0.apply(this, arguments); }; }
{ const fr0 = fightResolve; fightResolve = function (F, a, b) { const r = fr0.apply(this, arguments); if (!b.rfeSeen && b.grade) { b.rfeSeen = true; rfeCrash(F, a, b); } return r; }; }

// ---------------------------------------------------------------- THE FIRE CHIEF ITSELF
const FRC_LOW = 0.3, FRC_HEAT = 2, FRC_WET = 2, frcIs = u => !!u && u.kind === 'firechief';
const FRC_BT = { frcLadder: [[0.3, 0.3, 0.3, 1.0], [0.24, 0.24, 0.74, 1.3], [0.66, 0.24, 0.24, 0.8]], frcPole: [0.3, 0.75, 1.25], frcAxe: [[0.12, 0.72, 0.34], [0.6, 0.36, 0.86], [0.3, 1.0, 0.56]], frcJet: [[0.1, 0.7], [0.5, 1.15], [0.25, 1.6]], frcChain: [0, 1, 2], frcFin: [[1.02, 0.86, 1.24, 0.8], [1.24, 0.84, 0.92, 1.12], [0.9, 1.26, 0.82, 0.96]] };
const frcHot = h => !!(h.fx && h.fx.burn), frcMv = (name, prep, more) => Object.assign({ name, who: 'firechief', ranged: true, delay: 1, prep, lead: [], blows: RFE_B1, tail: [], end: 1, camTall: 130 }, more || {});
const frcRun = o => Object.assign({ at: 0.5, dur: 0.56, steps: 3, back: true }, o || {});

// four lengths. k: when each opens; the last one reaches. Then up, over, down behind somebody, and shut
function frcLadderPlan(F, a) {
  const u = a.actor, [g, h] = jgWho(F, a, 2), G = jgBeat(F, a, FRC_BT.frcLadder), k = [0.98]; for (let i = 0; i < 3; i++) k.push(k[i] + G[i]); const T1 = k[3], T2 = T1 + 0.5 + G[3], K = [[0.24, 'ldA', 0.22], [0.42, 'ldA2', 0.14, 'in'], [0.62, 'ldB', 0.18, 'out']];
  k.forEach((t, i) => K.push([t - 0.09, 'ldB0', 0.12], [t, i === 3 ? 'ldC' : 'ldB', 0.05, 'in'])); K.push([T1 + 0.16, 'ldC', 0], [T1 + 0.42, 'ldD', 0.22], [T1 + 0.62, 'ldD', 0], [T2 - 0.34, 'ldE', 0.2], [T2 - 0.12, 'ldE2', 0.16], [T2, 'ldF', 0.07, 'in'], [T2 + 0.2, 'ldF', 0]);
  const X = Math.min(u.x, Math.max(g.x, h.x) + 176); sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 8, str: 0.74, big: true, frcL: 0 }), sfkB(a, T2, h, { wt: 8, str: 0.74, big: true, frcL: 1 })], { P: [[0.2, u.x, 0], [0.72, X, 0, 'walk'], [T1 - 0.03, X, 0], [T1, X - 10, 0, 'in'], [T1 + 0.4, X, 0], [T2 - 0.05, X - 4, 0], [T2 + 0.08, X + 12, 0, 'out']], fl: [[0, 1]], lad: { k, T1, T2, g, h }, home: frcRun({ at: 0.46 }) }); stvStay(a);
}
// x: how far in front of them it stands. Up one side, down the other
function frcPolePlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, FRC_BT.frcPole), X = g.x + 50, gy = sfkGy(a, g, 1), up = 1.3, top = 1.84, T = top + w + 0.56, K = [[0.24, 'ldA', 0.22], [0.42, 'ldA2', 0.14, 'in'], [0.86, 'plA', 0.12], [0.96, 'plB', 0.07, 'in'], [up - 0.04, 'clA', 0.16]];
  for (let i = 0; i < 5; i++) K.push([up + 0.02 + i * 0.105, i & 1 ? 'clA' : 'clB', 0.09]); K.push([top + 0.08, 'tpA', 0.12, 'out'], [T - 0.56, 'tpA', 0], [T - 0.4, 'tpB', 0.14], [T - 0.33, 'slA', 0.07], [T - 0.02, 'slA', 0], [T + 0.02, 'slB', 0.04, 'in'], [T + 0.18, 'slB', 0]);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 12, str: 1.45, big: true, frcP: true })], { P: [[0.2, u.x, 0], [0.84, X + 14, gy, 'walk'], [up, X + 14, gy], [top, X + 13, gy, 'lin', 118], [T - 0.42, X + 13, gy, null, 118], [T - 0.33, X - 26, gy, null, 124], [T, g.x + 5, gy, 'in', 16], [T + 0.12, g.x + 7, gy, 'out', 12]], fl: [[0, 1]], pole: { X, gy, set: 0.96, top, T, g }, home: { at: 0.2, dur: 0.72, hop: 62, fly: true } });
}
// the low hinge, the high hinge, and the door
function frcAxePlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, p, q] = jgBeat(F, a, FRC_BT.frcAxe), gy = sfkGy(a, g, 1), T1 = 1.02 + w, T2 = T1 + p, T3 = T2 + q, X = g.x + 47, K = [[0.24, 'axR', 0.2], [0.62, 'axR', 0], [0.84, 'axA', 0.2], [T1 - 0.12, 'axA2', 0.12], [T1, 'axB', 0.06, 'in'], [T1 + 0.1, 'axB2', 0.09, 'out']];
  if (p > 0.6) K.push([T1 + 0.34, 'axW', 0.2], [T2 - 0.34, 'axW', 0]); K.push([T2 - 0.2, 'axC', Math.min(0.2, p * 0.3)], [T2 - 0.09, 'axC2', 0.09], [T2, 'axD', 0.06, 'in'], [T2 + 0.1, 'axD2', 0.09, 'out']);
  if (q > 0.6) K.push([T2 + 0.36, 'axW', 0.22], [T3 - 0.36, 'axW', 0]); K.push([T3 - 0.16, 'kkA', Math.min(0.18, q * 0.36)], [T3 - 0.06, 'kkA2', 0.08], [T3, 'kkB', 0.05, 'in'], [T3 + 0.16, 'kkB', 0]);
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 6, str: 0.46, frcA: 0 }), sfkB(a, T2, g, { wt: 6, str: 0.46, frcA: 1 }), sfkB(a, T3, g, { wt: 9, str: 0.72, big: true, frcA: 2 })], { P: [[0.22, u.x, 0], [0.8, X + 10, gy, 'walk'], [T1 - 0.06, X + 12, gy], [T1, X, gy, 'in'], [T2 - 0.08, X + 7, gy], [T2, X - 2, gy, 'in'], [T3 - 0.08, X + 16, gy], [T3, X + 2, gy, 'in'], [T3 + 0.2, X + 8, gy, 'out']], fl: [[0, 1]], heft: [[0.84, T1 - 0.24], [T1 + 0.34, T2 - 0.34], [T2 + 0.36, T3 - 0.36]], home: frcRun({ at: 0.36 }) });
}
// on: the water. up: how long they're kept up there. off: she shuts it off, and it's always as long as this to the floor
const FRC_DROP = 0.46;
function frcJetPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, up] = jgBeat(F, a, FRC_BT.frcJet), on = 0.92 + w, T1 = on + 0.16, off = T1 + 0.3 + up, T2 = off + FRC_DROP, X = Math.min(u.x, g.x + 190), K = [[0.26, 'jtA', 0.24], [0.5, 'jtB', 0.18], [on - 0.16, 'jtB', 0], [on - 0.02, 'jtB2', 0.13], [on + 0.05, 'jtC', 0.06, 'out'], [T1 + 0.3, 'jtD', 0.26]];
  for (let t = T1 + 0.52, i = 0; t < off - 0.12; t += 0.2, i++) K.push([t, i & 1 ? 'jtD' : 'jtD2', 0.18]); K.push([off, 'jtE', 0.07, 'in'], [T2, 'jtE', 0], [T2 + 0.2, 'jtF', 0.18]);
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 7, str: 0.7, big: true, frcJ: 1, el: 'water' }), sfkB(a, T2, g, { wt: 8, str: 0.72, big: true, frcJ: 2 })], { P: [[0.2, u.x, 0], [0.62, X, 0, 'walk'], [on, X, 0], [on + 0.14, X + 9, 0, 'out'], [off, X + 7, 0], [off + 0.12, X, 0]], fl: [[0, 1]], jet: { on, T1, off, T2, g }, home: frcRun({ at: 0.44 }),
    carry: (h, s, w2, A) => { const J = A.sf.jet; if (!J || h !== J.g || s < J.T1 || s > J.T2 + 0.3 || !A.blows[1] || !A.blows[0].grade || h.down) return null; const q = clamp((s - J.T1) / 0.34, 0, 1), f = clamp((s - J.off) / FRC_DROP, 0, 1), k = easeOut(q) * (1 - f * f), b = s < J.off ? Math.sin(s * 11) : 0; return k <= 0 ? null : { dx: -12 * easeOut(q) * (1 - f * f * 0.6), up: 62 * k + 4 * b * q, roll: s < J.off ? 7 * Math.sin(s * 7) * q : -16 * f * (1 - f), piv: 20 }; } });
}
// N neighbors, from her side to theirs. d: how long each hand takes. drop: whose fingers are cold, look: who has to look in it
function frcChainPlan(F, a) {
  const u = a.actor, g = sfkOne(a), n = jgBeat(F, a, FRC_BT.frcChain), N = 5, d = 0.2, T0 = 1.25, hop = [], K = [[0.24, 'blA', 0.2], [0.36, 'blB', 0.08, 'in'], [0.5, 'blA', 0.1], [0.62, 'blB', 0.08, 'in'], [0.76, 'blA', 0.1], [0.9, 'ptA', 0.18]]; let t = T0;
  for (let i = 0; i < N; i++) { hop.push(t); t += d + (n === 1 && i === 2 ? 0.62 : 0) + (n === 2 && i === 1 ? 0.55 : 0) + (n === 2 && i === 3 ? 0.5 : 0); } const th = t + 0.34, T = th + 0.4; K.push([T0, 'ptA', 0], [T0 + 0.3, 'ptB', 0.2], [th - 0.1, 'ptB', 0], [th, 'ptC', 0.1, 'out'], [T + 0.2, 'ptC', 0]);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 10, str: 1.35, big: true, frcC: true, el: 'water' })], { P: [[0, u.x, 0]], fl: [[0, 1]], chain: { hop, n, d, th, T, g }, home: null }); stvStay(a);
}
// somebody's on fire: her, or a friend of hers
function frcDousePlan(F, a) { const u = a.actor, f = a.frcFor && a.frcFor !== u ? a.frcFor : null; a.sf = { K: [], P: [[0, u.x, 0]], fl: [[0, 1]], douse: { on: 0.62, off: 1.36, f }, home: null }; }

// EVERYBODY OUT. up: the ladder goes up into the dark, and so does she; w: the water takes hold; T: each time round; TT: the top; TF: down
const FRC_FT = { bell: [0.34, 0.58, 0.82, 1.06], lad: 1.3, run: 1.66, top: 2.5, w: 3.0 };
function frcFinPlan(F, a) {
  const u = a.actor, R = sfkRow(F), G = jgBeat(F, a, FRC_BT.frcFin), W = foeWild(R.H, 5, F.rng), T = [4.0]; for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((q, j) => W.indexOf(q) !== j); if (i >= 0) W[i] = h; } for (const g of G) T.push(T[T.length - 1] + g);
  const TT = T[4] + 0.95, TF = TT + 0.9 + 0.3 * F.rng(), L = T.map((t, i) => sfkB(a, t, W[i], { wt: 7, str: 0.56, big: true, ranged: true, frcR: i })).concat(rfeAll(F, a, TF, { wt: 15, str: 1.4, frcF: true, el: 'water' }));
  const B = { x: Math.min(R.x1 + 132, 372), y: R.cy + 2 }, K = [[0.24, 'blA', 0.2]]; FRC_FT.bell.forEach(t => K.push([t, 'blB', 0.07, 'in'], [t + 0.13, 'blA', 0.1])); K.push([FRC_FT.lad - 0.06, 'plA', 0.14], [FRC_FT.lad + 0.04, 'plB', 0.07, 'in']); for (let i = 0; i < 8; i++) K.push([FRC_FT.run + i * 0.105, i & 1 ? 'clA' : 'clB', 0.09]);
  K.push([FRC_FT.top + 0.08, 'tpA', 0.12, 'out'], [FRC_FT.w - 0.2, 'rdN', 0.16], [FRC_FT.w, 'rdN', 0], [FRC_FT.w + 0.16, 'rdA', 0.08, 'out'], [FRC_FT.w + 0.5, 'rdB', 0.2]);
  T.forEach((t, i) => { const ax = i % 2 === 0; K.push([t - 0.3, ax ? 'raA' : 'rbA', 0.2], [t - 0.08, ax ? 'raA2' : 'rbA2', 0.12], [t, ax ? 'raB' : 'rbB', 0.06, 'in'], [t + 0.14, ax ? 'raB2' : 'rbB2', 0.1, 'out'], [t + 0.34, 'rdB', 0.18]); });
  K.push([TT - 0.2, 'rdB', 0], [TT, 'lnA', 0.2], [TF - 0.5, 'lnA', 0], [TF - 0.4, 'lnB', 0.1, 'in'], [TF - 0.02, 'lnB', 0], [TF + 0.04, 'slB', 0.04, 'in']);
  sfkSet(F, a, K, L, { P: [[0.2, u.x, 0], [FRC_FT.lad - 0.08, B.x + 14, B.y - u.y, 'walk'], [FRC_FT.run - 0.04, B.x + 13, B.y - u.y], [FRC_FT.top, B.x + 13, B.y - u.y, 'lin', 170], [TF - 0.42, B.x, B.y - u.y, null, 172], [TF, R.cx + 16, B.y - u.y, 'in', 0], [TF + 0.5, R.cx + 16, B.y - u.y], [TF + 1.2, R.x1 + 44, B.y - u.y, 'step']], fl: [[0, 1]], low: true, B, T, TT, TF, W, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy }, home: { at: 1.5, dur: 0.76, hop: 80, fly: true } }); stvStay(a);
}
Object.assign(MOVES, {
  frcLadder: frcMv('Ladder', frcLadderPlan, Object.assign({ delay: 1.1, tail: [[0.4, 'ldG', 0.18], [0.66, 'idle', 0.2]], end: 1.08 }, RFE_ROW)),
  frcPole: frcMv('Down the Pole', frcPolePlan, { delay: 1.1, tail: [[0.18, 'slB', 0], [0.34, 'jpA', 0.12, 'out'], [0.6, 'jpA', 0], [0.9, 'jpB', 0.1, 'in'], [1.16, 'idle', 0.22]], end: 1.18, camTall: 206 }),
  frcAxe: frcMv('Open Up', frcAxePlan, { tail: [[0.34, 'axR', 0.18], [0.86, 'axR', 0], [1.04, 'idle', 0.2]], end: 1.06 }),
  frcJet: frcMv('Full Pressure', frcJetPlan, { delay: 1.1, tail: [[0.3, 'jtF', 0.2], [0.46, 'idle', 0.2]], end: 1.02, camTall: 150 }),
  frcChain: frcMv('Bucket Chain', frcChainPlan, { delay: 1.05, tail: [[0.36, 'ptC', 0], [0.7, 'idle', 0.26]], end: 1.1 }),
  frcDouse: { name: 'Cold Shower', who: 'firechief', ranged: true, bare: true, delay: 0.95, prep: frcDousePlan, lead: [[0.24, 'dsA', 0.2], [0.56, 'dsB', 0.2], [0.7, 'dsC', 0.08, 'out'], [1.0, 'dsC2', 0.2], [1.3, 'dsC', 0.2], [1.5, 'dsD', 0.14], [1.7, 'dsE', 0.12], [1.84, 'dsD', 0.1], [2.1, 'idle', 0.2]], blows: [], tail: [], end: 2.14, camTall: 150 },
  frcFin: Object.assign(frcMv('Everybody Out', frcFinPlan, { delay: 1.5, tail: [[0.6, 'slB', 0], [1.0, 'fnA', 0.3], [1.46, 'fnA', 0], [1.6, 'jpA', 0.12, 'out'], [2.1, 'jpA', 0], [2.28, 'jpB', 0.08, 'in'], [2.54, 'idle', 0.24]], end: 2.56, camTall: 262 }), RFE_ROW),
});
KITS.firechief = { name: 'The Fire Chief', art: 'firechief', elite: true, hp: 3600, stats: { str: 90, mag: 48, def: 26, res: 26, spd: 26, eva: 0 }, stagger: 66, weak: ['storm'], resist: ['water'], pickY: 56, hvNo: true, trFav: 'fx',
  moves: ['frcLadder', 'frcPole', 'frcAxe', 'frcJet', 'frcChain', 'frcDouse', 'frcFin'],
  ai: (F, u) => {
    const lit = frcHot(u) || F.living('enemy').some(e => e !== u && !e.off && frcHot(e)); if (lit) return sfkSay(u, 'frcDouse'); if (u.hp <= u.hpMax * FRC_LOW && !u.mem.low) { u.mem.low = true; return sfkSay(u, 'frcFin'); }
    if (!u.mem.n) return sfkSay(u, ['frcLadder', 'frcPole', 'frcJet'][Math.floor(F.rng() * 3)]); const H = F.living('hero'), hot = H.some(h => frcHot(h) || (h.heat || 0) >= 5);
    return sfkPick(F, u, [['frcLadder', 1], ['frcPole', 1], ['frcAxe', 1], ['frcJet', hot ? 1.9 : 0.8], ['frcChain', hot ? 1.3 : 0.8]]);
  } };
{
  // whoever's burning, and then whoever's hottest
  const pick = (F, t) => { const L = F.living('hero').filter(h => !h.off), b = L.find(frcHot); if (b) return b; const h = L.find(q => (q.heat || 0) >= 4); return h && F.rng() < 0.3 + 0.05 * h.heat ? h : t; };
  const fs0 = fightStart; fightStart = function (F, actor, id, target) {
    const his = frcIs(actor); if (actor.frcWet > 0 && id !== 'frcDouse') actor.frcWet--; if (his && target && target.side === 'hero' && id !== 'frcFin') target = pick(F, target); const r = fs0.call(this, F, actor, id, target), a = F.act; if (!his || !a || a.actor !== actor) return r;
    if (id === 'frcDouse') { const f = frcHot(actor) ? actor : F.living('enemy').find(e => e !== actor && !e.off && frcHot(e)) || actor; a.frcFor = f; a.frcAt = a.t0 + 0.86; if (a.sf && a.sf.douse) a.sf.douse.f = f === actor ? null : f; } return r;
  };
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const a = F.act; if (a && a.frcAt && F.t >= a.frcAt && frcIs(a.actor)) { a.frcAt = null; const f = a.frcFor || a.actor; for (const q of [f, a.actor]) if (frcHot(q)) { delete q.fx.burn; fightEmit(F, 'fxEnd', { unit: q, id: 'burn', how: 'cure' }); } f.frcWet = FRC_WET; a.actor.frcWet = FRC_WET; fightEmit(F, 'frcDoused', { unit: f, by: a.actor }); }
    return fu0.apply(this, arguments);
  };
  const af0 = fightAfflict; fightAfflict = function (F, u, id) { if (id === 'burn' && u && u.frcWet > 0 && !u.down) { fightEmit(F, 'fxBlocked', { unit: u, id, why: 'immune' }); return null; } return af0.apply(this, arguments); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, first = frcIs(u) && b.grade && !b.frcSeen, h = b.tgt || a.target; if (first) b.frcSeen = true;
    if (first && b.def.frcJ === 1 && rfeOut(b)) sfkCut(a, b, [[0.1, 'jtE', 0.08], [0.3, 'jtF', 0.2], [0.5, 'idle', 0.2]], 1.0, { jet: Object.assign({}, a.sf.jet, { cut: b.L - a.t0 }) });          // (behind their guard: there's nobody to lift)
    const r = fr0.apply(this, arguments); if (!first || !h || h.down) return r;
    if ((b.def.frcJ === 1 || b.def.frcC || b.def.frcF) && !rfeOut(b)) { if (frcHot(h)) { delete h.fx.burn; fightEmit(F, 'fxEnd', { unit: h, id: 'burn', how: 'cure' }); } const n = Math.min(h.heat || 0, FRC_HEAT); if (n > 0) h.heat -= n; fightEmit(F, 'frcOut', { unit: h, n }); } return r;
  };
  // on the Raft everything's for swapping, and that goes for a fire
  RFE_TRADES.frcLight = { name: 'A fire', icon: { pal: { a: '#6c1808', b: '#e85818', c: '#ffb040', d: '#fff4b0' }, rows: ['...b...', '..bb...', '.bbcb..', '.bccb.b', 'bccdcbb', 'bcdddcb', '.bcdcb.', '..aaa..'] }, foes: true, can: (F, a, b) => frcIs(b) && !(b.frcWet > 0) && !frcHot(b) && (frcHot(a) || (a.heat || 0) >= 2), go(F, a, b) { if (frcHot(a)) trMoveFx(a, b, ['burn']); else { a.heat -= 2; fightAfflict(F, b, 'burn', { by: a }); } }, note: () => 'LOSES A TURN', hint: 'Pass Burn or 1 ember of Heat to the Fire Chief. She spends her next turn putting it out', done: 'IT IS HER FIRE NOW' };
  rfeReady(() => {
  sfkFights('firechief', 'The Fire Chief', { low: 0.29, x: 470 }); rfeField('firechief');
  SFK_STAT.push((F, u, add) => { if (frcIs(u)) add('frcDuty'); if (u.frcWet > 0 && !u.down) add('frcWet', u.frcWet); });
  SFK_AUTO.push((F, u, id, m, t) => { if (!frcIs(t) || t.frcWet > 0 || frcHot(t)) return 0; return (m.blows || []).some(b => b.inflict && b.inflict.id === 'burn') ? 14 : 0; });
  sfkGloss([
    { id: 'frcDuty', name: 'Fire Duty', icon: 'frcDuty', short: 'She attacks anything that burns. If she has Burn, she loses a turn putting it out.', full: 'The Fire Chief attacks fighters with Burn, or {hero} when he has high Heat. Her water puts out 1 more ember of his Heat unless he blocks it clean or dodges it. If she has Burn herself, she uses her whole turn to put it out. Trade can also pass her a fire.' },
    { id: 'frcWet', name: 'Soaked', icon: 'frcWet', short: 'Dripping wet. Cannot be given Burn. The number is how many turns that lasts.', full: 'The Fire Chief just turned the hose on a fire. Whoever got wet cannot be given Burn until this runs out.' },
  ]);
  });
}

// (2026-12-24) EVERYBODY OUT gathers. One end of the hose goes on a pump, and she stamps on it and rings the bell, quicker and quicker. FRC_PUMP: each stamp, and how long the water takes to get round to the reel.
// frcSwell: how full the reel is, 0 to 1 (and a jump each time). It runs down all through the ladder, and at the top she holds it shut and it fills up again
const FRC_PUMP = [[-1.76, 0.42], [-1.34, 0.38], [-0.99, 0.33], [-0.7, 0.29], [-0.46, 0.25], [-0.24, 0.2]], frcSwell = (s, S) => { let n = 0, j = 0; for (const [t, d] of FRC_PUMP) { const z = s - t - d; if (z < 0) break; n += 1 / 6; j = 0.3 * Math.exp(-z * 8) * Math.cos(z * 26); } const Q = (S && S.TT) || 1e9, G = S && S.TF ? S.TF - 0.42 : 1e9; if (s > Q) { const k = clamp((s - Q - 0.08) / (G - Q - 0.08), 0, 1); return s < G ? 1.35 * Math.pow(k, 1.2) + 0.16 * k * Math.sin(s * 44) : 1.35 * Math.max(0, 1 - (s - G) / 0.4); } return s > FRC_FT.w ? n * (1 - clamp((s - FRC_FT.w) / Math.max(0.5, ((S && S.TT) || 9) - FRC_FT.w), 0, 1)) : Math.max(0, n + j); };
GATHER.frcFin = { B: 2.35, tint: '#0a1226', dark: 0.36, go: 0, cam: { pad: 70, x1: 590, z: 1.36, in: 1.05, up: 74 }, K: [[-2.1, 'pm0', 0.16], [-1.98, 'pm0', 0]].concat(...FRC_PUMP.map(([s], i) => [[s - 0.09, 'pmA', i ? Math.min(0.15, (s - FRC_PUMP[i - 1][0]) * 0.42) : 0.13, 'out'], [s, 'pmB', 0.07, 'in']]), [[-0.03, 'pmC', 0.09, 'out'], [0.06, 'pmC', 0]]) };
