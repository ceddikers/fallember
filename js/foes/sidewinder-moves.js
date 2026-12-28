'use strict';
// THE SIDEWINDER (area 6 act 2, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with sdw.
//
// A real horned viper, ten meters of it. It goes into the sand in one place and comes out in another.
//
// THE RULE: THE RIPPLE IS ALWAYS TRUE. Under the sand it's a ripple, and where the ripple is, it is. A bite nobody blocks is poison. A bite blocked clean leaves it stretched right out on the sand (u.sdwOut): SDW_WEAK as much until its next turn, when it coils up again.
//
//   sdwHit     Strike       out of the S                                                    1, heavy, and poison
//   sdwInOut   In and Out   into the sand, up over one of you, round, and up behind one      2, the second's a bite
//   sdwOver    Over You     sideways across all of you, one loop of it after another         3, wild
//   sdwAll     THE DUNE     on its second or third turn. That whole skyline was its back          the ridge on everybody, the tail on one, two fangs, and the rest of it on everybody
const SDW_WEAK = 1.5, SDW_LOW = 0.6, SDW_BANE = { id: 'poison', n: 3 }, sdwIs = u => !!u && u.kind === 'sidewinder';
const SDW_BT = {
  // how long it stays drawn back
  sdwHit: [[0.6], [1.1], [1.5]],
  // from when it's in the sand to when it's over you, and from there to when it's behind you
  sdwInOut: [[0.66, 1.02], [1.06, 0.78], [0.82, 1.34]],
  // from when it's there to the first loop, and between them
  sdwOver: [[0.5, 0.62, 0.94], [0.84, 0.96, 0.56], [0.66, 0.54, 0.8]],
  // the ridge to the tail, the tail to the first fang, that to the second, and that to the end of it
  sdwAll: [[1.24, 1.3, 0.58, 2.3], [1.56, 1.06, 0.9, 2.02], [1.06, 1.5, 0.7, 2.6]],
};
const sdwB = (a, T, g, def) => sfkB(a, T, g, Object.assign({ wt: 12, big: true, ranged: true }, def));
// what comes after the last hit is hung on the last hit
function sdwAfter(a, end) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]], end: end || a.move.end }); }

// STRIKE. up: it's drawn right back into the S, and it goes on drawing back. T: the fangs are in one of you
function sdwHitPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, SDW_BT.sdwHit), g = sfkOne(a), up = 0.46, T = up + B[0] + 0.1, gy = sfkGy(a, g, 3), K = [[up, 'cS', 0.42], [T - 0.1, 'cT', B[0]], [T - 0.004, 'bt', 0.09, 'in'], [T + 0.3, 'bt', 0], [T + 0.9, 'idle', 0.5]];
  sfkSet(F, a, K, [sdwB(a, T, g, { str: 1.3, wt: 17, sdw: 'bite', inflict: SDW_BANE })], { P: [[0, u.x, 0], [T - 0.1, u.x, 0], [T - 0.004, g.x + 56, gy, 'in'], [T + 0.3, g.x + 56, gy, 'lin'], [T + 0.8, u.x, 0]], fl: [[0, 1]], home: { at: 0.81, dur: 0.01 }, m: 'hit', up, T: [T], W: [g], X0: u.x, out: T + 0.92 }); sdwAfter(a, 1.2);
}
// IN AND OUT. go: its head's in the sand, and the rest goes in after it. T0: it's up, over one of you, and in again behind them. T1: it's up behind somebody. bk: its head's back where it lives, and the rest comes up after that
function sdwInOutPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, SDW_BT.sdwInOut), W = jgWho(F, a, 2), go = 0.62, T0 = go + B[0], T1 = T0 + B[1], dn = T1 + 0.52, bk = T1 + 1.02, out = bk + 0.72, g0 = W[0], g1 = W[1], y0 = sfkGy(a, g0, 3), y1 = sfkGy(a, g1, 3);
  const K = [[go - 0.2, 'dv', 0.4], [go, 'dv', 0], [T1 + 0.4, 'dv', 0], [out, 'idle', 0.1]];
  sfkSet(F, a, K, [sdwB(a, T0, g0, { str: 0.72, wt: 13, sdw: 'over' }), sdwB(a, T1, g1, { str: 0.9, wt: 15, sdw: 'bite', inflict: SDW_BANE })], { P: [[0, u.x, 0], [go, u.x, 0], [T0 - 0.08, g0.x + 60, y0], [T0 - 0.004, g0.x + 38, y0, 'in'], [T0 + 0.3, g0.x + 20, y0, 'lin'], [T1 - 0.12, g1.x - 74, y1], [T1 - 0.004, g1.x - 42, y1, 'in'], [T1 + 0.34, g1.x - 42, y1, 'lin'], [bk, u.x, 0]], fl: [[0, 1], [T0 + 0.4, 0], [bk - 0.2, 1]], home: { at: out - T1, dur: 0.01 }, m: 'in', go, T: [T0, T1], W, dn, bk, out, X0: u.x }); sdwAfter(a, out - T1 + 0.2);
}
// OVER YOU. go: it's off the coil and coming, sideways. T: a loop of it comes down on one of you, each time another loop. dn: it lets itself down into the sand on the far side. bk, out: as before
function sdwOverPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, SDW_BT.sdwOver), W = jgWho(F, a, 3), go = 0.42, at = 1.24, T = [at + B[0]]; T.push(T[0] + B[1], T[0] + B[1] + B[2]); const dn = T[2] + 0.5, bk = T[2] + 1.36, out = bk + 0.72, R = sfkRow(F), X = R.cx + 58, Y = clamp(R.cy - u.y, -40, 40);
  const K = [[go - 0.1, 'ps', 0.3], [go, 'ps', 0], [T[2] + 0.4, 'ps', 0], [out, 'idle', 0.1]];
  sfkSet(F, a, K, T.map((t, i) => sdwB(a, t, W[i], { str: [0.5, 0.5, 0.56][i], wt: 12 + i, sdw: 'loop', sdwI: i })), { P: [[0, u.x, 0], [go, u.x, 0], [at, X + 16, Y], [T[2] + 0.34, X - 20, Y, 'lin'], [bk, u.x, 0]], fl: [[0, 1]], home: { at: out - T[2], dur: 0.01 }, m: 'over', go, at, T, W, dn, bk, out, X0: u.x, R0: { cx: R.cx, cy: R.cy, H: R.H } }); for (const b of a.blows) b.sfkFor = null; sdwAfter(a, out - T[2] + 0.2);
}
// THE DUNE. go: it's in, and it doesn't come out. rp: the ripple, away from you, up the beach and under the gate, and it stops (st). hv: the skyline moves. ey: an eye opens in it. T: the ridge, the tail, a fang, the other. up: it's all of it out, and it's looking at you. TF: back into the beach, through the middle of you
function sdwAllPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, SDW_BT.sdwAll), W = jgWho(F, a, 3), R = sfkRow(F), go = 0.62, st = 3.1, hv = 3.8, ey = 5.0, T0 = 7.3, T = [T0, T0 + B[0], T0 + B[0] + B[1], T0 + B[0] + B[1] + B[2]], TF = T[3] + B[3], out = TF + 3.1, bk = out - 0.72, D = (str, wt, i, sdw) => ({ str, wt, sdw, sdwI: i });
  for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((x, j) => j && W.indexOf(x) !== j); if (i >= 0) W[i] = h; }          // (nobody's left out)
  const K = [[go - 0.2, 'dv', 0.4], [go, 'dv', 0], [bk, 'dv', 0], [out, 'idle', 0.1]];
  sfkSet(F, a, K, rfeAll(F, a, T[0], D(0.46, 15, 0, 'ridge')).concat([sdwB(a, T[1], W[0], D(0.5, 15, 1, 'tail')), sdwB(a, T[2], W[1], D(0.46, 14, 2, 'fang')), sdwB(a, T[3], W[2], D(0.46, 14, 3, 'fang'))], rfeAll(F, a, TF, D(0.9, 26, 4, 'all'))), { P: [[0, u.x, 0], [go + 0.4, u.x, 0], [hv, R.cx + 200, 0], [T[0] - 0.3, R.cx + 120, 0], [TF - 0.1, R.cx + 110, 0], [TF + 0.4, R.cx + 80, 0], [bk, u.x, 0]], fl: [[0, 1]], home: { at: out - TF, dur: 0.01 }, m: 'all', fin: true, go, st, hv, ey, T, TF, W, bk, out, X0: u.x, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy } });
  for (const b of a.blows) b.sfkFor = null; sdwAfter(a, out - TF + 0.3);
}
const sdwM = (name, plan, o) => Object.assign({ name, who: 'sidewinder', ranged: true, delay: 1, camTall: 112, prep: plan, lead: [], blows: [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], tail: [], end: 1.6, carryAll: true }, o), SDW_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  sdwHit: sdwM('Strike', sdwHitPlan), sdwInOut: sdwM('In and Out', sdwInOutPlan, SDW_ROW), sdwOver: sdwM('Over You', sdwOverPlan, SDW_ROW),
  sdwAll: sdwM('THE DUNE', sdwAllPlan, Object.assign({ delay: 1.2, end: 2.6, holdPc: true }, SDW_ROW)),
});
KITS.sidewinder = { name: 'The Sidewinder', art: 'sidewinder', hp: 1800, stats: { str: 74, mag: 30, def: 24, res: 16, spd: 40, eva: 0 }, stagger: 44, weak: ['frost'], resist: ['fire'], immune: ['poison'], pickY: 52, moves: ['sdwHit', 'sdwInOut', 'sdwOver', 'sdwAll'],
  ai: (F, u) => { const m = u.mem; if (!m.sdwA && (u.hp <= u.hpMax * SDW_LOW || m.n > 1 || (m.n === 1 && F.rng() < 0.85))) { m.sdwA = 1; return sfkSay(u, 'sdwAll'); } return sfkPick(F, u, [['sdwHit', 1.1], ['sdwInOut', m.n ? 1 : 2], ['sdwOver', 1], ['sdwAll', m.sdwA && sfkAgo(u, 'sdwAll') > 4 ? 1 : 0]]); } };

// ---------------------------------------------------------------- lying there stretched out
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (sdwIs(u)) u.sdwOut = false; return F; };
  // its turn: it's coiled up again
  const fs0 = fightStart; fightStart = function (F, u) { if (sdwIs(u) && u.sdwOut) { u.sdwOut = false; fightEmit(F, 'sdwCoil', { unit: u }); } return fs0.apply(this, arguments); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const r = fr0.apply(this, arguments), d = b && (b.def || b); if (!(a && d && sdwIs(a.actor) && d.sdw === 'bite')) return r;
    if (b.grade === 'clean') { if (!a.actor.down && !a.actor.sdwOut) { a.actor.sdwOut = true; fightEmit(F, 'sdwOut', { unit: a.actor }); } } return r; };
}
{ const load = () => {
  RFE_KINDS.add('sidewinder'); sfkFights('sidewinder', 'The Sidewinder', { low: 0.45, enemies: [{ kind: 'sidewinder', x: 486, y: FIGHT_Y }] }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['sidewinder' + e]) FIGHTS['sidewinder' + e] = Object.assign({}, FIGHTS['sidewinder' + e], { field: 'lastbeach' });
  SFK_DMG.push((F, u) => (sdwIs(u) && u.sdwOut ? SDW_WEAK : 1)); SFK_STAT.push((F, u, add) => { if (sdwIs(u) && u.sdwOut) add('sdwOut'); });
  SFK_AUTO.push((F, u, id, m, t) => (sdwIs(t) && t.sdwOut ? 3 : 0));
  sfkGloss([{ id: 'sdwOut', name: 'Stretched Out', icon: 'sdwOut', short: 'It takes half again as much until its next turn.', full: 'Its bite was blocked clean, so it is lying stretched out on the sand. It takes half again as much until its next turn, when it coils up again.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
