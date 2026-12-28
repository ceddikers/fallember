'use strict';
// THE STRUCK (area 6 act 2, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with skk.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { struck: 'It' });
if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('struck');
if (typeof sfkHook === 'function') {
  const mk = (V, o, R) => { const no = o.b && typeof rfeOut === 'function' && rfeOut(o.b), i = o.i || 0; return o.put('skkFern', { R: R * (no ? 0.5 : 1), a: 200 + 47 * i, life: no ? 0.36 : 0.62, seed: 5 + i * 11 }); }, big = o => { const d = (o.b && (o.b.def || o.b)) || {}; return d.skk === 'hit' || d.skk === 'burn' ? 46 : d.skk === 'out' ? 36 : d.skk === 'tree' ? 32 : 36; };
  sfkHook('struck', { tones: ['#2c1054', '#8c3cec', '#c480ff', '#ecccff', '#ffffff'], drops: ['greenGlass', 'oldBunting', 'motherPearl', 'beachAmber'],
    note: 'Every tree of glass on the beach adds a hit to its next move. Block the last hit clean and the tree it came from breaks. With three of them up it uses them all.',
    tells: { skkHit: 'The lightning goes for {T}', skkGo: 'It turns into lightning', skkUnder: 'The lightning runs under the sand', skkAll: 'The lightning goes back up' },
    shapes: { skkHit: (V, o) => mk(V, o, big(o)), skkGo: (V, o) => mk(V, o, big(o)), skkUnder: (V, o) => mk(V, o, big(o)), skkAll: (V, o) => mk(V, o, o.last ? 56 : 34) },
    snd: {}, hits: { skkHit: 2, skkGo: 3, skkUnder: 4, skkAll: 6 }, rhythm: { skkHit: 3, skkGo: 3, skkUnder: 3, skkAll: 3 } });
}
if (typeof ART !== 'undefined' && ART.struck) ART.struck.hitWay = (a, b) => { const S = a.sf || {}, d = b.def || b, k = d.skkT; if (d.skk === 'under') return { x: 0, y: -1 }; if (d.skk === 'tree' && k >= 0) return { x: b.tgt && SKK_SPOT[k][0] < b.tgt.x ? 1 : -1, y: 0 }; if (S.m === 'go') return { x: S.side ? -1 : 1, y: 0 }; return { x: -1, y: 0 }; };
// it takes the whole sky, twice
if (typeof View !== 'undefined') { const h0 = View.sceneHide; View.sceneHide = function (F, t) { const z = h0 ? h0.apply(this, arguments) || 0 : 0, a = F && F.act; if (!(a && a.id === 'skkAll' && a.sf && a.sf.fin) || F.over) return z; const S = a.sf, s = t - a.t0, on = (x, y) => Math.min(smooth(clamp((s - x) / 0.35, 0, 1)), 1 - smooth(clamp((s - y) / 0.35, 0, 1))); return Math.max(z, on(S.up - 0.5, S.gr + 1.5), on(S.dk + 0.1, S.TF + 0.9)); }; }
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); if (!(a && a.id === 'skkAll' && a.sf && a.sf.fin)) return k; const S = a.sf, s = F.t - a.t0; return k * (s < 0.4 || s > S.TF + 1.4 ? 0.85 : s < S.up ? 0.4 : s < S.gr ? 0.06 : s < S.dk ? 0.34 : s < S.al ? 0.06 : 0.24); }; }
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('struck'); });
if (typeof clbIcons === 'function') clbIcons(A => {
  A.skkTree = { pal: { k: '#1a0e3c', v: '#8c3cec', l: '#c49cf4', w: '#ffffff', s: '#a4807e' }, rows: ['..k......k..', '.kwk.kk.kwk.', '..klkwkklk..', '.kkklwkvkkk.', 'kwlkkwkkklwk', '.kkvlwlvvkk.', '...kkwlkk...', '....klwk....', '....kvwk....', '....klwk....', '..kksvwskk..', '..ssssssss..'] };
});
