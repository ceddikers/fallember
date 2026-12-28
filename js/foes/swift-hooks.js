'use strict';
// THE SWIFT (area 6 act 2, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with swt.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { swift: 'She' });
if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('swift');
if (typeof sfkHook === 'function') {
  const st = (V, o, R, a = 180, life = 0.44) => o.put('swtStar', { R, a, life, seed: 4 + (o.i || 0) * 3 });
  sfkHook('swift', { elite: true, tones: ['#0e3454', '#2c8488', '#7cd8c0', '#d8fff0', '#ffffff'], drops: ['greenGlass', 'oldBunting', 'motherPearl', 'beachAmber'],
    note: 'The hit comes first, then her, then the sound. Every move the three get further apart. After her third she waits for the sound to catch up, and she takes half again as much till her next turn.',
    tells: { swtHit: '{N} is gone before you see her move', swtBack: '{N} runs through {T} and back', swtAll: '{N} races back and forth through you', swtStill: '{N} looks at {T}', swtFin: '{N} scratches a line in the sand' },
    shapes: { swtHit: (V, o) => st(V, o, 60, 172, 0.56), swtBack: (V, o) => st(V, o, o.i ? 58 : 48, o.i ? 4 : 176, o.i ? 0.56 : 0.42), swtAll: (V, o) => st(V, o, 48, o.b && o.b.tgt && o.i && o.b.tgt.x > 230 ? 10 : 178, 0.46), swtStill: (V, o) => st(V, o, 72, 172, 0.7), swtFin: (V, o) => { const d = (o.b && o.b.def) || {}; return st(V, o, d.swtAll ? 66 : 56, d.swtAll ? 140 : [172, 20, 60, 120, 90][d.swtI || 0], d.swtAll ? 0.8 : 0.5); } },
    snd: {}, hits: { swtBack: 2, swtAll: 3, swtFin: 8 }, rhythm: { swtHit: 3, swtBack: 3, swtAll: 3, swtStill: 3, swtFin: 3 } });
}
if (typeof ART !== 'undefined' && ART.swift) {
  // you go the way she was going
  ART.swift.hitWay = (a, b) => { const d = b.def || {}, k = d.swt; if (d.swtAll) return { x: -1, y: -0.2 }; if (k === 'back') return { x: 1, y: -0.1 }; if (k === 'fin') return [{ x: -1, y: 0 }, { x: 1, y: -0.2 }, { x: 0.5, y: -0.8 }, { x: -0.6, y: 0.8 }, { x: 0, y: 1 }][d.swtI || 0]; return { x: -1, y: 0 }; };
}
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('swift'); });
if (typeof clbIcons === 'function') clbIcons(A => {
  A.swtGap = { pal: { k: '#0c1830', d: '#18546c', t: '#2c8488', l: '#7cd8c0', w: '#ffffff' }, rows: ['............', '..........kk', '.......kkkwk', '....kkktllwk', '.kkktllwwwk.', 'kwwwwwwwkk..', 'kwwwwwwwkk..', '.kkktllwwwk.', '....kkktllwk', '.......kkkwk', '..........kk', '............'] };
  A.swtWait = { pal: { k: '#0c1830', d: '#b87c98', t: '#ffe0d0', w: '#ffffff' }, rows: ['............', '....kk...kk.', '...kwk..kwwk', '..kwk..kwtk.', '.kwtk.kwtk..', '.kwk..kwk...', '.kwk..kwk...', '.kwtk.kwtk..', '..kwk..kwtk.', '...kwk..kwwk', '....kk...kk.', '............'] };
});
// in the last one there's nothing to hear. Not the music either, till it all gets here at once
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); return a && a.id === 'swtFin' && a.sf && a.sf.fin ? k * (F.t < a.t0 + a.sf.go - 0.12 || F.t > a.t0 + a.sf.TF + 1.4 ? 0.8 : F.t < a.t0 + a.sf.TF - 1.1 ? 0.04 : 0.32) : k; }; }
