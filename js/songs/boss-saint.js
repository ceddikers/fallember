'use strict';
// BOSS · THE SAINT (plan 49). Written again from nothing on 2026-12-14, the third time: "too much plink plink plink in saint's, can we go from the
// ground up on it". The old one had 13 to 22 plucked or chimed notes a second and a tune twice as busy as the Shrouded Man's, which the user likes.
// So: nothing here is plucked, chimed or ticked. One violin has the tune and it hardly moves; under it, strings rock in joined-up bows (H.wave), and
// low down there is a heartbeat, two a bar: the heart of somebody asleep. When her eyes open it races.
// Her tune: a long note, a small turn, and a leap. It lies over the same chords as his (js/songs/boss-shroud.js) and moves where his holds, so that
// js/songs/boss-asone.js can play the two songs at once. It is written in C minor here and moved. She hums its first bars in her scene (loHum,
// js/scene-lightsout.js). Plan 09, section 7, has the rules.
// Phase 1, "Lights Out": G minor, 4/4, 144. ONE VIOLIN. LIGHTS OUT. HER TUNE, twice through. THE TIDE: horns. IN YOUR SLEEP: low strings in one line.
// ASLEEP: slow, a cello and the piano, then First Light on the violin. THE CLIMB. HER TUNE in B flat minor with everybody.
// Phase 2, "Eyes Open": A minor, 160. THE EYES: a heart waking up. THE HEART. EYES OPEN: a quick tune for the brass and the piano over her chords. THE
// HYMN: the organ has the horns' tune, slow. FULL MOON: First Light in C. A BREATH. SHE WAKES THEM. BOTH tunes at once. The choir sings in four places only.
(() => {
const { seq, drums, hit, impact } = Mu, H = House, { prog } = H;
const VLN = { attack: 0.07, release: 0.5, vib: 14 }, HRN = { attack: 0.06, release: 0.5, vib: 6 }, PNO = { release: 1.1 };

const A1 = 'Cm Ab Eb Bb Fm Cm/Eb Ab Gsus,G', A2 = 'Cm Ab Eb/G Bb Fm Cm Db G';
const HERS1 = 'G5.12 Ab5.2 G5.2 | C6.12 Bb5.4 | Bb5.8 G5.8 | Bb5.4 Ab5.4 F5.8 | Ab5.12 Bb5.2 Ab5.2 | Eb6.8 D6.4 C6.4 | C6.6 Bb5.6 Ab5.4 | G5.16';
const HERS2 = 'C6.12 D6.2 C6.2 | Eb6.12 C6.4 | Bb5.6 C6.2 Bb5.4 G5.4 | Bb5.8 D6.8 | C6.12 Db6.2 C6.2 | Eb6.8 Bb5.4 G5.4 | Ab5.8 Db6.8 | D6.8 B5.8';
// the cellos and horns move while she holds
const LOW1 = 'C4.4 D4.4 Eb4.8 | Eb4.4 D4.4 C4.8 | G4.8 Bb4.8 | D4.8 F4.8 | F4.4 Ab4.4 C5.8 | G4.16 | Eb4.8 C4.8 | C5.8 B4.8', LOW2 = 'Eb4.4 F4.4 G4.8 | Ab4.4 Bb4.4 C5.8 | G4.16 | F4.8 Bb4.8 | Ab4.4 G4.4 F4.8 | G4.16 | F4.8 Ab4.8 | G4.8 F4.8';
const SLEEP = 'R..r....R..r....';      // the heartbeat
const LH = [0, 2, 3, 2, 4, 2, 3, 2];    // the piano's left hand, kept low

// her tune. o.tr; o.up: horns and winds join in; o.big: everybody
function hers(chords, tune, line, o = {}) {
  const P = prog(chords, { tr: o.tr }), T = { tr: o.tr || 0 }, { big, up } = o;
  return [
    ...(big ? [...H.tutti(tune, 0, { ...T, by: '-vc -tbn -flute' }), ...seq('ff ' + tune, 'vln', 0, { ...VLN, ...T, oct: -1, v: 0.8 }), ...H.grand(tune, P, 0, { ...T, oct: -1 })]
      : [...seq('f ' + tune, 'vln', 0, { ...VLN, ...T, v: 1.1 }), ...(up ? [...seq('f ' + tune, 'horn', 0, { ...HRN, ...T, oct: -1 }), ...seq('mf ' + tune, 'clar', 0, { ...HRN, ...T }), ...seq('f ' + tune, 'vln', 0, { ...VLN, ...T, oct: -1, v: 0.8 }).filter(e => e.m >= 55)] : [])]),
    ...seq((big ? 'ff ' : 'f ') + line, 'vc', 0, { ...VLN, ...T, oct: -1 }), ...(up ? [] : seq('mf ' + line, big ? 'tbn' : 'horn', 0, { ...HRN, ...T, oct: big ? -1 : 0 })),
    ...H.wave(P, 0, { mid: 62, dyn: big ? 'f' : 'mf', v: 1.2 }), ...H.roll(P, 'piano', 0, { lo: 31, dyn: 'f', pat: LH, hold: 4, release: 0.6, v: 1 }),
    ...H.riff(P, 0, big ? 'R..r..R.R..r..r.' : SLEEP, { piano: 0, brass: big ? 1 : 0, v: big ? 1 : 0.85 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mf' }),
    ...(big || up ? [...H.pad(P, 'organ', 0, { mid: 60, dyn: big ? 'f' : 'mp', release: 0.4 }), ...H.low(P, 'organped', 0, { lo: 28, dyn: big ? 'f' : 'mf', release: 0.3 })] : H.pad(P, 'vla', 0, { mid: 58, dyn: 'mp', n: 2 })),
    ...(big ? [...H.low(P, 'tuba', 0, { lo: 34, dyn: 'f' }), ...H.run(P, 'vlaspic', 0, { mid: 62, dyn: 'f' })] : []), ...H.kit(o.kit || 'heart', 0, 8, { fill: o.fill, crash: o.crash }),
  ];
}

const TIDE = 'Eb F Gm Dm Cm F Eb D', TIDET = 'Eb4.4 G4.4 Bb4.8 | A4.12 C5.4 | Bb4.4 C5.4 D5.8 | F5.12 D5.4 | Eb5.8 D5.4 C5.4 | C5.4 D5.4 F5.8 | Eb5.4 D5.4 Bb4.8 | A4.8 F#4.8<';
const TIDEH = 'Bb5.16 | A5.8 C6.8 | D6.16 | A5.16 | G5.16 | A5.8 C6.8 | Bb5.8 G5.8 | F#5.8 A5.8<';          // the violins over it
const WALK = 'Gm Gm Ab Ab Gm Gm Ab D', WALKT = 'ff D4.6 Eb4.2 D4.8 | G4.6 F4.2 D4.8 | C4.6 Db4.2 C4.8 | Ab4.6 G4.2 Eb4.8 | D5.6 Eb5.2 D5.8 | G5.6 F5.2 D5.8 | C5.4 Eb5.4 Ab5.8 | F#5.8 A5.8<';
const CLIMB = 'Gm Ab Adim7 Bbm C Db F7sus F7', CLIMBT = 'G4.8 D5.8 | Ab4.8 Eb5.8 | A4.8 Eb5.8 | Bb4.8 F5.8 | C5.8 G5.8 | Db5.8 Ab5.8 | F5.8 Bb5.8 | A5.16<';
const SLOWHIT = '9.....9...9...9.';

SONGS['boss-saint'] = H.song({
  title: 'BOSS · THE SAINT', name: 'Lights Out', info: 'G minor, then B-flat minor · 4/4 · 144 bpm, slow at the start and in the middle · one violin, rocking strings, piano, horns, organ, and a heartbeat on the drums',
  bpm: 144, loop: 1, hard: true, cut: true, p2: 'boss-saint-2', mix: H.MIX, gain: 0.87,
  sections: [
    // one violin, low, over a held fifth, and a heart going slowly
    { name: 'ONE VIOLIN', bars: 4, bpm: 76, slow: [52, 1.6], build: () => { const P = prog('Cm Ab Eb Bb', { tr: -5 }); return [
      ...H.solo('f G5.12 Ab5.2 G5.2 | C6.12 Bb5.4 | Bb5.8 G5.8 | Bb5.4 Ab5.4 F5.8', 0, { tr: -17 }), ...seq('p G2.16 | G2.16', 'vc', 0, { attack: 0.8, release: 1.2 }), ...H.pad(P, 'vla', 0, { mid: 55, dyn: 'p', n: 2, attack: 0.8, release: 1, swell: 1 }).filter(e => e.t >= 32), ...H.low(P, 'vc', 0, { lo: 38, dyn: 'mp', attack: 0.5, release: 1 }).filter(e => e.t >= 32), ...H.low(P, 'piano', 0, { lo: 31, dyn: 'mp', ...PNO }),
      ...drums('9..6............', 'odaiko', 0, 4, { v: 0.46 }), ...drums('9..6............', 'bdrum', 0, 4, { v: 0.5 }), hit('timproll', 0, 3, 8, 'mf'), hit('cym', 0, 3, 8, 'mp'),
    ]; } },
    { name: 'LIGHTS OUT', bars: 4, build: () => { const P = prog('Gm Gm Ab D'), C = 'ff D4.12 Eb4.2 D4.2 | G4.16 | Ab4.8 C5.8 | A4.8 F#4.8<'; return H.hush([
      ...impact('G1', 0, { v: 1.2 }), ...H.riff(P, 0, 'R..r....R..r....|R..r....R..r.r.r|R..r....R..r....|R...R...R.R.RRRR'), ...seq(C, 'vln', 0, VLN), ...seq(C, 'vla', 0, { ...VLN, v: 1.4 }), ...seq(C, 'horn', 0, HRN), ...seq(C, 'tbn', 0, { ...HRN, oct: -1 }), ...H.wave(P, 0, { mid: 60, dyn: 'f', v: 1.2 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.3 }),
      ...H.kit('beat', 0, 4, { fill: true, crash: 'ff' }), hit('gong', 1, 0, 0, 'f'),
    ], 60); } },
    { name: 'HER TUNE', bars: 8, build: () => hers(A1, HERS1, LOW1, { tr: -5, crash: 0 }) },
    { name: 'HER TUNE, HIGHER UP', bars: 8, build: () => hers(A2, HERS2, LOW2, { tr: -5, up: 1, kit: 'beat', fill: true }) },
    { name: 'THE TIDE', bars: 8, build: () => { const P = prog(TIDE); return [
      ...seq('ff ' + TIDET, 'horn', 0, HRN), ...seq('f ' + TIDET, 'tpt', 0, { ...HRN, v: 0.7 }), ...seq('f ' + TIDET, 'vc', 0, VLN), ...seq('mf ' + TIDET, 'vla', 0, VLN), ...seq('f ' + TIDEH, 'vln', 0, { ...VLN, v: 0.9 }), ...H.wave(P, 0, { mid: 64, dyn: 'f', v: 1.1 }), ...H.roll(P, 'piano', 0, { lo: 31, dyn: 'f', pat: LH, hold: 4, release: 0.6 }), ...H.riff(P, 0, 'R..r..R.R..r..r.', { piano: 0, brass: 0 }),
      ...H.pad(P, 'tbn', 0, { mid: 53, dyn: 'mf' }), ...H.low(P, 'tuba', 0, { lo: 34, dyn: 'mf' }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'mf' }), ...H.kit('beat', 0, 8, { fill: true }),
    ]; } },
    // the low strings in one line, and then everybody an octave up with the horns
    { name: 'IN YOUR SLEEP', bars: 8, build: () => { const P = prog(WALK), Q = (i, o) => seq(WALKT, i, 0, o); return [
      ...Q('vln', VLN), ...Q('vla', { ...VLN, v: 1.4 }).filter(e => e.m <= 76), ...Q('vc', { ...VLN, oct: -1 }), ...Q('clar', { ...HRN, v: 0.8 }), ...Q('horn', { ...HRN, oct: -1 }).filter(e => e.t >= 64), ...Q('tpt', { ...HRN, oct: -1 }).filter(e => e.t >= 64), ...Q('piano', { oct: -1, release: 0.6 }), ...Q('piano', { oct: -2, release: 0.6 }),
      ...H.riff(P, 0, 'R..r..R.R..r.r.r'), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.2 }), ...H.pad(P, 'organ', 0, { mid: 58, dyn: 'mf', release: 0.2 }).filter(e => e.t >= 64), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.kit('beat', 0, 8, { fill: true }), hit('gong', 1, 0, 0, 'mf'),
    ]; } },
    // a cello and a piano; then the violin, with First Light
    { name: 'ASLEEP', bars: 8, bpm: 80, slow: [112, 1.5], build: () => { const P = prog('Gm Eb Bb F Ebmaj7 Bb Cm7 D7'), CH = { mid: 57, dyn: 'mp', attack: 0.002, gate: 1.3, ...PNO }; return [
      ...H.solo('f G5.12 Ab5.2 G5.2 | C6.12 Bb5.4 | Bb5.8 G5.8 | Bb5.4 Ab5.4 F5.8', 0, { tr: -17, inst: 'vc', v: 1.8 }), ...H.solo('f D5.4 C5.2 Bb4.2 F4.8 | F5.4 Eb5.2 D5.2 Bb4.8 | Eb5.4 D5.2 C5.2 G5.8 | F#5.8 A5.8<', 4), ...seq('mp Eb3.16 | Bb2.16 | C3.8 G3.8 | D3.16<', 'vc', 4, { attack: 0.3, release: 0.9, vib: 8 }),
      ...H.block(P, 'piano', 0, '....5-------4---', CH), ...H.low(P, 'piano', 0, { lo: 31, dyn: 'mf', ...PNO }), ...H.pad(P, 'vla', 0, { mid: 58, dyn: 'pp', attack: 0.8, release: 1 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p', attack: 0.5 }), ...drums('9..6............', 'odaiko', 0, 7, { v: 0.46 }), hit('timproll', 0, 7, 0, 'mf'), hit('cym', 0, 7, 8, 'mp'),
    ]; } },
    { name: 'THE CLIMB', bars: 8, build: () => H.stairs(prog(CLIMB), CLIMBT, { choir: 0, hit: SLOWHIT }) },
    { name: 'HER TUNE, IN B FLAT MINOR', bars: 8, build: () => [...hers(A1, HERS1, LOW1, { tr: -2, big: 1, kit: 'drive' }), hit('gong', 0, 0, 0, 'f')] },
    { name: 'TO THE END OF IT', bars: 8, build: () => hers(A2, HERS2, LOW2, { tr: -2, big: 1, kit: 'drive', fill: true }) },
  ],
});

// ---------------------------------------------------------------- phase 2, in A: her tune three half steps under where it is written
const WAKE1 = 'A4.4 B4.4 C5.8 | C5.4 A4.4 F5.4 E5.4 | E5.4 D5.4 C5.8 | B4.4 C5.4 D5.8 | D5.4 C5.4 A4.8 | A4.4 C5.4 E5.8 | F5.4 E5.4 C5.8 | B4.8 G#4.8';
const WAKE2 = 'E5.4 D5.4 C5.8 | A4.4 C5.4 F5.8 | E5.4 D5.4 G5.8 | D5.4 E5.4 G5.8 | F5.4 E5.4 D5.8 | C5.4 D5.4 E5.8 | D5.4 F5.4 Bb5.8 | G#5.8 B5.8';
const B1 = prog(A1, { tr: -3 }), B2 = prog(A2, { tr: -3 });
const RACE = 'R..rR..rR..rR.rr';
// the band under the quick tune. o.big: the fast violins and the organ as well
const bed = (P, o = {}) => [
  ...H.riff(P, 0, RACE, { piano: 0 }), ...H.roll(P, 'piano', 0, { lo: 31, dyn: 'f', pat: LH, hold: 3, release: 0.4 }), ...H.run(P, 'vlaspic', 0, { mid: 62, dyn: 'f' }), ...H.bow(P, 0), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mf' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.25 }),
  ...(o.big ? H.pad(P, 'organ', 0, { mid: 60, dyn: 'f', release: 0.25 }) : []), ...H.kit('race', 0, P.bars, { fill: o.fill, crash: 'ff' }),
];
const quick = (line, o = {}) => [...seq('ff ' + line, 'horn', 0, { ...HRN, oct: -1, ...o }), ...seq('ff ' + line, 'tpt', 0, { ...HRN, oct: -1, ...o }), ...seq('ff ' + line, 'tbn', 0, { ...HRN, ...o, oct: -2 }), ...seq('f ' + line, 'vc', 0, { ...VLN, ...o, oct: -1 })];
const long = (tune, tr) => [...seq('ff ' + tune, 'vln', 0, { ...VLN, tr }), ...seq('ff ' + tune, 'vln', 0, { ...VLN, tr, oct: -1, v: 0.8 }).filter(e => e.m >= 55), ...seq('ff ' + tune, 'flute', 0, { ...VLN, tr }), ...seq('f ' + tune, 'oboe', 0, { ...HRN, tr }), ...seq('f ' + tune, 'vla', 0, { ...VLN, tr, oct: -1, v: 1.3 })];

const HEART = 'Am Am Bb Am F Dm Bb E', HEARTT = 'ff E4.12 F4.2 E4.2 | A4.8 C5.8 | Bb4.12 C5.2 Bb4.2 | A4.16 | C5.12 D5.2 C5.2 | F5.8 A5.8 | F5.8 D5.8 | E5.8 G#5.8<';
const MOON = 'C G/B Am Em/G F C/E Dm7 G', MOONT = 'E5.8 D5.4 C5.4 | G4.8 D5.8 | E5.8 D5.4 C5.4 | G5.8 B5.8 | A5.8 G5.4 F5.4 | G5.8 E5.4 C5.4 | D5.4 E5.4 F5.8 | D5.8 G5.8<', MOONH = 'G4.16 | G4.8 B4.8 | C5.16 | B4.8 E5.8 | F5.16 | E5.16 | D5.8 A5.8 | G5.16<';
const WAKE = 'Am Bb Bdim7 C C#dim7 D F#7sus F#7', WAKET = 'A4.8 E5.8 | Bb4.8 F5.8 | B4.8 F5.8 | C5.8 G5.8 | C#5.8 G5.8 | D5.8 A5.8 | C#5.8 F#5.8 | A#5.16<';

SONGS['boss-saint-2'] = H.song({
  title: 'BOSS · THE SAINT · PHASE 2', name: 'Eyes Open', info: 'A minor, then C major, then B minor · 4/4 · 160 bpm · violins, piano, brass, a slow organ, a racing heart on the drums, and a choir of recorded singers in four places',
  bpm: 160, loop: 1, hard: true, cut: true, mix: H.MIX, gain: 0.7,
  sections: [
    // the choir once, on one chord; one violin; a heart that beats, and beats, and goes
    { name: 'THE EYES', bars: 4, bpm: 112, build: () => { const Q = prog('Bb E'), R = prog('E'); return H.hush([
      ...impact('A1', 0, { v: 1.2 }), ...H.sing('ff E5.16>', prog('Am'), 0, { parts: 3, vow: 'a' }), ...H.hush([...H.low(prog('Am'), 'organped', 0, { lo: 26, dyn: 'ff' }), ...H.block(prog('Am'), 'organ', 0, '9---------......', { mid: 64 })], 10),
      ...H.solo('f E5.8 F5.4 E5.4', 1), ...drums('9..6....9..6....', 'odaiko', 1, 1, { v: 0.6 }), ...drums('9..6....9..6....', 'bdrum', 1, 1, { v: 0.6 }),
      ...H.lead('D5.8 F5.8 | E5.8 G#5.8<', Q, 2, { v: 1.05 }), ...seq('ff D5.8 F5.8 | E5.8 G#5.8<', 'horn', 2, { ...HRN, oct: -1 }), ...H.riff(Q, 2, 'R..r..R..r..R..r|R.r.R.r.RRRRRRRR'), ...H.pad(Q, 'organ', 2, { mid: 62, dyn: 'ff', release: 0.2 }), ...H.low(Q, 'organped', 2, { lo: 26, dyn: 'ff', release: 0.2 }), ...H.pad(Q, 'tbn', 2, { mid: 55, dyn: 'f', swell: 1 }),
      ...drums('9..6..9..6..9..6|9.6.9.6.99999999', 'odaiko', 2, 2, { v: 0.6 }), ...drums('3.3.4.4.55667789', 'snare', 3, 1, { v: 0.5 }), hit('crash', 1, 2, 0, 'ff'), hit('timproll', 1, 3, 0, 'ff'), hit('cym', 1, 3, 0, 'f'),
    ], 62); } },
    { name: 'THE HEART', bars: 8, build: () => { const P = prog(HEART), Q = (i, o) => seq(HEARTT, i, 0, o), late = l => l.filter(e => e.t >= 64); return H.hush([
      ...impact('A1', 0, { v: 1.1 }), ...Q('vln', { ...VLN, vib: 18 }), ...Q('vla', { ...VLN, v: 1.4 }), ...Q('vc', { ...VLN, oct: -1 }), ...Q('clar', { ...HRN, v: 0.8 }), ...late(Q('horn', { ...HRN, oct: -1 })), ...late(Q('tpt', { ...HRN, oct: -1 })), ...late(H.grand(HEARTT.replace('ff ', ''), P, 0, { oct: -1 })),
      ...H.riff(P, 0, RACE, { v: 1 }), ...H.low(P, 'organped', 0, { lo: 26, dyn: 'f', release: 0.2 }), ...late(H.pad(P, 'organ', 0, { mid: 60, dyn: 'f', release: 0.2 })), ...H.kit('race', 0, 8, { fill: true, crash: 0 }), hit('crash', 1, 4, 0, 'ff'), hit('crash', 1, 6, 0, 'f'),
    ], 124); } },
    { name: 'EYES OPEN', bars: 8, build: () => [...bed(B1), ...quick(WAKE1), ...H.grand(WAKE1, B1, 0, { v: 1.1 }), ...seq('mf ' + LOW1, 'vln', 0, { ...VLN, tr: 9 }).map(e => ({ ...e, v: e.v * 0.8 })), hit('gong', 0, 0, 0, 'f')] },
    { name: 'EYES OPEN, LOUDER', bars: 8, build: () => [...bed(B2, { fill: true, big: 1 }), ...quick(WAKE2), ...H.lead(WAKE2, B2, 0)] },
    // the organ with the horns' tune from before, by itself but for the heart; then the violins over it
    { name: 'THE HYMN', bars: 8, build: () => { const P = prog(TIDE, { tr: 2 }), HY = { attack: 0.03, release: 0.35, tr: 2 }; return [
      ...seq('ff ' + TIDET, 'organ', 0, { ...HY, v: 3 }), ...seq('ff ' + TIDET, 'organ', 0, { ...HY, oct: 1, v: 1.8 }), ...H.pad(P, 'organ', 0, { mid: 57, dyn: 'ff', attack: 0.03, release: 0.3, v: 1.8 }), ...H.low(P, 'organped', 0, { lo: 26, dyn: 'ff', release: 0.3, v: 1.7 }), ...seq('mf ' + TIDET, 'vc', 0, { ...VLN, tr: 2, oct: -1 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }),
      ...H.riff(P, 0, SLEEP, { piano: 0, brass: 0, v: 0.9 }), ...H.kit('heart', 0, 8, { crash: 'f' }), ...drums('3.3.4.4.55667789', 'snare', 7, 1, { v: 0.42 }), hit('timproll', 0, 7, 0, 'f'),
    ]; } },
    { name: 'THE HYMN, WITH VIOLINS', bars: 8, build: () => { const P = prog(TIDE, { tr: 2 }); return [
      ...bed(P, { big: 1, fill: true }), ...seq('ff ' + TIDEH, 'vln', 0, { ...VLN, tr: 2 }), ...seq('ff ' + TIDEH, 'vln', 0, { ...VLN, tr: 2, oct: -1, v: 0.8 }), ...seq('f ' + TIDEH, 'flute', 0, { ...VLN, tr: 2 }), ...seq('ff ' + TIDET, 'horn', 0, { ...HRN, tr: 2 }), ...seq('ff ' + TIDET, 'tpt', 0, { ...HRN, tr: 2 }), ...seq('ff ' + TIDET, 'tbn', 0, { ...HRN, tr: 2, oct: -1 }), ...H.grand(TIDET, P, 0, { tr: 2 }),
    ]; } },
    // First Light, and the choir over it
    { name: 'FULL MOON', bars: 8, build: () => { const P = prog(MOON); return [
      ...impact('C2', 0), ...H.tutti(MOONT, 0, { by: '-tbn', tpt: 0 }), ...seq('ff ' + MOONT, 'vln', 0, { ...VLN, oct: 1, v: 0.8 }).filter(e => e.m <= 88), ...H.grand(MOONT, P, 0), ...H.sing('ff ' + MOONH, P, 0, { parts: 3, vow: 'ao' }), ...H.wave(P, 0, { mid: 64, dyn: 'f', v: 1.2 }), ...H.roll(P, 'piano', 0, { lo: 31, dyn: 'f', pat: LH, hold: 4, release: 0.6 }), ...H.run(P, 'vlaspic', 0, { mid: 65, dyn: 'mf' }),
      ...H.riff(P, 0, 'R..r..R.R..r..r.', { piano: 0, brass: 0 }), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'f' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f' }), ...H.pad(P, 'tbn', 0, { mid: 55, dyn: 'f' }), ...H.low(P, 'tuba', 0, { lo: 34, dyn: 'f' }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.kit('drive', 0, 8, { fill: true, crash: 'ff', v: 0.9 }), hit('crash', 0, 4, 0, 'f'), hit('gong', 0, 0, 0, 'f'),
    ]; } },
    { name: 'A BREATH', bars: 4, bpm: 84, slow: [48, 1.5], build: () => { const P = prog('Am F Dm E'); return [
      ...H.solo('f E5.12 F5.2 E5.2 | A5.12 G5.4 | F5.8 D5.8 | E5.16>', 0), ...H.block(P, 'piano', 0, '....5-------4---', { mid: 57, dyn: 'mp', attack: 0.002, gate: 1.3, ...PNO }), ...H.low(P, 'piano', 0, { lo: 31, dyn: 'mf', ...PNO }), ...seq('mp A3.4 B3.4 C4.8 | C4.16 | A3.8 F4.8 | E4.8 G#4.8', 'vc', 0, { attack: 0.2, release: 0.9, vib: 12 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p', attack: 0.5 }), ...drums('9..6............', 'odaiko', 0, 4, { v: 0.46 }), ...drums('9..6............', 'bdrum', 0, 4, { v: 0.5 }), hit('cym', 0, 3, 4, 'mf'),
    ]; } },
    { name: 'SHE WAKES THEM', bars: 8, build: () => H.stairs(prog(WAKE), WAKET, { hit: SLOWHIT }) },
    // the long tune and the quick one together, a whole step up; the choir comes back for the second half
    { name: 'BOTH AT ONCE, HIGHER', bars: 8, build: () => { const P = prog(A1, { tr: -1 }); return [...impact('B1', 0, { v: 1.1 }), ...bed(P, { big: 1 }), ...long(HERS1, -1), ...H.grand(HERS1, P, 0, { tr: -1, oct: -1 }), ...quick(WAKE1, { tr: 2 })]; } },
    { name: 'BOTH, TO THE END', bars: 8, build: () => { const P = prog(A2, { tr: -1 }); return [...bed(P, { big: 1, fill: true }), ...long(HERS2, -1), ...H.grand(HERS2, P, 0, { tr: -1, oct: -1 }), ...quick(WAKE2, { tr: 2 }), ...H.sing('ff F#5.16 | G5.16 | F#5.16 | E5.16 | E5.16 | F#5.16 | E5.8 G5.8 | F#5.16<', P, 0, { parts: 3, vow: 'ao' }), hit('crash', 1, 4, 0, 'ff'), hit('crash', 1, 6, 0, 'f')]; } },
    // a blow, one violin, and one long chord
    { name: 'OPEN', bars: 4, build: () => { const P = prog('F Bb'), R = prog('E'), L = 'C5.12 D5.2 C5.2 | F5.8 D5.8'; return H.hush([
      ...H.hush([...H.lead(L, P, 0), ...seq('ff ' + L, 'horn', 0, { ...HRN, oct: -1 }), ...H.riff(P, 0, 'R..rR..rR..rR.rr|R..rR..rR.r.R...'), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'ff', release: 0.2 }), ...H.low(P, 'organped', 0, { lo: 26, dyn: 'ff', release: 0.2 }), ...H.kit('race', 0, 2, { crash: 'ff' })], 30),
      ...H.solo('ff E5.8 F5.4 E5.4', 2), ...drums('9..6....9..6....', 'odaiko', 2, 1, { v: 0.55 }), ...drums('9..6....9..6....', 'bdrum', 2, 1, { v: 0.55 }),
      ...H.lead('E5.8 G#5.8<', R, 3), ...seq('ff E5.8 G#5.8<', 'horn', 3, { ...HRN, oct: -1 }), ...H.riff(R, 3, 'R.r.R.r.RRRRRRRR'), ...H.pad(R, 'organ', 3, { mid: 62, dyn: 'ff' }), ...H.low(R, 'organped', 3, { lo: 26, dyn: 'ff' }), ...H.pad(R, 'tbn', 3, { mid: 55, dyn: 'f', swell: 1 }), ...drums('3.3.4.4.55667789', 'snare', 3, 1, { v: 0.5 }), ...drums('9.6.9.6.99999999', 'odaiko', 3, 1, { v: 0.6 }), hit('timproll', 1, 3, 0, 'ff'), hit('crash', 1, 3, 0, 'f'),
    ], 62); } },
  ],
});
})();
