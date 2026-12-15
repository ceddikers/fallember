'use strict';
// BOSS · THE MASTER (plan 53 step 7, 2026-12-15). The yard's march ("The Way of the Blade", js/songs/places.js) grown into a
// fight. He is a teacher drilling them, so the song drills too: AGAIN. plays the tune's first two bars, stops dead on two
// wooden knocks, and plays them again with more players, until it is let go on. Wooden swords knock all through it.
// Phase 1, "Again.", B-flat, 132: his tune on horn and violins, then everybody, the drill, a slow part with First Light on
// one violin (in B-flat, as the tea goes cold), the climb, and the tune a step higher in C.
// Phase 2, "Who's Tired?", from his second form (js/foes/master-big.js), B-flat minor, 152: the same tune, heavy, with giant
// drums and trombones. THE FIVE has First Light with the choir. The end is in C minor.
(() => {
const E = Epic, H = House, { drums, hit, impact, rise } = Mu, { prog } = H, L = E.LIGHT[16];
const A = 'Bb F/A Gm Eb Bb F Eb F', TUNE = 'D5.6 C5.2 Bb4.4 F4.4 | A4.4 C5.4 F5.8 | D5.6 C5.2 Bb4.4 G4.4 | Bb4.12 r.4 | D5.6 C5.2 Bb4.4 F4.4 | C5.4 D5.4 Eb5.4 F5.4 | G4.4 Bb4.4 Eb5.4 D5.4 | C5.12 r.4';
const AM = 'Bbm F/A Bbm Gb Bbm F Ebm F', TUNEM = 'Db5.6 C5.2 Bb4.4 F4.4 | A4.4 C5.4 F5.8 | Db5.6 C5.2 Bb4.4 Gb4.4 | Bb4.12 r.4 | Db5.6 C5.2 Bb4.4 F4.4 | C5.4 Db5.4 Eb5.4 F5.4 | Gb4.4 Bb4.4 Eb5.4 Db5.4 | C5.8 E5.4 F5.4';
const MARCH = 'R...R.r.R...R.r.', HEAVY = 'R..rR.r.R..rR.rr', SWORDS = '9...5.5.9...5...';
// two wooden swords meeting, and the hush after
const knock = bar => [hit('wood', 2, bar, 0, 'ff'), hit('wood', 2, bar, 4, 'ff'), hit('timp', 0, bar, 0, 'f')];
const tale = (tr, o) => { const P = prog(o.minor ? AM : A, { tr }), T = o.minor ? TUNEM : TUNE; return [...E.bed(P, { riff: o.minor ? HEAVY : MARCH, run: 'vlaspic:62', kit: o.minor ? 'drive' : 'march', ...o }), ...E.play(T, o.who, { tr }), ...H.grand(T, P, 0, { tr, v: 0.9 }), ...drums(SWORDS, 'wood', 0, 8, { v: 0.35 })]; };
// the drill: two bars, stop, two knocks, again with more of them, stop, and then the whole tune
const DRILL = 'D5.6 C5.2 Bb4.4 F4.4 | A4.4 C5.4 F5.8 | r.16 | D5.6 C5.2 Bb4.4 F4.4 | A4.4 C5.4 F5.8 | r.16 | D5.6 C5.2 Bb4.4 G4.4 | Bb4.12 r.4';
const drill = (tr, o = {}) => {
  const P = prog('Bb F/A F Bb F/A F Gm Bb', { tr }), who = [o.first || 'horn-1 vln*.8', o.second || E.WHO.strings + ' horn-1', o.third || E.WHO.all];
  const bed = H.hush(H.hush(E.bed(P, { riff: o.riff || MARCH, run: 'vlaspic:62', kit: o.kit || 'march', ...o.bed }), 32, 48), 80, 96);
  const lines = [[0, 32, who[0]], [48, 80, who[1]], [96, 128, who[2]]].flatMap(([a, b, w]) => H.hush(H.hush(E.play(DRILL, w, { tr }), 0, a), b));
  return [...bed, ...lines, ...H.hush(H.hush(H.grand(DRILL, P, 0, { tr, v: 0.85 }), 32, 48), 80, 96), ...knock(2), ...knock(5)];
};
SONGS['boss-master'] = E.song({
  title: 'BOSS · THE MASTER', name: 'Again.', info: 'B-flat major, then C major · 4/4 · 132 bpm · horn and violins, piano, low strings, wooden swords on woodblock, one violin · phase 2: Who\'s Tired?',
  bpm: 132, p2: 'boss-master-2', gain: 0.84, mix: { wood: 0.3 },
  sections: [
    // the yard at dawn: two knocks, a horn a long way off, and the bass under it
    { name: 'PICK UP YOUR WEAPONS', bars: 4, build: () => { const P = prog('Bb F/A Gm F'); return H.hush([...knock(0), ...E.play('D5.6 C5.2 Bb4.4 F4.4 | A4.4 C5.4 F5.8 | D5.6 C5.2 Bb4.4 G4.4 | A4.16<', 'horn-1*1.2', { dyn: 'f' }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f', attack: 0.3 }), ...H.pad(P, 'vctrem', 0, { mid: 53, dyn: 'mf', swell: 1 }), ...H.riff(P, 0, '................|................|R...R...R...R...|R.R.R.R.RRRR'), hit('timproll', 1, 3, 0, 'f')], 60).concat(hit('wood', 2, 3, 12, 'ff')); } },
    { name: 'THE WAY OF THE BLADE', bars: 8, build: () => tale(0, { who: 'horn-1*1.2 vla-1*1.1 vln*.8', crash: 'f' }) },
    { name: 'THE WAY OF THE BLADE, WITH VIOLINS', bars: 8, build: () => tale(0, { who: E.WHO.strings + ' horn-1', weight: 1, run: ['vlaspic:62', 'vlnspic:72:.55'] }) },
    { name: 'AGAIN.', bars: 8, build: () => drill(0) },
    // the tea on the fence post: First Light on one violin, in B-flat
    { name: 'COLD TEA', bars: 8, bpm: 88, slow: [112, 1.4], build: () => E.calm(prog(L.TP.replace('Bb/D', 'Bb'), { tr: -5 }), L.T, { who: 'svln', tr: -5 }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 0) },
    { name: 'THE WAY OF THE BLADE, IN C', bars: 8, build: () => tale(2, { who: E.WHO.all, weight: 1, crash: 'ff', run: ['vlaspic:64', 'vlnspic:74:.5'] }) },
    { name: 'AGAIN., HIGHER', bars: 8, build: () => drill(2, { bed: { weight: 1, crash: 'ff' } }) },
  ],
});
SONGS['boss-master-2'] = E.song({
  title: 'BOSS · THE MASTER · PHASE 2', name: 'Who\'s Tired?', info: 'B-flat minor, D-flat major, then C minor · 4/4 · 152 bpm · trombones and horns, violins, piano, giant drums, wooden swords, choir in two places',
  bpm: 152, cut: false, gain: 0.72, mix: { wood: 0.28 }, rise: { bars: 2, build: () => [...rise('Bb1', 2), ...drums('9...9...9...9...|9.9.9.9.99999999', 'snare', 0, 2, { v: 0.5 })] },
  sections: [
    { name: 'SECOND WIND', bars: 2, build: () => { const P = prog('Bbm F'); return H.hush([...impact('Bb1', 0, { v: 1.1 }), ...H.sing('ff F4.16 | F4.8 E4.8', P, 0, { parts: 3, vow: 'a' }), ...H.riff(P, 0, 'R...R.rrR.rrR.rr|R.R.R.R.R.R.....'), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'ff' }), hit('timproll', 1, 1, 0, 'ff')], 28).concat(knock(1)); } },
    { name: 'WHO\'S TIRED?', bars: 8, build: () => tale(0, { minor: 1, who: E.WHO.brass + ' vla-1*1.2 vln', weight: 1, crash: 'ff' }) },
    { name: 'WHO\'S TIRED?, WITH VIOLINS', bars: 8, build: () => tale(0, { minor: 1, who: E.WHO.strings + ' horn-1 tbn-2*.8', weight: 1, run: ['vlaspic:62', 'vlnspic:73:.6'] }) },
    { name: 'AGAIN. AGAIN.', bars: 8, build: () => drill(0, { riff: HEAVY, kit: 'drive', first: 'tbn-1 horn-1 vc-1', bed: { weight: 1, organ: 1, crash: 'ff' } }) },
    // Five Students: First Light in D-flat, the choir with it
    { name: 'THE FIVE', bars: 8, build: () => { const P = prog(L.TP, { tr: -2 }); return [...impact('Db2', 0, { v: 0.8 }), ...E.bed(P, { riff: HEAVY, brass: 0, wave: 64, weight: 1, kit: 'drive', fill: true, crash: 'ff' }), ...E.play(L.T, E.WHO.all, { tr: -2 }), ...H.grand(L.T, P, 0, { tr: -2 }), ...H.sing('ff ' + L.T, P, 0, { tr: -2, parts: 2, vow: 'ao' })]; } },
    { name: 'STAND UP STRAIGHT', bars: 4, bpm: 88, slow: [48, 1.4], build: () => [...drums('7.......5.......', 'wood', 0, 4, { v: 0.5 }), ...E.calm(prog('Bbm Gb Ebm F'), 'Db5.6 C5.2 Bb4.4 F4.4 | Gb4.8 Bb4.8 | Eb5.6 Db5.2 Bb4.8 | C5.16<', { who: 'vc', heart: 1 })] },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('half', 0) },
    { name: 'WHO\'S TIRED?, IN C MINOR', bars: 8, build: () => tale(2, { minor: 1, who: E.WHO.all, weight: 1, organ: 1, crash: 'ff' }) },
  ],
});
})();
