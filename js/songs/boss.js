'use strict';
// BOSS · "The Wound Opens" and its second phase, "Cinderfall" (v0.23.0, docs/plan/09-music.md). Written the way the
// series writes its big fights: FFX's temple bosses (organ, choir, low brass), FFXVI's large choir, and FFXIV's
// music that changes with the fight. Phase 1, D minor: the boss's own motif (up the scale to the minor third and
// down to the raised seventh, a step that never rests) over taiko and driving low strings, then the choir sings
// the ember motif slowly against it. When the fight turns (js/music.js), Gravecaller's rise plays and phase 2 lands
// on its downbeat a half step higher, in E-flat minor and faster: the boss's motif on trumpets, then brass and
// choir shout the ember motif, and on its last bar the key turns major (the party's answer) before going round again.
(() => {
const { seq, arp, pads, drums, hit, rise, impact } = Mu;

const BRASS = { attack: 0.04, release: 0.35, vib: 6 };
const CHOIR = { attack: 0.35, release: 1, vib: 10 };
const ORGAN = { attack: 0.08, release: 0.8 };

// ---------------------------------------------------------------- phase 1, D minor
const CH1 = {
  'Dm': ['D2', 'D3 F3 A3', 'D2 Eb2 A2'], 'Bb': ['Bb1', 'D3 F3 Bb3', 'Bb1 Cb2 F2'], 'Gm': ['G1', 'D3 G3 Bb3', 'G1 Ab1 D2'],
  'A': ['A1', 'C#3 E3 A3', 'A1 Bb1 E2'], 'Eb': ['Eb2', 'Eb3 G3 Bb3', 'Eb2 Fb2 Bb2'],
};
const c1 = (hs, i) => hs.map(n => CH1[n][i]);
// low strings in eighths: the root, the half step above it and back (D D E-flat D), and the fifth; the unrest under it all
const unrest1 = (hs, bar, dyn = 'mf') => [
  ...arp(c1(hs, 2), [0, 0, 1, 0, 2, 0, 1, 0], 'vcspic', bar, { every: 2, dyn, oct: 1 }),
  ...arp(c1(hs, 0), [0, 0, 0, 0, 0, 0, 0, 0], 'cbspic', bar, { every: 2, dyn, oct: 1 }),
];
const taiko = (bar, bars, v = 1) => [
  ...drums('9.....6.7...5.6.|9.....6.7..5.66.', 'taiko', bar, bars, { v: 0.6 * v }),
  ...drums('8.......6.......', 'odaiko', bar, bars, { v: 0.55 * v }),
];
const P1 = ['Dm', 'Bb', 'Gm', 'A', 'Dm', 'Bb', 'Gm', 'A'];
const MOTIF1 = 'D4.2 E4.2 F4.4 C#4.8 | D4.2 E4.2 F4.4 Bb4.8 | A4.4 G4.4 F4.4 D4.4 | E4.12 C#4.4 | '
  + 'D4.2 E4.2 F4.4 C#4.8 | D4.2 E4.2 F4.4 Bb4.8 | A4.4 G4.4 F4.4 D4.4 | E4.8 G4.4 C#5.4';
const P1B = ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Dm', 'Eb', 'A'];
// the ember motif in D minor (F E D, down to A), sung slowly: the party's theme heard inside the boss's
const EMBER1 = 'F4.8 E4.8 | D4.8 A3.8 | Bb3.8 D4.8 | C#4.12 E4.4 | F4.8 E4.8 | D4.8 A4.8 | Bb4.8 G4.8 | A4.12 C#5.2 E5.2';

SONGS.boss = {
  title: 'BOSS', name: 'The Wound Opens', info: 'D minor · 4/4 · 138 bpm · organ, choir, horns, trombones, tuba, low strings, taiko, timpani, gong · phase 2: Cinderfall',
  bpm: 138, barLen: 16, loop: 1, hard: true, cut: true, p2: 'boss-2',
  mix: { organ: 0.2, organped: 0.3, gmchoir: 0.34, gmoohs: 0.3, horn: 0.38, tbn: 0.34, tuba: 0.32, vcspic: 0.36, cbspic: 0.38, vln: 0.32, vla: 0.24,
    taiko: 0.36, odaiko: 0.4, timp: 0.4, timproll: 0.34, gong: 0.3, cym: 0.26, tpt: 0.28 },
  sections: [
    { name: 'OMEN', bars: 2, build: () => [
      hit('gong', 0, 0, 0, 'f'), hit('timproll', 0, 0, 0, 'mf'), hit('cym', 1, 1, 0, 'mf'),
      ...seq('mf D2.32<', 'organped', 0, ORGAN),
      ...seq('p D4+F4+A4.16< mf C#4+E4+A4.16<', 'gmchoir', 0, CHOIR),
      ...seq('r.24 mf A1.2 A1.2 A1.2 A1.2', 'cbspic', 0, {}),
      ...seq('r.24 mf A2.2 A2.2 C#3.2 E3.2', 'vcspic', 0, {}),
    ] },
    { name: 'THE WOUND', bars: 8, build: () => [
      ...unrest1(P1, 0), ...taiko(0, 8),
      ...seq('f ' + MOTIF1, 'horn', 0, BRASS),
      ...seq('mf ' + MOTIF1, 'tbn', 0, { ...BRASS, oct: -1 }),
      ...pads(c1(P1, 1), 'organ', 0, { dyn: 'mp', swell: 0, ...ORGAN }),
      ...pads(c1(P1, 0), 'organped', 0, { dyn: 'mp', swell: 0, ...ORGAN }),
      ...pads(c1(P1, 1), 'gmoohs', 0, { dyn: 'p', swell: 1, ...CHOIR, oct: 1 }),
      hit('timp', 0, 0, 0, 'f'), hit('timp', 0, 4, 0, 'f'), hit('cym', 0, 4, 0, 'mp'),
    ] },
    { name: 'THE CHOIR', bars: 8, build: () => [
      ...unrest1(P1B, 0, 'mp'), ...taiko(0, 8, 0.85),
      ...seq('f ' + EMBER1, 'gmchoir', 0, CHOIR),
      ...seq('mp ' + EMBER1, 'vln', 0, { attack: 0.2, release: 0.8, vib: 12, oct: 1 }),
      // the boss's motif answers under the choir on the trombones and tuba
      ...seq('mf D3.2 E3.2 F3.4 C#3.8 | r.16 | D3.2 E3.2 F3.4 Bb3.8 | r.16 | D3.2 E3.2 F3.4 C#3.8 | r.16 | Eb3.2 F3.2 G3.4 Bb3.8 | A2.16', 'tbn', 0, BRASS),
      ...pads(c1(P1B, 0), 'tuba', 0, { dyn: 'mp', swell: 0, attack: 0.1, oct: 1 }),
      ...pads(c1(P1B, 1), 'organ', 0, { dyn: 'p', swell: 0, ...ORGAN }),
      hit('gong', 1, 0, 0, 'mf'), hit('timproll', 0, 6, 0, 'mf'), hit('timp', 3, 7, 12, 'f'),
    ] },
  ],
};

// ---------------------------------------------------------------- phase 2, E-flat minor
const CH2 = {
  'Ebm': ['Eb2', 'Eb3 Gb3 Bb3', 'Eb2 Bb2 Eb3'], 'Cb': ['Cb2', 'Eb3 Gb3 Cb4', 'Cb2 Gb2 Cb3'], 'Abm': ['Ab1', 'Eb3 Ab3 Cb4', 'Ab1 Eb2 Ab2'],
  'Bb': ['Bb1', 'D3 F3 Bb3', 'Bb1 F2 Bb2'], 'Db': ['Db2', 'Db3 F3 Ab3', 'Db2 Ab2 Db3'], 'Eb': ['Eb2', 'Eb3 G3 Bb3', 'Eb2 Bb2 Eb3'],
};
const c2 = (hs, i) => hs.map(n => CH2[n][i]);
const unrest2 = (hs, bar, dyn = 'f') => [
  ...arp(c2(hs, 2), [0, 0, 2, 0, 0, 1, 2, 1], 'vcspic', bar, { every: 1, dyn, hold: 1 }),
  ...arp(c2(hs, 0), [0], 'cbspic', bar, { every: 2, dyn, oct: 1 }),
];
const war = (bar, bars, v = 1) => [
  ...drums('9.6.7.6.9.6.7.66|9.6.7.6.9.6.7666', 'odaiko', bar, bars, { v: 0.5 * v }),
  ...drums('....8.......8...', 'snare', bar, bars, { v: 0.5 * v }),
  ...drums('9..6..7...9..6..', 'taiko', bar, bars, { v: 0.55 * v }),
];
const P2 = ['Ebm', 'Cb', 'Abm', 'Bb', 'Ebm', 'Cb', 'Abm', 'Bb'];
const MOTIF2 = 'Eb4.2 F4.2 Gb4.4 D4.8 | Eb4.2 F4.2 Gb4.4 Cb5.8 | Bb4.4 Ab4.4 Gb4.4 Eb4.4 | F4.12 D4.4 | '
  + 'Eb4.2 F4.2 Gb4.4 D4.8 | Eb4.2 F4.2 Gb4.4 Cb5.8 | Bb4.4 Ab4.4 Gb4.4 Eb4.4 | F4.8 Ab4.4 D5.4';
const P2B = ['Ebm', 'Ebm', 'Cb', 'Db', 'Ebm', 'Cb', 'Db', 'Eb'];
// the ember motif in E-flat minor (G-flat F E-flat, down to B-flat), climbing, and the last bar in E-flat major
const EMBER2 = 'Gb4.6 F4.2 Eb4.4 Bb3.4 | Eb4.2 F4.2 Gb4.2 Ab4.2 Bb4.8 | Cb5.6 Bb4.2 Ab4.4 Gb4.4 | F4.6 Gb4.2 Ab4.8 | '
  + 'Gb4.6 F4.2 Eb4.4 Bb3.4 | Eb4.2 Gb4.2 Bb4.2 Cb5.2 Eb5.8 | Db5.4 F5.4 Ab5.8 | G5.16>';

SONGS['boss-2'] = {
  title: 'BOSS · PHASE 2', name: 'Cinderfall', info: 'E-flat minor · 4/4 · 152 bpm · full choir, trumpets, horns, trombones, organ, running strings, odaiko, taiko, snare',
  bpm: 152, barLen: 16, loop: 1, hard: true,
  mix: { organ: 0.2, organped: 0.3, gmchoir: 0.36, gmoohs: 0.28, horn: 0.38, tpt: 0.32, tbn: 0.34, tuba: 0.32, vcspic: 0.36, cbspic: 0.38, vln: 0.32, vla: 0.24,
    odaiko: 0.4, taiko: 0.36, snare: 0.22, timp: 0.4, timproll: 0.34, gong: 0.32, crash: 0.26, cym: 0.3, bdrum: 0.3, vctrem: 0.3, vlaspic: 0.3 },
  // Gravecaller's rise on the new root, two bars, ending on phase 2's first downbeat
  rise: { bars: 2, build: () => rise('Eb2', 2) },
  sections: [
    { name: 'IMPACT', bars: 1, build: () => [
      ...impact('Eb2', 0),
      ...seq('ff Eb4+Gb4+Bb4.16>', 'gmchoir', 0, CHOIR),
      ...seq('ff Eb2.16>', 'organped', 0, ORGAN),
    ] },
    { name: 'CINDERFALL', bars: 8, build: () => [
      ...unrest2(P2, 0), ...war(0, 8),
      ...seq('ff ' + MOTIF2, 'tpt', 0, BRASS),
      ...seq('f ' + MOTIF2, 'horn', 0, { ...BRASS, oct: -1 }),
      ...pads(c2(P2, 1), 'gmchoir', 0, { dyn: 'mf', swell: 1, ...CHOIR, oct: 1 }),
      ...pads(c2(P2, 1), 'organ', 0, { dyn: 'mp', swell: 0, ...ORGAN }),
      ...pads(c2(P2, 0), 'tuba', 0, { dyn: 'f', swell: 0, attack: 0.05, oct: 1 }),
      hit('crash', 1, 0, 0, 'f'), hit('crash', 0, 4, 0, 'mf'), hit('timp', 0, 0, 0, 'ff'), hit('timp', 0, 4, 0, 'f'),
    ] },
    { name: 'THE EMBER ANSWERS', bars: 8, build: () => [
      ...unrest2(P2B, 0, 'mf'), ...war(0, 7, 0.9),
      ...seq('ff ' + EMBER2, 'tpt', 0, BRASS),
      ...seq('f ' + EMBER2, 'gmchoir', 0, CHOIR),
      ...seq('f ' + EMBER2, 'vln', 0, { attack: 0.1, release: 0.6, vib: 14, oct: 1 }).filter(e => e.m <= 86),
      ...pads(c2(P2B, 1), 'horn', 0, { dyn: 'f', swell: 0, attack: 0.1 }),
      ...pads(c2(P2B, 0), 'tbn', 0, { dyn: 'f', swell: 0, attack: 0.08, oct: 1 }),
      ...pads(c2(P2B, 1), 'organ', 0, { dyn: 'mf', swell: 0, ...ORGAN }),
      // the turn to major: a timpani roll into it, the gong and the whole choir on the chord
      hit('timproll', 1, 6, 0, 'f'), hit('gong', 0, 7, 0, 'f'), hit('cym', 1, 7, 0, 'f'), hit('bdrum', 0, 7, 0, 'ff'),
      ...seq('f Eb4+G4+Bb4.16>', 'gmoohs', 7, CHOIR),
    ] },
  ],
};
})();
