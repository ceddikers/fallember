'use strict';
// BOSS · SABLE (plan 21, 2026-12-07). Plan 21: "Her theme is First Light played slow and low, in a minor key." She
// is time, gravity and the void, so the clock is in it from the first bar.
// Phase 1, "The Slow Hour": E-flat minor, 4/4, 54. First Light's tune (js/songs/title.js) bent into minor and put two
// octaves down, on solo cello and bassoon, under a clock: a wood tick on every beat, a soft piano tick-tock a fifth
// apart, and a temple bell on the hour (every other bar). Low strings hold the harmony; in the second half the violins
// take the tune an octave up, a horn answers under them, the choir comes in wordless and the timpani roll.
// Phase 2, "The Other Side": from The Other Side (her world, at 60%; js/music.js), E minor, 132. The same tune on
// horns and trombones, the strings driving under it in sixteenths, taiko and timpani; then the choir shouts it over
// the organ. The clock is still there, twice as fast.
(() => {
const { seq, arp, pads, drums, hit, rise, impact } = Mu;
const BRASS = { attack: 0.04, release: 0.4, vib: 6 };
const LOW = { attack: 0.12, release: 0.9, vib: 12 };

// her chords: [bass, middle]. E-flat minor, with B major for C-flat and the V of harmonic minor
const CH = {
  Ebm: ['Eb2', 'Gb3 Bb3 Eb4'], 'Bb/D': ['D2', 'F3 Bb3 D4'], Cb: ['B1', 'Gb3 B3 Eb4'], Abm: ['Ab1', 'Ab3 B3 Eb4'],
  'Ebm/Gb': ['Gb1', 'Gb3 Bb3 Eb4'], Bb: ['Bb1', 'F3 Bb3 D4'],
};
const mids = hs => hs.map(n => CH[n][1]), lows = hs => hs.map(n => CH[n][0]);
const PH = ['Ebm', 'Bb/D', 'Cb', 'Ebm', 'Abm', 'Bb', 'Ebm/Gb', 'Bb'];
// First Light, in minor (its G, C and A-flat lowered, the D kept as the leading note), as written an octave or two up
const TUNE = 'Gb5.4 F5.2 Eb5.2 Bb4.8 | F5.4 Eb5.2 D5.2 Bb4.8 | Eb5.4 D5.2 B4.2 Gb5.6 F5.2 | Eb5.12> r.4 | '
  + 'Ab5.4 Gb5.2 F5.2 B4.8 | D5.4 Eb5.2 F5.2 Bb5.8 | Gb5.6 F5.2 Eb5.4 B4.4 | D5.12> r.4';
// the horn's answer under the violins: long notes, moving when the tune holds
const ANSWER = 'Bb3.16 | Bb3.8 F3.8 | Gb3.16 | Gb3.8 Bb3.8 | B3.16 | F3.8 D3.8 | Eb3.16 | F3.16>';
// the clock: a wood tick on each beat, the piano's tick-tock (B-flat and E-flat, a fifth apart)
const clock = (bars, fast, tr = 0) => [
  ...drums(fast ? '5.3.4.3.5.3.4.3.' : '5...3...4...3...', 'wood', 0, bars, { v: fast ? 0.32 : 0.38 }),
  ...arp(Array(bars).fill('Eb5 Bb5'), [1, -1, 0, -1], 'piano', 0, { every: fast ? 2 : 4, dyn: 'pp', hold: 1, tr }),
];
// the bell on the hour
const bells = (bars, dyn = 'mp') => Array.from({ length: Math.ceil(bars / 2) }, (_, i) => hit('rin', 1, i * 2, 0, dyn));
const strings = (hs, dyn, tr = 0) => [
  ...pads(mids(hs), 'vla', 0, { dyn, swell: 0, attack: 0.5, release: 1.2, tr }),
  ...pads(lows(hs), 'cb', 0, { dyn, swell: 0, attack: 0.4, release: 1.2, tr }),
];

const MIX = { vc: 0.44, bassoon: 0.34, vla: 0.24, cb: 0.32, vln: 0.34, horn: 0.34, piano: 0.2, wood: 0.24, rin: 0.3, gmoohs: 0.24,
  gmchoir: 0.3, timp: 0.36, timproll: 0.3, gong: 0.26, tbn: 0.32, tuba: 0.28, vlnspic: 0.26, vcspic: 0.26, organ: 0.16, taiko: 0.32, odaiko: 0.34, bdrum: 0.28, snare: 0.18, crash: 0.24, cym: 0.22 };

SONGS['boss-sable'] = {
  title: 'BOSS · SABLE', name: 'The Slow Hour', info: 'E-flat minor · 4/4 · 54 bpm · First Light, slow and low: solo cello and bassoon, a clock (wood, piano), temple bell, low strings, violins, horn, choir · phase 2: The Other Side',
  bpm: 54, loop: 1, hard: true, cut: true, p2: 'boss-sable-2', mix: MIX, gain: 1.3,
  sections: [
    // the crossroads: the clock alone, and the bell; a low E-flat under it
    { name: 'THE CROSSROADS', bars: 2, build: () => [...clock(2, false), ...bells(2, 'mf'), ...seq('p Eb1+Eb2.32>', 'cb', 0, { release: 1.5 }), hit('gong', 0, 0, 0, 'p')] },
    { name: 'THE SLOW HOUR', bars: 8, build: () => [
      ...clock(8, false), ...bells(8), ...strings(PH, 'p'),
      ...seq('mf ' + TUNE, 'vc', 0, { ...LOW, oct: -2 }), ...seq('mp ' + TUNE, 'bassoon', 0, { ...LOW, oct: -2, v: 0.8 }),
      hit('timproll', 0, 3, 8, 'mp'), hit('timproll', 0, 7, 8, 'mp'),
    ] },
    { name: 'THE HOUR TURNS', bars: 8, build: () => [
      ...clock(8, false), ...bells(8, 'mf'), ...strings(PH, 'mp'),
      ...seq('mf ' + TUNE, 'vln', 0, { vib: 12, attack: 0.1, release: 0.8, oct: -1 }),
      ...seq('mp ' + ANSWER, 'horn', 0, BRASS),
      ...pads(mids(PH), 'gmoohs', 0, { dyn: 'p', swell: 1, attack: 0.6, release: 1.2 }),
      ...pads(lows(PH), 'vc', 0, { dyn: 'mp', swell: 0, attack: 0.3, release: 1.2, oct: 1 }),
      hit('cym', 0, 0, 0, 'mp'), hit('timproll', 0, 3, 8, 'mf'), hit('timproll', 0, 7, 0, 'f'),
    ] },
  ],
};

// phase 2: a half step up, more than twice as fast
const T2 = 1;
SONGS['boss-sable-2'] = {
  title: 'BOSS · SABLE · PHASE 2', name: 'The Other Side', info: 'E minor · 4/4 · 132 bpm · horns and trombones, strings in sixteenths, taiko, the clock twice as fast, choir, organ',
  bpm: 132, loop: 1, hard: true, mix: MIX, gain: 1.3,
  rise: { bars: 2, build: () => rise('E2', 2) },
  sections: [
    { name: 'IMPACT', bars: 1, build: () => [...impact('E2', 0), ...seq('ff E3+G3+B3.16>', 'gmchoir', 0, { attack: 0.1, release: 1 })] },
    { name: 'THE OTHER SIDE', bars: 8, build: () => [
      ...clock(8, true, T2), ...bells(8, 'f'),
      ...arp(mids(PH), [0, 1, 2, 1, 0, 1, 2, 1], 'vlnspic', 0, { every: 2, dyn: 'mf', oct: 1, tr: T2 }),
      ...arp(lows(PH), [0, 0, 0, 0, 0, 0, 0, 0], 'vcspic', 0, { every: 2, dyn: 'mf', oct: 1, tr: T2 }),
      ...seq('ff ' + TUNE, 'horn', 0, { ...BRASS, oct: -1, tr: T2 }), ...seq('f ' + TUNE, 'tbn', 0, { ...BRASS, oct: -2, tr: T2 }),
      ...pads(lows(PH), 'tuba', 0, { dyn: 'mf', swell: 0, attack: 0.05, oct: 1, tr: T2 }),
      ...drums('9.....6.9...6...|9.....6.9.6.6.6.', 'taiko', 0, 8, { v: 0.6 }), ...drums('....5.......5...', 'snare', 0, 8, { v: 0.4 }),
      hit('crash', 0, 0, 0, 'f'), hit('timproll', 0, 7, 8, 'f'),
    ] },
    { name: 'THE SEAM', bars: 8, build: () => [
      ...clock(8, true, T2), ...bells(8, 'f'),
      ...arp(mids(PH), [2, 1, 0, 1, 2, 1, 0, 1], 'vlnspic', 0, { every: 2, dyn: 'f', oct: 1, tr: T2 }),
      ...seq('ff ' + TUNE, 'gmchoir', 0, { attack: 0.2, release: 0.9, oct: -1, tr: T2 }),
      ...seq('f ' + TUNE, 'tbn', 0, { ...BRASS, oct: -2, tr: T2 }),
      ...pads(mids(PH), 'organ', 0, { dyn: 'mf', swell: 1, attack: 0.3, release: 1, tr: T2 }),
      ...pads(lows(PH), 'tuba', 0, { dyn: 'f', swell: 0, attack: 0.05, oct: 1, tr: T2 }),
      ...drums('9.......9.....6.|9...6...9.6.9.6.', 'taiko', 0, 8, { v: 0.65 }), ...drums('9...............', 'timp', 0, 8, { v: 0.5 }),
      hit('crash', 0, 0, 0, 'ff'), hit('gong', 0, 4, 0, 'f'), hit('timproll', 0, 7, 0, 'ff'),
    ] },
  ],
};
})();
