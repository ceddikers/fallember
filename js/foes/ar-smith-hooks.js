'use strict';
// THE EMBER SMITH AND THE LONG SWORD in the rest of the game (docs/plan/87-arena-stone-fire-sky.md 2.3): the line under each move's name, the shape that's left where a hit lands and what it sounds like, the status icon, Tess's note.
// Loads after everything else of his: js/fields-arena-hall.js, js/foes/ar-smith-moves.js, ar-smith.js, ar-smith-fx.js, ar-smith-up.js
if (typeof FOE_WORD !== 'undefined') FOE_WORD.arSmith = 'He';
if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('arSmith');
if (typeof clbIcons === 'function') clbIcons(A => { A.smiNotch = { pal: { k: '#0a0c12', s: '#5a6678', w: '#c8d4dc', r: '#dc5412', y: '#ffc860' }, rows: ['w.....w', 'swy.yws', 'sswyyss', 'sssrsss', 'sssssss', 'kssssss', '.kkkkk.'] }; });
if (typeof sfkHook === 'function') {
  const put = (o, k, p) => o.put(k, Object.assign({ hitBehind: null }, p)), shard = p => (V, o) => put(o, 'smiShardK', Object.assign({ y: 'floor', life: 0.5, seed: o.i + 3 }, p)), slash = p => (V, o) => put(o, 'smiSlashK', Object.assign({ life: 0.45 }, p));
  sfkHook('arSmith', {
    tones: SMI_HT, drops: [],
    note: "When he strikes, block it, don't dodge. It leaves a notch in the sword where you're standing. Later on, that's the bit that misses you.",
    tells: { smiFirst: 'He hammers the empty end of the blade', smiWork: 'Hammer blows jump up under your feet', smiQuench: 'The steam gets to you after the water', smiTurn: 'He throws all of you in the air', smiSparks: 'Sparks fly as the grindstone bites', smiRivet: 'A volley of rivets flies at {T}', smiLift: "He lifts the blade beneath your feet", smiLong: 'The blow skips the notches in the blade', smiNail: 'He drops the whole sword on {T}', smiFlat: 'The flat of the blade hits all of you', smiEdge: 'Block both clean and it stays stuck', smiTop: 'His sword breaks wherever it has a notch', smiBoth: 'Hammer and sword converge on {T}', smiLeft: 'A crack runs through the floor to you' },
    shapes: {
      smiWork: shard({ R: 34, n: 5, fan: 110 }), smiQuench: (V, o) => put(o, 'smiSteamK', { R: 32, life: 0.7, seed: o.i }), smiTurn: shard({ R: 34, n: 6, fan: 165, low: 1, w: 4.4 }), smiSparks: slash({ R: 30, ang: 2, w: 5, T: SMI_WT }), smiRivet: (V, o) => put(o, 'smiShardK', { R: 24, n: 5, fan: 130, w: 3, life: 0.4, seed: o.i + 5, T: SMI_WT }),
      smiLong: slash({ R: 46, ang: 7 }), smiNail: shard({ R: 54, fan: 150, w: 5.4 }), smiFlat: shard({ R: 38, n: 6, fan: 168, low: 1, w: 5 }), smiEdge: shard({ R: 40, n: 6, fan: 150, low: 1, w: 5 }),
      smiTop: (V, o) => (o.b.def.sm < 4 ? put(o, 'smiShardK', { R: 40, n: 6, fan: 160, low: 1, w: 5, y: 'floor', life: 0.5, seed: o.i, T: SMI_RT2 }) : put(o, 'smiShardK', { R: 52, fan: 140, w: 5.4, y: 'floor', life: 0.6, seed: o.i, T: SMI_WT })),
      smiBoth: (V, o) => (o.i === 0 ? put(o, 'smiSlashK', { R: 40, ang: 14, life: 0.45 }) : put(o, 'smiShardK', { R: o.i === 1 ? 38 : 54, n: o.i === 1 ? 6 : 7, fan: 150, low: o.i === 1 ? 1 : 0, w: 5, y: 'floor', life: 0.5, seed: o.i })), smiLeft: shard({ R: 34, n: 5, fan: 120, T: SMI_ST }),
    },
    snd: { smiWork: 'fhBlade', smiQuench: 'fhBurn', smiTurn: 'fhClub', smiSparks: 'fhBurn', smiRivet: 'fhBurn', smiLong: 'fhBlade', smiNail: 'fhBlade', smiFlat: 'fhClub', smiEdge: 'fhClub', smiTop: ['fhClub', 'fhClub', 'fhClub', 'fhClub', 'fhBlade', 'fhBlade', 'fhBlade'], smiBoth: ['fhBlade', 'fhClub', 'fhClub'], smiLeft: 'fhClub' },
    hits: { smiWork: 3, smiQuench: 3, smiTurn: 1, smiSparks: 3, smiRivet: 4, smiLong: 3, smiNail: 1, smiFlat: 1, smiEdge: 2, smiTop: 5, smiBoth: 3, smiLeft: 3 }, rhythm: { smiWork: 4, smiQuench: 3, smiTurn: 3, smiSparks: 3, smiRivet: 3, smiLong: 3, smiNail: 3, smiFlat: 3, smiEdge: 3, smiBoth: 3, smiLeft: 4 },
  });
}
