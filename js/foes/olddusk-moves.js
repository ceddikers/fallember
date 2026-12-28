'use strict';
// THE OLD DUSKWING (area 6 act 3, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with odw.
//
// The wyvern from the first act, grown old. It isn't as quick as it was, so it's learned to use the sun.
//
// ITS RULE: IT KEEPS THE SUN BEHIND IT.
//  - it goes away into the sun and you don't see it any more. What you see is its shadow, coming down the grass, and the hit's when the shadow gets to you;
//  - it's up in the air: swords only do part of their damage (aloft, like the others that fly). Break it and it has to come down, and for a turn it's half again as much as on anything else;
//  - block the last of it clean and you've stopped it right there, with its claws on your blade.
//
//   odwOver    Over                  into the sun, and then only the shadow. Straight, the long way round, or once round first    1
//   odwBack    Over and Back         and the second comes from behind you, quicker                                             2, wild
//   odwUsed    What It Used To Do    its old volley, in its old rhythm, slower than you remember                              5
//   odwWings   Wings                 it stands in front of the sun and beats, and the grass goes flat                         3, wild
//   odwSun     LOW SUN               (once, under 30%) you see it, at last                                                    claws, claws, tail; then the wind, and then it, on everyone
const ODW_LOW = 0.3, odwIs = u => !!u && u.kind === 'olddusk', odwIt = F => F && F.units.find(odwIs);
// ODW_GO: it's left its place. ODW_IN: it's gone, into the sun
const ODW_GO = 0.68, ODW_IN = 1.28;
const ODW_BT = {
  // how long the shadow takes to get here from the top of the hill
  odwOver: [1.02, 1.56, 2.16], odwBack: [[1.02, 1.16], [1.56, 0.96], [1.2, 1.5]],
  // when each feather's hung in the air, and that's when each one comes. The last one's late
  odwUsed: [[0, 0.34, 0.68, 1.02, 1.7], [0, 0.34, 0.68, 1.36, 2.04], [0, 0.66, 1.0, 1.34, 2.0]],
  odwWings: [[0, 0.84, 0.84], [0, 0.66, 1.2], [0, 1.2, 0.7]],
  // claws, from each to the next, and how long it's a speck up there
  odwSun: [[0, 1.75, 1.9, 0.5], [0.4, 2.1, 1.6, 0.9], [0.2, 1.6, 2.2, 0.2]],
}, ODW_NOTE = [[0, 2, 4, 5, 7], [0, 0, 4, 2, 7], [0, 4, 5, 7, 4]], ODW_FLY = 0.27, ODW_REST = 0.95;
const ODW_ROW = { spread: 'row', mix: true, wild: true, carryAll: true };
const odwB = (a, T, h, def) => sfkB(a, T, h, Object.assign({ wt: 11, big: true, ranged: true }, def));
// what comes after the last hit is hung on the last hit
function odwAfter(a, end) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]], end: end || a.move.end }); }

// one stroke of its wings and it's off its place. What goes into the sun is drawn over in olddusk-fx.js
const odwLeave = (K, P, u) => { K.push([0.01, 'idle', 0], [0.36, 'gather', 0.32], [ODW_GO, 'heave', 0.2, 'in'], [ODW_GO + 0.012, 'gone', 0]); P.push([0, u.x, 0], [0.36, u.x, 0, 'io', 0], [ODW_GO, u.x + 4, 0, 'in', 20]); };
// and down again where it was, t seconds in
const odwHome = (K, P, u, t) => { K.push([t - 0.012, 'gone', 0], [t, 'fall', 0], [t + 0.4, 'fall', 0], [t + 0.64, 'brake', 0.2, 'in'], [t + 1.2, 'idle', 0.5]); P.push([t - 0.01, u.x + 52, 0, 'lin', 260], [t, u.x + 52, 0, 'lin', 260], [t + 0.62, u.x + 6, 0, 'out', 4], [t + 1.1, u.x, 0, 'io', 0]); };
// you've stopped it: it's there, with its claws on your blade. X: where. fl: which way it's turned
const odwStop = (T, X, gy, u, fl, o) => Object.assign({ end: 1.55, tail: [[0, 'claw', 0], [0.06, 'claw', 0], [0.26, 'thrown', 0.18, 'out'], [0.6, 'thrown', 0], [0.78, 'up', 0.18], [0.98, 'dn', 0.16, 'in'], [1.5, 'idle', 0.46]], sf: { P: [[0, X, gy], [T, X, gy, 'lin', 0], [T + 0.24, X + (fl ? 20 : -14), gy, 'out', 14], [T + 0.62, X + (fl ? 26 : -16), gy, 'io', 8], [T + 1.4, u.x, 0, 'io', 0]], fl: fl ? [[0, 1]] : [[0, 0], [T + 1.0, 1]], stop: true, home: { at: 9, dur: 0.1 } } }, o);

// OVER. T: when the shadow gets there. how: 0 straight, 1 the long way round, 2 once round first
function odwOverPlan(F, a) {
  const u = a.actor, w = jgBeat(F, a, ODW_BT.odwOver), g = sfkOne(a), gy = sfkGy(a, g, 3), T = ODW_IN + w, K = [], P = []; odwLeave(K, P, u); P.push([ODW_GO + 0.02, u.x + 4, 0], [ODW_GO + 0.03, g.x + 10, gy], [T + 0.3, g.x + 10, gy]); odwHome(K, P, u, T + 0.5);          // (you can't see it, but it's over there already, so that's where a counter's camera looks)
  sfkSet(F, a, K, [odwB(a, T, g, { str: 1.72, wt: 17, odwM: 'over', odwI: 0 })], { m: 'over', g, W: [g], T: [T], how: ODW_BT.odwOver.indexOf(w), P, past: true, fl: [[0, 1]], alt: odwStop(T, g.x + 10, gy, u, 1), home: { at: 9, dur: 0.1 } }); odwAfter(a, 1.75);
}
// OVER AND BACK. T[1]: from behind you, and it goes on up to its place
function odwBackPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, ODW_BT.odwBack), W = jgWho(F, a, 2), g = W[1], gy = sfkGy(a, g, 3), T1 = ODW_IN + B[0], T2 = T1 + B[1], X = g.x - 10, K = [], P = []; odwLeave(K, P, u);
  K.push([T2 - 0.612, 'gone', 0], [T2 - 0.6, 'glide', 0], [T2 - 0.24, 'glide', 0], [T2 - 0.03, 'claw', 0.18], [T2 + 0.09, 'claw', 0], [T2 + 0.3, 'over', 0.2], [T2 + 0.52, 'up', 0.2], [T2 + 0.7, 'dn', 0.15, 'in'], [T2 + 0.9, 'edge', 0.18], [T2 + 1.12, 'brake', 0.2], [T2 + 1.5, 'idle', 0.36]);
  P.push([T2 - 0.61, -200, gy, 'lin', 84], [T2 - 0.6, -200, gy, 'lin', 84], [T2, X, gy, 'lin', 0], [T2 + 0.09, X + 58, gy, 'lin', 6], [T2 + 0.52, u.x + 10, gy * 0.4, 'out', 60], [T2 + 0.9, u.x + 34, 0, 'io', 44], [T2 + 1.4, u.x, 0, 'io', 0]);
  sfkSet(F, a, K, [odwB(a, T1, W[0], { str: 1.0, wt: 12, odwM: 'over', odwI: 0 }), odwB(a, T2, g, { str: 1.12, wt: 13, odwM: 'back', odwI: 1 })], { m: 'back', g: W[0], W, T: [T1, T2], how: ODW_BT.odwBack.indexOf(B), P, past: true, fl: [[0, 1], [T1 + 0.3, 0], [T2 + 0.9, 1]], alt: odwStop(T2, X, gy, u, 0), home: { at: 9, dur: 0.1 } }); odwAfter(a, 1.8);
}
// WHAT IT USED TO DO. set: when each one's hung there. go: when each one comes
function odwUsedPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, ODW_BT.odwUsed), k = ODW_BT.odwUsed.indexOf(B), W = jgWho(F, a, 5), set = B.map(t => 0.86 + t), go = B.map(t => set[4] + ODW_REST + t), T = go.map(t => t + ODW_FLY), Z = T[4], K = [[0.01, 'idle', 0], [0.4, 'rise', 0.36]];
  const beat = (L, d) => L.forEach((t, i) => { const g = i ? t - L[i - 1] : 1; K.push([t - 0.1, 'up', Math.min(0.24, g - 0.14)], [t, d, 0.1, 'in']); }); beat(set, 'dn'); K.push([set[4] + 0.4, 'rise', 0.36, 'out'], [go[0] - 0.36, 'rise', 0]); beat(go, 'swing'); K.push([Z + 0.1, 'swing', 0], [Z + 0.6, 'idle', 0.46]);
  sfkSet(F, a, K, T.map((t, i) => odwB(a, t, W[i], { str: i === 4 ? 0.56 : 0.4, wt: i === 4 ? 9 : 6, odwM: 'used', odwI: i })), { m: 'used', W, T, set, go, note: ODW_NOTE[k], P: [[0, u.x, 0], [0.5, u.x, 0, 'io', 8], [Z + 0.2, u.x, 0, 'lin', 8], [Z + 0.8, u.x, 0, 'io', 0]], past: true, fl: [[0, 1]], home: { at: 9, dur: 0.1 } });
}
// WINGS. op: they're open, and there isn't any light. hit: each stroke. T: when what's coming down the grass gets there
const ODW_LANE = 0.26;
function odwWingsPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, ODW_BT.odwWings), W = jgWho(F, a, 3), op = 0.98, hit = [op + 0.52 + B[0]]; for (let i = 1; i < 3; i++) hit.push(hit[i - 1] + B[i]); const T = hit.map(t => t + ODW_LANE), Z = T[2], K = [[0.01, 'idle', 0], [0.34, 'gather', 0.3], [op, 'wide', 0.56, 'out'], [hit[0] - 0.16, 'wide', 0]];
  hit.forEach((t, i) => { K.push([t, 'swing', 0.16, 'in'], [t + 0.12, 'swing', 0.1]); if (i < 2) K.push([Math.min(t + 0.44, hit[i + 1] - 0.18), 'wide', 0.28, 'out'], [hit[i + 1] - 0.16, 'wide', 0]); }); K.push([hit[2] + 0.36, 'swing', 0], [hit[2] + 0.9, 'idle', 0.5]);
  const P = [[0, u.x, 0], [0.34, u.x, 0, 'io', 0], [op, u.x + 6, 0, 'out', 24]]; for (const t of hit) P.push([t - 0.16, u.x + 7, 0, 'lin', 20], [t, u.x + 5, 0, 'in', 30], [t + 0.2, u.x + 6, 0, 'out', 34]); P.push([Z + 0.5, u.x + 4, 0, 'io', 16], [Z + 1.0, u.x, 0, 'io', 0]);
  sfkSet(F, a, K, T.map((t, i) => odwB(a, t, W[i], { str: [0.68, 0.68, 0.78][i], wt: 11, odwM: 'wings', odwI: i })), { m: 'wings', W, T, hit, op, P, past: true, fl: [[0, 1]], home: { at: 9, dur: 0.1 } });
}
// LOW SUN. Everything here is a time in seconds from the start of it:
//   low: the sun's got big, and there isn't a sound. sp: there's something in it. T: claws, claws from behind you, its tail; the wind on everyone, and then it does
//   up: it's going up the light. top: that's as far as it goes. dr: it's let go. lk: it's looking at him. hm: it goes back up
const ODW_AT = { x: 440, gy: 8 };
function odwSunPlan(F, a) {
  const u = a.actor, [b0, b1, b2, b3] = jgBeat(F, a, ODW_BT.odwSun), W = jgWho(F, a, 3), low = 1.9, sp = 2.3, T1 = 5.7 + b0, T2 = T1 + b1, T3 = T2 + b2, up = T3 + 0.5, top = up + 1.35, dr = top + 0.35 + b3, T5 = dr + 0.72, T4 = T5 - 0.42, lk = T5 + 1.0, hm = lk + 1.7, K = [], P = []; odwLeave(K, P, u);
  for (const h of sfkRow(F).H) if (!W.includes(h)) { const i = W.findIndex((x, j) => W.indexOf(x) !== j); if (i >= 0) W[i] = h; }
  K.push([T5 - 0.05, 'gone', 0], [T5 - 0.038, 'land', 0], [T5 + 0.1, 'land', 0], [T5 + 0.5, 'stand', 0.36, 'out'], [lk - 0.25, 'stand', 0], [lk + 0.2, 'look', 0.42], [hm, 'look', 0], [hm + 0.3, 'gather', 0.28], [hm + 0.56, 'heave', 0.18, 'in'], [hm + 0.86, 'up', 0.24], [hm + 1.04, 'dn', 0.15, 'in'], [hm + 1.6, 'idle', 0.46]);
  P.push([T5 - 0.05, ODW_AT.x, ODW_AT.gy, 'lin', 40], [T5 - 0.039, ODW_AT.x, ODW_AT.gy, 'lin', 34], [T5, ODW_AT.x, ODW_AT.gy, 'lin', 0], [hm + 0.3, ODW_AT.x, ODW_AT.gy, 'lin', 0], [hm + 0.56, ODW_AT.x + 8, ODW_AT.gy, 'in', 26], [hm + 1.1, u.x + 6, 2, 'io', 40], [hm + 1.6, u.x, 0, 'io', 0]);
  sfkSet(F, a, K, [odwB(a, T1, W[0], { str: 0.82, wt: 13, odwM: 'over', odwI: 0 }), odwB(a, T2, W[1], { str: 0.82, wt: 13, odwM: 'back', odwI: 1 }), odwB(a, T3, W[2], { str: 0.92, wt: 14, odwM: 'tail', odwI: 2 }), ...rfeAll(F, a, T4, { str: 0.42, wt: 9, big: true, ranged: true, odwM: 'wind', odwI: 3 }), ...rfeAll(F, a, T5, { str: 1.1, wt: 19, big: true, ranged: true, odwM: 'it', odwI: 4 })], { m: 'sun', fin: true, W, T: [T1, T2, T3, T4, T5], low, sp, up, top, dr, lk, hm, R0: sfkRow(F), P, past: true, fl: [[0, 1]], home: { at: 99, dur: 0.1 } }); odwAfter(a, hm - T5 + 1.7);
}
const ODW_B1 = [{ at: 2.3, input: 'guard', wt: 12, str: 1, big: true, keys: [] }];
// (it's where it is, or it's in the air: if somebody falls first, the next one goes to somebody else and it doesn't walk over)
const odwM = (name, plan, o) => Object.assign({ name, who: 'olddusk', ranged: true, delay: 1, camTall: 230, carryAll: true, prep: (F, a) => { plan(F, a); for (const b of a.blows) b.sfkFor = null; if (a.sf.m === 'used' || a.sf.m === 'wings') odwAfter(a); }, lead: [], blows: ODW_B1, tail: [], end: 1.3 }, o);
Object.assign(MOVES, {
  odwOver: odwM('Over', odwOverPlan), odwBack: odwM('Over and Back', odwBackPlan, ODW_ROW), odwUsed: odwM('What It Used To Do', odwUsedPlan, Object.assign({ end: 1.2 }, ODW_ROW)), odwWings: odwM('Wings', odwWingsPlan, Object.assign({ end: 1.3 }, ODW_ROW)),
  odwSun: odwM('LOW SUN', odwSunPlan, Object.assign({}, ODW_ROW, { delay: 1.2, end: 4 })),
});
KITS.olddusk = { name: 'The Old Duskwing', art: 'olddusk', elite: true, hp: 3300, stats: { str: 82, mag: 34, def: 14, res: 17, spd: 42, eva: 0 }, stagger: 60, weak: ['storm'], resist: ['frost'], immune: ['sleep'], aloft: 0.7, aloftStag: true, pickY: 104, wsNo: true, pulNo: true, moves: ['odwOver', 'odwBack', 'odwUsed', 'odwWings', 'odwSun'],
  ai: (F, u) => { const m = u.mem, two = F.living('hero').length > 1; if (u.hp / u.hpMax <= ODW_LOW && !m.odwSun) { m.odwSun = true; return sfkSay(u, 'odwSun'); } if (!m.n) return sfkSay(u, 'odwOver'); return sfkPick(F, u, [['odwOver', 1], ['odwBack', two ? 1.15 : 0.9], ['odwUsed', 0.95], ['odwWings', two ? 1.1 : 0.8]]); } };
// (before the engine settles it: it counts what's left)
{ const fr0 = fightResolve; fightResolve = function (F, a, b) {
  if (a && odwIs(a.actor) && a.sf && a.sf.alt && b && b.i === a.blows.length - 1 && b.grade === 'clean' && b.key !== 'dodge') { const Q = a.sf.alt, T = b.L - a.t0; a.sf.alt = null; sfkCut(a, b, Q.tail, Q.end, Q.sf); a.move.lead = (a.move.lead || []).concat(a.sf.m === 'over' ? [[T - 0.002, 'gone', 0], [T, 'claw', 0]] : [[T, 'claw', 0]]); fightEmit(F, 'odwStop', { unit: a.actor }); }
  return fr0.apply(this, arguments);
}; }
{ const load = () => {
  RFE_KINDS.add('olddusk'); sfkFights('olddusk', 'The Old Duskwing', { low: 0.29, x: 494 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['olddusk' + e]) FIGHTS['olddusk' + e] = Object.assign({}, FIGHTS['olddusk' + e], { field: 'duneslate' });
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
