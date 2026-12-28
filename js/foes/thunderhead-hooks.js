'use strict';
// THE THUNDERHEAD (area 6 act 3, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with tdh.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { thunderhead: 'They' });
if (typeof sfkHook === 'function') {
  const no = o => (o.b && typeof rfeOut === 'function' && rfeOut(o.b) ? 0.6 : 1), D = o => (o.b && o.b.def) || {}, sd = o => 3 + (o.i || 0) * 5, puff = (o, R, x) => o.put('tdhPuff', Object.assign({ R: R * no(o), fy: o.fy, life: 0.62 * (0.4 + 0.6 * no(o)), seed: sd(o) }, x)), wet = (o, R) => o.put('tdhWet', { R: R * no(o), fy: o.fy, life: 0.6, seed: sd(o) });
  sfkHook('thunderhead', { elite: true, tones: ['#2c3c7c', '#6c82ba', '#d4ccca', '#fce2b0', '#ffffff'], drops: ['marramGrass', 'larkFeather', 'lightningGlass', 'morningSand'],
    note: 'Each attack uses up some of the cloud behind them, and blocking every hit of one clean uses up more. The bigger the cloud, the harder and slower it hits. When it is gone they take half again as much damage until their next turn, and they spend that turn getting it back.',
    tells: { tdhFist: 'The cloud comes down on {T}', tdhStep: 'They walk up the cloud and step on {T}', tdhWall: 'The cloud leans on all of you', tdhRain: 'It rains itself out over you', tdhGather: 'They breathe in, and the cloud comes back', tdhWeather: 'The sky makes a fist over all of you' },
    shapes: { tdhFist: (V, o) => o.put('tdhNone', { life: 0.1 }), tdhStep: (V, o) => o.put('tdhNone', { life: 0.1 }), tdhWall: (V, o) => puff(o, 40 + 6 * (D(o).tdhI || 0), { w: 1 }), tdhRain: (V, o) => wet(o, o.i === 4 ? 40 : 30), tdhWeather: (V, o) => (D(o).tdhI === 4 ? puff(o, 72) : D(o).tdhI ? wet(o, 42) : o.put('tdhNone', { life: 0.1 })) },
    snd: {}, hits: { tdhStep: 2, tdhWall: 3, tdhRain: 5, tdhWeather: 5 }, rhythm: { tdhFist: 3, tdhStep: 3, tdhWall: 3, tdhRain: 3, tdhWeather: 3 } });
}
if (typeof ART !== 'undefined' && ART.thunderhead) {
  // it comes down on you, or it leans on you
  ART.thunderhead.hitWay = (a, b) => { const S = a.sf || {}, D = b.def || {}; if (S.m === 'wall' || (S.m === 'sky' && D.tdhI < 4)) return { x: -1, y: 0.1 }; return { x: -0.35, y: 1 }; };
}
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('thunderhead'); });
// on the map: them, and what's behind them
if (typeof destBust === 'function') {
  const b0 = destBust, done = {}; destBust = function (k, W, H) {
    if (k !== 'thunderhead') return b0.apply(this, arguments); const id = W + ',' + H; if (done[id]) return done[id]; const p = b0.apply(this, arguments); if (!p || !p.width) return p;
    const c = document.createElement('canvas'), f = H / 178, g = c.getContext('2d'); c.width = W; c.height = H; if (TDT.bay == null) tdhNeed(); g.imageSmoothingEnabled = false; tdhCloud(g, tdhMount(0, 0, 4, 0).map(l => [W * 0.42 + l[0] * f * 0.86, H * 0.98 + l[1] * f * 0.86, l[2] * f, l[3] * f * 0.94, l[4], l[5], l[6], l[7]]), 0, { key: 'bust', v0: 2.3, b: [0, 0, W, H] });
    g.globalCompositeOperation = 'destination-out'; const q = g.createLinearGradient(0, H * 0.7, 0, H); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.drawImage(p, -Math.round(W * 0.14), 0); return (done[id] = c);
  };
}
if (typeof clbIcons === 'function') clbIcons(A => {
  const pal = { k: '#141a3c', d: '#3c5090', m: '#8098cc', l: '#d8e0f4', w: '#ffffff', y: '#fce08c', o: '#f4a83c' };
  // there's some left, and there isn't
  A.tdhCloud = { pal, rows: ['............', '....kkkk....', '...kwwwlk...', '.kkkwwllkk..', 'kwwwwwlllmk.', 'kwwwwllllmmk', 'kllwlllmmmmk', 'kmlllmmmmmdk', '.kmmmmmmddk.', '..kkkkkkkk..', '............', '............'] };
  A.tdhOut = { pal, rows: ['.....y......', '.y...y...y..', '..y.....y...', '....ooo.....', '...oyyyo....', 'yy.oywyo.yy.', '...oyyyo....', '....ooo.....', '..y.....y...', '.y...y...y..', '.....y......', '............'] };
});
// the wind stops, and so does nearly everything else. And it's quiet where you end up
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); if (!(a && a.id === 'tdhWeather' && a.sf && a.sf.fin)) return k; const S = a.sf, s = F.t - a.t0; return k * (s < 0.4 ? 1 : s < S.in0 + 0.6 ? 0.2 : s < S.come ? 1 : s < S.T[4] - 0.4 ? 0.7 : s < (S.cl ? S.T[4] + 0.1 : S.T[4] + 0.5) ? 0.3 : S.cl ? 1 : s < S.sun + 0.6 ? 0.25 : 0.9); }; }
