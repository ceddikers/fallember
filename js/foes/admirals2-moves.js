'use strict';
// THE TWO ADMIRALS, the second half (js/foes/admirals-moves.js has the first, and the parts both use). From the paper that says the same thing to both of them, to the table of toy boats.
//
//   admAgree   On This We Agree     (once, at half of either one's health, on nobody's turn) one paper each. They look at each other. The hats come round
//   admHats    Both Hats            (when one of them goes down first) the other picks the hat up
//   admFore    Fore and Aft         one on each side of somebody, high and low, almost together (2). Block the second one clean and they hit each other, and there's a short argument
//   admUp      Up, Ma'am            he kneels with the wheel flat, she steps on, and she comes down again a good while later (1)
//   admTurn    About Turn           back to back in the middle of you, going round (5)
//   admAfter   After You            each of them would like the other to go first. Sometimes they both do (2 or 1)
//   admGrand   The Grand Action     (once, at ADM_LOW of what they had between them) a table of toy boats unrolls under everybody, and it's the sea (4 guns, 2 on ropes, and the two of them: everyone, twice)

Object.assign(ADM_BT, {
  admFore: [['R', 1.8, 0.22], ['B', 2.2, 0.36], ['R', 2.5, 0.3], ['B', 1.85, 0.22]], admUp: [1.2, 1.65, 2.15], admTurn: [[0.5, 0.5, 0.36, 0.72], [0.36, 0.62, 0.36, 0.5], [0.66, 0.36, 0.36, 0.9]],
  admAfter: [['R', 2, 0], ['RB', 3, 0.24], ['B', 3, 0], ['BR', 4, 0.32], ['R', 4, 0], ['RB', 2, 0.24]], admGrand: [[0.5, 0.5, 0.62, 0.55], [0.8, 0.36, 0.46, 0.84], [0.36, 0.74, 0.95, 0.44]],
});

// ---------------------------------------------------------------- one paper each
const ADM_AG = { r: 1.0, b: 1.86, up: 3.3, turn: 4.1, set: 4.86, down: 5.0, guns: 5.5, fire: 6.35 };
function admAgreePlan(F, a) {
  const R = F.units.find(q => q.kind === 'admiralred'), B = F.units.find(q => q.kind === 'admiralblue'), S = ADM_AG;
  admBoth(F, a, { P: [[0, R.x, 0], [S.down, R.x, 0], [S.down + 0.6, R.x + 8, 0, 'step'], [7.2, R.x + 8, 0], [7.5, R.x, 0]], fl: [[0, 1], [S.up, 0], [S.turn, 1]], K: [[0.3, 'idle', 0.2], [S.r - 0.1, 'takeP', 0.2], [S.r + 0.2, 'read', 0.2], [2.9, 'read', 0], [S.up, 'look', 0.3], [S.turn - 0.1, 'look', 0], [S.turn + 0.26, 'stare', 0.26], [S.guns, 'stare', 0], [S.guns + 0.3, 'fiA', 0.24], [S.fire - 0.08, 'fiA2', 0.3, 'lin'], [S.fire, 'fiB', 0.08, 'in'], [S.fire + 0.6, 'fiB', 0], [7.2, 'idle', 0.3]] },
    { P: [[0, B.x, 0], [S.down, B.x, 0], [S.down + 0.6, B.x - 14, 12, 'step'], [7.1, B.x - 14, 12], [7.5, B.x, 0, 'step']], fl: [[0, 1]], K: [[0.3, 'idle', 0.2], [S.b - 0.1, 'takeP', 0.2], [S.b + 0.2, 'read', 0.2], [3.0, 'read', 0], [S.up + 0.1, 'look', 0.3], [S.turn - 0.1, 'look', 0], [S.turn + 0.26, 'stare', 0.26], [S.guns, 'stare', 0], [S.guns + 0.3, 'fiA', 0.24], [S.fire - 0.08, 'fiA2', 0.3, 'lin'], [S.fire, 'fiB', 0.08, 'in'], [S.fire + 0.6, 'fiB', 0], [7.2, 'idle', 0.3]] }, [], { agree: S, end: 7.6 });
  se5Due(F, a.t0 + S.set, () => { for (const u of F.units) if (admIs(u)) u.admHalf = true; fightEmit(F, 'admTurned', { unit: a.actor }); }); se5Due(F, a.t0 + S.down, () => { for (const h of F.units.concat(F.bench || [])) if (h.admFlag) admFlag(F, h, null); });
}
// ---------------------------------------------------------------- one hat too many
const ADM_HT = { at: 1.1, pick: 1.62, on: 2.3, turn: 2.8, fire: 3.4 };
function admHatsPlan(F, a) {
  const u = a.actor, o = admOther(F, u) || u, w = o.admDownT != null ? clamp(o.admDownT + 1.5 - a.t0, 0, 2) : 0, S = { w }, d = o.x > u.x ? 1 : -1, X = o.x - d * 38, gy = o.y - u.y + 4, P = [[0.3 + w, u.x, 0]]; for (const k in ADM_HT) S[k] = ADM_HT[k] + w; admGo(P, 0.3 + w, S.at, u.x, 0, X, gy, 32); P.push([S.turn, X, gy], [S.turn + 0.7, u.x, 0, 'step']);
  a.sf = { P, fl: [[0, 1], [0.3 + w, d > 0 ? 0 : 1], [S.turn, 1]], hats: S, home: { at: 9, dur: 1 }, end: 4.3 + w }; jgLead(a, [[0.3 + w, 'idle', 0.2], [S.at, 'idle', 0], [S.at + 0.22, 'htA', 0.2], [S.pick - 0.14, 'htA', 0], [S.pick, 'htB', 0.16], [S.on - 0.16, 'htC', 0.3, 'out'], [S.on, 'htD', 0.1, 'in'], [S.on + 0.3, 'htD', 0], [S.turn + 0.1, 'stare', 0.24], [S.turn + 0.7, 'stare', 0], [S.fire, 'fiB', 0.1, 'in'], [S.fire + 0.5, 'fiB', 0], [4.3 + w, 'idle', 0.3]]);
  se5Due(F, a.t0 + S.on, () => { if (u.down) return; for (const q of F.units) if (admIs(q)) q.admHalf = true; F.admHalf = true; admGrow(u); fightEmit(F, 'admTwo', { unit: u }); });
}

// ---------------------------------------------------------------- the two of them
function admForePlan(F, a) {
  const g = sfkOne(a), R = F.units.find(q => q.kind === 'admiralred'), B = F.units.find(q => q.kind === 'admiralblue'), [first, T1, gap] = jgBeat(F, a, ADM_BT.admFore), Tr = first === 'R' ? T1 : T1 + gap, Tb = first === 'B' ? T1 : T1 + gap, ry = admGy(R, g, 1), by = admGy(B, g, 3), Xr = g.x - 78, Xb = g.x + 90, rP = [[0.2, R.x, 0]], bP = [[0.5, B.x, 0]];
  admGo(rP, 0.2, 0.8, R.x, 0, lerp(R.x, Xr, 0.5), ry - 30, 46); admGo(rP, 0.8, 1.3, lerp(R.x, Xr, 0.5), ry - 30, Xr - 10, ry - 4, 46); rP.push([Tr - 0.08, Xr - 14, ry, 'out'], [Tr, Xr, ry, 'in'], [Tr + 0.5, Xr - 4, ry]); admGo(bP, 0.5, 1.4, B.x, 0, Xb + 34, by, 30); bP.push([Tb - 0.3, Xb + 34, by], [Tb - 0.08, Xb + 44, by, 'out'], [Tb, Xb, by, 'in'], [Tb + 0.5, Xb + 3, by]);
  admBoth(F, a, { P: rP, fl: [[0, 1], [1.16, 0]], K: [[0.2, 'idle', 0.1], [0.44, 'enR', 0.2], [1.2, 'enR', 0], [1.36, 'enG', 0.16], [Tr - 0.24, 'faP', 0.2, 'out'], [Tr - 0.06, 'faQ', 0.16, 'lin'], [Tr, 'faR', 0.07, 'in'], [Tr + 0.2, 'faR', 0]], tail: [[0.4, 'faR', 0], [0.6, 'mkS', 0.16], [0.76, 'enR', 0.14], [1.7, 'enR', 0], [1.9, 'idle', 0.18]], home: { at: 0.6, dur: 1.15, steps: 7 } },
    { P: bP, fl: [[0, 1]], K: [[0.24, 'rpA', 0.2], [0.44, 'rpA2', 0.12, 'in'], [0.62, 'rpS', 0.16], [Tb - 0.3, 'rpS', 0], [Tb - 0.1, 'faU', 0.18, 'out'], [Tb, 'faL', 0.07, 'in'], [Tb + 0.14, 'faM', 0.12, 'out']], tail: [[0.4, 'faM', 0], [0.66, 'idle', 0.22], [1.6, 'idle', 0]], home: { at: 0.6, dur: 1.0, steps: 6 } },
    [sfkB(a, Tr, g, Object.assign({ admF: 'R', adm2: 'red', sfS: 1 }, ADM_MD, { str: 0.95 })), sfkB(a, Tb, g, Object.assign({ admF: 'B', adm2: 'blue' }, ADM_MD, { str: 0.95 }))], { T: [Tr, Tb], g, spin: [0.44, Tb + 0.5], end: 1.94 });
}
function admUpPlan(F, a) {
  const g = sfkOne(a), R = F.units.find(q => q.kind === 'admiralred'), B = F.units.find(q => q.kind === 'admiralblue'), air = jgBeat(F, a, ADM_BT.admUp), go = 1.82, T = go + air, X0 = clamp(sfkRow(F).x1 + 176, 400, 470), W = X0 - 37, y = -4, ry = B.y - R.y + y + 2, gy = admGy(R, g, -3), rP = [[0.5, R.x, 0]], bP = [[0.2, B.x, 0]];
  admGo(bP, 0.2, 0.84, B.x, 0, X0, y, 30); bP.push([T - 0.5, X0, y], [T - 0.2, X0 + 16, y, 'step']); admGo(rP, 0.5, 1.12, R.x, 0, W - 34, ry, 30); rP.push([1.36, W, ry, 'lin', 26, 14], [go - 0.12, W, ry, null, 20], [go, W, ry, 'in', 40], [go + 0.32, W - 6, ry, 'out', 440], [T - 0.36, g.x + 38, gy, 'lin', 440], [T - 0.017, g.x + 38, gy, 'in', 0]);
  admBoth(F, a, { P: rP, fl: [[0, 1], [0.5, 0], [1.14, 1]], K: [[0.3, 'idle', 0.2], [1.12, 'idle', 0], [1.24, 'coB', 0.1], [1.4, 'upS', 0.12], [go - 0.2, 'upS', 0], [go - 0.02, 'upS2', 0.16], [go + 0.06, 'upF', 0.06], [T - 0.4, 'upF', 0], [T - 0.34, 'coD', 0.06], [T - 0.05, 'coD', 0], [T - 0.01, 'coL', 0.04, 'in'], [T + 0.14, 'coL2', 0.12, 'out']], tail: [[0.4, 'coL2', 0], [0.62, 'enS', 0.18], [0.8, 'idle', 0.16], [1.6, 'idle', 0]], home: { at: 0.66, dur: 0.85, steps: 5 } },
    { P: bP, fl: [[0, 1]], K: [[0.3, 'idle', 0.1], [0.84, 'idle', 0], [1.04, 'upK', 0.18], [1.34, 'upK', 0], [1.42, 'upK2', 0.06], [go - 0.14, 'upD', 0.24], [go, 'upH', 0.09, 'in'], [go + 0.24, 'upH', 0], [go + 0.5, 'upL', 0.22], [T - 0.5, 'upL', 0], [T - 0.24, 'upX', 0.16, 'out'], [T + 0.1, 'upX', 0]], tail: [[0.3, 'upX', 0], [0.56, 'smug', 0.24], [1.0, 'smug', 0], [1.3, 'idle', 0.26]], home: { at: 0.9, dur: 0.6, steps: 3 } },
    [sfkB(a, T, g, Object.assign({ admU: true }, ADM_HV, { wt: 14, str: 2.0 }))], { go, T, W, g, end: 1.64 });
}
// back to back and round. X[i]: where each of them is as blow i lands; whoever it is faces you, and the other one has their back
function admTurnPlan(F, a) {
  const R = F.units.find(q => q.kind === 'admiralred'), B = F.units.find(q => q.kind === 'admiralblue'), G = jgBeat(F, a, ADM_BT.admTurn), T = [1.72], W = admWho(F, a, 5), z = F.rng() < 0.5 ? 0 : 1, who = T.map(() => 0); for (const q of G) T.push(T[T.length - 1] + q);
  const O = T.map((_, i) => (i === 4 ? 2 : (i + z) % 2)), at = T.map((_, i) => { const g = W[i]; return O[i] === 0 ? [g.x + admReach(R, 0.7), g.x + admReach(R, 0.7) + 32] : O[i] === 1 ? [g.x + 82 + 34, g.x + 82] : [g.x + admReach(R, 1), g.x + 84]; }); void who;
  const role = (q, k) => {
    const P = [[0.24, q.x, 0]], K = [[0.24, 'idle', 0.1], [0.5, k ? 'rpA' : 'enR', 0.2], [0.9, k ? 'rpA2' : 'enR', 0.12]], fl = [[0, 1]]; admGo(P, 0.24, 1.0, q.x, 0, at[0][k] + 16, admGy(q, W[0], k ? 4 : 0), 30); K.push([1.12, k ? 'abB' : 'abR', 0.2]);
    T.forEach((t, i) => { const mine = O[i] === k || O[i] === 2, gy = admGy(q, W[i], mine ? 3 : -4), s = i ? T[i - 1] : 1.0, m = i ? lerp(s, t, 0.46) : 1.2; fl.push([m, mine ? 1 : 0]); P.push([t - 0.07, at[i][k] + (mine ? 15 : 4), gy, i ? null : 'step', 0, i ? 7 : 0, k ? -9 : 9], [t - 0.017, at[i][k], gy, 'in']);
      if (mine) K.push([t - 0.13, k ? 'abP' : i === 4 ? 'ex3P' : 'ex2P', Math.min(0.16, (t - s) * 0.4), 'out'], [t - 0.017, k ? 'abX' : i === 4 ? 'ex3' : 'ex2', 0.05, 'in'], [t + 0.1, k ? 'abY' : i === 4 ? 'ex3R' : 'ex2R', 0.09, 'out']); else K.push([t - 0.1, k ? 'abB' : 'abR', Math.min(0.16, (t - s) * 0.4)], [t + 0.02, k ? 'abB' : 'abR', 0]); });
    return { P, K, fl, tail: [[0.34, k ? 'abY' : 'ex3R', 0], [0.6, 'idle', 0.24], [1.6, 'idle', 0]], home: { at: 0.62, dur: 0.95, steps: 6 } };
  };
  admBoth(F, a, role(R, 0), role(B, 1), T.map((t, i) => sfkB(a, t, W[i], i === 4 ? Object.assign({ admT: 2 }, ADM_HV, { str: 1.2 }) : { admT: O[i], wt: 6, str: 0.58, adm2: O[i] ? 'blue' : 'red' })), { T, O, at, round: [1.0, T[4]], end: 1.64 });
}
// who goes: 'R', 'B' or both. n: how many times somebody bows first
function admAfterPlan(F, a) {
  const g = sfkOne(a), R = F.units.find(q => q.kind === 'admiralred'), B = F.units.find(q => q.kind === 'admiralblue'), [who, n, gap] = jgBeat(F, a, ADM_BT.admAfter), t0 = 1.3, st = 0.52, T1 = t0 + st * n + 0.34, both = who.length > 1, Tr = who[0] === 'R' ? T1 : both ? T1 + gap : null, Tb = who[0] === 'B' ? T1 : both ? T1 + gap : null, Xr = g.x + admReach(R, 1), Xb = g.x + 82, ry = admGy(R, g, -5), by = admGy(B, g, 5), s0 = F.rng() < 0.5 ? 0 : 1;
  const role = (q, k, T, X, gy) => {
    const P = [[0.2, q.x, 0]], K = [[0.2, 'idle', 0.1], [1.04, 'idle', 0]], rest = X + (k ? 26 : 30); admGo(P, 0.2, 1.04, q.x, 0, rest, gy, 32); for (let i = 0; i < n; i++) { const s = t0 + st * i; if ((i + s0) % 2 === k) K.push([s, 'bwA', 0.18, 'out'], [s + 0.3, 'bwB', 0.14]); else K.push([s + 0.1, 'bwN', 0.2], [s + 0.36, 'bwN2', 0.16]); }
    if (T != null) { const L = k ? ['rpO', 'rpO2', 'rp4', 'rp4R'] : ['ex3P', 'ex3Q', 'ex3', 'ex3R']; K.push([T - 0.2, L[0], 0.2, 'out'], [T - 0.07, L[1], 0.1, 'lin'], [T - 0.017, L[2], 0.05, 'in'], [T + 0.12, L[3], 0.1, 'out']); P.push([T - 0.3, rest, gy], [T - 0.08, rest + 12, gy, 'out'], [T - 0.017, X, gy, 'in']); } else { K.push([T1 - 0.1, 'bwN', 0.16], [T1 + 0.1, 'bwN', 0]); P.push([T1, rest, gy]); }
    return { P, K, fl: [[0, 1]], tail: T != null ? [[0.34, k ? 'rp4R' : 'ex3R', 0], [0.6, 'idle', 0.24], [1.6, 'idle', 0]] : [[0.12, 'bwN', 0], [0.34, 'smug', 0.2], [0.7, 'smug', 0], [0.94, 'idle', 0.2], [1.6, 'idle', 0]], home: { at: 0.66, dur: 0.92, steps: 5 } };
  };
  const L = []; if (Tr != null) L.push(sfkB(a, Tr, g, Object.assign({ admA: 'R', adm2: 'red' }, ADM_HV, { str: both ? 0.95 : 1.6 }))); if (Tb != null) L.push(sfkB(a, Tb, g, Object.assign({ admA: 'B', adm2: 'blue' }, ADM_HV, { str: both ? 0.95 : 1.6 })));
  admBoth(F, a, role(R, 0, Tr, Xr, ry), role(B, 1, Tb, Xb, by), L, { n, t0, st, s0, who, g, Tr, Tb, spin: Tb != null ? [Tb - 0.3, Tb + 0.4] : null, end: 1.64 });
}

// ---------------------------------------------------------------- THE GRAND ACTION
// sea: when it unrolls; ships: when they stand up and when they're grown; run: along the rails; bow: when the two flagships meet; J: off the rails. X1, X2: each of them lands on everybody
const ADM_SHIP = { y: 216, deck: 66, r: 78, b: 562 };
// ADM_IN: how far off each of them comes down, so that it's the blade (or the wheel) that's in the middle of them, and not the air on the far side
const ADM_IN = { sword: 84, wheel: 56 };
function admGrandPlan(F, a) {
  const u = a.actor, R = F.units.find(q => q.kind === 'admiralred'), B = F.units.find(q => q.kind === 'admiralblue'), m = admMate(F, u), G = jgBeat(F, a, ADM_BT.admGrand), H = F.living('hero'), row = sfkRow(F), Q = foeWild(H, 6, F.rng), g1 = 3.05, T = [g1, g1 + G[0], g1 + G[0] + 1.2, g1 + G[0] + 1.2 + G[1]]; T.push(T[3] + 1.4); T.push(T[4] + G[2]); const bow = T[5] + 0.98, J = bow + 0.14, X1 = J + 0.62, X2 = X1 + G[3], first = F.rng() < 0.5 ? 0 : 1, S = [first, first, 1 - first, 1 - first, first, 1 - first];
  const L = Q.map((h, i) => sfkB(a, T[i], h, i < 4 ? { wt: 7, str: 0.62, ranged: true, admGun: S[i] } : { wt: 8, str: 0.72, admRope: S[i], sfS: S[i] ? 0 : 1 })); const lone = !m && u === B ? 1 : -1; for (const h of H) L.push(sfkB(a, X1, h, { crash: true, wt: 9, str: 0.72, admX: 1, admL: lone, big: true })); for (const h of H) L.push(sfkB(a, X2, h, { crash: true, wt: 15, str: 1.3, admX: 2, admL: -lone, big: true })); L.sort((p, q) => p.L - q.L);
  const Y = ADM_SHIP.y, D = ADM_SHIP.deck, cy = row.cy;
  const role = (q, k, alone) => {
    const s = k ? -1 : 1, ship = k ? ADM_SHIP.b : ADM_SHIP.r, dy = Y - q.y, gy = cy - q.y + (k ? 3 : 0), rch = k ? ADM_IN.wheel : ADM_IN.sword, end = clamp(row.cx + s * rch, 46, 420), end2 = clamp(row.cx - s * rch, 46, 420), P = [[0.7, q.x, 0], [1.24, q.x, 0], [1.9, ship, dy, 'lin', D, 60], [T[5] + 0.2, ship, dy, null, D], [bow, 320 - s * 40, dy, 'walk', D], [J, 320 - s * 34, dy, null, D], [X1 - 0.3, lerp(320 - s * 34, end2, 0.36), lerp(dy, gy, 0.5), 'out', 150]];
    const mine = alone || k === 0 ? X1 : X2, K = [[0.3, 'idle', 0.2], [0.7, 'grC', 0.24], [1.1, 'coB', 0.12], [1.3, 'coJ', 0.1, 'out'], [1.84, 'coJ', 0], [2.0, 'coB', 0.1], [2.24, 'grP', 0.2]];
    T.slice(0, 4).forEach((t, i) => { if (S[i] === k) K.push([t - 0.62, 'fiA', 0.16], [t - 0.44, 'fiB', 0.07, 'in']); }); K.push([T[3] + 0.3, 'grP', 0.2], [T[4] - 0.7, 'grP', 0], [T[4] - 0.5, 'fiB', 0.1, 'in'], [T[5] + 0.1, 'grR', 0.2], [bow - 0.04, 'grR', 0], [J - 0.02, 'coB', 0.1, 'in'], [J + 0.1, 'grJ', 0.1, 'out']);
    P.pop(); const over = t => [[t - 0.34, lerp(320 - s * 34, row.cx, 0.6), lerp(dy, gy, 0.6), 'out', 176], [t, end, gy, 'in', 0], [t + 0.09, end - s * 7, gy, 'out'], [t + 0.2, end - s * 7, gy], [t + 0.52, end + s * 20, gy, 'out']]; if (!alone && k === 1) P.push([X1 - 0.02, 320 - s * 30, dy, null, 196]); P.push(...over(mine)); K.push([mine - 0.16, 'grX0', 0.12, 'out'], [mine - 0.05, 'grX0', 0], [mine, 'grX', 0.05, 'in'], [mine + 0.18, 'grX2', 0.14, 'out']);
    if (alone) { P.push([X2 - 0.22, row.cx + s * 10, gy, 'out', 64], [X2, end2, gy, 'in', 0], [X2 + 0.09, end2 + s * 7, gy, 'out'], [X2 + 0.2, end2 + s * 7, gy], [X2 + 0.52, end2 - s * 20, gy, 'out']); K.push([X2 - 0.16, 'grX0', 0.1, 'out'], [X2, 'grX', 0.06, 'in'], [X2 + 0.18, 'grX2', 0.14, 'out']); }
    const fl = [[0, 1], [1.28, k ? 0 : 1], [1.9, k ? 1 : 0], [mine - 0.3, k ? 0 : 1]]; if (alone) fl.push([X2 - 0.24, k ? 1 : 0]);
    return { P, K, fl, tail: [[0.7, 'grX2', 0], [0.96, 'enS', 0.22], [1.2, 'idle', 0.2], [2.2, 'idle', 0]], home: { at: 1.1, dur: 0.95, steps: 6 } };
  };
  const alone = !m; admBoth(F, a, role(R, 0, alone), role(B, 1, alone), L, { grand: true, sea: 0.72, ships: [1.05, 2.3], T, S, W: Q.map(h => h.id), bow, J, X1, X2, first, alone, cx: row.cx, cy, end: 2.3 });
}

Object.assign(MOVES, {
  admAgree: { name: 'ON THIS WE AGREE', who: 'admiralred', ranged: true, bare: true, hint: 'The flags come down. The admirals fight as a pair', delay: 0.6, camTall: 150, prep: admAgreePlan, lead: [], blows: [], tail: [], end: 7.6 },
  admHats: { name: 'BOTH HATS', who: 'admiralred', ranged: true, bare: true, hint: "One admiral now wears both hats", delay: 0.6, camTall: 150, prep: (F, a) => { admHatsPlan(F, a); a.move = Object.assign({}, a.move, { end: 4.34 + a.sf.hats.w }); }, lead: [], blows: [], tail: [], end: 4.34 },
  admFore: admMv('R', 'Fore and Aft', admForePlan, 2, { delay: 1.2, noCounter: true }), admUp: admMv('R', "Up, Ma'am", admUpPlan, 1, { delay: 1.2, camTall: 220 }), admTurn: admMv('R', 'About Turn', admTurnPlan, 5, Object.assign({ delay: 1.3 }, ADM_ROW)), admAfter: admMv('R', 'After You', admAfterPlan, 2, { delay: 1.1 }),
  admGrand: admMv('R', 'THE GRAND ACTION', admGrandPlan, 12, Object.assign({ ult: true, noCounter: true, delay: 1.5, camTall: 230 }, ADM_ROW, { aimAt: null })),
});

// ---------------------------------------------------------------- Fore and Aft, blocked: hers goes over your head and takes his hat off, and his goes between your feet and gets her in the shins
{
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const his = a.id === 'admFore' && b.grade && !b.admArg; if (his) b.admArg = true; const r = fr0.apply(this, arguments);
    if (his && b.i === a.blows.length - 1 && b.grade === 'clean' && b.key !== 'dodge' && a.adm2 && !a.actor.down && !a.adm2.u.down) {
      const R = a.actor.kind === 'admiralred' ? a.actor : a.adm2.u, B = R === a.actor ? a.adm2.u : a.actor; a.sf.arg = true; a.adm2.sf.arg = true; const t = [[0.1, 'hurt', 0.07, 'in'], [0.42, 'hurt', 0], [0.66, 'agA', 0.18, 'out'], [0.94, 'agB', 0.2], [1.24, 'agA', 0.14, 'out'], [1.54, 'agB', 0.2], [1.8, 'agA', 0.14, 'out'], [2.1, 'agN', 0.2], [2.4, 'agN', 0], [2.6, 'idle', 0.2], [3.4, 'idle', 0]], h = { at: 2.5, dur: 1.0, steps: 6 };
      const tR = [[0.07, 'faH', 0.06, 'in'], [0.13, 'faH', 0], [0.22, 'hurt', 0.08, 'in'], ...t.slice(1)], tB = t.map(k => [k[0] + (k[0] > 0.5 && k[0] < 2 ? 0.15 : 0), k[1], k[2], k[3]]), lead = a.actor === R; a.move = Object.assign({}, a.move, { tail: lead ? tR : tB, end: 3.5 }); a.adm2.tail = lead ? tB : tR; a.adm2.x = null; a.sf.home = h; a.adm2.sf.home = h; const at = b.L; se5Due(F, at + 0.12, () => { admHurt(F, B, R, ADM_SPAT * 0.6, 'hat'); admHurt(F, R, B, ADM_SPAT * 0.6, 'shin'); fightEmit(F, 'admArgue', { unit: R, by: B }); });
    }
    return r;
  };
}

// THE GRAND ACTION gathers: each of them calls up the guns of his own ship, a row at a time, louder and sooner than the other one did, until every port on both sides of the canal is open and lit
const ADM_CALL = [-2.36, -1.92, -1.54, -1.22, -0.95, -0.73, -0.55, -0.4];
const admCallK = (k, alone) => { const K = [[-2.6, k ? 'smug' : 'mkA', 0.2]]; let was = -2.6; ADM_CALL.forEach((s, i) => { if (!alone && i % 2 !== k) return; const g = Math.min(0.17, (s - was) * 0.5); K.push([Math.max(was + 0.02, s - g - 0.05), 'fiA2', g, 'out'], [s, 'fiB', 0.06, 'in']); was = s; }); K.push([-0.32, 'fiB', 0], [-0.12, 'fiA2', 0.16, 'out'], [0, 'fiB', 0.07, 'in'], [0.14, 'fiB', 0]); return K; };
const admCallFl = k => (k ? [[-2.8, 1], [-2.5, 0], [-0.3, 1]] : [[-2.8, 1]]);
GATHER.admGrand = { B: 2.8, tint: '#0a0a20', dark: 0.34, hum: 0.8, cam: { z: 1.02, in: 1.06, up: 128, lean: 0 }, K: (F, a) => admCallK(a.admRole === 'blue' ? 1 : 0, !a.adm2), fl: (F, a) => admCallFl(a.admRole === 'blue' ? 1 : 0), then: (F, a) => { const m = a.adm2; if (!m) return; const k = a.admRole === 'blue' ? 0 : 1; m.lead = admCallK(k).concat(m.lead).sort((p, q) => p[0] - q[0]); m.sf.fl = admCallFl(k).concat(m.sf.fl || []); } };
