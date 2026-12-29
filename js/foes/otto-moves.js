'use strict';
// OTTO, THREE O'CLOCK (area 5 act 3's secret boss, docs/plan/82 section 3.4, 2026-12-25): his moves, his rule and his mind (data and engine only). Drawn in otto.js, the rest of it in
// otto-fx.js; his second half is in otto2-moves.js, otto2.js and otto2-fx.js. Names start with ott.
//
// LOOK DOWN. There are two of him, feet to feet at the surface of a pool that's as flat as glass. The one on top has beautiful manners, and nothing he does will hurt anybody. The one
// underneath comes up through the floor.
// HIS RULE: block the last hit of a move clean (b.def.ottW) and you've got a wrist. You pull, and the two of them change places: whoever was underneath stands blinking on top (u.ottOut) and
// everything does half as much again to him till his next turn. Then he pushes past and goes back where he belongs.
// SECOND HALF, TURN OVER (F.ottUp): the whole picture goes over. The wild one's on top, and the neat one can hit you as well, a beat later, from the other side.
// A move is two plans at once: a.sf is whoever is on top, and a.sf.o is the other one: { P, K, R (how far round he is: 180 hanging under the floor, 360 standing on it), fl }.
//
//   ottBow     After You        he bows. The one under him doesn't (1)
//   ottWalk    A Short Walk     along the row with his hands behind his back, and under him two blades (3, wild)
//   ottRain    It's Raining     one drop off the end of his finger, and it's your own reflection that looks up (1)
//   ottStone   A Stone          he skips one across. Something comes up where it touched (4, wild)
//   ottShake   Handshake        he holds out his hand. That isn't the one that gets you (2)
//   ottTurn    TURN OVER        half
//   ottRun     No Manners       on his feet, on his hands, off you (5, wild)
//   ottTwice   Second Helping   a cut, and the same cut from the other side of the floor (2 and 2)
//   ottAir     Up for Air       he pulls the sea down over himself and comes out of it behind you (1)
//   ottSorry   Both Say Sorry   one jumps up, one jumps down, and they meet where you are (2)
//   ottBoth    BOTH OF HIM      the sea shuts like a book, and you're the page (7)
const OTT_HALF = 0.5, OTT_LAST = 0.15, OTT_MORE = 1.5, OTT_AT_Y = FIGHT_Y - 16;
const OTT_LT = { wt: 6, str: 0.52 }, OTT_MD = { wt: 9, str: 0.8 }, OTT_HV = { wt: 13, str: 1.4, big: true };
const OTT_BT = { ottBow: [0, 0.44, 0.92], ottWalk: [[1.2, 0.62, 0.72], [1.2, 0.94, 0.5], [1.45, 0.52, 0.86]], ottRain: [0, 0.5, 0.24], ottStone: [[1.12, 0.5, 0.46, 0.74], [1.12, 0.46, 0.74, 0.52], [1.34, 0.6, 0.46, 0.62]], ottShake: [[0, 0.76], [0, 1.16], [0.34, 0.62]] };
const OTT_STAB = 30, OTT_PIV = 100;          // (how far in front of his feet a blade goes through the floor; how far off he turns when he comes round through it whole)
// the one below, stabbing up through the floor at time T: poses and how far out he comes. x: where his feet are for it
function ottStab(o, T, x, gy, wait = 0.2) { o.K.push([T - wait, 'wF1', Math.min(0.14, wait)], [T - 0.07, 'wF1', 0], [T, 'wF2', 0.065, 'in'], [T + 0.09, 'wF3', 0.07, 'out'], [T + 0.24, 'wDr', 0.14]); o.P.push([T - 0.12, x, gy, 'lin', 5], [T, x, gy, 'in', -15], [T + 0.12, x, gy, 'out', -12], [T + 0.24, x, gy, null, 0]); }
// the one below, coming round through the floor like the hand of a clock, blade first. After it he goes on round, and in again
function ottRound(o, T, x, gy, stay = 0.26) {
  o.K.push([T - 0.2, 'wCo', 0.16], [T - 0.08, 'wCo', 0], [T, 'wRs', 0.08, 'in'], [T + 0.08, 'wRs', 0], [T + 0.24, 'wRs2', 0.14, 'out'], [T + 0.24 + stay, 'wRs3', 0.2], [T + 0.36 + stay, 'wTk', 0.14], [T + 0.56 + stay, 'wCo', 0.12]); o.P.push([T - 0.2, x, gy, 'lin'], [T - 0.08, x, gy, 'out', 9], [T, x, gy, 'in', 0], [T + 0.56 + stay, x, gy]);
  o.R.push([T - 0.085, 180, 0], [T, 296, 0.085, 'in'], [T + 0.085, 303, 0.085], [T + 0.25, 369, 0.165, 'out'], [T + 0.34, 360, 0.09], [T + 0.2 + stay, 356, 0], [T + 0.54 + stay, 540, 0.32, 'in']);
}
const ottO = () => ({ P: [], K: [], R: [], fl: [[0, 1]] });
// and home again under the floor, from T
function ottHomeO(o, T, u, d = 0.6) { o.P.push([T, o.P[o.P.length - 1][1], o.P[o.P.length - 1][2], 'lin', 0], [T + d, u.x, 0, 'lin', 0]); o.fl.push([T, 0], [T + d - 0.04, 1]); o.K.push([T + 0.1, 'wRn', 0.1], [T + d - 0.1, 'wRn', 0], [T + d, 'wId', 0.12]); o.end = T + d; }
function ottBowPlan(F, a) {
  const u = a.actor, g = sfkOne(a), T = 1.0 + jgBeat(F, a, OTT_BT.ottBow), gy = sfkGy(a, g, 2), px = g.x + OTT_PIV, o = ottO(); o.P.push([0.16, u.x, 0], [T - 0.26, px, gy, 'lin']); o.K.push([0.16, 'wCo', 0.12], [0.3, 'wRn', 0.1], [T - 0.36, 'wRn', 0]); ottRound(o, T, px, gy, 0.3); ottHomeO(o, T + 0.9, u, 0.6);
  sfkSet(F, a, [[0.3, 'bwA', 0.26], [T - 0.56, 'bwA', 0], [T, 'bwC', 0.54]], [sfkB(a, T, g, Object.assign({ ottW: true, ottO: true }, OTT_HV, { str: 1.35 }))], { P: [[0.2, u.x, 0], [T, u.x, 0]], fl: [[0, 1]], T, go: 0.18, o, home: { at: 0.6, dur: 0.3 } });
}
function ottWalkPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), G = jgBeat(F, a, OTT_BT.ottWalk), T = [G[0], G[0] + G[1], G[0] + G[1] + G[2]], o = ottO(), P = [[0.14, u.x, 0]], K = [[0.2, 'wk', 0.2]], fl = [[0, 1]]; let x = u.x, d = 1; o.P.push([0.14, u.x, 0]); o.K.push([0.3, 'wDr', 0.24]);
  T.forEach((t, i) => { const g = W[i], gy = sfkGy(a, g, 3), n = i && Math.abs(g.x - x + d * OTT_STAB) < 20 ? d : g.x < x ? 1 : -1; if (n !== d) { fl.push([T[i - 1] + 0.2, n > 0 ? 1 : 0]); o.fl.push([T[i - 1] + 0.26, n > 0 ? 1 : 0]); d = n; } x = g.x + d * OTT_STAB; if (i) P.push([T[i - 1] + 0.14, P[P.length - 1][1], P[P.length - 1][2]]); P.push([t - 0.12, x, gy, 'walk'], [t + 0.12, x, gy]); if (i) o.P.push([T[i - 1] + 0.26, o.P[o.P.length - 1][1], o.P[o.P.length - 1][2], 'lin', 0]); ottStab(o, t, x, gy, 0.2); K.push([t - 0.14, 'wk', 0.1], [t + 0.12, i % 2 ? 'wtA' : 'wkL', 0.2], [t + 0.28, 'wk', 0.14]); });
  const e = T[2]; o.P.push([e + 0.6, x, sfkGy(a, W[2], 3), 'lin', 0]); o.P.push([e + 1.32, u.x, 0, 'lin', 0]); o.fl.push([e + 0.6, 0], [e + 1.3, 1]); o.K.push([e + 1.2, 'wDr', 0], [e + 1.4, 'wId', 0.16]); o.end = e + 1.4;
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ ottO: true, ottW: i === 2 }, i === 2 ? OTT_HV : OTT_MD, { str: i === 2 ? 0.95 : 0.7 }))), { P, fl, T, W, o, home: { at: 0.6, dur: 0.72, steps: 4 } });
}
function ottRainPlan(F, a) {
  const u = a.actor, g = sfkOne(a), T = 1.75 + jgBeat(F, a, OTT_BT.ottRain), gy = sfkGy(a, g, 3), x = g.x + 13, o = ottO(), drop = T - 1.02, touch = drop + 0.2;
  o.P.push([0.2, u.x, 0], [0.5, u.x, 0, 'in', 130], [T - 0.62, x, gy, 'lin', 130], [T - 0.6, x, gy, 'lin', -150], [T - 0.16, x, gy, 'out', -98], [T - 0.07, x, gy, null, -106], [T, x, gy, 'in', -60], [T + 0.1, x, gy, 'out', -24], [T + 0.42, x, gy, null, -30], [T + 0.72, x, gy, 'in', -150], [T + 0.73, x, gy, 'lin', 120], [T + 0.86, u.x, 0, 'lin', 120], [T + 1.2, u.x, 0, 'out', 0]);
  o.R.push([T - 0.62, 180, 0], [T - 0.61, 360, 0.005], [T + 0.72, 360, 0], [T + 0.725, 540, 0.004]); o.K.push([0.2, 'wCo', 0.16], [0.5, 'wDv', 0.12], [T - 0.62, 'wXa', 0], [T - 0.07, 'wXa', 0], [T, 'wXb', 0.07, 'in'], [T + 0.11, 'wXc', 0.09, 'out'], [T + 0.46, 'wXc', 0], [T + 0.7, 'wTk', 0.2], [T + 0.9, 'wCo', 0.1], [T + 1.24, 'wId', 0.2]); o.end = T + 1.24;
  sfkSet(F, a, [[0.42, 'drA', 0.34], [drop - 0.06, 'drA', 0], [drop, 'drB', 0.16], [T - 0.3, 'drC', 0.3]], [sfkB(a, T, g, Object.assign({ ottW: true, ottO: true, el: 'water' }, OTT_HV, { str: 1.5, wt: 15 }))], { P: [[0.2, u.x, 0], [T, u.x, 0]], fl: [[0, 1]], T, drop, touch, o, rf: [g.id, T - 0.62, T + 0.8], home: { at: 0.6, dur: 0.3 } });
}
function ottStonePlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 4), G = jgBeat(F, a, OTT_BT.ottStone), T = [G[0]]; for (let i = 1; i < 4; i++) T.push(T[i - 1] + G[i]); const o = ottO(), thr = 0.58; let x = u.x, d = 1; o.P.push([0.36, u.x, 0]); o.K.push([0.36, 'wCo', 0.2], [0.5, 'wRn', 0.1]);
  T.forEach((t, i) => { const g = W[i], gy = sfkGy(a, g, 3); if (i === 3) { const px = g.x + OTT_PIV; o.fl.push([T[2] + 0.2, px > x ? 0 : 1], [t - 0.16, 1]); o.P.push([T[2] + 0.2, x, sfkGy(a, W[2], 3), 'lin', 0]); o.K.push([T[2] + 0.3, 'wRn', 0.1]); ottRound(o, t, px, gy, 0.3); return; } const n = i && Math.abs(g.x - x + d * OTT_STAB) < 20 ? d : g.x < x ? 1 : -1; if (i) o.P.push([T[i - 1] + 0.2, x, sfkGy(a, W[i - 1], 3), 'lin', 0]); if (n !== d) { o.fl.push([T[i - 1] + 0.2, n > 0 ? 1 : 0]); d = n; } x = g.x + d * OTT_STAB; if (i && G[i] > 0.6) o.K.push([t - 0.24, 'wRn', 0.08]); ottStab(o, t, x, gy, 0.18); });
  ottHomeO(o, T[3] + 0.9, u, 0.6);
  sfkSet(F, a, [[0.34, 'stA', 0.28], [thr - 0.07, 'stA', 0], [thr, 'stB', 0.07, 'in'], [thr + 0.26, 'stC', 0.2, 'out'], [T[1] - 0.2, 'stC', 0], [T[1] + 0.1, 'idle', 0.3], [T[2] + 0.2, 'wtA', 0.3], [T[3] - 0.06, 'wtA', 0]], T.map((t, i) => sfkB(a, t, W[i], Object.assign({ ottO: true, ottW: i === 3 }, i === 3 ? OTT_HV : OTT_LT, { str: i === 3 ? 1.0 : 0.55 }))), { P: [[0.3, u.x, 0], [T[3], u.x, 0]], fl: [[0, 1]], T, W, thr, o, home: { at: 0.6, dur: 0.3 } });
}
function ottShakePlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, gap] = jgBeat(F, a, OTT_BT.ottShake), T = 1.3 + w, T2 = T + gap, gy = sfkGy(a, g, 2), X = g.x + 58, o = ottO(), x = g.x + 23;
  o.P.push([0.14, u.x, 0], [T - 0.62, X, gy, 'lin'], [T - 0.36, X - 14, gy, 'in', 120], [T - 0.34, x, gy, 'lin', -160], [T - 0.08, x, gy, 'out', -122], [T, x, gy, 'in', -66], [T + 0.14, x, gy, 'out', -74], [T2 - 0.24, x, gy, null, -92], [T2 - 0.07, x + 2, gy, null, -108], [T2, x + 2, gy, 'in', -74], [T2 + 0.1, x + 2, gy, 'out', -46], [T2 + 0.4, x + 2, gy, null, -50], [T2 + 0.7, x + 2, gy, 'in', -150], [T2 + 0.71, x, gy, 'lin', 120], [T2 + 0.86, u.x, 0, 'lin', 120], [T2 + 1.2, u.x, 0, 'out', 0]);
  o.R.push([T - 0.36, 180, 0], [T - 0.355, 360, 0.004], [T2 + 0.7, 360, 0], [T2 + 0.705, 540, 0.004]); o.K.push([0.3, 'wDr', 0.2], [T - 0.62, 'wDr', 0], [T - 0.36, 'wDv', 0.12], [T - 0.34, 'wGa', 0], [T, 'wGa', 0], [T + 0.2, 'wGb', 0.2], [T2 - 0.24, 'wGb', 0], [T2 - 0.08, 'wF1', 0.14], [T2, 'wRs', 0.07, 'in'], [T2 + 0.12, 'wRs2', 0.1, 'out'], [T2 + 0.44, 'wRs3', 0.24], [T2 + 0.7, 'wTk', 0.2], [T2 + 0.9, 'wCo', 0.1], [T2 + 1.24, 'wId', 0.2]); o.end = T2 + 1.24;
  sfkSet(F, a, [[0.2, 'wk', 0.2], [T - 0.66, 'wk', 0], [T - 0.36, 'hsA', 0.26], [T + 0.2, 'hsB', 0.4], [T2 - 0.12, 'hsB', 0], [T2 + 0.1, 'hsC', 0.2]], [sfkB(a, T, g, Object.assign({ ottO: true }, OTT_MD, { str: 0.72 })), sfkB(a, T2, g, Object.assign({ ottO: true, ottW: true }, OTT_HV, { str: 1.0 }))], { P: [[0.14, u.x, 0], [T - 0.56, X, gy, 'walk'], [T2, X, gy]], fl: [[0, 1]], T, T2, o, sink: [g], rf: [g.id, T - 0.3, T2 + 0.7],
    carry: (h, s, z) => { if (h !== g) return null; if (z >= 0) { const k = clamp(z / 0.5, 0, 1); return { dx: 0, dy: 0, up: -24 * (1 - smooth(clamp(z / 0.12, 0, 1))) + 30 * 4 * k * (1 - k) }; } const k = smooth(clamp((s - T - 0.03) / 0.24, 0, 1)); return k > 0 ? { dx: -1.4 * Math.sin(s * 26) * k, dy: 0, up: -24 * k + 2 * Math.sin(s * 9) * k } : null; }, home: { at: 0.7, dur: 0.8, steps: 5 } });
}
const ottBare = n => Array.from({ length: n }, (_, i) => ({ at: 1 + i * 0.4, input: 'guard', wt: 9, str: 0.8, big: i === n - 1, keys: [] })), OTT_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  ottBow: { name: 'After You', who: 'otto', ranged: true, delay: 1.1, camTall: 130, prep: ottBowPlan, lead: [], blows: ottBare(1), tail: [[0.62, 'bwC', 0], [1.1, 'idle', 0.42]], end: 1.55 },
  ottWalk: Object.assign({ name: 'A Short Walk', who: 'otto', ranged: true, delay: 1.15, camTall: 130, prep: ottWalkPlan, lead: [], blows: ottBare(3), tail: [[0.5, 'wk', 0.2], [1.2, 'wk', 0], [1.4, 'idle', 0.2]], end: 1.5 }, OTT_ROW),
  ottRain: { name: "It's Raining", who: 'otto', el: 'water', ranged: true, delay: 1.15, camTall: 130, prep: ottRainPlan, lead: [], blows: ottBare(1), tail: [[0.4, 'drC', 0], [0.9, 'idle', 0.4]], end: 1.45 },
  ottStone: Object.assign({ name: 'A Stone', who: 'otto', ranged: true, delay: 1.15, camTall: 130, prep: ottStonePlan, lead: [], blows: ottBare(4), tail: [[0.5, 'wtA', 0], [0.9, 'idle', 0.3]], end: 1.6 }, OTT_ROW),
  ottShake: { name: 'Handshake', who: 'otto', ranged: true, delay: 1.1, camTall: 130, prep: ottShakePlan, lead: [], blows: ottBare(2), tail: [[0.5, 'hsC', 0], [0.72, 'wk', 0.2], [1.4, 'wk', 0], [1.56, 'idle', 0.14]], end: 1.65 },
});
const ottPhaseMove = (F, u) => !u.ottHalf && u.hp / u.hpMax <= OTT_HALF ? 'ottTurn' : null;
function ottAi(F, u) {
  const m = u.mem, k = u.hp / u.hpMax, phase = ottPhaseMove(F, u);
  if (phase) { u.ottHalf = true; return sfkSay(u, phase); }
  if (F.ottUp && k <= OTT_LAST && !m.ottBoth) { m.ottBoth = true; return sfkSay(u, 'ottBoth'); }
  if (F.ottUp) { if (!m.ottB1) { m.ottB1 = 1; return sfkSay(u, 'ottRun'); } if (m.ottB1 === 1) { m.ottB1 = 2; return sfkSay(u, 'ottTwice'); } return sfkPick(F, u, [['ottRun', 1.3], ['ottTwice', 1.3], ['ottAir', 1.1], ['ottSorry', 1.2]]); }
  if (!m.n) return sfkSay(u, 'ottBow'); if (m.n === 1) return sfkSay(u, 'ottWalk'); return sfkPick(F, u, [['ottBow', 1], ['ottWalk', 1.2], ['ottRain', 1.1], ['ottStone', 1.2], ['ottShake', 1.1]]);
}
KITS.otto = { name: 'Otto', art: 'otto', boss: true, hp: 58000, stats: { str: 110, mag: 80, def: 34, res: 34, spd: 42, eva: 0 }, stagger: 100, weak: ['storm'], resist: ['water'], immune: ['sleep', 'frozen', 'confused', 'doom'], pickY: 56, pulNo: true, sfkNo: true,
  moves: ['ottBow', 'ottWalk', 'ottRain', 'ottStone', 'ottShake', 'ottTurn', 'ottRun', 'ottTwice', 'ottAir', 'ottSorry', 'ottBoth'], ai: ottAi,
  phaseMove: (F, u, natural) => !natural && u.ottOut ? null : ottPhaseMove(F, u) };

// ---------------------------------------------------------------- the rule
const ottKind = u => !!(u && u.kind === 'otto');
{
  // (he stands a little further back than most, so there's room for the other one under him)
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments), u = F.units.find(ottKind); if (!u) return F; if (Math.abs(u.y - FIGHT_Y) < 6) u.y = OTT_AT_Y; F.ottUp = !!def.ottUp; u.ottOut = !!def.ottOut; if (def.ottUp) { u.ottHalf = true; if (def.ottUp > 1) u.mem.ottB1 = 2; } return F; };
  // on his turn whoever's in the wrong place goes back
  const fs0 = fightStart; fightStart = function (F, u) { const out = ottKind(u) && u.ottOut; if (out) u.ottOut = false; const r = fs0.apply(this, arguments); if (out && F.act && F.act.actor === u) { F.act.ottBack = true; fightEmit(F, 'ottBack', { unit: u }); } return r; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, r = fr0.apply(this, arguments); if (!ottKind(u) || !b.def || !b.def.ottW || !b.grade || b.ottSeen) return r; b.ottSeen = true; const h = b.tgt || a.target;
    if (b.grade === 'clean' && b.key !== 'dodge' && h && !h.down && !u.down) { a.ottCl = true; a.ottBy = h.id; u.ottOut = true; if (a.sf) { a.sf.home = { at: 0.04, dur: 0.36, back: true, hop: F.ottUp ? 34 : 0 }; a.sf.R = null; a.sf.hid = null; a.sf.past = null; } a.move = Object.assign({}, a.move, { end: Math.max(1.3, 0) }); fightEmit(F, 'ottCaught', { unit: u, by: h, at: b.L }); }
    return r;
  };
}
{
  const load = () => {
    sfkFights('otto', 'Otto', { low: 0.17, x: 456 }); for (const k of ['otto', 'ottoAct', 'ottoLow', 'ottoOne']) if (FIGHTS[k]) FIGHTS[k] = Object.assign({}, FIGHTS[k], { field: 'pool5', act: 3, area: 5 }); for (const k of ['ottoLow', 'ottoOne']) if (FIGHTS[k]) FIGHTS[k] = Object.assign({}, FIGHTS[k], { ottUp: 2 });
    if (FIGHTS.ottoAct) { FIGHTS.ottoHalf = Object.assign({}, FIGHTS.ottoAct, { sfkLow: 0.52 }); FIGHTS.ottoUp = Object.assign({}, FIGHTS.ottoAct, { ottUp: 1, sfkLow: 0.5 }); FIGHTS.ottoOut = Object.assign({}, FIGHTS.ottoAct, { ottOut: true }); }
    SFK_DMG.push((F, u) => (ottKind(u) && u.ottOut ? OTT_MORE : 1)); SFK_STAT.push((F, u, add) => { if (ottKind(u)) add(u.ottOut ? 'ottOut' : F.ottUp ? 'ottTwo' : 'ottUnd'); }); SFK_AUTO.push((F, u, id, m, t) => (ottKind(t) && t.ottOut ? 36 : 0));
    sfkGloss([
      { id: 'ottUnd', name: 'Look Down', icon: 'ottUnd', short: 'The one in the water is the one who attacks. Block the last hit clean to pull him out.', full: "There are two of him. The one standing on the water never hurts you. The one under it attacks up through the floor. Block the last hit of a move clean and you pull him out. The two of them trade places, and hits on him do 50% more damage until his next turn." },
      { id: 'ottOut', name: 'Pulled Up', icon: 'ottOut', short: "He's on the wrong side of the water. Hits on him do 50% more damage until his next turn.", full: "You blocked the last hit clean and pulled him through the floor, so the two of them have traded places. He can't see in the light, and hits on him do 50% more damage. On his next turn he goes back." },
      { id: 'ottTwo', name: 'Turned Over', icon: 'ottTwo', short: 'Now both of them attack, one from above the floor and one from below.', full: "The wild one is on top now, and he's fast. The neat one is under the floor, and some of his hits come up through it a moment later. Block the last hit of a move clean and they still trade places, and hits on him do 50% more damage until his next turn." },
    ]);
  }; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
