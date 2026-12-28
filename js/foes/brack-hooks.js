'use strict';
// BRACK in the rest of the game (area 5 act 2, docs/plan/82): the line under each move's name, the shape that's left where a hit lands and what it sounds like, his colors, Tess's note, what he
// drops. Loads after everything of his: js/foes/brack*.js
if (typeof FOE_WORD !== 'undefined') { FOE_WORD.brack = 'He'; FOE_PROPER.add('brack'); }
if (typeof sfkHook === 'function') { const cut = (R, a0, a1, o) => ['brcArc', Object.assign({ R, a0, a1 }, o || {})], star = (R, o) => ['brcStar', Object.assign({ R }, o || {})], up = (R, o) => ['brcCrown', Object.assign({ R, y: 'floor' }, o || {})];
  sfkHook('brack', {
    tones: BRC_T, drops: ['patchedSail', 'lanternPaper', 'tinMedal', 'hullOak'],
    note: "Block one of the heavy ones clean and it breaks, and he's got nothing till his next turn. That's when we all go. And knock the salt off yourself as soon as you can. It slows you down.",
    tells: { brcDraw: '{N} pulls a sword out of the water', brcShore: 'Spikes run along the floor at you', brcBrittle: "{N}'s sword keeps growing", brcWalk: '{N} walks on the water',
      brcHand: '{N} throws a handful of water up', brcThru: '{N} runs through the wall at {T}', brcTide: '{N} is letting go of the sword', brcPillar: 'Pillars come up from under you', brcBoth: '{N} spins along the row',
      brcLeft: '{N} leaves a salt double behind', brcKnees: '{N} slides at {T}', brcWhite: "{N} vanishes from sight", brcSea: '{N} rides the dead sea over everyone' },
    shapes: { brcDraw: cut(48, 1.7, -1.3), brcShore: (V, o) => o.put('brcCrown', { R: o.last ? 46 : 36, y: 'floor' }), brcBrittle: [cut(38, 2.4, 0.2), cut(44, -1.7, 1.0), star(66, { a: Math.PI })], brcWalk: [cut(52, -2.2, 0.7, { back: true }), cut(44, 2.3, 0.1, { back: true })], brcHand: (V, o) => o.put('brcStar', { R: o.last ? 52 : 36, a: Math.PI / 2 }), brcThru: star(74, { a: Math.PI }),
      brcPillar: (V, o) => o.put('brcCrown', { R: o.last ? 54 : 44, y: 'floor' }), brcBoth: (V, o) => (o.last ? o.put('brcArc', { R: 60, a0: -2, a1: 0.9 }) : o.put('brcArc', { R: 38, a0: o.i & 1 ? -1.6 : 1.7, a1: o.i & 1 ? 0.8 : -0.7 })), brcLeft: [star(46, { a: Math.PI }), cut(56, 2, -0.6, { back: true })], brcKnees: cut(78, -1.9, 0.7, { n: 9 }), brcWhite: [cut(44, 2, -0.4), cut(50, -2, 0.8), cut(56, 1.7, -1.2, { back: true })],
      brcSea: (V, o) => (o.b.def.brcUC ? o.put('brcStar', { R: 60, a: Math.PI }) : o.b.def.brcUB ? o.put('brcStar', { R: 46, a: Math.PI }) : o.b.def.brcSk ? o.put('brcArc', { R: 62, a: o.b.def.back ? 0 : Math.PI }) : o.b.def.brcUA ? o.put('brcStar', { R: 44, a: Math.PI / 2 }) : o.put('brcStar', { R: 48, a: Math.PI / 2 })) },
    snd: { brcDraw: 'fhBlade', brcShore: 'fhStone', brcBrittle: 'fhBlade', brcWalk: 'fhBlade', brcHand: 'fhStone', brcThru: 'fhBlade', brcPillar: 'fhStone', brcBoth: 'fhBlade', brcLeft: ['fhStone', 'fhBlade'], brcKnees: 'fhBlade', brcWhite: 'fhBlade', brcSea: ['fhBlade', 'fhBlade', 'fhClub', 'fhClub', 'fhClub', 'fhClub', 'fhClub', 'fhBlade', 'fhBlade', 'fhBlade', 'fhBlade', 'fhBlade', 'fhBlade'] },
    hits: { brcShore: 3, brcBrittle: 3, brcWalk: 2, brcHand: 4, brcPillar: 3, brcBoth: 5, brcLeft: 2, brcWhite: 3, brcSea: 7 }, rhythm: { brcDraw: 3, brcShore: 3, brcBrittle: 3, brcWalk: 3, brcHand: 3, brcThru: 3, brcPillar: 3, brcBoth: 3, brcLeft: 3, brcKnees: 3, brcWhite: 3, brcSea: 3 },
  });
}
// Dead Sea: he stands on top of the wave, where his health bar is, so it waits until he's down
if (typeof ART !== 'undefined' && ART.brack && typeof BRC_ST !== 'undefined') { const nt = ART.brack.noTag; ART.brack.noTag = function (v, t) { const a = View.F && View.F.act; if (a && a.actor === v.u && a.id === 'brcSea' && !a.done && a.sf && a.sf.kd) { const s = t - a.t0; if (s > BRC_ST.walk && s < a.sf.kd.TC + 1.4) return true; } return nt ? nt.call(this, v, t) : false; }; }
