'use strict';
// BOSS · THE SAINT (plan 49, step 5; 2026-12-13). She puts people to sleep, so her music is a lullaby: the tune she hums in the
// scene before the fight (loHum, js/scene-lightsout.js), rocking in six over a piano. Key A minor, which is where his D minor
// (js/songs/boss-shroud.js) goes to rest. The ember motif (First Light: F E D, down to A) comes as C B A, down to E, in the second half
// of her tune, and at its own pitch in the full moon.
// Phase 1, "Lights Out": 6/8 (twelve sixteenths a bar), 138. THE TUNE: piano and harp rock, a violin sings it, the sleepers breathe
// under it ("ooh"). EYES SHUT: the low strings start to run and drums come in under the rocking, which never stops. Then it thins out.
// Phase 2, "Eyes Open": the same tune, 6/8, 168, from the moment her eyes open (js/music.js holds it back until then). The whole
// choir, horns and organ on it. FULL MOON: First Light in F, with tower bells. IT ALL GOES DARK: the tune on a music box alone, over one drum.
(() => {
const { seq, arp, pads, drums, hit, impact } = Mu;
const B = { barLen: 12 }, BRASS = { ...B, attack: 0.04, release: 0.4, vib: 7 }, SING = { ...B, attack: 0.16, release: 1.0, vib: 11 };

const CH = {
  Am: ['A1', 'A3 C4 E4'], Em: ['E1', 'G3 B3 E4'], C: ['C2', 'G3 C4 E4'], F: ['F1', 'A3 C4 F4'], Dm: ['D2', 'A3 D4 F4'], Bb: ['Bb1', 'F3 Bb3 D4'], E: ['E1', 'G#3 B3 E4'], G: ['G1', 'G3 B3 D4'], Gm: ['G1', 'G3 Bb3 D4'], A: ['A1', 'A3 C#4 E4'],
};
const mids = hs => hs.map(n => (n ? CH[n][1] : null)), lows = hs => hs.map(n => (n ? CH[n][0] : null));

// HER TUNE: what she hums, and the answer to it
const A = ['Am', 'Em', 'C', 'F', 'Dm', 'Am', 'Bb', 'E'];
const TUNE = 'A4.8 C5.4 | B4.12 | E4.8 G4.4 | A4.10 r.2 | D5.8 F5.4 | E5.8 C5.4 | D5.4 C5.4 Bb4.4 | B4.8 G#4.4';
const UNDER = 'E4.12 | G4.6 F#4.6 | C4.12 | F4.8 E4.4 | F4.12 | C4.6 E4.6 | F4.12 | E4.12';
// and its second half, with First Light in it (C B A, down to E)
const A2 = ['Am', 'F', 'Dm', 'F', 'C', 'F', 'E', 'Am'];
const TUNE2 = 'C5.8 B4.4 | A4.8 E4.4 | F4.8 A4.4 | C5.10 r.2 | E5.8 D5.4 | C5.8 A4.4 | B4.4 C5.4 D5.4 | A4.12>';
const UNDER2 = 'E4.12 | F4.8 C4.4 | D4.12 | F4.12 | G4.12 | F4.12 | G#4.12 | E4.12';
// THE FULL MOON: First Light in F
const M = ['F', 'C', 'Dm', 'Am', 'Bb', 'F', 'Gm', 'E'];
const MOON = 'A5.8 G5.4 | F5.8 C5.4 | F5.6 E5.2 D5.4 | A5.12 | Bb5.8 A5.4 | G5.4 F5.4 C6.4 | Bb5.8 G5.4 | G#5.6 B5.6^';
const MLOW = 'C4.12 | E4.12 | D4.6 F4.6 | E4.12 | F4.12 | F4.8 A4.4 | G4.12 | G#4.12';

// the cradle: a low note, then the chord going up and back, twice a bar
const rock = (hs, inst, o = {}) => arp(hs.map(n => (n ? CH[n][0].replace(/\d/, d => +d + 1) + ' ' + CH[n][1] : null)), [0, 2, 3, 1, 3, 2], inst, 0, { ...B, every: 2, hold: 4, acc: [1.2, 0.75, 0.85, 1, 0.75, 0.8], ...o });

const MIX = { piano: 0.44, harp: 0.3, gmmbox: 0.2, glock: 0.16, gmoohs: 0.38, vln: 0.36, vla: 0.24, vc: 0.34, cb: 0.38, vcpizz: 0.4, vctrem: 0.24, vcspic: 0.38, cbspic: 0.42, vlaspic: 0.32, vlnspic: 0.28, rin: 0.34, gmtubes: 0.24, organ: 0.18, organped: 0.28,
  horn: 0.36, tbn: 0.32, tuba: 0.32, tpt: 0.26, gmchoir: 0.4, taiko: 0.36, odaiko: 0.46, bdrum: 0.4, snare: 0.18, timp: 0.4, timproll: 0.32, gong: 0.26, crash: 0.24, cym: 0.24, shime: 0.24 };

SONGS['boss-saint'] = {
  title: 'BOSS · THE SAINT', name: 'Lights Out', info: 'A minor · 6/8 · 138 bpm · a lullaby: rocking piano and harp, a violin with the tune she hums, low voices, running cellos, taiko · phase 2: Eyes Open',
  bpm: 138, barLen: 12, loop: 1, hard: true, cut: true, p2: 'boss-saint-2', mix: MIX, gain: 1.25,
  sections: [
    { name: 'SHE HUMS', bars: 4, build: () => [hit('rin', 1, 0, 0, 'mf', B), ...seq('mp A4.8 C5.4 | B4.12 | E4.8 G4.4 | A4.12>', 'gmoohs', 0, SING), ...rock([null, null, 'C', 'F'], 'piano', { dyn: 'p' }), ...pads([null, null, 'C2', 'F1'], 'organped', 0, { ...B, dyn: 'p', swell: 0, attack: 0.4, release: 0.8 }), hit('timproll', 0, 3, 4, 'mp', B)] },
    { name: 'THE TUNE', bars: 8, build: () => [
      ...rock(A, 'piano', { dyn: 'mf' }), ...rock(A, 'harp', { dyn: 'mp', oct: 1 }), ...seq('f ' + TUNE, 'vln', 0, { ...B, attack: 0.08, release: 0.6, vib: 13 }), ...seq('mp ' + UNDER, 'gmoohs', 0, SING), ...pads(lows(A), 'cb', 0, { ...B, dyn: 'mf', swell: 0, attack: 0.08, oct: 1 }),
      ...drums('7.....4.....|7.....4...3.', 'taiko', 0, 8, { ...B, v: 0.4 }), ...arp(lows(A), [0, -1, -1, 0, -1, -1], 'vcpizz', 0, { ...B, every: 2, dyn: 'mf', oct: 1, hold: 3 }), hit('cym', 0, 0, 0, 'mp', B), hit('rin', 1, 4, 0, 'mp', B), hit('timproll', 0, 7, 4, 'mf', B),
    ] },
    { name: 'C B A', bars: 8, build: () => [
      ...rock(A2, 'piano', { dyn: 'mf' }), ...rock(A2, 'harp', { dyn: 'mf', oct: 1 }), ...seq('f ' + TUNE2, 'vln', 0, { ...B, attack: 0.08, release: 0.6, vib: 13 }), ...seq('mf ' + TUNE2, 'vc', 0, { ...B, attack: 0.08, release: 0.6, oct: -1, vib: 12 }), ...seq('mf ' + UNDER2, 'gmoohs', 0, SING),
      ...pads(lows(A2), 'cb', 0, { ...B, dyn: 'mf', swell: 0, attack: 0.08, oct: 1 }), ...arp(mids(A2), [0, 1, 2, 1, 2, 1], 'vlaspic', 0, { ...B, every: 2, dyn: 'mp' }), ...drums('8.....5...3.|7.....5.....', 'taiko', 0, 8, { ...B, v: 0.45 }), hit('cym', 0, 0, 0, 'mf', B), hit('timproll', 0, 7, 4, 'f', B),
    ] },
    { name: 'EYES SHUT', bars: 8, build: () => [
      ...rock(A, 'piano', { dyn: 'f' }), ...arp(mids(A), [0, 0, 1, 2, 2, 1], 'vcspic', 0, { ...B, every: 2, dyn: 'f', oct: -1, hold: 1.5 }), ...arp(mids(A), [2, 1, 0, 1, 2, 1], 'vlaspic', 0, { ...B, every: 2, dyn: 'mf', oct: 1, hold: 1.5 }), ...arp(lows(A), [0, -1, 0], 'cbspic', 0, { ...B, every: 4, dyn: 'f', oct: 1 }),
      ...seq('f ' + TUNE, 'horn', 0, BRASS), ...seq('f ' + TUNE, 'vln', 0, { ...B, attack: 0.05, release: 0.4, oct: 1 }), ...seq('mf ' + UNDER, 'gmoohs', 0, SING), ...seq('mf ' + UNDER, 'tbn', 0, { ...BRASS, oct: -1 }), ...pads(lows(A), 'organped', 0, { ...B, dyn: 'mf', swell: 0, attack: 0.05, release: 0.4 }),
      ...drums('9...4.7...4.|9...4.7.4.5.', 'taiko', 0, 8, { ...B, v: 0.5 }), ...drums('8...........', 'odaiko', 0, 8, { ...B, v: 0.5 }), ...drums('......6.....|......6...4.', 'snare', 0, 8, { ...B, v: 0.4 }), hit('crash', 0, 0, 0, 'mf', B), hit('timproll', 0, 3, 4, 'mf', B), hit('timproll', 0, 7, 4, 'f', B),
    ] },
    { name: 'SOMEBODY ASLEEP', bars: 4, build: () => [...seq('mp C5.8 B4.4 | A4.8 E4.4 | D5.4 C5.4 B4.4 | E4.12>', 'gmmbox', 0, { ...B, oct: 1 }), ...rock(['Am', 'F', 'Bb', 'E'], 'piano', { dyn: 'mp' }), ...pads(['A1', 'F1', 'Bb1', 'E1'], 'organped', 0, { ...B, dyn: 'mp', swell: 0, attack: 0.2, release: 0.6 }), ...drums('6...........', 'bdrum', 0, 4, { ...B, v: 0.5 }), hit('rin', 1, 0, 0, 'mf', B), hit('timproll', 0, 3, 0, 'mf', B)] },
  ],
};

const run = (bars, v = 1) => [...drums('9.5.7.8.5.7.|9.5.7.8.5.77', 'taiko', 0, bars, { ...B, v: 0.5 * v }), ...drums('9.....8.....', 'odaiko', 0, bars, { ...B, v: 0.55 * v }), ...drums('......8.....|......8...5.', 'snare', 0, bars, { ...B, v: 0.48 * v })];
const full = (hs, tune, under, tr = 0) => [
  ...run(8), ...seq('ff ' + tune, 'gmchoir', 0, { ...B, attack: 0.06, release: 0.5, oct: 1, tr }), ...seq('ff ' + tune, 'horn', 0, { ...BRASS, tr }), ...seq('ff ' + tune, 'vln', 0, { ...B, attack: 0.03, release: 0.3, oct: 1, tr }), ...seq('f ' + tune, 'tpt', 0, { ...BRASS, tr }),
  ...arp(mids(hs), [0, 1, 2, 2, 1, 0], 'vlaspic', 0, { ...B, every: 2, dyn: 'f', oct: 1, hold: 1.5, tr }), ...arp(mids(hs), [0, 0, 1, 2, 2, 1], 'vcspic', 0, { ...B, every: 2, dyn: 'f', oct: -1, hold: 1.5, tr }), ...rock(hs, 'piano', { dyn: 'f', tr }),
  ...seq('f ' + under, 'tbn', 0, { ...BRASS, oct: -1, tr }), ...pads(mids(hs), 'organ', 0, { ...B, dyn: 'mf', swell: 0, attack: 0.03, release: 0.2, tr }), ...pads(lows(hs), 'organped', 0, { ...B, dyn: 'f', swell: 0, attack: 0.03, release: 0.2, tr }), ...arp(lows(hs), [0, -1, 0, 0, -1, 0], 'cbspic', 0, { ...B, every: 2, dyn: 'f', oct: 1, tr }),
  hit('crash', 1, 0, 0, 'ff', B), hit('crash', 0, 4, 0, 'f', B), hit('timproll', 0, 3, 4, 'f', B), hit('timproll', 0, 7, 4, 'f', B),
];
SONGS['boss-saint-2'] = {
  title: 'BOSS · THE SAINT · PHASE 2', name: 'Eyes Open', info: 'A minor, then F major, then B minor · 6/8 · 168 bpm · choir, horns, organ, racing strings and piano, tower bells, big drums',
  bpm: 168, barLen: 12, loop: 1, hard: true, cut: true, mix: MIX, gain: 1.15,
  sections: [
    { name: 'THE EYES', bars: 2, build: () => [...impact('A1', 0, B), ...seq('ff A4+C5+E5.12 | E4+G#4+B4.12<', 'gmchoir', 0, { ...B, attack: 0.05, release: 0.8 }), ...seq('ff A2+E3+A3.12 | E2+B2+E3.12', 'organ', 0, { ...B, attack: 0.02, release: 0.3 }), ...arp(mids(['Am', 'E']), [0, 1, 2, 3, 4, 5], 'harp', 0, { ...B, every: 1, dyn: 'f', hold: 3, oct: 1 }), ...drums('............|9...9...9.99', 'odaiko', 0, 2, { ...B, v: 0.5 }), hit('gong', 0, 0, 0, 'f', B)] },
    { name: 'EYES OPEN', bars: 8, build: () => full(A, TUNE, UNDER) },
    { name: 'C B A, SHOUTED', bars: 8, build: () => full(A2, TUNE2, UNDER2) },
    { name: 'FULL MOON', bars: 8, build: () => [
      ...run(8, 0.85), ...seq('ff ' + MOON, 'gmchoir', 0, { ...B, attack: 0.1, release: 0.6 }), ...seq('ff ' + MOON, 'vln', 0, { ...B, attack: 0.04, release: 0.4, vib: 12 }), ...seq('f ' + MOON, 'horn', 0, { ...BRASS, oct: -1 }), ...seq('f ' + MLOW, 'tbn', 0, { ...BRASS, oct: -1 }),
      ...seq('f A4.12 | F4.12 | F4.12 | A4.12 | Bb4.12 | C5.12 | Bb4.12 | B4.12', 'gmtubes', 0, { ...B, release: 1.2 }), ...rock(M, 'harp', { dyn: 'f', oct: 1 }), ...rock(M, 'piano', { dyn: 'f' }), ...arp(mids(M), [0, 1, 2, 1, 2, 1], 'vlaspic', 0, { ...B, every: 2, dyn: 'mf', oct: 1, hold: 1.5 }),
      ...pads(mids(M), 'organ', 0, { ...B, dyn: 'mf', swell: 0, attack: 0.05, release: 0.3 }), ...pads(lows(M), 'organped', 0, { ...B, dyn: 'f', swell: 0, attack: 0.03, release: 0.3 }), ...arp(lows(M), [0, -1, 0], 'cbspic', 0, { ...B, every: 4, dyn: 'f', oct: 1 }),
      hit('crash', 1, 0, 0, 'ff', B), hit('crash', 0, 4, 0, 'f', B), hit('timproll', 0, 7, 0, 'f', B),
    ] },
    { name: 'A TONE HIGHER', bars: 8, build: () => full(A, TUNE, UNDER, 2) },
    { name: 'IT ALL GOES DARK', bars: 4, build: () => [...seq('f A4.8 C5.4 | B4.12 | E4.8 G4.4 | G#4.12', 'gmmbox', 0, { ...B, oct: 1 }), ...seq('mp A4.8 C5.4 | B4.12 | E4.8 G4.4 | G#4.12<', 'gmoohs', 0, SING), ...pads(['A1', 'E1', 'C2', 'E1'], 'organped', 0, { ...B, dyn: 'mf', swell: 0, attack: 0.1, release: 0.5 }), ...drums('8..5........|8..5........|8..5..8..5..|8.8.8.889999', 'bdrum', 0, 4, { ...B, v: 0.6 }), hit('timproll', 0, 3, 0, 'f', B), hit('rin', 1, 0, 0, 'f', B)] },
  ],
};
})();
