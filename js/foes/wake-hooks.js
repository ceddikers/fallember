'use strict';
// THE WAKE (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with wke.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { wake: 'She' });
if (typeof sfkHook === 'function') sfkHook('wake', {
  tones: WKE_W5, drops: ['netCork', 'raceRibbon', 'holedStone', 'starterBell'],
  note: "She isn't what hits you. The sea opens up behind her and it's the sea shutting again that does it, so let her go by and watch the water.",
  tells: { wkePast: '{N} walks past one of you', wkeSides: '{N} walks between two of you', wkeStop: '{N} stops walking', wkeShut: '{N} closes the sea over all of you' },
  shapes: {}, snd: { wkePast: 'orcSlam', wkeSides: 'orcSlam', wkeStop: 'orcSlam', wkeShut: 'orcSlam' }, hits: { wkeSides: 2, wkeStop: 3, wkeShut: 4 }, rhythm: {},
});
if (typeof ART !== 'undefined' && ART.wake) {
  // two walls push you down. A wave takes you along with it
  ART.wake.hitWay = (a, b) => { const k = a.sf && a.sf.k; return k === 'stop' ? { x: -1, y: 0.1 } : b.def.wkeS === 3 ? { x: -0.3, y: -0.9 } : b.def.wkeS != null ? { x: -0.8, y: 0.3 } : { x: -0.25, y: 0.9 }; };
  ART.wake.blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = a && a.actor === v.u ? 0.12 : t0 != null && t < t0 + 3 ? 0.15 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3, d * 1.6); return v.sfBl; };
}
