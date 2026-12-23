'use strict';
// THE TAILOR (area 4 act 3's secret boss, docs/plan/72-the-far-secret-bosses.md section 4): their rule, their first moves, their mind (data and engine only:
// tools load this without a page). Drawn in tailor.js, effects in tailor-fx.js. From three quarters and half health: tailor2-moves.js. The last move: tailor3-moves.js.
// Every name starts with tlr. How a move is laid out: js/foes/porter-moves.js (twn).
//
// They ran out of cloth a long time ago and started using other things. They are who cut the hole in the bottom of the sea. It was all one piece, and you can't make
// anything out of one piece.
//
// THEIR RULE: SNIP, SEW, WEAR.
//  1. Any hit you don't block clean leaves a CUT on that fighter, up to three (h.tlrCut). A cut does nothing by itself. A heal closes one.
//  2. SNIP: when the shears shut on somebody who has a cut (a blow with snip: true) and it isn't a clean block, something comes away and it's gone:
//     the end of their health bar; from 75% their next turn; from 50% one of their buttons (Skills, Items or Swap); from 25% the whole fighter (tailor2-moves.js).
//  3. They SEW IT ON the skirt, where you can see it (u.tlrGot, five at the most), and wear it: health is a shield, a turn is another turn, a button they press
//     themselves, a person makes them harder to hurt.
//  4. A clean block on a snip gets the last piece back.
//
//   tlrMeasure Measure            the tape round you, and they turn their back to write it down (no hit; the next one leaves two cuts)
//   tlrStitch  Running Stitch     in and out of the party like a needle, over one and under the next; then the thread is pulled tight (5)
//   tlrFit     Cut to Fit         a blade on each side of you (1, snip)
//   tlrBias    On the Bias        the shears come apart: a cut, a cartwheel over the blade in the floor, a cut. The first stays open in the air (2)
//   tlrPins    Pins and Needles   three pins through the edge of your coat; then they come and take them out, and put one back (4)
//   tlrTake    Take It In         they've found a loose thread on you, and wind it in (2, the second a snip)

const TLR_HALF = 0.5, TLR_Q3 = 0.75, TLR_Q1 = 0.25, TLR_MAX = 5, TLR_CUTS = 3, TLR_HPCUT = 0.2, TLR_WARD = 0.03, TLR_SHOWN = 1.5, TLR_WORN = 0.8;
const tlrIs = u => !!u && u.kind === 'tailor', tlrOf = F => (F && F.units.find(u => tlrIs(u) && !u.down)) || null;
const TLR_LT = { wt: 5, str: 0.56 }, TLR_MD = { wt: 7, str: 0.95 }, TLR_HV = { wt: 11, str: 1.45, big: true };
const TLR_BT = {
  tlrStitch: [[0.52, 0.52, 0.52, 0.86], [0.52, 0.86, 0.52, 0.62], [0.86, 0.52, 0.52, 1.24], [0.52, 0.52, 0.9, 0.86]], tlrFit: [[0, 1.75], [1, 2.3], [2, 2.8]], tlrBias: [[1.4, 0.72], [1.4, 1.24], [1.8, 0.66]],
  tlrPins: [[1.3, 1.1, 0.52, 0.72], [1.3, 1.1, 0.86, 0.56], [1.55, 1.1, 0.5, 1.02]], tlrTake: [[1.6, 1.15], [2.05, 1.15], [1.6, 1.7], [2.05, 1.45]],
};
const tlrBare = n => Array.from({ length: n }, (_, i) => Object.assign({ at: 1.5 + i * 0.5, input: 'guard', keys: [] }, i === n - 1 ? TLR_HV : TLR_MD)), tlrTail = (n, t = 0.36, r = 'run') => [[t, n, 0], [t + 0.22, r, 0.2], [t + 0.84, r, 0], [t + 1.1, 'idle', 0.26]];
// (nobody had a cut, so they said something nice and are trying harder: a quarter more, for one move)
const tlrB = (a, T, tgt, def) => twnB(a, T, tgt, a.actor.tlrTry ? Object.assign({}, def, { str: (def.str || 0) * 1.25 }) : def);

// ---------------------------------------------------------------- the rule
const tlrCutOn = (F, h, n = 1) => { if (h.down) return; const was = h.tlrCut || 0; h.tlrCut = Math.min(TLR_CUTS, was + n); if (h.tlrCut > was) fightEmit(F, 'tlrCut', { unit: h, n: h.tlrCut, more: h.tlrCut - was }); };
const tlrHas = (h, k) => !!(h.tlrLost && h.tlrLost.some(g => g.k === k));
const tlrBtnGone = (u, id) => !!(u && u.tlrLost && u.tlrLost.some(g => g.k === 'btn' && g.id === id));
// what could come away from this one now
function tlrCould(F, u, h) {
  const s = u.hp / u.hpMax, out = []; if (!tlrHas(h, 'hp')) out.push(['hp', 1]); if (s <= TLR_Q3 && !tlrHas(h, 'turn')) out.push(['turn', 1.3]);
  if (s <= TLR_HALF && !tlrHas(h, 'btn')) { const B = ['skills'], P = typeof fightPouch === 'function' ? fightPouch(F) : null; if (P && Object.values(P).some(n => n > 0)) B.push('items'); if (F.bench && F.bench.some(q => !q.down)) B.push('swap'); out.push(['btn', 1.7, B[Math.floor(F.rng() * B.length)]]); } return out;
}
function tlrSnip(F, u, h, L, k, id) {
  if (!k) { const O = tlrCould(F, u, h); if (!O.length) return null; let r = F.rng() * O.reduce((n, q) => n + q[1], 0); for (const q of O) { k = q[0]; id = q[2]; r -= q[1]; if (r < 0) break; } }
  const g = { k, id, h, who: h.kind, t: (L == null ? F.t : L) + 1.1, n: 0 }; h.tlrCut = Math.max(0, (h.tlrCut || 0) - 1); (h.tlrLost = h.tlrLost || []).push(g); (u.tlrGot = u.tlrGot || []).push(g);
  if (k === 'hp') { g.n = Math.max(1, Math.round(h.hpMax * TLR_HPCUT)); h.hpMax -= g.n; h.hp = Math.min(h.hp, h.hpMax); tlrShield(F, u); } if (k === 'turn') { try { g.slot = F.forecast(8).indexOf(h); } catch (e) { g.slot = 1; } h.next += 100 / h.spd; u.tlrAgain = true; }
  fightEmit(F, 'tlrSnip', { unit: h, by: u, k, id, piece: g }); if (u.tlrGot.length > TLR_MAX) tlrGive(F, u, u.tlrGot[0], 'fell'); return g;
}
function tlrGive(F, u, g, why) {
  const i = u.tlrGot ? u.tlrGot.indexOf(g) : -1; if (i < 0) return; u.tlrGot.splice(i, 1); const h = g.h; h.tlrLost = (h.tlrLost || []).filter(q => q !== g); if (g.k === 'hp') { h.hpMax += g.n; if (!h.down) h.hp = Math.min(h.hpMax, h.hp + g.n); } if (g.k === 'turn' && !h.down && F.units.includes(h)) h.next = Math.min(h.next, F.now + 0.01);
  if (g.k === 'man' && typeof tlrManBack === 'function') tlrManBack(F, u, h); fightEmit(F, 'tlrBack', { unit: h, by: u, k: g.k, id: g.id, piece: g, why });
}
const tlrGiveAll = (F, u, why) => { for (const g of (u.tlrGot || []).slice()) tlrGive(F, u, g, why); };
const tlrShield = (F, u) => { const n = Math.round(u.hpMax * TLR_WARD); u.ward = { n: Math.max(n, u.ward ? u.ward.n : 0), max: n, by: -9 }; };
{
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const seen = b.tlrSeen, r = fr0(F, a, b); if (!b.grade || seen) return r; b.tlrSeen = true; const h = b.struckU || b.tgt || a.target; if (!h || !tlrIs(a.actor) || h.side !== 'hero') return r; const u = a.actor; if (a.id === 'tlrBias' && b.def.tlrN === 0 && a.tlr) F.tlrSlit = { x: a.tlr.px + 16, y: a.tlr.py, t: b.L }; const safe = b.grade === 'clean' || b.key === 'dodge' && b.grade === 'good';
    if (b.def.snip) { if (b.grade === 'clean' && b.key === 'act') { const L = (u.tlrGot || []); a.tlrJam = true; if (L.length) tlrGive(F, u, L[L.length - 1], 'clean'); } else if (!safe && !h.down) { if (h.tlrCut > 0 && b.def.snip === true && tlrSnip(F, u, h, b.L)) { /* it's on the skirt now */ } else tlrCutOn(F, h, h.tlrMeas ? 2 : 1); } }
    else if (!safe && b.def.cut !== 0) tlrCutOn(F, h, h.tlrMeas ? 2 : 1); if (!safe) h.tlrMeas = false; if (b.def.pinUp && !safe && !h.down) { h.tlrPin = true; fightEmit(F, 'tlrPin', { unit: h }); } return r;
  };
  // what a hit does to them: half as much again while their back is turned or they're admiring it; less while they're wearing somebody
  const fd0 = fightDamage; fightDamage = function (from, to, d, m, mul, K) { let k = mul == null ? 1 : mul; if (tlrIs(to)) { if (to.tlrBack || to.tlrOpen) k *= TLR_SHOWN; if ((to.tlrGot || []).some(g => g.k === 'man')) k *= TLR_WORN; if (to.tlrUp) k *= 0.6; } return arguments.length > 5 ? fd0(from, to, d, m, k, K) : fd0(from, to, d, m, k); };
  // a heal closes a cut
  const fe0 = fightEmit; fightEmit = function (F, type, data) { const r = fe0.apply(this, arguments); if ((type === 'heal' || type === 'mend') && data && data.unit && data.unit.tlrCut > 0 && data.unit.side === 'hero') { data.unit.tlrCut--; fe0(F, 'tlrClose', { unit: data.unit }); } return r; };
  const ea0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, _ = 0; if (u && u.side === 'hero') { u.tlrPin = false; }
    const r = ea0(F); if (u && tlrIs(u) && !u.down) { if (a.id === 'tlrMeasure') { u.tlrBack = true; if (a.target && !a.target.down) a.target.tlrMeas = true; } if (a.id !== 'tlrWear' && a.id !== 'tlrMeasure') u.tlrTry = false; if (u.tlrAgain && !F.over) { u.tlrAgain = false; u.next = F.now + 100 / u.spd * 0.16; fightEmit(F, 'tlrAgain', { unit: u }); } if (typeof tlr2End === 'function') tlr2End(F, a, u); } return r;
  };
  // running through the cut that's still open in the air
  const fs0 = fightStart; fightStart = function (F, actor, id, target) { const r = fs0.apply(this, arguments); if (F.tlrSlit) { if (tlrIs(actor)) { F.tlrSlit = null; fightEmit(F, 'tlrShut', {}); } else if (actor && actor.side === 'hero' && MOVES[id] && !MOVES[id].ranged && !MOVES[id].ally && MOVES[id].kind !== 'cast' && target && tlrIs(target)) { tlrCutOn(F, actor); } } if (tlrIs(actor)) { actor.tlrBack = false; actor.tlrOpen = false; actor.tlrUp = false; } return r; };
  // pinned to the floor: can't be swapped out. A button that isn't there can't be pressed
  const sw0 = fightSwap; fightSwap = function (F, out, inn) { if (out && out.tlrPin || F.turn && tlrBtnGone(F.turn, 'swap') || inn && inn.tlrOut) return false; return sw0.apply(this, arguments); };
  const mf0 = makeFight; makeFight = function (def) {
    const F = mf0.apply(this, arguments), u = F.units.find(tlrIs); for (const h of F.units.concat(F.bench || [])) { h.tlrCut = 0; h.tlrLost = null; h.tlrPin = false; h.tlrOut = false; h.tlrMeas = false; } if (!u) return F; F.tlrSlit = null; if (def.tlrHp) u.hp = Math.round(u.hpMax * def.tlrHp); if (def.tlrCuts) for (const h of F.units) if (h.side === 'hero') h.tlrCut = def.tlrCuts; if (typeof tlr2Make === 'function') tlr2Make(F, u, def); u.minHp = u.tlrSky ? 0 : 1;
    const c0 = F.choose; F.choose = function (c) { const w = F.turn; if (w && w.tlrLost && c && (((c.cmd === 'skill' || c.cmd === 'lore') && tlrBtnGone(w, 'skills')) || (c.cmd === 'item' && tlrBtnGone(w, 'items')))) return false; return c0.apply(this, arguments); }; const q0 = F.canSwap; F.canSwap = () => !(F.turn && tlrBtnGone(F.turn, 'swap')) && q0(); return F;
  };
}

// ---------------------------------------------------------------- the moves
// they walk up, take a tape round you and turn away to write it down
function tlrMeasurePlan(F, a) {
  const u = a.actor, g = twnOnly(a), y = twnGy(a, g, 1), X = g.x + 42; a.tlr = { g, A: 0.98, B: 1.34, X, y };
  a.tw = { P: [[0.06, u.x, 0], [0.74, X, y, 'walk'], [0.9, X + 3, y], [0.98, X - 3, y, 'in'], [1.34, X + 7, y, 'out'], [2.0, X + 6, y], [2.7, u.x, 0, 'walk']], fl: [[0, 1], [2.06, 0]], home: { at: 9, dur: 0.1 } };
  jgLead(a, [[0.2, 'runB', 0.16], [0.68, 'runB', 0], [0.86, 'msA', 0.18], [0.98, 'msB', 0.08, 'in'], [1.2, 'msB', 0], [1.34, 'msC', 0.12, 'in'], [1.6, 'msLook', 0.2], [1.92, 'msLook', 0], [2.12, 'runB', 0.18], [2.62, 'runB', 0], [2.84, 'write', 0.2]]);
}
// over: a leap and a stab down; under: along the floor. The body goes all the way past each time, and the thread is behind it
function tlrStitchPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 4), G = jgBeat(F, a, TLR_BT.tlrStitch), T = [1.28]; for (const g of G) T.push(T[T.length - 1] + g); const C = T.pop(), P = [[0.06, u.x, 0], [0.5, u.x + 12, 2], [T[0] - 0.32, u.x + 16, 2]], fl = [[0, 1]], K = [[0.28, 'stSet', 0.24], [0.6, 'stA', 0.24], [T[0] - 0.34, 'stA', 0], [T[0] - 0.2, 'stGo', 0.1]], O = []; let d = 1, over = F.rng() < 0.5;
  T.forEach((t, i) => { const h = W[i], y = twnGy(a, h, 1), X = h.x + d * (over ? 40 : 42), n = over ? 'stO' : 'stU'; O.push(over); if (i) { const p = W[i - 1], x0 = p.x - (-d) * 64, y0 = twnGy(a, p, 1); P.push([t - 0.3, x0 + d * 4, lerp(y0, y, 0.6)]); fl.push([t - 0.34, d > 0 ? 1 : 0]); K.push([T[i - 1] + 0.26, 'stF', 0.14], [t - 0.3, 'stA', 0.12], [t - 0.14, 'stGo', 0.1]); }
    P.push([t, X, y, 'in', over ? 24 : 0], [t + 0.19, h.x - d * 64, y, 'out', 0, over ? 10 : 0]); K.push([t, n, 0.07, 'in'], [t + 0.12, n, 0.0]); d = -d; over = F.rng() < 0.3 ? over : !over; });
  const L = W[3], X = L.x + 66, yy = twnGy(a, L, 1); fl.push([T[3] + 0.24, 1]); K.push([T[3] + 0.24, 'stF', 0.12], [T[3] + 0.44, 'plA', 0.16], [C - 0.06, 'plB', Math.max(0.06, C - T[3] - 0.52)], [C, 'plC', 0.08, 'in'], [C + 0.14, 'plF', 0.13, 'out']); P.push([C - 0.06, X - 4, yy], [C + 0.08, X + 10, yy, 'out']);
  a.tlr = { W: W.concat([L]), T, C, O, P }; twnSet(F, a, { P, fl, home: { at: 0.5, dur: 0.62, face: 0 } }, K, T.map((t, i) => tlrB(a, t, W[i], Object.assign({ pk: O[i] ? 'over' : 'under', tlrN: i }, TLR_LT))).concat([tlrB(a, C, L, Object.assign({ pk: 'pull', far: true }, TLR_MD))]));
}
// one of the ways the shears shut. n: 0 straight, 1 half and then all the way, 2 half, open again, and shut. The hands sliding down the rings always comes last
function tlrFitKeys(n, T) { const K = [[T - 0.12, 'ftSl', 0.24], [T, 'ftC', 0.07, 'in'], [T + 0.14, 'ftCf', 0.12, 'out']]; if (n === 0) K.push([T - 0.42, 'ftO', 0.2]); if (n > 0) K.push([T - (n === 1 ? 1.02 : 1.46), 'ftO', 0.18], [T - (n === 1 ? 0.92 : 1.36), 'ftH', 0.08, 'in'], [T - (n === 1 ? 0.42 : 1.1), 'ftH2', 0.24]); if (n === 2) K.push([T - 0.76, 'ftO', 0.2], [T - 0.42, 'ftO', 0]); return K; }
function tlrFitPlan(F, a) {
  const u = a.actor, g = twnOnly(a), [n, T] = jgBeat(F, a, TLR_BT.tlrFit), y = twnGy(a, g, 1), X = g.x + 58; a.tlr = { g, T: [T], n, X };
  twnSet(F, a, { P: [[0.24, u.x, 0], [T - (n === 0 ? 0.5 : n === 1 ? 1.14 : 1.58), X + 8, y, 'walk'], [T - 0.1, X + 10, y], [T, X - 2, y, 'in']], home: { at: 0.62, dur: 0.62, face: 0 } }, [[0.22, 'ftUp', 0.2], [0.44, 'ftW', 0.2], [T - (n === 0 ? 0.6 : n === 1 ? 1.2 : 1.64), 'ftW', 0]].concat(tlrFitKeys(n, T)), [tlrB(a, T, g, Object.assign({ pk: 'shut', snip: true }, TLR_HV))]);
}
function tlrBiasPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), [A, g] = jgBeat(F, a, TLR_BT.tlrBias), B = A + g, y = i => twnGy(a, W[i], 1), X = W[0].x + 50, X2 = W[1].x + 48, st = g > 1, px = X - 20, py = y(0), ov = A + 0.2, land = B - 0.24; a.tlr = { W, A, B, st, px, py: u.y + py, ov, land, back: B + 0.52, got: B + 0.86 };
  const P = [[0.3, u.x, 0], [A - 0.36, X + 18, y(0), 'walk'], [A - 0.1, X + 20, y(0)], [A, X, y(0), 'in'], [A + 0.18, X - 3, y(0)]]; if (st) P.push([A + 0.4, px, py, null, 56, 14], [B - 0.52, px, py, null, 56], [land, X2 + 12, y(1), null, 0, 16]); else P.push([land, X2 + 14, y(1), null, 0, 46]); P.push([B - 0.09, X2 + 14, y(1)], [B, X2, y(1), 'in']);
  const K = [[0.26, 'bsJ', 0.22], [0.44, 'bsJ', 0], [0.6, 'bsP', 0.1, 'out'], [A - 0.42, 'bsP', 0], [A - 0.1, 'bsA', 0.26], [A, 'bs1', 0.07, 'in'], [A + 0.14, 'bs1F', 0.12, 'out']]; if (st) K.push([A + 0.3, 'bsC', 0.1], [A + 0.44, 'bsS', 0.14], [B - 0.54, 'bsS', 0], [B - 0.41, 'bsR', 0.13, 'lin'], [land - 0.05, 'bsR2', 0.1, 'lin'], [land - 0.049, 'bsL', 0]); else K.push([A + 0.24, 'bsL', 0.09], [(A + land) / 2 + 0.06, 'bsR', (land - A) / 2 - 0.16, 'lin'], [land - 0.05, 'bsR2', (land - A) / 2 - 0.12, 'lin'], [land - 0.049, 'bsL', 0]); K.push([B - 0.09, 'bsB', 0.15], [B, 'bs2', 0.07, 'in'], [B + 0.14, 'bs2F', 0.12, 'out']);
  twnSet(F, a, { P, home: { at: 0.86, dur: 0.66, face: 0 } }, K, [tlrB(a, A, W[0], Object.assign({ pk: 'bias', tlrN: 0 }, TLR_MD)), tlrB(a, B, W[1], Object.assign({ pk: 'bias', tlrN: 1 }, TLR_HV, { str: 1.3 }))]);
}
// the pins go through the edge of the coat; one comes out, two; and the third goes in
function tlrPinsPlan(F, a) {
  const u = a.actor, g = twnOnly(a), [A, g1, g2, g3] = jgBeat(F, a, TLR_BT.tlrPins), B = A + g1, C = B + g2, D = C + g3, y = twnGy(a, g, 1), X = g.x + 40; a.tlr = { g, A, B, C, D, go: A - 0.2, X, pins: [[-8, -12], [0, -4], [9, -9]] };
  twnSet(F, a, { P: [[0.1, u.x, 0], [A - 0.24, u.x + 7, 0], [A - 0.2, u.x - 10, 0, 'in'], [A + 0.12, u.x - 10, 0], [B - 0.32, X, y, 'walk'], [B - 0.06, X - 3, y], [B + 0.12, X + 8, y, 'out'], [C - 0.08, X - 1, y], [C + 0.1, X + 8, y, 'out'], [D - 0.1, X + 12, y], [D, X - 6, y, 'in']], home: { at: 0.5, dur: 0.62, face: 0 } },
    [[0.32, 'pnA', 0.26], [0.7, 'pnA', 0], [A - 0.28, 'pnB', 0.26], [A - 0.2, 'pnC', 0.06, 'in'], [A - 0.02, 'pnC', 0], [A + 0.2, 'pnR', 0.18], [B - 0.38, 'pnR', 0], [B - 0.12, 'pnT', 0.2], [B, 'pnP', 0.08, 'in'], [C - 0.12, 'pnT2', Math.min(0.24, g2 * 0.4)], [C, 'pnP2', 0.08, 'in'], [D - 0.1, 'pnW', Math.min(0.32, g3 * 0.5)], [D, 'pnS', 0.07, 'in'], [D + 0.2, 'pnS', 0]],
    [tlrB(a, A, g, Object.assign({ pk: 'pins', far: true }, TLR_LT, { str: 0.6 })), tlrB(a, B, g, Object.assign({ pk: 'pull1' }, TLR_LT, { str: 0.45 })), tlrB(a, C, g, Object.assign({ pk: 'pull2' }, TLR_LT, { str: 0.45 })), tlrB(a, D, g, Object.assign({ pk: 'push', pinUp: true }, TLR_HV, { str: 1.05 }))]);
}
// a hook on a thread. The first tug is them pulling: block that and your feet are dug in. The second is the shears you're being pulled to
function tlrTakePlan(F, a) {
  const u = a.actor, g = twnOnly(a), [A, d] = jgBeat(F, a, TLR_BT.tlrTake), B = A + d, y = twnGy(a, g, 1), X = Math.min(u.x - 30, g.x + 168), th = 0.86, K = [[0.3, 'tkA', 0.26], [th - 0.08, 'tkA', 0], [th, 'tkC', 0.08, 'in'], [th + 0.2, 'tkC', 0], [th + 0.38, 'tkH', 0.16], [A - 0.08, 'tkH', 0], [A, 'tkY', 0.08, 'in']]; let t = A + 0.16, j = 0; while (t < B - 0.42) { K.push([t, j % 2 ? 'tkR2' : 'tkR1', 0.14]); t += 0.16; j++; }
  K.push([B - 0.12, 'tkO', 0.24], [B, 'tkX', 0.07, 'in'], [B + 0.14, 'tkXf', 0.12, 'out']); a.tlr = { g, A, B, th, X, pull: X - 58 - g.x, y };
  twnSet(F, a, { P: [[0.1, u.x, 0], [0.7, X, y, 'walk'], [A - 0.05, X, y], [A + 0.08, X + 6, y, 'out'], [B - 0.1, X + 8, y], [B, X - 3, y, 'in']], home: { at: 0.6, dur: 0.5 } }, K, [tlrB(a, A, g, Object.assign({ pk: 'tug', far: true, tug: true }, TLR_LT, { str: 0.5 })), tlrB(a, B, g, Object.assign({ pk: 'shut', far: true, snip: true, tkB: true }, TLR_HV))]);
}
// (dug in: the shears have further to go, and hit half as hard)
{ const f0 = fightResolve; fightResolve = function (F, a, b) { if (a.id === 'tlrTake' && b.def.tkB && !b.tlrHalved) { b.tlrHalved = true; const q = a.blows[0]; if (q && q.grade === 'clean') b.def = Object.assign({}, b.def, { str: b.def.str * 0.5 }); } return f0(F, a, b); }; }
Object.assign(MOVES, {
  tlrMeasure: { name: 'Measure', who: 'tailor', hint: 'The next hit on them leaves two cuts. Their back is turned while they write it down', ranged: true, bare: true, delay: 0.72, prep: tlrMeasurePlan, lead: [], blows: [], tail: [], end: 2.9 },
  tlrStitch: { name: 'Running Stitch', who: 'tailor', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1, prep: tlrStitchPlan, lead: [], blows: tlrBare(5), tail: tlrTail('plF'), end: 1.5, camTall: 116 },
  tlrFit: { name: 'Cut to Fit', who: 'tailor', ranged: true, delay: 1.05, prep: tlrFitPlan, lead: [], blows: tlrBare(1), tail: [[0.34, 'ftCf', 0], [0.52, 'ftBk', 0.18], [0.7, 'run', 0.18], [1.2, 'run', 0], [1.44, 'idle', 0.24]], end: 1.46, camTall: 116 },
  tlrBias: { name: 'On the Bias', who: 'tailor', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1, prep: tlrBiasPlan, lead: [], blows: tlrBare(2), tail: [[0.3, 'bs2F', 0], [0.5, 'bsTug', 0.18], [0.8, 'bsTug', 0], [0.88, 'bsGot', 0.08], [1.06, 'run', 0.16], [1.5, 'run', 0], [1.74, 'idle', 0.24]], end: 1.78, camTall: 130 },
  tlrPins: { name: 'Pins and Needles', who: 'tailor', ranged: true, delay: 1.1, prep: tlrPinsPlan, lead: [], blows: tlrBare(4), tail: tlrTail('pnS', 0.34, 'runB'), end: 1.48, camTall: 110 },
  tlrTake: { name: 'Take It In', who: 'tailor', ranged: true, delay: 1.15, prep: tlrTakePlan, lead: [], blows: tlrBare(2), tail: [[0.34, 'tkXf', 0], [0.52, 'ftBk', 0.18], [0.7, 'run', 0.18], [1.08, 'run', 0], [1.3, 'idle', 0.22]], end: 1.36, camTall: 112 },
});
// they measure whoever is best dressed. Shears go for whoever has a cut, and never the same one twice in a row
const tlrBest = F => F.living('hero').slice().sort((p, q) => (q.st.def || 0) + (q.st.res || 0) - (p.st.def || 0) - (p.st.res || 0))[0];
function tlrAimCut(F, u) { const L = F.living('hero'), O = L.length > 1 ? L.filter(h => h !== u.mem.tlrLastSnip) : L, C = O.filter(h => h.tlrCut > 0), P = C.length ? C : O, h = P[Math.floor(F.rng() * P.length)]; u.mem.tlrLastSnip = h; return h; }
MOVES.tlrMeasure.aimAt = F => tlrBest(F); for (const k of ['tlrFit', 'tlrTake']) MOVES[k].aimAt = tlrAimCut;

// ---------------------------------------------------------------- their mind
function tlrAi(F, u) {
  const m = u.mem, H = F.living('hero'), cuts = H.reduce((n, h) => n + (h.tlrCut || 0), 0); m.tlrN = (m.tlrN || 0) + 1; if (typeof tlr3Ai === 'function') { const id = tlr3Ai(F, u); if (id) return id; } if (typeof tlr2Ai === 'function') { const id = tlr2Ai(F, u); if (id) return id; }
  if (!m.twLast) { m.tlrM = 0; return twnDid(u, 'tlrMeasure'); } m.tlrM = (m.tlrM || 0) + 1; if (m.tlrM >= 5 && !m.tlrSnips && F.rng() < 0.6) { m.tlrM = 0; return twnDid(u, 'tlrMeasure'); }
  // nobody has a mark on them: they stop, look you over, and say so. Then they try harder
  if (!cuts && m.tlrN > 3 && m.tlrN - (m.tlrSaid || -9) > 4) { m.tlrSaid = m.tlrN; u.tlrTry = true; fightEmit(F, 'tlrPraise', { unit: u }); }
  const row = H.length > 1, S = ['tlrFit', 'tlrTake', 'tlrSecond', 'tlrOut'].includes(m.twLast), id = twnPick(F, u, [['tlrStitch', row ? 1.2 : 0.9], ['tlrBias', 1.1], ['tlrPins', 1], ['tlrFit', S ? 0 : cuts ? 2.5 : 0.7], ['tlrTake', S ? 0 : cuts ? 2.3 : 0.7]].concat(typeof tlr2List === 'function' ? tlr2List(F, u, cuts, S) : [])); return id;
}
KITS.tailor = { name: 'The Tailor', art: 'tailor', boss: true, secret: true, hp: 38000, stats: { str: 130, mag: 70, def: 30, res: 30, spd: 40 }, stagger: 96, weak: ['fire'], resist: ['wind'], immune: ['sleep', 'frozen', 'confused', 'doom'],
  moves: ['tlrMeasure', 'tlrStitch', 'tlrFit', 'tlrBias', 'tlrPins', 'tlrTake'], ai: tlrAi };
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'tlrCut', name: 'Cut', icon: 'tlrCut', short: "A cut the Tailor left. It does nothing, but if the shears shut on this fighter and it isn't a clean block, something comes away. A heal closes one.", full: "Any hit from the Tailor that isn't blocked clean leaves a cut, up to three. When the shears shut on a fighter who has one, a piece comes off: the end of their health bar, their next turn, one of their buttons, or the whole fighter. The Tailor sews it on and wears it. A clean block when the shears shut gets the last piece back. Healing closes a cut." },
  { id: 'tlrGone', name: 'A Piece Missing', icon: 'tlrGone', short: 'The Tailor is wearing something of theirs. Block the shears clean to get it back.', full: "The Tailor cut a piece off this fighter and sewed it on. Block the shears clean when they shut and the last piece taken comes back. Up to five pieces can be on the skirt at once; a sixth makes the oldest fall off." },
  { id: 'tlrGot', name: 'Pieces Sewn On', icon: 'tlrGot', short: 'What the Tailor is wearing. Health is a shield, a turn is another turn, a button they press themselves, and a person makes them harder to hurt.', full: 'Every piece the Tailor cuts off somebody goes on the skirt, five at the most, and they use it. The last one on is the first one you get back.' },
  { id: 'tlrShown', name: 'Back Turned', icon: 'tlrShown', short: "They aren't looking. Everything does half as much again until their next move.", full: "The Tailor writes down everything they measure, and turns away to do it. Until their next move everything does half as much damage again." },
  { id: 'tlrPin', name: 'Pinned', icon: 'tlrPin', short: "Pinned to the floor by the coat. They can't be swapped out until they have had a turn.", full: "There's a pin through the edge of their coat. They can't be swapped out until they have had a turn." },
  { id: 'tlrMeas', name: 'Measured', icon: 'tlrMeas', short: 'The next hit on them leaves two cuts.', full: 'The Tailor has their measurements. The next hit from the Tailor that isn\'t blocked clean leaves two cuts.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
{ const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); if (u.down && !u.tlrOut) return; if (tlrIs(u)) { if (u.tlrGot && u.tlrGot.length) add('tlrGot', u.tlrGot.length); if (u.tlrBack || u.tlrOpen) add('tlrShown'); return; } if (u.side !== 'hero') return; if (u.tlrCut > 0) add('tlrCut', u.tlrCut); if (u.tlrLost && u.tlrLost.length) add('tlrGone', u.tlrLost.length); if (u.tlrPin) add('tlrPin'); if (u.tlrMeas) add('tlrMeas'); }; }
// the auto-battle: heal cuts while they're waiting to be used; hit while the back is turned
{ const a0 = clbAuto; clbAuto = function (F, u, id, m, t) { let v = a0(F, u, id, m, t); if (!tlrOf(F)) return v; if (m.ally && t && t.tlrCut > 0) v += 90 * t.tlrCut; if (t && tlrIs(t) && (t.tlrBack || t.tlrOpen) && !m.ally) v += autoDamage(F, u, m, t).dmg * 0.4; return v; }; }
// (to try them: tools/film.html?fight=tailorAct. tailorHalf, tailorQuarter, tailorUlt: further on; tailorOne: one fighter left standing; tailorCuts: everyone has been cut already)
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }], bench = [{ kind: 'archer' }, { kind: 'healer' }];
  FIGHTS.tailor = { name: 'The Tailor', field: 'longpier', heroes: H(), enemies: [{ kind: 'tailor', x: 460, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { const A = FIGHTS.tailorAct = withParty(FIGHTS.tailor, two, bench); FIGHTS.tailorCuts = Object.assign({}, A, { tlrCuts: 2 }); FIGHTS.tailorHalf = Object.assign({}, A, { tlrHp: 0.51 }); FIGHTS.tailorPast = Object.assign({}, A, { tlrHp: 0.48, tlrFolded: true, tlrCuts: 1 }); FIGHTS.tailorQuarter = Object.assign({}, A, { tlrHp: 0.24, tlrFolded: true, tlrCuts: 1 }); FIGHTS.tailorUlt = Object.assign({}, A, { tlrHp: 0.11, tlrFolded: true, tlrCuts: 1, tlrWearing: true }); FIGHTS.tailorFall = Object.assign({}, A, { tlrHp: 0.02, tlrFolded: true, tlrDone: true, tlrCuts: 1, tlrWearing: true }); FIGHTS.tailorOne = Object.assign({}, FIGHTS.tailor, { tlrHp: 0.11, tlrFolded: true, tlrCuts: 1 }); }
}
