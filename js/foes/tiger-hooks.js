'use strict';
// THE TIGER (area 6 act 3, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with tgr.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { tiger: 'It' });
if (typeof sfkHook === 'function') {
  const no = o => (o.b && typeof rfeOut === 'function' && rfeOut(o.b) ? 0.6 : 1), D = o => (o.b && o.b.def) || {}, sd = o => 5 + (o.i || 0) * 7, P = (o, k, R, a, f = -1, x) => o.put(k, Object.assign({ R: R * no(o), a: f < 0 ? Math.PI - a : a, life: 0.46 * (0.5 + 0.5 * no(o)), seed: sd(o) }, x)), d = o => D(o).tgD || -1;
  sfkHook('tiger', { tones: ['#2c0a10', '#8c2410', '#f07c1c', '#ffd070', '#fffbe8'], drops: ['marramGrass', 'larkFeather', 'morningSand', 'lightningGlass'],
    note: 'The grass moves with the wind and its stripes do not. That is where it is, and that is where it comes from. Block the last hit of an attack clean and it is out in the open until its next turn, and your attacks hurt it half again as much. If nobody hits it, it gets nearer, and its next attack comes twice as fast.',
    tells: { tgrOut: 'It comes out of the grass at {T}', tgrBy: 'It claws going past, and again coming back', tgrDown: 'It drags {T} into the grass', tgrRound: 'It leaps through you all, again and again', tgrHill: 'The whole hillside comes down on you all' },
    shapes: { tgrOut: (V, o) => P(o, 'tgrClaw', 44, 1.05, d(o)), tgrBy: (V, o) => P(o, 'tgrClaw', o.i ? 40 : 37, o.i ? 0.16 : 0.42, d(o)), tgrDown: (V, o) => P(o, 'tgrClaw', [36, 27, 32][o.i || 0], [0.8, 1.3, 1.0][o.i || 0], o.i === 1 ? 1 : -1), tgrRound: (V, o) => P(o, 'tgrClaw', o.i === 3 ? 37 : 31, 0.42, d(o)), tgrHill: (V, o) => ((o.i || 0) < 4 ? P(o, 'tgrLash', 42, [1.0, 0.8, 1.15, 0.9][o.i || 0], -1) : P(o, 'tgrClaw', 58, 0.98, -1)) },
    snd: {}, hits: { tgrBy: 2, tgrDown: 3, tgrRound: 4, tgrHill: 5 }, rhythm: { tgrOut: 3, tgrBy: 3, tgrDown: 3, tgrRound: 3, tgrHill: 3 } });
}
if (typeof ART !== 'undefined' && ART.tiger) ART.tiger.hitWay = (a, b) => { const e = b.def || {}, f = e.tgD || -1; return e.tgM === 'by' || e.tgM === 'round' ? { x: f, y: 0.2 } : e.tgM === 'hill' && e.tgI < 4 ? { x: -0.7, y: 0.7 } : e.tgM === 'down' && e.tgI ? { x: 0.1, y: 1 } : { x: 0.7 * f, y: 0.8 }; };
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('tiger'); });
if (typeof clbIcons === 'function') clbIcons(A => {
  A.tgrIn = { pal: { g: '#e49c38', l: '#ffd886', d: '#84481a', k: '#0c0a14', e: '#ffc030', w: '#fff4c0' }, rows: ['.l...g....l.', '.g.l.g.l..g.', 'kg.kdg.k.lkg', 'kd.kgd.k.gkd', 'kgekgdekdgkg', '.gwegdwe.gd.', 'kd.kgd.k.gkd', 'kgdkdg.kdgkg', '.gdkgdgk.gdg', '.dgd.gd.gdgd', 'dgdgdgdgdgd.', '.d.dd.d.dd.d'] };
  A.tgrOpen = { pal: { o: '#e88a28', d: '#a04c14', k: '#140c14', w: '#fff4e4', e: '#ffd040', n: '#8c4438', l: '#ffb858' }, rows: ['.kk......kk.', 'kokk.kk.kkok', 'kddooooooddk', '.kolkkkklok.', '.oloolloolo.', 'kkeeoooeeokk', '.oekolloeko.', 'kkowwoowwokk', '.kwwwnnwwwk.', '.okwwnkwwko.', '..okwwwwko..', '....kkkk....'] };
  A.tgrNear = { pal: { o: '#e88a28', k: '#140c14', d: '#7c3812', r: '#ff5040', w: '#ffe8d0' }, rows: ['............', '..kk....kk..', '.kook..kook.', '.kook..kook.', 'kk.kk.kk.kk.', 'kok.kookkok.', 'kokkoooookk.', '.k.koddook..', '...kodddok..', '...koddook..', '....kooook..', '.....kkkk...'] };
});
// (on the map: its head and shoulders, in the grass)
if (typeof destBust === 'function') {
  const b0 = destBust, done = {}; destBust = function (k, W, H) {
    if (k !== 'tiger' || typeof tggNeed !== 'function') return b0.apply(this, arguments); const id = W + ',' + H; if (done[id]) return done[id]; const A = tggNeed(), R = ART.tiger, st = {}; R.draw(Object.assign({}, R.poses[R.rest]), st, {}); if (!A || !st.c) return b0.apply(this, arguments);
    const c = document.createElement('canvas'), g = c.getContext('2d'), z = Math.max(1, Math.round(H / 62)); c.width = W; c.height = H; g.imageSmoothingEnabled = false;
    const row = (top, q, n, tone, sd) => { const Z = A[q]; for (let i = 0; i < n; i++) { const h = w => hash2(i, w, sd), x = (i + 0.5 + 0.9 * (h(1) - 0.5)) / n * W, l = Math.round(-1 - 3 * h(2)); g.drawImage(Z.c, (l + 6) * Z.W, (Math.floor(h(4) * 5) * 4 + (h(3) < 0.2 ? 3 : tone)) * Z.H, Z.W, Z.H, Math.round(x - Z.W / 2), Math.round(top + H * 0.16 * h(5)), Z.W, Z.H); } };
    row(H * 0.02, 1, Math.round(W / 9), 1, 7701); const f = R.face; g.drawImage(st.c, 0, 0, st.w, st.h, Math.round(W * 0.6 - (f.x - st.ox) * z), Math.round(H * 0.47 - (f.y - st.oy) * z), st.w * z, st.h * z); row(H * 0.7, 1, Math.round(W / 9), 2, 7703);
    g.globalCompositeOperation = 'destination-out'; const q = g.createLinearGradient(0, H * 0.8, 0, H); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = q; g.fillRect(0, 0, W, H); return (done[id] = c);
  };
}
// the wind drops, and so does the music
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); if (!(a && a.id === 'tgrHill' && a.sf && a.sf.fin)) return k; const S = a.sf, s = F.t - a.t0; return k * (s < 0.3 ? 1 : s < S.rs ? lerp(1, 0.16, clamp((s - 0.3) / 0.8, 0, 1)) : s < S.go ? 0.9 : s < S.T[4] + 0.2 ? 0.5 : s < S.br + 0.5 ? 0.4 : 1); }; }
