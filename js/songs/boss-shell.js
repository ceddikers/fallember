'use strict';
// BOSS · THE SHELL BEAST. Written again 2026-12-14 from the same tunes. Heavy and slow, F minor, 112. The tune is the beast's and it's in the bass: up a half step and back, then down to the
// fifth, like plates grinding. Every low instrument is on it, the string section shuts on it in threes, and the second time the violins have a long line high over it.
// THE EMBER TRIES: a horn by itself has First Light's notes and gets nowhere (the hero hits low until the mage breaks the shell). Then a piano and an oboe, the climb, and it's back in A-flat minor.
// Phase 2, "The Shell Breaks", when the shell does (not at half health): F-sharp minor, 144. The hero's tune runs free on the violins and the brass. TOGETHER is the mage's, with his horns under it. First
// Light is in A major, with the choir, and the end is a whole step up.
(() => {
const E = Epic, H = House, { seq, drums, hit, impact, rise } = Mu, { prog } = H, L = E.LIGHT[16];
const A = 'Fm Bbm/Db,C Db C Fm Db/Ab Gb C7', CRAWL = 'F2.6 Gb2.2 F2.4 C2.4 | Db2.6 Eb2.2 C2.8 | Db2.6 Eb2.2 F2.8 | E2.12 C2.4 | F2.6 Gb2.2 F2.4 C2.4 | Ab2.4 Gb2.4 F2.4 Eb2.4 | Gb2.6 F2.2 Eb2.4 Db2.4 | C2.8 E2.4 G2.4';
const OVER = 'F5.12 G5.4 | F5.8 E5.8 | F5.12 Ab5.4 | G5.12 E5.4 | F5.12 G5.4 | Ab5.8 Db6.8 | Bb5.8 Db6.8 | C6.12 Bb5.4';
const PLATES = '9..9..9.9..9..9.';
const crawl = (tr, o = {}) => { const P = prog(A, { tr }), T = { tr }; return [
  ...E.play(CRAWL, 'tuba tbn+1 vc+1*1.2 cb+1 horn+2*.8 bassoon+1 piano+1 piano piano+2*.7', T), ...E.play(CRAWL, 'vcspic+1 cbspic+1 tubastac tbnstac+1', { ...T, v: 0.9 }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.2 }),
  ...H.hammer(P, 0, PLATES, { v: o.hv || 0.75, mid: 72 }), ...H.tuned(P, 0, 'R.....r.R.....rr'), ...H.kit(o.kit || 'march', 0, 8, { fill: o.fill, crash: o.crash || 'ff' }), ...(o.organ ? H.pad(P, 'organ', 0, { mid: 60, dyn: 'f', release: 0.2 }) : []),
  ...(o.over ? [...E.play(OVER, o.over, T), ...H.grand(OVER, P, 0, { tr, v: 0.8 })] : []),
]; };
const TRYC = 'Db Eb Fm Fm/Eb Db Eb Gb C7', TRY = 'F4.8 Ab4.8 | G4.8 Bb4.8 | Ab4.6 G4.2 F4.4 C4.4 | F4.16 | F4.8 Ab4.8 | Bb4.8 G4.8 | Bb4.6 Ab4.2 Gb4.4 Db4.4 | E4.16<';
SONGS['boss-shell'] = E.song({
  title: 'BOSS · THE SHELL BEAST', name: 'Plates Close', info: 'F minor, then A-flat minor · 4/4 · 112 bpm · every low instrument on the tune, strings in threes, violins high over it, one horn, piano, giant drums · phase 2: The Shell Breaks',
  bpm: 112, p2: 'boss-shell-2', gain: 0.84,
  sections: [
    { name: 'THE PLATES SLIDE SHUT', bars: 4, build: () => { const P = prog('Fm Fm Gb C'); return H.hush([...H.low(P, 'organped', 0, { lo: 26, dyn: 'f', swell: 1 }), ...E.play('F2.16 | F2.16 | F2.6 Gb2.10 | C2.16<', 'tuba tbn+1 cb+1 vc+1'), ...H.hammer(P, 0, '9...............|9.......9.......|9...9...9...9...|9..9..9.9.9.9.9.', { v: 0.9, mid: 70 }), ...H.riff(P, 0, 'R...............|R.......R.......|R...R...R...R...|R..R..R.RRRRRRRR'), ...drums('9...............|9.......9.......|9...9...9...9...|9.9.9.9.99999999', 'odaiko', 0, 4, { v: 0.6 }), hit('crash', 1, 0, 0, 'f'), hit('gong', 1, 0, 0, 'f'), hit('timproll', 1, 3, 0, 'f')], 60); } },
    { name: 'PLATES CLOSE', bars: 8, build: () => crawl(0) },
    { name: 'PLATES CLOSE, WITH VIOLINS', bars: 8, build: () => crawl(0, { over: 'vln vln-1*.8 vla-1*1.1', fill: true }) },
    { name: 'THE EMBER TRIES', bars: 8, build: () => { const P = prog(TRYC); return [...E.play(TRY, 'horn*1.5', { dyn: 'f' }), ...H.wave(P, 0, { mid: 60, dyn: 'mf' }), ...H.roll(P, 'piano', 0, { lo: 31, dyn: 'mf', hold: 4, release: 0.8 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mf' }), ...H.pad(P, 'vc', 0, { mid: 50, n: 2, dyn: 'mp' }), ...E.play('C6.16 | Bb5.16 | Ab5.16 | C6.16 | Db6.16 | Eb6.16 | Db6.16 | C6.16<', 'vln*.5', { dyn: 'mf', x: { attack: 0.5 } }), ...H.kit('pulse', 0, 8, { crash: 'p' }), hit('timproll', 0, 7, 0, 'f')]; } },
    { name: 'SHE WAITS', bars: 4, bpm: 88, slow: [48, 1.4], build: () => E.calm(prog('Fm Db Gb C7'), 'C5.6 Db5.2 C5.8 | F5.4 Eb5.2 Db5.2 Ab4.8 | Bb4.4 Db5.4 F5.8 | E5.16<', { who: 'oboe' }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 8) },
    { name: 'PLATES CLOSE, HIGHER', bars: 8, build: () => crawl(3, { over: 'vln vln-1*.8 vla-1*1.1 flute*.8 oboe*.7 tpt-1', organ: 1, kit: 'drive', fill: true, hv: 0.85 }) },
  ],
});

// ---------------------------------------------------------------- phase 2
const F = 'Fm Db Bbm C Fm Db Eb C7', RUN = 'R..rR.R.r.R.R.rr';
const FREE = 'Ab5.6 G5.2 F5.4 C5.4 | Db5.2 Eb5.2 F5.2 Ab5.2 Db6.8 | Bb5.6 Ab5.2 F5.4 Db5.4 | E5.8 G5.8 | Ab5.6 G5.2 F5.4 C5.4 | F5.2 Ab5.2 Db6.2 F6.2 Ab5.8 | G5.4 F5.4 Eb5.4 Bb5.4 | C6.12 E5.4';
const T = 'Db Eb Cm Fm Bbm C Fm Fm/Eb', HERS = 'F5.4 Ab5.4 Db6.8 | Eb6.4 Db6.2 C6.2 Bb5.8 | C6.6 Bb5.2 G5.8 | Ab5.16 | Bb5.4 Db6.4 F6.8 | E6.4 C6.4 G5.8 | Ab5.6 G5.2 F5.4 C5.4 | F5.16', HIS = 'Ab4.16 | G4.16 | Eb4.8 G4.8 | F4.8 Ab4.8 | Db5.16 | C5.8 E4.8 | F4.8 Ab4.8 | C5.8 Ab4.8';
const free = (tr, o) => { const P = prog(F, { tr }); return [...E.bed(P, { riff: RUN, run: 'vlaspic:63', kit: 'drive', weight: 1, ...o }), ...E.play(FREE, o.who, { tr }), ...H.grand(FREE, P, 0, { tr, v: 0.95 })]; };
const together = (tr, o) => { const P = prog(T, { tr }); return [...E.bed(P, { riff: RUN, wave: 64, kit: 'drive', weight: 1, fill: true, ...o }), ...E.play(HERS, 'vln vln-1*.8 flute*.9 oboe-1*.8 vla-1*1.1' + (o && o.organ ? ' vln+1*.6 tpt-1*.9' : ''), { tr }), ...E.play(HIS, 'horn*1.1 tbn-1*.9 vc-1', { tr, dyn: 'f' })]; };
SONGS['boss-shell-2'] = E.song({
  title: 'BOSS · THE SHELL BEAST · PHASE 2', name: 'The Shell Breaks', info: 'F-sharp minor, A major, then A-flat minor · 4/4 · 144 bpm · violins and piano, all the brass, flute, organ, choir in three places',
  bpm: 144, cut: false, gain: 0.72, rise: { bars: 2, build: () => rise('F#2', 2) },
  sections: [
    { name: 'SHATTER', bars: 2, build: () => { const P = prog('Fm Gb,C', { tr: 1 }); return H.hush([...impact('F#1', 0, { v: 1.1 }), ...H.sing('ff A5.16 | G5.8 G#5.8', P, 0, { parts: 3, vow: 'a' }), ...seq('f F#7.1 C#7.1 A6.1 F#6.1 C#6.1 A5.1 F#5.1 C#5.1 A4.1 F#4.1 C#4.1 A3.1 F#3.1 C#3.1 A2.1 F#2.1', 'piano', 0, { release: 1 }), hit('chime', 0, 0, 2, 'f'), ...H.riff(P, 0, 'R...............|R..R..R.RRRRRRRR'), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'ff' }), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'ff', release: 0.2 }), hit('timproll', 1, 1, 0, 'ff')], 30); } },
    { name: 'THE EMBER RUNS FREE', bars: 8, build: () => free(1, { who: E.WHO.strings + ' horn-1', crash: 'ff' }) },
    { name: 'THE EMBER, WITH BRASS', bars: 8, build: () => free(1, { who: E.WHO.brass + ' vla-1*1.2 vln', fill: true, run: ['vlaspic:63', 'vlnspic:73:.6'] }) },
    { name: 'TOGETHER', bars: 8, build: () => together(1) },
    { name: 'FIRST LIGHT', bars: 8, build: () => { const P = prog(L.TP, { tr: -6 }); return [...impact('A1', 0, { v: 0.8 }), ...E.bed(P, { riff: 'R..r..R.R..r..r.', brass: 0, wave: 65, weight: 1, organ: 1, kit: 'drive', fill: true, crash: 'ff' }), ...E.play(L.T, 'vln vln+1*.8 flute+1*.7 oboe*.7 vla*1.2 horn tpt*.9 vc-1 tbn-1*.8', { tr: -6 }), ...H.grand(L.T, P, 0, { tr: -6 }), ...H.sing('ff ' + L.T, P, 0, { tr: -6, parts: 2, vow: 'ao' })]; } },
    { name: 'A BREATH', bars: 4, bpm: 88, slow: [48, 1.4], build: () => E.calm(prog('Fm Db Bbm C7', { tr: 1 }), 'Ab5.6 G5.2 F5.8 | F5.4 Ab5.4 Db6.8 | Bb5.6 Ab5.2 F5.8 | E5.16<', { tr: 1, under: ['r.16 | Ab4.16 | Db4.8 F4.8 | G4.16<', 'horn', 0] }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('half', 8) },
    { name: 'THE EMBER, HIGHER', bars: 8, build: () => free(3, { who: E.WHO.all, organ: 1, crash: 'ff' }) },
    { name: 'TOGETHER, HIGHER', bars: 8, build: () => [...together(3, { organ: 1, crash: 'ff', run: 'vlaspic:65' }), ...H.sing('ff Ab4.16 | Bb4.16 | G4.16 | Ab4.16 | Bb4.8 Db5.8 | E5.16 | F5.16 | F5.16<', prog(T, { tr: 3 }), 0, { tr: 3, parts: 2, vow: 'ao' }), hit('crash', 1, 4, 0, 'ff')] },
  ],
});
})();
