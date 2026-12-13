'use strict';
// THE SWARM (area 1 act 3, plan 46 section 4.3): its moves, kit, its rule, the dark, the ring round a moth, its mind and test
// fights (data and engine only: tools/check.js loads this file in Node). Drawn in js/foes/swarm.js, effects in swarm-fx.js.
// Every name of its own starts with flk (a flock): sw is the Stalker's.
//
// A few hundred bats with one mind. It likes to be things.
//
// ITS RULE: YOU CAN'T PUNCH A CLOUD. A hit on the cloud counts by how many hits the move has: one hit goes through the hole it
// opens and does a quarter, two do half, three or more do all of it, and so does a move that strikes every enemy.
//  - After the Hand and the Jaw it holds its shape (u.flkHold): the next move that hits it does full damage, however big, and
//    knocks it back into a cloud;
//  - block every blow of a shape perfectly and it bursts (u.flkLost): it loses its next turn finding itself, and takes
//    everything in full until it attacks again. So does a dazed one, in a heap on the floor.
//
//   flkHand   The Hand      It pours itself into a hand over the party. Three fingers lift and slap down, one at a time, each on
//                           somebody (1.9, 2.5, 3.1). Then it closes into a fist and holds that.
//   flkJaw    The Jaw       A long head with nothing behind it. Opens over one fighter: top teeth (1.5), then bottom (1.86).
//                           Holds the head.
//   flkWheel  The Wheel     Rolls itself up tight and goes along the floor over one fighter (1.75), comes apart on the wall, and
//                           the loose bats come back past them from behind (2.75).
//   flkDark   Lights Out    It goes for the lamp and covers it. Its next attack is made in the dark, at two thirds strength:
//                           its eyes are all there is to see of it. Then the light comes back.
//   flkRound  Round the Lamp  With a Lantern Moth: half of it circles the moth. Attacks aimed at the moth hit the bats instead,
//                           until the Swarm has lost FLK_RING of its health or is burst or dazed.

const FLK_ONE = 0.25, FLK_TWO = 0.5, FLK_DIM = 0.66, FLK_RING = 0.1;
const FLK_SHAPES = { flkHand: 'flkFist', flkJaw: 'flkHead' };          // what it holds afterwards
Object.assign(MOVES, {
  flkHand: {
    name: 'The Hand', who: 'swarm', ranged: true, spread: 'row', mix: true, delay: 1.25, plan: (F, a) => flkHandPlan(F, a),
    lead: [[0.3, 'flkRise', 0.3], [0.95, 'flkHand', 0.1], [1.56, 'flkHand', 0]],
    blows: [
      { at: 1.9, input: 'guard', wt: 6, str: 0.62, fin: 0, keys: [[-0.3, 'flkHand', 0.04], [0, 'flkHandB', 0.1, 'in'], [0.2, 'flkHand', 0.2]] },
      { at: 2.5, input: 'guard', wt: 6, str: 0.62, fin: 1, keys: [[-0.3, 'flkHand', 0.04], [0, 'flkHandB', 0.1, 'in'], [0.2, 'flkHand', 0.2]] },
      { at: 3.1, input: 'guard', wt: 7, str: 0.74, fin: 2, big: true, keys: [[-0.34, 'flkHand', 0.04], [0, 'flkHandB', 0.1, 'in'], [0.24, 'flkHand', 0.2]] }],
    tail: [[0.4, 'flkHand', 0.1], [0.5, 'flkFist', 0.1], [1.25, 'flkFist', 0]], end: 1.27,
  },
  flkJaw: {
    name: 'The Jaw', who: 'swarm', reach: 34, delay: 1.15,
    lead: [[0.3, 'flkRise', 0.3], [0.42, 'flkHead', 0.1], [1.0, 'flkJawGo', 0.5], [1.3, 'flkJawUp', 0.26]],
    blows: [
      { at: 1.5, input: 'guard', wt: 7, str: 0.72, body: true, teeth: 0, keys: [[-0.1, 'flkJawUp', 0.1], [0, 'flkJawTop', 0.1, 'in']] },
      { at: 1.86, input: 'guard', wt: 10, str: 0.95, body: true, big: true, teeth: 1, keys: [[-0.12, 'flkJawLow', 0.06], [0, 'flkJawBite', 0.12, 'in'], [0.2, 'flkJawBite', 0.1]] }],
    tail: [[0.4, 'flkJawBite', 0.1], [1.1, 'flkHead', 0.7]], end: 1.12,
  },
  flkWheel: {
    name: 'The Wheel', who: 'swarm', ranged: true, delay: 1.2,
    lead: [[0.3, 'flkRise', 0.3], [0.42, 'flkWheel', 0.1], [1.15, 'flkWheelT', 0.5], [1.4, 'flkWheelT', 0]],
    blows: [
      { at: 1.75, input: 'guard', wt: 11, str: 1.25, big: true, roll: 0, keys: [[-0.1, 'flkWheelT', 0.05], [0, 'flkWheelR', 0.1, 'lin'], [0.3, 'flkWheelR', 0.1]] },
      { at: 2.75, input: 'guard', wt: 4, str: 0.42, roll: 1, keys: [[-0.5, 'flkSplash', 0.1], [0, 'flkBack', 0.4, 'lin']] }],
    tail: [[0.7, 'idle', 0.5]], end: 0.85,
  },
  flkDark: {
    name: 'Lights Out', who: 'swarm', hint: 'It covers the lamp. Its next attack comes in the dark', ranged: true, delay: 0.6, blows: [], bare: true,
    lead: [[0.3, 'flkRise', 0.3], [0.5, 'flkLamp', 0.1], [1.8, 'flkLamp', 0]],
    tail: [], end: 1.95,
  },
  flkRound: {
    name: 'Round the Lamp', who: 'swarm', hint: 'Attacks on the moth will hit the bats', ranged: true, delay: 0.7, blows: [], bare: true,
    lead: [[0.3, 'flkRise', 0.3], [0.8, 'idle', 0.4], [1.6, 'idle', 0]],
    tail: [], end: 1.7,
  },
});

// ---------------------------------------------------------------- its rule
const flkIs = u => !!u && u.kind === 'swarm';
// a finger for each of them in any order; with fewer than three, the last ones come down on somebody again
function flkHandPlan(F, a) {
  const R = F.living('hero').slice(); for (let i = R.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [R[i], R[j]] = [R[j], R[i]]; }
  a.blows.forEach((b, i) => { b.tgt = R[i] || R[Math.floor(F.rng() * R.length)]; }); a.target = a.blows[0].tgt;
}
const flkWhole = u => u.broken || u.flkLost || !!u.flkHold;
// how many times a move lands: its blows that do damage (a beat or a key of a spell doesn't count)
function flkHits(m) { return m ? (m.blows || []).filter(b => !b.beat && (b.str || b.mag)).length : 1; }
function flkMul(u, m, d) {
  if (!flkIs(u) || u.down || flkWhole(u)) return 1;
  if ((m && m.all) || (d && d.all)) return 1;
  const n = flkHits(m); return n >= 3 ? 1 : n === 2 ? FLK_TWO : FLK_ONE;
}
const flkMoth = (F, u) => F.living('enemy').find(o => o !== u && o.kind === 'moth');
const flkRingOf = (F, o) => (o && o.side === 'enemy' ? F.units.find(u => flkIs(u) && !u.down && u.flkRing && u.flkRing.id === o.id) : null);
function flkRingEnd(F, u) { if (!u.flkRing) return; const o = F.units.find(q => q.id === u.flkRing.id); u.flkRing = null; fightEmit(F, 'flkRingOff', { unit: u, moth: o }); }
function flkCloud(F, u) { if (!u.flkHold) return; u.flkHold = null; u.stance = null; fightEmit(F, 'flkCloud', { unit: u }); }

KITS.swarm = { name: 'The Swarm', art: 'swarm', hp: 1950, stats: { str: 38, def: 6, res: 8, spd: 34 }, stagger: 40, weak: ['fire'], resist: ['earth'],
  moves: ['flkHand', 'flkJaw', 'flkWheel', 'flkDark', 'flkRound'],
  // never the same shape twice running; the dark now and then, and never twice without two attacks between
  ai: (F, u) => {
    const m = u.mem; m.n = (m.n || 0) + 1; const moth = flkMoth(F, u);
    if (moth && !u.flkRing && m.n - (m.ring || -9) > 3 && m.prev !== 'flkDark') { m.ring = m.n; return (m.prev = 'flkRound'); }
    let ids = ['flkHand', 'flkJaw', 'flkWheel']; if (m.n > 2 && !F.flkDark && m.n - (m.dark || -9) > 3) ids.push('flkDark');
    ids = ids.filter(id => id !== m.prev && id !== m.prev2); m.prev2 = m.prev; m.prev = ids[Math.floor(F.rng() * ids.length)];
    if (m.prev === 'flkDark') m.dark = m.n; return m.prev;
  } };
FIGHTS.swarm = { name: 'The Swarm', field: 'mine', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'swarm', x: 456, y: FIGHT_Y }] };
FIGHTS.swarmMoth = { name: 'The Swarm and a Lantern Moth', field: 'mine', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'swarm', x: 430, y: FIGHT_Y + 14 }, { kind: 'moth', x: 520, y: FIGHT_Y - 14 }] };
if (typeof withParty === 'function') FIGHTS.swarmAct = withParty(FIGHTS.swarm, [{ kind: 'mage' }, { kind: 'duelist' }], []);

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) { const k = flkIs(to) ? flkMul(to, m, d) : 1; return fd0(from, to, d, m, mul * k, K); };

  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const mv = MOVES[moveId], ring = actor.side === 'hero' && target && mv && !mv.all && !mv.ally && (mv.blows || []).length ? flkRingOf(F, target) : null;
    if (ring) { fightEmit(F, 'flkRingHit', { unit: target, swarm: ring }); target = ring; }
    if (flkIs(actor)) {
      actor.flkLost = false; actor.flkHold = null; actor.stance = null;
      if (moveId === 'flkRound' && !flkMoth(F, actor)) moveId = 'flkJaw';
    }
    const r = fs0(F, actor, moveId, target), a = F.act; if (!a || a.actor !== actor || !flkIs(actor)) return r;
    if (a.blows.length && F.flkDark) { a.flkDim = true; for (const b of a.blows) b.def = Object.assign({}, b.def, { str: b.def.str * FLK_DIM }); }
    if (moveId === 'flkDark') a.flkOut = a.t0 + 1.12;
    if (moveId === 'flkRound') { a.flkGo = a.t0 + 0.7; a.flkM = flkMoth(F, actor); }
    return r;
  };

  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const u = a.actor;
    if (flkIs(u)) {
      // every blow of it blocked perfectly: it bursts, and the counter lands whole
      const last = b.i === a.blows.length - 1, all = last && a.blows.length && a.blows.every(q => q.grade === 'clean' && q.key === 'act'); if (all) u.flkLost = true;
      const r = fr0(F, a, b);
      if (all && !u.down && !u.broken) { u.skip = true; a.flkBurst = true; flkRingEnd(F, u); fightEmit(F, 'flkBurst', { unit: u }); } else if (all) u.flkLost = false;
      return r;
    }
    if (u.side !== 'hero') return fr0(F, a, b);
    const S = F.living('enemy').filter(flkIs), pre = S.map(s => ({ s, hp: s.hp, stag: s.stag, br: s.broken, k: flkMul(s, a.move, b.def) })), r = fr0(F, a, b);
    for (const q of pre) {
      const s = q.s, lost = q.hp - s.hp; if (lost <= 0) continue;
      if (q.k < 1) { if (!s.broken && !q.br) s.stag = q.stag + (s.stag - q.stag) * q.k; if (!a.flkSaid) { a.flkSaid = true; fightEmit(F, 'flkThrough', { unit: s, k: q.k }); } }
      if (s.flkHold) a.flkStruck = s;
      if (s.broken && !q.br) { s.flkHold = null; s.stance = null; flkRingEnd(F, s); }
      if (s.flkRing) { s.flkRing.hurt += lost; if (s.flkRing.hurt >= s.hpMax * FLK_RING || s.down) flkRingEnd(F, s); }
    }
    return r;
  };

  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.phase === 'act' ? F.act : null;
    if (a && a.flkOut && F.t >= a.flkOut) { a.flkOut = null; F.flkDark = { by: a.actor.id, t: F.t }; fightEmit(F, 'flkDark', { unit: a.actor }); }
    if (a && a.flkGo && F.t >= a.flkGo) { a.flkGo = null; const o = a.flkM; if (o && !o.down) { a.actor.flkRing = { id: o.id, hurt: 0 }; fightEmit(F, 'flkRing', { unit: a.actor, moth: o }); } }
    return fu0(F);
  };

  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act;
    if (a && flkIs(a.actor)) {
      const u = a.actor;
      if (a.flkDim && F.flkDark) { F.flkDark = null; fightEmit(F, 'flkLight', { unit: u }); }
      if (!u.down && !u.broken && !a.flkBurst && FLK_SHAPES[a.id]) { u.flkHold = FLK_SHAPES[a.id]; u.stance = u.flkHold; }
    }
    if (a && a.flkStruck && !a.flkStruck.down) flkCloud(F, a.flkStruck);          // (the whole of that move landed on the shape; now it's a cloud)
    for (const u of F.units) if (flkIs(u)) {
      if (u.down && F.flkDark) { F.flkDark = null; fightEmit(F, 'flkLight', { unit: u }); }
      if (u.flkRing && (u.down || !F.units.some(o => o.id === u.flkRing.id && !o.down))) flkRingEnd(F, u);
    }
    return fe0(F);
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks flkAuto)
// fightDamage already tells it what a big hit on the cloud is worth. A held shape is worth the biggest single hit it has, and an
// attack at a ringed moth lands on the bats: so judge it as that.
function flkAuto(F, u, id, m, t) {
  if (m.ally || !t || !(m.blows || []).length) return 0; let v = 0;
  if (flkIs(t) && t.flkHold && flkHits(m) === 1) v += 25;
  if (!m.all && flkRingOf(F, t)) v -= 200;
  return v;
}

// ---------------------------------------------------------------- status icons (main.js unitStatuses asks flkStatuses)
function flkStatuses(F, u, add) {
  if (u.down) return;
  if (flkIs(u)) add(u.flkLost || u.broken ? 'flkLost' : u.flkHold ? 'flkHold' : 'flkCloud');
  if (flkIs(u) && F.flkDark) add('flkDark');
  if (u.side === 'enemy' && !flkIs(u) && flkRingOf(F, u)) add('flkRing');
}
if (typeof GLOSSARY !== 'undefined') for (const e of [
  { id: 'flkCloud', name: 'Cloud of Bats', icon: 'flkCloud', short: 'One big hit goes through it and does a quarter of its damage. Moves with three or more hits do full damage.',
    full: 'The bats open up around a heavy blow. A move that hits once does a quarter of its damage, and one that hits twice does half. A move that hits three or more times does full damage, and so does one that hits every enemy.' },
  { id: 'flkHold', name: 'Holding a Shape', icon: 'flkHold', short: 'The bats are packed tight. The next move that hits them does full damage, even one big hit.',
    full: 'After the Hand or the Jaw the bats stay packed together. The next move that hits them does full damage, even if it only hits once. After that they are a cloud again.' },
  { id: 'flkLost', name: 'Scattered', icon: 'flkLost', short: 'It loses its next turn. Every hit does full damage until it attacks again.',
    full: 'Block every hit of one of its attacks perfectly and the bats scatter. They spend their next turn finding each other, and every hit does full damage until they attack again.' },
  { id: 'flkDark', name: 'Lights Out', icon: 'flkDark', short: 'Bats are covering the lamp. Its next attack comes in the dark and hits a third less hard. Watch its eyes.',
    full: 'The bats have covered the lamp. Their next attack comes in the dark, and it hits a third less hard. Their red eyes show you what shape they are in. The light comes back after that attack.' },
  { id: 'flkRing', name: 'Ring of Bats', icon: 'flkRing', short: 'Attacks aimed at it hit the Swarm instead. Hurt the Swarm to break the ring.',
    full: 'Bats are flying circles around it. An attack aimed at it hits the Swarm instead. The ring breaks once the Swarm has lost a tenth of its health, or when it is scattered or dazed. Moves that hit every enemy still hit both.' },
]) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
function flkIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.flkCloud) return;
  const pal = { k: '#2c2142', K: '#7c62a0', w: '#cbb6e6', r: '#ff3a24', y: '#ffd27a', d: '#4a3866' };
  STATUS_ART.flkCloud = { pal, rows: ['K.....K', 'KK.K.KK', '.KrKrK.', '..KKK..', 'w.....w', 'ww.w.ww', '..www..'] };
  STATUS_ART.flkHold = { pal, rows: ['.KKKKK.', 'KwKwKwK', 'KKKKKKK', 'KrKKrKK', 'KKKKKKK', '.KKKKK.', '..KKK..'] };
  STATUS_ART.flkLost = { pal, rows: ['w.w....', '.w...K.', '....K.K', 'K.K....', '.K...w.', '....w.w', 'd.d....'] };
  STATUS_ART.flkDark = { pal, rows: ['..ddd..', '.dkkkd.', 'dkkkkkd', 'drrkrrd', 'dkkkkkd', '.dkkkd.', '..ddd..'] };
  STATUS_ART.flkRing = { pal, rows: ['.w.K.w.', 'w.....w', '...y...', 'K.yyy.K', '...y...', 'w.....w', '.w.K.w.'] };
}
flkIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', flkIcons);
