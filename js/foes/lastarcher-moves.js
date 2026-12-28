'use strict';
// THE LAST ARCHER (area 6 act 2, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with hla.
//
// As long as they're standing there it's still night, and there are nine stars left in it.
//
// THE RULE: NINE STARS (u.hlaN). Every arrow's one of them, and it isn't up there any more. Most of them go straight up, and come down when the next of you has had a turn (u.hlaQ, hlaDrop): somebody has to block when they'd thought it was over.
// When there's none left they've got nothing to shoot, and they take HLA_WEAK as much till they've spent a turn letting the ones in their cloak go back up (hlaNone).
//
//   hlaOne    One          one goes up. Later: hlaLand                                                       1, heavy
//   hlaThree  Three        three do. Later: hlaRain                                                          3, wild
//   hlaFlat   Flat         down on one knee. This one doesn't go up. It goes along the sand                  1, very quick
//   hlaNone   Empty Hand   no stars. They have to get them back                                              nothing
//   hlaAll    THE LAST OF THEM   on their second or third turn. All that are left, in one arrow                           4, wild, and 1 on everybody
const HLA_N = 9, HLA_WEAK = 1.5, HLA_LOW = 0.6, hlaIs = u => !!u && u.kind === 'lastarcher';
const HLA_BT = {
  // from the first you see of it to when it lands
  hlaLand: [1.2, 1.62, 2.1],
  // the first, and what's between them
  hlaRain: [[1.3, 0.5, 0.86], [1.62, 0.8, 0.46], [1.24, 0.96, 0.6], [1.45, 0.44, 0.44]],
  // how long it's held
  hlaFlat: [0.4, 1.02],
  // how long there's nothing at all, what's between them, and the last one
  hlaAll: [[1.5, 0.66, 0.46, 0.9, 1.75], [1.85, 0.5, 0.78, 0.5, 1.95], [1.4, 0.92, 0.56, 0.56, 1.6]],
};
const hlaB = (a, T, g, def) => sfkB(a, T, g, Object.assign({ wt: 10, big: true, ranged: true }, def));
// what comes after the last hit is hung on the last hit
function hlaAfter(a, end) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]], end: end || a.move.end }); }
// they never leave the top of their dune, so there's only ever the one place
const hlaSf = (a, o) => Object.assign({ n0: a.actor.hlaN, P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.05, dur: 0.01 } }, o);
// a move that doesn't hit anybody
function hlaBare(F, a, K, o, end) { a.sf = hlaSf(a, o); a.sf.K = K; jgLead(a, K); a.move = Object.assign({}, a.move, { end }); }
// n of them out of the sky at fight time T, and that's the last of those
const hlaTake = (F, a, T, n) => se5Due(F, a.t0 + T, () => { const u = a.actor; if (u.down) return; u.hlaN = Math.max(0, u.hlaN - n); fightEmit(F, 'hlaStars', { unit: u, n: u.hlaN, took: n }); });
// ONE, and THREE. rc: their hand shuts on it. nk: it's on the string. up: the bow's up. fd: as far as it goes. go: gone
function hlaUpPlan(n) {
  return (F, a) => {
    const u = a.actor, rc = 0.44, nk = 0.82, up = 1.14, fd = 1.5, go = n > 1 ? 1.84 : 1.7, end = go + 0.95;
    hlaBare(F, a, [[0.36, 'pU', 0.32], [rc + 0.04, 'pU', 0], [nk, n > 1 ? 'pT3' : 'pT', 0.24, 'in'], [up, 'aU0', 0.28], [fd, 'aU1', 0.34], [go - 0.02, 'aU1', 0], [go + 0.04, 'aU2', 0.06, 'lin'], [go + 0.46, 'aU2', 0], [end, 'idle', 0.44]], { m: 'up', n, rc, nk, up, fd, go }, end);
    hlaTake(F, a, rc - 0.26, n); se5Due(F, a.t0 + go, () => { if (!u.down) (u.hlaQ = u.hlaQ || []).push({ n, g: a.target }); });
  };
}
// IT COMES DOWN. from: how far along it was when it started down (each: x from where it lands, 30 px over the top of the picture)
const hlaDown = (u, K, T) => (u.broken || u.skip ? [[0, 'daze', 0.1], [T, 'daze', 0]] : K);
function hlaLandPlan(F, a) {
  const u = a.actor, g = sfkOne(a), T = jgBeat(F, a, HLA_BT.hlaLand);
  sfkSet(F, a, hlaDown(u, [[0.4, 'dU', 0.36], [T - 0.15, 'dU', 0], [T - 0.02, 'dD', 0.13, 'in'], [T + 0.32, 'dD', 0], [T + 0.72, 'idle', 0.38]], T), [hlaB(a, T, g, { str: 1.76, wt: 18, hla: 'land' })], hlaSf(a, { m: 'land', W: [g], T: [T], from: [F.rng() < 0.62 ? 176 : -150] })); hlaAfter(a, 1.0);
}
function hlaRainPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, HLA_BT.hlaRain), W = jgWho(F, a, 3), T = [B[0], B[0] + B[1], B[0] + B[1] + B[2]], K = [[0.4, 'dU', 0.36]]; T.forEach((t, i) => K.push([t - 0.13, 'dU', i ? 0.14 : 0], [t - 0.01, 'dD', 0.1, 'in'], [t + 0.12, 'dD', 0])); K.push([T[2] + 0.32, 'dD', 0], [T[2] + 0.72, 'idle', 0.38]); const s = F.rng() < 0.5 ? 1 : -1;
  sfkSet(F, a, hlaDown(u, K, T[2]), T.map((t, i) => hlaB(a, t, W[i], { str: [0.6, 0.64, 0.72][i], wt: 10 + i, hla: 'land' })), hlaSf(a, { m: 'land', W, T, from: [150 * s, -120 * s, 186 * s] })); hlaAfter(a, 1.0);
}
// FLAT. go: off the string. It's there before you've heard it
function hlaFlatPlan(F, a) {
  const g = sfkOne(a), w = jgBeat(F, a, HLA_BT.hlaFlat), rc = 0.38, kn = 0.8, fd = 1.08, T = fd + w + 0.07;
  sfkSet(F, a, [[0.3, 'pU', 0.27], [rc + 0.03, 'pU', 0], [kn, 'fL0', 0.36], [fd, 'fL1', 0.26], [T - 0.075, 'fL1', 0], [T - 0.03, 'fL2', 0.045, 'lin'], [T + 0.42, 'fL2', 0], [T + 0.86, 'idle', 0.4]], [hlaB(a, T, g, { str: 1.62, wt: 14, hla: 'flat' })], hlaSf(a, { m: 'flat', n: 1, W: [g], T: [T], rc, nk: kn, fd, go: T - 0.065, aim: clamp(Math.atan2(g.y - 19 - (a.actor.y - 53), a.actor.x - 31 - g.x - 5) * 180 / Math.PI, -6, 32) })); hlaTake(F, a, rc - 0.26, 1); hlaAfter(a, 1.2);
}
// EMPTY HAND. no: they reach up, and there's nothing. em: they look at their hand. op: the cloak's open. The rest of it's nine stars going back up
function hlaNonePlan(F, a) {
  const u = a.actor, no = 0.56, op = 2.05; hlaBare(F, a, [[0.42, 'pU', 0.38], [no, 'pU', 0], [no + 0.14, 'pE', 0.12, 'in'], [1.2, 'em', 0.42], [1.72, 'em', 0], [op - 0.08, 'rA', 0.26], [op + 0.12, 'rB', 0.18, 'out'], [op + 0.9, 'rB', 0], [op + 1.36, 'idle', 0.42]], { m: 'none', no, op, up: 0.85 }, op + 1.4);
  for (let i = 0; i < HLA_N; i++) se5Due(F, a.t0 + op + 0.3 + 0.06 * i, () => { if (u.down) return; u.hlaN = i + 1; fightEmit(F, 'hlaStars', { unit: u, n: u.hlaN, back: true }); });
}
// THE LAST OF THEM. A: when each one that's left gets to the point of the arrow. bk: it's drawn as far as a bow goes. fd: and further. go: gone. T: five of them. ring: every column
function hlaAllPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, HLA_BT.hlaAll), W = jgWho(F, a, 4), R = sfkRow(F), n = Math.max(1, u.hlaN), rc = 0.5, nk = 0.98, bk = 1.42, go = 3.5, A = []; for (let i = 0; i < n; i++) A.push(nk + (n > 1 ? 1.62 * Math.pow(i / (n - 1), 0.86) : 0)); const fd = 3.05, T = [go + B[0]]; for (let i = 1; i < 5; i++) T.push(T[i - 1] + B[i]);
  for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((x, j) => j && W.indexOf(x) !== j); if (i >= 0) W[i] = h; }          // (nobody's left out)
  const TF = T[4], out = TF + 1.75, K = [[0.42, 'pU', 0.38], [rc + 0.04, 'pU', 0], [nk, 'bA', 0.4], [bk, 'bB', 0.42], [fd, 'bC', 1.6], [go - 0.02, 'bC', 0], [go + 0.05, 'bD', 0.07, 'lin'], [go + 0.62, 'bD', 0], [go + 1.2, 'lk', 0.5], [TF - 0.5, 'lk', 0], [TF - 0.16, 'dU', 0.34], [TF - 0.02, 'dD', 0.13, 'in'], [TF + 0.7, 'dD', 0], [out, 'em', 0.6]];
  const D = (str, wt, i) => ({ str, wt, hla: 'all', hlaI: i }); sfkSet(F, a, K, W.map((g, i) => hlaB(a, T[i], g, D([0.42, 0.42, 0.44, 0.5][i], 11 + i, i))).concat(rfeAll(F, a, TF, D(0.9, 22, 4))), hlaSf(a, { m: 'all', fin: true, n, W, rc, nk, bk, fd, go, A, T, TF, out, from: [196, -168, 232, 150], R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy } }));
  for (const b of a.blows) b.sfkFor = null; for (let i = 0; i < n; i++) hlaTake(F, a, i ? A[i] - 0.42 : rc - 0.26, 1); hlaAfter(a, out - TF + 0.4);
}
const hlaM = (name, plan, o) => Object.assign({ name, who: 'lastarcher', ranged: true, delay: 1, camTall: 196, prep: plan, lead: [], blows: [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], tail: [], end: 1.6, carryAll: true }, o), HLA_ROW = { spread: 'row', mix: true, wild: true }, HLA_NO = { bare: true, blows: [], end: 3 };
Object.assign(MOVES, {
  hlaOne: hlaM('One', hlaUpPlan(1), HLA_NO), hlaThree: hlaM('Three', hlaUpPlan(3), HLA_NO), hlaLand: hlaM('It Comes Down', hlaLandPlan), hlaRain: hlaM('They Come Down', hlaRainPlan, HLA_ROW), hlaFlat: hlaM('Flat', hlaFlatPlan), hlaNone: hlaM('Empty Hand', hlaNonePlan, Object.assign({}, HLA_NO, { delay: 0.8 })),
  hlaAll: hlaM('THE LAST OF THEM', hlaAllPlan, Object.assign({ delay: 1.2, end: 2.6 }, HLA_ROW)),
});
KITS.lastarcher = { name: 'The Last Archer', art: 'lastarcher', hp: 1700, stats: { str: 74, mag: 40, def: 15, res: 22, spd: 40, eva: 0 }, stagger: 42, weak: ['wind'], resist: ['light'], pickY: 60, moves: ['hlaOne', 'hlaThree', 'hlaFlat', 'hlaNone', 'hlaAll'],
  ai: (F, u) => { const m = u.mem, n = u.hlaN; if (n <= 0) return sfkSay(u, 'hlaNone'); if (!m.hlaA && (u.hp <= u.hpMax * HLA_LOW || m.n > 1 || (m.n === 1 && F.rng() < 0.85))) { m.hlaA = 1; return sfkSay(u, 'hlaAll'); } return sfkPick(F, u, [['hlaOne', m.n ? 1 : 2], ['hlaThree', n > 2 ? 1.2 : 0], ['hlaFlat', 1], ['hlaAll', m.hlaA && n > 5 && sfkAgo(u, 'hlaAll') > 4 ? 1 : 0]]); } };

// ---------------------------------------------------------------- what's still up there
// one that's on its way, once the next of you has had a turn (or if it's them again already). It takes nobody's turn
function hlaDrop(F) {
  if (F.over || F.carry || F.script) return false; const u = F.units.find(q => hlaIs(q) && !q.down && !q.off && q.hlaQ && q.hlaQ.length), H = F.living('hero'); if (!u || !H.length) return false; const q = u.hlaQ[0]; if (!q.due && turnPick(F) !== u) return false;
  u.hlaQ.shift(); const L = H.filter(h => !h.veiled), P = L.length ? L : H; fightStart(F, u, q.n > 1 ? 'hlaRain' : 'hlaLand', P.includes(q.g) ? q.g : P[Math.floor(F.rng() * P.length)]); if (F.act) F.act.free = F.act.hasted = true; return true;
}
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (hlaIs(u)) { u.hlaN = HLA_N; u.hlaQ = []; } return F; };
  const ea0 = fightEndAction; fightEndAction = function (F) { const a = F.act, r = ea0.apply(this, arguments); if (a && a.actor && a.actor.side === 'hero' && !a.free) for (const u of F.units) if (hlaIs(u) && u.hlaQ) for (const q of u.hlaQ) q.due = true; return r; };
  const tf0 = fightTurnFx; fightTurnFx = function (F) { return hlaDrop(F) || tf0.apply(this, arguments); };
}
{ const load = () => {
  RFE_KINDS.add('lastarcher'); sfkFights('lastarcher', 'The Last Archer', { low: 0.5, enemies: [{ kind: 'lastarcher', x: 496, y: FIGHT_Y - 28 }] }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['lastarcher' + e]) FIGHTS['lastarcher' + e] = Object.assign({}, FIGHTS['lastarcher' + e], { field: 'lastbeach' });
  SFK_DMG.push((F, u) => (hlaIs(u) && u.hlaN <= 0 ? HLA_WEAK : 1)); SFK_STAT.push((F, u, add) => { if (!hlaIs(u)) return; if (u.hlaN > 0) add('hlaStar', u.hlaN); else add('hlaMt'); const n = (u.hlaQ || []).reduce((s, q) => s + q.n, 0); if (n) add('hlaFall', n); });
  SFK_AUTO.push((F, u, id, m, t) => (hlaIs(t) && t.hlaN <= 0 ? 3 : 0));
  sfkGloss([{ id: 'hlaStar', name: 'Stars Left', icon: 'hlaStar', short: 'Every arrow uses one up.', full: 'Every arrow is a star out of the sky. When there are none left, the archer has nothing to shoot for a turn and takes half again as much.' }, { id: 'hlaMt', name: 'No Stars Left', icon: 'hlaMt', short: 'They take half again as much.', full: 'There are no stars left to shoot. The archer takes half again as much, until they spend a turn putting the stars back.' }, { id: 'hlaFall', name: 'On Its Way Down', icon: 'hlaFall', short: 'It lands after the next turn.', full: 'A star was shot straight up. It comes down after one of you has had a turn. Be ready to block it.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
