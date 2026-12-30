'use strict';
// THE MINUTES (area 5 acts 2 and 3's common enemies, docs/plan/82 section 4, 2026-12-25), and the first of them, LONG AND SHORT: its moves, its rule, its mind (data and engine only).
// Drawn in longshort.js (with everything the four of them share: names start with mnt), effects in longshort-fx.js. Its own names start with lsh.
//
// They're tall and thin and white as a plate, with black joints and a clock face with nothing on it. They took the hands off, and they fight with them. They never hurry. When one breaks it stops, and then it falls to bits.
//
// ---------------------------------------------------------------- what they share: they don't walk, they tick. n steps from x0 to x1 (and from lane y0 to y1), one every dt seconds, still in between. It gives back when it's there
function mntGo(P, t, x0, y0, x1, y1, n, dt = 0.17) { P.push([t, x0, y0]); for (let i = 1; i <= n; i++) { const k = i / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k), a = t + i * dt; P.push([a - dt * 0.42, x, y, 'out']); if (i < n) P.push([a, x, y]); } return t + (n - 0.42) * dt; }
const mntN = (x0, x1, S = 52) => clamp(Math.round(Math.abs(x1 - x0) / S), 1, 5);
// and home the same way, looking at you. It gives back when it's there
const mntBack = (P, T, x, y, u, dt = 0.14) => mntGo(P, T, x, y, u.x, 0, mntN(x, u.x, 56), dt);
const mntEnd = (a, L, end) => { a.move = Object.assign({}, a.move, { tail: L, end }); };
// ---------------------------------------------------------------- LONG AND SHORT
// Two swords, a long one and a short one, off the same clock. ITS RULE: YOU.
//  - It points at one of you (h.lshBy), and only ever fights that one. It hits them half again as hard as it would (that's in the numbers below).
//  - Hits from the one it picked land properly. From anybody else they do a third.
//  - Swap that one out, or let them go down, and nobody's picked: everybody's hits land properly until its next turn, when it has to choose again (Salute).
//
//   lshSalute  Salute           the long one, pointed at you, and then it's in you (1)
//   lshTwo     Long and Short   the long one's there to be blocked. The short one comes under it (2)
//   lshPast    Past You         through you, and stop. Then the short one, backwards, without looking (1 from behind)
//   lshFive    Five Past        five on the same one (5)
const lshIs = u => !!u && u.kind === 'longshort', lshYou = (F, u) => F.living('hero').find(h => h.lshBy === u.id) || null, LSH_OTHER = 1 / 3;
const LSH_AT = { pin: 94, lng: 74, sht: 60, five: 62 }, LSH_BT = { lshSalute: [[0], [0.45], [0.2]], lshTwo: [[0, 0.46], [0.1, 0.84], [0.24, 0.6]], lshPast: [[0.42], [0.92], [0.64]], lshFive: [[0.45, 0.45, 0.45, 0.75], [0.5, 0.45, 0.65, 0.45], [0.45, 0.7, 0.45, 0.5]] };
function lshPick(F, u, h) { for (const q of F.units.concat(F.bench || [])) if (q.lshBy === u.id) q.lshBy = null; if (!h) return; h.lshBy = u.id; fightEmit(F, 'lshPick', { unit: h, by: u }); }
const lshAny = F => { const H = F.living('hero').filter(h => h.lshBy == null), L = H.length ? H : F.living('hero'); return L[Math.floor(F.rng() * L.length)] || null; };
const lshHim = (F, a) => lshYou(F, a.actor) || sfkOne(a);
function lshSalutePlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w] = jgBeat(F, a, LSH_BT.lshSalute), gy = sfkGy(a, g, -3), P = [[0, u.x, 0]], K = [[0.16, 'saA', 0.12, 'out'], [0.5, 'saA', 0], [0.62, 'saB', 0.07, 'snap']], x1 = g.x + LSH_AT.pin + 40, t = mntGo(P, 0.72, u.x, 0, x1, gy, mntN(u.x, x1), 0.15), T = t + 0.4 + w;
  P.push([T - 0.12, x1 + 4, gy], [T, g.x + LSH_AT.pin, gy, 'in'], [T + 0.3, g.x + LSH_AT.pin, gy]); K.push([t - 0.1, 'saB', 0], [t + 0.12, 'pnA', 0.14], [T - 0.14, 'pnA', 0], [T - 0.06, 'pnA2', 0.07], [T, 'pnB', 0.055, 'in']); const e = mntBack(P, T + 0.34, g.x + LSH_AT.pin, gy, u);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 11, str: 1.15, big: true })], { P, T, fl: [[0, 1]], past: true, home: { at: 9, dur: 1 } }); mntEnd(a, [[0.18, 'pnB', 0], [0.34, 'on', 0.12, 'out'], [e - T, 'on', 0], [e - T + 0.24, 'idle', 0.18]], e - T + 0.28);
}
function lshTwoPlan(F, a) {
  const u = a.actor, g = lshHim(F, a), [w, gap] = jgBeat(F, a, LSH_BT.lshTwo), gy = sfkGy(a, g, -3), P = [[0, u.x, 0]], X = g.x + LSH_AT.lng, X2 = g.x + LSH_AT.sht, t = mntGo(P, 0.12, u.x, 0, X + 14, gy, mntN(u.x, X), 0.17), T = t + 0.34 + w, T2 = T + gap, K = [[0.1, 'on', 0.08], [t - 0.06, 'on', 0], [t + 0.14, 'loA', 0.18, 'out'], [T - 0.14, 'loA', 0], [T - 0.06, 'loA2', 0.07], [T, 'loB', 0.055, 'in'], [T + 0.12, 'loB', 0]];
  P.push([T - 0.09, X + 14, gy], [T, X, gy, 'in'], [T2 - 0.1, X + 2, gy], [T2, X2, gy, 'in'], [T2 + 0.3, X2, gy]); K.push([T2 - 0.14, 'shA', Math.max(0.12, gap - 0.3)], [T2 - 0.05, 'shA2', 0.07], [T2, 'shB', 0.05, 'in']); const e = mntBack(P, T2 + 0.32, X2, gy, u), o = e - T2;
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 9, str: 0.78, lshL: 1 }), sfkB(a, T2, g, { wt: 9, str: 0.98, big: true })], { P, T: [T, T2], fl: [[0, 1]], past: true, home: { at: 9, dur: 1 } }); mntEnd(a, [[0.16, 'shB', 0], [0.32, 'on', 0.12, 'out'], [o, 'on', 0], [o + 0.24, 'idle', 0.18]], o + 0.28);
}
function lshPastPlan(F, a) {
  const u = a.actor, g = lshHim(F, a), [w] = jgBeat(F, a, LSH_BT.lshPast), gy = sfkGy(a, g, -8), P = [[0, u.x, 0]], x1 = g.x + 92, X = g.x - 47, t = mntGo(P, 0.1, u.x, 0, x1, gy, mntN(u.x, x1), 0.16), th = t + 0.3, T = th + 0.12 + w, K = [[0.1, 'on', 0.08], [t - 0.04, 'on', 0], [t + 0.16, 'psA', 0.16], [th, 'psB', 0.1, 'snap'], [T - 0.2, 'psB', 0], [T - 0.07, 'psC', 0.13], [T, 'psD', 0.05, 'in']];
  P.push([th - 0.06, x1 + 4, gy], [th + 0.1, X, gy, 'snap'], [T + 0.34, X, gy]); const t2 = T + 0.36; P.push([t2 + 0.34, u.x, 0, 'out', 0, 34]); const o = t2 + 0.34 - T; sfkSet(F, a, K, [sfkB(a, T, g, { wt: 12, str: 1.55, big: true, lshP: 1 })], { P, T, th, fl: [[0, 1]], past: true, home: { at: 9, dur: 1 } }); mntEnd(a, [[0.22, 'psD', 0], [0.36, 'jmp', 0.1, 'out'], [o - 0.06, 'jmp', 0], [o + 0.04, 'lnd', 0.07, 'in'], [o + 0.36, 'idle', 0.24]], o + 0.4);
}
function lshFivePlan(F, a) {
  const u = a.actor, g = lshHim(F, a), G = jgBeat(F, a, LSH_BT.lshFive), gy = sfkGy(a, g, -3), P = [[0, u.x, 0]], X = g.x + LSH_AT.five, t = mntGo(P, 0.44, u.x, 0, X, gy, mntN(u.x, X), 0.17), T = [t + 0.42]; for (const q of G) T.push(T[T.length - 1] + q);
  const K = [[0.14, 'fvR', 0.1, 'out'], [0.4, 'fvR', 0], [0.5, 'on', 0.08], [t - 0.04, 'on', 0]], N = ['1', '2', '3', '4', '5']; T.forEach((q, i) => { const n = N[i], p = i ? q - T[i - 1] : 0.42; K.push([q - 0.1, 'f' + n + 'A', Math.min(0.2, p - 0.18)], [q - 0.05, 'f' + n + 'A', 0], [q, 'f' + n + 'B', 0.05, 'in'], [q + 0.07, 'f' + n + 'B', 0]); P.push([q - 0.07, X + (i === 4 ? 16 : 5), gy], [q, X, gy, 'in']); });
  const L = T[4]; P.push([L + 0.4, X, gy]); const e = mntBack(P, L + 0.42, X, gy, u), o = e - L; sfkSet(F, a, K, T.map((q, i) => sfkB(a, q, g, { wt: i === 4 ? 11 : 7, str: i === 4 ? 0.72 : 0.42, big: i === 4, lshF: i })), { P, T, fl: [[0, 1]], past: true, home: { at: 9, dur: 1 } }); mntEnd(a, [[0.24, 'f5B', 0], [0.42, 'on', 0.14, 'out'], [o, 'on', 0], [o + 0.24, 'idle', 0.18]], o + 0.28);
}
const lshM = (name, prep, o) => Object.assign({ name, who: 'longshort', ranged: true, delay: 1, camTall: 130, prep, lead: [], blows: RFE_B1, tail: [], end: 1.2, aimAt: (F, u) => (u ? lshYou(F, u) : null) }, o);
Object.assign(MOVES, { lshSalute: lshM('Salute', lshSalutePlan), lshTwo: lshM('Long and Short', lshTwoPlan), lshPast: lshM('Past You', lshPastPlan), lshFive: lshM('Five Past', lshFivePlan, { delay: 1.1 }) });
KITS.longshort = { name: 'Long and Short', art: 'longshort', hp: 1700, stats: { str: 74, mag: 36, def: 20, res: 20, spd: 33, eva: 0 }, stagger: 44, weak: ['storm'], resist: ['earth'], pickY: 78, moves: ['lshSalute', 'lshTwo', 'lshPast', 'lshFive'],
  ai: (F, u) => { if (!lshYou(F, u)) return sfkSay(u, 'lshSalute'); return sfkPick(F, u, [['lshTwo', 1.2], ['lshPast', 1], ['lshFive', 0.9]]); } };
{
  // whoever it's pointing at when it starts is the one (a salute with nobody picked picks)
  const fs0 = fightStart; fightStart = function (F, actor, id, target) { if (lshIs(actor) && MOVES[id] && MOVES[id].who === 'longshort') { let h = lshYou(F, actor); if (!h) { h = target && target.side === 'hero' && !target.down ? target : lshAny(F); lshPick(F, actor, h); } if (h) { const r = fs0.call(this, F, actor, id, h); return r; } } return fs0.apply(this, arguments); };
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const h of F.units.concat(F.bench || [])) h.lshBy = null; return F; };
  const sw0 = typeof fightSwap === 'function' ? fightSwap : null; if (sw0) fightSwap = function (F, out, inn) { const r = sw0.apply(this, arguments); if (r && out && out.lshBy != null) { const by = F.units.find(q => q.id === out.lshBy); out.lshBy = null; if (by && !by.down) fightEmit(F, 'lshLost', { unit: by }); } return r; };
}
{ const load = () => {
  sfkFights('longshort', 'Long and Short'); for (const e of ['', 'Act']) if (FIGHTS['longshort' + e]) FIGHTS['longshort' + e] = Object.assign({}, FIGHTS['longshort' + e], { field: 'raftmarket' });
  const by = (F, u) => { const h = lshYou(F, u), A = F.act; if (!h || !A || !A.actor || A.actor.side !== 'hero') return true; return A.actor === h || A.partner === h; };
  SFK_DMG.push((F, u) => (lshIs(u) && F.act && F.act.actor && F.act.actor.side === 'hero' && !by(F, u) ? LSH_OTHER : 1)); SFK_STAT.push((F, u, add) => { if (u.lshBy != null) add('lshYou'); if (lshIs(u)) add(lshYou(F, u) ? 'lshOne' : 'lshNone'); });
  SFK_AUTO.push((F, u, id, m, t) => { if (!lshIs(t)) return 0; const h = lshYou(F, t); return !h ? 10 : h === u ? 14 : F.living('enemy').length > 1 ? -34 : -8; });
  sfkGloss([
    { id: 'lshYou', name: 'It Picked You', icon: 'lshYou', short: 'Long and Short only fights this fighter, and only their hits do full damage to it.', full: 'Long and Short only attacks this fighter. Their hits do full damage to it. Hits from anyone else do a third.' },
    { id: 'lshOne', name: 'One at a Time', icon: 'lshOne', short: 'Picked one fighter. Others do a third of the damage.', full: "Long and Short picks one fighter and only fights that fighter. Their hits do full damage. Everyone else's do a third of the damage. If that fighter is swapped out, everyone does full damage until it picks again on its next turn." },
    { id: 'lshNone', name: 'Nobody Picked', icon: 'lshNone', short: "No fighter is picked. Everyone's hits do full damage until its next turn.", full: "Long and Short has not picked a fighter. Everyone's hits do full damage until its next turn, when it picks." },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
