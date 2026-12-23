'use strict';
// THE TAILOR's further moves (data and engine only). The rule and the first six: tailor-moves.js. Drawn in tailor2.js, effects in tailor2-fx.js.
//
// from three quarters of their health
//   tlrHem     Hem               low along everyone's ankles, a turn on the heel, and higher on one of you (one each, and one more): the one sweep they have
//   tlrHole    Pattern Cutting   cuts round you, through the floor (2: the floor going, and coming down out of the sky)
//   tlrWear    Wear It           uses the last thing they took off you (no hit)
//   tlrAdmire  Finished          five pieces on: they have to look at it (no hit, and everything does half as much again)
// at half
//   tlrFold    Fold              takes the far end of the pier in both hands and folds it over on top of everyone (1, all of you at once)
//   tlrTwo     Two Hands         a waltz, half a pair of shears in each hand (6)
//   tlrSecond  Second Fitting    Cut to Fit on one of you, and then on the next (2, both snips)
// from a quarter
//   tlrOut     Cut Out           round somebody's outline in four little snips, a look at it, and the last one (5, the last takes the whole person)

Object.assign(TLR_BT, {
  tlrHem: [[1.4, 0.56, 0.84], [1.4, 0.5, 1.2], [1.8, 0.56, 0.72]], tlrHole: [[2.15, 1.05], [2.15, 1.45], [2.65, 1.05]], tlrFold: [3.7, 4.2, 4.6], tlrOut: [0.86, 1.3, 1.78],
  tlrTwo: [[0.4, 0.4, 0.74, 0.4, 1.0], [0.4, 0.8, 0.66, 0.4, 0.8], [0.74, 0.4, 0.66, 0.4, 1.24]], tlrSecond: [[0, 1.75, 0, 1.5], [1, 2.3, 0, 1.5], [0, 1.75, 1, 2.05], [2, 2.8, 0, 1.5], [0, 1.75, 2, 2.5]],
});
const TLR_COST = 0.04, TLR_ROW = { ranged: true, spread: 'row', mix: true, wild: true };

// ---------------------------------------------------------------- a whole person
const tlrBench = F => (F.bench || []).filter(q => !q.down && q.hp > 0 && !q.tlrOut).sort((p, q) => q.hp / q.hpMax - p.hp / p.hpMax)[0] || null, tlrOn = F => F.units.filter(h => h.side === 'hero' && !h.down && !h.off);
// somebody has to be left to play: another one standing, or someone who can step in for them
const tlrCanTake = (F, h) => !h.down && !h.tlrOut && !tlrHas(h, 'man') && (tlrOn(F).some(q => q !== h) || h.kind !== 'hero' && !!tlrBench(F));
function tlrTakeMan(F, u, h, L) { const g = tlrSnip(F, u, h, L, 'man'); if (!g) return null; h.tlrOut = true; h.off = true; h.passive = true; h.brace = false; F.tlrGone = h; return g; }
function tlrManBack(F, u, h) { h.tlrOut = false; h.off = false; h.passive = false; if (!F.units.includes(h)) h.down = false; else if (!h.down) h.next = Math.max(F.now, Math.min(h.next, F.now + 100 / h.spd * 0.5)); if (F.tlrGone === h) F.tlrGone = null; }
// someone from the bench steps in where they were
function tlrStepIn(F) { const out = F.tlrGone; F.tlrGone = null; if (!out || !out.tlrOut || F.over) return; const inn = tlrBench(F), i = F.units.indexOf(out); if (!inn || out.kind === 'hero' || i < 0) return; const bi = F.bench.indexOf(inn);
  inn.id = out.id; inn.x = out.x; inn.y = out.y; F.units[i] = inn; F.bench[bi] = out; out.id = -1; out.off = false; out.passive = false; out.down = true; inn.next = Math.max(F.now, out.next) + 100 / inn.spd * 0.3; inn.brace = false; fightEmit(F, 'swap', { out, inn, acting: false, slot: i, called: true }); fightEmit(F, 'tlrStep', { unit: inn, out }); }
// (nobody left but someone who isn't there: they fall off the skirt)
const tlrAlone = F => { const u = tlrOf(F); if (!u || F.over) return; const S = F.units.filter(h => h.side === 'hero' && !h.down); if (S.length && S.every(h => h.off)) for (const g of (u.tlrGot || []).slice()) if (g.k === 'man') tlrGive(F, u, g, 'fell'); };
{
  const fr0 = fightResolve; fightResolve = function (F, a, b) { if (!b.tlrMan && b.def.snip === 'man') { const r = fr0(F, a, b), h = b.struckU || b.tgt || a.target; if (b.grade) { b.tlrMan = true; if (b.grade !== 'clean' && !(b.key === 'dodge' && b.grade === 'good') && h && !h.down && !F.over && tlrCanTake(F, h)) tlrTakeMan(F, a.actor, h, b.L); } return r; } return fr0(F, a, b); };
  // the fight is over: everything goes back where it came from, before anybody counts anything
  const fe0 = fightEmit; fightEmit = function (F, type) { if (type === 'over' && !F.tlrBackAll) { const u = F.units.find(tlrIs); if (u) { F.tlrBackAll = true; tlrGiveAll(F, u, 'over'); for (const h of F.units.concat(F.bench || [])) if (h.tlrOut) tlrManBack(F, u, h); } } return fe0.apply(this, arguments); };
  const ea0 = fightEndAction; fightEndAction = function (F) { const r = ea0.apply(this, arguments); tlrStepIn(F); tlrAlone(F); return r; };
}

// ---------------------------------------------------------------- the moves
// along the line of the party, nearest the back first or nearest the front; a turn on the heel; and one of them again, higher
function tlrHemPlan(F, a) {
  const u = a.actor, L = F.living('hero').slice().sort((p, q) => p.y - q.y), [A, g, h2] = jgBeat(F, a, TLR_BT.tlrHem); if (F.rng() < 0.5) L.reverse(); const T = L.map((h, i) => A + i * g), last = T[T.length - 1], C = last + h2, Z = L[Math.floor(F.rng() * L.length)], y = h => twnGy(a, h, 1), X = h => h.x + 45, s = L.length > 1 ? Math.sign(L[1].y - L[0].y) : 1, y0 = y(L[0]) - s * 26, P = [[0.08, u.x, 0], [A - 0.44, X(L[0]) + 12, y0, 'walk'], [A - 0.2, X(L[0]) + 12, y0 - s * 3]], K = [[0.22, 'runB', 0.1], [0.24, 'run', 0.14], [A - 0.56, 'run', 0], [A - 0.2, 'heA', 0.28]];
  L.forEach((h, i) => { P.push([T[i], X(h), y(h), i ? 'lin' : 'in']); K.push([T[i], 'heC', i ? 0.1 : 0.12, 'in']); if (i < L.length - 1) K.push([T[i] + g * 0.6, 'heG', 0.16]); }); P.push([last + 0.24, X(L[L.length - 1]) + 4, y(L[L.length - 1]) + s * 14, 'out'], [C - 0.14, X(Z) + 10, y(Z)], [C, X(Z), y(Z), 'in']);
  const sp = Math.max(last + 0.2, C - 0.46); K.push([last + 0.18, 'heF', 0.12], [sp, 'heF', 0], [sp + 0.14, 'heT', 0.12, 'lin'], [C - 0.09, 'heU', 0.16, 'lin'], [C, 'heH', 0.07, 'in'], [C + 0.14, 'heHf', 0.12, 'out']); a.tlr = { L, T, C, Z, s, sp };
  twnSet(F, a, { P, fl: [[0, 1], [sp + 0.04, 0], [sp + 0.2, 1]], home: { at: 0.5, dur: 0.62, face: 0 } }, K, L.map((h, i) => tlrB(a, T[i], h, Object.assign({ pk: 'hem', tlrN: i }, TLR_MD, { str: 0.8 }))).concat([tlrB(a, C, Z, Object.assign({ pk: 'hemUp' }, TLR_HV, { str: 1.2 }))]));
}
// a blade in the floor, and a walk all the way round
const TLR_RX = 33, TLR_RY = 12;
function tlrHolePlan(F, a) {
  const u = a.actor, g = twnOnly(a), [A, d] = jgBeat(F, a, TLR_BT.tlrHole), B = A + d, y = twnGy(a, g, 1), c0 = 0.98, c1 = A - 0.4, P = [[0.08, u.x, 0], [0.86, g.x + TLR_RX, y, 'walk'], [c0, g.x + TLR_RX, y]], n = 12, K = [[0.24, 'run', 0.18], [0.8, 'run', 0], [c0, 'hoK', 0.18, 'in']]; for (let i = 1; i <= n; i++) { const k = i / n, an = -k * TAU; P.push([lerp(c0, c1, k), g.x + Math.cos(an) * TLR_RX, y + Math.sin(an) * TLR_RY, 'lin']); }
  const m1 = lerp(c0, c1, 0.27), m2 = lerp(c0, c1, 0.76); K.push([c0 + 0.16, 'hoC', 0.12], [c1, 'hoC', 0], [A - 0.12, 'hoU', 0.2], [A, 'hoS', 0.07, 'in'], [A + 0.3, 'hoS', 0], [A + 0.52, 'hoL', 0.2], [B - 0.06, 'hoL', 0], [B + 0.12, 'hoN', 0.14]); P.push([A - 0.1, g.x + TLR_RX + 7, y], [A + 0.3, g.x + TLR_RX + 7, y], [A + 0.6, g.x + TLR_RX + 18, y + 2, 'walk']);
  a.tlr = { g, A, B, c0, c1, y: g.y }; twnSet(F, a, { P, fl: [[0, 1], [m1, 0], [m2, 1]], home: { at: 0.5, dur: 0.66, face: 0 } }, K, [tlrB(a, A, g, Object.assign({ pk: 'floor', far: true, hole: true }, TLR_MD, { str: 0.7 })), tlrB(a, B, g, Object.assign({ pk: 'drop', far: true }, TLR_HV, { str: 1.5 }))]);
}
function tlrWearPlan(F, a) { const u = a.actor, G = u.tlrGot || [], g = G[G.length - 1] || { k: 'hp' }; a.tlr = { g, U: 1.02 }; a.tw = { P: [[0, u.x, 0], [2, u.x, 0]], fl: [[0, 1]], home: { at: 9, dur: 0.1 } }; jgLead(a, [[0.3, 'weA', 0.26], [0.72, 'weB', 0.2], [0.94, 'weB', 0], [1.02, 'weC', 0.08, 'in'], [1.4, 'weC', 0], [1.66, 'idle', 0.24]]); }
function tlrAdmirePlan(F, a) { const u = a.actor; a.tlr = { U: 0.5 }; a.tw = { P: [[0, u.x, 0], [3, u.x, 0]], fl: [[0, 1]], home: { at: 9, dur: 0.1 } }; jgLead(a, [[0.36, 'adL', 0.3], [0.66, 'adL', 0], [0.96, 'adA', 0.26], [1.3, 'adA', 0], [1.62, 'adB', 0.3], [2.0, 'adB', 0], [2.3, 'adA', 0.28], [2.6, 'adA', 0]]); }
// the far end of the pier
function tlrFoldPlan(F, a) {
  const u = a.actor, A = twnAll(F, a), T = jgBeat(F, a, TLR_BT.tlrFold), Q = A.slice().sort((p, q) => q.x - p.x || p.y - q.y), X = 566, up = 1.62, pull = T - 0.92, y = -34; a.tlr = { T, grab: up, pull, X, y };
  twnSet(F, a, { P: [[0.1, u.x, 0], [0.96, X, y, 'walk'], [up - 0.14, X, y], [up, X, y, null, 6], [up + 0.4, X, y], [pull, X + 6, y + 6], [T, X - 26, y + 62, 'in'], [T + 0.34, X - 26, y + 62]], fl: [[0, 0]], home: { at: 0.9, dur: 0.7, face: 1 } },
    [[0.24, 'runB', 0.18], [0.9, 'runB', 0], [1.16, 'foR', 0.2], [up - 0.16, 'foR', 0], [up, 'foG', 0.12, 'out'], [up + 0.36, 'foG', 0], [up + 0.6, 'foP', 0.2, 'in'], [pull - 0.24, 'foP2', Math.max(0.2, pull - up - 1.0)], [pull, 'foP3', 0.2], [T - 0.3, 'foO', 0.42], [T, 'foD', 0.12, 'in'], [T + 0.4, 'foD', 0]], Q.map(h => tlrB(a, T, h, Object.assign({ pk: 'fold', far: true }, TLR_HV, { str: 1.15 }))));
}
// one two three, one two, and both of them at once
function tlrTwoPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), G = jgBeat(F, a, TLR_BT.tlrTwo), T = [1.5]; for (const g of G) T.push(T[T.length - 1] + g); const y = i => twnGy(a, W[i], 1), X = i => W[i].x + 47, N = ['tw1', 'tw2', 'tw3', 'tw2', 'tw1'], P = [[0.3, u.x, 0], [T[0] - 0.34, X(0) + 14, y(0), 'walk'], [T[0] - 0.08, X(0) + 13, y(0)], [T[0], X(0), y(0), 'in']], K = [[0.26, 'bsJ', 0.22], [0.42, 'bsJ', 0], [0.58, 'bsP', 0.1, 'out'], [T[0] - 0.4, 'bsP', 0], [T[0] - 0.09, 'tw1a', 0.22]], fl = [[0, 1]];
  N.forEach((n, i) => { const w = i < 3 ? 0 : 1, t = T[i], pre = i === 3 ? 0.16 : 0.13; if (i) K.push([t - 0.08, n + 'a', pre]); K.push([t, n, 0.07, 'in'], [t + 0.08, n, 0]); if (i && i !== 3) P.push([t - 0.07, X(w) + 7, y(w)], [t, X(w) - 1, y(w), 'in']); if (i === 3) { P.push([t - 0.42, X(0) + 6, y(0)], [t - 0.1, X(1) + 12, y(1), null, 0, 8], [t, X(1), y(1), 'in']); fl.push([t - 0.36, 0], [t - 0.22, 1]); K.push([t - 0.4, 'twS', 0.12], [t - 0.22, 'twS', 0]); } });
  const Z = T[5], c = Z - Math.min(0.62, G[4] * 0.6); P.push([T[4] + 0.12, X(1), y(1)], [c, X(1) + 18, y(1), 'out'], [Z - 0.1, X(1) + 22, y(1)], [Z, X(1) - 4, y(1), 'in']); K.push([c, 'twJ', 0.16, 'in'], [Z - 0.12, 'twK', Math.max(0.1, Z - 0.14 - c)], [Z, 'twX', 0.07, 'in'], [Z + 0.16, 'twXf', 0.13, 'out']); a.tlr = { W, T, c };
  twnSet(F, a, { P, fl, home: { at: 0.62, dur: 0.64, face: 0 } }, K, N.map((n, i) => tlrB(a, T[i], W[i < 3 ? 0 : 1], Object.assign({ pk: n, tlrN: i }, TLR_LT, { str: 0.5 }))).concat([tlrB(a, Z, W[1], Object.assign({ pk: 'twX' }, TLR_HV, { str: 1.3 }))]));
}
function tlrSecondPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), [n1, T1, n2, g] = jgBeat(F, a, TLR_BT.tlrSecond), T2 = T1 + g, y = i => twnGy(a, W[i], 1), X = i => W[i].x + 58, at = (n, T) => T - (n === 0 ? 0.5 : n === 1 ? 1.14 : 1.58); a.tlr = { W, T: [T1, T2], n: n1, n2 };
  twnSet(F, a, { P: [[0.24, u.x, 0], [at(n1, T1), X(0) + 8, y(0), 'walk'], [T1 - 0.1, X(0) + 10, y(0)], [T1, X(0) - 2, y(0), 'in'], [T1 + 0.34, X(0) - 2, y(0)], [T1 + 0.52, X(0) + 14, (y(0) + y(1)) / 2, 'out'], [at(n2, T2), X(1) + 8, y(1), 'walk'], [T2 - 0.1, X(1) + 10, y(1)], [T2, X(1) - 2, y(1), 'in']], home: { at: 0.62, dur: 0.62, face: 0 } }, [[0.22, 'ftUp', 0.2], [0.44, 'ftW', 0.2], [at(n1, T1) - 0.06, 'ftW', 0]].concat(tlrFitKeys(n1, T1), [[T1 + 0.32, 'ftCf', 0], [T1 + 0.5, 'ftBk', 0.16]], n2 ? [[T1 + 0.66, 'ftW', 0.14]] : [], tlrFitKeys(n2, T2)),
    [tlrB(a, T1, W[0], Object.assign({ pk: 'shut', snip: true }, TLR_HV, { str: 1.2 })), tlrB(a, T2, W[1], Object.assign({ pk: 'shut', snip: true }, TLR_HV, { str: 1.2 }))]);
}
// a finger up. Head, shoulder; round behind them; and round the other side. Then they lean back to have a look at it
function tlrOutPlan(F, a) {
  const u = a.actor, g = twnOnly(a), d = jgBeat(F, a, TLR_BT.tlrOut), T = [1.86, 2.4, 3.1, 3.64], Z = T[3] + d, y = twnGy(a, g, 1), X = g.x + 43, X2 = g.x - 43; a.tlr = { g, T, Z, X };
  twnSet(F, a, { P: [[0.08, u.x, 0], [0.98, X + 8, y, 'walk'], [T[0] - 0.1, X + 8, y], [T[0], X, y, 'in'], [T[1] - 0.1, X + 6, y], [T[1], X, y, 'in'], [T[1] + 0.12, X + 2, y], [T[2] - 0.32, g.x, y - 15, 'lin'], [T[2] - 0.1, X2 - 7, y, 'lin'], [T[2], X2, y, 'in'], [T[3] - 0.1, X2 - 5, y], [T[3], X2, y, 'in'], [T[3] + 0.3, X2 - 13, y, 'out'], [Z - 0.1, X2 - 16, y], [Z, X2 - 6, y, 'in']], fl: [[0, 1], [T[1] + 0.24, 1], [T[2] - 0.22, 0]], home: { at: 0.8, dur: 0.8, face: 0, hop: 0 } },
    [[0.2, 'run', 0.14], [0.92, 'run', 0], [1.14, 'ouF', 0.18], [1.52, 'ouF', 0], [T[0] - 0.1, 'ouA', 0.2], [T[0], 'ouAc', 0.06, 'in'], [T[1] - 0.1, 'ouB', 0.24], [T[1], 'ouBc', 0.06, 'in'], [T[1] + 0.22, 'run', 0.14], [T[2] - 0.3, 'run', 0], [T[2] - 0.1, 'ouB', 0.16], [T[2], 'ouBc', 0.06, 'in'], [T[3] - 0.1, 'ouA', 0.24], [T[3], 'ouAc', 0.06, 'in'], [T[3] + 0.3, 'ouL', 0.22], [Z - 0.46, 'ouL', 0], [Z - 0.1, 'ftSl', 0.24], [Z, 'ftC', 0.07, 'in'], [Z + 0.14, 'ftCf', 0.12, 'out']],
    T.map((t, i) => tlrB(a, t, g, Object.assign({ pk: 'nip', tlrN: i }, TLR_LT, { str: 0.34 }))).concat([tlrB(a, Z, g, Object.assign({ pk: 'shut', snip: 'man' }, TLR_HV, { str: 1.5 }))]));
}
Object.assign(MOVES, {
  tlrHem: Object.assign({ name: 'Hem', who: 'tailor', delay: 1.15, prep: tlrHemPlan, lead: [], blows: tlrBare(4), tail: tlrTail('heHf'), end: 1.5, camTall: 112 }, TLR_ROW),
  tlrHole: { name: 'Pattern Cutting', who: 'tailor', ranged: true, delay: 1.2, prep: tlrHolePlan, lead: [], blows: tlrBare(2), tail: tlrTail('hoN', 0.34), end: 1.5, camTall: 140 },
  tlrWear: { name: 'Wear It', who: 'tailor', hint: 'Uses the last piece they took', ranged: true, bare: true, delay: 0.7, prep: tlrWearPlan, lead: [], blows: [], tail: [], end: 1.7 },
  tlrAdmire: { name: 'Finished', who: 'tailor', hint: "They're looking at the skirt, not at you", ranged: true, bare: true, delay: 1.0, prep: tlrAdmirePlan, lead: [], blows: [], tail: [], end: 2.7 },
  tlrFold: { name: 'Fold', who: 'tailor', ranged: true, spread: 'row', mix: true, delay: 1.25, prep: tlrFoldPlan, lead: [], blows: tlrBare(3), tail: [[0.7, 'foD', 0], [0.94, 'foU', 0.2], [1.12, 'runB', 0.16], [1.56, 'runB', 0], [1.8, 'idle', 0.24]], end: 1.9, camTall: 140 },
  tlrTwo: Object.assign({ name: 'Two Hands', who: 'tailor', delay: 1.2, prep: tlrTwoPlan, lead: [], blows: tlrBare(6), tail: tlrTail('twXf', 0.4), end: 1.56, camTall: 116 }, TLR_ROW),
  tlrSecond: Object.assign({ name: 'Second Fitting', who: 'tailor', delay: 1.25, prep: tlrSecondPlan, lead: [], blows: tlrBare(2), tail: [[0.34, 'ftCf', 0], [0.52, 'ftBk', 0.18], [0.7, 'run', 0.18], [1.2, 'run', 0], [1.44, 'idle', 0.24]], end: 1.46, camTall: 116 }, TLR_ROW),
  tlrOut: { name: 'Cut Out', who: 'tailor', ranged: true, delay: 1.25, prep: tlrOutPlan, lead: [], blows: tlrBare(5), tail: [[0.5, 'ftCf', 0], [0.7, 'ftBk', 0.18], [0.86, 'run', 0.16], [1.56, 'run', 0], [1.8, 'idle', 0.24]], end: 1.84, camTall: 116 },
});
MOVES.tlrHole.aimAt = (F, u) => { const L = F.living('hero').filter(h => h !== u.mem.tlrHoled), P = L.length ? L : F.living('hero'), h = P[Math.floor(F.rng() * P.length)]; u.mem.tlrHoled = h; return h; };
MOVES.tlrOut.aimAt = (F, u) => { const O = F.living('hero').filter(h => tlrCanTake(F, h)), L = O.length ? O : F.living('hero'), C = L.filter(h => h.tlrCut > 0), P = C.length ? C : L, h = P[Math.floor(F.rng() * P.length)]; u.mem.tlrLastSnip = h; return h; };

// ---------------------------------------------------------------- what they do with what they've taken
function tlrUse(F, u, g) {
  const out = { unit: u, k: g.k, id: g.id, piece: g }; if (g.k === 'hp') tlrShield(F, u); if (g.k === 'turn') u.tlrAgain = true; if (g.k === 'man') u.tlrUp = true;
  if (g.k === 'btn') { u.tlrAgain = true; if (g.id === 'items') { const P = fightPouch(F), i = P && ['potion', 'honey', 'draught', 'clear', 'ash', 'rain', 'pin'].find(q => P[q] > 0); if (i) { P[i]--; out.item = i; const n = Math.min(u.hpMax - u.hp, Math.round(u.hpMax * TLR_COST)); if (n > 0) { u.hp += n; fightEmit(F, 'heal', { unit: u, heal: n }); } } else u.tlrTry = true; }
    else if (g.id === 'swap') { const L = F.units.filter(h => h.side === 'hero' && h.kind !== 'hero' && !h.down && !h.off && !h.tlrPin), h = L[Math.floor(F.rng() * L.length)], q = tlrBench(F); if (h && q) { const i = F.units.indexOf(h), bi = F.bench.indexOf(q); q.id = h.id; q.x = h.x; q.y = h.y; F.units[i] = q; F.bench[bi] = h; h.id = -1; q.next = Math.max(F.now, h.next) + 100 / q.spd * 0.2; q.brace = false; out.out = h; fightEmit(F, 'swap', { out: h, inn: q, acting: false, slot: i, called: true }); } } else u.tlrTry = true; }
  fightEmit(F, 'tlrUse', out);
}
function tlr2End(F, a, u) {
  if (a.id === 'tlrWear') { const G = u.tlrGot || [], g = G[G.length - 1]; if (g) tlrUse(F, u, g); if (u.tlrAgain && !F.over) { u.tlrAgain = false; u.next = F.now + 100 / u.spd * 0.12; } }
  if (a.id === 'tlrAdmire') u.tlrOpen = true; if (a.id === 'tlrFold') { u.tlrHalf = true; u.tlrFolded = true; }
}
function tlr2Make(F, u, def) { u.tlrHalf = u.tlrFolded = !!def.tlrFolded; if (def.tlrDone) { u.tlrSky = true; } if (def.tlrWearing) { const H = F.units.filter(h => h.side === 'hero'); H.forEach((h, i) => tlrSnip(F, u, h, 0, ['hp', 'turn', 'btn'][i % 3], i % 3 === 2 ? 'skills' : undefined)); for (const h of H) h.tlrCut = 1; u.tlrAgain = false; for (const g of u.tlrGot) g.t = 0; } }
function tlr2Ai(F, u) {
  const m = u.mem, s = u.hp / u.hpMax, n = (u.tlrGot || []).length; if (s <= TLR_HALF && !u.tlrHalf) { u.tlrHalf = true; return twnDid(u, 'tlrFold'); } if (n < 4) m.tlrAdm = false; if (n >= TLR_MAX && !m.tlrAdm) { m.tlrAdm = true; return twnDid(u, 'tlrAdmire'); } return null;
}
function tlr2List(F, u, cuts, S) {
  const m = u.mem, s = u.hp / u.hpMax, H = F.living('hero'), row = H.length > 1, G = u.tlrGot || [], L = []; if (s <= TLR_Q3) { L.push(['tlrHem', row ? 1.1 : 0.7], ['tlrHole', 1.1]); if (G.length && m.tlrN - (m.tlrWore || -9) >= 4) L.push(['tlrWear', 1.2]); }
  if (s <= TLR_HALF) L.push(['tlrTwo', 1.3], ['tlrSecond', !row || S ? 0 : cuts ? 1.8 : 0.6]); if (s <= TLR_Q1 && !S && H.some(h => tlrCanTake(F, h)) && !G.some(g => g.k === 'man')) L.push(['tlrOut', 1.9]); return L;
}
{ const p0 = tlrWearPlan; MOVES.tlrWear.prep = function (F, a) { a.actor.mem.tlrWore = a.actor.mem.tlrN; return p0(F, a); }; }
KITS.tailor.moves.push('tlrHem', 'tlrHole', 'tlrWear', 'tlrAdmire', 'tlrFold', 'tlrTwo', 'tlrSecond', 'tlrOut');
