'use strict';
// THE FORTY SWORDS (area 6 act 3, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What it is hooked into, loaded last. Names of its own start with fty.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { fortyswords: 'They' });
if (typeof sfkHook === 'function') {
  const no = o => (o.b && typeof rfeOut === 'function' && rfeOut(o.b) ? 0.6 : 1), D = o => (o.b && o.b.def) || {}, sd = o => 3 + (o.i || 0) * 5, P = (o, k, R, a, x) => o.put(k, Object.assign({ R: R * no(o), a, life: 0.44 * (0.5 + 0.5 * no(o)), seed: sd(o) }, x));
  sfkHook('fortyswords', { tones: ['#141a34', '#4c6a98', '#a0bcd8', '#ecd898', '#ffffff'], drops: ['marramGrass', 'larkFeather', 'lightningGlass', 'morningSand'],
    note: 'Which sword they go for tells you what is coming. Block the last hit of one clean and it breaks. They cannot use that one again, and it knocks them off balance. The wooden one never breaks.',
    tells: { ftyWide: 'They drag a giant sword to {T}', ftyThin: 'Three quick thrusts at {T}', ftyHook: 'It goes around {T} and pulls', ftyBroke: 'They swing half a sword at {T}', ftyPair: 'Two swords for {T}, front and back', ftyLong: 'Three wide swings with the long one', ftyFirst: 'They walk up to {T} with a wooden sword', ftyAll: 'Every sword on the hill comes for all of you' },
    shapes: { ftyWide: (V, o) => P(o, 'ftyGash', 46, 2.1), ftyThin: (V, o) => P(o, 'ftyPin', o.i === 2 ? 42 : 30, Math.PI - [0.06, -0.08, 0.04][o.i || 0]), ftyHook: (V, o) => (D(o).fty === 'guard' ? P(o, 'ftyKnob', 40, -2.4) : P(o, 'ftyClaw', 36, 0)), ftyBroke: (V, o) => P(o, 'ftyJag', 50, 2.86), ftyPair: (V, o) => P(o, 'ftySnip', [30, 32, 32, 44][o.i || 0], [2.2, 0.9, 0.95, 2.25][o.i || 0]), ftyLong: (V, o) => (o.i === 2 ? P(o, 'ftyGash', 42, 1.9) : P(o, 'ftyReap', 38, o.i ? 0.12 : -0.1)), ftyFirst: (V, o) => P(o, 'ftyTok', 22, 2.9), ftyAll: (V, o) => (D(o).fty === 'fall' ? P(o, 'ftyFin', 52, 0) : P(o, 'ftyPin', 32, 2.6)) },
    snd: {}, hits: { ftyThin: 3, ftyHook: 2, ftyPair: 4, ftyLong: 3, ftyAll: 6 }, rhythm: { ftyWide: 3, ftyThin: 3, ftyHook: 3, ftyBroke: 3, ftyPair: 3, ftyLong: 3, ftyFirst: 2, ftyAll: 3 } });
}
if (typeof ART !== 'undefined' && ART.fortyswords) {
  // which way it throws you: down, back, up, or toward them
  ART.fortyswords.hitWay = (a, b) => { const k = (b.def || {}).fty; return k === 'wide' || k === 'fall' ? { x: -0.4, y: 1 } : k === 'guard' ? { x: -0.6, y: -0.9 } : k === 'hook' ? { x: 0.9, y: 0.1 } : k === 'pair' && (b.def.ftyI || 0) > 1 ? { x: 1, y: 0.1 } : { x: -1, y: 0.1 }; };
}
if (typeof rfeReady === 'function') rfeReady(() => { if (typeof A4_ARC !== 'undefined') A4_ARC.add('fortyswords'); });
if (typeof clbIcons === 'function') clbIcons(A => {
  // three of them, in the ground
  A.ftySwords = { pal: { k: '#141a34', d: '#4c6a98', l: '#b8d4ec', w: '#ffffff', r: '#a43a2c', g: '#5c8848', y: '#e4b050' }, rows: ['..r......r..', '..r..r...r..', '.kykk.r.kykk', '..lk.kykklk.', '..lk..lk.lk.', '..wk..lk.wk.', '..lk..wk.lk.', '..lk..lk.lk.', '..lk..lk.lk.', '.glkg.lkglkg', 'gggggglggggg', '.gg.ggg.ggg.'] };
});
// on the map: some of them are behind the one who put them there
if (typeof destBust === 'function') {
  const b0 = destBust, done = {}; destBust = function (k, W, H) {
    if (k !== 'fortyswords' || typeof ftyPut !== 'function') return b0.apply(this, arguments); const id = W + ',' + H; if (done[id]) return done[id]; const p = b0.apply(this, arguments); if (!p || !p.width) return p;
    const c = document.createElement('canvas'), f = H / 178, g = c.getContext('2d'); c.width = W; c.height = H; g.imageSmoothingEnabled = false; const L = [[0.1, 0.5, 'great', 97.5, 1.2, 'iron'], [0.24, 0.62, 'king', 82.5, 1.3, 'gold'], [0.9, 0.5, 'flame', 82.5, 1.2, 'steel'], [0.78, 0.66, 'sabre', 97.5, 1.3, 'iron'], [0.02, 0.74, 'leaf', 75, 1.5, 'old'], [0.99, 0.78, 'broad', 105, 1.5, 'rust']];
    for (const [x, y, kind, a, s, m] of L) ftyPut(g, x * W, y * H, a, kind, { s: Math.round(s * f * 20) / 20, m, sd: 3, dk: 0.12 }); g.globalCompositeOperation = 'destination-out'; const q = g.createLinearGradient(0, H * 0.8, 0, H); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.drawImage(p, 0, 0); return (done[id] = c);
  };
}
// a hand on the hill, and the wind's the only thing you hear. And again at the top
if (typeof Music !== 'undefined' && Music.duck) { const d0 = Music.duck; Music.duck = function () { const F = App.F, a = F && F.act, k = d0.apply(this, arguments); if (!(a && a.id === 'ftyAll' && a.sf && a.sf.fin)) return k; const S = a.sf, s = F.t - a.t0; return k * (s < 0.2 ? 1 : s < S.ri ? 0.35 : s < S.top ? 1 : s < S.dv + 0.1 ? 0.2 : s < S.TF ? 0.5 : s < S.TF + 1.2 ? 0.3 : 1); }; }
