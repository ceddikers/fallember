'use strict';
// THE WHITE RIDER in the rest of the game (area 5 act 2's elite, docs/plan/82): the line under each move's name, the shape that's left where a hit lands and what it sounds like, its colors, Tess's note, what it
// drops. Loads after everything of its: js/foes/whiterider*.js
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { whiterider: 'It' });
if (typeof sfkHook === 'function') sfkHook('whiterider', {
  elite: true, tones: WHD_T5, drops: ['patchedSail', 'lanternPaper', 'tinMedal'],
  note: "It always comes in a straight line, and it always shows you who it's coming for. If that's you, don't move. Block it clean and the lance breaks, and then it's just somebody on a horse with a sword.",
  tells: { whdTilt: '{N} rides off, turns round, and charges {T} with the lance down', whdHigh: 'The horse jumps over you all. The lance comes straight down on {T}', whdWheel: 'The lance goes in the water and out comes a sword. Sword, front hooves, sword', whdWalk: '{N} walks right through {T}. Watch its head, and then its back feet', whdLast: 'Everyone it ever beat rides at you first. Then it charges from the horizon and hits everyone' },
  shapes: { whdTilt: ['whdLnc', { R: 62, life: 0.7 }], whdHigh: ['whdLnc', { R: 56, a: Math.PI / 2, floor2: true, life: 0.7 }], whdWheel: (V, o) => [() => o.put('whdCutF', { R: 56 }), () => o.put('whdFeet', { R: 48 }), () => o.put('whdCutF', { R: 60, a0: 2.3, a1: -0.7 })][Math.min(2, o.i)](), whdWalk: (V, o) => (o.i ? o.put('whdFeet', { R: 52, dir: -1 }) : o.put('whdWall', { R: 50 })), whdLast: (V, o) => (o.b.def.whdF ? null : o.b.def.whdG === 2 ? o.put('whdLnc', { R: 56, a: Math.PI / 2, floor2: true, life: 0.7 }) : o.put('whdLnc', { R: 46, life: 0.56, T: WHD_GL })) },
  snd: { whdTilt: 'fhClub', whdHigh: 'fhClub', whdWheel: ['fhBlade', 'fhKick', 'fhBlade'], whdWalk: ['fhClub', 'fhKick'], whdLast: ['fhBlade', 'fhBlade', 'fhBlade', 'fhBlade', 'fhClub', 'fhClub', 'fhClub'] }, hits: { whdWheel: 3, whdWalk: 2, whdLast: 5 }, rhythm: { whdTilt: 3, whdHigh: 3, whdWheel: 3, whdWalk: 3, whdLast: 3 },
});
// its helmet stays sharp while it's its turn (the picture is soft above the fighters)
if (typeof ART !== 'undefined' && ART.whiterider) ART.whiterider.blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = (a && a.actor === v.u) || (t0 != null && t < t0 + 3.1) ? 0.25 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3, d * 1.6); return v.sfBl; };
