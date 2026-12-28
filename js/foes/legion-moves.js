'use strict';
// THE LEGION (area 6 act 2, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with lgn.
//
// Four soldiers of wet sand, and real spears. There was a battle on this beach.
//
// THE RULE: ONE HEALTH BAR, FOUR BODIES (u.lgn). Every quarter of their health that goes, one of them comes apart, and on their next turn he gets up again. The tide's in every other round, and whoever comes apart while it's in is washed away: he stays down. Fewer of them, fewer hits.
//
//   lgnRank   Rank      as many as are standing, one after another, each in his own way                   1 to 4, wild
//   lgnWall   Shields   they shut up like a wall and walk at you. Then all of them at once               1, heavy, and the next hit on them does half
//   lgnThrow  Throw     every spear they've got                                                           1 to 4, wild, no two gaps the same
//   lgnGet    (nothing) the spears are still over by you, so they come and get them                       none
//   lgnAll    THE BEACH GETS UP   on their second or third turn. All of them, to the far end. And then the sea         4, wild, and 1 on everybody
const LGN_LOW = 0.6, lgnIs = u => !!u && u.kind === 'legion', LGN_SPOT = [[-12, 0], [30, -40], [32, 36], [80, -6]], LGN_TIGHT = [[-10, 0], [16, -42], [20, 36], [46, -6]];
// how far his body is from whoever he hits, for each of the four ways: straight in, over and down, up out of the wet, round and down
const LGN_WAYS = [{ id: 'a', r: 93 }, { id: 'b', r: 62 }, { id: 'c', r: 88 }, { id: 'd', r: 92 }];
const LGN_BT = {
  // before the first, and from each to the next
  lgnRank: [[0.0, 0.78, 0.5, 0.92], [0.3, 0.5, 0.86, 0.56], [0.12, 0.62, 0.62, 1.12]],
  // how long the wall stands there before the spears come
  lgnWall: [[0.34], [0.66], [1.05]],
  lgnThrow: [[0.0, 0.4, 0.78, 0.32], [0.24, 0.72, 0.34, 0.6], [0.1, 0.34, 0.5, 0.86]],
  lgnAll: [[0.78, 0.6, 0.72, 1.3], [0.62, 0.84, 0.56, 1.42], [0.7, 0.52, 0.86, 1.2]],
};
// q: who's in front, and who's behind him. Whoever comes apart goes to the back of it
const lgnNew = F => ({ q: [0, 1, 2, 3], up: [1, 1, 1, 1], sp: [1, 1, 1, 1], at: [null, null, null, null], tide: false, n: 0, shut: false, tight: F.units.filter(u => u.side === 'enemy').length > 1 });
const lgnOf = (F, u) => (u.lgn && u.lgn.F0 === F.seed0 ? u.lgn : u.lgn || (u.lgn = lgnNew(F)));
const lgnMen = u => (u.lgn ? u.lgn.q.filter(i => u.lgn.up[i] === 1) : []), lgnSpots = u => (u.lgn && u.lgn.tight ? LGN_TIGHT : LGN_SPOT);
const lgnB = (a, T, g, def) => sfkB(a, T, g, Object.assign({ wt: 12, big: true, ranged: true }, def));
// what comes after the last hit is hung on the last hit
function lgnAfter(a, end) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]], end: end || a.move.end }); }
// whoever's lying there gets up first. re: they're all on their feet
function lgnStart(F, a) { const u = a.actor, S = lgnOf(F, u), L = [0, 1, 2, 3].filter(i => S.up[i] === 0); for (const i of L) { S.up[i] = 1; fightEmit(F, 'lgnUp', { unit: u, i }); } return { S, re: L.length ? 0.86 : 0.06, M: lgnMen(u) }; }
// where the k-th of them stands when nothing's going on
const lgnHome = (u, k) => { const q = lgnSpots(u)[k] || [0, 0]; return { x: u.x + q[0], y: u.y + q[1] }; };
// nobody in the row is left out
function lgnWho(F, a, n) { const W = jgWho(F, a, n), R = sfkRow(F); if (n >= R.H.length) for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((x, j) => j && W.indexOf(x) !== j); if (i >= 0) W[i] = h; } return W; }
// the unit is wherever the one who's hitting is. P: [when, who gets hit, how far off he is]
function lgnUnit(a, L, o) { const P = [[0, a.actor.x, 0]]; for (const [T, g, r] of L) { const x = g.x + r, y = sfkGy(a, g, 1); P.push([Math.max(P[P.length - 1][0] + 0.02, T - 0.26), P[P.length - 1][1], P[P.length - 1][2], 'lin'], [T - 0.06, x, y, 'lin'], [T, x, y, 'lin']); } return Object.assign({ P, fl: [[0, 1]], home: { at: 0.3, dur: 0.5 } }, o); }
// RANK. T: when each of them hits. way: how. go: when he starts running
function lgnRankPlan(F, a) {
  const u = a.actor, { S, re, M } = lgnStart(F, a), n = M.length, B = jgBeat(F, a, LGN_BT.lgnRank), W = lgnWho(F, a, n), T = [], ways = n === 1 ? [3] : n === 2 ? [0, 3] : n === 3 ? [0, 1, 3] : [0, 1, 2, 3]; for (let i = 0, t = re + 1.12 + B[0]; i < n; i++) { if (i) t += B[i]; T.push(t); }
  const men = M.map((m, k) => { const h = lgnHome(u, k), w = LGN_WAYS[ways[k]], X = W[k].x + w.r, d = Math.hypot(X - h.x, W[k].y - h.y), run = clamp(d / 330, 0.4, 0.78); return { m, k, w: ways[k], T: T[k], go: T[k] - run - 0.34, run, x0: h.x, y0: h.y, X, Y: W[k].y + 1, g: W[k] }; });
  sfkSet(F, a, [[re + 0.4, 'guard', 0.3], [T[n - 1], 'guard', 0]], T.map((t, i) => lgnB(a, t, W[i], { str: [0.5, 0.5, 0.5, 0.56][i] + (n < 3 ? 0.14 : 0), wt: 11 + i, lgn: 'rank', lgnI: i, lgnW: ways[i] })), lgnUnit(a, T.map((t, i) => [t, W[i], LGN_WAYS[ways[i]].r]), { m: 'rank', re, men, W, T })); lgnAfter(a, 1.55);
}
// SHIELDS. up: they've got them, lk: it's shut, wa, wb: they're walking
function lgnWallPlan(F, a) {
  const u = a.actor, g = sfkOne(a), { S, re, M } = lgnStart(F, a), n = M.length, B = jgBeat(F, a, LGN_BT.lgnWall), up = re + 0.62, lk = up + 0.42, wa = lk + 0.06, st = 4, wb = wa + st * 0.36, T = wb + B[0] + 0.12, R = n > 1 ? [[74, -12, 0], [76, 12, 0], [98, -23, 1], [102, 22, 1]] : [[74, 2, 0]];
  const men = M.map((m, k) => { const h = lgnHome(u, k); return { m, k, T, x0: h.x, y0: h.y, X: g.x + R[k][0], Y: g.y + R[k][1], back: R[k][2] }; });
  sfkSet(F, a, [[re + 0.3, 'guard', 0.2], [T, 'guard', 0]], [lgnB(a, T, g, { str: 0.94 + 0.22 * n, wt: 20, lgn: 'wall', lgnI: 0 })], lgnUnit(a, [[T, g, 74]], { m: 'wall', re, up, lk, wa, wb, st, men, W: [g], T: [T], home: { at: 0.5, dur: 1 } })); lgnAfter(a, 1.75);
}
// THROW. fly: how long one's in the air. at: where it's stuck after
const LGN_FLY = 0.3;
function lgnThrowPlan(F, a) {
  const u = a.actor, { S, re, M } = lgnStart(F, a), n = M.length, B = jgBeat(F, a, LGN_BT.lgnThrow), W = lgnWho(F, a, n), T = []; for (let i = 0, t = re + 1.28 + B[0]; i < n; i++) { if (i) t += B[i]; T.push(t); }
  const men = M.map((m, k) => { const h = lgnHome(u, k), g = W[k], q = F.rng(), z = W.slice(0, k).filter(x => x === g).length; return { m, k, T: T[k], x0: h.x, y0: h.y, X: h.x - 26, Y: h.y, g, at: { x: g.x - 50 - 15 * q - 17 * z, y: g.y - 9 + 6 * z, a: 34 + 12 * q }, at2: { x: g.x + 40 + 22 * q + 14 * z, y: g.y - 7 + 5 * z, a: 62 + 14 * q } }; });
  sfkSet(F, a, [[re + 0.4, 'guard', 0.3], [T[n - 1], 'guard', 0]], T.map((t, i) => lgnB(a, t, W[i], { str: 0.48 + (n < 3 ? 0.14 : 0), wt: 11, lgn: 'throw', lgnI: i })), lgnUnit(a, [], { m: 'throw', re, men, W, T, home: { at: 0.1, dur: 0.1 } })); lgnAfter(a, 1.3);
}
// they come and get them
function lgnGetPlan(F, a) {
  const u = a.actor, { S, re, M } = lgnStart(F, a), L = M.filter(m => !S.sp[m]), end = re + 3.3;
  const men = M.map((m, k) => { const h = lgnHome(u, k), q = S.at[m]; return { m, k, x0: h.x, y0: h.y, X: q ? q.x + 27 : h.x, Y: q ? q.y : h.y, gone: !!q, go: re + 0.1 + 0.12 * k, pull: re + 1.42 + 0.1 * k }; });
  const K = [[0.2, 'idle', 0.2], [end, 'idle', 0]]; a.sf = lgnUnit(a, [], { m: 'get', re, men, got: L, T: [], K, home: { at: 0.05, dur: 0.05 } }); jgLead(a, K); a.move = Object.assign({}, a.move, { end });
}
// THE BEACH GETS UP. b: the three times they knock on the sand. hs: all of them are up, and it's quiet. lo: spears down. go: they run. T: one rank each. TF: the sea. out: there's nothing left of it
function lgnAllPlan(F, a) {
  const u = a.actor, { S, re, M } = lgnStart(F, a), B = jgBeat(F, a, LGN_BT.lgnAll), W = lgnWho(F, a, 4), R = sfkRow(F), b = [re + 0.78, re + 1.46, re + 2.06], hs = re + 3.72, lo = hs + 0.62, go = lo + 0.42, T0 = go + 1.12, T = [T0, T0 + B[0], T0 + B[0] + B[1], T0 + B[0] + B[1] + B[2]], TF = T[3] + B[3], out = TF + 3.1;
  const men = M.map((m, k) => { const h = lgnHome(u, k); return { m, k, x0: h.x, y0: h.y }; }), D = (str, wt, i) => ({ str, wt, lgn: 'all', lgnI: i });
  sfkSet(F, a, [[re + 0.3, 'idle', 0.2], [T[3], 'idle', 0]], T.map((t, i) => lgnB(a, t, W[i], D([0.38, 0.42, 0.46, 0.52][i], 11 + i, i))).concat(rfeAll(F, a, TF, D(0.95, 26, 4))), lgnUnit(a, [[T[0], W[0], 92], [T[1], W[1], 92], [T[2], W[2], 92], [T[3], W[3], 92], [TF, { x: R.cx, y: R.cy }, 122]], { m: 'all', fin: true, re, men, b, hs, lo, go, W, T, TF, out, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy }, H0: R.H.slice().sort((p, q) => p.y - q.y), home: { at: 0.6, dur: 0.6 } }));
  for (const e of a.blows) e.sfkFor = null; lgnAfter(a, out - TF + 0.3);
}
const lgnM = (name, plan, o) => Object.assign({ name, who: 'legion', ranged: true, delay: 1, camTall: 128, prep: plan, lead: [], blows: [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], tail: [], end: 1.6, carryAll: true }, o), LGN_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  lgnRank: lgnM('Rank', lgnRankPlan, LGN_ROW), lgnWall: lgnM('Shields', lgnWallPlan), lgnThrow: lgnM('Throw', lgnThrowPlan, LGN_ROW), lgnGet: lgnM('Pick Them Up', lgnGetPlan, { blows: [], bare: true, end: 3.4 }),
  lgnAll: lgnM('THE BEACH GETS UP', lgnAllPlan, Object.assign({ delay: 1.2, end: 3.4 }, LGN_ROW)),
});
KITS.legion = { name: 'The Legion', art: 'legion', hp: 1850, stats: { str: 74, mag: 30, def: 24, res: 20, spd: 35, eva: 0 }, stagger: 48, weak: ['water'], resist: ['earth'], pickY: 60, moves: ['lgnRank', 'lgnWall', 'lgnThrow', 'lgnGet', 'lgnAll'],
  ai: (F, u) => { const m = u.mem, S = lgnOf(F, u); if ([0, 1, 2, 3].some(i => S.up[i] >= 0 && !S.sp[i])) return sfkSay(u, 'lgnGet'); if (!m.lgnA && (u.hp <= u.hpMax * LGN_LOW || m.n > 1 || (m.n === 1 && F.rng() < 0.85))) { m.lgnA = 1; return sfkSay(u, 'lgnAll'); } return sfkPick(F, u, [['lgnRank', m.n ? 1.1 : 2], ['lgnWall', 1], ['lgnThrow', 1], ['lgnAll', m.lgnA && sfkAgo(u, 'lgnAll') > 5 ? 1 : 0]]); } };

// ---------------------------------------------------------------- four bodies
// which quarter of their health they're in: 4 when nothing's happened yet, 0 when it's over
const lgnQ = (u, hp) => Math.ceil(hp / u.hpMax * 4 - 1e-6);
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (lgnIs(u)) u.lgn = lgnNew(F); return F; };
  // a quarter's gone: whoever's in front comes apart. There's always one of them left standing
  const h0 = fightHurt; fightHurt = function (F, u, d) {
    if (!lgnIs(u) || !(d > 0)) return h0.apply(this, arguments); const S = lgnOf(F, u), q0 = lgnQ(u, u.hp), shut = S.shut, r = h0.apply(this, arguments); if (shut) { S.shut = false; fightEmit(F, 'lgnOpen', { unit: u }); }
    if (!u.down && u.hp > 0) for (let q = q0 - lgnQ(u, u.hp); q > 0; q--) { const M = lgnMen(u); if (M.length < 2) break; S.up[M[0]] = S.tide ? -1 : 0; S.q = S.q.filter(i => i !== M[0]).concat(M[0]); fightEmit(F, 'lgnDown', { unit: u, i: M[0], wet: S.tide }); } return r;
  };
  // the sea comes and goes after every turn of theirs
  const ea0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, r = ea0.apply(this, arguments); if (!a || !lgnIs(a.actor) || a.actor.down || a.free || !a.sf || !a.sf.m) return r; const u = a.actor, S = lgnOf(F, u), m = a.sf.m;
    if (m === 'throw') for (const o of a.sf.men) { const b = a.blows[o.k]; S.sp[o.m] = 0; S.at[o.m] = b && (b.grade === 'clean' || b.grade === 'dodge') ? o.at2 : o.at; } if (m === 'get') for (const i of a.sf.got) { S.sp[i] = 1; S.at[i] = null; } if (m === 'wall') { S.shut = true; fightEmit(F, 'lgnShut', { unit: u }); }
    S.n++; const on = m === 'all' ? false : S.n % 2 === 1; if (m === 'all') S.n = 0; if (on !== S.tide) { S.tide = on; fightEmit(F, 'lgnTide', { unit: u, on }); } return r;
  };
}
{ const load = () => {
  RFE_KINDS.add('legion'); sfkFights('legion', 'The Legion', { low: 0.5, enemies: [{ kind: 'legion', x: 452, y: FIGHT_Y }] }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['legion' + e]) FIGHTS['legion' + e] = Object.assign({}, FIGHTS['legion' + e], { field: 'lastbeach' });
  SFK_DMG.push((F, u) => (lgnIs(u) && u.lgn && u.lgn.shut ? 0.5 : 1)); SFK_STAT.push((F, u, add) => { if (!lgnIs(u) || !u.lgn) return; add('lgnMen', lgnMen(u).length); if (u.lgn.shut) add('lgnShut'); if (u.lgn.tide) add('lgnTide'); });
  // the computer waits for the water with its big hits, and doesn't waste one on the shields
  SFK_AUTO.push((F, u, id, m, t) => (!lgnIs(t) || !t.lgn ? 0 : (t.lgn.shut ? -2 * (m.cost || 0) : 0) + (t.lgn.tide ? 1 : 0)));
  sfkGloss([{ id: 'lgnMen', name: 'Soldiers', icon: 'lgnMen', short: 'How many of them are standing.', full: 'Each quarter of their health you take breaks one soldier. He gets up again on their next turn, unless the tide is in when he breaks. Fewer soldiers means fewer hits.' }, { id: 'lgnTide', name: 'Tide In', icon: 'lgnTide', short: 'A soldier who breaks now stays down.', full: 'The sea is around their feet. A soldier who breaks while the tide is in gets washed away and stays down.' }, { id: 'lgnShut', name: 'Shields Up', icon: 'lgnShut', short: 'The next hit does half.', full: 'The Legion has closed its shields. The next hit does half, and then they open.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
