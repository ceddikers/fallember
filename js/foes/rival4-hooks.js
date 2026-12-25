'use strict';
// THE RIVAL'S FOURTH DUEL IN THE REST OF THE GAME (area 5 act 2, plan 77): the line under each move, the shape a hit leaves, what it sounds like, what he drops
if (typeof sfkHook === 'function') {
if (typeof FOE_WORD !== 'undefined') FOE_WORD.rival4 = 'He';
const r4Cut = (a, R = 46) => ['enCut', { R, a, T: R4_ST }];
sfkHook('rival4', {
  tones: R4_ST, drops: ['patchedSail', 'lanternPaper', 'tinMedal'], note: "He's faster than you. Don't chase him, just block. He always waits for you in the end.",
  tells: { r4Gap: '{N} jumps the gap, and so do you. He cuts when you are both at the top', r4Wash: '{N} cuts down the washing and hides behind it. Watch his shadow', r4Sail: '{N} slides down the sail with you and cuts four times', r4Cross: '{N} cuts through you, comes back through you, and turns round', r4Foot: '{N} cuts high and then kicks your left foot. If it gets you, you trip', r4Pie: '{N} throws a pie', r4Hilt: '{N} hits you with the hilt, then his elbow, and cuts you on the way out', r4Bind: '{N} locks swords with you and pushes, then hits you with his shoulder', r4Elb: '{N} steps in close and uses his elbow', r4Sit: '{N} stops and waits for you', r4One: 'One press. Get it CLEAN and you win' },
  shapes: { r4Gap: r4Cut(1.1, 54), r4Wash: [r4Cut(0.7), r4Cut(-0.6), r4Cut(1.2, 54)], r4Sail: [r4Cut(0.7, 42), r4Cut(-0.3, 42), r4Cut(-0.9, 44), r4Cut(1.2, 54)], r4Cross: [r4Cut(0.6), r4Cut(-0.7), r4Cut(0.06, 56)], r4Foot: (V, o) => (o.b.def.r4F ? o.put('enKnock', { R: 34, y: 14 }) : o.put(...r4Cut(0.8))), r4Pie: ['r4Splat', { R: 30, dy: -9, life: 0.8 }], r4Hilt: (V, o) => (o.b.def.r4H === 2 ? o.put(...r4Cut(0.06, 56)) : o.put('enKnock', { R: o.b.def.r4H ? 38 : 32, y: 0 })), r4Bind: (V, o) => (o.b.def.r4B ? o.put('enKnock', { R: 44, y: 4 }) : o.put(...r4Cut(0.9, 44))), r4Elb: ['enKnock', { R: 42, y: -4 }], r4One: ['enCut', { R: 66, a: -0.1, T: R4_ST }] },
  snd: { r4Gap: 'fhBlade', r4Wash: 'fhBlade', r4Sail: 'fhBlade', r4Cross: 'fhBlade', r4Foot: ['fhBlade', 'fhClub'], r4Pie: 'fhWater', r4Hilt: ['fhClub', 'fhClub', 'fhBlade'], r4Bind: ['fhBlade', 'fhClub'], r4Elb: 'fhClub', r4One: 'fhBlade' }, hits: { r4Wash: 3, r4Sail: 4, r4Cross: 3, r4Foot: 2, r4Hilt: 3, r4Bind: 2 }, rhythm: { r4Gap: 3, r4Wash: 4, r4Sail: 4, r4Cross: 3, r4Foot: 3, r4Pie: 3, r4Hilt: 4, r4Bind: 4, r4Elb: 3, r4One: 3 },
});
}
