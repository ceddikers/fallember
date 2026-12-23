'use strict';
// THE LAMP CRAB (area 4 act 1, plan 75): its moves, its rule, its mind (data and engine only). Drawn in lampcrab.js, effects in lampcrab-fx.js. Names start with lcb.
//
// A hermit crab that outgrew everything on the beach and moved into a ship's lantern. It found out that if it points the thing at somebody, everybody else goes and bites
// them. It has never been so happy.
//
// ITS RULE: IN THE LIGHT.
//  - it shines on one of you. Every enemy goes for whoever is in the light, and hits them a fifth harder;
//  - a critical hit on it, an arrow, or two of its hits blocked clean, and the glass goes. The light's out, it shuts itself in, and it has half its armour for good;
//  - its next turn goes on finding a match. (The glass stays broken, so the next time is just as easy.)
//
//   lcbPoint  Point It Out  a look along the whole row, and then: that one (no hit; its next turn comes sooner)
//   lcbClaw   Big Claw      the big one goes round, once, twice or three times, and then the snap (1)
//   lcbSide   Sidestep      there and back past all of you, a pinch with the big one, one with the little one, the big one (3)
//   lcbGlass  Hot Glass     the light comes down from a cone to a line. When it's a line, it burns; and then it moves (2, fire)
//   lcbWick   Got a Light?  (its light is out) a match, and it's lit again
const LCB_LIT = 1.2, LCB_TURNS = [1, 2, 3], LCB_SIDE = [[0.64, 0.8], [0.86, 0.58], [0.6, 0.6]], LCB_HOT = [0.5, 0.95, 1.4], lcbIs = u => !!u && u.kind === 'lampcrab', lcbLitUp = u => u.lcbLit !== false;
// who's in the light (the first lamp that has somebody)
const lcbMark = F => { for (const u of F.units) if (lcbIs(u) && !u.down && lcbLitUp(u) && u.lcbOn && !u.lcbOn.down && F.units.includes(u.lcbOn)) return u.lcbOn; return null; };
const lcbGo = (F, a) => { const m = a.actor.lcbOn; return lcbLitUp(a.actor) && m && !m.down && F.living('hero').includes(m) ? m : sfkOne(a); };
function lcbPointPlan(F, a) {
  const u = a.actor, H = F.living('hero'), old = u.lcbOn, L = H.filter(h => h !== old), g = L.length ? L[Math.floor(F.rng() * L.length)] : H[0]; u.lcbOn = g; u.lcbOnAt = a.t0 + 1.42; a.lcbG = g; fightEmit(F, 'lcbLit', { unit: g, from: u });
}
function lcbClawPlan(F, a) {
  const u = a.actor, g = lcbGo(F, a), n = jgBeat(F, a, LCB_TURNS), K = [], P = [], m0 = 0.94, m1 = m0 + [0, 0.66, 1.12, 1.5][n], T = m1 + 0.36, y = sfkGy(a, g, 1);
  K.push([0.16, 'guard', 0.12], [0.3, 'sdA', 0.12], [0.8, 'sdA', 0], [m0, 'wiA', 0.16], [m1 - 0.02, 'wiB', m1 - m0 - 0.1, 'lin'], [m1 + 0.12, 'snA', 0.14, 'out'], [T - 0.07, 'snA', 0], [T - 0.02, 'snR', 0.05, 'in'], [T, 'snB', 0.03, 'in'], [T + 0.2, 'snC', 0.16, 'out']);
  P.push([0.26, u.x + 8, 0], [0.92, g.x + 98, y, 'step'], ...Array.from({ length: n }, (_, i) => [m0 + (m1 - m0) * (i + 0.6) / n, g.x + 98 - (i + 1) * 5 + 8 * (i % 2), y]), [T - 0.08, g.x + 90, y, 'out'], [T, g.x + 67, y, 'in']);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 12, str: 1.32, big: true, lcbN: true })], { P, fl: [[0, 1]], mill: [m0, m1, n], home: { at: 0.5, dur: 0.72, steps: 4, back: true } });
}
function lcbSidePlan(F, a) {
  const u = a.actor, H = F.living('hero'), g = lcbGo(F, a), W = foeWild([g, ...H.filter(h => h !== g)], 3, F.rng), w = jgBeat(F, a, LCB_SIDE), T1 = 1.0, T2 = T1 + w[0], T3 = T2 + w[1], y = i => sfkGy(a, W[i], 1), K = [], P = [];
  K.push([0.14, 'guard', 0.1], [0.3, 'sdA', 0.12], [T1 - 0.12, 'sdW', 0.14], [T1, 'sdB', 0.05, 'in'], [T1 + 0.16, 'sdA', 0.12], [T2 - 0.12, 'sqW', 0.14], [T2, 'sqB', 0.05, 'in'], [T2 + 0.16, 'sdA', 0.12], [T3 - 0.14, 'sdW', 0.14], [T3, 'sdB', 0.05, 'in'], [T3 + 0.18, 'sdC', 0.14, 'out']);
  P.push([0.24, u.x + 7, 0], [T1 - 0.02, W[0].x + 68, y(0), 'step'], [T1 + 0.12, W[0].x + 64, y(0) + 6], [T2 - 0.02, W[1].x - 58, y(1), 'step', 0, 0, 14], [T2 + 0.12, W[1].x - 54, y(1) + 6], [T3 - 0.02, W[2].x + 68, y(2), 'step', 0, 0, 14], [T3, W[2].x + 66, y(2), 'lin']);
  sfkSet(F, a, K, [T1, T2, T3].map((T, i) => sfkB(a, T, W[i], { wt: i === 2 ? 7 : 5, str: [0.52, 0.42, 0.66][i], lcbP: i, big: i === 2 })), { P, fl: [[0, 1]], home: { at: 0.34, dur: 0.6, steps: 4, back: true } });
}
function lcbGlassPlan(F, a) {
  const u = a.actor, H = F.living('hero'), g = lcbGo(F, a), R = H.filter(h => h !== g), B = R.length ? R[Math.floor(F.rng() * R.length)] : g, w = jgBeat(F, a, LCB_HOT), T1 = 1.24 + w, T2 = T1 + 0.74, X = Math.min(u.x - 6, sfkRow(F).x1 + 128), y = sfkGy(a, g, -1) * 0.7, K = [], P = [];
  K.push([0.16, 'guard', 0.12], [0.3, 'sdA', 0.12], [0.72, 'hgA', 0.2], [0.98, 'hgB', 0.18, 'in'], [T1 - 0.16, 'hgB', 0], [T1 - 0.04, 'hgC', 0.1], [T2 - 0.06, 'hgC', 0], [T2 + 0.1, 'hgD', 0.12, 'out']); P.push([0.24, u.x + 5, 0], [0.7, X, y, 'step'], [T1, X - 3, y], [T2, X, y]);
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 5, mag: 0.85, el: 'fire', lcbH: 0 }), sfkB(a, T2, B, { wt: 8, mag: 1.2, el: 'fire', big: true, lcbH: 1 })], { P, fl: [[0, 1]], hot: [0.9, T1, T2], home: { at: 0.42, dur: 0.5, steps: 3, back: true } });
}
function lcbWickPlan(F, a) { const u = a.actor; u.lcbLit = true; u.lcbHid = false; u.lcbC = 0; u.lcbAt = a.t0 + 1.36; }
const LCB_HOME = [[0.36, 'snC', 0], [0.5, 'sdA', 0.14], [1.2, 'sdA', 0], [1.44, 'idle', 0.22]];
Object.assign(MOVES, {
  lcbPoint: { name: 'Point It Out', who: 'lampcrab', ranged: true, bare: true, delay: 0.45, prep: lcbPointPlan, lead: [[0.3, 'poA', 0.26, 'out'], [1.24, 'poA', 0], [1.42, 'poB', 0.1, 'in'], [1.6, 'poC', 0.1], [1.76, 'poB', 0.12], [1.9, 'poC', 0.1], [2.3, 'poC', 0], [2.6, 'idle', 0.26]], blows: [], tail: [], end: 2.6 },
  lcbClaw: { name: 'Big Claw', who: 'lampcrab', ranged: true, delay: 1.05, prep: lcbClawPlan, lead: [], blows: fltOneB, tail: LCB_HOME, end: 1.44 },
  lcbSide: Object.assign({ name: 'Sidestep', who: 'lampcrab', ranged: true, delay: 1, prep: lcbSidePlan, lead: [], blows: fltOneB, tail: [[0.28, 'sdC', 0], [0.4, 'sdA', 0.12], [0.94, 'sdA', 0], [1.2, 'idle', 0.24]], end: 1.2 }, { spread: 'row', mix: true, wild: true }),
  lcbGlass: Object.assign({ name: 'Hot Glass', who: 'lampcrab', ranged: true, delay: 1.05, prep: lcbGlassPlan, lead: [], blows: fltOneB, tail: [[0.4, 'hgD', 0], [0.52, 'sdA', 0.14], [0.94, 'sdA', 0], [1.2, 'idle', 0.24]], end: 1.2 }, { spread: 'row', mix: true, wild: true }),
  lcbWick: { name: 'Got a Light?', who: 'lampcrab', ranged: true, bare: true, delay: 0.8, prep: lcbWickPlan, lead: [[0.3, 'pk', 0.22], [0.62, 'wkA', 0.2], [0.8, 'wkA', 0], [0.94, 'wkB', 0.12], [1.12, 'wkA', 0.1], [1.3, 'wkB', 0.12, 'in'], [1.5, 'wkB', 0], [1.72, 'wkC', 0.18, 'out'], [2.1, 'wkC', 0], [2.4, 'idle', 0.26]], blows: [], tail: [], end: 2.4 },
});
KITS.lampcrab = { name: 'Lamp Crab', art: 'lampcrab', hp: 1240, stats: { str: 60, mag: 56, def: 36, res: 18, spd: 29, eva: 0 }, stagger: 38, weak: ['frost'], resist: ['fire'], pickY: 44,
  moves: ['lcbPoint', 'lcbClaw', 'lcbSide', 'lcbGlass', 'lcbWick'],
  ai: (F, u) => { if (!lcbLitUp(u)) return sfkSay(u, 'lcbWick'); if (!u.mem.n || !u.lcbOn || u.lcbOn.down) return sfkSay(u, 'lcbPoint'); if (F.living('hero').length > 1 && sfkAgo(u, 'lcbPoint') >= 4) return sfkSay(u, 'lcbPoint'); return sfkPick(F, u, [['lcbClaw', 1.1], ['lcbSide', 1], ['lcbGlass', 1]]); } };
// the glass goes. on: what it was doing at the time, if it's its own turn
function lcbOut(F, u, why) { if (!lcbLitUp(u) || u.down) return; const first = !u.lcbGone; u.lcbLit = false; u.lcbHid = true; u.lcbC = 0; u.lcbGone = true; if (first) u.st.def = Math.round(u.st.def / 2); fightEmit(F, 'lcbOut', { unit: u, why, first }); }
{
  const fs0 = fightStart; fightStart = function (F, actor, id, target) { if (lcbIs(actor)) actor.lcbHid = false; return fs0.apply(this, arguments); };
  // everybody goes for the one in the light
  const up0 = upPick; upPick = function (F, pool) { const g = lcbMark(F); return g && pool.includes(g) ? g : up0.apply(this, arguments); };
  const fh0 = fightHurt; fightHurt = function (F, u, dmg, ...k) { if (dmg > 0 && u && u.side === 'hero' && F.act && F.act.actor.side === 'enemy' && lcbMark(F) === u) dmg = Math.max(1, Math.round(dmg * LCB_LIT)); return fh0.call(this, F, u, dmg, ...k); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = lcbIs(u) && b.grade && !b.lcbSeen, t = !his && u.side === 'hero' ? b.struckU || b.tgt || a.target : null; if (his) b.lcbSeen = true; const cut = his && b.def.lcbH === 0 && b.grade === 'clean' && lcbLitUp(u) && !u.down && (u.lcbC || 0) >= 1; if (cut) sfkCut(a, b, [[0.1, 'hurt', 0.1, 'out'], [0.5, 'hurt', 0], [0.66, 'sdA', 0.14], [1.0, 'sdA', 0], [1.2, 'hi', 0.2]], 1.2, { hot: null });
    const r = fr0.apply(this, arguments);          // (what's cut short is cut before the engine settles it)
    if (t) { const q = b.struckU || t; if (lcbIs(q) && !q.down && b.dmg > 0 && (b.crit || b.def.arrow)) lcbOut(F, q, b.def.arrow ? 'arrow' : 'crit'); return r; }
    if (his && b.grade === 'clean' && lcbLitUp(u) && !u.down) { u.lcbC = (u.lcbC || 0) + 1; if (u.lcbC >= 2) { lcbOut(F, u, 'block'); u.lcbHid = true; } else fightEmit(F, 'lcbChip', { unit: u }); }
    return r;
  };
  sfkFights('lampcrab', 'Lamp Crab', { x: 452 }); FIGHTS.lampcrabTwo = Object.assign({}, FIGHTS.lampcrabAct, { name: 'Lamp Crab and friend', enemies: [{ kind: 'lampcrab', x: 486, y: FIGHT_Y - 14 }, { kind: 'flatfoot', x: 430, y: FIGHT_Y + 14 }] });
  SFK_STAT.push((F, u, add) => { if (lcbIs(u)) add(lcbLitUp(u) ? 'lcbLamp' : 'lcbOut', lcbLitUp(u) ? 2 - (u.lcbC || 0) : undefined); if (lcbIs(u) && u.lcbGone) add('lcbGls'); if (u.side === 'hero' && lcbMark(F) === u) add('lcbIn'); });
  SFK_AUTO.push((F, u, id, m, t) => (lcbIs(t) && lcbLitUp(t) ? (u.kind === 'archer' ? 22 : 8) : 0));
  sfkGloss([
    { id: 'lcbIn', name: 'In the Light', icon: 'lcbIn', short: 'Every enemy goes for this fighter and hits them 20% harder.', full: 'The Lamp Crab is shining its light on this fighter. Every enemy goes for them and does 20% more damage to them. Put the light out with a critical hit, an arrow or two clean blocks against the crab.' },
    { id: 'lcbLamp', name: 'Lamp Lit', icon: 'lcbLamp', short: 'A critical hit, an arrow or two clean blocks break the glass. The number is how many clean blocks are left.', full: 'Its lamp is lit. A critical hit on it, an arrow, or blocking two of its hits clean breaks the glass: the light goes out, its armour is halved, and it spends its next turn lighting the lamp again.' },
    { id: 'lcbOut', name: 'Light Out', icon: 'lcbOut', short: 'Its lamp is out. It spends its next turn lighting it again.', full: 'You put its lamp out. Nobody is in the light, and it spends its next turn lighting the lamp again instead of attacking.' },
    { id: 'lcbGls', name: 'Broken Glass', icon: 'lcbGls', short: 'Its armour is halved for the rest of the fight.', full: 'You broke the glass of its lamp, and its armour is halved for the rest of the fight.' },
  ]);
}
