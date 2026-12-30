'use strict';
// THE KEEPER in the rest of the game (area 5 act 3, plan 77): the line under each move's name, the shape that's left where a hit lands and what it sounds like, his colors, Tess's
// note, what he drops, and the count of what's left of her light. Loads after everything of his: js/foes/keeper*.js
if (typeof FOE_WORD !== 'undefined') FOE_WORD.keeper = 'He';
if (typeof sfkHook === 'function') sfkHook('keeper', {
  tones: KPR_BR, drops: ['lensChip', 'clockSpring', 'lampBrass'],
  note: "He winds the clock after every turn, and that pulls the light round to him. Block the last hit of a crank move clean and he can't wind it, and it comes to you instead. And don't let him have it twice.",
  tells: { kprCrank: '{N} runs at {T} with the crank', kprTen: '{N} runs round in his slippers', kprPolish: '{N} polishes the brass', kprHeads: '{N} kicks out the brake',
    kprRail: '{N} slides down the banister at everyone', kprShut: '{N} hides behind the shutters', kprTea: '{N} puts the kettle on', kprTop: '{N} winds the crank tight', kprBeam: '{N} swings the light round', kprStorm: '{N} opens the storm door', kprUlt: '{N} turns the tower\'s light on everyone' },
  shapes: { kprCrank: [['kprCrk', { R: 44, a0: 2.3, a1: -0.9 }], ['kprCrk', { R: 60, a0: -2.5, a1: 0.95 }], ['kprCrk', { R: 48, a0: 2.4, a1: -0.4 }]], kprTen: (V, o) => o.put('kprKick', { R: [38, 38, 40, 54, 54][Math.min(4, o.i)] }), kprPolish: ['kprGleam', { R: 62, a: 0.05 }],
    kprHeads: (V, o) => o.put('kprPlumb', { R: o.i >= 2 ? 62 : 50, y: 6 }), kprRail: ['kprRail', { R: 48 }], kprShut: [['kprSlats', { R: 44 }], ['kprSlats', { R: 62, back: true }]], kprBeam: [['kprCrk', { R: 42, a0: 2.4, a1: -0.8, T: KPR_LI }], ['kprCrk', { R: 44, a0: 2.4, a1: -0.8, T: KPR_LI }], ['kprCrk', { R: 60, a0: 2.7, a1: -1.0, T: KPR_LI }]], kprStorm: ['kprGust', { R: 66, life: 0.6 }],
    kprUlt: (V, o) => (o.b.def.kprAll ? o.put('kprGleam', { R: 34, a: 0.05, life: 0.4 }) : o.b.def.kprE ? o.put('kprGleam', { R: 30, a: 0.05, life: 0.4 }) : o.put(o.i % 2 ? 'kprKick' : 'kprCrk', o.i % 2 ? { R: 38 } : { R: 40, a0: 2.4, a1: -0.8 })) },
  snd: { kprCrank: ['fhIron', 'fhIron', 'fhIron'], kprTen: 'fhKick', kprPolish: 'fhIron', kprHeads: 'fhClub', kprRail: 'fhIron', kprShut: 'fhIron', kprBeam: 'fhIron', kprStorm: 'fhClub', kprUlt: ['fhIron', 'fhKick', 'fhIron', 'fhKick', 'fhIron', 'fhKick', 'fhBolt', 'fhClub'] },
  hits: { kprCrank: 2, kprTen: 4, kprHeads: 3, kprShut: 2, kprBeam: 3, kprUlt: 8 }, rhythm: { kprCrank: 3, kprTen: 3, kprPolish: 3, kprHeads: 3, kprRail: 3, kprShut: 3, kprBeam: 3, kprStorm: 3, kprUlt: 3 },
});
SFK_STAT.push((F, u, add) => { if (kprIs(u) && F.kprHalf && !F.kprOut) add('kprLamp', F.kprLeft); });
sfkGloss([{ id: 'kprLamp', name: 'Her Light', icon: 'kprLamp', short: "How many more turns {hsis} can keep the lamp lit.", full: "{hsis} is in the lamp, so the lit place in the turn order counts double. Each turn that does damage from that place, by either side, uses up one of these turns. With none left the lamp goes out, and nobody is in the light." }]);
// (she's in the lamp, so she can't step in as well)
{ const off = (O, k) => { if (typeof O === 'undefined' || !O || !O[k]) return; const f0 = O[k]; O[k] = function (F) { const G = F && F.kprN != null ? F : null; return G && G.kprHalf ? false : f0.apply(this, arguments); }; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { if (typeof SisStep !== 'undefined') { off(SisStep, 'can'); off(SisStep, 'ready'); } if (typeof BO !== 'undefined') off(BO, 'here'); }); }
