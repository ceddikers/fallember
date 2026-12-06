'use strict';
// ELITE · "Cinder and Bone" (v0.53.x, docs/plan/09-music.md). The elite fights: the Golem with its Duskwings, the
// White Stag, the Thing on the Roof (the Bell Wardens have the Abbey's own song, places.js). A harder, darker cousin
// of "Steel and Cinder": the same C minor and the same strike to open, but the low strings and trombones drive on a
// 3+3+2 beat (the beat stumbles, as a fight that won't go your way), the Phrygian D-flat darkens the second bar of
// each phrase, taiko replace the snare, and the choir hums under the horns. The horns open on the ember motif in
// minor (E-flat D C, down to G); the bridge turns to E-flat and the violins and choir sing it in major
// (G F E-flat, down to B-flat) before the dominant drags it back down.
(() => {
const { seq, arp, pads, drums, hit } = Mu;
const BRASS = { attack: 0.03, release: 0.3, vib: 6 };

// [bass, middle voicing]
const CH = {
  'Cm': ['C2', 'G3 C4 Eb4'], 'Db': ['Db2', 'F3 Ab3 Db4'], 'Ab': ['Ab1', 'Ab3 C4 Eb4'], 'G': ['G1', 'G3 B3 D4'], 'Fm': ['F1', 'F3 Ab3 C4'],
  'Bb': ['Bb1', 'F3 Bb3 D4'], 'Eb': ['Eb2', 'G3 Bb3 Eb4'],
};
const mids = hs => hs.map(n => CH[n][1]), lows = hs => hs.map(n => CH[n][0]);
// the drive: low strings on 3+3+2 twice a bar, the trombones punching its first and fourth hits
const bone = (hs, bar, dyn = 'f', tr = 0) => hs.flatMap((h, b) => {
  const r = Mu.midi(CH[h][0]) + tr, out = [];
  for (const s of [0, 3, 6, 8, 11, 14]) {
    const acc = s === 0 || s === 8 ? 1.1 : 0.85;
    out.push({ t: (bar + b) * 16 + s, inst: 'cbspic', m: r + 12, len: 2, v: Mu.DYN[dyn] * acc, swell: 0, o: {} });
    out.push({ t: (bar + b) * 16 + s, inst: 'vcspic', m: r + 24, len: 2, v: Mu.DYN[dyn] * acc, swell: 0, o: {} });
  }
  for (const s of [0, 8]) out.push({ t: (bar + b) * 16 + s, inst: 'tbnstac', m: r + 24, len: 3, v: Mu.DYN[dyn] * 0.8, swell: 0, o: {} });
  return out;
});
const kit = (bar, bars, v = 1) => [
  ...drums('8..5..6.8..5..6.|8..5..6.8..5.66.', 'taiko', bar, bars, { v: 0.5 * v }),
  ...drums('9.......6.......', 'bdrum', bar, bars, { v: 0.5 * v }),
  ...drums('....6.......6..3', 'snare', bar, bars, { v: 0.3 * v }),
];

const A = ['Cm', 'Db', 'Cm', 'Cm', 'Cm', 'Ab', 'Fm', 'G'];
// bar 1: the ember motif in C minor
const A_V = 'Eb4.6 D4.2 C4.4 G3.4 | Ab3.4 F4.4 Eb4.4 Db4.4 | C4.6 D4.2 Eb4.4 G4.4 | C4.12 r.4 | '
  + 'G4.6 F4.2 Eb4.4 C4.4 | Eb4.4 Ab4.4 C5.8 | C5.6 Bb4.2 Ab4.4 F4.4 | G4.8 F4.4 D4.2 B3.2';
const BR = ['Ab', 'Bb', 'Eb', 'Cm', 'Fm', 'Db', 'G', 'G'];
// bar 3: the motif in E-flat major
const BR_V = 'C5.8 Eb5.4 Ab5.4 | F5.6 D5.2 Bb4.8 | G5.6 F5.2 Eb5.4 Bb4.4 | C5.4 Eb5.4 G5.8 | '
  + 'Ab5.6 G5.2 F5.4 C5.4 | Db5.4 F5.4 Ab5.8< | G5.12 F5.4 | D5.8 B4.8';

SONGS.elite = {
  title: 'ELITE', name: 'Cinder and Bone', info: 'C minor · 4/4 · 156 bpm · horns, trumpets, trombones on 3+3+2, low strings, choir, violins, taiko, timpani',
  bpm: 156, barLen: 16, loop: 1, hard: true, cut: true,
  mix: { horn: 0.4, tpt: 0.28, tbn: 0.3, tbnstac: 0.34, tubastac: 0.34, tuba: 0.3, vcspic: 0.34, cbspic: 0.36, vlnspic: 0.22, vln: 0.34, vla: 0.22,
    gmoohs: 0.24, gmchoir: 0.28, taiko: 0.36, bdrum: 0.3, snare: 0.22, timp: 0.42, timproll: 0.34, crash: 0.24, gong: 0.28 },
  sections: [
    { name: 'STRIKE', bars: 2, build: () => [
      hit('crash', 1, 0, 0, 'f'), hit('gong', 0, 0, 0, 'mf'), hit('timp', 2, 0, 0, 'ff'),
      ...seq('ff C3+G3+C4+Eb4.3 r.5 Db3+Ab3+Db4+F4.3 r.5', 'tbnstac', 0, {}), ...seq('ff C2+C3.3 r.5 Db2+Db3.3 r.5', 'tubastac', 0, {}),
      // the basses stumble up on 3+3+2, then the stabs land on the dominant
      ...bone(['Cm'], 1, 'f'),
      ...seq('f r.8 G3+B3+D4.2 r.1 G3+B3+D4.2 r.1 G3+B3+D4.2', 'tbnstac', 1, {}),
      ...seq('f r.8 G4+B4+D5.2 r.1 G4+B4+D5.2 r.1 G4+B4+D5.2', 'tptstac', 1, {}),
      hit('timp', 3, 1, 8, 'f'), hit('timp', 3, 1, 11, 'f'), hit('timp', 3, 1, 14, 'f'),
    ] },
    { name: 'A · HORNS', bars: 8, build: () => [
      ...bone(A, 0), ...kit(0, 8),
      ...seq('f ' + A_V, 'horn', 0, BRASS),
      ...seq('mf ' + A_V, 'tbn', 0, { ...BRASS, oct: -1, v: 0.6 }),
      ...pads(mids(A), 'gmoohs', 0, { dyn: 'mp', swell: 1, attack: 0.3, release: 0.8 }),
      hit('crash', 0, 0, 0, 'mf'), hit('timp', 0, 0, 0, 'f'), hit('timp', 0, 4, 0, 'f'), hit('timproll', 0, 7, 0, 'mf'),
    ] },
    { name: 'B · THE MOTIF IN MAJOR', bars: 8, build: () => [
      ...bone(BR, 0, 'mf'), ...kit(0, 8, 0.8),
      ...seq('f ' + BR_V, 'vln', 0, { vib: 14, attack: 0.08, release: 0.5 }),
      ...seq('mf ' + BR_V, 'gmchoir', 0, { attack: 0.15, release: 0.7, oct: -1 }),
      ...arp(mids(BR), [0, 1, 2, 3, 2, 1, 2, 3], 'vlnspic', 0, { every: 2, dyn: 'mp', oct: 1 }),
      ...pads(mids(BR), 'horn', 0, { dyn: 'mf', swell: 0, attack: 0.15 }),
      ...pads(lows(BR), 'tuba', 0, { dyn: 'mp', swell: 0, attack: 0.1, oct: 1 }),
      hit('crash', 0, 0, 0, 'f'), hit('timproll', 0, 6, 0, 'mf'), hit('timp', 2, 7, 8, 'f'),
    ] },
  ],
};
})();
