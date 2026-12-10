'use strict';
// In the game since v0.53.x: the rival's duel (js/act2.js); phase 2 from his half health (js/music.js).
// BOSS · A RIVAL (a placeholder for a one-on-one duel with a rival or a fallen equal, the kind of fight Final
// Fantasy gives Seymour, Sephiroth or Gilgamesh; no such character exists yet). 2026-12-05, not in the game yet
// (tools/music.html plays it).
// Phase 1, "Crossed Blades": E minor. A piano ostinato in sixteenths, cold and tireless, then a dark cello tune
// over it (with the Neapolitan F major chord for its menace); in the B section the violins and horns trade
// blows, a call and an answer every bar.
// Phase 2, "Steel Unbound": a half step higher (F minor) and faster: the cello's tune goes to the horns and
// trombones, the harpsichord doubles the piano, and the choir and organ come in under the trading of blows.
(() => {
const { seq, arp, pads, drums, hit, rise, impact } = Mu;
const BRASS = { attack: 0.04, release: 0.35, vib: 6 };

const CH = {
  'Em': ['E2', 'E3 B3 E4 F#4 G4'], 'C': ['C2', 'C3 G3 C4 D4 E4'], 'Am': ['A1', 'A2 E3 A3 B3 C4'], 'B': ['B1', 'B2 F#3 B3 C#4 D#4'],
  'F': ['F1', 'F2 C3 F3 G3 A3'],
};
const lows = hs => hs.map(n => CH[n][0]);
// plain triads for the organ and the choir
const TRI = { Em: 'E4 G4 B4', C: 'E4 G4 C5', Am: 'E4 A4 C5', B: 'D#4 F#4 B4', F: 'F4 A4 C5' }, tri = hs => hs.map(h => TRI[h]);
// the ostinato: root, fifth, octave, ninth, tenth, ninth, octave, fifth, in sixteenths
const ost = (hs, bar, inst = 'piano', tr = 0, dyn = 'mp') => arp(hs.map(h => CH[h][1]), [0, 1, 2, 3, 4, 3, 2, 1], inst, bar, { every: 1, dyn, hold: 2, tr });
const kit = (bar, bars, v = 1) => [
  ...drums('7.......5.....3.|7.......5...3.3.', 'snare', bar, bars, { v: 0.35 * v }),
  ...drums('7.....5.........', 'bdrum', bar, bars, { v: 0.5 * v }),
];

const A = ['Em', 'C', 'Am', 'B', 'Em', 'C', 'F', 'B'];
const CELLO = 'B3.6 G3.2 E3.8 | E3.4 G3.4 C4.8 | C4.6 B3.2 A3.4 E3.4 | D#4.12 F#3.4 | G4.6 F#4.2 E4.8 | E4.4 G4.4 B4.8 | A4.6 G4.2 F4.4 C4.4 | B3.12 D#4.4';
const BB = ['Am', 'B', 'Em', 'C', 'Am', 'B', 'C', 'B'];
// the trading of blows: the violins call in the first half of each bar, the horns answer in the second
const CALL = 'A4.2 B4.2 C5.4 r.8 | B4.2 C5.2 D#5.4 r.8 | E5.2 D5.2 B4.4 r.8 | C5.2 B4.2 G4.4 r.8 | A4.2 B4.2 C5.4 r.8 | D#5.2 E5.2 F#5.4 r.8 | G5.4 F#5.4 E5.8 | D#5.16';
const ANSWER = 'r.8 E4.2 F#4.2 A4.4 | r.8 F#4.2 B3.2 D#4.4 | r.8 G4.2 F#4.2 E4.4 | r.8 E4.2 D4.2 C4.4 | r.8 C4.2 E4.2 A4.4 | r.8 B4.2 A4.2 F#4.4 | r.8 C5.4 B4.4 | B3.16';
const MIX = { piano: 0.4, gmharpsi: 0.22, vc: 0.42, vln: 0.36, vla: 0.22, horn: 0.38, tbn: 0.32, tuba: 0.3, cb: 0.32, flute: 0.24, snare: 0.2, bdrum: 0.28,
  timp: 0.4, timproll: 0.34, crash: 0.24, cym: 0.26, gmchoir: 0.3, organ: 0.16, gong: 0.3 };

const sectionA = (tr, p2) => [
  ...ost(A, 0, 'piano', tr, p2 ? 'mf' : 'mp'), ...(p2 ? ost(A, 0, 'gmharpsi', tr, 'mp') : []), ...kit(0, 8, p2 ? 1.2 : 1),
  ...(p2 ? [...seq('ff ' + CELLO, 'horn', 0, { ...BRASS, tr }), ...seq('f ' + CELLO, 'tbn', 0, { ...BRASS, tr, oct: -1 })]
         : seq('f ' + CELLO, 'vc', 0, { attack: 0.08, release: 0.6, vib: 16, tr })),
  ...pads(lows(A), 'cb', 0, { dyn: 'mp', swell: 0, attack: 0.1, oct: 1, tr }),
  ...(p2 ? pads(tri(A), 'organ', 0, { dyn: 'p', swell: 0, attack: 0.1, tr }) : []),
  hit('timp', 0, 0, 0, 'f'), hit('timp', 1, 4, 0, 'f'), hit('cym', 0, 6, 0, 'mp'),
];
const sectionB = (tr, p2) => [
  ...ost(BB, 0, 'piano', tr, 'mf'), ...(p2 ? ost(BB, 0, 'gmharpsi', tr, 'mp') : []), ...kit(0, 8, p2 ? 1.2 : 1.1),
  ...seq((p2 ? 'ff ' : 'f ') + CALL, 'vln', 0, { attack: 0.03, release: 0.3, vib: 10, tr }),
  ...seq('mf ' + CALL, 'flute', 0, { attack: 0.03, release: 0.3, oct: 1, tr }).filter(() => p2),
  ...seq((p2 ? 'ff ' : 'f ') + ANSWER, 'horn', 0, { ...BRASS, tr }),
  ...pads(lows(BB), 'tuba', 0, { dyn: 'mf', swell: 0, attack: 0.05, oct: 1, tr }),
  ...(p2 ? pads(tri(BB), 'gmchoir', 0, { dyn: 'mf', swell: 1, attack: 0.3, release: 0.9, tr }) : []),
  hit('crash', 0, 0, 0, 'f'), hit('timproll', 0, 6, 0, 'mf'), hit('timp', 2, 7, 0, 'f'),
];

SONGS['boss-rival'] = {
  title: 'BOSS · A RIVAL', name: 'Crossed Blades', info: 'placeholder · E minor · 4/4 · 152 bpm · piano ostinato, solo cello, violins, horns, timpani · phase 2: Steel Unbound',
  bpm: 152, barLen: 16, loop: 1, hard: true, cut: true, p2: 'boss-rival-2', mix: MIX, gain: 1.3,
  sections: [
    { name: 'FACE TO FACE', bars: 2, build: () => [...ost(['Em', 'Em'], 0, 'piano', 0, 'p'), hit('timproll', 0, 1, 0, 'mp')] },
    { name: 'CROSSED BLADES', bars: 8, build: () => sectionA(0, false) },
    { name: 'TRADING BLOWS', bars: 8, build: () => sectionB(0, false) },
  ],
};

SONGS['boss-rival-2'] = {
  title: 'BOSS · A RIVAL · PHASE 2', name: 'Steel Unbound', info: 'placeholder · F minor · 4/4 · 164 bpm · piano and harpsichord, horns, trombones, violins, flute, choir, organ',
  bpm: 164, barLen: 16, loop: 1, hard: true,
  mix: { ...MIX, vctrem: 0.28, vlaspic: 0.28, vc: 0.3, odaiko: 0.38 },
  rise: { bars: 2, build: () => rise('F2', 2) },
  sections: [
    { name: 'IMPACT', bars: 1, build: () => [...impact('F2', 0), ...seq('ff F3+Ab3+C4.16>', 'gmchoir', 0, { attack: 0.1, release: 1 })] },
    { name: 'STEEL UNBOUND', bars: 8, build: () => sectionA(1, true) },
    { name: 'NO QUARTER', bars: 8, build: () => sectionB(1, true) },
  ],
};
// ------------------------------------------------------------------ duel 2 (area 2, act 1; plan 25 section 12)
// "Encore", E minor, 152: Crossed Blades again, but he starts on the horn tune he ended duel 1 on, and the piano
// ostinato is his now, played with a flourish (a run up at the end of every other bar).
// "Heaven's Applause", G minor, 172, from his half health: harpsichord and full strings, claps on the off-beats; the
// hero's motif (B-flat A G, down to D) answers his tune phrase for phrase, and by the end they play the same line.
const flourish = (hs, bar, tr = 0) => hs.flatMap((h, b) => {
  if (b % 2 === 0) return [];
  const ns = CH[h][1].split(' ').slice(1, 5);
  return seq('mf r.14 ' + ns.map(n => n + '.0.5').join(' '), 'piano', bar + b, { oct: 1, tr });
});
const claps = (bar, bars, v = 1) => [
  ...drums('..9...9...9...9.', 'wood', bar, bars, { v: 0.42 * v }), ...drums('..5...5...5...6.', 'snare', bar, bars, { v: 0.18 * v }),
];
// the hero's answer: the motif in the gaps of his tune (bars 1, 4, 5 and 8 of each eight)
const HERO = 'r.8 Bb4.2 A4.2 G4.4 | r.16 | r.16 | r.8 A4.2 G4.2 F#4.4 | r.8 D5.2 C5.2 Bb4.4 | r.16 | r.16 | r.8 Bb4.2 A4.2 G4.4';

SONGS['boss-rival-b'] = {
  title: 'BOSS · THE RIVAL · DUEL 2', name: 'Encore', info: 'E minor · 4/4 · 152 bpm · horns, piano ostinato with flourishes, cello, violins · phase 2: Heaven\'s Applause',
  bpm: 152, barLen: 16, loop: 1, hard: true, cut: true, p2: 'boss-rival-b-2', mix: MIX, gain: 1.3,
  sections: [
    // where duel 1 left off: the horns, alone, on the tune they ended it on
    { name: 'WHERE WE LEFT OFF', bars: 2, build: () => [...seq('f B3.6 G3.2 E3.8 | E3.4 G3.4 C4.8', 'horn', 0, BRASS), hit('timproll', 0, 1, 0, 'mf')] },
    { name: 'ENCORE', bars: 8, build: () => [...sectionA(0, false), ...flourish(A, 0)] },
    { name: 'TRADING BLOWS', bars: 8, build: () => [...sectionB(0, false), ...flourish(BB, 0)] },
  ],
};

SONGS['boss-rival-b-2'] = {
  title: 'BOSS · THE RIVAL · DUEL 2 · PHASE 2', name: "Heaven's Applause", info: 'G minor · 4/4 · 172 bpm · harpsichord, full strings, claps, horns, choir',
  bpm: 172, barLen: 16, loop: 1, hard: true,
  mix: { ...MIX, gmharpsi: 0.32, vla: 0.3, wood: 0.3, snare: 0.18, vctrem: 0.28, vlaspic: 0.28, odaiko: 0.38 },
  rise: { bars: 2, build: () => rise('G2', 2) },
  sections: [
    { name: 'IMPACT', bars: 1, build: () => [...impact('G2', 0), ...seq('ff G3+Bb3+D4.16>', 'gmchoir', 0, { attack: 0.1, release: 1 })] },
    // his tune on the violins over the harpsichord; the hero's motif answers on the horns
    { name: 'APPLAUSE', bars: 8, build: () => [
      ...ost(A, 0, 'gmharpsi', 3, 'mf'), ...claps(0, 8), ...kit(0, 8, 1.1),
      ...seq('f ' + CELLO, 'vln', 0, { attack: 0.03, release: 0.4, vib: 12, tr: 3, oct: 1 }), ...seq('mf ' + CELLO, 'vla', 0, { attack: 0.05, release: 0.4, tr: 3 }),
      ...seq('f ' + HERO, 'horn', 0, BRASS),
      ...pads(lows(A), 'cb', 0, { dyn: 'mf', swell: 0, attack: 0.1, oct: 1, tr: 3 }),
      hit('crash', 0, 0, 0, 'f'), hit('timp', 1, 4, 0, 'f'),
    ] },
    // the same line: his tune and the hero's horns together, the choir under them
    { name: 'THE SAME LINE', bars: 8, build: () => [
      ...ost(A, 0, 'gmharpsi', 3, 'f'), ...ost(A, 0, 'piano', 3, 'mp'), ...claps(0, 8, 1.2), ...kit(0, 8, 1.25),
      ...seq('ff ' + CELLO, 'vln', 0, { attack: 0.03, release: 0.4, vib: 12, tr: 3, oct: 1 }),
      ...seq('ff ' + CELLO, 'horn', 0, { ...BRASS, tr: 3 }), ...seq('f ' + CELLO, 'tbn', 0, { ...BRASS, tr: 3, oct: -1 }),
      ...pads(tri(A), 'gmchoir', 0, { dyn: 'mf', swell: 1, attack: 0.3, release: 0.9, tr: 3 }),
      ...pads(lows(A), 'tuba', 0, { dyn: 'mf', swell: 0, attack: 0.05, oct: 1, tr: 3 }),
      hit('crash', 1, 0, 0, 'ff'), hit('timproll', 0, 6, 0, 'f'), hit('timp', 3, 7, 0, 'ff'),
    ] },
  ],
};
})();
