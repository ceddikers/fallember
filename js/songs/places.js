'use strict';
// THE ACTS' OWN FIGHT MUSIC (v0.53.x, docs/plan/09-music.md). Final Fantasy gives each place its colour (FFX's
// temples, FFIX's towns); these are the fights of acts 2 and 3, each a cousin of "Steel and Cinder" in its own
// instruments, as the FF7 Remake rearranges one area's music for its battles.
//   fight-mist  "Mist Between the Pines"  G minor, 6/8, 176: Mistpine Hollow and the Frozen Mere (act 2). Koto
//                                         turning in the mist, flute, trembling strings, taiko in six.
//   fight-deep  "Hollowdeep"              F minor, 4/4, 138: the mine (act 3). Marimba dripping like stone, shime
//                                         and taiko, stabbing low brass, the cave's own hush under it (amb 'cave').
//   bells       "Bronze and Lantern"      C minor, 4/4, 144: the Lantern Abbey (the Bell Wardens). Tubular bells
//                                         pealing, organ, choir, horns.
//   yard        "The Way of the Blade"    B-flat, 4/4, 120: the master's lessons in the Yard. A brisk march on horn,
//                                         oboe, pizzicato and woodblock: sparring, not a fight for your life.
// Each opens its melody on the ember motif (3 2 1, down to 5) and finds it again in the relative major.
(() => {
const { seq, arp, pads, drums, hit } = Mu;
const BRASS = { attack: 0.04, release: 0.35, vib: 6 };

// ─── FIGHT · MISTPINE · "Mist Between the Pines" ───────────────────────────────────────────────────────────
// 6/8 (a bar is twelve sixteenths, two beats of three eighths). The koto breaks each chord up and back like mist
// turning; the horn sings the motif in G minor (B-flat A G, down to D); the B half turns to B-flat, where flute and
// violins sing it in major (D C B-flat, down to F).
{
  const B = { barLen: 12 };
  const CH = {
    Gm: ['G1', 'G3 Bb3 D4'], Eb: ['Eb2', 'G3 Bb3 Eb4'], Cm: ['C2', 'G3 C4 Eb4'], D: ['D2', 'F#3 A3 D4'], Bb: ['Bb1', 'F3 Bb3 D4'],
    F: ['F1', 'F3 A3 C4'], Dsus: ['D2', 'G3 A3 D4'],
  };
  const mids = hs => hs.map(n => CH[n][1]), lows = hs => hs.map(n => CH[n][0]);
  const mist = (hs, dyn = 'mp') => [
    ...arp(mids(hs), [0, 1, 2, 3, 2, 1], 'gmkoto', 0, { ...B, every: 2, dyn, oct: 1 }),
    ...pads(mids(hs), 'vctrem', 0, { ...B, dyn: 'pp', swell: 1, attack: 0.5, release: 0.8 }),
  ];
  const low = (hs, dyn = 'f') => [
    ...arp(lows(hs), [0, -1, -1, 0, -1, 0], 'cbspic', 0, { ...B, every: 2, dyn, oct: 1 }),
    ...arp(lows(hs), [0, -1, -1, 0, -1, 0], 'vcspic', 0, { ...B, every: 2, dyn, oct: 2 }),
  ];
  const kit = (bars, v = 1) => [
    ...drums('8....5..7.5.|8....5..7.55', 'taiko', 0, bars, { ...B, v: 0.5 * v }),
    ...drums('......6.....', 'snare', 0, bars, { ...B, v: 0.3 * v }),
  ];
  const A = ['Gm', 'Gm', 'Eb', 'D', 'Gm', 'Eb', 'Cm', 'D'];
  const A_V = 'Bb4.4 A4.2 G4.4 D4.2 | G4.2 A4.2 Bb4.2 D5.6 | Eb5.4 D5.2 C5.4 Bb4.2 | A4.6 F#4.6 | '
    + 'Bb4.4 A4.2 G4.4 D4.2 | G4.2 Bb4.2 Eb5.2 G5.6 | G5.4 F5.2 Eb5.4 C5.2 | D5.6 C5.4 A4.2';
  const BB = ['Eb', 'F', 'Bb', 'Gm', 'Eb', 'F', 'Dsus', 'D'];
  const B_V = 'Bb5.4 G5.2 Eb5.6 | C6.4 A5.2 F5.6 | D6.4 C6.2 Bb5.4 F5.2 | G5.12 | '
    + 'Eb6.4 D6.2 C6.4 Bb5.2 | A5.4 C6.2 F6.6 | G5.6 A5.4 G5.2 | F#5.12';
  const HORN = { ...B, ...BRASS, vib: 8 };
  SONGS['fight-mist'] = {
    title: 'FIGHT · MISTPINE', name: 'Mist Between the Pines', info: 'G minor · 6/8 · 176 bpm · koto, horns, flute, violins, trembling strings, taiko',
    bpm: 176, barLen: 12, loop: 1, hard: true, cut: true,
    mix: { gmkoto: 0.34, horn: 0.4, tpt: 0.26, flute: 0.32, vln: 0.32, vla: 0.22, vctrem: 0.2, cbspic: 0.36, vcspic: 0.32, tuba: 0.28,
      taiko: 0.38, snare: 0.22, timp: 0.4, timproll: 0.32, crash: 0.24, shaku: 0.3 },
    sections: [
      { name: 'INTO THE MIST', bars: 2, build: () => [
        ...mist(['Gm', 'D'], 'mf'), ...low(['Gm', 'D'], 'f'),
        ...seq('f G5.1 A5.1 Bb5.1 C6.1 D6.8 | C6.2 Bb5.2 A5.2 F#5.6', 'shaku', 0, { ...B, attack: 0.05, release: 0.5, vib: 10, breath: 0.12 }),
        hit('crash', 1, 0, 0, 'f', B), hit('timp', 2, 0, 0, 'ff', B), hit('timproll', 0, 1, 0, 'mf', B),
      ] },
      { name: 'A · HORN', bars: 8, build: () => [
        ...mist(A), ...low(A), ...kit(8),
        ...seq('f ' + A_V, 'horn', 0, HORN),
        ...seq('mf ' + A_V, 'tpt', 0, { ...HORN, v: 0.5 }),
        hit('crash', 0, 0, 0, 'mf', B), hit('timp', 0, 0, 0, 'f', B), hit('timp', 0, 4, 0, 'f', B), hit('timproll', 0, 7, 0, 'mf', B),
      ] },
      { name: 'B · THE MOTIF IN B-FLAT', bars: 8, build: () => [
        ...mist(BB, 'mf'), ...low(BB, 'mf'), ...kit(8, 0.8),
        ...seq('f ' + B_V, 'flute', 0, { ...B, attack: 0.05, release: 0.4, vib: 12, breath: 0.08 }),
        ...seq('mf ' + B_V, 'vln', 0, { ...B, vib: 12, attack: 0.08, release: 0.5, oct: -1 }),
        ...pads(mids(BB), 'horn', 0, { ...B, dyn: 'mp', swell: 0, attack: 0.15 }),
        ...pads(lows(BB), 'tuba', 0, { ...B, dyn: 'mp', swell: 0, attack: 0.1, oct: 1 }),
        hit('crash', 0, 0, 0, 'f', B), hit('timproll', 0, 6, 0, 'mf', B), hit('timp', 2, 7, 6, 'f', B),
      ] },
    ],
  };
}

// ─── FIGHT · HOLLOWDEEP · "Hollowdeep" ────────────────────────────────────────────────────────────────────────
// Down the mine: the marimba drips an ostinato like water on stone, shime ticks in sixteenths, trombones and tuba
// stab, and the cave's wind and drips sit under it all. The horns open on the motif in F minor (A-flat G F, down to
// C); the B half rises into A-flat, where the violins and clarinet sing it in major (C B-flat A-flat, down to E-flat).
{
  const CH = {
    Fm: ['F1', 'F3 Ab3 C4'], Db: ['Db2', 'F3 Ab3 Db4'], C: ['C2', 'E3 G3 C4'], Bbm: ['Bb1', 'F3 Bb3 Db4'], Eb: ['Eb2', 'G3 Bb3 Eb4'],
    Ab: ['Ab1', 'Ab3 C4 Eb4'],
  };
  const mids = hs => hs.map(n => CH[n][1]), lows = hs => hs.map(n => CH[n][0]);
  const drip = (hs, dyn = 'mp') => arp(mids(hs), [0, 2, 1, 2, 0, 2, 1, 3], 'marimba', 0, { every: 2, dyn, oct: 1 });
  const stab = (hs, dyn = 'f') => [
    ...arp(lows(hs), [0, -1, -1, 0, -1, -1, 0, -1], 'tubastac', 0, { every: 2, dyn, oct: 1 }),
    ...arp(lows(hs), [0, 0, -1, 0, 0, -1, 0, 0], 'cbspic', 0, { every: 2, dyn, oct: 1 }),
    ...arp(mids(hs).map(m => m.split(' ').slice(0, 2).join(' ')), [-1, -1, -1, 0, -1, -1, -1, 1], 'tbnstac', 0, { every: 2, dyn: 'mf' }),
  ];
  const kit = (bars, v = 1) => [
    ...drums('7.3.5.3.7.3.5.36', 'shime', 0, bars, { v: 0.35 * v }),
    ...drums('8.....6.8...6...|8.....6.8...6.6.', 'taiko', 0, bars, { v: 0.5 * v }),
  ];
  const A = ['Fm', 'Fm', 'Db', 'C', 'Fm', 'Db', 'Bbm', 'C'];
  const A_V = 'Ab4.6 G4.2 F4.4 C4.4 | F4.2 G4.2 Ab4.2 Bb4.2 C5.8 | Db5.6 C5.2 Bb4.4 Ab4.4 | G4.8 E4.4 C4.4 | '
    + 'Ab4.6 G4.2 F4.4 C4.4 | F4.2 Ab4.2 Db5.4 F5.8 | F5.6 Eb5.2 Db5.4 Bb4.4 | C5.8 Bb4.4 G4.2 E4.2';
  const BB = ['Db', 'Eb', 'Ab', 'Fm', 'Db', 'Eb', 'C', 'C'];
  const B_V = 'Db5.4 F5.4 Ab5.8 | G5.6 Bb5.2 Eb5.8 | C6.6 Bb5.2 Ab5.4 Eb5.4 | F5.12 r.4 | '
    + 'Ab5.6 F5.2 Db5.4 F5.4 | Eb5.4 G5.4 Bb5.8 | C6.8 Bb5.4 G5.4 | E5.16';
  SONGS['fight-deep'] = {
    title: 'FIGHT · HOLLOWDEEP', name: 'Hollowdeep', info: 'F minor · 4/4 · 138 bpm · marimba, horns, bassoon, low brass, violins, clarinet, shime, taiko, the cave',
    bpm: 138, barLen: 16, loop: 1, hard: true, cut: true, amb: 'cave',
    mix: { marimba: 0.34, horn: 0.4, bassoon: 0.3, tubastac: 0.36, tbnstac: 0.3, tuba: 0.28, cbspic: 0.34, vln: 0.32, clar: 0.3, vla: 0.22,
      shime: 0.3, taiko: 0.38, timp: 0.4, timproll: 0.32, crash: 0.22, gong: 0.26 },
    sections: [
      { name: 'DOWN', bars: 2, build: () => [
        hit('gong', 0, 0, 0, 'mf'), hit('timp', 2, 0, 0, 'ff'),
        ...seq('ff F1+F2.3 r.5 F1+F2.3 r.1 Gb1+Gb2.4 | F1+F2.3 r.5 C2+C3.8', 'tubastac', 0, {}),
        ...seq('mf r.16 | F4.1 G4.1 Ab4.1 Bb4.1 C5.1 Db5.1 E5.1 F5.1 C6.8', 'marimba', 0, {}),
        hit('timproll', 0, 1, 0, 'mf'), hit('crash', 1, 1, 14, 'mf'),
      ] },
      { name: 'A · HORNS', bars: 8, build: () => [
        ...drip(A), ...stab(A), ...kit(8),
        ...seq('f ' + A_V, 'horn', 0, BRASS),
        ...seq('mf ' + A_V, 'bassoon', 0, { ...BRASS, oct: -1, v: 0.8 }),
        hit('crash', 0, 0, 0, 'mf'), hit('timp', 0, 0, 0, 'f'), hit('timp', 0, 4, 0, 'f'), hit('timproll', 0, 7, 0, 'mf'),
      ] },
      { name: 'B · THE MOTIF IN A-FLAT', bars: 8, build: () => [
        ...drip(BB, 'mf'), ...stab(BB, 'mf'), ...kit(8, 0.8),
        ...seq('f ' + B_V, 'vln', 0, { vib: 12, attack: 0.08, release: 0.5 }),
        ...seq('mf ' + B_V, 'clar', 0, { attack: 0.06, release: 0.4, vib: 8, oct: -1 }),
        ...pads(mids(BB), 'horn', 0, { dyn: 'mp', swell: 0, attack: 0.15 }),
        ...pads(lows(BB), 'tuba', 0, { dyn: 'mp', swell: 0, attack: 0.1, oct: 1 }),
        hit('crash', 0, 0, 0, 'f'), hit('timproll', 0, 6, 0, 'mf'), hit('gong', 0, 7, 8, 'mp'),
      ] },
    ],
  };
}

// ─── FIGHT · THE ABBEY · "Bronze and Lantern" ─────────────────────────────────────────────────────────────────
// The Lantern Abbey's bells (FFX's temple colour: organ and choir). Tubular bells peal down the scale to open and
// toll every bar's root; the organ holds the harmony on its pedals; spiccato cellos run under the horns, who open
// on the motif in C minor (E-flat D C, down to G). In the B half the choir sings it broad in E-flat
// (G F E-flat, down to B-flat) over the organ.
{
  const CH = {
    Cm: ['C2', 'G3 C4 Eb4'], Fm: ['F1', 'F3 Ab3 C4'], G: ['G1', 'G3 B3 D4'], Ab: ['Ab1', 'Ab3 C4 Eb4'], Bb: ['Bb1', 'F3 Bb3 D4'],
    Eb: ['Eb2', 'G3 Bb3 Eb4'],
  };
  const mids = hs => hs.map(n => CH[n][1]), lows = hs => hs.map(n => CH[n][0]);
  const run = (hs, dyn = 'mf') => [
    ...arp(lows(hs), [0, 1, 0, 2, 0, 1, 0, 2], 'vcspic', 0, { every: 2, dyn, oct: 2 }),
    ...arp(lows(hs), [0, -1, 0, -1, 0, -1, 0, -1], 'cbspic', 0, { every: 2, dyn, oct: 1 }),
  ];
  // one toll a bar on the chord's root, high in the bells
  const toll = (hs, dyn = 'mp') => arp(hs.map(h => CH[h][0]), [0, -1, -1, -1, -1, -1, -1, -1], 'gmtubes', 0, { every: 2, dyn, oct: 4, hold: 16 });
  const organ = (hs, dyn = 'p') => [
    ...pads(mids(hs), 'organ', 0, { dyn, swell: 0, attack: 0.1, release: 0.6 }),
    ...pads(lows(hs), 'organped', 0, { dyn, swell: 0, attack: 0.1, release: 0.6, oct: 1 }),
  ];
  const kit = (bars, v = 1) => [
    ...drums('8.......6.....5.|8.......6...5.5.', 'bdrum', 0, bars, { v: 0.5 * v }),
    ...drums('....7.......7..3', 'snare', 0, bars, { v: 0.3 * v }),
  ];
  const A = ['Cm', 'Fm', 'Cm', 'G', 'Ab', 'Fm', 'Ab', 'G'];
  const A_V = 'Eb4.6 D4.2 C4.4 G3.4 | Ab3.4 C4.4 F4.8 | G4.6 F4.2 Eb4.4 C4.4 | D4.8 B3.8 | '
    + 'C4.4 Eb4.4 Ab4.8 | Ab4.6 G4.2 F4.4 C4.4 | Eb4.4 F4.4 G4.4 Ab4.4 | G4.8 F4.4 D4.4';
  const BB = ['Ab', 'Bb', 'Eb', 'Cm', 'Ab', 'Bb', 'G', 'G'];
  const B_V = 'C5.8 Eb5.8 | D5.8 F5.8 | G5.6 F5.2 Eb5.4 Bb4.4 | C5.16 | Ab5.8 G5.4 F5.4 | F5.8 D5.8 | G5.8 F5.4 D5.4 | B4.16';
  const PEAL = 'C6.2 Bb5.2 Ab5.2 G5.2 F5.2 Eb5.2 D5.2 C5.2';
  SONGS.bells = {
    title: 'FIGHT · THE ABBEY', name: 'Bronze and Lantern', info: 'C minor · 4/4 · 144 bpm · tubular bells, organ, choir, horns, running cellos, timpani',
    bpm: 144, barLen: 16, loop: 1, hard: true, cut: true,
    mix: { gmtubes: 0.3, organ: 0.2, organped: 0.3, gmchoir: 0.32, horn: 0.4, tbn: 0.28, vcspic: 0.32, cbspic: 0.34, tuba: 0.28,
      bdrum: 0.3, snare: 0.22, timp: 0.42, timproll: 0.32, crash: 0.24, gong: 0.3 },
    sections: [
      { name: 'THE PEAL', bars: 2, build: () => [
        hit('gong', 0, 0, 0, 'f'), hit('timp', 2, 0, 0, 'ff'),
        ...seq('f ' + PEAL + ' | ' + PEAL, 'gmtubes', 0, {}),
        ...seq('mf C2.16 | G1.16', 'organped', 0, { attack: 0.1 }),
        ...seq('f C3+G3.16 | G2+D3.16', 'tbn', 0, { ...BRASS, attack: 0.1 }),
        hit('timproll', 0, 1, 0, 'mf'), hit('crash', 1, 1, 14, 'mf'),
      ] },
      { name: 'A · HORNS', bars: 8, build: () => [
        ...run(A), ...organ(A), ...toll(A), ...kit(8),
        ...seq('f ' + A_V, 'horn', 0, BRASS),
        ...seq('mf ' + A_V, 'tbn', 0, { ...BRASS, oct: -1, v: 0.6 }),
        hit('crash', 0, 0, 0, 'mf'), hit('timp', 0, 0, 0, 'f'), hit('timp', 0, 4, 0, 'f'), hit('timproll', 0, 7, 0, 'mf'),
      ] },
      { name: 'B · THE CHOIR', bars: 8, build: () => [
        ...run(BB, 'mp'), ...organ(BB, 'mp'), ...toll(BB, 'mf'), ...kit(8, 0.8),
        ...seq('f ' + B_V, 'gmchoir', 0, { attack: 0.15, release: 0.8, vib: 8 }),
        ...pads(mids(BB), 'horn', 0, { dyn: 'mp', swell: 0, attack: 0.15 }),
        ...pads(lows(BB), 'tuba', 0, { dyn: 'mp', swell: 0, attack: 0.1, oct: 1 }),
        hit('crash', 0, 0, 0, 'f'), hit('timproll', 0, 6, 0, 'mf'), hit('gong', 0, 7, 8, 'mp'),
      ] },
    ],
  };
}

// ─── THE YARD · "The Way of the Blade" ───────────────────────────────────────────────────────────────────────
// The master's lessons (js/lessons.js): sparring, not a fight for your life. B-flat (the dominant of E-flat), a
// brisk march: pizzicato strings and woodblock keep time, a snare taps, the horn sings the motif in B-flat (D C
// B-flat, down to F). The B half turns to G minor for the oboe, the motif in minor (B-flat A G, down to D), and the
// last bar leads home.
{
  const CH = {
    Bb: ['Bb1', 'F3 Bb3 D4'], 'F/A': ['A1', 'F3 A3 C4'], Gm: ['G1', 'G3 Bb3 D4'], Eb: ['Eb2', 'G3 Bb3 Eb4'], F: ['F1', 'F3 A3 C4'],
    Cm: ['C2', 'G3 C4 Eb4'], D: ['D2', 'F#3 A3 D4'],
  };
  const mids = hs => hs.map(n => CH[n][1]), lows = hs => hs.map(n => CH[n][0]);
  const step = (hs, dyn = 'mp') => [
    ...arp(lows(hs), [0, -1, 0, -1, 0, -1, 0, -1], 'vcpizz', 0, { every: 2, dyn, oct: 1, hold: 2 }),
    ...arp(mids(hs), [-1, 0, -1, 1, -1, 2, -1, 1], 'vlnspic', 0, { every: 2, dyn: 'p', oct: 1 }),
  ];
  const kit = (bars, v = 1) => [
    ...drums('7...3...5...3.3.', 'snare', 0, bars, { v: 0.35 * v }),
    ...drums('..6...6...6...6.', 'wood', 0, bars, { v: 0.35 * v }),
    ...drums('7.......5.......', 'bdrum', 0, bars, { v: 0.4 * v }),
  ];
  const A = ['Bb', 'F/A', 'Gm', 'Eb', 'Bb', 'F', 'Eb', 'F'];
  const A_V = 'D5.6 C5.2 Bb4.4 F4.4 | A4.4 C5.4 F5.8 | D5.6 C5.2 Bb4.4 G4.4 | Bb4.12 r.4 | '
    + 'D5.6 C5.2 Bb4.4 F4.4 | C5.4 D5.4 Eb5.4 F5.4 | G4.4 Bb4.4 Eb5.4 D5.4 | C5.12 r.4';
  const BB = ['Gm', 'Eb', 'Cm', 'D', 'Gm', 'Eb', 'F', 'F'];
  const B_V = 'Bb5.6 A5.2 G5.4 D5.4 | Eb5.4 G5.4 Bb5.8 | C6.6 Bb5.2 G5.4 Eb5.4 | D5.8 F#5.8 | '
    + 'G5.6 F5.2 D5.4 Bb4.4 | Eb5.4 F5.4 G5.8 | A5.6 G5.2 F5.4 C5.4 | F5.8 Eb5.4 C5.4';
  SONGS.yard = {
    title: 'THE YARD', name: 'The Way of the Blade', info: 'B-flat major · 4/4 · 120 bpm · horn, oboe, pizzicato, spiccato violins, snare, woodblock',
    bpm: 120, barLen: 16, loop: 1, hard: true, cut: true, gain: 1.2,
    mix: { horn: 0.4, oboe: 0.34, vcpizz: 0.34, vlnspic: 0.2, vla: 0.2, tuba: 0.24, snare: 0.24, wood: 0.3, bdrum: 0.28, timp: 0.38, crash: 0.2 },
    sections: [
      { name: 'BOW', bars: 2, build: () => [
        hit('timp', 2, 0, 0, 'f'), hit('crash', 0, 0, 0, 'mp'),
        ...seq('f Bb3+D4+F4.3 r.5 Bb3+D4+F4.3 r.5 | F3+A3+C4.3 r.1 F3+A3+C4.3 r.1 F3+A3+C4.8', 'hornstac', 0, {}),
        ...seq('mp Bb1.4 r.4 Bb1.4 r.4 | F1.4 F1.4 F1.8', 'vcpizz', 0, { oct: 1 }),
        hit('timp', 3, 1, 8, 'mf'),
      ] },
      { name: 'A · HORN', bars: 8, build: () => [
        ...step(A), ...kit(8),
        ...seq('f ' + A_V, 'horn', 0, BRASS),
        ...pads(lows(A), 'tuba', 0, { dyn: 'p', swell: 0, attack: 0.05, oct: 1 }),
        hit('timp', 0, 0, 0, 'mf'), hit('timp', 0, 4, 0, 'mf'),
      ] },
      { name: 'B · OBOE', bars: 8, build: () => [
        ...step(BB, 'p'), ...kit(8, 0.7),
        ...seq('mf ' + B_V, 'oboe', 0, { attack: 0.06, release: 0.4, vib: 10 }),
        ...pads(mids(BB), 'vla', 0, { dyn: 'pp', swell: 0, attack: 0.3 }),
        hit('crash', 0, 0, 0, 'p'), hit('timp', 2, 7, 12, 'mf'),
      ] },
    ],
  };
}
})();
