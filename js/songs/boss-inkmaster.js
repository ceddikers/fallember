'use strict';
// BOSS · THE INK MASTER (plan 44). Written again 2026-12-14 from the same tune. She bosses her models about, and so does her song. C minor: up to the A flat, back to G, and down, with a stamp of the foot.
// Phase 1, "Hold Still", 138: clappers close up like a stage curtain, and then everybody plays, because she told them to. Every fourth bar they all stop dead, and one clarinet says "no, no." THE SEAL: one stroke, two
// strokes, three, and on the fourth bar the stamp, as in the fight. CHIN UP is slow: a flute has First Light in E flat. Then the climb, and E-flat minor.
// Phase 2, "The Long Scroll", from the herd (js/music.js), C-sharp minor, 156: the drums gallop and nobody stops. ACROSS THE PAPER is First Light in E major with the choir. The end is in E minor. (The rise keeps its
// clappers and its two bars: they end as the line she painted gets up.)
(() => {
const E = Epic, H = House, { seq, drums, hit, impact, rise } = Mu, { prog } = H, L = E.LIGHT[16];
const A = 'Cm Cm/Eb Ab G Cm Fm Db G7', TUNE = "C5.4 G5.4 Ab5.2 G5.2 Eb5.4 | D5.4 C5.2 Eb5.2 G5.8 | C6.6 Ab5.2 G5.4 Eb5.4 | D5.4 G5.4^ r.8 | C5.4 G5.4 Ab5.2 G5.2 Eb5.4 | F5.4 Ab5.4 C6.8 | Db6.6 C6.2 Ab5.4 F5.4 | G5.4 B5.4^ r.8";
const TUNE2 = TUNE.replace('D5.4 G5.4^ r.8', 'D5.4 G5.4 B5.8').replace('G5.4 B5.4^ r.8', 'G5.4 B5.4 D6.8');
const NONO = "r.16 | r.16 | r.16 | r.9 Eb5.2^ r.1 D5.3 r.1 | r.16 | r.16 | r.16 | r.9 Ab5.2^ r.1 G5.3 r.1";
const ORDER = 'R...R..rR...R.rr', GALLOP = 'R.rrR.rrR.rrR.rr';
// everybody, and at each stop nobody
const told = (tr, o) => { const P = prog(A, { tr }), S = [56, 120];
  const all = [...E.bed(P, { riff: ORDER, run: 'vlaspic:62', kit: 'march', ...o }), ...E.play(TUNE, o.who, { tr }), ...H.grand(TUNE, P, 0, { tr, v: 0.9 }), ...H.hammer(P, 0, '................|................|................|9...9...........', { v: 0.9 })];
  return [...S.reduce((l, t) => H.hush(l, t, t + 8), all), ...S.map(t => hit('wood', 2, (t - 8) / 16, 8, 'ff')), ...E.play(NONO, 'clar*1.6 bassoon-1*1.2', { tr: tr > 2 ? tr : 0, dyn: 'f' })]; };
const C = 'Cm Db Cm/Eb Db Fm Ab Db/F G7', CALL = 'C5.6 Eb5.2 G5.8 | Ab5.6 F5.2 Db5.8 | Eb5.4 D5.4 C5.8 | r.16 | Ab5.6 C6.2 F5.8 | C6.6 Bb5.2 Ab5.8 | F5.4 Eb5.4 Db5.8 | r.16';
const STROKES = '............9...|............9.9.|..........9.9.9.|9...............';
const seal = (tr, o = {}) => { const P = prog(C, { tr }), N = [48, 112];
  const all = [...E.bed(P, { riff: o.riff || ORDER, run: 'vlaspic:62', kit: 'march', bow: 0, weight: 1, ...o }), ...E.play(CALL, 'horn-1*1.2 tpt-1*1.1 tbn-2 vln*.9 vln+1*.5', { tr }), ...H.grand(CALL, P, 0, { tr, oct: -1, v: 0.9 })];
  return [...N.reduce((l, t) => H.hush(l, t, t + 16), all), ...H.hammer(P, 0, STROKES, { v: 1 }), ...drums('............9...|............9.9.|..........9.9.9.|9...............', 'odaiko', 0, 8, { v: 0.65 }),
    ...[3, 7].flatMap(b => [...H.low(prog(C, { tr }), 'organped', 0, { lo: 26, dyn: 'ff' }).filter(e => e.t === b * 16).map(e => ({ ...e, len: 7 })), hit('gong', 0, b, 0, 'f'), hit('crash', 1, b, 0, 'ff'), hit('wood', 2, b, 8, 'ff'),
      // and she lifts it off
      ...(b === 3 ? E.play('r.10 C4.1 Db4.1 Eb4.1 F4.1 G4.1 Ab4.1', 'vlaspic*1.3 vcspic vlnspic+1*1.1', { tr, bar: b }) : E.play('r.8 B3.1 D4.1 F4.1 G4.1 B4.1 D5.1 F5.1 G5.1', 'vlaspic*1.3 vcspic-1 vlnspic*1.2', { tr, bar: b }))])]; };
SONGS['boss-inkmaster'] = E.song({
  title: 'BOSS · THE INK MASTER', name: 'Hold Still', info: 'C minor, then E-flat minor · 4/4 · 138 bpm · clappers, violins, horns, piano, low strings, a clarinet that says no, flute, giant drums · phase 2: The Long Scroll',
  bpm: 138, p2: 'boss-inkmaster-2', gain: 0.84, mix: { wood: 0.4 },
  sections: [
    { name: 'CLAPPERS', bars: 2, build: () => { const P = prog('Cm Db,G'); return [...drums('9.......8.....7.|....7...7..7.777', 'wood', 0, 2, { v: 0.8 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f', attack: 0.4 }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'mf', attack: 0.4 }), ...H.pad(P, 'vctrem', 0, { mid: 52, dyn: 'mf', swell: 1, attack: 0.4 }), ...H.riff(P, 0, 'R...............|........R.R.RRRR'), hit('timproll', 1, 1, 0, 'f')]; } },
    { name: 'HOLD STILL', bars: 8, build: () => told(0, { who: E.WHO.strings + ' horn-1', crash: 'ff' }) },
    { name: 'I SAID HOLD STILL', bars: 8, build: () => told(0, { who: E.WHO.brass + ' vla-1*1.2 vln vln+1*.6', weight: 1, run: ['vlaspic:62', 'vlnspic:74:.5'] }) },
    { name: 'THE SEAL', bars: 8, build: () => seal(0) },
    { name: 'CHIN UP', bars: 8, bpm: 92, slow: [112, 1.4], build: () => E.calm(prog('Eb Bb/D Cm Ab Fm Bb Eb/G G7'), L.T.replace('D5.16<', 'D5.8 B4.8'), { who: 'flute', oct: 1, under: ['Eb4.16 | D4.16 | Eb4.16 | C4.16 | C4.16 | D4.16 | Eb4.16 | F4.16<', 'horn', 0] }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 3) },
    { name: 'HOLD STILL, IN E-FLAT MINOR', bars: 8, build: () => told(3, { who: E.WHO.all, weight: 1, organ: 1, crash: 'ff', run: ['vlaspic:64', 'vlnspic:74:.5'] }) },
    { name: 'THE SEAL, HIGHER', bars: 8, build: () => seal(3, { organ: 1, crash: 'ff' }) },
  ],
});

// ---------------------------------------------------------------- the herd
const gallop = (n, v = 1) => [...drums('9.669.669.669.66', 'taiko', 0, n, { v: 0.5 * v }), ...drums('9.......9.......', 'odaiko', 0, n, { v: 0.55 * v }), ...drums('....7.......7.44', 'snare', 0, n, { v: 0.45 * v }), ...drums('9.......9.......', 'bdrum', 0, n, { v: 0.5 * v }), ...Array.from({ length: n / 4 }, (_, i) => hit('crash', i ? 0 : 1, i * 4, 0, i ? 'f' : 'ff')), hit('timproll', 1, n - 1, 0, 'f')];
const herd = (tr, o) => { const P = prog(A, { tr }); return [...gallop(8), ...E.bed(P, { riff: GALLOP, run: 'vlaspic:63', weight: 1, ...o }), ...E.play(TUNE2, o.who, { tr }), ...H.grand(TUNE2, P, 0, { tr })]; };
SONGS['boss-inkmaster-2'] = E.song({
  title: 'BOSS · THE INK MASTER · PHASE 2', name: 'The Long Scroll', info: 'C-sharp minor, E major, then E minor · 4/4 · 156 bpm · galloping drums, all the brass, violins, piano, organ, choir in three places',
  bpm: 156, cut: false, gain: 0.7, mix: { wood: 0.4 }, rise: { bars: 2, build: () => [...rise('C#2', 2), ...drums('9...7...7..7.7.7|7.7.7.7.77777777', 'wood', 0, 2, { v: 0.7 })] },
  sections: [
    { name: 'IMPACT', bars: 2, build: () => { const P = prog('Cm Db,G', { tr: 1 }); return H.hush([...impact('C#2', 0, { v: 1.1 }), ...H.sing('ff G4.16 | Ab4.8 B4.8', P, 0, { tr: 1, parts: 3, vow: 'a' }), ...H.riff(P, 0, 'R...R.rrR.rrR.rr|R.rrR.rrRRRRRRRR'), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'ff' }), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'ff', release: 0.2 }), hit('timproll', 1, 1, 0, 'ff')], 30); } },
    { name: 'THE HERD', bars: 8, build: () => herd(1, { who: E.WHO.strings + ' horn-1 tpt-1*.9', lh: 0 }) },
    { name: 'THE HERD, WITH BRASS', bars: 8, build: () => herd(1, { who: E.WHO.brass + ' vla-1*1.2 vln', run: ['vlaspic:63', 'vlnspic:74:.6'] }) },
    { name: 'RED INK', bars: 8, build: () => seal(1, { riff: GALLOP, organ: 1, kit: 'drive', crash: 'ff' }) },
    { name: 'ACROSS THE PAPER', bars: 8, build: () => { const P = prog(L.TP, { tr: 1 }); return [...impact('E2', 0, { v: 0.8 }), ...gallop(8, 0.9), ...E.bed(P, { riff: GALLOP, brass: 0, wave: 65, weight: 1, organ: 1 }), ...E.play(L.T, E.WHO.all, { tr: 1 }), ...H.grand(L.T, P, 0, { tr: 1 }), ...H.sing('ff ' + L.T, P, 0, { tr: 1, parts: 2, vow: 'ao' })]; } },
    { name: 'LET ME LOOK AT YOU', bars: 4, bpm: 88, slow: [48, 1.4], build: () => E.calm(prog('Cm Ab Fm G', { tr: 1 }), 'C5.4 G5.6 Ab5.2 G5.4 | Eb5.4 D5.2 C5.2 Eb5.8 | Ab5.6 G5.2 F5.8 | D5.8 B4.8<', { tr: 1, under: ["r.16 | r.16 | r.8 C5.8 | B4.16<", 'clar', 0] }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('half', 4) },
    { name: 'THE HERD, HIGHER', bars: 8, build: () => herd(4, { who: E.WHO.all, organ: 1 }) },
    { name: 'RED INK, HIGHER', bars: 8, build: () => [...seal(4, { riff: GALLOP, organ: 1, kit: 'drive', crash: 'ff' }), ...H.hush(H.sing('ff Eb4.8 G4.8 | F4.16 | G4.16 | Ab4.16 | Ab4.16 | C5.16 | Ab4.16 | G4.16', prog(C, { tr: 4 }), 0, { tr: 4, parts: 2, vow: 'ao' }), 120)] },
  ],
});
})();
