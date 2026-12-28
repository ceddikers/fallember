'use strict';
// THE FLOCK (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with mur.
//
// Thousands of starlings with one mind. Between two attacks it's smoke. To do anything it has to pull itself together into one thing, and that's when you can get at it.
//
// ITS RULE: LOOSE, OR ONE SHAPE
//  - loose (u.murOne false): a tenth of any hit
//  - an attack makes it one shape, and it stays that shape until its next turn: half again as much
//  - its next turn is always letting go again (murLoose), a short one: the turn after comes round in less than half the time. So it's one shape for two thirds of the fight whatever happens, and it can't sit there loose
//  - broken, asleep, frozen or stunned it can't hold itself apart: it drops into one lump, and that's one shape too
//  - a hit of its that isn't blocked takes one good effect off whoever it hit, and it has it now
//
//   murSpear   Spear       pulled out thin and long, drawn back, and right through somebody. Out of the back of the boat and home over everybody's heads. One heavy
//   murHand    Hand        it reaches down, shuts, picks them up, and puts them down again hard. Two
//   murWall    Wall        it stands up out of the water between you and it, leans, and comes down a piece at a time. Three
//   murBird    One Bird    all of it goes up, and it's one bird, right across the sky. Two and two with its wings, and then it comes down
//   murLoose   Scatter     it lets go
const MUR_OPEN = 0.1, MUR_ONE = 1.5, murIs = u => !!u && u.kind === 'flock';
// is it in one piece just now?
const murOn = u => !!(u.murOne || u.broken || fxHelpless(u));
// ---------------------------------------------------------------- the plans. S.m which move, S.T when it hits, S.end when it's home. Where everything is at any moment: flock.js
function murSet(F, a, L, S) { const T = L.length ? Math.max(...L.map(b => b.L - a.t0)) : 0, h = Math.max(0.6, S.end - T); sfkSet(F, a, [[0.1, 'on', 0.1]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], past: true, home: { at: 9, dur: 1 } }, S)); mntEnd(a, [[0.05, 'on', 0], [h - 0.1, 'on', 0], [h + 0.1, 'idle', 0.2]], h + 0.12); }
// SPEAR. T: when it's through them. p: how many times it draws back first
const MUR_BT = { murSpear: [[1.34, 1], [1.86, 2], [1.56, 1]], murHand: [[1.3, 1.02], [1.62, 0.84], [1.3, 1.36]], murWall: [[0.62, 0.62], [0.5, 1.02], [0.98, 0.5]], murBird: [[0.52, 1.02, 0.52], [0.52, 1.36, 0.46], [0.74, 0.92, 0.52]] };
function murSpearPlan(F, a) { const g = sfkOne(a), [T, p] = jgBeat(F, a, MUR_BT.murSpear); murSet(F, a, [sfkB(a, T, g, { wt: 14, str: 1.05, big: true, murS: true })], { m: 'spear', T, p, g, gx: g.x, gy: g.y, end: T + 1.9 }); }
// HAND. It shuts at T, and they're on the deck again at U
function murHandPlan(F, a) { const g = sfkOne(a), [T, d] = jgBeat(F, a, MUR_BT.murHand), U = T + d; murSet(F, a, [sfkB(a, T, g, { wt: 8, str: 0.8, big: true, murG: true }), sfkB(a, U, g, { wt: 14, str: 1.25, big: true, murD: true })], { m: 'hand', T, U, g, gx: g.x, gy: g.y, end: U + 1.7 }); }
// WALL. Three pieces of it, back to front: L[j] whose piece that is, when it comes down (T) and which of the three hits it is
const MUR_LANE = [238, 288, 340];
function murWallPlan(F, a) {
  const W = jgWho(F, a, 3), G = jgBeat(F, a, MUR_BT.murWall), T0 = 1.6, T = [T0, T0 + G[0], T0 + G[0] + G[1]], I = [0, 1, 2].sort((p, q) => W[p].y - W[q].y || p - q);
  murSet(F, a, W.map((g, i) => sfkB(a, T[i], g, { wt: 9, str: 0.74, big: true, murW: i })), { m: 'wall', T, W, L: I.map((i, j) => ({ i, T: T[i], g: W[i], gx: W[i].x, gy: W[i].y, y: MUR_LANE[j] })), end: T[2] + 1.6 });
}
// ONE BIRD. up: all of it's there. T: two and two with its wings, and last the whole of it
function murBirdPlan(F, a) {
  const [g1, g2, g3] = jgBeat(F, a, MUR_BT.murBird), W = jgWho(F, a, 4), up = 2.5, T = [3.3]; T.push(T[0] + g1, T[0] + g1 + g2, T[0] + g1 + g2 + g3); const D = T[3] + 1.62, R = sfkRow(F);
  murSet(F, a, W.map((g, i) => sfkB(a, T[i], g, { wt: 9, str: 0.46, big: true, murB: i })).concat(rfeAll(F, a, D, { wt: 17, str: 1.2, murF: true })), { m: 'bird', up, T, D, W, cx: R.cx, cy: R.cy, end: D + 2.3 });
}
const murLoosePlan = (F, a) => { a.sf = { m: 'loose', end: 1.05, P: [[0, a.actor.x, 0]], fl: [[0, 1]] }; };
// ---------------------------------------------------------------- what it knows
const murM = (name, prep, o) => Object.assign({ name, who: 'flock', ranged: true, delay: 1, camTall: 170, prep, lead: [], blows: RFE_B1, tail: [], end: 1.2 }, o);
Object.assign(MOVES, { murSpear: murM('Spear', murSpearPlan), murHand: murM('Hand', murHandPlan, { delay: 1.05 }), murWall: murM('Wall', murWallPlan, RFE_ROW), murBird: murM('One Bird', murBirdPlan, Object.assign({ delay: 1.1 }, RFE_ROW)),
  murLoose: murM('Scatter', murLoosePlan, { bare: true, blows: [], end: 1.05, delay: 0.42, hint: "It comes apart. Hits go right through it until it attacks again" }) });
KITS.flock = { name: 'The Flock', art: 'flock', hp: 1600, stats: { str: 74, mag: 30, def: 17, res: 17, spd: 35, eva: 0 }, stagger: 40, weak: ['wind', 'storm'], resist: ['earth'], pickY: 86, moves: ['murSpear', 'murHand', 'murWall', 'murBird', 'murLoose'],
  // the third attack's the big one, and every third after that
  ai: (F, u) => { if (u.murOne) return 'murLoose'; const n = (u.mem.atk = (u.mem.atk || 0) + 1); if (n % 3 === 0) return sfkSay(u, 'murBird'); if (n === 1) return sfkSay(u, 'murSpear'); return sfkPick(F, u, [['murSpear', 1], ['murHand', 1.15], ['murWall', F.living('hero').length > 1 ? 1.15 : 0.7]]); } };
// ---------------------------------------------------------------- what it takes. One of theirs, the best one they have
const MUR_TAKES = ['revive', 'bless', 'haste', 'protect', 'regen', 'shell'], murHas = (h, id) => (id === 'bless' ? h.bless > 0 : id === 'haste' ? h.haste > 0 : fxHas(h, id));
function murTake(F, u, h) {
  if (h.down || u.down) return null; const id = MUR_TAKES.find(q => murHas(h, q)); if (!id) return null; let n = 3;
  if (id === 'bless') { n = h.bless; h.bless = 0; u.bless = Math.max(u.bless || 0, n); } else if (id === 'haste') { n = Math.min(3, h.haste); h.haste = 0; u.haste = Math.max(u.haste || 0, n); u.slow = 0; } else { n = clamp(h.fx[id].n || 3, 1, 3); delete h.fx[id]; if (fxHas(u, id)) u.fx[id].n = Math.max(u.fx[id].n, n); else fightAfflict(F, u, id, { n: Math.max(1, n) }); }
  (u.murGot = u.murGot || []).push(id); fightEmit(F, 'murTook', { unit: h, by: u, id }); return id;
}
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); for (const u of F.units) if (murIs(u)) { u.murOne = !!(def && def.murOne); u.next *= 0.7; if (def && def.murAtk) u.mem.atk = def.murAtk; } return F; };          // (it doesn't leave you standing there with nothing to hit for long)
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const his = a && b && murIs(a.actor) && !b.murSeen; if (his) b.murSeen = true; const r = fr0.apply(this, arguments); if (his && (b.grade === 'miss' || b.grade === 'wrong') && b.key !== 'dodge') murTake(F, a.actor, b.struckU || b.tgt || a.target); return r;
  };
  const fe0 = fightEmit; fightEmit = function (F, type, o) {          // (as its turn starts it's what that turn makes it)
    const r = fe0.apply(this, arguments); if (type === 'act' && o && o.act && murIs(o.act.actor)) { const u = o.act.actor, was = !!u.murOne; u.murOne = o.act.id !== 'murLoose'; if (was !== u.murOne) fe0.call(this, F, u.murOne ? 'murShut' : 'murOpen', { unit: u }); } return r;
  };
  // broken: it's one lump, and it stays one until it's had its next turn
  const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments); for (const u of F.units) if (murIs(u) && !u.down && !u.murOne && (u.broken || fxHelpless(u))) { u.murOne = true; fightEmit(F, 'murShut', { unit: u, lump: true }); } return r; };
}
{ const load = () => {
  sfkFights('flock', 'The Flock', { x: 500 }); for (const e of ['', 'Act']) if (FIGHTS['flock' + e]) FIGHTS['flock' + e] = Object.assign({}, FIGHTS['flock' + e], { field: 'fleet', act: 1, area: 6 }); if (FIGHTS.flockAct) { FIGHTS.flockOne = Object.assign({}, FIGHTS.flockAct, { murOne: true }); FIGHTS.flockBig = Object.assign({}, FIGHTS.flockAct, { murAtk: 2 }); }
  SFK_DMG.push((F, u) => (!murIs(u) ? 1 : murOn(u) ? MUR_ONE : MUR_OPEN)); SFK_STAT.push((F, u, add) => { if (murIs(u) && !u.down) add(murOn(u) ? 'murOne' : 'murOpen'); });
  // while it's loose nothing dear is worth it: something cheap, or something for your own side
  SFK_AUTO.push((F, u, id, m, t) => (!murIs(t) ? 0 : murOn(t) ? Math.min(14, (m && m.cost || 0) * 3 + 3) : F.living('enemy').some(q => !murIs(q)) ? -30 : -12 * (m && m.cost || 0) - (m && m.ult ? 40 : 0)));
  sfkGloss([
    { id: 'murOpen', name: 'Scattered', icon: 'murOpen', short: 'Your hits go through it and do a tenth of their damage.', full: "The Flock is spread out, so hits on it do a tenth of their damage. To attack, it has to become one shape, and it stays that way until its next turn. Save your big moves for then. If you Break it, it's one shape at once. A hit of its that you don't block takes one good effect off you and gives it to The Flock." },
    { id: 'murOne', name: 'One shape', icon: 'murOne', short: 'It takes half again as much damage until its next turn.', full: "The Flock is holding one shape, so hits on it do half again as much damage. On its next turn it scatters again. A hit of its that you don't block takes one good effect off you and gives it to The Flock." },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
