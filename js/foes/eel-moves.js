'use strict';
// THE CLOUD EEL (area 2 act 2's second elite, plan 25 section 2.6): its moves, kit, rule, mind and test fights (data and engine
// only: tools/check.js loads this file in Node). Drawn in js/foes/eel.js, effects and sounds in eel-fx.js.
//
// ITS RULE, THE CHARGE RUNS ITS LENGTH. One, two or three loops of its body hang out of the cloud. Before a charged move a light
// starts at its tail and runs along the body to its head, and the blow lands as the light gets there.
//    Every loop is 0.6 s more for it to run, and 25% more on the blow.
//    Coil lets another loop down. Discharge, at three, spends them. Breaking its stagger drops it back to the fewest.
//    At half health it never has fewer than two, and its tail carries the charge (Live Wire).
//
//   ceCoil  Coil               it hauls another loop down; sparks shake off it onto each of them (1.50, 1.95, 2.40)
//   ceBite  Bead Bite          (charged) swims up, hangs over them with its jaws open and waits for the light (1.40 / 2.00 / 2.60)
//   ceHold  Constrict          (charged) a coil drops out of the cloud round them (1.40) and the light runs to it: it tightens
//                              (0.7 s later, and 0.5 more for every loop after the first)
//   ceDive  Cloud Dive         its head goes up into the cloud; a light moves along inside the cloud, stops over them, and it comes
//                              straight down (2.40)
//   ceWhip  Tail Whip          its tail comes down out of the cloud on their far side and sweeps through them all (1.60, 1.95, 2.30)
//   ceLive  Live Wire          (after half) the same with the charge in it: slower to start (1.70, 2.05, 2.40)
//   ceRain  Rain Ring          its back goes round in the cloud over them and it rains; then the charge runs through the wet ground to
//                              each of them (2.00, 2.60, 3.20)
//   ceLash  Whisker Lash       two whiskers, cracked like whips (1.00, 1.36)
//   ceDis   Discharge          (only at three loops) every loop lights, and each lets go a bolt (2.00, 2.45, 2.90)
//   ceLong  The Long Way Round (its ultimate, first turn at 60% or below and every sixth turn after) it goes right round the edge of the
//                              screen. The light goes round it three times, quicker each time, and a bolt drops on one of them as it
//                              passes over (2.95, 4.15, 5.05). Then it reaches the head (6.75)

const CE_HIT = [1.4, 2.0, 2.6], CE_RUN0 = 0.5, CE_MORE = 0.25, CE_HOLD = [2.1, 2.6, 3.1], CE_LAPS = [2.95, 4.15, 5.05], CE_LAST = 6.75;
const ceIs = u => !!u && u.kind === 'cloudeel', ceOf = F => F.units.find(u => ceIs(u) && !u.down) || null, ceMin = u => (u.ceHalf ? 2 : 1), ceN = u => clamp(u.ceLoops || 1, 1, 3);
const ceRow = (at, keys, o) => Object.assign({ at, input: 'guard', keys }, o);

Object.assign(MOVES, {
  ceCoil: {
    name: 'Coil', who: 'cloudeel', ranged: true, spread: 'row', mix: true, delay: 0.7, plan: (F, a) => { ceTrim(F, a); a.ceLoops = Math.min(3, ceN(a.actor) + 1); a.ceAt = a.t0 + 0.78; },
    lead: [[0.5, 'ceHaulW', 0.46], [0.82, 'ceHaul', 0.22, 'in'], [1.15, 'ceHaulF', 0.3, 'out']],
    blows: [1.5, 1.95, 2.4].map((at, i) => ceRow(at, [[-0.14, i % 2 ? 'ceShakeB' : 'ceShakeA', 0.18], [0.02, i % 2 ? 'ceShakeA' : 'ceShakeB', 0.15]], { wt: 2, mag: 0.2, el: 'storm', shake: i })),
    tail: [[0.6, 'idle', 0.5, 'out']], end: 0.7,
  },
  ceBite: {
    name: 'Bead Bite', who: 'cloudeel', reach: 88, delay: 1.1, charged: true, plan: (F, a) => ceCharge(a, CE_HIT),
    lead: [[0.75, 'ceSwim', 0.72], [1.1, 'ceOver', 0.34]],
    blows: [ceRow(2, [[-0.24, 'ceOverH', 0.3], [0, 'ceBite', 0.13, 'in'], [0.2, 'ceBiteF', 0.18, 'out']], { wt: 10, str: 0.85, el: 'storm', body: true, big: true, bite: true })],
    tail: [[0.6, 'ceTear', 0.34, 'out'], [1.4, 'ceSwimB', 0.75], [1.8, 'idle', 0.4, 'out']], end: 1.8,
  },
  ceHold: {
    name: 'Constrict', who: 'cloudeel', ranged: true, delay: 1.2, charged: true, plan: (F, a) => { const n = ceN(a.actor), B = a.blows; B.forEach(b => { b.tgt = a.target; }); B[1].L = a.t0 + CE_HOLD[n - 1]; ceLoad(a, B[1], n); a.ceRun = { t0: B[0].L, L: B[1].L - 0.24 }; },
    lead: [[0.5, 'ceHaulW', 0.46], [0.95, 'ceWatch', 0.4]],
    blows: [ceRow(1.4, [[0, 'ceWatch', 0.3]], { wt: 3, str: 0.3, body: true, hold: 0 }), ceRow(2.1, [[-0.2, 'ceWatch', 0.22], [0, 'ceSqz', 0.14, 'in']], { wt: 10, str: 0.4, mag: 0.5, el: 'storm', body: true, hold: 1 })],
    tail: [[0.4, 'ceSqz', 0.1], [1.0, 'idle', 0.55, 'out']], end: 1.05,
  },
  ceDive: {
    name: 'Cloud Dive', who: 'cloudeel', ranged: true, delay: 1.2,
    lead: [[0.4, 'ceUpW', 0.38], [0.85, 'ceGone', 0.42, 'in']],
    blows: [ceRow(2.4, [[0, 'ceGone', 0.3]], { wt: 12, str: 1.15, body: true, big: true, dive: true })],
    tail: [[0.75, 'ceGone', 0], [1.25, 'ceBackW', 0.45, 'out'], [1.7, 'idle', 0.42, 'out']], end: 1.7,
  },
  ceWhip: {
    name: 'Tail Whip', who: 'cloudeel', ranged: true, spread: 'row', delay: 1, plan: (F, a) => ceSweep(F, a),
    lead: [[0.5, 'ceHaulW', 0.46], [1.2, 'ceWatch', 0.5]],
    blows: [1.6, 1.95, 2.3].map((at, i) => ceRow(at, [[0, i % 2 ? 'ceWatchB' : 'ceWatch', 0.3]], { wt: 5, str: 0.48, body: true, whip: i })),
    tail: [[0.7, 'idle', 0.6, 'out']], end: 0.95,
  },
  ceLive: {
    name: 'Live Wire', who: 'cloudeel', ranged: true, spread: 'row', delay: 1.1, el: 'storm', plan: (F, a) => ceSweep(F, a, true),
    lead: [[0.5, 'ceHaulW', 0.46], [1.3, 'ceWatch', 0.5]],
    blows: [1.7, 2.05, 2.4].map((at, i) => ceRow(at, [[0, i % 2 ? 'ceWatchB' : 'ceWatch', 0.3]], { wt: 5, str: 0.3, mag: 0.35, el: 'storm', body: true, whip: i, live: true })),
    tail: [[0.7, 'idle', 0.6, 'out']], end: 0.95,
  },
  ceRain: {
    name: 'Rain Ring', who: 'cloudeel', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, el: 'storm', plan: (F, a) => ceTrim(F, a),
    lead: [[0.4, 'ceUpW', 0.38], [0.85, 'ceGone', 0.42, 'in'], [1.5, 'ceGone', 0], [1.85, 'ceLook', 0.35]],
    blows: [2, 2.6, 3.2].map((at, i) => ceRow(at, [[-0.16, 'ceLook', 0.2], [0, 'ceCry', 0.14, 'in']], { wt: 4, mag: 0.55, el: 'storm', rain: i })),
    tail: [[0.7, 'idle', 0.6, 'out']], end: 0.8,
  },
  ceLash: {
    name: 'Whisker Lash', who: 'cloudeel', ranged: true, delay: 0.9, el: 'storm',
    lead: [[0.6, 'ceWhW', 0.5]],
    blows: [ceRow(1, [[-0.2, 'ceWhW', 0.1], [0, 'ceWh1', 0.14, 'in']], { wt: 3, mag: 0.5, el: 'storm', lash: 0 }), ceRow(1.36, [[-0.12, 'ceWhW2', 0.18], [0, 'ceWh2', 0.1, 'in']], { wt: 4, mag: 0.5, el: 'storm', lash: 1 })],
    tail: [[0.75, 'idle', 0.6, 'out']], end: 0.8,
  },
  ceDis: {
    name: 'Discharge', who: 'cloudeel', ranged: true, spread: 'row', mix: true, delay: 1.4, el: 'storm', big: true, plan: (F, a) => { ceTrim(F, a); a.ceLoops = ceMin(a.actor); a.ceAt = a.blows[a.blows.length - 1].L + 0.4; },
    lead: [[0.6, 'ceRigW', 0.55], [1.2, 'ceRig', 0.5, 'in'], [1.7, 'ceRig', 0]],
    blows: [2, 2.45, 2.9].map((at, i) => ceRow(at, [[0, 'ceRig', 0.1]], { wt: 6, mag: 0.9, el: 'storm', dis: i })),
    tail: [[0.35, 'ceRig', 0], [0.85, 'ceRigF', 0.45], [1.3, 'idle', 0.45, 'out']], end: 1.3,
  },
  ceLong: {
    name: 'The Long Way Round', who: 'cloudeel', ranged: true, spread: 'row', mix: true, delay: 1.8, el: 'storm', ownClock: true, signature: true, ult: true, plan: (F, a) => ceLongPlan(F, a),
    lead: [[0.4, 'ceUpW', 0.38], [0.85, 'ceGoneL', 0.45, 'in']],
    blows: [...CE_LAPS.map((at, i) => ceRow(at, [[0, 'ceGoneL', 0.3]], { wt: 5, mag: 0.6, el: 'storm', lap: i })), ceRow(CE_LAST, [[0, 'ceGoneL', 0.3]], { wt: 14, str: 0.85, mag: 0.7, el: 'storm', body: true, big: true, last: true })],
    tail: [[1.5, 'ceGoneL', 0], [1.9, 'ceLoop', 0.4, 'out'], [2.35, 'ceLook', 0.45, 'out'], [2.8, 'idle', 0.45, 'out']], end: 2.8,
  },
});

// ---------------------------------------------------------------- who, and when
function ceTrim(F, a) { a.blows = a.blows.slice(0, Math.max(1, Math.min(3, F.living('hero').length))); a.blows.forEach((b, i) => { b.i = i; }); a.target = a.blows[0].tgt || a.target; }
// more loops, a heavier blow
function ceLoad(a, b, n) { const k = 1 + CE_MORE * (n - 1), d = b.def; b.def = Object.assign({}, d, d.str ? { str: d.str * k } : {}, d.mag ? { mag: d.mag * k } : {}); }
function ceCharge(a, T) { const n = ceN(a.actor), b = a.blows[0]; b.tgt = a.target; b.L = a.t0 + T[n - 1]; ceLoad(a, b, n); a.ceRun = { t0: a.t0 + CE_RUN0, L: b.L }; }
// the tail goes along the row one way: from the far side of them to the near one
function ceSweep(F, a) { ceTrim(F, a); const row = a.blows.map(b => b.tgt).sort((p, q) => p.x - q.x); a.blows.forEach((b, i) => { b.tgt = row[i]; }); a.target = row[0]; }
function ceLongPlan(F, a) {
  const last = a.blows[3], n = Math.max(1, Math.min(3, F.living('hero').length)), row = a.blows.slice(0, n).map(b => b.tgt);
  a.blows = a.blows.slice(0, 3); a.blows.forEach((b, i) => { b.tgt = row[i % n]; }); last.tgt = row[Math.floor(F.rng() * n)]; a.blows.push(last); a.blows.forEach((b, i) => { b.i = i; }); a.target = row[0];
}

// ---------------------------------------------------------------- its mind
// It opens by letting a loop down, and does again whenever it is at its fewest. At three it lets go within a turn. The ultimate at 60%, and
// every sixth turn after. Never the same one twice, and no two moves in a row at everybody (Coil apart).
const CE_ALL = new Set(['ceWhip', 'ceLive', 'ceRain', 'ceDis', 'ceLong']);
function ceAi(F, u) {
  const m = u.mem, n = ceN(u); m.n = (m.n || 0) + 1;
  const go = id => { m.prev = id; m.all = CE_ALL.has(id); if (id !== 'ceCoil') m.last = id; return id; };
  if (u.hp <= u.hpMax * 0.6 && (m.long == null || m.n - m.long >= 6) && !m.all) { m.long = m.n; return go('ceLong'); }
  if (n === 3 && !m.all && (m.held || F.rng() < 0.5)) { m.held = 0; return go('ceDis'); }
  if (n === 3) m.held = 1;
  if (n < 3 && m.prev !== 'ceCoil' && (n === ceMin(u) || F.rng() < 0.35)) return go('ceCoil');
  const ids = ['ceBite', 'ceHold', 'ceDive', 'ceLash'].concat(m.all ? [] : [u.ceHalf ? 'ceLive' : 'ceWhip', 'ceRain']).filter(q => q !== m.last);
  if (n > 1) ids.push(...['ceBite', 'ceHold'].filter(q => q !== m.last));
  return go(ids[Math.floor(F.rng() * ids.length)]);
}
KITS.cloudeel = { name: 'The Cloud Eel', art: 'cloudeel', elite: true, storm: true, hp: 9000, stats: { str: 136, mag: 176, def: 14, res: 26, spd: 28, eva: 10 }, stagger: 46, weak: ['frost'], resist: ['storm', 'water'],
  moves: ['ceCoil', 'ceBite', 'ceHold', 'ceDive', 'ceWhip', 'ceLive', 'ceRain', 'ceLash', 'ceDis', 'ceLong'], ai: ceAi };

FIGHTS.cloudeel = { name: 'The Cloud Eel', rule: 'static', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'cloudeel', x: 446, y: FIGHT_Y }] };
FIGHTS.cloudeel2 = Object.assign({}, FIGHTS.cloudeel, { name: 'The Cloud Eel, two loops down', ceLoops: 2 });
FIGHTS.cloudeel3 = Object.assign({}, FIGHTS.cloudeel, { name: 'The Cloud Eel, three loops down', ceLoops: 3 });
FIGHTS.cloudeelHalf = Object.assign({}, FIGHTS.cloudeel, { name: 'The Cloud Eel, sparking', ceLoops: 2, ceHalf: true });
if (typeof withParty === 'function') for (const k of ['cloudeel', 'cloudeel2', 'cloudeel3', 'cloudeelHalf']) FIGHTS[k + 'Act'] = withParty(FIGHTS[k], [{ kind: 'mage' }, { kind: 'duelist' }], []);
if (typeof ELITE_KIND !== 'undefined') ELITE_KIND.cloudeel = true;

// ---------------------------------------------------------------- the loops, in the engine (wrapped, not edited)
{
  const mf0 = makeFight;
  makeFight = function (def, o) { const F = mf0(def, o), u = F.units.find(ceIs); if (u) { u.ceHalf = !!def.ceHalf; u.ceLoops = def.ceLoops || 1; } return F; };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const t = b.tgt || a.target, was = t && t.broken, r = fr0(F, a, b), u = a.actor.side === 'hero' ? t : a.actor;
    if (!ceIs(u) || u.down) return r;
    if (u.broken && !(u === t ? was : false) && u.ceLoops > ceMin(u)) { u.ceLoops = ceMin(u); fightEmit(F, 'ceDrop', { unit: u }); }
    if (!u.ceHalf && u.hp <= u.hpMax / 2) { u.ceHalf = true; if (u.ceLoops < 2) u.ceLoops = 2; fightEmit(F, 'ceHalfway', { unit: u }); }
    return r;
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) { const a = F.act; if (a && ceIs(a.actor) && a.ceLoops != null && !a.actor.down) a.actor.ceLoops = a.actor.broken ? ceMin(a.actor) : Math.max(a.ceLoops, ceMin(a.actor)); return fe0(F); };
}

// ---------------------------------------------------------------- the auto-battle (js/auto.js asks ceAuto)
// With loops down, whatever staggers it hardest: a break sends them back up
function ceAuto(F, u, id, m, t) {
  const e = ceOf(F); if (!e || m.ally || t !== e || ceN(e) <= ceMin(e) || e.broken) return 0;
  return Math.min(30, (m.blows || []).reduce((s, b) => s + (b.wt || 0), 0) * 0.8 * (ceN(e) - 1));
}

// ---------------------------------------------------------------- its icon and words (main.js unitStatuses asks ceStatuses)
function ceStatuses(F, u, add) { if (!u.down && ceIs(u)) add('ceLoops', { n: ceN(u) }); }
if (typeof GLOSSARY !== 'undefined') {
  const e = { id: 'ceLoops', name: 'Loops', icon: 'ceLoops', short: 'Its lightning runs down its body to its head, and then it strikes. More loops mean a longer wait and a harder hit.',
    full: 'The Cloud Eel lets one, two or three loops of its body hang down. Before some of its moves a light runs along its body to its head, and it strikes when the light gets there. Each extra loop makes that take longer and hit 25% harder. At three loops it can use Discharge. Filling its stagger bar sends the loops back up.' };
  GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e;
}

// ---------------------------------------------------------------- its parts
if (typeof ITEMS !== 'undefined' && typeof DROPS_OF !== 'undefined') {
  ITEMS.eelSkin = { name: 'Eel Skin', rar: 1, kind: 'part', from: 'cloudeel' };
  ITEMS.longWhisker = { name: 'Long Whisker', rar: 2, kind: 'part', from: 'cloudeel' };
  ITEMS.stormBead = { name: 'Storm Bead', rar: 3, kind: 'part', from: 'cloudeel' };
  DROPS_OF.cloudeel = ['eelSkin', 'longWhisker', 'stormBead'];
}
