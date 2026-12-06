'use strict';
// In the game since v0.53.x: the Frozen Bearer (area 1, act 2); phase 2 when its dark blade is lit (js/music.js).
// BOSS · FOR THREE (area 2's boss, which asks for the hero, the mage and the duelist equally; memory:
// area-structure-2026-12-05). The boss itself isn't designed yet, so this is written to its role, not to a monster:
// a placeholder theme, 2026-12-05, not in the game yet (tools/music.html plays it).
// Each of the three has a voice. The duelist: violins in a 3+3+2 rhythm, sharp and quick (his "rhythm strings").
// The mage: harp, glockenspiel and flute breaking chords high (frost). The hero: the ember motif on horns. The
// boss: a chromatic line falling in the low brass under all of it.
// Phase 1, "Three Edges", B-flat minor: one section for each of them in turn. Phase 2, "One Blade": a half step
// higher and faster, and all three play at once.
(() => {
const { seq, arp, pads, drums, hit, rise, impact } = Mu;
const BRASS = { attack: 0.04, release: 0.35, vib: 6 };
const STR = { attack: 0.03, release: 0.25, vib: 6 };

const CH = {
  'Bbm': ['Bb1', 'F3 Bb3 Db4'], 'Gb': ['Gb1', 'Gb3 Bb3 Db4'], 'Ebm': ['Eb2', 'Gb3 Bb3 Eb4'], 'F': ['F1', 'F3 A3 C4'],
  'Ab': ['Ab1', 'Ab3 C4 Eb4'], 'Db': ['Db2', 'F3 Ab3 Db4'],
};
const mids = hs => hs.map(n => CH[n][1]), lows = hs => hs.map(n => CH[n][0]);
// the boss: a line falling by half steps from each bar's root, in the low brass
const fall = (hs, bar, tr = 0, dyn = 'mf') => hs.flatMap((h, b) => {
  const r = Mu.midi(CH[h][0]) + 12 + tr;
  return [0, 4, 8, 12].map((s, i) => ({ t: (bar + b) * 16 + s, inst: 'tbn', m: r - i, len: 4, v: Mu.DYN[dyn], swell: 0, o: BRASS }));
});
const pulse = (hs, bar, tr = 0) => [
  ...arp(lows(hs), [0, -1, -1, 0, -1, -1, 0, -1], 'cbspic', bar, { every: 2, dyn: 'f', oct: 1, tr }),
  ...pads(lows(hs), 'tuba', bar, { dyn: 'mp', swell: 0, attack: 0.05, oct: 1, tr }),
];
const kit = (bar, bars, v = 1) => [
  ...drums('8..5..6.8..5..6.|8..5..6.8..5.66.', 'taiko', bar, bars, { v: 0.5 * v }),
  ...drums('....7.......7..3', 'snare', bar, bars, { v: 0.45 * v }),
];
// the duelist's strings: chord stabs on 3+3+2
const duel = (hs, bar, tr = 0, dyn = 'mf') => hs.flatMap((h, b) => [0, 3, 6, 8, 11, 14].flatMap(s => CH[h][1].split(' ').map(n => ({ t: (bar + b) * 16 + s, inst: 'vlnspic', m: Mu.midi(n) + 12 + tr, len: 2, v: Mu.DYN[dyn] * (s % 8 ? 0.8 : 1), swell: 0, o: {} }))));
// the mage's frost: the chord broken up high on harp and glockenspiel
const frost = (hs, bar, tr = 0, dyn = 'mp') => [
  ...arp(mids(hs), [0, 1, 2, 3, 4, 5, 6, 5], 'harp', bar, { every: 2, dyn, oct: 1, tr }),
  ...arp(mids(hs), [-1, -1, -1, 6, -1, -1, -1, 8], 'glock', bar, { every: 2, dyn: 'p', oct: 1, tr }),
];

const A = ['Bbm', 'Gb', 'Ebm', 'F', 'Bbm', 'Gb', 'Ebm', 'F'];
const DUELIST = 'F5.3 Db5.3 Bb4.2 C5.2 Db5.2 F5.4 | Gb5.3 F5.3 Db5.2 Bb4.8 | Eb5.3 Gb5.3 Bb5.2 Ab5.4 Gb5.4 | F5.3 E5.3 F5.2 A5.8 | '
  + 'F5.3 Db5.3 Bb4.2 C5.2 Db5.2 F5.4 | Bb5.3 Ab5.3 Gb5.2 Db5.8 | Gb5.3 F5.3 Eb5.2 Db5.4 C5.4 | C5.8 A4.4 F4.4';
const M = ['Gb', 'Ab', 'Db', 'Bbm', 'Gb', 'Ab', 'F', 'F'];
const MAGE = 'Bb5.4 Db6.4 Gb6.8 | Eb6.4 C6.4 Ab5.8 | F6.8 Eb6.4 Db6.4 | Db6.12 r.4 | Bb5.4 Db6.4 F6.8 | Eb6.4 Ab6.4 C7.8 | A6.8 F6.8 | C6.12 r.4';
const H = ['Bbm', 'Bbm', 'Gb', 'Ab', 'Bbm', 'Gb', 'F', 'F'];
// the ember motif in B-flat minor (D-flat C B-flat, down to F)
const HERO = 'Db4.6 C4.2 Bb3.4 F3.4 | Bb3.2 C4.2 Db4.2 Eb4.2 F4.8 | Gb4.6 F4.2 Eb4.4 Db4.4 | C4.6 Db4.2 Eb4.8 | '
  + 'Db4.6 C4.2 Bb3.4 F3.4 | Bb3.2 Db4.2 Gb4.2 Bb4.2 Db5.8 | C5.6 Bb4.2 A4.4 F4.4 | F4.8 E4.4 C4.4';

const MIX = { vln: 0.34, vlnspic: 0.2, vla: 0.22, harp: 0.32, glock: 0.2, flute: 0.32, horn: 0.38, tpt: 0.3, tbn: 0.32, tuba: 0.3, cbspic: 0.36,
  taiko: 0.36, snare: 0.22, timp: 0.4, timproll: 0.34, crash: 0.26, gong: 0.3, gmchoir: 0.3 };

SONGS['boss-trio'] = {
  title: 'BOSS · FOR THREE', name: 'Three Edges', info: 'placeholder · B-flat minor · 4/4 · 144 bpm · the duelist: violins; the mage: flute, harp, glockenspiel; the hero: horns; the boss: trombones · phase 2: One Blade',
  bpm: 144, barLen: 16, loop: 1, hard: true, cut: true, p2: 'boss-trio-2', mix: MIX, gain: 1.4,
  sections: [
    { name: 'THE FALL', bars: 2, build: () => [
      ...seq('f Bb2.4 A2.4 Ab2.4 G2.4 | Gb2.8 F2.8', 'tbn', 0, BRASS), ...seq('f Bb1.4 A1.4 Ab1.4 G1.4 | Gb1.8 F1.8', 'tuba', 0, BRASS),
      hit('timp', 0, 0, 0, 'f'), hit('crash', 1, 1, 8, 'mf'), hit('timproll', 0, 1, 0, 'mf'),
    ] },
    { name: 'THE DUELIST', bars: 8, build: () => [
      ...pulse(A, 0), ...kit(0, 8), ...fall(A, 0, 0, 'mp'),
      ...seq('f ' + DUELIST, 'vln', 0, STR), ...seq('mf ' + DUELIST, 'vla', 0, { ...STR, oct: -1 }),
      hit('crash', 0, 0, 0, 'mf'), hit('timp', 0, 0, 0, 'f'), hit('timp', 0, 4, 0, 'f'),
    ] },
    { name: 'THE MAGE', bars: 8, build: () => [
      ...pulse(M, 0), ...kit(0, 8, 0.7), ...frost(M, 0),
      ...seq('f ' + MAGE, 'flute', 0, { attack: 0.05, release: 0.5, vib: 14, breath: 0.08 }),
      ...pads(mids(M), 'vla', 0, { dyn: 'p', swell: 0, attack: 0.2 }),
      hit('crash', 0, 0, 0, 'mp'),
    ] },
    { name: 'THE HERO', bars: 8, build: () => [
      ...pulse(H, 0), ...kit(0, 8), ...fall(H, 0, 0, 'mp'),
      ...seq('f ' + HERO, 'horn', 0, BRASS), ...seq('mf ' + HERO, 'tpt', 0, { ...BRASS, oct: 1, v: 0.7 }),
      ...pads(mids(H), 'vla', 0, { dyn: 'mp', swell: 0, attack: 0.1 }),
      hit('crash', 0, 0, 0, 'f'), hit('timp', 0, 0, 0, 'f'), hit('timproll', 0, 6, 0, 'mf'), hit('timp', 2, 7, 12, 'f'),
    ] },
  ],
};

// phase 2: a half step up, faster, and the three at once. The hero's motif needs the H chords, so the duelist's
// stabs and the mage's frost play on those chords; then the duelist's tune comes back over the mage's frost.
SONGS['boss-trio-2'] = {
  title: 'BOSS · FOR THREE · PHASE 2', name: 'One Blade', info: 'placeholder · B minor · 4/4 · 156 bpm · all three voices at once, choir',
  bpm: 156, barLen: 16, loop: 1, hard: true,
  mix: { ...MIX, bdrum: 0.3, vctrem: 0.28, vlaspic: 0.28, cb: 0.3, vc: 0.3, odaiko: 0.38 },
  rise: { bars: 2, build: () => rise('B1', 2) },
  sections: [
    { name: 'IMPACT', bars: 1, build: () => [...impact('B1', 0), ...seq('ff B3+D4+F#4.16>', 'gmchoir', 0, { attack: 0.1, release: 1 })] },
    { name: 'ONE BLADE', bars: 8, build: () => [
      ...pulse(H, 0, 1), ...kit(0, 8, 1.1), ...fall(H, 0, 1, 'mf'),
      ...seq('ff ' + HERO, 'horn', 0, { ...BRASS, tr: 1 }), ...seq('f ' + HERO, 'tpt', 0, { ...BRASS, oct: 1, tr: 1, v: 0.75 }),
      ...duel(H, 0, 1, 'mp'), ...frost(H, 0, 1, 'mp'),
      ...pads(mids(H), 'gmchoir', 0, { dyn: 'mf', swell: 1, attack: 0.3, release: 0.9, tr: 1, oct: 1 }),
      hit('crash', 0, 0, 0, 'f'), hit('timp', 0, 0, 0, 'ff'), hit('timp', 0, 4, 0, 'f'),
    ] },
    { name: 'EDGE AND FROST', bars: 8, build: () => [
      ...pulse(A, 0, 1), ...kit(0, 8), ...fall(A, 0, 1, 'mf'),
      ...seq('ff ' + DUELIST, 'vln', 0, { ...STR, tr: 1 }), ...seq('f ' + DUELIST, 'horn', 0, { ...BRASS, oct: -1, tr: 1 }),
      ...frost(A, 0, 1, 'mf'),
      ...pads(mids(A), 'gmchoir', 0, { dyn: 'mf', swell: 1, attack: 0.3, release: 0.9, tr: 1, oct: 1 }),
      hit('crash', 0, 0, 0, 'f'), hit('timproll', 1, 6, 0, 'f'), hit('gong', 0, 7, 0, 'mf'),
    ] },
  ],
};
})();
