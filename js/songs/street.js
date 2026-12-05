'use strict';
// STREET · "Lanternfall" (v0.23.0, docs/plan/09-music.md). The town at sunset, as Final Fantasy's towns are written
// (FFIX's waltzing woodwinds, FFX's one colour per place): a lilting 6/8 in A-flat, the street's own colour being
// oboe, clarinet, plucked strings and marimba. The B section climbs through IV V I and answers itself with the
// ember motif (3 2 1 down to 5, from "First Light"), then a pickup leads home to A.
(() => {
const { seq, arp, pads } = Mu;
const B = { barLen: 12 };            // 6/8: a bar is twelve sixteenths

// [bass, middle voicing, root and fifth for the plucked bass]
const CH = {
  'Ab': ['Ab1', 'Eb3 Ab3 C4', 'Ab2 Eb3'], 'Fm': ['F1', 'F3 Ab3 C4', 'F2 C3'], 'Db': ['Db2', 'F3 Ab3 Db4', 'Db2 Ab2'],
  'Eb': ['Eb2', 'G3 Bb3 Eb4', 'Eb2 Bb2'], 'Cm': ['C2', 'G3 C4 Eb4', 'C2 G2'], 'Bbm': ['Bb1', 'F3 Bb3 Db4', 'Bb1 F2'],
};
const col = (hs, i) => hs.map(n => CH[n][i]);
const pizz = (hs, bar) => arp(col(hs, 2), [0, -1, -1, 1, -1, -1], 'vcpizz', bar, { ...B, every: 2, dyn: 'mp', hold: 4 });
const harp = (hs, bar, dyn = 'p') => arp(col(hs, 1), [0, 1, 2, 3, 2, 1], 'harp', bar, { ...B, every: 2, dyn });
const marimba = (hs, bar) => arp(col(hs, 1), [-1, 0, 1, -1, 1, 2], 'marimba', bar, { ...B, every: 2, dyn: 'p', oct: 1 });
const bed = (hs, bar, dyn = 'pp') => [
  ...pads(col(hs, 1), 'vla', bar, { ...B, dyn, swell: 0, attack: 0.5, release: 1 }),
  ...pads(col(hs, 0), 'cb', bar, { ...B, dyn, swell: 0, attack: 0.4, release: 1, oct: 1 }),
];
const REED = { vib: 10, vibRate: 5, attack: 0.06, release: 0.5, breath: 0.06 };

const INTRO = ['Ab', 'Eb'];
const A = ['Ab', 'Fm', 'Db', 'Eb', 'Ab', 'Cm', 'Db', 'Eb'];
const A_V = 'C5.4 Eb5.2 Ab5.4 G5.2 | F5.6 Eb5.4 C5.2 | Db5.4 F5.2 Ab5.4 Bb5.2 | G5.10> r.2 | '
  + 'C6.4 Bb5.2 Ab5.4 Eb5.2 | G5.4 Ab5.2 G5.4 Eb5.2 | F5.4 Eb5.2 Db5.4 C5.2 | Bb4.10> r.2';
const Bc = ['Db', 'Eb', 'Ab', 'Fm', 'Bbm', 'Eb', 'Ab', 'Ab'];
// bars 3 and 7 are the ember motif (C B-flat A-flat, down to E-flat); bar 8 is the pickup back into A
const B_V = 'Ab4.4 Bb4.2 C5.4 Db5.2 | Eb5.6 Db5.4 Bb4.2 | C5.4 Bb4.2 Ab4.4 Eb4.2 | F4.10> r.2 | '
  + 'Db5.4 F5.2 Bb5.4 Ab5.2 | G5.4 F5.2 Eb5.4 Db5.2 | C5.4 Bb4.2 Ab4.6 | r.6 G4.2 Ab4.2 Bb4.2';

SONGS.street = {
  title: 'STREET', name: 'Lanternfall', info: 'A-flat major · 6/8 · 108 bpm · oboe, clarinet, flute, pizzicato cellos, harp, marimba, strings',
  bpm: 108, barLen: 12, loop: 1, in: 2,
  mix: { oboe: 0.4, clar: 0.42, flute: 0.26, vcpizz: 0.42, harp: 0.3, marimba: 0.28, vla: 0.2, cb: 0.3, glock: 0.16 },
  sections: [
    { name: 'LAMPS', bars: 2, build: () => [
      ...harp(INTRO, 0, 'p'), ...bed(INTRO, 0),
      ...seq('p Eb6.12 | C6.6 Bb5.6', 'glock', 0, { ...B, release: 2 }),
    ] },
    { name: 'A · OBOE', bars: 8, build: () => [
      ...pizz(A, 0), ...marimba(A, 0), ...bed(A, 0),
      ...seq('mf ' + A_V, 'oboe', 0, { ...B, ...REED }),
    ] },
    { name: 'B · CLARINET', bars: 8, build: () => [
      ...pizz(Bc, 0), ...harp(Bc, 0, 'mp'), ...bed(Bc, 0, 'p'),
      ...seq('mf ' + B_V, 'clar', 0, { ...B, ...REED }),
      // the flute joins above for the climb, then answers the motif an octave up
      ...seq('r.12 | r.12 | r.12 | r.12 | p Db6.4 F6.2 Bb6.4 Ab6.2 | G6.4 F6.2 Eb6.4 Db6.2 | C6.4 Bb5.2 Ab5.6 | r.12', 'flute', 0, { ...B, ...REED, breath: 0.1 }),
      ...seq('r.12 | r.12 | r.12 | r.12 | r.12 | r.12 | p Eb6.12 | r.12', 'glock', 0, { ...B, release: 2 }),
    ] },
  ],
};
})();
