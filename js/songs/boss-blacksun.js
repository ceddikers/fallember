'use strict';
// BOSS · THE BLACK SUN (plan 25 section 3.3, 2026-12-13). Two ideas. His fire is the hero's fire gone wrong, so his tune is
// "First Light" (js/songs/title.js) upside down: hers falls 3 2 1 and drops to the 5, his climbs 1 2 3 and leaps. And he
// carries seven swords, so he counts in seven: 7/8, two and two and three, until his last stage.
// Four songs, and js/music.js moves between them with the fight (docs/plan/09-music.md):
//   boss-blacksun       "Seven Swords"            on the ground. B-flat minor, 7/8, 152.
//   boss-blacksun-sky   "Over the Hills"          from Takes the Sky. E-flat minor, 7/8, 160.
//   boss-blacksun-dead  "Not a Sound"             while he lies there. Everything stops. A heart, very slow, and his tune
//                                                 without its last note.
//   boss-blacksun-2     "The Hundred-Year Flame"  from the moment he moves. B minor, 4/4, 160. The two tunes trade blows,
//                                                 then play at once, then First Light has it alone, in D major.
(() => {
const { seq, arp, pads, drums, hit, rise, impact } = Mu;
const BRASS = { attack: 0.04, release: 0.3, vib: 6 }, CHOIR = { attack: 0.15, release: 0.7, vib: 10 }, ORGAN = { attack: 0.06, release: 0.6 };
const S7 = { barLen: 14 };          // a bar of 7/8

// each chord: its bass, its middle, and what the running cellos turn on (root, fifth, the half step above the root)
const CH = {          // (Bb6: no fifth, where his tune leaps to the note a half step over it)
  Bb6: ['Bb1', 'Db3 Bb3 Db4', 'Bb2 F3 Cb3'],
  Bbm: ['Bb1', 'F3 Bb3 Db4', 'Bb2 F3 Cb3'], Gb: ['Gb1', 'Gb3 Bb3 Db4', 'Gb2 Db3 G2'], Ebm: ['Eb2', 'Gb3 Bb3 Eb4', 'Eb2 Bb2 Fb2'], F: ['F1', 'A3 C4 F4', 'F2 C3 Gb2'], F7: ['F1', 'A3 C4 Eb4', 'F2 C3 Gb2'],
  Cb: ['Cb2', 'Gb3 Cb4 Eb4', 'Cb3 Gb3 C3'], Db: ['Db2', 'F3 Ab3 Db4', 'Db3 Ab3 D3'], Ab: ['Ab1', 'Eb3 Ab3 C4', 'Ab2 Eb3 A2'], AbC: ['C2', 'Eb3 Ab3 C4', 'C3 Ab3 Db3'], DbF: ['F1', 'F3 Ab3 Db4', 'F2 Db3 Gb2'],
};
const mids = hs => hs.map(n => CH[n][1]), lows = hs => hs.map(n => CH[n][0]), turns = hs => hs.map(n => CH[n][2]);

// HIS TUNE, sixteen bars. Bars 13 and 14 are First Light the right way up, for a moment
const A = ['Bb6', 'Bbm', 'Gb', 'F', 'Bb6', 'Bbm', 'Ebm', 'F', 'Gb', 'Ab', 'Bbm', 'Ebm', 'Cb', 'Cb', 'F', 'F7'];
const TUNE = 'Bb3.4 C4.2 Db4.2 Gb4.6 | F4.10 Db4.2 Eb4.2 | Db4.4 Eb4.2 F4.2 Bb4.6 | A4.8 F4.6 | Bb3.4 C4.2 Db4.2 Gb4.6 | F4.4 Gb4.2 Ab4.2 Db5.6 | C5.2 Bb4.2 Gb4.4 Eb4.6 | F4.4 A4.4 C5.6 | '
  + 'Db5.8 Bb4.2 C5.2 Db5.2 | C5.4 Ab4.4 Eb5.6 | Db5.8 C5.2 Bb4.2 F4.2 | Gb4.4 Bb4.4 Eb5.6 | Eb5.4 Db5.2 Cb5.2 Gb4.6 | Eb5.4 Db5.2 Cb5.2 Gb5.6 | F5.8 C5.6 | A4.4 C5.4 Eb5.6^';

// SCALES: the length of him going by, sixteenth after sixteenth
const B = ['Bbm', 'Bbm', 'Cb', 'Cb', 'Bbm', 'Gb', 'Ebm', 'F'];
const WIND = { Bbm: 'Bb3 C4 Db4 C4 Db4 Eb4 F4 Eb4 F4 Gb4 F4 Eb4 Db4 C4', Cb: 'Cb4 Db4 Eb4 Db4 Eb4 Gb4 Ab4 Gb4 Eb4 Gb4 Ab4 Gb4 Eb4 Db4', Gb: 'Db4 Eb4 F4 Eb4 F4 Gb4 Bb4 Gb4 F4 Gb4 Ab4 Gb4 F4 Eb4',
  Ebm: 'Eb4 F4 Gb4 F4 Gb4 Ab4 Bb4 Ab4 Gb4 Ab4 Bb4 Ab4 Gb4 F4', F: 'F4 Gb4 A4 Gb4 A4 Bb4 C5 Bb4 A4 Bb4 C5 Db5 C5 A4' };
const coil = B.map(c => WIND[c].split(' ').map((n, i) => n + '.1' + (i === 0 || i === 4 || i === 8 ? '^' : '')).join(' ')).join(' | ');
const MOAN = 'F4.14< | Gb4.14> | Gb4.14< | Eb4.14> | F4.14< | Db4.14 | Eb4.14< | C4.14>';

// THE SEVEN BEFORE HIM: the owners of the swords. First Light in seven, in D-flat
const C = ['Db', 'AbC', 'Bbm', 'Gb', 'Ebm', 'Ab', 'DbF', 'F'];
const LIGHT = 'F5.4 Eb5.2 Db5.2 Ab4.6 | Eb5.4 Db5.2 C5.2 Ab4.6 | Db5.4 C5.2 Bb4.2 F5.4 Eb5.2 | Db5.10> r.4 | Gb5.4 F5.2 Eb5.2 Bb4.6 | C5.4 Db5.2 Eb5.2 Ab5.6 | F5.6 Eb5.2 Db5.2 Bb4.4 | C5.10> r.4';

const MIX = { horn: 0.38, tbn: 0.34, tpt: 0.28, tuba: 0.32, tbnstac: 0.42, tubastac: 0.42, vcspic: 0.4, cbspic: 0.42, vlaspic: 0.28, vlnspic: 0.26, vln: 0.32, vla: 0.24, vc: 0.4, cb: 0.4, vctrem: 0.28, clar: 0.28, bassoon: 0.34, oboe: 0.34,
  harp: 0.34, gmkoto: 0.26, glock: 0.2, gmtubes: 0.26, organ: 0.18, organped: 0.28, gmchoir: 0.34, gmoohs: 0.32, taiko: 0.38, odaiko: 0.44, shime: 0.26, snare: 0.22, bdrum: 0.4, timp: 0.4, timproll: 0.32, gong: 0.3, crash: 0.24, cym: 0.26 };

// the count of seven under him: cellos and basses in eighths, the big drums on the two, the two and the three
const seven = (hs, bar, dyn = 'f', tr = 0) => [
  ...arp(turns(hs), [0, 0, 1, 0, 2, 0, 1], 'vcspic', bar, { ...S7, every: 2, dyn, tr, acc: [1.15, 0.85, 1.1, 0.85, 1.15, 0.85, 0.95] }),
  ...arp(lows(hs), [0], 'cbspic', bar, { ...S7, every: 2, dyn, oct: 1, tr, acc: [1.1, 0.8, 1, 0.8, 1.1, 0.8, 0.9] }),
];
const beat = (bar, bars, v = 1) => [
  ...drums('9...7...8..6.5|9...7...8.5.66', 'taiko', bar, bars, { ...S7, v: 0.58 * v }),
  ...drums('9.......7.....', 'odaiko', bar, bars, { ...S7, v: 0.55 * v }),
  ...drums('6.4.6.4.6.4.4.', 'shime', bar, bars, { ...S7, v: 0.5 * v }),
];
const stabs = (hs, bar, dyn = 'f', tr = 0) => [
  ...arp(lows(hs), [0, -1, 0, -1, 0, -1, -1], 'tubastac', bar, { ...S7, every: 2, dyn, oct: 1, hold: 2, tr }),
  ...hs.flatMap((h, b) => [0, 4, 8].flatMap(s => CH[h][1].split(' ').map(n => ({ t: (bar + b) * 14 + s, inst: 'tbnstac', m: Mu.midi(n) - 12 + tr, len: 2, v: Mu.DYN[dyn] * 0.8, swell: 0, o: {} })))),
];

SONGS['boss-blacksun'] = {
  title: 'BOSS · THE BLACK SUN', name: 'Seven Swords', info: 'B-flat minor · 7/8 · 152 bpm · horns and trombones, running cellos, taiko, men and women singing, organ · First Light upside down · then: Over the Hills',
  bpm: 152, barLen: 14, loop: 1, hard: true, cut: true, p2: 'boss-blacksun-sky', mix: MIX, gain: 0.85,
  sections: [
    // the swords come into the ring one at a time, and there are seven; then he says his name
    { name: 'THE RING', bars: 4, build: () => [
      hit('gong', 0, 0, 0, 'f', S7), ...seq('p Bb1.56<', 'organped', 0, { ...S7, ...ORGAN }), ...seq('p Bb1+Bb2.56<', 'cb', 0, { ...S7, oct: 1, attack: 0.5 }),
      ...['glock', 'harp', 'gmkoto'].flatMap((k, i) => seq('mf F4.4^ Gb4.4^ Bb4.4^ C5.4^ Db5.4^ F5.4^ f Gb5.4^', k, 0, { ...S7, oct: i ? 0 : 1, release: 1.5 })),
      ...seq('f Bb2.4 C3.2 Db3.2 Gb3.6 | F3.14>', 'tbn', 2, { ...S7, ...BRASS }), ...seq('f Bb2.4 C3.2 Db3.2 Gb3.6 | F3.14>', 'bassoon', 2, S7), ...seq('mf Bb2.4 C3.2 Db3.2 Gb3.6 | F3.14>', 'tuba', 2, { ...S7, ...BRASS }),
      hit('timproll', 0, 2, 0, 'mp', S7), hit('cym', 1, 3, 0, 'mf', S7), ...drums('..............|5.5.6.6.7.7.89', 'taiko', 2, 2, { ...S7, v: 0.6 }),
    ] },
    { name: 'SEVEN SWORDS', bars: 16, build: () => [
      ...seven(A, 0), ...beat(0, 16), ...seq('f ' + TUNE, 'horn', 0, { ...S7, ...BRASS }), ...seq('f ' + TUNE, 'tbn', 0, { ...S7, ...BRASS, oct: -1 }),
      ...pads(mids(A).slice(8), 'gmoohs', 8, { ...S7, dyn: 'mp', swell: 1, ...CHOIR, oct: 1 }), ...pads(lows(A), 'tuba', 0, { ...S7, dyn: 'mp', swell: 0, attack: 0.06, oct: 1 }),
      ...seq('mf ' + TUNE.split(' | ').slice(8).join(' | '), 'vln', 8, { ...S7, attack: 0.05, release: 0.3, vib: 10, oct: 1 }),
      hit('crash', 0, 0, 0, 'f', S7), hit('cym', 0, 8, 0, 'mf', S7), hit('timproll', 0, 14, 0, 'mf', S7),
    ] },
    { name: 'SCALES', bars: 8, build: () => [
      ...seq('mf ' + coil, 'vlaspic', 0, S7), ...seq('mf ' + coil, 'clar', 0, { ...S7, attack: 0.02, release: 0.06 }), ...seq('f ' + coil, 'vcspic', 0, { ...S7, oct: -1 }),
      ...stabs(B, 0), ...seq('mf ' + MOAN, 'gmoohs', 0, { ...S7, ...CHOIR }), ...seq('mf ' + MOAN, 'gmchoir', 0, { ...S7, ...CHOIR, oct: -1 }),
      ...drums('9...7...8.....', 'odaiko', 0, 8, { ...S7, v: 0.5 }), ...drums('5.3.5.3.5.3.3.', 'shime', 0, 8, { ...S7, v: 0.45 }), hit('timproll', 0, 6, 0, 'mp', S7),
    ] },
    // whose swords they were
    { name: 'THE SEVEN BEFORE', bars: 8, build: () => [
      ...seq('f ' + LIGHT, 'vc', 0, { ...S7, attack: 0.08, release: 0.6, vib: 14, oct: -1 }), ...seq('mf ' + LIGHT, 'oboe', 0, { ...S7, attack: 0.05, release: 0.5, vib: 10 }),
      ...arp(mids(C), [0, 1, 2, 3, 4, 3, 2], 'harp', 0, { ...S7, every: 2, dyn: 'mf', hold: 4 }), ...pads(mids(C), 'vla', 0, { ...S7, dyn: 'p', swell: 1, attack: 0.3, release: 0.8 }), ...pads(mids(C), 'gmoohs', 0, { ...S7, dyn: 'p', swell: 1, ...CHOIR, attack: 0.3 }),
      ...pads(lows(C), 'cb', 0, { ...S7, dyn: 'mp', swell: 0, attack: 0.15, oct: 1 }), ...drums('7...5.........', 'bdrum', 0, 8, { ...S7, v: 0.6 }),
      ...seq('mp Ab4.28 F4.28 Bb4.28 F4.28', 'gmtubes', 0, { ...S7, release: 2 }), ...drums('..............|3.3.4.4.5.6.78', 'taiko', 6, 2, { ...S7, v: 0.6 }), hit('timproll', 1, 7, 0, 'mf', S7),
    ] },
    { name: 'ALL OF HIM', bars: 16, build: () => [
      ...seven(A, 0), ...beat(0, 16, 1.1), ...drums('........8...4.', 'snare', 0, 16, { ...S7, v: 0.5 }),
      ...seq('ff ' + TUNE, 'tpt', 0, { ...S7, ...BRASS }), ...seq('f ' + TUNE, 'horn', 0, { ...S7, ...BRASS }), ...seq('f ' + TUNE, 'tbn', 0, { ...S7, ...BRASS, oct: -1 }), ...seq('f ' + TUNE, 'gmchoir', 0, { ...S7, ...CHOIR }), ...seq('mf ' + TUNE, 'vln', 0, { ...S7, attack: 0.04, release: 0.3, oct: 1 }),
      ...arp(mids(A), [0, 1, 2, 1, 2, 3, 2, 1, 2, 3, 4, 3, 2, 1], 'vlaspic', 0, { ...S7, every: 1, dyn: 'mf' }), ...pads(mids(A), 'organ', 0, { ...S7, dyn: 'mp', swell: 0, ...ORGAN }), ...pads(lows(A), 'organped', 0, { ...S7, dyn: 'mp', swell: 0, ...ORGAN }),
      ...pads(lows(A), 'tuba', 0, { ...S7, dyn: 'mf', swell: 0, attack: 0.05, oct: 1 }), hit('crash', 1, 0, 0, 'f', S7), hit('crash', 0, 8, 0, 'f', S7), hit('crash', 0, 12, 0, 'mf', S7), hit('timproll', 1, 15, 0, 'f', S7), hit('timp', 0, 0, 0, 'f', S7), hit('timp', 0, 8, 0, 'f', S7),
    ] },
  ],
};

// ---------------------------------------------------------------- in the air: a fourth higher, and the drums are his body beating
const UP = 5;
const D = ['Bbm', 'Bbm', 'Gb', 'Gb', 'Ebm', 'Ebm', 'F', 'F'];
// down the scale from a height, two bars at a time, and something lands
const fall = (bar, hi) => { const sc = [0, 2, 3, 5, 7, 8, 11], out = []; for (let i = 0; i < 26; i++) { const k = 27 - i; out.push({ t: bar * 14 + i, inst: i < 12 ? 'vlnspic' : i < 20 ? 'vlaspic' : 'vcspic', m: hi - 48 + 12 * Math.floor(k / 7) + sc[k % 7], len: 1.4, v: 0.55 + 0.4 * i / 26, swell: 0, o: {} }); } return out; };
const run7 = hs => seven(hs, 0, 'f', UP);
const ROOT = Mu.midi('Bb5') + UP;
SONGS['boss-blacksun-sky'] = {
  title: 'BOSS · THE BLACK SUN · IN THE AIR', name: 'Over the Hills', info: 'E-flat minor · 7/8 · 160 bpm · violins and horns high up, women singing, harp, his body beating on the drums · then: Not a Sound, and The Hundred-Year Flame',
  bpm: 160, barLen: 14, loop: 1, hard: true, p2: 'boss-blacksun-2', mix: { ...MIX, vln: 0.4, gmoohs: 0.36, harp: 0.3 }, gain: 0.88,
  rise: { bars: 2, build: () => rise('Eb2', 2, S7) },
  sections: [
    { name: 'OFF THE GROUND', bars: 1, build: () => [...impact('Eb2', 0, S7), ...seq('ff Eb4+Gb4+Bb4.14>', 'gmchoir', 0, { ...S7, ...CHOIR })] },
    { name: 'OVER THE HILLS', bars: 16, build: () => [
      ...seq('f ' + TUNE, 'vln', 0, { ...S7, attack: 0.05, release: 0.35, vib: 12, tr: UP }), ...seq('f ' + TUNE, 'horn', 0, { ...S7, ...BRASS, tr: UP - 12 }), ...seq('mf ' + TUNE, 'gmchoir', 0, { ...S7, ...CHOIR, tr: UP - 12 }), ...seq('mf ' + TUNE.split(' | ').slice(8).join(' | '), 'tpt', 8, { ...S7, ...BRASS, tr: UP - 12 }),
      ...arp(mids(A), [0, 1, 2, 3, 4, 5, 4, 3, 4, 5, 4, 3, 2, 1], 'harp', 0, { ...S7, every: 1, dyn: 'mf', hold: 2, tr: UP }), ...arp(mids(A), [0, 1, 2, 1, 2, 3, 2], 'vlaspic', 0, { ...S7, every: 2, dyn: 'mf', tr: UP }),
      ...pads(mids(A), 'gmoohs', 0, { ...S7, dyn: 'mp', swell: 1, ...CHOIR, tr: UP }), ...pads(lows(A), 'cb', 0, { ...S7, dyn: 'mf', swell: 0, attack: 0.08, oct: 1, tr: UP - 12 }), ...pads(lows(A), 'organped', 0, { ...S7, dyn: 'mp', swell: 0, ...ORGAN, tr: UP }),
      ...drums('9.............|8.......6.....', 'odaiko', 0, 16, { ...S7, v: 0.62 }), ...drums('....6...7..5.4', 'taiko', 0, 16, { ...S7, v: 0.45 }), ...drums('5.3.5.3.5.3.3.', 'shime', 0, 16, { ...S7, v: 0.4 }), hit('crash', 0, 0, 0, 'f', S7), hit('crash', 0, 8, 0, 'mf', S7), hit('cym', 1, 7, 0, 'mf', S7),
    ] },
    // each of these is something coming down
    { name: 'LOOK UP', bars: 8, build: () => [
      ...[0, 2, 4, 6].flatMap((b, i) => { const L = fall(b, ROOT - [0, 4, 7, 5][i]); return [...L, ...L.map(e => ({ ...e, inst: 'harp', len: 3 })), hit('timproll', 1, b, 0, 'f', S7)]; }), ...run7(D), ...stabs(D, 0, 'ff', UP), ...beat(0, 8, 1.15), ...[2, 4, 6].flatMap(b => [hit('bdrum', 0, b, 0, 'ff', S7), hit('odaiko', 1, b, 0, 'ff', S7), hit('timp', 2, b, 0, 'ff', S7)]),
      ...seq('ff Bb4.14 | r.14 | Bb4.14 | r.14 | Gb4.14 | r.14 | A4.14< | C5.14<', 'horn', 0, { ...S7, ...BRASS, tr: UP - 12 }), ...seq('ff F4.28> Gb4.28> Gb4.28> C4.28<', 'gmchoir', 0, { ...S7, ...CHOIR, tr: UP }),
      hit('crash', 0, 2, 0, 'f', S7), hit('crash', 0, 4, 0, 'f', S7), hit('crash', 1, 6, 0, 'f', S7),
    ] },
    // and the party under him, looking up
    { name: 'STILL STANDING', bars: 8, build: () => [
      ...seven(C, 0, 'mf', UP - 12 + 12), ...beat(0, 8, 0.8), ...seq('f ' + LIGHT, 'horn', 0, { ...S7, ...BRASS, tr: UP - 12 }), ...seq('mf ' + LIGHT, 'flute', 0, { ...S7, breath: 0.1, vib: 12, tr: UP }), ...seq('mf ' + LIGHT, 'vln', 0, { ...S7, attack: 0.06, release: 0.4, tr: UP - 12 }),
      ...pads(mids(C), 'vla', 0, { ...S7, dyn: 'mp', swell: 1, attack: 0.1, tr: UP }), ...pads(lows(C), 'tuba', 0, { ...S7, dyn: 'mp', swell: 0, attack: 0.06, oct: 1, tr: UP - 12 }), hit('timproll', 1, 7, 0, 'f', S7),
    ] },
  ],
};
SONGS['boss-blacksun-sky'].mix.flute = 0.34;

// ---------------------------------------------------------------- lying there. Bars of one beat, so he can get up on any of them
const ONE = { barLen: 4 };
SONGS['boss-blacksun-dead'] = {
  title: 'BOSS · THE BLACK SUN · LYING THERE', name: 'Not a Sound', info: 'B minor · 56 bpm · a slow heart, a low breath, three notes on a harp where his tune has four · then: The Hundred-Year Flame',
  bpm: 56, barLen: 4, loop: 0, hard: true, cut: true, out: 0.6, p2: 'boss-blacksun-2', mix: { cb: 0.34, bdrum: 0.5, harp: 0.34, gmoohs: 0.26, vctrem: 0.18, organped: 0.24, gmtubes: 0.2 }, gain: 1.7,
  sections: [
    { name: 'NOT A SOUND', bars: 32, build: () => [
      ...drums('7..4|....|....|....', 'bdrum', 0, 32, { ...ONE, v: 0.7 }),
      ...[0, 32, 64, 96].flatMap(t => seq('pp B1+F#2.14< B1+F#2.16>', 'cb', 0, { ...ONE, oct: 1, attack: 1, release: 1.2 }).map(e => ({ ...e, t: e.t + t }))), ...seq('pp B1.128', 'organped', 0, { ...ONE, attack: 2, release: 2 }),
      // (his three steps up, and no fourth)
      ...seq('r.20 mp B3.4 C#4.2 D4.6 r.32 B3.4 C#4.2 D4.6 r.24 D4.4 E4.2 F#4.18', 'harp', 0, { ...ONE, release: 2.5 }),
      ...seq('r.64 ppp B3+D4.30< r.2 C4+E4.30>', 'gmoohs', 0, { ...ONE, attack: 1.5, release: 2 }), ...seq('r.104 pp F#3+G3.24<', 'vctrem', 0, { ...ONE, attack: 1 }), ...seq('r.56 pp B3.8', 'gmtubes', 0, { ...ONE, release: 3 }),
    ] },
  ],
};

// ---------------------------------------------------------------- the last stage: straight fours, and nothing held back
const CH2 = {
  B6: ['B1', 'D3 B3 D4', 'B2 F#3 B3'], C: ['C2', 'G3 C4 E4', 'C3 G3 C4'],
  Bm: ['B1', 'F#3 B3 D4', 'B2 F#3 B3'], G: ['G1', 'G3 B3 D4', 'G2 D3 G3'], Em: ['E2', 'G3 B3 E4', 'E2 B2 E3'], 'F#': ['F#1', 'A#3 C#4 F#4', 'F#2 C#3 F#3'], A: ['A1', 'E3 A3 C#4', 'A2 E3 A3'], D: ['D2', 'F#3 A3 D4', 'D3 A3 D4'],
  'A/C#': ['C#2', 'E3 A3 C#4', 'C#3 A3 C#4'], 'D/F#': ['F#1', 'F#3 A3 D4', 'F#2 D3 F#3'],
};
const c2 = (hs, i) => hs.map(n => CH2[n][i]);
const run = (hs, bar, dyn = 'f') => [...arp(c2(hs, 2), [0, 0, 2, 0, 0, 1, 2, 1], 'vcspic', bar, { every: 1, dyn }), ...arp(c2(hs, 0), [0], 'cbspic', bar, { every: 2, dyn, oct: 1 })];
const war = (bar, bars, v = 1) => [
  ...drums('9.6.7.6.9.6.7.66|9.6.7.6.9.6.7666', 'odaiko', bar, bars, { v: 0.48 * v }), ...drums('9..6..7...9..6..', 'taiko', bar, bars, { v: 0.55 * v }), ...drums('....8.......8..4', 'snare', bar, bars, { v: 0.5 * v }),
];
const E1 = ['B6', 'Bm', 'G', 'F#', 'B6', 'A', 'G', 'F#'];
const FLAME = 'B3.4 C#4.2 D4.2 G4.8 | F#4.10 D4.2 E4.2 F#4.2 | D4.4 E4.2 F#4.2 B4.8 | A#4.8 F#4.4 C#5.4 | B4.4 C#5.2 D5.2 G5.8 | E5.4 C#5.2 A4.2 E5.4 G5.4 | F#5.4 E5.2 D5.2 B4.8 | C#5.4 E5.4 F#5.8^';
// his, then ours; then half a bar each; then both at once, and neither gives way
const E2 = ['B6', 'Bm', 'G', 'D', 'B6', 'C', 'G', 'F#'];
const HIS = 'B2.4 C#3.2 D3.2 G3.8> | r.16 | D3.4 E3.2 F#3.2 B3.8> | r.16 | B2.2^ C#3.1 D3.1 G3.4> r.8 | E3.2^ F#3.1 G3.1 C4.4> r.8 | B2.4^ C#3.2 D3.2 G3.8 | A#2.4^ C#3.4 F#3.8<';
const OURS = 'r.16 | D5.4 C#5.2 B4.2 F#4.8> | r.16 | F#5.4 E5.2 D5.2 A4.8> | r.8 D5.2^ C#5.1 B4.1 F#4.4> | r.8 G5.2^ F#5.1 E5.1 B4.4> | D5.4^ C#5.2 B4.2 F#4.8 | F#5.4^ E5.4 C#5.8<';
// First Light as the title plays it, a half step down, in D major
const E3 = ['D', 'A/C#', 'Bm', 'G', 'Em', 'A', 'D/F#', 'F#'];
const HOME = 'F#5.4 E5.2 D5.2 A4.8 | E5.4 D5.2 C#5.2 A4.8 | D5.4 C#5.2 B4.2 F#5.6 E5.2 | D5.12> r.4 | G5.4 F#5.2 E5.2 B4.8 | C#5.4 D5.2 E5.2 A5.8 | F#5.6 E5.2 D5.4 B4.4 | C#5.12> r.4';

SONGS['boss-blacksun-2'] = {
  title: 'BOSS · THE BLACK SUN · THE LAST STAGE', name: 'The Hundred-Year Flame', info: 'B minor and D major · 4/4 · 160 bpm · full choir, organ, all the brass, running strings, giant drums · his tune and First Light against each other',
  bpm: 160, loop: 1, hard: true, mix: { ...MIX, gmchoir: 0.36, tpt: 0.32, flute: 0.3 }, gain: 0.85,
  rise: { bars: 2, build: () => rise('B1', 2) },
  sections: [
    { name: 'HE WAS AWAKE', bars: 1, build: () => [...impact('B1', 0), ...seq('ff B3+D4+F#4.16>', 'gmchoir', 0, CHOIR), ...seq('ff B1.16>', 'organped', 0, ORGAN)] },
    { name: 'HUNDRED-YEAR FLAME', bars: 8, build: () => [
      ...run(E1, 0), ...war(0, 8), ...seq('ff ' + FLAME, 'tpt', 0, BRASS), ...seq('ff ' + FLAME, 'horn', 0, BRASS), ...seq('ff ' + FLAME, 'tbn', 0, { ...BRASS, oct: -1 }), ...seq('f ' + FLAME, 'gmchoir', 0, CHOIR),
      ...pads(c2(E1, 1), 'organ', 0, { dyn: 'mf', swell: 0, ...ORGAN }), ...pads(c2(E1, 0), 'organped', 0, { dyn: 'mp', swell: 0, ...ORGAN }), ...pads(c2(E1, 0), 'tuba', 0, { dyn: 'f', swell: 0, attack: 0.05, oct: 1 }),
      ...arp(c2(E1, 1), [0, 1, 2, 3, 2, 1, 2, 3], 'vlaspic', 0, { every: 1, dyn: 'mf', oct: 1 }), hit('crash', 1, 0, 0, 'f'), hit('crash', 0, 4, 0, 'f'), hit('timp', 0, 0, 0, 'ff'), hit('timp', 0, 4, 0, 'f'), hit('timproll', 0, 7, 0, 'f'),
    ] },
    { name: 'TWO FIRES', bars: 8, build: () => [
      ...run(E2, 0, 'mf'), ...war(0, 6, 0.85), ...drums('9...9...9...9...|9.9.9.9.99999999', 'odaiko', 6, 2, { v: 0.55 }), ...drums('9...9...9...9...|9.9.9.9.99999999', 'snare', 6, 2, { v: 0.4 }),
      ...seq('ff ' + HIS, 'tbn', 0, BRASS), ...seq('ff ' + HIS, 'tuba', 0, BRASS), ...seq('ff ' + HIS, 'gmchoir', 0, { ...CHOIR, oct: 1, attack: 0.06 }), ...seq('f ' + HIS, 'organped', 0, ORGAN), ...seq('f ' + HIS, 'bassoon', 0, {}),
      ...seq('ff ' + OURS, 'tpt', 0, BRASS), ...seq('ff ' + OURS, 'vln', 0, { attack: 0.03, release: 0.25, vib: 12 }), ...seq('f ' + OURS, 'horn', 0, { ...BRASS, oct: -1 }), ...seq('f ' + OURS, 'glock', 0, { oct: 1 }),
      ...pads(c2(E2, 1), 'vla', 0, { dyn: 'mf', swell: 0, attack: 0.05 }), ...[0, 1, 2, 3, 6].map(b => hit('crash', b === 6 ? 1 : 0, b, 0, b === 6 ? 'ff' : 'mf')), hit('timproll', 1, 6, 0, 'f'),
    ] },
    // and for a moment there is no light at all
    { name: 'ECLIPSE', bars: 4, build: () => [
      ...seq('f B1.64', 'organped', 0, { ...ORGAN, attack: 0.3 }), ...seq('p B1+B2.64<', 'cb', 0, { oct: 1, attack: 0.4 }), ...seq('mp B3+D4+F#4.16< B3+E4+G4.16< C4+E4+G4.16< mf A#3+C#4+F#4.16<', 'gmoohs', 0, { ...CHOIR, attack: 0.4 }),
      ...seq('mf F#5.4 E5.2 D5.2 A4.8> | r.16 | mp F#5.4 E5.2 D5.2 A4.8> | r.16', 'flute', 0, { breath: 0.12, vib: 14, attack: 0.05, release: 0.6 }), ...drums('8..5............|8..5............|8..5....8..5....|................', 'bdrum', 0, 4, { v: 0.75 }),
      hit('gong', 1, 0, 0, 'mf'), ...seq('r.48 mp A#3+B3.16<', 'vctrem', 0, { attack: 0.5 }), hit('timproll', 1, 3, 0, 'mf'), hit('cym', 1, 3, 0, 'mf'), ...drums('3.3.4.4.5.5.6789', 'snare', 3, 1, { v: 0.6 }), ...drums('5...6...7.7.8.89', 'taiko', 3, 1, { v: 0.6 }),
    ] },
    { name: 'FIRST LIGHT', bars: 8, build: () => [
      ...run(E3, 0), ...war(0, 8), ...seq('ff ' + HOME, 'tpt', 0, BRASS), ...seq('ff ' + HOME, 'gmchoir', 0, { ...CHOIR, oct: -1 }), ...seq('ff ' + HOME, 'vln', 0, { attack: 0.06, release: 0.5, vib: 14 }), ...seq('f ' + HOME, 'horn', 0, { ...BRASS, oct: -1 }), ...seq('mf ' + HOME, 'glock', 0, { oct: 1 }),
      ...pads(c2(E3, 1), 'gmoohs', 0, { dyn: 'mf', swell: 0, ...CHOIR, oct: 1 }), ...pads(c2(E3, 1), 'organ', 0, { dyn: 'mf', swell: 0, ...ORGAN }), ...pads(c2(E3, 0), 'tuba', 0, { dyn: 'f', swell: 0, attack: 0.05, oct: 1 }),
      // (he isn't finished: his four notes in the gaps)
      ...seq('r.48 | ff G2.4 A2.2 B2.2 E3.8> | r.48 | F#2.4 G2.2 A#2.2 C#3.8<'.replace('r.48 |', 'r.16 | r.16 | r.16 |').replace('r.48 |', 'r.16 | r.16 | r.16 |'), 'tbn', 0, BRASS),
      hit('crash', 1, 0, 0, 'ff'), hit('crash', 0, 4, 0, 'f'), hit('gong', 1, 0, 0, 'mf'), hit('timproll', 1, 7, 0, 'f'), hit('timp', 0, 0, 0, 'ff'),
    ] },
  ],
};
})();
