'use strict';
// THE THREE AT THE GATE (area 6 act 2's boss, docs/plan/83-area-6-again.md section 8; 2026-12-26): Yew, Rowan and Thorn. Their moves for the first half, the rule, and their minds. Data and engine only: this runs in
// Node (tools/check.js). The second half's moves and the last one are in gatethree2-moves.js, the bodies in gatethree.js, everything you see round them in gatethree-fx.js. Names of its own start with ygt.
//
// Three enemies, beaten one at a time, and one sword between them: NOT YET.
//
// THE RULE. F.ygt = { st: 'held' | 'down', who, x, y, left }
//  - only one of them has it. Whoever that is hits half again as hard with it and can't be broken (no daze bar while they've got it: ygtStag);
//  - they pass it on after using it, and when whoever's got it gets hurt; always the same way round, Yew, Rowan, Thorn, Yew;
//  - a blow it makes on its own, in the air between two of them, has def.ygAir. Block one of those clean and it's knocked down (ygtDrop): the move stops there, it stands in the sand, all three of them take a third
//    more, and they fight bare-handed until each of them has had a turn. Then the next one pulls it out;
//  - beat one of them and the other two are quicker, and so is the sword. The last one has it for good, uses it in both hands, and does more with it.
//
//   with it   ygtYew, ygtRow, ygtTho   Not Yet      one cut, each in their own way: overhead, a full turn, from under the other two
//             ygtPass                  Pass         one of them lets go of it, and another one finishes the cut from the other side of you
//             ygtUp                    Up           (Yew's turn) he throws Rowan, and she comes down with it
//   without   ygtSit (Yew)             Sit          he picks somebody up and puts them down over there: their next turn's later
//             ygtSlv (Rowan)           Sleeves      a long sleeve round an arm, the other one, and a heel
//             ygtFour (Thorn)          Four Places  two fingers: shoulder, elbow, wrist, neck
//
// WHERE THE SWORD IS in a move is a list of its own, a.sf.sw: [seconds, 'h', unit] in somebody's hand from then on, [s, 'f', { to: s1, P: [[s, x, y, floor line]...], u: who catches it, n: turns, a: how it ends up }] in the
// air, [s, 'd', x, y, a] standing in the sand. Between turns it's F.ygtFly { t0, tr (let go), tc (caught), from, to }. The bodies' file draws it from those (ygtSwordAt).

const YGT = { mul: 1.5, open: 4 / 3, half: 0.5, low: 0.15, two: 1.3, one: 1.95, late: 0.3, wait: 0.1 }, YGT_ALL = ['gateyew', 'gaterowan', 'gatethorn'];
const ygtIs = u => !!u && (u.kind === 'gateyew' || u.kind === 'gaterowan' || u.kind === 'gatethorn'), ygtN = u => u.kind.slice(4), ygtUp = F => F.units.filter(u => ygtIs(u) && !u.down && !u.off), ygtOf = (F, n) => ygtUp(F).find(u => u.kind === 'gate' + n) || null;
const ygtAble = u => !!u && !u.down && !u.off && !u.broken && !u.skip && !['sleep', 'stun', 'frozen', 'confused'].some(id => typeof fxHas === 'function' && fxHas(u, id));
const ygtHas = F => (F.ygt && F.ygt.st === 'held' ? F.ygt.who : null);
// who it goes to next, always the same way round
const ygtNext = (F, u) => { const i = YGT_ALL.indexOf(u.kind); for (let k = 1; k < 3; k++) { const q = ygtUp(F).find(v => v.kind === YGT_ALL[(i + k) % 3]); if (q && q !== u && ygtAble(q)) return q; } return null; };
const ygtSum = F => { const L = F.units.filter(ygtIs), m = L.reduce((s, u) => s + u.hpMax, 0); return m ? L.reduce((s, u) => s + (u.down ? 0 : Math.max(0, u.hp)), 0) / m : 1; };
// whoever's got it can't be broken: the bar's put away, and comes back as it was
function ygtStag(u, on) { if (!u) return; if (on && !u.ygKeep) { u.ygKeep = { max: u.stagMax, st: u.stag }; u.stagMax = 0; u.stag = 0; } else if (!on && u.ygKeep) { u.stagMax = u.ygKeep.max; u.stag = u.ygKeep.st; u.ygKeep = null; } }
// the throw between turns that's on right now, if one is
const ygtFlyAt = (F, t) => { let Y = F.ygtFly; if (!Y || t >= Y.tc) return null; while (Y.prev && t < Y.prev.tc) Y = Y.prev; return Y; };
// it's u's now. how: 'pass' thrown to them, 'call' (they're on their way already), 'set' it's in their hand. Gives back how long until it's there. If it's still in the air on its way to somebody else, it gets there
// first and they throw it on (Y.prev), unless they've just fallen: then it turns to the next one where it is
function ygtGive(F, u, how = 'pass') {
  const S = F.ygt; if (!S || !u) return 0; const from = S.st === 'held' ? S.who : null; if (from === u) return F.ygtFly && F.ygtFly.tc > F.t ? F.ygtFly.tc - F.t : 0;
  if (from && from.down && how !== 'set') how = 'fell'; if (from) ygtStag(from, false); const quick = ygtUp(F).length < 3 || F.ygtHalf ? 0.8 : 1, old = ygtFlyAt(F, F.t), air = old && old.to === from ? old : null, w = air && how !== 'fell' ? air.tc + 0.05 - F.t : 0, rise = air && how === 'fell' ? 0 : (how === 'fell' ? 0.02 : 0.24) * quick, tc = w + rise + 0.54 * quick; F.ygtFly = how === 'set' ? null : { t0: F.t + w, tr: F.t + w + rise, tc: F.t + tc, from, to: u, at: S.st === 'down' ? { x: S.x, y: S.y } : null, prev: w ? air : null };
  S.st = 'held'; S.who = u; S.left = 0; ygtStag(u, true); fightEmit(F, 'ygtPass', { unit: u, from, how }); return how === 'set' ? 0 : tc;
}
// it never stays with anybody who's gone, however they went (a burn between two turns, too)
function ygtTidy(F) {
  for (const u of F.units) if (ygtIs(u) && u.down && !u.ygGone) { u.ygGone = 1; ygtStag(u, false); u.broken = false; u.stag = 0; ygtFewer(F); }
  const S = F.ygt; if (!S || S.st !== 'held' || !S.who.down) return false; const m = ygtNext(F, S.who) || ygtUp(F)[0]; if (m) ygtGive(F, m, 'fell'); return true;
}
// knocked out of the air: it stands in the sand, and for one turn each they do without
function ygtDrop(F, x, y) { const S = F.ygt; if (!S) return; if (S.st === 'held') ygtStag(S.who, false); S.st = 'down'; S.who = null; S.x = x; S.y = y; S.left = Math.max(2, ygtUp(F).length); F.ygtFly = null; fightEmit(F, 'ygtDrop', { x, y }); }

// ---------------------------------------------------------------- getting it into this one's hand, whatever that takes. z: when it's there; P, K, sw: what's happened by then
function ygtIn(F, a) {
  const u = a.actor, S = F.ygt, R = { z: 0, x: u.x, gy: 0, P: [[0, u.x, 0]], K: [], sw: [] };
  if (S.st === 'down') {          // out of the sand
    const X = S.x + 32, gy = S.y - u.y, t1 = 0.2 + Math.abs(X - u.x) / (ygtN(u) === 'yew' ? 330 : 520); ygtSteps(R.P, 0.12, t1, u.x, 0, X, gy); R.P.push([t1 + 0.6, X, gy]); R.K.push([0.14, 'wk', 0.14], [t1, 'wk', 0], [t1 + 0.18, 'oA', 0.18], [t1 + 0.34, 'oA', 0], [t1 + 0.46, 'oB', 0.11, 'in'], [t1 + 0.62, 'oB', 0]);
    R.sw.push([0, 'd', S.x, S.y, 96], [t1 + 0.18, 'h', u]); R.x = X; R.gy = gy; R.z = t1 + 0.6; R.out = t1 + 0.4; ygtGive(F, u, 'set'); return R;
  }
  if (S.who !== u) R.z = ygtGive(F, u, 'call'); else if (F.ygtFly && F.ygtFly.tc > F.t) R.z = F.ygtFly.tc - F.t; R.sw.push([0, 'h', u]);
  if (R.z > 0.05) { R.K.push([Math.max(0.04, R.z - 0.16), 'cA', 0.18], [R.z, 'cB', 0.07, 'out'], [R.z + 0.08, 'cB', 0]); R.z += 0.08; R.P.push([R.z, u.x, 0]); } else R.K.push([0.01, 'idS', 0]); return R;
}
// something to do with bare hands, and it's in this one's: it stands in the sand till they're back
function ygtPlant(F, a) {
  const u = a.actor; if (ygtHas(F) !== u) return { z: 0, K: [], P: [[0, u.x, 0]], sw: [], home: (h, id) => ({ end: h + 0.24, K: [[h + 0.2, id, 0.2]] }) };
  const I = ygtIn(F, a), z = I.z, X = u.x - 32, sw = I.sw.concat([[z + 0.24, 'd', X, u.y, 96]]); I.P.push([z + 0.36, u.x, 0]); return { z: z + 0.36, P: I.P, K: I.K.concat([[z + 0.08, 'oB', 0.1], [z + 0.24, 'oA', 0.13, 'in'], [z + 0.36, 'oA', 0]]), sw, home: (h, id, T) => { sw.push([T + h + 0.12, 'h', u]); return { end: h + 0.62, K: [[h + 0.06, 'oA', 0.16], [h + 0.16, 'oA', 0], [h + 0.28, 'oB', 0.1, 'in'], [h + 0.4, 'oB', 0], [h + 0.58, 'idS', 0.18]] }; } };
}
// a walk, a step at a time
const ygtSteps = (P, t0, t1, x0, g0, x1, g1, st = 40) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, (g1 - g0) * 1.4) / st)); P.push([t0, x0, g0]); for (let i = 1; i <= n; i++) P.push([lerp(t0, t1, i / n), lerp(x0, x1, i / n), lerp(g0, g1, i / n), 'step']); };
// the whole of a move. M: { P, K, fl, tail } for whoever's turn it is; W: the same for the others, with u: who. tail times are after the last blow, everything else from the start
function ygtSet(F, a, M, L, o, W = []) {
  const sf = q => Object.assign({}, o, { P: q.P, fl: q.fl || [[0, 1]], K: q.K, past: true, home: { at: o.end - 0.02, dur: 0.02 } }, q.o || {}); if (L.length) sfkSet(F, a, M.K, L, sf(M)); else { a.sf = sf(M); jgLead(a, M.K); }
  a.move = Object.assign({}, a.move, { tail: M.tail || [], end: o.end }); a.ygW = W.filter(q => q && q.u).map(q => ({ u: q.u, sf: sf(q), lead: q.K.slice().sort((x, y) => x[0] - y[0]), tail: q.tail || [] }));
}
const ygtWho = (F, a, n) => { const L = jgWho(F, a, n); return L; };
// the way home, from where it ended up, after its last blow (T: when that is). Rowan and Thorn go over the top of whoever's in the way
function ygtHome(u, P, T, x, gy, o = {}) { const at = o.at || 0.5, d = Math.abs(x - u.x), s = o.dur || clamp(d / (ygtN(u) === 'yew' ? 210 : 330), 0.42, 1.1); P.push([T + at, x, gy]); if (o.over) P.push([T + at + s, u.x, 0, 'lin', 0, o.over]); else ygtSteps(P, T + at, T + at + s, x, gy, u.x, 0); return at + s; }
// how far in front of them the middle of the blade is when they cut
const YGT_FAR = { yew: 116, rowan: 86, thorn: 80 }, YGT_BACK = { yew: 118, rowan: 92, thorn: 90 };

// ---------------------------------------------------------------- rhythms
const YGT_BT = { ygtYew: [1.5, 2.0], ygtRow: [1.0, 1.4], ygtTho: [0.5, 0.85], ygtPass: [[1.1, 1.8], [1.1, 1.5], [1.1, 2.3]], ygtUp: [1.7, 2.2], ygtSlv: [[0.8, 1.2, 1.9], [0.8, 1.6, 1.9]], ygtFour: [[0.6, 0.85, 1.4, 1.65], [0.6, 1.0, 1.25, 1.9]], ygtSit: [1.3, 1.8] };
const YGT_S = { wt: 13, big: true, ygS: 1 }, ygtStr = n => n * YGT.mul;

// ---------------------------------------------------------------- NOT YET, his way: slow steps with it dragging, both hands, all the way back, and down
function ygtYewPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, YGT_BT.ygtYew), I = ygtIn(F, a), z = I.z, one = ygtUp(F).length < 2, X = g.x + YGT_FAR.yew, gy = sfkGy(a, g, 2), W0 = z + 0.12, W1 = W0 + clamp(Math.abs(X - I.x) / 190, 0.35, 0.95), T = z + 0.75 + w, T2 = T + 0.8;
  const P = I.P; ygtSteps(P, W0, W1, I.x, I.gy, X + 4, gy, 52); P.push([T - 0.34, X + 6, gy], [T - 0.1, X + 13, gy, 'out'], [T, X, gy, 'in']); const K = I.K.concat([[z + 0.2, 'wkS', 0.2], [W1 - 0.04, 'wkS', 0], [W1 + 0.2, 'yA', 0.24], [Math.max(W1 + 0.22, T - 0.62), 'yA', 0], [T - 0.32, 'yB', 0.3], [T - 0.1, 'yB2', 0.2, 'out'], [T, 'yC', 0.1, 'in']]);
  const sa = [[T - 0.1, 176], [T, 371, 'in'], [T + 0.06, 374, 'out']], L = [sfkB(a, T, g, Object.assign({}, YGT_S, { wt: 15, str: ygtStr(1.12) }))]; let Z = T;
  if (one) { Z = T2; K.push([T + 0.07, 'yD', 0.07, 'out'], [T + 0.3, 'yD', 0], [T2 - 0.1, 'yE', 0.3, 'out'], [T2, 'yG', 0.1, 'in']); P.push([T + 0.3, X, gy], [T2 - 0.12, X + 5, gy], [T2, X - 6, gy, 'in']); sa.push([T + 0.3, 374], [T2 - 0.12, 424], [T2, 381, 'in'], [T2 + 0.09, 298, 'out'], [T2 + 0.2, 288, 'out']); L.push(sfkB(a, T2, g, Object.assign({}, YGT_S, { ygUp: 1, str: ygtStr(0.8) }))); }
  const h = ygtHome(u, P, Z, X - (one ? 6 : 0), gy, { at: 0.62 }); ygtSet(F, a, { P, K, tail: one ? [[0.09, 'yF', 0.09, 'out'], [0.42, 'yF', 0], [0.66, 'wkS', 0.24], [h, 'wkS', 0], [h + 0.2, 'idS', 0.2]] : [[0.07, 'yD', 0.07, 'out'], [0.5, 'yD', 0], [0.76, 'wkS', 0.26], [h, 'wkS', 0], [h + 0.2, 'idS', 0.2]] }, L, { end: h + 0.24, sw: I.sw, sa, kd: { m: 'yew', T, T2: one ? T2 : null, W0, W1, X, gy, g, out: I.out }, ygPass: !one });
}
// ---------------------------------------------------------------- NOT YET, her way: light steps, wound up the wrong way, and all the way round
function ygtRowPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, YGT_BT.ygtRow), I = ygtIn(F, a), z = I.z, one = ygtUp(F).length < 2, X = g.x + YGT_FAR.rowan, gy = sfkGy(a, g, 2), W0 = z + 0.1, W1 = W0 + clamp(Math.abs(X + 60 - I.x) / 330, 0.24, 0.6), T = z + 0.72 + w, T2 = T + 0.52, T3 = T2 + 0.5;
  const P = I.P; ygtSteps(P, W0, W1, I.x, I.gy, X + 60, gy, 46); P.push([T - 0.34, X + 64, gy], [T, X, gy, 'in'], [T + 0.12, X - 5, gy, 'out']); const K = I.K.concat([[z + 0.16, 'wkS', 0.16], [W1 - 0.03, 'wkS', 0], [W1 + 0.16, 'rA', 0.18], [Math.max(W1 + 0.18, T - 0.6), 'rA', 0], [T - 0.36, 'rB', 0.24, 'out'], [T - 0.3, 'rB', 0], [T, 'rC', 0.28, 'lin']]);
  const th = [[T - 0.36, 146], [T - 0.3, 140], [T, 722, 'spin'], [T + 0.2, 792, 'out']], tn = [[T - 0.3, 0], [T, 360, 'spin']], L = [sfkB(a, T, g, Object.assign({}, YGT_S, { str: ygtStr(1.06) }))]; let Z = T, xz = X - 5, tail;
  if (one) {
    Z = T3; K.push([T + 0.2, 'rD', 0.18, 'out'], [T2 - 0.24, 'rD', 0], [T2, 'rE', 0.2, 'in'], [T2 + 0.12, 'rE', 0], [T3 - 0.14, 'kA', 0.2], [T3 - 0.06, 'kA', 0], [T3, 'kC', 0.07, 'in']); th.push([T2 - 0.24, 800], [T2, 355, 'spin']); tn.push([T2 - 0.24, 360], [T2, 0, 'spin']); xz = g.x + 46; P.push([T2 - 0.2, X + 2, gy], [T2, X, gy, 'in'], [T2 + 0.14, X, gy], [T3 - 0.08, xz + 8, gy], [T3, xz, gy, 'in']);
    L.push(sfkB(a, T2, g, Object.assign({}, YGT_S, { ygBk: 1, str: ygtStr(0.6) })), sfkB(a, T3, g, { wt: 12, big: true, ygKick: 1, str: 0.75 })); tail = [[0.05, 'kC', 0], [0.26, 'kD', 0.2]];
  } else tail = [[0.2, 'rD', 0.18, 'out'], [0.42, 'rD', 0]];
  const h = ygtHome(u, P, Z, xz, gy, { at: 0.46 }); ygtSet(F, a, { P, K, tail: tail.concat([[0.66, 'wkS', 0.24], [h, 'wkS', 0], [h + 0.2, 'idS', 0.2]]) }, L, { end: h + 0.24, sw: I.sw, th, tn, kd: { m: 'row', T, T2: one ? T2 : null, T3: one ? T3 : null, W0, W1, X, gy, g, out: I.out }, ygPass: !one });
}
// ---------------------------------------------------------------- NOT YET, Thorn's: behind the other two, and out from under them
function ygtThoPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, YGT_BT.ygtTho), I = ygtIn(F, a), z = I.z, one = ygtUp(F).length < 2, Y = ygtOf(F, 'yew'), R = ygtOf(F, 'rowan'), Q = [Y, R].filter(q => q && ygtAble(q)), X = g.x + YGT_FAR.thorn, gy = sfkGy(a, g, 2), T = z + 0.86 + w, T2 = T + 0.44, T3 = T2 + 0.5;
  const cx = Q.length ? Q.reduce((s, q) => s + q.x, 0) / Q.length : u.x + 40, cy = (Q.length ? Q.reduce((s, q) => s + q.y, 0) / Q.length : u.y) - u.y - 4, P = I.P, K = I.K.slice(); ygtSteps(P, z + 0.06, z + 0.34, I.x, I.gy, cx + 14, cy, 60); P.push([T - 0.36, cx + 18, cy], [T - 0.26, cx + 6, cy, 'in'], [T, X, gy, 'in'], [T + 0.1, X - 10, gy, 'out']);
  K.push([z + 0.1, 'wkS', 0.1], [z + 0.32, 'wkS', 0], [z + 0.46, 'tA', 0.14], [T - 0.32, 'tA', 0], [T - 0.2, 'tS', 0.12, 'in'], [T - 0.09, 'tS', 0], [T, 'tC', 0.09, 'in']); const sa = [[T - 0.1, 176], [T, 5, 'lin'], [T + 0.09, -72, 'out']], L = [sfkB(a, T, g, Object.assign({}, YGT_S, { ygUp: 1, str: ygtStr(0.98) }))], fl = [[0, 1], [z + 0.05, 0], [z + 0.36, 1]]; let Z = T, xz = X - 10, tail;
  if (one) {
    Z = T3; K.push([T + 0.09, 'tD', 0.09, 'out'], [T + 0.2, 'tE', 0.12], [T2 - 0.08, 'tE', 0], [T2, 'tF', 0.08, 'in'], [T2 + 0.12, 'tF', 0], [T3 - 0.14, 'tG', 0.2], [T3 - 0.08, 'tG', 0], [T3, 'tH', 0.08, 'in']); sa.push([T + 0.2, -148], [T2 - 0.08, -148], [T2, 13, 'in'], [T2 + 0.12, 14], [T3 - 0.14, 180], [T3 - 0.07, 180], [T3, 362, 'lin']);
    P.push([T + 0.2, X + 4, gy, null, 26], [T2, X + 2, gy, 'in', 0], [T2 + 0.12, X + 2, gy], [T3 - 0.1, X + 44, gy, 'out'], [T3, X + 6, gy, 'in']); xz = X + 6; L.push(sfkB(a, T2, g, Object.assign({}, YGT_S, { str: ygtStr(0.55) })), sfkB(a, T3, g, Object.assign({}, YGT_S, { ygTh: 1, str: ygtStr(0.75) }))); tail = [[0.05, 'tH', 0], [0.34, 'tH', 0]];
  } else tail = [[0.09, 'tD', 0.09, 'out'], [0.34, 'tD', 0]];
  const h = ygtHome(u, P, Z, xz, gy, { at: 0.4 }), rear = q => { const n = ygtN(q), d = q === Y ? 10 : 14; return { u: q, P: [[0, q.x, 0], [z + 0.2, q.x, 0], [z + 0.52, q.x - d, 0, 'step'], [T + 0.4, q.x - d, 0], [T + 0.9, q.x, 0, 'step']], K: [[z + 0.24, 'idle', 0.2], [z + 0.54, 'up', 0.28, 'out'], [T - 0.3, 'up', 0], [T - 0.16, 'up2', 0.1, 'in'], [T, 'up2', 0]], tail: [[0.2, 'up2', 0], [0.6, 'idle', 0.3]], n }; };
  ygtSet(F, a, { P, K, fl, tail: tail.concat([[0.6, 'wkS', 0.2], [h, 'wkS', 0], [h + 0.2, 'idS', 0.2]]) }, L, { end: h + 0.24, sw: I.sw, sa, kd: { m: 'tho', T, T2: one ? T2 : null, T3: one ? T3 : null, X, gy, g, cx, out: I.out }, ygPass: !one }, Q.map(rear));
}
// ---------------------------------------------------------------- PASS. Whoever isn't Yew goes round behind you; it goes through you on its way from one of them to the other
function ygtPassPlan(F, a) {
  const u = a.actor, I = ygtIn(F, a), z = I.z, m = ygtNext(F, u); if (!m) return ygtAlonePlan(F, a, I); const [b1, b2] = jgBeat(F, a, YGT_BT.ygtPass), T1 = z + 0.5 + b1, T2 = z + 0.5 + b2, [A, B0] = ygtWho(F, a, 2), B = b2 - b1 >= 0.69 ? B0 : A;
  const mB = ygtN(m) !== 'yew', bk = mB ? m : u, fr = mB ? u : m, run = q => { const P = q === u ? I.P : [[0, q.x, 0]]; return P; }, catchX = mB ? A.x - 74 : A.x + 86, cutX = mB ? B.x - YGT_BACK[ygtN(m)] : B.x + YGT_BACK[ygtN(m)], cyA = A.y - 4, dist = mB ? Math.abs(fr.x - 44 - A.x) : 80, tr = T1 - clamp(dist / 820, 0.13, 0.22), tc = T1 + 0.15;
  const pu = run(u), pm = run(m), t0 = z + 0.06; // the one who throws it
  const throwX = mB ? Math.min(u.x - 30, A.x + 190) : A.x - 76, gyT = (mB ? lerp(u.y, A.y, 0.5) : A.y - 4) - u.y; if (mB) { ygtSteps(pu, t0, t0 + 0.4, I.x, I.gy, throwX + 6, gyT, 40); pu.push([tr - 0.1, throwX + 12, gyT, 'out'], [tr, throwX, gyT, 'in'], [T2, throwX - 2, gyT]); } else { pu.push([t0, I.x, I.gy], [t0 + 0.62, throwX - 8, gyT, 'lin', 0, 0, -58], [tr - 0.08, throwX - 14, gyT, 'out'], [tr, throwX, gyT, 'in'], [T2, throwX, gyT]); }
  // and the one who catches it
  const gyC = cyA - m.y, gyB = B.y - 4 - m.y; if (mB) pm.push([t0, m.x, 0], [t0 + 0.72, catchX, gyC, 'lin', 0, 0, -58]); else ygtSteps(pm, t0, t0 + 0.66, m.x, 0, catchX, gyC, 52); pm.push([tc, catchX + (mB ? -4 : 4), gyC], [T2 - 0.1, cutX + (mB ? -14 : 12), gyB], [T2, cutX, gyB, 'in']);
  const Ku = I.K.concat([[t0 + 0.12, 'wkS', 0.14], [mB ? t0 + 0.38 : t0 + 0.6, 'wkS', 0], [Math.max(t0 + (mB ? 0.5 : 0.72), tr - 0.34), 'pA', 0.16], [tr - 0.07, 'pA2', 0.2, 'out'], [tr, 'pB', 0.07, 'in'], [tr + 0.14, 'pB', 0], [Math.min(T2, tr + 0.4), 'pC', 0.24]]), Km = [[t0 + 0.12, 'wk', 0.14], [mB ? t0 + 0.7 : t0 + 0.62, 'wk', 0], [Math.max(t0 + 0.84, T1 - 0.16), 'cA', 0.16], [tc, 'cA', 0], [tc + 0.07, 'cB', 0.07, 'out'], [T2 - 0.1, 'fA', Math.min(0.22, T2 - tc - 0.175)], [T2 - 0.09, 'fA', 0], [T2, 'fC', 0.085, 'in']];
  const L = [sfkB(a, T1, A, { wt: 9, big: true, ygAir: 1, ygS: 1, ranged: true, back: !mB, sfS: mB ? 0 : 1, str: ygtStr(0.6) }), sfkB(a, T2, B, Object.assign({}, YGT_S, { ranged: true, back: mB, sfS: mB ? 1 : 0, ygBy: ygtN(m), str: ygtStr(0.84) }))];
  const gx = mB ? catchX + 26 : catchX - 26, sw = I.sw.concat([[tr, 'f', { to: tc, P: [[tr, null], [T1, A.x, A.y - 25, A.y + 1], [tc, null]], u: m, n: mB ? -1 : 1 }], [tc, 'h', m]]), over = q => (ygtN(q) === 'yew' ? 0 : 74);
  const hu = ygtHome(u, pu, T2, mB ? throwX - 2 : throwX, gyT, { at: 0.36, over: mB ? 0 : over(u), dur: mB ? 0 : 0.62 }), hm = ygtHome(m, pm, T2, cutX, gyB, { at: 0.5, over: mB ? over(m) : 0, dur: mB ? 0.64 : 0 }), end = Math.max(hu, hm) + 0.24, flB = mB ? [[0, 1], [t0 + 0.5, 0], [T2 + 0.5, 1]] : [[0, 1]], flA = mB ? [[0, 1]] : [[0, 1], [t0 + 0.5, 0], [T2 + 0.34, 1]]; void gx;
  const go = (q, h, k) => { const b = q === bk; return b ? [[0.1, k, 0], [0.36, k, 0], [0.5, 'fl', 0.12], [h - 0.1, 'fl', 0], [h + 0.04, 'land', 0.08, 'out'], [h + 0.22, 'end', 0.2]] : [[0.12, k, 0], [0.4, k, 0], [0.6, 'wk', 0.2], [h, 'wk', 0], [h + 0.2, 'end', 0.2]]; };
  const nm = (q, L2) => L2.map(k => (k[1] === 'end' ? [k[0], q === m ? 'idS' : 'idle', k[2]] : k[1] === 'land' ? [k[0], q === m ? 'cB' : 'pC', k[2], k[3]] : k[1] === 'wk' ? [k[0], q === m ? 'wkS' : 'wk', k[2]] : k));
  ygtSet(F, a, { P: pu, K: Ku, fl: flA, tail: nm(u, go(u, hu, 'pC')), o: mB ? {} : { rl: [T2 + 0.36, T2 + 0.98, 1] } }, L, { end, sw, kd: { m: 'pass', T1, T2, tr, tc, A, B, by: u, to: m, back: bk, front: fr, mB, out: I.out }, ygTo: m }, [{ u: m, P: pm, K: Km, fl: flB, tail: nm(m, go(m, hm, 'fC')), o: mB ? { rl: [T2 + 0.5, T2 + 1.14, 1] } : {} }]);
}
// by yourself: it goes out through one of you and comes back through another
function ygtAlonePlan(F, a, I) {
  const u = a.actor, z = I.z, [b1, b2] = jgBeat(F, a, YGT_BT.ygtPass), gap = Math.max(0.62, b2 - b1), T1 = z + 0.5 + b1, T2 = T1 + gap, [A, B] = ygtWho(F, a, 2), P = I.P, t0 = z + 0.06, X = Math.max(A.x, B.x) + 150, gy = (A.y + B.y) / 2 - u.y; ygtSteps(P, t0, t0 + 0.42, I.x, I.gy, X, gy, 44); const tr = T1 - clamp((X - 40 - A.x) / 820, 0.13, 0.22), tc = T2 + 0.17; P.push([tr - 0.1, X + 8, gy, 'out'], [tr, X - 4, gy, 'in'], [T2, X - 4, gy], [tc, X + 6, gy, 'out']);
  const K = I.K.concat([[t0 + 0.12, 'wkS', 0.14], [t0 + 0.4, 'wkS', 0], [Math.max(t0 + 0.52, tr - 0.34), 'pA', 0.16], [tr - 0.07, 'pA2', 0.2, 'out'], [tr, 'pB', 0.07, 'in'], [tr + 0.14, 'pB', 0], [tr + 0.36, 'pC', 0.2], [T2 - 0.14, 'pC', 0], [T2, 'cA', 0.14]]), L = [sfkB(a, T1, A, { wt: 9, big: true, ygAir: 1, ygS: 1, ranged: true, str: ygtStr(0.66) }), sfkB(a, T2, B, { wt: 10, big: true, ygAir: 1, ygS: 1, ranged: true, back: true, sfS: 1, str: ygtStr(0.8) })];
  const mx = Math.min(A.x, B.x) - 96, sw = I.sw.concat([[tr, 'f', { to: tc, P: [[tr, null], [T1, A.x, A.y - 25, A.y + 1], [T1 + 0.2, A.x - 58, A.y - 40, A.y], [lerp(T1, T2, 0.62), mx, (A.y + B.y) / 2 - 62, Math.min(A.y, B.y) - 20], [T2 - 0.12, B.x - 48, B.y - 34, B.y - 2], [T2, B.x, B.y - 25, B.y + 1], [tc, null]], u, n: -1 - Math.round(gap * 4) }], [tc, 'h', u]]), h = ygtHome(u, P, T2, X + 6, gy, { at: 0.44 });
  ygtSet(F, a, { P, K, tail: [[0.17, 'cB', 0.08, 'out'], [0.36, 'cB', 0], [0.56, 'wkS', 0.18], [h, 'wkS', 0], [h + 0.2, 'idS', 0.2]] }, L, { end: h + 0.24, sw, kd: { m: 'alone', T1, T2, tr, tc, A, B, by: u, to: u, out: I.out } });
}
// ---------------------------------------------------------------- UP. The sword goes up, she goes up after it, and they come down together
function ygtUpPlan(F, a) {
  const u = a.actor, R = ygtOf(F, 'rowan'), g = sfkOne(a), w = jgBeat(F, a, YGT_BT.ygtUp), his = ygtHas(F) === u, I = his ? ygtIn(F, a) : { z: 0, x: u.x, gy: 0, P: [[0, u.x, 0]], K: [], sw: [[0, 'h', R]] }, z = I.z, T = z + 0.72 + w, X = Math.max(g.x + 128, 372), gy = lerp(u.y, g.y, 0.55) - u.y, W1 = z + 0.6, ta = z + 0.86, st = z + 1.14, th = z + 1.34, off = th + 0.26;
  const P = I.P; ygtSteps(P, z + 0.1, W1, I.x, I.gy, X, gy, 52); P.push([T, X, gy]); const K = I.K.concat([[z + 0.22, his ? 'wkS' : 'wk', 0.2], [W1 - 0.04, his ? 'wkS' : 'wk', 0]], his ? [[ta - 0.12, 'cB', 0.14], [ta, 'uT', 0.08, 'in'], [ta + 0.04, 'uT', 0]] : [], [[st - 0.06, 'uA', 0.18], [st + 0.08, 'uB', 0.1, 'out'], [th, 'uC', 0.1, 'in'], [th + 0.3, 'uC', 0], [th + 0.6, 'uD', 0.3], [T, 'uD', 0]]);
  // hers: a run, his hands, and the top of the picture. HX: where his hands are, IX: where the point goes in (down the front of them, so you still see who it is)
  const HX = X - 35, IX = g.x + 10, hy = u.y + gy - R.y, RP = [[0, R.x, 0]]; ygtSteps(RP, z + 0.36, st - 0.12, R.x, 0, HX + 46, hy, 50); RP.push([st, HX, hy, 'lin', 34], [st + 0.08, HX, hy, null, 26], [th, HX, hy, 'in', 44], [off, HX - 12, hy, 'lin', 330], [off + 0.03, IX, g.y + 2 - R.y, null, 390], [T - 0.26, IX, g.y + 2 - R.y, null, 390], [T, IX, g.y + 2 - R.y, 'in', 76], [T + 0.06, IX, g.y + 2 - R.y, 'out', 70]);
  const RK = [[z + 0.36, his ? 'idle' : 'idS', 0.01], [z + 0.5, his ? 'wk' : 'wkS', 0.14], [st - 0.14, his ? 'wk' : 'wkS', 0], [st, 'jF', 0.12], [st + 0.08, 'jF', 0], [th + 0.06, 'jU', 0.1, 'out'], [off, 'jU', 0], [off + 0.04, 'jD', 0.01], [T, 'jD', 0]];
  const sw = his ? I.sw.concat([[ta, 'f', { to: off, P: [[ta, null], [ta + 0.3, X - 40, u.y + gy - 260, 1e4], [off, HX - 12, u.y + gy - 460, 1e4]], u: R, n: 3 }], [off, 'h', R]]) : I.sw;
  const back = [[T + 0.42, IX, g.y + 2 - R.y, null, 70], [T + 0.94, g.x + 78, lerp(g.y, R.y, 0.4) - R.y, 'lin', 0, 34]]; for (const q of back) RP.push(q); ygtSteps(RP, T + 1.02, T + 1.4, g.x + 78, lerp(g.y, R.y, 0.4) - R.y, R.x, 0, 46); const h = ygtHome(u, P, T, X, gy, { at: 0.5 }), end = Math.max(1.4, h) + 0.24;
  ygtSet(F, a, { P, K, tail: [[0.3, 'uD', 0], [0.6, 'wk', 0.24], [h, 'wk', 0], [h + 0.2, 'idle', 0.2]] }, [sfkB(a, T, g, Object.assign({}, YGT_S, { wt: 15, ygDn: 1, ranged: true, str: ygtStr(1.08) }))], { end, sw, kd: { m: 'up', T, ta: his ? ta : null, st, th, off, g, X, gy, HX, R, w }, ygTo: R }, [{ u: R, P: RP, K: RK, tail: [[0.06, 'jL', 0.06, 'out'], [0.36, 'jL', 0], [0.52, 'jO', 0.14], [0.86, 'jO', 0], [0.98, 'cB', 0.1, 'out'], [1.1, 'wkS', 0.12], [1.38, 'wkS', 0], [1.56, 'idS', 0.18]], o: { rl: [T + 0.44, T + 0.94, -1] } }]);
}
// ---------------------------------------------------------------- SLEEVES. One round your arm, one across you, and then you're a good deal nearer to her than you were
function ygtSlvPlan(F, a) {
  const u = a.actor, g = sfkOne(a), B = jgBeat(F, a, YGT_BT.ygtSlv), I = ygtPlant(F, a), z = I.z, T = B.map(b => b + 0.62 + z), X = g.x + 96, gy = sfkGy(a, g, 1), P = I.P, W1 = z + 0.12 + clamp(Math.abs(X - u.x) / 330, 0.3, 0.62); ygtSteps(P, z + 0.12, W1, u.x, 0, X, gy, 46); P.push([T[0] - 0.16, X + 4, gy], [T[0], X, gy, 'in'], [T[1] - 0.3, X, gy], [T[1], X - 4, gy], [T[2] - 0.34, X, gy], [T[2] - 0.12, X + 18, gy, 'out'], [T[2], X + 2, gy, 'in']);          // (their middle's 55 from hers as the foot lands, and it's 44 out)
  const K = I.K.concat([[z + 0.2, 'wk', 0.14], [W1 - 0.03, 'wk', 0], [T[0] - 0.2, 'sA', 0.18], [T[0] - 0.12, 'sA', 0], [T[0] - 0.02, 'sB', 0.1, 'in'], [T[1] - 0.3, 'sB', 0], [T[1], 'sC', 0.28], [T[1] + 0.1, 'sC', 0], [T[2] - 0.16, 'sY', 0.18, 'out'], [T[2] - 0.1, 'sY', 0], [T[2], 'sK', 0.09, 'in']]), h = ygtHome(u, P, T[2], X + 2, gy, { at: 0.5 }), E = I.home(h, 'idle', T[2]);
  ygtSet(F, a, { P, K, tail: [[0.08, 'sK', 0], [0.34, 'sR', 0.24], [0.56, 'wk', 0.2], [h - 0.1, 'wk', 0]].concat(E.K) }, [sfkB(a, T[0], g, { wt: 5, ranged: true, ygC: 1, str: 0.4 }), sfkB(a, T[1], g, { wt: 6, ranged: true, ygC: 2, str: 0.42 }), sfkB(a, T[2], g, { wt: 11, big: true, ygKick: 1, str: 0.86 })], { end: E.end, sw: I.sw, tn: [[T[1] - 0.28, 0], [T[1], 360, 'spin']], kd: { m: 'slv', T, g, X, gy }, carry: (q, s, w, A) => (q === g ? ygtPullC(A, g, s, T, 31) : null) });
}
// (pulled in toward her, and kicked back to where they were)
const ygtPullC = (A, g, s, T, n) => { const L = A.blows[2]; if (s < T[2] - 0.32) return null; if (s < T[2]) return { dx: n * smooth((s - T[2] + 0.32) / 0.24), up: 0, roll: 0, piv: 20 }; const c = L && L.grade === 'clean' ? 0.4 : 1, w = s - T[2]; if (w > 0.75) return null; return { dx: n * (1 - easeOut(clamp(w / 0.22, 0, 1))) - 16 * c * Math.sin(Math.PI * clamp((w - 0.12) / 0.6, 0, 1)), up: 9 * c * Math.max(0, Math.sin(Math.PI * clamp(w / 0.28, 0, 1))), roll: 0, piv: 20 }; };
// ---------------------------------------------------------------- FOUR PLACES. Two fingers, one hand and then the other, and once from behind
function ygtFourPlan(F, a) {
  const u = a.actor, g = sfkOne(a), B = jgBeat(F, a, YGT_BT.ygtFour), I = ygtPlant(F, a), z = I.z, T = B.map(b => b + 0.5 + z), X = g.x + 41, gy = sfkGy(a, g, 2), j = B[1] - B[0] > B[2] - B[1] ? (B[3] - B[2] > 0.5 ? 3 : 1) : 2, P = I.P, W1 = T[0] - 0.24, bk = g.x - 38; ygtSteps(P, z + 0.1, W1, u.x, 0, X + 14, gy, 60); P.push([T[0] - 0.1, X + 18, gy, 'out'], [T[0], X, gy, 'in']);
  const K = I.K.concat([[z + 0.18, 'wk', 0.12], [W1 - 0.03, 'wk', 0], [T[0] - 0.08, 'a1', 0.14], [T[0], 'c1', 0.07, 'in']]), fl = [[0, 1]]; let x = X;
  for (let i = 1; i < 4; i++) { const g0 = T[i] - T[i - 1]; if (i === j) { P.push([T[i - 1] + 0.12, x, gy], [T[i] - 0.14, bk - 6, gy - 2, 'lin', 0, 62], [T[i] - 0.07, bk - 10, gy - 2, 'out'], [T[i], bk, gy - 2, 'in']); K.push([T[i - 1] + 0.1, 'c' + i, 0], [T[i - 1] + 0.22, 'fl', 0.1], [T[i] - 0.2, 'fl', 0], [T[i] - 0.09, 'a' + (i + 1), 0.1], [T[i], 'c' + (i + 1), 0.07, 'in']); fl.push([(T[i] + T[i - 1]) / 2, 0]); x = bk; } else { const s = x > g.x ? 1 : -1; P.push([T[i] - 0.08, x + 9 * s, gy, 'out'], [T[i], x, gy, 'in']); K.push([T[i - 1] + 0.05, 'c' + i, 0], [T[i] - 0.07, 'a' + (i + 1), Math.min(0.16, g0 - 0.12)], [T[i], 'c' + (i + 1), 0.065, 'in']); } }
  const h = ygtHome(u, P, T[3], x, gy - 2, { at: 0.42, over: 74, dur: 0.64 }), E = I.home(h, 'idle', T[3]); fl.push([T[3] + 0.42, 1]); ygtSet(F, a, { P, K, fl, tail: [[0.1, 'c4', 0], [0.4, 'c4', 0], [0.54, 'fl', 0.12], [h - 0.1, 'fl', 0], [h + 0.02, 'pC', 0.08, 'out']].concat(E.K) }, T.map((t, i) => sfkB(a, t, g, { wt: i === 3 ? 10 : 4, big: i === 3, ygF: i + 1, back: i >= j, sfS: i >= j ? 1 : 0, str: i === 3 ? 0.78 : 0.34 })), { end: E.end, sw: I.sw, kd: { m: 'four', T, g, j }, rl: [[T[j - 1] + 0.12, T[j] - 0.14, 1], [T[3] + 0.42, T[3] + h, 1]] });
}
// ---------------------------------------------------------------- SIT. Up by the collar, two steps, and down over there
function ygtSitPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, YGT_BT.ygtSit), I = ygtPlant(F, a), z = I.z, T = z + w + 0.95, X = g.x + 60, gy = sfkGy(a, g, 2), gb = sfkGy(a, g, -7), tg = T - 0.92, P = I.P, D = g.x > 240 ? -46 : 40; ygtSteps(P, z + 0.12, tg - 0.06, u.x, 0, X, gy, 52); P.push([tg + 0.28, X, gy], [T - 0.12, X + D, gy, 'step'], [T, X + D, gb], [T + 0.42, X + D, gb]);          // (he's a step behind them as they come down, so you see who it is)
  const K = I.K.concat([[z + 0.22, 'wk', 0.18], [tg - 0.1, 'wk', 0], [tg, 'sA', 0.12], [tg + 0.06, 'sA', 0], [tg + 0.32, 'sB', 0.24, 'out'], [T - 0.34, 'sC', 0.24, 'out'], [T - 0.09, 'sC2', 0.25], [T, 'sD', 0.09, 'in']]), h = ygtHome(u, P, T, X + D, gb, { at: 0.56 }), E = I.home(h, 'idle', T);
  ygtSet(F, a, { P, K, tail: [[0.06, 'sE', 0.06, 'out'], [0.4, 'sE', 0], [0.72, 'wk', 0.26], [h - 0.1, 'wk', 0]].concat(E.K) }, [sfkB(a, T, g, { wt: 14, big: true, ygSit: 1, str: 1.18 })], { end: E.end, sw: I.sw, kd: { m: 'sit', T, tg, g, D, X, gy }, hold: { g, t0: tg, t1: T } });
}

// ---------------------------------------------------------------- their moves
const YGT_1 = [{ at: 2, input: 'guard', wt: 10, str: 1, big: true, keys: [] }], ygtBare = n => Array.from({ length: n }, (_, i) => Object.assign({}, YGT_1[0], { at: 1.2 + i * 0.4 })), YGT_ROW = { spread: 'row', mix: true, wild: true };
const ygtMv = (who, name, prep, n, o) => Object.assign({ name, who: 'gate' + who, ranged: true, delay: 1.05, camTall: 170, prep, lead: [], blows: n > 1 ? ygtBare(n) : YGT_1, tail: [], end: 1.4 }, o);
Object.assign(MOVES, {
  ygtYew: ygtMv('yew', 'Not Yet', ygtYewPlan, 1, { delay: 1.15, camTall: 210 }), ygtRow: ygtMv('rowan', 'Not Yet', ygtRowPlan, 1), ygtTho: ygtMv('thorn', 'Not Yet', ygtThoPlan, 1),
  ygtPass: ygtMv('thorn', 'Pass', ygtPassPlan, 2, YGT_ROW), ygtUp: ygtMv('yew', 'Up', ygtUpPlan, 1, { delay: 1.15, camTall: 220 }), ygtSit: ygtMv('yew', 'Sit', ygtSitPlan, 1, { delay: 1.1, camTall: 180 }), ygtSlv: ygtMv('rowan', 'Sleeves', ygtSlvPlan, 3), ygtFour: ygtMv('thorn', 'Four Places', ygtFourPlan, 4),
});
for (const id of ['ygtYew', 'ygtRow', 'ygtTho', 'ygtUp', 'ygtSit', 'ygtSlv', 'ygtFour']) MOVES[id].cardX = 110;          // (whoever does these stands right where the move's name goes, so it's on the left. In the others somebody's behind you, over there)

// ---------------------------------------------------------------- their minds
const YGT_OWN = { yew: 'ygtYew', rowan: 'ygtRow', thorn: 'ygtTho' }, YGT_BARE = { yew: 'ygtSit', rowan: 'ygtSlv', thorn: 'ygtFour' };
function ygtAi(F, u) {
  const S = F.ygt, n = ygtN(u), own = YGT_OWN[n], bare = YGT_BARE[n], L = ygtUp(F), R = ygtOf(F, 'rowan'), mate = !!ygtNext(F, u); if (!S) return sfkSay(u, bare);
  if (S.st === 'down') return sfkSay(u, S.left > 0 ? bare : own);
  const has = S.who === u, lift = n === 'yew' && R && ygtAble(R) && (has || S.who === R); if (has && !F.ygtOnce && mate) { F.ygtOnce = true; return sfkSay(u, 'ygtPass'); }          // (the first one with it shows you)
  if (F.ygtHalf) return sfkPick(F, u, [['ygtThree', L.filter(ygtAble).length > 1 && MOVES.ygtThree ? 1.3 : 0], [own, 1], ['ygtPass', 1], ['ygtUp', lift ? 0.9 : 0], [bare, has && !mate ? 0.3 : 0.5]]);
  return sfkPick(F, u, has ? [[own, 1], ['ygtPass', 1.25], ['ygtUp', lift ? 1 : 0], [bare, mate ? 0 : 0.35]] : [[bare, 1.3], [own, 0.7], ['ygtPass', 0.5], ['ygtUp', lift ? 0.9 : 0]]);
}
const YGT_KIT = { boss: true, stagger: 100, immune: ['sleep', 'frozen', 'confused', 'stun', 'doom'], hvNo: true, pulNo: true, sfkNo: true, trNo: true, trFav: 'turn', ai: ygtAi };
KITS.gatethorn = Object.assign({}, YGT_KIT, { name: 'Thorn', title: 'The Three at the Gate', plaque: 'The Three at the Gate', art: 'gatethorn', hp: 12500, halfBar: 3, stats: { str: 70, mag: 60, def: 28, res: 32, spd: 23, eva: 0 }, weak: ['light'], resist: ['wind'], pickY: 50, moves: ['ygtPass', 'ygtTho', 'ygtFour', 'ygtShut', 'ygtThree', 'ygtToday'] });
KITS.gaterowan = Object.assign({}, YGT_KIT, { name: 'Rowan', art: 'gaterowan', hp: 14500, halfBar: 4, stats: { str: 70, mag: 60, def: 30, res: 34, spd: 19, eva: 0 }, weak: ['storm'], resist: ['water'], pickY: 62, moves: ['ygtRow', 'ygtSlv', 'ygtPass', 'ygtThree', 'ygtToday'] });
KITS.gateyew = Object.assign({}, YGT_KIT, { name: 'Yew', art: 'gateyew', hp: 19000, halfBar: 5, stats: { str: 70, mag: 60, def: 38, res: 30, spd: 14, eva: 0 }, weak: ['fire'], resist: ['earth'], pickY: 78, moves: ['ygtYew', 'ygtUp', 'ygtSit', 'ygtPass', 'ygtThree', 'ygtToday'] });

// ---------------------------------------------------------------- the rule, wired in
{
  const mf0 = makeFight; makeFight = function (def) {
    const F = mf0.apply(this, arguments); F.ygtOn = F.units.some(ygtIs); if (!F.ygtOn) return F; const L = F.units.filter(ygtIs); F.ygtHalf = false; F.ygtLast = false; F.ygtOnce = false; F.ygtFly = null; for (const u of L) { u.ygKeep = null; u.ygGone = 0; }
    if (def.ygtHp) for (const u of L) u.hp = Math.max(1, Math.round(u.hpMax * def.ygtHp)); if (def.ygtHalf) F.ygtHalf = true; if (def.ygtGone) for (const k of def.ygtGone) { const u = L.find(q => q.kind === 'gate' + k); if (u) { u.hp = 0; u.down = true; u.ygGone = 1; u.ygSat = true; } }
    const up = L.filter(u => !u.down); F.ygt = { st: 'held', who: up.find(u => u.kind === 'gate' + (def.ygtHas || 'thorn')) || up[0], x: 340, y: FIGHT_Y + 4, left: 0 }; ygtStag(F.ygt.who, true); if (def.ygtDown) ygtDrop(F, 340, FIGHT_Y + 4); if (def.ygtGone) ygtFewer(F); if (def.ygtBroke) { const u = L.find(q => q.kind === 'gate' + def.ygtBroke); u.broken = u.skip = true; u.stag = u.stagMax; } return F;
  };
  // who hit whoever's got it: kept until the move's over
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) { const r = fh0.apply(this, arguments), a = F.act; if (F.ygtOn && ygtIs(u) && dmg > 0 && a && a.actor && a.actor.side === 'hero' && ygtHas(F) === u) a.ygHit = u; return r; };
  // blocked clean while nobody was holding it
  const re0 = fightResolve; fightResolve = function (F, a, b) {
    // (the move's cut short before the blow is reckoned up: the engine ends it there. The sword on the sand is the reward, so nobody strikes back as well)
    const his = F.ygtOn && a && a.sf && ygtIs(a.actor) && b.grade && !b.ygSeen, kn = his && b.def.ygAir && b.grade === 'clean' && b.key !== 'dodge' && F.ygt.st !== 'down'; if (kn) { ygtKnock(F, a, b); a.move.noCounter = true; } const r = re0.apply(this, arguments); if (!his) return r; b.ygSeen = true; if (b.def.ygSit && !rfeOut(b) && b.grade !== 'clean' && b.tgt && !b.tgt.down) { b.tgt.next += (100 / b.tgt.spd) * YGT.late; fightEmit(F, 'ygtLate', { unit: b.tgt }); } return r;
  };
  const ea0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, r = ea0.apply(this, arguments); if (!F.ygtOn || F.over || !a || !a.actor) return r; const S = F.ygt;
    if (ygtIs(a.actor) && a.sf) {
      if (S.st === 'down') { if (!a.ygFell && !a.free) S.left--; }
      else if (a.sf.ygTo && !a.ygFell) { const to = a.sf.ygTo; if (S.who !== to) { ygtStag(S.who, false); S.who = to; ygtStag(to, true); F.ygtFly = null; } }
      else if (a.sf.ygPass) { const m = ygtNext(F, a.actor); if (m) ygtGive(F, m); }
    }
    // whoever's been hit with it hands it on
    if (!ygtTidy(F) && S.st === 'held' && a.ygHit === S.who && a.actor.side === 'hero') { const m = ygtNext(F, S.who); if (m) ygtGive(F, m, 'hit'); }
    return r;
  };
}
// the sword's in the sand: all of them take a third more. What auto-battle makes of it: that's when to spend everything, and otherwise stay on whoever's hurt already. The bar of whoever's got it can't be filled
for (const k of YGT_ALL) RFE_KINDS.add(k);          // (when the gate shuts on everyone, one press is a block for all of them)
rfeReady(() => {
  SFK_DMG.push((F, u) => (ygtIs(u) && F.ygt && F.ygt.st === 'down' ? YGT.open : 1));
  SFK_STAT.push((F, u, add) => { if (!ygtIs(u) || u.down || !F.ygt) return; if (F.ygt.st === 'down') add('ygtBare'); else if (F.ygt.who === u) add('ygtHas'); });
  SFK_AUTO.push((F, u, id, m, t) => { if (!ygtIs(t) || !F.ygt || !m) return 0; const c = m.cost || 0; return (F.ygt.st === 'down' ? 5 + 5 * c + (m.ult ? 24 : 0) : 0) + 9 * (1 - t.hp / t.hpMax); });
  sfkGloss([
    { id: 'ygtHas', name: 'Has the Sword', icon: 'ygtHas', short: "Hits 50% harder and can't be broken. Hurt them and they pass it on.", full: "Whoever's holding NOT YET hits 50% harder with it and can't be broken. Hurt them and they pass it to the next one. Block it clean while it's in the air and you knock it down." },
    { id: 'ygtBare', name: 'No Sword', icon: 'ygtBare', short: "The sword's in the sand. All of them take a third more damage.", full: "You knocked the sword out of the air. Until one of them pulls it out of the sand, all of them take a third more damage." },
  ]);
});
// one fewer of them: the ones who are left are quicker, and what each of them does with it changes when there's only one
function ygtFewer(F) { const L = ygtUp(F), k = L.length === 2 ? YGT.two : L.length === 1 ? YGT.one : 1; for (const u of L) { u.ygSpd = u.ygSpd || u.st.spd || u.spd; const s = u.ygSpd * k; if (u.next > F.now) u.next = F.now + (u.next - F.now) * u.spd / s; u.spd = s; if (u.st.spd) u.st.spd = s; } if (L.length === 1) { const u = L[0]; u.st.str = Math.round(u.st.str * 1.15); } fightEmit(F, 'ygtFewer', { n: L.length }); }
// out of the air. Up, over, and point first into the sand, in front of the party. Everybody goes back to where they were
function ygtKnock(F, a, b) {
  const s = b.L - a.t0, X = clamp(b.tgt.x + 74, 316, 372), Y = FIGHT_Y + 4, S = a.sf, cut = (q, sf) => { const W = ygtWhere(q, sf, s), P = [[0, W.x, W.gy, null, W.z], [s, W.x, W.gy, null, W.z], [s + 0.44, W.x, W.gy, null, 0]], far = W.x < b.tgt.x, h = far ? 1.06 : 1.0; if (far && ygtN(q) !== 'yew') P.push([s + h, q.x, 0, 'lin', 0, 74]); else ygtSteps(P, s + 0.44, s + h, W.x, W.gy, q.x, 0); return { P, far, h }; };
  const m = cut(a.actor, S), tl = c => [[0.1, 'jolt', 0.08, 'out'], [0.4, 'jolt', 0], [0.52, c.far ? 'fl' : 'wk', 0.12], [c.h - 0.1, c.far ? 'fl' : 'wk', 0], [c.h + 0.14, 'idle', 0.2]], sw = S.sw.filter(q => q[0] < s - 1e-6).concat([[s, 'f', { to: s + 0.72, P: [[s, null], [s + 0.3, lerp(b.tgt.x, X, 0.5), Y - 176, Y], [s + 0.6, X, Y - 100, Y], [s + 0.72, X, Y - 36, Y]], n: 2.75, a: 96, knock: 1 }], [s + 0.72, 'd', X, Y, 96]]);
  sfkCut(a, b, tl(m), 1.34, { P: m.P, sw, sa: null, th: null, tn: null, rl: m.far && ygtN(a.actor) !== 'yew' ? [s + 0.44, s + m.h, 1] : null, carry: null, home: { at: 1.32, dur: 0.02 }, kd: Object.assign({}, S.kd, { knock: s, kx: X, ky: Y }) }); S.fl = S.fl.filter(q => q[0] <= s).concat([[s + 0.46, 1]]);
  for (const w of a.ygW || []) { const c = cut(w.u, w.sf); w.sf = Object.assign({}, w.sf, { P: c.P, sw, sa: null, th: null, tn: null, rl: c.far && ygtN(w.u) !== 'yew' ? [s + 0.44, s + c.h, 1] : null, fl: w.sf.fl.filter(q => q[0] <= s).concat([[s + 0.46, 1]]), home: { at: 1.32, dur: 0.02 }, kd: a.sf.kd }); w.tail = tl(c); w.lead = w.lead.filter(k => k[0] <= s); } a.ygCut = (a.ygCut || 0) + 1; a.ygFell = true; ygtDrop(F, X, Y);
}
// where the plan has somebody at s (no drawing in this file, so it's worked out here)
function ygtWhere(u, S, s) { const P = S.P; let i = 0; while (i < P.length - 1 && s >= P[i + 1][0]) i++; const A = P[i], B = P[i + 1] || A, k = B === A ? 0 : clamp((s - A[0]) / Math.max(1e-6, B[0] - A[0]), 0, 1), e = B[3], m = e === 'in' ? Math.pow(k, 2.1) : e === 'out' ? 1 - Math.pow(1 - k, 2.4) : e === 'lin' ? k : smooth(k); return { x: lerp(A[1], B[1], m), gy: lerp(A[2] || 0, B[2] || 0, m), z: lerp(A[4] || 0, B[4] || 0, m) + (B[5] || 0) * 4 * k * (1 - k) }; }

// ---------------------------------------------------------------- fights to look at them in
{
  const E = () => [{ kind: 'gatethorn', x: 430, y: FIGHT_Y + 12 }, { kind: 'gaterowan', x: 490, y: FIGHT_Y - 22 }, { kind: 'gateyew', x: 556, y: FIGHT_Y + 2 }], two = [{ kind: 'mage' }, { kind: 'duelist' }], base = { name: 'The Three at the Gate', field: 'lastbeachlate', act: 2, area: 6, prints: true, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: E() };
  const put = (n, o) => { FIGHTS[n + 'One'] = Object.assign({}, base, { enemies: E() }, o); FIGHTS[n] = typeof withParty === 'function' ? withParty(FIGHTS[n + 'One'], two, []) : FIGHTS[n + 'One']; };
  put('gatethree', {}); FIGHTS.gatethreeAct = FIGHTS.gatethree; put('gatethreeYew', { ygtHas: 'yew' }); put('gatethreeRow', { ygtHas: 'rowan' }); put('gatethreeDown', { ygtDown: true }); put('gatethreeHalf', { ygtHalf: true, ygtHp: 0.49 }); put('gatethreeLow', { ygtHalf: true, ygtHp: 0.14 }); put('gatethreeNell', { ygtHalf: true, ygtHp: 0.14, ygtNell: true });
  for (const k of ['yew', 'rowan', 'thorn']) put('gate' + k + 'Act', { ygtHas: k });          // (what the checking tools look for: any of them on their own has the other two with them, and has the sword)
  put('gatethreeKnees', { ygtHalf: true, ygtHp: 0.49, ygtHas: 'yew', ygtBroke: 'thorn' }); put('gatethreeKnees2', { ygtHas: 'thorn', ygtBroke: 'rowan' }); put('gatethreeKnees3', { ygtHalf: true, ygtHp: 0.14, ygtHas: 'thorn', ygtBroke: 'rowan' });          // (one of them's been broken)
  put('gatethreeTwo', { ygtHalf: true, ygtHp: 0.6, ygtGone: ['thorn'], ygtHas: 'yew' }); for (const k of ['yew', 'rowan', 'thorn']) put('gatethree' + k[0].toUpperCase() + k.slice(1) + '1', { ygtHalf: true, ygtHp: 0.5, ygtGone: ['yew', 'rowan', 'thorn'].filter(q => q !== k), ygtHas: k });
}
