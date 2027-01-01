'use strict';
// THE SCALED LANCER (area 2 act 3's fourth elite, plan 25 section 2.9): his moves, kit, rule, mind and test fights (data and engine only:
// tools/check.js loads this file in Node). Drawn in js/foes/lancer.js, effects and sounds in lancer-fx.js.
//
// HIS RULE, THREE BREATHS. He carries three vials of dragon's breath on his belt, and every fire move drinks one. With none left he has to
// go back to his fire pot and Refill: a whole turn on one knee, Vulnerable until his next. So the party can always count his fire, and see
// his open turn coming. At half health he is lit for good, and gains Burning Jump.
//
//   lcJump    Jump              off the top of the screen, and down lance first on one (2.10)
//   lcDouble  Double Jump       a Jump; straight back up off it, and down on another (1.95, 3.22)
//   lcWheel   Lance Wheel       the lance spun round him as he goes down the row: the head comes round on each (1.50, 1.95, 2.40)
//   lcBreath  Breath Lance      (breath) the lance is hollow: the butt at his mouth, and fire out of the point, three times (1.50, 1.84, 2.18)
//   lcLine    Fire Line         (breath) he scores the ground, and the line runs on by itself and flares under each (1.80, 2.25, 2.70). A
//                               burning place under the last
//   lcToss    Skewer Toss       hooked on the lance, up over his head and down behind him (1.45). Slow 1. Block it perfectly and you keep
//                               your feet
//   lcPin     Pin               a short spear through their cloak (1.10). Pinned: his next Jump is at them, for 25% more. A swap frees them
//   lcBurn    Burning Jump      (breath; after half) a Jump, burning all the way down (2.25). A burning place
//   lcFill    Refill            (with no breaths left) three again. Vulnerable 1
//   lcSky     Sky of Lances     (its ultimate: the first turn at 60%, then every fifth; every breath he has) up above the ash. Two lances of
//                               fire come down for each of you; then the whole sky does, and he is riding it

const lcIs = u => !!u && u.kind === 'lancer', lcB = (at, keys, o) => Object.assign({ at, input: 'guard', keys }, o), LC_MAX = 3, LC_PIN = 0.25;
// the two skips in, and the two back
const LC_IN = [[0.2, 'lcCr', 0.18], [0.42, 'lcSk', 0.22, 'out'], [0.62, 'lcSkL', 0.2, 'in']], LC_OUT = t => [[t, 'lcHop', 0.2, 'out'], [t + 0.2, 'lcHopL', 0.2, 'in'], [t + 0.46, 'lcHop2', 0.22, 'out'], [t + 0.66, 'lcHopE', 0.2, 'in'], [t + 1, 'idle', 0.34, 'out']];
// (2026-12-23: he was on the screen for 0.05 s before he landed. He falls at one speed now, seen for the last fifth of a second, with the whistle ahead of him)
const LC_UP = [[0.5, 'lcJpW', 0.44], [0.68, 'lcJpW', 0], [1, 'lcUp', 0.3, 'out'], [1.5, 'lcDv', 0.4, 'lin']], LC_DN = L => [[-0.42, 'lcDv', 0], [0, 'lcJp', 0.42, 'lin'], [0.14, 'lcJpH', 0.1, 'out']], LC_BACK = [[0.2, 'lcJpH', 0], [0.46, 'lcOff', 0.26, 'out'], [0.7, 'lcHopL', 0.24, 'in'], [0.96, 'lcHop2', 0.22, 'out'], [1.16, 'lcHopE', 0.2, 'in'], [1.5, 'idle', 0.34, 'out']];
Object.assign(MOVES, {
  lcJump: {
    name: 'Jump', who: 'lancer', reach: 32, delay: 1.2, jump: true, plan: (F, a) => lcPinPlan(F, a), lead: LC_UP,
    blows: [lcB(2.1, LC_DN(), { wt: 12, str: 1.15, body: true, big: true, jump: 0 })], tail: LC_BACK, end: 1.5,
  },
  lcDouble: {
    name: 'Double Jump', who: 'lancer', reach: 32, spread: 'row', mix: true, walks: true, delay: 1.4, jump: true, plan: (F, a) => { lcPinPlan(F, a); if (!a.blows[1].tgt) a.blows[1].tgt = a.target; },
    lead: [[0.46, 'lcJpW', 0.4], [0.6, 'lcJpW', 0], [0.92, 'lcUp', 0.3, 'out'], [1.35, 'lcDv', 0.36, 'lin']],
    blows: [lcB(1.95, LC_DN(), { wt: 9, str: 0.8, body: true, big: true, jump: 0 }), lcB(3.22, [[-0.84, 'lcUp', 0.26, 'out'], [-0.5, 'lcDv', 0.28, 'lin'], ...LC_DN()], { wt: 9, str: 0.8, body: true, big: true, jump: 1 })], tail: LC_BACK, end: 1.5,
  },
  lcWheel: {
    name: 'Lance Wheel', who: 'lancer', reach: 40, spread: 'row', walks: true, delay: 1.1, plan: (F, a) => { lcTrim(F, a); lcRow(a); },
    lead: [...LC_IN, [0.95, 'lcWhW', 0.3]],
    blows: [0, 1, 2].map(i => lcB(1.5 + i * 0.45, [[0, i % 2 ? 'lcWhB' : 'lcWh', i ? 0.28 : 0.4]], { wt: 5, str: 0.5, body: true, wheel: i })),
    tail: [[0.5, 'lcWhE', 0.45, 'out'], ...LC_OUT(0.8)], end: 1.8,
  },
  lcBreath: {
    name: 'Breath Lance', who: 'lancer', ranged: true, delay: 1.1, el: 'fire', breath: 1,
    lead: [[0.45, 'lcVi', 0.4], [0.68, 'lcDk', 0.2], [0.85, 'lcDk', 0], [1.2, 'lcBlW', 0.32]],
    blows: [0, 1, 2].map(i => lcB(1.5 + i * 0.34, i ? [[0, i === 1 ? 'lcBl2' : 'lcBl', 0.16]] : [[-0.16, 'lcBl', 0.12, 'in'], [0, 'lcBl', 0]], { wt: 4, mag: 0.5, el: 'fire', breathe: i, inflict: { id: 'burn', n: 1 } })),
    tail: [[0.22, 'lcBl', 0], [0.55, 'lcBlE', 0.3], [1, 'idle', 0.45, 'out']], end: 1,
  },
  lcLine: {
    name: 'Fire Line', who: 'lancer', ranged: true, spread: 'row', delay: 1.2, el: 'fire', breath: 1, plan: (F, a) => { lcTrim(F, a); lcRow(a); const b = a.blows[a.blows.length - 1]; b.def = Object.assign({}, b.def, { place: true }); },
    lead: [[0.4, 'lcVi', 0.36], [0.6, 'lcDk', 0.18], [0.72, 'lcDk', 0], [1, 'lcLnW', 0.28], [1.16, 'lcLnW', 0], [1.3, 'lcLn', 0.14, 'in']],
    blows: [0, 1, 2].map(i => lcB(1.8 + i * 0.45, i ? [[0, 'lcLnH', 0.2]] : [[0, 'lcLnH', 0.24, 'out']], { wt: 5, mag: 0.62, el: 'fire', line: i })),
    tail: [[0.3, 'lcLnH', 0], [0.85, 'idle', 0.5, 'out']], end: 0.9,
  },
  lcToss: {
    name: 'Skewer Toss', who: 'lancer', reach: 54, delay: 1.2,
    lead: [...LC_IN, [1.1, 'lcTsW', 0.4], [1.3, 'lcTsW', 0]],
    blows: [lcB(1.45, [[0, 'lcTs', 0.12, 'in'], [0.14, 'lcTsL', 0.14, 'out'], [0.36, 'lcTsU', 0.22], [0.56, 'lcTsD', 0.18, 'in']], { wt: 8, str: 0.95, body: true, toss: true, inflict: { id: 'slow', n: 1 } })],
    tail: [[0.8, 'lcTsD', 0], [1.15, 'lcTsE', 0.32], ...LC_OUT(1.4)], end: 2.4,
  },
  lcPin: {
    name: 'Pin', who: 'lancer', ranged: true, delay: 0.8,
    lead: [[0.4, 'lcPnR', 0.36], [0.72, 'lcPnW', 0.28]],
    blows: [lcB(1.1, [[-0.2, 'lcPnW', 0], [-0.12, 'lcPn', 0.08, 'in'], [0, 'lcPn', 0], [0.14, 'lcPnF', 0.14, 'out']], { wt: 3, str: 0.4, spear: true })],
    tail: [[0.4, 'lcPnF', 0], [0.9, 'idle', 0.45, 'out']], end: 0.9,
  },
  lcBurn: {
    name: 'Burning Jump', who: 'lancer', reach: 32, delay: 1.3, el: 'fire', breath: 1, jump: true, plan: (F, a) => lcPinPlan(F, a),
    lead: [[0.32, 'lcVi', 0.28], [0.5, 'lcDk', 0.16], [0.6, 'lcDk', 0], [0.86, 'lcJpW', 0.24], [0.96, 'lcJpW', 0], [1.24, 'lcUp', 0.26, 'out'], [1.65, 'lcDv', 0.34, 'lin']],
    blows: [lcB(2.25, LC_DN(), { wt: 14, str: 1, mag: 0.5, el: 'fire', body: true, big: true, jump: 0, burning: true, place: true })], tail: LC_BACK, end: 1.5,
  },
  lcFill: {
    name: 'Refill', who: 'lancer', ranged: true, delay: 0.9, stance: 'lcKn',
    lead: [[0.3, 'lcFlH', 0.28, 'out'], [0.5, 'lcFlW', 0.2, 'in'], [0.95, 'lcKn', 0.4], [1.9, 'lcKn', 0]], blows: [], tail: [], end: 2.05,
  },
  lcSky: {
    name: 'Sky of Lances', who: 'lancer', reach: 32, spread: 'row', mix: true, walks: true, delay: 1.9, el: 'fire', ownClock: true, signature: true, ult: true, breath: 3, plan: (F, a) => lcSkyPlan(F, a),
    lead: [[0.4, 'lcVi', 0.36], [0.65, 'lcDk', 0.22], [1.35, 'lcDkH', 0.3], [1.7, 'lcJpW', 0.3], [2, 'lcJpW', 0], [2.3, 'lcUp', 0.28, 'out'], [2.7, 'lcDv', 0.36, 'lin']],
    blows: Array.from({ length: 7 }, (_, i) => lcB(3.7 + i * 0.5, i ? [] : [[0, 'lcDv', 0]], i < 6 ? { wt: 4, mag: 0.5, el: 'fire', rain: i } : { wt: 16, str: 1.1, mag: 0.6, el: 'fire', big: true, body: true, sky: true, place: true })),
    tail: [[0.5, 'lcSkyL', 0], [1.5, 'lcSkyL', 0], [1.9, 'lcSkyE', 0.36], ...LC_OUT(2.2)], end: 3.2,
  },
});
function lcTrim(F, a) { a.blows = a.blows.slice(0, Math.max(1, Math.min(3, F.living('hero').length))); a.blows.forEach((b, i) => { b.i = i; }); a.target = a.blows[0].tgt || a.target; }
// from the back of the stage to the front
function lcRow(a) { const T = a.blows.map(b => b.tgt || a.target).sort((p, q) => p.y - q.y); a.blows.forEach((b, i) => { b.tgt = T[i]; }); a.target = T[0]; }
// a jump goes at whoever his spear is through
function lcPinPlan(F, a) {
  const P = F.living('hero').find(u => u.lcPin), b = a.blows[0]; if (!b.tgt) b.tgt = a.target; if (!P) return; const o = a.blows.find(q => q !== b && q.tgt === P); if (o) o.tgt = b.tgt; b.tgt = P; a.target = P;
  b.def = Object.assign({}, b.def, { str: b.def.str * (1 + LC_PIN), pinned: true }, b.def.mag ? { mag: b.def.mag * (1 + LC_PIN) } : {});
}
// two for each of them, in any order; then the sky, on one
function lcSkyPlan(F, a) {
  const n = Math.max(1, Math.min(3, F.living('hero').length)), row = a.blows.slice(0, n).map(b => b.tgt), B = []; let t = a.t0 + 3.7; row.forEach((u, i) => { for (const k of [0, 1]) { const b = a.blows[i * 2 + k]; b.tgt = u; b.L = t + k * 0.4; B.push(b); } t += 0.95; });
  const b = a.blows[6], u = row[Math.floor(F.rng() * row.length)], Z = B[B.length - 1].L + 1.8; b.tgt = u; b.L = Z; b.def = Object.assign({}, b.def, { keys: [[-0.5, 'lcDv', 0], [-0.4, 'lcSkyD', 0.05], [0, 'lcSkyH', 0.4, 'lin'], [0.1, 'lcSkyL', 0.1, 'out']] }); B.push(b); B.forEach((q, i) => { q.i = i; }); a.blows = B; a.target = B[0].tgt; a.lcZ = Z;
}

// ---------------------------------------------------------------- his mind
// Breath Lance first, so the vials are seen. A spear is always followed by a jump. Fire and the lance by turns while there is fire; he holds on to the
// last breath about half the time; and with none he goes to the pot. The ultimate at 60%, and every fifth turn after, if he has any breath at all.
function lcAi(F, u) {
  const m = u.mem; m.n = (m.n || 0) + 1; const go = id => { m.last2 = m.last; m.last = id; m.fire = !!MOVES[id].breath; return id; }, low = u.hp <= u.hpMax * 0.6, lit = !!u.lcLit;
  if (m.n === 1) return go('lcBreath'); if (!u.lcBr) return go('lcFill'); if (low && (m.sky == null || m.n - m.sky >= 5)) { m.sky = m.n; return go('lcSky'); }
  if (F.living('hero').some(h => h.lcPin)) return go(lit && F.rng() < 0.5 ? 'lcBurn' : 'lcJump');
  const fire = !m.fire && (u.lcBr > 1 || F.rng() < 0.5), A = fire ? ['lcBreath', 'lcLine'].concat(lit ? ['lcBurn'] : []) : ['lcJump', 'lcWheel', 'lcToss', 'lcPin', 'lcDouble'], ids = A.filter(q => q !== m.last && q !== m.last2); return go(ids.length ? ids[Math.floor(F.rng() * ids.length)] : 'lcWheel');
}
KITS.lancer = { name: 'The Scaled Lancer', art: 'lancer', elite: true, hp: 9400, stats: { str: 130, mag: 116, def: 28, res: 24, spd: 26, eva: 6 }, stagger: 50, weak: ['frost'], resist: ['fire'],
  moves: ['lcJump', 'lcDouble', 'lcWheel', 'lcBreath', 'lcLine', 'lcToss', 'lcPin', 'lcBurn', 'lcFill', 'lcSky'], ai: lcAi };

FIGHTS.lancer = { name: 'The Scaled Lancer', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'lancer', x: 452, y: FIGHT_Y }] };
FIGHTS.lancerLit = Object.assign({}, FIGHTS.lancer, { name: 'The Scaled Lancer, lit', lcLit: true });
if (typeof withParty === 'function') for (const k of ['lancer', 'lancerLit']) FIGHTS[k + 'Act'] = withParty(FIGHTS[k], [{ kind: 'mage' }, { kind: 'duelist' }], []);
if (typeof ELITE_KIND !== 'undefined') ELITE_KIND.lancer = true;

// ---------------------------------------------------------------- the breaths and the spear, in the engine (wrapped, not edited)
{
  const mf0 = makeFight; makeFight = function (def, o) { const F = mf0(def, o), u = F.units.find(lcIs); if (u) { u.lcBr = LC_MAX; if (def.lcLit) { u.hp = Math.round(u.hpMax * 0.49); u.lcLit = true; } } return F; };
  const fs0 = fightStart; fightStart = function (F, actor, id, target) { const r = fs0(F, actor, id, target), a = F.act; if (lcIs(actor) && a && a.actor === actor && MOVES[id].breath) { a.lcHad = actor.lcBr; actor.lcBr = Math.max(0, actor.lcBr - MOVES[id].breath); } return r; };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const t = b.tgt || a.target, r = fr0(F, a, b);
    if (lcIs(a.actor)) { if (b.def.spear && !t.down && b.grade !== 'clean' && b.grade !== 'good') { for (const h of F.units) h.lcPin = false; t.lcPin = true; fightEmit(F, 'lcPin', { unit: t, from: a.actor }); } if (b.def.pinned) { t.lcPin = false; fightEmit(F, 'lcFree', { unit: t }); } }
    if (lcIs(t) && a.actor.side === 'hero' && !t.down && !t.lcLit && t.hp <= t.hpMax / 2) { t.lcLit = true; fightEmit(F, 'lcLight', { unit: t }); } return r;
  };
  const fe0 = fightEndAction; fightEndAction = function (F) { const a = F.act, u = a && a.actor; if (lcIs(u) && a.id === 'lcFill' && !u.down) { u.lcBr = LC_MAX; fightAfflict(F, u, 'vuln', { n: 1 }); } return fe0(F); };
  const sw0 = fightSwap; fightSwap = function (F, out, inn) { const ok = sw0(F, out, inn); if (ok && out.lcPin) { out.lcPin = false; fightEmit(F, 'lcFree', { unit: inn }); } return ok; };
}

// ---------------------------------------------------------------- his icons and words (main.js unitStatuses asks lcStatuses)
function lcStatuses(F, u, add) { if (u.down) return; if (lcIs(u)) { add('lcBreath', { n: u.lcBr || 0 }); if (u.lcLit) add('lcLit'); } else if (u.lcPin) add('lcPin'); }
if (typeof GLOSSARY !== 'undefined') for (const e of [
  { id: 'lcBreath', name: 'Dragon\'s Breath', icon: 'lcBreath', short: 'How many fire moves the Lancer has left. At 0 the Lancer must Refill.', full: 'Each fire move uses up a vial of dragon\'s breath, and Sky of Lances uses all three. With none left, the Scaled Lancer spends a whole turn on Refill and is Vulnerable until the next one. That is the best time for strong attacks.' },
  { id: 'lcLit', name: 'Lit', icon: 'lcLit', short: 'The Lancer can use Burning Jump now.', full: 'At half HP the Scaled Lancer catches fire and stays lit. Burning Jump is added to the Lancer\'s moves.' },
  { id: 'lcPin', name: 'Cloak Pinned', icon: 'lcPin', short: 'The next Jump comes at this fighter and hits 25% harder. A swap frees them.', full: 'The Lancer\'s short spear is through this fighter\'s cloak. The next Jump comes at them and hits 25% harder. Swap them out to get them free.' },
]) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
if (typeof ITEMS !== 'undefined' && typeof DROPS_OF !== 'undefined') {
  ITEMS.shedScale = { name: 'Shed Scale', rar: 1, kind: 'part', from: 'lancer' }; ITEMS.emptyVial = { name: 'Empty Vial', rar: 2, kind: 'part', from: 'lancer' }; ITEMS.hollowPoint = { name: 'Hollow Lance Point', rar: 3, kind: 'part', from: 'lancer' }; DROPS_OF.lancer = ['shedScale', 'emptyVial', 'hollowPoint'];
}

// ---------------------------------------------------------------- the auto-battle (js/auto.js asks lcAuto): the big hits while he kneels to
// refill, and not just before it, when his vials are dry and his next turn is the open one
function lcAuto(F, u, id, m, t) { if (!t || !lcIs(t) || t.broken || m.ally) return 0; const big = (m.blows || []).reduce((n, b) => n + (b.str || 0) + (b.mag || 0), 0); if (!big) return 0; return t.fx && t.fx.vuln ? Math.min(30, 8 * big) : t.lcBr === 0 && big > 3 ? -14 : 0; }
