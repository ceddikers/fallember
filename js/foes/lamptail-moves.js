'use strict';
// THE LAMP-TAIL (area 3 act 1, plan 54 section 5): its moves, kit, its rule, its mind and test fights (data and engine only). Drawn in
// js/foes/lamptail.js, effects in lamptail-fx.js. Every name of its own starts with lmt.
//
// A long glass eel with four small wings that lies on the warm air over the stair. There's a light on the end of its tail.
//
// ITS RULE: IT LEARNS TO FAKE ITS DIVE.
//  - after two perfect blocks against it, its next dive pulls up short, waits for you to block at nothing, and then bites;
//  - THE TAIL NEVER LIES: lit, it's coming; dark, it's going to stop. The same every time.
//
//   lmtDive   Dive       Up, the light runs down it into the tail, and straight down at you (1.4).
//   lmtPull   Pull Up    The very same, but the tail goes dark. It stops in front of you (1.4, nothing lands), and bites (2.0). A block meant for
//                        the dive is spent.
//   lmtClip   Wing Clip  Low past you with a wing out (1.0), round behind you, and back through (1.95).
//   lmtCircle Circle     Round over all of you, and down on each with its tail as it goes by (1.2, 1.8, 2.4).
//   lmtOut    Lamp Out   It curls over you like a scorpion with the light out, and brings the lamp down on you. It breaks open (1.75). Burn.

Object.assign(MOVES, {
  lmtDive: {
    name: 'Dive', who: 'lamptail', reach: 34, delay: 1,
    lead: [[0.4, 'dvRise', 0.38, 'out'], [0.98, 'dvHang', 0.5], [1.12, 'dvTip', 0.14, 'in']],
    blows: [{ at: 1.4, input: 'guard', wt: 8, str: 1.15, big: true, keys: [[0, 'dvHit', 0.28, 'in'], [0.16, 'dvThru', 0.16, 'out']] }],
    tail: [[0.46, 'dvClimb', 0.28], [1.1, 'lmHome', 0.6, 'lin'], [1.44, 'idle', 0.34, 'out']], end: 1.45,
  },
  lmtPull: {
    name: 'Pull Up', who: 'lamptail', reach: 34, delay: 1,
    lead: [[0.4, 'dvRiseD', 0.38, 'out'], [0.98, 'dvHangD', 0.5], [1.12, 'dvTipD', 0.14, 'in'], [1.38, 'puStop', 0.26, 'out'], [1.64, 'puHang', 0.24]],
    blows: [{ at: 2.0, input: 'guard', wt: 6, str: 0.85, bait: 0.86, keys: [[-0.16, 'puCoil', 0.18], [0, 'puBite', 0.14, 'in'], [0.16, 'puBiteF', 0.16, 'out']] }],
    tail: [[0.46, 'dvClimb', 0.28], [1.1, 'lmHome', 0.6, 'lin'], [1.44, 'idle', 0.34, 'out']], end: 1.45,
  },
  lmtClip: {
    name: 'Wing Clip', who: 'lamptail', reach: 14, delay: 1,
    lead: [[0.28, 'clSet', 0.28], [0.6, 'clLow', 0.3]],
    blows: [
      { at: 1.0, input: 'guard', wt: 5, str: 0.6, keys: [[0, 'clCut', 0.36, 'in'], [0.18, 'clPast', 0.18, 'lin']] },
      { at: 1.95, input: 'guard', wt: 6, str: 0.75, keys: [[-0.55, 'clTurn', 0.2, 'out'], [-0.3, 'clTurnB', 0.22], [0, 'clBack', 0.28, 'in'], [0.16, 'clBackF', 0.16, 'lin']] }],
    tail: [[0.6, 'lmHome', 0.4, 'lin'], [1.0, 'idle', 0.38, 'out']], end: 1.02,
  },
  lmtCircle: {
    name: 'Circle', who: 'lamptail', reach: 22, spread: 'row', mix: true, wild: true, walks: true, delay: 1.2,
    lead: [[0.32, 'crUp', 0.32, 'out'], [0.86, 'crOver', 0.5]],
    blows: [
      { at: 1.2, input: 'guard', wt: 6, str: 0.75, keys: [[0, 'crDip', 0.28, 'in'], [0.14, 'crThru', 0.14, 'out']] },
      { at: 1.8, input: 'guard', wt: 6, str: 0.75, keys: [[-0.26, 'crOver', 0.2], [0, 'crDip', 0.24, 'in'], [0.14, 'crThru', 0.14, 'out']] },
      { at: 2.4, input: 'guard', wt: 6, str: 0.75, keys: [[-0.26, 'crOver', 0.2], [0, 'crDip', 0.24, 'in'], [0.14, 'crThru', 0.14, 'out']] }],
    tail: [[0.4, 'dvClimb', 0.26], [1.04, 'lmHome', 0.6, 'lin'], [1.36, 'idle', 0.32, 'out']], end: 1.38,
  },
  lmtOut: {
    name: 'Lamp Out', who: 'lamptail', reach: 40, delay: 1.2,
    lead: [[0.3, 'clSet', 0.28], [0.74, 'loCome', 0.44, 'lin'], [1.12, 'loCurl', 0.34], [1.48, 'loCurlB', 0.34]],
    blows: [{ at: 1.75, input: 'guard', wt: 9, str: 0.3, mag: 1.0, el: 'fire', big: true, inflict: { id: 'burn', n: 2 }, keys: [[0, 'loWhip', 0.24, 'in'], [0.14, 'loWhipF', 0.14, 'out']] }],
    tail: [[0.5, 'loRest', 0.32], [0.74, 'dvClimb', 0.24], [1.36, 'lmHome', 0.6, 'lin'], [1.7, 'idle', 0.34, 'out']], end: 1.72,
  },
});

const LMT_WARY = 2, lmtIs = u => !!u && !!KITS[u.kind] && !!KITS[u.kind].fakes;
KITS.lamptail = { name: 'The Lamp-tail', art: 'lamptail', hp: 1250, stats: { str: 54, mag: 120, def: 12, res: 20, spd: 32 }, stagger: 36, weak: ['frost'], resist: ['storm'],
  fakes: true, aloft: 0.75, moves: ['lmtDive', 'lmtPull', 'lmtClip', 'lmtCircle', 'lmtOut'],
  ai: (F, u) => {
    const m = u.mem; if (u.wary >= LMT_WARY && m.last !== 'lmtDive') return (m.last = 'lmtPull');
    const dive = m.last !== 'lmtDive' && m.last !== 'lmtPull'; if (dive && (m.last == null || F.rng() < 0.6)) return (m.last = 'lmtDive');
    const L = ['lmtClip', 'lmtOut'].concat(F.living('hero').length > 1 ? ['lmtCircle'] : []).filter(k => k !== m.last); return (m.last = L[Math.floor(F.rng() * L.length)]);
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.lamptail = { name: 'The Lamp-tail', field: 'laststair', heroes: H(), enemies: [{ kind: 'lamptail', x: 456, y: FIGHT_Y }] };
  FIGHTS.lmtTwo = { name: 'Two Lamp-tails', field: 'laststair', heroes: H(), enemies: [{ kind: 'lamptail', x: 440, y: FIGHT_Y + 14 }, { kind: 'lamptail', x: 530, y: FIGHT_Y - 14 }] };
  if (typeof withParty === 'function') for (const k of ['lamptail', 'lmtTwo']) FIGHTS[k + 'Act'] = withParty(FIGHTS[k], two, []);
}
{
  const fs0 = fightStart;
  fightStart = function (F, actor, moveId, target) {
    const r = fs0(F, actor, moveId, target), a = F.act; if (!a || a.actor !== actor || moveId !== 'lmtPull') return r;
    actor.wary = 0; for (const b of a.blows) if (b.def.bait) { b.open = b.L - b.def.bait; a.lmtBait = { L: b.L - 0.6 }; } return r;          // (open that early: a block meant for the dive is this blow's, and too soon)
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const seen = b.lmtSeen, r = fr0(F, a, b); b.lmtSeen = !!b.grade; if (seen || !b.grade || !lmtIs(a.actor)) return r;
    if (b.grade === 'clean') { a.actor.wary = Math.min(LMT_WARY, (a.actor.wary || 0) + 1); if (a.actor.wary === LMT_WARY) fightEmit(F, 'lmtWary', { unit: a.actor }); } return r;
  };
}
if (typeof GLOSSARY !== 'undefined') {
  const g = { id: 'lmtWary', name: 'Wary', icon: 'lmtWary', short: 'Its next dive stops short, then bites. Tail lit: real dive. Tail dark: wait.', full: 'After two CLEAN blocks, the Lamp-tail\'s next dive is a fake. It stops in front of the fighter, waits for the block, and then bites. Its tail shows the difference. If the light is on, the dive is real. If it is dark, wait for the bite.' };
  GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g;
}
function lmtStatuses(F, u, add) { if (u.wary >= LMT_WARY && !u.down && lmtIs(u)) add('lmtWary'); }
