'use strict';
// BOSS · THE COLLECTOR (plan 45). Written again 2026-12-14 from the same tune. A polite old man with nine weapons, who wants to see what you can do. So a bar is nine eighths: two, two, two and three. F minor, and the
// second bar of his tune is First Light's four notes.
// Phase 1, "What Have You Got?", 158: HIS TUNE; then EIGHT GOOD WEAPONS, the tune again with every bar given to somebody else, one for each weapon he lets you choose from. SEEN THAT: you play him something, and the low brass
// plays it straight back. SHOW ME: First Light in nine, slow. Then the climb, and G minor.
// Phase 2, "Nine on the Rack", from Nine Rack (js/music.js), F-sharp minor, 172: ONE AT A TIME brings them in one a bar till all nine are going. THE FENCE RAIL: about when he picks up the wooden sword, the band drops out
// and one violin has First Light in A. The next time, the choir has it.
(() => {
const E = Epic, H = House, { seq, drums, hit, impact, rise } = Mu, { prog } = H, L = E.LIGHT[18], B = { barLen: 18 }, b9 = 18;
const pr = (s, tr = 0) => prog(s, { tr, barLen: 18 });
const A = 'Fm Fm/Ab Db C Fm Bbm Eb C7', TUNE = 'F5.4 Ab5.4 C6.4 Bb5.6 | Ab5.4 G5.2 F5.2 C5.4 F5.6 | F5.4 Ab5.4 Db6.4 C6.6 | G5.4 E5.4 C5.10 | F5.4 Ab5.4 C6.4 Db6.6 | Db6.4 C6.2 Bb5.2 F5.4 Bb5.6 | G5.4 Bb5.4 Db6.4 Bb5.6 | C6.4 Bb5.4 G5.4 E5.6';
const STEP = 'R...R...R...R.r.r.', RUN = 'R.rrR.rrR.rrR.r.rr';
const tune = (tr, o) => { const P = pr(A, tr); return [...E.bed(P, { riff: STEP, run: 'vlaspic:61', kit: 'march', ...o }), ...E.play(TUNE, o.who, { tr, bl: 18 }), ...H.grand(TUNE, P, 0, { tr, v: 0.9 })]; };
// who has each bar
const HANDS = ['tpt*1.6 tpt-1*1.2', 'tuba-3*1.6 tbn-2*1.5', 'horn-1*2', 'clar*2 oboe*1.4', 'vc-1*1.9 vc*1.2', 'flute+1*1.5 flute*1.4', 'tbn-1*1.8 tbn-2*1.2', 'vln*1.3 vln+1'];
const hands = (tr, o = {}) => { const P = pr(A, tr), T = TUNE.split(' | '); return [...E.bed(P, { riff: STEP, rv: 0.8, bow: 0, kit: 'light', ...o }), ...HANDS.flatMap((w, i) => E.play(T[i], w, { tr, bl: 18, bar: i })), ...E.play(TUNE, 'piano*.9', { tr, bl: 18, dyn: 'f' }), ...H.hammer(P, 0, '9.................', { v: 0.75 })]; };
const C = 'Fm Fm Gb Gb Bbm Bbm Db C7', SAY = ['F5.4 Ab5.4 C6.4 Ab5.2 F5.4', 'Gb5.4 Bb5.4 Db6.4 Bb5.2 Gb5.4', 'F5.4 Bb5.4 Db6.4 Bb5.2 F5.4'], R = 'r.18', ALL = 'Ab5.4 F5.4 Db6.4 Ab5.6 | G5.4 E5.4 G5.4 C6.6';
const CALL = [SAY[0], R, SAY[1], R, SAY[2], R, ALL].join(' | '), BACK = [R, SAY[0], R, SAY[1], R, SAY[2], ALL].join(' | ');
const seen = (tr, o = {}) => { const P = pr(C, tr); return [...E.bed(P, { riff: o.riff || STEP, run: 'vlaspic:62', bow: 0, kit: 'drive', fill: true, ...o }), ...E.play(CALL, 'vln*1.1 vln+1*.8 vla-1*1.1 flute+1*.7 piano piano+1*.6', { tr, bl: 18 }), ...E.play(BACK, 'horn-1*1.3 tbn-2*1.3 tbn-1*.9 tuba-3 vc-2 piano-2 piano-1*.8', { tr, bl: 18 }), ...H.hammer(P, 0, '9...........9.....', { v: 0.7 })]; };
SONGS['boss-collector'] = E.song({
  title: 'BOSS · THE COLLECTOR', name: 'What Have You Got?', info: 'F minor, then G minor · 9/8 · 158 bpm · violins, piano, all the brass, and a tune that goes round eight players · phase 2: Nine on the Rack',
  bpm: 158, barLen: 18, p2: 'boss-collector-2', gain: 0.84,
  sections: [
    // he counts what he's brought
    { name: 'NINE OF THEM', bars: 4, build: () => { const P = pr('Fm Fm Gb C'); return H.hush([...H.hammer(P, 0, '9...9...9...9.9.9.|9.....9.....9.....|9...9...9...9.9.9.|9.9.9.9.9.9.......', { v: 0.8 }), ...H.riff(P, 0, '..................|R...R...R...R.r.r.|R...R...R...R.r.r.|RRRRRRRRRRRR......'), ...E.play('r.18 | Ab5.4 G5.2 F5.2 C5.10 | r.18 | r.18', 'horn-1*1.2 tbn-2 vc-2', { bl: 18 }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f' }), hit('timproll', 1, 3, 0, 'f', B)], 66); } },
    { name: 'HIS TUNE', bars: 8, build: () => tune(0, { who: E.WHO.strings + ' horn-1*.9', crash: 'ff', fill: true }) },
    { name: 'EIGHT GOOD WEAPONS', bars: 8, build: () => hands(0) },
    { name: 'SEEN THAT', bars: 8, build: () => seen(0) },
    { name: 'SHOW ME', bars: 8, bpm: 112, slow: [126, 1.4], build: () => E.calm(pr(L.TP, -7), L.T.replace('B5.18<', 'B5.10 G5.8'), { tr: -7, who: 'svln', under: ['Eb5.18 | F5.18 | Eb5.18 | Bb4.18 | C5.18 | Eb5.18 | C5.18 | D5.18<', 'vc', 0] }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 7, { bl: 18 }) },
    { name: 'HIS TUNE, IN G MINOR', bars: 8, build: () => tune(2, { who: E.WHO.all, weight: 1, organ: 1, crash: 'ff', run: ['vlaspic:63', 'vlnspic:73:.5'] }) },
    { name: 'SEEN THAT, HIGHER', bars: 8, build: () => seen(2, { organ: 1, weight: 1, crash: 'ff' }) },
  ],
});

// ---------------------------------------------------------------- every one of them comes off the rack
const all9 = (tr, o) => { const P = pr(A, tr); return [...E.bed(P, { riff: RUN, run: 'vlaspic:63', weight: 1, kit: 'drive', fill: true, ...o }), ...E.play(TUNE, o.who, { tr, bl: 18 }), ...H.grand(TUNE, P, 0, { tr })]; };
// nine players, and each one starts a bar after the last and doesn't stop
const ring = tr => { const P = pr('Fm Fm/Ab Db C Fm Bbm Eb C C7', tr), K = o => ({ dyn: 'f', ...o }), ON = [
  H.low(P, 'organped', 0, K({ lo: 28 })).concat(H.low(P, 'cb', 0, K({ lo: 28 }))), H.drive(P, 'vcspic', 0, 'R.rrR.rrR.rrR.r.rr', K({})), H.run(P, 'vlaspic', 0, K({ mid: 61, pat: [0, 1, 2, 3, 4, 3, 2, 1, 2, 3, 4, 3, 2, 1, 2, 3, 2, 1], acc: 4 })), H.roll(P, 'piano', 0, K({ lo: 31, pat: [0, 1, 2, 3, 4, 3, 2, 3, 2], hold: 3 })),
  H.drive(P, 'tubastac', 0, STEP, K({})).concat(H.drive(P, 'tbnstac', 0, STEP, K({ v: 0.9 }))), H.run(P, 'vlnspic', 0, K({ mid: 73, pat: [0, 1, 2, 3, 4, 3, 2, 1, 2, 3, 4, 3, 2, 1, 2, 3, 2, 1], acc: 4 })), H.pad(P, 'horn', 0, K({ mid: 60, swell: 1, v: 1.2 })), H.pad(P, 'organ', 0, K({ mid: 62, release: 0.25 })), H.pad(P, 'tpt', 0, K({ mid: 68, swell: 1, v: 1.2 }))];
  return [...ON.flatMap((l, i) => l.filter(e => e.t >= i * b9 - 1e-6)), ...H.hammer(P, 0, '9.................', { v: 0.8 }), ...H.kit('march', 0, 4, B), ...H.kit('drive', 0, 5, { ...B, fill: true }).map(e => ({ ...e, t: e.t + 72 })), hit('timproll', 1, 8, 0, 'ff', B)]; };
SONGS['boss-collector-2'] = E.song({
  title: 'BOSS · THE COLLECTOR · PHASE 2', name: 'Nine on the Rack', info: 'F-sharp minor, A major, then G minor · 9/8 · 172 bpm · nine players coming in one bar apart, all the brass, violins, one violin alone, organ, choir in three places',
  bpm: 172, barLen: 18, cut: false, gain: 0.7, rise: { bars: 2, build: () => rise('F#2', 2, B) },
  sections: [
    { name: 'IMPACT', bars: 1, build: () => { const P = pr('Fm', 1); return [...impact('F#1', 0, { ...B, v: 1.1 }), ...H.sing('ff C5.18', P, 0, { tr: 1, parts: 3, vow: 'a' }), ...H.riff(P, 0, 'R.......R.R.R.R.R.'), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'ff' })]; } },
    { name: 'ONE AT A TIME', bars: 9, build: () => ring(1) },
    { name: 'ALL NINE', bars: 8, build: () => all9(1, { who: E.WHO.brass + ' vla-1*1.2 vln', crash: 'ff' }) },
    { name: 'SEEN THAT TOO', bars: 8, build: () => seen(1, { riff: RUN, weight: 1, crash: 'ff' }) },
    // the one nobody lost to him
    { name: 'THE FENCE RAIL', bars: 8, bpm: 116, slow: [126, 1.4], build: () => E.calm(pr(L.TP, -6), L.T.replace('B5.18<', 'B5.10 G5.8'), { tr: -6, who: 'svln', oct: 0, heart: 1 }) },
    { name: 'SHOW ME AGAIN', bars: 8, build: () => { const P = pr(L.TP.replace('G7', 'Bb'), -6), T = L.T.replace('B5.18<', 'Bb5.18<'); return [...impact('A1', 0, { ...B, v: 0.8 }), ...E.bed(P, { riff: STEP, brass: 0, wave: 65, weight: 1, organ: 1, kit: 'drive', fill: true, crash: 'ff' }), ...E.play(T, 'vln vln+1*.8 flute+1*.7 oboe*.7 vla*1.2 horn tpt*.9 vc-1 tbn-1*.8', { tr: -6, bl: 18 }), ...H.grand(T, P, 0, { tr: -6 }), ...H.sing('ff ' + T, P, 0, { tr: -6, parts: 2, vow: 'ao' })]; } },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('half', 7, { bl: 18 }) },
    { name: 'ALL NINE, HIGHER', bars: 8, build: () => [...all9(2, { who: E.WHO.all, organ: 1, crash: 'ff' }), ...H.sing('ff F4.18 | Ab4.8 F4.10 | Ab4.18 | G4.18 | Ab4.18 | Bb4.18 | Bb4.18 | C5.8 E4.10', pr(A, 2), 0, { tr: 2, parts: 2, vow: 'ao' })] },
  ],
});
})();
