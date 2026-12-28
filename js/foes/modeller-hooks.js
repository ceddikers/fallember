'use strict';
// THE MODEL MAKER in the rest of the game (an optional boss of area 5 act 2, plan 77): the line under each move's name, the shape that's left where a hit lands and what it sounds like, her colours,
// Tess's note, what she drops. Loads after js/foes/modeller*.js
if (typeof FOE_WORD !== 'undefined') FOE_WORD.modeller = 'She';
if (typeof sfkHook === 'function') sfkHook('modeller', {
  tones: MDL_GL, drops: ['lanternPaper', 'tinMedal', 'hullOak'],
  note: "She doesn't hate us. She's worried about us, which is worse. If the tweezers aren't blocked clean she'll put you in a bottle, and all you can do in there is hit the cork.",
  tells: { mdlTweeze: '{N} reaches for {T} with tweezers', mdlSand: '{N} sands the edges off {T}', mdlGlue: '{N} waits for the glue to go tacky', mdlMasts: '{N} pulls the ships up from the floor', mdlWater: '{N} paints one line through everyone', mdlFleet: "{N}'s tiny warships open fire",
    mdlLook: '{N} takes a closer look at {T}', mdlShake: "{N} shakes the bottle holding {T}", mdlBottle: '{N} is putting everybody somewhere safe', mdlPinch: 'The tweezers are coming down on {T}', mdlBlock: '{N} gets out the coarse sandpaper', mdlDab: '{N} has a brush as big as a tree', mdlNice: '{N} changes the weather indoors', mdlIce: '{N} is holding an iceberg over {T}', mdlShip: '{N} pulls the last thread over everyone' },
  shapes: { mdlTweeze: ['mdlNip', { R: 40 }], mdlSand: [['mdlGrit', { R: 36 }], ['mdlGrit', { R: 36, back: true }], ['mdlGrit', { R: 38 }], ['mdlGrit', { R: 50, back: true }]], mdlGlue: ['mdlGoo', { R: 48 }], mdlMasts: [['mdlSpar', { R: 38 }], ['mdlSpar', { R: 38 }], ['mdlSpar', { R: 50 }], ['mdlSpar', { R: 52 }]], mdlWater: ['mdlDip', { R: 42 }], mdlFleet: ['mdlBow', { R: 20 }], mdlLook: ['mdlSun', { R: 40 }], mdlShake: [['mdlBash', { R: 40 }], ['mdlBash', { R: 58 }]],
    mdlPinch: ['mdlNip', { R: 62 }], mdlBlock: (V, o) => o.put('mdlScour', { R: o.i === 3 ? 62 : 46, way: o.b.def.mdlD }), mdlDab: (V, o) => o.put('mdlDab', { R: o.i === 2 ? 56 : 42, T: [['#4c0c18', '#981c28', '#dc4038', '#ff8c6c', '#ffe0d0'], ['#5c5044', '#a89880', '#e8dcc0', '#ffffff', '#ffffff'], ['#083838', '#147068', '#34b49c', '#a4f0d4', '#ffffff']][o.i % 3] }), mdlIce: ['mdlBerg', { R: 56 }],
    mdlShip: (V, o) => (o.b.def.mdlPop ? null : o.put('mdlSpar', { R: o.b.def.big ? 60 : 34 })) },
  snd: { mdlTweeze: 'fhBlade', mdlSand: 'fhTalon', mdlGlue: 'fhWood', mdlMasts: 'fhWood', mdlWater: 'fhBlade', mdlFleet: 'fhWood', mdlLook: 'fhBurn', mdlShake: 'fhClub', mdlPinch: 'fhClub', mdlBlock: 'fhTalon', mdlDab: 'fhWater', mdlIce: 'fhClub', mdlShip: 'fhWood' },
  hits: { mdlSand: 4, mdlMasts: 3, mdlFleet: 6, mdlShake: 2, mdlBlock: 4, mdlDab: 3, mdlShip: 9 }, rhythm: { mdlTweeze: 3, mdlSand: 3, mdlGlue: 3, mdlMasts: 3, mdlWater: 3, mdlFleet: 3, mdlLook: 3, mdlShake: 3, mdlPinch: 3, mdlBlock: 3, mdlDab: 3, mdlIce: 3, mdlShip: 3 },
});
