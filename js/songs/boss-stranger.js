'use strict';
// BOSS · THE STRANGER (v0.57.5, the user: "make sure rivals, bosses, etc. all have their own music"). Until now his
// fight played the shared boss song; his scenes have "The Lantern Man" (js/songs/story.js), a polite waltz that
// isn't sure of him. This is that waltz drawn as a weapon: still in 3/4, still his.
// Phase 1, "A Waltz by Lamplight": F minor, 3/4, 168 (felt in one). The harpsichord takes the waltz's two and three
// over a pizzicato one, and the viola keeps the Lantern Man's line sliding down by half steps, the kind line that
// sounds a little wrong. The cello sings his tune bent into minor (A-flat G F, down to C: the ember motif from "First
// Light", the shape his own theme was built on), the music box echoing it high and sweet as if nothing were wrong.
// In the B half the choir and organ hold the motif slow and wide while the violins saw at the waltz under it.
// Phase 2, "Lanterns Out": from his second phase (js/music.js), a half step higher and faster. The rise, the impact,
// then his tune on horns and trombones, the choir shouting the motif, the music box gone.
(() => {
const { seq, arp, pads, drums, hit, rise, impact } = Mu;
const B = { barLen: 12 };
const BRASS = { ...B, attack: 0.04, release: 0.35, vib: 6 };

const CH = {
  Fm: ['F1', 'F3 Ab3 C4'], 'Fm/E': ['E1', 'E3 Ab3 C4'], Db: ['Db2', 'F3 Ab3 Db4'], Bbm: ['Bb1', 'F3 Bb3 Db4'],
  C: ['C2', 'E3 G3 C4'], Gb: ['Gb1', 'Gb3 Bb3 Db4'], Ab: ['Ab1', 'Eb3 Ab3 C4'],
};
const mids = hs => hs.map(n => CH[n][1]), lows = hs => hs.map(n => CH[n][0]);
// the waltz: the bass on one (pizzicato and basses), the harpsichord's chord on two and three
const waltz = (hs, tr = 0, dyn = 'mf') => [
  ...arp(lows(hs), [0, -1, -1, -1, -1, -1], 'vcpizz', 0, { ...B, every: 2, dyn, oct: 1, hold: 3, tr }),
  ...arp(lows(hs), [0, -1, -1, -1, -1, -1], 'cb', 0, { ...B, every: 2, dyn, oct: 1, hold: 3, tr }),
  ...hs.flatMap((h, b) => [4, 8].map(s => CH[h][1].split(' ').map(n => ({ t: b * 12 + s, inst: 'gmharpsi', m: Mu.midi(n) + 12 + tr, len: 2, v: Mu.DYN[dyn], swell: 0, o: {} }))).flat()),
];
// the drums in three: a timpani one, a tick on two and three; phase 2 adds the big drums
const kit = (bars, p2) => [
  ...drums('9...........|8...........', 'timp', 0, bars, { ...B, v: 0.45 }),
  ...drums('....4...5...|....4...5.3.', 'snare', 0, bars, { ...B, v: 0.3 }),
  ...drums('7...........', 'bdrum', 0, bars, { ...B, v: 0.45 }),
  ...(p2 ? drums('9.......6...|9...5...6.6.', 'taiko', 0, bars, { ...B, v: 0.5 }) : []),
];

const A = ['Fm', 'Db', 'Bbm', 'C', 'Fm', 'Db', 'Gb', 'C'];
// his tune bent into minor (the Lantern Man's B half), ending up into the turn
const TUNE = 'Ab4.6 G4.2 F4.4 | C4.4 B3.4 C4.4 | Db4.6 C4.2 Bb3.4 | E4.8 C4.4 | F4.4 Ab4.4 C5.4 | Db5.6 C5.2 Ab4.4 | Gb4.6 F4.2 Db4.4 | E4.6 G4.2 Bb4.4';
// the inner line sliding down by half steps
const SLIDE = 'C4.12 | B3.12 | Bb3.12 | A3.12 | Ab3.12 | G3.12 | Gb3.12 | E3.12';
const BB = ['Db', 'Ab', 'Bbm', 'Fm', 'Gb', 'Db', 'C', 'C'];
// the motif, slow and wide (A-flat G F, down to C), then answered
const MOTIF = 'Ab4.12 | G4.8 F4.4 | F4.12 | C4.12 | Db4.12 | F4.8 Ab4.4 | G4.12 | E4.12';

const MIX = { gmharpsi: 0.3, vcpizz: 0.34, cb: 0.3, vla: 0.24, vc: 0.42, gmmbox: 0.16, horn: 0.38, tbn: 0.32, tuba: 0.28, vlaspic: 0.3,
  gmchoir: 0.3, organ: 0.16, timp: 0.4, timproll: 0.34, snare: 0.2, bdrum: 0.28, crash: 0.24, cym: 0.26, gong: 0.3, taiko: 0.3, odaiko: 0.34 };

const sectionA = (tr, p2) => [
  ...waltz(A, tr, p2 ? 'f' : 'mf'), ...kit(8, p2),
  ...seq('mp ' + SLIDE, 'vla', 0, { ...B, attack: 0.3, release: 0.8, vib: 8, tr }),
  ...(p2 ? [...seq('ff ' + TUNE, 'horn', 0, { ...BRASS, tr, oct: 1 }), ...seq('f ' + TUNE, 'tbn', 0, { ...BRASS, tr })]
         : [...seq('f ' + TUNE, 'vc', 0, { ...B, attack: 0.08, release: 0.6, vib: 14, tr }), ...seq('p ' + TUNE, 'gmmbox', 0, { ...B, oct: 2, tr })]),
  ...(p2 ? pads(mids(A), 'organ', 0, { ...B, dyn: 'p', swell: 0, attack: 0.1, oct: 1, tr }) : []),
  hit('cym', 0, 0, 0, 'mp', B), hit('timproll', 0, 3, 6, 'mp', B), hit('timproll', 0, 7, 6, 'mf', B),
];
const sectionB = (tr, p2) => [
  ...waltz(BB, tr, 'f'), ...kit(8, p2),
  ...arp(mids(BB), [0, 1, 2, 1, 2, 1], 'vlaspic', 0, { ...B, every: 2, dyn: p2 ? 'f' : 'mf', oct: 1, tr }),
  ...seq((p2 ? 'ff ' : 'f ') + MOTIF, 'gmchoir', 0, { ...B, attack: 0.3, release: 0.9, oct: 1, tr }),
  ...pads(mids(BB), 'organ', 0, { ...B, dyn: p2 ? 'mf' : 'mp', swell: 1, attack: 0.4, release: 1, tr }),
  ...(p2 ? seq('f ' + MOTIF, 'tbn', 0, { ...BRASS, tr }) : []),
  ...pads(lows(BB), 'tuba', 0, { ...B, dyn: 'mf', swell: 0, attack: 0.05, oct: 1, tr }),
  hit('crash', 0, 0, 0, 'f', B), hit('timp', 2, 4, 0, 'f', B), hit('timproll', 0, 7, 0, 'f', B),
];

SONGS['boss-stranger'] = {
  title: 'BOSS · THE STRANGER', name: 'A Waltz by Lamplight', info: 'F minor · 3/4 · 168 bpm · harpsichord waltz, pizzicato, viola, solo cello, music box, choir, organ · phase 2: Lanterns Out',
  bpm: 168, barLen: 12, loop: 1, hard: true, cut: true, p2: 'boss-stranger-2', mix: MIX, gain: 1.3,
  sections: [
    // the lamp: his music box, sweet, in A-flat, and then the floor drops out from under it
    { name: 'THE LAMP', bars: 2, build: () => [...seq('p Eb6.4 Ab6.4 C7.4 | Bb6.6 r.6', 'gmmbox', 0, B), hit('timproll', 0, 1, 0, 'mp', B), ...seq('mf F1+F2.6>', 'cb', 1, { ...B, release: 1 })] },
    { name: 'A WALTZ BY LAMPLIGHT', bars: 8, build: () => sectionA(0, false) },
    { name: 'THE MOTIF, HELD', bars: 8, build: () => sectionB(0, false) },
  ],
};

SONGS['boss-stranger-2'] = {
  title: 'BOSS · THE STRANGER · PHASE 2', name: 'Lanterns Out', info: 'F-sharp minor · 3/4 · 180 bpm · horns and trombones, harpsichord, choir, organ, taiko',
  bpm: 180, barLen: 12, loop: 1, hard: true, mix: { ...MIX, vctrem: 0.28, vc: 0.3, vln: 0.3 }, gain: 1.3,
  rise: { bars: 2, build: () => rise('F#2', 2, B) },
  sections: [
    { name: 'IMPACT', bars: 1, build: () => [...impact('F#2', 0, B), ...seq('ff F#3+A3+C#4.12>', 'gmchoir', 0, { ...B, attack: 0.1, release: 1 })] },
    { name: 'LANTERNS OUT', bars: 8, build: () => sectionA(1, true) },
    { name: 'THE MOTIF, SHOUTED', bars: 8, build: () => sectionB(1, true) },
  ],
};
})();
