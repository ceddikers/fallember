'use strict';
// ELITE · "Cinder and Bone". Written again 2026-12-14 from its own tunes (v0.53.x). "Steel and Cinder"'s harder cousin: everybody low plays threes against the bar (3, 3, 2), and the
// second chord is the half step over home. The tune starts low, on violas, cellos and horns together, and goes up when the violins take it. THE BONES says one phrase four times, a
// minor third higher each time. First Light's notes are the tune's first four, and come back in E flat in the middle.
(() => {
const E = Epic, H = House, { seq, hit } = Mu, { prog } = H;
const A = 'Cm Db/F Cm/Eb Cm Cm/Bb Ab Fm7 G7sus,G7', BONE = 'R..R..R.R..R..R.';
const TUNE = 'Eb5.6 D5.2 C5.4 G4.4 | Ab4.4 F5.4 Eb5.4 Db5.4 | C5.6 D5.2 Eb5.4 G5.4 | C5.12 r.4 | G5.6 F5.2 Eb5.4 C5.4 | Eb5.4 Ab5.4 C6.8 | C6.6 Bb5.2 Ab5.4 F5.4 | G5.8 F5.4 D5.2 B4.2';
const HIGH = 'C6.16 | Db6.8 Ab5.8 | G5.16 | Eb6.8 C6.8 | Bb5.8 G5.8 | Ab5.16 | F5.8 Ab5.8 | C6.8 B5.8';
const B = 'Ab Bb Eb Cm Fm Db G7sus G7', BT = 'C5.8 Eb5.4 Ab5.4 | F5.6 D5.2 Bb4.8 | G5.6 F5.2 Eb5.4 Bb4.4 | C5.4 Eb5.4 G5.8 | Ab5.6 G5.2 F5.4 C5.4 | Db5.4 F5.4 Ab5.8< | G5.12 F5.4 | D5.8 B4.8';
const CELL = 'C5.3 G5.3 Ab5.2 G5.8 | F5.3 Eb5.3 D5.2 Eb5.4 C5.4';
SONGS.elite = E.song({
  title: 'ELITE', name: 'Cinder and Bone', info: 'C minor, then D minor · 4/4, in threes · 156 bpm · low strings and horns on one line, then violins, all the brass, giant drums',
  bpm: 156, gain: 0.68,
  sections: [
    { name: 'STRIKE', bars: 2, build: () => { const P = prog('Cm Db,G'); return H.hush([...Mu.impact('C2', 0), ...H.riff(P, 0, BONE + '|R..R..R.RRRRRRRR'), ...H.hammer(P, 0, '9..9..9.9..9..9.|9..9..9.9.9.9.9.', { v: 0.9 }), ...seq('ff C4+Eb4+G4.16 | Db4+F4+Ab4.8 B3+D4+G4.6', 'horn', 0, E.WND), hit('gong', 0, 0, 0, 'f'), hit('timproll', 0, 1, 0, 'f')], 30); } },
    { name: 'ALL THE LOW ONES', bars: 8, build: () => { const P = prog(A); return [...E.bed(P, { riff: BONE, bow: 0, lh: 0, kit: 'drive' }), ...E.play(TUNE, E.WHO.low), ...E.play(TUNE, 'piano-1 piano-2*.8'), ...E.play(TUNE, 'vln-1*.8')]; } },
    { name: 'THE VIOLINS TAKE IT', bars: 8, build: () => { const P = prog(A); return [...E.bed(P, { riff: BONE, run: 'vlaspic:62', kit: 'drive', fill: true, weight: 1 }), ...E.play(TUNE, E.WHO.strings + ' horn-1*.9'), ...H.grand(TUNE, P, 0)]; } },
    { name: 'IN THE LIGHT', bars: 8, build: () => { const P = prog(B); return [...E.bed(P, { riff: 'R.....R.R.....r.', brass: 0, wave: 64, weight: 1, kit: 'light', fill: true }), ...E.play(BT, 'vln vla-1*1.1 flute+1*.6 horn-1'), ...H.grand(BT, P, 0, { v: 0.8 })]; } },
    { name: 'THE BONES', bars: 8, build: () => { const X = E.thrice('Cm Ab,G', CELL, [0, 3, 6, 9], (t, tr, bar) => E.play(t, tr > 5 ? 'vln vln-1*.8 horn-1 tpt-1 tbn-2' : 'horn-1 tbn-2 vla-1*1.3 vln-1', { tr, bar })); return H.hush([...X.tune, ...H.hammer(X.P, 0, '9..9..9.........|........9..9..9.', { v: 1 }), ...H.riff(X.P, 0, BONE), ...H.low(X.P, 'organped', 0, { lo: 28, dyn: 'f' }), ...H.kit('march', 0, 8, { fill: true })], 124); } },
    { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 2) },
    { name: 'A STEP HIGHER', bars: 8, build: () => { const P = prog(A, { tr: 2 }); return [...E.bed(P, { riff: BONE, run: ['vlaspic:64'], kit: 'drive', weight: 1, organ: 1, crash: 'ff' }), ...E.play(TUNE, E.WHO.brass + ' vla*1.2 vc-1', { tr: 2 }), ...E.play(HIGH, 'vln vln-1*.8 flute*.8', { tr: 2 }), ...H.grand(TUNE, P, 0, { tr: 2 })]; } },
    { name: 'IN THE LIGHT, HIGHER', bars: 8, build: () => { const P = prog(B, { tr: 2 }); return [...E.bed(P, { riff: BONE, wave: 66, run: 'vlnspic:74:.6', kit: 'drive', fill: true, weight: 1, organ: 1, crash: 'ff' }), ...E.play(BT, E.WHO.all, { tr: 2 }), ...H.grand(BT, P, 0, { tr: 2 })]; } },
  ],
});
})();
