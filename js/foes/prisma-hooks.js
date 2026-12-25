'use strict';
// IRIS in the rest of the game (area 5 act 3's elite, docs/plan/82): the line under each move's name, the shape that's left where a hit lands and what it sounds like, her colors, Tess's note, what she
// drops. Loads after everything of hers: js/foes/prisma*.js
if (typeof FOE_WORD !== 'undefined') FOE_WORD.iris = 'She';
if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('iris');
if (typeof sfkHook === 'function') {
  const one = (o, c, R, dir) => o.put('prsCut', { R, a: PRS_CUT[c][0], b: PRS_CUT[c][1], T: PRS_T[c], life: 0.58, dir });
  sfkHook('iris', {
    elite: true, tones: PRS_W5, drops: ['lensChip', 'weatherGlass', 'lampBrass'],
    note: "In the light she splits into seven colors. Don't watch her, watch which colors she uses. Each one always hits at the same moment, red first and violet last. If the light's about to land on her, slow her down or take the place yourself.",
    tells: { prsSplit: 'Some of her seven colors attack. Red hits first, violet hits last', prsFull: 'Most of her colors attack, from both sides and from above', prsWhite: '{N} crosses the room in one step. One very quick hit', prsGlass: '{N} steps into one pane of glass and out of another. Two hits', prsGone: "{N} drains {T}'s color. No light bonus for two turns", prsSeven: 'All seven attack, red to violet, and then she is one again. The last hit gets everyone' },
    shapes: { prsSplit: (V, o) => one(o, o.b.def.prsC, 52, 1), prsFull: (V, o) => one(o, o.b.def.prsC, 52, 1), prsWhite: ['prsCut', { R: 66, a: 3, b: 0.08, T: PRS_W5, life: 0.6 }], prsGlass: (V, o) => o.put('prsCut', { R: 54, a: o.i ? 6 : -52, b: 0.36, T: PRS_W5, life: 0.58, dir: -1 }), prsGone: ['prsCut', { R: 56, a: -56, b: 0.34, T: PRS_W5, life: 0.62 }], prsSeven: (V, o) => (o.b.def.prsZ ? null : one(o, o.b.def.prsC, 54, o.b.def.prsC === 1 || o.b.def.prsC === 5 ? -1 : 1)) },
    snd: { prsSplit: 'fhBlade', prsFull: 'fhBlade', prsWhite: 'fhBlade', prsGlass: 'fhBlade', prsGone: 'fhBlade', prsSeven: 'fhBlade' }, hits: { prsSplit: 3, prsFull: 5, prsGlass: 2, prsSeven: 8 }, rhythm: { prsWhite: 3, prsGlass: 3, prsGone: 3 },
  });
}
// her face stays sharp while it's her turn (the picture is soft above the fighters)
if (typeof ART !== 'undefined' && ART.iris) ART.iris.blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = (a && a.actor === v.u) || (t0 != null && t < t0 + 3.4) ? 0.2 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3, d * 1.6); return v.sfBl; };
