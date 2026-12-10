'use strict';
// AREA 2'S SONGS (docs/plan/25-area-2-enemies.md section 12; plan 09's way: First Light's ember motif, 3 2 1 down to
// 5, in every one, in its own key).
//
//   fight-ash    "Ash on the Wind"   D minor, 4/4, 144: the Ash Flats' fights. Hand drums and a frame drum, dry
//                                    rattles, a bowed fiddle that opens on the motif (F E D, down to A), a low flute
//                                    over the drone; then the horns sing the motif in F.
//   elite-smith  "Hammer Song"       G minor, 4/4, 120: the Ember Smith. An anvil on two and four, a work song in
//                                    bass voices and trombones. One more instrument joins as the song goes on, the
//                                    way the iron heats (cold, red, white); at white the anvil rings every beat and
//                                    the horns carry the motif (B-flat A G, down to D).
// (The rival's duel 2, "Encore" and "Heaven's Applause", is in js/songs/boss-rival.js beside duel 1's.)
(() => {
const { seq, arp, pads, drums, hit } = Mu;
const BRASS = { attack: 0.04, release: 0.35, vib: 6 };
const chordsOf = CH => ({ lows: hs => hs.map(h => CH[h][0]), mids: hs => hs.map(h => CH[h][1]) });

// ------------------------------------------------------------------ the Ash Flats
{
  const CH = { Dm: ['D2', 'A2 D3 F3'], Bb: ['Bb1', 'F2 Bb2 D3'], C: ['C2', 'G2 C3 E3'], A: ['A1', 'A2 C#3 E3'], Gm: ['G1', 'G2 Bb2 D3'],
    F: ['F1', 'F2 A2 C3'] };
  const { lows, mids } = chordsOf(CH);
  // hand drums, a frame drum under them, and the dry rattle of the ash
  const hands = (bar, bars, v = 1) => [
    ...drums('9.5.7.5.9.5.7.55', 'shime', bar, bars, { v: 0.36 * v }),
    ...drums('8.......6...4...', 'taiko', bar, bars, { v: 0.34 * v }),
    ...drums('.3.3.3.3.3.3.3.4', 'wood', bar, bars, { v: 0.2 * v }),
  ];
  const A = ['Dm', 'Bb', 'C', 'Dm', 'F', 'C', 'A', 'Dm'];
  // the fiddle: bar 1 is the motif in D minor
  const FIDDLE = 'F4.4 E4.4 D4.4 A3.4 | Bb3.6 C4.2 D4.4 F4.4 | E4.6 D4.2 C4.4 A3.4 | D4.12 r.4 | '
    + 'F4.4 G4.2 A4.2 Bb4.4 A4.4 | G4.6 F4.2 E4.4 C4.4 | D4.4 E4.4 F4.4 E4.2 C#4.2 | D4.16';
  // the low flute holds the drone's fifth and sighs down to it
  const FLUTE = 'A4.12 G4.2 F4.2 | F4.16 | G4.12 E4.4 | F4.8 E4.4 D4.4 | A4.12 Bb4.4 | G4.16 | E4.8 G4.4 E4.4 | F4.16';
  const B = ['F', 'Dm', 'C', 'F', 'Gm', 'C', 'A', 'Dm'];
  // the horns: the motif in F (A G F, down to C), then climbing
  const HORNS = 'A4.4 G4.4 F4.4 C4.4 | D4.6 E4.2 F4.4 A4.4 | G4.6 F4.2 E4.4 C4.4 | F4.12 r.4 | '
    + 'Bb4.4 A4.4 G4.4 D4.4 | E4.6 F4.2 G4.4 Bb4.4 | A4.4 G4.2 F4.2 E4.4 C#4.4 | D4.16';
  SONGS['fight-ash'] = {
    title: 'FIGHT · THE ASH FLATS', name: 'Ash on the Wind', info: 'D minor · 4/4 · 144 bpm · hand drums, frame drum, rattle, fiddle, low flute, horns',
    bpm: 144, barLen: 16, loop: 1, hard: true, cut: true, gain: 1.2,
    mix: { vln: 0.38, shaku: 0.3, horn: 0.38, tbn: 0.26, cb: 0.32, vcspic: 0.28, shime: 0.34, taiko: 0.32, wood: 0.22, timp: 0.36, crash: 0.2 },
    sections: [
      { name: 'ASH ON THE WIND', bars: 2, build: () => [...hands(0, 2, 0.8), ...seq('p D2+A2.32<', 'cb', 0, { attack: 0.5 })] },
      { name: 'THE FIDDLE', bars: 8, build: () => [
        ...hands(0, 8), ...seq('f ' + FIDDLE, 'vln', 0, { attack: 0.03, release: 0.3, vib: 12 }),
        ...seq('mp ' + FLUTE, 'shaku', 0, { attack: 0.12, release: 0.6, oct: -1 }),
        ...pads(lows(A), 'cb', 0, { dyn: 'mp', swell: 0, attack: 0.1, oct: 1 }),
        ...arp(mids(A), [0, -1, 1, 2, -1, 1, 2, 1], 'vcspic', 0, { every: 2, dyn: 'mp' }),
        hit('timp', 0, 0, 0, 'f'), hit('timp', 1, 4, 0, 'mf'),
      ] },
      { name: 'THE HORNS', bars: 8, build: () => [
        ...hands(0, 8, 1.15), ...seq('f ' + HORNS, 'horn', 0, BRASS), ...seq('mf ' + HORNS, 'tbn', 0, { ...BRASS, oct: -1, v: 0.7 }),
        ...seq('mf ' + FIDDLE, 'vln', 0, { attack: 0.03, release: 0.3, vib: 12, oct: 1 }).filter(e => e.t >= 64),
        ...pads(lows(B), 'cb', 0, { dyn: 'mf', swell: 0, attack: 0.1, oct: 1 }),
        ...arp(mids(B), [0, 1, 2, 1, 0, 1, 2, 3], 'vcspic', 0, { every: 2, dyn: 'mf' }),
        hit('crash', 0, 0, 0, 'mf'), hit('timp', 2, 7, 0, 'f'),
      ] },
    ],
  };
}

// ------------------------------------------------------------------ the Ember Smith
{
  const CH = { Gm: ['G1', 'G2 Bb2 D3'], Eb: ['Eb2', 'G2 Bb2 Eb3'], Cm: ['C2', 'G2 C3 Eb3'], D: ['D2', 'A2 D3 F#3'], Bb: ['Bb1', 'F2 Bb2 D3'],
    F: ['F1', 'F2 A2 C3'] };
  const { lows, mids } = chordsOf(CH);
  // the anvil: a bright ping with a ringing bowl and a dry knock under it, on two and four (every beat at white)
  const anvil = (bar, bars, every, dyn = 'f') => {
    const line = every ? 'G6.1 r.3 G6.1 r.3 G6.1 r.3 G6.1 r.3' : 'r.4 G6.1 r.7 G6.1 r.3', out = [];
    for (let b = 0; b < bars; b++) out.push(...seq(`${dyn} ${line}`, 'glock', bar + b, { release: 0.9 }));
    return out.concat(drums(every ? '8...8...8...8...' : '....9.......9...', 'wood', bar, bars, { v: 0.4 }),
      drums(every ? '7...5...7...5...' : '....7.......7...', 'rin', bar, bars, { v: 0.3 }));
  };
  const A = ['Gm', 'Eb', 'Cm', 'D', 'Gm', 'Bb', 'D', 'Gm'];
  // the work song: bass voices and trombones, a line to swing a hammer to
  const WORK = 'G3.4 G3.2 Bb3.2 D4.6 C4.2 | Bb3.4 G3.4 Eb3.8 | C4.4 Eb4.2 D4.2 C4.4 G3.4 | D4.8 F#3.4 A3.4 | '
    + 'G3.4 G3.2 Bb3.2 D4.6 Eb4.2 | F4.4 D4.4 Bb3.8 | C4.4 Bb3.4 A3.4 F#3.4 | G3.16';
  const W = ['Gm', 'Eb', 'Cm', 'D', 'Eb', 'F', 'D', 'Gm'];
  // white heat: the horns carry the motif, B-flat A G, down to D
  const HORNS = 'Bb4.4 A4.4 G4.4 D4.4 | Eb4.6 F4.2 G4.4 Bb4.4 | C5.6 Bb4.2 A4.4 G4.4 | F#4.12 r.4 | '
    + 'Bb4.4 C5.2 D5.2 Eb5.4 D5.4 | C5.6 Bb4.2 A4.4 F4.4 | Bb4.4 A4.4 G4.4 F#4.4 | G4.16';
  const voices = (bar, dyn) => [...seq(dyn + ' ' + WORK, 'gmoohs', bar, { attack: 0.12, release: 0.5, oct: -1 }),
    ...seq(dyn + ' ' + WORK, 'tbn', bar, { ...BRASS, oct: -1, v: 0.8 })];
  SONGS['elite-smith'] = {
    title: 'ELITE · THE EMBER SMITH', name: 'Hammer Song', info: 'G minor · 4/4 · 120 bpm · anvil, bass voices, trombones, then taiko, strings, horns',
    bpm: 120, barLen: 16, loop: 1, hard: true, cut: true, gain: 1.3,
    mix: { glock: 0.24, wood: 0.3, rin: 0.22, gmoohs: 0.34, tbn: 0.34, tuba: 0.3, cb: 0.3, taiko: 0.34, odaiko: 0.36, vcspic: 0.3, vlnspic: 0.2,
      horn: 0.4, timp: 0.4, crash: 0.22, bassoon: 0.32 },
    sections: [
      // they set the anvil down: two taps and a strike
      { name: 'THE ANVIL', bars: 2, build: () => [
        ...seq('mf G6.1 r.3 G6.1 r.3 G6.2 r.6 | r.16', 'glock', 0, { release: 0.9 }), hit('timp', 2, 0, 8, 'f'), hit('odaiko', 1, 0, 8, 'f'),
        ...seq('pp G1+G2.24<', 'tuba', 0, { attack: 0.4 }),
      ] },
      // cold iron: the anvil and the song alone
      { name: 'COLD', bars: 8, build: () => [
        ...anvil(0, 8, false, 'mf'), ...voices(0, 'mf'), ...pads(lows(A), 'cb', 0, { dyn: 'mp', swell: 0, attack: 0.1, oct: 1 }),
      ] },
      // red: the drums and the strings come in under it, the bassoon answers the voices
      { name: 'RED', bars: 8, build: () => [
        ...anvil(0, 8, false, 'f'), ...voices(0, 'f'),
        ...drums('8.......6.....4.', 'taiko', 0, 8, { v: 0.4 }), ...drums('9...............', 'odaiko', 0, 8, { v: 0.4 }),
        ...arp(mids(W), [0, -1, 1, -1, 2, -1, 1, -1], 'vcspic', 0, { every: 2, dyn: 'mf' }),
        ...seq('mp r.8 D3.2 C3.2 Bb2.4 | r.16 | r.8 Eb3.2 D3.2 C3.4 | r.16 | r.8 Bb2.2 C3.2 D3.4 | r.16 | r.8 A2.2 Bb2.2 C3.4 | r.16', 'bassoon', 0, { attack: 0.05, release: 0.3 }),
        ...pads(lows(W), 'tuba', 0, { dyn: 'mp', swell: 0, attack: 0.1, oct: 1 }), hit('timp', 0, 4, 0, 'f'),
      ] },
      // white: the anvil every beat, the horns carry the motif over everything
      { name: 'WHITE', bars: 8, build: () => [
        ...anvil(0, 8, true, 'ff'), ...voices(0, 'f'), ...seq('ff ' + HORNS, 'horn', 0, BRASS),
        ...drums('8...6...8...6.66', 'taiko', 0, 8, { v: 0.45 }), ...drums('9.......9.......', 'odaiko', 0, 8, { v: 0.45 }),
        ...arp(mids(A), [0, 1, 2, 3, 2, 1, 2, 3], 'vlnspic', 0, { every: 2, dyn: 'mf', oct: 2 }),
        ...pads(lows(A), 'tuba', 0, { dyn: 'mf', swell: 0, attack: 0.1, oct: 1 }),
        hit('crash', 1, 0, 0, 'f'), hit('crash', 0, 4, 0, 'mf'), hit('timp', 3, 7, 0, 'ff'),
      ] },
    ],
  };
}
})();
