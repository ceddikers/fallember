'use strict';
// THE LEGION (area 6 act 2, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with lgn.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { legion: 'They' });
if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('legion');
if (typeof sfkHook === 'function') {
  const no = o => !!(o.b && typeof rfeOut === 'function' && rfeOut(o.b)), D = o => (o.b && (o.b.def || o.b)) || {};
  // a: the way the sand flies. cut: the way the iron went, from that
  const mk = (V, o, R, a, cut = 0) => { const n = no(o); return o.put('lgnClod', { R: R * (n ? 0.56 : 1), a, cut, life: n ? 0.3 : 0.52, seed: 4 + (o.i || 0) * 3 }); };
  sfkHook('legion', { tones: ['#3a1826', '#8c2430', '#c89c80', '#ffe4bc', '#ffffff'], drops: ['greenGlass', 'oldBunting', 'motherPearl', 'beachAmber'],
    note: 'Four soldiers with one health bar. Each quarter you take breaks one of them, and he gets up again on their next turn. If the tide is in when he breaks, he stays down.',
    tells: { lgnRank: 'They run at you one after another', lgnWall: 'They lock shields and walk at {T}', lgnThrow: 'They throw their spears', lgnGet: 'They rush to reclaim their spears', lgnAll: 'Soldiers rise all over the beach' },
    shapes: { lgnRank: (V, o) => { const w = D(o).lgnW; return w === 1 ? mk(V, o, 44, 150, 96) : w === 2 ? mk(V, o, 44, 104, 0) : w === 3 ? mk(V, o, 50, 158, 78) : mk(V, o, 42, 176, 4); }, lgnWall: (V, o) => o.put('lgnFour', { R: no(o) ? 30 : 58, life: no(o) ? 0.34 : 0.62, seed: 5 }), lgnThrow: (V, o) => mk(V, o, 38, 192, 0),
      lgnAll: (V, o) => { const i = D(o).lgnI || 0; return i === 4 ? (typeof FX_KINDS !== 'undefined' && FX_KINDS.lgnSurf ? o.put('lgnSurf', { R: no(o) ? 30 : 52, life: no(o) ? 0.36 : 0.66, seed: 7 + (o.i || 0) * 5 }) : mk(V, o, 50, 120)) : mk(V, o, 40 + 5 * i, 176 - 6 * i, 4); } },
    snd: {}, hits: { lgnRank: 4, lgnThrow: 4, lgnAll: 5 }, rhythm: { lgnRank: 3, lgnWall: 3, lgnThrow: 3, lgnAll: 3 } });
}
if (typeof ART !== 'undefined' && ART.legion) ART.legion.hitWay = (a, b) => { const d = b.def || b; return d.lgn === 'all' && d.lgnI === 4 ? { x: -0.8, y: -0.6 } : d.lgnW === 2 ? { x: -0.3, y: -1 } : { x: -1, y: 0 }; };
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); if (!(a && a.id === 'lgnAll' && a.sf && a.sf.fin)) return k; const S = a.sf, s = F.t - a.t0; return k * (s < S.b[0] || s > S.out ? 0.85 : s < S.hs - 0.3 ? 0.4 : s < S.go ? 0.1 : s < S.T[3] + 0.3 ? 0.4 : 0.2); }; }
// (the party's plates would stand in front of the hill: out of the way until they run)
if (typeof View !== 'undefined') { const h0 = View.sceneHide; View.sceneHide = function (F, t) { const z = h0 ? h0.apply(this, arguments) || 0 : 0, a = F && F.act; if (!(a && a.id === 'lgnAll' && a.sf && a.sf.fin) || F.over) return z; const S = a.sf, s = t - a.t0; return Math.max(z, Math.min(smooth(clamp((s - S.b[0] + 0.3) / 0.35, 0, 1)), 1 - smooth(clamp((s - S.go + 0.1) / 0.35, 0, 1)))); }; }
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('legion'); });
if (typeof clbIcons === 'function') clbIcons(A => {
  A.lgnMen = { pal: { k: '#1a0c18', s: '#c89c80', h: '#fbe0b8', d: '#7c5460', r: '#c02c34', w: '#e8ecf8' }, rows: ['..........k.', '...kkkk..kwk', '..khhssk.kwk', '..kssssk.kwk', '.kkkkkkkkkrk', '..kddddk.krk', '.kshsssdkdk.', 'kshssssskdk.', 'ksskssddkdk.', '.kskssdkkdk.', '..kskksk.dk.', '..kk..kk.kk.'] };
  A.lgnTide = { pal: { k: '#1a0c28', a: '#4c5092', b: '#a888b0', c: '#fbd8c4', w: '#ffffff', s: '#c89c80' }, rows: ['............', '............', '..kkk.......', '.kwwwkk.....', 'kwcccwwkk...', 'kcbbbccwwkkk', 'kbaaabbcccww', 'kaaaaaabbbcc', 'kwwaaaaaaabb', 'kccwwkaaaaaa', '.kssscwwkaaa', '..kkksssswww'] };
  A.lgnShut = { pal: { k: '#1a0810', r: '#a82430', d: '#5c1420', w: '#f0f0fc', i: '#848cac' }, rows: ['.kkkkkkkkkk.', 'kiiiiiiiiiik', 'kirrrwwrrdik', 'kirrrwwrrdik', 'kirrrkkrrdik', 'kwwwkiikwwwk', 'kwwwkiikwwwk', 'kirrrkkrrdik', 'kirrrwwrrdik', '.kirrwwrdik.', '..kiirrdik..', '...kkkkkk...'] };
});
// their face in the turn order and the book: the first one's. There's no single body to cut it out of
if (typeof Portraits !== 'undefined') { let f = null; Object.defineProperty(Portraits.cache, 'legion', { configurable: true, enumerable: true, set() {}, get() { if (f) return f; const k = lgnMake(0, LGN_PO.st); ART.legion.face = { x: k.pt[2].x - k.ox, y: k.pt[2].y - k.oy, size: 32 }; return (f = { c: k.c, w: k.w, h: k.h, ox: 0, oy: 0 }); } }); }
// and on the map: the first one's head and shoulders
if (typeof a6Bust === 'function') a6Bust('legion', (W, H) => { const k = lgnMake(0, LGN_PO.st), w = 64, h = Math.round(w * H / W); return { c: k.c, x: Math.round(clamp(k.pt[2].x - k.ox - w * 0.52, 0, Math.max(0, k.w - w))), y: Math.max(0, Math.round(k.pt[2].y - k.oy - 24)), w, h }; });
