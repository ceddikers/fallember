'use strict';
// THE DOORMAN (area 2 act 1, plan 46 section 5.2): his moves, kit, his rule, his mind and test fights (data and engine only:
// tools/check.js loads this file in Node). Drawn in js/foes/doorman.js, effects in doorman-fx.js.
// Every name of his own starts with dman.
//
// His house burnt down. He kept the door, and the frame it hangs in.
//
// HIS RULE: THE THIRD ONE GETS IN. He's behind the door, and every attack on him swings it a little (u.dmN, whole attacks, however
// many hits they have): shut, next to nothing gets through (DMAN_IN[0]); ajar, about half (DMAN_IN[1]); and the third finds it wide
// open and does far more than it should (DMAN_IN[2]). Then he slams it and it starts again. Spells count the same as swords.
//  - FIRE sets the door alight for two of his turns (u.dmLit): a burning door lets the second one in, but every hit of his burns.
//    Water puts it out.
//  - HIS OPENING: block Slam perfectly and the door comes back and hits him in the face. It's left wide open.
//
//   dmanSlam   Slam          Walks up, holds the door open for somebody, asks them in, and slams it on them (2.85).
//   dmanKnock  Knock Knock   Leans the door on somebody and knocks twice (1.75, 2.15). Listens. Then he kicks it open (3.2).
//   dmanDraft  Backdraft     Shuts himself in. The light round the edges goes from red to white, and he throws it open (2.35).
//   dmanRide   Doorstep      Lays it down flat and rides it through the whole row, and back (2.0, 2.5, 3.0).
//   dmanLet    Let Them In   With Ash Jackals: opens the door, and they come through it already running. No attack of his own.

const DMAN_IN = [0.15, 0.45, 1.7], DMAN_FACE = 0.05, DMAN_LIT = 2, DMAN_RUSH = 1.25, DMAN_LET = 0.85;
Object.assign(MOVES, {
  dmanSlam: {
    name: 'Slam', who: 'doorman', reach: 60, delay: 1.1,
    lead: [[0.28, 'dmHoist', 0.26], [1.28, 'dmWalk', 1.0, 'lin'], [1.46, 'dmPlant', 0.16, 'in'], [1.96, 'dmOpen', 0.44], [2.36, 'dmAfter', 0.32], [2.46, 'dmAfter', 0]],
    blows: [{ at: 2.85, input: 'guard', wt: 12, str: 1.75, body: true, big: true, keys: [[-0.14, 'dmHaul', 0.24], [0, 'dmSlam', 0.14, 'in'], [0.14, 'dmSlamF', 0.14, 'out'], [0.4, 'dmSlamF', 0]] }],
    tail: [[0.76, 'dmUp', 0.34], [1.72, 'dmBack', 0.96, 'lin'], [2.02, 'idle', 0.3]], end: 2.05,
  },
  dmanKnock: {
    name: 'Knock Knock', who: 'doorman', reach: 58, delay: 1.2,
    lead: [[0.26, 'dmHoist', 0.24], [1.2, 'dmWalk', 0.94, 'lin'], [1.48, 'dmLean', 0.26]],
    blows: [
      { at: 1.75, input: 'guard', wt: 4, str: 0.45, body: true, rap: 0, keys: [[-0.1, 'dmRapU', 0.15], [0, 'dmRap', 0.1, 'in'], [0.14, 'dmRapB', 0.14, 'out']] },
      { at: 2.15, input: 'guard', wt: 4, str: 0.45, body: true, rap: 1, keys: [[-0.1, 'dmRapU', 0.13], [0, 'dmRap', 0.1, 'in'], [0.14, 'dmRapB', 0.14, 'out']] },
      { at: 3.2, input: 'guard', wt: 12, str: 1.35, body: true, big: true, keys: [[-0.6, 'dmListen', 0.28], [-0.42, 'dmListen', 0], [-0.14, 'dmCoil', 0.28], [0, 'dmKick', 0.14, 'in'], [0.13, 'dmKickF', 0.13, 'out'], [0.36, 'dmKickF', 0]] }],
    tail: [[0.78, 'dmUp', 0.4], [1.7, 'dmBack', 0.92, 'lin'], [2.0, 'idle', 0.3]], end: 2.03,
  },
  dmanDraft: {
    name: 'Backdraft', who: 'doorman', ranged: true, delay: 1.5, el: 'fire', blast: true,
    lead: [[0.36, 'dmIn', 0.34], [0.95, 'dmHot', 0.56], [1.62, 'dmHotB', 0.64], [1.95, 'dmBrace', 0.3]],
    blows: [{ at: 2.35, input: 'guard', wt: 12, mag: 1.35, el: 'fire', body: true, big: true, inflict: { id: 'burn', n: 2 }, keys: [[-0.12, 'dmThrow', 0.12, 'in'], [0, 'dmBlast', 0.12, 'out'], [0.5, 'dmBlastB', 0.5, 'lin']] }],
    tail: [[0.78, 'dmShutB', 0.24], [0.9, 'dmShut', 0.12, 'in'], [1.02, 'dmShut', 0], [1.4, 'idle', 0.36]], end: 1.44,
  },
  dmanRide: {
    name: 'Doorstep', who: 'doorman', reach: 60, spread: 'row', walks: true, delay: 1.5, ride: true, holdPc: true, ownClock: true, hz: 60, plan: (F, a) => dmanRowPlan(F, a),
    lead: [[0.3, 'rdTilt', 0.28], [0.54, 'rdFlat', 0.24, 'in'], [0.86, 'rdLook', 0.28], [1.06, 'rdLook', 0], [1.24, 'rdCr', 0.18], [1.42, 'rdHop', 0.18, 'out'], [1.56, 'rdOn', 0.14, 'in'], [1.72, 'rdOnB', 0.16]],
    blows: [
      { at: 2.0, input: 'guard', wt: 8, str: 0.9, body: true, keys: [[0, 'rdBump', 0.1], [0.16, 'rdOnB', 0.14]] },
      { at: 2.5, input: 'guard', wt: 8, str: 0.9, body: true, keys: [[0, 'rdBump', 0.1], [0.16, 'rdOnB', 0.14]] },
      { at: 3.0, input: 'guard', wt: 8, str: 0.9, body: true, keys: [[0, 'rdBump', 0.1], [0.16, 'rdOnB', 0.14]] }],
    tail: [[0.46, 'rdCarve', 0.28], [0.82, 'rdCarve', 0], [1.14, 'rdGlide', 0.32], [1.5, 'rdGlide', 0], [1.66, 'rdCr2', 0.14], [1.84, 'rdOff', 0.18, 'out'], [1.98, 'rdDown', 0.14, 'in'], [2.36, 'rdUp', 0.36], [2.66, 'idle', 0.3]], end: 2.7,
  },
  dmanLet: {
    name: 'Let Them In', who: 'doorman', hint: 'The jackals come through the door and attack next, 25% harder', ranged: true, delay: 0.8, blows: [], bare: true,
    lead: [[0.3, 'dmIn2', 0.28], [0.66, 'dmLetO', 0.34], [1.5, 'dmLetO', 0], [1.78, 'dmShutB', 0.26], [1.9, 'dmShut', 0.12, 'in'], [2.02, 'dmShut', 0], [2.32, 'idle', 0.3]],
    tail: [], end: 2.36,
  },
});

// one slide through the lot of them: each once, the nearest first
function dmanRowPlan(F, a) { const T = F.living('hero').sort((p, q) => q.x - p.x || p.y - q.y); a.blows = a.blows.slice(0, Math.max(1, T.length)); a.blows.forEach((b, i) => { b.i = i; b.tgt = T[i]; }); a.target = T[0] || a.target; }

// ---------------------------------------------------------------- his rule
const dmanIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].door;
const dmanN = u => u.dmN || 0;
// what gets past the door just now: wide open, or with him on the floor beside it, everything does
const dmanIn = u => (u.broken ? 1 : DMAN_IN[dmanN(u)]);
const dmanDogs = (F, u) => F.units.filter(o => o.side === u.side && !o.down && !o.off && !o.broken && o.kind === 'jackal');
function dmanLight(F, u) { const was = u.dmLit || 0; u.dmLit = DMAN_LIT; if (!was) fightEmit(F, 'dmanLit', { unit: u }); if (dmanN(u) === 1) { u.dmN = 2; } }
function dmanDouse(F, u) { if (!u.dmLit) return; u.dmLit = 0; fightEmit(F, 'dmanOut', { unit: u }); }

KITS.doorman = { name: 'The Doorman', art: 'doorman', hp: 1150, stats: { str: 42, mag: 105, def: 12, res: 12, spd: 22 }, stagger: 34, weak: ['water'], door: true,
  moves: ['dmanSlam', 'dmanKnock', 'dmanDraft', 'dmanRide', 'dmanLet'],
  // never the same twice running. With jackals beside him, every third turn he opens the door for them
  ai: (F, u) => {
    const m = u.mem; m.n = (m.n || 0) + 1; if (m.n % 3 === 2 && dmanDogs(F, u).length) { m.last = 'dmanLet'; return m.last; }
    const L = ['dmanSlam', 'dmanKnock', 'dmanDraft', 'dmanRide'].filter(id => id !== m.last && (id !== 'dmanRide' || F.living('hero').length > 1)); m.last = L[Math.floor(F.rng() * L.length)]; return m.last;
  } };
FIGHTS.doorman = { name: 'The Doorman', field: 'steppe', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'doorman', x: 462, y: FIGHT_Y }] };
FIGHTS.dmanDogs = { name: 'The Doorman and two Jackals', field: 'steppe', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'doorman', x: 530, y: FIGHT_Y }, { kind: 'jackal', x: 396, y: FIGHT_Y + 20 }, { kind: 'jackal', x: 430, y: FIGHT_Y - 22 }] };
if (typeof withParty === 'function') { FIGHTS.doormanAct = withParty(FIGHTS.doorman, [{ kind: 'mage' }, { kind: 'duelist' }], []); if (KITS.jackal) FIGHTS.dmanDogsAct = withParty(FIGHTS.dmanDogs, [{ kind: 'mage' }, { kind: 'duelist' }], []); }

// ---------------------------------------------------------------- in the engine (wrapped, not edited)
{
  const el = (a, b, k) => (b && b.def && b.def.el === k) || a.move.el === k;
  // the door is in the way (the forecast in the menu asks this too); a jackal that came through it hits harder
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) { if (dmanIs(to) && from.side !== to.side) mul *= dmanIn(to); if (from.dmRush === 2) mul *= DMAN_RUSH; return fd0(from, to, d, m, mul, K); };
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (dmanIs(actor) && moveId === 'dmanLet' && !dmanDogs(F, actor).length) moveId = 'dmanSlam';
    if (actor.dmRush === 1) actor.dmRush = 2;
    const r = fs0(F, actor, moveId, target), a = F.act; if (!a || a.actor !== actor || !dmanIs(actor)) return r;
    if (moveId === 'dmanLet') a.dmLet = a.t0 + DMAN_LET;
    if (actor.dmLit > 0) for (const b of a.blows) if (!b.def.inflict) b.def = Object.assign({}, b.def, { inflict: { id: 'burn', n: 1 } });          // (the door's alight: everything he does with it burns)
    return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    if (a.actor.side === 'hero') {
      const T = F.living('enemy').filter(dmanIs), pre = T.map(u => u.hp), st = T.map(dmanN), r = fr0(F, a, b);
      T.forEach((u, i) => {
        if (u.hp >= pre[i]) return; const H = a.dmHit || (a.dmHit = new Map()); if (!H.has(u)) H.set(u, st[i]);          // (one attack, however many hits: counted when it's over)
        fightEmit(F, 'dmanTake', { unit: u, n: u.broken ? 2 : st[i], dmg: pre[i] - u.hp, blow: b }); if (u.down) return;
        if (el(a, b, 'fire')) a.dmFire = true; if (el(a, b, 'water')) dmanDouse(F, u);
      });
      return r;
    }
    const r = fr0(F, a, b), u = a.actor;
    if (dmanIs(u) && a.id === 'dmanSlam' && b.grade === 'clean' && b.key === 'act' && !u.down && !a.dmFace) {          // (straight back in his face)
      a.dmFace = b.L; const n = Math.min(u.hp - 1, Math.round(u.hpMax * DMAN_FACE)); if (n > 0) { fightHurt(F, u, n); F.stats.dealt += n; } u.dmN = 2; fightEmit(F, 'dmanFace', { unit: u, dmg: Math.max(0, n) });
    }
    return r;
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.phase === 'act' ? F.act : null;
    if (a && a.dmLet && F.t >= a.dmLet) { a.dmLet = null; if (!a.actor.down) dmanDogs(F, a.actor).forEach((o, i) => { o.dmRush = 1; o.next = Math.min(o.next, F.now + (100 / o.spd) * (0.04 + 0.03 * i)); fightEmit(F, 'dmanThrough', { unit: o, from: a.actor, i }); }); }
    return fu0(F);
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, u = a && a.actor; let wait = 0;
    if (a && a.dmHit) for (const [q, n] of a.dmHit) {
      if (q.down || q.broken) { q.dmN = 0; continue; }
      if (a.dmFire) dmanLight(F, q);
      if (n >= 2) { q.dmN = 0; wait = 0.5; fightEmit(F, 'dmanShut', { unit: q }); }          // (that one got in. He slams it)
      else { q.dmN = q.dmLit ? 2 : n + 1; fightEmit(F, 'dmanMove', { unit: q, n: q.dmN }); }
    }
    if (a && u && dmanIs(u) && u.dmLit > 0) { u.dmLit--; if (!u.dmLit) fightEmit(F, 'dmanOut', { unit: u, own: true }); }
    if (u && u.dmRush === 2) u.dmRush = 0;
    const r = fe0(F); if (wait && F.phase === 'gap') F.gapT += wait; return r;
  };
}

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js asks dmanAuto)
// Two cheap ones to get the door open, and the best one for the third.
function dmanAuto(F, u, id, m, t) {
  if (m.ally || !t || !dmanIs(t) || !(m.blows || []).length || t.broken) return 0; const n = dmanN(t), c = m.cost || 0, fire = m.el === 'fire' || m.blows.some(b => b.el === 'fire');
  if (n === 2) return 14 + 12 * c; return 10 - 14 * c - (m.ult ? 60 : 0) + (fire && !t.dmLit && n === 0 ? 16 : 0);
}

// ---------------------------------------------------------------- status icons (main.js unitStatuses asks dmanStatuses)
function dmanStatuses(F, u, add) { if (u.dmRush) add('dmanRush'); if (u.down || !dmanIs(u)) return; if (!u.broken) add(['dmanShut', 'dmanAjar', 'dmanOpen'][dmanN(u)]); if (u.dmLit) add('dmanLit', u.dmLit); }
if (typeof GLOSSARY !== 'undefined') for (const e of [
  ['dmanShut', 'Door Shut', 'The door blocks 85% of the damage. Each attack on him opens it a bit more. The third does 70% extra.', 'He hides behind the door. The first attack on him does 85% less damage, the second does 55% less, and the third does 70% more. Then he slams it shut and it starts over. Use your best move third.'],
  ['dmanAjar', 'Door Ajar', 'The door still blocks 55% of the damage. The next attack after this one does 70% extra.', 'The door is partly open. This attack does 55% less damage, but the one after it does 70% more.'],
  ['dmanOpen', 'Door Open', 'The next attack does 70% more damage. Then he shuts the door.', 'The door is wide open. The next attack on him does 70% more damage, so make it your best one. After that he slams it shut.'],
  ['dmanLit', 'Burning Door', 'The second attack gets in, not the third. But all of his hits burn.', 'The door is on fire. It opens all the way after one attack and not two, but every hit of his gives Burn. Fire lights it, water puts it out, and it goes out by itself after two of his turns.'],
  ['dmanRush', 'Running Start', 'Goes next, and its next attack does 25% more damage.', 'It ran in through the Doorman\'s door. It goes next, and its next attack does 25% more damage.'],
]) { const g = { id: e[0], name: e[1], icon: e[0], short: e[2], full: e[3] }; GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function dmanIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.dmanShut) return;
  const pal = { o: '#54341f', O: '#8a5c38', k: '#1c110c', g: '#ffc94a', f: '#ff9430', F: '#ffe49a', r: '#d8480c', a: '#575156', A: '#b8aeac', w: '#ffffff' };
  STATUS_ART.dmanShut = { pal, rows: ['OOOOOOO', '.OoOoO.', '.OogoO.', '.OoOoO.', '.OoOoO.', '.OoOoO.', '.kkkkk.'] };
  STATUS_ART.dmanAjar = { pal, rows: ['OOOOOOO', '.Oo..O.', '.OgO.O.', '.OoO.O.', '.OoO.O.', '.OoO.O.', '.kkk.k.'] };
  STATUS_ART.dmanOpen = { pal, rows: ['OOOOOOO', 'oO.w.O.', 'OO.ww.O', 'gwwwwwO', 'OO.ww.O', 'oO.w.O.', 'kk...k.'] };
  STATUS_ART.dmanLit = { pal, rows: ['..f..r.', '.rFf.f.', '.fFFrf.', 'rfFFFf.', '.OfFfO.', '.OoOoO.', '.OoOoO.'] };
  STATUS_ART.dmanRush = { pal, rows: ['OOOO...', 'O..O.w.', 'O.wwwww', 'O..O.w.', 'O.wwwww', 'O..O.w.', 'O..O...'] };
}
dmanIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', dmanIcons);
