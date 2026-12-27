'use strict';
// SABLE, AND SABLE in the rest of the game (docs/plan/87-arena-stone-fire-sky.md 1.4): the line under each move's name, the shape that's left where a hit lands and what it sounds like, Tess's note. Loads after everything else of theirs: js/foes/ar-sable*.js
if (typeof FOE_WORD !== 'undefined') FOE_WORD.arSable = 'She'; if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('arSable');
if (typeof sfkHook === 'function') {
  // the first of a pair leans one way and the second the other
  const cut = (R, ang) => (V, o) => { const i = o.b.def.ck || 0, w = ckV(), n = ckTone(w && w.ckS, i & 1), hv = View.of(o.u); o.put(i === 2 ? 'ckCross' : 'ckSlit', { R: i === 2 ? R * 1.12 : R, ang: i ? ang : -ang, tone: n, life: 0.36, a: 0, dy: (hv && hv.lift) || 0 }); };
  sfkHook('arSable', {
    tones: CK_BLK, drops: [], note: "Don't relax after you've blocked her. The other one's half a second behind.",
    tells: { ckWalk: 'She goes right past {T}', ckMoons: 'Clock halves close in on {T}', ckFall: '{T} falls into the sky', ckPin: "She's aiming at {T}'s shadow", ckQuarter: 'The long hand first, then the short one', ckWeight: 'Clock weights fall on {T} and another', ckHour: 'They toss the hour hand back and forth', ckOver: 'The clock stops', ckMidnight: 'They cut on some of the strokes' },
    shapes: { ckWalk: cut(74, 12), ckMoons: (V, o) => (o.b.def.ck === 2 ? o.put('ckCross', { R: 70, life: 0.4, a: 0 }) : o.put('ckPress', { R: 46, tone: ckTone((ckV() || {}).ckS, o.b.def.ck), life: 0.4 })), ckFall: (V, o) => (o.b.def.ck === 2 ? o.put('ckPress', { R: 58, tone: 0, life: 0.4 }) : cut(62, 58)(V, o)), ckPin: (V, o) => cut(o.b.def.ck === 2 ? 64 : 42, 74)(V, o), ckQuarter: cut(58, 6), ckWeight: (V, o) => o.put('ckPress', { R: 66, tone: ckTone((ckV() || {}).ckS, o.b.def.ck), life: 0.45 }), ckHour: cut(84, 4), ckMidnight: (V, o) => (o.b.def.ckZ ? null : cut(74, 14)(V, o)) },
    snd: { ckWalk: 'fhBlade', ckMoons: ['fhIron', 'fhIron', 'fhBlade'], ckFall: ['fhBlade', 'fhBlade', 'fhClub'], ckPin: 'fhBlade', ckQuarter: 'fhIron', ckWeight: 'fhIron', ckHour: 'fhIron', ckMidnight: 'fhBlade' },
    hits: { ckWalk: 2, ckMoons: 3, ckFall: 3, ckPin: 2, ckQuarter: 6, ckWeight: 2, ckHour: 4, ckMidnight: 8 }, rhythm: { ckWalk: 3, ckMoons: 3, ckFall: 2, ckPin: 3, ckQuarter: 3, ckWeight: 3, ckHour: 3 },
  });
}
