'use strict';
// THE STORY'S SONGS (v0.53.x, docs/plan/09-music.md). The cutscenes and the campfire. All quiet, so all piano-led
// (the user, 2026-12-05: "more piano could be good for calmer themes"), and each with the ember motif (3 2 1, down
// to 5) from "First Light".
//   story    "Along the Way"           E-flat, 4/4, 80: the cutscenes' own theme (a meeting, a joining, after a duel).
//                                      Piano, then violin, then flute, over soft strings and harp.
//   camp     "Night at the Fire"       A-flat, 6/8, 69: the camp between acts and the scenes at the fire. A lullaby:
//                                      piano rocking in six, harp, then the clarinet.
//   lantern  "The Lantern Man"         A-flat, 3/4, 92: the kind stranger. A polite little waltz on piano and music
//                                      box with an inner line that slides down by half steps, and the motif sung
//                                      sweetly, then bent into minor. He never lies; the music isn't sure of him.
//   ember    "The Voice in the Blade"  E-flat, 4/4, 56: the ember speaking. Solo piano, very slow, a harp's shimmer
//                                      and a breath of strings; the motif as something half remembered.
(() => {
const { seq, arp, pads, hit } = Mu;

// ─── STORY · "Along the Way" ─────────────────────────────────────────────────────────────────────────────────
{
  const LH = {
    Eb: 'Eb2 Bb2 Eb3 G3', 'Bb/D': 'D2 Bb2 D3 F3', Cm: 'C2 G2 C3 Eb3', Gm: 'G1 D2 G2 Bb2', Ab: 'Ab1 Eb2 Ab2 C3', 'Eb/G': 'G1 Eb2 G2 Bb2',
    Fm: 'F1 C2 F2 Ab2', Bbs: 'Bb1 F2 Bb2 Eb3', Bb: 'Bb1 F2 Bb2 D3', Abm: 'Ab1 Eb2 Ab2 Cb3', 'Eb/Bb': 'Bb1 Eb2 G2 Bb2',
  };
  const roll = (hs, dyn = 'p') => arp(hs.map(h => LH[h]), [0, 1, 2, 3, 2, 1, 2, 1], 'piano', 0, { every: 2, dyn, hold: 4 });
  const bed = (hs, dyn = 'pp') => [
    ...pads(hs.map(h => LH[h].split(' ').slice(1).join(' ')), 'vla', 0, { dyn, swell: 0, attack: 0.6, release: 1.2, oct: 1 }),
    ...pads(hs.map(h => LH[h].split(' ')[0]), 'cb', 0, { dyn, swell: 0, attack: 0.5, release: 1.2, oct: 1 }),
  ];
  const A = ['Eb', 'Bb/D', 'Cm', 'Gm', 'Ab', 'Eb/G', 'Fm', 'Bbs'];
  // bar 1: the motif (G F E-flat, down to B-flat)
  const A_V = 'G5.6 F5.2 Eb5.4 Bb4.4 | D5.4 F5.4 Bb5.8 | G5.6 F5.2 Eb5.4 C5.4 | D5.12 r.4 | '
    + 'C5.4 Eb5.4 Ab5.8 | G5.6 F5.2 Eb5.4 Bb4.4 | Ab5.6 G5.2 F5.4 C5.4 | Eb5.8 D5.8';
  const BB = ['Ab', 'Bb', 'Gm', 'Cm', 'Fm', 'Abm', 'Eb/Bb', 'Bb'];
  const B_V = 'C6.6 Bb5.2 Ab5.8 | Bb5.6 Ab5.2 F5.8 | G5.4 Bb5.4 D6.8 | C6.8 G5.8 | Ab5.6 G5.2 F5.4 C5.4 | Cb6.6 Bb5.2 Ab5.8 | G5.6 F5.2 Eb5.8 | F5.16';
  SONGS.story = {
    title: 'STORY', name: 'Along the Way', info: 'E-flat major · 4/4 · 80 bpm · piano, then violin and flute, soft strings, harp',
    bpm: 80, barLen: 16, loop: 1, in: 1.5, gain: 1.2,
    mix: { piano: 0.44, vln: 0.3, flute: 0.3, vla: 0.18, cb: 0.22, harp: 0.24 },
    sections: [
      { name: 'OPENING', bars: 1, build: () => [...arp([LH.Eb], [0, 1, 2, 3, 4, 5, 6, 7], 'harp', 0, { every: 2, dyn: 'p', hold: 8, oct: 1 })] },
      { name: 'A · PIANO', bars: 8, build: () => [...roll(A), ...seq('mp ' + A_V, 'piano', 0)] },
      { name: 'B · VIOLIN', bars: 8, build: () => [...roll(BB), ...bed(BB), ...seq('mp ' + B_V, 'vln', 0, { attack: 0.15, release: 0.8, vib: 12 })] },
      { name: 'A · FLUTE', bars: 8, build: () => [
        ...roll(A), ...bed(A, 'p'),
        ...seq('mp ' + A_V, 'flute', 0, { attack: 0.06, release: 0.6, vib: 12, breath: 0.08 }),
        ...arp(A.map(h => LH[h]), [-1, -1, -1, -1, 3, -1, -1, -1], 'harp', 0, { every: 2, dyn: 'pp', hold: 8, oct: 2 }),
      ] },
    ],
  };
}

// ─── CAMP · "Night at the Fire" ──────────────────────────────────────────────────────────────────────────────
// 6/8 (twelve sixteenths a bar). The piano rocks each chord up and back like a lullaby; the right hand opens on the
// motif in A-flat (C B-flat A-flat, down to E-flat). The B half walks the royal road (IV V iii vi) and aches
// through the minor iv (D-flat minor) before the motif comes home. The second time round the clarinet sings.
{
  const B = { barLen: 12 };
  const LH = {
    Ab: 'Ab1 Eb2 Ab2 C3', 'Db/Ab': 'Ab1 F2 Ab2 Db3', Eb: 'Eb2 Bb2 Eb3 G3', Fm: 'F1 C2 F2 Ab2', Db: 'Db2 Ab2 Db3 F3',
    Bbm: 'Bb1 F2 Ab2 Db3', Cm: 'C2 G2 C3 Eb3', Dbm: 'Db2 Ab2 Db3 Fb3',
  };
  const roll = (hs, dyn = 'p') => arp(hs.map(h => LH[h]), [0, 1, 2, 3, 2, 1], 'piano', 0, { ...B, every: 2, dyn, hold: 6 });
  const bed = (hs, dyn = 'pp') => pads(hs.map(h => LH[h].split(' ').slice(1).join(' ')), 'vc', 0, { ...B, dyn, swell: 0, attack: 0.7, release: 1.2 });
  const A = ['Ab', 'Db/Ab', 'Ab', 'Eb', 'Fm', 'Db', 'Bbm', 'Eb'];
  const A_V = 'C5.4 Bb4.2 Ab4.4 Eb4.2 | F4.2 Ab4.2 Db5.2 C5.6 | Eb5.4 C5.2 Ab4.4 C5.2 | Bb4.12 | '
    + 'C5.4 Ab4.2 F4.4 Ab4.2 | Db5.4 F5.2 Ab5.6 | Ab5.4 F5.2 Db5.4 Bb4.2 | C5.6 Bb4.6';
  const BB = ['Db', 'Eb', 'Cm', 'Fm', 'Db', 'Dbm', 'Ab', 'Ab'];
  const B_V = 'F5.4 Eb5.2 Db5.4 Ab4.2 | G4.2 Bb4.2 Eb5.2 G5.6 | G5.4 F5.2 Eb5.4 C5.2 | Ab5.12 | '
    + 'Ab5.4 F5.2 Db5.4 F5.2 | Fb5.4 Eb5.2 Db5.4 Ab4.2 | C5.4 Bb4.2 Ab4.4 Eb4.2 | Ab4.12';
  const CL = { ...B, attack: 0.08, release: 0.7, vib: 8 };
  SONGS.camp = {
    title: 'CAMP', name: 'Night at the Fire', info: 'A-flat major · 6/8 · 69 bpm · piano, harp, then clarinet, cello',
    bpm: 69, barLen: 12, loop: 1, in: 2, gain: 1.2,
    mix: { piano: 0.44, harp: 0.26, clar: 0.32, vc: 0.2, glock: 0.12 },
    sections: [
      { name: 'EMBERS', bars: 2, build: () => [...roll(['Ab', 'Db/Ab'], 'pp'), ...seq('pp Eb6.12 | C6.12', 'glock', 0, { ...B, release: 2 })] },
      { name: 'A · PIANO', bars: 8, build: () => [...roll(A), ...seq('mp ' + A_V, 'piano', 0, B)] },
      { name: 'B · PIANO', bars: 8, build: () => [...roll(BB), ...bed(BB), ...seq('mp ' + B_V, 'piano', 0, B)] },
      { name: 'A · CLARINET', bars: 8, build: () => [
        ...roll(A, 'pp'), ...bed(A),
        ...seq('mp ' + A_V, 'clar', 0, { ...CL, oct: -1 }),
        ...arp(A.map(h => LH[h]), [3, -1, -1, 2, -1, -1], 'harp', 0, { ...B, every: 2, dyn: 'pp', hold: 6, oct: 2 }),
      ] },
      { name: 'B · TOGETHER', bars: 8, build: () => [
        ...roll(BB), ...bed(BB, 'p'),
        ...seq('mp ' + B_V, 'piano', 0, B),
        ...seq('p ' + B_V, 'clar', 0, { ...CL, oct: -1, v: 0.8 }),
      ] },
    ],
  };
}

// ─── THE STRANGER · "The Lantern Man" ────────────────────────────────────────────────────────────────────────
// 3/4. A pizzicato bass on one, the harp on two and three: a polite waltz. Under it the inner voice slides down by
// half steps (A-flat, G, G-flat, F), the old line that sounds kind and a little wrong. The piano and music box open
// on the motif in A-flat (C B-flat A-flat, down to E-flat); in the B half the organ comes in softly and the motif
// is bent into F minor (A-flat G F, down to C), with a B natural leaning on the C.
{
  const B = { barLen: 12 };
  const CH = {
    Ab: ['Ab1', 'Eb3 Ab3 C4'], 'Ab/G': ['G1', 'Eb3 G3 C4'], 'Ab7/Gb': ['Gb1', 'Eb3 Gb3 C4'], Fm: ['F1', 'F3 Ab3 C4'],
    Db: ['Db2', 'F3 Ab3 Db4'], Dbm: ['Db2', 'Fb3 Ab3 Db4'], 'Ab/Eb': ['Eb2', 'Eb3 Ab3 C4'], Eb7: ['Eb2', 'Db3 G3 Bb3'],
    Bbm: ['Bb1', 'F3 Bb3 Db4'], C: ['C2', 'E3 G3 C4'],
  };
  const mids = hs => hs.map(n => CH[n][1]), lows = hs => hs.map(n => CH[n][0]);
  const waltz = (hs, dyn = 'p') => [
    ...arp(lows(hs), [0, -1, -1, -1, -1, -1], 'vcpizz', 0, { ...B, every: 2, dyn: 'mp', oct: 1, hold: 4 }),
    ...hs.flatMap((h, b) => [4, 8].map(s => CH[h][1].split(' ').map(n => ({ t: b * 12 + s, inst: 'harp', m: Mu.midi(n), len: 3, v: Mu.DYN[dyn], swell: 0, o: {} }))).flat()),
  ];
  const A = ['Ab', 'Ab/G', 'Ab7/Gb', 'Fm', 'Db', 'Dbm', 'Ab/Eb', 'Eb7'];
  const A_V = 'C6.6 Bb5.2 Ab5.4 | Eb5.8 r.4 | Eb6.4 C6.4 Gb5.4 | F5.8 C5.4 | Ab5.4 Db6.4 F6.4 | Fb6.6 Eb6.2 Db6.4 | C6.4 Eb6.4 Ab6.4 | G6.6 F6.2 Db6.4';
  const BB = ['Fm', 'Db', 'Bbm', 'C', 'Fm', 'Db', 'Bbm', 'Eb7'];
  const B_V = 'Ab5.6 G5.2 F5.4 | C5.4 B4.4 C5.4 | Db5.6 C5.2 Bb4.4 | E5.8 C5.4 | F5.4 Ab5.4 C6.4 | Db6.6 C6.2 Ab5.4 | Gb5.6 F5.2 Db5.4 | Eb5.6 Db5.2 Bb4.4';
  SONGS.lantern = {
    title: 'THE STRANGER', name: 'The Lantern Man', info: 'A-flat major · 3/4 · 92 bpm · piano, music box, harp, pizzicato, then organ and viola',
    bpm: 92, barLen: 12, loop: 1, in: 1.5, gain: 1.3,
    mix: { piano: 0.38, gmmbox: 0.22, harp: 0.22, vcpizz: 0.3, organ: 0.12, vla: 0.2, clar: 0.26 },
    sections: [
      { name: 'THE LANTERN', bars: 2, build: () => [...waltz(['Ab', 'Ab/G'], 'pp'), ...seq('p Eb6.4 Ab6.4 C7.4 | Bb6.12', 'gmmbox', 0, B)] },
      { name: 'A · THE WALTZ', bars: 8, build: () => [...waltz(A), ...seq('mp ' + A_V, 'piano', 0, { ...B, oct: -1 }), ...seq('p ' + A_V, 'gmmbox', 0, B)] },
      { name: 'B · IN MINOR', bars: 8, build: () => [
        ...waltz(BB),
        ...seq('mp ' + B_V, 'clar', 0, { ...B, attack: 0.08, release: 0.6, vib: 8 }),
        ...pads(mids(BB), 'organ', 0, { ...B, dyn: 'pp', swell: 1, attack: 0.6, release: 1 }),
        ...pads(mids(BB), 'vla', 0, { ...B, dyn: 'pp', swell: 0, attack: 0.5, release: 1 }),
      ] },
    ],
  };
}

// ─── THE EMBER · "The Voice in the Blade" ────────────────────────────────────────────────────────────────────
// Very slow: the left hand plays one note a beat, the right hand finds the motif (G F E-flat, down to B-flat) as if
// remembering it, a harp shimmers high now and then. The B half walks the royal road and the minor iv, and ends
// home on E-flat.
{
  const LH = {
    Eb: 'Eb2 Bb2 Eb3 G3', Cm: 'C2 G2 C3 Eb3', Ab: 'Ab1 Eb2 Ab2 C3', Bbs: 'Bb1 F2 Bb2 Eb3', Gm: 'G1 D2 G2 Bb2', Bb: 'Bb1 F2 Bb2 D3',
    Abm: 'Ab1 Eb2 Ab2 Cb3',
  };
  const slow = (hs, dyn = 'pp') => arp(hs.map(h => LH[h]), [0, 1, 2, 3], 'piano', 0, { every: 4, dyn, hold: 8 });
  const air = (hs, dyn = 'ppp') => pads(hs.map(h => LH[h].split(' ').slice(1).join(' ')), 'vla', 0, { dyn, swell: 1, attack: 1.2, release: 1.5, oct: 1 });
  const A = ['Eb', 'Cm', 'Ab', 'Bbs', 'Eb', 'Gm', 'Ab', 'Bb'];
  const A_V = 'G5.8 F5.4 Eb5.4 | Bb4.16 | C5.4 Eb5.4 Ab5.8 | G5.8 F5.8 | G5.6 F5.2 Eb5.4 Bb4.4 | D5.8 Bb4.8 | C5.6 Eb5.2 Ab5.8 | F5.16';
  const BB = ['Ab', 'Bb', 'Gm', 'Cm', 'Ab', 'Abm', 'Eb', 'Eb'];
  const B_V = 'Eb6.8 C6.8 | D6.8 Bb5.8 | Bb5.6 G5.2 D5.8 | Eb5.8 G5.8 | Ab5.8 C6.8 | Cb6.8 Bb5.4 Ab5.4 | G5.6 F5.2 Eb5.8 | Eb5.16';
  SONGS.ember = {
    title: 'THE EMBER', name: 'The Voice in the Blade', info: 'E-flat major · 4/4 · 56 bpm · solo piano, harp, a breath of strings',
    bpm: 56, barLen: 16, loop: 0, in: 2.5, gain: 1.3,
    mix: { piano: 0.44, harp: 0.2, vla: 0.14, vc: 0.16 },
    sections: [
      { name: 'A · MEMORY', bars: 8, build: () => [
        ...slow(A), ...seq('p ' + A_V, 'piano', 0),
        ...seq('r.16 | pp Bb6.16 | r.16 | r.16 | r.16 | D7.16 | r.16 | r.16', 'harp', 0, { release: 2 }),
      ] },
      { name: 'B · HOME', bars: 8, build: () => [
        ...slow(BB, 'p'), ...air(BB), ...seq('mp ' + B_V, 'piano', 0),
        ...pads(BB.map(h => LH[h].split(' ')[0]), 'vc', 0, { dyn: 'ppp', swell: 1, attack: 1, release: 1.5, oct: 1 }),
      ] },
    ],
  };
}
})();
