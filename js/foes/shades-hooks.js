'use strict';
// YOUR OWN SHADOWS (area 6 act 3, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What they're hooked into, loaded last. Names of its own start with shw.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { shades: 'They' });
if (typeof FOE_PROPER !== 'undefined') FOE_PROPER.add('shades');
if (typeof sfkHook === 'function') {
  const no = o => !!(o.b && typeof rfeOut === 'function' && rfeOut(o.b)), D = o => (o.b && (o.b.def || o.b)) || {}, W = [-34, 38, -66, 16, -48];
  const mk = (V, o, how, R, a, x) => { const n = no(o), p = o.a && (o.a.id === 'shwNoon' || o.a.id === 'shwFeet') && shwSpot(V.of(o.u), o.t); if (p) { o.x = p.x; o.y = p.y - 24; o.fy = p.y + 1; } return o.put('shwHit', Object.assign({ how, R: R * (n ? 0.58 : 1), a, life: n ? 0.28 : 0.46, seed: 4 + (o.i || 0) * 5 }, x)); };
  // what it was hit with is the shape
  const by = (V, o, big) => { const d = D(o), h = d.shwH || 'blade', i = d.shwI || 0; return h === 'thin' ? mk(V, o, 'thin', 62 * big, 180 + [6, -9, 12, -4, 0][i % 5]) : h === 'bolt' ? mk(V, o, 'bolt', 40 * big, 20 * i) : h === 'arrow' ? mk(V, o, 'arrow', 50 * big, 172) : h === 'ring' ? mk(V, o, 'ring', 44 * big, 180) : mk(V, o, 'blade', 50 * big, W[i % 5]); };
  sfkHook('shades', { elite: true, tones: ['#1c2246', '#04050d', '#10152e', '#f4bc54', '#ffe9a0'], drops: ['marramGrass', 'larkFeather', 'lightningGlass', 'morningSand'],
    note: 'One health bar. The shadow of whoever moved last copies that move. The same move twice in a row comes back backward. If you brace, it braces, and if you heal, it heals.',
    tells: { shwDid: '{T}\'s shadow copies {T}\'s last move', shwFeet: 'A hand comes up behind {T}', shwEven: 'The light drops and they get long', shwEach: 'One shadow for each of you', shwGuard: 'It copies {T}\'s brace', shwMend: 'It copies {T}\'s healing', shwNoon: 'The sun climbs over all of you' },
    shapes: { shwDid: (V, o) => by(V, o, 1), shwEach: (V, o) => by(V, o, 1.05), shwFeet: (V, o) => (D(o).shwI ? mk(V, o, 'slam', 66, 0) : mk(V, o, 'ring', 40, 90)), shwEven: (V, o) => mk(V, o, 'slam', 46, 0), shwNoon: (V, o) => { const d = D(o); return d.shwAll ? mk(V, o, 'slam', d.shwAll === 2 ? 84 : 70, 0) : by(V, o, 1.3); } },
    snd: {}, hits: { shwFeet: 2, shwEven: 3, shwEach: 3, shwNoon: 5 }, rhythm: { shwDid: 2, shwFeet: 3, shwEven: 3, shwEach: 3, shwNoon: 3 } });
}
// the second time it goes the other way, and it says so
if (typeof foeTell === 'function') { const f0 = foeTell; foeTell = function (a) { const r = f0.apply(this, arguments), A = a && a.id === 'shwDid' && a.sf; return A && A.rev && r ? 'The same move twice, so it goes backward' : r; }; }
if (typeof ART !== 'undefined' && ART.shades) ART.shades.hitWay = (a, b) => { const d = b.def || b; return d.shw === 'feet' ? (d.shwI ? { x: 0, y: 1 } : { x: 0.6, y: -0.2 }) : d.shw === 'even' ? { x: -0.4, y: -0.9 } : d.shw === 'noon' ? (d.shwAll === 2 ? { x: 1, y: 0.5 } : { x: 0, y: 1 }) : { x: -1, y: 0 }; };
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('shades'); });
// at noon there's nothing to hear, till they stand up
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); if (!(a && a.id === 'shwNoon' && a.sf && a.sf.fin)) return k; const A = a.sf, s = F.t - a.t0; return k * (s < A.sun ? 0.9 : s < A.wh - 0.1 ? 0.45 : s < A.up ? 0.03 : s < A.ov ? 0.5 : s < A.TF + 0.6 ? 0.25 : 0.7); }; }
// and the plates would stand in front of them
if (typeof View !== 'undefined') { const h0 = View.sceneHide; View.sceneHide = function (F, t) { const z = h0 ? h0.apply(this, arguments) || 0 : 0, a = F && F.act; if (!(a && a.id === 'shwNoon' && a.sf && a.sf.fin) || F.over) return z; const A = a.sf, s = t - a.t0; return Math.max(z, Math.min(shwS(A.sun + 0.6, A.sun + 1.1, s), 1 - shwS(A.TF + 0.9, A.TF + 1.3, s))); }; }
if (typeof clbIcons === 'function') clbIcons(A => {
  A.shwCopy = { pal: { k: '#070919', d: '#1c2246', g: '#f4bc54', w: '#ffe9a0', s: '#d8dcf0', r: '#c02c34' }, rows: ['.ss.....gww.', 'ssss...gkkkw', '.ss....gkkkw', 'rrrr....gkw.', 'srrs...gkkkw', '.rr...gkkkkw', '.ss...gkkkkw', '.ss....gkkw.', '.ss....gkkw.', 'dkdkkkkkkkw.', '.dkdkkkkkkw.', '...dddd.....'] };
  A.shwBr = { pal: { k: '#070919', d: '#1c2246', g: '#f4bc54', w: '#ffe9a0' }, rows: ['..gggwwwww..', '.gkkkkkkkkw.', '.gkkkddkkkw.', '.gkkdkkdkkw.', '.gkkdkkdkkw.', '.gkkkddkkkw.', '.gkkkddkkkw.', '..gkkddkkw..', '..gkkkkkkw..', '...gkkkkw...', '....gkkw....', '.....gw.....'] };
});
// their face in the turn order and the book, and on the map: Ash's, in black
if (typeof Portraits !== 'undefined') { let f = null; Object.defineProperty(Portraits.cache, 'shades', { configurable: true, enumerable: true, set() {}, get() { if (f) return f; const k = shwFace(); ART.shades.face = { x: Math.round(k.w * 0.54) + k.ox, y: k.oy + 40, size: 64 }; const c = document.createElement('canvas'), g = c.getContext('2d'), B = ['#4878bc', '#74a6d8', '#acd0e8', '#ecebc4', '#ffeda6', '#ffd66c'], y0 = 4, y1 = 74; c.width = k.w; c.height = k.h;          // (black on a dark tile can't be read: the sky's behind it)
  for (let y = 0; y < k.h; y++) { const z = clamp((y - y0) / (y1 - y0), 0, 0.999) * (B.length - 1), i = Math.floor(z), r = z - i; for (let x = 0; x < k.w; x++) { g.fillStyle = B[i + (r > [0.2, 0.7, 0.95, 0.45][(x & 1) + 2 * (y & 1)] ? 1 : 0)]; g.fillRect(x, y, 1, 1); } }
  g.drawImage(k.c, 0, 0); return (f = { c, w: k.w, h: k.h, ox: k.ox, oy: k.oy }); } }); }
if (typeof a6Bust === 'function') a6Bust('shades', (W, H) => { const k = shwFace(), w = Math.min(k.w, 84), h = Math.round(w * H / W); return { c: k.c, x: Math.round(clamp(k.w * 0.5 - w * 0.46, 0, Math.max(0, k.w - w))), y: 0, w, h }; });
