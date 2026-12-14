'use strict';
// THE ACTS' OWN FIGHT MUSIC (v0.53.x, docs/plan/09-music.md). Final Fantasy gives each place its colour (FFX's
// temples, FFIX's towns); these are the fights of acts 2 and 3, each a cousin of "Steel and Cinder" in its own
// instruments, as the FF7 Remake rearranges one area's music for its battles.
//   fight-mist  "Mist Between the Pines"  G minor, 6/8, 176: Mistpine Hollow and the Frozen Mere (act 2). Violins
//                                         turning in the mist, horns, flute.
//   fight-deep  "Hollowdeep"              F minor, 4/4, 138: the mine (act 3). The tune as low as it goes, then the
//                                         violins; the cave's own hush under it (amb 'cave').
//   bells       "Bronze and Lantern"      C minor, 4/4, 144: the Lantern Abbey (the Bell Wardens). A bell every bar,
//                                         organ, horns, and the choir once.
//   yard        "The Way of the Blade"    B-flat, 4/4, 120: the master's lessons in the Yard. A brisk march on horn,
//                                         oboe, pizzicato and woodblock: sparring, not a fight for your life.
// Each opens its melody on the ember motif (3 2 1, down to 5) and finds it again in the relative major.
(() => {
const { seq, arp, pads, drums, hit } = Mu;
const BRASS = { attack: 0.04, release: 0.35, vib: 6 };

// ─── THE THREE FIGHTS, written again 2026-12-14 from the same tunes (js/songs/epic.js has the parts) ────────────
{
const E = Epic, H = House, { prog } = H;

// MISTPINE, 6/8: violins turning like mist, the horns on the motif in G minor (B-flat A G, down to D), the flute and violins on it in B-flat; then A minor
{
  const A = 'Gm Gm/Bb Eb D Gm Eb Cm D7', TUNE = 'Bb5.4 A5.2 G5.4 D5.2 | G5.4 Bb5.2 D6.6 | Bb5.4 A5.2 G5.6 | A5.6 F#5.6 | Bb5.4 A5.2 G5.4 D5.2 | G5.4 Bb5.2 Eb6.6 | C6.4 Bb5.2 G5.6 | F#5.6 A5.6';
  const B = 'Eb F Bb Gm Eb F7 Dsus D7', SWELL = 'Bb5.4 G5.2 Eb5.6 | C6.4 A5.2 F5.6 | D6.4 C6.2 Bb5.4 F5.2 | G5.12 | Eb6.4 D6.2 C6.4 Bb5.2 | A5.4 C6.2 Eb6.6 | D6.6 G5.6 | F#5.12<';
  const T = { bl: 12, riff: 'R..r.rR..r.r', run: 'vlaspic:62', kit: 'drive', fill: 1 };
  SONGS['fight-mist'] = E.song({
    title: 'FIGHT · MISTPINE', name: 'Mist Between the Pines', info: 'G minor, then A minor · 6/8 · 176 bpm · turning violins, horns, flute, piano, low strings, giant drums',
    bpm: 176, barLen: 12, gain: 0.56,
    sections: [
      { name: 'INTO THE MIST', bars: 4, build: () => { const P = prog('Gm Gm Eb D', { barLen: 12 }); return H.hush([...H.run(P, 'vlnspic', 0, { mid: 72, dyn: 'f', v: 0.8, pat: [0, 1, 2, 3, 2, 1] }), ...E.play('Bb5.4 A5.2 G5.6 | r.12 | Bb5.4 A5.2 G5.6 | A5.12<', 'horn-1*1.1 flute*1.2 vla-1', { bl: 12 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.riff(P, 0, 'R...........|R.....R.....|R...........|R.R.R.RRRRRR'), hit('crash', 1, 0, 0, 'f', { barLen: 12 }), hit('timproll', 1, 3, 0, 'f', { barLen: 12 })], 46); } },
      { name: 'THE HORNS', bars: 8, build: () => E.round(A, TUNE, { ...T, crash: 'ff', brass: 0, who: 'horn-1*1.2 vla-1*1.3 vc-1 clar-1*.8 vln*.8' }) },
      { name: 'WITH VIOLINS', bars: 8, build: () => E.round(A, TUNE, { ...T, weight: 1, who: E.WHO.strings + ' horn-1 tpt-1*.8' }) },
      { name: 'THE MOTIF IN B-FLAT', bars: 8, build: () => E.round(B, SWELL, { ...T, wave: 63, run: 0, weight: 1, crash: 'ff', who: 'vln vla-1*1.2 flute+1*.7 flute horn-1*.9 vc-1' }) },
      { name: 'A BREATH', bars: 4, bpm: 108, slow: [36, 1.4], build: () => E.calm(prog('Gm Eb Cm D7', { barLen: 12 }), 'Bb5.4 A5.2 G5.6 | G5.4 F5.2 Eb5.6 | Eb5.4 G5.2 C6.6 | A5.6 F#5.6<', { who: 'flute' }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 9, { bl: 12 }) },
      { name: 'WITH VIOLINS, HIGHER', bars: 8, build: () => E.round(A, TUNE, { ...T, tr: 2, weight: 1, organ: 1, crash: 'ff', who: E.WHO.all }) },
      { name: 'THE MOTIF, HIGHER', bars: 8, build: () => E.round(B, SWELL, { ...T, tr: 2, weight: 1, organ: 1, crash: 'ff', who: E.WHO.all }) },
    ],
  });
}

// HOLLOWDEEP, down the mine: the first time the tune is as low as it goes, with the cave's own hush under it (amb); F minor, the swell in A-flat, then G minor
{
  const A = 'Fm Fm/Ab Db C Fm Db Bbm C7', TUNE = 'Ab5.6 G5.2 F5.4 C5.4 | F5.4 Ab5.4 C6.8 | Db6.6 C6.2 Ab5.4 F5.4 | G5.8 E5.8 | Ab5.6 G5.2 F5.4 C5.4 | F5.4 Ab5.4 Db6.8 | Db6.6 C6.2 Bb5.4 F5.4 | G5.8 E5.8';
  const B = 'Db Eb Ab Fm Db Eb C C7', SWELL = 'Db5.4 F5.4 Ab5.8 | G5.6 Bb5.2 Eb5.8 | C6.6 Bb5.2 Ab5.4 Eb5.4 | F5.16 | Ab5.6 F5.2 Db5.4 F5.4 | Eb5.4 G5.4 Bb5.8 | C6.8 Bb5.4 G5.4 | E5.16<';
  const T = { riff: 'R..R..r.R..R.r.r', kit: 'drive', fill: 1 };
  SONGS['fight-deep'] = E.song({
    title: 'FIGHT · HOLLOWDEEP', name: 'Hollowdeep', info: 'F minor, then G minor · 4/4 · 138 bpm · cellos, trombones and bassoon low down, then violins, horns, piano, giant drums, the cave',
    bpm: 138, amb: 'cave', gain: 0.56,
    sections: [
      { name: 'DOWN', bars: 2, build: () => { const P = prog('Fm Gb,C'); return H.hush([...H.hammer(P, 0, '9.......9.....9.|9.......9.......', { v: 0.9, mid: 66 }), ...H.riff(P, 0, 'R..R..r.R..R.r.r|R..R..r.RRRRRR..'), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f' }), hit('timproll', 1, 1, 0, 'f'), hit('gong', 0, 0, 0, 'f')], 30); } },
      { name: 'HOLLOWDEEP', bars: 8, build: () => E.round(A, TUNE, { ...T, crash: 'ff', oct: -1, bow: 0, who: 'vc-1*1.4 tbn-2*1.1 bassoon-2*1.2 horn-1*.9 vla-1*1.2' }) },
      { name: 'WITH VIOLINS', bars: 8, build: () => E.round(A, TUNE, { ...T, weight: 1, run: 'vlaspic:62', who: E.WHO.strings + ' horn-1 tbn-2*.8' }) },
      { name: 'THE MOTIF IN A-FLAT', bars: 8, build: () => E.round(B, SWELL, { ...T, wave: 62, weight: 1, crash: 'ff', who: 'vln vln+1*.6 clar-1*.8 vla-1*1.2 horn-1*1.1 vc-1' }) },
      { name: 'A BREATH', bars: 4, bpm: 88, slow: [48, 1.4], build: () => E.calm(prog('Fm Db Bbm C7'), 'Ab5.6 G5.2 F5.4 C5.4 | F5.4 Ab5.4 Db6.8 | Bb5.6 Ab5.2 F5.8 | G5.8 E5.8<', { who: 'clar', oct: -1 }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 7) },
      { name: 'WITH VIOLINS, HIGHER', bars: 8, build: () => E.round(A, TUNE, { ...T, tr: 2, weight: 1, organ: 1, crash: 'ff', run: 'vlaspic:63', who: E.WHO.all }) },
      { name: 'THE MOTIF, HIGHER', bars: 8, build: () => E.round(B, SWELL, { ...T, tr: 2, weight: 1, organ: 1, crash: 'ff', run: 'vlaspic:63', who: E.WHO.all }) },
    ],
  });
}

// THE ABBEY: a bell tolls every bar and the organ holds; the motif is in C minor, and broad in E-flat, where the choir has it the second time; then E-flat minor
{
  const A = 'Cm Fm Cm/Eb G Ab Fm Ab G7', TUNE = 'Eb5.6 D5.2 C5.4 G4.4 | Ab4.4 C5.4 F5.8 | G5.6 F5.2 Eb5.4 C5.4 | D5.8 B4.8 | C5.4 Eb5.4 Ab5.8 | Ab5.6 G5.2 F5.4 C5.4 | Eb5.4 Ab5.4 C6.8 | B5.8 G5.8';
  const B = 'Ab Bb Eb Cm Ab Bb G G7', SWELL = 'C5.8 Eb5.8 | D5.8 F5.8 | G5.6 F5.2 Eb5.4 Bb4.4 | C5.16 | Ab5.8 G5.4 F5.4 | F5.8 Bb5.8 | G5.8 F5.4 D5.4 | B4.8 D5.8<';
  const toll = (str, tr = 0, dyn = 'mf') => prog(str, { tr }).ch.filter(c => c.t % 16 === 0).map(c => { let m = 55; while (m % 12 !== ((c.bass % 12) + 12) % 12) m++; return { t: c.t, inst: 'gmtubes', m, len: 14, v: Mu.DYN[dyn], swell: 0, o: {} }; });
  const T = { riff: 'R.r.R..rR.r.R.rr', kit: 'drive', fill: 1 };
  SONGS.bells = E.song({
    title: 'FIGHT · THE ABBEY', name: 'Bronze and Lantern', info: 'C minor, then E-flat minor · 4/4 · 144 bpm · tubular bells, organ, horns, violins, running strings, piano, choir the second time',
    bpm: 144, gain: 0.56, mix: { gmtubes: 0.26 },
    sections: [
      { name: 'THE PEAL', bars: 2, build: () => { const P = prog('Cm G'); return [...toll('Cm G', 0, 'ff'), ...seq('f r.4 G4.4 Eb4.4 D4.4 | r.4 D4.4 B3.4 G3.4', 'gmtubes', 0, {}), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f' }), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'f' }), ...H.hammer(P, 0, '9...............|9...............', { v: 0.9 }), ...H.riff(P, 0, 'R.......R.......|R...R...RRRRRRRR'), hit('timproll', 1, 1, 0, 'f')]; } },
      { name: 'THE HORNS', bars: 8, build: () => [...toll(A), ...E.round(A, TUNE, { ...T, organ: 1, run: 'vlaspic:61', crash: 'ff', who: 'horn-1*1.2 horn*.8 tbn-2 vla-1*1.2 vln*.8' })] },
      { name: 'WITH VIOLINS', bars: 8, build: () => [...toll(A), ...E.round(A, TUNE, { ...T, weight: 1, run: 'vlaspic:62', who: E.WHO.strings + ' horn-1 tpt-1' })] },
      { name: 'IN E-FLAT', bars: 8, build: () => [...toll(B), ...E.round(B, SWELL, { ...T, weight: 1, wave: 63, crash: 'ff', who: 'vln vln+1*.7 vla-1*1.2 horn-1*1.1 vc-1 oboe*.7' })] },
      { name: 'A BREATH', bars: 4, bpm: 88, slow: [48, 1.4], build: () => [...toll('Cm', 0, 'mp'), ...E.calm(prog('Cm Ab Fm G7'), 'Eb5.6 D5.2 C5.4 G4.4 | C5.4 Eb5.4 Ab5.8 | Ab5.6 G5.2 F5.8 | D5.8 B4.8<')] },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 3) },
      { name: 'WITH VIOLINS, HIGHER', bars: 8, build: () => [...toll(A, 3), ...E.round(A, TUNE, { ...T, tr: 3, weight: 1, organ: 1, crash: 'ff', run: 'vlaspic:64', who: E.WHO.all })] },
      { name: 'WITH THE CHOIR', bars: 8, build: () => [...toll(B, 3), ...E.round(B, SWELL, { ...T, tr: 3, weight: 1, organ: 1, crash: 'ff', run: 'vlaspic:64', who: E.WHO.all }), ...H.sing('ff ' + SWELL, prog(B, { tr: 3 }), 0, { tr: 3, oct: -1, parts: 2, vow: 'ao' })] },
    ],
  });
}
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
