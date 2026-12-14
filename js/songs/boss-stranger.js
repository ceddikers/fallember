'use strict';
// BOSS · THE STRANGER. Written again 2026-12-14 from his own waltz (it was the Lantern Man's first: js/songs/story.js). Three beats to a bar, felt as one. His tune is First Light's notes bent into
// minor (A flat, G, F, down to C), and the bass slides under it. One old piano plays the waltz, alone, before anybody else does.
// Phase 1, "A Waltz by Lamplight", F minor, 168: the cello, then the violins with the horns sliding down behind them, then the brass. THE MOTIF, HELD is wide and slow over the running strings. Then the lamp by itself
// with First Light in A flat, the climb, and the whole waltz in A-flat minor.
// "The Vigil", from the moment the hall's lanterns rise (js/music.js): E-flat major, 4/4, 76, a hymn. First Light in the choir, then the swell with everybody. WHAT HE CARRIES is his waltz's tune in C minor, not a
// waltz any more, on one cello and then on all the strings. It climbs, and First Light comes back in F.
(() => {
const E = Epic, H = House, { seq, drums, hit, impact } = Mu, { prog } = H, L3 = E.LIGHT[12], L = E.LIGHT[16], B = { barLen: 12 };
const A = 'Fm Ab/C Bbm C7 Fm Db Gb C7', W = 'Ab5.6 G5.2 F5.4 | C5.4 B4.4 C5.4 | Db5.6 C5.2 Bb4.4 | E5.8 C5.4 | F5.4 Ab5.4 C6.4 | Db6.6 C6.2 Ab5.4 | Gb5.6 F5.2 Db5.4 | E5.6 G5.2 Bb5.4';
const SLIDE = 'C5.12 | C5.12 | Bb4.12 | Bb4.12 | Ab4.12 | Ab4.12 | Gb4.12 | E4.12';
const M = 'Db Eb/Db Bbm Fm/C Gb Db/F C7sus C7', MT = 'Ab5.12 | G5.8 F5.4 | F5.12 | C5.12 | Db5.12 | F5.8 Ab5.4 | G5.12 | E5.6 C6.6';
const ONE = 'R.....r...r.', ROUND = 'R...r.r.R.r.';
// the waltz itself: the bass on one, the chord on two and three
const turn = (P, o = {}) => [...H.low(P, 'piano', 0, { lo: 31, dyn: 'f', release: 0.8, v: o.v || 1 }), ...H.block(P, 'piano', 0, '....7...6...', { mid: o.mid || 60, dyn: 'f', gate: 0.8, release: 0.4, v: o.v || 1 }), ...(o.old === 0 ? [] : H.block(P, 'gmharpsi', 0, '....7...6...', { mid: 64, dyn: 'mf', v: 0.6 }))];
const waltz = (tr, o) => { const P = prog(A, { tr, barLen: 12 }); return [...turn(P, { old: o.old }), ...E.bed(P, { lh: 0, riff: ONE, kit: 'drive', bow: 0, ...o }), ...E.play(W, o.who, { tr, bl: 12 }), ...(o.slide ? E.play(SLIDE, o.slide, { tr, bl: 12, dyn: 'f' }) : [])]; };
const held = (tr, o) => { const P = prog(M, { tr, barLen: 12 }); return [...E.bed(P, { riff: ROUND, run: 'vlaspic:63', wave: 62, weight: 1, kit: 'drive', fill: true, ...o }), ...E.play(MT, o.who, { tr, bl: 12 }), ...H.grand(MT, P, 0, { tr })]; };
SONGS['boss-stranger'] = E.song({
  title: 'BOSS · THE STRANGER', name: 'A Waltz by Lamplight', info: 'F minor, then A-flat minor · 3/4 · 168 bpm · an old piano, cello, violins, horns sliding down, all the brass, giant drums · then: The Vigil',
  bpm: 168, barLen: 12, p2: 'boss-stranger-vigil', gain: 0.84, mix: { gmharpsi: 0.16 },
  sections: [
    { name: 'THE LAMP', bars: 8, bpm: 132, slow: [84, 1.5], build: () => { const P = prog('Ab Ab/C Bbm C7 Fm Db Gb C7', { barLen: 12 }), T = { release: 1.1 }; return H.hush([...turn(P, { v: 0.8, old: 0 }), ...seq('f C6.6 Bb5.2 Ab5.4 | Eb5.12 | Db5.6 C5.2 Bb4.4 | E5.8 C5.4 | Ab5.6 G5.2 F5.4 | C5.12 | Db5.6 F5.2 Gb5.4 | E5.12<', 'piano', 0, { ...B, ...T, v: 1.2 }), ...H.solo('mp ' + SLIDE, 0, { ...B, inst: 'vc', oct: -1, v: 1.3 }).filter(e => e.t >= 48), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mp', attack: 0.3 }), hit('timproll', 0, 6, 0, 'mf', B), hit('cym', 0, 7, 0, 'mf', B)], 92); } },
    { name: 'A WALTZ BY LAMPLIGHT', bars: 8, build: () => waltz(0, { who: 'vc-1*1.5 vla-1*1.3 clar-1*.8', brass: 0, crash: 'ff' }) },
    { name: 'THE VIOLINS DANCE', bars: 8, build: () => waltz(0, { who: 'vln vln-1*.8 vla-1*1.2 oboe*.7', slide: 'horn-1*1.2 vc-1*.9', brass: 0, run: 'vlaspic:62', fill: true }) },
    { name: 'AND THE BRASS', bars: 8, build: () => [...waltz(0, { who: E.WHO.brass + ' vla-1*1.2', slide: 'vln+1 vln*.8', riff: ROUND, weight: 1, crash: 'ff', run: 'vlaspic:62' }), ...H.grand(W, prog(A, { barLen: 12 }), 0, { v: 0.9 })] },
    { name: 'THE MOTIF, HELD', bars: 8, build: () => held(0, { who: 'vln vln+1*.7 vla-1*1.1 horn-1 vc-1' }) },
    { name: 'THE LAMP, BY ITSELF', bars: 8, bpm: 116, slow: [84, 1.5], build: () => E.calm(prog('Eb Bb/D Cm Ab Fm Bb Eb/G G7', { tr: 5, barLen: 12 }), L3.T.replace('D5.12<', 'D5.6 B4.6'), { tr: -7, who: 'piano', oct: 1, under: ['Eb5.12 | D5.12 | Eb5.12 | C5.12 | C5.12 | D5.12 | Eb5.12 | F5.12', 'vc', -1] }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 8, { bl: 12 }) },
    { name: 'THE WALTZ, IN A-FLAT MINOR', bars: 8, build: () => [...waltz(3, { who: E.WHO.all, riff: ROUND, weight: 1, organ: 1, crash: 'ff', run: ['vlaspic:64', 'vlnspic:73:.5'], fill: true }), ...H.grand(W, prog(A, { tr: 3, barLen: 12 }), 0, { tr: 3 })] },
    { name: 'THE MOTIF, SHOUTED', bars: 8, build: () => held(3, { who: E.WHO.all, organ: 1, crash: 'ff' }) },
  ],
});

// ---------------------------------------------------------------- the Vigil
const bells = n => Array.from({ length: n }, (_, b) => hit('gmtubes', 0, b, 0, b % 4 ? 'p' : 'mf'));
const MINE = 'Cm Ab Fm G Cm Ab Db G7', MINET = 'Eb5.6 D5.2 C5.4 G4.4 | C5.4 B4.4 C5.4 Eb5.4 | Ab5.6 G5.2 F5.4 C5.4 | B4.8 D5.8 | G5.6 F5.2 Eb5.4 C5.4 | Eb5.4 Ab5.4 C6.8 | Db6.6 C6.2 Ab5.4 F5.4 | D5.8 B5.8';
const EMBER = 'G4.8 F4.4 Eb4.4 | Bb3.16 | Bb4.8 Ab4.4 G4.4 | C4.16 | C5.8 Bb4.4 Ab4.4 | Bb4.8 F4.8 | Eb4.16 | F4.16<';
const SP = 'Ab Bb Gm Cm Fm Bb Eb Bb7', SW = L.S.replace('Eb6.12 D6.4 | D6.8 B5.8', 'Eb6.12 Bb5.4 | D6.16<');
const vigil = (tr, o = {}) => { const P = prog(SP, { tr }), up = tr; return [...E.bed(P, { wave: 64, weight: 1, organ: 1, kit: 'half', fill: true, crash: 'ff', ...o }), ...E.play(SW, 'vln-1 vln*.7 flute*.8 oboe-1*.7 vla-1*1.1 tpt-1', { tr: up }), ...E.play(EMBER, 'horn*1.1 tbn-1 vc-1', { tr, dyn: 'f' }), ...H.grand(SW, P, 0, { tr, oct: -1 }), ...bells(8)]; };
SONGS['boss-stranger-vigil'] = E.song({
  title: 'BOSS · THE STRANGER · THE VIGIL', name: 'The Vigil', info: 'E-flat major, C minor, then F major · 4/4 · 76 bpm · choir, organ, violins, piano, horns, the Abbey\'s bells · First Light as a hymn',
  bpm: 76, cut: false, gain: 0.78, mix: { gmtubes: 0.22 },
  sections: [
    { name: 'THE WINDOWS GO DARK', bars: 2, build: () => { const P = prog('Eb Bb7sus'); return [...H.low(P, 'organped', 0, { lo: 28, dyn: 'mf', attack: 1 }), ...H.pad(P, 'organ', 0, { mid: 60, dyn: 'p', attack: 1.2, release: 1 }), ...H.sing('mp Bb4.16 | F4.16<', P, 0, { parts: 2, vow: 'o' }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mp', attack: 0.8 }), hit('gmtubes', 0, 0, 0, 'mf'), hit('gmtubes', 0, 1, 0, 'mp'), hit('timproll', 0, 1, 0, 'mf')]; } },
    { name: 'FIRST LIGHT, KEPT', bars: 8, build: () => { const P = prog(L.TP); return [...bells(8), ...H.sing('f ' + L.T, P, 0, { oct: -1 + 1, parts: 2, vow: 'oa' }), ...H.roll(P, 'piano', 0, { lo: 31, dyn: 'mf', hold: 4, release: 0.9 }), ...H.pad(P, 'organ', 0, { mid: 60, dyn: 'mp', attack: 0.3, release: 0.8 }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'mf', attack: 0.2 }), ...H.bow(P, 0, { attack: 0.4 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mf', attack: 0.2 }), ...E.play(L.T, 'svln*.6 vc-2*.8', { dyn: 'f' }), ...drums('7...............', 'odaiko', 0, 8, { v: 0.4 }), hit('timproll', 0, 7, 0, 'f'), hit('cym', 1, 7, 0, 'mf')]; } },
    { name: 'THE VIGIL', bars: 8, build: () => [...vigil(0), ...H.sing('ff C5.16 | D5.16 | D5.16 | Eb5.16 | F5.16 | F5.8 D5.8 | Eb5.16 | F5.16<', prog(SP), 0, { parts: 2, vow: 'ao' })] },
    { name: 'WHAT HE CARRIES', bars: 4, build: () => { const t = MINET.split(' | ').slice(0, 4).join(' | '); return E.calm(prog('Cm Ab Fm G'), t, { who: 'vc', oct: -1, heart: 1, roll: 0 }); } },
    { name: 'WHAT HE CARRIES, ALL OF IT', bars: 8, build: () => { const P = prog(MINE); return [...E.bed(P, { riff: 'R.....r.R..r..r.', run: 'vlaspic:62', weight: 1, kit: 'half', crash: 'f', fill: true }), ...E.play(MINET, E.WHO.strings + ' horn-1 tbn-2*.8'), ...H.grand(MINET, P, 0)]; } },
    { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 5, { hit: '9.9.9.9.9.9.9.9.' }) },
    { name: 'FIRST LIGHT, IN F', bars: 8, build: () => { const P = prog(L.TP, { tr: 2 }); return [...impact('F1', 0, { v: 0.9 }), ...bells(8), ...E.bed(P, { wave: 65, run: 'vlaspic:65:.7', weight: 1, organ: 1, kit: 'half', fill: true, crash: 'ff' }), ...E.play(L.T, E.WHO.all, { tr: 2 }), ...H.grand(L.T, P, 0, { tr: 2 }), ...H.sing('ff ' + L.T, P, 0, { tr: 2, parts: 2, vow: 'ao' })]; } },
  ],
});
})();
