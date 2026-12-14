'use strict';
// FIGHT · "Steel and Cinder". The game's first battle song and the one heard most. Written again 2026-12-14 from the same two tunes (v0.23.0): the blade's, which opens on
// First Light's four notes in C minor (E flat, D, C, down to G), and First Light's own swell in E flat. It starts at once: a blow, a run up, two bars of stabs.
// Violins and piano say the tune, the brass answer it higher, the swell opens out, a piano and a cello have First Light to themselves over a soft drum, four
// bars climb, and it all comes back a minor third up.
(() => {
const E = Epic, H = House, { seq, hit } = Mu, { prog } = H, L = E.LIGHT[16];
const A = 'Cm Cm/Bb Ab Bb Cm Cm/Bb Ab G7sus,G7', DRIVE = 'R..r..R.R..r..r.';
const BLADE = 'Eb5.6 D5.2 C5.4 G4.4 | C5.2 D5.2 Eb5.2 F5.2 G5.8 | Ab5.6 G5.2 F5.4 Eb5.4 | D5.6 Eb5.2 F5.8 | Eb5.6 D5.2 C5.4 G4.4 | C5.2 Eb5.2 G5.2 Bb5.2 C6.8 | C6.4 Bb5.4 Ab5.4 G5.4 | G5.8 F5.4 D5.2 B4.2';
const HOLD = 'G4.16 | Bb4.16 | C5.8 Ab4.8 | F4.8 Bb4.8 | G4.16 | Bb4.8 G4.8 | Ab4.8 C5.8 | C5.8 B4.8';
const swell = (tr, o) => { const P = prog(L.SP, { tr }); return [...E.bed(P, { riff: DRIVE, wave: 64, weight: 1, kit: 'drive', fill: true, ...o }), ...E.play(L.S, 'vln-1 vln*.7 flute*.8 vla-1*1.1 vc-2*.9', { tr }), ...E.play(L.S, 'horn-2 tpt-1*.8', { tr })]; };
SONGS.fight = E.song({
  title: 'FIGHT', name: 'Steel and Cinder', info: 'C minor, then E-flat minor · 4/4 · 152 bpm · violins and piano, horns, trumpets, running violas, timpani, giant drums',
  bpm: 152, gain: 0.56,
  sections: [
    { name: 'STRIKE', bars: 2, build: () => { const P = prog('Cm Ab,G'), O = { lo: 28 }; return H.hush([
      ...Mu.impact('C2', 0, { v: 0.9 }), ...H.hammer(P, 0, '9...............|9..9..9...9..9..', { v: 1 }), ...H.riff(P, 0, 'R.......RRRRRRRR|R..R..R...R..R..'), ...E.play('C4.4 r.4 G4.1 Ab4.1 B4.1 C5.1 D5.1 Eb5.1 F5.1 G5.1 | Ab5.3 Ab5.3 Ab5.4 G5.3 G5.3', 'vln vla-1*1.2 piano piano-1*.8'),
      ...seq('ff C4+Eb4+G4.4 r.12 | C4+Eb4+Ab4.3 C4+Eb4+Ab4.3 C4+Eb4+Ab4.4 B3+D4+G4.3 B3+D4+G4.3', 'horn', 0, E.WND), hit('timproll', 0, 0, 8, 'f'), hit('crash', 1, 1, 0, 'f')], 31); } },
    { name: 'THE BLADE', bars: 8, build: () => { const P = prog(A); return [...E.bed(P, { riff: DRIVE, brass: 0, run: 'vlaspic:62', kit: 'drive' }), ...E.play(BLADE, E.WHO.strings), ...H.grand(BLADE, P, 0, { v: 0.8 }), ...seq('mf ' + HOLD, 'horn', 0, { ...E.WND, oct: -1 })]; } },
    { name: 'THE BLADE, WITH HORNS', bars: 8, build: () => { const P = prog(A); return [...E.bed(P, { riff: DRIVE, run: ['vlaspic:62', 'vlnspic:73:.6'], kit: 'drive', fill: true, weight: 1 }), ...E.play(BLADE, E.WHO.brass), ...E.play(HOLD, 'vln+1*.9 vln*.8 vla*1.2', { x: { attack: 0.12 } }), ...H.grand(BLADE, P, 0, { v: 0.9, oct: -1 })]; } },
    { name: 'THE SWELL', bars: 8, build: () => swell(0) },
    { name: 'FIRST LIGHT', bars: 8, build: () => { const P = prog('Eb Bb/D Cm Ab Fm Bb Eb/G G7'); return [...E.calm(P, L.T.replace('D5.16<', 'D5.8 B4.8'), { who: 'piano', under: ['Bb4.16 | F4.8 Bb4.8 | G4.16 | C5.8 Ab4.8 | Ab4.16 | F4.8 D4.8 | Eb4.8 G4.8 | B4.16<', 'vc', -1] }), ...H.kit('pulse', 0, 8, { crash: 'p' })]; } },
    { name: 'FOUR BARS UP', bars: 4, build: () => E.climb('four', 3) },
    { name: 'THE BLADE, HIGHER', bars: 8, build: () => { const P = prog(A, { tr: 3 }); return [...E.bed(P, { riff: DRIVE, run: ['vlaspic:64', 'vlnspic:74:.6'], kit: 'drive', fill: true, weight: 1, organ: 1, crash: 'ff' }), ...E.play(BLADE, E.WHO.all, { tr: 3 }), ...H.grand(BLADE, P, 0, { tr: 3 })]; } },
    { name: 'THE SWELL, HIGHER', bars: 8, build: () => swell(3, { organ: 1, run: 'vlaspic:64', crash: 'ff' }) },
  ],
});
})();
