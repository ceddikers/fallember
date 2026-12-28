'use strict';
// THE DROWNED ARMOR (area 6 act 1, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with drw.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { drownedarmor: 'It' });
if (typeof sfkHook === 'function') sfkHook('drownedarmor', {
  elite: true, tones: DRW_F5, drops: ['raceRibbon', 'holedStone', 'starterBell'],
  note: "It's full of sea water. Big hits crack it and it leaks, so it gets quicker, but it's easier to hurt. After four cracks it has to kneel down and fill up. That's when you hit it. It doesn't like lightning.",
  tells: { drwTide: '{N} swings its anchor over its head', drwPour: '{N} pours water over all of you', drwHollow: '{N} drops its anchor and runs at you', drwChain: '{N} throws its anchor on the chain', drwFill: '{N} kneels and fills back up', drwFin: '{N} drops its ship on everyone' },
  shapes: { drwTide: ['drwCrown', { R: 62, y: 'floor', life: 0.9 }], drwPour: ['drwGout', { R: 48, y: 'floor', life: 0.72 }], drwChain: (V, o) => o.put('drwTear', { R: 50, life: 0.56, dir: o.i ? 1 : -1 }), drwHollow: (V, o) => (o.i === 4 ? o.put('drwGout', { R: 60, y: 'floor', life: 0.8 }) : o.put('drwDent', { R: 46, life: 0.46, an: drwWay(o.i) })), drwFin: (V, o) => (o.b.def.drwAll ? null : o.i === 0 ? o.put('drwGout', { R: 58, y: 'floor', life: 0.85 }) : o.put('drwWreck', { R: o.i === 3 ? 58 : 44, y: 'floor', life: 0.85 })) },
  snd: { drwTide: 'fhIron', drwPour: 'fhWater', drwChain: 'fhChain', drwHollow: 'fhIron', drwFin: 'fhWood' }, hits: { drwPour: 3, drwChain: 2, drwHollow: 5, drwFin: 5 }, rhythm: { drwTide: 3, drwPour: 3, drwChain: 3, drwHollow: 3, drwFin: 3 },
});
// it stays sharp while it's its turn (the picture is soft above the fighters). In the big one all of it does
if (typeof ART !== 'undefined' && ART.drownedarmor) ART.drownedarmor.blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = a && a.actor === v.u ? (a.sf && a.sf.fin ? 0 : 0.15) : t0 != null && t < t0 + 3.2 ? 0.2 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3, d * 1.6); return v.sfBl; };
// the music goes down under the haul. There's only the chain
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); return a && drwIs(a.actor) && a.id === 'drwFin' && a.sf ? k * (F.t < a.t0 + a.sf.tight ? 0.7 : F.t < a.t0 + a.sf.TF ? 0.34 : 0.6) : k; }; }
