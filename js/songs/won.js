'use strict';
// WON · "Embers Rise" and FALLEN · "Ashes" (v0.23.0, docs/plan/09-music.md). Each plays once over a fight's end.
// Final Fantasy crowns every win with a fanfare. hyuugame's is its own (not the series' notes or rhythm): the ember
// motif turned upside down so it climbs (5 1 2 3), a turn through A-flat, the heroic flat-six, flat-seven, one
// cadence (C-flat, D-flat, E-flat), and the harp signature falling away over the held chord.
// A lost fight gets FFX's way with grief: one piano, the ember motif slowly in C minor, ending on the dominant,
// unresolved.
(() => {
const { seq, arp, pads, hit } = Mu;
const BRASS = { attack: 0.03, release: 0.6, vib: 8 };

SONGS.won = {
  title: 'WON', name: 'Embers Rise', info: 'E-flat major · 4/4 · 112 bpm · trumpets, horns, trombones, tuba, strings, harp, timpani, cymbals · plays once',
  bpm: 112, barLen: 16, loop: 0, once: true, hard: true, cut: true,
  mix: { tpt: 0.36, horn: 0.34, tbn: 0.32, tuba: 0.3, vln: 0.32, vla: 0.24, vc: 0.28, cb: 0.3, harp: 0.34, timp: 0.42, timproll: 0.36, cym: 0.3, crash: 0.28, glock: 0.2 },
  sections: [
    { name: 'FANFARE', bars: 4, build: () => [
      ...seq('f Bb4.3 Eb5.1 F5.4 G5.8 | Ab5.4 G5.2 F5.2 Eb5.4 C5.4 | Eb5.8 F5.8 | G5.16', 'tpt', 0, BRASS),
      ...seq('mf G4.3 Bb4.1 C5.4 Eb5.8 | C5.4 Eb5.2 C5.2 C5.4 Ab4.4 | Cb5.8 Db5.8 | Eb5.16', 'horn', 0, BRASS),
      ...seq('mf Eb3+Bb3.16 | Ab2+Eb3.16 | Cb3+Gb3.8 Db3+Ab3.8 | Eb3+Bb3.16', 'tbn', 0, BRASS),
      ...seq('mf Eb2.16 | Ab1.16 | Cb2.8 Db2.8 | Eb2.16', 'tuba', 0, BRASS),
      ...pads(['G3 Bb3 Eb4', 'Ab3 C4 Eb4', null, 'G3 Bb3 Eb4'], 'vla', 0, { dyn: 'mp', swell: 0, attack: 0.1 }),
      ...seq('r.16 | r.16 | mf Cb4+Eb4+Gb4.8 Db4+F4+Ab4.8 | f Eb4+G4+Bb4.16', 'vln', 0, { attack: 0.08, release: 0.8, vib: 12 }),
      ...seq('mp Eb2.16 | Ab1.16 | Cb2.8 Db2.8 | Eb2.16', 'cb', 0, { attack: 0.05, release: 1 }),
      hit('timp', 2, 0, 0, 'f'), hit('timp', 3, 1, 0, 'mf'), hit('timproll', 1, 2, 0, 'mf'), hit('timp', 4, 3, 0, 'ff'), hit('crash', 1, 3, 0, 'f'),
    ] },
    { name: 'EMBERS', bars: 2, build: () => [
      // the harp signature, falling away over the held chord; the glockenspiel catches the last light
      ...arp(['Eb5 G5 Bb5', 'Eb4 G4 Bb4'], [3, 2, 1, 0, 2, 1, 0, -1], 'harp', 0, { every: 2, dyn: 'mp', hold: 6 }),
      ...pads(['Eb3 G3 Bb3 Eb4'], 'vla', 0, { dyn: 'p', swell: -1, per: 2, attack: 0.1, release: 2 }),
      ...pads(['Eb2'], 'cb', 0, { dyn: 'p', swell: -1, per: 2, release: 2 }),
      ...seq('r.16 | mp Bb6.8 Eb7.8', 'glock', 0, { release: 3 }),
      hit('cym', 0, 0, 0, 'mp'),
    ] },
  ],
};

SONGS.fallen = {
  title: 'FALLEN', name: 'Ashes', info: 'C minor · 4/4 · 60 bpm · solo piano · plays once',
  bpm: 60, barLen: 16, loop: 0, once: true, cut: true, in: 0.2,
  mix: { piano: 0.9 },
  sections: [
    { name: 'ASHES', bars: 5, build: () => [
      ...seq('r.2 mp Eb5.6 D5.2 C5.2 G4.4 | Ab4.8 G4.8 | F4.4 Eb4.4 D4.8> | p Eb4.6 D4.2 C4.4 B3.4 | D4.16>', 'piano', 0, { release: 2 }),
      ...arp(['C3 G3 Eb4', 'Ab2 Eb3 C4', 'F2 C3 Ab3', 'G2 D3 F3'], [0, 1, 2, 1], 'piano', 0, { every: 2, dyn: 'pp', hold: 4 }),
      ...seq('pp G2+D3+G3.16', 'piano', 4, { release: 3 }),
    ] },
  ],
};
})();
