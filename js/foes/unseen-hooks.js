'use strict';
// THE UNSEEN (area 6 act 2, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with usn.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { unseen: 'They' });
if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('unseen');
if (typeof sfkHook === 'function') {
  // which way each cut goes, on the way out of whoever it's in
  const mk = (V, o, R, a, x = {}) => { const no = o.b && typeof rfeOut === 'function' && rfeOut(o.b); return o.put('usnMark', Object.assign({ R: R * (no ? 0.55 : 1), a, life: no ? 0.3 : 0.52, seed: 4 + (o.i || 0) * 3, on: o.b && o.b.def && o.b.def.usnI == null && V.of && View.F && View.F.act ? V.of(View.F.act.actor) : null }, x)); };
  sfkHook('unseen', { tones: ['#33264c', '#8c6278', '#e8b890', '#fff2d0', '#ffffff'], drops: ['greenGlass', 'oldBunting', 'motherPearl', 'beachAmber'],
    note: 'You cannot see them, but their shadow and their footprints are real. Any hit makes sand stick to them, and then they take half again as much. They stop, and some time after that they cut.',
    tells: { usnStep: 'Footprints come straight at {T}', usnBack: 'Footprints circle behind {T}', usnSea: 'Something runs through the water', usnAll: 'Footprints come from everywhere' },
    shapes: { usnStep: (V, o) => mk(V, o, 66, 200), usnBack: (V, o) => mk(V, o, o.i ? 60 : 50, o.i ? -7 : 188), usnSea: (V, o) => mk(V, o, 52, o.i === 1 ? -5 : 185, { P: typeof USN_WP !== 'undefined' ? USN_WP : null }), usnAll: (V, o) => mk(V, o, [54, 58, 62, 70, 88][o.i || 0] || 60, [200, 262, 188, 190, 212][o.i || 0] || 200) },
    snd: {}, hits: { usnBack: 2, usnSea: 3, usnAll: 5 }, rhythm: { usnStep: 3, usnBack: 3, usnSea: 3, usnAll: 3 } });
}
if (typeof ART !== 'undefined' && ART.unseen) {
  ART.unseen.hitWay = (a, b) => { const S = a.sf || {}, d = b.def || {}; if (S.m === 'back') return b.i ? { x: 1, y: -0.1 } : { x: -1, y: 0 }; if (S.m === 'sea') return { x: b.i === 1 ? 1 : -1, y: -0.1 }; if (d.usnI === 1) return { x: 0.2, y: 1 }; return { x: -1, y: 0.2 }; };
}
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('unseen'); });
if (typeof clbIcons === 'function') clbIcons(A => {
  // two prints and nobody in them. And half of somebody
  A.usnNot = { pal: { k: '#1c1238', d: '#5c4060', l: '#d89c78', w: '#fff0d0' }, rows: ['............', '......kkk...', '.....kdddk..', '.....kdddl..', '......kdl...', '.kkk...k....', 'kdddk.kdl...', 'kdddl..l....', '.kdl........', '..k.........', '.kdl........', '..l.........'] };
  A.usnSand = { pal: { k: '#1c1238', d: '#8c6278', g: '#e8b890', w: '#fff2d0' }, rows: ['.....kkk....', '....kggwk.g.', '....kdggk.w.', '.....kgk.g..', '...kkggwk...', '..kg.dggwkg.', '..k.g.dgk.w.', '....g.kgg...', '...g..kdwk..', '..k..g.kgk..', '.kd....kdwk.', '.k..g..kkkk.'] };
});
// it gets quiet once they've all stopped, and stays quiet till the last of it
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); if (!(a && a.id === 'usnAll' && a.sf && a.sf.fin)) return k; const S = a.sf, s = F.t - a.t0; return k * (s < S.gone || s > S.Z + 0.4 ? 0.85 : s < S.hush ? 0.5 : s < S.TF ? 0.07 : 0.4); }; }
