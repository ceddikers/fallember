'use strict';
// ROAD · "The Road Out" (v0.23.0, docs/plan/09-music.md). The run's map. Final Fantasy's world map plays the main
// theme (FFVII, FFIX), so this is "First Light" setting out: the same tune and chords, marching in E-flat, the horns
// taking the theme over staccato strings and a snare, then the violins and flute the swell, with the horns under them.
(() => {
const { seq, arp, pads, drums, hit } = Mu;

const CH = {
  'Eb': ['Eb2', 'G3 Bb3 Eb4'], 'Bb/D': ['D2', 'F3 Bb3 D4'], 'Cm': ['C2', 'G3 C4 Eb4'], 'Ab': ['Ab1', 'Ab3 C4 Eb4'],
  'Fm': ['F2', 'F3 Ab3 C4'], 'Bb': ['Bb1', 'F3 Bb3 D4'], 'Eb/G': ['G1', 'G3 Bb3 Eb4'], 'Gm': ['G1', 'G3 Bb3 D4'],
  'Ab/Eb': ['Eb2', 'Ab3 C4 Eb4'], 'Bbsus': ['Bb1', 'F3 Bb3 Eb4'],
};
const mids = hs => hs.map(n => CH[n][1]), lows = hs => hs.map(n => CH[n][0]);
// the march: staccato violins on the eighths, basses on the beats, a snare and a soft bass drum
const march = (hs, bar, dyn = 'mp') => [
  ...arp(mids(hs), [0, 1, 2, 1], 'vlnspic', bar, { every: 2, dyn, oct: 1 }),
  ...arp(lows(hs), [0], 'cbspic', bar, { every: 4, dyn }),
  ...arp(lows(hs), [0, -1], 'vcspic', bar, { every: 4, dyn, oct: 1 }),
];
const snare = (bar, bars, v = 1) => [
  ...drums('7...3.3.6...3.33', 'snare', bar, bars, { v: 0.55 * v }),
  ...drums('6.......5.......', 'bdrum', bar, bars, { v: 0.6 * v }),
];
const HORN = { attack: 0.08, release: 0.5, vib: 8 };
const VLN = { vib: 12, attack: 0.1, release: 0.6 };

// "First Light"'s tune (js/songs/title.js), the theme and the swell
const THEME = ['Eb', 'Bb/D', 'Cm', 'Ab', 'Fm', 'Bb', 'Eb/G', 'Bb'];
const THEME_V = 'G5.4 F5.2 Eb5.2 Bb4.8 | F5.4 Eb5.2 D5.2 Bb4.8 | Eb5.4 D5.2 C5.2 G5.6 F5.2 | Eb5.12> r.4 | '
  + 'Ab5.4 G5.2 F5.2 C5.8 | D5.4 Eb5.2 F5.2 Bb5.8 | G5.6 F5.2 Eb5.4 C5.4 | D5.12> r.4';
const SWELL = ['Ab', 'Bb', 'Gm', 'Cm', 'Fm', 'Bb', 'Eb', 'Bbsus'];
const SWELL_V = 'C6.6 Bb5.2 Ab5.4 Eb5.4 | D6.6 C6.2 Bb5.4 F5.4 | Bb5.4 G5.4 D6.8< | Eb6.8 D6.4 C6.4 | '
  + 'Ab5.4 C6.4 F6.8< | F6.6 Eb6.2 D6.4 Bb5.4 | Eb6.12 r.4 | r.4 Bb4.4 C5.4 D5.4';

SONGS.road = {
  title: 'ROAD', name: 'The Road Out', info: 'E-flat major · 4/4 · 96 bpm · horns, trumpet, strings (staccato), flute, snare, bass drum, timpani',
  bpm: 96, barLen: 16, loop: 1,
  mix: { horn: 0.36, tpt: 0.24, vlnspic: 0.26, cbspic: 0.34, vcspic: 0.28, vln: 0.34, vla: 0.22, flute: 0.3, snare: 0.22, bdrum: 0.26, timp: 0.34, cb: 0.3, harp: 0.26 },
  sections: [
    { name: 'SETTING OUT', bars: 4, build: () => [
      ...drums('3...2.2.3...2.22|4...3.3.4...3.33|5...3.3.5...3.33|6...4.4.6..33333', 'snare', 0, 4, { v: 0.55 }),
      ...march(['Eb', 'Ab/Eb', 'Eb', 'Bbsus'], 0, 'p').filter(e => e.t >= 32 || e.inst !== 'vlnspic'),
      // the motif called on the horns, then climbing to the tonic
      ...seq('r.16 | r.16 | mf G4.4 F4.2 Eb4.2 Bb3.8 | C4.4 D4.4 Eb4.4 F4.4', 'horn', 0, HORN),
      hit('timp', 1, 3, 12, 'mf'),
    ] },
    { name: 'THEME · HORNS', bars: 8, build: () => [
      ...march(THEME, 0), ...snare(0, 8),
      ...seq('mf ' + THEME_V, 'horn', 0, { ...HORN, oct: -1 }),
      ...seq('p ' + THEME_V, 'tpt', 0, { ...HORN, oct: -1, v: 0.6 }).filter(e => e.t >= 64),   // the trumpet doubles the second half
      ...pads(lows(THEME), 'cb', 0, { dyn: 'p', swell: 0, attack: 0.2 }),
      hit('timp', 0, 0, 0, 'mf'), hit('timp', 0, 4, 0, 'mf'),
    ] },
    { name: 'SWELL · STRINGS', bars: 8, build: () => [
      ...march(SWELL, 0, 'mf'), ...snare(0, 8, 1.15),
      ...seq('f ' + SWELL_V, 'vln', 0, { ...VLN, oct: -1 }),
      ...seq('mp ' + SWELL_V, 'flute', 0, { attack: 0.05, release: 0.5, vib: 12, breath: 0.08 }).filter(e => e.t < 96),
      ...pads(mids(SWELL), 'horn', 0, { dyn: 'p', swell: 0, attack: 0.3, oct: -1 }),
      ...pads(mids(SWELL), 'vla', 0, { dyn: 'p', swell: 0, attack: 0.3 }),
      ...arp(mids(SWELL), [0, 1, 2, 3, 4, 5, 4, 3], 'harp', 0, { every: 2, dyn: 'p' }),
      hit('timp', 0, 4, 0, 'f'), hit('timp', 2, 6, 0, 'f'),
    ] },
  ],
};
})();
