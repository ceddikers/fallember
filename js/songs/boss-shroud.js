'use strict';
// BOSS · THE SHROUDED MAN (plan 48, 2026-12-13). He hardly speaks, so on foot his music is one voice on its own and a church
// organ held very low, with gaps in it. Under them goes a figure of five notes that never lines up with the four beats of the
// bar: the five pieces of his sword (five() below). Key D minor, and the ember motif (F E D, down to A: "First Light",
// js/songs/title.js) ends his tune.
// Phase 1, "A Clear Night": 4/4, 112. ONE VOICE: the tune sung on "ooh" over the organ. FIVE PIECES: the figure on harpsichord and
// plucked strings, the violins with the tune and the voice answering. THE SWORD OPEN: the low strings cut in, with drums on every
// fifth note. Then it goes quiet again.
// Phase 2, "One Wing": 4/4, 148. It starts as the wing opens (js/music.js holds it back until then; nothing plays before that). The
// same tune with everyone on it: choir, horns, the organ at full, the five-note figure in sixteenths under it. NIGHT FALLS is the
// figure alone, stabbed out by the whole band. THE SUN COMES UP: First Light in F major, and the tune again a tone higher.
(() => {
const { midi, DYN, seq, arp, pads, drums, hit, rise, impact } = Mu;
const BRASS = { attack: 0.04, release: 0.4, vib: 7 }, SING = { attack: 0.14, release: 1.1, vib: 12 };

const CH = {
  Dm: ['D2', 'A3 D4 F4'], Bb: ['Bb1', 'F3 Bb3 D4'], Gm: ['G1', 'G3 Bb3 D4'], A: ['A1', 'A3 C#4 E4'], F: ['F2', 'A3 C4 F4'], Eb: ['Eb2', 'G3 Bb3 Eb4'], C: ['C2', 'G3 C4 E4'], Am: ['A1', 'A3 C4 E4'],
};
const mids = hs => hs.map(n => (n ? CH[n][1] : null)), lows = hs => hs.map(n => (n ? CH[n][0] : null));
// the five pieces: five notes of the chord going down, over and over, across the bar lines
function five(hs, inst, bar, o = {}) {
  const out = [], ev = o.every || 1, v = DYN[o.dyn || 'mf'] * (o.v || 1), n = hs.length * 16 / ev;
  for (let i = 0; i < n; i++) {
    const ch = hs[Math.floor(i * ev / 16)]; if (!ch) continue; const k = i % 5, N = CH[ch][1].split(' ').map(midi); if (o.only && !o.only.includes(k)) continue;
    out.push({ t: bar * 16 + i * ev, inst, m: [N[0] + 12, N[2], N[1], N[0], N[1] - 12][k] + 12 * (o.oct || 0) + (o.tr || 0), len: o.hold || ev, v: v * (k ? 0.82 : 1.15), swell: 0, o });
  }
  return out;
}
const on5 = (inst, k, bar, bars, every, v) => { const out = []; for (let s = 0; s < bars * 16; s += 5 * every) out.push({ t: bar * 16 + s, inst, k, m: null, len: 4, v, swell: 0, o: {} }); return out; };

// HIS TUNE
const A = ['Dm', 'Bb', 'Gm', 'A', 'Dm', 'F', 'Eb', 'A'];
const TUNE = 'D5.6 E5.2 F5.4 A5.4 | F5.10 E5.2 D5.4 | Bb4.4 D5.4 G5.6 F5.2 | E5.12> r.4 | A5.6 G5.2 F5.4 D5.4 | C6.6 Bb5.2 A5.8 | Bb5.4 G5.4 Eb5.4 F5.2 G5.2 | F5.3 E5.1 D5.4 C#5.2 A4.6>';
const LOW = 'D4.16 | D4.8 F4.8 | G4.8 D4.8 | C#4.8 E4.8 | F4.16 | F4.8 C4.8 | Eb4.8 G4.8 | E4.8 C#4.8';
const ECHO = 'r.16 | r.8 A5.6 F5.2 | r.16 | r.4 A5.4 G5.4 E5.4 | r.16 | r.8 F5.6 E5.2 | r.16 | r.8 E5.8>';

// THE SUN COMES UP: First Light, in F
const B = ['F', 'C', 'Dm', 'Am', 'Bb', 'F', 'Gm', 'A'];
const SUN = 'A5.4 G5.2 F5.2 C5.8 | G5.4 F5.2 E5.2 C5.8 | F5.4 E5.2 D5.2 A5.6 G5.2 | E5.12> r.4 | Bb5.4 A5.2 G5.2 D5.8 | A5.4 Bb5.2 C6.2 A5.8 | Bb5.6 A5.2 G5.4 D5.4 | C#5.4 E5.4 A5.8^';
const UNDER = 'F4.16 | E4.8 G4.8 | F4.8 D4.8 | C4.16 | D4.8 F4.8 | F4.8 C4.8 | D4.8 Bb3.8 | E4.8 C#4.8';

// NIGHT FALLS: the figure, stabbed, and then the silence after it
const N = ['Dm', 'Eb', 'Dm', 'A'];
const CUTS = "D5.2' A4.1' F4.1' D4.2' r.2 D5.2' A4.1' F4.1' D4.2' r.2 | Eb5.2' Bb4.1' G4.1' Eb4.2' r.2 Eb5.2' Bb4.1' G4.1' Eb4.2' r.2 | D5.2' F5.1' A5.1' D6.2' r.2 C6.2' A5.1' F5.1' D5.2' r.2 | E5.2' C#5.1' A4.1' E4.2' r.2 A5.4^ r.4";

const MIX = { gmoohs: 0.44, organ: 0.2, organped: 0.3, gmharpsi: 0.22, harp: 0.32, vcpizz: 0.46, rin: 0.36, vln: 0.34, vla: 0.22, vc: 0.34, cb: 0.4, vctrem: 0.24, vcspic: 0.38, cbspic: 0.44, vlnspic: 0.3, vlaspic: 0.3, gmtubes: 0.2,
  horn: 0.36, tbn: 0.32, tbnstac: 0.44, tuba: 0.36, tubastac: 0.42, tpt: 0.26, tptstac: 0.32, gmchoir: 0.38, taiko: 0.38, odaiko: 0.5, bdrum: 0.42, snare: 0.2, timp: 0.42, timproll: 0.32, gong: 0.28, crash: 0.24, cym: 0.24, shime: 0.26 };

SONGS['boss-shroud'] = {
  title: 'BOSS · THE SHROUDED MAN', name: 'A Clear Night', info: 'D minor · 4/4 · 112 bpm · one voice and a low church organ, a five-note figure on harpsichord and plucked strings, violins, low strings, drums on every fifth note · phase 2: One Wing',
  bpm: 112, loop: 1, hard: true, cut: true, p2: 'boss-shroud-2', mix: MIX, gain: 1.5,
  sections: [
    { name: 'A BELL', bars: 2, build: () => [hit('rin', 1, 0, 0, 'mf'), ...seq('p D1+D2.32<', 'organped', 0, { attack: 0.5, release: 1.2 }), ...five(['Dm', 'Dm'], 'harp', 0, { every: 2, dyn: 'p', hold: 4 })] },
    { name: 'ONE VOICE', bars: 8, build: () => [
      ...seq('mf ' + TUNE, 'gmoohs', 0, SING), ...pads(lows(A), 'organped', 0, { dyn: 'mp', swell: 0, attack: 0.2, release: 0.8 }), ...pads(mids(A), 'organ', 0, { dyn: 'pp', swell: 0, attack: 0.4, release: 0.8, oct: -1 }),
      ...five(A, 'harp', 0, { every: 2, dyn: 'p', hold: 4 }), hit('rin', 1, 4, 0, 'mp'), hit('timproll', 0, 7, 8, 'mp'),
    ] },
    { name: 'FIVE PIECES', bars: 8, build: () => [
      ...five(A, 'gmharpsi', 0, { every: 1, dyn: 'mf', hold: 1.5, oct: 1 }), ...five(A, 'vcpizz', 0, { every: 2, dyn: 'f', hold: 2 }), ...seq('f ' + TUNE, 'vln', 0, { attack: 0.06, release: 0.5, vib: 12 }), ...seq('mf ' + ECHO, 'gmoohs', 0, SING),
      ...pads(lows(A), 'cb', 0, { dyn: 'mf', swell: 0, attack: 0.08, oct: 1 }), ...pads(mids(A), 'vla', 0, { dyn: 'mp', swell: 1, attack: 0.2, release: 0.6 }), ...on5('taiko', 1, 0, 8, 2, 0.34), hit('cym', 0, 0, 0, 'mp'), hit('timproll', 0, 7, 0, 'mf'),
    ] },
    { name: 'THE SWORD OPEN', bars: 8, build: () => [
      ...five(A, 'vcspic', 0, { every: 1, dyn: 'f', hold: 1 }), ...five(A, 'gmharpsi', 0, { every: 1, dyn: 'mf', hold: 1.5, oct: 1 }), ...arp(lows(A), [0, -1, 0, -1], 'cbspic', 0, { every: 4, dyn: 'f', oct: 1 }),
      ...seq('f ' + TUNE, 'horn', 0, { ...BRASS, oct: -1 }), ...seq('f ' + TUNE, 'vln', 0, { attack: 0.04, release: 0.3 }), ...seq('mf ' + LOW, 'tbn', 0, { ...BRASS, oct: -1 }), ...pads(lows(A), 'organped', 0, { dyn: 'mf', swell: 0, attack: 0.05, release: 0.4 }),
      ...on5('odaiko', 0, 0, 8, 1, 0.3), ...drums('8.......6.......', 'taiko', 0, 8, { v: 0.5 }), ...drums('....5.......5..3', 'snare', 0, 8, { v: 0.5 }), hit('crash', 0, 0, 0, 'mf'), hit('timproll', 0, 3, 8, 'mf'), hit('timproll', 0, 7, 8, 'f'),
    ] },
    { name: 'NOTHING', bars: 2, build: () => [hit('rin', 1, 0, 0, 'f'), ...seq('mp r.8 F5.3 E5.1 D5.4 | A4.12> r.4', 'gmoohs', 0, SING), ...seq('p D1+D2.32', 'organped', 0, { attack: 0.3, release: 1 })] },
  ],
};

const ride = (bars, v = 1) => [...drums('9.5.7.5.9.5.7.55', 'taiko', 0, bars, { v: 0.5 * v }), ...drums('9.......8.......', 'odaiko', 0, bars, { v: 0.55 * v }), ...drums('....8.......8..4', 'snare', 0, bars, { v: 0.5 * v })];
const full = (tr = 0) => [
  ...ride(8), ...seq('ff ' + TUNE, 'gmchoir', 0, { attack: 0.06, release: 0.5, tr }), ...seq('ff ' + TUNE, 'horn', 0, { ...BRASS, oct: -1, tr }), ...seq('ff ' + TUNE, 'vln', 0, { attack: 0.03, release: 0.3, tr }), ...seq('f ' + TUNE, 'tpt', 0, { ...BRASS, oct: -1, tr }),
  ...five(A, 'vlaspic', 0, { dyn: 'f', hold: 1, tr }), ...five(A, 'vcspic', 0, { dyn: 'f', hold: 1, oct: -1, tr }), ...pads(mids(A), 'organ', 0, { dyn: 'mf', swell: 0, attack: 0.03, release: 0.2, tr }), ...pads(lows(A), 'organped', 0, { dyn: 'f', swell: 0, attack: 0.03, release: 0.2, tr }),
  ...seq('f ' + LOW, 'tbn', 0, { ...BRASS, oct: -1, tr }), ...arp(lows(A), [0, -1, 0, 0], 'cbspic', 0, { every: 2, dyn: 'f', oct: 1, tr }), hit('crash', 1, 0, 0, 'ff'), hit('crash', 0, 4, 0, 'f'), hit('timproll', 0, 3, 8, 'f'), hit('timproll', 0, 7, 8, 'f'),
];
SONGS['boss-shroud-2'] = {
  title: 'BOSS · THE SHROUDED MAN · PHASE 2', name: 'One Wing', info: 'D minor, then F major, then E minor · 4/4 · 148 bpm · choir, full organ, horns, strings in fives, big drums',
  bpm: 148, loop: 1, hard: true, cut: true, mix: MIX, gain: 1.35,
  sections: [
    { name: 'THE WING', bars: 2, build: () => [...impact('D2', 0), ...seq('ff D4+F4+A4.16 | Eb4+G4+Bb4.8 C#4+E4+A4.8<', 'gmchoir', 0, { attack: 0.05, release: 0.8 }), ...seq('ff D3+A3+D4.16 | Eb3+Bb3+Eb4.8 A2+E3+A3.8', 'organ', 0, { attack: 0.02, release: 0.3 }), ...five(['Dm', 'A'], 'vcspic', 0, { dyn: 'f', hold: 1 }), ...drums('................|9...9...9.9.9999', 'odaiko', 0, 2, { v: 0.5 })] },
    { name: 'ONE WING', bars: 8, build: () => full() },
    { name: 'NIGHT FALLS', bars: 8, build: () => [0, 4].flatMap(b => [
      ...['tptstac', 'tbnstac'].flatMap((q, i) => seq('ff ' + CUTS, q, b, { oct: -i })), ...seq('ff ' + CUTS, 'vlnspic', b, { oct: b ? 1 : 0 }), ...seq('f ' + CUTS, 'gmharpsi', b, {}), ...seq('ff ' + CUTS, 'vcspic', b, { oct: -1 }),
      ...(b ? seq('f D5.16 | Eb5.16 | F5.8 A5.8 | E5.8 C#5.8', 'gmchoir', b, { attack: 0.1, release: 0.4 }) : []), ...pads(lows(N), 'organped', b, { dyn: 'f', swell: 0, attack: 0.02, release: 0.1 }),
      ...drums('9..88...9..88...|9..88...9..88...|9..88...9..88...|9..88...9...9999', 'odaiko', b, 4, { v: 0.55 }), ...drums('....9.......9...', 'bdrum', b, 4, { v: 0.5 }), hit('crash', 1, b, 0, 'f'),
    ]) },
    { name: 'THE SUN COMES UP', bars: 8, build: () => [
      ...ride(8, 0.85), ...seq('ff ' + SUN, 'gmchoir', 0, { attack: 0.1, release: 0.6 }), ...seq('ff ' + SUN, 'vln', 0, { attack: 0.04, release: 0.4, vib: 12 }), ...seq('f ' + SUN, 'horn', 0, { ...BRASS, oct: -1 }), ...seq('f ' + UNDER, 'tbn', 0, { ...BRASS, oct: -1 }),
      ...five(B, 'harp', 0, { dyn: 'f', hold: 2, oct: 1 }), ...five(B, 'vlaspic', 0, { dyn: 'mf', hold: 1, oct: 1 }), ...pads(mids(B), 'organ', 0, { dyn: 'mf', swell: 0, attack: 0.05, release: 0.3 }), ...pads(lows(B), 'organped', 0, { dyn: 'f', swell: 0, attack: 0.03, release: 0.3 }),
      ...arp(lows(B), [0, -1, 0, 0], 'cbspic', 0, { every: 2, dyn: 'f', oct: 1 }), hit('crash', 1, 0, 0, 'ff'), hit('crash', 0, 4, 0, 'f'), hit('timproll', 0, 7, 0, 'f'),
    ] },
    { name: 'A TONE HIGHER', bars: 8, build: () => full(2) },
    // one voice again, for four bars, with only the drum under it
    { name: 'HE WAITS', bars: 4, build: () => [...seq('f D5.6 E5.2 F5.4 A5.4 | F5.10 E5.2 D5.4 | F5.3 E5.1 D5.4 C#5.8 | A4.16<', 'gmoohs', 0, SING), ...pads(['D2', 'Bb1', 'A1', 'A1'], 'organped', 0, { dyn: 'mf', swell: 0, attack: 0.1, release: 0.5 }), ...five(['Dm', 'Bb', 'A', 'A'], 'gmharpsi', 0, { dyn: 'mp', hold: 1.5, oct: 1 }), ...drums('7..4............|7..4............|7..4....7..4....|7.7.7.7.88889999', 'bdrum', 0, 4, { v: 0.6 }), hit('timproll', 0, 3, 0, 'f'), hit('rin', 1, 0, 0, 'f')] },
  ],
};
})();
