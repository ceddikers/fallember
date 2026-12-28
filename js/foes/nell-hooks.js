'use strict';
// NELL in the rest of the game (area 5 act 3, docs/plan/82): the line under each move's name, the shape that's left where a hit lands and what it sounds like, her colors, Tess's note, what she
// drops. Loads after everything of hers: js/foes/nell*.js
if (typeof FOE_WORD !== 'undefined') { FOE_WORD.nell = 'She'; FOE_PROPER.add('nell'); }
if (typeof sfkHook === 'function') { const push = (R, o) => ['nllPush', Object.assign({ R, a: Math.PI }, o || {})], up = (R, o) => ['nllRise', Object.assign({ R, y: 'floor' }, o || {})], crown = (R, o) => ['nllCrown', Object.assign({ R, y: 'floor' }, o || {})];
  sfkHook('nell', {
    tones: NLL_S, drops: ['lensChip', 'clockSpring', 'weatherGlass', 'lampBrass'],
    note: "If she makes you heavy, your turns come later, but you hit harder. Light is the other way round. Block clean and you stay as you are. If you've got a big hit coming, being heavy isn't so bad.",
    tells: { nllSorry: '{N} gives {T} a push', nllThere: '{N} swings a piece of the stairs', nllUp: '{N} taps {T} under the chin', nllRoof: '{N} is on the ceiling, over {T}',
      nllStamp: '{N} stamps, and all of you go up', nllSkip: '{N} skips with the weight', nllIn: '{N} is going for the lamp', nllLean: '{N} tips the whole room', nllFeath: '{N} hops from head to head',
      nllBell: '{N} drops the bell over {T}', nllBoth: '{N} claps {T} between her hands', nllMind: '{N} throws a boat at everyone', nllHoldU: '{N} drops the lighthouse on everyone' },
    shapes: { nllSorry: push(76), nllThere: [push(48), crown(46)], nllUp: [up(30), push(58, { a: Math.PI / 2 })], nllRoof: crown(66), nllStamp: (V, o) => o.put('nllCrown', { R: o.last ? 52 : 34, y: 'floor' }), nllSkip: (V, o) => o.put('nllCrown', { R: o.last ? 54 : 36, y: 'floor' }),
      nllLean: (V, o) => o.put('nllPush', { R: o.last ? 66 : 44, a: Math.PI }), nllFeath: (V, o) => (o.last ? o.put('nllCrown', { R: 62, y: 'floor' }) : o.put('nllPush', { R: 30, a: Math.PI / 2 })), nllBell: [crown(44), push(72)], nllBoth: push(92, { a: -Math.PI / 2 }), nllMind: crown(44),
      nllHoldU: (V, o) => (o.b.def.nllUB ? o.put('nllCrown', { R: 60, y: 'floor' }) : o.b.def.nllUN ? o.put('nllCrown', { R: 44, y: 'floor' }) : o.b.def.nllUA ? o.put('nllPush', { R: 56, a: Math.PI * 0.86 }) : o.put('nllCrown', { R: 38, y: 'floor' })) },
    snd: { nllSorry: 'fhClub', nllThere: ['fhStone', 'fhStone'], nllUp: ['fhKick', 'fhClub'], nllRoof: 'fhStone', nllStamp: 'fhStone', nllSkip: 'fhIron', nllLean: 'fhClub', nllFeath: ['fhKick', 'fhKick', 'fhKick', 'fhStone'], nllBell: ['fhIron', 'fhIron'], nllBoth: 'fhClub', nllMind: 'fhWood', nllHoldU: ['fhIron', 'fhIron', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone', 'fhStone'] },
    hits: { nllThere: 2, nllUp: 2, nllStamp: 3, nllSkip: 4, nllLean: 3, nllFeath: 4, nllBell: 2, nllHoldU: 7 }, rhythm: { nllSorry: 3, nllThere: 3, nllUp: 3, nllRoof: 3, nllStamp: 3, nllSkip: 3, nllLean: 3, nllFeath: 3, nllBell: 3, nllBoth: 3, nllMind: 3, nllHoldU: 3 },
  });
}
