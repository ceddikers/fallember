'use strict';
// BOSS · SIX-SHOT (plan 44). Written again 2026-12-14 from the same tune. He's a gunman who enjoys himself, and everything he does comes in sixes and then stops to load. D minor, a horse's pace under it, and a trumpet. The
// seventh bar of his tune is First Light's four notes (F E D, down to A); the eighth is his pistol: six bangs from the whole orchestra, and a click.
// Phase 1, "Six Left", 148: the tune, the tune with everybody, THE CYLINDER (two shots at a time, going up, and then all six), LOADING (six clicks, one at a time, and he shuts it), and GOOD MORNING, slow, with a horn and First
// Light in F. Then the climb and F minor.
// Phase 2, "High Noon", from Fan the Hammer (js/music.js), E-flat minor, 166: no stopping in the tune. FAN THE HAMMER has the six twice. EVERYONE DRAWS is First Light in G flat with the choir. THE WATCH: a tick, a
// heart and one violin. The end is in F minor.
(() => {
const E = Epic, H = House, { seq, drums, hit, impact, rise } = Mu, { prog } = H, L = E.LIGHT[16];
const A = 'Dm Dm/F C Dm Bb C Dm/A,A A7', TUNE = 'D5.2 F5.2 G5.2 A5.6 G5.4 | A5.4 F5.4 D5.8 | G5.6 E5.2 C5.4 G5.4 | A5.6 F5.2 D5.8 | F5.4 Bb5.4 D6.8 | E5.4 G5.4 C6.8 | F5.4 E5.2 D5.2 A4.4 C#5.4 | r.16';
const TUNE2 = TUNE.replace(/r\.16$/, 'E5.4 G5.4 A5.8');
const TROT = 'R..rR.r.R..rR.r.', RIDE = 'R.rrR.rrR.rrR.rr', HOOF = '7..45..47..45.44';
// the pistol: six, and a click
const six = (P, bar) => [...H.hammer(P, 0, Array.from({ length: P.bars }, (_, b) => (b === bar ? '9.9.9.9.9.9.....' : '................')).join('|'), { v: 1 }), ...drums('9.9.9.9.9.9.....', 'odaiko', bar, 1, { v: 0.6 }), ...drums('9.9.9.9.9.9.....', 'snare', bar, 1, { v: 0.6 }), hit('crash', 0, bar, 10, 'f'), hit('wood', 2, bar, 14, 'ff')];
const tale = (tr, o) => { const P = prog(A, { tr }); return [...H.hush([...E.bed(P, { riff: TROT, run: 'vlaspic:61', kit: 'march', ...o }), ...E.play(TUNE, o.who, { tr }), ...H.grand(TUNE, P, 0, { tr, v: 0.9 }), ...drums(HOOF, 'wood', 0, 7, { v: 0.5 })], 112, 128), ...six(P, 7)]; };
const C = 'Dm Eb Dm/F A7 Gm Bb Gm/Bb A7', SHOTS = 'r.4 D5.4 r.4 F5.4 | r.4 Eb5.4 r.4 G5.4 | r.4 F5.4 r.4 A5.4 | r.16 | r.4 D5.4 r.4 G5.4 | r.4 F5.4 r.4 Bb5.4 | r.4 Bb5.4 r.4 D6.4 | r.16';
const cyl = (tr, o = {}) => { const P = prog(C, { tr }), all = [...E.bed(P, { riff: o.riff || TROT, run: 'vlaspic:62', kit: 'march', bow: 0, weight: 1, ...o }), ...H.hammer(P, 0, '9.9.....9.9.....', { v: 0.75 }), ...E.play(SHOTS, 'vln vln+1*.7 horn-1*1.2 tpt-1*1.1 vla-1*1.1 tbn-2', { tr }), ...H.grand(SHOTS, P, 0, { tr, oct: -1 })];
  return [...[48, 112].reduce((l, t) => H.hush(l, t, t + 16), all), ...six(P, 3), ...six(P, 7)]; };
SONGS['boss-sixshot'] = E.song({
  title: 'BOSS · SIX-SHOT', name: 'Six Left', info: 'D minor, then F minor · 4/4 · 148 bpm · trumpets and horns, violins, piano, low strings, a horse on woodblock, one horn, giant drums · phase 2: High Noon',
  bpm: 148, p2: 'boss-sixshot-2', gain: 0.84, mix: { wood: 0.32 },
  sections: [
    // asleep on a fence: hooves, two horns a long way off, and a click
    { name: 'ON A FENCE', bars: 4, build: () => { const P = prog('Dm Dm Bb A'); return H.hush([...drums(HOOF, 'wood', 0, 4, { v: 0.8 }), ...E.play('D5.2 F5.2 G5.2 A5.10 | r.16 | F5.4 E5.2 D5.2 A4.8 | C#5.16<', 'horn-1*1.2', { dyn: 'f' }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f', attack: 0.3 }), ...H.low(P, 'piano', 0, { lo: 28, dyn: 'f', release: 1.2 }), ...H.pad(P, 'vctrem', 0, { mid: 53, dyn: 'mf', swell: 1 }), ...H.riff(P, 0, '................|R.......R.......|R...R...R...R...|R.R.R.R.RRRR'), hit('timproll', 1, 3, 0, 'f')], 60).concat(hit('wood', 2, 3, 14, 'ff')); } },
    { name: 'SIX LEFT', bars: 8, build: () => tale(0, { who: 'tpt-1*1.2 horn-1 vla-1*1.2 vln*.8', crash: 'ff' }) },
    { name: 'SIX LEFT, WITH VIOLINS', bars: 8, build: () => tale(0, { who: E.WHO.strings + ' horn-1 tpt-1*.8', weight: 1, run: ['vlaspic:61', 'vlnspic:72:.55'] }) },
    { name: 'THE CYLINDER', bars: 8, build: () => cyl(0) },
    { name: 'LOADING', bars: 2, build: () => { const P = prog('Dm A7'); return [...drums('9...9...9...9...|9...9...........', 'wood', 0, 2, { v: 0.7 }), hit('wood', 2, 1, 12, 'ff'), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mf', attack: 0.2 }), ...H.pad(P, 'vctrem', 0, { mid: 53, dyn: 'mp', swell: 1 }), hit('timproll', 0, 1, 0, 'mf')]; } },
    { name: 'GOOD MORNING', bars: 8, bpm: 92, slow: [112, 1.4], build: () => E.calm(prog('Eb Bb/D Cm Ab Fm Bb Eb/G G7', { tr: 2 }), L.T.replace('D5.16<', 'D5.8 B4.8'), { who: 'horn', tr: 2, oct: -1, under: ['r.16 | r.16 | G5.16 | Eb5.16 | Ab5.16 | F5.8 D6.8 | Bb5.16 | B5.16<', 'svln', 0] }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 5) },
    { name: 'SIX LEFT, IN F MINOR', bars: 8, build: () => tale(3, { who: E.WHO.all, weight: 1, organ: 1, crash: 'ff', run: ['vlaspic:63', 'vlnspic:73:.5'] }) },
    { name: 'THE CYLINDER, HIGHER', bars: 8, build: () => cyl(3, { organ: 1, crash: 'ff' }) },
  ],
});
const noon = (tr, o) => { const P = prog(A, { tr }); return [...E.bed(P, { riff: RIDE, run: 'vlaspic:63', weight: 1, kit: 'drive', fill: true, ...o }), ...drums('7.457.457.457.45', 'wood', 0, 8, { v: 0.4 }), ...E.play(TUNE2, o.who, { tr }), ...H.grand(TUNE2, P, 0, { tr })]; };
SONGS['boss-sixshot-2'] = E.song({
  title: 'BOSS · SIX-SHOT · PHASE 2', name: 'High Noon', info: 'E-flat minor, G-flat major, then F minor · 4/4 · 166 bpm · all the brass, violins, galloping low strings, organ, a pocket watch and one violin, choir in three places',
  bpm: 166, cut: false, gain: 0.7, mix: { wood: 0.3 }, rise: { bars: 2, build: () => [...rise('Eb2', 2), ...drums('9.9.9.9.9.9.....|9.9.9.9.99999999', 'snare', 0, 2, { v: 0.5 })] },
  sections: [
    { name: 'IMPACT', bars: 2, build: () => { const P = prog('Dm Eb,A', { tr: 1 }); return H.hush([...impact('Eb2', 0, { v: 1.1 }), ...H.sing('ff A4.16 | Bb4.8 C#5.8', P, 0, { tr: 1, parts: 3, vow: 'a' }), ...H.riff(P, 0, 'R...R.rrR.rrR.rr|R.R.R.R.R.R.....'), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'ff' }), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'ff', release: 0.2 }), hit('timproll', 1, 1, 0, 'ff')], 28).concat(hit('wood', 2, 1, 14, 'ff')); } },
    { name: 'HIGH NOON', bars: 8, build: () => noon(1, { who: E.WHO.brass + ' vla-1*1.2 vln', crash: 'ff' }) },
    { name: 'HIGH NOON, WITH VIOLINS', bars: 8, build: () => noon(1, { who: E.WHO.strings + ' horn-1 tbn-2*.8', run: ['vlaspic:63', 'vlnspic:74:.6'] }) },
    { name: 'FAN THE HAMMER', bars: 8, build: () => cyl(1, { riff: RIDE, organ: 1, kit: 'drive', crash: 'ff' }) },
    { name: 'EVERYONE DRAWS', bars: 8, build: () => { const P = prog(L.TP, { tr: 3 }); return [...impact('Gb1', 0, { v: 0.8 }), ...E.bed(P, { riff: RIDE, brass: 0, wave: 66, weight: 1, organ: 1, kit: 'drive', fill: true, crash: 'ff' }), ...E.play(L.T, E.WHO.all, { tr: 3 }), ...H.grand(L.T, P, 0, { tr: 3 }), ...H.sing('ff ' + L.T, P, 0, { tr: 3, oct: -1, parts: 2, vow: 'ao' })]; } },
    { name: 'THE WATCH', bars: 4, bpm: 92, slow: [48, 1.4], build: () => [...drums('7...5...7...5...', 'wood', 0, 4, { v: 0.6, ks: [3] }), ...E.calm(prog('Dm Bb Gm A7', { tr: 1 }), 'D5.2 F5.2 G5.2 A5.10 | F5.4 E5.2 D5.2 Bb5.8 | A5.6 G5.2 D5.8 | E5.8 C#5.8<', { tr: 1, heart: 1 })] },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('half', 5) },
    { name: 'HIGH NOON, HIGHER', bars: 8, build: () => noon(3, { who: E.WHO.all, organ: 1, crash: 'ff' }) },
    { name: 'FAN THE HAMMER, HIGHER', bars: 8, build: () => [...cyl(3, { riff: RIDE, organ: 1, kit: 'drive', crash: 'ff' }), ...[48, 112].reduce((l, t) => H.hush(l, t, t + 16), H.sing('ff D5.16 | Eb5.16 | F5.16 | E5.16 | D5.16 | D5.16 | D5.16 | E5.16', prog(C, { tr: 3 }), 0, { tr: 3, oct: -1, parts: 2, vow: 'ao' }))] },
  ],
});
})();
