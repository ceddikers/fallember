'use strict';
// NELL, FOUR O'CLOCK (area 5 act 3's boss, docs/plan/82, section 3.2; 2026-12-25): her moves, her two rules, her mind (data and engine only). Drawn in nell.js, effects in nell-fx.js and
// nell2-fx.js. Everything of hers starts with nll.
//
// She's small and she's very strong, and she's sorry about it.
//
// RULE 1, WHAT YOU WEIGH (h.nllW: -1 light, 0, 1 heavy). Her left hand makes things light, her right hand makes them heavy (b.def.nllS on each hit: -1, 1, or 2: whichever you aren't). A hit you
//   don't block clean changes you. Light: your turn comes 25% sooner and your hits are a fifth weaker. Heavy: 15% later, and a third stronger. A clean block leaves you as you were.
// RULE 2, THE LIGHT GOES ROUND (beam-moves.js). In her second half his sister's in the lamp, as in the Keeper's fight (kprLight, keeper-moves.js): the lit place counts double, for both sides,
//   and there are six turns in her.
//
// FIRST HALF (here)
//   nllSorry   Sorry               she walks up to you and gives you a push                                        heavy
//   nllThere   Whatever's There    a piece of the stairs, round once, and she lets go                              light, then heavy
//   nllUp      Up You Go           one finger under the chin, and then she comes up after you                      light, then heavy
//   nllRoof    Off the Ceiling     she falls up. Then she remembers she's heavy                                    heavy
//   nllStamp   Stamp               one foot, and you all go up. You don't all come down together                   light, light, heavy
//   nllSkip    Skipping            the clock's weight on the clock's chain                                         heavy
//   nllIn      SHE GETS IN         (half) a hole in the wall, and his sister in the lamp
// SECOND HALF (nell2-moves.js): nllLean, nllFeath, nllBell, nllBoth, nllMind, and nllHoldU, HOLD THIS (once, at 25%)
const NLL_HALF = 0.62, NLL_LAST = 0.25, NLL_LATE = 0.15, NLL_WEAK = 0.8, NLL_STRONG = 1.33, nllIs = u => !!u && u.kind === 'nell', nllHer = F => F && F.units.find(nllIs);
const NLL_BT = { nllSorry: [0, 0.34, 0.72], nllThere: [[0, 0.62], [0, 0.96], [0.3, 0.7]], nllUp: [[0, 1.0], [0, 1.44], [0.26, 1.16]], nllRoof: [0, 0.34, 0.66], nllStamp: [[0, 0.5, 0.72], [0, 0.8, 0.47], [0.26, 0.48, 0.96]], nllSkip: [[0, 0.6, 0.6, 0.5], [0, 0.6, 0.47, 0.86], [0.22, 0.5, 0.82, 0.5]] };
const NLL_B1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], NLL_ROW = { spread: 'row', mix: true, wild: true, carryAll: true };
const nllMv = (name, prep, more) => Object.assign({ name, who: 'nell', ranged: true, delay: 1, prep, lead: [], blows: NLL_B1, tail: [], end: 1, camTall: 150 }, more || {}), nllRow = (name, prep, more) => Object.assign(nllMv(name, prep, more), NLL_ROW), nllHome = o => Object.assign({ at: 0.5, dur: 0.6, hop: 40, back: true }, o || {});
// thrown: where somebody she's hit is, q seconds after. dx: how far, up: how high, L: how long
const nllFly = (h, b, q, dx, up, L) => { if (!b || !b.grade || rfeOut(b) || q <= 0 || q > L) return null; const c = b.grade === 'clean' ? 0.16 : 1, k = q / L; return { dx: -Math.min(dx, h.x - 24) * c * (k < 0.4 ? easeOut(k / 0.4) : 1 - smooth((k - 0.4) / 0.6)), up: up * c * Math.max(0, Math.sin(Math.PI * Math.min(1, k / 0.55))) + (k > 0.6 ? 5 * c * Math.sin(Math.PI * (k - 0.6) / 0.4) : 0), roll: 0, piv: 20 }; };

// SORRY. She doesn't run. w: how long she stands there with her hands up
function nllSorryPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, NLL_BT.nllSorry), T = 1.72 + w, X = g.x + 30, gy = sfkGy(a, g, 1);
  sfkSet(F, a, [[0.16, 'wk', 0.14], [1.16, 'wk', 0], [1.32, 'psA', 0.14], [T - 0.28, 'psA', 0], [T - 0.1, 'psB', 0.16], [T, 'psC', 0.06, 'in'], [T + 0.24, 'psC', 0]], [sfkB(a, T, g, { wt: 13, str: 1.6, big: true, nllS: 1 })],
    { P: [[0.14, u.x, 0], [1.2, X + 12, gy, 'walk'], [T - 0.24, X + 12, gy], [T - 0.09, X + 17, gy, 'out'], [T, X, gy, 'in'], [T + 0.24, X - 3, gy, 'out']], fl: [[0, 1]], heft: [[T - 0.26, T - 0.06, 0.6]], kd: { m: 'sorry', T, g, X }, home: nllHome({ at: 0.86, dur: 0.7, hop: 30 }), carry: (h, s, z, A) => (h === g ? nllFly(h, A.blows[0], s - T, 150, 26, 1.5) : null) });
}
// WHATEVER'S THERE. up: it comes off the wall. go: she lets go of it
function nllTherePlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), G = jgBeat(F, a, NLL_BT.nllThere), T0 = 1.72 + G[0], T1 = T0 + G[1], go = T1 - 0.2, bx = Math.min(560, u.x + 44), by = 216 - u.y, x0 = W[0].x + 48, y0 = sfkGy(a, W[0], 1), x1 = Math.max(W[1].x, W[0].x) + 84, y1 = sfkGy(a, W[1], 1), up = 0.98;
  sfkSet(F, a, [[0.12, 'crA', 0.1], [0.26, 'rn', 0.12], [0.5, 'rn', 0], [0.62, 'pkA', 0.12], [up - 0.08, 'pkA', 0], [up, 'pkB', 0.07, 'in'], [up + 0.16, 'swU', 0.14], [T0 - 0.42, 'swU', 0], [T0 - 0.28, 'swA', 0.12], [T0 - 0.08, 'swA', 0], [T0, 'swC', 0.06, 'in'], [T0 + 0.12, 'swC', 0], [T0 + 0.24, 'swB', 0.1], [go - 0.12, 'swA', 0.1], [go, 'thC', 0.07, 'in'], [go + 0.24, 'thC', 0]],
    [sfkB(a, T0, W[0], { wt: 9, str: 0.84, big: true, nllS: -1, nllK: 0 }), sfkB(a, T1, W[1], { wt: 11, str: 0.98, big: true, nllS: 1, nllK: 1 })],
    { P: [[0.14, u.x, 0], [0.56, bx, by, 'walk'], [up, bx, by], [up + 0.1, bx - 12, by + 4, 'out'], [T0 - 0.24, x0 + 44, y0, 'walk'], [T0, x0, y0, 'lin'], [T0 + 0.14, x0 - 4, y0], [go - 0.06, x1 + 12, y1, 'lin'], [go, x1, y1, 'in'], [go + 0.2, x1 - 6, y1, 'out']], fl: [[0, 1]], spin: [[T0 + 0.14, go - 0.12, G[1] > 0.8 ? 2 : 1]], heft: [[0.64, up - 0.06]], kd: { m: 'there', T: [T0, T1], W, up, go, bx, by }, home: nllHome({ at: 0.36 }),
      carry: (h, s, z, A) => { for (let i = 1; i >= 0; i--) if (W[i] === h) { const r = nllFly(h, A.blows[i], s - (i ? T1 : T0), i ? 60 : 34, i ? 20 : 34, i ? 0.9 : 0.8); if (r) return r; } return null; } }); stvStay(a);
}
// UP YOU GO. NLL_UP: how high
const NLL_UP = 82;
function nllUpPlan(F, a) {
  const u = a.actor, g = sfkOne(a), G = jgBeat(F, a, NLL_BT.nllUp), T0 = 1.26 + G[0], T1 = T0 + G[1], X = g.x + 25, gy = sfkGy(a, g, 1), j = T1 - 0.62;
  sfkSet(F, a, [[0.12, 'crA', 0.1], [0.26, 'rn', 0.12], [T0 - 0.44, 'rn', 0], [T0 - 0.3, 'tpA', 0.12], [T0 - 0.07, 'tpA', 0], [T0, 'tpC', 0.06, 'in'], [T0 + 0.2, 'tpC', 0], [j - 0.12, 'crA', 0.12], [j + 0.1, 'upA', 0.12, 'out'], [T1 - 0.36, 'upA', 0], [T1 - 0.2, 'slA', 0.14, 'out'], [T1 - 0.07, 'slA', 0], [T1, 'slC', 0.06, 'in'], [T1 + 0.12, 'slC', 0], [T1 + 0.24, 'dvD', 0.1]],
    [sfkB(a, T0, g, { wt: 6, str: 0.42, nllS: -1, nllK: 0 }), sfkB(a, T1, g, { wt: 13, str: 1.3, big: true, nllS: 1, nllK: 1 })],
    { P: [[0.14, u.x, 0], [T0 - 0.3, X + 6, gy, 'walk'], [T0, X, gy, 'in'], [j, X + 10, gy, 'out'], [T1 - 0.2, X + 6, gy, 'out', NLL_UP + 16], [T1, X - 3, gy, 'lin', NLL_UP + 8], [T1 + 0.18, X + 4, gy, 'in', 0]], fl: [[0, 1]], kd: { m: 'up', T0, T1, g, X }, home: nllHome({ at: 0.62 }),
      carry: (h, s) => { if (h !== g || s <= T0) return null; if (s < T1 + 0.02) { const q = s - T0, e = Math.min(1, q / 0.5); return { dx: 2 * Math.sin(q * 5), up: NLL_UP * easeOut(e) + 3 * Math.sin(q * 6) * e, roll: 0, piv: 20 }; } const q = s - T1, d = 0.15; return q < d ? { dx: -8 * q / d, up: NLL_UP * (1 - Math.pow((q - 0.02) / (d - 0.02), 2)), roll: 0, piv: 20 } : q < 0.42 ? { dx: -8 * (1 - (q - d) / 0.27), up: 9 * Math.sin(Math.PI * (q - d) / 0.27), roll: 0, piv: 20 } : null; } }); stvStay(a);
}
// OFF THE CEILING. She's upside down on it (rollK), looking down at you. Looking up
const NLL_ROOF = 100; // (2026-12-25: 142 put her behind the names at the top of the screen)
function nllRoofPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, NLL_BT.nllRoof), T = 1.86 + w, gy = sfkGy(a, g, 1), R = sfkRow(F), x1 = Math.min(u.x - 26, R.x1 + 110), on = 0.92, dr = T - 0.3;
  sfkSet(F, a, [[0.12, 'crA', 0.12], [0.34, 'crA', 0], [0.46, 'upA', 0.1, 'out'], [on - 0.06, 'dvA', 0.2], [on + 0.04, 'rfA', 0.08, 'in'], [on + 0.2, 'rn', 0.14], [dr - 0.34, 'rn', 0], [dr - 0.2, 'rfA', 0.12], [dr, 'dvA', 0.12, 'out'], [T - 0.05, 'dvA', 0], [T, 'dvC', 0.05, 'in'], [T + 0.3, 'dvC', 0]], [sfkB(a, T, g, { wt: 15, str: 1.7, big: true, nllS: 1 })],
    { P: [[0.34, u.x, 0], [on, x1, 0, 'in', NLL_ROOF], [on + 0.14, x1 - 6, 0, null, NLL_ROOF], [dr - 0.26, g.x + 16, gy, 'lin', NLL_ROOF], [dr, g.x + 14, gy, null, NLL_ROOF], [T, g.x + 13, gy, 'in', 0], [T + 0.3, g.x + 13, gy]], rollK: [[0.44, 0], [on - 0.06, 180], [dr - 0.02, 180], [T - 0.08, 360], [9, 360]], fl: [[0, 1], [on - 0.04, 0], [dr, 1]], kd: { m: 'roof', T, g, on, dr, x1, gy, X: g.x + 13 }, home: nllHome({ at: 0.6 }),
      carry: (h, s, z, A) => { const q = s - T; if (q <= 0) return null; if (h === g) return nllFly(h, A.blows[0], q, 46, 40, 0.9); return q < 0.42 ? { dx: 0, up: 20 * Math.sin(Math.PI * q / 0.42), roll: 0, piv: 20 } : null; } });
}
// STAMP. up: everybody leaves the floor. They come down one at a time, and she's ready
function nllStampPlan(F, a) {
  const u = a.actor, R = sfkRow(F), W = jgWho(F, a, 3), G = jgBeat(F, a, NLL_BT.nllStamp), up = 0.86, T = [1.6 + G[0]]; T.push(T[0] + G[1], T[0] + G[1] + G[2]); const X = Math.min(u.x - 20, R.x1 + 96), K = [[0.12, 'crA', 0.1], [0.26, 'rn', 0.12], [0.5, 'rn', 0], [up - 0.22, 'smA', 0.14, 'out'], [up - 0.07, 'smA', 0], [up, 'smC', 0.06, 'in'], [up + 0.2, 'smC', 0], [up + 0.34, 'idle', 0.12]], P = [[0.14, u.x, 0], [up - 0.26, X, 0, 'walk'], [up - 0.08, X, 0, 'out', 7], [up, X, 0, 'in', 0]];
  T.forEach((t, i) => { const h = i === 2 ? 26 : 8, x = X - 12 * (i + 1); K.push([t - 0.22, 'smA', 0.12, 'out'], [t - 0.07, 'smA', 0], [t, 'smC', 0.06, 'in'], [t + 0.1, 'smC', 0]); P.push([t - 0.24, x + 12, 0], [t - 0.09, x + 4, 0, 'out', h], [t, x, 0, 'in', 0]); });
  const last = h => { let k = -1; W.forEach((q, i) => { if (q === h && k < 0) k = i; }); return k; };
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], { wt: i === 2 ? 11 : 7, str: i === 2 ? 0.86 : 0.54, big: true, nllS: i === 2 ? 1 : -1, nllK: i })), { P, fl: [[0, 1]], kd: { m: 'stamp', T, W, up, X }, home: nllHome({ at: 0.34 }),
    carry: (h, s, z, A) => { const i = last(h), e = i < 0 ? T[0] - 0.1 : T[i], n = h.id % 3; if (s <= up) return null; if (s < e) { const k = (s - up) / (e - up); return { dx: 0, up: (46 + 9 * n) * Math.pow(Math.sin(Math.PI * Math.pow(k, 0.8)), 0.8), roll: 0, piv: 20 }; } for (let j = 2; j >= 0; j--) if (W[j] === h) { const r = nllFly(h, A.blows[j], s - T[j], 10, j === 2 ? 34 : 22, 0.6); if (r) return r; } return null; } }); stvStay(a);
}
// SKIPPING. pl: she's pulled it down. T: it comes round
function nllSkipPlan(F, a) {
  const u = a.actor, R = sfkRow(F), W = foeWild([sfkOne(a)].concat(R.H.filter(h => h !== sfkOne(a))), 4, F.rng), G = jgBeat(F, a, NLL_BT.nllSkip), pl = 0.7, T = [1.6 + G[0]]; for (let i = 1; i < 4; i++) T.push(T[i - 1] + G[i]); const X = Math.min(u.x - 6, R.x1 + 104), K = [[0.12, 'crA', 0.1], [0.26, 'rn', 0.12], [0.44, 'rn', 0], [0.54, 'swU', 0.1], [pl - 0.04, 'swU', 0], [pl, 'smC', 0.07, 'in'], [pl + 0.18, 'smC', 0], [pl + 0.34, 'rpC', 0.14]], P = [[0.14, u.x, 0], [0.5, X, 0, 'walk'], [pl, X, 0], [T[0] - 0.2, X + 4, 0]];
  T.forEach((t, i) => { const p = i ? T[i - 1] : pl + 0.3, m = lerp(p, t, 0.6); if (i) K.push([lerp(p, t, 0.36), 'rpC', 0.12]); K.push([m, 'rpA', 0.12], [t - 0.07, 'rpA', 0], [t, 'rpB', 0.07, 'in'], [t + 0.07, 'rpB', 0]); P.push([m, X + 6, 0, null, 0, 7], [t, X - 3, 0, 'in']); });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], { wt: i === 3 ? 10 : 7, str: i === 3 ? 0.78 : 0.46, big: true, nllS: 1, nllK: i })), { P, fl: [[0, 1]], kd: { m: 'skip', T, W, pl, X }, home: nllHome({ at: 0.5 }), carry: (h, s, z, A) => { for (let i = 3; i >= 0; i--) if (W[i] === h) { const r = nllFly(h, A.blows[i], s - T[i], i === 3 ? 40 : 16, i === 3 ? 24 : 12, 0.5); if (r) return r; } return null; } }); stvStay(a);
}
// SHE GETS IN. hit: the wall. run, jump, inn: his sister. kp: the Keeper on the crank. tn: Nell turns round
const NLL_TD = { hit: 1.44, run: 2.3, jump: 3.1, inn: 3.5, kp: 3.7, tn: 5.4, end: 6.8 };
function nllInPlan(F, a) { const u = a.actor, q = NLL_TD, wx = 548, wy = 217 - u.y; a.sf = { K: [], P: [[0.14, u.x, 0], [1.0, wx, wy, 'walk'], [q.hit - 0.1, wx + 4, wy], [q.hit, wx + 12, wy, 'in'], [q.hit + 0.2, wx + 6, wy, 'out'], [4.0, wx + 6, wy], [5.0, u.x + 20, 0, 'walk'], [q.end, u.x, 0, 'walk']], fl: [[0, 1], [0.12, 0], [2.5, 1]], kd: { m: 'in' }, home: null }; }
Object.assign(MOVES, {
  nllSorry: nllMv('Sorry', nllSorryPlan, { delay: 1, tail: [[0.44, 'psC', 0], [0.6, 'psT', 0.12], [0.84, 'psT', 0], [0.98, 'crA', 0.1], [1.1, 'upA', 0.1, 'out'], [1.5, 'crA', 0.1], [1.74, 'idle', 0.2]], end: 1.76 }),
  nllThere: nllRow("Whatever's There", nllTherePlan, { delay: 1.05, tail: [[0.2, 'thC', 0], [0.36, 'crA', 0.12], [0.5, 'upA', 0.1, 'out'], [0.92, 'crA', 0.1], [1.16, 'idle', 0.2]], end: 1.18, camTall: 170 }),
  nllUp: nllMv('Up You Go', nllUpPlan, { delay: 1.05, tail: [[0.5, 'dvD', 0], [0.64, 'crA', 0.1], [0.76, 'upA', 0.1, 'out'], [1.2, 'crA', 0.1], [1.44, 'idle', 0.2]], end: 1.46, camTall: 196 }),
  nllRoof: nllMv('Off the Ceiling', nllRoofPlan, { delay: 1.1, carryAll: true, tail: [[0.44, 'dvC', 0], [0.6, 'crA', 0.12], [0.74, 'upA', 0.1, 'out'], [1.18, 'crA', 0.1], [1.42, 'idle', 0.2]], end: 1.44, camTall: 226 }),
  nllStamp: nllRow('Stamp', nllStampPlan, { delay: 1.05, tail: [[0.2, 'smC', 0], [0.34, 'crA', 0.1], [0.46, 'upA', 0.1, 'out'], [0.9, 'crA', 0.1], [1.14, 'idle', 0.2]], end: 1.16 }),
  nllSkip: nllRow('Skipping', nllSkipPlan, { delay: 1.1, tail: [[0.2, 'rpB', 0], [0.42, 'psT', 0.14], [0.6, 'upA', 0.1, 'out'], [1.04, 'crA', 0.1], [1.28, 'idle', 0.2]], end: 1.3, camTall: 200 }),
  nllIn: { name: 'SHE GETS IN', who: 'nell', ranged: true, bare: true, delay: 0.7, prep: nllInPlan, lead: [[0.26, 'rn', 0.12], [0.98, 'rn', 0], [NLL_TD.hit - 0.3, 'psA', 0.14], [NLL_TD.hit - 0.1, 'psB', 0.14], [NLL_TD.hit, 'psC', 0.06, 'in'], [NLL_TD.hit + 0.36, 'psC', 0], [NLL_TD.hit + 0.56, 'psT', 0.14], [3.6, 'psT', 0], [3.8, 'inB', 0.2], [4.2, 'inB', 0], [4.4, 'wk', 0.16], [6.2, 'wk', 0], [6.6, 'idle', 0.3]], blows: [], tail: [], end: NLL_TD.end, camTall: 200 },
});
KITS.nell = { name: 'Nell', art: 'nell', boss: true, hp: 45000, stats: { str: 110, mag: 60, def: 32, res: 26, spd: 34, eva: 0 }, stagger: 100, weak: ['wind', 'storm'], resist: ['earth'], immune: ['sleep', 'frozen', 'confused', 'stun', 'doom'], pickY: 46, hvNo: true, sfkNo: true, pulNo: true, trFav: 'turn',
  moves: ['nllSorry', 'nllThere', 'nllUp', 'nllRoof', 'nllStamp', 'nllSkip', 'nllIn'],
  phaseMove: (F, u) => !F.nllHalf && !u.mem.inn && u.hp / u.hpMax <= NLL_HALF ? 'nllIn' : null,
  ai: (F, u) => {
    const k = u.hp / u.hpMax, m = u.mem, phase = KITS.nell.phaseMove(F, u);
    if (phase) { m.inn = true; return sfkSay(u, phase); }
    if (F.nllHalf && k <= NLL_LAST && !m.hold && MOVES.nllHoldU) { m.hold = true; return sfkSay(u, 'nllHoldU'); }
    if (F.nllHalf) { if (!m.b2) { m.b2 = 1; return sfkSay(u, 'nllLean'); } return sfkPick(F, u, [['nllLean', 1.1], ['nllFeath', 1.2], ['nllBell', 1], ['nllBoth', 1], ['nllMind', sfkAgo(u, 'nllMind') > 2 ? 1 : 0], ['nllUp', 0.5]]); }
    if (!m.n) return sfkSay(u, 'nllSorry'); return sfkPick(F, u, [['nllSorry', 0.8], ['nllThere', 1.1], ['nllUp', 1.1], ['nllRoof', 1], ['nllStamp', 1.1], ['nllSkip', 1.1]]);
  },
  // somebody's done something in the light. It's her
  bmHit(F, u) { if (!F.kprHalf || F.kprOut || F.kprLeft <= 0 || F.kprTk === F.bm.n) return; F.kprTk = F.bm.n; F.kprLeft--; fightEmit(F, 'kprBurn', { unit: u, left: F.kprLeft }); } };
if (typeof BM_KINDS !== 'undefined') BM_KINDS.add('nell');
{
  const put = (F, h, w, by) => { const was = h.nllW || 0; if (w === 2) w = was > 0 ? -1 : 1; if (w === was) return; h.nllW = w; if (h !== F.turn) h.next += (100 / h.spd) * NLL_LATE * (w - was); fightEmit(F, 'nllW', { unit: h, w, by }); };
  globalThis.nllPut = put;
  const fu0 = fightUpdate; fightUpdate = function (F) { const a = F.act; if (a && a.id === 'nllIn' && !F.nllHalf && F.t >= a.t0 + NLL_TD.inn) { F.nllHalf = true; kprLight(F, a.actor); } return fu0.apply(this, arguments); };
  const en0 = fightEndAction; fightEndAction = function (F) { const a = F.act, u = a && a.actor, r = en0.apply(this, arguments); if (u && u.side === 'hero' && !u.down && u.nllW && !a.free && !F.over) u.next += (100 / u.spd) * NLL_LATE * u.nllW; return r; };
  const fd0 = fightDamage; fightDamage = function (from, to) { const n = fd0.apply(this, arguments); return from && from.nllW && to && from.side !== to.side ? Math.max(1, Math.round(n * (from.nllW > 0 ? NLL_STRONG : NLL_WEAK))) : n; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) { const his = nllIs(a.actor) && b.grade && !b.nllSeen, h = b.tgt || a.target; if (his) b.nllSeen = true; const r = fr0.apply(this, arguments); if (his && h && b.grade !== 'clean' && b.def.nllS && !rfeOut(b) && !h.down) put(F, h, b.def.nllS, a.actor); return r; };
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments), u = nllHer(F); if (!u) return F; F.nllHalf = false; if (def.nllHalf) { u.mem.inn = true; F.nllHalf = true; F.kprTk = -1; const E = F.events.slice(); kprLight(F, u); F.events = E; if (def.kprLeft != null) F.kprLeft = def.kprLeft; } return F; };
  rfeReady(() => {
    sfkFights('nell', 'Nell', { low: 0.16, x: 462 }); for (const k of ['nell', 'nellAct', 'nellLow', 'nellOne']) if (FIGHTS[k]) FIGHTS[k] = Object.assign({}, FIGHTS[k], { field: 'lamproom', act: 3, area: 5 }, /Low|One/.test(k) ? { nllHalf: true } : {});
    FIGHTS.nellUp = Object.assign({}, FIGHTS.nellAct || FIGHTS.nell, { nllHalf: true }); FIGHTS.nellHalf = Object.assign({}, FIGHTS.nellAct || FIGHTS.nell, { sfkLow: 0.505 });          // (for looking at: the second half; and just before it)
    SFK_STAT.push((F, u, add) => { if (u.side === 'hero' && u.nllW) add(u.nllW > 0 ? 'nllDown' : 'nllUp'); });
    sfkGloss([
      { id: 'nllUp', name: 'Light', icon: 'nllUp', short: 'Your turns come 15% sooner. Your hits are a fifth weaker.', full: "Nell's left hand makes you light if you don't block it clean. Your turns come 15% sooner and your hits are a fifth weaker, until she makes you heavy." },
      { id: 'nllDown', name: 'Heavy', icon: 'nllDown', short: 'Your turns come 15% later. Your hits are a third stronger.', full: "Nell's right hand makes you heavy if you don't block it clean. Your turns come 15% later and your hits are a third stronger, until she makes you light." },
    ]);
  });
}
