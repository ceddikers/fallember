'use strict';
// THE RING DANCER (area 6 act 3, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What she is hooked into, loaded last. Names of her own start with rgd.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { ringdancer: 'She' });
if (typeof sfkHook === 'function') {
  const no = o => (o.b && typeof rfeOut === 'function' && rfeOut(o.b) ? 0.6 : 1), sd = o => 5 + (o.i || 0) * 7, P = (o, R, a, x) => o.put('rgdCut', Object.assign({ R: R * no(o), a, life: 0.42 * (0.5 + 0.5 * no(o)), seed: sd(o) }, x)), L = Math.PI;
  sfkHook('ringdancer', { tones: RGD_TN, drops: ['marramGrass', 'larkFeather', 'morningSand', 'lightningGlass'],
    note: 'She is cutting a pattern into the hill, all round you. It has four parts, and after each attack she cuts another one. With all four done, her next attack hits everybody, very hard. Block the last hit of an attack clean and that part gets a gap, so she has to cut it again.',
    tells: { rgdRoll: 'She rolls over {T}, and back again', rgdBoth: 'Both hoops roll at you, and then come back', rgdCoin: 'The hoop circles {T}, faster and faster', rgdIn: 'Both hoops at once, down on {T}', rgdBig: 'The whole pattern lights up under all of you' },
    shapes: { rgdRoll: (V, o) => P(o, o.i ? 60 : 56, o.i ? 0 : L), rgdBoth: (V, o) => P(o, o.i === 2 ? 64 : 54, o.i === 2 ? 0 : L), rgdCoin: (V, o) => P(o, o.i === 4 ? 46 : 30, 0.25 + 0.2 * o.i, { sm: o.i < 4 }), rgdIn: (V, o) => P(o, 70, L * 0.82), rgdBig: (V, o) => ((o.i || 0) < 4 ? P(o, 42, [L, 0.5, -0.4, 2.6][o.i || 0], { li: true }) : P(o, 56, -L / 2, { li: true })) },
    snd: {}, hits: { rgdRoll: 2, rgdBoth: 3, rgdCoin: 5, rgdBig: 5 }, rhythm: { rgdRoll: 3, rgdBoth: 3, rgdCoin: 3, rgdIn: 3, rgdBig: 3 } });
}
if (typeof ART !== 'undefined' && ART.ringdancer) ART.ringdancer.hitWay = (a, b) => { const e = b.def || {}, i = e.rgI; return e.rgM === 'roll' ? { x: i ? 1 : -1, y: 0 } : e.rgM === 'both' ? { x: i === 2 ? 1 : -1, y: 0 } : e.rgM === 'coin' ? { x: 0.8, y: 0.3 } : e.rgM === 'in' ? { x: -0.7, y: 0.7 } : i === 4 ? { x: 0, y: -1 } : { x: i & 1 ? 0.8 : -0.8, y: -0.4 }; };
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('ringdancer'); });
// (the pattern itself, small)
if (typeof clbIcons === 'function') clbIcons(A => { const R = []; for (let y = 0; y < 12; y++) { let r = ''; for (let x = 0; x < 12; x++) { const X = x - 5.5, Y = y - 5.5, d = Math.hypot(X, Y); let c = Math.abs(d - 5.3) < 0.56 ? 'o' : '.'; if (c === '.' && d < 5) for (const [cx, cy] of [[2.6, 0], [-2.6, 0], [0, 2.6], [0, -2.6]]) if (Math.abs(Math.hypot(X - cx, Y - cy) - 2.6) < 0.46) c = d < 2.4 ? 'w' : 'y'; r += c; } R.push(r); } A.rgdMown = { pal: { o: '#e4a844', y: '#ffe88c', w: '#ffffff' }, rows: R }; });
// (on the map: from the waist up, standing in one of them)
if (typeof a6Bust === 'function') a6Bust('ringdancer', (W, H) => {
  const A = ART.ringdancer, st = {}; A.draw(Object.assign({}, A.poses.idl2 || A.poses[A.rest]), st, {}); const P = rgdPair(), c = document.createElement('canvas'); c.width = 240; c.height = 180; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; rgdRing(P, { yw: 158, tl: 0, sp: 20, w: 0 }, 0.26); const x0 = 120, y0 = 160, put = L => { if (L.on) g.drawImage(L.c, x0 - RGD_W / 2, y0 - RGD_RAD - RGD_W / 2); };
  put(P.b); g.drawImage(st.c, 0, 0, st.w, st.h, x0 + st.ox, y0 + st.oy, st.w, st.h); put(P.f); const h = 104, w = Math.min(240, Math.round(h * W / H)); return { c, x: Math.round(clamp(x0 + 2 - w / 2, 0, 240 - w)), y: 18, w, h, n: 2 };
});
