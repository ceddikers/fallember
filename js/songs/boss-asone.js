'use strict';
// BOSS · THE TWO AS ONE (plan 50). Written again from nothing on 2026-12-14, the third time, along with hers: "I think I want a rework on saint's and
// the mix, the shrouded man one is nice". So this one is the two of them for real: his tune, note for note (js/songs/boss-shroud.js), and her new one
// (js/songs/boss-saint.js), which was written to lie over it. He leans six, six and four; she holds a long note while he moves and moves while he holds.
// He has the piano and the brass, she has the violins, the rocking strings and the heartbeat. Nothing is plucked or chimed (H.wave and not a harp).
// Phase 1, "Back to Back": B flat minor, 4/4, 150. A LINE EACH: her violin, his piano. BACK TO BACK. HERS, THEN HIS. HIS, THEN HERS. ONE STEP: a tune
// that does both, his bar and then her bar. NEITHER LETS GO: the same phrase three times, a minor third higher each time. QUIET, TOGETHER: his tune on
// the piano and hers on one violin, slow, and nothing else. THE CLIMB. BOTH, all sixteen bars.
// Phase 2, "One": C minor, 156. IT COMES APART. SEVEN: seven beats, which fits neither of them. BOTH. THE FALL. THE STAIRS. FIRST LIGHT in E flat, its own
// key, with the choir. A BREATH. BOTH, a half step up, to the end. The choir sings in four places only. Plan 09, section 7, has the rules.
(() => {
const { seq, drums, hit, impact } = Mu, H = House, { prog } = H;
const VLN = { attack: 0.06, release: 0.5, vib: 13 }, HRN = { attack: 0.05, release: 0.4, vib: 6 }, PNO = { release: 1.1 };
const cut = (str, a, b) => str.split('|').slice(a, b).join('|'), cutC = (str, a, b) => str.split(' ').slice(a, b).join(' ');

// both tunes, in C minor
const A1 = 'Cm Ab Eb Bb Fm Cm/Eb Ab Gsus,G', A2 = 'Cm Ab Eb/G Bb Fm Cm Db G';
const HIS1 = 'C5.6 D5.6 Eb5.4 | Eb5.4 D5.2 C5.2 G5.8 | F5.6 Eb5.6 Bb4.4 | D5.8 F5.4 D5.4 | C5.6 Eb5.6 Ab5.4 | G5.8 F5.2 Eb5.2 C5.4 | Eb5.6 D5.6 C5.4 | D5.8 B4.8';
const HIS2 = 'G5.6 F5.6 Eb5.4 | Eb5.4 F5.2 G5.2 C6.8 | Bb5.6 G5.6 Eb5.4 | F5.12 Eb5.2 F5.2 | Ab5.6 G5.6 F5.4 | Eb5.4 F5.2 Eb5.2 D5.4 C5.4 | Db5.6 F5.6 Ab5.4 | G5.16';
const HERS1 = 'G5.12 Ab5.2 G5.2 | C6.12 Bb5.4 | Bb5.8 G5.8 | Bb5.4 Ab5.4 F5.8 | Ab5.12 Bb5.2 Ab5.2 | Eb6.8 D6.4 C6.4 | C6.6 Bb5.6 Ab5.4 | G5.16';
const HERS2 = 'C6.12 D6.2 C6.2 | Eb6.12 C6.4 | Bb5.6 C6.2 Bb5.4 G5.4 | Bb5.8 D6.8 | C6.12 Db6.2 C6.2 | Eb6.8 Bb5.4 G5.4 | Ab5.8 Db6.8 | D6.8 B5.8';
const OVER2 = 'G5.16 | Ab5.16 | G5.16 | F5.16 | F5.16 | G5.16 | F5.8 Ab5.8 | G5.16<';      // what the choir holds over both, the last time
const LEAN = 'R..r..R..r..R.rr', SLEEP = 'R..r....R..r....', BOTHR = 'R..rR.R..r..R.rr';          // the low rhythm: his, hers, both
const LH = [0, 2, 3, 2, 4, 2, 3, 2];

// his way of playing: the piano running, the brass, his lean
const his = (P, tune, tr, o = {}) => [
  ...H.grand(tune, P, 0, { tr, v: 1.1 }), ...seq('ff ' + tune, 'horn', 0, { ...HRN, tr, oct: -1, v: 1.2 }), ...seq('ff ' + tune, 'tpt', 0, { ...HRN, tr, oct: -1 }), ...seq('ff ' + tune, 'tbn', 0, { ...HRN, tr, oct: -2, v: 1.1 }), ...seq('f ' + tune, 'vc', 0, { ...VLN, tr, oct: -1 }),
  ...H.roll(P, 'piano', 0, { lo: 34, dyn: 'f', release: 0.5 }), ...(o.band === 0 ? [] : [...H.riff(P, 0, LEAN, { piano: 0 }), ...H.run(P, 'vlaspic', 0, { mid: 62, dyn: 'f' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.25 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mf' }), ...H.kit('drive', 0, P.bars, { fill: o.fill, crash: o.crash })]),
];
// and hers: violins in two octaves, strings rocking, the heart
const hers = (P, tune, tr, o = {}) => [
  ...seq('ff ' + tune, 'vln', 0, { ...VLN, tr }), ...seq('ff ' + tune, 'vln', 0, { ...VLN, tr, oct: -1, v: 0.8 }).filter(e => e.m >= 55), ...seq('f ' + tune, 'flute', 0, { ...VLN, tr }), ...seq('f ' + tune, 'oboe', 0, { ...HRN, tr }), ...seq('f ' + tune, 'vla', 0, { ...VLN, tr, oct: -1, v: 1.2 }),
  ...(o.band === 0 ? [] : [...H.wave(P, 0, { mid: 62, dyn: 'f', v: 1.2 }), ...H.roll(P, 'piano', 0, { lo: 31, dyn: 'f', pat: LH, hold: 4, release: 0.6 }), ...H.riff(P, 0, SLEEP, { piano: 0, brass: 0 }), ...H.pad(P, 'horn', 0, { mid: 56, n: 2, dyn: 'mp' }), ...H.low(P, 'vc', 0, { lo: 36, dyn: 'f', vib: 8 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'mf', release: 0.3 }), ...H.kit('beat', 0, P.bars, { fill: o.fill, crash: o.crash })]),
];
const at = (bar, list) => list.map(e => ({ ...e, t: e.t + bar * 16 }));
// both at once, and one band for the two of them. o.choir: the choir on long notes over it
function both(half, tr, o = {}) {
  const P = prog(half === 1 ? A1 : A2, { tr }), x = { band: 0 };
  return [
    ...his(P, half === 1 ? HIS1 : HIS2, tr, x), ...hers(P, half === 1 ? HERS1 : HERS2, tr, x), ...H.riff(P, 0, BOTHR, { piano: 0 }), ...H.run(P, 'vlaspic', 0, { mid: 62, dyn: 'f' }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.25 }), ...H.pad(P, 'organ', 0, { mid: 60, dyn: 'f', release: 0.25 }), ...H.low(P, 'tuba', 0, { lo: 34, dyn: 'f' }),
    ...H.kit(o.kit || 'drive', 0, 8, { fill: o.fill, crash: 'ff' }), ...(o.choir ? H.sing('ff ' + OVER2, P, 0, { tr, oct: -1, parts: 3, vow: 'ao', v: 1.1 }) : []),
  ];
}

const STEP = 'Fm Bb Eb Cm Ab Bb Gsus G', STEPT = 'Ab4.6 C5.6 F5.4 | D5.12 Eb5.2 D5.2 | G5.6 F5.6 Eb5.4 | C5.12 D5.2 Eb5.2 | Ab5.6 G5.6 Eb5.4 | F5.12 G5.2 F5.2 | C6.6 D6.2 C6.8 | B5.16<';
const STEPU = 'C5.16 | F4.8 Bb4.8 | Bb4.8 G4.8 | G4.16 | C5.8 Ab4.8 | Bb4.8 D5.8 | G4.8 C5.8 | D5.8 G4.8';
const PIECES = 'Cm Cm Ebm Ebm Gbm Gbm Db G', CELL = 'G4.6 Ab4.2 G4.8 | C5.6 D5.6 Eb5.4';      // her turn, and then his three notes up
const CLIMB = 'Gb Ab Adim7 Bbm B C#m G#7sus G#7', CLIMBT = 'Gb4.8 Db5.8 | Ab4.8 Eb5.8 | A4.8 Eb5.8 | Bb4.8 F5.8 | B4.8 F#5.8 | C#5.8 G#5.8 | G#5.8 C#6.8 | C6.16<';
const SLOWHIT = '9.....9...9...9.';

SONGS['boss-asone'] = H.song({
  title: 'BOSS · THE TWO AS ONE', name: 'Back to Back', info: 'B-flat minor, then C-sharp minor · 4/4 · 150 bpm, slow at the start and in the middle · his piano and brass, her violins and rocking strings, organ, big drums',
  bpm: 150, loop: 1, hard: true, cut: true, p2: 'boss-asone-2', mix: H.MIX, gain: 0.87,
  sections: [
    { name: 'A LINE EACH', bars: 4, bpm: 78, slow: [52, 1.6], build: () => { const P = prog('Cm Ab Fm Gsus,G', { tr: -2 }), L = l => l.filter(e => e.t >= 32); return [
      ...H.solo('f G5.12 Ab5.2 G5.2 | C6.12 Bb5.4', 0, { tr: -14 }), ...seq('p Bb2.16 | Gb2.16', 'vc', 0, { attack: 0.8, release: 1.2 }), ...H.pad(P, 'vla', 0, { mid: 56, dyn: 'p', n: 2, attack: 0.8, release: 1 }).filter(e => e.t < 32), ...drums('9..6............', 'odaiko', 0, 2, { v: 0.46 }), ...drums('9..6............', 'bdrum', 0, 2, { v: 0.5 }),
      ...seq('f Ab5.4 G5.2 F5.2 C5.8 | D5.8 B4.8', 'piano', 2, { ...PNO, tr: -2 }), ...L(H.run(P, 'piano', 0, { every: 2, mid: 55, pat: [0, 1, 2, 3, 4, 3, 2, 1], dyn: 'mp', hold: 4, ...PNO })), ...L(H.low(P, 'piano', 0, { lo: 34, dyn: 'mf', ...PNO })), hit('timproll', 0, 3, 8, 'mf'), hit('cym', 0, 3, 8, 'mp'),
    ]; } },
    { name: 'BACK TO BACK', bars: 4, build: () => { const P = prog('Cm Cm Db G', { tr: -2 }), C = 'ff G4.12 Ab4.2 G4.2 | C5.6 D5.6 Eb5.4 | F5.6 Ab5.6 F5.4 | D5.8 B4.8<', T = { tr: -2 }; return H.hush([
      ...impact('Bb1', 0, { v: 1.2 }), ...H.riff(P, 0, 'R..r....R..r....|R..rR..rR..rR.rr|R..r..R..r..R.rr|R...R...R.R.RRRR'), ...seq(C, 'vln', 0, { ...VLN, ...T }), ...seq(C, 'vla', 0, { ...VLN, ...T, v: 1.4 }), ...seq(C, 'horn', 0, { ...HRN, ...T, oct: -1 }), ...seq(C, 'tbn', 0, { ...HRN, ...T, oct: -2 }), ...seq(C, 'tpt', 0, { ...HRN, ...T, oct: -1 }).filter(e => e.t >= 16), ...H.grand(C.slice(3), P, 0, T).filter(e => e.t >= 16),
      ...H.run(P, 'vlaspic', 0, { mid: 62, dyn: 'f' }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.3 }), ...H.kit('drive', 0, 4, { fill: true, crash: 'ff' }), hit('gong', 1, 0, 0, 'f'),
    ], 60); } },
    { name: 'HERS, THEN HIS', bars: 8, build: () => [...hers(prog(cutC(A1, 0, 4), { tr: -2 }), cut(HERS1, 0, 4), -2, { crash: 'f' }), ...at(4, his(prog(cutC(A1, 4, 8), { tr: -2 }), cut(HIS1, 4, 8), -2, {}))] },
    { name: 'HIS, THEN HERS', bars: 8, build: () => [...his(prog(cutC(A2, 0, 4), { tr: -2 }), cut(HIS2, 0, 4), -2, {}), ...at(4, hers(prog(cutC(A2, 4, 8), { tr: -2 }), cut(HERS2, 4, 8), -2, { fill: true }))] },
    // a tune for the two of them: his bar, her bar, all the way up
    { name: 'ONE STEP', bars: 8, build: () => { const P = prog(STEP, { tr: -2 }); return [
      ...H.lead(STEPT, P, 0, { tr: -2 }), ...seq('ff ' + STEPT, 'horn', 0, { ...HRN, tr: -2, oct: -1 }), ...seq('f ' + STEPT, 'clar', 0, { ...HRN, tr: -2 }), ...seq('f ' + STEPU, 'tbn', 0, { ...HRN, tr: -2, oct: -1 }), ...H.wave(P, 0, { mid: 62, dyn: 'f', v: 1.1 }), ...H.roll(P, 'piano', 0, { lo: 31, dyn: 'f', pat: LH, hold: 4, release: 0.6, v: 0.9 }),
      ...H.riff(P, 0, LEAN + '|' + SLEEP, { piano: 0 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'mf' }), ...H.kit('drive', 0, 8, { fill: true }),
    ]; } },
    { name: 'NEITHER LETS GO', bars: 8, build: () => { const P = prog(PIECES, { tr: -2 }), END = 'ff Ab4.6 Db5.6 F5.4 | G5.16<', Q = (i, o) => [0, 3, 6].flatMap((tr, k) => seq((k === 2 ? 'ff ' : 'f ') + CELL, i, 2 * k, { ...o, tr: tr - 2 })).concat(seq(END, i, 6, { ...o, tr: -2 })); return [
      ...Q('horn', { ...HRN, oct: -1, v: 1.1 }), ...Q('tpt', { ...HRN, oct: -1 }), ...Q('tbn', { ...HRN, oct: -2 }), ...Q('vln', VLN), ...Q('vla', { ...VLN, v: 1.3 }), ...Q('piano', { release: 0.6, oct: -1, v: 1.2 }), ...Q('piano', { release: 0.6, v: 1.1 }),
      ...H.riff(P, 0, 'R..r..R.R..r.r.r'), ...H.run(P, 'vlaspic', 0, { mid: 60, dyn: 'f' }), ...H.pad(P, 'organ', 0, { mid: 58, dyn: 'f', release: 0.2 }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.2 }), ...H.low(P, 'tuba', 0, { lo: 34, dyn: 'f' }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.kit('drive', 0, 8, { fill: true }), hit('gong', 1, 0, 0, 'mf'), hit('crash', 0, 2, 0, 'f'), hit('crash', 1, 4, 0, 'f'),
    ]; } },
    // the two tunes at the same time, slow, with nobody else
    { name: 'QUIET, TOGETHER', bars: 8, bpm: 84, slow: [112, 1.5], build: () => { const P = prog(A1, { tr: -2 }); return [
      ...seq('f ' + HIS1, 'piano', 0, { ...PNO, tr: -2 }), ...H.run(P, 'piano', 0, { every: 2, mid: 53, pat: [0, 1, 2, 3, 4, 3, 2, 1], dyn: 'p', hold: 4, ...PNO }), ...H.low(P, 'piano', 0, { lo: 34, dyn: 'mp', ...PNO }), ...H.solo('mf ' + HERS1, 0, { tr: -2, attack: 0.15 }), ...H.low(P, 'vc', 0, { lo: 38, dyn: 'mp', attack: 0.4, release: 1, vib: 8 }), ...H.pad(P, 'vla', 0, { mid: 56, dyn: 'pp', attack: 0.7, release: 1 }).filter(e => e.t >= 64),
      ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p', attack: 0.5 }), ...drums('9..6............', 'odaiko', 0, 7, { v: 0.46 }), hit('timproll', 0, 7, 0, 'mf'), hit('cym', 0, 7, 8, 'mp'),
    ]; } },
    { name: 'THE CLIMB', bars: 8, build: () => H.stairs(prog(CLIMB), CLIMBT, { choir: 0, hit: SLOWHIT }) },
    { name: 'BOTH', bars: 8, build: () => [...both(1, 1), hit('gong', 0, 0, 0, 'f')] },
    { name: 'BOTH, THE REST OF IT', bars: 8, build: () => both(2, 1, { fill: true }) },
  ],
});

// ---------------------------------------------------------------- phase 2, in C minor: both tunes where they are written
const S7 = { barLen: 14 }, SEVEN = 'Cm Cm Ab Ab Fm Fm G G', LOW7 = 'ff C5.10 Db5.2 C5.2 | G5.14 | Eb5.10 F5.2 Eb5.2 | C5.14 | Ab4.10 Bb4.2 Ab4.2 | F5.14 | D5.10 Eb5.2 D5.2 | B4.8 G4.6', TOP7 = 'r.14 | G4.4 C5.4 Eb5.6 | r.14 | Ab4.4 Eb5.4 Ab5.6 | r.14 | C5.4 F5.4 Ab5.6 | r.14 | D5.4 F5.4 G5.6<';
const FALL = 'Cm G/B Gm/Bb F/A Ab Cm/G F#dim7 G', FALLT = 'ff G5.12 Ab5.2 G5.2 | D6.16 | D6.8 Bb5.8 | C6.12 A5.4 | C6.8 Ab5.8 | G5.8 Eb5.8 | C5.8 Eb5.8 | D5.8 B5.8<';
const UP = 'Ab Bb Bdim7 Cm Db Ddim7 Bb7sus Bb7', UPT = 'Ab4.8 Eb5.8 | Bb4.8 F5.8 | B4.8 F5.8 | C5.8 G5.8 | Db5.8 Ab5.8 | D5.8 Ab5.8 | Eb5.8 Ab5.8 | Bb5.16<';
const L1 = 'Eb Bb/D Cm Ab Fm Bb Eb/G Bb', L2 = 'Ab Bb Gm Cm Fm Bb Eb G7';
const LT1 = 'G5.4 F5.2 Eb5.2 Bb4.8 | F5.4 Eb5.2 D5.2 Bb4.8 | Eb5.4 D5.2 C5.2 G5.6 F5.2 | Eb5.12 r.4 | Ab5.4 G5.2 F5.2 C5.8 | D5.4 Eb5.2 F5.2 Bb5.8 | G5.6 F5.2 Eb5.4 C5.4 | D5.16', LV1 = LT1.replace('Bb5.8', 'D5.8');
const LT2 = 'C6.6 Bb5.2 Ab5.4 Eb5.4 | D6.6 C6.2 Bb5.4 F5.4 | Bb5.4 G5.4 D6.8 | Eb6.8 D6.4 C6.4 | Ab5.4 C6.4 F6.8 | F6.6 Eb6.2 D6.4 Bb5.4 | Eb6.16 | D6.8 B5.8<', LV2 = 'Eb5.16 | F5.16 | D5.8 G5.8 | Eb5.8 G5.8 | F5.8 Ab5.8 | F5.16 | G5.16 | G5.8 F5.8<';
const glory = (P, o = {}) => [
  ...H.wave(P, 0, { mid: 64, dyn: 'f', v: 1.2 }), ...H.roll(P, 'piano', 0, { lo: 31, dyn: 'f', pat: LH, hold: 4, release: 0.6 }), ...H.run(P, 'vlaspic', 0, { mid: 65, dyn: 'mf' }), ...H.riff(P, 0, 'R..r..R.R..r..r.', { piano: 0, brass: 0 }), ...H.low(P, 'tuba', 0, { lo: 34, dyn: 'f' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f' }), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'f' }), ...H.pad(P, 'tbn', 0, { mid: 55, dyn: 'f' }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'vc', 0, { lo: 40, dyn: 'f' }),
  ...H.kit('drive', 0, 8, { fill: o.fill, crash: 'ff', v: 0.9 }), hit('crash', 0, 4, 0, 'f'),
];

SONGS['boss-asone-2'] = H.song({
  title: 'BOSS · THE TWO AS ONE · PHASE 2', name: 'One', info: 'C minor, then E-flat major, then C-sharp minor · 4/4, with a part in seven · 156 bpm · his piano and brass, her violins, organ, big drums, and a choir of recorded singers in four places',
  bpm: 156, loop: 1, hard: true, cut: true, mix: H.MIX, gain: 0.7,
  sections: [
    // the choir once, on one chord; her violin with his piano under it; then everybody
    { name: 'IT COMES APART', bars: 4, bpm: 116, build: () => { const P = prog('Cm Cm Db G'), R = prog('Db G'), L = 'F5.6 Ab5.6 F5.4 | G5.6 F5.2 D5.8<'; return H.hush([
      ...impact('C2', 0, { v: 1.2 }), ...H.sing('ff G5.16>', prog('Cm'), 0, { parts: 3, vow: 'a' }), ...H.hush([...H.low(prog('Cm'), 'organped', 0, { lo: 26, dyn: 'ff' }), ...H.block(prog('Cm'), 'organ', 0, '9---------......', { mid: 64 })], 10),
      ...H.solo('f G5.12 Ab5.2 G5.2', 1), ...H.grand('C4.6 D4.6 Eb4.4', P, 1, { fill: 0, v: 1.1 }), ...drums('9..6............', 'odaiko', 1, 1, { v: 0.55 }), ...drums('9..6............', 'bdrum', 1, 1, { v: 0.55 }),
      ...H.lead(L, R, 2), ...seq('ff ' + L, 'horn', 2, { ...HRN, oct: -1 }), ...seq('ff ' + L, 'tbn', 2, { ...HRN, oct: -2 }), ...H.riff(R, 2, 'R..r..R..r..R.rr|R.r.R.r.RRRRRRRR'), ...H.pad(R, 'organ', 2, { mid: 62, dyn: 'ff', release: 0.2 }), ...H.low(R, 'organped', 2, { lo: 26, dyn: 'ff', release: 0.2 }),
      ...drums('9..6..9..6..9.66|9.6.9.6.99999999', 'odaiko', 2, 2, { v: 0.6 }), ...drums('3.3.4.4.55667789', 'snare', 3, 1, { v: 0.5 }), hit('crash', 1, 2, 0, 'ff'), hit('timproll', 1, 3, 0, 'ff'), hit('cym', 1, 3, 0, 'f'),
    ], 62); } },
    // two, two and three: seven beats in the bar. Her turn in the brass, three notes up in the violins
    { name: 'SEVEN', bars: 8, barLen: 14, build: () => { const P = prog(SEVEN, S7), DEEP = { every: 2, pat: [0, 0, 2, 0, 3, 2, 0], hold: 2, release: 0.4 }; return [
      ...impact('C2', 0, { ...S7, v: 1.1 }), ...H.riff(P, 0, 'R..rR..rR..R.r', { piano: 0 }), ...H.roll(P, 'piano', 0, { ...DEEP, lo: 24, dyn: 'ff' }), ...H.roll(P, 'piano', 0, { ...DEEP, lo: 36, dyn: 'ff', v: 0.9 }), ...H.roll(P, 'bassoon', 0, { ...DEEP, lo: 36, dyn: 'f', release: 0.15 }), ...H.run(P, 'vlaspic', 0, { mid: 62, dyn: 'f', pat: [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 3, 2, 1] }), ...H.bow(P, 0),
      ...seq(LOW7, 'horn', 0, { ...HRN, ...S7, oct: -1, v: 1.2 }), ...seq(LOW7, 'tpt', 0, { ...HRN, ...S7, oct: -1 }), ...seq(LOW7, 'tbn', 0, { ...HRN, ...S7, oct: -2, v: 1.1 }), ...H.lead(TOP7, P, 0).filter(e => e.inst !== 'vc'), ...H.low(P, 'organped', 0, { lo: 26, dyn: 'f', release: 0.15 }), ...H.pad(P, 'organ', 0, { mid: 60, dyn: 'mf', release: 0.15 }).filter(e => e.t >= 56), ...H.kit('drive', 0, 8, { ...S7, fill: true, crash: 0 }), hit('crash', 1, 4, 0, 'f', S7),
    ]; } },
    { name: 'BOTH', bars: 8, build: () => [...both(1, 0, {}), hit('gong', 0, 0, 0, 'f')] },
    { name: 'BOTH, THE REST OF IT', bars: 8, build: () => both(2, 0, { fill: true }) },
    { name: 'THE FALL', bars: 8, build: () => { const P = prog(FALL); return [
      ...seq(FALLT, 'vln', 0, { ...VLN, vib: 16 }), ...seq(FALLT, 'vln', 0, { ...VLN, oct: -1, v: 0.8 }), ...seq(FALLT, 'horn', 0, { ...HRN, oct: -1 }), ...seq(FALLT, 'vla', 0, { ...VLN, oct: -1, v: 1.3 }), ...H.run(P, 'piano', 0, { mid: 66, pat: [5, 4, 3, 4, 3, 2, 3, 2, 1, 2, 1, 0, 1, 2, 3, 4], dyn: 'f', release: 0.8, hold: 2, v: 0.9 }),
      ...H.low(P, 'organped', 0, { lo: 28, dyn: 'ff' }), ...H.low(P, 'vc', 0, { lo: 36, dyn: 'f', vib: 8 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'tbn', 0, { lo: 46, dyn: 'f' }), ...H.low(P, 'tuba', 0, { lo: 34, dyn: 'f' }), ...H.low(P, 'piano', 0, { lo: 24, dyn: 'f', release: 1 }), ...H.pad(P, 'organ', 0, { mid: 60, dyn: 'mf' }).filter(e => e.t >= 64),
      ...H.kit('half', 0, 7), ...drums('3.3.4.4.55667789', 'snare', 7, 1, { v: 0.5 }), ...drums('9...9...9.9.9.9.', 'odaiko', 7, 1, { v: 0.55 }), hit('timproll', 1, 7, 0, 'f'), hit('cym', 1, 7, 0, 'f'), hit('gong', 1, 0, 0, 'f'),
    ]; } },
    { name: 'THE STAIRS', bars: 8, build: () => H.stairs(prog(UP), UPT, { hit: SLOWHIT }) },
    { name: 'FIRST LIGHT', bars: 8, build: () => { const P = prog(L1); return [...impact('Eb2', 0), ...glory(P), ...H.sing('ff ' + LV1, P, 0, { parts: 2, vow: 'ao' }), ...H.grand(LT1, P, 0), ...H.tutti(LT1, 0, { by: '-tbn -vc', tpt: 0 })]; } },
    { name: 'FIRST LIGHT, HIGHER UP', bars: 8, build: () => { const P = prog(L2); return [...glory(P, { fill: true }), ...H.sing('ff ' + LV2, P, 0, { parts: 3, vow: 'ao' }), ...H.grand(LT2, P, 0, { oct: -1 }), ...H.tutti(LT2, 0, { by: '-tbn -vc -flute' }), hit('crash', 1, 6, 0, 'f')]; } },
    { name: 'A BREATH', bars: 4, bpm: 84, slow: [48, 1.5], build: () => { const P = prog('Cm Ab F#m/A G#7'); return [
      ...H.solo('f G5.12 Ab5.2 G5.2 | C6.12 Bb5.4 | A5.8 F#5.8 | G#5.8 C6.8<', 0), ...seq('f C5.6 D5.6 Eb5.4 | Eb5.4 D5.2 C5.2 G5.8 | F#5.6 C#5.6 A4.4 | C5.8 D#5.8', 'piano', 0, PNO), ...H.run(P, 'piano', 0, { every: 2, mid: 53, pat: [0, 1, 2, 3, 4, 3, 2, 1], dyn: 'p', hold: 4, ...PNO }), ...H.low(P, 'piano', 0, { lo: 34, dyn: 'mp', ...PNO }), ...H.low(P, 'vc', 0, { lo: 38, dyn: 'mp', attack: 0.4, release: 1 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p' }), ...drums('9..6............', 'odaiko', 0, 4, { v: 0.46 }), hit('timproll', 0, 3, 0, 'mf'), hit('cym', 1, 3, 0, 'f'),
    ]; } },
    { name: 'BOTH, HIGHER', bars: 8, build: () => [...impact('C#2', 0, { v: 1.1 }), ...both(1, 1, { kit: 'race' })] },
    { name: 'BOTH, TO THE END', bars: 8, build: () => H.hush([...both(2, 1, { kit: 'race', fill: true, choir: 1 }), hit('crash', 1, 4, 0, 'ff'), hit('crash', 1, 6, 0, 'f')], 126) },
    // a blow; her violin and his piano by themselves; one long chord
    { name: 'ONE', bars: 4, build: () => { const P = prog('A Ab'), R = prog('G'), L = 'C#5.6 E5.10 | C5.6 Eb5.10'; return H.hush([
      ...H.hush([...H.lead(L, P, 0), ...seq('ff ' + L, 'horn', 0, { ...HRN, oct: -1 }), ...seq('ff ' + L, 'tbn', 0, { ...HRN, oct: -2 }), ...H.riff(P, 0, 'R..r..R..r..R.rr|R..r..R..r..R...'), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'ff', release: 0.2 }), ...H.low(P, 'organped', 0, { lo: 26, dyn: 'ff', release: 0.2 }), ...H.kit('drive', 0, 2, { crash: 'ff' })], 30),
      ...H.solo('ff G5.12 Ab5.2 G5.2', 2), ...H.grand('C4.6 D4.6 Eb4.4', prog('A Ab Cm'), 2, { fill: 0, v: 1.1 }),
      ...H.lead('D5.6 G5.10<', R, 3), ...seq('ff D5.6 G5.10<', 'horn', 3, { ...HRN, oct: -1 }), ...H.riff(R, 3, 'R.r.R.r.RRRRRRRR'), ...H.pad(R, 'organ', 3, { mid: 62, dyn: 'ff' }), ...H.low(R, 'organped', 3, { lo: 26, dyn: 'ff' }), ...H.pad(R, 'tbn', 3, { mid: 55, dyn: 'f', swell: 1 }), ...drums('3.3.4.4.55667789', 'snare', 3, 1, { v: 0.5 }), ...drums('9.6.9.6.99999999', 'odaiko', 3, 1, { v: 0.6 }), hit('timproll', 1, 3, 0, 'ff'), hit('crash', 1, 3, 0, 'f'),
    ], 62); } },
  ],
});
})();
