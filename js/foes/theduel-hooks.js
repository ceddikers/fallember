'use strict';
// THE DUEL (area 6 act 3, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with tdu.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { theduel: 'They' });
if (typeof sfkHook === 'function') {
  const no = o => (o.b && typeof rfeOut === 'function' && rfeOut(o.b) ? 0.6 : 1), D = o => (o.b && o.b.def) || {}, sd = o => 3 + (o.i || 0) * 5, sf = o => (o.a && o.a.sf) || {};
  // f: the way whoever's cutting is going. The mark lies the way the blade went
  const P = (o, k, R, a, f, x) => o.put(k, Object.assign({ R: R * no(o), a: f < 0 ? Math.PI - a : a, life: 0.44 * (0.5 + 0.5 * no(o)), seed: sd(o) }, x)), W = o => (sf(o).s > 0 ? -1 : 1), who = o => (D(o).tdW === 'w' ? W(o) : -W(o)), K = o => (D(o).tdW === 'w' ? 'tduNickW' : 'tduNickB');
  sfkHook('theduel', { tones: ['#0c1a4c', '#3c5cb0', '#a8bcdc', '#ffe9a0', '#ffffff'], drops: ['larkFeather', 'marramGrass', 'morningSand', 'lightningGlass'],
    note: 'At midnight only the white one can get you, and at noon only the black one. The line between them moves with every attack. On the line they both can, but your attacks hit both of them. Block the last hit of an attack clean and the other one cuts them.',
    tells: { tduWhite: 'The white one cuts at {T}, fast', tduBlack: 'The black one comes down hard on {T}', tduThru: 'They run at each other, through {T}', tduLock: 'Their swords lock right over {T}', tduRound: 'They circle you, swinging as they pass', tduBoth: 'Noon and midnight fall on all of you' },
    shapes: { tduWhite: (V, o) => P(o, 'tduNickW', [36, 38, 48][o.i || 0], [-0.95, 0.95, 0.05][o.i || 0], W(o)), tduBlack: (V, o) => P(o, 'tduNickB', o.i ? 46 : 54, o.i ? 0.1 : 1.36, -W(o)), tduThru: (V, o) => P(o, K(o), 46, D(o).tdW === 'w' ? 0.12 : -0.8, who(o)), tduLock: (V, o) => P(o, 'tduNickX', 56, 0, 1), tduRound: (V, o) => P(o, K(o), 38, 0.12, who(o)), tduBoth: (V, o) => (D(o).tdI === 5 ? P(o, 'tduFlat', 52, 0, 1) : P(o, 'tduNickX', 34, 0, 1)) },
    snd: {}, hits: { tduWhite: 3, tduBlack: 2, tduThru: 2, tduRound: 4, tduBoth: 6 }, rhythm: { tduWhite: 3, tduBlack: 3, tduThru: 3, tduLock: 3, tduRound: 3, tduBoth: 3 } });
}
if (typeof ART !== 'undefined' && ART.theduel) {
  // which way it throws you: along with the sword. (Away from them is -1, and that's the wrong way when it's the one behind you)
  ART.theduel.hitWay = (a, b) => { const d = b.def || {}, s = a.sf && a.sf.s > 0 ? -1 : 1, f = d.tdW === 'w' ? s : -s; return d.tdu === 'lock' || d.tdI === 5 ? { x: -0.2, y: 1 } : d.tdu === 'both' ? { x: d.tdI & 1 ? 0.7 : -0.7, y: -0.3 } : d.tdu === 'black' && !d.tdI ? { x: 0.3 * f, y: 1 } : d.tdu === 'white' && !d.tdI ? { x: 0.5 * f, y: -0.9 } : { x: f, y: 0.1 }; };
}
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('theduel'); });
if (typeof clbIcons === 'function') clbIcons(A => {
  A.tduTwo = { pal: { w: '#ffffff', s: '#9cb8e8', b: '#10121e', o: '#98a0bc', y: '#ffd070', h: '#b88850' }, rows: ['o..........w', 'bo........ws', '.bo......ws.', '..bo....ws..', '...bo..ws...', '....byyw....', '....yyyy....', '...wsyybo...', '.h.ws..bo.h.', '..hw....bh..', '.hhh....hhh.', 'hh.h....h.hh'] };
  A.tduNight = { pal: { n: '#1c2c80', v: '#a884f0', s: '#8ca4f0', w: '#ffffff', m: '#0c1644', y: '#ffb04c' }, rows: ['..nnnnnnnn..', '.nnnnwnnnnn.', 'nnvnnwnnnnnn', 'nnnnnwnnnwnn', 'nnnnswsnnnnn', 'nwwwwwwwwwnn', 'nnnnswsnnnnn', 'nnnnnwnnnnnn', 'nnwnnwnnnvnn', 'mmmmmwmmmmmm', '.mymmmmymmm.', '..mmmymmmm..'] };
  A.tduNoon = { pal: { y: '#ffc040', o: '#e88c20', l: '#ffe070', w: '#fffce0' }, rows: ['.....yy.....', '.y...yy...y.', '..y.oooo.y..', '...ollllo...', '..ollwwllo..', 'yyolwwwwloyy', 'yyolwwwwloyy', '..ollwwllo..', '...ollllo...', '..y.oooo.y..', '.y...yy...y.', '.....yy.....'] };
  A.tduOn = { pal: { n: '#1c2c80', d: '#58b0f4', c: '#ffffff', m: '#0c1644', b: '#2c78d8', g: '#98c840', k: '#12304c', w: '#ffffff', y: '#ffb04c', s: '#c8d4ff' }, rows: ['..nnnnwddd..', '.nnsnwddddd.', 'nnnnnnwddddd', 'nsnnnwdddccc', 'nnnnnnwddddd', 'mmmmmwbbbbbb', 'mymmmmwbbbbb', 'mmmmmwgggggg', 'kkkkkkwggggg', 'kkkkkwgggggg', '.kkkkkwgggg.', '..kkkwgggg..'] };
});
// on the map: midnight behind the one, noon behind the other
if (typeof destBust === 'function') {
  const b0 = destBust, done = {}; destBust = function (k, W, H) {
    if (k !== 'theduel' || typeof tduTeeth !== 'function') return b0.apply(this, arguments); const id = W + ',' + H; if (done[id]) return done[id]; const p = b0.apply(this, arguments); if (!p || !p.width) return p;
    const c = document.createElement('canvas'), g = c.getContext('2d'), hz = Math.round(H * 0.46), hl = x => Math.round(H * (0.62 - 0.05 * Math.sin(x / W * 3))), px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, ln = Array.from({ length: H }, (_, y) => { const a = Math.floor(y / 9), z = i => (hash2(i, 3, 77) - 0.5) * W * 0.14 * (i & 1 ? 1 : -1); return Math.round(W * 0.5 + lerp(z(a), z(a + 1), y / 9 - a)); }); c.width = W; c.height = H;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = x < ln[y], k1 = y / hz, b = (bayer(x, y) - 0.5) * 0.3, G = hl(x), pick = (L, q) => L[clamp(Math.floor((q + b) * L.length), 0, L.length - 1)]; let col; if (y < hz) col = n ? pick(['#04061a', '#080e30', '#101c50', '#1c2c70'], k1) : pick(['#2870d0', '#4098ec', '#68b8f8', '#a8dcff'], k1); else if (y < G) col = n ? pick(['#0c1644', '#080e2c'], (y - hz) / (G - hz)) : pick(['#3c90e4', '#2468c4'], (y - hz) / (G - hz)); else { const h = hash2(x, Math.floor((y + x * 0.5) / 5), 31), q = 0.9 - 0.7 * (y - G) / (H - G) + 0.4 * (h - 0.5); col = n ? pick(['#040a18', '#0a1c30', '#143450', '#2c6080'], q) : pick(['#24481c', '#4c7c28', '#88b43c', '#c4dc60'], q); } px(x, y, 1, 1, col); }
    for (let i = 0; i < W * 0.5; i++) { const x = Math.floor(W * hash2(i, 1, 78)), y = Math.floor(hz * hash2(i, 2, 78)); if (x < ln[y] - 1) px(x, y, 1, 1, i % 6 ? '#c8d4ff' : '#ffffff'); } for (let i = 0; i < 9; i++) { const x = Math.floor(W * hash2(i, 4, 78)), y = hz + 2 + Math.floor((H * 0.1) * hash2(i, 5, 78)); if (x < ln[y] - 1) px(x, y, 1, 2, '#ffb04c'); else px(x, y - 1, 1, 3, '#ffffff'); }
    for (let y = 0; y < H; y++) { const x0 = ln[y], x1 = y ? ln[y - 1] : x0; px(Math.min(x0, x1), y, Math.abs(x1 - x0) + 1, 1, '#ffffff'); if (y & 1) px(Math.min(x0, x1) - 1, y, 1, 1, '#8ca4f0'); }
    g.globalCompositeOperation = 'destination-out'; const q = g.createLinearGradient(0, H * 0.84, 0, H); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.drawImage(p, 0, 0); return (done[id] = c);
  };
}
// they bow. There's the wind, and that's it
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); if (!(a && a.id === 'tduBoth' && a.sf && a.sf.fin)) return k; const S = a.sf, s = F.t - a.t0; return k * (s < 0.5 ? 1 : s < S.go ? 0.22 : s < S.T[4] + 0.25 ? 1 : s < S.TF ? 0.4 : s < S.TF + 0.9 ? 0.25 : 1); }; }
