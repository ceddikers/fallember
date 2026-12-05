'use strict';
// TITLE · "First Light". hyuugame's first song (2026-12-05), written to try Gravecaller's score engine here
// (js/score.js). Classic fantasy, as the plan asks: a harp prelude, a flute theme over strings, then the violins and
// horns take it up with a timpani swell and it comes home to E-flat. A starting point; change it freely.
// The format: see the top of js/score.js. A song file keeps its names inside its own function.
(() => {
const { seq, arp, pads, hit } = Mu;

// Each chord: [bass, middle voicing]. The harp breaks the middle voicing up and over the octave.
const CH = {
  'Eb': ['Eb2', 'G3 Bb3 Eb4'], 'Bb/D': ['D2', 'F3 Bb3 D4'], 'Cm': ['C2', 'G3 C4 Eb4'], 'Ab': ['Ab1', 'Ab3 C4 Eb4'],
  'Fm': ['F2', 'F3 Ab3 C4'], 'Bb': ['Bb1', 'F3 Bb3 D4'], 'Eb/G': ['G1', 'G3 Bb3 Eb4'], 'Gm': ['G1', 'G3 Bb3 D4'],
  'Bbsus': ['Bb1', 'F3 Bb3 Eb4'],
};
const mids = hs => hs.map(n => CH[n][1]), lows = hs => hs.map(n => CH[n][0]);
const harp = (hs, bar, dyn = 'mp') => arp(mids(hs), [0, 1, 2, 3, 4, 5, 4, 3], 'harp', bar, { every: 2, dyn });
const strings = (hs, bar, dyn = 'p') => [
  ...pads(mids(hs), 'vla', bar, { dyn, swell: 0, attack: 0.4, release: 1.2 }),
  ...pads(lows(hs), 'cb', bar, { dyn, swell: 0, attack: 0.3, release: 1.2 }),
  ...pads(lows(hs), 'vc', bar, { dyn, swell: 0, attack: 0.3, release: 1.2, oct: 1 }),
];
const FLUTE = { breath: 0.12, vib: 14, vibRate: 5, attack: 0.05, release: 0.6 };
const VLN = { vib: 12, attack: 0.1, release: 0.7 };

const PRELUDE = ['Eb', 'Cm', 'Ab', 'Bbsus'];
const THEME = ['Eb', 'Bb/D', 'Cm', 'Ab', 'Fm', 'Bb', 'Eb/G', 'Bb'];
const THEME_V = 'G5.4 F5.2 Eb5.2 Bb4.8 | F5.4 Eb5.2 D5.2 Bb4.8 | Eb5.4 D5.2 C5.2 G5.6 F5.2 | Eb5.12> r.4 | '
  + 'Ab5.4 G5.2 F5.2 C5.8 | D5.4 Eb5.2 F5.2 Bb5.8 | G5.6 F5.2 Eb5.4 C5.4 | D5.12> r.4';
const SWELL = ['Ab', 'Bb', 'Gm', 'Cm', 'Fm', 'Bb', 'Eb', 'Eb'];
const SWELL_V = 'C6.6 Bb5.2 Ab5.4 Eb5.4 | D6.6 C6.2 Bb5.4 F5.4 | Bb5.4 G5.4 D6.8< | Eb6.8 D6.4 C6.4 | '
  + 'Ab5.4 C6.4 F6.8< | F6.6 Eb6.2 D6.4 Bb5.4 | Eb6.16> | r.16';

SONGS.title = {
  title: 'TITLE', name: 'First Light', info: 'E-flat major · 4/4 · 72 bpm · harp, flute, strings, horns, timpani, glockenspiel',
  bpm: 72, barLen: 16, loop: 1,
  mix: { harp: 0.36, flute: 0.42, vln: 0.36, vla: 0.24, vc: 0.3, cb: 0.36, horn: 0.3, timproll: 0.3, timp: 0.36, glock: 0.2 },
  sections: [
    { name: 'PRELUDE', bars: 4, build: () => [
      ...harp(PRELUDE, 0, 'p'),
      ...pads(mids(PRELUDE), 'vla', 0, { dyn: 'pp', swell: 1, attack: 1, release: 1.5 }),
      ...seq('pp Eb2.32< Ab1.16 Bb1.16>', 'cb', 0, { attack: 1 }),
      ...seq('p Bb5.12 r.4 | G5.12 r.4 | C6.12 r.4 | F5.12 r.4', 'glock', 0, { release: 2 }),
    ] },
    { name: 'THEME · FLUTE', bars: 8, build: () => [
      ...harp(THEME, 0), ...strings(THEME, 0),
      ...seq('mf ' + THEME_V, 'flute', 0, FLUTE),
    ] },
    { name: 'SWELL · VIOLINS', bars: 8, build: () => [
      ...harp(SWELL, 0, 'mf'), ...strings(SWELL, 0, 'mp'),
      ...seq('f ' + SWELL_V, 'vln', 0, VLN),
      ...seq('mp Eb4.16 | F4.16 | G4.8 F4.8 | G4.16< | Ab4.8 C5.8 | Bb4.16 | Bb4.16> | r.16', 'horn', 0, { attack: 0.12, release: 0.8 }),
      hit('timproll', 0, 4, 0, 'p'), hit('timproll', 1, 5, 0, 'mp'), hit('timp', 3, 6, 0, 'f'),
      ...seq('r.16 | r.16 | r.16 | r.16 | r.16 | r.16 | mp Bb5.8 G5.8 | Eb6.16', 'glock', 0, { release: 2 }),
    ] },
  ],
};
})();
