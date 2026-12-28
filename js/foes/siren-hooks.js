'use strict';
// THE SIREN (area 6 act 1, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with srn.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { siren: 'She' });
if (typeof sfkHook === 'function') sfkHook('siren', {
  elite: true, tones: SRN_F5, drops: ['netCork', 'holedStone', 'starterBell'],
  note: "Hold your block for as long as those lines keep coming, and let go when they stop. The water comes down right after. If it's one line by itself, that's a normal hit. She doesn't like lightning.",
  tells: { srnOne: '{N} holds one note', srnTwo: '{N} raises both hands and sings', srnCome: '{N} wants one of you to come closer', srnBreath: '{N} falls silent', srnFin: '{N} raises a wall of sea over everyone' },
  shapes: { srnOne: ['srnCrown', { R: 50, y: 'floor', life: 0.85, T: SRN_S5 }], srnTwo: ['srnCrown', { R: 44, y: 'floor', life: 0.8, T: SRN_S5 }], srnCome: (V, o) => o.put('srnCrown', { R: 34, y: 'floor', x: srnAt(o.a, o.u, o.b.L - o.a.t0), dir: 1, life: 0.66, T: SRN_S5 }), srnBreath: ['srnRip', { R: 62, life: 0.62, T: SRN_S5 }], srnFin: (V, o) => (o.b.def.srnAll ? null : o.put('srnCrown', { R: o.b.srnH ? 52 : 42, y: 'floor', life: 0.82, T: SRN_S5 })) },
  snd: { srnOne: 'fhWater', srnTwo: 'fhWater', srnCome: 'fhWater', srnBreath: 'fhWater', srnFin: 'fhWater' }, hits: { srnTwo: 2, srnCome: 3, srnFin: 5 }, rhythm: { srnOne: 3, srnTwo: 3, srnCome: 3, srnBreath: 3, srnFin: 3 },
});
// her face stays sharp while it's her turn (the picture is soft above the fighters). In the big one all of it does
if (typeof ART !== 'undefined' && ART.siren) ART.siren.blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = a && a.actor === v.u ? (a.sf && a.sf.fin ? 0 : 0.15) : t0 != null && t < t0 + 3.2 ? 0.2 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3, d * 1.6); return v.sfBl; };
// nothing else is playing while she's got the sea up there: her voice is the music
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); return a && srnIs(a.actor) && a.id === 'srnFin' && a.sf ? k * (F.t < a.t0 + a.sf.drop ? 0.32 : 0.6) : k; }; }
