'use strict';
// BOSS · THE FROZEN BEARER (plan 22, 2026-12-07). His own theme, in two parts, the change coming with his world.
// He is a bearer from long ago, frozen into the mere, so the tune is First Light (js/songs/title.js), the bearers'
// song, held in ice: in D minor, slow and enormous.
// Phase 1, "The Long Winter": D minor, 4/4, 66. The tune two octaves down on tuba and double basses, as heavy as the
// giant. Over it the ice: a music box and glockenspiel turning the same five notes, high and out of step with the
// beat, like something creaking; the cellos tremble under it. The timpani roll like ice settling, a gong on the
// first beat of each phrase. In the second half the horns take the tune and the low choir comes in under them.
// Phase 2, "Under the Ice": from The Mere Gives Way (js/music.js), the same key, 104. Heard through the ice: the whole
// song runs through a low-pass (S.muffle in js/score.js), so the strings' sixteenths and the horns arrive soft and
// far off, and the drums come through as thuds you feel more than hear. The harp turns the chords like light moving
// on the water; the choir holds the tune, slow, over all of it.
(() => {
const { seq, arp, pads, drums, hit, rise, impact } = Mu;
const BRASS = { attack: 0.06, release: 0.6, vib: 6 };
const LOW = { attack: 0.15, release: 1.1, vib: 8 };

// his chords: [bass, middle]. D minor, the A major of harmonic minor for its V
const CH = {
  Dm: ['D2', 'F3 A3 D4'], 'A/C#': ['C#2', 'E3 A3 C#4'], Bb: ['Bb1', 'F3 Bb3 D4'], Gm: ['G1', 'G3 Bb3 D4'],
  'Dm/F': ['F1', 'F3 A3 D4'], A: ['A1', 'E3 A3 C#4'],
};
const mids = hs => hs.map(n => CH[n][1]), lows = hs => hs.map(n => CH[n][0]);
const PH = ['Dm', 'A/C#', 'Bb', 'Dm', 'Gm', 'A', 'Dm/F', 'A'];
// First Light, in D minor (written an octave or two up; each part sets its own octave)
const TUNE = 'F5.4 E5.2 D5.2 A4.8 | E5.4 D5.2 C#5.2 A4.8 | D5.4 C#5.2 Bb4.2 F5.6 E5.2 | D5.12> r.4 | '
  + 'G5.4 F5.2 E5.2 Bb4.8 | C#5.4 D5.2 E5.2 A5.8 | F5.6 E5.2 D5.4 Bb4.4 | C#5.12> r.4';
// the ice: five notes, mostly three sixteenths apart against the beat's four, so they never sit quite on it
const ICE = 'A6.3 E6.3 F6.3 D6.3 C#6.4 | A6.3 E6.3 F6.3 D6.3 C#6.4';
const ice = (bars, dyn = 'pp') => Array.from({ length: Math.ceil(bars / 2) }, (_, i) => [
  ...seq(dyn + ' ' + ICE, 'gmmbox', i * 2, { release: 1.2 }),
  ...seq(dyn + ' ' + ICE, 'glock', i * 2, { release: 1.0, oct: -1, v: 0.6 }),
]).flat();
const strings = (hs, dyn, tr = 0) => [
  ...pads(mids(hs), 'vctrem', 0, { dyn, swell: 1, attack: 0.6, release: 1.2, oct: -1, tr }),
  ...pads(lows(hs), 'cb', 0, { dyn, swell: 0, attack: 0.4, release: 1.4, tr }),
];
// the ice settling: a long timpani roll, swelling, every other bar
const settle = (bars, dyn = 'mp') => Array.from({ length: Math.ceil(bars / 2) }, (_, i) => hit('timproll', 0, i * 2 + 1, 8, dyn));

const MIX = { tuba: 0.4, cb: 0.34, vctrem: 0.24, gmmbox: 0.22, glock: 0.16, horn: 0.36, gmoohs: 0.26, gmchoir: 0.3, timp: 0.38,
  timproll: 0.3, gong: 0.28, harp: 0.3, vlnspic: 0.26, vcspic: 0.26, tbn: 0.3, taiko: 0.4, odaiko: 0.42, bdrum: 0.3, cym: 0.2, crash: 0.22, vln: 0.3 };

SONGS['boss-bearer'] = {
  title: 'BOSS · THE FROZEN BEARER', name: 'The Long Winter', info: 'D minor · 4/4 · 66 bpm · First Light frozen: tuba and basses two octaves down, music box and glockenspiel turning against the beat, trembling cellos, timpani, gong, horns, low choir · phase 2: Under the Ice',
  bpm: 66, loop: 1, hard: true, cut: true, p2: 'boss-bearer-2', mix: MIX, gain: 1.3,
  sections: [
    // the mere: the ice alone, and a low D under it
    { name: 'THE MERE', bars: 2, build: () => [...ice(2, 'p'), ...seq('p D1+D2.32>', 'cb', 0, { release: 1.6 }), hit('gong', 0, 0, 0, 'mp')] },
    { name: 'THE GIANT', bars: 8, build: () => [
      ...ice(8), ...strings(PH, 'p'), ...settle(8),
      ...seq('mf ' + TUNE, 'tuba', 0, { ...LOW, oct: -2 }), ...seq('mp ' + TUNE, 'cb', 0, { ...LOW, oct: -2, v: 0.8 }),
      hit('gong', 0, 4, 0, 'mp'), ...drums('9...............', 'timp', 0, 8, { v: 0.4 }),
    ] },
    { name: 'THE LONG WINTER', bars: 8, build: () => [
      ...ice(8, 'p'), ...strings(PH, 'mp'), ...settle(8, 'mf'),
      ...seq('f ' + TUNE, 'horn', 0, { ...BRASS, oct: -1 }),
      ...seq('mf ' + TUNE, 'tuba', 0, { ...LOW, oct: -2 }),
      ...pads(mids(PH), 'gmoohs', 0, { dyn: 'mp', swell: 1, attack: 0.7, release: 1.4, oct: -1 }),
      ...drums('9.......9.......', 'timp', 0, 8, { v: 0.45 }),
      hit('cym', 0, 0, 0, 'mp'), hit('gong', 0, 4, 0, 'mf'), hit('timproll', 0, 7, 0, 'f'),
    ] },
  ],
};

// phase 2: under the ice, everything heard through it
SONGS['boss-bearer-2'] = {
  title: 'BOSS · THE FROZEN BEARER · PHASE 2', name: 'Under the Ice', info: 'D minor · 4/4 · 104 bpm · heard through the ice (a low-pass on the whole song): harp, strings in sixteenths, horns, deep drums, the choir holding the tune',
  bpm: 104, loop: 1, hard: true, mix: MIX, gain: 1.6, muffle: 900,
  rise: { bars: 2, build: () => rise('D2', 2) },
  sections: [
    { name: 'THE DROP', bars: 1, build: () => [...impact('D2', 0, { skip: ['crash', 'cym'] }), ...seq('f D3+F3+A3.16>', 'gmchoir', 0, { attack: 0.2, release: 1.4 })] },
    { name: 'UNDER THE ICE', bars: 8, build: () => [
      ...arp(mids(PH), [0, 1, 2, 3, 2, 1, 0, 1], 'harp', 0, { every: 2, dyn: 'mf' }),
      ...arp(lows(PH), [0, 0, 0, 0, 0, 0, 0, 0], 'vcspic', 0, { every: 2, dyn: 'mf', oct: 1 }),
      ...seq('mf ' + TUNE, 'gmchoir', 0, { attack: 0.3, release: 1.2, oct: -1 }),
      ...pads(lows(PH), 'cb', 0, { dyn: 'mf', swell: 0, attack: 0.2, release: 1.2 }),
      ...drums('9.......6.....6.|9.......9...6...', 'odaiko', 0, 8, { v: 0.7 }),
      hit('timproll', 0, 7, 8, 'mf'),
    ] },
    { name: 'THE DROWNED FORM', bars: 8, build: () => [
      ...arp(mids(PH), [0, 1, 2, 1, 0, 1, 2, 1], 'vlnspic', 0, { every: 2, dyn: 'f', oct: 1 }),
      ...arp(lows(PH), [0, 0, 0, 0, 0, 0, 0, 0], 'vcspic', 0, { every: 2, dyn: 'f', oct: 1 }),
      ...seq('f ' + TUNE, 'horn', 0, { ...BRASS, oct: -1 }), ...seq('mf ' + TUNE, 'tbn', 0, { ...BRASS, oct: -2 }),
      ...pads(mids(PH), 'gmoohs', 0, { dyn: 'mf', swell: 1, attack: 0.5, release: 1.2 }),
      ...pads(lows(PH), 'tuba', 0, { dyn: 'mf', swell: 0, attack: 0.1, oct: 1 }),
      ...drums('9.....6.9...6...|9.....6.9.6.9.6.', 'taiko', 0, 8, { v: 0.6 }), ...drums('9...............', 'odaiko', 0, 8, { v: 0.7 }),
      hit('gong', 0, 0, 0, 'f'), hit('timproll', 0, 7, 0, 'f'),
    ] },
  ],
};
})();
