'use strict';
// THE OUTRIDER, AT FULL GALLOP in the rest of the game (docs/plan/87-arena-stone-fire-sky.md 2.1): the line under each move's name, what's left where a hit lands, and every sound of hers. Loads after everything else of hers: js/foes/ar-outrider*.js
if (typeof FOE_WORD !== 'undefined') FOE_WORD.arOutrider = 'She';
if (typeof sfkHook === 'function') sfkHook('arOutrider', {
  tones: GAL_BLU, drops: [], note: "Don't watch the lance, listen to the horse. When it goes faster, so does everything she does.",
  tells: { galFirst: 'She knocks on every post, on the beat', galHalf: 'The fire comes over the road', galLevel: 'The lance goes back one beat, then in', galOver: 'The horse comes right over your heads', galBrand: 'She flicks burning grass at you', galRope: 'A loop for {T}, and then she rides off', galWheel: 'She goes for your back wheel', galDraw: 'She cuts {T} once each way', galCanvas: 'Watch her shadow on the canvas', galUlt: 'The ground runs out and nobody stops' },
  shapes: { galLevel: ['galPikeK', { R: 46 }], galOver: ['galShoeK', { R: 46 }], galBrand: ['galBurnK', { R: 44 }], galRope: (V, o) => (o.i ? o.put('galYankK', { R: 46 }) : o.put('galRopeK', { R: 26 })), galWheel: ['galPlankK', { R: 44 }], galDraw: (V, o) => o.put('galCutK', { R: 58, way: o.i ? -1 : 1 }), galCanvas: ['galSlitK', { R: 40 }], galUlt: (V, o) => (o.b.def.galZ ? (o.i > 5 ? null : o.put('galBarK', { R: 118, x: 262, life: 0.85 })) : o.put('galPikeK', { R: 50, dy: (V.of(o.u) || {}).lift || 0 })) },
  snd: { galLevel: 'fhBlade', galOver: 'fhKick', galBrand: 'fhBeak', galRope: ['fhWood', 'fhKick'], galWheel: 'fhWood', galDraw: 'fhBlade', galCanvas: 'fhBlade', galUlt: ['fhBlade', 'fhBlade', 'fhBlade', 'fhBlade', 'fhBlade', 'fhIron'] },
  hits: { galLevel: 2, galOver: 2, galBrand: 3, galRope: 2, galWheel: 1, galDraw: 2, galCanvas: 3, galUlt: 6 }, rhythm: { galLevel: 3, galOver: 2, galBrand: 3, galRope: 3, galWheel: 2, galDraw: 3, galCanvas: 3 },
});
if (typeof clbIcons === 'function') clbIcons(A => {
  const P = { k: '#0a0607', a: '#24468c', b: '#3a86e4', c: '#9ad0ff', w: '#f4fbff', s: '#6c6674', t: '#b4aeb4', r: '#7a5236', p: '#d8a868' };
  // a horseshoe, with a step under it for each pace
  const shoe = n => ['.ttttt.', '.t...t.', '.s...s.', '.ss.ss.', '.......', n > 1 ? (n > 2 ? 'cc.cc.c' : '.cc.cc.') : '..ccc..', n > 1 ? (n > 2 ? 'bb.bb.b' : '.bb.bb.') : '..bbb..'];
  A.galWalk = { pal: P, rows: shoe(1) }; A.galCanter = { pal: P, rows: shoe(2) }; A.galGallop = { pal: P, rows: shoe(3) }; A.galTow = { pal: P, rows: ['.....pp', '...pp..', '.pp....', 'p..p...', 'p...p..', 'p..p...', '.pp....'] };
});
// ---------------------------------------------------------------- what all of it sounds like
if (typeof SOUNDS !== 'undefined') {
  // (peak: how far into it the loudest part is)
  const galNz = (S, t, o) => S.noise(t, o.dur, { filter: o.filter, f0: o.f0, f1: o.f1, q: o.q, gain: o.gain * 1.6, attack: o.dur * (o.peak ?? 0.1) }), galTn = (S, t, o) => S.tone(t, o.dur, o);
  // one foot coming down on packed ground: the thump of it, the knock of the shoe, and a bit of grit
  const foot = (S, t, g, k = 1) => { S.thump(t, { f0: 128 * k, f1: 44 * k, dur: 0.13, gain: 0.2 * g }); S.burst(t, { dur: 0.03, f: 1150 * k, q: 1.6, gain: 0.05 * g }); galNz(S, t, { dur: 0.09, f0: 900 * k, f1: 360, q: 0.7, gain: 0.034 * g, peak: 0.1 }); };
  Object.assign(SOUNDS, {
    // a whole stride. t is its strong step: at a walk three more come after it, at a canter two quick ones run up to it, at a gallop three do
    galStride(S, t, o = {}) { const g = o.g ?? 1, p = o.p || 1, L = p === 1 ? [[0, 1], [0.225, 0.4], [0.45, 0.62], [0.675, 0.34]] : p === 2 ? [[-0.31, 0.4], [-0.155, 0.52], [0, 1.1]] : [[-0.255, 0.42], [-0.17, 0.5], [-0.085, 0.6], [0, 1.25]]; for (const [d, k] of L) if (t + d > S.ac.currentTime - 0.01) foot(S, Math.max(S.ac.currentTime, t + d), g * k, p === 1 ? 0.92 : k > 0.9 ? 0.86 : 1.12); if (p > 1) galNz(S, t, { dur: 0.24, f0: 520, f1: 240, q: 0.8, gain: 0.03 * g, peak: 0.12 }); },
    galStep(S, t, o = {}) { foot(S, t, 0.8 * (o.g ?? 1), 1.2); S.burst(t + 0.02, { dur: 0.05, f: 700, q: 1, gain: 0.05 * (o.g ?? 1) }); },
    galStamp(S, t, o = {}) { const g = o.g ?? 1, k = o.k ?? 1; S.thump(t, { f0: 150 * k, f1: 34, dur: 0.3, gain: 0.3 * g }); S.burst(t, { dur: 0.08, f: 620 * k, q: 0.8, gain: 0.13 * g }); galNz(S, t, { dur: 0.3, f0: 760, f1: 200, q: 0.6, gain: 0.07 * g, peak: 0.05 }); },
    // the lance drawn back: leather, and the flag snapping round behind it
    galPull(S, t, o = {}) { const g = o.g ?? 1, k = o.k ?? 1; galNz(S, t, { dur: 0.16, f0: 420 * k, f1: 980 * k, q: 4, gain: 0.05 * g, peak: 0.6 }); S.burst(t + 0.11, { dur: 0.05, f: 1700 * k, q: 1.1, gain: 0.09 * g }); S.pluck(t + 0.02, { f: 196 * k, gain: 0.07 * g, dur: 0.26 }); },
    galLunge(S, t, o = {}) { const g = o.g ?? 1, k = o.k ?? 1; galNz(S, t, { dur: 0.17, f0: 700 * k, f1: 3000 * k, q: 1.5, gain: 0.12 * g, peak: 0.6 }); S.thump(t + 0.04, { f0: 190 * k, f1: 80, dur: 0.12, gain: 0.08 * g }); },
    galFlap(S, t, o = {}) { const g = o.g ?? 1, k = o.k ?? 1; for (const [d, a] of [[0, 1], [0.09, 0.7], [0.2, 0.85], [0.33, 0.45]]) { S.burst(t + d, { dur: 0.045, f: (1500 - 700 * d) * k, q: 1, gain: 0.2 * g * a }); galNz(S, t + d, { dur: 0.09, f0: 600, f1: 1300, q: 0.8, gain: 0.09 * g * a, peak: 0.3 }); } },
    galSnort(S, t, o = {}) { const g = o.g ?? 1, k = o.k ?? 1; for (let i = 0; i < 7; i++) galNz(S, t + i * 0.036, { dur: 0.04, f0: (620 - 30 * i) * k, f1: 420 * k, q: 1.2, gain: 0.17 * g * (1 - i * 0.09), peak: 0.3 }); galNz(S, t, { dur: 0.32, f0: 1900 * k, f1: 700 * k, q: 0.8, gain: 0.03 * g, peak: 0.2 }); },
    galLeap(S, t, o = {}) { const g = o.g ?? 1; foot(S, t, 1.3 * g, 0.8); galNz(S, t + 0.03, { dur: 0.5, f0: 300, f1: 1300, q: 0.9, gain: 0.09 * g, peak: 0.4 }); },
    galKnock(S, t, o = {}) { const k = o.k ?? 1; S.pluck(t, { f: 262 * k, gain: 0.15, dur: 0.24 }); S.burst(t, { dur: 0.03, f: 1250 * k, q: 2.2, gain: 0.13 }); S.thump(t, { f0: 210 * k, f1: 120 * k, dur: 0.09, gain: 0.13 }); },
    // fire
    galDragF(S, t, o = {}) { const L = o.L || 0.6; galNz(S, t, { dur: L, f0: 300, f1: 1100, q: 0.7, gain: 0.08, peak: 0.7 }); for (let i = 0; i < 8; i++) S.burst(t + L * (i + hash2(i, 1, 71)) / 8, { dur: 0.018, f: 1900 + 1600 * hash2(i, 2, 71), q: 2, gain: 0.045 }); },
    galFlick(S, t) { galNz(S, t, { dur: 0.36, f0: 380, f1: 1900, q: 0.9, gain: 0.12, peak: 0.45 }); S.thump(t + 0.05, { f0: 130, f1: 60, dur: 0.2, gain: 0.1 }); },
    galRoar(S, t, o = {}) { const L = o.L || 2, g = o.g ?? 1; galNz(S, t, { dur: L, f0: 130, f1: 420, q: 0.6, gain: 0.16 * g, peak: 0.55 }); galNz(S, t + 0.1, { dur: L, f0: 500, f1: 1500, q: 0.6, gain: 0.06 * g, peak: 0.55 }); for (let i = 0; i < 14; i++) S.burst(t + L * (i + hash2(i, 3, 72)) / 14, { dur: 0.03, f: 900 + 1500 * hash2(i, 4, 72), q: 1.6, gain: 0.05 * g }); },
    // rope
    galLoop(S, t, o = {}) { const L = o.L || 1, n = Math.max(2, Math.round(L / 0.21)); for (let i = 0; i < n; i++) galNz(S, t + i * L / n, { dur: 0.17, f0: 520, f1: 1250, q: 1.4, gain: 0.08 + 0.08 * i / n, peak: 0.5 }); },
    galTight(S, t, o = {}) { const g = o.g ?? 1, k = o.k ?? 1; S.burst(t, { dur: 0.035, f: 2100 * k, q: 1.2, gain: 0.13 * g }); S.pluck(t, { f: 146 * k, gain: 0.14 * g, dur: 0.4 }); galNz(S, t + 0.03, { dur: 0.22, f0: 500 * k, f1: 260, q: 5, gain: 0.06 * g, peak: 0.2 }); },
    galDrag(S, t) { S.thump(t + 0.38, { f0: 120, f1: 46, dur: 0.22, gain: 0.2 }); galNz(S, t + 0.4, { dur: 1.1, f0: 700, f1: 420, q: 0.7, gain: 0.07, peak: 0.15 }); },
    // the wagon
    galSmash(S, t) { S.thump(t, { f0: 170, f1: 30, dur: 0.4, gain: 0.3 }); for (let i = 0; i < 6; i++) S.burst(t + 0.02 * i + 0.03 * hash2(i, 5, 73), { dur: 0.05, f: 500 + 900 * hash2(i, 6, 73), q: 1.8, gain: 0.12 * (1 - i * 0.12) }); galNz(S, t, { dur: 0.4, f0: 1500, f1: 300, q: 0.7, gain: 0.09, peak: 0.05 }); },
    // every fire out at once, as far as you can see
    galOut(S, t) { galNz(S, t, { dur: 1, f0: 1500, f1: 85, q: 0.5, gain: 0.13, peak: 0.07 }); S.thump(t + 0.02, { f0: 64, f1: 24, dur: 0.9, gain: 0.13 }); galNz(S, t + 0.3, { dur: 1.3, f0: 340, f1: 520, q: 1.4, gain: 0.022, peak: 0.4 }); },
    galCrash(S, t) { S.thump(t, { f0: 140, f1: 24, dur: 0.8, gain: 0.27 }); S.thump(t + 0.03, { f0: 90, f1: 40, dur: 0.4, gain: 0.12 }); for (let i = 0; i < 9; i++) S.burst(t + 0.025 * i, { dur: 0.06, f: 380 + 900 * hash2(i, 7, 74), q: 1.5, gain: 0.12 * (1 - i * 0.09) }); galNz(S, t, { dur: 1.1, f0: 1100, f1: 160, q: 0.6, gain: 0.12, peak: 0.04 }); },
    galDrop(S, t, o = {}) { const g = o.g ?? 1, k = o.k ?? 1; galNz(S, t, { dur: 0.3, f0: 900 * k, f1: 260 * k, q: 0.7, gain: 0.13 * g, peak: 0.6 }); S.thump(t + 0.24, { f0: 100, f1: 60, dur: 0.16, gain: 0.1 * g }); S.burst(t + 0.24, { dur: 0.06, f: 480, q: 0.9, gain: 0.08 * g }); },
    galRip(S, t) { for (let i = 0; i < 6; i++) S.burst(t + i * 0.017, { dur: 0.022, f: 1500 + 260 * i, q: 1.3, gain: 0.08 }); galNz(S, t, { dur: 0.16, f0: 1100, f1: 3000, q: 1, gain: 0.1, peak: 0.3 }); },
    // her, on her own feet
    galSheath(S, t, o = {}) { const g = o.g ?? 1, k = o.k ?? 1; galNz(S, t, { dur: 0.24, f0: 1500 * k, f1: 3800 * k, q: 5, gain: 0.05 * g, peak: 0.7 }); S.ring(t + 0.2, { f: 1320 * k, gain: 0.025 * g, dur: 0.5 }); },
    galSlash(S, t, o = {}) { const g = o.g ?? 1, k = o.k ?? 1; galNz(S, t, { dur: 0.15, f0: 900 * k, f1: 4200 * k, q: 1.6, gain: 0.13 * g, peak: 0.5 }); S.ring(t + 0.06, { f: 1760 * k, gain: 0.02 * g, dur: 0.35 }); },
    galWhistle(S, t, o = {}) { const g = o.g ?? 1; galTn(S, t, { f0: 1480, f1: 2090, dur: 0.17, gain: 0.05 * g, type: 'sine' }); galTn(S, t + 0.21, { f0: 2350, f1: 1560, dur: 0.3, gain: 0.055 * g, type: 'sine' }); },
    galMount(S, t) { galNz(S, t, { dur: 0.16, f0: 320, f1: 760, q: 3, gain: 0.06, peak: 0.4 }); S.thump(t + 0.06, { f0: 150, f1: 70, dur: 0.16, gain: 0.13 }); S.burst(t + 0.07, { dur: 0.04, f: 1900, q: 2, gain: 0.05 }); },
    galFall(S, t) { galNz(S, t, { dur: 0.4, f0: 1200, f1: 400, q: 0.8, gain: 0.08, peak: 0.3 }); S.thump(t + 0.5, { f0: 150, f1: 42, dur: 0.3, gain: 0.21 }); for (const [d, f] of [[0.5, 1500], [0.55, 900], [0.63, 1200]]) S.burst(t + d, { dur: 0.05, f, q: 1.6, gain: 0.1 }); galNz(S, t + 0.72, { dur: 0.2, f0: 1600, f1: 3800, q: 5, gain: 0.05, peak: 0.6 }); },
    galSit(S, t) { galNz(S, t, { dur: 0.34, f0: 900, f1: 420, q: 0.8, gain: 0.06, peak: 0.4 }); S.thump(t + 0.16, { f0: 90, f1: 50, dur: 0.2, gain: 0.12 }); },
    // she's gone up a step
    galUp(S, t, o = {}) { const p = o.p || 2; S.pluck(t, { f: sfxNote(196, p === 3 ? 7 : 4), gain: 0.09, dur: 0.5 }); S.pluck(t + 0.09, { f: sfxNote(196, p === 3 ? 12 : 9), gain: 0.1, dur: 0.7 }); galNz(S, t, { dur: 0.3, f0: 500, f1: 1500, q: 1, gain: 0.05, peak: 0.6 }); },
    // air
    galWind(S, t, o = {}) { const L = o.L || 1.7, g = o.g ?? 1; galNz(S, t, { dur: L, f0: 260, f1: 900, q: 1.2, gain: 0.12 * g, peak: 0.6 }); galNz(S, t + 0.2, { dur: L * 0.8, f0: 900, f1: 1700, q: 3, gain: 0.03 * g, peak: 0.5 }); },
    galVoid(S, t, o = {}) { const L = o.L || 5; galNz(S, t, { dur: L, f0: 700, f1: 220, q: 0.8, gain: 0.08, peak: 0.08 }); galTn(S, t, { f0: 74, f1: 49, dur: L, gain: 0.06, type: 'sine' }); galNz(S, t + 0.2, { dur: L - 0.3, f0: 240, f1: 620, q: 3, gain: 0.05, peak: 0.8 }); },
  });
}
