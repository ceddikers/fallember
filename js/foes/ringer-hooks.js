'use strict';
// THE RINGER (area 6 act 3, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What he is hooked into, loaded last. Names of his own start with rgr.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { ringer: 'He' });
if (typeof sfkHook === 'function') {
  const pr = (V, o, R, T, life = 0.62) => { const no = o.b && typeof rfeOut === 'function' && rfeOut(o.b); return o.put('rgrPrint', { R: R * (no ? 0.62 : 1), T, fy: o.fy, life: life * (no ? 0.6 : 1), seed: 5 + (o.i || 0) * 7 }); };          // (stopped: not much of it)
  sfkHook('ringer', { elite: true, tones: ['#1e4a4c', '#a87838', '#dcac50', '#fce498', '#ffffff'], drops: ['marramGrass', 'larkFeather', 'lightningGlass', 'morningSand'],
    note: 'The bell he rings goes on sounding after his turn, and the next one has one more hit in it. Hit him with a skill that costs 2 Focus or more, or an ultimate, while it is ringing. It stops, and he loses his next turn.',
    tells: { rgrOne: "He rings a bell that isn't there", rgrUnder: 'A bell comes down over {T}', rgrBeam: 'He hits {T} with the beam', rgrTwo: 'He rings one low and one high', rgrLost: "He can't hear it any more", rgrSky: 'He rings the sky over all of you' },
    shapes: { rgrOne: (V, o) => pr(V, o, [54, 48, 43, 39, 36][o.i || 0] || 40, (o.i || 0) > 1 ? RGR_OLD : RGR_HOT), rgrUnder: (V, o) => pr(V, o, [60, 56, 48, 42][o.i || 0] || 48, (o.i || 0) > 1 ? RGR_OLD : RGR_HOT, 0.7), rgrBeam: (V, o) => o.put('rgrButt', { R: 62, life: 0.6, seed: 9 }), rgrTwo: (V, o) => { const w = o.b ? (o.b.def || {}).rgrW : 1; return pr(V, o, w ? 52 : 34, w ? RGR_HOT : ['#8c6820', '#dcb84c', '#fcec9c', '#ffffe0', '#ffffff'], w ? 0.62 : 0.5); }, rgrSky: (V, o) => { const D = (o.b && o.b.def) || {}; return D.rgrEnd ? o.put('rgrScoop', { R: 62, fy: o.fy, life: 0.8, seed: 13 }) : o.put('rgrCrush', { R: [50, 46, 42, 38, 35][D.rgrI || 0] * (o.b && typeof rfeOut === 'function' && rfeOut(o.b) ? 0.6 : 1), T: (D.rgrI || 0) > 2 ? RGR_OLD : RGR_HOT, fy: o.fy, life: 0.5, seed: 5 + (o.i || 0) * 7 }); } },
    snd: {}, hits: { rgrOne: 3, rgrUnder: 2, rgrTwo: 4, rgrSky: 6 }, rhythm: { rgrOne: 3, rgrUnder: 3, rgrBeam: 3, rgrTwo: 3, rgrSky: 3 } });
}
if (typeof ART !== 'undefined' && ART.ringer) {
  // down, most of the time. The beam's straight through, and the edge of the sky takes you with it
  ART.ringer.hitWay = (a, b) => { const S = a.sf || {}, D = b.def || {}; if (S.m === 'beam') return { x: -1, y: -0.12 }; if (D.rgrEnd) return { x: -1, y: -0.5 }; return { x: D.rgrI % 2 ? 0.3 : -0.3, y: 1 }; };
}
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('ringer'); });
if (typeof clbIcons === 'function') clbIcons(A => {
  const pal = { k: '#1a1322', d: '#4c342c', g: '#a87838', l: '#fce498', w: '#ffffff', v: '#3a746a', V: '#8cc4a0', r: '#d04838' };
  // it's still going. And it isn't
  A.rgrRing = { pal, rows: ['.....kk.....', '....kllk....', '...klgVgk...', '.w.kgvVgk.w.', 'w..klgVgk..w', 'w..kgvVgk..w', 'w..klgVgk..w', '.wkgvgVggkw.', '..kgggllgk..', '.kkkkkkkkkk.', '.....dd.....', '............'] };
  A.rgrOut = { pal: Object.assign({}, pal, { d: '#5c4a50', g: '#8c7868', v: '#48585c', V: '#74847c', r: '#ff5a48' }), rows: ['.....kk.....', 'r...kddk....', 'rr.kdgVdk...', '.rrkdvVdk...', '..rrdgVdk...', '...rrvVdk...', '...krrVdk...', '..kdvrrddk..', '..kdddrrdk..', '.kkkkkkrrkk.', '.....dd.rr..', '.........rr.'] };
});
// the sky's been hit, and there's nothing else to hear
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); if (!(a && a.id === 'rgrSky' && a.sf && a.sf.fin)) return k; const S = a.sf, s = F.t - a.t0; return k * (s < 3.6 ? 0.8 : s < S.TS ? 0.3 : s < S.T[4] + 0.6 ? 0.5 : s < S.TF ? 0.1 : s < S.TF + 1.6 ? 0.45 : 0.9); }; }
