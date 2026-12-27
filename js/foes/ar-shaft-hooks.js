'use strict';
// THE THING IN THE SHAFT in the rest of the game (docs/plan/87-arena-stone-fire-sky.md 1.3): the line under each move's name, the shape that's left where a hit lands and what it sounds like, Tess's note. Loads after everything else of its: js/foes/ar-shaft*.js
if (typeof FOE_WORD !== 'undefined') FOE_WORD.arShaft = 'It';
if (typeof sfkHook === 'function') sfkHook('arShaft', {
  tones: SH_VIO, drops: [], note: 'Forget the claws. Watch the lamps, and block when one gets level with your head.',
  tells: { shHand: 'An arm comes down with every lamp', shDrip: 'Its ribs open right over your heads', shUnder: 'Its hands come up between the bars', shRibs: 'Its ribs open round {T}', shPast: 'It drops past you and grabs the lift', shAll: 'Every hand reaches for you in turn', shTear: 'It takes hold of the cable', shUlt: "You're nearly at the bottom", shEach: 'It swings a lamp at each of two fighters', shRun: 'It runs at {T} with both lamps' },
  shapes: { shHand: (V, o) => o.put('shClaws', { R: 54, dir: o.i === 2 ? -1 : 1 }), shDrip: ['shCrown', { R: 46 }], shUnder: ['shCage', { R: 50 }], shRibs: ['shBite', { R: 50 }], shPast: (V, o) => (o.i ? null : o.put('shKick', { R: 76, life: 0.7, a: 0 })), shAll: ['shBurn', { R: 48 }], shEach: ['shBurn', { R: 56 }], shRun: ['shBurn', { R: 56 }],
    shUlt: (V, o) => (o.b.def.shZ ? (o.b.tgt && o.a && o.a.blows.find(b => b.def.shZ) !== o.b ? null : o.put('shKick', { R: 104, life: 0.9 })) : o.put('shBurn', { R: o.b.def.shU > 3 ? 58 : 48, dir: o.b.def.shU === 4 ? -1 : 1 })) },
  snd: { shHand: 'fhBlade', shDrip: 'fhWater', shUnder: 'fhBlade', shRibs: 'fhIron', shPast: 'fhIron', shAll: 'fhBlade', shEach: 'fhBlade', shRun: 'fhBlade', shUlt: ['fhBlade', 'fhBlade', 'fhBlade', 'fhBlade', 'fhBlade', 'fhBlade', 'fhBlade', 'fhIron'] },
  hits: { shHand: 3, shDrip: 3, shUnder: 3, shRibs: 2, shPast: 1, shAll: 6, shEach: 2, shRun: 2, shUlt: 8 }, rhythm: { shHand: 3, shDrip: 3, shUnder: 3, shRibs: 3, shPast: 2, shAll: 3, shEach: 2, shRun: 3 },
});
