'use strict';
// THE ELITES OF THE RAFT IN THE REST OF THE GAME (area 5 act 2, plan 77): the line under each move's name, the shape that's left where a hit lands and what it sounds
// like, their colors, Tess's notes, what they drop. Loads after all of them: js/foes/{firechief,shipwright,kitefighter}*.js
if (typeof sfkHook === 'function') {
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { firechief: 'She', shipwright: 'She', kitefighter: 'He' });
// ---------------------------------------------------------------- the Fire Chief
sfkHook('firechief', {
  elite: true, tones: ['#30040c', '#6c0c14', '#b01c1c', '#f0502c', '#ffd8a0'], drops: ['patchedSail', 'lanternPaper', 'tinMedal'],
  note: "She can't leave a fire alone. If one of us is burning, that's who she goes for. So make it her problem. Set her on fire and she'll spend her whole turn on it.",
  tells: { frcLadder: '{N} opens the ladder at {T}', frcPole: '{N} slides down onto {T}', frcAxe: '{N} takes an axe to {T}', frcJet: '{N} turns the hose on {T}', frcChain: 'The neighbors pass a bucket along', frcDouse: '{N} has a fire to put out', frcFin: '{N} rides the ladder round all of you' },
  shapes: { frcLadder: (V, o) => o.put('frcHook', { R: 46, dir: o.b.def.frcL ? -1 : 1, a: o.b.def.frcL ? 0 : Math.PI, life: 0.7 }), frcPole: ['frcSoles', { R: 46, a: 1.75, life: 0.75 }], frcAxe: (V, o) => (o.b.def.frcA === 2 ? o.put('frcDoor', { R: 44, life: 0.85 }) : o.put('frcHinge', { R: 36, a: o.b.def.frcA ? 0.95 : -0.12, life: 0.65 })), frcJet: (V, o) => (o.b.def.frcJ === 1 ? o.put('frcGush', { R: 46, life: 0.75 }) : o.put('frcSlap', { R: 36, life: 0.7 })), frcChain: ['frcSlap', { R: 42, life: 0.8 }],
    frcFin: (V, o) => { const d = o.b.def; if (d.frcF) return null; return d.frcR % 2 ? o.put('frcSoles', { R: 38, a: 2.7 - 0.3 * d.frcR, life: 0.6 }) : o.put('frcHinge', { R: 36, a: [0.8, 0, -0.5, 0, 1.2][d.frcR], life: 0.6 }); } },
  snd: { frcLadder: 'fhWood', frcPole: 'fhClub', frcAxe: 'fhBlade', frcJet: 'fhWater', frcChain: 'fhWater', frcFin: 'fhBlade' }, hits: { frcLadder: 2, frcAxe: 3, frcJet: '1-2', frcFin: 6 }, rhythm: { frcLadder: 3, frcPole: 3, frcAxe: 3, frcJet: 3, frcChain: 3, frcFin: 3 },
});
// ---------------------------------------------------------------- the Shipwright, and what she's making
sfkHook('shipwright', {
  elite: true, tones: ['#1c3c24', '#5c301a', '#b47c40', '#e4b46c', '#fff0c4'], drops: ['patchedSail', 'lanternPaper', 'tinMedal'],
  note: "Don't let her finish it, whatever it is. One hit takes a piece off, and she only puts on one a turn. If it's the wall, get that down first. She takes half from anything while it's up.",
  tells: { spwHammer: '{N} jumps at {T} with the mallet', spwNail: '{N} nails {T} to the deck', spwPlane: '{N} pushes a plane through all of you', spwMeasure: '{N} measures {T} twice', spwOffcuts: '{N} bats scraps of wood at you', spwFin: '{N} launches her ship at all of you',
    spwSaw: 'The Swing-saw rolls up to you', spwCata: 'The Catapult throws hats at you', spwHorse: 'The Rocking Horse runs at {T}' },
  shapes: { spwHammer: ['spwBoard', { R: 50, life: 0.8 }], spwNail: (V, o) => o.put('spwNailD', o.b.def.spwNl === 4 ? { R: 44, n: 5, life: 0.7 } : { R: 22, n: 1, life: 0.45 }), spwPlane: (V, o) => o.put('spwCurl', { R: 42, dir: o.b.def.spwP % 2 ? 1 : -1, life: 0.75 }), spwMeasure: ['spwCross', { R: 44, life: 0.75 }], spwOffcuts: (V, o) => o.put('spwBlock', { R: 36, a: [0.3, 0.75, 0.05][o.b.def.spwO || 0], life: 0.65 }),
    spwSaw: ['spwKerf', { R: 44, life: 0.7 }], spwCata: (V, o) => { const i = o.b.def.spwC; return i < 2 ? o.put('spwHatS', { R: 34, i, a: i ? 0.3 : -0.3, life: 0.65 }) : o.put('spwSnapP', { R: 46, T: ['#38080c', '#8c1c1c', '#d8402c', '#ff8c60', '#ffe0b4'], legs: true, a: 0.1, life: 0.8 }); }, spwHorse: ['spwShoe', { R: 44, life: 0.75 }], spwFin: (V, o) => { const d = o.b.def; return d.spwF ? null : o.put('spwSnapP', { R: 42, w: 4, a: [0.5, -0.5, 0.15, -0.9][d.spwL], life: 0.65 }); } },
  snd: { spwHammer: 'fhWood', spwNail: 'fhWood', spwPlane: 'fhWood', spwMeasure: 'fhWood', spwOffcuts: 'fhWood', spwSaw: 'fhBlade', spwCata: 'fhClub', spwHorse: 'fhWood', spwFin: 'fhWood' }, hits: { spwNail: 5, spwOffcuts: 3, spwSaw: 2, spwCata: 3, spwFin: 5 }, rhythm: { spwHammer: 3, spwNail: 3, spwPlane: 3, spwMeasure: 3, spwOffcuts: 3, spwSaw: 3, spwCata: 3, spwHorse: 3, spwFin: 3 },
});
// ---------------------------------------------------------------- the Kite Fighter, and what's on the end of his string
sfkHook('kitefighter', {
  elite: true, tones: ['#04283c', '#0c5468', '#1c9498', '#54d0c0', '#ff8c94'], drops: ['patchedSail', 'lanternPaper', 'tinMedal'],
  note: "You can go for him or you can go for the kite. He only takes half while it's up, so I'd cut the string. Then he has to run after it, and he's wide open.",
  tells: { kfrStoop: 'The kite dives at {T}', kfrString: '{N} cuts at you with the string', kfrTails: "{N} cracks the kite's tail", kfrUp: 'The tail loops round {T}', kfrFoot: '{N} swings on the string to kick {T}', kfrRun: '{N} runs after his kite', kfrFin: '{N} brings every kite down on all of you' },
  shapes: { kfrStoop: ['kfrHook', { R: 50, life: 0.85 }], kfrString: (V, o) => o.put('kfrSlit', { R: 44, a: [0.12, -0.16, 0.05][o.b.def.kfrG || 0], life: 0.65 }), kfrTails: (V, o) => o.put('kfrLash', { R: o.b.def.kfrT === 3 ? 48 : 36, dir: o.b.def.kfrT % 2 ? 1 : -1, life: 0.65 }), kfrUp: (V, o) => (o.b.def.kfrU === 1 ? o.put('kfrNoose', { R: 34, life: 0.6 }) : o.put('kfrCork', { R: 44, life: 0.85 })), kfrFoot: (V, o) => { const i = o.b.def.kfrF; return o.put('kfrSole', { R: [34, 34, 48][i], a: [-1.35, -0.9, 0.12][i], big: i === 2, life: i === 2 ? 0.8 : 0.6 }); },
    kfrFin: (V, o) => { const d = o.b.def; return d.kfrF9 ? null : o.put('kfrFrame', { R: 38, i: d.kfrK, a: [0.2, -0.35, 0.5, -0.15, 0.35, -0.5][d.kfrK], life: 0.7 }); } },
  snd: { kfrStoop: 'fhClub', kfrString: 'fhBlade', kfrTails: 'fhBlade', kfrUp: 'fhClub', kfrFoot: 'fhClub', kfrFin: 'fhWood' }, hits: { kfrString: 3, kfrTails: 4, kfrUp: '1-2', kfrFoot: 3, kfrFin: 7 }, rhythm: { kfrStoop: 3, kfrString: 3, kfrTails: 3, kfrUp: 3, kfrFoot: 3, kfrFin: 3 },
});
// ---------------------------------------------------------------- what they hold up stays sharp while it's their turn (the picture is soft above the fighters)
for (const k of ['firechief', 'shipwright', 'kitefighter']) if (typeof ART !== 'undefined' && ART[k]) ART[k].blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = (a && a.actor === v.u) || (t0 != null && t < t0 + ((ARRIVE[k] || {}).len || 2)) ? 0.25 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3, d * 1.6); return v.sfBl; };
}
