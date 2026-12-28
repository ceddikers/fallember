'use strict';
// THE STRUCK (area 6 act 2, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with skk.
//
// A lancer who was hit by lightning once, and it never left.
//
// THE RULE: GLASS TREES (u.skkO: which places have one, in the order they grew). Where its lightning lands a tree of glass grows out of the sand, three at most. Every one that's standing is one more hit in whatever it does next, because it jumps from one to the next.
// Block the last hit clean and the tree it came from breaks. It came down as a bolt, so there's one from the start.
//
//   skkHit     Strike   out of the fork into one of you, on into the ground, and from tree to tree              1, and 1 for each tree
//   skkGo      Go       it goes itself: from tree to tree, and out of the last one lance first                    2, and 1 for each tree
//   skkUnder   Ground   the fork goes into the sand and it runs under the wet                                     3, wild, and 1 for each tree
//   skkAll     IT NEVER LEFT   with three of them up, or on its second or third turn                                  5, each from another side, and 1 on everybody. There isn't one left standing after it
const SKK_MAX = 3, SKK_LOW = 0.6, SKK_SPOT = [[346, 230], [112, 262], [384, 350]], skkIs = u => !!u && u.kind === 'struck', skkCount = u => (u.skkO || []).length;
const SKK_BT = {
  // how long it holds it, and what's between the trees
  skkHit: [[0.52, 0.64, 0.54, 0.86], [0.98, 0.9, 0.5, 0.56], [1.46, 0.6, 0.86, 0.5]],
  // before it goes, from tree to tree, before it comes out, and from the one to the other
  skkGo: [[0.34, 0.62, 0.62, 0.84], [0.72, 0.5, 0.94, 0.56], [0.5, 0.84, 0.72, 0.66]],
  // from when it's in the sand, between the three, and then the trees
  skkUnder: [[0.66, 0.86, 0.54, 0.7, 0.54], [0.94, 0.56, 0.98, 0.58, 0.84], [0.76, 0.56, 0.62, 0.92, 0.6]],
  // between the five, how long it's dark for, and how long it hangs there
  skkAll: [[0.66, 0.94, 0.56, 0.8, 1.16, 1.04], [0.92, 0.56, 0.7, 1.02, 1.4, 0.8], [0.58, 0.7, 1.06, 0.62, 1.02, 1.3]],
};
const skkB = (a, T, g, def) => sfkB(a, T, g, Object.assign({ wt: 10, big: true, ranged: true }, def));
// what comes after the last hit is hung on the last hit
function skkAfter(a, end) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]], end: end || a.move.end }); }
const skkSf = (a, o) => Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.05, dur: 0.01 } }, o);
// one out of each tree, one after another. T0: when the last thing happened. Back: { O which trees, H when, B the blows, W who }
function skkJumps(F, a, T0, G, W, str) { const O = a.actor.skkO.slice(0, SKK_MAX), H = [], B = []; let t = T0; O.forEach((i, j) => { t += G[j % G.length]; H.push(t); B.push(skkB(a, t, W[j], { str, wt: 9 + j, skk: 'tree', skkT: i, skkJ: j })); }); return { O, H, B, W: W.slice(0, O.length) }; }
// somewhere there isn't one yet
const skkFree = u => { const L = [0, 1, 2].filter(i => !u.skkO.includes(i)); return u.skkO.length < SKK_MAX && L.length ? L[0] : -1; };
function skkGrow(F, u, i, at) { if (i < 0) return; const go = () => { if (u.down || u.skkO.includes(i) || u.skkO.length >= SKK_MAX) return; u.skkO.push(i); fightEmit(F, 'skkGrow', { unit: u, i }); }; if (at == null) go(); else se5Due(F, at, go); }
function skkBreak(F, u, i) { const j = u.skkO.indexOf(i); if (j < 0) return; u.skkO.splice(j, 1); fightEmit(F, 'skkBreak', { unit: u, i }); }

// STRIKE. up: it's drawn back. The arc climbs the fork, over and over, and the last time it doesn't stop at the top
function skkHitPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, SKK_BT.skkHit), n = skkCount(u), W = jgWho(F, a, 1 + n), up = 0.44, T = up + B[0] + 0.1, J = skkJumps(F, a, T, B.slice(1), W.slice(1), 0.42), nw = skkFree(u), K = [[up, 'wS', 0.4], [T - 0.1, 'wS', 0], [T - 0.005, 'tS', 0.095, 'in'], [T + 0.2, 'tJ', 0.1, 'out'], [T + 0.34, 'tJ', 0]];
  J.H.forEach((h, j) => { K.push([h - 0.14, j % 2 ? 'jB' : 'jA', 0.16], [h, j % 2 ? 'jA' : 'jB', 0.09, 'in'], [h + 0.12, j % 2 ? 'jA' : 'jB', 0]); }); const z = J.H.length ? J.H[J.H.length - 1] : T; K.push([z + 0.34, J.H.length ? (J.H.length % 2 ? 'jB' : 'jA') : 'tJ', 0], [z + 0.84, 'idle', 0.44]);
  sfkSet(F, a, K, [skkB(a, T, W[0], { str: 1.12, wt: 16, skk: 'hit' })].concat(J.B), skkSf(a, { m: 'hit', up, W, T: [T].concat(J.H), O: J.O, H: J.H, nw, to: { x: W[0].x + 2, y: W[0].y - 24 } })); skkGrow(F, u, nw, a.t0 + T + 0.06); skkAfter(a, 1.05);
}
// GO. go: it's gone. ot: it's out again. T: the fork's in one of you, and then what's in the fork is
function skkGoPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, SKK_BT.skkGo), n = skkCount(u), g = sfkOne(a), W = jgWho(F, a, n), go = 0.42 + B[0], J = skkJumps(F, a, go + 0.16 - B[1] + 0.34, [B[1], 0.56, B[1] * 0.9], W, 0.36), z = n ? J.H[n - 1] : go + 0.5, ot = z + B[2] - 0.24, T0 = ot + 0.38, T1 = T0 + B[3], nw = skkFree(u), cx = g.x + 97, gy = sfkGy(a, g, 3), O = J.O, last = n ? SKK_SPOT[O[n - 1]] : [g.x + 96, g.y - 40], side = last[0] < g.x ? 0 : 1, X = side ? cx : g.x - 97, x0 = n ? last[0] : g.x + (side ? 176 : -176), y0 = n ? last[1] - u.y : gy, h0 = n ? 12 : 190, hm = T1 + 0.56;
  const K = [[0.36, 'gC', 0.32], [go - 0.06, 'gC', 0], [go, 'gX', 0.05], [go + 0.03, 'hd', 0], [ot - 0.004, 'hd', 0], [ot, 'lA', 0], [T0 - 0.1, 'lA', 0], [T0 - 0.004, 'lB', 0.09, 'in'], [T0 + 0.16, 'lC', 0.12], [T1 - 0.16, 'lC', 0], [T1 - 0.1, 'lE', 0.08], [T1 - 0.004, 'lD', 0.08, 'in'], [T1 + 0.3, 'lD', 0], [hm - 0.08, 'gC', 0.2], [hm, 'gX', 0.05], [hm + 0.02, 'hd', 0], [hm + 0.12, 'hd', 0], [hm + 0.121, 'gC', 0], [hm + 0.3, 'gC', 0], [hm + 0.66, 'idle', 0.34]];
  const P = [[0, u.x, 0], [go + 0.05, u.x, 0], [go + 0.06, x0, y0, 'lin', h0], [ot, x0, y0, 'lin', h0], [ot + 0.2, lerp(x0, X, n ? 0.4 : 0.3), lerp(y0, gy, 0.4), 'out', n ? 92 : h0 - 50], [T0 - 0.1, lerp(x0, X, 0.55), lerp(y0, gy, 0.6), 'lin', n ? 88 : h0 - 74], [T0 - 0.004, X, gy, 'in', 9], [T0 + 0.1, X, gy, 'lin', 0], [hm + 0.05, X, gy, 'lin', 0], [hm + 0.06, u.x, 0, 'lin', 0]];
  sfkSet(F, a, K, J.B.concat([skkB(a, T0, g, { str: 0.74, wt: 14, skk: 'out' }), skkB(a, T1, g, { str: 0.82, wt: 15, skk: 'burn', skkT: n ? O[n - 1] : -1 })]), { P, fl: [[0, 1], [go + 0.05, side ? 1 : 0], [hm + 0.055, 1]], home: { at: hm - T1 + 0.1, dur: 0.02 }, m: 'go', go, ot, W, H: J.H, O, T: J.H.concat([T0, T1]), T0, T1, g, side, hm, nw, src: { x: x0, y: u.y + y0, h: h0 } }); skkGrow(F, u, nw, a.t0 + T1 + 0.06); skkAfter(a, 1.4);
}
// GROUND. dn: it's in the sand, and all of its light goes down after it
function skkUnderPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, SKK_BT.skkUnder), n = skkCount(u), W = jgWho(F, a, 3 + n), dn = 0.56, T = [dn + B[0]]; T.push(T[0] + B[1], T[0] + B[1] + B[2]); const J = skkJumps(F, a, T[2], [B[3], B[4], 0.6], W.slice(3), 0.38), nw = skkFree(u), A = T.concat(J.H), z = A[A.length - 1], K = [[0.38, 'uW', 0.34], [dn - 0.07, 'uW', 0], [dn, 'uT', 0.07, 'in'], [dn + 0.24, 'uP', 0.18], [T[0] - 0.12, 'uP', 0]];
  A.forEach((h, j) => K.push([h - 0.04, 'uQ', 0.1], [h + 0.02, 'uT', 0.05, 'in'], [h + 0.2, 'uP', 0.16])); K.push([z + 0.42, 'uP', 0], [z + 0.62, 'uO', 0.18], [z + 0.98, 'idle', 0.34]);
  sfkSet(F, a, K, T.map((t, i) => skkB(a, t, W[i], { str: [0.5, 0.5, 0.56][i], wt: 11 + i, skk: 'under', skkI: i })).concat(J.B), skkSf(a, { m: 'under', dn, W, T: A, T3: T, H: J.H, O: J.O, nw })); skkGrow(F, u, nw, a.t0 + T[2] + 0.06); skkAfter(a, 1.15);
}
// IT NEVER LEFT. up: it goes up, out of the armor, into the sky. gr: they grow, right out to the gate. T: five of them. dk: they're all dark. al: they're all lit, and it's up there in the middle of them. TF: down
function skkAllPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, SKK_BT.skkAll), W = jgWho(F, a, 5), R = sfkRow(F), up = 1.5, gr = 2.7, T = [5.3]; for (let i = 0; i < 4; i++) T.push(T[i] + B[i]); const dk = T[4] + 0.42, al = T[4] + B[4], TF = al + B[5], out = TF + 2.1, jp = al - 0.5, X = R.cx + 99, Y = sfkGy(a, { y: R.cy }, 3);
  for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((x, j) => j && W.indexOf(x) !== j); if (i >= 0) W[i] = h; }          // (nobody's left out)
  const D = (str, wt, i) => ({ str, wt, skk: 'all', skkI: i }), K = [[0.5, 'rA', 0.44], [up - 0.1, 'rA', 0], [up, 'rB', 0.08, 'in'], [up + 0.36, 'rB', 0], [up + 0.86, 'mt', 0.44], [T[0] - 0.4, 'mt', 0]]; T.forEach((h, i) => K.push([h - 0.1, 'mU', 0.2], [h + 0.02, 'mt', 0.1, 'in'], [h + 0.2, 'mt', 0])); K.push([jp - 0.16, 'gC', 0.2], [jp, 'gC', 0], [jp + 0.14, 'lU', 0.12, 'out'], [al - 0.04, 'lA', 0.26], [TF - 0.16, 'lA', 0], [TF - 0.09, 'lW', 0.07], [TF - 0.004, 'lG', 0.085, 'in'], [TF + 0.34, 'lH', 0.24], [out - 0.76, 'lH', 0], [out - 0.44, 'gC', 0.24], [out - 0.36, 'gX', 0.05], [out - 0.34, 'hd', 0], [out - 0.24, 'hd', 0], [out - 0.239, 'gC', 0], [out - 0.04, 'gC', 0], [out + 0.36, 'idle', 0.36]);
  const P = [[0, u.x, 0], [jp, u.x, 0], [al - 0.04, X + 70, Y, 'out', 86], [TF - 0.1, X + 54, Y, 'lin', 80], [TF - 0.004, X, Y, 'in', 8], [TF + 0.12, X, Y, 'lin', 0], [out - 0.31, X, Y, 'lin', 0], [out - 0.3, u.x, 0, 'lin', 0]];
  sfkSet(F, a, K, W.map((g, i) => skkB(a, T[i], g, D([0.36, 0.36, 0.38, 0.38, 0.42][i], 10 + i, i))).concat(rfeAll(F, a, TF, D(0.96, 26, 5))), { P, fl: [[0, 1]], home: { at: out - TF - 0.26, dur: 0.02 }, m: 'all', fin: true, up, gr, W, T, dk, al, TF, out, jp, O: u.skkO.slice(), H: T, X, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy } });
  for (const b of a.blows) b.sfkFor = null; se5Due(F, a.t0 + TF + 0.05, () => { u.skkO.length = 0; fightEmit(F, 'skkNone', { unit: u }); }); skkAfter(a, out - TF + 0.4);
}
const skkM = (name, plan, o) => Object.assign({ name, who: 'struck', ranged: true, delay: 1, camTall: 120, prep: plan, lead: [], blows: [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], tail: [], end: 1.6, carryAll: true }, o), SKK_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  skkHit: skkM('Strike', skkHitPlan, SKK_ROW), skkGo: skkM('Go', skkGoPlan, SKK_ROW), skkUnder: skkM('Ground', skkUnderPlan, SKK_ROW),
  skkAll: skkM('IT NEVER LEFT', skkAllPlan, Object.assign({ delay: 1.2, end: 2.6 }, SKK_ROW)),
});
KITS.struck = { name: 'The Struck', art: 'struck', hp: 1700, stats: { str: 74, mag: 44, def: 22, res: 16, spd: 38, eva: 0 }, stagger: 44, weak: ['earth'], resist: ['storm'], pickY: 60, moves: ['skkHit', 'skkGo', 'skkUnder', 'skkAll'],
  ai: (F, u) => { const m = u.mem, n = skkCount(u); if ((n >= SKK_MAX && sfkAgo(u, 'skkAll') > 1) || (!m.skkA && (u.hp <= u.hpMax * SKK_LOW || m.n > 1 || (m.n === 1 && F.rng() < 0.85)))) { m.skkA = 1; return sfkSay(u, 'skkAll'); } return sfkPick(F, u, [['skkHit', m.n ? 1 : 2], ['skkGo', 1.1], ['skkUnder', 1]]); } };

// ---------------------------------------------------------------- the trees
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (skkIs(u)) u.skkO = [0]; return F; };
  // the last hit, blocked clean: that one's gone
  const fr0 = fightResolve; fightResolve = function (F, a, b) { const r = fr0.apply(this, arguments); if (a && b && skkIs(a.actor) && b.grade === 'clean' && a.actor.skkO && a.sf && a.sf.m !== 'all') { const L = Math.max(...a.blows.map(q => q.L)), i = (b.def || b).skkT; if (b.L >= L - 0.001 && i != null && i >= 0) skkBreak(F, a.actor, i); } return r; };
}
{ const load = () => {
  RFE_KINDS.add('struck'); sfkFights('struck', 'The Struck', { low: 0.45, enemies: [{ kind: 'struck', x: 494, y: FIGHT_Y }] }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['struck' + e]) FIGHTS['struck' + e] = Object.assign({}, FIGHTS['struck' + e], { field: 'lastbeach' });
  SFK_STAT.push((F, u, add) => { if (skkIs(u) && skkCount(u)) add('skkTree', skkCount(u)); });
  sfkGloss([{ id: 'skkTree', name: 'Glass Trees', icon: 'skkTree', short: 'Each one adds a hit to its next move.', full: 'Its lightning leaves a glass tree where it lands, three at most. Every tree adds a hit to its next move. Block the last hit clean and the tree it came from breaks.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
