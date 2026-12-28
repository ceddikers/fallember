'use strict';
// THE COLOSSUS NOBODY'S SEEN (area 6 act 2, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with clo.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { colossus: 'It' });
if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('colossus');
if (typeof sfkHook === 'function') {
  const mk = (V, o, R, life = 0.5) => { const no = o.b && typeof rfeOut === 'function' && rfeOut(o.b); return o.put('cloMark', { R: R * (no ? 0.6 : 1), life: life * (no ? 0.6 : 1), n: R > 60 ? 12 : 9, seed: 4 + (o.i || 0) * 4 }); };          // (stopped: not much of it)
  sfkHook('colossus', { elite: true, tones: ['#241a3c', '#8a6070', '#e8b890', '#ffe0b4', '#ffffff'], drops: ['greenGlass', 'oldBunting', 'motherPearl', 'beachAmber'],
    note: 'You can only hit the part of it that is down here. Its foot takes a quarter less, and its knee takes half again as much. It moves to another place every turn.',
    tells: { cloStep: 'The sand dries out around {T}', cloFing: 'Five fingers come down around {T}', cloAir: 'It breathes in', cloWalk: 'It walks right over you', cloFin: 'A giant hand comes up out of the sand' },
    shapes: { cloStep: (V, o) => mk(V, o, 74, 0.6), cloFing: (V, o) => mk(V, o, [34, 36, 38, 40, 56][o.i || 0] || 40, 0.4), cloAir: (V, o) => o.put('cloPart', { R: 40, life: 0.46, T: o.b && (o.b.cloA != null ? o.b.cloA : (o.b.def || {}).cloA) ? CLO_WTR : null, seed: 5 + (o.i || 0) }), cloWalk: (V, o) => mk(V, o, 58 + 5 * (o.i || 0)), cloFin: (V, o) => { const h = o.b ? (o.b.cloH != null ? o.b.cloH : (o.b.def || {}).cloH) : 0; return mk(V, o, [52, 56, 60, 66, 82][h] || 56, h > 2 ? 0.8 : 0.5); } },
    snd: {}, hits: { cloFing: 5, cloAir: 2, cloWalk: 3, cloFin: 5 }, rhythm: { cloStep: 3, cloFing: 3, cloAir: 3, cloWalk: 3, cloFin: 3 } });
}
if (typeof ART !== 'undefined' && ART.colossus) {
  // down, most of the time
  ART.colossus.hitWay = (a, b) => { const S = a.sf || {}, g = k => (b[k] != null ? b[k] : (b.def || {})[k]); if (S.m === 'air') return { x: -1, y: -0.3 }; if (S.m === 'fing') return g('cloF') === 4 ? { x: 0.6, y: 1 } : { x: [-0.7, -0.4, 0.2, 0.5][g('cloF')] || 0, y: 1 }; if (S.m === 'walk') return { x: g('cloS') % 2 ? 0.6 : -0.6, y: 1 }; return { x: 0, y: 1 }; };
}
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('colossus'); });
if (typeof clbIcons === 'function') clbIcons(A => {
  const pal = { k: '#1c1238', d: '#5c4060', g: '#d89c78', l: '#fcdcac', w: '#fff8e0' };
  // which part of it is down here. Its foot, its hand, its knee
  A.cloFoot = { pal, rows: ['.......kkkk.', '......kldlk.', '......kl.lk.', '......kl.lk.', '......kl.lk.', '.....kl..lk.', '..kkkl...lk.', '.klll....lk.', 'kld......lk.', 'klglglglllk.', '.kkkkkkkkk..', '...g..g.....'] };
  A.cloHand = { pal, rows: ['....kkkk....', '...klddlk...', '..kl....lk..', '.kl......lk.', 'kl.l.ll.l.lk', 'klklkllklklk', 'klklkllklk.k', '.kklkllklk..', '...lkllkl...', '...kkllkk...', '.g..kllk..g.', '.....kk.....'] };
  A.cloKnee = { pal, rows: ['.....kkkkk..', '....kl..dlk.', '...kl...dlk.', '...kl..dlk..', '..kl...dlk..', '..kl..dlk...', '.klw...lkkkk', '.kwwl...lllk', '.kwwl..d...k', '.klwllllllk.', '..kkkkkkkk..', '...g..g..g..'] };
});
// it's a fist, and it's very quiet
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); if (!(a && a.id === 'cloFin' && a.sf && a.sf.fin)) return k; const S = a.sf, s = F.t - a.t0; return k * (s < S.fist - 0.3 || s > S.TF + 1.8 ? (s > S.dig ? 0.72 : 0.9) : s < S.TF ? 0.08 : 0.4); }; }
// the small picture on the map: a foot. It's all there is to see of it from up close
if (typeof a6Bust === 'function') a6Bust('colossus', () => { const A = ART.colossus, st = {}; A.draw(Object.assign({}, A.poses[A.rest]), st, {}); return { c: st.c, x: 4, y: st.h - 132, w: Math.min(175, st.w - 4), h: 132, n: 3, sm: true, up: 8 }; });
