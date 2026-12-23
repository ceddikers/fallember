'use strict';
// THE BARBER (area 4 act 2, plan 75). Thin as his own pole: a striped waistcoat, a waxed moustache, a razor, and opinions about your hair. Data and rules only.
//
// HIS RULE: IN THE CHAIR.
//  - A chair comes up out of the floor behind one of you and he has you in it (u.brbIn). Block it and you never sit down.
//  - Whoever is in the chair can't be swapped out, and he has no time for anybody else.
//  - Block the last cut of a razor move clean and that's a close shave: up you get, 1 Focus better off, and looking very well.
//  - Lather (u.brbFoam): the razor cuts 40% deeper through it. Block anything at all and it's off.
//
//   brbChair   Take a Seat      a bow, a sweep of the cape, and the chair does the rest (1)
//   brbLather  Lather           whips it up, up, up; one cheek, the other cheek (2)
//   brbTrim    Just a Trim      six little cuts. He steps back. He looks. There's one he missed (6, and 1)
//   brbShave   Close Shave      sharpens it; and then he's on the other side of you (1)
//   brbPole    The Pole         a thrust, both feet round it, and over the top, at whoever's next (3)
//   brbTowel   Hot Towel        over your face. Pat, pat, pat. And off it comes (2)
const BRB_FOAM = 1.4, brbIs = u => !!u && u.kind === 'barber', brbSat = F => F.units.find(h => h.side === 'hero' && h.brbIn && !h.down) || null, BRB_RAZOR = new Set(['brbTrim', 'brbShave']);
const BRB_BT = {
  brbChair: [1.55, 1.8, 2.15], brbLather: [[1.75, 2.17], [2.05, 2.41], [1.6, 2.2]], brbTrim: [[1.2, 0.23, 0.78], [1.35, 0.26, 1.15], [1.1, 0.21, 0.6]], brbShave: [2.15, 2.6, 1.85], brbPole: [[1.15, 1.85, 2.6], [1.35, 1.95, 2.9], [1.15, 2.0, 2.62]], brbTowel: [[1.3, 2.35], [1.5, 2.2], [1.2, 2.65]],
};
const BRB_LT = { wt: 3, str: 0.24 }, BRB_MD = { wt: 6, str: 0.66 }, BRB_HV = { wt: 11, str: 1.25, big: true };
function brbSit(F, h, by) { if (h.brbIn || h.down || h.off) return; h.brbIn = by.id + 1; fightEmit(F, 'brbSit', { unit: h, by }); }
function brbUp(F, h, why) { if (!h.brbIn) return; h.brbIn = 0; fightEmit(F, 'brbUp', { unit: h, why }); }
function brbFoamOff(F, h, why) { if (!h.brbFoam) return; h.brbFoam = 0; fightEmit(F, 'brbRinse', { unit: h, why }); }

function brbChairPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, BRB_BT.brbChair), y = twnGy(a, g, 3), X = g.x + 38; a.bbP = { T, g };
  twnSet(F, a, { P: [[0.12, u.x, 0], [0.78, X + 6, y, 'walk'], [T - 0.3, X + 6, y], [T - 0.14, X + 12, y], [T, X - 4, y, 'in'], [T + 0.2, X - 8, y, 'out']], home: { at: 0.95, dur: 0.74, face: 0 } },
    [[0.12, 'wkGo', 0.12], [0.8, 'wkGo', 0], [1.02, 'cpBow', 0.2], [T - 0.36, 'cpBowB', Math.max(0.1, T - 1.44)], [T - 0.13, 'cpBack', 0.2], [T, 'cpSwing', 0.1, 'in'], [T + 0.13, 'cpSwingF', 0.13, 'out'], [T + 0.46, 'cpDone', 0.2]], [twnB(a, T, g, Object.assign({ bb: 'cape', far: true }, BRB_MD, { str: 0.5 }))]);
}
function brbLatherPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, BRB_BT.brbLather), y = twnGy(a, g, 3), X = g.x + 34, K = [[0.12, 'wkGo', 0.12], [0.76, 'wkGo', 0], [0.94, 'ltMix', 0.16]], z = T[0]; let t = 0.94, i = 0; while (t < z - 0.44) { t += 0.13; K.push([t, i++ % 2 ? 'ltMix' : 'ltMixB', 0.13]); }
  K.push([z - 0.12, 'ltUpA', 0.2], [z, 'ltUp', 0.09, 'in'], [z + 0.11, 'ltUpF', 0.1, 'out'], [T[1] - 0.1, 'ltDnA', Math.max(0.1, T[1] - z - 0.24)], [T[1], 'ltDn', 0.08, 'in'], [T[1] + 0.13, 'ltDnF', 0.12, 'out'], [T[1] + 0.5, 'ltLook', 0.22]);
  a.bbP = { T, g, mix: [0.94, t] }; twnSet(F, a, { P: [[0.12, u.x, 0], [0.78, X + 5, y, 'walk'], [z - 0.12, X + 9, y], [z, X - 1, y, 'in'], [T[1] - 0.1, X + 5, y], [T[1], X - 3, y, 'in'], [T[1] + 0.3, X + 6, y, 'out']], home: { at: 0.85, dur: 0.74, face: 0 } }, K, T.map((q, j) => twnB(a, q, g, Object.assign({ bb: j ? 'foamB' : 'foam' }, j ? BRB_MD : BRB_LT, { str: j ? 0.6 : 0.36 }))));
}
function brbTrimPlan(F, a) {
  const u = a.actor, g = twnOnly(a), [t0, gap, hold] = jgBeat(F, a, BRB_BT.brbTrim), y = twnGy(a, g, 3), X = g.x + 32, T = Array.from({ length: 6 }, (_, i) => t0 + i * gap), Z = T[5] + hold, K = [[0.12, 'wkRz', 0.12], [0.8, 'wkRz', 0], [t0 - 0.09, 'snA2', 0.16]], P = [[0.12, u.x, 0], [0.82, X + 7, y, 'walk'], [t0 - 0.09, X + 7, y]];
  T.forEach((t, i) => { const n = 1 + i % 3; K.push([t, 'snB' + n, Math.min(0.085, gap * 0.4), 'in']); if (i < 5) K.push([t + gap * 0.55, 'snA' + (1 + (i + 1) % 3), gap * 0.42]); P.push([t, X - (i % 2 ? 3 : 0), y + (i % 3 - 1) * 1.5, 'in'], [t + gap * 0.5, X + 3, y]); });
  K.push([T[5] + 0.12, 'snF', 0.11, 'out'], [T[5] + 0.12 + hold * 0.3, 'snLook', 0.2], [Z - 0.22 - hold * 0.12, 'snLookB', hold * 0.3], [Z - 0.12, 'snZa', 0.16], [Z, 'snZ', 0.08, 'in'], [Z + 0.13, 'snZf', 0.12, 'out'], [Z + 0.5, 'snBlow', 0.24]); P.push([T[5] + 0.12 + hold * 0.3, X + 17, y, 'out'], [Z - 0.12, X + 14, y], [Z, X - 5, y, 'in'], [Z + 0.3, X, y]);
  a.bbP = { T: T.concat([Z]), g, hold }; twnSet(F, a, { P, home: { at: 0.92, dur: 0.7, face: 0 } }, K, T.map(t => twnB(a, t, g, Object.assign({ bb: 'snip' }, BRB_LT, { str: 0.2 }))).concat([twnB(a, Z, g, Object.assign({ bb: 'cut', brRz: 1 }, BRB_HV, { str: 0.85 }))]));
}
function brbShavePlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, BRB_BT.brbShave), y = twnGy(a, g, 3), X = g.x + 92, K = [[0.12, 'wkRz', 0.12], [0.5, 'wkRz', 0], [0.7, 'svTake', 0.18]], S = [], n = Math.max(2, Math.round((T - 1.3) / 0.27)); for (let i = 0; i < n; i++) { const t = 0.7 + (i + 1) * (T - 0.52 - 0.7) / n; S.push(t); K.push([t, i % 2 ? 'svTake' : 'svPull', (T - 0.52 - 0.7) / n]); }
  K.push([T - 0.24, 'svLow', 0.24], [T - 0.08, 'svLowB', 0.14], [T, 'svCut', 0.08, 'in'], [T + 0.1, 'svCutF', 0.1, 'out'], [T + 0.6, 'svStand', 0.3], [T + 0.8, 'svFlick', 0.1, 'in'], [T + 1.0, 'svShut', 0.16]);
  a.bbP = { T, g, S }; twnSet(F, a, { P: [[0.12, u.x, 0], [0.56, X, y, 'walk'], [T - 0.24, X, y], [T - 0.1, X + 9, y], [T, g.x - 6, y + 2, 'in'], [T + 0.1, g.x - 56, y + 2, 'out'], [T + 0.3, g.x - 60, y + 2]], fl: [[0, 1], [T + 0.5, 0]], home: { at: 1.15, dur: 0.62, hop: 46, face: 1 } }, K, [twnB(a, T, g, Object.assign({ bb: 'shave', brRz: 1 }, BRB_HV, { str: 1.35 }))]);
}
function brbPolePlan(F, a) {
  const u = a.actor, T = jgBeat(F, a, BRB_BT.brbPole), W = jgWho(F, a, 3), gy = i => twnGy(a, W[i], 3); a.bbP = { T, W };
  const x0 = W[0].x + 54, x1 = W[1].x + 36, x2 = W[2].x + 54, z = T[1] - 0.4;
  twnSet(F, a, { P: [[0.14, u.x, 0], [0.7, x0 + 16, gy(0), 'walk'], [T[0] - 0.13, x0 + 22, gy(0)], [T[0], x0, gy(0), 'in'], [T[0] + 0.12, x0 + 2, gy(0)], [z, x1 + 26, gy(1), 'walk'], [T[1], x1, gy(1), 'lin', 15], [T[1] + 0.18, x1 + 8, gy(1), 'out', 22], [T[1] + 0.36, x1 + 30, gy(1), 'in', 0], [T[2] - 0.3, x2 + 24, gy(2), 'walk'], [T[2], x2, gy(2), 'in', 0, 30], [T[2] + 0.3, x2, gy(2)]], home: { at: 0.62, dur: 0.72, face: 0 } },
    [[0.14, 'wkGo', 0.12], [0.5, 'plTwirl', 0.2], [T[0] - 0.13, 'plJabA', 0.24], [T[0], 'plJab', 0.08, 'in'], [T[0] + 0.13, 'plJabF', 0.12, 'out'], [z, 'plPlant', 0.18], [z + 0.16, 'plVault', 0.16], [T[1], 'plKick', 0.12, 'in'], [T[1] + 0.14, 'plKickF', 0.13, 'out'], [T[1] + 0.36, 'plLand', 0.16], [T[2] - 0.26, 'plSpin', 0.12], [T[2] - 0.11, 'plOverA', 0.14], [T[2], 'plOver', 0.09, 'in'], [T[2] + 0.13, 'plOverF', 0.12, 'out'], [T[2] + 0.5, 'plRest', 0.22]],
    [twnB(a, T[0], W[0], Object.assign({ bb: 'jab' }, BRB_MD)), twnB(a, T[1], W[1], Object.assign({ bb: 'kick' }, BRB_MD)), twnB(a, T[2], W[2], Object.assign({ bb: 'over' }, BRB_HV, { str: 1.0 }))]);
}
function brbTowelPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, BRB_BT.brbTowel), y = twnGy(a, g, 3), X = g.x + 33, K = [[0.12, 'wkGo', 0.12], [0.6, 'twSwing', 0.2], [T[0] - 0.5, 'twSwingB', Math.max(0.2, T[0] - 1.1)], [T[0] - 0.13, 'twBack', 0.26], [T[0], 'twLay', 0.09, 'in'], [T[0] + 0.14, 'twLayF', 0.13]], pats = []; let t = T[0] + 0.14, i = 0; while (t < T[1] - 0.5) { t += 0.17; K.push([t, i % 2 ? 'twPatA' : 'twPatB', 0.15]); pats.push(t); i++; }
  K.push([T[1] - 0.12, 'twSlapA', Math.min(0.3, T[1] - 0.12 - t)], [T[1], 'twSlap', 0.09, 'in'], [T[1] + 0.13, 'twSlapF', 0.12, 'out'], [T[1] + 0.46, 'twWhisk', 0.16]);
  a.bbP = { T, g, pats }; twnSet(F, a, { P: [[0.12, u.x, 0], [0.8, X + 8, y, 'walk'], [T[0] - 0.13, X + 12, y], [T[0], X - 1, y, 'in'], [T[1] - 0.12, X + 7, y], [T[1], X - 4, y, 'in'], [T[1] + 0.3, X + 5, y, 'out']], home: { at: 0.8, dur: 0.7, face: 0 } }, K, [twnB(a, T[0], g, Object.assign({ bb: 'towel' }, BRB_LT, { str: 0.4, mag: 0.2, el: 'fire' })), twnB(a, T[1], g, Object.assign({ bb: 'slap' }, BRB_HV, { str: 0.95 }))]);
}
const brbBare = (n, big = true) => Array.from({ length: n }, (_, i) => Object.assign({ at: 1.5 + i * 0.4, input: 'guard', keys: [] }, i === n - 1 && big ? BRB_HV : BRB_MD)), brbHome = (p, t) => [[t, p, 0], [t + 0.22, 'homeW', 0.2], [t + 0.76, 'homeW', 0], [t + 1.0, 'idle', 0.24]];
Object.assign(MOVES, {
  brbChair: { name: 'Take a Seat', who: 'barber', ranged: true, delay: 0.85, prep: brbChairPlan, lead: [], blows: [Object.assign({ at: 1.6, input: 'guard', keys: [] }, BRB_MD)], tail: brbHome('cpDone', 0.86), end: 1.9 },
  brbLather: { name: 'Lather', who: 'barber', ranged: true, delay: 0.95, prep: brbLatherPlan, lead: [], blows: brbBare(2, false), tail: brbHome('ltLook', 0.76), end: 1.78 },
  brbTrim: { name: 'Just a Trim', who: 'barber', ranged: true, delay: 1.05, prep: brbTrimPlan, lead: [], blows: Array.from({ length: 6 }, (_, i) => Object.assign({ at: 1.2 + i * 0.23, input: 'guard', keys: [] }, BRB_LT, { str: 0.2 })).concat([Object.assign({ at: 3.1, input: 'guard', keys: [] }, BRB_HV, { str: 0.85 })]), tail: brbHome('snBlow', 0.84), end: 1.86 },
  brbShave: { name: 'Close Shave', who: 'barber', ranged: true, delay: 1.1, prep: brbShavePlan, lead: [], blows: brbBare(1), tail: [[1.1, 'svShut', 0], [1.26, 'svHop', 0.12], [1.66, 'svHop', 0], [1.8, 'hmLand', 0.1], [2.04, 'idle', 0.22]], end: 2.06 },
  brbPole: { name: 'The Pole', who: 'barber', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1, prep: brbPolePlan, lead: [], blows: brbBare(3), tail: brbHome('plRest', 0.56), end: 1.58, camTall: 116 },
  brbTowel: { name: 'Hot Towel', who: 'barber', ranged: true, delay: 1.0, prep: brbTowelPlan, lead: [], blows: brbBare(2), tail: brbHome('twWhisk', 0.72), end: 1.74 },
});
KITS.barber = { name: 'The Barber', art: 'barber', hp: 1180, stats: { str: 62, mag: 30, def: 15, res: 16, spd: 35 }, stagger: 42, weak: ['earth'], resist: [], ofrFav: 'chair', moves: ['brbChair', 'brbLather', 'brbTrim', 'brbShave', 'brbPole', 'brbTowel'],
  ai: (F, u) => { const s = brbSat(F); if (!s && !F.twTry && (!u.mem.twLast || u.mem.twLast !== 'brbChair' && F.rng() < 0.55)) return twnDid(u, 'brbChair'); if (s) return twnPick(F, u, [['brbLather', s.brbFoam ? 0 : 1.2], ['brbTrim', s.brbFoam ? 1.8 : 0.9], ['brbShave', s.brbFoam ? 1.8 : 0.9], ['brbTowel', 0.8]]); return twnPick(F, u, [['brbPole', 1.3], ['brbTrim', 0.8], ['brbShave', 0.8], ['brbTowel', 1], ['brbLather', 0.6]]); } };
{
  FIGHTS.barber = { name: 'The Barber', field: 'harbourtown', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'barber', x: 462, y: FIGHT_Y }] }; if (typeof withParty === 'function') FIGHTS.barberAct = withParty(FIGHTS.barber, [{ kind: 'mage' }, { kind: 'duelist' }], []);
  FIGHTS.barberSat = Object.assign({}, FIGHTS.barberAct || FIGHTS.barber, { brbStart: true });          // (one of them already seated and lathered: for filming)
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); for (const h of F.units.concat(F.bench || [])) { h.brbIn = 0; h.brbFoam = 0; } if (F.units.some(brbIs)) { const c0 = F.canSwap; F.canSwap = () => (!c0 || c0()) && !(F.turn && F.turn.brbIn); if (def.brbStart) { const h = F.living('hero')[0]; h.brbIn = F.units.find(brbIs).id + 1; h.brbFoam = 1; } } return F; };
  const fs0 = fightStart; fightStart = function (F, actor, moveId, target) { if (brbIs(actor) && MOVES[moveId] && MOVES[moveId].who === 'barber' && !MOVES[moveId].spread) { const s = brbSat(F); if (s) target = s; } return fs0.call(this, F, actor, moveId, target); };
  const sw0 = fightSwap; fightSwap = function (F, out) { if (out && out.brbIn) { if (F.phase === 'menu') fightEmit(F, 'brbStay', { unit: out }); return false; } const r = sw0.apply(this, arguments); if (r && out) out.brbFoam = 0; return r; };
  const fd0 = fightDamage; fightDamage = function (from, to, d) { const r = fd0.apply(this, arguments); return brbIs(from) && to && to.brbFoam && d && d.brRz && typeof r === 'number' ? Math.round(r * BRB_FOAM) : r; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const seen = b.brbSeen, r = fr0(F, a, b); b.brbSeen = !!b.grade; if (seen || !b.grade || a.actor.side === 'hero') return r; const h = b.struckU || b.tgt || a.target; if (!h || h.side !== 'hero') return r; const ok = b.grade === 'clean' || b.grade === 'good', clean = b.grade === 'clean' && b.key !== 'dodge';
    if (h.brbFoam && ok) brbFoamOff(F, h, 'block'); if (!brbIs(a.actor)) return r;
    if (a.id === 'brbChair' && !clean && b.grade !== 'good') brbSit(F, h, a.actor); if (a.id === 'brbLather' && b.def.bb === 'foamB' && !ok && !h.down) { h.brbFoam = 1; fightEmit(F, 'brbLather', { unit: h, by: a.actor }); }
    if (b.def.brRz && clean && h.brbIn) { brbUp(F, h, 'shave'); fightGain(h, 1); } return r;
  };
  const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments); for (const h of F.units) if (h.brbIn) { const w = F.units[h.brbIn - 1]; if (h.down || !w || w.down || !brbIs(w)) brbUp(F, h, 'gone'); } return r; };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'brbIn', name: 'In the Chair', icon: 'brbIn', short: "Can't be swapped out, and the Barber only goes for this fighter. Block the last cut of a razor move clean to get up.", full: "This fighter is in the Barber's chair. They can't be swapped out, and he goes for nobody else but with his pole. Block the last cut of Just a Trim or Close Shave clean and they get up with 1 more Focus." },
  { id: 'brbFoam', name: 'Lathered', icon: 'brbFoam', short: "The Barber's razor hits this fighter 40% harder. Blocking any hit takes it off.", full: "Covered in foam. The last cut of Just a Trim and Close Shave deal 40% more damage to this fighter. Blocking any hit takes the foam off." },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function brbStatuses(F, u, add) { if (u.side !== 'hero' || u.down) return; if (u.brbIn) add('brbIn', 1); if (u.brbFoam) add('brbFoam', 1); }
