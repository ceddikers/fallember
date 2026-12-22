'use strict';
// THE THUNDER KNIGHT (area 2 act 2's third elite, plan 25 section 2.7): his moves, kit, rule, mind and test fights (data and engine only:
// tools/check.js loads this file in Node). Drawn in js/foes/thknight.js, effects and sounds in thknight-fx.js.
//
// HIS RULE, COUNT THE THUNDER. He has been struck so often that the storm follows him. His thunder moves begin with a flash, and the blow
// lands when the thunder does:
//    Far       1.5 s after the flash
//    Near      1.0 s (from two thirds of his health)
//    Overhead  0.5 s (from one third)
// The gap is the same for every thunder move. The cloud at the back of the stage comes in as the storm does, and an icon says how near.
//
//   tnCleave  Thunder Cleave    (thunder) the sword straight up, the flash at 1.00, held; down with the thunder
//   tnBanner  Banner Strike     (thunder) he stands his broken pole in the ground beside them and steps back: the flash at 0.95, and the
//                               bolt takes the pole and jumps across into them. Static 2
//   tnRust    Rust Storm        his fist on his own breastplate, three times: a cloud of rust goes over each of them (1.50, 1.95, 2.40). Weak 1
//   tnSweep   Iron Sweep        he drags the point along the row: heaved up through one, down on the next, up through the last (1.70, 2.45, 3.20)
//   tnPeal    Rolling Peal      (thunder) he points at each of them, a flash each (0.80, 1.35, 1.90), and the thunders come in the same order
//   tnGrip    Gauntlet          he has them by the arm, and it runs out of him into them (1.30). Static 2, Slow 1
//   tnSky     Sky Splitter      (thunder) the sword levelled, the flash at 1.20: down the blade and out at the point. Then he is there, cutting
//                               (0.80 s later)
//   tnRod     Lightning Rod     he kneels. Until his next turn a weapon that hits him leaves Static 2 on whoever swung it, and his next
//                               thunder move is 30% heavier
//   tnGlare   Visor Glare       a bolt out of the helm's slit (0.90)
//   tnTwice   Twice-Struck      (thunder, not from far) two flashes (1.00, 1.45) and two cuts, each with its own thunder
//   tnStorm   The Storm Is Here (his ultimate: when it comes overhead, and every fifth turn after) he lifts the sword and the cloud comes down.
//                               A flash and a thunder for each of them: from far, from near, from overhead. Then it strikes HIM, and stays
//                               struck, and he swings the whole bolt across the three of them

const TN_GAPS = [1.5, 1, 0.5], TN_NAMES = ['Far', 'Near', 'Overhead'], TN_ROD = 0.3;
const tnIs = u => !!u && u.kind === 'thknight', tnOf = F => F.units.find(u => tnIs(u) && !u.down) || null, tnB = (at, keys, o) => Object.assign({ at, input: 'guard', keys }, o);
Object.assign(MOVES, {
  tnCleave: {
    name: 'Thunder Cleave', who: 'thknight', reach: 56, delay: 1.2, el: 'storm', thunder: true, plan: (F, a) => tnPlan(F, a),
    lead: [[0.62, 'tnWalk', 0.62, 'lin'], [0.8, 'tnUpW', 0.18], [1, 'tnUp', 0.2, 'in']],
    blows: [tnB(2.5, [[-0.16, 'tnUpH', 0.26], [0, 'tnHew', 0.12, 'in'], [0.2, 'tnHewF', 0.2, 'out']], { flash: 1, wt: 12, str: 1.1, el: 'storm', body: true, big: true, hew: true })],
    tail: [[0.85, 'tnHewF', 0], [1.2, 'tnStand', 0.34], [1.85, 'tnWalkB', 0.62, 'lin'], [2.2, 'idle', 0.35, 'out']], end: 2.2,
  },
  tnBanner: {
    name: 'Banner Strike', who: 'thknight', reach: 52, delay: 1.2, el: 'storm', static: 2, thunder: true, plan: (F, a) => tnPlan(F, a),
    lead: [[0.6, 'tnWalk', 0.6, 'lin'], [0.72, 'tnBnW', 0.2], [0.82, 'tnBnW2', 0.1], [0.9, 'tnBn', 0.08, 'in']],
    blows: [tnB(2.45, [[-0.1, 'tnBnF', 0.28], [0, 'tnBnL', 0.1, 'out']], { flash: 0.95, wt: 8, mag: 1.2, el: 'storm', pole: true })],
    tail: [[0.5, 'tnBnL', 0], [0.8, 'tnBnT', 0.28], [1.1, 'tnBnB', 0.28], [1.75, 'tnWalkB', 0.6, 'lin'], [2.1, 'idle', 0.35, 'out']], end: 2.1,
  },
  tnRust: {
    name: 'Rust Storm', who: 'thknight', ranged: true, spread: 'row', mix: true, wild: true, delay: 1, noStatic: true, plan: (F, a) => tnTrim(F, a),
    lead: [[0.5, 'tnRsW', 0.46], [0.9, 'tnRsO', 0.36]],
    blows: [1.5, 1.95, 2.4].map((at, i) => tnB(at, [[-0.31, 'tnRsW', 0.16], [-0.19, 'tnRs', 0.08, 'in'], [-0.03, 'tnRsO', 0.14, 'out']], { wt: 3, str: 0.32, rust: i, inflict: { id: 'weak', n: 1 } })),
    tail: [[0.6, 'idle', 0.55, 'out']], end: 0.65,
  },
  tnSweep: {
    name: 'Iron Sweep', who: 'thknight', reach: 50, spread: 'row', delay: 1.3, noStatic: true, plan: (F, a) => tnTrim(F, a),
    lead: [[1.2, 'tnDr', 1.1, 'lin'], [1.42, 'tnSwW', 0.2]],
    blows: [0, 1, 2].map(i => tnB(1.7 + i * 0.75, i === 1 ? [[-0.5, 'tnSwUF', 0.14], [-0.14, 'tnSwUF', 0], [0, 'tnSwD', 0.12, 'in'], [0.16, 'tnSwDF', 0.16, 'out']] : [[-0.34, i ? 'tnDr' : 'tnSwW', 0.16], [-0.14, 'tnSwW', 0.18], [0, 'tnSwU', 0.12, 'in'], [0.16, 'tnSwUF', 0.16, 'out']], { wt: 6, str: 0.48, body: true, sweep: i })),
    tail: [[0.5, 'tnSwUF', 0], [0.85, 'tnStand', 0.34], [1.5, 'tnWalkB', 0.62, 'lin'], [1.85, 'idle', 0.35, 'out']], end: 1.85,
  },
  tnPeal: {
    name: 'Rolling Peal', who: 'thknight', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.3, el: 'storm', thunder: true, plan: (F, a) => { tnTrim(F, a); tnPlan(F, a); },
    lead: [[0.55, 'tnPtW', 0.5], [0.8, 'tnPt', 0.16, 'in'], [1.1, 'tnPtW', 0.24], [1.35, 'tnPt', 0.16, 'in'], [1.65, 'tnPtW', 0.24], [1.9, 'tnPt', 0.16, 'in'], [2.2, 'tnPtH', 0.28]],
    blows: [0, 1, 2].map(i => tnB(2.3 + i * 0.55, [[0, 'tnPt', 0.1]], { flash: 0.8 + i * 0.55, wt: 4, mag: 0.6, el: 'storm', peal: i })),
    tail: [[0.35, 'tnPt', 0.1], [0.95, 'idle', 0.55, 'out']], end: 1,
  },
  tnGrip: {
    name: 'Gauntlet', who: 'thknight', reach: 46, delay: 1.1, el: 'storm', static: 2,
    lead: [[0.75, 'tnWalk', 0.75, 'lin'], [1.12, 'tnGrW', 0.34]],
    blows: [tnB(1.3, [[0, 'tnGr', 0.12, 'in'], [0.22, 'tnGrH', 0.2, 'out']], { wt: 5, str: 0.2, mag: 0.4, el: 'storm', body: true, grip: true, inflict: { id: 'slow', n: 1 } })],
    tail: [[0.8, 'tnGrH', 0], [1.1, 'tnStand', 0.3], [1.75, 'tnWalkB', 0.62, 'lin'], [2.1, 'idle', 0.35, 'out']], end: 2.1,
  },
  tnSky: {
    name: 'Sky Splitter', who: 'thknight', reach: 56, delay: 1.4, el: 'storm', thunder: true, plan: (F, a) => { tnPlan(F, a); a.blows[1].L = a.blows[0].L + 0.8; },
    lead: [[0.55, 'tnLvW', 0.5], [0.95, 'tnLv', 0.38, 'out']],
    blows: [tnB(2.7, [[-0.1, 'tnLv', 0.1], [0, 'tnLvK', 0.07, 'in'], [0.14, 'tnLvK', 0]], { flash: 1.2, wt: 7, mag: 1.1, el: 'storm', lance: true }), tnB(3.5, [[-0.2, 'tnLvR', 0.4, 'lin'], [0, 'tnLvC', 0.14, 'in'], [0.2, 'tnLvF', 0.2, 'out']], { wt: 6, str: 0.5, el: 'storm', body: true, cut: true })],
    tail: [[0.6, 'tnLvF', 0], [0.95, 'tnStand', 0.34], [1.6, 'tnWalkB', 0.62, 'lin'], [1.95, 'idle', 0.35, 'out']], end: 1.95,
  },
  tnRod: {
    name: 'Lightning Rod', who: 'thknight', ranged: true, delay: 0.9, stance: 'tnKn',
    lead: [[0.45, 'tnKnW', 0.42], [0.95, 'tnKn', 0.42, 'in'], [1.5, 'tnKn', 0]], blows: [], tail: [], end: 1.7,
  },
  tnGlare: {
    name: 'Visor Glare', who: 'thknight', ranged: true, delay: 0.9, el: 'storm',
    lead: [[0.62, 'tnGlW', 0.55]],
    blows: [tnB(0.9, [[0, 'tnGl', 0.12, 'in']], { wt: 4, mag: 0.75, el: 'storm', glare: true })],
    tail: [[0.4, 'tnGl', 0], [0.95, 'idle', 0.5, 'out']], end: 0.95,
  },
  tnTwice: {
    name: 'Twice-Struck', who: 'thknight', reach: 56, delay: 1.3, el: 'storm', thunder: true, plan: (F, a) => tnPlan(F, a),
    lead: [[0.75, 'tnWalk', 0.75, 'lin'], [1, 'tnT1W', 0.24], [1.2, 'tnT1W', 0]],
    blows: [tnB(2, [[-0.12, 'tnT1W', 0.1], [0, 'tnT1', 0.11, 'in'], [0.14, 'tnT1F', 0.14, 'out']], { flash: 1, wt: 7, str: 0.7, el: 'storm', body: true, twice: 0 }), tnB(2.45, [[-0.12, 'tnT1F', 0.1], [0, 'tnT2', 0.11, 'in'], [0.18, 'tnT2F', 0.18, 'out']], { flash: 1.45, wt: 7, str: 0.7, el: 'storm', body: true, twice: 1 })],
    tail: [[0.6, 'tnT2F', 0], [0.95, 'tnStand', 0.34], [1.6, 'tnWalkB', 0.62, 'lin'], [1.95, 'idle', 0.35, 'out']], end: 1.95,
  },
  tnStorm: {
    name: 'The Storm Is Here', who: 'thknight', ranged: true, spread: 'row', mix: true, delay: 1.9, el: 'storm', ownClock: true, signature: true, ult: true, thunder: true, plan: (F, a) => tnStormPlan(F, a),
    lead: [[0.5, 'tnStW', 0.48], [0.85, 'tnSt', 0.28, 'in'], [1.45, 'tnSt', 0]],
    blows: Array.from({ length: 6 }, (_, i) => tnB(3 + i, [[0, 'tnStP', 0.1]], i < 3 ? { wt: 5, mag: 0.7, el: 'storm', peal: i, storm: i } : { wt: 9, str: 0.5, mag: 0.6, el: 'storm', body: true, big: true, whole: i - 3 })),
    tail: [[0.9, 'tnSwE', 0.4], [1.4, 'tnSwE', 0], [2.1, 'idle', 0.65, 'out']], end: 2.15,
  },
});

// ---------------------------------------------------------------- the flash, and the thunder after it
const tnGap = u => TN_GAPS[clamp(u.tnNear || 0, 0, 2)];
function tnTrim(F, a) { a.blows = a.blows.slice(0, Math.max(1, Math.min(3, F.living('hero').length))); a.blows.forEach((b, i) => { b.i = i; }); a.target = a.blows[0].tgt || a.target; }
function tnPlan(F, a) {
  const u = a.actor, g = tnGap(u); a.tnF = []; a.blows.forEach((b, i) => { b.tgt = b.tgt || a.target; b.i = i; if (b.def.flash != null) { b.L = a.t0 + b.def.flash + g; a.tnF.push({ t: a.t0 + b.def.flash, L: b.L, g, u: b.tgt }); } });
  if (u.tnRodded) { u.tnRodded = false; a.blows.forEach(b => { const d = b.def; b.def = Object.assign({}, d, d.str ? { str: d.str * (1 + TN_ROD) } : {}, d.mag ? { mag: d.mag * (1 + TN_ROD) } : {}); }); }
}
// one each from far, near and overhead; then the cut, from the back of the stage to the front
function tnStormPlan(F, a) {
  const n = Math.max(1, Math.min(3, F.living('hero').length)), row = a.blows.slice(0, n).map(b => b.tgt), B = []; let t = a.t0 + 1.7; a.tnF = [];
  for (let i = 0; i < 3; i++) { const b = a.blows[i], g = TN_GAPS[i], L = t + g; b.tgt = row[i % n]; b.L = L; b.def = Object.assign({}, b.def, { keys: [[-g - 0.02, 'tnStP', 0.16, 'in'], [-g + 0.3, 'tnStQ', 0.14], [0, 'tnStP', 0.12, 'in']].filter(k => k[0] <= 0 && (g > 0.8 || k[0] !== -g + 0.3)) }); a.tnF.push({ t, L, g, u: b.tgt }); B.push(b); t = L + 0.65; }
  const Z = B[2].L + 2.55, cut = row.slice().sort((p, q) => p.y - q.y); a.tnStruck = B[2].L + 1.05; cut.forEach((u, i) => { const b = a.blows[3 + i]; b.tgt = u; b.L = Z + i * 0.45; b.def = Object.assign({}, b.def, { whole: i, keys: i ? [[0, 'tnSw' + Math.min(3, i + 1 + (n === 2 ? 1 : 0)), 0.4, 'lin']] : [[-1.7, 'tnSt', 0.3], [-1.5, 'tnStB', 0.06, 'in'], [-0.75, 'tnStB', 0], [-0.22, 'tnStH', 0.5], [0, 'tnSw1', 0.2, 'in']] }); B.push(b); });
  B.forEach((b, i) => { b.i = i; }); a.blows = B; a.target = B[0].tgt; a.actor.tnRodded = false;
}

// ---------------------------------------------------------------- his mind
// Thunder Cleave first, so the long count is learned first. He kneels now and then, never twice near together. The ultimate when the storm comes
// overhead, and every fifth turn after. Otherwise a thunder move and a plain one by turns, none twice running.
function tnAi(F, u) {
  const m = u.mem, near = u.tnNear || 0; m.n = (m.n || 0) + 1; const go = id => { m.last = id; m.th = !!MOVES[id].thunder; return id; };
  if (m.n === 1) return go('tnCleave'); if (near === 2 && (m.st == null || m.n - m.st >= 5)) { m.st = m.n; return go('tnStorm'); }
  if (m.n > 2 && m.last !== 'tnRod' && (m.rod == null || m.n - m.rod >= 4) && F.rng() < 0.4) { m.rod = m.n; return go('tnRod'); }
  const T = ['tnCleave', 'tnBanner', 'tnPeal', 'tnSky'].concat(near ? ['tnTwice'] : []), O = ['tnRust', 'tnSweep', 'tnGrip', 'tnGlare'], ids = (u.tnRodded || (!m.th && F.rng() < 0.8) ? T : O).filter(q => q !== m.last && q !== m.last2); m.last2 = m.last; return go(ids[Math.floor(F.rng() * ids.length)]);
}
KITS.thknight = { name: 'The Thunder Knight', art: 'thknight', elite: true, storm: true, hp: 9600, stats: { str: 114, mag: 146, def: 34, res: 14, spd: 22 }, stagger: 56, weak: ['earth'], resist: ['storm'],
  moves: ['tnCleave', 'tnBanner', 'tnRust', 'tnSweep', 'tnPeal', 'tnGrip', 'tnSky', 'tnRod', 'tnGlare', 'tnTwice', 'tnStorm'], ai: tnAi };

FIGHTS.thknight = { name: 'The Thunder Knight', rule: 'static', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'thknight', x: 448, y: FIGHT_Y }] };
FIGHTS.thknightNear = Object.assign({}, FIGHTS.thknight, { name: 'The Thunder Knight, the storm near', tnNear: 1 });
FIGHTS.thknightOver = Object.assign({}, FIGHTS.thknight, { name: 'The Thunder Knight, the storm overhead', tnNear: 2 });
if (typeof withParty === 'function') for (const k of ['thknight', 'thknightNear', 'thknightOver']) FIGHTS[k + 'Act'] = withParty(FIGHTS[k], [{ kind: 'mage' }, { kind: 'duelist' }], []);
if (typeof ELITE_KIND !== 'undefined') ELITE_KIND.thknight = true;

// ---------------------------------------------------------------- how near the storm is, and the rod, in the engine (wrapped, not edited)
{
  const mf0 = makeFight; makeFight = function (def, o) { const F = mf0(def, o), u = F.units.find(tnIs); if (u) u.tnNear = def.tnNear || 0; return F; };
  const fs0 = fightStart; fightStart = function (F, actor, id, target) { if (tnIs(actor)) actor.tnRod = false; const r = fs0(F, actor, id, target); if (tnIs(actor) && id === 'tnRod' && F.act) { F.act.tnKneel = true; } return r; };
  const fe0 = fightEndAction; fightEndAction = function (F) { const a = F.act; if (a && a.id === 'tnRod' && !a.actor.down) { a.actor.tnRod = true; a.actor.tnRodded = true; } return fe0(F); };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const t = b.tgt || a.target, r = fr0(F, a, b); if (!tnIs(t) || a.actor.side !== 'hero') return r;
    if (t.broken && t.tnRod) { t.tnRod = false; t.tnRodded = false; }
    if (t.tnRod && !t.down && (b.def.str || 0) > 0 && !a.move.ranged && !a.tnStung && !a.actor.down) { a.tnStung = true; const u = a.actor, cap = u.mods && u.mods.grounded ? STATIC_MAX - 1 : STATIC_MAX, was = u.static || 0; u.static = Math.min(cap, was + 2); fightEmit(F, 'tnSting', { unit: t, to: u }); if (u.static > was) fightEmit(F, 'static', { unit: u, n: u.static }); }
    const n = t.hp <= t.hpMax / 3 ? 2 : t.hp <= t.hpMax * 2 / 3 ? 1 : 0; if (!t.down && n > (t.tnNear || 0)) { t.tnNear = n; fightEmit(F, 'tnCloser', { unit: t, n }); } return r;
  };
}
// ---------------------------------------------------------------- the auto-battle (js/auto.js asks tnAuto): no swords on the rod
function tnAuto(F, u, id, m, t) { if (!t || !tnIs(t) || !t.tnRod || t.broken || m.ally) return 0; const w = (m.blows || []).some(b => (b.str || 0) > 0) && !m.ranged; return w ? -22 * Math.min(2, 1 + (u.static || 0)) : 6; }

// ---------------------------------------------------------------- his icons and words (main.js unitStatuses asks tnStatuses)
function tnStatuses(F, u, add) { if (u.down || !tnIs(u)) return; add('tnStorm', { n: 3 - (u.tnNear || 0) }); if (u.tnRod) add('tnRod'); }
if (typeof GLOSSARY !== 'undefined') for (const e of [
  { id: 'tnStorm', name: 'Thunder', icon: 'tnStorm', short: 'How far off the storm is. 3 is far, 1 is overhead. Block when the thunder comes, not when he swings.', full: 'The Thunder Knight\'s thunder moves start with a flash and land with the thunder. The number is how far off the storm is. At 3 the thunder comes 1.5 seconds after the flash, at 2 it is 1 second, and at 1 it is half a second. It comes closer at two thirds and at one third of his health.' },
  { id: 'tnRod', name: 'Lightning Rod', icon: 'tnRod', short: 'Hitting him with a weapon leaves 2 Static on whoever does it. It lasts until his next turn.', full: 'He is kneeling and the storm is running through him. Anyone who hits him with a weapon gets 2 Static. Spells and arrows are safe. It lasts until his next turn, and his next thunder move hits 30% harder. Filling his stagger bar stops both.' },
]) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }

// ---------------------------------------------------------------- his parts
if (typeof ITEMS !== 'undefined' && typeof DROPS_OF !== 'undefined') {
  ITEMS.rustPlate = { name: 'Rusted Plate', rar: 1, kind: 'part', from: 'thknight' }; ITEMS.tornBanner = { name: 'Torn Banner', rar: 2, kind: 'part', from: 'thknight' }; ITEMS.helmSpike = { name: 'Helm Spike', rar: 3, kind: 'part', from: 'thknight' }; DROPS_OF.thknight = ['rustPlate', 'tornBanner', 'helmSpike'];
}
