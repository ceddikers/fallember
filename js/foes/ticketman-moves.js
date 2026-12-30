'use strict';
// THE TICKET MAN (area 4 act 3, plan 75): his moves, his rule, his mind (data and engine only). Drawn in ticketman.js, effects in ticketman-fx.js. Names start with tkm.
//
// The pier has had no ferry for forty years. He hasn't been told, or he has. Tickets, please.
//
// HIS RULE: TICKETS, PLEASE. He goes to somebody with no ticket and sends them to the back of the queue. Block that clean and he punches one for you: h.tkOk, for the rest of the
// fight, and what he does to you after that is half of what it was. When everybody has one he's got nothing left to do but salute.
//
//   tkmPlease  Tickets, Please  marches up, holds out his hand, waits, and CLACK, once, right in front of your face
//   tkmValid   Not Valid        four, head to knees: clack clack clack, clack
//   tkmGap     Mind the Gap     stamps on one end of a plank. You're on the other
//   tkmRoll    Roll of Tickets  a mile of paper round somebody, and then he winds it in
//   tkmSalute  Everything's in Order   (everyone has a ticket)
const TKM_LATE = 0.6, TKM_WEAK = 0.22, tkmIs = u => !!u && u.kind === 'ticketman', tkmAll = F => { const L = F.living('hero').filter(h => !h.off); return L.length > 0 && L.every(h => h.tkOk); }, tkmK = (F, u, g) => (tkmAll(F) ? TKM_WEAK : g && g.tkOk ? 0.5 : 1);
const TKM_BT = { tkmPlease: [1, 2, 3, 2], tkmValid: [[0.1, 0.42, 0.42, 0.92], [0.5, 0.42, 0.42, 0.66], [0.1, 0.42, 0.72, 0.42]], tkmGap: [0.1, 0.5, 0.95], tkmRoll: [[0.1, 0.72], [0.4, 1.1], [0.2, 0.56]] };
const tkmWho = F => { const L = F.living('hero').filter(h => !h.off), n = L.filter(h => !h.tkOk); return (n.length ? n : L)[Math.floor(F.rng() * (n.length || L.length))]; };
// marching: whole steps, all the same length
function tkmMarch(P, K, t0, x0, g0, x1, g1) { const n = Math.max(1, Math.round(Math.abs(x1 - x0) / 27)), d = 0.15; K.push([t0 + 0.05, 'mr', 0.05]); for (let i = 1; i <= n; i++) { const k = i / n; P.push([t0 + i * d, lerp(x0, x1, k), lerp(g0, g1, k), 'walk']); } K.push([t0 + n * d - 0.02, 'mr', 0], [t0 + n * d + 0.06, 'at', 0.07, 'in']); return t0 + n * d; }
// taps: how often his foot goes while he waits for you to find it
function tkmPleasePlan(F, a) {
  const u = a.actor, w = tkmWho(F) || sfkOne(a), n = jgBeat(F, a, TKM_BT.tkmPlease), y = sfkGy(a, w, 1), X = w.x + 43, P = [[0, u.x, 0], [0.24, u.x, 0]], K = [[0.1, 'at', 0.08, 'in'], [0.24, 'at', 0]], t = tkmMarch(P, K, 0.24, u.x, 0, X, y); K.push([t + 0.3, 'plA', 0.16]); let z = t + 0.4; const taps = []; for (let i = 0; i < n; i++) { K.push([z + 0.1, 'plT', 0.08], [z + 0.18, 'plA', 0.06, 'in']); taps.push(z + 0.18); z += 0.27; }
  const T = z + 0.42; K.push([z + 0.24, 'plB', 0.18, 'out'], [T - 0.06, 'plB', 0], [T, 'plC', 0.06, 'in']); P.push([T - 0.06, X + 2, y], [T, X - 3, y, 'in']);
  a.target = w; sfkSet(F, a, K, [sfkB(a, T, w, { wt: 10, str: 1.25 * tkmK(F, u, w), big: true, tkP: true })], { P, fl: [[0, 1]], taps, mr: [0.24, t], home: { at: 0.8, dur: 0.95, steps: 7, back: false } });
}
function tkmValidPlan(F, a) {
  const u = a.actor, g = sfkOne(a), bt = jgBeat(F, a, TKM_BT.tkmValid), f = tkmK(F, u, g), y = sfkGy(a, g, 1), X = g.x + 39, P = [[0, u.x, 0], [0.24, u.x, 0]], K = [[0.1, 'at', 0.08, 'in'], [0.24, 'at', 0]], t = tkmMarch(P, K, 0.24, u.x, 0, X + 4, y); const L = []; let T = t + 0.36 + bt[0]; K.push([T - 0.12, 'nvA', 0.2]); for (let i = 0; i < 4; i++) { if (i) { const b = bt[i]; K.push([T + 0.1, 'nv' + (i - 1) + 'r', 0.06], [T + b - 0.1, i === 3 ? 'nvW' : 'nv' + i + 'w', Math.min(0.26, b - 0.24), 'out']); T += b; } K.push([T, 'nv' + i, 0.06, 'in']); P.push([T - 0.05, X + 2 - i, y], [T, X - 3 - 2 * i, y, 'in']); L.push(sfkB(a, T, g, { wt: i === 3 ? 10 : 6, str: (i === 3 ? 0.62 : 0.3) * f, big: i === 3, tkV: i })); }
  sfkSet(F, a, K, L, { P, fl: [[0, 1]], mr: [0.24, t], home: { at: 0.7, dur: 0.95, steps: 7 } });
}
// L: how long the plank is. Its middle is what it turns on
function tkmGapPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, TKM_BT.tkmGap), y = sfkGy(a, g, 0), X = g.x + 104, P = [[0, u.x, 0], [0.24, u.x, 0]], K = [[0.1, 'at', 0.08, 'in'], [0.24, 'at', 0]], t = tkmMarch(P, K, 0.24, u.x, 0, X, y), T = t + 0.92 + w; K.push([t + 0.28, 'gpA', 0.2], [t + 0.5, 'gpA', 0], [t + 0.7, 'gpB', 0.18, 'out'], [T - 0.16, 'gpB', 0], [T - 0.07, 'gpC', 0.07, 'in']);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 12, str: 1.35 * tkmK(F, u, g), big: true, ranged: true, tkG: true })], { P, fl: [[0, 1]], mr: [0.24, t], plank: { x0: X - 6, x1: g.x - 10, gy: y, st: T - 0.07, T }, carry: (h, s, w2) => (h === g && w2 >= 0 && w2 < 0.62 && a.blows[0].grade && a.blows[0].grade !== 'clean' && a.blows[0].key !== 'dodge' ? { dx: -14 * Math.sin(Math.min(1, w2 / 0.62) * Math.PI * 0.5) * (1 - w2 / 0.62), up: 46 * 4 * (w2 / 0.62) * (1 - w2 / 0.62), roll: 0 } : null), home: { at: 0.9, dur: 0.75, steps: 5 } });
}
function tkmRollPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, b] = jgBeat(F, a, TKM_BT.tkmRoll), f = tkmK(F, u, g), y = sfkGy(a, g, 1), T1 = 1.12 + w, T2 = T1 + b, X = Math.min(u.x - 20, g.x + 168), K = [[0.1, 'at', 0.08, 'in'], [0.36, 'rlA', 0.18], [0.6, 'rlA2', 0.16], [T1 - 0.34, 'rlA2', 0], [T1 - 0.26, 'rlB', 0.08, 'in'], [T1, 'rlB', 0], [T1 + 0.16, 'rlC', 0.12], [T2 - 0.12, 'rlD', Math.min(0.4, b - 0.3)], [T2, 'rlE', 0.08, 'in']];
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 5, str: 0.35 * f, ranged: true, tkR: 0 }), sfkB(a, T2, g, { wt: 11, str: 0.95 * f, big: true, ranged: true, tkR: 1 })], { P: [[0, u.x, 0], [0.34, u.x, 0], [T1 - 0.3, X, y, 'step'], [T2 - 0.3, X, y], [T2, X - 34, y, 'in']], fl: [[0, 1]], tape: { t0: T1 - 0.27, T1, T2 }, carry: (h, s, w) => { if (h !== g || (a.blows[0].key === 'dodge' && a.blows[0].grade !== 'miss')) return null; const k = smooth(clamp((s - T2 + 0.2) / 0.2, 0, 1)) * (1 - smooth(clamp((s - T2 - 0.5) / 0.4, 0, 1))); return k > 0.01 ? { dx: 80 * k, up: 9 * Math.sin(clamp((s - T2 + 0.2) / 0.2, 0, 1) * Math.PI) } : null; }, home: { at: 0.8, dur: 0.8, steps: 5 } });
}
const tkmOne = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }];
Object.assign(MOVES, {
  tkmPlease: { name: 'Tickets, Please', who: 'ticketman', delay: 1.1, ranged: true, prep: tkmPleasePlan, lead: [], blows: tkmOne, tail: [[0.1, 'plC', 0], [0.4, 'plD', 0.16], [0.76, 'plD', 0], [0.84, 'mr', 0.06], [1.72, 'mr', 0], [1.8, 'at', 0.07, 'in'], [2.02, 'idle', 0.16]], end: 2.0 },
  tkmValid: { name: 'Not Valid', who: 'ticketman', delay: 1.0, ranged: true, prep: tkmValidPlan, lead: [], blows: tkmOne, tail: [[0.2, 'nv3', 0], [0.5, 'at', 0.2], [0.72, 'mr', 0.08], [1.64, 'mr', 0], [1.72, 'at', 0.07, 'in'], [1.94, 'idle', 0.16]], end: 1.94 },
  tkmGap: { name: 'Mind the Gap', who: 'ticketman', delay: 1.1, ranged: true, prep: tkmGapPlan, lead: [], blows: tkmOne, tail: [[0.3, 'gpC', 0], [0.52, 'gpD', 0.16], [0.84, 'gpD', 0], [0.92, 'mr', 0.07], [1.64, 'mr', 0], [1.72, 'at', 0.07, 'in'], [1.94, 'idle', 0.16]], end: 1.94 },
  tkmRoll: { name: 'Roll of Tickets', who: 'ticketman', delay: 1.1, ranged: true, prep: tkmRollPlan, lead: [], blows: tkmOne, tail: [[0.3, 'rlE', 0], [0.56, 'rlF', 0.18], [0.8, 'rlF', 0], [0.88, 'mr', 0.07], [1.6, 'mr', 0], [1.68, 'at', 0.07, 'in'], [1.9, 'idle', 0.16]], end: 1.9 },
  tkmSalute: { name: 'All in Order', who: 'ticketman', ranged: true, bare: true, delay: 0.5, blows: [], prep: (F, a) => { const K = [[0.12, 'at', 0.08, 'in'], [0.36, 'saA', 0.16], [0.46, 'saB', 0.07, 'in'], [1.5, 'saB', 0], [1.6, 'at', 0.08, 'in'], [1.86, 'idle', 0.2]]; a.sf = { P: [[0, a.actor.x, 0]], K, fl: [[0, 1]] }; jgLead(a, K); }, lead: [], tail: [], end: 1.9 },
});
KITS.ticketman = { name: 'Ticket Man', art: 'ticketman', hp: 1220, stats: { str: 62, mag: 38, def: 24, res: 20, spd: 32, eva: 0 }, stagger: 36, weak: ['water'], resist: ['wind'], pickY: 48, moves: ['tkmPlease', 'tkmValid', 'tkmGap', 'tkmRoll', 'tkmSalute'],
  ai: (F, u) => { if (tkmAll(F)) return sfkSay(u, u.mem.sal && F.rng() < 0.4 ? sfkPick(F, u, [['tkmValid', 1], ['tkmRoll', 1]]) : (u.mem.sal = true, 'tkmSalute')); if (!u.mem.n || sfkAgo(u, 'tkmPlease') > 2) return sfkSay(u, 'tkmPlease'); return sfkPick(F, u, [['tkmPlease', 0.7], ['tkmValid', 1], ['tkmGap', 1], ['tkmRoll', 1]]); } };
{
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, on = tkmIs(u) && b.def && b.def.tkP && b.grade && !b.tkSeen, h = b.tgt || a.target; if (on) { b.tkSeen = true; if (b.grade === 'clean' && b.key !== 'dodge') { if (!h.tkOk) { h.tkOk = true; b.tkGot = true; } } }
    const r = fr0.apply(this, arguments); if (!on) return r; if (b.tkGot) { fightEmit(F, 'tkmPunched', { unit: h, by: u, all: tkmAll(F) }); a.move = Object.assign({}, a.move, { tail: [[0.12, 'plC', 0], [0.34, 'at', 0.14], [0.44, 'saA', 0.1], [0.52, 'saB', 0.06, 'in'], [0.78, 'saB', 0], [0.84, 'mr', 0.06], [1.72, 'mr', 0], [1.8, 'at', 0.07, 'in'], [2.02, 'idle', 0.16]] }); }
    else if (!h.down && b.key !== 'dodge' && !h.tkOk) { fightPush(F, h, TKM_LATE); fightEmit(F, 'tkmBack', { unit: h, by: u }); } return r;
  };
  sfkFights('ticketman', 'The Ticket Man', { low: 0.5, x: 470 }); SFK_STAT.push((F, u, add) => { if (!tkmIs(u)) return; const L = F.living('hero').filter(h => !h.off), n = L.filter(h => !h.tkOk).length; if (n) add('tkmNo', n); else add('tkmDone', 0); });
  sfkGloss([{ id: 'tkmNo', name: 'No Ticket', icon: 'tkmNo', short: "How many fighters have no ticket. Block Tickets, Please CLEAN to get one.", full: "Tickets, Please hits a fighter with no ticket and makes their next turn come later. If it is blocked CLEAN, he punches a ticket for that fighter: he cannot send them back again, and his hits do half damage to them. When every fighter has one, he hits very weakly." }, { id: 'tkmDone', name: 'All in Order', icon: 'tkmDone', short: 'Everyone has a ticket. He mostly salutes, and his hits are very weak.', full: 'Everyone has a ticket. He mostly salutes, and his hits are very weak.' }]);
}
