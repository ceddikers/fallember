'use strict';
// THE ELITES' OWN THEMES (v0.64.1, docs/plan/09-music.md 3c). The user: "make sure rivals, bosses, etc. all have their
// own music". Until now every elite shared "Cinder and Bone" (elite.js), and the Wardens the Abbey's "Bronze and
// Lantern". Elites are short fights, so each has one song and no second phase. Each carries the ember motif (3 2 1, down
// to 5) once, in its own key.
//
//   elite-ogre     "The Nailed Club"     D minor, 4/4, 126: the Road Ogre. A lumbering tune on bassoon and tuba over
//                                        giant-drum footsteps, the club landing on every fourth bar (trombones,
//                                        crash, timpani); then the horns stand up to him with the motif.
//   elite-stag     "The Frost Crown"     B minor, 6/8, 132: the White Stag. A gallop on shime and spiccato violins,
//                                        the mist's shakuhachi singing; the glockenspiel adds a glint every bar as
//                                        the crown grows; in "The Hollow Herd" the choir of the dead herd comes in
//                                        over the Neapolitan C, and the crown shatters down the bells.
//   elite-roof     "Out of Reach"        C-sharp minor, 4/4, 112: the Thing on the Roof. Pizzicato creeping, drips
//                                        on the glockenspiel, an organ pedal in the dark, a high violin cluster for
//                                        its six eyes and a viola swinging on a half step as it hangs; then
//                                        "Brought Down": it crashes, and the horns and taiko go at it.
//   elite-wardens  "Two Bells, One Rhythm"  F minor, 4/4, 132: the Bell Wardens. The great bell (tubular bells and
//                                        the horn) calls in the first half of each bar, the hand bells (glockenspiel
//                                        and flute) answer in the second; in "In Tune" they ring together, in
//                                        unison with the choir, warmer, for the healer they raised.
(() => {
const { seq, arp, pads, drums, hit } = Mu;
const BRASS = { attack: 0.04, release: 0.35, vib: 6 };
const chordsOf = CH => ({ lows: hs => hs.map(h => CH[h][0]), mids: hs => hs.map(h => CH[h][1]) });

// ------------------------------------------------------------------ the Road Ogre
{
  const CH = { Dm: ['D2', 'A2 D3 F3'], Eb: ['Eb2', 'G2 Bb2 Eb3'], Bb: ['Bb1', 'F2 Bb2 D3'], A: ['A1', 'A2 C#3 E3'], Gm: ['G1', 'G2 Bb2 D3'],
    F: ['F1', 'F2 A2 C3'], C: ['C2', 'G2 C3 E3'] };
  const { lows, mids } = chordsOf(CH);
  // his footsteps: the giant drum on one and three, the bass drum under them
  const steps = (bar, bars, v = 1) => [
    ...drums('9.......7.......', 'odaiko', bar, bars, { v: 0.55 * v }),
    ...drums('8.......6.......', 'bdrum', bar, bars, { v: 0.45 * v }),
    ...drums('....3.......3..2', 'taiko', bar, bars, { v: 0.35 * v }),
  ];
  // the club landing: a low brass stab with everything behind it, on the downbeat of a bar
  const club = (bar, ch, dyn = 'ff') => [
    ...seq(`${dyn} ${CH[ch][1].split(' ').join('+')}.3 r.13`, 'tbnstac', bar, {}), ...seq(`${dyn} ${CH[ch][0]}.3 r.13`, 'tubastac', bar, {}),
    hit('crash', 1, bar, 0, 'f'), hit('timp', 3, bar, 0, 'ff'), hit('odaiko', 1, bar, 0, 'ff'),
  ];
  const A = ['Dm', 'Eb', 'Dm', 'A', 'Dm', 'Bb', 'Gm', 'A'];
  // bar 3: the motif in D minor, F E D down to A, from the ogre himself
  const TUNE = 'D3.4 D3.2 F3.2 A3.6 G3.2 | Eb3.6 D3.2 Eb3.4 G3.4 | F3.4 E3.2 D3.2 A2.8 | C#3.4 E3.4 A3.8 | '
    + 'D3.4 D3.2 F3.2 A3.6 Bb3.2 | Bb3.6 A3.2 F3.4 D3.4 | G3.4 Bb3.4 D4.4 Bb3.4 | A3.8 E3.4 C#3.4';
  const B = ['Bb', 'F', 'Gm', 'Dm', 'Bb', 'C', 'A', 'A'];
  // the horns stand up to him: the motif high, then climbing
  const HORNS = 'F4.6 E4.2 D4.4 A3.4 | C4.4 F4.4 A4.8 | Bb4.6 A4.2 G4.4 D4.4 | F4.12 r.4 | '
    + 'D5.6 C5.2 Bb4.4 F4.4 | E4.4 G4.4 C5.8 | C#5.6 D5.2 E5.4 C#5.4 | A4.16';
  SONGS['elite-ogre'] = {
    title: 'ELITE · THE ROAD OGRE', name: 'The Nailed Club', info: 'D minor · 4/4 · 126 bpm · bassoon and tuba, giant drum, trombones, horns, spiccato strings',
    bpm: 126, barLen: 16, loop: 1, hard: true, cut: true, gain: 1.3,   // low winds and brass read quiet
    mix: { bassoon: 0.42, tuba: 0.36, tubastac: 0.38, tbn: 0.3, tbnstac: 0.38, horn: 0.4, cb: 0.32, cbspic: 0.34, vcspic: 0.3, vlnspic: 0.2,
      odaiko: 0.42, bdrum: 0.3, taiko: 0.3, crash: 0.24, timp: 0.42, timproll: 0.34, gmoohs: 0.22 },
    sections: [
      // he comes up the road: footsteps getting louder, the low D under them, then the club
      { name: 'FOOTSTEPS', bars: 2, build: () => [
        ...drums('7.......7.......|8.......9...9.9.', 'odaiko', 0, 2, { v: 0.5 }), ...seq('pp D1+D2.32<', 'tuba', 0, { attack: 0.4 }),
        hit('timproll', 0, 1, 0, 'mf'),
      ] },
      { name: 'THE NAILED CLUB', bars: 8, build: () => [
        ...steps(0, 8), ...club(0, 'Dm'), ...club(3, 'A', 'f'), ...club(7, 'A'),
        ...seq('f ' + TUNE, 'bassoon', 0, { attack: 0.05, release: 0.3 }),
        ...seq('mf ' + TUNE, 'tuba', 0, { ...BRASS, oct: -1, v: 0.8 }),
        ...pads(lows(A), 'cb', 0, { dyn: 'mp', swell: 0, attack: 0.1, oct: 1 }),
        ...arp(mids(A), [0, -1, 1, -1, 2, -1, 1, -1], 'vcspic', 0, { every: 2, dyn: 'mp' }),
      ] },
      { name: 'STANDING UP TO HIM', bars: 8, build: () => [
        ...steps(0, 8, 0.85), ...club(0, 'Bb', 'f'), ...club(4, 'Bb'),
        ...seq('f ' + HORNS, 'horn', 0, BRASS),
        ...seq('mf ' + HORNS, 'tbn', 0, { ...BRASS, oct: -1, v: 0.7 }),
        ...pads(mids(B), 'gmoohs', 0, { dyn: 'mp', swell: 1, attack: 0.3, release: 0.8, oct: 1 }),
        ...pads(lows(B), 'tuba', 0, { dyn: 'mp', swell: 0, attack: 0.1, oct: 1 }),
        ...arp(mids(B), [0, 1, 2, 3, 2, 1, 2, 3], 'vlnspic', 0, { every: 2, dyn: 'mp', oct: 2 }),
        ...drums('................|................|................|................|................|................|9.9.9.9.9.9.9.9.|9999999999999999', 'cbspic', 0, 8, { m: 'A1', v: 0.5 }),
        hit('timproll', 0, 6, 0, 'mf'),
      ] },
    ],
  };
}

// ------------------------------------------------------------------ the White Stag (6/8: twelve sixteenths a bar)
{
  const BL = { barLen: 12 };
  const CH = { Bm: ['B1', 'F#3 B3 D4'], G: ['G1', 'G3 B3 D4'], D: ['D2', 'F#3 A3 D4'], 'F#': ['F#1', 'F#3 A#3 C#4'], Em: ['E2', 'G3 B3 E4'],
    A: ['A1', 'A3 C#4 E4'], C: ['C2', 'G3 C4 E4'] };
  const { lows, mids } = chordsOf(CH);
  // the gallop: long-short-short hoofbeats twice a bar
  const gallop = (bar, bars, v = 1) => [
    ...drums('9.56..7.56..', 'shime', bar, bars, { ...BL, v: 0.4 * v }),
    ...drums('8.....6.....', 'taiko', bar, bars, { ...BL, v: 0.4 * v }),
  ];
  const hooves = (hs, bar, dyn = 'mp') => arp(mids(hs), [0, -1, 1, 2, -1, -1], 'vlnspic', bar, { ...BL, every: 2, dyn, oct: 1, hold: 1 });
  // the crown: one more glint each bar, high on the glockenspiel (a tine growing), up to five
  const crown = (hs, bar) => hs.flatMap((h, b) => {
    const ns = CH[h][1].split(' '), out = [];
    for (let i = 0; i <= Math.min(4, b); i++) out.push(...seq(`mp ${ns[i % 3]}.2`, 'glock', bar + b, { ...BL, oct: 2 }).map(e => ({ ...e, t: e.t + 1 + i * 2 })));
    return out;
  });
  const A = ['Bm', 'G', 'Em', 'F#', 'Bm', 'G', 'F#', 'F#'];
  // the mist's animal on shakuhachi; bar 5 the motif in B minor (D C-sharp B, down to F-sharp)
  const MIST = 'F#4.6 B4.3 A4.3 | G4.6 F#4.6 | E4.3 F#4.3 G4.3 A4.3 | F#4.12 | '
    + 'D5.4 C#5.2 B4.3 F#4.3 | G4.6 B4.6 | A#4.3 B4.3 C#5.3 E5.3 | F#5.9 C#5.3';
  const H = ['G', 'A', 'Bm', 'Bm', 'C', 'C', 'F#', 'F#'];
  // the Hollow Herd: horns and the choir of the dead herd, the Neapolitan C for the cold
  const HERD = 'B4.6 A4.3 G4.3 | A4.6 C#5.6 | D5.4 C#5.2 B4.6 | F#4.12 | '
    + 'E5.6 D5.3 C5.3 | G4.6 E5.6 | F#5.6 E5.3 C#5.3 | A#4.12';
  SONGS['elite-stag'] = {
    title: 'ELITE · THE WHITE STAG', name: 'The Frost Crown', info: 'B minor · 6/8 · 132 bpm · shakuhachi, harp, glockenspiel, spiccato violins, shime, horns, choir',
    bpm: 132, barLen: 12, loop: 1, hard: true, cut: true,
    mix: { gmshaku: 0.4, harp: 0.3, glock: 0.2, vlnspic: 0.24, vln: 0.3, vla: 0.22, vc: 0.3, cb: 0.3, horn: 0.38, tbn: 0.28, gmoohs: 0.28, gmchoir: 0.26,
      shime: 0.3, taiko: 0.32, timp: 0.4, timproll: 0.32, crash: 0.22, cym: 0.24, chime: 0.2 },
    sections: [
      // the mist: the harp turning, the first tine catching the light
      { name: 'IN THE MIST', bars: 2, build: () => [
        ...arp(mids(['Bm', 'F#']), [0, 1, 2, 3, 2, 1], 'harp', 0, { ...BL, every: 2, dyn: 'p' }),
        ...seq('pp B1+F#2.24<', 'cb', 0, { ...BL, attack: 0.4 }), hit('chime', 0, 0, 0, 'mp', BL), hit('cym', 0, 1, 0, 'p', BL),
      ] },
      { name: 'THE FROST CROWN', bars: 8, build: () => [
        ...gallop(0, 8), ...hooves(A, 0), ...crown(A, 0),
        ...seq('f ' + MIST, 'gmshaku', 0, { ...BL, attack: 0.06, release: 0.5, vib: 12, breath: 0.2 }),
        ...arp(mids(A), [0, 1, 2, 3, 2, 1], 'harp', 0, { ...BL, every: 2, dyn: 'mp', oct: -1 }),
        ...pads(lows(A), 'cb', 0, { ...BL, dyn: 'mp', swell: 0, attack: 0.1, oct: 1 }),
        hit('timp', 0, 0, 0, 'f', BL), hit('timp', 0, 4, 0, 'f', BL),
      ] },
      { name: 'THE HOLLOW HERD', bars: 8, build: () => [
        ...gallop(0, 8, 1.25), ...hooves(H, 0, 'mf'),
        ...seq('f ' + HERD, 'horn', 0, { ...BL, ...BRASS }),
        ...seq('mf ' + HERD, 'gmchoir', 0, { ...BL, attack: 0.15, release: 0.8, oct: -1 }),
        ...pads(mids(H), 'gmoohs', 0, { ...BL, dyn: 'mp', swell: 1, attack: 0.3, release: 0.9 }),
        ...pads(lows(H), 'tbn', 0, { ...BL, dyn: 'mp', swell: 0, attack: 0.1, oct: 1 }),
        ...pads(lows(H), 'cb', 0, { ...BL, dyn: 'mf', swell: 0, attack: 0.1, oct: 1 }),
        hit('crash', 0, 0, 0, 'f', BL), hit('timproll', 0, 3, 0, 'mf', BL), hit('timproll', 0, 6, 0, 'f', BL),
        // the crown shatters: the glockenspiel and harp fall from the top, and the bar ends on a crash
        ...seq("f F#6.1 E6.1 D6.1 C#6.1 B5.1 A#5.1 F#5.1 E5.1 D5.1 C#5.1 B4.1 A#4.1", 'glock', 7, BL),
        ...seq("mf F#5.1 E5.1 D5.1 C#5.1 B4.1 A#4.1 F#4.1 E4.1 D4.1 C#4.1 B3.1 A#3.1", 'harp', 7, BL),
        hit('crash', 1, 7, 11, 'f', BL),
      ] },
    ],
  };
}

// ------------------------------------------------------------------ the Thing on the Roof
{
  const CH = { 'C#m': ['C#2', 'G#3 C#4 E4'], A: ['A1', 'A3 C#4 E4'], 'G#': ['G#1', 'G#3 B#3 D#4'], D: ['D2', 'A3 D4 F#4'], 'F#m': ['F#1', 'F#3 A3 C#4'],
    E: ['E2', 'G#3 B3 E4'] };
  const { lows, mids } = chordsOf(CH);
  // drips: single glockenspiel notes at odd places, never on the beat
  const drips = (bar, bars) => drums('...5.......3....|..........4...2.|.....4..........|.3.......5......', 'glock', bar, bars, { m: 'G#6', v: 0.5 });
  // it hangs and sways: a viola swinging on a half step, slow
  const sway = (bar, bars) => { const out = []; for (let b = 0; b < bars; b++) out.push(...seq('pp C#4.8< D4.8>', 'vla', bar + b, { attack: 0.3, release: 0.5 })); return out; };
  const A = ['C#m', 'C#m', 'A', 'G#', 'C#m', 'D', 'G#', 'G#'];
  // the creeping line on bassoon; bar 1 the motif in C-sharp minor (E D-sharp C-sharp, down to G-sharp)
  const CREEP = 'E3.6 D#3.2 C#3.4 G#2.4 | r.4 A2.4 B2.4 C#3.4 | E3.6 F#3.2 E3.4 C#3.4 | B#2.12 r.4 | '
    + 'E3.6 D#3.2 C#3.4 G#2.4 | D3.8 F#3.4 A3.4 | G#3.6 F#3.2 E3.4 D#3.4 | B#2.16';
  const B = ['F#m', 'G#', 'C#m', 'A', 'D', 'E', 'G#', 'G#'];
  // brought down: the horns go at it, the motif now in F-sharp minor
  const DOWN = 'A4.6 G#4.2 F#4.4 C#4.4 | B#4.4 D#5.4 G#5.8 | G#5.6 F#5.2 E5.4 C#5.4 | E5.4 C#5.4 A4.8 | '
    + 'F#5.6 E5.2 D5.4 A4.4 | G#4.4 B4.4 E5.8 | D#5.6 C#5.2 B#4.8 | G#4.16';
  SONGS['elite-roof'] = {
    title: 'ELITE · THE THING ON THE ROOF', name: 'Out of Reach', info: 'C-sharp minor · 4/4 · 112 bpm · pizzicato, bassoon, organ pedal, high violins, glockenspiel · then horns and taiko',
    bpm: 112, barLen: 16, loop: 1, hard: true, cut: true,
    mix: { vcpizz: 0.4, bassoon: 0.42, organped: 0.26, vln: 0.18, vla: 0.22, glock: 0.16, marimba: 0.3, cb: 0.3, horn: 0.4, tbn: 0.3, tuba: 0.3,
      vlnspic: 0.22, vcspic: 0.3, taiko: 0.38, snare: 0.2, bdrum: 0.3, crash: 0.26, timp: 0.42, timproll: 0.34, gong: 0.3, gmoohs: 0.22 },
    sections: [
      // the dark of the mine: the pedal, a drip, its six eyes opening one by one far up
      { name: 'THE DARK ABOVE', bars: 2, build: () => [
        ...seq('pp C#2.32<', 'organped', 0, { attack: 0.6 }), ...drips(0, 2),
        ...seq('pp G#5.16~ | G#5.16', 'vln', 0, { attack: 0.8 }), ...seq('pp A5.24', 'vln', 0, { attack: 0.8 }).map(e => ({ ...e, t: e.t + 8 })),
        hit('gong', 0, 1, 8, 'p'),
      ] },
      { name: 'OUT OF REACH', bars: 8, build: () => [
        ...pads(lows(A), 'organped', 0, { dyn: 'p', swell: 0, attack: 0.3, oct: 0 }),
        ...arp(mids(A), [0, -1, 1, -1, 0, 2, -1, 1], 'vcpizz', 0, { every: 2, dyn: 'mf', oct: -1 }),
        ...seq('mf ' + CREEP, 'bassoon', 0, { attack: 0.06, release: 0.4 }),
        ...sway(0, 8), ...drips(0, 8),
        ...pads(['G#5 A5', null, null, null, 'G#5 A5', null, null, null], 'vln', 0, { dyn: 'pp', per: 1, attack: 1, swell: 1 }),
        ...drums('................|................|................|9...............', 'taiko', 0, 8, { v: 0.4 }),
        hit('timp', 0, 3, 0, 'mf'), hit('timp', 0, 7, 0, 'mf'), hit('timproll', 0, 7, 8, 'mp'),
      ] },
      { name: 'BROUGHT DOWN', bars: 8, build: () => [
        hit('crash', 1, 0, 0, 'ff'), hit('gong', 0, 0, 0, 'f'), hit('timp', 3, 0, 0, 'ff'),
        ...drums('9..6..7.9..6.67.', 'taiko', 0, 8, { v: 0.5 }), ...drums('9.......7.......', 'bdrum', 0, 8, { v: 0.45 }), ...drums('....6.......6.43', 'snare', 0, 8, { v: 0.3 }),
        ...seq('f ' + DOWN, 'horn', 0, BRASS),
        ...seq('mf ' + DOWN, 'tbn', 0, { ...BRASS, oct: -1, v: 0.7 }),
        ...arp(mids(B), [0, 1, 2, 1, 0, 1, 2, 3], 'vcspic', 0, { every: 2, dyn: 'mf', oct: -1 }),
        ...arp(mids(B), [0, 1, 2, 3, 2, 1, 2, 3], 'vlnspic', 0, { every: 2, dyn: 'mp', oct: 1 }),
        ...pads(lows(B), 'tuba', 0, { dyn: 'mf', swell: 0, attack: 0.08, oct: 1 }),
        ...pads(mids(B), 'gmoohs', 0, { dyn: 'mp', swell: 1, attack: 0.3, release: 0.8 }),
        hit('crash', 0, 4, 0, 'f'), hit('timproll', 0, 6, 0, 'mf'), hit('timp', 3, 7, 8, 'f'),
      ] },
    ],
  };
}

// ------------------------------------------------------------------ the Bell Wardens
{
  const CH = { Fm: ['F2', 'F3 Ab3 C4'], Db: ['Db2', 'F3 Ab3 Db4'], Eb: ['Eb2', 'G3 Bb3 Eb4'], C: ['C2', 'E3 G3 C4'], Bbm: ['Bb1', 'F3 Bb3 Db4'],
    Ab: ['Ab1', 'Ab3 C4 Eb4'], Gb: ['Gb1', 'Gb3 Bb3 Db4'] };
  const { lows, mids } = chordsOf(CH);
  // the great bell tolls the root on one; the hand bells answer on the off-beats of the second half
  const great = (hs, bar, dyn = 'mf') => arp(lows(hs), [0, -1, -1, -1, -1, -1, -1, -1], 'gmtubes', bar, { every: 2, dyn, oct: 2, hold: 12 });
  const hand = (hs, bar, dyn = 'mp') => arp(mids(hs), [-1, -1, -1, -1, 2, 1, 3, 2], 'glock', bar, { every: 2, dyn, oct: 1, hold: 2 });
  const A = ['Fm', 'Ab', 'Bbm', 'C', 'Fm', 'Gb', 'Ab', 'C'];
  // the tall one calls in each bar's first half (horn; bar 1 the motif in F minor, A-flat G F, down to C in the flute)
  const CALL = 'Ab4.3 G4.1 F4.4 r.8 | Ab4.3 Bb4.1 C5.4 r.8 | Db5.3 C5.1 Bb4.4 r.8 | G4.3 F4.1 E4.4 r.8 | '
    + 'Ab4.3 G4.1 F4.4 r.8 | Gb4.3 Ab4.1 Bb4.4 r.8 | C5.3 Bb4.1 Ab4.4 r.8 | G4.8 r.8';
  // the quick one answers in the second half (flute)
  const ANSWER = 'r.8 C5.2 Bb4.2 Ab4.2 G4.2 | r.8 Eb5.2 Db5.2 C5.2 Ab4.2 | r.8 F5.2 Eb5.2 Db5.2 Bb4.2 | r.8 C5.2 Bb4.2 G4.2 E4.2 | '
    + 'r.8 C5.2 Bb4.2 Ab4.2 F4.2 | r.8 Db5.2 C5.2 Bb4.2 Gb4.2 | r.8 Eb5.2 Db5.2 C5.2 Ab4.2 | r.8 E5.2 F5.2 G5.2 E5.2';
  const B = ['Db', 'Eb', 'Fm', 'Fm', 'Bbm', 'C', 'Fm', 'C'];
  // in tune: both together, the motif at its top in bar 3
  const DUET = 'F5.6 Eb5.2 Db5.4 Ab4.4 | G4.4 Bb4.4 Eb5.8 | Ab5.6 G5.2 F5.4 C5.4 | F5.12 r.4 | '
    + 'Db5.6 C5.2 Bb4.4 F4.4 | E4.4 G4.4 C5.8 | Ab4.6 G4.2 F4.4 Ab4.4 | G4.16';
  SONGS['elite-wardens'] = {
    title: 'ELITE · THE BELL WARDENS', name: 'Two Bells, One Rhythm', info: 'F minor · 4/4 · 132 bpm · tubular bells and horn call, glockenspiel and flute answer · together: choir, organ',
    bpm: 132, barLen: 16, loop: 1, hard: true, cut: true,
    mix: { gmtubes: 0.3, glock: 0.2, horn: 0.4, flute: 0.32, oboe: 0.3, organ: 0.16, organped: 0.24, gmchoir: 0.28, gmoohs: 0.24, vcspic: 0.3, cbspic: 0.32,
      vln: 0.3, cb: 0.3, taiko: 0.32, bdrum: 0.28, wood: 0.24, timp: 0.4, timproll: 0.32, crash: 0.22, cym: 0.24, rin: 0.24 },
    sections: [
      // the two bells, one after the other, then together
      { name: 'TWO BELLS', bars: 2, build: () => [
        ...seq('f F2.8 r.8', 'gmtubes', 0, { oct: 2 }), ...seq('mf r.8 C5.2 Ab4.2 F4.4', 'glock', 0, { oct: 1 }),
        ...seq('f F2+C3.16', 'gmtubes', 1, { oct: 2 }), ...seq('mf F4+Ab4+C5.4 r.12', 'glock', 1, { oct: 1 }), hit('rin', 2, 1, 0, 'mf'),
        ...seq('pp F1.32<', 'organped', 0, { attack: 0.5 }),
      ] },
      { name: 'CALL AND ANSWER', bars: 8, build: () => [
        ...great(A, 0), ...hand(A, 0),
        ...seq('f ' + CALL, 'horn', 0, BRASS),
        ...seq('mf ' + ANSWER, 'flute', 0, { attack: 0.03, release: 0.3 }),
        ...arp(lows(A), [0, -1, 0, 0, -1, 0, 0, -1], 'cbspic', 0, { every: 2, dyn: 'mf', oct: 1 }),
        ...arp(mids(A), [0, 1, 2, 1, 0, 1, 2, 1], 'vcspic', 0, { every: 2, dyn: 'mp', oct: -1 }),
        ...pads(lows(A), 'organped', 0, { dyn: 'p', swell: 0, attack: 0.2 }),
        ...drums('9.....5.....6...|9.....5...5.6...', 'taiko', 0, 8, { v: 0.4 }), ...drums('....5.......5...', 'wood', 0, 8, { v: 0.3 }),
        hit('timp', 0, 0, 0, 'f'), hit('timp', 0, 4, 0, 'f'), hit('timproll', 0, 7, 0, 'mf'),
      ] },
      { name: 'IN TUNE', bars: 8, build: () => [
        ...great(B, 0, 'f'), ...arp(mids(B), [0, 1, 2, 1, 2, 1, 3, 2], 'glock', 0, { every: 2, dyn: 'mp', oct: 1, hold: 2 }),
        ...seq('f ' + DUET, 'horn', 0, BRASS),
        ...seq('mf ' + DUET, 'flute', 0, { attack: 0.04, release: 0.4, oct: 1, vib: 10 }),
        ...seq('mf ' + DUET, 'gmchoir', 0, { attack: 0.15, release: 0.8, oct: -1 }),
        ...pads(mids(B), 'organ', 0, { dyn: 'mp', swell: 1, attack: 0.2 }),
        ...pads(lows(B), 'cb', 0, { dyn: 'mf', swell: 0, attack: 0.1, oct: 1 }),
        ...drums('9.....6.9.....6.', 'taiko', 0, 8, { v: 0.45 }), ...drums('9.......7.......', 'bdrum', 0, 8, { v: 0.4 }),
        hit('crash', 0, 0, 0, 'f'), hit('rin', 1, 4, 0, 'mf'), hit('timproll', 0, 6, 0, 'mf'), hit('timp', 3, 7, 8, 'f'),
      ] },
    ],
  };
}
})();
