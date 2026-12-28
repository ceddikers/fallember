'use strict';
// THE THUNDERHEAD (area 6 act 3, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with tdh.
//
// Somebody calm, barefoot, with their hands behind their back, and behind them a mountain of dawn cloud that does what they'd like. They never look at it. They nod, and it's a fist.
//
// THE RULE: EVERYTHING IT DOES RAINS SOME OF IT AWAY (u.tdhK: how much of it there is, TDH_MAX down to 0).
//  - each attack takes one off it when it's over, Rain takes two, and WEATHER all of it. Block every hit of one clean and that's one more;
//  - big, it hits hard and slow. Small, it's quick and light (TDH_TM, TDH_SR);
//  - gone, they're on a hill by themselves, and they take half again as much, until their next turn. That's when they get it back: tdhGather. Breaking them does it too.
//
//   tdhFist     Fist          it makes one, and they nod                                               1 heavy. Three waits
//   tdhStep     Stairs        they walk up it, and the last step's you                                 2
//   tdhWall     Wall          it leans on the row                                                      3 on everyone
//   tdhRain     Rain          it comes over, and lets go of it                                         5 light, wild
//   tdhGather   (breathes in) it comes back
//   tdhWeather  WEATHER       (once, under 30%) wind on everyone, rain 3 sideways, wild, and then the fist  1 on everyone
const TDH_LOW = 0.3, TDH_MAX = 4, TDH_TM = [0.6, 0.6, 0.74, 0.88, 1], TDH_SR = [0.7, 0.7, 0.85, 1, 1.12], tdhIs = u => !!u && u.kind === 'thunderhead', tdhIt = F => F && F.units.find(tdhIs), tdhK4 = u => clamp(u.tdhK ?? TDH_MAX, 0, TDH_MAX);
const TDH_USES = { tdhFist: 1, tdhStep: 1, tdhWall: 1, tdhRain: 2, tdhWeather: 9 };
const TDH_BT = {
  tdhFist: [0.42, 0.78, 1.2], tdhStep: [[0.5, 0.72], [0.8, 0.56], [0.44, 1.05]], tdhWall: [[0, 0.62, 0.84], [0.34, 0.5, 1.02], [0.12, 0.96, 0.54]],
  tdhRain: [[0.3, 0.42, 0.42, 0.42, 0.84], [0.5, 0.34, 0.72, 0.34, 0.72], [0.16, 0.76, 0.36, 0.36, 0.98]],
  // when the wind gets there, the three of the rain, how long it's coming
  tdhWeather: [[0, 0.95, 0.56, 0.78, 0], [0.3, 1.2, 0.42, 0.42, 0.45], [0.1, 0.8, 0.9, 0.5, 0.85]],
};
const TDH_ROW = { spread: 'row', mix: true, wild: true, carryAll: true };
const tdhB = (a, T, h, def) => sfkB(a, T, h, Object.assign({ wt: 10, big: true, ranged: true }, def, { str: def.str * (def.tdhM === 'sky' ? 1 : TDH_SR[tdhK4(a.actor)]) }));
// what comes after the last hit is hung on the last hit
function tdhAfter(a, end) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, A = a.move.lead.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]); a.move = Object.assign({}, a.move, { lead: a.move.lead.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, 'idle', 0.3]] }, end ? { end } : {}); }

// FIST. up: it starts out of the top of it. form: it's a hand. shut: it's a fist. go: they've nodded
function tdhFistPlan(F, a) {
  const u = a.actor, k = tdhK4(u), m = TDH_TM[k], g = sfkOne(a), w = jgBeat(F, a, TDH_BT.tdhFist) * m, up = 0.24 * m, form = 1.16 * m, shut = 1.72 * m, go = shut + w, T = go + 0.27;
  const K = [[0.01, 'idle', 0], [0.36 * m, 'in', 0.32 * m], [form, 'in', 0], [shut, 'up', 0.4 * m], [go, 'up', 0], [T - 0.05, 'nod', 0.17, 'in'], [T + 0.4, 'nod', 0], [T + 1.0, 'idle', 0.5]];
  sfkSet(F, a, K, [tdhB(a, T, g, { str: 1.75, wt: 20, tdhI: 0, tdhM: 'fist' })], { m: 'fist', k, tm: m, g, W: [g], up, form, shut, go, T: [T], P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 9, dur: 0.1 } }); tdhAfter(a, 1.75);
}
// STAIRS. S: every step of it, [when their foot's on it, x, off its line, how high]. The two that are you: T
const TDH_HD = 47;          // how high your head is
function tdhStepPlan(F, a) {
  const u = a.actor, k = tdhK4(u), m = TDH_TM[k], g = sfkOne(a), [b0, b1] = jgBeat(F, a, TDH_BT.tdhStep), gy = sfkGy(a, g, 4), X = g.x + 20, n = 5, q = 0.31 * m, t0 = 0.3 * m, top = 104, S = [], K = [[0.01, 'idle', 0], [0.2 * m, 'up', 0.18 * m]], P = [[0, u.x, 0, 'lin', 0], [t0 * 0.7, u.x, 0, 'lin', 0]];
  for (let i = 0; i < n; i++) { const t = t0 + q * (i + 0.62), v = (i + 1) / n; S.push([t, lerp(u.x, X, v), gy * v, top * v]); K.push([t - q * 0.12, 'sA', q * 0.4], [t + q * 0.3, 'sB', q * 0.32]); P.push([t, lerp(u.x, X, v - 0.1), gy * (v - 0.1), 'io', top * (v - 0.12)], [t + q * 0.36, lerp(u.x, X, v), gy * v, 'io', top * v]); }
  const at = t0 + q * n + 0.05, T1 = at + (0.34 + b0) * Math.max(0.74, m), T2 = T1 + 0.34 + b1 * Math.max(0.74, m), dn = 0.2;
  K.push([at + 0.24, 'sA', 0.3 * m], [T1 - dn, 'sA', 0], [T1, 'sD', 0.16, 'in'], [T1 + 0.12, 'sD', 0], [T2 - dn - 0.06, 'sA', 0.24, 'out'], [T2 - dn, 'sA', 0], [T2, 'sD', 0.15, 'in'], [T2 + 0.26, 'sD', 0], [T2 + 0.62, 'idle', 0.32], [T2 + 1.5, 'idle', 0]);
  P.push([T1 - dn, X, gy, 'io', top + 8], [T1, X, gy, 'in', TDH_HD], [T1 + 0.1, X, gy, 'lin', TDH_HD - 2], [T2 - dn, X, gy, 'io', top + 14], [T2, X, gy, 'in', TDH_HD], [T2 + 0.09, X, gy, 'out', 30], [T2 + 0.3, X + 6, gy, 'lin', 30], [T2 + 1.05, lerp(X, u.x, 0.62), gy * 0.38, 'io', 40], [T2 + 1.62, u.x, 0, 'io', 0]);
  sfkSet(F, a, K, [tdhB(a, T1, g, { str: 0.82, wt: 14, tdhI: 0, tdhM: 'step' }), tdhB(a, T2, g, { str: 1.02, wt: 18, tdhI: 1, tdhM: 'step' })], { m: 'step', k, tm: m, g, W: [g, g], S, X, gy, at, top, T: [T1, T2], P, past: true, fl: [[0, 1]], home: { at: 99, dur: 0.1 } }); tdhAfter(a, 2.0);
}
// WALL. T: each time it leans
function tdhWallPlan(F, a) {
  const u = a.actor, k = tdhK4(u), m = TDH_TM[k], [b0, b1, b2] = jgBeat(F, a, TDH_BT.tdhWall), T1 = (1.62 + b0) * m, T2 = T1 + Math.max(0.42, b1 * Math.max(0.8, m)), T3 = T2 + Math.max(0.46, b2 * Math.max(0.8, m)), T = [T1, T2, T3];
  const K = [[0.01, 'idle', 0], [0.52 * m, 'bk', 0.46 * m, 'io'], [0.66 * m, 'bk', 0], [T1, 'ln', T1 - 0.66 * m, 'io'], [T2 - 0.2, 'l1', Math.max(0.12, T2 - T1 - 0.24), 'out'], [T2, 'l2', 0.18, 'in'], [T3 - 0.22, 'l1', Math.max(0.14, T3 - T2 - 0.26), 'out'], [T3, 'l3', 0.2, 'in'], [T3 + 0.4, 'l3', 0], [T3 + 1.05, 'idle', 0.6, 'io']];
  sfkSet(F, a, K, [].concat(...T.map((t, i) => rfeAll(F, a, t, { str: [0.4, 0.4, 0.52][i] * TDH_SR[k], wt: 9 + i * 2, big: true, ranged: true, tdhI: i, tdhM: 'wall' }))), { m: 'wall', k, tm: m, T, R0: sfkRow(F), P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 9, dur: 0.1 } }); tdhAfter(a, 1.9);
}
// RAIN. over: it's over you
function tdhRainPlan(F, a) {
  const u = a.actor, k = tdhK4(u), m = TDH_TM[k], B = jgBeat(F, a, TDH_BT.tdhRain), W = jgWho(F, a, 5), over = 1.3 * m, T = []; B.forEach((b, i) => T.push((i ? T[i - 1] : over + 0.14) + Math.max(0.3, b * Math.max(0.74, m)))); const Z = T[4];
  sfkSet(F, a, [[0.01, 'idle', 0], [0.44 * m, 'in', 0.4 * m], [over - 0.3 * m, 'in', 0], [over + 0.4, 'out', 0.6], [Z + 0.3, 'out', 0], [Z + 0.9, 'idle', 0.5]], T.map((t, i) => tdhB(a, t, W[i], { str: i === 4 ? 0.56 : 0.42, wt: i === 4 ? 10 : 7, tdhI: i, tdhM: 'rain' })), { m: 'rain', k, tm: m, W, T, over, R0: sfkRow(F), P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 9, dur: 0.1 } }); tdhAfter(a, 1.6);
}
// IT COMES BACK
function tdhGatherPlan(F, a) { const u = a.actor; a.sf = { m: 'gather', k: tdhK4(u), W: [], T: [], P: [[0, u.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 } }; se5Due(F, a.t0 + 0.9, () => { if (u.down || u.broken) return; u.tdhK = TDH_MAX; u.tdhOut = false; fightEmit(F, 'tdhBack', { unit: u }); }); }
// WEATHER. Everything here is a time in seconds from the start of it:
//   hand: it's out, palm up. in0 in1: it's coming, from the whole of the horizon. shut: they've closed it. T: the wind on everyone, the three of the rain, and then it. come: it's on its way. open: it's a palm. sun: it's only mist. bk: they've put it back
function tdhSkyPlan(F, a) {
  const u = a.actor, [b0, b1, b2, b3, b4] = jgBeat(F, a, TDH_BT.tdhWeather), W = jgWho(F, a, 3), hand = 1.35, in0 = 1.7, in1 = 4.7, shut = 5.75, T1 = 6.75 + b0, T2 = T1 + 0.35 + b1, T3 = T2 + b2, T4 = T3 + b3, come = T4 + 0.5, T5 = come + 2.75 + b4, open = T5 + 0.5, sun = T5 + 1.9, bk = T5 + 3.0;
  for (const h of sfkRow(F).H) if (!W.includes(h)) { const i = W.findIndex((x, j) => W.indexOf(x) !== j); if (i >= 0) W[i] = h; }
  const K = [[0.01, 'idle', 0], [0.5, 'idle', 0], [0.86, 'hS', 0.34], [hand, 'hF', 0.46, 'out'], [shut - 0.6, 'hF', 0], [shut - 0.34, 'hL', 0.24], [shut, 'hC', 0.32, 'io'], [T1 - 0.2, 'hC', 0], [T1 + 0.05, 'hc', 0.22], [come, 'hc', 0], [come + 0.4, 'hC', 0.36], [T5, 'hP', T5 - come - 0.42, 'io'], [T5 + 0.22, 'hP', 0], [open + 0.1, 'hO', 0.36, 'out'], [bk - 0.2, 'hO', 0], [bk + 0.2, 'hS', 0.38], [bk + 0.6, 'idle', 0.38]];
  const sky = { big: true, ranged: true, tdhM: 'sky' };
  sfkSet(F, a, K, [...rfeAll(F, a, T1, Object.assign({ str: 0.56, wt: 11, tdhI: 0 }, sky)), ...[T2, T3, T4].map((t, i) => sfkB(a, t, W[i], Object.assign({ str: 0.7, wt: 11, tdhI: i + 1 }, sky))), ...rfeAll(F, a, T5, Object.assign({ str: 1.3, wt: 20, tdhI: 4, tdhEnd: 1 }, sky))], { m: 'sky', fin: true, k: tdhK4(u), tm: 1, W, T: [T1, T2, T3, T4, T5], hand, in0, in1, shut, come, open, sun, bk, R0: sfkRow(F), P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 99, dur: 0.1 } }); tdhAfter(a, bk - T5 + 0.95);
}
const TDH_B1 = [{ at: 1.9, input: 'guard', wt: 12, str: 1, big: true, keys: [] }];
// (they stay where they are, and it goes to somebody else)
const tdhM = (name, plan, o) => Object.assign({ name, who: 'thunderhead', ranged: true, delay: 1, camTall: 230, carryAll: true, prep: (F, a) => { plan(F, a); if (a.sf.m !== 'step') for (const b of a.blows) b.sfkFor = null; }, lead: [], blows: TDH_B1, tail: [], end: 1.3 }, o);
Object.assign(MOVES, {
  tdhFist: tdhM('Fist', tdhFistPlan), tdhStep: tdhM('Stairs', tdhStepPlan), tdhWall: tdhM('Wall', tdhWallPlan, { spread: 'row', carryAll: true }), tdhRain: tdhM('Rain', tdhRainPlan, TDH_ROW),
  tdhGather: { name: 'Breathes In', who: 'thunderhead', bare: true, noCounter: true, ranged: true, delay: 0.7, camTall: 230, prep: tdhGatherPlan, lead: [[0.05, 'daze', 0], [0.6, 'in', 0.5], [0.85, 'in', 0], [1.7, 'up', 0.7], [2.05, 'up', 0], [2.5, 'idle', 0.42]], blows: [], tail: [], end: 2.6 },
  tdhWeather: tdhM('WEATHER', tdhSkyPlan, Object.assign({}, TDH_ROW, { delay: 1.2, end: 4 })),
});
KITS.thunderhead = { name: 'The Thunderhead', art: 'thunderhead', elite: true, hp: 3300, stats: { str: 82, mag: 34, def: 15, res: 16, spd: 40, eva: 0 }, stagger: 60, weak: ['wind'], resist: ['water'], immune: ['sleep'], pickY: 60, moves: ['tdhFist', 'tdhStep', 'tdhWall', 'tdhRain', 'tdhGather', 'tdhWeather'],
  ai: (F, u) => { const m = u.mem, k = tdhK4(u), two = F.living('hero').length > 1; if (!k) return sfkSay(u, 'tdhGather'); if (u.hp / u.hpMax <= TDH_LOW && !m.tdhWeather) { m.tdhWeather = true; return sfkSay(u, 'tdhWeather'); } if (!m.n) return sfkSay(u, 'tdhFist'); return sfkPick(F, u, [['tdhFist', 1.1], ['tdhStep', 1.05], ['tdhWall', k > 1 ? (two ? 1.15 : 0.6) : 0], ['tdhRain', k > 1 ? (two ? 1 : 0.8) : 0]]); } };

{
  // how much of it's gone. how: 'use' it's rained out, 'break' it's been knocked out of them. more: one more than it would've been, because you blocked all of it clean
  const less = (F, u, n, how, more) => { const k = tdhK4(u); if (!k) return; u.tdhK = Math.max(0, k - n); fightEmit(F, 'tdhLess', { unit: u, was: k, now: u.tdhK, how, more: !!more }); if (!u.tdhK) { u.tdhOut = true; fightEmit(F, 'tdhOut', { unit: u, how }); } };
  const fe0 = fightEmit; fightEmit = function (F, type, o) {
    const r = fe0.apply(this, arguments); if (!o || (type !== 'actEnd' && type !== 'land')) return r; const a = o.act, u = a && a.actor; if (!tdhIs(u) || !TDH_USES[a.id]) return r;
    if (type === 'land') { if (a.target && a.target.side === 'hero') { a.tdhHit = (a.tdhHit || 0) + 1; if (o.grade === 'clean') a.tdhCl = (a.tdhCl || 0) + 1; } }
    else if (!u.down && !u.broken) { const more = !!a.tdhHit && a.tdhCl === a.tdhHit; less(F, u, TDH_USES[a.id] + (more ? 1 : 0), 'use', more); }
    return r;
  };
  const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments); for (const u of F.units) if (tdhIs(u) && u.broken && !u.down && tdhK4(u)) less(F, u, 9, 'break'); return r; };
}
{ const load = () => {
  RFE_KINDS.add('thunderhead'); sfkFights('thunderhead', 'The Thunderhead', { low: 0.29, x: 492 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['thunderhead' + e]) FIGHTS['thunderhead' + e] = Object.assign({}, FIGHTS['thunderhead' + e], { field: 'duneslate' });
  SFK_DMG.push((F, u) => (tdhIs(u) && u.tdhOut && !u.broken ? 1.5 : 1));
  SFK_STAT.push((F, u, add) => { if (!tdhIs(u)) return; if (u.tdhOut) add('tdhOut'); else add('tdhCloud', tdhK4(u)); });
  SFK_AUTO.push((F, u, id, m, t) => (tdhIs(t) && m && m.cost > 1 ? (t.tdhOut || t.broken ? 4 : -1) : 0));
  sfkGloss([{ id: 'tdhCloud', name: 'The Cloud', icon: 'tdhCloud', short: 'How much cloud is left. Each attack uses some of it up.', full: 'Each attack uses up some of the cloud. Block every hit of one clean and it loses one more. The bigger the cloud, the harder and slower it hits. When it is gone, they take half again as much damage until their next turn.' }, { id: 'tdhOut', name: 'Rained Out', icon: 'tdhOut', short: 'They take half again as much damage until their next turn.', full: 'The cloud is gone. They take half again as much damage, and they spend their next turn getting it back.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
