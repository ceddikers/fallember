'use strict';
// THE SIDEWINDER (area 6 act 2, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with sdw.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { sidewinder: 'It' });
if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('sidewinder');
if (typeof sfkHook === 'function') {
  const no = o => o.b && typeof rfeOut === 'function' && rfeOut(o.b), D = o => (o.b && (o.b.def || o.b)) || {}, fang = (V, o, R, a = 0) => o.put('sdwFangs', { R: R * (no(o) ? 0.6 : 1), a, life: no(o) ? 0.36 : 0.62, seed: 3 + (o.i || 0) * 7 }), band = (V, o, R, a, fl) => o.put('sdwBand', { R: R * (no(o) ? 0.62 : 1), a, fl, life: no(o) ? 0.34 : 0.56, seed: 5 + (o.i || 0) * 11 });
  sfkHook('sidewinder', { tones: ['#2c1030', '#8c5448', '#e0ac78', '#ffecc4', '#ffffff'], drops: ['greenGlass', 'oldBunting', 'motherPearl', 'beachAmber'],
    note: "Where the ripple is, the snake is. Block a bite clean and it lies there stretched out, and everything hurts it more until its next turn. A bite you don't block is poison.",
    tells: { sdwHit: '{N} goes for {T}', sdwInOut: '{N} dives into the sand', sdwOver: '{N} goes right over you', sdwAll: 'The dune rises to its feet' },
    shapes: { sdwHit: (V, o) => fang(V, o, 40, -8), sdwInOut: (V, o) => (o.i ? fang(V, o, 36, 8) : band(V, o, 42, 84)), sdwOver: (V, o) => band(V, o, 38 + 3 * (o.i || 0), 112 - 22 * (o.i || 0)), sdwAll: (V, o) => (D(o).sdw === 'tail' ? band(V, o, 42, 60) : 0) },
    snd: {}, hits: { sdwHit: 1, sdwInOut: 2, sdwOver: 3, sdwAll: 5 }, rhythm: { sdwHit: 3, sdwInOut: 3, sdwOver: 3, sdwAll: 3 } });
}
// the whole picture is its own from when the hill moves till it's lying there again
if (typeof View !== 'undefined') { const h0 = View.sceneHide; View.sceneHide = function (F, t) { const z = h0 ? h0.apply(this, arguments) || 0 : 0, a = F && F.act; if (!(a && a.id === 'sdwAll' && a.sf && a.sf.fin) || F.over) return z; const S = a.sf, s = ygtT(a, t); return Math.max(z, smooth(clamp((s - S.hv + 0.5) / 0.35, 0, 1)) * (1 - smooth(clamp((s - S.TF - 1.5) / 0.4, 0, 1)))); }; }
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); if (!(a && a.id === 'sdwAll' && a.sf && a.sf.fin)) return k; const S = a.sf, s = F.t - a.t0; return k * (s < 0.6 || s > S.TF + 1.6 ? 0.85 : s < S.st - 0.2 ? 0.5 : s < S.hv ? 0.12 : s < S.ey ? 0.3 : s < S.ey + 0.5 ? 0.12 : s > S.TF - 0.4 && s < S.TF ? 0.14 : 0.42); }; }
// blocked clean, it's left lying there at full length, and next time it pulls itself together again
if (typeof View !== 'undefined') { const o0 = View.on; View.on = function (e) { const r = o0.apply(this, arguments), t = this.F ? this.F.t : 0; if (e.type === 'sdwOut') { const a = this.F.act, A = a && a.sf; this.num(e.unit, null, 0, 'STRETCHED OUT', 'haste', Math.max(t + 1.1, A && A.m === 'in' ? a.t0 + A.bk + 0.5 : 0)); } if (e.type === 'sdwCoil') Sfx.play('sdwRasp', 0.05, { L: 0.5, g: 0.7 }); return r; }; for (const k in o0) View.on[k] = o0[k]; }
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('sidewinder'); });
if (typeof clbIcons === 'function') clbIcons(A => {
  A.sdwOut = { pal: { k: '#1c0e2a', d: '#64303a', t: '#e0ac78', l: '#ffecc4', y: '#f8c850', s: '#80607a' }, rows: ['............', '..k.........', '.ktkkk......', 'kttytdk.....', 'kltttddk....', '.kkkktddk...', '....kkttdk..', 'kkk..kktddk.', 'kdtkkkkttdk.', '.kttddttdk..', 's.kkttddk.ss', 'ssssskkkssss'] };
});
