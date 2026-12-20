'use strict';
// BOSS · THE MOON REAPER (plan 67, 2026-12-19). Two songs on one tune, both in threes: she is mowing a field, not fighting.
//   boss-reaper    "Gleaning"      a waltz for one violin and a harp, low strings plucked under it. First Light on the violin in the calm.
//   boss-reaper-2  "Harvest Moon"  from Moonrise: the same tune a step up and faster, the swing of it in six, everybody, bells, choir.
// A minor, 3/4, 132 bpm; then B minor, 6/8, 168 bpm. First Light in C, then in D.
(() => {
const E = Epic, H = House, { hit, impact } = Mu, { prog } = H, L = E.LIGHT[12], B = { barLen: 12 };
// the mowing tune: a long pull, and the turn back
const CH = 'Am Am/G F C/E Dm Am/C B7 E7 Am Am/G F C/E Dm E7 Am Am', TUNE = 'E5.8 A5.4 | G5.4 E5.8 | F5.4 A5.4 C6.4 | G5.12 | F5.8 D5.4 | E5.4 C5.8 | D#5.4 F#5.4 A5.4 | G#5.12 | E5.8 A5.4 | G5.4 E5.8 | F5.4 A5.4 C6.4 | E6.12 | D6.4 C6.4 A5.4 | B5.8 G#5.4 | A5.12 | r.12';
// the answer: the same three notes walking up the field
const CH2 = 'F G Em Am Dm G C E7', ANS = 'A5.4 C6.4 F5.4 | B5.8 G5.4 | G5.4 B5.4 E5.4 | A5.12 | F5.4 A5.4 D6.4 | B5.8 D6.4 | E6.4 D6.4 C6.4 | B5.6 G#5.6<';
// one on the bass, two and three on the harp; and the harp running up and down through the chord
const waltz = (P, v = 1) => [...H.block(P, 'harp', 0, '....5...4...', { mid: 64, dyn: 'mf', v: 1.15 * v, attack: 0.002, gate: 1.4, release: 1 }), ...H.roll(P, 'harp', 0, { lo: 45, dyn: 'mp', pat: [0, 2, 4, 5, 4, 2], hold: 5, release: 1, v: 0.9 * v })];
const mow = (tr, o) => { const P = prog(CH, { tr, barLen: 12 }); return [...E.bed(P, { lh: 0, ...o }), ...waltz(P, o.hv), ...E.play(TUNE, o.who, { tr, bl: 12, dyn: o.dyn }), ...(o.keys ? H.grand(TUNE, P, 0, { tr, oct: -1, v: 0.85 }) : [])]; };
const answer = (tr, o) => { const P = prog(CH2, { tr, barLen: 12 }); return [...E.bed(P, { lh: 0, ...o }), ...waltz(P, o.hv), ...E.play(ANS, o.who, { tr, bl: 12, dyn: o.dyn }), ...(o.keys ? H.grand(ANS, P, 0, { tr, oct: -1, v: 0.85 }) : [])]; };
const STEP = 'R.......r...|R.......r.r.', SCYTHE = 'R.rrR.R.rrR.';
SONGS['boss-reaper'] = E.song({
  title: 'BOSS · THE MOON REAPER', name: 'Gleaning', info: 'A minor, First Light in C · 3/4 · 132 bpm · solo violin, harp, low strings, then horns and the whole string section',
  bpm: 132, barLen: 12, cut: false, gain: 0.8, mix: { harp: 0.8 },
  sections: [
    { name: 'A SCYTHE IN THE DARK', bars: 4, build: () => { const P = prog('Am Am F E7', B); return [...waltz(P), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mp', attack: 0.3 }), ...E.play('r.12 | r.8 E5.4 | A5.8 C6.4 | B5.6 G#5.6<', 'svln', { bl: 12, dyn: 'f' })]; } },
    { name: 'GLEANING', bars: 16, build: () => mow(0, { who: 'svln*1.15 vc-2*.6', riff: STEP, brass: 0, timp: 0, rv: 0.7, soft: 1, bow: 1, kit: 'pulse', kv: 0.6, crash: 0, dyn: 'f' }) },
    { name: 'DOWN THE ROW', bars: 8, build: () => answer(0, { who: 'vln vla-1*1.2 flute*.7', riff: STEP, brass: 0, wave: 62, kit: 'light', crash: 'mf', fill: true }) },
    { name: 'GLEANING, EVERY STRING', bars: 16, build: () => mow(0, { who: E.WHO.strings + ' horn-1', riff: SCYTHE, brass: 0, weight: 1, kit: 'drive', crash: 'f', fill: true, keys: 1 }) },
    // the last harvest there was: First Light on her violin, in C
    { name: 'THE LAST FARM', bars: 8, bpm: 92, slow: [84, 1.4], build: () => { const P = prog(L.TP.replace('Bb/D', 'Bb'), { tr: -3, barLen: 12 }); return [...E.calm(P, L.T, { who: 'svln', tr: -3 }), ...H.roll(P, 'harp', 0, { lo: 45, dyn: 'mp', pat: [0, 2, 4, 5, 4, 2], hold: 6, release: 1.2 })]; } },
    { name: 'DOWN THE ROW, WITH HORNS', bars: 8, build: () => answer(0, { who: 'horn-1*1.2 tpt-1 vln vln+1*.6', riff: SCYTHE, weight: 1, wave: 63, kit: 'drive', crash: 'ff', fill: true, keys: 1 }) },
  ],
});
const PEAL = (tr, bars) => [0, 1, 2, 3].flatMap(k => Array.from({ length: Math.ceil((bars - k) / 4) }, (_, i) => ({ t: (i * 4 + k) * 12, inst: 'gmtubes', m: [71, 66, 67, 66][k] + tr, len: 12, v: 0.6, swell: 0, o: { release: 1.4 } })));
SONGS['boss-reaper-2'] = E.song({
  title: 'BOSS · THE MOON REAPER, MOONRISE', name: 'Harvest Moon', info: 'B minor, First Light in D · 6/8 · 168 bpm · the same tune with everybody: strings, horns, bells, organ, choir',
  bpm: 168, barLen: 12, cut: false, gain: 0.8, mix: { harp: 0.8 }, rise: { bars: 4, build: () => [...Mu.rise('B1', 4, B), ...PEAL(0, 4)] },
  sections: [
    { name: 'MOONRISE', bars: 4, build: () => { const P = prog('Bm G Em F#', B); return [...impact('B1', 0, { ...B, v: 1 }), ...E.bed(P, { riff: SCYTHE, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true, run: 'vlaspic:62' }), ...waltz(P, 1.2), ...PEAL(0, 4), ...E.play('F#5.8 B5.4 | A5.4 F#5.8 | G5.4 B5.4 E6.4 | C#6.6 A#5.6<', 'vln vln+1*.7 horn-1', { bl: 12 })]; } },
    { name: 'HARVEST MOON', bars: 16, build: () => [...mow(2, { who: E.WHO.strings + ' horn-1*1.1 tpt-1*.8', riff: SCYTHE, weight: 1, kit: 'drive', crash: 'ff', fill: true, keys: 1, run: 'vlaspic:63' }), hit('crash', 1, 8, 0, 'f', B)] },
    { name: 'EVERY ROW', bars: 8, build: () => [...answer(2, { who: 'horn-1*1.3 tpt-1*1.2 tbn-2 vln*.9', riff: SCYTHE, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true, keys: 1, run: 'vlnspic:74:.5' }), ...PEAL(0, 2)] },
    { name: 'THE LAST FARM, REMEMBERED', bars: 8, build: () => { const P = prog(L.TP, { tr: -1, barLen: 12 }); return [...E.bed(P, { riff: STEP, brass: 0, wave: 64, weight: 1, kit: 'light', crash: 'ff', fill: true }), ...waltz(P, 1.1), ...E.play(L.T, 'vln vln+1*.7 flute+1*.6 vla-1 horn-1 vc-1', { tr: -1, bl: 12 }), ...H.grand(L.T, P, 0, { tr: -1 })]; } },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 11, { bl: 12 }) },
    { name: 'HARVEST MOON, ALL OF IT', bars: 16, build: () => [...mow(2, { who: E.WHO.all, riff: SCYTHE, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true, keys: 1, run: ['vlaspic:64', 'vlnspic:74:.5'] }), hit('crash', 1, 8, 0, 'ff', B), ...H.sing('ff E5.12 | E5.12 | F5.12 | E5.12 | D5.12 | E5.12 | F#5.12 | G#5.12 | E5.12 | E5.12 | F5.12 | G5.12 | F5.12 | E5.12 | E5.12 | E5.12', prog(CH, { tr: 2, barLen: 12 }), 0, { tr: 2, parts: 2, vow: 'a' })] },
  ],
});
})();
