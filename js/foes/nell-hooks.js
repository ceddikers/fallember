'use strict';
// NELL in the rest of the game (area 5 act 3, docs/plan/82): the line under each move's name, the shape that's left where a hit lands and what it sounds like, her colors, Tess's note, what she
// drops. Loads after everything of hers: js/foes/nell*.js
if (typeof FOE_WORD !== 'undefined') { FOE_WORD.nell = 'She'; FOE_PROPER.add('nell'); }
if (typeof sfkHook === 'function') { const push = (R, o) => ['nllPush', Object.assign({ R, a: Math.PI }, o || {})], up = (R, o) => ['nllRise', Object.assign({ R, y: 'floor' }, o || {})], crown = (R, o) => ['nllCrown', Object.assign({ R, y: 'floor' }, o || {})];
  sfkHook('nell', {
    tones: NLL_S, drops: ['lensChip', 'clockSpring', 'weatherGlass', 'lampBrass'],
    note: "If she makes you heavy, your turns come later, but you hit harder. Light is the other way round. Block clean and you stay as you are. If you've got a big hit coming, being heavy isn't so bad.",
    tells: { nllSorry: '{N} walks up and gives {T} a push. It makes you heavy', nllThere: 'A piece of the stairs. She swings it at the first one, then throws it', nllUp: 'She taps {T} under the chin, and up {T} goes. Then she comes up too', nllRoof: '{N} is on the ceiling, over {T}. She drops when she stops walking',
      nllStamp: 'One stamp, and you are all in the air. She stamps again as each of you lands', nllSkip: 'The weight is the thing to watch. It hits as it comes over the top', nllIn: '{N} is going for the lamp', nllLean: 'The whole room is tipping her way. You slide right to her, and she pushes', nllFeath: 'She is light, hopping from head to head. On the last one she is heavy',
      nllBell: 'The bell goes over {T}. Then she knocks on it', nllBoth: 'Light in one hand, heavy in the other. {T} is in the middle when she claps', nllMind: 'She is throwing a boat. It hits everyone', nllHoldU: 'Three things fall out of it. She takes it round twice, throws it up, and it comes down. Then she does. The last four hits are on everyone' },
    shapes: { nllSorry: push(76), nllThere: [push(48), crown(46)], nllUp: [up(30), push(58, { a: Math.PI / 2 })], nllRoof: crown(66), nllStamp: (V, o) => o.put('nllCrown', { R: o.last ? 52 : 34, y: 'floor' }), nllSkip: (V, o) => o.put('nllCrown', { R: o.last ? 54 : 36, y: 'floor' }),
      nllLean: (V, o) => o.put('nllPush', { R: o.last ? 66 : 44, a: Math.PI }), nllFeath: (V, o) => (o.last ? o.put('nllCrown', { R: 62, y: 'floor' }) : o.put('nllPush', { R: 30, a: Math.PI / 2 })), nllBell: [crown(44), push(72)], nllBoth: push(92, { a: -Math.PI / 2 }), nllMind: crown(44),
      nllHoldU: (V, o) => (o.b.def.nllUB ? o.put('nllCrown', { R: 60, y: 'floor' }) : o.b.def.nllUN ? o.put('nllCrown', { R: 44, y: 'floor' }) : o.b.def.nllUA ? o.put('nllPush', { R: 56, a: Math.PI * 0.86 }) : o.put('nllCrown', { R: 38, y: 'floor' })) },
    snd: { nllSorry: 'fhClub', nllThere: ['fhStone', 'fhStone'], nllUp: ['fhKick', 'fhClub'], nllRoof: 'fhStone', nllStamp: 'fhStone', nllSkip: 'fhIron', nllLean: 'fhClub', nllFeath: ['fhKick', 'fhKick', 'fhKick', 'fhStone'], nllBell: ['fhIron', 'fhIron'], nllBoth: 'fhClub', nllMind: 'fhWood', nllHoldU: ['fhIron', 'fhIron', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone'] },
    hits: { nllThere: 2, nllUp: 2, nllStamp: 3, nllSkip: 4, nllLean: 3, nllFeath: 4, nllBell: 2, nllHoldU: 7 }, rhythm: { nllSorry: 3, nllThere: 3, nllUp: 3, nllRoof: 3, nllStamp: 3, nllSkip: 3, nllLean: 3, nllFeath: 3, nllBell: 3, nllBoth: 3, nllMind: 3, nllHoldU: 3 },
  });
}
