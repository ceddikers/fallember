'use strict';
// BOSS · THE MASTER, YOUNG (plan 65, 2026-12-18). "Go On, Then." From the moment the gold runs up his steel to the end of the
// fight. His tune from the yard ("The Way of the Blade", js/songs/places.js, the march in boss-master.js) is now in D minor and
// quicker, and it leaves gaps: he stands still, the old man says a word (a bell and one long horn note), then everybody strikes.
// The calm: First Light on one violin, the teacher watching his students. The end: his tune with the organ and the choir.
// D minor, 168 bpm; First Light in D; the last part in E minor.
(() => {
const E = Epic, H = House, { drums, hit, impact } = Mu, { prog } = H, L = E.LIGHT[16];
// his tune, minor (boss-master.js TUNEM), from B-flat minor up to D minor: tr 4
const AM = 'Bbm F/A Bbm Gb Bbm F Ebm F', TUNEM = 'Db5.6 C5.2 Bb4.4 F4.4 | A4.4 C5.4 F5.8 | Db5.6 C5.2 Bb4.4 Gb4.4 | Bb4.12 r.4 | Db5.6 C5.2 Bb4.4 F4.4 | C5.4 Db5.4 Eb5.4 F5.4 | Gb4.4 Bb4.4 Eb5.4 Db5.4 | C5.8 E5.4 F5.4';
const TAUT = 'R..rR..rR.r.R..r', STEEL = '9..5..5.9..5..5.';
// the call: one bell and one held horn note, alone
const call = (bar, note, tr) => [hit('rin', 2, bar, 0, 'f'), ...E.play(note + '.12 r.4', 'horn-1*1.1', { tr, bar, dyn: 'mf' })];
const tale = (tr, o) => { const P = prog(AM, { tr }); return [...E.bed(P, { riff: TAUT, run: ['vlaspic:62', 'vlnspic:74:.55'], kit: 'drive', ...o }), ...E.play(TUNEM, o.who, { tr }), ...H.grand(TUNEM, P, 0, { tr, v: 0.9, oct: tr > 4 ? -1 : 0 }), ...drums(STEEL, 'cym', 0, 8, { v: 0.18 })]; };
// LOW. HIP. HIGH.: four times, a bar of nothing but the call, then a bar of everybody on the tune's first bar
const CUT = 'Db5.6 C5.2 Bb4.4 F4.4 | r.16 | A4.4 C5.4 F5.8 | r.16 | Db5.6 C5.2 Bb4.4 Gb4.4 | r.16 | C5.4 F5.4 A4.4 C5.4';
const calls = (tr, o = {}) => {
  const P = prog('Bbm Bbm F F Gb Gb F F', { tr });
  let bed = E.bed(P, { riff: TAUT, kit: 'drive', crash: 'ff', weight: 1, ...o.bed });
  const tune = E.play('r.16 | ' + CUT, o.who || E.WHO.all, { tr });
  let piano = H.grand('r.16 | ' + CUT, P, 0, { tr, v: 0.85, oct: tr > 4 ? -1 : 0 });
  for (const b of [0, 2, 4, 6]) { bed = H.hush(bed, b * 16, b * 16 + 16); piano = H.hush(piano, b * 16, b * 16 + 16); }
  return [...bed, ...piano, ...tune, ...call(0, 'F4', tr), ...call(2, 'F4', tr), ...call(4, 'Gb4', tr), ...call(6, 'F4', tr), ...[1, 3, 5, 7].flatMap((b, i) => impact((tr === 4 ? ['D2', 'A1', 'Bb1', 'A1'] : ['E2', 'B1', 'C2', 'B1'])[i], b, { v: 0.7 }))]          // (a strike on each chord's own bass);
};
SONGS['boss-master-young'] = E.song({
  title: 'BOSS · THE MASTER, YOUNG', name: 'Go On, Then.', info: 'D minor, First Light in D, then E minor · 4/4 · 168 bpm · strings, horns, piano, low drums, a bell for each call, one violin, organ and choir at the end',
  bpm: 168, cut: false, gain: 0.78, mix: { rin: 0.42 }, rise: { bars: 2, build: () => [...Mu.rise('D2', 2), ...drums('9...............|9.......9...9.9.', 'odaiko', 0, 2, { v: 0.5 })] },
  sections: [
    // the gold up the steel: one low strike, the bell, and the bass under it
    { name: 'GO ON, THEN.', bars: 4, build: () => { const P = prog('Dm Dm Bb A', {}); return H.hush([...impact('D2', 0, { v: 1 }), hit('gong', 1, 0, 0, 'f'), ...call(1, 'A4', 0), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f', attack: 0.3 }), ...H.pad(P, 'vctrem', 0, { mid: 53, dyn: 'mf', swell: 1 }), ...H.riff(P, 0, '................|................|R..rR..rR..rR..r|R.R.R.R.RRRR'), hit('timproll', 1, 3, 0, 'f')], 60); } },
    { name: 'THE WAY OF THE BLADE, YOUNG', bars: 8, build: () => tale(4, { who: E.WHO.strings + ' horn-1', crash: 'f' }) },
    { name: 'LOW. HIP. HIGH.', bars: 8, build: () => calls(4) },
    { name: 'THE WAY OF THE BLADE, WITH HORNS', bars: 8, build: () => tale(4, { who: E.WHO.brass + ' vln vla-1*1.2', weight: 1, crash: 'ff' }) },
    // the teacher watching: First Light on one violin, in D
    { name: 'GO ON', bars: 8, bpm: 92, slow: [112, 1.4], build: () => E.calm(prog(L.TP.replace('Bb/D', 'Bb'), { tr: -1 }), L.T, { who: 'svln', tr: -1, heart: 1 }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 4) },
    { name: 'AGAIN.', bars: 8, build: () => calls(6, { who: E.WHO.all + ' tbn-1', bed: { organ: 1 } }) },
    // both of them: the tune a step higher with the organ, and the choir on long notes over it
    { name: 'BOTH OF US', bars: 8, build: () => { const P = prog(AM, { tr: 6 }); return [...tale(6, { who: E.WHO.all, weight: 1, organ: 1, crash: 'ff' }), ...H.sing('ff Db5.16 | C5.16 | Db5.16 | Db5.16 | Db5.16 | A4.16 | Eb5.16 | C5.16', P, 0, { tr: 6, parts: 2, vow: 'a' })]; } },
  ],
});
})();
