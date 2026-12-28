'use strict';
// THE LAST ARCHER (area 6 act 2, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with hla.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { lastarcher: 'They' });
if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('lastarcher');
if (typeof sfkHook === 'function') {
  // the way it was going: down, and away from the side it came from
  const mk = (V, o, R) => { const no = o.b && typeof rfeOut === 'function' && rfeOut(o.b), a = View.F && View.F.act, S = (a && a.sf) || {}, f = S.from ? S.from[o.i || 0] : null, an = S.m === 'flat' ? 181 : f == null ? 270 : f > 0 ? 240 : 300; return o.put('hlaMark', { R: R * (no ? 0.55 : 1), a: an, life: no ? 0.3 : 0.5, seed: 4 + (o.i || 0) * 3 }); };
  sfkHook('lastarcher', { tones: ['#20398c', '#74a4ec', '#b4dcff', '#e6f6ff', '#ffffff'], drops: ['greenGlass', 'oldBunting', 'motherPearl', 'beachAmber'],
    note: 'Every arrow is a star out of the sky, and there are nine. An arrow that goes up comes down after the next turn, so be ready to block it. With no stars left they take half again as much.',
    tells: { hlaOne: 'A lone star shoots straight up', hlaThree: 'A cluster of stars shoots straight up', hlaLand: 'The star comes down on {T}', hlaRain: 'A shower of stars descends', hlaFlat: 'A star skims the sand toward {T}', hlaNone: 'There are no stars left to shoot', hlaAll: 'Every remaining star lights a single arrow' },
    shapes: { hlaLand: (V, o) => mk(V, o, 62), hlaRain: (V, o) => mk(V, o, 46), hlaFlat: (V, o) => mk(V, o, 58), hlaAll: (V, o) => mk(V, o, [54, 54, 56, 60, 40][Math.min(4, o.i || 0)]) },
    snd: {}, hits: { hlaRain: 3, hlaAll: 5 }, rhythm: { hlaLand: 3, hlaRain: 3, hlaFlat: 2, hlaAll: 3 } });
}
if (typeof ART !== 'undefined' && ART.lastarcher) {
  ART.lastarcher.hitWay = (a, b) => { const S = a.sf || {}, f = S.from && S.from[b.i]; return S.m === 'flat' ? { x: -1, y: 0 } : { x: f > 0 ? -0.6 : 0.6, y: 1 }; };
}
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('lastarcher'); });
if (typeof clbIcons === 'function') clbIcons(A => {
  A.hlaStar = { pal: { k: '#101a52', b: '#4c74e0', l: '#8cb8ff', w: '#ffffff' }, rows: ['.....kk.....', '....kwwk....', '....klwk....', '....klwk....', '.kkkblwbkkk.', 'kwwllwwllwwk', 'kwwllwwllwwk', '.kkkblwbkkk.', '....klwk....', '....klwk....', '....kwwk....', '.....kk.....'] };
  A.hlaMt = { pal: { k: '#101a52', d: '#4c4c78', s: '#dca884', h: '#fff0d8', o: '#9c6854' }, rows: ['............', '..k.k.k.....', '.khkhkhkk...', '.khkhkhkhk..', '.kskskskhk..', '.kskskskskk.', '.kssssssskhk', '.ksdddssskhk', '.kssdsssssk.', '..kssssssok.', '...kooooook.', '....kkkkkk..'] };
  A.hlaFall = { pal: { k: '#101a52', b: '#4c74e0', l: '#8cb8ff', w: '#ffffff' }, rows: ['..........kb', '.........kbb', '........kblk', '.......kblk.', '...k..kblk..', '..kwkkblk...', '..kwkbwk....', 'kkkwwwkk....', 'kwwwwwwwk...', 'kkkwwwkkk...', '..kkwk......', '...kk.......'] };
});
// it's quiet from when they let go till the last one's down
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); if (!(a && a.id === 'hlaAll' && a.sf && a.sf.fin)) return k; const S = a.sf, s = F.t - a.t0; return k * (s < S.go || s > S.TF + 0.9 ? 0.85 : s < S.TF ? 0.08 : 0.35); }; }
