'use strict';
// THE CINDER PICKER (area 3 act 1, plan 54 section 3): her moves, kit, her rule, her mind and test fights (data and engine only).
// Drawn in js/foes/cinderpicker.js, effects in cinderpicker-fx.js. Every name of hers starts with cdr.
//
// A quick girl off the stair with a long-handled pan over her shoulder and a bucket at her hip. She sells embers.
//
// HER RULE: ANY EMBER SHE GETS TO FIRST, SHE THROWS NEXT TURN (js/foes/emberfall-moves.js drops them).
//  - her pan holds CDR_PAN. What is in it can be seen in it, and on her icon;
//  - catch the ember before her turn and she has nothing to throw;
//  - block Scoop perfectly and the ember is knocked back out of the pan onto the boards, yours to catch;
//  - daze her and everything in the pan spills.
//
//   cdrScoop  Scoop         She runs to the nearest ember, dips the pan under it (0.86) and brings the pan up into one of you (1.7).
//   cdrFling  Fling         The pan swung right round her, and what's in it thrown: one at 1.5, a second at 2.15 at somebody else.
//   cdrFlat   Pan Flat      Two with the empty pan: the side of it (1.25), then the flat of it from over her head (1.95).
//   cdrHand   Hot Handful   One out of the bucket in her bare hand. She has to keep it moving: hand, hand, hand (a beat of 0.3),
//                           and it goes on the next beat (2.0).

const CDR_PAN = 2;
Object.assign(MOVES, {
  cdrScoop: {
    name: 'Scoop', who: 'cinderpicker', reach: 46, delay: 1, takes: 0.86, takesX: 50, takesGo: 0.5,
    lead: [[0.12, 'scSet', 0.12], [0.6, 'scRun', 0.48, 'lin'], [0.76, 'scLow', 0.16, 'out'], [0.88, 'scDip', 0.12, 'in'], [1.02, 'scLift', 0.14, 'out'], [1.16, 'scCarry', 0.14], [1.48, 'scWind', 0.22]],
    blows: [{ at: 1.7, input: 'guard', wt: 7, str: 1.0, keys: [[0, 'scHit', 0.15, 'in'], [0.16, 'scHitF', 0.16, 'out']] }],
    tail: [[0.42, 'scEase', 0.26], [1.0, 'cdrHome', 0.56, 'lin'], [1.24, 'idle', 0.24, 'out']], end: 1.26,
  },
  cdrFling: {
    name: 'Fling', who: 'cinderpicker', ranged: true, delay: 1.1, plan: (F, a) => cdrThrows(F, a),
    lead: [[0.28, 'flLook', 0.26], [0.78, 'flWind', 0.44], [1.0, 'flWindB', 0.22]],
    blows: [
      { at: 1.5, input: 'guard', wt: 7, mag: 0.95, el: 'fire', big: true, inflict: { id: 'burn', n: 2 }, keys: [[-0.36, 'flThrow', 0.14, 'in'], [-0.14, 'flThru', 0.2, 'out']] },
      { at: 2.15, input: 'guard', wt: 7, mag: 0.95, el: 'fire', big: true, inflict: { id: 'burn', n: 2 }, keys: [[-0.52, 'flWindB', 0.26], [-0.36, 'flThrow', 0.14, 'in'], [-0.14, 'flThru', 0.2, 'out']] }],
    tail: [[0.42, 'flEase', 0.28], [0.8, 'idle', 0.34]], end: 0.84,
  },
  cdrFlat: {
    name: 'Pan Flat', who: 'cinderpicker', reach: 38, delay: 1,
    lead: [[0.12, 'scSet', 0.12], [0.66, 'scRun', 0.54, 'lin'], [0.98, 'paSide', 0.3]],
    blows: [
      { at: 1.25, input: 'guard', wt: 5, str: 0.65, keys: [[0, 'paSwat', 0.15, 'in'], [0.14, 'paSwatF', 0.14, 'out']] },
      { at: 1.95, input: 'guard', wt: 9, str: 1.0, big: true, keys: [[-0.3, 'paUp', 0.24], [-0.15, 'paTop', 0.14, 'out'], [0, 'paDown', 0.14, 'in'], [0.14, 'paDownF', 0.12, 'out']] }],
    tail: [[0.46, 'paEase', 0.28], [1.04, 'cdrHome', 0.56, 'lin'], [1.28, 'idle', 0.24, 'out']], end: 1.3,
  },
  cdrHand: {
    name: 'Hot Handful', who: 'cinderpicker', ranged: true, delay: 1,
    lead: [[0.34, 'hhDip', 0.32], [0.6, 'hhOut', 0.22], [0.8, 'hhA', 0.14], [1.1, 'hhB', 0.2], [1.4, 'hhA', 0.2], [1.6, 'hhBack', 0.18]],
    blows: [{ at: 2.0, input: 'guard', wt: 6, mag: 0.8, el: 'fire', inflict: { id: 'burn', n: 1 }, keys: [[-0.28, 'hhThrow', 0.12, 'in'], [-0.08, 'hhThru', 0.2, 'out']] }],
    tail: [[0.36, 'hhBlow', 0.28], [0.86, 'hhBlow', 0], [1.14, 'idle', 0.28]], end: 1.18,
  },
});

const cdrIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].picks;
// one throw for each ember in the pan; the second goes to somebody else if it can
function cdrThrows(F, a) {
  const n = clamp(a.actor.pan || 1, 1, 2); a.cdrN = n; a.blows.length = Math.min(a.blows.length, n); a.blows[0].tgt = a.target; if (n < 2) return;
  const L = F.living('hero').filter(h => h !== a.target); a.blows[1].tgt = L.length ? L[Math.floor(F.rng() * L.length)] : a.target;
}
KITS.cinderpicker = { name: 'The Cinder Picker', art: 'cinderpicker', hp: 1250, stats: { str: 46, mag: 215, def: 14, res: 16, spd: 33, eva: 6 }, stagger: 38, weak: ['water'], resist: ['fire'],
  picks: true, wantsEmbers: true, moves: ['cdrScoop', 'cdrFling', 'cdrFlat', 'cdrHand'],
  gotEmber(F, u) { u.pan = Math.min(CDR_PAN, (u.pan || 0) + 1); fightEmit(F, 'cdrGot', { unit: u, n: u.pan }); },
  // anything in the pan is thrown; an ember on the boards is run for; with neither, the pan itself or the bucket
  ai: (F, u) => { const m = u.mem; if (u.pan > 0) return 'cdrFling'; if (emfNear(F, u.x)) return 'cdrScoop'; m.last = m.last === 'cdrFlat' ? 'cdrHand' : m.last === 'cdrHand' ? 'cdrFlat' : F.rng() < 0.5 ? 'cdrFlat' : 'cdrHand'; return m.last; } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.cinderpicker = { name: 'The Cinder Picker', field: 'laststair', heroes: H(), enemies: [{ kind: 'cinderpicker', x: 452, y: FIGHT_Y }] };
  FIGHTS.cdrTwo = { name: 'Two Cinder Pickers', field: 'laststair', heroes: H(), enemies: [{ kind: 'cinderpicker', x: 440, y: FIGHT_Y + 14 }, { kind: 'cinderpicker', x: 522, y: FIGHT_Y - 14 }] };
  if (typeof withParty === 'function') for (const k of ['cinderpicker', 'cdrTwo']) FIGHTS[k + 'Act'] = withParty(FIGHTS[k], two, []);
}
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    if (moveId === 'cdrScoop' && !emfNear(F, actor.x)) moveId = 'cdrFlat';          // (it went before she set off)
    const r = fs0(F, actor, moveId, target), a = F.act; if (a && a.actor === actor && moveId === 'cdrFling') a.cdrOut = a.blows.map(b => b.L - 0.36);
    return r;
  };
  const fu0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.phase === 'act' ? F.act : null;
    if (a && a.cdrOut && a.cdrOut.length && F.t >= a.cdrOut[0]) { a.cdrOut.shift(); if (!a.actor.down) a.actor.pan = Math.max(0, (a.actor.pan || 0) - 1); }
    const r = fu0(F);
    for (const u of F.units) if (u.pan > 0 && cdrIs(u) && (u.down || u.broken)) cdrSpill(F, u, u.pan);
    return r;
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) { const r = fr0(F, a, b); if (a.id === 'cdrScoop' && b.grade === 'clean' && b.key !== 'dodge' && a.actor.pan > 0) cdrSpill(F, a.actor, 1, b.tgt || a.target); return r; };
}
// out of the pan and back onto the boards
function cdrSpill(F, u, n, at) {
  const p = at ? { x: at.x + 26, y: at.y - 34 } : { x: u.x - 20, y: u.y - 34 };
  while (n-- > 0 && u.pan > 0) { u.pan--; emfDrop(F, p, 'spill'); } fightEmit(F, 'cdrSpill', { unit: u, at: p });
}
if (typeof GLOSSARY !== 'undefined') {
  const g = { id: 'cdrPan', name: 'Ember Pan', icon: 'cdrPan', short: 'Embers in the pan. They get thrown at you on the next turn. Fill its stagger bar and they spill.', full: 'The Cinder Picker scoops up embers from the floor and throws them on the next turn, one for each ember in the pan. Catch the ember first, or block Scoop CLEAN to knock it back out. Fill its stagger bar and the whole pan spills.' };
  GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g;
}
