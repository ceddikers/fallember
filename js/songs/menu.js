'use strict';
// MENU · "First Light, Quietly" (plan 41 step 5, docs/plan/09-music.md 3d). The town's menus (Gate, gear, Forge,
// Stall, Archive, Storehouse) play the main theme slowed down on soft keys and low strings, under the menu sounds.
// The street keeps "Lanternfall"; js/music.js crossfades between the two and never restarts this one while moving
// from menu to menu. E-flat, 4/4, 56 bpm: a two-bar opening, then a sixteen-bar loop (about 69 s).
//   A: First Light's flute tune on the piano's right hand, the left hand rolling each chord slowly, violas and
//      basses holding the chords very softly.
//   B: the title's violin swell, two octaves down on the cello, the piano now breaking the chords high and slow.
//   The last bar rests on B-flat with E-flat above it (a suspended dominant), which leans back into A's first chord.
(() => {
const { seq, arp, pads } = Mu;

// [the piano's left hand (bass, fifth, octave, third), the strings' middle voicing, the bass]
const CH = {
  'Eb': ['Eb2 Bb2 Eb3 G3', 'G3 Bb3 Eb4', 'Eb2'], 'Bb/D': ['D2 Bb2 D3 F3', 'F3 Bb3 D4', 'D2'], 'Cm': ['C2 G2 C3 Eb3', 'G3 C4 Eb4', 'C2'],
  'Ab': ['Ab1 Eb2 Ab2 C3', 'Ab3 C4 Eb4', 'Ab1'], 'Fm': ['F1 C2 F2 Ab2', 'F3 Ab3 C4', 'F1'], 'Bb': ['Bb1 F2 Bb2 D3', 'F3 Bb3 D4', 'Bb1'],
  'Eb/G': ['G1 Eb2 G2 Bb2', 'G3 Bb3 Eb4', 'G1'], 'Gm': ['G1 D2 G2 Bb2', 'G3 Bb3 D4', 'G1'], 'Bbsus': ['Bb1 F2 Bb2 Eb3', 'F3 Bb3 Eb4', 'Bb1'],
};
const col = (hs, i) => hs.map(h => CH[h][i]);
// the left hand: up the chord and back, an eighth each, every note left ringing a little
const roll = (hs, dyn = 'p', bar = 0) => arp(col(hs, 0), [0, 1, 2, 3, 2, 1, 2, 1], 'piano', bar, { every: 2, dyn, hold: 6 });
// (B) the keys high and slow: a quarter each, up through the strings' voicing an octave up
const bells = (hs, dyn = 'pp') => arp(col(hs, 1), [0, 1, 2, 1], 'piano', 0, { every: 4, dyn, hold: 8, oct: 1 });
const low = (hs, dyn = 'pp') => [
  ...pads(col(hs, 1), 'vla', 0, { dyn, swell: 0, attack: 0.8, release: 1.6 }),
  ...pads(col(hs, 2), 'cb', 0, { dyn, swell: 0, attack: 0.6, release: 1.6 }),
];
const VC = { attack: 0.18, release: 1.1, vib: 12, vibRate: 4.6 };

const OPEN = ['Eb', 'Ab'];
const A = ['Eb', 'Bb/D', 'Cm', 'Ab', 'Fm', 'Bb', 'Eb/G', 'Bb'];
// First Light's tune (js/songs/title.js THEME_V), note for note; its first bar is the ember motif
const A_V = 'G5.4 F5.2 Eb5.2 Bb4.8 | F5.4 Eb5.2 D5.2 Bb4.8 | Eb5.4 D5.2 C5.2 G5.6 F5.2 | Eb5.12> r.4 | '
  + 'Ab5.4 G5.2 F5.2 C5.8 | D5.4 Eb5.2 F5.2 Bb5.8 | G5.6 F5.2 Eb5.4 C5.4 | D5.12> r.4';
const B = ['Ab', 'Bb', 'Gm', 'Cm', 'Fm', 'Bb', 'Eb', 'Bbsus'];
// the title's violin swell (SWELL_V) two octaves down; it settles a bar early so the loop can breathe
const B_V = 'C4.6 Bb3.2 Ab3.4 Eb3.4 | D4.6 C4.2 Bb3.4 F3.4 | Bb3.4 G3.4 D4.8< | Eb4.8 D4.4 C4.4 | '
  + 'Ab3.4 C4.4 F4.8< | F4.6 Eb4.2 D4.4 Bb3.4 | Eb4.16> | r.16';

SONGS.menu = {
  title: 'MENU', name: 'First Light, Quietly', info: 'E-flat major · 4/4 · 56 bpm · piano, cello, violas, basses',
  bpm: 56, barLen: 16, loop: 1, in: 2.5, out: 2.5, gain: 0.8,
  mix: { piano: 0.4, vc: 0.4, vla: 0.15, cb: 0.2 },
  sections: [
    { name: 'OPENING', bars: 2, build: () => [...roll(OPEN, 'pp'), ...low(OPEN, 'ppp')] },
    { name: 'A · PIANO', bars: 8, build: () => [...roll(A), ...low(A), ...seq('p ' + A_V, 'piano', 0)] },
    { name: 'B · CELLO', bars: 8, build: () => [
      ...bells(B), ...low(B),
      ...seq('p ' + B_V, 'vc', 0, VC),
      // the left hand only under the last two bars, carrying the bass back down into A
      ...roll(['Eb', 'Bbsus'], 'pp', 6),
    ] },
  ],
};
})();
