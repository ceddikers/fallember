'use strict';
// THE ASH PAINTER (area 2 act 1's third elite, plan 25 section 2.5), look B "The Banner Back" (picked 2026-12-13 while the
// user slept, docs/look/foes/ashpainter-looks.png): his moves, kit, rule, mind and test fights (data and engine only:
// tools/check.js loads this file in Node). Drawn in js/foes/ashpainter.js, effects and sounds in ashpainter-fx.js.
//
// One of the ash people. He paints with embers, and what he paints burns. Not the Ink Master (area 1's road boss): no ink
// animals, no seal, no paper world. His pictures are already painted, on three cloths on his back, and he throws them.
//
// HIS RULE, THE PAINTED LINE. He paints a line from one fighter to another.
//    While two of them are joined, what one takes the other takes half of.
//    A perfect block by either of them breaks it. So does swapping either of them out, or either falling.
//    At half health he breaks his brush in two, and from then on the line can join all three.
//
//   apJoin   Join          a throw of paint at one, and at another (1.50, 2.05), and the line between them pulls tight
//   apFuse   Burning Line  a line of paint run out along the ground through every one of them, in any order; he puts his brush to
//                          the near end, and the fire goes down it (2.20, 2.70, 3.20)
//   apDown   Downstroke    he walks up and paints one line through them, from as high as he can reach to the ground (1.95)
//   apDots   Three Dots    three jabs with the burning end (1.25, 1.60, 2.15); each leaves a dot on them, and then the dots go off (2.95).
//                          A jab blocked perfectly leaves none, and the last is weaker for it
//   apRing   Circle        a ring painted on the air with the whole arm, pushed off at them; it drops over them (1.95) and pulls in (2.50)
//   apCloth  Thrown Cloth  he tears a picture off his back, whirls it and throws it. It wraps them (1.80), and the picture catches (2.45).
//                          He has three, and it shows
//   apCross  Two Brushes   (after half) a half in each hand: two strokes at once, crossing over each of them (1.55, 2.05, 2.55)
//   apSky    Crossed Out   (his ultimate, once, at half health) he paints all of them on the sky, as big as houses, then crosses
//                          each one out, two strokes each; and then the pictures burn and come down on one of them. After it he
//                          breaks the brush over his knee

const AP_CLOTHS = 3, AP_SHARE = 0.5, AP_HALF_SPD = 5, AP_RIP = 0.62, AP_LET = 1.36;          // (when a cloth comes off his back, and when it leaves his hand)
const apIs = u => !!u && u.kind === 'ashpainter', apOf = F => F.units.find(u => apIs(u) && !u.down) || null;
const apRow = (at, keys, o) => Object.assign({ at, input: 'guard', keys }, o);

Object.assign(MOVES, {
  apJoin: {
    name: 'Join', who: 'ashpainter', ranged: true, spread: 'row', mix: true, delay: 0.7, el: 'fire', plan: (F, a) => apJoinPlan(F, a),
    lead: [[0.4, 'apDip', 0.38], [0.95, 'apDipF', 0.3]],
    blows: [1.5, 2.05, 2.6].map((at, i) => apRow(at, i % 2 ? [[-0.36, 'apFlickW', 0.2], [-0.18, 'apFlickB', 0.14, 'in'], [0.04, 'apFlickBF', 0.22, 'out']] : [[-0.36, 'apDipL', 0.18], [-0.18, 'apFlick', 0.14, 'in'], [0.04, 'apFlickF', 0.22, 'out']], { wt: 2, mag: 0.2, el: 'fire', join: i })),
    tail: [[0.3, 'apPull', 0.22, 'in'], [0.7, 'apPullF', 0.35], [1.15, 'idle', 0.42, 'out']], end: 1.2,
  },
  apFuse: {
    name: 'Burning Line', who: 'ashpainter', ranged: true, spread: 'row', mix: true, delay: 1.2, el: 'fire', plan: (F, a) => apRowPlan(F, a),
    lead: [[0.42, 'apLowW', 0.4], [0.72, 'apLowA', 0.26, 'in'], [0.98, 'apLowB', 0.26], [1.24, 'apLowC', 0.26], [1.5, 'apTouchW', 0.24], [1.68, 'apTouch', 0.14, 'in']],
    blows: [2.2, 2.7, 3.2].map((at, i) => apRow(at, [[0, 'apTouchF', 0.3]], { wt: 4, mag: 0.6, el: 'fire', fuse: i, inflict: { id: 'burn', n: 1 } })),
    tail: [[0.35, 'apTouchF', 0.1], [0.95, 'idle', 0.55, 'out']], end: 1,
  },
  apDown: {
    name: 'Downstroke', who: 'ashpainter', reach: 62, delay: 1.2, el: 'fire',
    lead: [[0.8, 'apWalk', 0.8, 'lin'], [1.12, 'apOverW', 0.3]],
    blows: [apRow(1.95, [[-0.42, 'apOver', 0.34, 'out'], [-0.12, 'apOverH', 0.28], [0, 'apDownHit', 0.12, 'in'], [0.2, 'apDownF', 0.2, 'out']], { wt: 10, str: 0.75, mag: 0.4, el: 'fire', wind: -0.5, body: true, big: true, stroke: true })],
    tail: [[0.75, 'apDownF', 0], [1.1, 'apStand', 0.32], [1.75, 'apWalkB', 0.6, 'lin'], [2.05, 'idle', 0.3, 'out']], end: 2.05,
  },
  apDots: {
    name: 'Three Dots', who: 'ashpainter', reach: 78, delay: 1.1, el: 'fire',
    lead: [[0.75, 'apWalk', 0.75, 'lin'], [1.05, 'apJabW', 0.28, 'out']],
    blows: [
      apRow(1.25, [[0, 'apJab1', 0.1, 'in']], { wt: 3, str: 0.34, body: true, dot: 0 }),
      apRow(1.6, [[-0.14, 'apJabW2', 0.16], [0, 'apJab2', 0.1, 'in']], { wt: 3, str: 0.34, body: true, dot: 1 }),
      apRow(2.15, [[-0.14, 'apJabW3', 0.3], [0, 'apJab3', 0.11, 'in'], [0.14, 'apJab3F', 0.14, 'out']], { wt: 5, str: 0.4, body: true, dot: 2 }),
      apRow(2.95, [[-0.34, 'apTurnOff', 0.36], [-0.1, 'apTapWS', 0.2], [0, 'apTapS', 0.1, 'in'], [0.2, 'apTapFS', 0.2, 'out']], { wt: 6, mag: 0.75, el: 'fire', pop: true, inflict: { id: 'burn', n: 1 } }),
    ],
    tail: [[0.5, 'apTapFS', 0], [1.15, 'apWalkB', 0.6, 'lin'], [1.45, 'idle', 0.3, 'out']], end: 1.45,
  },
  apRing: {
    name: 'Circle', who: 'ashpainter', ranged: true, delay: 1.1, el: 'fire',
    lead: [[0.36, 'apRgW', 0.34], [0.52, 'apRg1', 0.16, 'in'], [0.64, 'apRg2', 0.12, 'lin'], [0.76, 'apRg3', 0.12, 'lin'], [0.9, 'apRg4', 0.14, 'out'], [1.2, 'apPushW', 0.28], [1.34, 'apPush', 0.12, 'in'], [1.55, 'apPushF', 0.2, 'out']],
    blows: [apRow(1.95, [[0, 'apCinW', 0.3]], { wt: 2, mag: 0.25, el: 'fire', hoop: 0 }), apRow(2.5, [[-0.1, 'apCinW2', 0.3], [0, 'apCinch', 0.1, 'in'], [0.2, 'apCinchF', 0.2, 'out']], { wt: 8, mag: 1, el: 'fire', hoop: 1, inflict: { id: 'burn', n: 2 } })],
    tail: [[0.5, 'apCinchF', 0], [1.0, 'idle', 0.46, 'out']], end: 1.05,
  },
  apCloth: {
    name: 'Thrown Cloth', who: 'ashpainter', ranged: true, delay: 1.2, el: 'fire', cloth: true,
    lead: [[0.42, 'apGrab', 0.4], [AP_RIP, 'apRip', 0.12, 'in'], [0.82, 'apWh1', 0.2], [1.0, 'apWh2', 0.18, 'lin'], [1.2, 'apWh3', 0.2], [AP_LET, 'apThrow', 0.14, 'in'], [1.56, 'apThrowF', 0.2, 'out']],
    blows: [apRow(1.8, [[0, 'apThrowF', 0.1]], { wt: 2, mag: 0.25, wrap: 0 }), apRow(2.45, [[-0.12, 'apTapW', 0.3], [0, 'apTap', 0.1, 'in'], [0.2, 'apTapF', 0.2, 'out']], { wt: 9, mag: 1.15, el: 'fire', wrap: 1, inflict: { id: 'burn', n: 1 } })],
    tail: [[0.5, 'apTapF', 0], [1.0, 'idle', 0.46, 'out']], end: 1.05,
  },
  apCross: {
    name: 'Two Brushes', who: 'ashpainter', ranged: true, spread: 'row', mix: true, wild: true, delay: 1, el: 'fire', plan: (F, a) => apRowPlan(F, a),
    lead: [[0.5, 'apXw', 0.46], [1.1, 'apXwH', 0.5]],
    blows: [1.55, 2.05, 2.55].map((at, i) => apRow(at, i % 2 ? [[-0.3, 'apXw2', 0.16], [-0.14, 'apX2', 0.1, 'in'], [0.04, 'apX2F', 0.18, 'out']] : [[-0.3, i ? 'apXw' : 'apXwH', 0.16], [-0.14, 'apX1', 0.1, 'in'], [0.04, 'apX1F', 0.18, 'out']], { wt: 5, str: 0.3, mag: 0.35, el: 'fire', cross: i })),
    tail: [[0.4, 'apX1F', 0], [0.95, 'idle', 0.5, 'out']], end: 1,
  },
  apSky: {
    name: 'Crossed Out', who: 'ashpainter', ranged: true, spread: 'row', mix: true, delay: 1.8, el: 'fire', ownClock: true, signature: true, ult: true, plan: (F, a) => apSkyPlan(F, a),
    lead: [[0.45, 'apSkW', 0.43], [0.8, 'apSkA', 0.32, 'in'], [1.2, 'apSkB', 0.38], [1.6, 'apSkC', 0.38], [2.0, 'apSkA', 0.38], [2.4, 'apSkB', 0.38], [2.8, 'apSkC', 0.38], [3.15, 'apSkB', 0.33], [3.7, 'apSkLook', 0.42]],
    blows: Array.from({ length: 7 }, (_, i) => apRow(4.6 + i * 0.6, [[0, 'apCutA', 0.1]], i === 6 ? { wt: 11, mag: 1.3, el: 'fire', fall: true, big: true, inflict: { id: 'burn', n: 2 } } : { wt: 4, mag: 0.4, el: 'fire', cut: i % 2 })),
    tail: [[0.7, 'apBowed', 0.5], [1.15, 'apKneeW', 0.4], [1.3, 'apKnee', 0.12, 'in'], [1.75, 'apKneeF', 0.35, 'out'], [2.35, 'idle', 0.5, 'out']], end: 2.4,
  },
});
const AP_BREAK = 1.3;          // (into the tail of Crossed Out: the brush goes over his knee)

// ---------------------------------------------------------------- who does what
function apRowPlan(F, a) {
  a.blows = a.blows.slice(0, Math.max(1, Math.min(3, F.living('hero').length)));
  a.blows.forEach((b, i) => { b.i = i; }); a.target = a.blows[0].tgt || a.target;
}
// Join: two of them, any two; all three once his brush is in two
function apJoinPlan(F, a) { apRowPlan(F, a); if (!a.actor.apHalf) a.blows = a.blows.slice(0, 2); a.apFree = []; }
// Crossed Out: two strokes over each picture, one picture after another; then all of it comes down on one of them
function apSkyPlan(F, a) {
  const n = Math.max(1, Math.min(3, F.living('hero').length)), row = a.blows.slice(0, n).map(b => b.tgt), B = [], last = a.blows[6];
  const O = n === 1 ? [row[0], row[0]] : row;
  O.forEach((u, i) => { for (const j of [0, 1]) { const b = a.blows[i * 2 + j]; b.tgt = u; b.L = a.t0 + 4.6 + i * 1.3 + j * 0.5; b.def = Object.assign({}, b.def, { cut: j, pic: n === 1 ? 0 : i, keys: j ? [[-0.16, 'apCutBw', 0.16], [0, 'apCutB', 0.12, 'in'], [0.22, 'apCutBF', 0.22, 'out']] : [[-0.16, 'apCutAw', 0.3], [0, 'apCutA', 0.12, 'in'], [0.18, 'apCutAF', 0.18, 'out']] }); B.push(b); } });
  const J = F.apLine ? row.filter(u => F.apLine.ids.includes(u.id)) : [], T = J.length ? J : row;
  last.tgt = T[Math.floor(F.rng() * T.length)]; last.L = B[B.length - 1].L + 2.1; last.def = Object.assign({}, last.def, { keys: [[-1.5, 'apCutBF', 0.1], [-0.95, 'apTakeW', 0.5], [-0.2, 'apTakeH', 0.6], [0, 'apTake', 0.18, 'in'], [0.25, 'apTakeF', 0.25, 'out']] }); B.push(last);
  B.forEach((b, i) => { b.i = i; }); a.blows = B; a.target = row[0]; a.apPics = row.slice();
}

// ---------------------------------------------------------------- his mind
// Join whenever nobody is joined (never twice running). Crossed Out once, at half. A cloth every third turn or so, while he has
// one. Otherwise one of the rest, never the same twice running.
function apAi(F, u) {
  const m = u.mem, n = F.living('hero').length, go = id => { m.prev = id; return id; }; m.n = (m.n || 0) + 1;
  if (u.hp <= u.hpMax / 2 && !u.apSkied) { u.apSkied = true; return go('apSky'); }
  if (n > 1 && !F.apLine && m.prev !== 'apJoin' && (m.n === 1 || m.prev2 !== 'apJoin' || u.apHalf)) { m.prev2 = 'apJoin'; return go('apJoin'); }
  const ids = ['apDown', 'apDots', 'apRing', u.apHalf ? 'apCross' : 'apFuse'].filter(q => q !== m.last);
  if (u.apCloths > 0 && (m.cl == null ? m.n > 2 : m.n - m.cl >= 3)) ids.push('apCloth', 'apCloth');
  const id = ids[Math.floor(F.rng() * ids.length)]; if (id === 'apCloth') m.cl = m.n; m.last = id; m.prev2 = id; return go(id);
}
KITS.ashpainter = { name: 'The Ash Painter', art: 'ashpainter', elite: true, hp: 6800, stats: { str: 90, mag: 150, def: 16, res: 24, spd: 28 }, stagger: 38, weak: ['water', 'wind'], resist: ['fire'],
  moves: ['apJoin', 'apFuse', 'apDown', 'apDots', 'apRing', 'apCloth', 'apCross', 'apSky'], ai: apAi };

FIGHTS.ashpainter = { name: 'The Ash Painter', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'ashpainter', x: 452, y: FIGHT_Y }] };
FIGHTS.ashpainterHalf = Object.assign({}, FIGHTS.ashpainter, { name: 'The Ash Painter, his brush broken', apHalf: true });
FIGHTS.ashpainterLine = Object.assign({}, FIGHTS.ashpainter, { name: 'The Ash Painter, two joined', apLine: true });
if (typeof withParty === 'function') for (const k of ['ashpainter', 'ashpainterHalf', 'ashpainterLine']) FIGHTS[k + 'Act'] = withParty(FIGHTS[k], [{ kind: 'mage' }, { kind: 'duelist' }], []);
if (typeof ELITE_KIND !== 'undefined') ELITE_KIND.ashpainter = true;

// ---------------------------------------------------------------- the painted line, in the engine (wrapped, not edited)
const apJoined = (F, u) => !!(F.apLine && u && u.side === 'hero' && F.apLine.ids.includes(u.id));
function apUnjoin(F, why, by) { if (!F.apLine) return; const L = F.apLine; F.apLine = null; fightEmit(F, 'apUnjoin', { ids: L.ids, why, unit: by || null }); }
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o), p = F.units.find(apIs); if (!p) return F;
    p.apCloths = AP_CLOTHS; if (def.apHalf) { p.apHalf = true; p.apSkied = true; }
    if (def.apLine) { const h = F.units.filter(u => u.side === 'hero' && !u.off).slice(0, 2); if (h.length > 1) F.apLine = { ids: h.map(u => u.id), t: 0 }; }
    return F;
  };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const r = fs0(F, actor, moveId, target), a = F.act;
    if (a && a.actor === actor && a.move.cloth) { actor.apCloths = Math.max(0, (actor.apCloths == null ? AP_CLOTHS : actor.apCloths) - 1); a.apPic = actor.apCloths; }
    return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const t = b.tgt || a.target, L = F.apLine, foe = a.actor.side === 'enemy', hp0 = t ? t.hp : 0;
    // Three Dots: the last is only as strong as the dots on them
    if (b.def.pop) b.def = Object.assign({}, b.def, { mag: b.def.mag * [0.15, 0.45, 0.75, 1][a.apDots || 0] });
    const r = fr0(F, a, b), clean = b.grade === 'clean';
    if (!foe || !t || t.side !== 'hero') return r;
    if (b.def.dot != null && !clean) a.apDots = (a.apDots || 0) + 1;
    if (b.def.join != null && clean && a.apFree) a.apFree.push(t.id);
    if (L && L === F.apLine && L.ids.includes(t.id)) {
      const lost = hp0 - t.hp;
      if (clean) apUnjoin(F, 'block', t);
      else if (lost > 0) for (const id of L.ids) {
        const o = F.units.find(u => u.id === id); if (!o || o === t || o.down) continue; const d = Math.min(Math.round(lost * AP_SHARE), o.hp - 1); if (d < 1) continue;          // (it never fells anyone by itself)
        fightHurt(F, o, d); fightEmit(F, 'apShare', { unit: o, from: t, dmg: d });
      }
      if (F.apLine && t.down) apUnjoin(F, 'down', t);
    }
    return r;
  };
  const make = F => {          // (as he hauls it tight)
    const a = F.act, u = a && a.actor;
    if (a && a.id === 'apJoin' && !u.down && !a.apMade) {
      a.apMade = true;
      const ids = a.blows.map(b => b.tgt).filter(t => t && !t.down && !a.apFree.includes(t.id) && t.side === 'hero').map(t => t.id);
      if (ids.length > 1) { F.apLine = { ids, t: F.t }; fightEmit(F, 'apJoined', { ids, unit: u }); }
    }
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) { const a = F.act; if (a && a.id === 'apJoin' && a.blows.every(b => b.grade != null) && F.t >= a.blows[a.blows.length - 1].L + 0.28) make(F); return fu0(F); };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, u = a && a.actor; make(F);
    if (a && a.id === 'apSky' && !u.down && !u.apHalf) { u.apHalf = true; u.spd += AP_HALF_SPD; }
    const r = fe0(F);
    if (F.apLine && (!apOf(F) || F.apLine.ids.some(id => { const t = F.units.find(q => q.id === id); return !t || t.down; }))) apUnjoin(F, apOf(F) ? 'down' : 'end');
    return r;
  };
  const sw0 = fightSwap;
  fightSwap = function (F, out, inn) { const j = apJoined(F, out), r = sw0(F, out, inn); if (r && j) apUnjoin(F, 'swap', inn); return r; };
}

// ---------------------------------------------------------------- the auto-battle (js/auto.js asks apAuto)
// Water and wind for him; and while two are joined, anything that heals or shields either of them is worth a bit more
function apAuto(F, u, id, m, t) {
  if (!F.apLine || !t) return 0;
  return m.ally && apJoined(F, t) ? 40 : 0;
}

// ---------------------------------------------------------------- his icons and words (main.js unitStatuses asks apStatuses)
function apStatuses(F, u, add) { if (!u.down && apJoined(F, u)) add('apJoined'); }
if (typeof GLOSSARY !== 'undefined') {
  const e = { id: 'apJoined', name: 'Joined', icon: 'apJoined', short: 'Joined by a painted line. When one of them is hurt, the others take half as much. A clean block breaks it.',
    full: 'The Ash Painter has painted a line between several fighters. When a fighter on the line is hurt, each of the others on it takes half as much. A clean block by anyone on the line breaks it. Swapping one of them out breaks it too.' };
  GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e;
}

// ---------------------------------------------------------------- his parts
if (typeof ITEMS !== 'undefined' && typeof DROPS_OF !== 'undefined') {
  ITEMS.paintRag = { name: 'Painted Rag', rar: 1, kind: 'part', from: 'ashpainter' };
  ITEMS.emberPot = { name: 'Ember Pot', rar: 2, kind: 'part', from: 'ashpainter' };
  ITEMS.halfBrush = { name: 'Half a Brush', rar: 3, kind: 'part', from: 'ashpainter' };
  DROPS_OF.ashpainter = ['paintRag', 'emberPot', 'halfBrush'];
}
