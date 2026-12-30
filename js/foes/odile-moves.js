'use strict';
// ODILE, ONE O'CLOCK (area 5 act 2's secret boss, plan 82 section 3.3): her first half, her rule, her mind (data and engine only). Drawn in odile.js, effects in odile-fx.js; the second half is odile2-*.js.
// Names start with odl.
// She ran the best theater in the world and she never once came out for the applause. Every night she sat up in the dark over the stage with ten threads in her fingers.
//
// TWO OF THEM: she sits on a bar over the stage (kind odile), and the Understudy is on the other end of the threads (kind odlpup). It's the puppet that takes the turns: its health is what
// stands between you and her. The first half is over when it's broken, or when she's down to half (then she lets it go).
//
// HER RULE: THREADS. Any hit you don't block clean leaves a thread on that fighter (h.odlTh), up into the dark to her hand. At three, on her next turn she plays that fighter: they
// turn round and use their own attack on a friend, who can block it like any other.
//  - a clean block snaps one of yours;
//  - hit HER in the first half and every thread on everybody snaps. Arrows and spells reach her; a sword does it too but only a third of the damage, unless the puppet is down;
//  - in the second half there's only her to hit: an attack on her with every press clean cuts one of your own;
//  - a pair move cuts the lot, and you can trade one for nothing (RFE_TRADES.odlTh): they go over to a friend.
//
//   odlPlaces  Places, Please      it drops down like a crab, and it's next to you. Then the arms shut (4, wild)
//   odlBack    Backward            over backward till its hands are on the boards, and that's how it comes. The blades are in its heels (2)
//   odlDrop    Let It Drop         she lets go. It's a heap of wood on the floor, ticking. Then she pulls (1)
//   odlScene   Change of Scenery   a flick of a finger: a mountain, a sea, a moon (3, wild)
//   odlLine    Your Line           three threads go tight, and one of you turns round (their own attack, on a friend)
//
const ODL_HALF = 0.5, ODL_LAST = 0.15, ODL_MAX = 3, ODL_UP = 52, odlIs = u => !!u && u.kind === 'odile', odlPupIs = u => !!u && u.kind === 'odlpup', odlHer = F => F.units.find(odlIs) || null, odlPup = F => F.units.find(odlPupIs) || null;
const odlPupUp = F => { const p = odlPup(F); return !!p && !p.down; };
const ODL_BT = { odlPlaces: [[0.7, 1.2, 1.9, 2.4], [0.7, 1.4, 1.85, 2.7], [0.7, 1.15, 1.95, 2.85]], odlBack: [[1.0, 1.5], [1.0, 1.95], [1.0, 2.3]], odlDrop: [1.4, 1.9, 1.05], odlScene: [[1.0, 1.5, 2.2], [1.0, 1.8, 2.3], [1.0, 1.95, 2.45]], odlLine: [0, 0.3, 0.6] };
// how far off it stands for the end of a hand, a heel, to be in them (tools/hitsync.js)
const ODL_R = { shut: 44, heel: 84, up: 30, yank: 50 };
const odlMv = (name, prep, more) => Object.assign({ name, who: 'odlpup', ranged: true, delay: 1.05, prep, lead: [], blows: RFE_B1, tail: [], end: 1, camTall: 236 }, more || {}), odlHome = o => Object.assign({ at: 0.62, dur: 0.24, hop: 26, back: true }, o || {});

// ---------------------------------------------------------------- the Understudy: all at once, and then dead still
function odlPlacesPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 4), T = jgBeat(F, a, ODL_BT.odlPlaces).map(t => t + 0.8), K = [[0.14, 'idle', 0], [0.2, 'crA', 0.06, 'in'], [0.44, 'crA', 0], [0.5, 'crB', 0.05, 'in']], P = [[0.2, u.x, 0], [0.44, u.x, 0], [0.5, u.x - 16, 0, 'lin']]; let px = u.x - 16, py = 0;
  T.forEach((t, i) => {
    const g = W[i], gy = sfkGy(a, g, 1), same = i && W[i - 1] === g, X = g.x + ODL_R.shut, was = i ? T[i - 1] : 0.62, s = Math.max(was + 0.16, t - 0.42), v = i % 2 ? 'cv' : 'cl', e = Math.min(s + 0.13, t - 0.13);
    P.push([s, px, py], [e, X + (same ? 30 : 22), gy, 'lin'], [t - 0.05, X + 25, gy, 'out'], [t, X, gy, 'in'], [t + 0.12, X + 2, gy]); K.push([s, i ? 'crB' : 'crB', i ? 0.06 : 0], [s + 0.05, 'crD', 0.05], [e, v + 'O', 0.06, 'in'], [t - 0.05, v + 'P', 0.08], [t, v + 'A', 0.05, 'in'], [t + 0.12, v + 'A', 0]); px = X + 2; py = gy;
  });
  const z = T[3]; K.push([z + 0.24, 'clB', 0.06, 'out']);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], { wt: i === 3 ? 11 : 7, str: i === 3 ? 0.86 : 0.54, big: true, odlS: i })), { P, fl: [[0, 1]], T, W, od: { m: 'places', T }, home: odlHome({ at: 0.62 }) }); stvStay(a);
}
// its back to you, and over it comes. fl 0: what it does backward it does at you
function odlBackPlan(F, a) {
  const u = a.actor, g = sfkOne(a), B = jgBeat(F, a, ODL_BT.odlBack), T1 = B[0] + 0.95, T2 = B[1] + 0.95, gy = sfkGy(a, g, 1), X = g.x + ODL_R.heel, K = [[0.12, 'idle', 0], [0.17, 'bk0', 0.05, 'in'], [0.4, 'bk0', 0], [0.47, 'bkA', 0.07, 'in'], [0.62, 'bkA', 0], [0.68, 'bkB', 0.06, 'in']], P = [[0.68, u.x, 0], [0.82, u.x, 0]], far = u.x - (X + 34);
  // two goes at it, with a stop between them that has no business being there
  const go = [[0.82, 1.06, 0.55], [T1 - 0.66, T1 - 0.4, 1]]; for (const [s, e, k] of go) { P.push([s, u.x - far * (k === 1 ? 0.55 : 0), gy * (k === 1 ? 0.55 : 0)], [e, u.x - far * k, gy * k, 'lin']); let i = 0; for (let t = s; t < e - 0.01; t += 0.06) K.push([t + 0.06, i++ & 1 ? 'bkC' : 'bkD', 0.05]); K.push([e + 0.03, 'bkB', 0.03]); }
  K.push([T1 - 0.26, 'bkB', 0], [T1 - 0.16, 'k1A', 0.09, 'out'], [T1 - 0.05, 'k1P', 0.1], [T1, 'k1B', 0.06, 'in'], [T1 + 0.16, 'k1B', 0]); P.push([T1 - 0.06, X + 34, gy], [T1, X, gy, 'in'], [T2 - 0.06, X, gy]);
  if (T2 - T1 > 0.8) K.push([T1 + 0.24, 'k1C', 0.05, 'in'], [T2 - 0.3, 'k1C', 0]); K.push([T2 - 0.2, 'k2A', 0.09, 'out'], [T2 - 0.05, 'k2P', 0.12], [T2, 'k2B', 0.06, 'in'], [T2 + 0.18, 'k2B', 0], [T2 + 0.28, 'k2C', 0.09, 'out']); P.push([T2, X - 4, gy, 'in'], [T2 + 0.3, X - 4, gy]);
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 9, str: 0.88, big: true, odlH: 0 }), sfkB(a, T2, g, { wt: 12, str: 1.08, big: true, odlH: 1 })], { P, fl: [[0, 1], [0.13, 0]], od: { m: 'back', T: [T1, T2] }, home: odlHome({ at: 0.74 }) }); stvStay(a);
}
// it stands over you. Then there's nobody holding it
const ODL_LET = 0.84;
function odlDropPlan(F, a) {
  const u = a.actor, g = sfkOne(a), T = ODL_LET + jgBeat(F, a, ODL_BT.odlDrop), gy = sfkGy(a, g, 1), X = g.x + ODL_R.up, K = [[0.1, 'idle', 0], [0.16, 'crD', 0.05, 'in'], [0.34, 'crD', 0], [0.4, 'ovr', 0.06, 'in'], [ODL_LET, 'ovr', 0], [ODL_LET + 0.1, 'hpA', 0.1, 'in'], [ODL_LET + 0.2, 'hp', 0.09, 'in'], [ODL_LET + 0.28, 'hpB', 0.06], [ODL_LET + 0.36, 'hp', 0.06]];
  const tk = []; for (let t = T - 0.42; t > ODL_LET + 0.4; t -= 0.21) tk.unshift(t); tk.forEach((t, i) => K.push([t + 0.15, ['hpT', 'hpW', 'hpS', 'hpX'][i % 4], 0.14])); K.push([T - 0.18, 'hpU', 0.05, 'in'], [T - 0.05, 'hpP', 0.12], [T, 'upB', 0.05, 'in'], [T + 0.14, 'upC', 0.14, 'out'], [T + 0.46, 'upC', 0], [T + 0.62, 'ldA', 0.08, 'in'], [T + 0.8, 'ldA', 0]);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 15, str: 1.66, big: true, odlU: true })], { P: [[0.14, u.x, 0], [0.36, X + 8, gy, 'lin'], [T - 0.05, X + 8, gy], [T, X, gy, 'in', 12], [T + 0.14, X - 2, gy, 'out', 52], [T + 0.44, X, gy, null, 60], [T + 0.62, X + 24, gy, 'in', 0]], fl: [[0, 1]], od: { m: 'drop', T, let: ODL_LET, tk }, heap: [ODL_LET + 0.16, T - 0.02],
    carry: (h, s, w, A) => { const b = A.blows[0]; if (h !== g || s < T || !b.grade || b.grade === 'clean' || h.down) return null; const q = clamp((s - T) / 0.62, 0, 1); return q >= 1 ? null : { dx: -10 * q, up: 46 * Math.sin(Math.PI * Math.pow(q, 0.8)), roll: 24 * Math.sin(Math.PI * q), piv: 30 }; }, home: odlHome({ at: 0.86 }) }); stvStay(a);
}
// a mountain comes straight down, a sea goes straight past, and a moon swings through on its string. Whose is whose changes
function odlScenePlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), T = jgBeat(F, a, ODL_BT.odlScene).map(t => t + 0.72), i0 = Math.floor(F.rng() * 3), what = [0, 1, 2].map(i => ['mount', 'sea', 'moon'][(i + i0) % 3]), K = [[0.12, 'idle', 0], [0.18, 'prC', 0.06, 'in'], [0.7, 'prC', 0], [0.76, 'prA', 0.06, 'in']];
  T.forEach((t, i) => { const p = i & 1 ? 'prB' : 'prA'; K.push([t - 0.16, p, i ? 0.06 : 0], [t - 0.05, p + 'P', 0.09], [t, p + 'D', 0.05, 'in'], [t + 0.12, p + 'D', 0]); });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], { wt: 10, str: what[i] === 'mount' ? 0.86 : 0.72, big: true, odlC: what[i], el: what[i] === 'sea' ? 'water' : undefined })), { P: [[0.7, u.x, 0], [0.76, u.x + 6, 0, 'lin'], [T[2] + 0.3, u.x + 6, 0]], fl: [[0, 1]], od: { m: 'scene', T, W, what }, home: odlHome({ at: 0.6, dur: 0.12, hop: 4 }) }); stvStay(a);
}

// ---------------------------------------------------------------- three threads: whoever it is, she plays them
// their own attack: which of its hits there are, in its own time. from: where in it she starts them off
const ODL_ACT = {
  hero: { id: 'heroChain', t: [0.56, 0.96, 1.48], k: [0.26, 0.26, 0.38], r: 54 }, mage: { id: 'wispBolts', t: [1.64, 1.98], k: [0.4, 0.5], r: 142 }, archer: { id: 'bowShot', t: [0.98, 2.12], k: [0.42, 0.48], r: 150 },
  duelist: { id: 'duelString', t: [0.55, 1.07, 1.53, 2.06], k: [0.2, 0.2, 0.2, 0.32], r: 44 }, healer: { id: 'lanternToll', t: [1.95, 2.7], k: [0.42, 0.48], r: 132 },
}, ODL_ANY = { id: null, t: [0.6, 1.2], k: [0.4, 0.5], r: 50 };
// the one with the most threads; among them, somebody who's up to it
const odlReady = F => F.living('hero').filter(h => (h.odlTh || 0) >= ODL_MAX).sort((p, q) => !!fxHelpless(p) - !!fxHelpless(q))[0] || null;
function odlLinePlan(F, a) {
  const u = a.actor, h = odlReady(F) || F.living('hero').slice().sort((p, q) => (q.odlTh || 0) - (p.odlTh || 0))[0], w = jgBeat(F, a, ODL_BT.odlLine), her = odlIs(u), G = F.living('hero').filter(q => q !== h), g = G.length ? (G.includes(a.want) ? a.want : G[Math.floor(F.rng() * G.length)]) : null, K = [], home = { at: 0.5, dur: 0.3 };
  h.odlTh = 0; fightEmit(F, 'odlPlay', { unit: h, by: u, on: g });
  if (!g) {          // nobody else out there: she reels them in, and what's at the other end is waiting
    const T = 1.75 + w, X = h.x + 88; a.target = h; if (her) K.push([0.3, 'plA', 0.14], [0.9, 'plB', 0.1, 'in'], [T - 0.3, 'swA', 0.16], [T - 0.06, 'swP', 0.14], [T, 'swB', 0.06, 'in'], [T + 0.16, 'swB', 0]); else K.push([0.2, 'crA', 0.06, 'in'], [0.8, 'clO', 0.06, 'in'], [T - 0.06, 'clP', 0.12], [T, 'clA', 0.05, 'in'], [T + 0.16, 'clA', 0]);
    sfkSet(F, a, K, [sfkB(a, T, h, { wt: 11, str: 1.1, big: true, odlY: true })], { P: [[0.5, u.x, 0], [0.78, Math.min(u.x, X + 60), sfkGy(a, h, 1), 'lin'], [T, Math.min(u.x, X + 60), sfkGy(a, h, 1)]], fl: [[0, 1]], od: { m: 'yank', T, h: h.id, dx: Math.min(u.x, X + 60) - (her ? 42 : ODL_R.shut) - h.x }, carry: (q, s, z, A) => { if (q !== h || h.down) return null; const D = Math.min(u.x, X + 60) - (her ? 42 : ODL_R.shut) - h.x, r = z < 0 ? 0 : smooth(clamp((z - 0.3) / 0.4, 0, 1)), k = clamp((s - (T - 0.42)) / 0.4, 0, 1); return s < T - 0.42 ? { dx: 5 * Math.max(0, Math.sin(s * 21)) * clamp((s - 0.6) / 0.3, 0, 1), up: 0 } : { dx: D * k * k * (1 - r), up: 22 * Math.sin(Math.PI * k) }; }, home }); stvStay(a); return;
  }
  const M = ODL_ACT[h.kind] && MOVES[ODL_ACT[h.kind].id] ? ODL_ACT[h.kind] : ODL_ANY, go = 1.0 + w, T0 = go + clamp(M.t[0], 0.5, 1.3), T = M.t.map(t => T0 + t - M.t[0]), sum = 0.98; a.target = g;
  if (her) { K.push([0.24, 'plA', 0.16], [go - 0.1, 'plA', 0], [go, 'plB', 0.06, 'in']); T.forEach((t, i) => K.push([t - 0.12, i & 1 ? 'plB' : 'plA', 0.1], [t, i & 1 ? 'plA' : 'plB', 0.05, 'in'])); } else K.push([0.14, 'idle', 0], [0.24, 'slk', 0.1, 'in'], [T[T.length - 1] + 0.2, 'slk', 0]);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, g, { wt: 6 + (i === T.length - 1 ? 3 : 0), str: Math.round(sum * M.k[i] * 100) / 100, big: i === T.length - 1, odlL: i })), { P: her ? [[0.24, u.x, 0], [go, u.x + 10, -6, null, 10], [T[T.length - 1], u.x + 10, -6, null, 10]] : [[0.2, u.x, 0], [T[T.length - 1], u.x, 0]], fl: [[0, 1]], od: { m: 'line', h: h.id, g: g.id, kind: h.kind, id: M.id, go, T, r: M.r, t0: M.t[0], end: T[T.length - 1] }, home }); stvStay(a);
}
Object.assign(MOVES, {
  odlPlaces: Object.assign(odlMv('Places, Please', odlPlacesPlan, { delay: 1.1, tail: [[0.4, 'clB', 0], [0.52, 'crD', 0.08, 'in'], [0.86, 'crD', 0], [0.94, 'idle', 0.07, 'in']], end: 1.15 }), RFE_ROW),
  odlBack: odlMv('Backward', odlBackPlan, { tail: [[0.44, 'k2C', 0], [0.52, 'bkS', 0.07, 'in'], [0.72, 'bkS', 0], [1.0, 'crD', 0.05], [1.08, 'idle', 0.07, 'in']], end: 1.25 }),
  odlDrop: odlMv('Let It Drop', odlDropPlan, { delay: 1.15, tail: [[0.8, 'ldA', 0], [0.88, 'crD', 0.06], [1.1, 'crD', 0], [1.18, 'idle', 0.07, 'in']], end: 1.35 }),
  odlScene: Object.assign(odlMv('Change of Scenery', odlScenePlan, { delay: 1.1, tail: [[0.4, 'prAD', 0], [0.48, 'prC', 0.07, 'in'], [0.8, 'prC', 0], [0.88, 'idle', 0.07, 'in']], end: 1.05 }), RFE_ROW),
  odlLine: odlMv('Your Line', odlLinePlan, { delay: 1, noCounter: true, tail: [[0.3, 'slk', 0], [0.62, 'slk', 0], [0.7, 'idle', 0.07, 'in']], end: 1.15 }),
});

// ---------------------------------------------------------------- the two of them
function odlPupAi(F, u) {
  const row = F.living('hero').length, m = u.mem; if (odlReady(F) && sfkAgo(u, 'odlLine') > 1) return sfkSay(u, 'odlLine'); if (!m.n) return sfkSay(u, 'odlPlaces'); if (m.n === 1) return sfkSay(u, 'odlBack');
  return sfkPick(F, u, [['odlPlaces', 1.2], ['odlBack', 1.1], ['odlDrop', 1.2], ['odlScene', row > 1 ? 1.2 : 0.8]]);
}
const ODL_NOT = ['sleep', 'frozen', 'confused', 'doom'];
KITS.odlpup = { name: 'The Understudy', art: 'odlpup', boss: true, halfBar: 2, hp: 22000, stats: { str: 125, mag: 60, def: 34, res: 26, spd: 44, eva: 0 }, stagger: 74, weak: ['fire'], resist: ['wind'], immune: ODL_NOT.concat(['poison', 'bleed']), pickY: 62, pulNo: true, sfkNo: true, hvNo: true, trNo: true, moves: ['odlPlaces', 'odlBack', 'odlDrop', 'odlScene', 'odlLine'], ai: odlPupAi };
KITS.odile = { name: 'Odile', title: 'Odile, One O\'Clock', art: 'odile', boss: true, halfBar: 1, hp: 42000, stats: { str: 125, mag: 96, def: 26, res: 30, spd: 46, eva: 0 }, stagger: 96, weak: ['light'], resist: ['wind'], immune: ODL_NOT, aloft: 0.35, aloftStag: true, pickY: ODL_UP + 26, pulNo: true, sfkNo: true, hvNo: true, trNo: true, moves: [], ai: () => null };
RFE_KINDS.add('odile').add('odlpup');

// ---------------------------------------------------------------- the rule
let odlForce = () => {}; const odlCount = F => F.units.reduce((n, h) => n + (h.side === 'hero' && !h.down ? h.odlTh || 0 : 0), 0);
function odlGive(F, h, n, by) { const was = h.odlTh || 0, now = clamp(was + n, 0, ODL_MAX); if (now === was) return; h.odlTh = now; fightEmit(F, 'odlTh', { unit: h, n: now, was, by }); }
function odlSnapAll(F, by, why) { for (const h of F.bench || []) h.odlTh = 0; const L = F.units.filter(h => h.side === 'hero' && h.odlTh > 0); if (!L.length) return false; const list = L.map(h => ({ id: h.id, n: h.odlTh })); for (const h of L) h.odlTh = 0; fightEmit(F, 'odlSnap', { unit: odlHer(F), by, why, list }); return true; }
{
  const sleep = k => Object.assign(k, { down: true, hp: 0, fx: {}, stag: 0, broken: false, next: 1e9, passive: true });
  // she hasn't got it any more. why: 'broke' or 'let' (she let it go herself)
  const half = (F, u) => {
    const p = odlPup(F), let0 = !!p && !p.down; u.odlHalf = F.odlHalf = true; if (let0) sleep(p); u.passive = false; u.minHp = 0; u.grounded = 99; u.fx = {}; u.stag = 0; u.broken = false; u.stagMax = u.odlSt || u.stagMax; KITS.odile.halfBar = 0;
    u.next = Math.min(...F.units.filter(q => !q.down && !q.passive && q !== u).map(q => q.next), F.now + 100 / u.spd) - 1e-4; if (let0) fightEmit(F, 'odlLet', { unit: p, by: u }); fightEmit(F, 'odlHalf', { unit: u, pup: p });
  };
  // one of the second half's moves on its own (the Yard, the tools): then it is the second half
  odlForce = (F, u) => { if (!odlIs(u) || u.mem.cut) return; if (!u.odlHalf) { const p = odlPup(F), let0 = !!p && !p.down; if (let0) sleep(p); u.odlHalf = F.odlHalf = true; u.passive = false; u.minHp = 0; u.grounded = 99; u.stagMax = u.odlSt || u.stagMax; KITS.odile.halfBar = 0; if (let0) fightEmit(F, 'odlLet', { unit: p, by: u }); } u.mem.cut = u.mem.odlF = true; };
  const mf0 = makeFight; makeFight = function (def, o) {
    let d = def; const E = def.enemies || []; if (E.some(e => e.kind === 'odile') && !E.some(e => e.kind === 'odlpup') && !def.odlUp) { const en = []; for (const e of E) { if (e.kind === 'odile') { const q = { kind: 'odlpup', x: (e.x || 508) - 62, y: (e.y ?? FIGHT_Y) + 2 }, K = KITS.odlpup; if (e.hpMax) q.hpMax = Math.round(K.hp * e.hpMax / KITS.odile.hp); if (e.stats && e.stats.str) q.stats = Object.assign({}, STATS0, K.stats, { str: Math.round(K.stats.str * e.stats.str / KITS.odile.stats.str) }); en.push(q); en.push(Object.assign({}, e, { x: (e.x || 508) + 30 })); /* (2026-12-25) clear of the party's bars, which are drawn over the top right of the screen */ } else en.push(e); } d = Object.assign({}, def, { enemies: en }); }
    const F = mf0.call(this, d, o), u = odlHer(F); if (!u) return F; const p = odlPup(F); if (typeof TR_KINDS !== 'undefined') TR_KINDS.add('odile'); u.odlSt = u.stagMax; KITS.odile.halfBar = p ? 1 : 0;
    if (p) { u.passive = true; u.next = 1e9; u.stagMax = 0; u.minHp = Math.ceil(u.hpMax * ODL_HALF); if (def.odlPup) p.hp = Math.max(1, Math.round(p.hpMax * def.odlPup)); if (def.odlTh) for (const h of F.units) if (h.side === 'hero') h.odlTh = def.odlTh; }
    else { u.odlHalf = F.odlHalf = true; u.grounded = 99; u.mem.cut = true; u.hp = Math.round(u.hpMax * Math.min(u.hp / u.hpMax, def.odlHp || 1)); if (def.odlTh) for (const h of F.units) if (h.side === 'hero') h.odlTh = def.odlTh; } return F;
  };
  const fu0 = fightUpdate; fightUpdate = function (F) {
    const r = fu0.apply(this, arguments), u = F.odlOff ? null : odlHer(F); if (!u) { F.odlOff = true; return r; } const p = odlPup(F);
    if (!u.odlHalf && !u.down) { u.stag = 0; u.broken = false; u.grounded = !p || p.down || p.broken ? 99 : 0; if (F.phase !== 'act' && !F.over && (!p || p.down || u.hp <= u.minHp)) half(F, u); }
    if (u.odlHalf && !u.down) u.grounded = 99; if (u.down && p && !p.down) { sleep(p); fightEmit(F, 'odlLet', { unit: p, by: u }); }
    if (!F.over && F.phase !== 'act' && u.down && !F.living('enemy').length) { fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); } if ((F.over || u.down) && odlCount(F)) for (const h of F.units) h.odlTh = 0; return r;
  };
  // somebody has hit her
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) { const r = fh0.apply(this, arguments), a = F.act; if (odlIs(u) && dmg > 0 && !u.odlHalf && a && a.actor && a.actor.side === 'hero' && F.phase === 'act') odlSnapAll(F, a.actor, 'hit'); return r; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, first = b.grade && !b.odlSeen, h = b.tgt || a.target; if (first) b.odlSeen = true; const r = fr0.apply(this, arguments); if (!first) return r;
    if ((odlIs(u) || odlPupIs(u)) && h && h.side === 'hero' && b.input !== 'auto' && b.def.odlL == null && !b.def.odlY) { if (rfeOut(b)) { if (h.odlTh > 0) odlGive(F, h, -1, u); } else if (!h.down) odlGive(F, h, b.grade === 'miss' || b.grade === 'wrong' ? 2 : 1, u); }
    if (h && h.down && h.odlTh) { h.odlTh = 0; } return r;
  };
  const en0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, her = u && !F.odlOff ? odlHer(F) : null;
    if (her && u.side === 'hero' && !a.odlEnd) {
      a.odlEnd = true; if (a.move.pair) odlSnapAll(F, u, 'pair'); else if (her.odlHalf && u.odlTh > 0 && !a.move.ally && a.blows.some(b => (b.tgt || a.target) === her) && rfeClean(a)) odlGive(F, u, -1, her);
      if (!a.move.ally && a.blows.length && !a.move.pair) { const T = a.blows.filter(b => b.grade).map(b => (b.at != null && b.at > a.t0 ? b.at : b.L) - a.t0); if (T.length) F.odlSaw = { a, kind: u.kind, id: a.id, uid: u.id, T }; }          // (what she'd play back)
    }
    if (her && u === her && a.id === 'odlCut' && !a.odlEnd) { a.odlEnd = true; for (const h of F.living('hero')) odlGive(F, h, 1, u); }          // (her hands are free now: one for each of them)
    if (her && odlPupIs(u) && her.passive && her.fx && !a.odlEnd) { a.odlEnd = true; for (const k of Object.keys(her.fx)) { const f = her.fx[k]; if (f && f.n != null && --f.n <= 0) delete her.fx[k]; } }          // (she has no turns of her own to wear them off on)
    return en0.apply(this, arguments);
  };
  if (typeof dropsFor === 'function') { const df0 = dropsFor; dropsFor = function (r, units, ...rest) { return df0(r, units.filter(u => u.kind !== 'odlpup'), ...rest); }; }
  RFE_TRADES.odlTh = { name: 'Threads', icon: { pal: { a: '#fffbe8', b: '#ffd98a', c: '#a8742c', d: '#141018', e: '#f0ece0' }, rows: ['a..b..a', 'a..b..a', 'a..b..a', '.a.b.a.', '..ddd..', '.deeed.', '.d...d.'] }, foes: false, can: (F, a, b) => b.side === 'hero' && (a.odlTh || 0) !== (b.odlTh || 0) && !!odlHer(F), go(F, a, b) { const n = a.odlTh || 0; a.odlTh = b.odlTh || 0; b.odlTh = n; fightEmit(F, 'odlTh', { unit: a, n: a.odlTh, was: n, swap: true }); fightEmit(F, 'odlTh', { unit: b, n: b.odlTh, was: a.odlTh, swap: true }); }, note: (F, b) => (b.odlTh || 0) + (b.odlTh === 1 ? ' THREAD' : ' THREADS'), hint: 'Swap Odile\'s threads with an ally', done: 'THREADS SWAPPED' };
  rfeReady(() => {
    sfkFights('odile', 'Odile', { x: 508 }); const at = o => Object.assign({ field: 'theater5', act: 2, area: 5 }, o || {});
    for (const k of ['odile', 'odileAct']) if (FIGHTS[k]) FIGHTS[k] = Object.assign({}, FIGHTS[k], at()); const three = FIGHTS.odileAct || FIGHTS.odile;
    FIGHTS.odlpup = FIGHTS.odile; FIGHTS.odlpupAct = three;          // (the tools look a move's fight up by who it belongs to)
    FIGHTS.odileHalf = Object.assign({}, three, { odlPup: 0.01 }); FIGHTS.odileUp = Object.assign({}, three, { odlUp: true }); FIGHTS.odileLow = Object.assign({}, three, { odlUp: true, odlHp: 0.17 }); FIGHTS.odileLine = Object.assign({}, three, { odlTh: 3 }); FIGHTS.odileLineAlone = Object.assign({}, FIGHTS.odile, { odlTh: 3 });
    SFK_STAT.push((F, u, add) => { if (u.side === 'hero' && !u.down && u.odlTh > 0) add('odlTh', u.odlTh); });
    // two threads or more on somebody: it's time to hit her. And a sword is better off with the puppet
    SFK_AUTO.push((F, u, id, m, t) => { if (!odlIs(t) || t.odlHalf) return 0; const top = Math.max(0, ...F.living('hero').map(h => h.odlTh || 0)), n = odlCount(F); return top >= ODL_MAX ? 90 : top === 2 ? 46 : n ? 6 * n : -6; });
    sfkGloss([{ id: 'odlTh', name: 'Threads', icon: 'odlTh', short: 'At 3, Odile makes this fighter attack an ally.', full: 'A hit that is not blocked CLEAN ties 1 thread to that fighter, or 2 if the block is missed. At 3 threads, Odile uses her next turn to make them attack an ally, who can block it. A clean block cuts 1. Hitting Odile while the Understudy stands cuts every thread. After that, an attack on her with every press clean cuts 1 of the attacker\'s own. A pair move cuts every thread.' }]);
  });
}
