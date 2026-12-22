'use strict';
// THE GLOWMAW (area 3 act 1, plan 54 section 3): its moves, kit, its rule, its mind and test fights (data and engine only). Drawn in
// js/foes/glowmaw.js, effects in glowmaw-fx.js. Every name of its own starts with glw.
//
// A starved hound as tall as Ash's shoulder, all legs, neck and jaw. Its side has worn so thin you can see in.
//
// ITS RULE: EACH EMBER IT EATS LIGHTS A RIB. AT THREE, IT ALL COMES OUT (js/foes/emberfall-moves.js drops them).
//  - the lit ribs are on its side for anyone to count;
//  - each one makes its bites GLW_HOT harder;
//  - a move of yours with every press clean, landed on it, makes it cough one up: back on the boards, yours to catch;
//  - daze it and they all come up.
//
//   glwSnap   Snap        Two bites with a shake of the head between them (1.15, 1.75).
//   glwGulp   Gulp        It runs the nearest ember down, eats it (0.8) and bites whoever is next (1.75).
//   glwBarge  Rib Light   With a rib lit: it turns side on and throws its burning side into one of you (1.6). Burn.
//   glwFlare  Flare       With three: they burn up one after another (0.5, 0.9, 1.3), its jaw comes off its hinge, and it breathes
//                         the lot over all of you (2.3, 2.85, 3.4). It's empty after.

const GLW_FULL = 3, GLW_HOT = 0.08;
Object.assign(MOVES, {
  glwSnap: {
    name: 'Snap', who: 'glowmaw', reach: 74, delay: 1,
    lead: [[0.14, 'glwSet', 0.14], [0.62, 'glwRun', 0.48, 'lin'], [0.92, 'snCoil', 0.28]],
    blows: [
      { at: 1.15, input: 'guard', wt: 5, str: 0.6, keys: [[-0.05, 'snOpen', 0.13, 'in'], [0, 'snBite', 0.05, 'out'], [0.16, 'snShakeA', 0.15, 'out'], [0.32, 'snShakeB', 0.15]] },
      { at: 1.75, input: 'guard', wt: 7, str: 0.8, big: true, keys: [[-0.17, 'snCoilB', 0.18], [-0.05, 'snOpenB', 0.12, 'in'], [0, 'snBiteB', 0.05, 'out'], [0.15, 'snHold', 0.13, 'out']] }],
    tail: [[0.42, 'snLet', 0.26], [0.68, 'glwTurn', 0.24], [1.2, 'glwHome', 0.52, 'lin'], [1.5, 'idle', 0.3]], end: 1.52,
  },
  glwGulp: {
    name: 'Gulp', who: 'glowmaw', reach: 74, delay: 1, takes: 0.8, takesX: 50, takesGo: 0.5,
    lead: [[0.12, 'glwSet', 0.12], [0.56, 'glwRun', 0.44, 'lin'], [0.7, 'guOver', 0.16, 'out'], [0.82, 'guEat', 0.12, 'in'], [1.1, 'guSwallow', 0.26, 'out'], [1.5, 'snCoil', 0.36]],
    blows: [{ at: 1.75, input: 'guard', wt: 7, str: 0.95, keys: [[-0.05, 'snOpenB', 0.14, 'in'], [0, 'snBiteB', 0.05, 'out'], [0.15, 'snHold', 0.13, 'out']] }],
    tail: [[0.42, 'snLet', 0.26], [0.68, 'glwTurn', 0.24], [1.2, 'glwHome', 0.52, 'lin'], [1.5, 'idle', 0.3]], end: 1.52,
  },
  glwBarge: {
    name: 'Rib Light', who: 'glowmaw', reach: 54, delay: 1.1,
    lead: [[0.14, 'glwSet', 0.14], [0.6, 'glwRun', 0.46, 'lin'], [0.98, 'baTurn', 0.34], [1.3, 'baLoad', 0.3]],
    blows: [{ at: 1.6, input: 'guard', wt: 10, str: 0.75, mag: 0.45, el: 'fire', big: true, inflict: { id: 'burn', n: 2 }, keys: [[0, 'baSlam', 0.17, 'in'], [0.2, 'baSlamF', 0.2, 'out']] }],
    tail: [[0.52, 'baOff', 0.3], [0.78, 'glwTurn', 0.24], [1.3, 'glwHome', 0.52, 'lin'], [1.6, 'idle', 0.3]], end: 1.62,
  },
  glwFlare: {
    name: 'Flare', who: 'glowmaw', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.4,
    lead: [[0.34, 'frBrace', 0.32], [0.62, 'frOne', 0.26], [1.02, 'frTwo', 0.26], [1.42, 'frThree', 0.26], [1.84, 'frUp', 0.34], [2.06, 'frUpB', 0.22]],
    blows: [
      { at: 2.3, input: 'guard', wt: 9, mag: 0.9, el: 'fire', big: true, breath: 0, inflict: { id: 'burn', n: 2 }, keys: [[-0.08, 'frOpen', 0.16, 'in'], [0.1, 'frA', 0.16, 'out']] },
      { at: 2.85, input: 'guard', wt: 9, mag: 0.9, el: 'fire', big: true, breath: 1, inflict: { id: 'burn', n: 2 }, keys: [[0, 'frB', 0.34]] },
      { at: 3.4, input: 'guard', wt: 9, mag: 0.9, el: 'fire', big: true, breath: 2, inflict: { id: 'burn', n: 2 }, keys: [[0, 'frA', 0.34]] }],
    tail: [[0.36, 'frEnd', 0.3], [0.8, 'frSag', 0.34], [1.25, 'frSag', 0], [1.65, 'idle', 0.38]], end: 1.7,
  },
});

const glwIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].ribs;
KITS.glowmaw = { name: 'The Glowmaw', art: 'glowmaw', hp: 1500, stats: { str: 52, mag: 225, def: 18, res: 14, spd: 28 }, stagger: 44, weak: ['water'], resist: ['fire'],
  ribs: true, wantsEmbers: true, moves: ['glwSnap', 'glwGulp', 'glwBarge', 'glwFlare'],
  gotEmber(F, u) { u.lit = Math.min(GLW_FULL, (u.lit || 0) + 1); fightEmit(F, 'glwAte', { unit: u, n: u.lit }); },
  ai: (F, u) => {
    const m = u.mem, lit = u.lit || 0; if (lit >= GLW_FULL) return (m.last = 'glwFlare'); if (emfNear(F, u.x)) return (m.last = 'glwGulp');
    return (m.last = lit && m.last !== 'glwBarge' && F.rng() < 0.65 ? 'glwBarge' : 'glwSnap');
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.glowmaw = { name: 'The Glowmaw', field: 'laststair', heroes: H(), enemies: [{ kind: 'glowmaw', x: 456, y: FIGHT_Y }] };
  FIGHTS.glwTwo = { name: 'Two Glowmaws', field: 'laststair', heroes: H(), enemies: [{ kind: 'glowmaw', x: 440, y: FIGHT_Y + 14 }, { kind: 'glowmaw', x: 530, y: FIGHT_Y - 14 }] };
  FIGHTS.cdrMaw = { name: 'A Glowmaw and a Cinder Picker', field: 'laststair', heroes: H(), enemies: [{ kind: 'glowmaw', x: 440, y: FIGHT_Y + 14 }, { kind: 'cinderpicker', x: 528, y: FIGHT_Y - 14 }] };
  if (typeof withParty === 'function') for (const k of ['glowmaw', 'glwTwo', 'cdrMaw']) FIGHTS[k + 'Act'] = withParty(FIGHTS[k], two, []);
}
{
  const mouth = u => ({ x: u.x - 52, y: u.y - 40 });
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (moveId === 'glwGulp' && !emfNear(F, actor.x)) moveId = 'glwSnap';
    const r = fs0(F, actor, moveId, target), a = F.act; if (!a || a.actor !== actor || !glwIs(actor)) return r;
    a.glwLit = actor.lit || 0; const k = 1 + GLW_HOT * (moveId === 'glwFlare' ? 0 : a.glwLit);
    if (k > 1) for (const b of a.blows) b.def = Object.assign({}, b.def, b.def.str ? { str: b.def.str * k } : {});
    if (moveId === 'glwFlare') a.glwOut = a.blows.map(b => b.L);
    return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    if (a.actor.side !== 'hero') return fr0(F, a, b);
    const T = F.living('enemy').filter(u => glwIs(u) && u.lit > 0), pre = T.map(u => u.hp), r = fr0(F, a, b);
    T.forEach((u, i) => { if (u.hp < pre[i]) (a.glwHit || (a.glwHit = new Set())).add(u); }); return r;
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.phase === 'act' ? F.act : null;
    if (a && a.glwOut && a.glwOut.length && F.t >= a.glwOut[0]) { a.glwOut.shift(); a.actor.lit = Math.min(a.actor.lit || 0, a.glwOut.length); }          // (one burns out with each breath)
    const r = fu0(F);
    for (const u of F.units) if (u.lit > 0 && glwIs(u) && (u.down || u.broken)) { while (u.lit > 0) { u.lit--; emfDrop(F, mouth(u), 'cough'); } fightEmit(F, 'glwCough', { unit: u, all: true }); }
    return r;
  };
  const fe0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act;
    if (a && a.glwOut) a.actor.lit = 0;
    if (a && a.glwHit && fightPresses(a).length && fightPresses(a).every(q => q.grade === 'clean')) for (const u of a.glwHit) if (!u.down && !u.broken && u.lit > 0) { u.lit--; emfDrop(F, mouth(u), 'cough'); fightEmit(F, 'glwCough', { unit: u }); }
    return fe0(F);
  };
}
if (typeof GLOSSARY !== 'undefined') {
  const g = { id: 'glwRibs', name: 'Lit Ribs', icon: 'glwRibs', short: 'At 3, its next move is Flare, fire over all of you. Hit it with a move pressed all clean and it coughs one up.', full: 'Each ember the Glowmaw eats lights a rib, and each lit rib makes its bites hit 8% harder. With 3 lit it uses Flare: three breaths of fire over the whole party. Hit it with a move where every press is clean and it coughs an ember back up. Fill its stagger bar and it coughs up all of them.' };
  GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g;
}
// the icons over them (js/main.js statusesOf) and what Auto knows about them (js/auto.js): spill a loaded pan, put a lit rib out
function clbStatuses(F, u, add) { if (u.pan > 0 && cdrIs(u)) add('cdrPan', u.pan); if (u.lit > 0 && glwIs(u)) add('glwRibs', u.lit); }
function clbAuto(F, u, id, m, t) { return t && t.side === 'enemy' && ((glwIs(t) && t.lit > 0) || (cdrIs(t) && t.pan > 0)) ? (glwIs(t) && t.lit >= GLW_FULL ? 30 : 12) : 0; }
