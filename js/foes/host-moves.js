'use strict';
// THE HOST (area 4 act 2's boss, docs/plan/75-area-4-enemies.md 6.2): his moves, his rule, his mind (data and engine only: tools load this without a page).
// Drawn in host.js, effects in host-fx.js. His second half, in the ballroom: host2-moves.js. Every name starts with hst. How a move is laid out:
// js/foes/porter-moves.js (twn).
//
// He has laid fifty tables every evening since the boats stopped coming, and nobody has sat down at one. You are the first. He is not going to let you leave tired.
//
// HIS RULE: HE MAKES YOU WELL. Every fourth move he asks if everything is all right, and heals the whole party. But if somebody is at full health when he asks,
// they look ready for bed, and he puts them there: out for two of his moves (then up again, fresh). One at a time, and never the last one standing.
// So being hurt is safe, and whoever is at full health can be swapped out before he gets there. His people's gifts (offers-moves.js) are still going round.
//
//   hstWell    Is Everything All Right?   a small bow, three covered plates (everyone heals; whoever is at full health goes to bed)
//   hstChair   Do Sit Down                three chairs, each sent across the floor in its own time (3)
//   hstCloth   Tablecloth                 whipped out from under everything, and nothing falls over (2)
//   hstSilver  Silver Service             from the outside in: fork, fork, knife, spoon, and the ladle (5)
//   hstTrolley Trolley                    he rides it through you, and back, and gets off on one of you (3)
//   hstRope    Bell Rope                  he rings. Something comes down on somebody. He rings again (2)
//   hstTuck    Turn Down the Bed          a blanket over you, tucked in, and the pillow (3)
//   hstCork    Corkscrew                  on one toe, the point coming round and round; then he has to get it out again (4)
//   hstToast   On the House               a cork for one of you, and the bottle for everybody

const HST_HALF = 0.58, HST_LAST = 0.22, HST_ROUND = 3, HST_NAP = 2, HST_HEAL = 0.3;
const hstIs = u => !!u && u.kind === 'host';
const HST_LT = { wt: 5, str: 0.6 }, HST_MD = { wt: 7, str: 0.85 }, HST_HV = { wt: 11, str: 1.35, big: true };
const HST_BT = {
  hstChair: [[1.78, 2.24, 3.0], [2.44, 1.86, 2.9], [1.7, 2.86, 2.4]], hstCloth: [[1.55, 0.95], [2.1, 1.3], [1.8, 0.8]], hstSilver: [[0.52, 0.34, 0.8, 0.46], [0.34, 0.34, 0.95, 0.4], [0.74, 0.38, 0.38, 0.9]],
  hstTrolley: [[1.05, 0.92], [1.3, 0.8], [1.0, 1.24]], hstRope: [[1, 0.8, 1.15], [2, 0.62, 1.5], [3, 0.7, 0.95]], hstTuck: [[1.62, 0.62, 1.1], [1.95, 0.9, 0.72], [1.62, 0.7, 1.5]], hstCork: [[0.4, 0.4, 1.0], [0.4, 0.8, 0.8], [0.34, 0.5, 1.35]], hstToast: [[2, 0.95], [3, 0.8], [4, 1.1]],
};
const hstBare = n => Array.from({ length: n }, (_, i) => Object.assign({ at: 1.5 + i * 0.5, input: 'guard', keys: [] }, i === n - 1 ? HST_HV : HST_MD)), hstTail = (n, t = 0.36, r = 'run') => [[t, n, 0], [t + 0.22, r, 0.2], [t + 0.84, r, 0], [t + 1.1, 'idle', 0.26]];

// ---------------------------------------------------------------- the rule
const hstFull = u => u.hp >= u.hpMax - 0.5;
// who he would put to bed if he asked now
function hstNext(F) { const L = F.living('hero').filter(h => !h.off); if (L.length < 2 || F.units.some(u => u.hstNap)) return null; const Q = L.filter(hstFull); return Q.length ? Q.find(h => h !== F.hstWas) || Q[0] : null; }
function hstUp(F, u) { u.hstNap = 0; u.ofrBed = false; u.down = false; u.hp = u.hpMax; u.next = Math.max(u.next || 0, F.now) + 30 / u.spd; fightEmit(F, 'ofrWake', { unit: u }); }
function hstServe(F, u) {
  const n = hstNext(F); fightEmit(F, 'hstServe', { unit: u, bed: n });
  for (const h of F.living('hero')) if (h !== n) { const k = Math.min(h.hpMax - h.hp, Math.ceil(h.hpMax * HST_HEAL)); if (k > 0) { h.hp += k; fightEmit(F, 'heal', { unit: h, heal: k }); } }
  if (n) { F.hstWas = n; n.hstNap = HST_NAP; n.ofrBed = true; n.down = true; n.fx = {}; n.slow = 0; n.static = 0; n.brace = false; fightEmit(F, 'ofrBed', { unit: n }); }
}
{
  // up they get after two of his moves, or at once if nobody else is left standing
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act; if (a && a.actor && hstIs(a.actor)) { if (a.id === 'hstWell') hstServe(F, a.actor); else if (a.id !== 'hstBall') for (const u of F.units) if (u.hstNap && --u.hstNap <= 0) hstUp(F, u); }
    if (F.units.some(u => u.hstNap) && !F.living('hero').length) for (const u of F.units) if (u.hstNap) hstUp(F, u);
    const r = fe0(F); if (F.over) for (const u of F.units) if (u.hstNap) { u.hstNap = 0; if (F.over === 'won' && u.ofrBed) hstUp(F, u); } return r;
  };
}

// ---------------------------------------------------------------- the moves
function hstWellPlan(F, a) { const u = a.actor; a.hst = { t: [0.86, 1.02, 1.18], up: 1.5 }; a.tw = { fl: [[0, 1]], P: [[0.05, u.x, 0], [0.55, u.x - 34, 4, 'walk'], [1.95, u.x - 34, 4], [2.4, u.x, 0, 'walk']], home: { at: 9, dur: 0.1 } }; jgLead(a, [[0.2, 'run', 0.18], [0.5, 'run', 0], [0.72, 'weA', 0.2], [0.98, 'weB', 0.2], [1.3, 'weB', 0], [1.46, 'snapA', 0.12], [1.52, 'snapB', 0.05, 'in'], [1.8, 'snapB', 0], [1.98, 'run', 0.16], [2.3, 'run', 0], [2.5, 'idle', 0.2]]); }
// S: when he sends each chair off; T: when it gets there
function hstChairPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), T = jgBeat(F, a, HST_BT.hstChair), S = [0.86, 1.3, 1.74], X = u.x - 18; a.hst = { W, S, T, X };
  twnSet(F, a, { P: [[0.06, u.x, 0], [0.4, X, 2, 'walk']], fl: [[0, 1]], home: { at: 0.4, dur: 0.44 } }, [[0.2, 'run', 0.16], [0.36, 'run', 0], [0.52, 'snapA', 0.14], [0.58, 'snapB', 0.05, 'in'], [0.78, 'chA', 0.16], [S[0], 'chC', 0.07, 'in'], [S[0] + 0.12, 'chF', 0.1, 'out'], [S[1] - 0.12, 'chBA', 0.18], [S[1], 'chBC', 0.08, 'in'], [S[1] + 0.12, 'chBF', 0.1, 'out'], [S[2] - 0.1, 'chA', 0.18], [S[2], 'chC', 0.07, 'in'], [S[2] + 0.12, 'chF', 0.1, 'out'], [S[2] + 0.4, 'chWait', 0.2]],
    T.map((t, i) => twnB(a, t, W[i], Object.assign({ pk: 'chair', far: true, hstN: i }, i === 2 ? HST_HV : HST_MD, i === 2 ? { str: 1.1 } : {}))));
}
// out it comes, and everything on the table is where it was; round over his head, and down
function hstClothPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), [A, g] = jgBeat(F, a, HST_BT.hstCloth), B = A + g, X = 398, y = 278 - u.y; a.hst = { W, A, B, X, tb: { x: 338, y: 280 }, take: 0.95 };
  twnSet(F, a, { P: [[0.06, u.x, 0], [0.62, X, y, 'walk'], [A - 0.06, X + 2, y], [A + 0.1, X + 16, y, 'out'], [B - 0.1, X + 10, y], [B, X - 2, y, 'in']], fl: [[0, 1]], home: { at: 0.62, dur: 0.56, face: 0 } },
    [[0.2, 'run', 0.16], [0.56, 'run', 0], [0.86, 'clTake', 0.22], [A - 0.4, 'clTake', 0], [A - 0.08, 'clTight', 0.3], [A, 'clYank', 0.07, 'in'], [A + 0.14, 'clYankF', 0.12, 'out'], [B - 0.38, 'clOver', Math.min(0.24, g - 0.5)], [B - 0.08, 'clOverB', 0.26], [B, 'clWhip', 0.07, 'in'], [B + 0.14, 'clWhipF', 0.13, 'out'], [B + 0.5, 'clLay', 0.2]],
    [twnB(a, A, W[0], Object.assign({ pk: 'cloth', far: true }, HST_HV, { str: 1.1 })), twnB(a, B, W[1], Object.assign({ pk: 'cloth', far: true }, HST_HV))]);
}
function hstSilverPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 5), G = jgBeat(F, a, HST_BT.hstSilver), T = [1.5]; for (const g of G) T.push(T[T.length - 1] + g); const n = ['sv1', 'sv2', 'sv1', 'sv3', 'svL'], K = [[0.2, 'run', 0.16], [0.36, 'run', 0], [0.62, 'svOpen', 0.22], [0.92, 'svOpen', 0], [1.08, 'svPick', 0.12]], S = T.map((t, i) => t - (i === 4 ? 0.3 : 0.21));
  S.forEach((s, i) => { const p = i ? s - S[i - 1] : 0.3; if (i && p > 0.42) K.push([s - 0.24, 'svPick', Math.min(0.14, p - 0.3)]); if (i === 4) K.push([s - 0.16, 'svLa', 0.12], [s - 0.05, 'svLb', 0.1]); else K.push([s - 0.07, n[i] + 'a', Math.min(0.15, p * 0.45)]); K.push([s, n[i] + 'c', 0.06, 'in']); }); a.hst = { W, T, S };
  twnSet(F, a, { P: [[0.06, u.x, 0], [0.4, u.x - 26, 3, 'walk']], fl: [[0, 1]], home: { at: 0.4, dur: 0.44 } }, K, T.map((t, i) => twnB(a, t, W[i], Object.assign({ pk: ['fork', 'fork', 'knife', 'spoon', 'ladle'][i], far: true, hstN: i }, i === 4 ? HST_HV : HST_LT))));
}
// from the right, through one of you and off the left; back again behind the table, through another; and he gets off on the way past
function hstTrolleyPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), [g1, g2] = jgBeat(F, a, HST_BT.hstTrolley), A = 1.62, B = A + g1, C = B + g2, up = 36, y = i => twnGy(a, W[i], 1), v = 440, off = A + 0.34, m = (A + B) / 2 + 0.06, L = W[1];
  const P = [[0.06, u.x, 0], [0.5, u.x + 72, y(0), 'walk'], [0.86, u.x + 74, y(0)], [1.2, u.x + 8, y(0), 'in'], [1.36, W[0].x + 140, y(0), null, up, 14], [A, W[0].x + 34, y(0), 'lin', up], [m - 0.12, -90, y(0), 'lin', up], [m - 0.1, -90, y(1)], [B, L.x - 34, y(1), 'lin', up], [B + 0.16, L.x + 30, y(1), 'lin', up], [B + g2 * 0.5, W[2].x + 104, (y(1) + y(2)) / 2, 'out', 128], [C - 0.1, W[2].x + 62, y(2), null, 66], [C, W[2].x + 60, y(2), 'in', 0]];
  a.hst = { W, A, B, C, m, up, in: 0.5, t0: 0.86, v, y: [y(0), y(1), y(2)] };
  twnSet(F, a, { after: true, P, fl: [[0, 0], [0.62, 1], [m - 0.11, 0], [B + 0.2, 1]], hid: [[m - 0.14, m - 0.08]], home: { at: 0.6, dur: 0.6, face: 0 } }, [[0.2, 'run', 0.16], [0.5, 'run', 0], [0.78, 'trPush', 0.2], [1.16, 'trPush', 0], [1.26, 'trHop', 0.1], [1.4, 'trRide', 0.12], [m - 0.1, 'trRide', 0], [m, 'trRideB', 0.1], [B + 0.1, 'trRideB', 0], [B + 0.24, 'trOff', 0.12], [B + g2 * 0.5 + 0.04, 'trTuck', 0.14], [C - 0.12, 'trOff', 0.12], [C, 'tySlam', 0.07, 'in'], [C + 0.14, 'tySlamF', 0.13, 'out']],
    [twnB(a, A, W[0], Object.assign({ pk: 'cart', far: true }, HST_MD, { str: 1 })), twnB(a, B, W[1], Object.assign({ pk: 'cart', far: true, hstBack: true }, HST_MD, { str: 1 })), twnB(a, C, W[2], Object.assign({ pk: 'tray' }, HST_HV))]);
}
// R: when he pulls. The plates on the last pull of the first lot, and the big light on the one after
function hstRopePlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), [n, w, g] = jgBeat(F, a, HST_BT.hstRope), R = [], X = u.x - 12, K = [[0.2, 'run', 0.16], [0.34, 'run', 0], [0.6, 'roA', 0.22]]; let t = 0.96; for (let i = 0; i < n; i++) { R.push(t); t += 0.46; } const A = R[n - 1] + w, B = A + g, last = B - 0.72; R.push(last);
  R.forEach((r, i) => { K.push([r - 0.12, 'roA', i ? 0.14 : 0], [r, i === n ? 'roC' : 'roB', 0.09, 'in'], [r + 0.16, i === n ? 'roC' : 'roB', 0]); }); K.push([Math.min(A - 0.05, last - 0.3), 'roL', 0.16]); K.sort((p, q) => p[0] - q[0]); a.hst = { W, R, A, B, n, x: X - 15, y: u.y };
  twnSet(F, a, { P: [[0.06, u.x, 0], [0.36, X, 1, 'walk']], fl: [[0, 1]], home: { at: 0.5, dur: 0.4 } }, K, [twnB(a, A, W[0], Object.assign({ pk: 'plates', far: true }, HST_MD, { str: 1 })), twnB(a, B, W[1], Object.assign({ pk: 'lamp', far: true }, HST_HV, { str: 1.5, wt: 12 }))]);
}
function hstTuckPlan(F, a) {
  const u = a.actor, g = twnOnly(a), [A, g1, g2] = jgBeat(F, a, HST_BT.hstTuck), B = A + g1, C = B + g2, y = twnGy(a, g), X = g.x + 58; a.hst = { g, A, B, C, X, fl: 1.12 };
  twnSet(F, a, { P: [[0.06, u.x, 0], [0.72, X, y, 'walk'], [A - 0.1, X + 4, y], [A, X - 2, y, 'in'], [B - 0.1, X - 6, y], [B, X + 8, y, 'in'], [C - 0.1, X + 12, y], [C, X, y, 'in']], fl: [[0, 1]], home: { at: 0.66, dur: 0.6, face: 0 } },
    [[0.2, 'runN', 0.16], [0.66, 'runN', 0], [0.94, 'bdA', 0.22], [1.14, 'bdB', 0.13, 'out'], [A - 0.12, 'bdB', 0], [A, 'bdC', 0.09, 'in'], [B - 0.16, 'bdT', Math.min(0.26, g1 - 0.24)], [B - 0.06, 'bdT', 0], [B, 'bdY', 0.07, 'in'], [B + 0.12, 'bdYF', 0.1, 'out'], [C - 0.34, 'pwA', Math.min(0.26, g2 - 0.42)], [C - 0.08, 'pwB', 0.24], [C, 'pwC', 0.07, 'in'], [C + 0.14, 'pwF', 0.12, 'out']],
    [twnB(a, A, g, Object.assign({ pk: 'quilt' }, HST_LT, { str: 0.7 })), twnB(a, B, g, Object.assign({ pk: 'tuck' }, HST_MD)), twnB(a, C, g, Object.assign({ pk: 'pillow' }, HST_HV))]);
}
// round and round on his toe. Each time round, the point. Then it's stuck
function hstCorkPlan(F, a) {
  const u = a.actor, g = twnOnly(a), [g1, g2, w] = jgBeat(F, a, HST_BT.hstCork), y = twnGy(a, g), T = [1.72, 1.72 + g1, 1.72 + g1 + g2], C = T[2] + w, X = i => g.x + (i ? 64 : 58), fl = [[0, 1]], K = [[0.2, 'runN', 0.16], [0.4, 'runN', 0], [0.6, 'ckT', 0.16], [0.86, 'ckUp', 0.18], [0.98, 'ckUp', 0], [1.08, 'ckA', 0.1]];
  // (turning: his front, his back, his front, quicker as he comes. rev: when each turn is all the way round)
  const rev = [1.36].concat(T); let from = 1.08; for (const r of rev) { const d = r - from, n = d > 0.6 ? 2 : 1; for (let j = 0; j < n; j++) { const s = from + d * j / n, e = from + d * (j + 1) / n, h = e - s; fl.push([s + h * 0.3, 0], [s + h * 0.72, 1]); K.push([s + h * 0.36, 'ckB', h * 0.22], [s + h * 0.7, 'ckA', h * 0.24]); } from = r; const i = T.indexOf(r); if (i >= 0) K.push([r, i === 2 ? 'ckS' : 'ckC', Math.min(0.1, d * 0.2), 'in'], [r + 0.03, i === 2 ? 'ckS' : 'ckC', 0]); }
  for (let j = 0, s = T[2] + 0.24; s < C - 0.3; s += 0.24, j++) K.push([s, j % 2 ? 'ckS' : 'ckW', 0.1]); K.push([C - 0.1, 'ckW', 0.14], [C, 'ckP', 0.08, 'in'], [C + 0.2, 'ckP', 0]); a.hst = { g, T, C, y, spin: [1.0, T[2]] };
  twnSet(F, a, { P: [[0.06, u.x, 0], [0.42, u.x - 22, y * 0.4, 'walk'], [1.04, u.x - 22, y * 0.4], [T[0], X(0), y, 'walk'], [T[1], X(1), y, 'lin'], [T[2], X(1) - 2, y, 'lin'], [C - 0.06, X(1) + 2, y], [C, X(1) + 30, y, 'out']], fl, home: { at: 0.66, dur: 0.6, face: 0 } }, K,
    T.map((t, i) => twnB(a, t, g, Object.assign({ pk: 'point' }, HST_LT, { str: 0.62 }))).concat([twnB(a, C, g, Object.assign({ pk: 'pop' }, HST_HV, { str: 1.15 }))]));
}
// he shakes it, and shakes it. The cork, and then all of it
function hstToastPlan(F, a) {
  const u = a.actor, A = twnAll(F, a), one = A[Math.floor(F.rng() * A.length)], [n, g] = jgBeat(F, a, HST_BT.hstToast), S = [], K = [[0.2, 'run', 0.16], [0.4, 'run', 0], [0.66, 'boT', 0.2]]; let t = 0.96; for (let i = 0; i < n; i++) { S.push(t); K.push([t - 0.13, 'boS', i ? 0.12 : 0.18], [t, 'boSb', 0.1, 'in']); t += 0.3; }
  const P0 = t + 0.42, C = P0 + 0.12, B = P0 + g, Q = A.slice().sort((p, q) => (F.hstUpw ? q.y - p.y : p.y - q.y)), gap = 0.32 + 0.16 * F.rng(); F.hstUpw = !F.hstUpw; K.push([P0 - 0.2, 'boP', 0.18], [P0 - 0.04, 'boP', 0], [P0, 'boC', 0.05, 'in'], [P0 + 0.2, 'boC', 0], [B - 0.1, 'boW', 0.2], [B + (Q.length - 1) * gap, 'boWb', 0.3]); a.hst = { S, P: P0, C, B, gap, one, Q, end: B + (Q.length - 1) * gap + 0.3 };
  twnSet(F, a, { P: [[0.06, u.x, 0], [0.42, u.x - 36, 2, 'walk']], fl: [[0, 1]], home: { at: 0.6, dur: 0.44 } }, K, [twnB(a, C, one, Object.assign({ pk: 'cork', far: true }, HST_MD))].concat(Q.map((h, i) => twnB(a, B + i * gap, h, Object.assign({ pk: 'fizz', far: true, el: 'water' }, HST_MD, { str: 1 })))));
}
Object.assign(MOVES, {
  hstWell: { name: 'Is Everything All Right?', who: 'host', hint: 'He heals all of you. Whoever is at full health goes to bed', ranged: true, bare: true, delay: 0.6, prep: hstWellPlan, lead: [], blows: [], tail: [], end: 2.6 },
  hstChair: { name: 'Do Sit Down', who: 'host', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1, prep: hstChairPlan, lead: [], blows: hstBare(3), tail: [[0.4, 'chWait', 0], [0.7, 'run', 0.24], [0.9, 'idle', 0.2]], end: 0.94, camTall: 110 },
  hstCloth: { name: 'Tablecloth', who: 'host', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1, prep: hstClothPlan, lead: [], blows: hstBare(2), tail: [[0.56, 'clLay', 0], [0.78, 'runN', 0.18], [1.16, 'runN', 0], [1.4, 'idle', 0.24]], end: 1.44, camTall: 120 },
  hstSilver: { name: 'Silver Service', who: 'host', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, prep: hstSilverPlan, lead: [], blows: hstBare(5), tail: [[0.34, 'svLc', 0], [0.6, 'run', 0.24], [0.9, 'idle', 0.24]], end: 0.94, camTall: 110 },
  hstTrolley: { name: 'Trolley', who: 'host', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, prep: hstTrolleyPlan, lead: [], blows: hstBare(3), tail: hstTail('tySlamF'), end: 1.5, camTall: 150 },
  hstRope: { name: 'Bell Rope', who: 'host', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.15, prep: hstRopePlan, lead: [], blows: hstBare(2), tail: [[0.4, 'roL', 0], [0.6, 'roN', 0.2], [0.94, 'idle', 0.24]], end: 0.98, camTall: 130 },
  hstTuck: { name: 'Turn Down the Bed', who: 'host', ranged: true, delay: 1.1, prep: hstTuckPlan, lead: [], blows: hstBare(3), tail: [[0.32, 'pwF', 0], [0.54, 'bdDust', 0.18], [0.74, 'runN', 0.16], [1.24, 'runN', 0], [1.48, 'idle', 0.24]], end: 1.52, camTall: 152 },
  hstCork: { name: 'Corkscrew', who: 'host', ranged: true, delay: 1.15, prep: hstCorkPlan, lead: [], blows: hstBare(4), tail: [[0.36, 'ckP', 0], [0.56, 'ckH', 0.18], [0.7, 'ckH', 0], [0.86, 'runN', 0.14], [1.24, 'runN', 0], [1.48, 'idle', 0.24]], end: 1.52, camTall: 152 },
  hstToast: { name: 'On the House', who: 'host', ranged: true, spread: 'row', mix: true, delay: 1.25, prep: hstToastPlan, lead: [], blows: hstBare(4), tail: [[0.5, 'boWb', 0], [0.8, 'boT', 0.24], [1.0, 'idle', 0.24]], end: 1.04, camTall: 120 },
});

// ---------------------------------------------------------------- his mind: HST_ROUND moves, then he comes round and asks
function hstAi(F, u) {
  const m = u.mem; if (typeof hst2Ai === 'function') { const id = hst2Ai(F, u); if (id) return id; }
  if (m.hstW == null) m.hstW = HST_ROUND; if (m.hstW <= 0) { m.hstW = HST_ROUND; return 'hstWell'; } m.hstW--;
  const row = F.living('hero').length > 1; if (!m.twLast) return twnDid(u, 'hstChair');
  return twnPick(F, u, [['hstChair', row ? 1 : 0.5], ['hstCloth', row ? 1.1 : 0.6], ['hstSilver', row ? 1 : 0.5], ['hstTrolley', row ? 1 : 0.4], ['hstRope', row ? 1 : 0.6], ['hstTuck', 1.1], ['hstCork', 1.1], ['hstToast', row ? 0.8 : 0.4]].concat(typeof hst2List === 'function' ? hst2List(F, u) : []));
}
KITS.host = { name: 'The Host', art: 'host', boss: true, hp: 33000, stats: { str: 98, mag: 66, def: 28, res: 28, spd: 37 }, stagger: 88, weak: ['fire'], resist: ['frost'], immune: ['sleep', 'frozen', 'confused', 'doom'], ofrFav: 'soup',
  moves: ['hstWell', 'hstChair', 'hstCloth', 'hstSilver', 'hstTrolley', 'hstRope', 'hstTuck', 'hstCork', 'hstToast'], ai: hstAi };
// who he has his eye on: a small moon over anyone at full health when he is about to ask
{ const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); if (u.side !== 'hero' || u.down) return; const h = F.units.find(hstIs); if (!h || h.down) return; if (hstFull(u) && F.living('hero').length > 1 && !F.units.some(q => q.hstNap)) add('hstBed'); }; }
if (typeof GLOSSARY !== 'undefined') for (const g of [{ id: 'hstBed', name: 'Ready for Bed', icon: 'hstBed', short: 'At full health. When the Host next asks if everything is all right, he puts them to bed.', full: 'Every fourth move the Host heals the whole party. If somebody is already at full health, he takes one of them off to bed for two of his moves. They get up again at full health. He never takes the last one standing.' }]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
// (to try him: tools/film.html?fight=hostAct. hostFull: everyone at full health; hostHalf, hostBall, hostLow: his second half)
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.host = { name: 'The Host', field: 'diningroom', heroes: H(), enemies: [{ kind: 'host', x: 456, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { const A = FIGHTS.hostAct = withParty(FIGHTS.host, two, []); FIGHTS.hostHalf = Object.assign({}, A, { hstHp: 0.51 }); FIGHTS.hostBall = Object.assign({}, A, { hstHp: 0.48, hstBall: true, field: 'ballroom' }); FIGHTS.hostLow = Object.assign({}, A, { hstHp: 0.16, hstBall: true, field: 'ballroom' }); FIGHTS.hostHurt = Object.assign({}, A, { hstHurt: 0.5 }); }
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments), u = F.units.find(hstIs); if (u) { if (def.hstHp) u.hp = Math.round(u.hpMax * def.hstHp); if (def.hstBall) u.hstHalf = true; if (def.hstHurt) F.units.filter(h => h.side === 'hero').forEach((h, i) => { if (i) h.hp = Math.round(h.hpMax * def.hstHurt); }); } return F; };
}
