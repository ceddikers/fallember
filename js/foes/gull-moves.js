'use strict';
// THE GULL (area 4 act 1, plan 75): its moves, its rule, its mind (data and engine only). It is drawn in gull.js, effects in gull-fx.js. Names start with gul.
//
// A gull the size of a goose, dirty white, with one bad eye. It sits on the top of an old mooring post and looks at you with the good one, and then it turns its head
// round and looks at you with the other one. Round its neck, on a bit of string, is everything it has ever taken that it couldn't eat: a key, a teaspoon, a ring, a bell.
//
// ITS RULE: FINDERS KEEPERS.
//  - Snatch takes a bottle out of your pouch (none there: Focus from whoever it hit) unless it's blocked clean. It keeps off its post while it has it, flying about with it in its feet;
//  - on its next turn it uses it, on itself;
//  - hit it hard enough before that and it lets go, and the bottle works for whoever hit it. If it would do nothing for them it goes back in the pouch.
//
//   gulSnatch Snatch         up, round, and down past your bag, feet first
//   gulDive   Dive           round and round over the lot of you; and then its wings shut and it's straight down on one. Its bill sticks in the sand
//   gulChips  Chips          five quick, and it's finished, and it walks off; it isn't finished (6, all on the same one)
//   gulMine   Mine           stands on your head and flaps (2)
//   gulScream Scream         no hit: the next of its friends gets its turn sooner
//   gulUse    Finders Keepers  uses what it took
const GUL_UP = 22, GUL_Z = h => h - GUL_UP;          // (how high the top of its post is. A plan's heights are from there; GUL_Z(0): on the sand)
const GUL_HOLD = 0.18, GUL_WAIT = [0.05, 0.4, 0.8], GUL_LAPS = [1, 2, 3], GUL_PECK = [[0.24, 0.24, 0.24, 0.24, 1.25], [0.24, 0.24, 0.4, 0.24, 0.95], [0.36, 0.24, 0.24, 0.24, 1.6]], GUL_RIDE = [0.68, 1.0, 1.36];
const gulIs = u => !!u && u.kind === 'gull', GUL_TAKES = ['potion', 'draught', 'honey', 'clear'], gulName = L => (L.id ? POUCH[L.id].name : L.focus + ' Focus');
// off its post: down, and up off it with one great flap
const gulOff = (u, K, P) => { K.push([0.18, 'tkA', 0.16], [0.3, 'tkB', 0.1, 'in']); P.push([0.2, u.x, 0], [0.32, u.x - 3, 0, 'out', 12]); };
const GUL_BACK = [[0.3, 'fy', 0.2], [1.06, 'fy', 0], [1.24, 'laA', 0.16], [1.34, 'laB', 0.08, 'in'], [1.6, 'idle', 0.24]], GUL_HOME = { at: 0.3, dur: 0.98, hop: 62 }, GUL_END = 1.6;
function gulSnatchPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, GUL_WAIT), K = [], P = [], y = sfkGy(a, g, 1), X = Math.min(u.x + 6, g.x + 170), T0 = 1.16 + w, T = T0 + 0.5; gulOff(u, K, P);
  // up the back of the field, a turn on one wing at the top, and down in one long line
  P.push([0.98, X, y * 0.5, 'out', GUL_Z(132)], [T0, X + 16, y, null, GUL_Z(138)], [T - 0.16, g.x + 58, y, 'in', GUL_Z(44)], [T, g.x + 17, y, 'lin', GUL_Z(16)]);
  K.push([0.46, 'fy', 0.14], [0.94, 'fy', 0], [1.1, 'bnk', 0.18], [T0 - 0.04, 'bnk', 0], [T0 + 0.12, 'stA', 0.14, 'in'], [T - 0.18, 'stA', 0], [T - 0.04, 'stB', 0.12], [T, 'stC', 0.04, 'in'], [T + 0.12, 'stD', 0.1, 'out']);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 8, str: 1.05, big: true, gulS: true })], { P, fl: [[0, 1]], go: T0, past: [-76, -8, 0.34], home: Object.assign({}, GUL_HOME, { at: 0.34, hop: 92 }) });
}
function gulDivePlan(F, a) {
  const u = a.actor, g = sfkOne(a), n = jgBeat(F, a, GUL_LAPS), K = [], P = [], y = sfkGy(a, g, 1), R = sfkRow(F), cx = (R.x0 + R.x1) / 2 + 10, rx = 58, top = GUL_Z(140), s0 = 1.02, H = 0.5, s1 = s0 + n * H, T = s1 + 0.62, fl = [[0, 1]]; gulOff(u, K, P);
  P.push([s0, cx + rx, -8, 'out', top]); K.push([0.46, 'fy', 0.14], [0.86, 'fy', 0], [s0, 'bnk', 0.14]);
  for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1, t0 = s0 + i * H; P.push([t0 + H, cx + d * rx, i % 2 ? -8 : 10, null, top - 6 + 8 * (i % 2)]); K.push([t0 + 0.2, 'gl', 0.16], [t0 + H - 0.16, 'gl', 0], [t0 + H, 'bnk', 0.14]); fl.push([t0 + H, d < 0 ? 0 : 1]); }
  // over the one it's for: up a bit, over on its nose, wings shut
  const back = n % 2; P.push([s1 + 0.24, g.x + 2, y, null, top + 6], [T - 0.3, g.x + 1, y, null, top + 8], [T, g.x + 1, y, 'in', GUL_Z(56)]); K.push([s1 + 0.14, 'dvA', 0.12], [s1 + 0.32, 'dvB', 0.16, 'in'], [T, 'dvB', 0]); void back;
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 12, str: 1.42, big: true, gulD: true })], { P, fl, laps: [s0, s1], drop: T - 0.3, past: [16, 3, 0.05], home: { at: 1.12, dur: 0.86, hop: 58 } });
}
function gulChipsPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, GUL_PECK), K = [], P = [], y = sfkGy(a, g, 1), X = g.x + 47, Z = GUL_Z(0), T = [1.36], D = 0.022; for (const d of w) T.push(T[T.length - 1] + d); gulOff(u, K, P);
  P.push([0.88, X + 20, y, 'lin', Z, 24], [1.16, X + 3, y, 'walk', Z], [T[0], X, y, 'in', Z]); K.push([0.44, 'fy', 0.12], [0.6, 'gl', 0.12], [0.78, 'laA', 0.12], [0.9, 'laB', 0.08, 'in'], [1.0, 'wd', 0.1], [1.12, 'wd', 0], [T[0] - 0.08, 'pkA', 0.14]);
  for (let i = 0; i < 5; i++) { K.push([T[i], i % 2 ? 'pkD' : 'pkB', 0.05, 'in']); if (i < 4) K.push([T[i + 1] - 0.07, i % 2 ? 'pkA' : 'pkC', Math.min(0.12, w[i] - 0.09)]); P.push([T[i] + 0.04, X - (i % 2), y, 'out', Z]); }
  // done. It turns its back, and off it goes; no it doesn't
  const t5 = T[4], tL = T[5], e = tL - 0.42; K.push([t5 + 0.2, 'gp', 0.12], [t5 + 0.34, 'wd', 0.12], [e - 0.06, 'wd', 0], [e + 0.04, 'lb', 0.1], [tL - 0.24, 'pkW', 0.14, 'out'], [tL - 0.1, 'pkW2', 0.12], [tL, 'pkX', 0.07, 'in'], [tL + 0.14, 'pkY', 0.1, 'out']);
  P.push([t5 + 0.26, X + 4, y, null, Z], [e - 0.02, X + 16 + 16 * (e - t5), y + 3, 'walk', Z], [tL - 0.26, X + 14 + 16 * (e - t5), y + 1, null, Z], [tL - 0.1, X + 9, y, 'in', Z, 12], [tL, X - 3, y, 'in', Z]);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, g, i < 5 ? { wt: 3, str: 0.24, gulP: i } : { wt: 9, str: 0.82, big: true, gulP: 5 })), { P, fl: [[0, 1], [t5 + 0.24, 0], [e + 0.1, 1]], off: [t5 + 0.24, e], home: Object.assign({}, GUL_HOME, { at: 0.42, dur: 0.86 }) }); void D;
}
function gulMinePlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, GUL_RIDE), K = [], P = [], y = sfkGy(a, g, 2), Z = GUL_Z(43), Y = GUL_Z(36), T1 = 1.42, T2 = T1 + w; gulOff(u, K, P);
  P.push([0.94, g.x + 44, y, 'out', GUL_Z(120)], [T1 - 0.16, g.x + 8, y, null, GUL_Z(96)], [T1, g.x + 3, y, 'in', Z], [T1 + 0.12, g.x + 3, y, 'out', Y], [T2 - 0.3, g.x + 3, y, null, Y], [T2 - 0.1, g.x + 5, y, 'out', Z + 15], [T2, g.x + 3, y, 'in', Y]);
  K.push([0.46, 'fy', 0.14], [0.9, 'fy', 0], [1.12, 'laA', 0.16], [T1 - 0.08, 'mnA', 0.1], [T1, 'mnB', 0.06, 'in'], [T1 + 0.16, 'mnF', 0.12], [T2 - 0.3, 'mnF', 0], [T2 - 0.1, 'mnU', 0.16, 'out'], [T2, 'mnD', 0.07, 'in'], [T2 + 0.14, 'mnE', 0.12, 'out']);
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 6, str: 0.62, gulM: 0 }), sfkB(a, T2, g, { wt: 9, str: 0.94, big: true, gulM: 1 })], { P, fl: [[0, 1]], with: true, ride: [T1, T2], home: Object.assign({}, GUL_HOME, { at: 0.44, dur: 0.9, hop: 48 }) });
}
// the friend whose turn is next
const gulPal = (F, u) => F.living('enemy').filter(q => q !== u && !q.passive).sort((p, q) => p.next - q.next)[0] || null;
function gulScreamPlan(F, a) { const u = a.actor, q = gulPal(F, u); a.gulPal = q; if (!q) return; q.next = Math.min(q.next, F.now + Math.max(0, q.next - F.now) * 0.3); fightEmit(F, 'gulCall', { unit: q, from: u }); }
// what it does with it: a potion heals, honey heals less and hurries it, a draught or Focus hurries it, clearwater washes everything off it
function gulUsePlan(F, a) {
  const u = a.actor, L = u.gulHas; if (!L) return; u.gulHas = null; a.gulL = L; const heal = L.id === 'potion' ? 0.24 : L.id === 'honey' ? 0.14 : L.id === 'clear' ? 0.08 : 0, n = Math.min(u.hpMax - u.hp, Math.round(u.hpMax * heal)); if (n > 0) u.hp += n; if (L.id === 'clear') fightCleanse(u);
  a.gulQuick = !L.id || L.id === 'draught' || L.id === 'honey'; if (a.gulQuick) a.move = Object.assign({}, a.move, { delay: 0.4 }); fightEmit(F, 'gulUsed', { unit: u, id: L.id || null, heal: n, quick: a.gulQuick });
}
Object.assign(MOVES, {
  gulSnatch: { name: 'Snatch', who: 'gull', ranged: true, delay: 1, prep: gulSnatchPlan, lead: [], blows: fltOneB, tail: [[0.2, 'stD', 0], [0.42, 'fy', 0.2], [1.12, 'fy', 0], [1.3, 'laA', 0.16], [1.4, 'laB', 0.08, 'in'], [1.66, 'idle', 0.24]], end: 1.66 },
  gulDive: { name: 'Dive', who: 'gull', ranged: true, delay: 1.1, prep: gulDivePlan, lead: [], blows: fltOneB, tail: [[0.05, 'dvS', 0.04, 'in'], [0.2, 'dvK', 0.12, 'out'], [0.32, 'dvL', 0.1], [0.44, 'dvK', 0.1], [0.56, 'dvL', 0.1], [0.74, 'dvP', 0.14], [0.96, 'dvQ', 0.2, 'lin'], [1.06, 'dvO', 0.06, 'in'], [1.26, 'fy', 0.16], [1.78, 'fy', 0], [1.94, 'laA', 0.14], [2.02, 'laB', 0.07, 'in'], [2.28, 'idle', 0.24]], end: 2.28 },
  gulChips: { name: 'Chips', who: 'gull', ranged: true, delay: 1.05, prep: gulChipsPlan, lead: [], blows: fltOneB, tail: [[0.34, 'pkY', 0], [0.46, 'fy', 0.12], [1.06, 'fy', 0], [1.24, 'laA', 0.16], [1.32, 'laB', 0.08, 'in'], [1.58, 'idle', 0.24]], end: 1.58 },
  gulMine: { name: 'Mine', who: 'gull', ranged: true, delay: 1.05, prep: gulMinePlan, lead: [], blows: fltOneB, tail: [[0.3, 'mnE', 0], [0.42, 'tkA', 0.1], [0.52, 'tkB', 0.08, 'in'], [0.64, 'fy', 0.1], [1.12, 'fy', 0], [1.3, 'laA', 0.16], [1.38, 'laB', 0.08, 'in'], [1.62, 'idle', 0.24]], end: 1.62 },
  gulScream: { name: 'Scream', who: 'gull', ranged: true, bare: true, delay: 0.6, prep: gulScreamPlan, lead: [[0.24, 'scA', 0.22], [0.52, 'scA2', 0.26], [0.7, 'scB', 0.14, 'out'], [0.86, 'scC', 0.1], [0.98, 'scB', 0.08], [1.1, 'scC', 0.1], [1.22, 'scB', 0.08], [1.34, 'scC', 0.1], [1.46, 'scB', 0.08], [1.62, 'scB', 0], [1.86, 'look', 0.22], [2.2, 'look', 0], [2.46, 'idle', 0.24]], blows: [], tail: [], end: 2.46 },
  gulUse: { name: 'Finders Keepers', who: 'gull', ranged: true, bare: true, delay: 0.95, prep: gulUsePlan, lead: [[0.02, 'have', 0], [0.34, 'laA', 0.2], [0.44, 'laB', 0.08, 'in'], [0.66, 'usA', 0.2], [0.8, 'usB', 0.1, 'in'], [1.18, 'usB2', 0.34, 'lin'], [1.26, 'usC', 0.06, 'in'], [1.86, 'usC2', 0.56, 'lin'], [2.02, 'usD', 0.14], [2.24, 'usD', 0], [2.4, 'ruf', 0.12, 'out'], [2.62, 'ruf', 0], [2.9, 'idle', 0.26]], blows: [], tail: [], end: 2.9 },
});
KITS.gull = { name: 'Gull', art: 'gull', hp: 1120, stats: { str: 58, mag: 36, def: 18, res: 20, spd: 36, eva: 0 }, stagger: 34, weak: ['storm'], resist: ['wind'], pickY: 66, wsNo: true,
  moves: ['gulSnatch', 'gulDive', 'gulChips', 'gulMine', 'gulScream', 'gulUse'],
  ai: (F, u) => { if (u.gulHas) return sfkSay(u, 'gulUse'); const pal = gulPal(F, u); if (!u.mem.n) return sfkSay(u, F.rng() < 0.65 ? 'gulSnatch' : 'gulDive'); return sfkPick(F, u, [['gulSnatch', 1.5], ['gulDive', 1], ['gulChips', 1], ['gulMine', 0.9], ['gulScream', pal && sfkAgo(u, 'gulScream') > 3 ? 0.9 : 0]]); } };
// what there is in the pouch, or on whoever it's after
function gulLoot(F, g) {
  const P = fightPouch(F), L = P ? GUL_TAKES.filter(id => P[id] > 0) : []; if (L.length) { const id = L[Math.floor(F.rng() * L.length)]; P[id]--; return { id }; }
  const n = g && !g.down ? Math.min(2, Math.floor(g.focus || 0)) : 0; if (n > 0) { g.focus = Math.max(0, g.focus - n); return { focus: n }; } return null;
}
// it lets go. to: whoever hit it (nobody: it goes back in the pouch)
function gulLetGo(F, u, to) {
  const L = u.gulHas; if (!L) return; u.gulHas = null; const P = fightPouch(F), out = {}; let used = false;
  if (to && !to.down && to.side === 'hero') {
    if (!L.id) { fightGain(to, L.focus); out.focus = L.focus; used = true; }
    else if (L.id !== 'clear' || (to.fx && Object.keys(to.fx).length) || to.slow || to.bleed) { const o = to.hp >= to.hpMax && !POUCH[L.id].focus && !POUCH[L.id].cleanse ? {} : fightItem(F, { item: L.id, target: to }); if (o.heal > 0 || o.focus > 0 || o.cleansed) { Object.assign(out, o); used = true; } }
  }
  if (!used) { if (L.id) { if (P) P[L.id] = (P[L.id] || 0) + 1; } else if (L.from && !L.from.down) fightGain(L.from, L.focus); }
  fightEmit(F, 'gulDrop', { unit: u, to: used ? to : null, id: L.id || null, focus: out.focus || 0, heal: out.heal || 0, cleansed: !!out.cleansed });
}
{
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = gulIs(u) && b.grade && !b.gulSeen; if (his) b.gulSeen = true; const r = fr0.apply(this, arguments);
    if (his && b.def.gulS && b.grade !== 'clean' && b.key !== 'dodge' && !u.gulHas && !u.down) { const g = b.tgt || a.target, L = gulLoot(F, g); if (L) { L.from = g; L.n = L.max = Math.round(u.hpMax * GUL_HOLD); L.at = b.L; u.gulHas = a.gulGot = L; fightEmit(F, 'gulTook', { unit: u, from: g, id: L.id || null, focus: L.focus || 0 }); } }
    return r;
  };
  const fh0 = fightHurt; fightHurt = function (F, u, dmg, ...k) {
    const L = gulIs(u) ? u.gulHas : null, h0 = L ? u.hp : 0, r = fh0.call(this, F, u, dmg, ...k); if (L && u.gulHas === L) { L.n -= Math.max(0, h0 - u.hp); L.hit = F.t; if (L.n <= 0 || u.down || u.hp <= 0) gulLetGo(F, u, F.act && F.act.actor.side === 'hero' ? F.act.actor : null); } return r;
  };
  sfkFights('gull', 'Gull', { x: 462 }); FIGHTS.gullTwo = Object.assign({}, FIGHTS.gullAct, { name: 'Gull and friend', enemies: [{ kind: 'gull', x: 500, y: FIGHT_Y - 16 }, { kind: 'flatfoot', x: 430, y: FIGHT_Y + 12 }] });
  SFK_STAT.push((F, u, add) => { if (gulIs(u) && u.gulHas) add('gulHas', Math.max(1, Math.ceil(u.gulHas.n))); }); SFK_AUTO.push((F, u, id, m, t) => (gulIs(t) && t.gulHas ? 40 : 0));
  sfkGloss([{ id: 'gulHas', name: 'Finders Keepers', icon: 'gulHas', short: 'It has something of yours, and it uses it on its next turn. Do this much damage first and it lets go.', full: 'The Gull took something from you, and it uses it on itself on its next turn. The number is how much damage makes it let go. What it took then works for whoever hit it, or goes back in the pouch if they don\'t need it.' }]);
}
