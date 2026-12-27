'use strict';
// THE LION AND THE MAN in the rest of the game (docs/plan/87-arena-stone-fire-sky.md 2.5): the line under each move's name, the shape that's left where a hit lands and what it sounds like, the status icon, Tess's note.
// Loads after everything else of theirs: js/fields-arena-grass.js, js/foes/ar-lion-moves.js, ar-lion.js, ar-lion-fx.js, ar-lion-up.js
if (typeof FOE_WORD !== 'undefined') Object.defineProperty(FOE_WORD, 'arLion', { configurable: true, enumerable: true, set() {}, get() { const u = typeof lmnV === 'function' && lmnV(); return u && u.u.arHalf ? 'He' : 'It'; } });
if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('arLion');
if (typeof clbIcons === 'function') clbIcons(A => { A.lmRing = { pal: { k: '#1a1008', d: '#6a4218', b: '#b87c2c', y: '#f0c050', w: '#fff4c0' }, rows: ['..byw..', '.bkkkw.', 'bk...ky', 'bk...ky', 'dk...kb', '.dkkkb.', '..ddb..'] }; });
if (typeof sfkHook === 'function') {
  const L = () => { const a = View.F && View.F.act; return a && a.sf && a.sf.lm; }, up = o => { const G = (L() || {}).who || [], g = G[o.i], h = G[1 - o.i]; return g && h ? (g.y >= h.y ? 1 : -1) : 1; };
  const wire = () => { const v = lmnV(), S = v && v.lmS; return S && S.hand && S.nape ? Math.atan2(S.hand[2] - S.hand[1] * LMN_KY - (S.P.y + S.nape[2] * LMN_KZ - S.nape[1] * LMN_KY), S.hand[0] - S.nape[0]) / D2R : 12; };
  const put = (o, k, p) => o.put(k, Object.assign({ hitBehind: null }, p));          // (in front of the two of them, or the lion's own paws would cover it)
  const claw = (V, o, k = up(o)) => put(o, 'lmnClawK', { R: 37, ang: k > 0 ? -118 : 118, life: 0.42 }), drop = (V, o, R) => put(o, 'lmnCrownK', { R, y: 'floor', life: 0.85 });
  sfkHook('arLion', {
    tones: LMN_CLAW, drops: [],
    note: "Don't watch the lion. Watch how much of the braid is on the ground. A bit of it, and it's on you before you've thought about it. All of it, and you've got time to count to two.",
    tells: { lmnWalk: "The lion circles with the braid extended", lmnPaw: 'Only the slack in the braid falls', lmnHalf: 'A coil drops as the lion wheels around', lmnOver: 'The full braid drops as it leaps at {T}', lmnRing: 'It circles you at full stretch', lmnBoth: 'The coils drop right after the swat', lmnKnot: 'The lion was holding him', lmnKnife: 'He runs in low at {T}', lmnSword: "His blade of fire is taller than he is", lmnFar: "He's looking at {T}", lmnMix: 'He shuts his hand twice', lmnOne: 'The flame grows with each strike' },
    shapes: {
      lmnPaw: (V, o) => claw(V, o), lmnHalf: (V, o) => (o.i ? put(o, 'lmnSweepK', { R: 50, way: up(o), life: 0.6 }) : drop(V, o, 48)), lmnOver: (V, o) => drop(V, o, 68), lmnRing: (V, o) => put(o, 'lmnWireK', { R: 46, ang: wire(), life: 0.5 }), lmnBoth: (V, o) => (o.i ? drop(V, o, 64) : claw(V, o)),
      lmnKnife: (V, o) => put(o, 'lmnStabK', { R: [36, 38, 38, 36, 44][o.b.def.lm], ang: [186, 158, 204, 186, 262][o.b.def.lm], life: 0.4 }), lmnSword: (V, o) => put(o, 'lmnCutK', { R: 54, k: o.b.def.lm, life: 0.55 }), lmnFar: (V, o) => put(o, 'lmnFlareK', { R: 60, y: 'floor', life: 0.9 }),
      lmnMix: (V, o) => (o.b.def.lm < 2 ? put(o, 'lmnStabK', { R: 36, ang: [186, 158][o.b.def.lm], life: 0.4 }) : put(o, 'lmnCutK', { R: 54, k: o.b.def.lm - 2, life: 0.55 })),
      lmnOne: (V, o) => { const n = o.b.def.lm; return o.b.def.lmZ ? null : n < 3 ? put(o, 'lmnStabK', { R: 38, ang: [186, 158, 262][n], life: 0.4 }) : n < 5 ? put(o, 'lmnCutK', { R: 56, k: n - 3, life: 0.55 }) : put(o, 'lmnFlareK', { R: 64, y: 'floor', life: 0.95 }); },
    },
    snd: { lmnPaw: 'fhTalon', lmnHalf: ['fhTalon', 'fhClub'], lmnOver: 'fhTalon', lmnRing: 'fhBlade', lmnBoth: 'fhTalon', lmnKnife: 'fhBlade', lmnSword: 'fhBlade', lmnFar: 'fhBurn', lmnMix: 'fhBlade', lmnOne: ['fhBlade', 'fhBlade', 'fhBlade', 'fhBlade', 'fhBlade', 'fhBurn', 'fhBurn'] },
    hits: { lmnPaw: 3, lmnHalf: 2, lmnOver: 1, lmnRing: 3, lmnBoth: 2, lmnKnife: 5, lmnSword: 3, lmnFar: 1, lmnMix: 4, lmnOne: 7 }, rhythm: { lmnPaw: 3, lmnHalf: 3, lmnOver: 3, lmnRing: 3, lmnBoth: 3, lmnKnife: 3, lmnSword: 3, lmnFar: 3, lmnMix: 3 },
  });
}
