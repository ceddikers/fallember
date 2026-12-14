'use strict';
// BOSS · SABLE (plan 21: "Her theme is First Light played slow and low, in a minor key"). Written again 2026-12-14. She keeps time, so a clock goes through all of it, on wood, and now and then it's the only thing there.
// Phase 1, "The Slow Hour", E-flat minor, 54: the tune on one cello two octaves down with a piano; the violins with a horn answering; THE HOUR STRIKES, everybody on the first beat and the strings
// running four times as fast as the clock; four bars up; and the tune in F-sharp minor.
// Phase 2, "The Other Side", from her world opening (js/music.js), E minor, 144: the brass have it over a hard rhythm. THE SEAM: one phrase pulled up a minor third each time. First Light in G with the choir,
// then nothing but the clock and a violin, the climb, and F-sharp minor.
(() => {
const E = Epic, H = House, { seq, drums, hit, impact, rise } = Mu, { prog } = H, L = E.LIGHT[16];
const A = 'Ebm Bb/D Cb Ebm/Bb Abm Bb Ebm/Gb Bb7', TUNE = 'Gb5.4 F5.2 Eb5.2 Bb4.8 | F5.4 Eb5.2 D5.2 Bb4.8 | Eb5.4 Db5.2 Cb5.2 Gb5.6 F5.2 | Eb5.16> | Ab5.4 Gb5.2 F5.2 Cb5.8 | D5.4 Eb5.2 F5.2 Bb5.8 | Gb5.6 F5.2 Eb5.4 Bb4.4 | D5.16<';
const REPLY = 'Bb4.16 | Bb4.8 F4.8 | Gb4.16 | Gb4.8 Bb4.8 | Cb5.16 | F4.8 D5.8 | Eb5.16 | F4.8 Ab4.8';
const SING = 'r.8 Bb5.8 | r.8 D6.4 F6.4 | Eb6.16 | Bb5.8 Gb5.8 | Eb6.8 Cb6.8 | D6.16 | Eb6.8 Bb5.8 | Ab5.8 F5.8';
const tick = (n, fast, v = 1) => drums(fast ? '7.3.5.3.6.3.5.3.' : '7...4...5...4...', 'wood', 0, n, { v: 0.5 * v }), bell = n => Array.from({ length: Math.ceil(n / 2) }, (_, i) => hit('rin', 1, i * 2, 0, 'mf'));
SONGS['boss-sable'] = E.song({
  title: 'BOSS · SABLE', name: 'The Slow Hour', info: 'E-flat minor, then F-sharp minor · 4/4 · 54 bpm · First Light, slow and low: one cello and a piano, a clock on wood, violins, horn, then everybody · phase 2: The Other Side',
  bpm: 54, p2: 'boss-sable-2', gain: 0.84, mix: { wood: 0.3, rin: 0.4 },
  sections: [
    { name: 'THE CROSSROADS', bars: 2, build: () => { const P = prog('Ebm Cb,Bb'); return [...tick(2), ...bell(2), ...H.low(P, 'cb', 0, { lo: 26, dyn: 'mf', attack: 0.6 }), ...H.low(P, 'piano', 0, { lo: 26, dyn: 'f', release: 1.6 }), ...H.pad(P, 'vctrem', 0, { mid: 50, dyn: 'p', swell: 1, attack: 1 }), ...seq('mf r.8 Bb5.8 | r.8 Bb5.8', 'piano', 0, { release: 1.4 }), hit('gong', 0, 0, 0, 'mf'), hit('timproll', 0, 1, 8, 'mf')]; } },
    { name: 'THE SLOW HOUR', bars: 8, build: () => [...tick(8), ...bell(8), ...E.calm(prog(A), TUNE, { who: 'vc', oct: -1 }), ...E.play(TUNE, 'bassoon-2*.6', { dyn: 'mf' })] },
    { name: 'THE HOUR TURNS', bars: 8, build: () => { const P = prog(A); return [...tick(8), ...bell(8), ...H.wave(P, 0, { mid: 60, dyn: 'f' }), ...H.roll(P, 'piano', 0, { lo: 31, dyn: 'f', hold: 4, release: 0.9 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f', attack: 0.2 }), ...H.pad(P, 'tbn', 0, { mid: 53, dyn: 'mp', attack: 0.3 }), ...E.play(TUNE, 'vln vln-1*.9 vla-1*1.1 oboe*.6'), ...E.play(REPLY, 'horn*1.2 vc-1', { dyn: 'f' }), ...H.kit('half', 0, 8, { v: 0.8, fill: true, crash: 'mf' })]; } },
    { name: 'THE HOUR STRIKES', bars: 8, build: () => { const P = prog(A); return [...tick(8, true), ...bell(8), ...E.bed(P, { riff: 'R..rR.r.R..rR.rr', run: ['vlaspic:62', 'piano:66:.6'], lh: 0, every: 0.5, weight: 1, kit: 'half', fill: true, crash: 'ff' }), ...H.hammer(P, 0, '9...............', { v: 0.8 }), ...E.play(TUNE, E.WHO.brass + ' vla-1'), ...E.play(SING, 'vln vln-1*.8 flute*.7')]; } },
    { name: 'THE CLIMB', bars: 4, build: () => [...E.climb('four', 6, { hit: '9.9.9.9.9.9.9.9.' })] },
    { name: 'THE HOUR STRIKES AGAIN', bars: 8, build: () => { const P = prog(A, { tr: 3 }); return [...tick(8, true), ...bell(8), ...E.bed(P, { riff: 'R..rR.r.R..rR.rr', run: ['vlaspic:63', 'piano:68:.6'], lh: 0, every: 0.5, weight: 1, organ: 1, kit: 'half', fill: true, crash: 'ff' }), ...H.hammer(P, 0, '9...............', { v: 0.8 }), ...E.play(TUNE, E.WHO.all, { tr: 3 }), ...H.grand(TUNE, P, 0, { tr: 3 })]; } },
  ],
});

const HARD = 'R.rrR.r.R.rrR.rr';
const other = (tr, o) => { const P = prog(A, { tr }); return [...tick(8, true), ...E.bed(P, { riff: HARD, run: 'vlaspic:62', kit: 'drive', weight: 1, ...o }), ...E.play(TUNE, o.who, { tr }), ...H.grand(TUNE, P, 0, { tr, oct: o.oct || 0, v: 0.9 })]; };
const CELL = 'Gb5.3 F5.3 Eb5.2 Bb5.8 | Cb6.3 Bb5.3 Gb5.2 F5.4 D5.4';
SONGS['boss-sable-2'] = E.song({
  title: 'BOSS · SABLE · PHASE 2', name: 'The Other Side', info: 'E minor, G major, then F-sharp minor · 4/4 · 144 bpm · all the brass, violins, the clock twice as fast, organ, choir in three places',
  bpm: 144, cut: false, gain: 0.72, mix: { wood: 0.26, rin: 0.4 }, rise: { bars: 2, build: () => rise('E2', 2) },
  sections: [
    { name: 'IMPACT', bars: 2, build: () => { const P = prog('Em F,B'); return H.hush([...impact('E2', 0, { v: 1.1 }), ...H.sing('ff G5.16 | F5.8 F#5.8', P, 0, { parts: 3, vow: 'a' }), ...H.riff(P, 0, 'R...............|R..R..R.RRRRRRRR'), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'ff' }), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'ff', release: 0.2 }), ...tick(1, false, 1.6), hit('timproll', 1, 1, 0, 'ff')], 30); } },
    { name: 'THE OTHER SIDE', bars: 8, build: () => other(1, { who: E.WHO.brass + ' vla-1*1.2', oct: -1, crash: 'ff' }) },
    { name: 'THE OTHER SIDE, WITH VIOLINS', bars: 8, build: () => [...other(1, { who: 'horn-1 tbn-2*.8 vc-1', oct: -1, fill: true }), ...E.play(SING, 'vln*1.1 vln-1*.9 flute*.8 oboe-1*.6', { tr: 1 })] },
    { name: 'THE SEAM', bars: 8, build: () => { const X = E.thrice('Ebm Cb,Bb', CELL, [1, 4, 7, 10], (t, tr, bar) => E.play(t, 'vln vln-1*.8 vla-1*1.2 horn-1 tpt-1 tbn-2', { tr: tr > 6 ? tr - 12 : tr, bar })); return H.hush([...tick(8, true), ...X.tune, ...H.hammer(X.P, 0, '9..9..9.9..9..9.', { v: 0.8 }), ...H.riff(X.P, 0, 'R..R..R.R..R..R.'), ...H.low(X.P, 'organped', 0, { lo: 28, dyn: 'f' }), ...H.kit('march', 0, 8, { fill: true, crash: 'ff' })], 124); } },
    { name: 'FIRST LIGHT', bars: 8, build: () => { const P = prog(L.SP.replace('G7', 'Bb'), { tr: 4 }), T = L.S.replace('D6.8 B5.8', 'D6.16<'); return [...impact('C2', 0, { v: 0.8 }), ...E.bed(P, { riff: 'R..r..R.R..r..r.', brass: 0, wave: 64, weight: 1, organ: 1, kit: 'drive', fill: true, crash: 'ff' }), ...E.play(T, 'vln-1 vln*.8 flute*.8 oboe-1*.7 vla-1*1.1 horn-2 tpt-1 vc-2', { tr: 4 }), ...H.grand(T, P, 0, { tr: 4, oct: -1 }), ...H.sing('ff ' + T, P, 0, { tr: 4, oct: -1, parts: 2, vow: 'ao' })]; } },
    { name: 'ONLY THE CLOCK', bars: 4, bpm: 72, build: () => [...tick(4, false, 1.4), ...bell(4), ...E.calm(prog('Ebm Cb Abm Bb7', { tr: 1 }), 'Gb5.4 F5.2 Eb5.2 Bb4.8 | Eb5.4 Db5.2 Cb5.2 Gb5.8 | Cb6.8 Ab5.8 | F5.8 D5.8<', { tr: 1 })] },
    { name: 'THE CLIMB', bars: 8, build: () => [...tick(5, true), ...E.climb('half', 6)] },
    { name: 'THE OTHER SIDE, HIGHER', bars: 8, build: () => [...other(3, { who: E.WHO.all, organ: 1, crash: 'ff', run: ['vlaspic:64', 'vlnspic:73:.5'] })] },
    { name: 'EVERY HOUR AT ONCE', bars: 8, build: () => [...other(3, { who: E.WHO.brass + ' vc-1', organ: 1, fill: true, crash: 'ff', oct: -1, run: 'vlaspic:64' }), ...E.play(SING, 'vln vln-1*.9 flute*.8 oboe-1*.7', { tr: 3 }), ...H.sing('ff Gb4.16 | F4.16 | Eb5.8 Gb4.8 | Eb5.16 | Eb5.8 Cb5.8 | D5.16 | Eb5.16 | F5.16<', prog(A, { tr: 3 }), 0, { tr: 3, parts: 2, vow: 'ao' }), hit('gong', 1, 0, 0, 'f')] },
  ],
});
})();
