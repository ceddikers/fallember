'use strict';
// BOSS · THE JUGGLER (plan 72, step 7, 2026-12-23). Three songs on one tune, all in threes. The tune is thrown: three notes up, and they come down again.
// Under it the third beat of the bar is always a little late, the way a thing thrown too high is.
//   boss-juggler    "Tonight Only"         a show waltz for one violin and a piano, plucked cellos, a clarinet, then the whole pit. First Light on the violin.
//   boss-juggler-2  "The Second Half"      from her finger going up: a music box and one small bell with nothing under them. Then everything, a step up.
//   boss-juggler-3  "Everything at Once"   from the lights going out: the tune turned to minor, horns, organ and choir. At the end the people in the
//                                          chairs hum First Light.
// G major, 3/4, 160 bpm; A major, 172 bpm; B-flat minor, ending in B-flat major, 176 bpm.
(() => {
const E = Epic, H = House, { seq, hit, impact } = Mu, { prog } = H, L = E.LIGHT[12], B = { barLen: 12 };
const CH = 'G G/B C Am D7 D7/F# G D7 G G/B C E7 Am D7 G G';
const TUNE = 'D5.4 B4.2 D5.2 G5.4 | F#5.4 E5.2 D5.2 B4.4 | E5.4 C5.2 E5.2 A5.4 | G5.6 E5.2 C5.4 | F#5.4 D5.2 F#5.2 A5.4 | C6.6 A5.2 F#5.4 | B5.8 G5.4 | D5.4 E5.4 F#5.4 | '
  + 'D5.4 B4.2 D5.2 G5.4 | B5.6 A5.2 G5.4 | E5.4 C5.2 E5.2 G5.4 | G#5.6 F#5.2 E5.4 | A5.4 C6.2 B5.2 A5.4 | F#5.4 A5.2 G5.2 F#5.4 | G5.8 D5.4 | G5.6 r.6';
// the answer: the slow things, a long way up and a long way down
const CH2 = 'Em B7/D# G/D A7/C# C G/B Am D7', ANS = 'G5.6 B5.6 | A5.8 F#5.4 | G5.4 B5.4 D6.4 | C#6.8 A5.4 | C6.6 E5.6 | D5.6 G5.6 | A5.4 B5.4 C6.4 | A5.6 F#5.6<';
// the same tune with the lights out
const CHm = 'Gm Gm/Bb Eb Cm D7 D7/F# Gm D7 Gm Gm/Bb Eb G7 Cm D7 Gm Gm';
const DARK = 'D5.4 Bb4.2 D5.2 G5.4 | F5.4 Eb5.2 D5.2 Bb4.4 | Eb5.4 Bb4.2 Eb5.2 G5.4 | G5.6 Eb5.2 C5.4 | F#5.4 D5.2 F#5.2 A5.4 | C6.6 A5.2 F#5.4 | Bb5.8 G5.4 | D5.4 E5.4 F#5.4 | '
  + 'D5.4 Bb4.2 D5.2 G5.4 | Bb5.6 A5.2 G5.4 | Eb5.4 Bb4.2 Eb5.2 G5.4 | B5.6 G5.2 F5.4 | Eb5.4 C6.2 Bb5.2 G5.4 | F#5.4 A5.2 G5.2 F#5.4 | G5.8 D5.4 | G5.6 r.6';
// one on the bass, two on the beat, and three late
const LATE = '....6....5..', waltz = (P, v = 1) => [...H.block(P, 'piano', 0, LATE, { mid: 62, dyn: 'mf', v: 1.1 * v, attack: 0.002, gate: 0.8, release: 0.3 }), ...H.drive(P, 'vcpizz', 0, 'R...........', { lo: 38, dyn: 'f', v })];
const box = (line, bars, o = {}) => seq('mf ' + line, 'gmmbox', o.bar || 0, { ...B, tr: o.tr || 0, oct: 1, release: 2, v: (o.v || 1) * 1.3 });
const bell = (bars, m, v = 0.4, from = 0) => Array.from({ length: bars }, (_, i) => ({ t: (from + i) * 12 + 9, inst: 'glock', m, len: 8, v: v * (i % 2 ? 0.7 : 1), swell: 0, o: { release: 1.4 } }));
const act = (ch, tune, tr, o) => { const P = prog(ch, { tr, barLen: 12 }); return [...E.bed(P, { lh: 0, ...o }), ...waltz(P, o.wv), ...E.play(tune, o.who, { tr, bl: 12, dyn: o.dyn }), ...(o.keys ? H.grand(tune, P, 0, { tr, oct: -1, v: 0.8 }) : [])]; };
const STEP = 'R.......r...|R.......r.r.', CATCH = 'R..r.R.r.r..', TUMBLE = 'R.rrR.r.rR.r', soft = { brass: 0, timp: 0, rv: 0.6, soft: 1, bow: 0, crash: 0 };
SONGS['boss-juggler'] = E.song({
  title: 'BOSS · THE JUGGLER', name: 'Tonight Only', info: 'G major, First Light in G · 3/4 · 160 bpm · solo violin and piano with the third beat late, plucked cellos, a clarinet, then the whole string section',
  bpm: 160, barLen: 12, cut: false, gain: 0.8, p2: 'boss-juggler-2', mix: { gmmbox: 0.8 },
  sections: [
    { name: 'THE CURTAIN', bars: 4, build: () => { const P = prog('G C D7 D7', B); return [...waltz(P), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mp' }), ...E.play('r.12 | r.8 G5.2 A5.2 | B5.2 C6.2 B5.2 A5.2 F#5.2 A5.2 | D5.6 C5.6<', 'svln', { bl: 12, dyn: 'f' })]; } },
    { name: 'LADIES AND GENTLEMEN', bars: 16, build: () => act(CH, TUNE, 0, { who: 'svln*1.2', riff: STEP, ...soft, kit: 'pulse', kv: 0.5, dyn: 'f' }) },
    { name: 'THE SLOW THINGS', bars: 8, build: () => act(CH2, ANS, 0, { who: 'clar*1.3 vln*.6', riff: STEP, ...soft, bow: 1, wave: 62, kit: 'light', kv: 0.7, dyn: 'f' }) },
    { name: 'THE WHOLE PIT', bars: 16, build: () => [...act(CH, TUNE, 0, { who: E.WHO.strings + ' clar*.8 flute+1*.5', riff: CATCH, brass: 0, kit: 'drive', crash: 'f', fill: true, keys: 1 }), hit('crash', 1, 8, 0, 'f', B)] },
    // between tricks: First Light on the violin, in G
    { name: 'THE BACK ROW', bars: 8, bpm: 104, slow: [94, 1.4], build: () => { const P = prog(L.TP.replace('Bb/D', 'Bb'), { tr: 4, barLen: 12 }); return E.calm(P, L.T, { who: 'svln', tr: 4 }); } },
    { name: 'THE SLOW THINGS, HIGHER', bars: 8, build: () => act(CH2, ANS, 0, { who: 'horn-1*1.1 vln vln+1*.6 clar*.7', riff: CATCH, weight: 1, wave: 63, kit: 'drive', crash: 'ff', fill: true, keys: 1 }) },
  ], loop: 1,
});
SONGS['boss-juggler-2'] = E.song({
  title: 'BOSS · THE JUGGLER, THE SECOND HALF', name: 'The Second Half', info: 'A major, First Light in A · 3/4 · 172 bpm · a music box and a small bell by themselves, then the same waltz with the whole orchestra',
  bpm: 172, barLen: 12, cut: false, gain: 0.8, p2: 'boss-juggler-3', mix: { gmmbox: 0.42, glock: 0.6 }, rise: { bars: 8, build: () => [...box('D5.4 B4.2 D5.2 G5.4 | F#5.4 E5.2 D5.2 B4.4 | E5.4 C5.2 E5.2 A5.4 | G5.12 | F#5.4 D5.2 F#5.2 A5.4 | C6.6 A5.2 F#5.4 | B5.12', 7, { tr: 2 }), ...bell(6, 88), hit('timproll', 0, 6, 0, 'mf', B), hit('timproll', 0, 7, 0, 'f', B)] },
  sections: [
    { name: 'EVERYTHING GOES UP', bars: 4, build: () => { const P = prog('G C Am D7', { tr: 2, barLen: 12 }); return [...impact('A1', 0, { ...B, v: 0.9 }), ...E.bed(P, { lh: 0, riff: TUMBLE, weight: 1, kit: 'drive', crash: 'ff', fill: true, run: 'vlaspic:62' }), ...waltz(P, 1.1), ...E.play('B5.8 D5.4 | C6.8 E5.4 | A5.4 B5.4 C6.4 | D6.6 F#5.6<', 'vln vln+1*.6 horn-1', { tr: 2, bl: 12 })]; } },
    { name: 'TONIGHT ONLY, ON THE LINE', bars: 16, build: () => [...act(CH, TUNE, 2, { who: E.WHO.strings + ' horn-1 flute+1*.6', riff: TUMBLE, brass: 0, weight: 1, kit: 'drive', crash: 'ff', fill: true, keys: 1, run: 'vlaspic:63' }), hit('crash', 1, 8, 0, 'f', B)] },
    { name: 'DON\'T LOOK DOWN', bars: 8, build: () => act(CH2, ANS, 2, { who: 'tpt-1 horn-1*1.2 vln*.9 clar*.6', riff: CATCH, weight: 1, wave: 64, kit: 'drive', crash: 'ff', fill: true, keys: 1 }) },
    // the music box again, with First Light on it
    { name: 'THE MUSIC BOX', bars: 8, bpm: 118, slow: [108, 1.3], build: () => { const P = prog(L.TP.replace('Bb/D', 'Bb'), { tr: -6, barLen: 12 }); return [...box(L.T, 8, { tr: -6 }), ...H.pad(P, 'vla', 0, { mid: 58, dyn: 'p', attack: 0.7, release: 1 }), ...H.low(P, 'vcpizz', 0, { lo: 40, dyn: 'mf' }), ...bell(7, 88, 0.3), hit('timproll', 0, 7, 0, 'f', B)]; } },
    { name: 'TONIGHT ONLY, ALL SEVEN UP', bars: 16, build: () => [...act(CH, TUNE, 2, { who: E.WHO.all, riff: TUMBLE, weight: 1, kit: 'drive', crash: 'ff', fill: true, keys: 1, run: ['vlaspic:63', 'vlnspic:73:.5'] }), hit('crash', 1, 8, 0, 'ff', B)] },
  ],
});
SONGS['boss-juggler-3'] = E.song({
  title: 'BOSS · THE JUGGLER, LIGHTS OUT', name: 'Everything at Once', info: 'B-flat minor, First Light in B-flat · 3/4 · 176 bpm · the waltz in minor with horns, organ and choir, and at the end the people in the chairs hum',
  bpm: 176, barLen: 12, cut: false, gain: 0.8, mix: { gmmbox: 0.8, gmoohs: 0.34 }, rise: { bars: 2, build: () => Mu.rise('Bb1', 2, B) },
  sections: [
    { name: 'LIGHTS OUT', bars: 4, build: () => { const P = prog('Gm Eb Cm D7', { tr: 3, barLen: 12 }); return [...impact('Bb1', 0, { ...B, v: 1 }), ...E.bed(P, { lh: 0, riff: TUMBLE, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true, run: 'vlaspic:62' }), ...waltz(P, 1.1), ...E.play('D6.8 G5.4 | Bb5.8 G5.4 | C6.8 Eb5.4 | A5.6 F#5.6<', 'horn-1*1.2 vln tbn-2', { tr: 3, bl: 12 })]; } },
    { name: 'ONLY THE TORCHES', bars: 16, build: () => [...act(CHm, DARK, 3, { who: E.WHO.strings + ' horn-1*1.2 tpt-1*.8', riff: TUMBLE, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true, keys: 1, run: 'vlaspic:63' }), hit('crash', 1, 8, 0, 'ff', B)] },
    { name: 'THE SLOW THINGS, IN THE DARK', bars: 8, build: () => [...act(CH2, ANS, 3, { who: 'horn-1*1.3 tpt-1*1.2 tbn-2 vln*.9', riff: CATCH, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true, keys: 1, run: 'vlnspic:73:.5' }), ...H.sing('ff E5.12 | D#5.12 | D5.12 | C#5.12 | C5.12 | D5.12 | E5.12 | D5.12', prog(CH2, { tr: 3, barLen: 12 }), 0, { tr: 3, barLen: 12, parts: 2, vow: 'a' })] },
    // the audience: First Light, hummed, with the piano still a little late under it
    { name: 'THE CHAIRS HUM IT', bars: 8, bpm: 132, slow: [122, 1.3], build: () => { const P = prog(L.TP.replace('Bb/D', 'Bb'), { tr: -5, barLen: 12 }); return [...seq('f ' + L.T, 'gmoohs', 0, { ...B, tr: -5, attack: 0.12, release: 0.8, v: 1.2 }), ...seq('mf ' + L.T, 'gmoohs', 0, { ...B, tr: -5, oct: -1, attack: 0.16, release: 0.8 }), ...waltz(P, 0.8), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mp' }), ...H.pad(P, 'vla', 0, { mid: 57, dyn: 'p', attack: 0.7, release: 1 }), hit('timproll', 0, 7, 0, 'f', B)]; } },
    { name: 'EVERYTHING AT ONCE', bars: 16, build: () => [...act(CH, TUNE, 3, { who: E.WHO.all, riff: TUMBLE, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true, keys: 1, run: ['vlaspic:64', 'vlnspic:74:.5'] }), hit('crash', 1, 8, 0, 'ff', B),
      ...H.sing('ff D5.12 | D5.12 | E5.12 | E5.12 | D5.12 | C5.12 | D5.12 | D5.12 | D5.12 | D5.12 | E5.12 | E5.12 | E5.12 | D5.12 | D5.12 | D5.12', prog(CH, { tr: 3, barLen: 12 }), 0, { tr: 3, barLen: 12, parts: 2, vow: 'a' })] },
  ],
});
})();
