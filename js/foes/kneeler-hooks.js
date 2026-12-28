'use strict';
// THE KNEELING ONE (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with knl.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { kneeler: 'She' });
if (typeof sfkHook === 'function') sfkHook('kneeler', {
  tones: KNL_L5, drops: ['netCork', 'raceRibbon', 'holedStone', 'starterBell'],
  note: "Look at the water, not at her. If the one in there is standing, it'll cut whoever hits her. If it's kneeling, it won't, so hit her with everything. And if we all leave her alone for a bit, she gets up by herself.",
  tells: { knlKneel: '{N} does nothing', knlStand: '{N} stands up', knlAnswer: '{N} answers whoever just hit her', knlTwo: '{N} answers with a flurry', knlFive: '{N} fixes her gaze on all of you' },
  shapes: { knlAnswer: ['knlSlit', { R: 46, a: -1.12, life: 0.6 }], knlTwo: [['knlSlit', { R: 42, a: -1.12, life: 0.56 }], ['knlSlit', { R: 42, a: 1.12, life: 0.56 }]], knlFive: (V, o) => o.put('knlSlit', { R: o.i === 4 ? 64 : 48, a: [0.1, -0.16, 0.3, -0.3, 0.06][o.i], life: o.i === 4 ? 0.8 : 0.6 }) },
  snd: { knlAnswer: 'fhBlade', knlTwo: 'fhBlade', knlFive: 'fhBlade' }, hits: { knlTwo: 2, knlFive: 5 }, rhythm: {},
});
if (typeof ART !== 'undefined' && ART.kneeler) {
  // a cut comes up out of the water and sends them back; FIVE's come along the sea at them
  ART.kneeler.hitWay = (a, b) => (a.sf && a.sf.k === 'fv' ? { x: -1, y: 0 } : b.def.knlC ? { x: -0.6, y: 0.5 } : { x: -0.8, y: 0 });
  // her face stays sharp while it's her turn
  ART.kneeler.blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = a && a.actor === v.u ? 0.15 : t0 != null && t < t0 + 3.2 ? 0.2 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3, d * 1.6); return v.sfBl; };
}
// what's under her in the water isn't her, so she's left out of the ordinary reflections (kneeler-fx.js, knlMirror)
if (typeof a6WetDraw === 'function') { const w0 = a6WetDraw; a6WetDraw = function () { const V = typeof View === 'undefined' ? null : View, L = V && V.vis; if (!L || !L.some(v => knlIs(v.u))) return w0.apply(this, arguments); V.vis = L.filter(v => !knlIs(v.u)); try { return w0.apply(this, arguments); } finally { V.vis = L; } }; }
