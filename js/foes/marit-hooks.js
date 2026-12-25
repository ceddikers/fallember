'use strict';
// MARIT in the rest of the game (area 5 act 2's elite, docs/plan/82): the line under each move's name, the shape that's left where a hit lands and what it sounds like, her colors, Tess's note, what she
// drops. Loads after everything of hers: js/foes/marit*.js
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { marit: 'She', mrtstar: 'It' });
if (typeof FOE_PROPER !== 'undefined') { FOE_PROPER.add('marit'); FOE_PROPER.add('mrtstar'); }
if (typeof sfkHook === 'function') {
  sfkHook('marit', {
    elite: true, tones: MRT_T5, drops: ['patchedSail', 'tinMedal', 'hullOak'],
    note: "When she throws that thing, it has its own turns. While it's out there, hit her: it does a third more. And block it clean when it comes round. That knocks it off its line, and next time it hits her.",
    tells: { mrtOpen: '{N} opens her star and throws it through you, there and back', mrtCatch: '{N} runs up a mast, catches her star, and brings it down on {T}', mrtLegs: '{N} cartwheels through you. Three kicks', mrtHub: '{N} holds her star by the middle, spinning, and walks at you. Four hits', mrtFin: 'She cuts down four masts and runs along them as they fall. The last one hits everyone' },
    shapes: { mrtOpen: ['mrtFlat', { R: 54, life: 0.6 }], mrtCatch: ['mrtChop', { R: 58, life: 0.7 }], mrtLegs: ['mrtHeel', { R: 50, T: MRT_R5, life: 0.56 }], mrtHub: ['mrtWheel', { R: 48, life: 0.56 }], mrtFin: (V, o) => (o.b.def.mrtZ ? null : o.b.def.mrtF < 3 ? o.put('mrtBeam', { R: 52, T: MRT_W5, life: 0.6 }) : o.put('mrtWheel', { R: 54, life: 0.56 })) },
    snd: { mrtOpen: 'fhBlade', mrtCatch: 'fhClub', mrtLegs: 'fhKick', mrtHub: 'fhBlade', mrtFin: ['fhClub', 'fhClub', 'fhClub', 'fhBlade', 'fhBlade', 'fhClub', 'fhClub', 'fhClub'] }, hits: { mrtOpen: 2, mrtLegs: 3, mrtHub: 4, mrtFin: 6 }, rhythm: { mrtOpen: 3, mrtCatch: 3, mrtLegs: 3, mrtHub: 3, mrtFin: 3 },
  });
  sfkHook('mrtstar', {
    tones: MRT_T5, drops: [], tells: { mrtRound: 'The star comes round from behind you. Block it clean to knock it off its line', mrtOwn: "It's off its line. It's coming for Marit" }, shapes: { mrtRound: ['mrtFlat', { R: 60, dir: 1, life: 0.64 }] }, snd: { mrtRound: 'fhBlade' }, hits: { mrtRound: 2 }, rhythm: { mrtRound: 4 },
  });
}
// her face stays sharp while it's her turn (the picture is soft above the fighters)
if (typeof ART !== 'undefined' && ART.marit) ART.marit.blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = (a && (a.actor === v.u || a.actor.kind === 'mrtstar')) || (t0 != null && t < t0 + 3.2) ? 0.2 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3, d * 1.6); return v.sfBl; };
