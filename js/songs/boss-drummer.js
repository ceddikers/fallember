'use strict';
// BOSS · THE STORM DRUMMER (plan 66, 2026-12-19). Two songs on one tune, the drums in front of everything.
//   boss-drummer    "Keep Time"      a festival beat on the big drums, the tune on horns and low strings over it, and gaps
//                                    of one bar where only the drums play. First Light on one violin in the calm.
//   boss-drummer-2  "Five Thunders"  from the first time all five drums are lit: a step up and faster, everybody, organ, choir.
// D minor, 144 bpm; then E minor, 160 bpm. First Light in D.
(() => {
const E = Epic, H = House, { drums, hit, impact } = Mu, { prog } = H, L = E.LIGHT[16];
const CH = 'Dm Dm Bb C Dm Gm A Dm', TUNE = 'D4.6 F4.2 A4.4 G4.4 | F4.4 E4.4 D4.8 | Bb3.6 D4.2 F4.4 A4.4 | G4.12 r.4 | D4.6 F4.2 A4.4 D5.4 | Bb4.4 A4.4 G4.8 | A4.4 G4.4 E4.4 Db4.4 | D4.12 r.4';
// the festival beat: don, don, do-ko don. And the roll that answers it
const FEST = '9..5..9.9.5.9...', ROLL = '5.5.5555', RIFF = 'R..rR..rR.r.R...', IRON = '9..5..5.9..5..5.';
const beat = (bars, v = 0.55) => [...drums(FEST, 'odaiko', 0, bars, { v }), ...drums('....5.......5.5.', 'cym', 0, bars, { v: 0.14 })];
// the tune over the beat
const tale = (tr, o) => { const P = prog(CH, { tr }); return [...E.bed(P, { riff: RIFF, kit: 'drive', ...o }), ...E.play(TUNE, o.who, { tr }), ...H.grand(TUNE, P, 0, { tr, v: 0.85, oct: -1 }), ...beat(8, o.loud ? 0.7 : 0.55), ...(o.loud ? drums(IRON, 'cym', 0, 8, { v: 0.16 }) : [])]; };
// the drums alone for a bar, then everybody on a bar of the tune, four times
const CUT = 'r.16 | D4.6 F4.2 A4.4 G4.4 | r.16 | F4.4 E4.4 D4.8 | r.16 | Bb3.6 D4.2 F4.4 A4.4 | r.16 | A4.4 G4.4 E4.4 D4.4';
const calls = (tr, o = {}) => {
  const P = prog('Dm Dm Dm Dm Bb Bb A A', { tr }); let bed = E.bed(P, { riff: RIFF, kit: 'drive', crash: 'ff', weight: 1, ...o.bed }), piano = H.grand(CUT, P, 0, { tr, v: 0.85, oct: -1 });
  for (const b of [0, 2, 4, 6]) { bed = H.hush(bed, b * 16, b * 16 + 16); piano = H.hush(piano, b * 16, b * 16 + 16); }
  return [...bed, ...piano, ...E.play(CUT, o.who || E.WHO.all, { tr }), ...beat(8, 0.8), ...[1, 3, 5, 7].flatMap((b, i) => impact((tr ? ['E2', 'E2', 'C2', 'B1'] : ['D2', 'D2', 'Bb1', 'A1'])[i], b, { v: 0.7 }))];
};
SONGS['boss-drummer'] = E.song({
  title: 'BOSS · THE STORM DRUMMER', name: 'Keep Time', info: 'D minor, First Light in D · 4/4 · 144 bpm · big drums in front, horns, low strings, piano, one violin',
  bpm: 144, cut: false, gain: 0.78, mix: { rin: 0.4 },
  sections: [
    // one drum, then the beat
    { name: 'ONE DRUM', bars: 4, build: () => { const P = prog('Dm Dm Bb A', {}); return [...drums('9...............|9.......9.......|9...9...9...9...|9.9.9.9.99999999', 'odaiko', 0, 4, { v: 0.7 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mf', attack: 0.3 }), hit('timproll', 1, 3, 0, 'f')]; } },
    { name: 'KEEP TIME', bars: 8, build: () => tale(0, { who: 'vc horn-1', crash: 'mf' }) },
    { name: 'ON THE BEAT', bars: 8, build: () => calls(0) },
    { name: 'KEEP TIME, WITH HORNS', bars: 8, build: () => tale(0, { who: E.WHO.brass + ' vc vla-1*1.2', weight: 1, crash: 'f' }) },
    // the festival, years ago: First Light on one violin, in D
    { name: 'THE FESTIVAL', bars: 8, bpm: 88, slow: [108, 1.4], build: () => E.calm(prog(L.TP.replace('Bb/D', 'Bb'), { tr: -1 }), L.T, { who: 'svln', tr: -1, heart: 1 }) },
    { name: 'LOUDER', bars: 8, build: () => tale(0, { who: E.WHO.all, weight: 1, crash: 'ff', loud: 1 }) },
  ],
});
SONGS['boss-drummer-2'] = E.song({
  title: 'BOSS · THE STORM DRUMMER, ALL FIVE LIT', name: 'Five Thunders', info: 'E minor · 4/4 · 160 bpm · everybody, the big drums, the organ, and the choir at the end',
  bpm: 160, cut: false, gain: 0.8, mix: { rin: 0.4 }, rise: { bars: 2, build: () => [...Mu.rise('E2', 2), ...drums('9...9...9...9...|9.9.9.9.99999999', 'odaiko', 0, 2, { v: 0.6 })] },
  sections: [
    { name: 'FIVE THUNDERS', bars: 8, build: () => tale(2, { who: E.WHO.brass + ' vln vla-1*1.2', weight: 1, crash: 'ff', loud: 1 }) },
    { name: 'ON THE BEAT, AGAIN', bars: 8, build: () => calls(2, { bed: { organ: 1 } }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 2) },
    { name: 'THE WHOLE SKY', bars: 8, build: () => { const P = prog(CH, { tr: 2 }); return [...tale(2, { who: E.WHO.all, weight: 1, organ: 1, crash: 'ff', loud: 1 }), ...H.sing('ff A4.16 | A4.16 | F4.16 | G4.16 | A4.16 | G4.16 | A4.16 | A4.16', P, 0, { tr: 2, parts: 2, vow: 'a' })]; } },
  ],
});
})();
