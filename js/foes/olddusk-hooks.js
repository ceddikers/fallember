'use strict';
// THE OLD DUSKWING (area 6 act 3, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with odw.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { olddusk: 'It' });
if (typeof sfkHook === 'function') {
  const no = o => (o.b && typeof rfeOut === 'function' && rfeOut(o.b) ? 0.62 : 1), D = o => (o.b && o.b.def) || {}, sd = o => 5 + (o.i || 0) * 7;
  const rake = (V, o, m, R = 58) => o.put('odwRake', { R: R * no(o), m, life: 0.6, seed: sd(o) });
  sfkHook('olddusk', { elite: true, tones: ['#3c1030', '#b84c34', '#f8ac5c', '#ffe8a0', '#ffffff'], drops: ['marramGrass', 'larkFeather', 'lightningGlass', 'morningSand'],
    note: 'It flies into the sun, and then all you can see is its shadow on the grass. Block when the shadow gets to you. Swords do less damage while it is in the air. Break it and it has to land.',
    tells: { odwOver: 'Its shadow comes down the hill at {T}', odwBack: 'It goes over, and comes back from behind', odwUsed: 'Its feathers come the way it hung them', odwWings: 'It stands in front of the sun and beats', odwSun: 'It comes out of the sun, over all of you' },
    shapes: { odwOver: (V, o) => rake(V, o, 1), odwBack: (V, o) => rake(V, o, o.i ? -1 : 1, 54), odwUsed: (V, o) => { const g = o.u, i = o.i || 0; return o.put('odwPlume', { R: (i === 4 ? 60 : 46) * no(o), a: g && typeof ODW_HANG !== 'undefined' ? Math.atan2(g.y - 24 - ODW_HANG[i % 5][1], g.x + 4 - ODW_HANG[i % 5][0]) : 2.6, life: 0.5, seed: sd(o) }); }, odwWings: (V, o) => o.put('odwGust', { R: (o.i === 2 ? 60 : 54) * no(o), fy: o.fy, life: 0.6, seed: sd(o) }),
      odwSun: (V, o) => { const m = D(o).odwM; return m === 'over' ? rake(V, o, 1, 70) : m === 'back' ? rake(V, o, -1, 66) : m === 'tail' ? o.put('odwLash', { R: 62 * no(o), life: 0.62, seed: sd(o) }) : m === 'wind' ? o.put('odwGust', { R: 48 * no(o), fy: o.fy, life: 0.42, seed: sd(o) }) : o.put('odwGust', { R: 68 * no(o), fy: o.fy, life: 0.85, seed: sd(o), ert: 0.55 }); } },
    snd: {}, hits: { odwBack: 2, odwUsed: 5, odwWings: 3, odwSun: 5 }, rhythm: { odwOver: 3, odwBack: 3, odwUsed: 3, odwWings: 3, odwSun: 3 } });
}
if (typeof ART !== 'undefined' && ART.olddusk) {
  // along the ground, away from wherever it came from
  ART.olddusk.hitWay = (a, b) => { const m = (b.def || {}).odwM; return m === 'back' ? { x: 1, y: -0.2 } : m === 'tail' ? { x: -0.5, y: 0.9 } : m === 'it' ? { x: -1, y: -0.6 } : m === 'used' ? { x: -1, y: 0.3 } : { x: -1, y: -0.15 }; };
  // its picture: the neck and the head, with the wing behind them. It never stands the same way twice, so it's drawn for this
  // its head, for the turn order: the sprite's own is so small that made smaller again there's nothing left of it
  if (typeof Portraits !== 'undefined') { const d0 = Portraits.draw; Portraits.draw = function (u, x, y, s) { if (!u || u.kind !== 'olddusk') return d0.apply(this, arguments); const g = UI.g, sm = g.imageSmoothingEnabled, sq = g.imageSmoothingQuality; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(odwOpenPad(), 157, 73, 96, 96, x, y, s, s); g.imageSmoothingEnabled = sm; g.imageSmoothingQuality = sq; }; }
  if (typeof a6Bust === 'function') a6Bust('olddusk', () => { const R = odwOpenPad(); return { c: R, x: 96, y: 40, w: 250, h: 190 }; });
}
function odwOpenPad() { const R = odwPad('p'); if (!R.done) { R.done = true; R.col.fill(0); R.id.fill(0); odwInto(R, odwRig(Object.assign({}, ODW_POSES.wide, { wa: 18, jw: 0.6, tm: 0 })), { x: 330, y: 170, S: 1.3, sun: { x: 440, y: 60 }, li: 1.1 }); R.g.putImageData(R.img, 0, 0); } return R.c; }
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('olddusk'); });
// it's out there somewhere, and there isn't a sound
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); if (!(a && a.id === 'odwSun' && a.sf && a.sf.fin)) return k; const S = a.sf, s = F.t - a.t0; return k * (s < 0.9 ? 1 : s < S.sp + 0.8 ? 0.35 : s < S.T[0] - 0.8 ? 0.7 : s < S.top - 0.3 ? 1 : s < S.dr + 0.3 ? 0.12 : s < S.T[4] + 0.6 ? 0.6 : s < S.hm ? 0.3 : 0.9); }; }
