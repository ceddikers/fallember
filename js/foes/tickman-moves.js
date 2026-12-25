'use strict';
// THE CLOCKWORK (area 5 act 3, docs/plan/82 section 4, 2026-12-25; the kind is tickman): its moves, its rule, its mind (data and engine only). Drawn in tickman.js, effects in tickman-fx.js. Names start with tck.
//
// One of the Minutes, and an old one. The plates have cracked, there are brass ribs under them, and there's a great key turning in its back. It carries one hand off a very big clock, in both of its own.
//
// ITS RULE: IT RUNS DOWN. u.tckW is how much is left in the spring, 5 to 0 (the Tin Sailor's rule, js/foes/tinsailor-moves.js, in a copy of its own).
//  - Every turn it takes is one off, and the less there is the longer it is before the next.
//  - Attack it with every press clean (or from in the light, js/foes/beam-moves.js) and you've hit the key: half of what's left goes.
//  - At nothing it stops, and everything done to it counts double until its next turn. Then it reaches round and winds itself up again.
//
//   tckMany    As Many As It's Got   a cut for every turn left in the spring, and each one's later than the last (1-5)
//   tckQuart   Quarter Turn          everything above the waist goes right round while the legs keep walking (2, wild)
//   tckHour    Strike the Hour       up, a tick at a time, and down (1 heavy)
//   tckWind    Wind Up               its own hand on its own key (bare)
const TCK_FULL = 5, TCK_DOUBLE = 2, TCK_LATE = [0.5, 0.46, 0.28, 0.12, 0, 0], tckIs = u => !!u && u.kind === 'tickman', TCK_AT = { cut: 74, turn: 88, hour: 78 };
const TCK_GAP = [[], [], [0.86], [0.6, 0.86], [0.5, 0.64, 0.86], [0.45, 0.5, 0.62, 0.84]], TCK_BT = { tckMany: [[1, 1, 1], [1.16, 1, 1.3], [1, 1.24, 0.8]], tckQuart: [[0, 0.5], [0, 0.9], [0.3, 0.66]], tckHour: [[3, 0.22], [5, 0.2], [4, 0.24]] };
const tckSlow = u => 1 + 0.07 * (TCK_FULL - clamp(u.tckW ?? 5, 0, 5));
function tckManyPlan(F, a) {
  const u = a.actor, g = sfkOne(a), n = clamp(u.tckW || 1, 1, 5), [m0, m1, mz] = jgBeat(F, a, TCK_BT.tckMany), gy = sfkGy(a, g, -3), X = g.x + TCK_AT.cut, P = [[0, u.x, 0]], t = mntGo(P, 0.12, u.x, 0, X + 10, gy, mntN(u.x, X + 10), 0.17 * tckSlow(u)), T = [t + 0.44 + (n === 1 ? 0.3 : 0)], K = [[0.1, 'on', 0.08], [t - 0.04, 'on', 0]];
  TCK_GAP[n].forEach((q, i) => T.push(T[i] + Math.max(0.45, q * (i === n - 2 ? mz : i ? m1 : m0)))); T.forEach((q, i) => { const c = 6 - n + i, p = i ? q - T[i - 1] : 0.44; K.push([q - 0.12, 'c' + c + 'A', Math.min(0.26, p - 0.2)], [q - 0.05, 'c' + c + 'A2', 0.07], [q, 'c' + c + 'B', 0.055, 'in'], [q + 0.08, 'c' + c + 'B', 0]); P.push([q - 0.07, X + (i === n - 1 ? 16 : 7), gy], [q, X, gy, 'in']); });
  const L = T[n - 1]; P.push([L + 0.44, X, gy]); const e = mntBack(P, L + 0.46, X, gy, u, 0.14 * tckSlow(u)), o = e - L; sfkSet(F, a, K, T.map((q, i) => sfkB(a, q, g, { wt: i === n - 1 ? 11 : 7, str: (i === n - 1 ? 0.8 : 0.42) + 0.1 * (5 - n), big: i === n - 1, tckC: 5 - n + i })), { P, T, fl: [[0, 1]], past: true, home: { at: 9, dur: 1 } }); mntEnd(a, [[0.28, 'c5B', 0], [0.46, 'on', 0.14, 'out'], [o, 'on', 0], [o + 0.24, 'idle', 0.18]], o + 0.28);
}
function tckQuartPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 2), [w, gap] = jgBeat(F, a, TCK_BT.tckQuart), X = W.map(g => g.x + TCK_AT.turn), Y = W.map(g => sfkGy(a, g, -3)), P = [[0, u.x, 0]], t = mntGo(P, 0.36, u.x, 0, X[0] + 22, Y[0], mntN(u.x, X[0] + 22), 0.17 * tckSlow(u)), T1 = t + 0.26 + w, T2 = T1 + gap + (W[0] === W[1] ? 0 : 0.1);
  P.push([T1 - 0.16, X[0] + 14, Y[0], 'walk'], [T1, X[0], Y[0], 'lin'], [T1 + 0.1, X[0] + 4, Y[0]], [T2 - 0.12, X[1] + 12, Y[1], 'walk'], [T2, X[1], Y[1], 'lin'], [T2 + 0.46, X[1] - 2, Y[1]]); const e = mntBack(P, T2 + 0.5, X[1] - 2, Y[1], u, 0.14 * tckSlow(u)), o = e - T2;
  sfkSet(F, a, [[0.2, 'qA', 0.18], [T1, 'qA', 0], [T2, 'qA', 0]], [sfkB(a, T1, W[0], { wt: 9, str: 0.9, tckQ: 0 }), sfkB(a, T2, W[1], { wt: 10, str: 1.05, big: true, tckQ: 1 })], { P, T: [T1, T2], fl: [[0, 1]], past: true, home: { at: 9, dur: 1 } }); stvStay(a); mntEnd(a, [[0.44, 'qA', 0], [0.6, 'on', 0.14], [o, 'on', 0], [o + 0.24, 'idle', 0.18]], o + 0.28);
}
function tckHourPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [n, d] = jgBeat(F, a, TCK_BT.tckHour), gy = sfkGy(a, g, -3), X = g.x + TCK_AT.hour, P = [[0, u.x, 0]], t = mntGo(P, 0.12, u.x, 0, X + 12, gy, mntN(u.x, X + 12), 0.17 * tckSlow(u)), K = [[0.1, 'on', 0.08], [t, 'on', 0]], hv = []; for (let i = 0; i < n; i++) { const q = t + 0.16 + i * d; hv.push(q); K.push([q, i ? 'h' + Math.min(4, i + 4 - n + (n > 4 ? 1 : 0)) : 'on', 0], [q + 0.06, 'h' + clamp(i + 5 - n, 1, 4), 0.055, 'out']); }
  const T = t + 0.16 + n * d + 0.24; K.push([T - 0.15, 'h4', 0], [T - 0.055, 'h4b', 0.09], [T, 'hB', 0.055, 'in']); P.push([T - 0.08, X + 14, gy], [T, X, gy, 'in'], [T + 0.56, X, gy]); const e = mntBack(P, T + 0.58, X, gy, u, 0.14 * tckSlow(u)), o = e - T; sfkSet(F, a, K, [sfkB(a, T, g, { wt: 15, str: 1.8, big: true })], { P, T, hv, fl: [[0, 1]], past: true, home: { at: 9, dur: 1 } }); mntEnd(a, [[0.4, 'hB', 0], [0.58, 'on', 0.16, 'out'], [o, 'on', 0], [o + 0.24, 'idle', 0.18]], o + 0.28);
}
function tckWindPlan(F, a) {
  const u = a.actor, K = [[0.24, 'stp', 0.1], [0.5, 'kA', 0.24]], hv = []; for (let i = 0; i < 4; i++) { const q = 0.62 + i * 0.24; hv.push(q); K.push([q, 'kA', 0.06], [q + 0.13, 'kB', 0.1, 'in']); } K.push([1.66, 'on', 0.12], [1.9, 'idle', 0.2]); jgLead(a, K); a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]], hv, wind: true, past: true, home: { at: 9, dur: 1 } }; const end = 1.94; a.move = Object.assign({}, a.move, { end }); se5Due(F, a.t0 + 0.02, () => { a.endT = a.t0 + end; }); se5Due(F, a.t0 + 1.6, () => { if (u.down) return; u.tckW = TCK_FULL; fightEmit(F, 'tckWound', { unit: u }); });
}
const tckM = (name, prep, o) => Object.assign({ name, who: 'tickman', ranged: true, delay: 1, camTall: 140, prep, lead: [], blows: RFE_B1, tail: [], end: 1.2 }, o);
Object.assign(MOVES, { tckMany: tckM("As Many As It's Got", tckManyPlan), tckQuart: tckM('Quarter Turn', tckQuartPlan, RFE_ROW), tckHour: tckM('Strike the Hour', tckHourPlan, { delay: 1.1 }), tckWind: tckM('Wind Up', tckWindPlan, { bare: true, blows: [], end: 1.94, delay: 0.6 }) });
KITS.tickman = { name: 'The Clockwork', art: 'tickman', hp: 1850, stats: { str: 74, mag: 30, def: 26, res: 14, spd: 33, eva: 0 }, stagger: 46, weak: ['water'], resist: ['earth'], pickY: 70, moves: ['tckMany', 'tckQuart', 'tckHour', 'tckWind'],
  ai: (F, u) => { if (u.tckW <= 0) return sfkSay(u, 'tckWind'); if (!u.mem.n) return sfkSay(u, 'tckMany'); return sfkPick(F, u, [['tckMany', 1.2], ['tckQuart', 1], ['tckHour', 1]]); } };
// so much less in the spring. At nothing it stops where it is
function tckSpend(F, u, n) { if (u.down || u.tckW <= 0) return; u.tckW = Math.max(0, u.tckW - n); if (u.tckW > 0) return; u.next = Math.max(u.next, F.now + (100 / u.spd) * 0.85); fightEmit(F, 'tckStop', { unit: u }); }
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); for (const u of F.units) if (tckIs(u)) u.tckW = def && def.tckW != null ? def.tckW : TCK_FULL; return F; };
  const en0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, lit = a && typeof bmLit === 'function' && bmLit(F, a.actor), r = en0.apply(this, arguments); if (!a) return r; const u = a.actor;
    if (tckIs(u) && !u.down) { if (a.id !== 'tckWind') tckSpend(F, u, 1); if (u.next > F.now && a.id !== 'tckWind') u.next += (100 / u.spd) * TCK_LATE[clamp(u.tckW, 0, 5)]; return r; }
    if (u.side === 'hero' && a.move && !a.move.ally && a.blows.length) for (const q of F.units) if (tckIs(q) && !q.down && q.tckW > 0 && a.blows.some(b => b.dmg > 0 && (a.move.all || (b.def && b.def.all) || (b.tgt || a.target) === q))) { const P = fightPresses(a); if (!(P.length > 0 && P.every(b => b.grade === 'clean')) && !lit) continue; const n = Math.ceil(q.tckW / 2); fightEmit(F, 'tckKey', { unit: q, by: u, n }); tckSpend(F, q, n); }
    return r;
  };
}
{ const load = () => {
  sfkFights('tickman', 'The Clockwork'); for (const e of ['', 'Act']) if (FIGHTS['tickman' + e]) FIGHTS['tickman' + e] = Object.assign({}, FIGHTS['tickman' + e], { field: 'lightrock' }); if (FIGHTS.tickmanAct) { FIGHTS.tickmanSlow = Object.assign({}, FIGHTS.tickmanAct, { tckW: 2 }); FIGHTS.tickmanStop = Object.assign({}, FIGHTS.tickmanAct, { tckW: 0 }); }
  SFK_STAT.push((F, u, add) => { if (!tckIs(u)) return; if (u.tckW > 0) add('tckSp', { n: u.tckW }); else add('tckNo'); }); SFK_DMG.push((F, u) => (tckIs(u) && u.tckW <= 0 ? TCK_DOUBLE : 1)); SFK_AUTO.push((F, u, id, m, t) => (tckIs(t) && t.tckW <= 0 ? 16 : 0));
  sfkGloss([
    { id: 'tckSp', name: 'Spring', icon: 'tckSp', short: 'How many turns are left in its spring. Hit it with every press clean to take half of them off.', full: 'The Clockwork runs on a spring. The number is how much is left. It goes down by 1 each turn it takes, and it gets slower and cuts fewer times. Attack it with every press clean, or attack it in the light, and you hit the key: half of its spring goes. At 0 it stops.' },
    { id: 'tckNo', name: 'Stopped', icon: 'tckNo', short: 'It has stopped. Everything you do to it counts double.', full: 'The Clockwork has run down. Until its next turn, everything you do to it does double damage. Then it winds itself up again.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
