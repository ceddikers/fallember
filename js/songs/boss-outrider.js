'use strict';
// BOSS · THE OUTRIDER (plan 56, step 13, 2026-12-20). Two songs on one tune, and the low strings are the horse.
//   boss-outrider    "Neck and Neck"   goes up through the gaits as she does: a walk, a canter, a gallop. First Light on one violin in the open.
//   boss-outrider-2  "The Long Ride"   from the moment she rides off to the horizon: a step up and faster, at a gallop all the way, choir at the end.
// G minor, 4/4, 144 bpm; then A minor, 160 bpm.
(() => {
const E = Epic, H = House, { hit, impact } = Mu, { prog } = H, L = E.LIGHT[16];
// the riding tune: a fourth up and held, as wide as the flats
const CH = 'Gm F Eb D Gm Bb/D Cm D Gm F Eb F Cm Gm/D D Gm', TUNE = 'D5.4 G5.8 D5.4 | A5.6 G5.2 F5.8 | G5.4 Bb5.8 G5.4 | A5.12 F#5.4 | D5.4 G5.8 Bb5.4 | Bb5.6 A5.2 F5.8 | Eb5.4 G5.4 C6.8 | D6.8 A5.8 | D6.4 Bb5.8 G5.4 | C6.6 Bb5.2 A5.8 | Bb5.4 G5.8 Bb5.4 | A5.8 C6.8 | Eb6.6 D6.2 C6.8 | D6.6 C6.2 Bb5.8 | A5.8 F#5.8 | G5.16';
// the answer: three steps up and over, like something jumped
const CH2 = 'Eb F Dm Gm Cm F Bb D', ANS = 'G5.4 Bb5.4 Eb6.8 | C6.4 A5.4 F5.8 | F5.4 A5.4 D6.8 | Bb5.8 G5.8 | C6.6 D6.2 Eb6.8 | C6.6 Bb5.2 A5.8 | Bb5.8 D6.8 | D6.8 A5.4 F#5.4<';
// four feet, three feet, and all of them at once
const WALK = 'R.......r.......', CANTER = 'R..r..R.R..r..R.', GALLOP = 'R.rrR.rrR.rrR.r.';
const ride = (tr, o) => E.round(CH, TUNE, { tr, oct: -1, ...o }), over = (tr, o) => E.round(CH2, ANS, { tr, oct: -1, ...o });
SONGS['boss-outrider'] = E.song({
  title: 'BOSS · THE OUTRIDER', name: 'Neck and Neck', info: 'G minor, First Light in B-flat · 4/4 · 144 bpm · one violin, low strings as the horse, horns, then the whole string section',
  bpm: 144, cut: false, gain: 0.8,
  sections: [
    { name: 'DUST ON THE RIDGE', bars: 4, build: () => { const P = prog('Gm Gm Eb D'); return [...E.bed(P, { riff: WALK, brass: 0, timp: 0, rv: 0.7, soft: 1, lh: 0, kit: 'pulse', kv: 0.6, crash: 0 }), ...E.play('r.16 | r.8 D5.8 | G5.8 Bb5.8 | A5.10 F#5.6<', 'svln', { dyn: 'f' })]; } },
    { name: 'AT A WALK', bars: 16, build: () => ride(0, { who: 'svln*1.15 vc-1*.6', riff: WALK, brass: 0, timp: 0, rv: 0.8, soft: 1, kit: 'pulse', kv: 0.7, crash: 0, keys: 0 }) },
    { name: 'AT A CANTER', bars: 8, build: () => over(0, { who: 'horn-1*1.2 vln vla-1*1.1', riff: CANTER, brass: 0, wave: 62, kit: 'light', crash: 'mf', fill: true }) },
    { name: 'AT A GALLOP', bars: 16, build: () => [...ride(0, { who: E.WHO.strings + ' horn-1', riff: GALLOP, brass: 0, weight: 1, kit: 'drive', crash: 'f', fill: true, run: 'vlaspic:62' }), hit('crash', 1, 8, 0, 'f')] },
    // the open flats with nobody on them: First Light on one violin, in B-flat
    { name: 'NOBODY LEFT TO RACE', bars: 8, bpm: 96, slow: [88, 1.4], build: () => E.calm(prog(L.TP.replace('Bb/D', 'Bb'), { tr: -5 }), L.T, { who: 'svln', tr: -5 }) },
    { name: 'AT A CANTER, WITH HORNS', bars: 8, build: () => over(0, { who: 'horn-1*1.2 tpt-1 vln vln+1*.6', riff: CANTER, weight: 1, wave: 63, kit: 'drive', crash: 'ff', fill: true }) },
  ],
});
SONGS['boss-outrider-2'] = E.song({
  title: 'BOSS · THE OUTRIDER, THE LONG RIDE', name: 'The Long Ride', info: 'A minor, First Light in C · 4/4 · 160 bpm · the same tune at a gallop: strings, horns, trumpets, organ, choir',
  bpm: 160, cut: false, gain: 0.8, rise: { bars: 4, build: () => Mu.rise('A1', 4) },
  sections: [
    { name: 'A DOT ON THE HORIZON', bars: 4, build: () => { const P = prog('Am F Dm E'); return [...impact('A1', 0, { v: 1 }), ...E.bed(P, { riff: GALLOP, weight: 1, kit: 'drive', crash: 'ff', fill: true, run: 'vlaspic:62' }), ...E.play('E5.4 A5.12 | A5.4 C6.12 | D6.8 A5.8 | B5.10 G#5.6<', 'horn-1*1.2 vln vln+1*.7')]; } },
    { name: 'COMING BACK', bars: 16, build: () => [...ride(2, { who: E.WHO.strings + ' horn-1*1.1 tpt-1*.8', riff: GALLOP, weight: 1, kit: 'drive', crash: 'ff', fill: true, run: 'vlaspic:63' }), hit('crash', 1, 8, 0, 'f')] },
    { name: 'OVER THEIR HEADS', bars: 8, build: () => over(2, { who: 'horn-1*1.3 tpt-1*1.2 tbn-2 vln*.9', riff: CANTER, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true, run: 'vlnspic:71:.5' }) },
    { name: 'SOMEBODY TO RACE', bars: 8, build: () => { const P = prog(L.TP, { tr: -3 }); return [...E.bed(P, { riff: WALK, brass: 0, wave: 64, weight: 1, kit: 'light', crash: 'ff', fill: true }), ...E.play(L.T, 'vln vln+1*.7 flute+1*.6 vla-1 horn-1 vc-1', { tr: -3 }), ...H.grand(L.T, P, 0, { tr: -3 })]; } },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 9) },
    { name: 'THE LONG RIDE', bars: 16, build: () => [...ride(2, { who: E.WHO.all, riff: GALLOP, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true, run: ['vlaspic:64', 'vlnspic:74:.5'] }), hit('crash', 1, 8, 0, 'ff'),
      ...H.sing('ff D5.16 | C5.16 | Bb4.16 | A4.16 | D5.16 | D5.16 | Eb5.16 | D5.16 | D5.16 | C5.16 | Bb4.16 | C5.16 | Eb5.16 | D5.16 | D5.16 | D5.16', prog(CH, { tr: 2 }), 0, { tr: 2, parts: 2, vow: 'a' })] },
  ],
});
})();
