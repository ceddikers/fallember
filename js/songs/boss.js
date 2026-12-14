'use strict';
// BOSS · "The Wound Opens", then "Cinderfall". Written again 2026-12-14 from the same tunes (v0.23.0). The Hunter's nest has these now, and any boss without a song of his own.
// Phase 1, D minor, 138: the boss's motif goes up the scale to the third and drops under home (D E F, C sharp), and never rests. The party's tune, First Light's notes, is sung slowly over it by
// the violins and horns while the trombones keep putting the motif under them.
// Phase 2, E-flat minor, 152: the motif shouted by the brass; the ember's answer over the same chords, so that at the end both go at once. First Light whole, in G flat, has the choir.
(() => {
const E = Epic, H = House, { seq, hit, impact, rise } = Mu, { prog } = H, L = E.LIGHT[16];
const P1 = 'Dm,A/C# Bb Gm/Bb A Dm,A/C# Bb Gm/Bb A7', OPEN = 'R.rRr.R.r.R.r.rr';
const MOTIF = 'D5.2 E5.2 F5.4 C#5.8 | D5.2 E5.2 F5.4 Bb5.8 | A5.4 G5.4 F5.4 D5.4 | E5.12 C#5.4 | D5.2 E5.2 F5.4 C#5.8 | D5.2 E5.2 F5.4 Bb5.8 | A5.4 G5.4 F5.4 D5.4 | E5.8 G5.4 C#6.4';
const P2 = 'Dm,A/C# Dm Bb A Dm,A/C# Dm Eb A7', EMBER = 'F5.8 E5.8 | D5.8 A4.8 | Bb4.8 D5.8 | C#5.12 E5.4 | F5.8 E5.8 | D5.8 A5.8 | Bb5.8 G5.8 | A5.12 C#6.4';
const UNDER = 'D4.2 E4.2 F4.4 C#4.8 | r.16 | D4.2 E4.2 F4.4 Bb4.8 | r.16 | D4.2 E4.2 F4.4 C#4.8 | r.16 | Eb4.2 F4.2 G4.4 Bb4.8 | A3.16';
const wound = (tr, o) => { const P = prog(P1, { tr }); return [...E.bed(P, { riff: OPEN, run: 'vlaspic:62', kit: 'drive', ...o }), ...E.play(MOTIF, o.who, { tr }), ...H.grand(MOTIF, P, 0, { tr, v: 0.9, oct: o.oct || 0 })]; };
const ember = (tr, o) => { const P = prog(P2, { tr }); return [...E.bed(P, { riff: OPEN, wave: 62, kit: 'drive', fill: true, ...o }), ...E.play(EMBER, o.who, { tr }), ...E.play(UNDER, 'tbn-1 vcspic-1 bassoon-1*.8', { tr })]; };
SONGS.boss = E.song({
  title: 'BOSS', name: 'The Wound Opens', info: 'D minor, then F minor · 4/4 · 138 bpm · horns, low strings and piano, violins, organ, giant drums · phase 2: Cinderfall',
  bpm: 138, p2: 'boss-2', gain: 0.82,
  sections: [
    { name: 'OMEN', bars: 4, bpm: 92, slow: [48, 1.4], build: () => { const P = prog('Dm Bb Gm A'); return [...H.solo('f F4.8 E4.4 D4.4 | A3.16 | D4.4 E4.4 F4.4 Bb4.4 | A4.16<', 0, { inst: 'vc', v: 1.6 }), ...H.low(P, 'organped', 0, { lo: 26, dyn: 'mf', attack: 0.6 }), ...H.low(P, 'piano', 0, { lo: 26, dyn: 'f', release: 1.2 }), ...H.pad(P, 'vctrem', 0, { mid: 50, dyn: 'mp', swell: 1, attack: 0.5 }), ...Mu.drums('9...............|9...............|9.......9.......|9...9...9.9.9999', 'odaiko', 0, 4, { v: 0.5 }), hit('gong', 0, 0, 0, 'mf'), hit('timproll', 1, 3, 0, 'f'), hit('cym', 1, 3, 0, 'f')]; } },
    { name: 'THE WOUND', bars: 8, build: () => wound(0, { who: 'horn-1 tbn-2 vla-1*1.3 vc-1', oct: -1, crash: 'ff' }) },
    { name: 'THE WOUND, WITH VIOLINS', bars: 8, build: () => wound(0, { who: E.WHO.strings + ' horn-1', weight: 1, fill: true }) },
    { name: 'THE EMBER OVER IT', bars: 8, build: () => ember(0, { who: 'vln vln+1*.6 vla-1 horn-1*1.1 flute*.7' }) },
    { name: 'THE EMBER ALONE', bars: 8, bpm: 84, slow: [112, 1.5], build: () => E.calm(prog('F C/E Dm Bb Gm C F/A A7'), 'A5.4 G5.2 F5.2 C5.8 | G5.4 F5.2 E5.2 C5.8 | F5.4 E5.2 D5.2 A5.6 G5.2 | F5.12> r.4 | Bb5.4 A5.2 G5.2 D5.8 | E5.4 F5.2 G5.2 C6.8 | A5.6 G5.2 F5.4 C5.4 | C#5.8 E5.8<', { heart: 1, under: ['F4.16 | E4.16 | D4.8 F4.8 | F4.8 D4.8 | Bb3.16 | C4.8 E4.8 | F4.16 | E4.8 C#4.8', 'vc', -1] }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 3) },
    { name: 'THE WOUND, HIGHER', bars: 8, build: () => wound(3, { who: E.WHO.all, weight: 1, organ: 1, crash: 'ff' }) },
    { name: 'THE EMBER, HIGHER', bars: 8, build: () => ember(3, { who: 'vln vln-1*.8 vla-1*1.2 flute*.8 oboe*.7 horn-1 tpt-1', organ: 1, crash: 'ff', run: 'vlaspic:64' }) },
  ],
});

// ---------------------------------------------------------------- phase 2, E-flat minor. The two tunes share their chords
const Q = 'Ebm,Bb/D Cb Abm/Cb Bb Ebm,Bb/D Cb Abm/Cb Bb7', WAR = 'R.rrR.r.R.rrR.rr';
const FALL2 = 'Eb5.2 F5.2 Gb5.4 D5.8 | Eb5.2 F5.2 Gb5.4 Cb6.8 | Bb5.4 Ab5.4 Gb5.4 Eb5.4 | F5.12 D5.4 | Eb5.2 F5.2 Gb5.4 D5.8 | Eb5.2 F5.2 Gb5.4 Cb6.8 | Bb5.4 Ab5.4 Gb5.4 Eb5.4 | F5.8 Ab5.4 D6.4';
const ANSWER = 'Gb5.8 F5.8 | Eb5.12 Gb5.4 | Ab5.8 Eb5.8 | D5.12 F5.4 | Gb5.8 F5.8 | Eb5.8 Gb5.8 | Ab5.8 Cb6.8 | Bb5.16<';
const cinder = (tr, o) => { const P = prog(Q, { tr }); return [...E.bed(P, { riff: WAR, run: 'vlaspic:63', kit: 'drive', weight: 1, ...o }), ...E.play(FALL2, o.who, { tr })]; };
SONGS['boss-2'] = E.song({
  title: 'BOSS · PHASE 2', name: 'Cinderfall', info: 'E-flat minor, G-flat major, then F minor · 4/4 · 152 bpm · all the brass, violins and piano, organ, choir in three places',
  bpm: 152, cut: false, gain: 0.7, rise: { bars: 2, build: () => rise('Eb2', 2) },
  sections: [
    { name: 'IMPACT', bars: 2, build: () => { const P = prog('Ebm Cb,Bb'); return H.hush([...impact('Eb2', 0, { v: 1.1 }), ...H.sing('ff Gb5.16 | Gb5.8 F5.8', P, 0, { parts: 3, vow: 'a' }), ...H.riff(P, 0, 'R.......R..R..R.|R..R..R.RRRRRRRR'), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'ff', release: 0.2 }), ...H.low(P, 'organped', 0, { lo: 26, dyn: 'ff' }), hit('timproll', 1, 1, 0, 'ff')], 30); } },
    { name: 'CINDERFALL', bars: 8, build: () => [...cinder(0, { who: E.WHO.brass + ' vln-1*.8 vla-1*1.2', crash: 'ff' }), ...H.grand(FALL2, prog(Q), 0, { oct: -1 })] },
    { name: 'THE EMBER ANSWERS', bars: 8, build: () => [...cinder(0, { who: 'horn-1*.7 tbn-2*.7', fill: true, weight: 0 }), ...H.lead(ANSWER, prog(Q), 0), ...E.play(ANSWER, 'flute+1*.6')] },
    { name: 'THE HAMMERS', bars: 8, build: () => { const C = 'Eb5.3 Bb5.3 Cb6.2 Bb5.8 | Ab5.3 Gb5.3 F5.2 Gb5.4 Eb5.4', X = E.thrice('Ebm Cb,Bb', C, [0, 2, 4, 5], (t, tr, bar) => E.play(t, 'vln vln-1*.8 vla-1*1.2 horn-1 tpt-1 tbn-2', { tr: tr - (tr > 4 ? 12 : 0), bar })); return H.hush([...X.tune, ...H.hammer(X.P, 0, '9..9..9.9..9..9.', { v: 0.8 }), ...H.riff(X.P, 0, 'R..R..R.R..R..R.'), ...H.low(X.P, 'organped', 0, { lo: 28, dyn: 'f' }), ...H.kit('march', 0, 8, { fill: true, crash: 'ff' })], 124); } },
    { name: 'FIRST LIGHT', bars: 8, build: () => { const P = prog(L.TP, { tr: 3 }); return [...impact('Gb1', 0, { v: 0.8 }), ...E.bed(P, { riff: 'R..r..R.R..r..r.', brass: 0, wave: 65, weight: 1, organ: 1, kit: 'drive', fill: true, crash: 'ff' }), ...E.play(L.T, E.WHO.all, { tr: 3 }), ...H.grand(L.T, P, 0, { tr: 3 }), ...H.sing('ff Bb4.16 | Ab4.16 | G4.16 | C5.16 | C5.16 | D5.16 | Bb4.16 | D5.16<', P, 0, { tr: 3, parts: 2, vow: 'ao' })]; } },
    { name: 'A BREATH', bars: 4, bpm: 88, slow: [48, 1.4], build: () => E.calm(prog('Ebm Cb Abm Bb7'), 'Gb5.8 F5.4 Eb5.4 | Bb4.16 | Cb5.4 Eb5.4 Ab5.8 | F5.8 D5.8<', { heart: 1 }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('half', 5) },
    { name: 'BOTH AT ONCE', bars: 8, build: () => [...cinder(2, { who: E.WHO.brass, organ: 1, crash: 'ff' }), ...H.lead(ANSWER, prog(Q, { tr: 2 }), 0, { tr: 2 })] },
    { name: 'BOTH, WITH EVERYBODY', bars: 8, build: () => { const P = prog(Q, { tr: 2 }); return [...cinder(2, { who: E.WHO.brass, organ: 1, fill: true, run: ['vlaspic:64', 'vlnspic:74:.6'], crash: 'ff' }), ...E.play(ANSWER, 'vln vln+1*.8 flute+1*.6 oboe*.7', { tr: 2 }), ...H.grand(ANSWER, P, 0, { tr: 2 }), ...H.sing('ff Gb5.8 F5.8 | Eb5.16 | Eb5.16 | D5.16 | Gb5.8 F5.8 | Eb5.16 | Eb5.8 Ab5.8 | F5.16<', P, 0, { tr: 2, parts: 2, vow: 'ao' }), hit('gong', 1, 0, 0, 'f')]; } },
  ],
});
})();
