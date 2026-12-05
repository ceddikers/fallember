'use strict';
// BOSS · THE SHELL BEAST (area 1's boss, memory: area1-boss-shell-beast). A placeholder theme, 2026-12-05, written
// before the beast is drawn; not in the game yet (tools/music.html plays it).
// Phase 1, "Plates Close": F minor, heavy and slow. The beast's motif crawls in the tubas and bassoon (up a half
// step and back, then down to the fifth: plates grinding). Under it the plates slide shut on a 3+3+2 beat of
// staccato low brass, with woodblock clicks. In the B section the hero's ember motif tries on a muted horn and
// gets nowhere, while frost glints high on the glockenspiel: the mage, waiting to strike.
// Phase 2, "The Shell Breaks" (when the shell is broken, not at half health): F-sharp minor, faster. The shell
// shatters on the impact (glass-like glockenspiel and harp falling), then the hero's motif runs free on the
// trumpets, and in the B section the mage and the hero play together: her flute sings his motif.
(() => {
const { seq, arp, pads, drums, hit, rise, impact, midi } = Mu;
const BRASS = { attack: 0.04, release: 0.35, vib: 6 };
const LOW = { attack: 0.06, release: 0.5 };

// a pitched note at a bar and a sixteenth (for the plates' off-beat rhythm)
const at = (inst, n, bar, step, len, v, o = {}) => ({ t: bar * 16 + step, inst, m: midi(n) + (o.tr || 0), len, v, swell: 0, o });
// the plates: low staccato brass on 3+3+2, twice a bar, on each bar's root and fifth
const plates = (roots, bar, v = 0.8, tr = 0) => {
  const out = [];
  roots.forEach(([r, f], b) => { for (const s of [0, 3, 6, 8, 11, 14]) { out.push(at('tbnstac', r, bar + b, s, 2, v * (s % 8 ? 0.75 : 1), { tr })); out.push(at('tubastac', f, bar + b, s, 2, v * (s % 8 ? 0.7 : 1), { tr })); } });
  return out;
};

// ---------------------------------------------------------------- phase 1, F minor
const A1 = ['Fm', 'Fm', 'Db', 'C', 'Fm', 'Fm', 'Gb', 'C'];
const ROOTS1 = { Fm: ['F3', 'F2'], Db: ['Db3', 'Db2'], C: ['C3', 'C2'], Gb: ['Gb3', 'Gb2'], Eb: ['Eb3', 'Eb2'] };
const MIDS1 = { Fm: 'F3 Ab3 C4', Db: 'F3 Ab3 Db4', C: 'E3 G3 C4', Gb: 'Gb3 Bb3 Db4', Eb: 'G3 Bb3 Eb4' };
const CRAWL = 'F2.6 Gb2.2 F2.4 C2.4 | Db2.4 C2.4 Bb1.4 C2.4 | Db2.6 Eb2.2 F2.8 | E2.12 C2.4 | '
  + 'F2.6 Gb2.2 F2.4 C2.4 | Ab2.4 Gb2.4 F2.4 Eb2.4 | Gb2.6 F2.2 Eb2.4 Db2.4 | C2.8 E2.4 G2.4';
const B1 = ['Db', 'Eb', 'Fm', 'Fm', 'Db', 'Eb', 'Gb', 'C'];
// the ember motif in F minor (A-flat G F, down to C), on a muted horn
const TRY = 'F3.8 Ab3.8 | G3.8 Bb3.8 | Ab3.6 G3.2 F3.4 C3.4 | F3.16 | F3.8 Ab3.8 | Bb3.8 G3.8 | Bb3.6 Ab3.2 Gb3.4 Db3.4 | E3.12 r.4';
const GLINT = 'r.16 | r.8 p C7.2 G6.2 Eb6.4 | r.16 | r.8 Ab6.2 F6.2 C6.4 | r.16 | r.8 Bb6.2 G6.2 Eb6.4 | r.16 | r.8 C7.2 G6.2 E6.4';

SONGS['boss-shell'] = {
  title: 'BOSS · THE SHELL BEAST', name: 'Plates Close', info: 'placeholder · F minor · 4/4 · 112 bpm · tubas, trombones, bassoon, basses, horn, woodblock, taiko, timpani, glockenspiel · phase 2: The Shell Breaks',
  bpm: 112, barLen: 16, loop: 1, hard: true, cut: true, p2: 'boss-shell-2', gain: 1.8,   // low brass alone reads quiet
  mix: { tbnstac: 0.34, tubastac: 0.36, tuba: 0.4, bassoon: 0.36, cb: 0.36, cbspic: 0.34, horn: 0.32, wood: 0.3, taiko: 0.38, odaiko: 0.38, timp: 0.4, glock: 0.2, harp: 0.28, gong: 0.3, vla: 0.2, crash: 0.24 },
  sections: [
    { name: 'THE PLATES SLIDE SHUT', bars: 2, build: () => [
      ...drums('3.3.4.4.5.5.6.66|7.7.8.8.9.9.X...', 'wood', 0, 2, { v: 0.6 }),
      ...seq('pp F2+C3.24< ff F2+C3.8', 'tuba', 0, LOW),
      hit('crash', 1, 1, 12, 'f'), hit('odaiko', 1, 1, 12, 'ff'), hit('timp', 3, 1, 12, 'f'),
    ] },
    { name: 'PLATES CLOSE', bars: 8, build: () => [
      ...plates(A1.map(c => ROOTS1[c]), 0),
      ...seq('f ' + CRAWL, 'tuba', 0, LOW), ...seq('mf ' + CRAWL, 'bassoon', 0, { ...LOW, oct: 1 }), ...seq('mf ' + CRAWL, 'cb', 0, LOW),
      ...drums('9.......7.......', 'taiko', 0, 8, { v: 0.6 }), ...drums('...6..6....6..6.', 'wood', 0, 8, { v: 0.4 }),
      ...pads(A1.map(c => MIDS1[c]), 'vla', 0, { dyn: 'p', swell: 0, attack: 0.3 }),
      hit('timp', 0, 0, 0, 'f'), hit('timp', 1, 4, 0, 'f'),
    ] },
    { name: 'THE EMBER TRIES', bars: 8, build: () => [
      ...plates(B1.map(c => ROOTS1[c]), 0, 0.7),
      ...seq('mp ' + TRY, 'horn', 0, { ...BRASS, attack: 0.1, release: 0.6 }),
      ...seq('p ' + GLINT, 'glock', 0, { release: 2 }),
      ...pads(B1.map(c => ROOTS1[c][1]), 'tuba', 0, { dyn: 'mp', swell: 0, attack: 0.1 }),
      ...drums('9.......7.......', 'taiko', 0, 8, { v: 0.5 }),
      hit('gong', 1, 4, 0, 'mp'), hit('timproll', 0, 7, 0, 'mf'),
    ] },
  ],
};

// ---------------------------------------------------------------- phase 2, F-sharp minor
const CH2 = {
  'F#m': ['F#2', 'F#3 A3 C#4', 'F#2 C#3 F#3'], 'D': ['D2', 'F#3 A3 D4', 'D2 A2 D3'], 'Bm': ['B1', 'F#3 B3 D4', 'B1 F#2 B2'],
  'C#': ['C#2', 'E#3 G#3 C#4', 'C#2 G#2 C#3'], 'E': ['E2', 'G#3 B3 E4', 'E2 B2 E3'], 'C#m': ['C#2', 'G#3 C#4 E4', 'C#2 G#2 C#3'],
};
const c2 = (hs, i) => hs.map(n => CH2[n][i]);
const run2 = (hs, bar, dyn = 'f') => [
  ...arp(c2(hs, 2), [0, 0, 2, 0, 1, 0, 2, 1], 'vcspic', bar, { every: 1, dyn, hold: 1 }),
  ...arp(c2(hs, 0), [0], 'cbspic', bar, { every: 2, dyn, oct: 1 }),
];
const kit2 = (bar, bars, v = 1) => [
  ...drums('8.....6.8...6.6.|8.....6.8..6.66.', 'odaiko', bar, bars, { v: 0.5 * v }),
  ...drums('....8.......8..3', 'snare', bar, bars, { v: 0.45 * v }),
];
// the mage's frost: the chord broken fast and high on flute and glockenspiel
const frost = (hs, bar, bars) => arp(c2(hs, 1), [0, 1, 2, 3, 4, 5, 4, 3], 'flute', bar, { every: 2, dyn: 'mp', oct: 1, breath: 0.04 }).filter(e => Math.floor(e.t / 16) % 2 === 1 && e.t < (bar + bars) * 16);
const R2 = ['F#m', 'D', 'Bm', 'C#', 'F#m', 'D', 'E', 'C#'];
const FREE = 'A4.6 G#4.2 F#4.4 C#4.4 | D4.2 E4.2 F#4.2 A4.2 D5.8 | B4.6 A4.2 F#4.4 D4.4 | E#4.8 G#4.8 | '
  + 'A4.6 G#4.2 F#4.4 C#4.4 | F#4.2 A4.2 D5.2 F#5.2 A5.8 | G#5.4 F#5.4 E5.4 B4.4 | C#5.12 E#4.4';
const T2 = ['D', 'E', 'C#m', 'F#m', 'Bm', 'C#', 'F#m', 'F#m'];
// together: her flute sings, and in bar 7 sings his motif; his horns hold the chords under her
const TOGETHER = 'F#5.4 A5.4 D6.8 | E6.4 D6.2 C#6.2 B5.8 | C#6.6 B5.2 G#5.8 | A5.12 r.4 | '
  + 'B5.4 D6.4 F#6.8 | E#6.4 C#6.4 G#5.8 | A5.6 G#5.2 F#5.4 C#5.4 | F#5.16';

SONGS['boss-shell-2'] = {
  title: 'BOSS · THE SHELL BEAST · PHASE 2', name: 'The Shell Breaks', info: 'placeholder · F-sharp minor · 4/4 · 132 bpm · trumpets, horns, running strings, flute, glockenspiel, harp, odaiko, snare',
  bpm: 132, barLen: 16, loop: 1, hard: true,
  mix: { tpt: 0.34, horn: 0.36, tbn: 0.3, tuba: 0.32, vcspic: 0.36, cbspic: 0.38, flute: 0.32, glock: 0.22, harp: 0.3, vln: 0.3, vla: 0.22,
    odaiko: 0.4, snare: 0.22, timp: 0.4, timproll: 0.34, gong: 0.3, crash: 0.26, bdrum: 0.3, cb: 0.3, vc: 0.3, vctrem: 0.28, vlaspic: 0.28, chime: 0.3 },
  rise: { bars: 2, build: () => rise('F#2', 2) },
  sections: [
    { name: 'SHATTER', bars: 1, build: () => [
      ...impact('F#2', 0),
      // the plates falling away: a glassy fall down the glockenspiel and harp
      ...seq('f F#7.1 C#7.1 A6.1 F#6.1 C#6.1 A5.1 F#5.1 C#5.1 r.8', 'glock', 0, { release: 1.5 }),
      ...seq('mf F#6.1 C#6.1 A5.1 F#5.1 C#5.1 A4.1 F#4.1 C#4.1 A3.1 F#3.1 r.6', 'harp', 0, {}),
      hit('chime', 0, 0, 2, 'mf'),
    ] },
    { name: 'THE EMBER RUNS FREE', bars: 8, build: () => [
      ...run2(R2, 0), ...kit2(0, 8),
      ...seq('ff ' + FREE, 'tpt', 0, BRASS), ...seq('f ' + FREE, 'horn', 0, { ...BRASS, oct: -1 }),
      ...frost(R2, 0, 8),
      ...pads(c2(R2, 0), 'tuba', 0, { dyn: 'f', swell: 0, attack: 0.05, oct: 1 }),
      hit('crash', 0, 0, 0, 'f'), hit('timp', 0, 0, 0, 'f'), hit('timp', 0, 4, 0, 'f'),
    ] },
    { name: 'TOGETHER', bars: 8, build: () => [
      ...run2(T2, 0, 'mf'), ...kit2(0, 8, 0.8),
      ...seq('f ' + TOGETHER, 'flute', 0, { attack: 0.05, release: 0.5, vib: 14, breath: 0.08 }),
      ...seq('mf ' + TOGETHER, 'vln', 0, { attack: 0.1, release: 0.6, vib: 12, oct: -1 }),
      ...pads(c2(T2, 1), 'horn', 0, { dyn: 'mf', swell: 0, attack: 0.12 }),
      ...arp(c2(T2, 1), [0, 1, 2, 3, 4, 5, 4, 3], 'harp', 0, { every: 2, dyn: 'mp', oct: 1 }),
      ...pads(c2(T2, 0), 'tbn', 0, { dyn: 'mf', swell: 0, attack: 0.08, oct: 1 }),
      hit('crash', 0, 0, 0, 'mf'), hit('timproll', 1, 6, 0, 'mf'), hit('gong', 0, 7, 0, 'mf'),
    ] },
  ],
};
})();
