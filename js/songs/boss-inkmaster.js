'use strict';
// BOSS · THE INK MASTER (plan 44 step 6, 2026-12-12). She is a painter who bosses her models about, and she stamps a red
// seal on you once you're covered in ink. Her key is C minor, kept mostly to the five notes C D E-flat G A-flat, so the
// ember motif (E-flat D C, down to G: "First Light", js/songs/title.js) falls inside her own tune.
// Phase 1, "Hold Still": 4/4, 138. Wooden clappers speed up like a stage curtain opening, then a shamisen with a lot to
// say, over plucked basses and a small drum. Every fourth bar the whole band stops dead, because she told them to, and a
// clarinet says "no, no." CHIN UP: the shakuhachi sings First Light's opening over the koto while the horns hold. THE SEAL:
// one stroke, two strokes, three, and on the fourth bar the stamp, as in the fight.
// Phase 2, "The Long Scroll": from the Long Scroll's herd (js/music.js), C-sharp minor, 156. The drums gallop, the violins
// and trumpets have her tune with nobody stopping, the choir sings the shakuhachi's, and the strokes and the stamp come back
// with everyone on them.
(() => {
const { seq, arp, pads, drums, hit, rise, impact } = Mu;
const BRASS = { attack: 0.04, release: 0.35, vib: 6 };

const CH = {
  Cm: ['C2', 'G3 C4 Eb4'], Ab: ['Ab1', 'Ab3 C4 Eb4'], Fm: ['F1', 'F3 Ab3 C4'], G: ['G1', 'G3 B3 D4'],
  Db: ['Db2', 'F3 Ab3 Db4'], Eb: ['Eb2', 'G3 Bb3 Eb4'], Bb: ['Bb1', 'F3 Bb3 D4'],
};
const mids = hs => hs.map(n => (n ? CH[n][1] : null)), lows = hs => hs.map(n => (n ? CH[n][0] : null));

// HOLD STILL: her tune, with the two stops (bars 4 and 8)
const A = ['Cm', 'Cm', 'Ab', null, 'Cm', 'Fm', 'Db', null];
const TUNE = "C4.2 G4.2 Ab4.1 G4.1 Eb4.2 D4.2 C4.2 G3.4 | C4.2 C4.1 C4.1 Eb4.2 D4.2 G4.4 Ab4.2 G4.2 | C5.2 Ab4.2 G4.1 Ab4.1 Eb4.2 C4.2 D4.2 Eb4.4 | D4.2 G4.2^ r.12 | "
  + "C4.2 G4.2 Ab4.1 G4.1 Eb4.2 D4.2 C4.2 G3.4 | C4.2 F4.2 Ab4.2 C5.2 Ab4.1 G4.1 F4.2 Ab4.4 | Db5.2 C5.2 Ab4.2 F4.2 Db5.1 C5.1 Ab4.2 F4.4 | G4.2 D4.2^ r.12";
// the same with nobody stopping (phase 2)
const A2 = ['Cm', 'Cm', 'Ab', 'G', 'Cm', 'Fm', 'Db', 'G'];
const TUNE2 = 'C4.2 G4.2 Ab4.1 G4.1 Eb4.2 D4.2 C4.2 G3.4 | C4.2 C4.1 C4.1 Eb4.2 D4.2 G4.4 Ab4.2 G4.2 | C5.2 Ab4.2 G4.1 Ab4.1 Eb4.2 C4.2 D4.2 Eb4.4 | D4.2 G4.2 B4.2 D5.2 G4.4 D4.4 | '
  + 'C4.2 G4.2 Ab4.1 G4.1 Eb4.2 D4.2 C4.2 G3.4 | C4.2 F4.2 Ab4.2 C5.2 Ab4.1 G4.1 F4.2 Ab4.4 | Db5.2 C5.2 Ab4.2 F4.2 Db5.1 C5.1 Ab4.2 F4.4 | G4.2 B4.2 D5.2 G5.2 F5.2 D5.2 B4.2 G4.2';
// "no, no": the clarinet in the hole each stop leaves
const NONO = "r.16 | r.16 | r.16 | r.6 Eb5.2' D5.4> r.4 | r.16 | r.16 | r.16 | r.6 Ab4.2' G4.2' r.2 B4.4>";

// CHIN UP: First Light's opening, then off on its own
const B = ['Eb', 'Bb', 'Cm', 'G', 'Ab', 'Eb', 'Fm', 'G'];
const SONG = 'G5.4 F5.2 Eb5.2 Bb4.8 | D5.4 Eb5.2 F5.2 D5.8 | Eb5.4 D5.2 C5.2 G5.8 | D5.12> r.4 | '
  + 'Ab5.4 G5.2 Eb5.2 C5.8 | G5.4 F5.2 Eb5.2 Bb4.8 | C5.4 Eb5.2 F5.2 Ab5.8 | G5.12> r.4';
const UNDER = 'Eb4.16 | D4.8 F4.8 | Eb4.8 C4.8 | B3.16 | C4.8 Eb4.8 | Bb3.16 | Ab3.8 C4.8 | B3.8 D4.8';

// THE SEAL: each bar a call, then its strokes (one, two, three), and the stamp on the fourth
const C = ['Cm', 'Db', 'Cm', 'Db', 'Fm', 'Ab', 'Db', 'G'];
const CALL = 'C4.6 Eb4.2 G4.4 r.4 | Ab4.6 F4.2 Db4.4 r.4 | Eb4.4 D4.4 C4.2 r.6 | r.16 | Ab4.6 C5.2 F4.4 r.4 | C5.6 Eb5.2 Ab4.4 r.4 | F5.4 Eb5.4 Db5.2 r.6 | r.16';
const STROKES = '............7...|............7.7.|..........7.7.8.|................|............7...|............7.7.|..........7.7.8.|................';
const brushes = (v = 1) => [...drums(STROKES, 'shime', 0, 8, { v: 0.75 * v }), ...drums(STROKES, 'taiko', 0, 8, { v: 0.6 * v })];
const stamp = (bar, ch, tr, dyn = 'ff') => [
  hit('odaiko', 1, bar, 0, dyn), hit('bdrum', 0, bar, 0, dyn), hit('gong', 0, bar, 0, 'mf'), hit('timp', 3, bar, 0, dyn),
  ...seq(`${dyn} ${CH[ch][1].split(' ').join('+')}.3 r.13`, 'tbnstac', bar, { tr, oct: -1 }), ...seq(`${dyn} ${CH[ch][0]}.3 r.13`, 'tubastac', bar, { tr, oct: 1 }),
  // she lifts it off again: one clapper, then a low string run back up to the next call
  hit('wood', 2, bar, 8, 'f'),
];

const MIX = { gmsham: 0.46, gmkoto: 0.26, gmshaku: 0.29, clar: 0.36, bassoon: 0.34, vcpizz: 0.5, cb: 0.46, cbspic: 0.5, vla: 0.22, vc: 0.28, vcspic: 0.36, vlnspic: 0.24, vlaspic: 0.28,
  vln: 0.34, horn: 0.34, tpt: 0.26, tbn: 0.3, tbnstac: 0.5, tuba: 0.4, tubastac: 0.5, gmchoir: 0.3, wood: 0.42, shime: 0.34, taiko: 0.4, odaiko: 0.56, bdrum: 0.42, snare: 0.2,
  timp: 0.46, timproll: 0.32, gong: 0.3, crash: 0.24, cym: 0.24, vctrem: 0.26 };

// the plucked floor under HOLD STILL: basses on the beat, the koto off it
const floor = [
  ...arp(lows(A), [0, -1, -1, 0, -1, -1, 0, -1], 'vcpizz', 0, { every: 2, dyn: 'f', oct: 1, hold: 2 }),
  ...arp(lows(A), [0, -1, -1, -1, 0, -1, -1, -1], 'cbspic', 0, { every: 2, dyn: 'mf', oct: 1 }),
  ...arp(mids(A), [-1, 1, -1, 2, -1, 1, 2, -1], 'gmkoto', 0, { every: 2, dyn: 'mp', oct: 1, hold: 2 }),
];
const DR = '6..3..6.6..3..43|6..3..6.6..3.3.3|6..3..6.6..3..43|7.7.............';

SONGS['boss-inkmaster'] = {
  title: 'BOSS · THE INK MASTER', name: 'Hold Still', info: 'C minor · 4/4 · 138 bpm · shamisen, clappers, koto, shakuhachi, clarinet, plucked strings, small drums, horns · phase 2: The Long Scroll',
  bpm: 138, loop: 1, hard: true, cut: true, p2: 'boss-inkmaster-2', mix: MIX, gain: 1.3,
  sections: [
    // the curtain: clappers closing up, and one strum
    { name: 'CLAPPERS', bars: 2, build: () => [
      ...drums('9.......8.....7.|....7...7..7.777', 'wood', 0, 2, { v: 0.8 }), ...seq('mp C1+C2.28<', 'cb', 0, { attack: 0.5, release: 0.3 }),
      ...seq("r.16 | r.12 f G3.1 C4.1 D4.1 G4.1", 'gmsham', 0, {}),
    ] },
    { name: 'HOLD STILL', bars: 8, build: () => [
      ...seq('f ' + TUNE, 'gmsham', 0, {}), ...seq('mf ' + TUNE, 'bassoon', 0, { oct: -1, attack: 0.03, release: 0.15, v: 0.75 }),
      ...floor, ...seq('mf ' + NONO, 'clar', 0, { attack: 0.03, release: 0.25, vib: 8 }),
      ...drums(DR, 'shime', 0, 8, { v: 0.5 }), ...drums('8.......5.......|8.......5.......|8.......5.......|9...............', 'taiko', 0, 8, { v: 0.45 }),
      hit('wood', 2, 3, 2, 'ff'), hit('wood', 2, 7, 2, 'ff'), hit('wood', 3, 3, 14, 'mp'), hit('wood', 3, 7, 14, 'mp'),
    ] },
    { name: 'CHIN UP', bars: 8, build: () => [
      ...seq('f ' + SONG, 'gmshaku', 0, { attack: 0.06, release: 0.5, vib: 12 }),
      ...arp(mids(B), [0, 1, 2, 3, 4, 3, 2, 1], 'gmkoto', 0, { every: 2, dyn: 'mf', oct: 1, hold: 3 }),
      ...seq('mp ' + UNDER, 'horn', 0, { ...BRASS, attack: 0.12, release: 0.7 }),
      ...pads(mids(B), 'vla', 0, { dyn: 'p', swell: 1, attack: 0.3, release: 0.8 }),
      ...arp(lows(B), [0, -1, -1, 0, -1, -1, 0, -1], 'vcpizz', 0, { every: 2, dyn: 'f', oct: 1, hold: 2 }),
      ...pads(lows(B), 'cb', 0, { dyn: 'mp', swell: 0, attack: 0.1, oct: 1 }),
      ...drums('5.....3.4.....3.', 'shime', 0, 8, { v: 0.45 }), ...drums('7.......4.......', 'taiko', 0, 8, { v: 0.4 }),
      hit('cym', 0, 0, 0, 'mp'), hit('timproll', 0, 7, 0, 'mf'),
    ] },
    { name: 'THE SEAL', bars: 8, build: () => [
      ...seq('f ' + CALL, 'horn', 0, BRASS), ...seq('mf ' + CALL, 'tbn', 0, { ...BRASS, oct: -1, v: 0.8 }), ...seq('mf ' + CALL, 'gmsham', 0, { v: 0.9 }),
      ...arp(mids(C.map((c, i) => (i % 4 === 3 ? null : c))), [0, 1, 2, 1, 0, 1, 2, 1], 'vlaspic', 0, { every: 2, dyn: 'mf' }),
      ...arp(lows(C.map((c, i) => (i % 4 === 3 ? null : c))), [0, 0, 0, 0, 0, 0, 0, 0], 'vcspic', 0, { every: 2, dyn: 'mf', oct: 1 }),
      ...brushes(), ...stamp(3, 'Db', 0, 'f'), ...stamp(7, 'G', 0),
      ...seq('r.8 mf C3.2 Db3.2 Eb3.2 G3.2', 'vcspic', 3, {}), ...seq('r.8 mf G3.2 Ab3.2 B3.2 D4.2', 'vcspic', 7, {}),
    ] },
  ],
};

// phase 2: a half step up; the herd is out and nobody is holding still
const T = 1;
const gallop = (v = 1) => [
  ...drums('9.669.669.669.66', 'taiko', 0, 8, { v: 0.55 * v }), ...drums('5.334.335.334.33', 'shime', 0, 8, { v: 0.5 * v }),
  ...drums('9.......8.......', 'odaiko', 0, 8, { v: 0.5 * v }), ...drums('....6.......6...', 'snare', 0, 8, { v: 0.45 * v }),
];
SONGS['boss-inkmaster-2'] = {
  title: 'BOSS · THE INK MASTER · PHASE 2', name: 'The Long Scroll', info: 'C-sharp minor · 4/4 · 156 bpm · galloping drums, violins and trumpets, shamisen, choir, horns, trombones',
  bpm: 156, loop: 1, hard: true, mix: MIX, gain: 1.3,
  rise: { bars: 2, build: () => [...rise('C#2', 2), ...drums('9...7...7..7.7.7|7.7.7.7.77777777', 'wood', 0, 2, { v: 0.7 })] },
  sections: [
    { name: 'IMPACT', bars: 1, build: () => [...impact('C#2', 0), ...seq('ff C#4+E4+G#4.16>', 'gmchoir', 0, { attack: 0.1, release: 1 }), ...drums('....9.669.669.66', 'taiko', 0, 1, { v: 0.55 })] },
    { name: 'THE HERD', bars: 8, build: () => [
      ...gallop(), ...seq('ff ' + TUNE2, 'vln', 0, { attack: 0.02, release: 0.15, oct: 1, tr: T }), ...seq('f ' + TUNE2, 'tpt', 0, { ...BRASS, release: 0.15, tr: T }), ...seq('mf ' + TUNE2, 'gmsham', 0, { tr: T }),
      ...arp(lows(A2), [0, -1, 0, 0], 'vcspic', 0, { every: 1, dyn: 'f', oct: 1, hold: 1, tr: T }),
      ...pads(mids(A2), 'horn', 0, { dyn: 'mf', swell: 0, attack: 0.05, release: 0.3, tr: T }),
      ...pads(lows(A2), 'tuba', 0, { dyn: 'mf', swell: 0, attack: 0.05, oct: 1, tr: T }),
      hit('crash', 0, 0, 0, 'f'), hit('timproll', 0, 3, 8, 'mf'), hit('timproll', 0, 7, 8, 'f'),
    ] },
    { name: 'ACROSS THE PAPER', bars: 8, build: () => [
      ...gallop(0.9), ...seq('ff ' + SONG, 'gmchoir', 0, { attack: 0.12, release: 0.6, tr: T }), ...seq('ff ' + SONG, 'horn', 0, { ...BRASS, oct: -1, tr: T }),
      ...seq('f ' + UNDER, 'tbn', 0, { ...BRASS, oct: -1, tr: T }),
      ...arp(mids(B), [0, 1, 2, 3, 2, 1, 2, 3], 'vlnspic', 0, { every: 2, dyn: 'f', oct: 1, tr: T }),
      ...arp(lows(B), [0, -1, 0, 0], 'vcspic', 0, { every: 1, dyn: 'f', oct: 1, hold: 1, tr: T }),
      ...pads(lows(B), 'tuba', 0, { dyn: 'mf', swell: 0, attack: 0.05, oct: 1, tr: T }),
      hit('crash', 0, 0, 0, 'f'), hit('crash', 0, 4, 0, 'mf'), hit('timproll', 0, 7, 0, 'f'),
    ] },
    { name: 'RED INK', bars: 8, build: () => [
      ...seq('ff ' + CALL, 'horn', 0, { ...BRASS, tr: T }), ...seq('f ' + CALL, 'tbn', 0, { ...BRASS, oct: -1, tr: T }), ...seq('f ' + CALL, 'vln', 0, { attack: 0.03, release: 0.2, oct: 1, tr: T }),
      ...arp(mids(C), [0, 1, 2, 1], 'vlaspic', 0, { every: 1, dyn: 'mf', hold: 1, tr: T }),
      ...arp(lows(C), [0, -1, 0, 0], 'vcspic', 0, { every: 1, dyn: 'f', oct: 1, hold: 1, tr: T }),
      ...drums('9.669.66........', 'taiko', 0, 8, { v: 0.5 }), ...brushes(1.1), ...stamp(3, 'Db', T), ...stamp(7, 'G', T),
      ...pads([CH.Db[1], CH.G[1]], 'gmchoir', 3, { per: 4, dyn: 'f', swell: -1, attack: 0.05, release: 0.6, tr: T }).map(e => ({ ...e, len: 12 })),
      hit('crash', 1, 3, 0, 'f'), hit('crash', 1, 7, 0, 'ff'), hit('timproll', 0, 7, 4, 'ff'),
    ] },
  ],
};
})();
