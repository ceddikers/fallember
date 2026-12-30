'use strict';
// THE WAKE (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with wke.
//
// She walks past you with her hands in her pockets. She doesn't look round. The sea comes open behind her as it would for a ship a mile long, and then it shuts.
//
// HER RULE: SHE ISN'T THE HIT. The hit's when the water shuts, and that's some time after she's gone by: half a second, or nearly a whole one, or more. Block when she passes and it's too early.
// She never turns round, so she goes off one side of the picture and comes in from the other.
//
//   wkePast   Walks Past        by one of you, and it shuts                                          1
//   wkeSides  Both Sides        one wall of it comes down, and then the other one does               2
//   wkeStop   Stops Walking     she stops, and what's behind her doesn't                             3, wild
//   wkeShut   SHUT              under 60% health. From the sun, straight at you, and out past you. It shuts from the far end: 1, 2, 3, and then where you are     3, wild, and then everyone
const WKE_V = 152, WKE_LOW = 0.6, WKE_RUN = 0.38, WKE_OFF = 28, wkeIs = u => !!u && u.kind === 'wake';
const WKE_BT = {
  // how long after she's gone by
  wkePast: [0.55, 0.88, 1.3], wkeSides: [[0.6, 0.46], [0.6, 0.86], [0.95, 0.4], [0.85, 0.7]],
  // after she stops
  wkeStop: [[0.72, 1.12, 1.9], [0.72, 1.5, 1.86], [1.05, 1.42, 2.3], [0.9, 1.7, 2.2]],
  // after she's gone: one, two, three, and all of it
  wkeShut: [[0.6, 1.15, 1.95, 3.15], [0.6, 1.4, 1.85, 3.3], [0.85, 1.3, 2.1, 3.1]],
};
// when things happen in SHUT: it closes over her, she's far away, she's level with you, she's out of the picture
const WKE_FV = { gone: 0.62, w0: 1.0, w1: 3.95, out: 4.6, s0: 0.07, s1: 2.35 };
const wkeB = (a, T, h, def) => sfkB(a, T, h, Object.assign({ wt: 10, str: 0.7, big: true, ranged: true }, def));
const wkeSf = o => Object.assign({ fl: [[0, 1]], past: true, home: { at: 60, dur: 0.1 } }, o);
// what comes after the last hit is hung on the last hit
function wkeAfter(a) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]] }); }
// her way along the row on line y. at(x): when she's there. She doesn't slow down for anybody
function wkeWay(a, y) { const u = a.actor, x0 = u.x - WKE_OFF, at = x => WKE_RUN + 0.1 + (x0 - x) / WKE_V; return { at, x: s => x0 - (s - WKE_RUN - 0.1) * WKE_V, P: [[0.1, u.x, 0], [WKE_RUN + 0.1, x0, 0, 'in'], [at(x0 - 110), x0 - 110, y, 'lin']] }; }
// it shuts over her as well, and she comes in again from the other side. z: when
const wkeBack = (a, W, z, y) => { const u = a.actor; return [[z, W.x(z), y, 'lin'], [z + 0.01, 694, 0, 'lin'], [z + 0.12, 694, 0], [z + 1.12, u.x + 22, 0, 'lin'], [z + 1.42, u.x, 0, 'out']]; };
const wkeK = (z, m = 'w') => [[0.42, m, 0.34], [z + 1.08, m, 0], [z + 1.5, 'idle', 0.42]];

// WALKS PAST. a.sf: k, g the one, y the line it opens along, by when she passes them, T when it shuts, hid when it's shut over her
function wkePastPlan(F, a) {
  const g = sfkOne(a), y = sfkGy(a, g, -9), W = wkeWay(a, y), by = W.at(g.x), T = by + jgBeat(F, a, WKE_BT.wkePast), z = T + 0.2;
  sfkSet(F, a, wkeK(z), [wkeB(a, T, g, { str: 1.5, wt: 16, wkeW: 2 })], wkeSf({ k: 'past', yc: g.y, by, T: [T], hid: [z - 0.02, z + 0.1], z, P: W.P.concat(wkeBack(a, W, z, y)) }));
}
// BOTH SIDES. Between two of you. The far wall's for whoever's nearer to that one. side: 0 the far one, 1 the near one
function wkeSidesPlan(F, a) {
  const R = jgWho(F, a, 2), [w, gap] = jgBeat(F, a, WKE_BT.wkeSides), A = R[0], B = R[1], yc = (A.y + B.y) / 2, hw = Math.abs(A.y - B.y) / 2, y = yc - a.actor.y - 7, W = wkeWay(a, y), by = W.at(Math.min(A.x, B.x)), T = [by + w, by + w + gap], z = T[1] + 0.2, s0 = A.y < B.y ? 0 : A.y > B.y ? 1 : 0;
  sfkSet(F, a, wkeK(z), [A, B].map((h, i) => wkeB(a, T[i], h, { str: 0.92, wt: 13, wkeW: i ? 1 - s0 : s0 })), wkeSf({ k: 'side', yc, hw, by, T, s0, hid: [z - 0.02, z + 0.1], z, P: W.P.concat(wkeBack(a, W, z, y)) }));
}
// STOPS WALKING. A boat that stops gets its own waves in the back. Then all that water runs back out, and she stands on it and goes back with it
function wkeStopPlan(F, a) {
  const W0 = jgWho(F, a, 3), G = jgBeat(F, a, WKE_BT.wkeStop), R = sfkRow(F), y = clamp(R.cy - a.actor.y, -18, 30), W = wkeWay(a, y), xs = Math.max(R.x1 + 118, 384), ts = W.at(xs), T = G.map(g => ts + g), z = T[2], u = a.actor;
  sfkSet(F, a, [[0.42, 'w', 0.34], [ts - 0.05, 'w', 0], [ts + 0.22, 'st', 0.27], [z + 1.5, 'st', 0], [z + 2.0, 'idle', 0.5]], W0.map((h, i) => wkeB(a, T[i], h, { str: 0.66, wt: 11, wkeV: i })), wkeSf({ k: 'stop', T, ts, xs, yc: u.y + y, z: z + 0.5, P: W.P.slice(0, 2).concat([[ts - 0.2, xs + 14, y, 'lin'], [ts + 0.06, xs, y, 'out'], [z + 0.55, xs, y], [z + 1.7, u.x, 0]]) }));
}
// SHUT. a.sf: gone, w0, w1, out (WKE_FV), T the four times it shuts
function wkeShutPlan(F, a) {
  const q = WKE_FV, u = a.actor, W0 = jgWho(F, a, 3), H = F.living('hero'), G = jgBeat(F, a, WKE_BT.wkeShut), T = G.map(g => q.out + g), Z = T[3], B = W0.map((h, i) => wkeB(a, T[i], h, { str: 0.5, wt: 9, wkeS: i }));
  for (const h of H) B.push(wkeB(a, Z, h, { crash: true, str: 1.05, wt: 20, wkeS: 3 }));
  sfkSet(F, a, [[0.3, 'st', 0.3], [Z + 1.4, 'w', 0.1], [Z + 2.3, 'w', 0], [Z + 2.72, 'idle', 0.4]], B, wkeSf(Object.assign({ k: 'shut', T, yc: u.y, hid: [q.gone, Z + 1.42], P: [[Z + 1.4, u.x, 0], [Z + 1.41, 694, 0, 'lin'], [Z + 2.36, u.x + 20, 0, 'lin'], [Z + 2.66, u.x, 0, 'out']],
    carry: (h, s) => { const e = s - Z; if (e < 0 || e > 1.25) return null; const k = Math.sin(Math.PI * Math.min(1, Math.pow(e / 1.2, 0.72))), i = h.x + h.y; return { dx: -10 * k * Math.sin(e * 3 + i), up: 34 * k, roll: (i % 2 ? -1 : 1) * 16 * Math.sin(Math.PI * Math.min(1, e / 1.2)) * Math.cos(e * 2.4), piv: 22 }; } }, q)));
}
const wkeM = (name, plan, o) => Object.assign({ name, who: 'wake', ranged: true, delay: 0.9, camTall: 150, prep: (F, a) => { plan(F, a); wkeAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.7, carryAll: true }, o), WKE_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  wkePast: wkeM('Walks Past', wkePastPlan), wkeSides: wkeM('Both Sides', wkeSidesPlan, WKE_ROW), wkeStop: wkeM('Stops Walking', wkeStopPlan, Object.assign({ end: 2.1 }, WKE_ROW)),
  wkeShut: wkeM('SHUT', wkeShutPlan, Object.assign({ delay: 1.2, end: 2.8, camTall: 176 }, WKE_ROW)),
});
KITS.wake = { name: 'The Wake', art: 'wake', hp: 1500, stats: { str: 62, mag: 40, def: 20, res: 22, spd: 36, eva: 0 }, stagger: 46, weak: ['frost'], resist: ['water'], pickY: 52, pulNo: true, trNo: true, hvNo: true, moves: ['wkePast', 'wkeSides', 'wkeStop', 'wkeShut'],
  ai: (F, u) => { const m = u.mem; if (u.hp <= u.hpMax * WKE_LOW && !m.wkeS) { m.wkeS = 1; return sfkSay(u, 'wkeShut'); } if (!m.n) return sfkSay(u, 'wkePast'); return sfkPick(F, u, [['wkePast', 1], ['wkeSides', 1.1], ['wkeStop', 1.1], ['wkeShut', m.wkeS && sfkAgo(u, 'wkeShut') > 4 ? 1 : 0]]); } };
{ const load = () => {
  RFE_KINDS.add('wake'); sfkFights('wake', 'The Wake', { low: 0.5, enemies: [{ kind: 'wake', x: 500, y: FIGHT_Y }] }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['wake' + e]) FIGHTS['wake' + e] = Object.assign({}, FIGHTS['wake' + e], { field: 'fleet' });
  SFK_STAT.push((F, u, add) => { if (wkeIs(u)) add('wkeShuts'); });
  sfkGloss([{ id: 'wkeShuts', name: 'Not Yet', icon: 'wkeShuts', short: "Block when the water shuts, not when she walks by.", full: "The sea opens behind her and then slams shut. Block when it shuts. A block when she walks by is too early." }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
