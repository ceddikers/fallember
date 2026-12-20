'use strict';
// BOSS · THE MAGISTRATE (plan 56, step 19, 2026-12-20). Two songs on one bass line. It goes down eight steps, one a bar, and starts again, and nothing
// the rest of them play ever changes it: that is the law. His maul knocks three times before anybody may start.
//   boss-magistrate    "All Rise"       the bass line by itself, then a tune on top of it, then the whole court. First Light on a clarinet in the recess.
//   boss-magistrate-2  "Final Ruling"   from his third knock in the Final Ruling: a step up and faster, all the brass, organ and choir on the same eight bars.
// F-sharp minor, 4/4, 116 bpm; then G-sharp minor, 132 bpm. (Written in D minor.)
(() => {
const E = Epic, H = House, { hit, impact, drums } = Mu, { prog } = H, L = E.LIGHT[16];
const G8 = 'Dm Dm/C Bb A Gm Dm/F Eb A', CH = G8 + ' ' + G8, BASS = 'D4.16 | C4.16 | Bb3.16 | A3.16 | G3.16 | F3.16 | Eb3.16 | A3.16';
// the tune: a man reading something out, the same short-long over and over, higher the second time through
const TUNE = 'D5.6 D5.2 F5.8 | F5.6 E5.2 D5.8 | D5.6 D5.2 Bb5.8 | A5.6 G5.2 E5.8 | Bb5.6 A5.2 G5.8 | A5.6 G5.2 F5.8 | G5.6 G5.2 Bb5.8 | A5.12 C#5.4 | A5.6 A5.2 D6.8 | D6.6 C6.2 A5.8 | D6.6 C6.2 Bb5.8 | C#6.8 A5.8 | D6.6 C6.2 Bb5.8 | A5.6 F5.2 D6.8 | Eb6.8 Bb5.4 G5.4 | A5.16<';
// Cross-Examine: a question going up, and an answer that has been got ready
const CH2 = 'F C/E Dm A/C# Bb F/A Gm A', ASK = 'F5.4 A5.4 C6.8 | r.16 | D5.4 F5.4 A5.8 | r.16 | Bb5.4 D6.4 F6.8 | r.16 | G5.4 Bb5.4 D6.8 | C#6.16<', SAY = 'r.16 | E5.2 E5.2 D5.4 C5.8 | r.16 | C#5.2 C#5.2 E5.4 A4.8 | r.16 | C5.2 C5.2 A4.4 F5.8 | r.16 | r.16';
const STEP = 'R.......R.....r.', WALK = 'R..r..r.R..r..r.', MARCH = 'R..rR.r.R..rR.rr';
const court = (tr, o) => E.round(CH, TUNE, { tr, oct: -1, ...o });
const cross = (tr, ask, say, o) => { const P = prog(CH2, { tr }); return [...E.bed(P, o), ...E.play(ASK, ask, { tr }), ...E.play(SAY, say, { tr })]; };
// three knocks of the maul on the stone, at the top of a bar
const knocks = (bar, v = 1) => [0, 4, 8].flatMap(s => [hit('odaiko', 0, bar, s, 'ff'), hit('bdrum', 0, bar, s, 'ff')]).map(e => ({ ...e, v: e.v * v }));
SONGS['boss-magistrate'] = E.song({
  title: 'BOSS · THE MAGISTRATE', name: 'All Rise', info: 'F-sharp minor, First Light in A · 4/4 · 116 bpm · three knocks, one bass line that never changes, cellos, bassoon and oboe arguing, then everybody',
  bpm: 116, cut: false, gain: 0.8, p2: 'boss-magistrate-2',
  sections: [
    { name: 'THREE KNOCKS', bars: 4, build: () => [...knocks(0), ...knocks(2, 0.8), ...E.play('r.16 | D4.16 | r.16 | A3.16', 'vc-1 cb-2 bassoon-1', { dyn: 'f', tr: 4 })] },
    { name: 'THE LAW', bars: 8, build: () => [...E.bed(prog(G8, { tr: 4 }), { riff: STEP, brass: 0, rv: 1.2, lh: 0, kit: 'pulse', kv: 1, crash: 0 }), ...E.play(BASS, 'vc*1.5 bassoon*1.5 horn*.8', { tr: 4 })] },
    { name: 'HE READS IT OUT', bars: 16, build: () => court(4, { who: 'vc-1*1.8 vla-1*1.5 bassoon-1*1.2 horn-1*.8', riff: WALK, brass: 0, rv: 1.1, kit: 'light', kv: 0.9, crash: 0 }) },
    { name: 'CROSS-EXAMINE', bars: 8, build: () => cross(4, 'oboe-1*1.2 vln-1*.8', 'bassoon-1*1.5 vc-1', { riff: STEP, brass: 0, wave: 62, kit: 'light', crash: 'mf', fill: true }) },
    { name: 'THE WHOLE COURT', bars: 16, build: () => [...court(4, { who: E.WHO.strings + ' horn-1', riff: MARCH, weight: 1, kit: 'drive', crash: 'f', fill: true, run: 'vlaspic:62' }), hit('crash', 1, 8, 0, 'f')] },
    { name: 'RECESS', bars: 8, bpm: 88, slow: [80, 1.4], build: () => E.calm(prog(L.TP.replace('Bb/D', 'Bb'), { tr: -6 }), L.T, { who: 'clar', tr: -6 }) },
    { name: 'CROSS-EXAMINE, STANDING UP', bars: 8, build: () => [...cross(4, 'tpt-1 vln vln+1*.6', 'horn-1*1.2 tbn-2 vc-1', { riff: MARCH, weight: 1, kit: 'drive', crash: 'ff', fill: true })] },
  ], loop: 1,
});
SONGS['boss-magistrate-2'] = E.song({
  title: 'BOSS · THE MAGISTRATE, FINAL RULING', name: 'Final Ruling', info: 'G-sharp minor, First Light in B · 4/4 · 132 bpm · the same bass line with all the brass, organ and choir on it',
  bpm: 132, cut: false, gain: 0.8, rise: { bars: 2, build: () => Mu.rise('Ab1', 2) },
  sections: [
    { name: 'THE BENCH COMES UP', bars: 8, build: () => [...impact('Ab1', 0, { v: 1 }), ...E.bed(prog(G8, { tr: 6 }), { riff: MARCH, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true }), ...E.play(BASS, 'horn*1.2 tbn vc', { tr: 6 })] },
    { name: 'THREE LAWS', bars: 16, build: () => [...court(6, { who: E.WHO.strings + ' horn-1*1.1 tpt-1*.8', riff: MARCH, weight: 1, kit: 'drive', crash: 'ff', fill: true, run: 'vlaspic:63' }), hit('crash', 1, 8, 0, 'f')] },
    { name: 'CROSS-EXAMINE', bars: 8, build: () => cross(6, 'tpt-1 vln vln+1*.6 flute+1*.5', 'horn-1*1.3 tbn-2 vc-1', { riff: WALK, weight: 1, kit: 'drive', crash: 'ff', fill: true, run: 'vlaspic:62' }) },
    { name: 'NOT GUILTY', bars: 8, build: () => { const P = prog(L.TP.replace('Bb/D', 'Bb'), { tr: -4 }); return [...E.bed(P, { riff: STEP, brass: 0, wave: 64, weight: 1, kit: 'light', crash: 'ff', fill: true }), ...E.play(L.T, 'vln vln+1*.7 flute+1*.6 vla-1 horn-1 vc-1', { tr: -4 }), ...H.grand(L.T, P, 0, { tr: -4 })]; } },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 8) },
    { name: 'FINAL RULING', bars: 16, build: () => [...court(6, { who: E.WHO.all, riff: MARCH, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true, run: ['vlaspic:64', 'vlnspic:74:.5'] }), hit('crash', 1, 8, 0, 'ff'),
      ...H.sing('ff A4.16 | A4.16 | Bb4.16 | A4.16 | Bb4.16 | A4.16 | Bb4.16 | A4.16 | D5.16 | D5.16 | D5.16 | C#5.16 | D5.16 | D5.16 | Bb4.16 | C#5.16', prog(CH, { tr: 6 }), 0, { tr: 6, parts: 2, vow: 'a' })] },
  ],
});
})();
