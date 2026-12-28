'use strict';
// THE STRANGER (area 6 act 3, the last boss; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with slz.
// (no FOE_SHAPES and no FOE_HIT_SND: every hit of his has its own picture and its own sound, strangerlast-fx.js and strangerlast3-fx.js. No FOE_RHYTHM either: his beat's the whole point, rule 1)
if (typeof FOE_WORD !== 'undefined') { FOE_WORD.strangerlast = 'He'; if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('strangerlast'); }
if (typeof sfkHook === 'function') sfkHook('strangerlast', {
  tones: ['#1c1408', '#7c5420', '#e0a848', '#ffe8b0', '#ffffff'], drops: ['lampBrass', 'holedStone', 'driftglass', 'lensChip'],
  note: "He rows before he hits. Count that first pull, because every hit lands in time with it. He won't let anything near the lamp either: if you hit everybody at once he steps across and takes the lot. Once he's picked it up, nobody's going to swing at it from the front. Swap somebody in and they come up behind him.",
  tells: { slzStroke: '{N} sweeps the sand with his oar', slzBack: '{N} brings the oar back round', slzFeather: '{N} skims the oar across everyone', slzPush: '{N} pushes off the sand at {T}',
    slzPole: '{N} vaults at {T} on his oar', slzEasy: '{N} stops to catch his breath', slzUp: '{N} holds out his hand', slzHill: '{N} pulls the hill over everyone', slzBreak: 'He swings once more at {T}',
    slzCome: 'Lights move in across the water', slzTwo: 'Steel flashes over the sand', slzTip: '{N} reaches for the lamp',
    slzCut: '{N} cuts at {T}', slzTurn: '{N} cuts on the way past', slzWalk: '{N} walks straight through', slzCare: '{N} takes {T} by the elbow', slzHum: "{N}'s sword hums", slzBear: '{N} cuts at {T} with one hand' },
  shapes: {}, snd: {}, hits: { slzStroke: 3, slzBack: 2, slzFeather: 2, slzHill: 6, slzTurn: 2, slzWalk: 3, slzHum: 4 },
});
// the two sides of the lamp: whose face it's in
if (typeof clbIcons === 'function') clbIcons(A => { const P = { g: '#ffd878', w: '#fffbe0', b: '#8c5a28', r: '#ff6c5c', c: '#7ce0b0' }; A.slzLampF = { pal: P, rows: ['...b...', '..ggg..', '.gwwwg.', 'rgwwwgr', '.gwwwg.', '..ggg..', 'rr.b.rr'] }; A.slzLampB = { pal: P, rows: ['c...b..', 'cc.ggg.', '.ccgwwg', '..cgwwg', '.ccgwwg', 'cc.ggg.', 'c...b..'] }; });
