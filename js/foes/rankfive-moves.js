'use strict';
// THE RANK (area 5 act 2, docs/plan/82 section 4, 2026-12-25; the kind is rank5): its moves, its rule, its mind (data and engine only). Drawn in rankfive.js, effects in rankfive-fx.js. Names start with rnk.
//
// Six of the Minutes in a line behind tall white shields, with one long hand each. One enemy, one health bar.
//
// ITS RULE: TICK.
//  - Every turn it takes one step, all together. How close it is decides how many of its spears reach you: 1, then 3, then 5 (u.rnkAt: -1 out of reach, 0 far, 1 middle, 2 near).
//  - A big hit (one turn that takes RNK_BIG of its health), filling its stagger bar, or a pair move pushes it back a step.
//
//   rnkTick   Tick          a step, and the spears (1, 3 or 5, wild)
//   rnkRoof   Roof          a step, and the shields go up: arrows and spells do next to nothing until its next turn (no hit)
//   rnkOut    Out of Step   one of them comes over the top of the others (1 heavy)
const RNK_BIG = 0.13, RNK_ROOF = 0.12, RNK_N = [1, 3, 5], RNK_DX = [64, 30, -14, -62], RNK_SPEAR = 104, rnkIs = u => !!u && u.kind === 'rank5';
// where the six of them stand: how far along, how near us, and which way the spear points when it's not doing anything
const RNK_SL = [[-38, -20, -30], [0, -16, -9], [-33, -2, -25], [6, 2, -6], [-28, 16, -20], [12, 20, -3]];
const RNK_BT = { t1: [[1.0], [1.4], [1.2]], t3: [[0.95, 0.5, 0.7], [0.95, 0.75, 0.5], [1.1, 0.46, 0.5]], t5: [[0.9, 0.5, 0.5, 0.7, 0.5], [0.9, 0.7, 0.46, 0.46, 0.75], [1.05, 0.46, 0.75, 0.46, 0.5]], rnkOut: [[0], [0.5], [0.24]] };
const rnkX = (u, at) => (u.rnkX0 ?? u.x) + RNK_DX[at + 1], rnkNext = u => RNK_N[Math.min(2, (u.rnkAt ?? -1) + 1)];
// one step nearer. P: it starts from wherever it is. It gives back when they've all put a foot down
function rnkStepUp(u, P, t = 0.18) { const x0 = u.x, was = u.rnkAt; u.rnkAt = Math.min(2, u.rnkAt + 1); const x1 = rnkX(u, u.rnkAt); u.x = x1; u.rnkGo = null; P.push([t, x0, 0], [t + 0.2, x1, 0, 'out']); return { t: t + 0.2, was, dx: Math.abs(x1 - x0) }; }
function rnkPush(F, u, why) { if (u.down || u.rnkAt < 0) return; u.rnkAt--; u.rnkGo = rnkX(u, u.rnkAt); fightEmit(F, 'rnkBack', { unit: u, why }); }
function rnkTickPlan(F, a) {
  const u = a.actor, P = [], st = rnkStepUp(u, P), n = RNK_N[u.rnkAt], G = jgBeat(F, Object.assign({ id: 'rnkT' + n, actor: u }), RNK_BT['t' + n]), W = jgWho(F, a, n), T = []; let t = 0; for (const q of G) T.push(t += q);
  const S = foeShuf(F, [0, 1, 2, 3, 4, 5]).slice(0, n), rk = T.map((q, i) => { const s = RNK_SL[S[i]], g = W[i]; return { i: S[i], T: q, dx: u.x - g.x - s[0] - 105, dy: g.y - u.y - s[1] - 2, tgt: g }; });
  const L = T[n - 1]; sfkSet(F, a, [[0.14, 'brc', 0.1], [st.t, 'brc', 0], [L + 0.1, 'brc', 0]], T.map((q, i) => sfkB(a, q, W[i], { wt: n === 1 ? 11 : 8, str: n === 1 ? 1.25 : n === 3 ? 0.72 : 0.62, big: true, rnkS: i })), { P, fl: [[0, 1]], T, st, rk, past: true, home: { at: 9, dur: 1 } }); stvStay(a);
  mntEnd(a, [[0.5, 'brc', 0], [0.8, 'idle', 0.26]], 0.84);
}
function foeShuf(F, L) { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }
function rnkOutPlan(F, a) {
  const u = a.actor, P = [], st = rnkStepUp(u, P), g = sfkOne(a), [w] = jgBeat(F, a, RNK_BT.rnkOut), T = 1.34 + w, i = 2, s = RNK_SL[i]; sfkSet(F, a, [[0.14, 'brc', 0.1], [T - 0.62, 'brc', 0], [T - 0.44, 'opn', 0.12]], [sfkB(a, T, g, { wt: 14, str: 1.75, big: true })], { P, fl: [[0, 1]], T, st, rk: [{ i, T, dx: u.x - g.x - s[0] - 54, dy: g.y - u.y - s[1] - 2, jmp: 1, tgt: g }], past: true, home: { at: 9, dur: 1 } }); stvStay(a); mntEnd(a, [[0.6, 'opn', 0], [0.94, 'brc', 0.1], [1.2, 'idle', 0.24]], 1.24);
}
function rnkRoofPlan(F, a) {
  const u = a.actor, P = [], st = rnkStepUp(u, P); jgLead(a, [[0.14, 'brc', 0.1], [0.44, 'brc', 0], [0.6, 'rf1', 0.12], [0.72, 'rf2', 0.1], [0.84, 'rf', 0.1], [1.5, 'rf', 0]]); a.sf = { P, fl: [[0, 1]], st, bare: true, past: true, home: { at: 9, dur: 1 }, W: [], rk: [] }; const end = 1.5; a.move = Object.assign({}, a.move, { end }); se5Due(F, a.t0 + 0.02, () => { a.endT = a.t0 + end; }); se5Due(F, a.t0 + 0.6, () => { if (!u.down) { u.rnkUp = true; fightEmit(F, 'rnkUp', { unit: u }); } });
}
const rnkM = (name, prep, o) => Object.assign({ name, who: 'rank5', ranged: true, delay: 1, camTall: 130, prep, lead: [], blows: RFE_B1, tail: [], end: 1.2 }, o);
Object.assign(MOVES, { rnkTick: rnkM('Tick', rnkTickPlan, RFE_ROW), rnkOut: rnkM('Out of Step', rnkOutPlan, { camTall: 180 }), rnkRoof: rnkM('Roof', rnkRoofPlan, { bare: true, blows: [], delay: 0.8, end: 1.5 }) });
KITS.rank5 = { name: 'The Rank', art: 'rank5', hp: 1900, stats: { str: 74, mag: 36, def: 25, res: 20, spd: 30, eva: 0 }, stagger: 52, weak: ['storm'], resist: ['earth'], pickY: 62, moves: ['rnkTick', 'rnkOut', 'rnkRoof'],
  ai: (F, u) => { const m = u.mem; m.rnkC = (m.rnkC || 0) + 1; if (m.rnkC > 1 && (m.rnkR || 0) <= 0 && F.living('hero').some(h => rnkFar(h)) && F.rng() < 0.4) { m.rnkR = 4; return sfkSay(u, 'rnkRoof'); } m.rnkR = (m.rnkR || 0) - 1; if (m.rnkC > 1 && m.rnkL !== 'o' && F.rng() < 0.34) { m.rnkL = 'o'; return sfkSay(u, 'rnkOut'); } m.rnkL = 't'; return sfkSay(u, 'rnkTick'); } };
// is what they do arrows or spells
const rnkFar = h => { const m = MOVES[KITS[h.kind] && KITS[h.kind].basic]; return !!(m && m.ranged); };
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); for (const u of F.units) if (rnkIs(u)) { u.rnkX0 = u.x; u.rnkAt = (def && def.rnkAt) ?? -1; u.x = rnkX(u, u.rnkAt); u.rnkUp = false; u.rnkGo = null; u.rnkHit = 0; } return F; };
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) { const h0 = u ? u.hp : 0, b0 = u && u.broken, r = fh0.apply(this, arguments); if (rnkIs(u) && F.act && F.act.actor && F.act.actor.side === 'hero') u.rnkHit = (u.rnkHit || 0) + Math.max(0, h0 - u.hp); void b0; return r; };
  // the end of somebody's turn: was that enough to push them back?
  const ea0 = fightEndAction; fightEndAction = function (F) { const A = F.act, L = A && A.actor && A.actor.side === 'hero' ? F.units.filter(u => rnkIs(u) && !u.down) : []; for (const u of L) { const n = u.rnkHit || 0; u.rnkHit = 0; if (n >= u.hpMax * RNK_BIG || (n > 0 && A.move && A.move.pair) || (u.broken && !u.rnkBr)) rnkPush(F, u, u.broken && !u.rnkBr ? 'broke' : 'big'); u.rnkBr = u.broken; } return ea0.apply(this, arguments); };
  // shields come down when their turn does
  const fs0 = fightStart; fightStart = function (F, actor) { if (rnkIs(actor)) { actor.rnkUp = false; actor.rnkBr = false; actor.rnkHit = 0; if (actor.rnkGo != null) { actor.x = actor.rnkGo; actor.rnkGo = null; } } return fs0.apply(this, arguments); };
  const fu0 = fightUpdate; fightUpdate = function (F) { const t0 = F.rnkT ?? F.t, r = fu0.apply(this, arguments), dt = clamp(F.t - t0, 0, 0.1); F.rnkT = F.t; if (F.rnkHas == null) F.rnkHas = F.units.some(rnkIs); if (F.rnkHas) for (const u of F.units) if (rnkIs(u) && u.rnkGo != null && !u.down) { const d = u.rnkGo - u.x, m = 210 * dt; if (Math.abs(d) <= m) { u.x = u.rnkGo; u.rnkGo = null; } else u.x += Math.sign(d) * m; } return r; };
}
{ const load = () => {
  sfkFights('rank5', 'The Rank'); for (const e of ['', 'Act']) if (FIGHTS['rank5' + e]) FIGHTS['rank5' + e] = Object.assign({}, FIGHTS['rank5' + e], { field: 'raftmarket' }); if (FIGHTS.rank5Act) FIGHTS.rank5Near = Object.assign({}, FIGHTS.rank5Act, { rnkAt: 1 });
  const far = F => { const A = F.act, m = A && A.move; return !!(A && A.actor && A.actor.side === 'hero' && m && m.ranged && !m.pair); };
  SFK_DMG.push((F, u) => (rnkIs(u) && u.rnkUp && !u.broken && far(F) ? RNK_ROOF : 1)); SFK_STAT.push((F, u, add) => { if (rnkIs(u)) { add('rnkSp', { n: rnkNext(u) }); if (u.rnkUp) add('rnkRf'); } });
  SFK_AUTO.push((F, u, id, m, t) => (rnkIs(t) ? (t.rnkUp && m.ranged && !m.pair ? -60 : t.rnkAt >= 1 && (m.pair || (m.cost || 0) >= 3) ? 14 : 0) : 0));
  sfkGloss([
    { id: 'rnkSp', name: 'Spears', icon: 'rnkSp', short: 'It takes a step every turn. The number is how many spears reach you next turn: 1, 3 or 5.', full: 'The Rank takes a step every turn. The closer it is, the more spears reach you: 1, then 3, then 5. A big hit, a pair move or filling its stagger bar pushes it back a step.' },
    { id: 'rnkRf', name: 'Shields Up', icon: 'rnkRf', short: 'Arrows and spells do almost nothing to it until its next turn.', full: 'The Rank has its shields up. Arrows and spells do almost nothing until its next turn. Swords still work.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
