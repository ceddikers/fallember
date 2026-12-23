'use strict';
// THE EMPTY BOAT (area 4 act 3, plan 75): its moves, its rule, its mind (data and engine only). Drawn in emptyboat.js, effects in emptyboat-fx.js. Names start with ebt.
//
// A small blue rowing boat that has had enough of the sea. It rows along the pier on its own two oars. There's nobody in it, and it would like there to be.
//
// ITS RULE: ROOM FOR ONE. All Aboard scoops somebody up (unless they block it clean) and rows home with them sat in it. While they're in it (h.ebB is the boat) they can still
// do anything they like, and everything they do to the boat counts double. It has one more go with them on board, and then it tips them out where it found them.
//
//   ebtAll     All Aboard   bow down like a shovel, under somebody's feet, up, and home
//   ebtOars    Oars         stands up on its back end and boxes
//   ebtRam     Ram          backs off, puts its head down, paws the planks. Comes
//   ebtBrolly  Umbrella     up goes the umbrella, up goes the boat, and everything in it falls out. The last thing to fall out is the boat
//
// Things stand where they really are: somebody in the boat has been moved there (h.x, h.y; u.ebHome is where from), so whoever goes for them goes to the right place.
{ const load = () => {
  const G = globalThis, is = G.ebtIs = u => !!u && u.kind === 'emptyboat', EBT_BT = { ebtAll: [0.05, 0.34, 0.6], ebtOars: [[0.06, 0.46], [0.3, 0.78], [0.1, 1.05], [0.5, 0.44]], ebtRam: [0.1, 0.45, 0.8, 1.05], ebtBrolly: [[0.1, 0.62, 0.86], [0.3, 0.46, 1.1], [0.1, 0.8, 0.6]] };
  const seat = u => ({ x: u.x - 3, y: u.y + 0.4 }), on = G.ebtOn = u => u.ebWho || null;
  const row = (F, u) => { const H = F.living('hero').filter(h => h.ebB !== u); return H.length ? H : F.living('hero'); };
  const who = (F, a) => { const R = row(F, a.actor), w = sfkOne(a), g = R.includes(w) ? w : R[Math.floor(F.rng() * R.length)]; a.target = g; return g; };
  const off = (F, u, h, t) => { if (!h) return; const H = u.ebHome; h.ebB = null; u.ebWho = null; u.ebN = 0; if (H) { h.ebHop = { t: F.t, x: h.x - H.x, y: h.y - H.y }; h.x = H.x; h.y = H.y; } u.ebHome = null; fightEmit(F, 'ebtOff', { unit: h, by: u, fell: !!t }); };
  G.ebtOff = off;
  // whoever was swapped in for somebody in the boat is in the boat; whoever can't be in it isn't
  const tidy = F => { for (const u of F.units) { if (!is(u) || !u.ebWho) continue; const h = u.ebWho; if (!F.units.includes(h)) { const n = F.units.find(q => q.side === 'hero' && q.x === seat(u).x && q.y === seat(u).y); h.ebB = null; if (n) { u.ebWho = n; n.ebB = u; } else { u.ebWho = null; u.ebHome = null; } } else if (u.down || h.down || h.off) off(F, u, h, true); } };
  function allPlan(F, a) {
    const u = a.actor, g = who(F, a), w = jgBeat(F, a, EBT_BT.ebtAll), y = sfkGy(a, g, 2), J = 0.72 + w, T = J + 0.42, X = g.x + 40, K = [[0.3, 'aaA', 0.28, 'out'], [J - 0.08, 'aaA2', 0.24], [J, 'aaB', 0.1, 'in'], [T - 0.08, 'aaB', 0], [T, 'aaC', 0.08, 'in']], P = [[0, u.x, 0], [0.4, u.x + 24, 0, 'out'], [J, u.x + 27, 0, 'lin'], [T, X, y, 'in']];
    sfkSet(F, a, K, [sfkB(a, T, g, { wt: 10, str: 1.15, big: true, ebA: true })], { P, fl: [[0, 1]], run: [J, T], home: { at: 0.62, dur: 1.25, back: true, ease: 'lin' }, past: [-22, 0, 0.3],
      // up its bow, over, and into the seat
      carry: (h, s, k) => { const b = a.blows[0]; if (h !== b.tgt || k < 0 || !a.ebGot) return null; const v = View.of(u); if (!v) return null; const W = sfkWhere(v, a, s, k), z = clamp(k / 0.56, 0, 1), q = smooth(z); return { dx: (W.x - 3 - h.x) * q, dy: (u.y + W.gy + 0.4 - h.y) * q, up: 19 * q + 66 * 4 * z * (1 - z) * (z < 1 ? 1 : 0), roll: z < 1 ? -360 * q : 0, piv: 24 }; } });
  }
  function oarsPlan(F, a) {
    const u = a.actor, g = who(F, a), bt = jgBeat(F, a, EBT_BT.ebtOars), y = sfkGy(a, g, 1), R = row(F, u), g2 = R.length > 1 && F.rng() < 0.4 ? R.filter(h => h !== g && Math.abs(h.x - g.x) < 60)[0] || g : g, t = 0.86, T1 = t + 0.42 + bt[0], T2 = T1 + bt[1], T3 = T2 + 0.62, X = g.x + 46, far = F.rng() < 0.5, A = far ? 'f' : 'n', B = far ? 'n' : 'f';
    const K = [[0.18, 'wkA', 0.16], [t, 'go', 0.1], [t + 0.24, 'oaA', 0.22, 'out'], [T1 - 0.1, 'oa' + A + 'W', 0.14, 'out'], [T1, 'oa' + A, 0.07, 'in'], [T1 + 0.1, 'oa' + A + '2', 0.1], [T2 - 0.1, 'oa' + B + 'W', Math.min(0.2, bt[1] - 0.24), 'out'], [T2, 'oa' + B, 0.07, 'in'], [T2 + 0.12, 'oa' + B + '2', 0.1], [T3 - 0.1, 'oaD', 0.3, 'out'], [T3, 'oaE', 0.08, 'in']], P = [[0, u.x, 0], [0.18, u.x, 0], [t, X, y, 'walk'], [T1 - 0.1, X + 2, y, 'lin'], [T1, X - 24, y, 'in'], [T1 + 0.1, X - 20, y, 'out'], [T2 - 0.1, g2.x + 46, sfkGy(a, g2, 1)], [T2, g2.x + 23, sfkGy(a, g2, 1), 'in'], [T2 + 0.12, g2.x + 26, sfkGy(a, g2, 1), 'out'], [T3 - 0.12, g.x + 48, y], [T3, g.x + 42, y, 'in']];
    sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 7, str: 0.62, ebS: far ? 1 : -1 }), sfkB(a, T2, g2, { wt: 7, str: 0.62, ebS: far ? -1 : 1 }), sfkB(a, T3, g, { wt: 11, str: 0.95, big: true, ebS: 0 })], { P, fl: [[0, 1]], mr: [0.18, t], home: { at: 0.6, dur: 1.0, steps: 6, back: true } });
  }
  function ramPlan(F, a) {
    const u = a.actor, g = who(F, a), w = jgBeat(F, a, EBT_BT.ebtRam), y = sfkGy(a, g, 2), J = 1.0 + w, T = J + 0.36, n = Math.max(2, Math.round((J - 0.46) / 0.27)), K = [[0.42, 'rmA', 0.3]], P = [[0, u.x, 0], [0.44, u.x + 62, y * 0.4, 'walk'], [J - 0.02, u.x + 66, y * 0.5, 'lin'], [T, g.x + 45, y, 'in']], paw = [];
    for (let i = 0; i < n; i++) { const z = 0.46 + (J - 0.5) * (i + 0.2) / n; K.push([z + 0.12, 'rmP', 0.1, 'out'], [z + 0.22, 'rmP2', 0.08, 'in']); paw.push(z + 0.18); }
    K.push([J, 'rmB', 0.08, 'in'], [T - 0.05, 'rmB2', 0.3], [T, 'rmC', 0.06, 'in']); sfkSet(F, a, K.sort((p, q) => p[0] - q[0]), [sfkB(a, T, g, { wt: 14, str: 1.55, big: true, ebR: true })], { P, fl: [[0, 1]], paw, run: [J, T], mr: [0, 0.44], home: { at: 0.95, dur: 1.1, steps: 6, back: true } });
  }
  // what falls out, and on whom: [what, T]
  function brollyPlan(F, a) {
    const u = a.actor, R = foeWild(row(F, u), 3, F.rng), bt = jgBeat(F, a, EBT_BT.ebtBrolly), T1 = 1.95 + bt[0], T2 = T1 + bt[1], T3 = T2 + bt[2] + 0.1, T = [T1, T2, T3], up = 104, P = [[0, u.x, 0, 'lin', 0], [0.72, u.x, 0, 'lin', 0], [1.2, u.x - 30, sfkGy(a, R[0], 3) * 0.3, 'in', up * 0.7]], K = [[0.3, 'umA', 0.26], [0.6, 'umA2', 0.16], [0.7, 'umB', 0.09, 'in'], [1.1, 'umF', 0.3]];
    R.forEach((h, i) => { const y = sfkGy(a, h, 3), f = i < 2 ? 0.36 : 0.2; P.push([T[i] - f - 0.12, h.x + 6, y, i ? 'out' : 'lin', up + (i % 2 ? 8 : 0)]); if (i < 2) { K.push([T[i] - f - 0.08, 'umW', 0.14], [T[i] - f, 'umT', 0.08, 'in'], [T[i] - f + 0.24, 'umF', 0.2]); P.push([T[i] - f + 0.04, h.x + 6, y, 'lin', up + (i % 2 ? 8 : 0) + 3]); } });
    const g = R[2], y = sfkGy(a, g, 3); K.push([T3 - 0.42, 'umX', 0.08, 'in'], [T3 - 0.2, 'umX2', 0.16], [T3 - 0.02, 'umD', 0.14, 'in'], [T3, 'umE', 0.03]); P.push([T3 - 0.2, g.x + 6, y, 'lin', up + 6], [T3, g.x + 8, y, 'in', 13], [T3 + 0.08, g.x + 16, y, 'out', 22], [T3 + 0.26, g.x + 40, y, 'in', 0]);
    P.sort((p, q) => p[0] - q[0]); sfkSet(F, a, K.sort((p, q) => p[0] - q[0]), [sfkB(a, T1, R[0], { wt: 6, str: 0.45, ranged: true, ebT: 'tin' }), sfkB(a, T2, R[1], { wt: 5, str: 0.32, ranged: true, ebT: 'cush' }), sfkB(a, T3, g, { wt: 13, str: 1.35, big: true, ebT: 'boat' })], { P, fl: [[0, 1]], past: true, fly: [0.72, T3], open: 0.7, pop: T3 - 0.48, falls: [{ k: 'tin', T: T1, h: R[0], f: 0.36 }, { k: 'cush', T: T2, h: R[1], f: 0.36 }], home: { at: 1.05, dur: 1.15, steps: 6, back: true } });
  }
  const one = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }];
  Object.assign(MOVES, {
    ebtAll: { name: 'All Aboard', who: 'emptyboat', ranged: true, delay: 1.05, prep: allPlan, lead: [], blows: one, tail: [[0.16, 'aaC2', 0.14, 'out'], [0.36, 'aaD', 0.14, 'in'], [0.6, 'aaT', 0.2], [1.72, 'aaH', 0.12], [2.05, 'idle', 0.28]], end: 2.15 },
    ebtOars: { name: 'Oars', who: 'emptyboat', plan: () => {}, ranged: true, delay: 1.0, prep: oarsPlan, lead: [], blows: one, tail: [[0.24, 'oaE', 0], [0.5, 'go', 0.22], [1.7, 'idle', 0.3]], end: 1.75 },
    ebtRam: { name: 'Ram', who: 'emptyboat', ranged: true, delay: 1.15, prep: ramPlan, lead: [], blows: one, tail: [[0.16, 'rmC2', 0.12, 'out'], [0.36, 'rmD', 0.14, 'in'], [0.5, 'saA', 0.1], [0.62, 'saB', 0.1], [0.74, 'saA', 0.1], [0.9, 'go', 0.12], [2.1, 'idle', 0.3]], end: 2.2 },
    ebtBrolly: { name: 'Umbrella', who: 'emptyboat', ranged: true, delay: 1.2, prep: brollyPlan, lead: [], blows: one, spread: 'row', mix: true, wild: true, tail: [[0.12, 'umE', 0], [0.3, 'umE2', 0.1], [0.56, 'saA', 0.12], [0.68, 'saB', 0.1], [0.8, 'saA', 0.1], [0.92, 'saB', 0.1], [1.04, 'go', 0.12], [2.2, 'idle', 0.3]], end: 2.45 },
  });
  KITS.emptyboat = { name: 'Empty Boat', art: 'emptyboat', hp: 1300, stats: { str: 63, mag: 36, def: 24, res: 18, spd: 29, eva: 3 }, stagger: 34, weak: ['earth'], resist: ['water'], pickY: 40, moves: ['ebtAll', 'ebtOars', 'ebtRam', 'ebtBrolly'],
    ai: (F, u) => { const two = F.living('hero').length > 1; return sfkPick(F, u, [['ebtAll', on(u) || !two ? 0 : 1.5], ['ebtOars', 1], ['ebtRam', 1], ['ebtBrolly', F.living('hero').length > 1 ? 1 : 0.5]]); } };
  const fr0 = fightResolve; fightResolve = function (F, a, b) { const u = a.actor, r = fr0.apply(this, arguments); if (is(u) && b.def.ebA && !a.ebDone) { a.ebDone = true; const h = b.tgt || a.target; if (b.grade !== 'clean' && !h.down && !u.down && F.living('hero').length > 1) { a.ebGot = h; fightEmit(F, 'ebtIn', { unit: h, by: u }); } } return r; };
  const fh0 = fightHurt; fightHurt = function (F, u, dmg, ...k) { const w = F.act && F.act.actor, dbl = is(u) && w && w.side === 'hero' && w.ebB === u && dmg > 0; if (dbl) { dmg = Math.round(dmg * 2); if (F.act.ebX !== F.act) { F.act.ebX = F.act; fightEmit(F, 'ebtDouble', { unit: u, by: w }); } } const r = fh0.call(this, F, u, dmg, ...k); if (is(u) && u.down && u.ebWho) off(F, u, u.ebWho, true); return r; };
  const ea0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor; if (is(u) && !u.down) { const h = a.ebGot; if (h && !h.down && F.units.includes(h)) { if (u.ebWho && u.ebWho !== h) off(F, u, u.ebWho); u.ebHome = { x: h.x, y: h.y }; u.ebWho = h; h.ebB = u; u.ebN = 1; Object.assign(h, seat(u)); } else if (u.ebWho && a.id !== 'ebtAll' && --u.ebN < 0) off(F, u, u.ebWho); } tidy(F); return ea0.apply(this, arguments);
  };
  const fs0 = fightStart; fightStart = function (F, u, id, t) { tidy(F); return fs0.apply(this, arguments); };
  sfkFights('emptyboat', 'The Empty Boat', { low: 0.5, x: 470 }); SFK_STAT.push((F, u, add) => { if (u.side === 'hero' && u.ebB) add('ebtIn', 1); if (is(u) && u.ebWho) add('ebtFull', 1); });
  SFK_AUTO.push((F, u, id, m, t) => (is(t) && u.ebB === t ? 16 : 0));
  sfkGloss([{ id: 'ebtIn', name: 'On Board', icon: 'ebtIn', short: "You're in the boat. Everything you do to it counts double.", full: "The Empty Boat has picked you up. You can still act, and your hits on the boat do double damage. It puts you back after its next turn." }, { id: 'ebtFull', name: 'Passenger', icon: 'ebtIn', short: 'Someone is in it. Their hits on it do double.', full: "One of your fighters is in the boat. Their hits on it do double damage until it puts them back." }]);
};
if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
