'use strict';
// THE PENDULUM (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with pnd.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { pendulum: 'It' });
if (typeof sfkHook === 'function') {
  const gap = (V, o, R, a) => { const S = V.F && V.F.act && V.F.act.sf, d = S && S.M && o.b ? (S.M.find(m => m.k === 'sw' && Math.abs(m.T - (o.b.L - V.F.act.t0)) < 0.04) || {}).dir : 0; return o.put('pndGap', { R, a, dir: d || (o.i % 2 ? -1 : 1) }); };
  sfkHook('pendulum', { tones: PND_STK, drops: ['netCork', 'raceRibbon', 'holedStone', 'starterBell'], note: "Count the lights on the blade. Every turn there's one more, and it's quicker. Block the last hit clean and it stops dead. That gives you a whole turn to do what you like, and it has to start again from slow.",
    tells: { pndSwing: '{N} swings through you', pndOther: '{N} changes hands at the top', pndLetGo: '{N} hangs over {T}', pndRound: '{N} swings wide at everyone' },
    shapes: { pndSwing: (V, o) => gap(V, o, o.last ? 58 : 48, -0.16), pndOther: (V, o) => gap(V, o, o.last ? 54 : 44, -0.22), pndLetGo: ['pndGap', { R: 66, a: 1.5, life: 0.7 }], pndRound: (V, o) => (o.b && o.b.def.pndS ? o.put('pndSeam', { R: 58, life: 0.8 }) : o.b && o.b.def.pndB ? o.put('pndGap', { R: 70, a: 0.5, dir: -1, life: 0.75 }) : gap(V, o, 46, -0.4)) },
    snd: { pndSwing: 'fhBlade', pndOther: 'fhBlade', pndLetGo: 'fhClub', pndRound: 'fhBlade' }, hits: { pndSwing: 3, pndOther: 4, pndRound: 6 } });
}
if (typeof clbIcons === 'function') clbIcons(A => { const P = { w: '#c8d4f0', d: '#0c1228', g: '#ffd878', s: '#80a8cc', r: '#ff6c5c' }; A.pndSp = { pal: P, rows: ['.....g.', '....g..', '...g...', '.www..s', 'wdddw.s', 'wdgdws.', '.www...'] }; A.pndHalt = { pal: P, rows: ['...g...', '...g...', '...g...', '..www..', '.wdddw.', 'rwdrdwr', '..www..'] }; });
if (typeof ART !== 'undefined') for (const k of ['pendulum']) if (ART[k]) ART[k].blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = (a && a.actor === v.u) || (t0 != null && t < t0 + 3) ? 0.25 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3, d * 1.6); return v.sfBl; };
// (whatever takes it a while to paint is painted a bit at a time, before it's wanted)
if (typeof View !== 'undefined') { const g0 = View.tagOf; View.tagOf = function (v) { const r = g0.apply(this, arguments); if (v && v.u && pndIs(v.u) && !v.u.down) try { pndWarm(); } catch (e) { if (!pndWarm.no) { pndWarm.no = 1; console.error(e); } } return r; }; for (const k in g0) View.tagOf[k] = g0[k]; }
