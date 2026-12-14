'use strict';
// BOSS · THE FROZEN BEARER (plan 22). Written again 2026-12-14. He carried the light once and the mere froze him, so his tune is First Light in D minor, slow, as heavy as he is.
// Phase 1, "The Long Winter", 66: a drum, a low note, and one violin a long way off. THE GIANT: the tune two octaves down on every low instrument, with the whole orchestra landing on the first beat. THE LONG
// WINTER: the horns take it and the violins answer. THE ICE GIVES: strings rocking in sixteenths, four bars of climb, and the tune in F minor from top to bottom, with the organ.
// Phase 2, "Under the Ice", from The Mere Gives Way: 112. You hear it through water at first (muffle, an edge taken off and no more). The choir has the tune, then the brass; then First Light the way it was before
// he froze, in F major; then E minor.
(() => {
const E = Epic, H = House, { seq, drums, hit, impact, rise } = Mu, { prog } = H, L = E.LIGHT[16];
const A = 'Dm A/C# Bb Dm/A Gm A Dm/F A7', TUNE = 'F5.4 E5.2 D5.2 A4.8 | E5.4 D5.2 C#5.2 A4.8 | D5.4 C5.2 Bb4.2 F5.6 E5.2 | D5.16> | G5.4 F5.2 E5.2 Bb4.8 | C#5.4 D5.2 E5.2 A5.8 | F5.6 E5.2 D5.4 A4.4 | C#5.16<';
const REPLY = 'r.8 A5.4 F5.4 | r.8 G5.4 E5.4 | r.8 Bb5.8 | A5.6 G5.2 F5.4 E5.4 | r.8 D6.8 | E6.8 C#6.8 | D6.8 F6.8 | E6.16<';
const STEP = '9.......9.......', LAND = 'R.......r.....r.|R.......r...r.r.';
const down = (o = {}) => [...drums(o.more ? '9.....6.9...6.6.' : '9.......6.......', 'odaiko', 0, 8, { v: 0.62 }), ...drums('9...............', 'bdrum', 0, 8, { v: 0.6 }), ...(o.more ? drums('....4...7...4.45', 'taiko', 0, 8, { v: 0.5 }) : []), hit('gong', 0, 0, 0, 'f'), hit('gong', 0, 4, 0, 'mf'), ...[1, 3, 5].map(b => hit('timproll', 0, b, 8, 'mf')), hit('timproll', 1, 7, 0, 'f')];
const giant = (tr, o) => { const P = prog(A, { tr }); return [...E.play(TUNE, o.who, { tr }), ...H.riff(P, 0, LAND, { v: 0.9, piano: 1 }), ...H.hammer(P, 0, '9...............', { v: 0.8, mid: 70 }), ...H.low(P, 'organped', 0, { lo: 26, dyn: 'f', attack: 0.1 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.bow(P, 0, { attack: 0.3 }), ...down(o), ...(o.organ ? H.pad(P, 'organ', 0, { mid: 60, dyn: 'f' }) : [])]; };
SONGS['boss-bearer'] = E.song({
  title: 'BOSS · THE FROZEN BEARER', name: 'The Long Winter', info: 'D minor, then F minor · 4/4 · 66 bpm · First Light in the minor, two octaves down on every low instrument, then horns, violins, organ · phase 2: Under the Ice',
  bpm: 66, p2: 'boss-bearer-2', gain: 0.82,
  sections: [
    { name: 'THE MERE', bars: 2, build: () => { const P = prog('Dm Bb,A'); return [...H.solo('mf F5.4 E5.2 D5.2 A4.8 | r.16', 0), ...H.pad(P, 'vctrem', 0, { mid: 50, dyn: 'mp', swell: 1, attack: 0.8 }), ...H.low(P, 'cb', 0, { lo: 26, dyn: 'f', attack: 0.4 }), ...H.low(P, 'organped', 0, { lo: 26, dyn: 'mf', attack: 0.5 }), ...H.low(P, 'piano', 0, { lo: 26, dyn: 'f', release: 1.5 }), ...drums('9.......6.......|9...6...9.9.9999', 'odaiko', 0, 2, { v: 0.5 }), hit('gong', 0, 0, 0, 'mf'), hit('timproll', 1, 1, 0, 'f')]; } },
    { name: 'THE GIANT', bars: 8, build: () => giant(0, { who: 'tuba-2*1.2 tbn-2*1.1 vc-2*1.2 cb-2 bassoon-1 horn-1*.7 piano-2 piano-1*.8' }) },
    { name: 'THE LONG WINTER', bars: 8, build: () => [...giant(0, { who: 'horn-1*1.2 tbn-2*.9 vla-1*1.2 vc-2 piano-1 piano-2*.8', more: 1 }), ...E.play(REPLY, 'vln vln-1*.8 oboe-1*.6 flute*.6', { dyn: 'f' })] },
    { name: 'THE ICE GIVES', bars: 8, build: () => { const P = prog('Bb C Am Dm Gm C F A7'), T = 'D6.6 C6.2 Bb5.4 F5.4 | E6.6 D6.2 C6.4 G5.4 | C6.4 A5.4 E6.8< | F6.8 E6.4 D6.4 | Bb5.4 D6.4 G5.8< | G5.6 F5.2 E5.4 C5.4 | F5.12 E5.4 | E5.8 C#5.8'; return [...H.run(P, 'vlaspic', 0, { mid: 63, dyn: 'f' }), ...H.run(P, 'piano', 0, { mid: 67, dyn: 'mf' }), ...E.play(T, 'vln-1 vln*.8 flute*.7 vc-2 horn-2'), ...H.bow(P, 0), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'tuba', 0, { lo: 34, dyn: 'mf' }), ...H.pad(P, 'tbn', 0, { mid: 54, dyn: 'mf' }), ...down({ more: 1 })]; } },
    { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 5, { hit: '9.9.9.9.9.9.9.9.' }) },
    { name: 'THE GIANT, IN F MINOR', bars: 8, build: () => { const P = prog(A, { tr: 3 }); return [...giant(3, { who: E.WHO.all + ' tuba-3 piano piano-1 piano-2*.7', organ: 1, more: 1 }), ...E.play(REPLY, 'vln-1*.8 vla-1', { tr: 3, dyn: 'f' }), ...H.run(P, 'vlaspic', 0, { mid: 64, dyn: 'f', v: 0.8 }), hit('crash', 1, 0, 0, 'ff'), hit('crash', 1, 4, 0, 'f')]; } },
  ],
});

// ---------------------------------------------------------------- phase 2
const DRIFT = 'R.....r.R.....r.', DROWN = 'R..r..R.r.R.r.rr';
const form = (tr, o) => { const P = prog(A, { tr }); return [...E.bed(P, { riff: DROWN, run: 'vlaspic:62', kit: 'drive', weight: 1, ...o }), ...E.play(TUNE, o.who, { tr }), ...H.grand(TUNE, P, 0, { tr, oct: o.oct || 0 })]; };
SONGS['boss-bearer-2'] = E.song({
  title: 'BOSS · THE FROZEN BEARER · PHASE 2', name: 'Under the Ice', info: 'D minor, F major, then E minor · 4/4 · 112 bpm · heard through water · rocking strings, choir in three places, all the brass, piano, organ',
  bpm: 112, cut: false, gain: 0.95, muffle: 3200, rise: { bars: 2, build: () => rise('D2', 2) },
  sections: [
    { name: 'THE DROP', bars: 2, build: () => { const P = prog('Dm Bb,A'); return H.hush([...impact('D2', 0, { v: 1.1 }), ...H.sing('ff F5.16 | F5.8 E5.8', P, 0, { parts: 3, vow: 'a' }), ...H.low(P, 'organped', 0, { lo: 26, dyn: 'ff' }), ...H.riff(P, 0, 'R...............|R.......R.R.RRRR'), hit('timproll', 1, 1, 0, 'ff')], 30); } },
    { name: 'UNDER THE ICE', bars: 8, build: () => { const P = prog(A); return [...E.bed(P, { riff: DRIFT, brass: 0, wave: 62, kit: 'half', weight: 1, crash: 'f' }), ...H.sing('ff ' + TUNE, P, 0, { parts: 2, vow: 'oa' }), ...E.play(TUNE, 'vc-1 horn-1*.8 vln*.6', { dyn: 'f' })]; } },
    { name: 'THE DROWNED FORM', bars: 8, build: () => form(0, { who: E.WHO.brass + ' vc-2 tuba-3', oct: -1, crash: 'ff' }) },
    { name: 'THE DROWNED FORM, WITH VIOLINS', bars: 8, build: () => [...form(0, { who: 'horn-1 tbn-2*.9 vla-1*1.2 vln', fill: true, organ: 1 }), ...E.play(REPLY, 'vln vln-1*.8 flute*.8', { dyn: 'ff' })] },
    { name: 'BEFORE THE ICE', bars: 8, build: () => { const P = prog(L.TP, { tr: 2 }); return [...impact('F1', 0, { v: 0.8 }), ...E.bed(P, { riff: 'R..r..R.R..r..r.', brass: 0, wave: 65, weight: 1, organ: 1, kit: 'half', fill: true, crash: 'ff' }), ...E.play(L.T, E.WHO.all, { tr: 2 }), ...H.grand(L.T, P, 0, { tr: 2 }), ...H.sing('ff Bb4.16 | Bb4.16 | G4.8 G5.8 | Eb5.16 | C5.16 | D5.16 | Bb4.16 | D5.16<', P, 0, { tr: 2, parts: 2, vow: 'ao' })]; } },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('half', 4) },
    { name: 'THE DROWNED FORM, HIGHER', bars: 8, build: () => [...form(2, { who: E.WHO.all, organ: 1, fill: true, crash: 'ff' }), ...H.sing('ff ' + TUNE, prog(A, { tr: 2 }), 0, { tr: 2, parts: 2, vow: 'ao' }), hit('gong', 1, 0, 0, 'f')] },
  ],
});
})();
