'use strict';
// In the game since v0.53.x: any fight the Hunter drops into (js/act2.js); phase 2 from her half health (js/music.js).
// BOSS · THE DUSKWING (the wyvern of js/wyvern.js, approved 2026-12-05, should it ever be a boss). A placeholder
// theme, 2026-12-05; not in the game yet (tools/music.html plays it).
// Phase 1, "Wings at Dusk": G minor in 3/4, so every bar is one wingbeat: the downstroke lands on the first beat
// (odaiko, timpani, the basses) and the strings lift on beats two and three. The horns sing a broad theme that
// climbs like something gaining height; in the B section the violins swoop up and down the scale while the
// trumpet takes the theme higher.
// Phase 2, "Into the Storm": the same music a half step higher (A-flat minor) and faster, as FFXIV does: the wings
// beat on every beat now, the choir enters, snare rolls, and the swoops never stop.
(() => {
const { seq, arp, pads, drums, hit, rise, impact } = Mu;
const B = { barLen: 12 };
const HORN = { ...B, attack: 0.1, release: 0.6, vib: 10 };
const TPT = { ...B, attack: 0.05, release: 0.4, vib: 8 };

// in G minor; phase 2 plays them all a half step up (tr: 1)
const CH = {
  'Gm': ['G1', 'G3 Bb3 D4'], 'Eb': ['Eb2', 'G3 Bb3 Eb4'], 'Cm': ['C2', 'G3 C4 Eb4'], 'D': ['D2', 'F#3 A3 D4'], 'F': ['F1', 'F3 A3 C4'],
};
const mids = hs => hs.map(n => CH[n][1]), lows = hs => hs.map(n => CH[n][0]);
// a wingbeat a bar: the basses and a drum on the downstroke, the violas lifting on two and three
const wings = (hs, bar, tr = 0, every = false) => [
  ...arp(lows(hs), every ? [0, -1, 0, -1, 0, -1] : [0, -1, -1, -1, -1, -1], 'cbspic', bar, { ...B, every: 2, dyn: 'f', oct: 1, tr }),
  ...arp(lows(hs), every ? [0, -1, 0, -1, 0, -1] : [0, -1, -1, -1, -1, -1], 'vcspic', bar, { ...B, every: 2, dyn: 'f', oct: 2, tr }),
  ...arp(mids(hs), [-1, -1, 0, -1, 1, -1], 'vlaspic', bar, { ...B, every: 2, dyn: 'mp', tr }),
];
const beat = (bar, bars, every = false, v = 1) => [
  ...drums(every ? '9...7...7...' : '9...........', 'odaiko', bar, bars, { ...B, v: 0.55 * v }),
  ...drums(every ? '....5...5.33' : '........4...', 'taiko', bar, bars, { ...B, v: 0.45 * v }),
];
// the swoops: up the harmonic minor for a bar, down for the next
const SCALE = ['G4', 'A4', 'Bb4', 'C5', 'D5', 'Eb5', 'F#5', 'G5', 'A5', 'Bb5', 'C6', 'D6'];
const swoops = (bar, bars, tr = 0, dyn = 'mf') => {
  let s = '';
  for (let b = 0; b < bars; b++) s += (b ? ' | ' : '') + (b % 2 ? [...SCALE].reverse() : SCALE).map(n => n + '.1').join(' ');
  return seq(dyn + ' ' + s, 'vlnspic', bar, { ...B, tr });
};

const A = ['Gm', 'Gm', 'Eb', 'Eb', 'Cm', 'D', 'Gm', 'D'];
const WING = 'D4.4 G4.8 | A4.4 Bb4.4 D5.4 | Eb5.12 | D5.4 C5.4 Bb4.4 | C5.8 Eb5.4 | D5.8 C5.2 A4.2 | Bb4.4 A4.4 G4.4 | F#4.12';
const BS = ['Eb', 'F', 'D', 'Gm', 'Eb', 'F', 'D', 'D'];
const HIGH = 'G5.8 F5.4 | F5.4 A5.4 C6.4 | A5.12 | G5.4 Bb5.4 D5.4 | Eb5.4 G5.4 Bb5.4 | C6.8 A5.4 | F#5.12 | r.12';

const sectionA = (tr, p2) => [
  ...wings(A, 0, tr, p2), ...beat(0, 8, p2),
  ...seq((p2 ? 'ff ' : 'f ') + WING, 'horn', 0, { ...HORN, tr }),
  ...(p2 ? seq('f ' + WING, 'gmchoir', 0, { ...B, attack: 0.25, release: 0.9, vib: 10, tr }) : []),
  ...pads(mids(A), 'vla', 0, { ...B, dyn: 'p', swell: 0, attack: 0.2, tr }),
  hit('timp', 0, 0, 0, 'f', B), hit('timp', 0, 2, 0, 'f', B), hit('timp', 0, 4, 0, 'f', B), hit('timp', 1, 6, 0, 'f', B),
  hit('cym', 0, 3, 8, 'mp', B), hit('cym', 0, 7, 8, 'mp', B),
  ...(p2 ? drums('....3...3.33|5...3...3333', 'snare', 0, 8, { ...B, v: 0.4 }) : []),
];
const sectionB = (tr, p2) => [
  ...wings(BS, 0, tr, p2), ...beat(0, 8, p2, 0.9),
  ...swoops(0, p2 ? 8 : 7, tr, p2 ? 'f' : 'mf'),
  ...seq((p2 ? 'ff ' : 'f ') + HIGH, 'tpt', 0, { ...TPT, tr }),
  ...seq('mf ' + HIGH, 'horn', 0, { ...HORN, tr, oct: -1 }),
  ...(p2 ? pads(mids(BS), 'gmchoir', 0, { ...B, dyn: 'mf', swell: 1, attack: 0.3, release: 0.9, tr, oct: 1 }) : []),
  ...pads(lows(BS), 'tuba', 0, { ...B, dyn: 'mf', swell: 0, attack: 0.05, oct: 1, tr }),
  hit('crash', 0, 0, 0, 'f', B), hit('timproll', 0, 6, 0, 'mf', B), hit('timp', 2, 7, 0, 'f', B),
];

SONGS['boss-duskwing'] = {
  title: 'BOSS · THE DUSKWING', name: 'Wings at Dusk', info: 'placeholder · G minor · 3/4 · 168 bpm · horns, trumpet, swooping strings, odaiko, taiko, timpani · phase 2: Into the Storm',
  bpm: 168, barLen: 12, loop: 1, hard: true, cut: true, p2: 'boss-duskwing-2',
  mix: { horn: 0.38, tpt: 0.3, vlnspic: 0.28, vlaspic: 0.28, vcspic: 0.34, cbspic: 0.38, vla: 0.22, tuba: 0.3, odaiko: 0.42, taiko: 0.34, timp: 0.4, timproll: 0.34, cym: 0.28, crash: 0.26 },
  sections: [
    { name: 'A SHADOW OVERHEAD', bars: 2, build: () => [
      ...swoops(0, 2, 0, 'mp'),
      hit('cym', 1, 0, 0, 'mp', B), hit('odaiko', 0, 1, 8, 'f', B),
      ...seq('p G2+D3.24<', 'tuba', 0, { ...B, attack: 0.4 }),
    ] },
    { name: 'WINGS AT DUSK', bars: 8, build: () => sectionA(0, false) },
    { name: 'SWOOPS', bars: 8, build: () => sectionB(0, false) },
  ],
};

SONGS['boss-duskwing-2'] = {
  title: 'BOSS · THE DUSKWING · PHASE 2', name: 'Into the Storm', info: 'placeholder · A-flat minor · 3/4 · 180 bpm · choir, horns, trumpets, swooping strings, odaiko, snare',
  bpm: 180, barLen: 12, loop: 1, hard: true,
  mix: { horn: 0.38, tpt: 0.32, gmchoir: 0.32, vlnspic: 0.3, vlaspic: 0.28, vcspic: 0.34, cbspic: 0.38, vla: 0.22, tuba: 0.32, odaiko: 0.42, taiko: 0.34,
    snare: 0.22, timp: 0.4, timproll: 0.34, cym: 0.3, crash: 0.26, gong: 0.3, bdrum: 0.3, tbn: 0.3, vctrem: 0.28, vln: 0.28, cb: 0.3, vc: 0.3 },
  rise: { bars: 4, build: () => rise('Ab2', 4, { barLen: 12 }) },
  sections: [
    { name: 'IMPACT', bars: 1, build: () => [...impact('Ab2', 0, { barLen: 12 }), ...seq('ff Ab3+Cb4+Eb4.12>', 'gmchoir', 0, { ...B, attack: 0.1, release: 1 })] },
    { name: 'INTO THE STORM', bars: 8, build: () => sectionA(1, true) },
    { name: 'THE DIVE', bars: 8, build: () => sectionB(1, true) },
  ],
};
})();
