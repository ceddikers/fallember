'use strict';
// NINE FACES (area 6 act 2, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with nfa.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { ninefaces: 'It' });
if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('ninefaces');
if (typeof sfkHook === 'function') {
  const mk = (V, o, b, R, a = 0, life = 0.56, n) => o.put('nfaMark', { b, R, a, life, n });
  sfkHook('ninefaces', { elite: true, tones: ['#3c0820', '#a01c38', '#e83c4c', '#ffa088', '#ffffff'], drops: ['greenGlass', 'oldBunting', 'motherPearl', 'beachAmber'],
    note: 'Each mask is a different fighter. Block the last hit of its move clean and that mask breaks. The fewer it has left, the weaker its last move is.',
    tells: { nfaBull: '{N} lowers its head and charges', nfaCrane: '{N} balances on one leg to stab {T}', nfaMantis: '{N} cuts with two sickles', nfaButcher: '{N} drags a cleaver over to {T}', nfaChild: '{N} skips around with two knives', nfaOld: '{N} approaches with a walking stick', nfaBare: '{N} feels for {T} with its hands', nfaFin: '{N} takes its mask off' },
    shapes: { nfaBull: (V, o) => mk(V, o, 0, 46, 0, 0.66), nfaCrane: (V, o) => mk(V, o, 1, o.i ? 44 : 38, o.i ? -38 : 6), nfaMantis: (V, o) => { const h = o.b && o.b.def ? o.b.def.nfaH : 0; return mk(V, o, 2, h === 2 ? 42 : 34, [0, 74, -34][h || 0], h === 2 ? 0.6 : 0.46); }, nfaButcher: (V, o) => mk(V, o, 3, o.i ? 44 : 38, o.i ? 4 : -72, 0.6), nfaChild: (V, o) => mk(V, o, 4, 37, 0, o.last ? 0.66 : 0.4, (o.i || 0) + 1), nfaOld: (V, o) => mk(V, o, 5, 52, 0, 0.8), nfaBare: (V, o) => o.put('nfaMark', { b: 4, R: 26, a: 0, n: 4, life: 0.46, T: ['#040309', '#0a0914', '#1e1a30', '#342e4c', '#5c5478'] }),
      nfaFin: (V, o) => { const d = (o.b && o.b.def) || {}; if (d.nfaAll) { const n = o.b.tgt && View.F ? View.F.units.filter(u => u.side === 'hero').indexOf(o.b.tgt) : 0; return mk(V, o, [0, 5, 1][Math.max(0, n) % 3], 56, 0, 0.9); } const b = NFA_OF[d.nfaL || 0]; return mk(V, o, b, [42, 38, 38, 40, 32, 46][b], [0, 6, -20, 0, 0, 0][b], 0.56); } },
    snd: {}, hits: { nfaCrane: 2, nfaMantis: 3, nfaButcher: 2, nfaChild: 5, nfaFin: 8 }, rhythm: { nfaBull: 3, nfaCrane: 3, nfaMantis: 3, nfaButcher: 3, nfaChild: 3, nfaOld: 3, nfaFin: 3 } });
}
if (typeof ART !== 'undefined' && ART.ninefaces) {
  // which way each one of them sends you
  ART.ninefaces.hitWay = (a, b) => { const d = b.def || {}, k = d.nfa; if (d.nfaAll) return { x: -0.7, y: 0.4 }; if (k === 'bull') return { x: -0.2, y: -1 }; if (k === 'crane') return d.nfaC ? { x: -0.4, y: 1 } : { x: -1, y: 0 }; if (k === 'mantis') return [{ x: -0.8, y: 0.3 }, { x: 0.6, y: -0.5 }, { x: -0.2, y: 1 }][d.nfaH || 0]; if (k === 'butcher') return d.nfaU ? { x: -1, y: 0 } : { x: 0, y: 1 }; if (k === 'child') return { x: -0.6, y: (d.nfaN || 0) & 1 ? -0.4 : 0.3 }; if (k === 'old') return { x: -1, y: -0.1 }; if (k === 'nine') return [{ x: 0, y: -1 }, { x: -1, y: 0.1 }, { x: -0.6, y: 0.8 }, { x: -0.3, y: 1 }, { x: -0.8, y: 0 }, { x: -1, y: 0.2 }][NFA_OF[d.nfaL || 0]]; return null; };
  ART.ninefaces.blurK = (v, t) => { const F = View.F, a = F && F.act, on = a && a.actor === v.u && a.sf && a.sf.fin ? 0 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3, d * 1.6); return v.sfBl; };
}
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('ninefaces'); });
if (typeof clbIcons === 'function') clbIcons(A => { A.nfaMask = { pal: { k: '#100e1c', w: '#ffffff', g: '#ccc0cc', d: '#8c7c98', r: '#e0243c' }, rows: ['...kkkkkk...', '..kwwrwwgk..', '.kwwwrwwwgk.', '.kwwwwwwwgk.', '.kkkwwwkkgk.', '.kwkkwkkwgk.', '.kwrwwwrwgk.', '.kwrwwwrwdk.', '..kwwwwrdk..', '..kgwwwgdk..', '...kgwgdk...', '....kkkk....'] }; });
