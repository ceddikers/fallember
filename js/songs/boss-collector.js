'use strict';
// BOSS · THE COLLECTOR (plan 45 step 27, 2026-12-13). A polite old man with nine weapons, who wants to see what you can do.
// So everything is in nine: a bar is nine eighths, two and two and two and three. Key F minor, and the ember motif
// (A-flat G F, down to C: "First Light", js/songs/title.js) is the second bar of his tune.
// Phase 1, "What Have You Got?": 9/8, 158. HIS TUNE over plucked basses. EIGHT GOOD WEAPONS: the same tune again, but every bar
// goes to another instrument, one for each weapon he lets you choose from (trumpet, tuba, horn, clarinet, marimba, shakuhachi,
// trombone, violins). SHOW ME: First Light in nine, in A-flat. SEEN THAT: you play him something, and he plays it straight back.
// Phase 2, "Nine on the Rack": from Nine Rack (js/music.js), F-sharp minor, 172. The instruments come in one at a time, one a bar,
// till all nine are going. THE FENCE RAIL: about when he picks up the wooden sword, the band drops out and a marimba has
// First Light, with sticks for a drum, and everyone joins it again.
(() => {
const { seq, arp, pads, drums, hit, rise, impact } = Mu;
const N = { barLen: 18 }, BRASS = { attack: 0.03, release: 0.3, vib: 7 }, SING = { attack: 0.1, release: 0.6, vib: 10 };

const CH = {
  Fm: ['F1', 'F3 Ab3 C4'], Db: ['Db2', 'F3 Ab3 Db4'], C: ['C2', 'E3 G3 C4'], Bbm: ['Bb1', 'F3 Bb3 Db4'], Eb: ['Eb2', 'G3 Bb3 Eb4'], Ab: ['Ab1', 'Eb3 Ab3 C4'], Cm: ['C2', 'Eb3 G3 C4'], Gb: ['Gb1', 'Gb3 Bb3 Db4'],
};
const mids = hs => hs.map(n => (n ? CH[n][1] : null)), lows = hs => hs.map(n => (n ? CH[n][0] : null));

// HIS TUNE
const A = ['Fm', 'Fm', 'Db', 'C', 'Fm', 'Bbm', 'Eb', 'C'];
const TUNE = 'F4.2 G4.2 Ab4.4 C5.4 Bb4.2 Ab4.2 G4.2 | Ab4.4 G4.2 F4.2 C4.4 F4.6 | F4.2 Ab4.2 Db5.4 C5.4 Bb4.2 Ab4.2 F4.2 | G4.4 E4.2 G4.2 C5.4 r.6 | '
  + 'F4.2 G4.2 Ab4.4 C5.4 Eb5.2 Db5.2 C5.2 | Db5.4 C5.2 Bb4.2 F4.4 Bb4.6 | G4.2 Bb4.2 Eb5.4 Db5.4 C5.2 Bb4.2 G4.2 | Ab4.4 G4.2 E4.2 C4.4 r.6';
const BARS = TUNE.split(' | ');
// who has each bar of it, and how many octaves up or down
const HANDS = [['tpt', 0], ['tuba', -2], ['horn', 0], ['clar', 0], ['marimba', 1], ['gmshaku', 1], ['tbn', -1], ['vlnspic', 1]];

// SHOW ME: First Light in nine
const B = ['Ab', 'Eb', 'Fm', 'Cm', 'Db', 'Ab', 'Bbm', 'C'];
const SONG = 'C5.6 Bb4.2 Ab4.4 Eb4.6 | G4.4 Ab4.2 Bb4.2 G4.4 Eb4.6 | Ab4.6 G4.2 F4.4 C5.6 | G4.12> r.6 | Db5.6 C5.2 Ab4.4 F4.6 | C5.4 Bb4.2 Ab4.2 Eb4.4 Ab4.6 | F4.4 Ab4.2 Bb4.2 Db5.4 F5.6 | E5.12> r.6';
const UNDER = 'Ab3.8 C4.10 | Bb3.8 G3.10 | C4.8 Ab3.10 | Eb4.8 C4.10 | F4.8 Db4.10 | Eb4.8 C4.10 | Db4.8 F4.10 | G4.8 E4.10';

// SEEN THAT: theirs in one bar, his copy in the next, and the last bar everybody's
const C = ['Fm', 'Fm', 'Gb', 'Gb', 'Bbm', 'Bbm', 'Db', 'C'];
const SAY = ["F5.2' F5.2' Ab5.2' F5.2' C5.4 Db5.2 C5.2 Bb4.2", "Gb5.2' Gb5.2' Bb5.2' Gb5.2' Db5.4 Eb5.2 Db5.2 Bb4.2", "F5.2' F5.2' Bb5.2' F5.2' Db5.4 Eb5.2 Db5.2 C5.2"];
const ALL = "Ab5.4 F5.2 Db5.2 Ab4.4 Db5.2 F5.2 Ab5.2 | G5.2' G5.2' r.2 E5.2' r.4 C5.6^";
const R = 'r.18';
const CALL = [SAY[0], R, SAY[1], R, SAY[2], R].join(' | '), BACK = [R, SAY[0], R, SAY[1], R, SAY[2]].join(' | ');

const MIX = { tpt: 0.3, tptstac: 0.34, tuba: 0.42, tubastac: 0.46, horn: 0.36, clar: 0.36, marimba: 0.46, gmshaku: 0.3, tbn: 0.34, tbnstac: 0.46, vln: 0.34, vlnspic: 0.36, vla: 0.22, vlaspic: 0.3, vc: 0.34, vcspic: 0.38, vcpizz: 0.52,
  cb: 0.44, cbspic: 0.48, vctrem: 0.26, gmsham: 0.42, gmkoto: 0.26, harp: 0.32, bassoon: 0.36, gmoohs: 0.32, gmchoir: 0.32, wood: 0.42, shime: 0.3, taiko: 0.4, odaiko: 0.5, bdrum: 0.42, snare: 0.24, timp: 0.42, timproll: 0.32, gong: 0.3, crash: 0.24, cym: 0.24, rin: 0.4 };

// two, two, two, three
const STEP = '8...6...7...6.5.5.', CLICK = '7...5...6...5.4.4.';
const floor = (hs, bar = 0, o = {}) => [
  ...arp(lows(hs), [0, -1, 0, -1, 0, -1, 0, -1, -1], 'vcpizz', bar, { ...N, every: 2, dyn: 'f', oct: 1, hold: 3, ...o }),
  ...arp(lows(hs), [0, -1, -1, -1, 0, -1, 0, -1, -1], 'cbspic', bar, { ...N, every: 2, dyn: 'mf', oct: 1, ...o }),
  ...arp(mids(hs), [-1, 0, -1, 1, -1, 2, -1, 1, 2], 'gmkoto', bar, { ...N, every: 2, dyn: 'mp', oct: 1, hold: 2, ...o }),
];

SONGS['boss-collector'] = {
  title: 'BOSS · THE COLLECTOR', name: 'What Have You Got?', info: 'F minor · 9/8 · 158 bpm · plucked basses, koto, and a tune that goes round eight instruments · phase 2: Nine on the Rack',
  bpm: 158, barLen: 18, loop: 1, hard: true, cut: true, p2: 'boss-collector-2', mix: MIX, gain: 1.5,
  sections: [
    // he counts what he's brought
    { name: 'NINE OF THEM', bars: 2, build: () => [
      hit('rin', 1, 0, 0, 'mf', N), ...drums(CLICK, 'wood', 0, 2, { ...N, v: 0.75 }), ...seq('p F1.36<', 'cb', 0, { ...N, oct: 1, attack: 0.4, release: 0.3 }),
      ...seq('mf F4.4 F4.4 F4.4 F4.2 G4.2 Ab4.2 | C5.4 Bb4.4 Ab4.4 f G4.2 E4.2 C4.2^', 'marimba', 0, N), ...drums('..................|........5...6.7.8.', 'taiko', 0, 2, { ...N, v: 0.5 }),
    ] },
    { name: 'HIS TUNE', bars: 8, build: () => [
      ...seq('f ' + TUNE, 'gmsham', 0, N), ...seq('f ' + TUNE, 'clar', 0, { ...N, attack: 0.02, release: 0.2, vib: 6 }), ...seq('mf ' + TUNE, 'bassoon', 0, { ...N, oct: -1, attack: 0.02, release: 0.15 }),
      ...floor(A), ...drums(CLICK, 'wood', 0, 8, { ...N, v: 0.6 }), ...drums(STEP, 'taiko', 0, 8, { ...N, v: 0.42 }), ...drums('4.2.4.2.4.2.4.3.3.', 'shime', 0, 8, { ...N, v: 0.45 }),
      ...seq('f r.12 C4+E4+G4.2 C4+E4+G4.2 C4+E4+G4.2^', 'horn', 3, { ...N, ...BRASS }), ...seq('f r.12 C4+E4+G4.2 C4+E4+G4.2 C4+E4+G4.2^', 'horn', 7, { ...N, ...BRASS }),
    ] },
    { name: 'EIGHT GOOD WEAPONS', bars: 8, build: () => [
      ...HANDS.flatMap(([inst, oct], i) => seq('ff ' + BARS[i], inst, i, { ...N, oct, attack: 0.02, release: 0.2, vib: 6 })),
      ...HANDS.flatMap(([, oct], i) => seq('mp ' + BARS[i], 'gmsham', i, { ...N, v: 0.7 })),
      ...floor(A), ...drums(STEP, 'taiko', 0, 8, { ...N, v: 0.5 }), ...drums(CLICK, 'wood', 0, 8, { ...N, v: 0.6 }), ...drums('5.3.5.3.5.3.5.4.4.', 'shime', 0, 8, { ...N, v: 0.5 }),
      ...Array.from({ length: 8 }, (_, i) => hit(['cym', 'odaiko', 'timp', 'cym', 'wood', 'rin', 'odaiko', 'crash'][i], [0, 1, 2, 0, 2, 2, 1, 0][i], i, 0, 'f', N)),
      ...pads(mids(A), 'vla', 0, { ...N, dyn: 'mp', swell: 1, attack: 0.1, release: 0.3 }),
    ] },
    { name: 'SHOW ME', bars: 8, build: () => [
      ...seq('f ' + SONG, 'vln', 0, { ...N, attack: 0.05, release: 0.5, vib: 12 }), ...seq('f ' + SONG, 'gmoohs', 0, { ...N, ...SING }), ...seq('mf ' + SONG, 'gmshaku', 0, { ...N, oct: 1, attack: 0.04, release: 0.4 }),
      ...seq('mf ' + UNDER, 'vc', 0, { ...N, attack: 0.1, release: 0.5, vib: 10 }), ...seq('mp ' + UNDER, 'horn', 0, { ...N, ...BRASS, attack: 0.1, release: 0.6 }),
      ...arp(mids(B), [0, 1, 2, 3, 4, 3, 2, 1, 2], 'harp', 0, { ...N, every: 2, dyn: 'mf', hold: 4 }), ...arp(lows(B), [0, -1, -1, -1, 0, -1, 0, -1, -1], 'vcpizz', 0, { ...N, every: 2, dyn: 'f', oct: 1, hold: 4 }),
      ...pads(lows(B), 'cb', 0, { ...N, dyn: 'mp', swell: 0, attack: 0.1, oct: 1 }), ...drums('6.......5...4.....', 'taiko', 0, 8, { ...N, v: 0.4 }), ...drums('5...3...4...3.3.3.', 'wood', 0, 8, { ...N, v: 0.45 }), hit('cym', 0, 0, 0, 'mp', N), hit('timproll', 0, 7, 0, 'mf', N),
    ] },
    { name: 'SEEN THAT', bars: 8, build: () => [
      ...seq('f ' + CALL, 'tptstac', 0, N), ...seq('f ' + CALL, 'vlnspic', 0, N), ...seq('f ' + BACK, 'gmsham', 0, { ...N, oct: -1 }), ...seq('f ' + BACK, 'clar', 0, { ...N, oct: -1, attack: 0.02, release: 0.1 }), ...seq('mf ' + BACK, 'bassoon', 0, { ...N, oct: -2, attack: 0.02, release: 0.1 }),
      ...['tptstac', 'vlnspic', 'gmsham', 'marimba'].flatMap(k => seq('ff ' + ALL, k, 6, N)), ...floor(C), ...pads(mids(C), 'horn', 0, { ...N, dyn: 'mp', swell: 1, ...BRASS }),
      ...drums(STEP, 'taiko', 0, 7, { ...N, v: 0.5 }), ...drums(CLICK, 'wood', 0, 7, { ...N, v: 0.6 }), ...drums('..................|....4.......4.4.4.', 'snare', 0, 6, { ...N, v: 0.5 }), ...drums('8.8...8...........', 'odaiko', 7, 1, { ...N, v: 0.7 }), ...drums('8.8...8...........', 'snare', 7, 1, { ...N, v: 0.6 }), hit('crash', 0, 0, 0, 'mf', N), hit('crash', 0, 6, 0, 'mf', N),
    ] },
  ],
};

// ---------------------------------------------------------------- phase 2: a half step up, and every one of them comes off the rack
const T = 1, G = { ...N, tr: T };
const A2 = ['Fm', 'Fm', 'Db', 'C', 'Fm', 'Bbm', 'Eb', 'C', 'C'];
// what each one does in its bar, and goes on doing: a ring of nine
const DRUM9 = (bar, n, v = 1) => [...drums('9.6.7.6.8.6.8.7.7.', 'taiko', bar, n, { ...N, v: 0.5 * v }), ...drums('9.......8...7.....', 'odaiko', bar, n, { ...N, v: 0.55 * v }), ...drums('....8.......8.6.7.', 'snare', bar, n, { ...N, v: 0.5 * v }), ...drums(CLICK, 'wood', bar, n, { ...N, v: 0.6 * v })];
const from = (hs, k) => hs.slice(k);
SONGS['boss-collector-2'] = {
  title: 'BOSS · THE COLLECTOR · PHASE 2', name: 'Nine on the Rack', info: 'F-sharp minor · 9/8 · 172 bpm · nine instruments coming in one bar apart, choir, all the drums · The Fence Rail: First Light on a marimba',
  bpm: 172, barLen: 18, loop: 1, hard: true, mix: MIX, gain: 1.35,
  rise: { bars: 2, build: () => [...rise('F#2', 2, N), ...drums(CLICK, 'wood', 0, 2, { ...N, v: 0.7 })] },
  sections: [
    { name: 'IMPACT', bars: 1, build: () => [...impact('F#1', 0, N), ...seq('ff F3+Ab3+C4+F4.18>', 'gmchoir', 0, { ...G, attack: 0.06, release: 0.8 }), ...drums('........9.8.9.9.9.', 'taiko', 0, 1, { ...N, v: 0.55 })] },
    { name: 'ONE AT A TIME', bars: 9, build: () => [
      ...drums(CLICK, 'wood', 0, 9, { ...N, v: 0.7 }), ...drums('9.6.7.6.8.6.8.7.7.', 'taiko', 0, 9, { ...N, v: 0.5 }), ...drums('9.......8...7.....', 'odaiko', 4, 5, { ...N, v: 0.55 }), ...drums('....8.......8.6.7.', 'snare', 6, 3, { ...N, v: 0.5 }),
      ...arp(lows(A2), [0, 0, 0, 0, 0, 0, 0, 0, 0], 'cbspic', 0, { ...G, every: 2, dyn: 'f', oct: 1 }),
      ...arp(lows(from(A2, 1)), [0, -1, 0, -1, 0, -1, 0, 0, 0], 'tubastac', 1, { ...G, every: 2, dyn: 'f', oct: 1 }),
      ...arp(lows(from(A2, 2)), [0, 0, -1, 0, 0, 0, -1, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0], 'vcspic', 2, { ...G, every: 1, dyn: 'f', oct: 1, hold: 1 }),
      ...arp(mids(from(A2, 3)), [-1, 0, -1, 1, -1, 2, -1, 1, 2], 'gmsham', 3, { ...G, every: 2, dyn: 'f', oct: 1 }),
      ...arp(mids(from(A2, 4)), [0, 1, 2, 3, 2, 1, 2, 3, 4, 3, 2, 1, 2, 3, 4, 5, 4, 3], 'marimba', 4, { ...G, every: 1, dyn: 'mf', oct: 1 }),
      ...arp(mids(from(A2, 5)), [2, 3, 4, 3, 2, 3, 4, 5, 4], 'vlaspic', 5, { ...G, every: 2, dyn: 'f', oct: 1 }),
      ...pads(mids(from(A2, 6)), 'horn', 6, { ...G, dyn: 'f', swell: 1, ...BRASS }), ...pads(mids(from(A2, 7)), 'gmchoir', 7, { ...G, dyn: 'f', swell: 1, ...SING }),
      ...seq('ff E4.2 G4.2 Bb4.2 C5.2 E5.4 G5.2 E5.2 C5.2^', 'tpt', 8, { ...G, ...BRASS }), ...seq('f E5.2 G5.2 Bb5.2 C6.2 Bb5.4 G5.2 E5.2 C5.2^', 'vlnspic', 8, { ...G, oct: 0 }),
      ...Array.from({ length: 9 }, (_, i) => hit('cym', i % 2, i, 0, 'mp', N)), hit('timproll', 1, 8, 0, 'f', N),
    ] },
    { name: 'ALL NINE', bars: 8, build: () => [
      ...DRUM9(0, 8), ...seq('ff ' + TUNE, 'tpt', 0, { ...G, ...BRASS }), ...seq('ff ' + TUNE, 'horn', 0, { ...G, ...BRASS }), ...seq('f ' + TUNE, 'vln', 0, { ...G, oct: 1, attack: 0.02, release: 0.15 }), ...seq('f ' + TUNE, 'gmchoir', 0, { ...G, ...SING }), ...seq('mf ' + TUNE, 'gmsham', 0, G),
      ...arp(lows(A), [0, -1, 0, 0, 0, -1, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0], 'vcspic', 0, { ...G, every: 1, dyn: 'f', oct: 1, hold: 1 }), ...arp(lows(A), [0, -1, 0, -1, 0, -1, 0, 0, 0], 'tubastac', 0, { ...G, every: 2, dyn: 'f', oct: 1 }), ...pads(mids(A), 'tbn', 0, { ...G, dyn: 'mf', swell: 0, ...BRASS }),
      hit('crash', 1, 0, 0, 'f', N), hit('crash', 0, 4, 0, 'f', N), hit('timproll', 0, 7, 0, 'f', N),
    ] },
    // the one nobody lost to him: a marimba, and sticks
    { name: 'THE FENCE RAIL', bars: 8, build: () => [
      ...seq('f ' + SONG, 'marimba', 0, G), ...seq('mp ' + SONG, 'marimba', 0, { ...G, oct: 1 }), ...drums('7...5...6...5.5.5.', 'wood', 0, 8, { ...N, v: 0.7 }), ...drums('6...........4.....', 'bdrum', 0, 8, { ...N, v: 0.6 }),
      ...arp(lows(B), [0, -1, -1, -1, 0, -1, 0, -1, -1], 'vcpizz', 0, { ...G, every: 2, dyn: 'mf', oct: 1, hold: 4 }), ...seq('mp ' + UNDER, 'clar', 0, { ...G, attack: 0.1, release: 0.5 }),
      ...pads(mids(from(B, 4)), 'vla', 4, { ...G, dyn: 'mp', swell: 1, attack: 0.2, release: 0.5 }), ...drums('..................|4.4.5.5.6.6.7.8.9.', 'snare', 6, 2, { ...N, v: 0.5 }), hit('timproll', 0, 7, 0, 'mf', N),
    ] },
    { name: 'SHOW ME AGAIN', bars: 8, build: () => [
      ...DRUM9(0, 8, 0.95), ...seq('ff ' + SONG, 'gmchoir', 0, { ...G, ...SING }), ...seq('ff ' + SONG, 'vln', 0, { ...G, oct: 1, attack: 0.04, release: 0.3, vib: 12 }), ...seq('ff ' + SONG, 'tpt', 0, { ...G, ...BRASS }), ...seq('f ' + SONG, 'marimba', 0, { ...G, oct: 1 }),
      ...seq('f ' + UNDER, 'tbn', 0, { ...G, ...BRASS }), ...arp(mids(B), [0, 1, 2, 3, 4, 3, 2, 1, 2], 'vlaspic', 0, { ...G, every: 2, dyn: 'f', oct: 1 }), ...arp(lows(B), [0, -1, 0, 0, 0, -1, 0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0], 'vcspic', 0, { ...G, every: 1, dyn: 'f', oct: 1, hold: 1 }),
      ...pads(lows(B), 'tuba', 0, { ...G, dyn: 'mf', swell: 0, attack: 0.05, oct: 1 }), hit('crash', 1, 0, 0, 'ff', N), hit('crash', 0, 4, 0, 'f', N), hit('timproll', 1, 7, 0, 'f', N),
    ] },
    { name: 'SEEN THAT TOO', bars: 8, build: () => [
      ...DRUM9(0, 7, 0.9), ...seq('ff ' + CALL, 'tptstac', 0, G), ...seq('f ' + CALL, 'vlnspic', 0, G), ...seq('ff ' + BACK, 'tbnstac', 0, { ...G, oct: -1 }), ...seq('f ' + BACK, 'gmsham', 0, { ...G, oct: -1 }), ...seq('f ' + BACK, 'vcspic', 0, { ...G, oct: -1 }),
      ...['tptstac', 'vlnspic', 'gmsham', 'marimba'].flatMap(k => seq('ff ' + ALL, k, 6, G)), ...pads(mids(C), 'horn', 0, { ...G, dyn: 'f', swell: 1, ...BRASS }), ...arp(lows(C), [0, 0, 0, 0, 0, 0, 0, 0, 0], 'cbspic', 0, { ...G, every: 2, dyn: 'f', oct: 1 }),
      ...drums('9.9...9.......8.9.', 'odaiko', 7, 1, { ...N, v: 0.7 }), ...drums('9.9...9.......8.9.', 'snare', 7, 1, { ...N, v: 0.6 }), ...seq("ff G4+C5.2' G4+C5.2' r.2 E4+G4.2' r.4 E4+G4+C5.6^", 'gmchoir', 7, { ...G, attack: 0.03 }), hit('crash', 1, 0, 0, 'f', N), hit('crash', 0, 6, 0, 'f', N),
    ] },
  ],
};
})();
