'use strict';
// THE WHITE STAG IN WINTER in the rest of the game (docs/plan/87-arena-stone-fire-sky.md 1.2): the line under each move's name, the shape that's left where a hit lands and what it sounds like, Tess's note. Loads after everything else of its: js/foes/ar-stag*.js
if (typeof FOE_WORD !== 'undefined') FOE_WORD.arStag = 'It';
if (typeof sfkHook === 'function') sfkHook('arStag', {
  tones: WSA_MINT, drops: [], note: "Count what's lit before it moves. Five lit, five hits. I've seen it get people on the last one.",
  tells: { sg3First: '{N} steps right over you', sg3Half: '{N} goes in among the trees', sg3Curtain: '{N} drops a light on you for each lit point', sg3Hoof: '{N} walks over you, one hoof for each light', sg3Toss: '{N} picks {T} up in its antlers', sg3Back: '{N} turns its back on {T}', sg3Trees: 'A light jumps at you out of each gap', sg3Herd: '{N} pulls the lights down out of the sky' },
  shapes: { sg3Curtain: ['wsaFold', { R: 34 }], sg3Hoof: ['wsaPrintK', { R: 44 }], sg3Toss: (V, o) => (o.last ? o.put('wsaSplash', { R: 58, life: 0.6 }) : o.put('wsaBranch', { R: 50, way: o.i % 2 ? -1 : 1 })), sg3Back: ['wsaTwo', { R: 62, way: -1 }], sg3Trees: ['wsaRays', { R: 42 }], sg3Herd: (V, o) => (o.b.def.sgZ ? (o.i > 5 ? null : o.put('wsaCrownK', { R: 84, life: 0.8 })) : o.put('wsaRack', { R: 46 })) },
  snd: { sg3Curtain: 'fhBlade', sg3Hoof: 'fhClub', sg3Toss: ['fhWood', 'fhWood', 'fhWood', 'fhWood'], sg3Back: 'fhKick', sg3Trees: 'fhWater', sg3Herd: ['fhWater', 'fhWater', 'fhWater', 'fhWater', 'fhWater', 'fhWood'] },
  hits: { sg3Curtain: 3, sg3Hoof: 3, sg3Toss: 3, sg3Back: 1, sg3Trees: 3, sg3Herd: 6 }, rhythm: { sg3Curtain: 3, sg3Hoof: 3, sg3Toss: 3, sg3Back: 3, sg3Trees: 3 },
});
