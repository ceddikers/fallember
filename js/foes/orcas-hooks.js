'use strict';
// THE ORCAS (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with orc.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { orcas: 'They' });
if (typeof sfkHook === 'function') {
  sfkHook('orcas', { tones: ORC_F5, drops: ['netCork', 'raceRibbon', 'holedStone', 'starterBell'], note: 'Miss the block on a wave and you\'re off the boat. Your next turn goes on climbing back. Before that, any friend can press C on their own turn and pull you out for free. Then you lose nothing.',
    tells: { orcWave: '{N} make a wave', orcTail: 'A tail slams down on {T}', orcAcross: '{N} leap over the deck', orcTop: '{N} drop the whole sea on everyone' },
    shapes: { orcWave: (V, o) => o.put('orcSurf', { R: o.i ? 62 : 54, dir: 1 }), orcTail: ['orcFlat', { R: 74, life: 0.62 }], orcAcross: (V, o) => o.put('orcBow', { R: o.i ? 58 : 68, dir: o.i ? -1 : 1, a: o.i ? 0.1 : 0.5 }), orcTop: (V, o) => { const d = o.b && o.b.def; return d && d.orcA != null ? o.put('orcBow', { R: 62, dir: d.orcA ? -1 : 1, a: d.orcA ? 0.3 : 0.6 }) : o.put('orcSurf', { R: d && d.orcD ? 50 : 38, dir: 1, life: d && d.orcD ? 0.62 : 0.5 }); } },
    snd: { orcWave: 'fhWater', orcTail: 'fhClub', orcAcross: 'fhClub', orcTop: 'fhWater' }, hits: { orcWave: 2, orcTail: 1, orcAcross: 2, orcTop: 4 } });
}
if (typeof clbIcons === 'function') clbIcons(A => { A.orcSea = { pal: { h: '#ffe0c0', d: '#3c2430', w: '#ffffff', b: '#6cc4d8', s: '#24688c' }, rows: ['..ddd..', '..dhh..', 'h.hhh.h', '.hhhhh.', 'w.hhh.w', 'bwbwbwb', 'sbbsbbs'] }; });
// which way each one throws you: over to the left and up when he comes at you, down when it's from on top
if (typeof ART !== 'undefined' && ART.orcas) ART.orcas.hitWay = (a, b) => { const d = b.def || {}; return d.orcT ? { x: -0.25, y: 1 } : d.orcA === 1 ? { x: 1, y: 0.35 } : d.orcA === 0 ? { x: -0.7, y: 0 } : d.orcC ? { x: -0.35, y: 0.9 } : { x: -1, y: 0.1 }; };
// (whatever takes a while to paint is painted a bit at a time, before it's wanted. And whoever's off the boat gets turned over by the water)
if (typeof View !== 'undefined') { const g0 = View.tagOf; View.tagOf = function (v) { const r = g0.apply(this, arguments); if (!v || !v.u) return r; if (orcIs(v.u) && !v.u.down) try { orcWork(); } catch (e) { if (!orcWork.no) { orcWork.no = 1; console.error(e); } } else if (v.u.side === 'hero' && (v.u.orcSea || v.orcBk) && v.orcAt && v.p) { const o = v.orcAt; v.p.roll = o.roll || 0; v.p.piv = 18; if (o.W != null) v.clipY = o.W; v.shK = o.x > orcEdge(o.y) - 4 ? 0 : 1; v.orcSh = true; } else if (v.orcSh) { v.orcSh = false; v.shK = null; } return r; }; for (const k in g0) View.tagOf[k] = g0[k]; }
// ---------------------------------------------------------------- the key: pull them out
const orcMenu = () => {
  const M = Menu, key = c => c === 'KeyC' || (App.padUsed && c === 'KeyA'), can = () => App.F && (M.mode === 'main' || M.mode === 'target') && orcCan(App.F, App.F.turn); const kk = M.key; M.key = function (c) { if (key(c) && can()) { orcPull(App.F); Sfx.play('ok'); return true; } return kk.apply(this, arguments); };
  const cl = M.click; M.click = function (x, y, b) { const R = this.orcR; if (b === 0 && R && x >= R[0] && x < R[0] + R[2] && y >= R[1] && y < R[1] + R[3] && can()) { orcPull(App.F); Sfx.play('ok'); return; } return cl.apply(this, arguments); };
  const dr = M.draw; M.draw = function (t) {
    const r = dr.apply(this, arguments), h = can(); this.orcR = null; if (!h) return r; const v = View.of(h), o = v && v.orcAt; if (!v || !o || !o.in) return r; const p = View.toUI(v.x, v.y - 40), x = clamp(p.x, 30, AW - 74), y = clamp(p.y, 24, AH - 60) + Math.round(1.5 * Math.sin((App.wall || t) * 4)); cueKey(x, y, 15, { letter: App.padUsed ? (typeof PAD_NAME !== 'undefined' ? PAD_NAME.KeyA : 'LT') : 'C', next: true }); uiText('PULL OUT', x + 14, y + 4, { color: HY.gold, edge: 'line' }); this.orcR = [x - 11, y - 9, 70, 19]; Tips.add(...this.orcR, 'PULL OUT', 'Pull ' + h.name + ' out of the water. It doesn\'t use the turn up, and they don\'t lose theirs.'); return r;
  };
};
if (typeof document !== 'undefined') { if (typeof Menu !== 'undefined') orcMenu(); else document.addEventListener('DOMContentLoaded', () => { if (typeof Menu !== 'undefined') orcMenu(); }); }
