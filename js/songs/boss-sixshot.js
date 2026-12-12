'use strict';
// BOSS · SIX-SHOT (plan 44 step 13, 2026-12-12). He's a gunman who enjoys himself, and everything he does comes in sixes and
// then stops to load. Key D minor, with the old stairs down (D, C, B-flat, A) under it. The ember motif (F E D, down to A:
// "First Light", js/songs/title.js) is the end of his own tune's phrases.
// Phase 1, "Six Left": 4/4, 148. Woodblock hooves, plucked basses, a twanging shamisen and a trumpet with its hat on one
// side. Every eighth bar is his pistol: six bangs, then nothing but a click. GOOD MORNING: First Light's opening sung on
// "ooh" over the marimba. THE CYLINDER: short repeated shots going up, six bangs, and a ratchet of woodblock while he loads.
// Phase 2, "High Noon": from Fan the Hammer (js/music.js), E-flat minor, 166. Choir and horns have the tune, the six bangs
// come twice as often, and once round it all goes quiet for a pocket watch and a heartbeat before everyone draws.
(() => {
const { seq, arp, pads, drums, hit, rise, impact } = Mu;
const BRASS = { attack: 0.03, release: 0.3, vib: 7 };

const CH = {
  Dm: ['D2', 'A3 D4 F4'], C: ['C2', 'G3 C4 E4'], Bb: ['Bb1', 'F3 Bb3 D4'], A: ['A1', 'A3 C#4 E4'], F: ['F2', 'A3 C4 F4'], Am: ['A1', 'A3 C4 E4'],
  Gm: ['G1', 'G3 Bb3 D4'], Eb: ['Eb2', 'G3 Bb3 Eb4'],
};
const mids = hs => hs.map(n => (n ? CH[n][1] : null)), lows = hs => hs.map(n => (n ? CH[n][0] : null));

// SIX LEFT: his tune. The eighth bar belongs to the pistol
const A = ['Dm', 'Dm', 'C', 'Dm', 'Bb', 'C', 'A', null];
const TUNE = "D4.2 F4.1 G4.1 A4.6 D5.2 C5.1 A4.1 G4.2 | A4.8 r.2 D4.2 F4.2 E4.2 | G4.3 E4.1 C4.4 G4.3 A4.1 Bb4.2 G4.2 | A4.3 F4.1 E4.2 D4.6> r.4 | "
  + 'Bb4.3 D5.1 F5.6 E5.2 D5.2 Bb4.2 | C5.3 E5.1 G5.6 F5.2 E5.2 C5.2 | F5.4 E5.2 D5.2 A4.4 C#5.4 | r.16';
const A2 = ['Dm', 'Dm', 'C', 'Dm', 'Bb', 'C', 'A', 'A'];
const TUNE2 = TUNE.replace(/r\.16$/, 'E5.3 C#5.1 A4.4 C#5.2 E5.2 A5.4^');
// the pistol: six, and a click
const SIX = '9.9.9.9.9.9.....';
const six = (bar, tr = 0, dyn = 'ff', ch = 'D2+D3') => [
  ...drums(SIX, 'snare', bar, 1, { v: 0.85 }), ...drums(SIX, 'odaiko', bar, 1, { v: 0.5 }), ...drums(SIX, 'taiko', bar, 1, { v: 0.5 }),
  ...seq(`${dyn} ${Array(6).fill(ch + ".2'").join(' ')} r.4`, 'tubastac', bar, { tr }), ...seq(`${dyn} ${Array(6).fill("A3+D4.2'").join(' ')} r.4`, 'tbnstac', bar, { tr }),
  hit('wood', 2, bar, 14, 'ff'),
];

// GOOD MORNING: First Light's opening
const B = ['F', 'C', 'Dm', 'Am', 'Bb', 'F', 'Gm', 'A'];
const SONG = 'A5.4 G5.2 F5.2 C5.8 | E5.4 F5.2 G5.2 E5.8 | F5.4 E5.2 D5.2 A5.8 | E5.12> r.4 | '
  + 'Bb5.4 A5.2 F5.2 D5.8 | A5.4 G5.2 F5.2 C5.8 | D5.4 F5.2 G5.2 Bb5.8 | A5.12> r.4';
const UNDER = 'F4.16 | E4.8 G4.8 | F4.8 D4.8 | C4.16 | D4.8 F4.8 | C4.16 | Bb3.8 D4.8 | C#4.8 E4.8';

// THE CYLINDER: shots two at a time, climbing, then all six; then he loads
const C = ['Dm', 'Eb', 'Dm', null, 'Gm', 'Bb', 'Eb', null];
const SHOTS = "D5.1' D5.1' r.2 D5.1' D5.1' r.2 F5.3 E5.1 D5.2 A4.2 | Eb5.1' Eb5.1' r.2 Eb5.1' Eb5.1' r.2 G5.3 F5.1 Eb5.2 Bb4.2 | F5.3 E5.1 D5.2 A4.2 F4.2 A4.2 D5.4^ | r.16 | "
  + "G5.1' G5.1' r.2 G5.1' G5.1' r.2 Bb5.3 A5.1 G5.2 D5.2 | F5.1' F5.1' r.2 F5.1' F5.1' r.2 D5.3 F5.1 Bb5.4 | G5.3 F5.1 Eb5.2 Bb4.2 G4.2 Bb4.2 Eb5.4^ | r.16";

const MIX = { gmsham: 0.42, gmkoto: 0.24, tpt: 0.3, tptstac: 0.34, clar: 0.32, gmoohs: 0.34, marimba: 0.4, harp: 0.3, gmmbox: 0.4, bassoon: 0.32, vcpizz: 0.52, cb: 0.46, cbspic: 0.48, vla: 0.22, vc: 0.28,
  vcspic: 0.36, vlnspic: 0.26, vlaspic: 0.28, vln: 0.32, horn: 0.34, tbn: 0.3, tbnstac: 0.46, tuba: 0.4, tubastac: 0.46, gmchoir: 0.3, wood: 0.4, shime: 0.28, taiko: 0.38, odaiko: 0.52, bdrum: 0.44,
  snare: 0.26, timp: 0.46, timproll: 0.32, gong: 0.28, crash: 0.24, cym: 0.24, vctrem: 0.26 };

// hooves: a horse that is in no hurry (1) and one that is (2)
const HOOF = '7..45..47..45.44', HOOF2 = '7.457.457.457.45';
const floor = (hs, bar = 0, o = {}) => [
  ...arp(lows(hs), [0, -1, 1, -1, 0, -1, 1, -1].map(k => (k === 1 ? 0 : k)), 'cbspic', bar, { every: 2, dyn: 'mf', oct: 1, ...o }),
  ...arp(lows(hs), [0, -1, 0, -1], 'vcpizz', bar, { every: 4, dyn: 'f', oct: 1, hold: 2, ...o }),
  ...arp(mids(hs), [-1, 0, -1, 1, -1, 2, -1, 1], 'gmsham', bar, { every: 2, dyn: 'mp', oct: 0, hold: 1, v: 0.8, ...o }),
];

SONGS['boss-sixshot'] = {
  title: 'BOSS · SIX-SHOT', name: 'Six Left', info: 'D minor · 4/4 · 148 bpm · woodblocks, shamisen, trumpet, marimba, plucked basses, snare, "ooh" choir · phase 2: High Noon',
  bpm: 148, loop: 1, hard: true, cut: true, p2: 'boss-sixshot-2', mix: MIX, gain: 1.3,
  sections: [
    // he's asleep on a fence: hooves, one string, and a click
    { name: 'ON A FENCE', bars: 2, build: () => [
      ...drums(HOOF, 'wood', 0, 2, { v: 0.75 }), ...seq("mp D3.3 A3.1 D4.4> r.8 | r.8 f A3.1 C#4.1 D4.1 E4.1 F4.1 G4.1 A4.2^", 'gmsham', 0, {}),
      ...seq('p D1+D2.28<', 'cb', 0, { oct: 1, attack: 0.4, release: 0.3 }),
    ] },
    { name: 'SIX LEFT', bars: 8, build: () => [
      ...seq('f ' + TUNE, 'tpt', 0, BRASS), ...seq('f ' + TUNE, 'gmsham', 0, { v: 0.9 }), ...seq('mf ' + TUNE, 'bassoon', 0, { oct: -1, attack: 0.03, release: 0.15, v: 0.7 }),
      ...floor(A), ...drums([...Array(7).fill(HOOF), '................'].join('|'), 'wood', 0, 8, { v: 0.7 }),
      ...drums([...Array(7).fill('....6.......6..3'), '................'].join('|'), 'snare', 0, 8, { v: 0.45 }), ...drums([...Array(7).fill('8.....5.8.......'), '................'].join('|'), 'taiko', 0, 8, { v: 0.45 }),
      ...six(7), ...seq('f A3+C#4+E4.12 r.4', 'horn', 6, { ...BRASS, v: 0.7 }),
    ] },
    { name: 'GOOD MORNING', bars: 8, build: () => [
      ...seq('f ' + SONG, 'gmoohs', 0, { attack: 0.06, release: 0.5, vib: 10 }), ...seq('mf ' + SONG, 'clar', 0, { attack: 0.05, release: 0.35, vib: 8, oct: -1 }),
      ...arp(mids(B), [0, 1, 2, 1, 3, 2, 1, 2], 'marimba', 0, { every: 2, dyn: 'mf', oct: 1, hold: 2 }),
      ...seq('mp ' + UNDER, 'horn', 0, { ...BRASS, attack: 0.12, release: 0.7 }), ...pads(mids(B), 'vla', 0, { dyn: 'p', swell: 1, attack: 0.3, release: 0.8 }),
      ...arp(lows(B), [0, -1, 0, -1], 'vcpizz', 0, { every: 4, dyn: 'f', oct: 1, hold: 2 }), ...pads(lows(B), 'cb', 0, { dyn: 'mp', swell: 0, attack: 0.1, oct: 1 }),
      ...drums(HOOF, 'wood', 0, 8, { v: 0.55 }), ...drums('....4.......4...', 'snare', 0, 8, { v: 0.35 }), hit('cym', 0, 0, 0, 'mp'), hit('timproll', 0, 7, 0, 'mf'),
    ] },
    { name: 'THE CYLINDER', bars: 8, build: () => [
      ...seq('f ' + SHOTS, 'tptstac', 0, {}), ...seq('f ' + SHOTS, 'gmsham', 0, { v: 0.9 }), ...seq('mf ' + SHOTS, 'vlnspic', 0, {}),
      ...floor(C), ...pads(mids(C), 'horn', 0, { dyn: 'mp', swell: 1, attack: 0.1, release: 0.3 }),
      ...drums(['7.7.5.7.7.7.5.55', '7.7.5.7.7.7.5.55', '7.7.5.7.7.7.5.55', '................'].join('|'), 'taiko', 0, 8, { v: 0.45 }), ...drums([HOOF, HOOF, HOOF, '................'].join('|'), 'wood', 0, 8, { v: 0.7 }),
      ...six(3, 0, 'f'), ...six(7, 0, 'ff', 'A1+A2'), ...seq('f r.12 A4.1 Bb4.1 C#5.1 E5.1', 'marimba', 3, {}), ...seq('f r.12 E4.1 A4.1 C#5.1 E5.1', 'marimba', 7, {}),
    ] },
    // he loads: six clicks, one at a time, and shuts it
    { name: 'LOADING', bars: 2, build: () => [
      hit('wood', 3, 0, 0, 'mf'), hit('wood', 3, 0, 4, 'mf'), hit('wood', 3, 0, 8, 'mf'), hit('wood', 3, 0, 12, 'mf'), hit('wood', 3, 1, 0, 'mf'), hit('wood', 3, 1, 4, 'mf'), hit('wood', 2, 1, 8, 'ff'),
      ...seq('mp D4.4 F4.4 E4.4 G4.4 | F4.4 A4.4 r.2 f A4.1 C#5.1 D5.1 E5.1 F5.1 G5.1^', 'marimba', 0, {}), ...seq('p D2+A2.24< r.8', 'cb', 0, { oct: 1, attack: 0.3, release: 0.2 }), ...drums('................|........3.4.6.79', 'snare', 0, 2, { v: 0.6 }),
    ] },
  ],
};

// phase 2: a half step up, and nobody is sitting on a fence
const T = 1;
const ride = (v = 1, n = 8) => [
  ...drums('9.669.669.669.66', 'taiko', 0, n, { v: 0.5 * v }), ...drums(HOOF2, 'wood', 0, n, { v: 0.6 * v }), ...drums('9.......8.......', 'odaiko', 0, n, { v: 0.5 * v }), ...drums('....8.......8.44', 'snare', 0, n, { v: 0.5 * v }),
];
SONGS['boss-sixshot-2'] = {
  title: 'BOSS · SIX-SHOT · PHASE 2', name: 'High Noon', info: 'E-flat minor · 4/4 · 166 bpm · choir, horns, trumpets, shamisen, galloping drums · a pocket watch in the middle',
  bpm: 166, loop: 1, hard: true, mix: MIX, gain: 1.3,
  rise: { bars: 2, build: () => [...rise('Eb2', 2), ...drums('9.9.9.9.9.9.....|9.9.9.9.99999999', 'snare', 0, 2, { v: 0.5 })] },
  sections: [
    { name: 'IMPACT', bars: 1, build: () => [...impact('Eb2', 0), ...seq('ff Eb4+Gb4+Bb4.16>', 'gmchoir', 0, { attack: 0.08, release: 1 }), ...drums('....9.669.669.66', 'taiko', 0, 1, { v: 0.55 })] },
    { name: 'HIGH NOON', bars: 8, build: () => [
      ...ride(), ...seq('ff ' + TUNE2, 'tpt', 0, { ...BRASS, tr: T }), ...seq('ff ' + TUNE2, 'horn', 0, { ...BRASS, oct: -1, tr: T }), ...seq('f ' + TUNE2, 'vln', 0, { attack: 0.02, release: 0.15, oct: 1, tr: T }), ...seq('mf ' + TUNE2, 'gmsham', 0, { tr: T }),
      ...arp(lows(A2), [0, -1, 0, 0], 'vcspic', 0, { every: 1, dyn: 'f', oct: 1, hold: 1, tr: T }), ...pads(mids(A2), 'gmchoir', 0, { dyn: 'mf', swell: 0, attack: 0.06, release: 0.3, tr: T }),
      ...pads(lows(A2), 'tuba', 0, { dyn: 'mf', swell: 0, attack: 0.05, oct: 1, tr: T }), hit('crash', 0, 0, 0, 'f'), hit('crash', 0, 4, 0, 'mf'), hit('timproll', 0, 7, 8, 'f'),
    ] },
    { name: 'FAN THE HAMMER', bars: 8, build: () => [
      ...ride(0.9).filter(e => ![3, 7].includes(Math.floor(e.t / 16))), ...seq('ff ' + SHOTS, 'tptstac', 0, { tr: T }), ...seq('ff ' + SHOTS, 'vlnspic', 0, { oct: 1, tr: T }), ...seq('f ' + SHOTS, 'gmsham', 0, { tr: T }),
      ...pads(mids(C), 'horn', 0, { dyn: 'f', swell: 1, attack: 0.06, release: 0.2, tr: T }), ...arp(lows(C), [0, -1, 0, 0], 'vcspic', 0, { every: 1, dyn: 'f', oct: 1, hold: 1, tr: T }),
      ...six(3, T), ...six(7, T, 'ff', 'A1+A2'), hit('crash', 0, 0, 0, 'f'), hit('crash', 1, 4, 0, 'f'), ...seq('ff A3+C#4+E4.12^ r.4', 'gmchoir', 7, { tr: T, attack: 0.04 }),
    ] },
    // a pocket watch, and a heart
    { name: 'THE WATCH', bars: 4, build: () => [
      ...drums('5...3...5...3...', 'wood', 0, 4, { v: 0.6, ks: [3] }), ...drums('7..4............', 'bdrum', 0, 4, { v: 0.7 }),
      ...seq('mf A5.4 G5.2 F5.2 C5.8 | Bb5.4 A5.2 F5.2 D5.8 | F5.4 E5.2 D5.2 A4.8 | A4.4 C#5.4 E5.4 A5.4', 'gmmbox', 0, { tr: T }),
      ...seq('p D2+D3.60<', 'cb', 0, { oct: 1, attack: 0.5, release: 0.2, tr: T }), ...seq('r.32 pp A3+D4.28<', 'vctrem', 0, { attack: 0.4, tr: T }), hit('timproll', 0, 3, 0, 'mf'), ...drums('........3.4.5679', 'snare', 3, 1, { v: 0.7 }),
    ] },
    { name: 'EVERYONE DRAWS', bars: 8, build: () => [
      ...ride(0.95), ...seq('ff ' + SONG, 'gmchoir', 0, { attack: 0.1, release: 0.5, tr: T }), ...seq('ff ' + SONG, 'tpt', 0, { ...BRASS, tr: T, oct: -1 }), ...seq('f ' + SONG, 'vln', 0, { attack: 0.04, release: 0.3, tr: T }),
      ...seq('f ' + UNDER, 'tbn', 0, { ...BRASS, oct: -1, tr: T }), ...arp(mids(B), [0, 1, 2, 3, 2, 1, 2, 3], 'vlaspic', 0, { every: 2, dyn: 'f', oct: 1, tr: T }),
      ...arp(lows(B), [0, -1, 0, 0], 'vcspic', 0, { every: 1, dyn: 'f', oct: 1, hold: 1, tr: T }), ...pads(lows(B), 'tuba', 0, { dyn: 'mf', swell: 0, attack: 0.05, oct: 1, tr: T }),
      hit('crash', 1, 0, 0, 'ff'), hit('crash', 0, 4, 0, 'f'), hit('timproll', 0, 7, 0, 'f'),
    ] },
  ],
};
})();
