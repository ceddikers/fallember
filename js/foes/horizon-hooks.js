'use strict';
// THE HORIZON (area 6 act 1, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What he is hooked into, loaded last. Names of its own start with hrz.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { horizon: 'He' });
if (typeof sfkHook === 'function') {
  const slit = (V, o, R, a, life) => o.put('hrzSlit', { R, a, life: life || 0.62 });
  sfkHook('horizon', { elite: true, tones: HRZ_S5, drops: ['netCork', 'raceRibbon', 'holedStone', 'starterBell'],
    note: "He hits harder every turn he keeps that line. Break him, or hit him really hard in one go, and he drops it.",
    tells: { hrzLow: '{N} cuts low at all of you', hrzUp: '{N} turns the line upright', hrzTwo: '{N} cuts two lines', hrzBack: '{N} sheathes his sword', hrzFin: '{N} cuts the sky and all of you' },
    shapes: { hrzLow: (V, o) => slit(V, o, 44, -0.06, 0.6), hrzUp: (V, o) => slit(V, o, 58, Math.PI / 2 + (o.i ? 0.05 : -0.05), 0.6), hrzTwo: (V, o) => slit(V, o, 50, (o.b && o.b.def.hrzT ? 0.3 : -0.3), 0.6), hrzBack: (V, o) => slit(V, o, 78, 0, 0.7), hrzFin: (V, o) => { const d = o.b && o.b.def; return d && d.hrzAll ? slit(V, o, 56, 0, 0.7) : slit(V, o, 54, -HRZ_CUT[(d && d.hrzF) || 0][0] * D2R, 0.6); } },
    snd: { hrzLow: 'fhBlade', hrzUp: 'fhBlade', hrzTwo: 'fhBlade', hrzBack: 'fhBlade', hrzFin: 'fhBlade' }, hits: { hrzUp: 2, hrzTwo: 2, hrzFin: 4 }, rhythm: { hrzLow: 3, hrzUp: 3, hrzTwo: 3, hrzBack: 3, hrzFin: 3 } });
}
if (typeof ART !== 'undefined' && ART.horizon) {
  // which way each one sends you: the way the line was going
  ART.horizon.hitWay = (a, b) => { const d = b.def || {}; if (d.hrzL) return { x: -1, y: 0 }; if (d.hrzU != null) return d.hrzU ? { x: 1, y: 0.1 } : { x: -1, y: 0.1 }; if (d.hrzT != null) return d.hrzT ? { x: -1, y: 0 } : { x: -0.6, y: 0.8 }; if (d.hrzB) return { x: -1, y: 0 }; if (d.hrzAll) return { x: -0.35, y: 1 }; if (d.hrzF != null) return [{ x: -0.6, y: 0.8 }, { x: -1, y: 0 }, { x: -0.3, y: 1 }][d.hrzF]; return null; };
  // it's all in focus while he's doing anything, and as long as he's got it
  ART.horizon.blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = a && a.actor === v.u ? (a.sf && a.sf.fin ? 0 : 0.12) : t0 != null && t < t0 + 3.4 ? 0.1 : v.u.hrzOn ? 0.4 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3, d * 1.6); return v.sfBl; };
}
// the music keeps out of the way while he's got the whole of it
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); return a && hrzIs(a.actor) && a.id === 'hrzFin' && a.sf ? k * (F.t < a.t0 + a.sf.lift ? 0.6 : 0.85) : k; }; }
