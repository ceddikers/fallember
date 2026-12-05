'use strict';
// THE MAP'S STOPS (v0.24.0, docs/plan/09-music.md). The run's map plays "The Road Out" (road.js); stopping at a
// place on it changes the music, as Final Fantasy's inns, shops and odd corners each have their own tune.
// The user (2026-12-05): "could use a map theme too/shop theme/etc. when going through non-fights on the area map",
// then "more piano could be good for calmer themes". So piano carries the rest and the event, and comps in the shop.
//   rest      "Embers Low"           E-flat, 3/4, 66: solo piano by the fire (FFX's way), the cello joining
//   event     "Something on the Road" C minor, 4/4, 76: a piano ostinato, the shakuhachi's strange calls, a bell
//   shop      "A Wayside Stall"       B-flat, 4/4, 112: bouncing piano, clarinet, a comic bassoon, a woodblock
//   treasure  "Something Bright"      E-flat, 100, once: a harp sweep and the motif climbing on glockenspiel
// Each quotes the ember motif (3 2 1, down to 5), from "First Light".
(() => {
const { seq, arp, pads, drums, hit } = Mu;

// ─── REST · "Embers Low" ─────────────────────────────────────────────────────────────────────────────────────
// 3/4 (a bar is twelve sixteenths). The left hand rolls each chord up and back; the right hand sings. The B half
// walks the "royal road" (IV V iii vi), then aches through the borrowed minor iv (A-flat minor) home.
{
  const B = { barLen: 12 };
  const LH = {
    Eb: 'Eb2 Bb2 Eb3 G3', Ab: 'Ab1 Eb2 Ab2 C3', Cm: 'C2 G2 C3 Eb3', Bb: 'Bb1 F2 Bb2 D3', 'Eb/G': 'G1 Eb2 G2 Bb2',
    Fm: 'F1 C2 F2 Ab2', Bbs: 'Bb1 F2 Bb2 Eb3', Gm: 'G1 D2 G2 Bb2', Abm: 'Ab1 Eb2 Ab2 Cb3', 'Eb/Bb': 'Bb1 Eb2 G2 Bb2',
  };
  const roll = (hs, dyn = 'p') => arp(hs.map(h => LH[h]), [0, 1, 2, 3, 2, 1], 'piano', 0, { ...B, every: 2, dyn, hold: 6 });
  const bed = (hs, dyn = 'pp') => pads(hs.map(h => LH[h].split(' ').slice(1).join(' ')), 'vla', 0, { ...B, dyn, swell: 0, attack: 0.6, release: 1.2, oct: 1 });
  const A = ['Eb', 'Ab', 'Cm', 'Bb', 'Ab', 'Eb/G', 'Fm', 'Bbs'];
  // bar 1 is the ember motif (G F E-flat, down to B-flat)
  const A_V = 'G5.6 F5.2 Eb5.4 | Bb4.8 C5.4 | Eb5.4 G5.4 C6.4 | Bb5.8 F5.4 | Ab5.6 G5.2 F5.4 | Eb5.4 G5.4 Bb5.4 | Ab5.6 G5.2 F5.2 Eb5.2 | F5.12';
  const BB = ['Ab', 'Bb', 'Gm', 'Cm', 'Ab', 'Abm', 'Eb/Bb', 'Eb'];
  const B_V = 'C6.6 Bb5.2 Ab5.4 | Bb5.6 Ab5.2 F5.4 | G5.6 F5.2 D5.4 | Eb5.12 | Ab5.4 C6.4 Eb6.4 | Eb6.6 Cb6.2 Ab5.4 | G5.6 F5.2 Eb5.4 | Eb5.12';
  const CELLO_B = 'C4.12 | D4.12 | D4.12 | Eb4.12 | C4.12 | Cb4.12 | Bb3.12 | G3.12';
  const VC = { attack: 0.12, release: 0.8, vib: 14 };
  SONGS.rest = {
    title: 'REST', name: 'Embers Low', info: 'E-flat major · 3/4 · 66 bpm · solo piano, then cello, soft strings',
    bpm: 66, barLen: 12, loop: 1, in: 1.5, gain: 1.15,
    mix: { piano: 0.46, vc: 0.36, vla: 0.18, cb: 0.24, harp: 0.24 },
    sections: [
      { name: 'THE FIRE', bars: 2, build: () => [...roll(['Eb', 'Ab'], 'pp')] },
      { name: 'A · PIANO', bars: 8, build: () => [...roll(A), ...seq('mp ' + A_V, 'piano', 0, B)] },
      { name: 'B · PIANO', bars: 8, build: () => [...roll(BB), ...seq('mp ' + B_V, 'piano', 0, B), ...bed(BB)] },
      { name: 'A · CELLO', bars: 8, build: () => [
        ...roll(A), ...bed(A),
        ...seq('mf ' + A_V, 'vc', 0, { ...B, ...VC, oct: -1 }),
        ...pads(A.map(h => LH[h].split(' ')[0]), 'cb', 0, { ...B, dyn: 'pp', swell: 0, attack: 0.4, release: 1, oct: 1 }),
      ] },
      { name: 'B · TOGETHER', bars: 8, build: () => [
        ...roll(BB), ...bed(BB, 'p'),
        ...seq('mp ' + B_V, 'piano', 0, B), ...seq('mp ' + CELLO_B, 'vc', 0, { ...B, ...VC, oct: -1 }),
        ...seq('r.12 | r.12 | r.12 | r.12 | r.12 | r.12 | r.12 | pp Eb6.12', 'harp', 0, B),
      ] },
    ],
  };
}

// ─── EVENT · "Something on the Road" ─────────────────────────────────────────────────────────────────────────
// Something unknown ahead: a piano ostinato on C minor with an added ninth, the bright raised fourth of D over C
// for strangeness, a shakuhachi calling, a temple bell. In B the piano sings, finds the ember motif twice (once in
// E-flat, once in C minor), and the last chord turns major before the loop drops back to minor.
{
  const CH = {
    Cm9: 'C3 G3 D4 Eb4', Abmaj7: 'Ab2 Eb3 G3 C4', 'D/C': 'C3 F#3 A3 D4', Fm: 'F2 C3 F3 Ab3', Gsus: 'G2 D3 G3 C4', G: 'G2 D3 G3 B3',
    Ab: 'Ab2 Eb3 Ab3 C4', 'Eb/G': 'G2 Eb3 G3 Bb3', Cm: 'C3 G3 C4 Eb4', Bb: 'Bb2 F3 Bb3 D4', C: 'C3 G3 C4 E4',
  };
  const ost = (hs, inst = 'piano', dyn = 'p') => arp(hs.map(h => CH[h]), [0, 1, 2, 3, 4, 3, 2, 1], inst, 0, { every: 2, dyn, hold: 6 });
  const tremolo = (hs, dyn = 'pp') => pads(hs.map(h => CH[h].split(' ').slice(1).join(' ')), 'vctrem', 0, { dyn, swell: 1, attack: 0.8, release: 1.2 });
  const low = (hs, dyn = 'pp') => pads(hs.map(h => CH[h].split(' ')[0]), 'cb', 0, { dyn, swell: 0, attack: 0.5, release: 1.2 });
  const A = ['Cm9', 'Abmaj7', 'Cm9', 'D/C', 'Fm', 'Abmaj7', 'Gsus', 'G'];
  const SHAKU = 'r.4 G5.4 Eb5.6 D5.2 | C5.12> r.4 | r.4 G5.4 Ab5.2 G5.2 Eb5.4 | F#5.12> r.4 | r.4 Ab5.4 G5.4 F5.4 | Eb5.4 G5.4 C6.8 | D6.6 C6.2 G5.8 | B5.12> r.4';
  const BB = ['Ab', 'Eb/G', 'Fm', 'Cm', 'Ab', 'Bb', 'Gsus', 'C'];
  // bar 2: the ember motif in E-flat (G F E-flat, down to B-flat); bar 7: in C minor (E-flat D C, down to G)
  const B_V = 'C6.6 Bb5.2 Ab5.8 | G5.6 F5.2 Eb5.4 Bb4.4 | Ab5.6 G5.2 F5.8 | Eb5.12 r.4 | C6.4 Eb6.4 Ab6.8 | G6.6 F6.2 D6.8 | Eb6.4 D6.4 C6.4 G5.4 | E6.12> r.4';
  const SH = { attack: 0.1, release: 0.7, vib: 10, breath: 0.12 };
  SONGS.event = {
    title: 'EVENT', name: 'Something on the Road', info: 'C minor · 4/4 · 76 bpm · piano ostinato, shakuhachi, harp, trembling strings, temple bell',
    bpm: 76, barLen: 16, loop: 1, in: 1.5, gain: 1.6,
    mix: { piano: 0.42, shaku: 0.34, harp: 0.28, vctrem: 0.16, cb: 0.22, glock: 0.14, rin: 0.3, chime: 0.18 },
    sections: [
      { name: 'STILL', bars: 2, build: () => [...ost(['Cm9', 'Cm9'], 'piano', 'pp'), hit('rin', 1, 0, 0, 'mp'), ...low(['Cm9', 'Cm9'])] },
      { name: 'A · THE CALL', bars: 8, build: () => [
        ...ost(A), ...tremolo(A), ...low(A),
        ...seq('mp ' + SHAKU, 'shaku', 0, SH),
        hit('rin', 1, 0, 0, 'mp'), hit('rin', 2, 4, 0, 'p'),
        ...seq('r.16 | r.16 | r.16 | pp F#6.8 A6.8 | r.16 | r.16 | r.16 | pp B6.8 D7.8', 'glock', 0, { release: 2 }),
      ] },
      { name: 'B · CLOSER', bars: 8, build: () => [
        ...ost(BB, 'harp', 'p'), ...tremolo(BB), ...low(BB),
        ...seq('mp ' + B_V, 'piano', 0),
        hit('chime', 0, 7, 0, 'p'),
      ] },
    ],
  };
}

// ─── SHOP · "A Wayside Stall" ────────────────────────────────────────────────────────────────────────────────
// A merchant's cart by the road, cheerful and a little comic: the piano bounces (bass on the beats, a short chord
// on the off-beats), the clarinet sells, the bassoon haggles in B, and the flute finds the ember motif.
{
  const CH = {
    Bb: ['Bb1', 'D3 F3 Bb3'], Gm: ['G1', 'D3 G3 Bb3'], Eb: ['Eb2', 'Eb3 G3 Bb3'], F: ['F1', 'C3 F3 A3'], Cm: ['C2', 'C3 Eb3 G3'],
    Dm: ['D2', 'D3 F3 A3'], F7: ['F1', 'C3 Eb3 A3'],
  };
  // halves: a chord every half bar
  const bounce = (halves, dyn = 'mp') => halves.flatMap((h, i) => {
    const [bass, mid] = CH[h], v = Mu.DYN[dyn];
    return [{ t: i * 8, inst: 'piano', m: Mu.midi(bass) + 12, len: 3, v, swell: 0, o: {} },
      ...mid.split(' ').map(n => ({ t: i * 8 + 4, inst: 'piano', m: Mu.midi(n), len: 2, v: v * 0.8, swell: 0, o: {} }))];
  });
  const tick = (bars, v = 1) => drums('....6.......5..3', 'wood', 0, bars, { v: 0.5 * v });
  const pluck = halves => halves.map((h, i) => ({ t: i * 8, inst: 'vcpizz', m: Mu.midi(CH[h][0]) + 12, len: 4, v: Mu.DYN.mp, swell: 0, o: {} }));
  const A = ['Bb', 'Bb', 'Gm', 'Gm', 'Eb', 'Eb', 'F', 'F', 'Bb', 'Bb', 'Gm', 'Gm', 'Cm', 'F7', 'Bb', 'Bb'];
  const CLAR = 'D5.3 F5.1 Bb5.4 A5.2 G5.2 F5.4 | G5.2 F5.2 D5.4 Bb4.8 | Eb5.3 G5.1 Bb5.4 C6.2 Bb5.2 G5.4 | F5.6 Eb5.2 D5.2 C5.2 r.4 | '
    + 'D5.3 F5.1 Bb5.4 A5.2 G5.2 F5.4 | G5.2 Bb5.2 D6.4 C6.4 Bb5.4 | C6.4 Eb6.4 D6.2 C6.2 A5.4 | Bb5.8 r.8';
  const BB = ['Eb', 'Eb', 'F', 'F', 'Dm', 'Dm', 'Gm', 'Gm', 'Cm', 'Cm', 'F', 'F', 'Bb', 'Gm', 'Cm', 'F7'];
  // bar 7 is the ember motif in B-flat (D C B-flat, down to F)
  const BSN = 'G3.4 Bb3.4 Eb4.4 G3.4 | A3.4 C4.4 F4.4 A3.4 | F4.6 E4.2 D4.4 A3.4 | Bb3.8 r.8 | Eb4.4 D4.4 C4.4 G3.4 | A3.4 C4.4 Eb4.4 F4.4 | D4.6 C4.2 Bb3.4 F3.4 | C4.4 Eb4.4 F4.4 A3.4';
  const REED = { vib: 8, attack: 0.04, release: 0.3, breath: 0.05 };
  const coin = 'p F6.2 Bb6.2 D7.4 r.8';
  SONGS.shop = {
    title: 'SHOP', name: 'A Wayside Stall', info: 'B-flat major · 4/4 · 112 bpm · bouncing piano, clarinet, bassoon, flute, pizzicato, woodblock, glockenspiel',
    bpm: 112, barLen: 16, loop: 1, in: 1,
    mix: { piano: 0.38, clar: 0.42, bassoon: 0.46, flute: 0.28, vcpizz: 0.3, wood: 0.24, glock: 0.18 },
    sections: [
      { name: 'OPEN', bars: 2, build: () => [...bounce(['Bb', 'Bb', 'F7', 'F7']), ...tick(2), ...seq(coin, 'glock', 0, { release: 1.5 })] },
      { name: 'A · CLARINET', bars: 8, build: () => [
        ...bounce(A), ...pluck(A), ...tick(8), ...seq('mf ' + CLAR, 'clar', 0, REED), ...seq(coin, 'glock', 0, { release: 1.5 }),
      ] },
      { name: 'B · BASSOON', bars: 8, build: () => [
        ...bounce(BB, 'p'), ...tick(8, 0.8), ...seq('mf ' + BSN, 'bassoon', 0, REED),
        ...seq('r.16 | r.16 | r.16 | r.16 | r.16 | r.16 | mp D6.6 C6.2 Bb5.4 F5.4 | r.16', 'flute', 0, { ...REED, vib: 12 }),
      ] },
    ],
  };
}

// ─── TREASURE · "Something Bright" ───────────────────────────────────────────────────────────────────────────
// Once, when a chest is opened: a harp sweep up the E-flat chord, the motif climbing (5 1 2 3) on glockenspiel and
// piano, A-flat's own "3 2 1" turning home, and a bell. Then quiet over the choice.
SONGS.treasure = {
  title: 'TREASURE', name: 'Something Bright', info: 'E-flat major · 4/4 · 100 bpm · harp, glockenspiel, piano, strings, chime · plays once',
  bpm: 100, barLen: 16, loop: 0, once: true, cut: true,
  mix: { harp: 0.36, glock: 0.26, piano: 0.36, vln: 0.26, vla: 0.2, cb: 0.24, chime: 0.24 },
  sections: [
    { name: 'FOUND', bars: 4, build: () => [
      ...arp(['Eb4 G4 Bb4'], [0, 1, 2, 3, 4, 5, 6, 7, 8, -1, -1, -1, -1, -1, -1, -1], 'harp', 0, { every: 1, dyn: 'mf', hold: 8 }),
      ...seq('r.8 mf Bb5.2 Eb6.2 F6.2 G6.2 | C7.6 Bb6.2 Ab6.8 | G6.16 | r.16', 'glock', 0, { release: 2 }),
      ...seq('r.8 mp Bb4.2 Eb5.2 F5.2 G5.2 | C6.6 Bb5.2 Ab5.8 | G5+Bb5+Eb6.16 | r.16', 'piano', 0),
      ...pads([null, 'Ab3 C4 Eb4', 'G3 Bb3 Eb4 G4'], 'vln', 0, { dyn: 'mp', swell: 0, attack: 0.15, release: 1.5 }),
      ...pads(['Eb3', 'Ab2', 'Eb2'], 'cb', 0, { dyn: 'p', swell: 0, attack: 0.1, release: 1.5 }),
      ...arp([null, null, 'Eb5 G5 Bb5'], [3, 2, 1, 0, 2, 1, 0, -1], 'harp', 0, { every: 2, dyn: 'p', hold: 6 }),
      hit('chime', 0, 2, 0, 'mp'),
    ] },
  ],
};
})();
