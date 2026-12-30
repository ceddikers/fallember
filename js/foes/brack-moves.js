'use strict';
// BRACK, TWO O'CLOCK (area 5 act 2's boss, docs/plan/82, section 3.1; 2026-12-25): his moves, his two rules, his mind (data and engine only). Drawn in brack.js and brack2.js, effects in
// brack-fx.js and brack2-fx.js. Everything of his starts with brc.
//
// Whatever he touches goes to salt. It started with the water. Now it's most of him.
//
// RULE 1, THE BLADE BREAKS (u.brcOut). Block a heavy one clean and the sword shatters (second half: his arm). Until his next turn everything hits him a third harder. Then he draws another,
//   and it's a different shape (u.brcK).
// RULE 2, SALT ON YOU (h.brcSalt, 0 to 3). Anything of his that isn't blocked clean leaves a step of it (two in the second half). Your next turn comes 6% later for each step you've got. A clean
//   block cracks one off, and the bits hurt him. On the Raft you can hand a step to somebody else (RFE_TRADES.brcSalt).
//
// FIRST HALF (brack-moves.js)
//   brcDraw     Draw            down on one knee, the handle in the water, and up. It's the same movement as the cut      heavy
//   brcShore    Long Shore      the point goes along the floor, and a row of spikes stands up behind it
//   brcBrittle  Brittle         three cuts. It breaks on you every time, and grows back longer                             the last is heavy
//   brcWalk     Walk on It      off the edge, round behind you on the water, up the side of a wave and off the top
//   brcHand     Handful         a handful, straight up. It comes down as needles
//   brcThru     Through It      a wall of water, and it stands there, and he comes through it                              heavy
//   brcTide     LOW TIDE        (half) he drops the handle, and the whole canal goes white
// SECOND HALF (brack2-moves.js): brcPillar, brcBoth, brcLeft, brcKnees, brcWhite, and brcSea, DEAD SEA (once, at 25%)
const BRC_HALF = 0.65, BRC_LAST = 0.25, BRC_OPEN = 1.33, BRC_LATE = 0.06, BRC_STEPS = 3, BRC_BITS = 34, brcIs = u => !!u && u.kind === 'brack', brcHim = F => F && F.units.find(brcIs);
const BRC_BT = { brcDraw: [0.05, 0.5, 1.0], brcShore: [[0, 0.6, 0.5], [0, 0.5, 0.92], [0.28, 0.78, 0.48]], brcBrittle: [[0, 0.72, 1], [0, 0.55, 1.05], [0.25, 0.86, 0.8]], brcWalk: [[0, 0.52], [0, 0.96], [0.2, 0.7]], brcHand: [[0, 0.5, 0.5, 0.72], [0, 0.66, 0.46, 0.5], [0.24, 0.48, 0.8, 0.46]], brcThru: [0.05, 0.65, 1.1] };
const BRC_LEN = 50,          // (how long the salt is with nothing on it: here and not in brack.js, so that the fight can be played without drawing)
  BRC_B1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], BRC_ROW = { spread: 'row', mix: true, wild: true }, brcReady = f => { if (typeof sfkFights === 'function' && typeof RFE_TRADES !== 'undefined') f(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(f); };
const brcMv = (name, prep, more) => Object.assign({ name, who: 'brack', ranged: true, delay: 1, prep, lead: [], blows: BRC_B1, tail: [], end: 1, camTall: 176 }, more || {}), brcRow = (name, prep, more) => Object.assign(brcMv(name, prep, more), BRC_ROW), brcHome = o => Object.assign({ at: 0.55, dur: 0.6, hop: 44, back: true }, o || {});
const brcIn = (L, hx = 34) => hx + 5 + L * 0.6;          // (how far off he stands so that it's the blade that's in you, and not the hilt)

// DRAW. w: how long he stays down there
function brcDrawPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, BRC_BT.brcDraw), T = 1.24 + w, L = [66, 58, 74][u.brcK || 0], X = g.x + brcIn(L, 31), gy = sfkGy(a, g, 1), had = u.brcWas ? 0 : BRC_LEN;
  sfkSet(F, a, [[0.12, 'crA', 0.12], [0.3, 'rn', 0.12], [0.6, 'rn', 0], [0.76, 'knA', 0.12, 'out'], [T - 0.3, 'knA', 0], [T - 0.12, 'knB', 0.16], [T, 'upC', 0.07, 'in'], [T + 0.13, 'upT', 0.1, 'out']], [sfkB(a, T, g, { wt: 13, str: 1.6, big: true, brcHv: true, brcD: true })],
    { P: [[0.14, u.x, 0], [0.62, X + 74, gy, 'walk'], [0.98, X + 12, gy, 'out'], [T - 0.13, X + 14, gy], [T, X, gy, 'in'], [T + 0.16, X - 5, gy, 'out', 26], [T + 0.42, X - 6, gy, 'in', 0]], fl: [[0, 1]], blK: [[0, had], [0.5, had], [0.8, 0], [T - 0.12, 0], [T - 0.02, L]], blE: L, heft: [[1.02, T - 0.12]], kd: { m: 'draw', T, X, g, gy }, home: brcHome({ at: 0.7 }) });
}
// LONG SHORE. The cut's out of the way a third of a second before the last spike of the row stands up
const BRC_RUN = 0.36;
function brcShorePlan(F, a) {
  const u = a.actor, R = sfkRow(F), W = jgWho(F, a, 3), G = jgBeat(F, a, BRC_BT.brcShore), T = [1.5 + G[0]]; T.push(T[0] + G[1], T[0] + G[1] + G[2]); const X = Math.min(u.x - 30, R.x1 + 176), K = [[0.12, 'crA', 0.12], [0.3, 'wk', 0.14], [0.74, 'wk', 0]], P = [[0.14, u.x, 0], [0.8, X, 0, 'walk']], c = T.map(t => t - BRC_RUN);
  K.push([c[0] - 0.26, 'drA', 0.16], [c[0] - 0.1, 'drA2', 0.12], [c[0], 'drB', 0.07, 'in'], [c[0] + 0.1, 'drT', 0.1, 'out'], [c[1] - 0.2, 'drD', 0.16], [c[1] - 0.09, 'drD2', 0.09], [c[1], 'drE', 0.07, 'in'], [c[1] + 0.1, 'drE', 0], [c[2] - 0.2, 'drA', 0.16], [c[2] - 0.09, 'drA2', 0.08], [c[2], 'drB', 0.07, 'in'], [c[2] + 0.12, 'drT', 0.12, 'out']);
  P.push([c[0] - 0.1, X + 8, 0], [c[0], X - 14, 0, 'in'], [c[1] - 0.09, X - 12, 2, null, 0, 12], [c[1], X - 30, 2, 'in'], [c[2] - 0.09, X - 24, -2, null, 0, 26], [c[2], X - 48, -2, 'in'], [c[2] + 0.2, X - 54, -2, 'out']);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], { wt: i === 2 ? 9 : 7, str: i === 2 ? 0.72 : 0.56, big: true, brcS: i })), { P, fl: [[0, 1]], turn: [[c[2] - 0.34, c[2] - 0.09, -1]], kd: { m: 'shore', T, W, c, X: [X - 14, X - 30, X - 48] }, home: brcHome({ at: 0.36 }) }); stvStay(a);
}
// BRITTLE. Longer every time, so he's further off every time
const BRC_BL = [42, 66, 100];
function brcBrittlePlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), G = jgBeat(F, a, BRC_BT.brcBrittle), T = [1.02 + G[0]]; T.push(T[0] + G[1], T[0] + G[1] + G[2]); const x = [W[0].x + brcIn(42, 33), W[1].x + brcIn(66, 34), W[2].x + brcIn(100, 47)], y = W.map(h => sfkGy(a, h, 1));
  sfkSet(F, a, [[0.12, 'crA', 0.12], [0.28, 'rn', 0.12], [T[0] - 0.34, 'rn', 0], [T[0] - 0.2, 'b1A', 0.12], [T[0] - 0.08, 'b1A2', 0.09], [T[0], 'b1C', 0.06, 'in'], [T[0] + 0.1, 'b1T', 0.1, 'out'], [T[1] - 0.24, 'b2A', 0.18], [T[1] - 0.09, 'b2A2', 0.12], [T[1], 'b2C', 0.07, 'in'], [T[1] + 0.1, 'b2T', 0.1, 'out'], [T[1] + 0.22, 'b2T', 0], [T[2] - 0.34, 'b3A', 0.2], [T[2] - 0.1, 'b3A2', 0.14], [T[2], 'b3C', 0.07, 'in'], [T[2] + 0.14, 'b3T', 0.1, 'out']],
    [sfkB(a, T[0], W[0], { wt: 7, str: 0.52, big: true, brcB: 0 }), sfkB(a, T[1], W[1], { wt: 8, str: 0.6, big: true, brcB: 1 }), sfkB(a, T[2], W[2], { wt: 12, str: 1, big: true, brcB: 2, brcHv: true })],
    { P: [[0.14, u.x, 0], [T[0] - 0.1, x[0] + 14, y[0], 'walk'], [T[0], x[0], y[0], 'in'], [T[1] - 0.12, x[1] + 12, y[1], null, 0, 34], [T[1], x[1], y[1], 'in'], [T[1] + 0.16, x[1], y[1]], [T[2] - 0.32, x[2] + 40, y[2], 'out', 0, 18], [T[2] - 0.08, x[2] + 44, y[2]], [T[2], x[2], y[2], 'in'], [T[2] + 0.16, x[2] - 8, y[2], 'out']], fl: [[0, 1]], turn: [[T[0] + 0.12, T[1] - 0.12, -1]], blK: [[0, 50], [T[0] - 0.3, 42], [T[0], 42], [T[0] + 0.02, 7], [T[1] - 0.26, 7], [T[1] - 0.08, 66], [T[1], 66], [T[1] + 0.02, 7], [T[2] - 0.38, 7], [T[2] - 0.08, 100], [T[2], 100], [T[2] + 0.02, 8]], blE: 8, heft: [[T[2] - 0.32, T[2] - 0.1]], kd: { m: 'brittle', T, W }, home: brcHome({ at: 0.5 }) }); stvStay(a);
}
// WALK ON IT. Behind the lot of you, up the wave at the far end, and down
function brcWalkPlan(F, a) {
  const u = a.actor, R = sfkRow(F), W = jgWho(F, a, 2), G = jgBeat(F, a, BRC_BT.brcWalk), T1 = 1.9 + G[0], T2 = T1 + G[1], WX = Math.max(46, R.x0 - 108), back = Math.min(...R.H.map(h => h.y)) - u.y - 26, x1 = W[0].x - brcIn(50, 34), x2 = W[1].x - brcIn(50, 33), y1 = sfkGy(a, W[0], 1), y2 = sfkGy(a, W[1], 1), K = [[0.12, 'crA', 0.12], [0.24, 'lpA', 0.1, 'out'], [0.44, 'rn', 0.12], [1.44, 'rn', 0], [1.58, 'jpA', 0.12, 'out'], [T1 - 0.1, 'jpA', 0], [T1, 'b2C', 0.07, 'in'], [T1 + 0.1, 'b2T', 0.1, 'out'], [T2 - 0.24, 'b1A', 0.16], [T2 - 0.09, 'b1A2', 0.1], [T2, 'b1C', 0.06, 'in'], [T2 + 0.12, 'b1T', 0.1, 'out']];
  sfkSet(F, a, K, [sfkB(a, T1, W[0], { wt: 10, str: 0.95, big: true, back: true, brcW: 0 }), sfkB(a, T2, W[1], { wt: 9, str: 0.8, big: true, back: true, brcW: 1 })],
    { P: [[0.14, u.x, 0], [0.4, u.x - 44, back, 'lin', 0, 26], [1.12, WX + 58, back, 'lin'], [1.42, WX + 6, back * 0.3, 'lin', 64], [1.54, WX + 12, 0, 'out', 92], [T1 - 0.2, lerp(WX, x1, 0.72), y1, null, 118], [T1, x1, y1, 'in', 0], [T2 - 0.12, x2 - 14, y2, null, 0, 16], [T2, x2, y2, 'in'], [T2 + 0.16, x2 + 6, y2, 'out']], fl: [[0, 1], [1.46, 0], [T2 + 1.12, 1]], kd: { m: 'walk', T1, T2, WX, back, off: 0.4, up: 1.12 }, home: { at: 0.42, dur: 0.72, hop: 96, fly: true } }); stvStay(a);
}
// HANDFUL. Every one of them comes when he brings his hand down
function brcHandPlan(F, a) {
  const u = a.actor, R = sfkRow(F), W = foeWild([sfkOne(a)].concat(R.H.filter(h => h !== sfkOne(a))), 4, F.rng), G = jgBeat(F, a, BRC_BT.brcHand), go = 1.0, T = [1.62 + G[0]]; for (let i = 1; i < 4; i++) T.push(T[i - 1] + G[i]); const X = Math.min(u.x - 20, R.x1 + 150), K = [[0.12, 'crA', 0.12], [0.3, 'rn', 0.12], [0.5, 'rn', 0], [0.68, 'haA', 0.14], [0.84, 'haA2', 0.12], [go, 'haB', 0.09, 'in'], [go + 0.22, 'haB', 0], [go + 0.4, 'haE', 0.16]];
  T.forEach((t, i) => { const l = i === 3; if (l) K.push([t - 0.22, 'haB', 0.16], [t, 'drE', 0.1, 'in'], [t + 0.18, 'drE', 0]); else K.push([t - 0.14, 'haC', 0.12], [t, 'haD', 0.07, 'in'], [t + 0.12, 'haE', 0.12]); });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], { wt: i === 3 ? 10 : 6, str: i === 3 ? 0.78 : 0.46, big: true, brcN: i })), { P: [[0.14, u.x, 0], [0.58, X + 30, 0, 'walk'], [0.76, X, 0, 'out'], [go - 0.02, X, 0], [go + 0.1, X, 0, 'out', 18], [go + 0.26, X, 0, 'in', 0], [T[3] - 0.24, X, 0], [T[3] - 0.1, X - 4, 0, 'out', 22], [T[3], X - 10, 0, 'in', 0]], fl: [[0, 1]], kd: { m: 'hand', T, W, go, X }, home: brcHome({ at: 0.44 }) }); stvStay(a);
}
// THROUGH IT. You can see him through it, going back to get a run at it
function brcThruPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, BRC_BT.brcThru), gy = sfkGy(a, g, 1), WX = g.x + 118, X = g.x + 78, up = 0.92, T = 1.74 + w;
  sfkSet(F, a, [[0.12, 'crA', 0.12], [0.28, 'rn', 0.12], [0.5, 'rn', 0], [0.66, 'wlA', 0.14], [0.8, 'wlA', 0], [up, 'wlB', 0.1, 'in'], [up + 0.24, 'wlB', 0], [up + 0.46, 'thA', 0.2], [T - 0.2, 'thA', 0], [T - 0.08, 'thB', 0.08, 'in'], [T + 0.1, 'thB', 0], [T + 0.24, 'ldA', 0.12]], [sfkB(a, T, g, { wt: 14, str: 1.65, big: true, brcHv: true, brcT: true })],
    { P: [[0.14, u.x, 0], [0.6, WX + 34, gy, 'walk'], [up, WX + 34, gy], [up + 0.5, WX + 92, gy, null, 0, 14], [T - 0.24, WX + 100, gy, 'lin'], [T, X, gy, 'in', 4], [T + 0.08, X, gy, null, 4], [T + 0.26, X - 16, gy, 'out', 0]], fl: [[0, 1]], blK: [[0, 50], [up + 0.4, 50], [T - 0.3, 62], [T, 62]], blE: 62, heft: [[up + 0.54, T - 0.22]], kd: { m: 'thru', T, WX, up, g, gy, y: g.y }, home: brcHome({ at: 0.62 }) });
}
// LOW TIDE. dr: he lets go of it. wh: it's in. full: and that's the canal
const BRC_TD = { look: 0.5, dr: 1.5, wh: 1.86, full: 3.5, two: 3.1, end: 5.3 };
function brcTidePlan(F, a) { const u = a.actor, q = BRC_TD; F.brcTideT = a.t0; a.sf = { K: [], P: [[0, u.x, 0], [q.end, u.x, 0]], fl: [[0, 1]], blK: [[0, u.brcWas || u.brcOut ? 0 : BRC_LEN], [0.7, u.brcWas || u.brcOut ? 0 : BRC_LEN], [1.1, 0]], kd: { m: 'tide' }, home: null }; }
Object.assign(MOVES, {
  brcDraw: brcMv('Draw', brcDrawPlan, { delay: 1.05, tail: [[0.3, 'upT', 0], [0.5, 'upR', 0.18], [0.7, 'crA', 0.12], [0.84, 'jpB', 0.1, 'out'], [1.26, 'crA', 0.12], [1.5, 'idle', 0.22]], end: 1.5 }),
  brcShore: brcRow('Long Shore', brcShorePlan, { delay: 1.05, tail: [[0.2, 'drT', 0], [0.36, 'crA', 0.14], [0.5, 'jpB', 0.1, 'out'], [0.92, 'crA', 0.12], [1.16, 'idle', 0.22]], end: 1.18 }),
  brcBrittle: brcRow('Brittle', brcBrittlePlan, { delay: 1.1, tail: [[0.34, 'b3T', 0], [0.52, 'crA', 0.14], [0.64, 'jpB', 0.1, 'out'], [1.06, 'crA', 0.12], [1.3, 'idle', 0.22]], end: 1.32 }),
  brcWalk: brcRow('Walk on It', brcWalkPlan, { delay: 1.05, tail: [[0.28, 'b1T', 0], [0.42, 'crA', 0.12], [0.54, 'lpA', 0.1, 'out'], [1.04, 'lpA', 0], [1.14, 'crA', 0.1], [1.4, 'idle', 0.22]], end: 1.42 }),
  brcHand: brcRow('Handful', brcHandPlan, { delay: 1.05, tail: [[0.24, 'drE', 0], [0.42, 'crA', 0.14], [0.56, 'jpB', 0.1, 'out'], [0.98, 'crA', 0.12], [1.24, 'idle', 0.22]], end: 1.26, camTall: 210 }),
  brcThru: brcMv('Through It', brcThruPlan, { delay: 1.1, tail: [[0.44, 'ldA', 0], [0.6, 'crA', 0.12], [0.72, 'jpB', 0.1, 'out'], [1.16, 'crA', 0.12], [1.42, 'idle', 0.22]], end: 1.44, camTall: 200 }),
  brcTide: { name: 'LOW TIDE', who: 'brack', ranged: true, bare: true, delay: 0.7, prep: brcTidePlan, lead: [[BRC_TD.look, 'tdA', 0.4], [1.34, 'tdA', 0], [BRC_TD.dr, 'tdB', 0.12], [2.5, 'tdB', 0], [2.9, 'tdC', 0.36, 'in'], [BRC_TD.two + 0.1, 'tdD', 0.14, 'out'], [4.3, 'tdD', 0], [4.9, 'idle', 0.5]], blows: [], tail: [], end: BRC_TD.end, camTall: 240 },
});
const brcPhaseMove = (F, u) => !F.brcHalf && !u.mem.tide && u.hp / u.hpMax <= BRC_HALF ? 'brcTide' : null;
KITS.brack = { name: 'Brack', art: 'brack', boss: true, hp: 43000, stats: { str: 112, mag: 60, def: 24, res: 26, spd: 29, eva: 0 }, stagger: 100, weak: ['fire', 'earth'], resist: ['water', 'ice'], immune: ['frozen', 'sleep', 'confused', 'stun', 'doom'], pickY: 84, hvNo: true, sfkNo: true, pulNo: true, trFav: 'turn',
  phaseMove: (F, u, natural) => !natural && u.brcOut ? null : brcPhaseMove(F, u),  // keep the opening from shattering his blade
  breakRecovery: 0.50,          // shorten the opening after Break, keep ordinary boss push resistance
  moves: ['brcDraw', 'brcShore', 'brcBrittle', 'brcWalk', 'brcHand', 'brcThru', 'brcTide'],
  ai: (F, u) => {
    const k = u.hp / u.hpMax, m = u.mem, phase = brcPhaseMove(F, u);
    if (phase) { m.tide = true; return sfkSay(u, phase); }
    if (F.brcHalf && k <= BRC_LAST && !m.sea && MOVES.brcSea) { m.sea = true; return sfkSay(u, 'brcSea'); }
    if (F.brcHalf) { if (!m.b2) { m.b2 = 1; return sfkSay(u, 'brcPillar'); } return sfkPick(F, u, [['brcPillar', 1], ['brcBoth', 1.2], ['brcLeft', 1], ['brcKnees', 1.2], ['brcWhite', 0.9]]); }
    if (!m.n || u.brcWas) return sfkSay(u, 'brcDraw'); return sfkPick(F, u, [['brcDraw', 0.7], ['brcShore', 1], ['brcBrittle', 1.1], ['brcWalk', 1], ['brcHand', 1], ['brcThru', 1.1]]);
  } };
{
  const late = (F, h, n) => { if (h !== F.turn) h.next += (100 / h.spd) * BRC_LATE * n; };
  // one step more, or one less
  const put = (F, h, n, by) => { const was = h.brcSalt || 0, now = clamp(was + n, 0, BRC_STEPS); if (now === was) return 0; h.brcSalt = now; late(F, h, now - was); fightEmit(F, n > 0 ? 'brcSalt' : 'brcCrack', { unit: h, n: now, by }); return now - was; };
  globalThis.brcPut = put;
  const fs0 = fightStart; fightStart = function (F, actor, id, target) { if (brcIs(actor)) { if (actor.brcOut) { actor.brcOut = false; actor.brcK = ((actor.brcK || 0) + 1) % 3; actor.brcWas = true; } } const r = fs0.apply(this, arguments); if (brcIs(actor)) actor.brcWas = false; return r; };
  // (his mind is made up before the move starts, so it has to know it broke)
  const ai0 = KITS.brack.ai; KITS.brack.ai = (F, u) => { const w = u.brcWas; u.brcWas = !!u.brcOut; const r = ai0(F, u); u.brcWas = w; return r; };
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const a = F.act; if (a && a.id === 'brcTide' && !F.brcHalf && F.t >= a.t0 + BRC_TD.two) { F.brcHalf = true; a.actor.brcOut = false; a.actor.brcWas = false; fightEmit(F, 'brcHalf', { unit: a.actor }); } return fu0.apply(this, arguments);
  };
  // every turn of yours that you take with it on you, the next one's later
  const en0 = fightEndAction; fightEndAction = function (F) { const a = F.act, u = a && a.actor, r = en0.apply(this, arguments); if (u && u.side === 'hero' && !u.down && u.brcSalt && !a.free && !F.over) u.next += (100 / u.spd) * BRC_LATE * u.brcSalt; return r; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = brcIs(u) && b.grade && !b.brcSeen, h = b.tgt || a.target; if (his) b.brcSeen = true; const r = fr0.apply(this, arguments); if (!his || !h) return r;
    if (b.grade === 'clean') {
      if ((h.brcSalt || 0) > 0 && put(F, h, -1, u) && !u.down) { const d = Math.max(1, Math.round(BRC_BITS * (h.lvl ? 1 : 1) * Math.max(1, (h.stats && h.stats.str || 40) / 24))); fightHurt(F, u, d); fightEmit(F, 'brcBits', { unit: u, from: h, dmg: d }); }
      if (b.def.brcHv && b.key !== 'dodge' && !u.down && !u.brcOut) { u.brcOut = true; fightEmit(F, 'brcBreak', { unit: u, by: h, L: b.L }); }
    } else if (!rfeOut(b) && !h.down) put(F, h, F.brcHalf ? 2 : 1, u); return r;
  };
  const mf0 = makeFight; makeFight = function (def, o) { const F = mf0.apply(this, arguments), u = brcHim(F); if (u) { u.brcK = 0; F.brcHalf = !!def.brcHalf; if (def.brcHalf) u.mem.tide = true; } return F; };
  brcReady(() => {
    RFE_TRADES.brcSalt = { name: 'The salt', icon: { pal: { a: '#1e3a78', b: '#80b4ec', c: '#ecf6ff', d: '#ffffff' }, rows: ['...d...', '..cd...', '.bcd.d.', '.bcdcd.', 'abcdcb.', 'abccbba', '.aaaaa.'] }, can: (F, a, b) => (a.brcSalt || 0) > 0 && (b.brcSalt || 0) < BRC_STEPS && b.side === 'hero', go(F, a, b) { put(F, a, -1); put(F, b, 1); }, note: () => 'SALT: 1 STEP', hint: 'Pass 1 step of salt to an ally', done: 'HANDED OVER' };
    sfkFights('brack', 'Brack', { low: 0.16, x: 474 }); for (const k of ['brack', 'brackAct', 'brackLow', 'brackOne']) if (FIGHTS[k]) FIGHTS[k] = Object.assign({}, FIGHTS[k], { field: /Low|One/.test(k) ? 'raftsalt' : 'raftdark', act: 2, area: 5 }, /Low|One/.test(k) ? { brcHalf: true } : {});
    FIGHTS.brackUp = Object.assign({}, FIGHTS.brackAct || FIGHTS.brack, { field: 'raftsalt', brcHalf: true }); FIGHTS.brackHalf = Object.assign({}, FIGHTS.brackAct || FIGHTS.brack, { sfkLow: 0.505 });          // (for looking at: the second half; and just before it)
    SFK_DMG.push((F, u) => (brcIs(u) && u.brcOut ? BRC_OPEN : 1));
    SFK_STAT.push((F, u, add) => { if (brcIs(u) && u.brcOut) add('brcOpen'); if (u.side === 'hero' && u.brcSalt) add('brcSalt', u.brcSalt); });
    sfkGloss([
      { id: 'brcOpen', name: 'Nothing in His Hand', icon: 'brcOpen', short: 'His blade is broken. He takes a third more damage until his next turn.', full: "Blocking one of Brack's heavy hits clean breaks his blade. Until his next turn he takes a third more damage. Then he grows a new one." },
      { id: 'brcSalt', name: 'Salt', icon: 'brcSalt', short: 'The next turn comes 6% later for each step. Block Brack clean to crack one off.', full: "Any hit from Brack that is not blocked clean leaves salt on the fighter, 1 step in the first half of the fight and 2 in the second, up to 3. Their next turn comes 6% later for each step. A clean block cracks 1 step off, and the pieces hurt him. Trade can pass 1 step to an ally." },
    ]);
  });
}
