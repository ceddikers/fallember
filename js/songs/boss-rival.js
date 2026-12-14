'use strict';
// BOSS · THE RIVAL, both duels. Written again 2026-12-14 from the same tune. He has the piano (quick, cold, never tired) and a cello; the hero has the violins. The tune is the
// cello's: down from the fifth to home and up again. TRADING BLOWS: the violins call, the horns answer, with the whole string section hitting between them.
// Duel 1 (js/act2.js), "Crossed Blades", E minor, 152, then "Steel Unbound", F minor, 164, from his half health. ACROSS FROM YOU is slow: the violin has First Light in G and the cello has
// his tune under it. In the second song the hero has a long tune over his chords, and at the end they go together.
// Duel 2 (area 2), "Encore": it starts on the line duel 1 ended on, with claps off the beat and a march under him. "Heaven's Applause", G minor, 172: they play the same line, and First Light
// in B flat has the choir.
(() => {
const E = Epic, H = House, { seq, drums, hit, impact, rise } = Mu, { prog } = H, L = E.LIGHT[16];
const A = 'Em C Am B7 Em C F B7', HIS = 'B4.6 G4.2 E4.8 | E4.4 G4.4 C5.8 | C5.6 B4.2 A4.4 E4.4 | D#5.12 F#4.4 | G5.6 F#5.2 E5.8 | E5.4 G5.4 B5.8 | A5.6 G5.2 F5.4 C5.4 | B4.12 D#5.4';
const OURS = 'G5.8 F#5.4 E5.4 | E5.8 G5.8 | A5.8 E5.8 | D#5.8 F#5.8 | B5.8 A5.4 G5.4 | G5.8 E5.8 | A5.8 C6.8 | B5.16<';
const B = 'Am B7 Em C Am B7 C B7';
const CALL = 'A5.2 B5.2 C6.4 r.8 | B5.2 C6.2 D#6.4 r.8 | E6.2 D6.2 B5.4 r.8 | C6.2 B5.2 G5.4 r.8 | A5.2 B5.2 C6.4 r.8 | D#6.2 E6.2 F#6.4 r.8 | G5.4 F#5.4 E5.8 | D#5.16';
const BACK = 'r.8 E5.2 F#5.2 A5.4 | r.8 F#5.2 B4.2 D#5.4 | r.8 G5.2 F#5.2 E5.4 | r.8 E5.2 D5.2 C5.4 | r.8 C5.2 E5.2 A5.4 | r.8 B5.2 A5.2 F#5.4 | r.8 C6.4 B5.4 | B4.16';
const STEEL = 'R..rR..rR..rR.rr', BLOWS = 'R...r...R..R..r.|R...r...R..R.rrr';
// his tune. o.who, and the piano's sixteenths over all of it
const his = (tr, o) => { const P = prog(A, { tr }); return [...E.bed(P, { riff: STEEL, lh: 0, run: ['piano:65:.75'], kit: 'drive', ...o }), ...E.play(HIS, o.who, { tr })]; };
const trade = (tr, o = {}) => { const P = prog(B, { tr }); return [
  ...E.bed(P, { riff: BLOWS, run: ['piano:65:.75'], lh: 0, bow: 0, weight: o.organ, kit: 'drive', fill: true, ...o }), ...E.play(CALL, 'vln-1 vln*.8 vla-1*1.2 flute*.7', { tr }), ...E.play(BACK, 'horn-1 tpt-1*.9 tbn-2*.9 vc-2', { tr }), ...E.play(CALL, 'piano piano-1*.8', { tr }), ...E.play(BACK, 'piano-1 piano-2*.8', { tr }),
  ...H.hammer(P, 0, '9.......9.......', { v: 0.7 }), hit('crash', 1, 4, 0, 'f'),
]; };
const across = (tr = 4) => E.calm(prog('Eb Bb/D Cm Ab Fm Bb Eb/G G7', { tr }), L.T.replace('D5.16<', 'D5.8 B4.8'), { tr, under: ['Bb4.6 G4.2 Eb4.8 | F4.8 D4.8 | G4.6 Eb4.2 C4.8 | C5.8 Ab4.8 | C5.6 Ab4.2 F4.8 | F4.8 D4.8 | Eb4.8 G4.8 | B4.16<', 'vc', -1] });
SONGS['boss-rival'] = E.song({
  title: 'BOSS · THE RIVAL', name: 'Crossed Blades', info: 'E minor, then G minor · 4/4 · 152 bpm · a running piano, cello, violins against horns, low strings, giant drums · phase 2: Steel Unbound',
  bpm: 152, p2: 'boss-rival-2', gain: 0.8,
  sections: [
    { name: 'FACE TO FACE', bars: 4, bpm: 84, slow: [52, 1.6], build: () => { const P = prog('Em C Am B7'); return H.hush([...H.solo('f G5.4 F#5.2 E5.2 B4.8 | r.16 | A5.4 G5.2 E5.2 C5.8 | B4.16>', 0), ...H.solo('f r.16 | E4.6 G4.2 C5.8 | r.16 | F#4.8 D#4.8', 0, { inst: 'vc', v: 1.6 }), ...H.low(P, 'piano', 0, { lo: 28, dyn: 'f', release: 1.2 }), ...H.block(P, 'piano', 0, '....5-------4---', { mid: 58, dyn: 'mp', gate: 1.3, release: 1 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p', attack: 0.5 }), hit('timproll', 0, 2, 8, 'mf'), hit('cym', 0, 3, 0, 'mf')], 60); } },
    { name: 'CROSSED BLADES', bars: 8, build: () => [...his(0, { who: 'vc-1*1.2 vla-1*1.3 vln-1*.8 horn-1*.7', brass: 0, crash: 'ff', bow: 0 })] },
    { name: 'CROSSED BLADES, HIGHER UP', bars: 8, build: () => [...his(0, { who: E.WHO.strings + ' horn-1', fill: true, weight: 1 }), ...H.grand(HIS, prog(A), 0, { v: 0.9 })] },
    { name: 'TRADING BLOWS', bars: 8, build: () => trade(0) },
    { name: 'ACROSS FROM YOU', bars: 8, bpm: 80, slow: [112, 1.5], build: () => across() },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 7) },
    { name: 'CROSSED BLADES, IN G MINOR', bars: 8, build: () => [...his(3, { who: E.WHO.all, weight: 1, organ: 1, crash: 'ff', run: ['piano:68:.75', 'vlaspic:64'] }), ...H.grand(HIS, prog(A, { tr: 3 }), 0, { tr: 3 })] },
    { name: 'TRADING BLOWS, IN G MINOR', bars: 8, build: () => trade(3, { organ: 1, crash: 'ff' }) },
  ],
});
const both = (tr, o = {}) => { const P = prog(A, { tr }); return [...his(tr, { who: E.WHO.brass + ' vc-1', weight: 1, organ: 1, crash: 'ff', run: ['piano:66:.75', 'vlaspic:63'], ...o }), ...E.play(OURS, 'vln vln+1*.75 flute+1*.6 oboe*.7 vla-1*1.2', { tr }), ...H.grand(OURS, P, 0, { tr })]; };
SONGS['boss-rival-2'] = E.song({
  title: 'BOSS · THE RIVAL · PHASE 2', name: 'Steel Unbound', info: 'F minor, A-flat major, then F-sharp minor · 4/4 · 164 bpm · horns and trombones, running piano, violins, organ, choir in three places',
  bpm: 164, cut: false, gain: 0.68, rise: { bars: 2, build: () => rise('F2', 2) },
  sections: [
    { name: 'IMPACT', bars: 2, build: () => { const P = prog('Fm Gb,C'); return H.hush([...impact('F1', 0, { v: 1.1 }), ...H.sing('ff Ab5.16 | Gb5.8 G5.8', P, 0, { parts: 3, vow: 'a' }), ...H.run(prog('Fm Fm'), 'piano', 0, { mid: 66, dyn: 'ff' }), ...H.riff(P, 0, 'R.......R..R..R.|R..R..R.RRRRRRRR'), ...H.low(P, 'organped', 0, { lo: 26, dyn: 'ff' }), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'ff', release: 0.2 }), hit('timproll', 1, 1, 0, 'ff')], 30); } },
    { name: 'STEEL UNBOUND', bars: 8, build: () => [...his(1, { who: E.WHO.brass + ' vla-1*1.2 vln-1', weight: 1, crash: 'ff' }), ...H.grand(HIS, prog(A, { tr: 1 }), 0, { tr: 1, oct: -1 })] },
    { name: 'THE HERO ANSWERS', bars: 8, build: () => [...E.bed(prog(A, { tr: 1 }), { riff: STEEL, run: 'vlaspic:63', weight: 1, kit: 'drive', fill: true }), ...H.lead(OURS, prog(A, { tr: 1 }), 0, { tr: 1 }), ...E.play(OURS, 'horn-1 flute+1*.6', { tr: 1 })] },
    { name: 'NO QUARTER', bars: 8, build: () => trade(1, { organ: 1 }) },
    // the two swords locked: one chord, pushed up a half step at a time
    { name: 'LOCKED', bars: 4, build: () => { const P = prog('Db D Eb E'), N = 'F5.16 | F#5.16 | G5.16 | G#5.16<'; return H.hush([...E.play(N, 'vln vln+1*.6 vla-1*1.3 horn-1 tpt-1 tbn-2'), ...H.hammer(P, 0, '9..9..9..9..9.9.|9..9..9..9..9.9.|9.9.9.9.9.9.9.9.|9.9.9.9.99999999', { v: 0.9 }), ...H.riff(P, 0, 'R..R..R..R..R.R.|R..R..R..R..R.R.|R.R.R.R.R.R.R.R.|R.R.R.R.RRRRRRRR'), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'ff' }), ...H.kit('march', 0, 4, { fill: true }), hit('timproll', 1, 2, 0, 'ff')], 60); } },
    { name: 'FIRST LIGHT', bars: 8, build: () => { const P = prog(L.SP.replace('G7', 'Bb'), { tr: 5 }), S = L.S.replace('D6.8 B5.8', 'D6.16<'); return [...impact('Ab1', 0, { v: 0.8 }), ...E.bed(P, { riff: 'R..r..R.R..r..r.', brass: 0, wave: 64, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true }), ...E.play(S, 'vln-1 vln*.8 flute*.8 vla-1*1.1 horn-2 tpt-1 vc-2', { tr: 5 }), ...H.grand(S, P, 0, { tr: 5, oct: -1 }), ...H.sing('ff ' + S, P, 0, { tr: 5, oct: -1, parts: 2, vow: 'ao' })]; } },
    { name: 'A BREATH', bars: 4, bpm: 92, slow: [48, 1.4], build: () => E.calm(prog('Fm Db Bbm C7'), 'C5.6 Ab4.2 F4.8 | F5.4 Ab5.4 Db5.8 | Db5.6 C5.2 Bb4.8 | E5.16<', { who: 'piano', heart: 1 }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('half', 6) },
    { name: 'TOGETHER', bars: 8, build: () => both(2) },
    { name: 'TOGETHER, TO THE END', bars: 8, build: () => [...both(2, { fill: true, run: ['piano:66:.75', 'vlaspic:63', 'vlnspic:74:.5'] }), ...H.sing('ff G5.8 F#5.8 | E5.16 | E5.16 | D#5.8 F#5.8 | G5.8 F#5.8 | G5.16 | F5.8 A5.8 | F#5.16<', prog(A, { tr: 2 }), 0, { tr: 2, parts: 2, vow: 'ao' }), hit('gong', 1, 0, 0, 'f')] },
  ],
});

// ---------------------------------------------------------------- duel 2
const claps = (n, v = 1) => [...drums('..9...9...9...9.', 'wood', 0, n, { v: 0.5 * v }), ...drums('..6...6...6...7.', 'snare', 0, n, { v: 0.3 * v })];
const SHOW = 'R.r.R..rR.r.R.rr';
const encore = (tr, o) => { const P = prog(A, { tr }); return [...E.bed(P, { riff: SHOW, run: ['piano:65:.7'], lh: 0, kit: 'march', ...o }), ...claps(8), ...E.play(HIS, o.who, { tr })]; };
SONGS['boss-rival-b'] = E.song({
  title: 'BOSS · THE RIVAL · DUEL 2', name: 'Encore', info: 'E minor, then F-sharp minor · 4/4 · 152 bpm · horns first, a march, claps off the beat, running piano, violins · phase 2: Heaven\'s Applause',
  bpm: 152, p2: 'boss-rival-b-2', gain: 0.8,
  sections: [
    { name: 'WHERE WE LEFT OFF', bars: 4, build: () => { const P = prog('Em C Am B7'); return H.hush([...E.play('B4.6 G4.2 E4.8 | E4.4 G4.4 C5.8 | C5.6 B4.2 A4.4 E4.4 | D#5.12 r.4', 'horn-1 tbn-2*.8 vc-1'), ...H.hammer(P, 0, '9...............|9...............|9.......9.......|9..9..9..9......', { v: 1 }), ...H.riff(P, 0, 'R...............|R...............|R.......R.......|R..R..R..RRRRRRR'), ...drums('..5...5...5...5.|..6...6...6...6.|..7...7...7...7.|..8...8.........', 'wood', 0, 4, { v: 0.5 }), hit('crash', 1, 0, 0, 'f'), hit('timproll', 0, 2, 0, 'mf'), hit('timproll', 1, 3, 0, 'f')], 62); } },
    { name: 'ENCORE', bars: 8, build: () => [...encore(0, { who: E.WHO.strings + ' horn-1*.8', crash: 'ff' }), ...H.grand(HIS, prog(A), 0, { v: 0.85 })] },
    { name: 'YOUR TURN', bars: 8, build: () => [...encore(0, { who: 'horn-1 tbn-2*.8 vc-1', fill: true, weight: 1, run: ['piano:65:.7', 'vlaspic:62'] }), ...E.play(OURS, 'vln vln+1*.7 oboe*.7 flute+1*.5')] },
    { name: 'TRADING BLOWS', bars: 8, build: () => [...trade(0, { kit: 'march' }), ...claps(6)] },
    { name: 'HE TAKES A BOW', bars: 8, bpm: 88, slow: [112, 1.5], build: () => E.calm(prog('Em C Am B7 Em C F B7'), HIS, { who: 'vc', oct: 0, under: ['r.16 | r.16 | E5.8 C5.8 | F#5.16 | B5.8 G5.8 | E5.16 | C6.8 A5.8 | D#5.8 F#5.8<', 'svln', 0] }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('half', 6) },
    { name: 'BOTH OF YOU', bars: 8, build: () => [...both(2, { riff: SHOW, kit: 'march' }), ...claps(8)] },
    { name: 'TRADING BLOWS, HIGHER', bars: 8, build: () => [...trade(2, { organ: 1, crash: 'ff' }), ...claps(6)] },
  ],
});
SONGS['boss-rival-b-2'] = E.song({
  title: 'BOSS · THE RIVAL · DUEL 2 · PHASE 2', name: "Heaven's Applause", info: 'G minor, B-flat major, then A minor · 4/4 · 172 bpm · all the strings, horns, claps, running piano, organ, choir in three places',
  bpm: 172, cut: false, gain: 0.68, rise: { bars: 2, build: () => rise('G2', 2) },
  sections: [
    { name: 'IMPACT', bars: 2, build: () => { const P = prog('Gm Ab,D'); return H.hush([...impact('G1', 0, { v: 1.1 }), ...H.sing('ff Bb5.16 | Ab5.8 A5.8', P, 0, { parts: 3, vow: 'a' }), ...H.riff(P, 0, 'R..R..R.R..R..R.|R.R.R.R.RRRRRRRR'), ...claps(2, 1.3), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'ff' }), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'ff', release: 0.2 }), hit('timproll', 1, 1, 0, 'ff')], 30); } },
    { name: 'APPLAUSE', bars: 8, build: () => [...encore(3, { who: E.WHO.strings, riff: STEEL, kit: 'drive', crash: 'ff', weight: 1 }), ...H.grand(HIS, prog(A, { tr: 3 }), 0, { tr: 3 })] },
    { name: 'THE HERO ANSWERS', bars: 8, build: () => [...encore(3, { who: 'tbn-2*.8 vc-1', riff: STEEL, kit: 'drive', fill: true, weight: 1 }), ...E.play(OURS, 'horn-1*1.1 tpt-1 vln-1*.8 vla-1*1.2', { tr: 3 }), ...H.grand(OURS, prog(A, { tr: 3 }), 0, { tr: 3, oct: -1 })] },
    { name: 'TRADING BLOWS', bars: 8, build: () => [...trade(-2, { organ: 1 }), ...claps(6)] },
    { name: 'FIRST LIGHT', bars: 8, build: () => { const P = prog(L.TP, { tr: -5 }); return [...impact('Bb1', 0, { v: 0.8 }), ...E.bed(P, { riff: 'R..r..R.R..r..r.', brass: 0, wave: 65, weight: 1, organ: 1, kit: 'drive', fill: true, crash: 'ff' }), ...claps(8), ...E.play(L.T, E.WHO.all.replace('horn-1', 'horn').replace('tpt-1', 'tpt'), { tr: -5 }), ...H.grand(L.T, P, 0, { tr: -5 }), ...H.sing('ff ' + L.T, P, 0, { tr: -5, parts: 2, vow: 'ao' })]; } },
    { name: 'A BREATH', bars: 4, bpm: 92, slow: [48, 1.4], build: () => E.calm(prog('Gm Eb Cm D7'), 'D5.6 Bb4.2 G4.8 | G5.4 Bb5.4 Eb5.8 | Eb5.6 D5.2 C5.8 | F#5.8 A5.8<', { heart: 1 }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('half', 9) },
    { name: 'THE SAME LINE', bars: 8, build: () => { const P = prog(A, { tr: 5 }); return [...encore(5, { who: E.WHO.all, riff: STEEL, kit: 'drive', crash: 'ff', weight: 1, organ: 1, run: ['piano:66:.7', 'vlaspic:64'] }), ...H.grand(HIS, P, 0, { tr: 5 })]; } },
    { name: 'BOTH, TO THE END', bars: 8, build: () => [...both(5, { fill: true }), ...claps(8, 1.1), ...H.sing('ff G4.8 F#4.8 | E4.8 G4.8 | A4.8 E4.8 | F#4.16 | B4.8 A4.4 G4.4 | G4.16 | A4.8 C5.8 | B4.16<', prog(A, { tr: 5 }), 0, { tr: 5, parts: 2, vow: 'ao' }), hit('gong', 1, 0, 0, 'f')] },
  ],
});
})();
