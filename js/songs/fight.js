'use strict';
// FIGHT · "Steel and Cinder" (v0.23.0, docs/plan/09-music.md). Every fight but the boss. Built the way Final
// Fantasy's battle themes are: a two-bar strike to start (a tutti blow and a run up from the basses, then brass
// stabs), a driving low ostinato in C minor under a brass melody that opens on the ember motif in minor
// (E-flat D C, down to G), and a bridge that turns to the relative major and sings "First Light"'s swell broadly
// over the drive before the dominant pulls back to C minor. It starts at once (hard) and cuts what was playing.
(() => {
const { seq, arp, pads, drums, hit } = Mu;

// [bass, middle voicing, the cellos' ostinato]
const CH = {
  'Cm': ['C2', 'G3 C4 Eb4', 'C2 G2 C3'], 'Ab': ['Ab1', 'Ab3 C4 Eb4', 'Ab1 Eb2 Ab2'], 'Bb': ['Bb1', 'F3 Bb3 D4', 'Bb1 F2 Bb2'],
  'G': ['G1', 'G3 B3 D4', 'G1 D2 G2'], 'Gm': ['G1', 'G3 Bb3 D4', 'G1 D2 G2'], 'Eb': ['Eb2', 'G3 Bb3 Eb4', 'Eb2 Bb2 Eb3'],
  'Fm': ['F1', 'F3 Ab3 C4', 'F1 C2 F2'],
};
const col = (hs, i) => hs.map(n => CH[n][i]);
const drive = (hs, bar, dyn = 'mf') => [
  ...arp(col(hs, 2), [0, 0, 2, 0, 0, 1, 2, 1], 'vcspic', bar, { every: 1, dyn, hold: 1 }),
  ...arp(col(hs, 0), [0], 'cbspic', bar, { every: 2, dyn, oct: 1 }),
];
const stabs = (hs, bar, dyn = 'mp') => arp(col(hs, 1), [-1, 0, -1, 1, -1, 2, -1, 1], 'vlnspic', bar, { every: 2, dyn, oct: 1 });
const kit = (bar, bars, v = 1) => [
  ...drums('7..3..5.7..3.5.3|7..3..5.7..3.553', 'snare', bar, bars, { v: 0.5 * v }),
  ...drums('8.....6...7.....|8.....6...7...6.', 'bdrum', bar, bars, { v: 0.65 * v }),
];
const BRASS = { attack: 0.03, release: 0.3, vib: 6 };

const A = ['Cm', 'Cm', 'Ab', 'Bb', 'Cm', 'Cm', 'Ab', 'G'];
const A_V = 'Eb4.6 D4.2 C4.4 G3.4 | C4.2 D4.2 Eb4.2 F4.2 G4.8 | Ab4.6 G4.2 F4.4 Eb4.4 | D4.6 Eb4.2 F4.8 | '
  + 'Eb4.6 D4.2 C4.4 G3.4 | C4.2 Eb4.2 G4.2 Bb4.2 C5.8 | C5.4 Bb4.4 Ab4.4 G4.4 | G4.8 F4.4 D4.2 B3.2';
const BR = ['Ab', 'Bb', 'Gm', 'Cm', 'Fm', 'Bb', 'Eb', 'G'];
// "First Light"'s swell, broad over the drive, its last two bars bent toward the dominant
const BR_V = 'C6.6 Bb5.2 Ab5.4 Eb5.4 | D6.6 C6.2 Bb5.4 F5.4 | Bb5.4 G5.4 D6.8< | Eb6.8 D6.4 C6.4 | '
  + 'Ab5.4 C6.4 F6.8< | F6.6 Eb6.2 D6.4 Bb5.4 | Eb6.12 D6.4 | D6.8 B5.8';

SONGS.fight = {
  title: 'FIGHT', name: 'Steel and Cinder', info: 'C minor · 4/4 · 150 bpm · horns, trumpets, trombones, running strings, flute, timpani, snare, bass drum',
  bpm: 150, barLen: 16, loop: 1, hard: true, cut: true,
  mix: { horn: 0.4, tpt: 0.3, tbn: 0.32, tbnstac: 0.36, tuba: 0.3, vcspic: 0.36, cbspic: 0.38, vlnspic: 0.24, vlaspic: 0.3, vln: 0.36, vla: 0.24, flute: 0.28,
    timp: 0.42, snare: 0.24, bdrum: 0.3, crash: 0.24, cb: 0.3 },
  sections: [
    { name: 'STRIKE', bars: 2, build: () => [
      // the blow, and the basses running up into the brass
      hit('crash', 1, 0, 0, 'f'), hit('bdrum', 0, 0, 0, 'ff'), hit('timp', 2, 0, 0, 'ff'),
      ...seq('ff C3+G3+C4+Eb4.3 r.5', 'tbnstac', 0, {}), ...seq('ff C2+C3.3 r.5', 'tubastac', 0, {}),
      ...seq('r.8 mf G2.1 Ab2.1 B2.1 C3.1 D3.1 Eb3.1 F3.1 G3.1', 'vcspic', 0, {}),
      ...seq('r.8 mf G1.1 Ab1.1 B1.1 C2.1 D2.1 Eb2.1 F2.1 G2.1', 'cbspic', 0, {}),
      ...seq('r.8 mf G3.1 Ab3.1 B3.1 C4.1 D4.1 Eb4.1 F4.1 G4.1', 'vlaspic', 0, {}),
      // stabs: three on A-flat, two on G
      ...seq('f Ab3+C4+Eb4.2 r.1 Ab3+C4+Eb4.2 r.1 Ab3+C4+Eb4.2 r.2 G3+B3+D4.2 r.2 G3+B3+D4.2', 'tbnstac', 1, {}),
      ...seq('f Ab4+C5+Eb5.2 r.1 Ab4+C5+Eb5.2 r.1 Ab4+C5+Eb5.2 r.2 G4+B4+D5.2 r.2 G4+B4+D5.2', 'tptstac', 1, {}),
      ...seq('f Ab1.3 Ab1.3 Ab1.4 G1.4 G1.2', 'cbspic', 1, {}),
      hit('timp', 3, 1, 10, 'f'), hit('timp', 3, 1, 14, 'f'),
    ] },
    { name: 'A · BRASS', bars: 8, build: () => [
      ...drive(A, 0), ...stabs(A, 0), ...kit(0, 8),
      ...seq('f ' + A_V, 'horn', 0, BRASS),
      ...seq('mf ' + A_V, 'tpt', 0, { ...BRASS, oct: 1, v: 0.7 }),
      ...pads(col(A, 0), 'tbn', 0, { dyn: 'mp', swell: 0, attack: 0.05, oct: 1 }),
      hit('crash', 0, 0, 0, 'mf'), hit('timp', 0, 0, 0, 'f'), hit('timp', 0, 4, 0, 'f'),
    ] },
    { name: 'B · THE SWELL', bars: 8, build: () => [
      ...drive(BR, 0, 'mp'), ...kit(0, 8, 0.8),
      ...seq('f ' + BR_V, 'vln', 0, { vib: 14, attack: 0.08, release: 0.5, oct: -1 }),
      ...seq('mf ' + BR_V, 'flute', 0, { attack: 0.05, release: 0.4, vib: 12, breath: 0.06 }),
      ...pads(col(BR, 1), 'horn', 0, { dyn: 'mf', swell: 0, attack: 0.15 }),
      ...pads(col(BR, 1), 'vla', 0, { dyn: 'mp', swell: 0, attack: 0.2 }),
      ...pads(col(BR, 0), 'tuba', 0, { dyn: 'mp', swell: 0, attack: 0.1, oct: 1 }),
      hit('crash', 0, 0, 0, 'f'), hit('timproll', 0, 6, 0, 'mf'), hit('timp', 2, 7, 8, 'f'),
    ] },
  ],
};
})();
