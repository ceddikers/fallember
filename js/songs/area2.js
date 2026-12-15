'use strict';
// AREA 2'S SONGS (docs/plan/done/25-area-2-enemies.md section 12). Written again 2026-12-14 from the same tunes; First Light's four notes are in both.
//   fight-ash    "Ash on the Wind"   D minor, 4/4, 144: the Ash Flats' fights. Hand drums, and one violin that opens on the motif; then all of them have it, then the horns in F; then E minor.
//   elite-smith  "Hammer Song"       G minor, 4/4, 120: the Ember Smith. An anvil on two and four and a song to swing a hammer to, in trombones and basses. One more lot joins each time round, the way the iron heats
//                                    (cold, red, white). At white the anvil is on every beat and the violins have the motif over the song; then B-flat minor.
// (The rival's duel 2, "Encore" and "Heaven's Applause", is in js/songs/boss-rival.js beside duel 1's.)
(() => {
const E = Epic, H = House, { seq, drums, hit, impact } = Mu, { prog } = H;

// ------------------------------------------------------------------ the Ash Flats
{
  const A = 'Dm Bb C Dm F C A Dm', FIDDLE = 'F5.4 E5.4 D5.4 A4.4 | Bb4.6 C5.2 D5.4 F5.4 | E5.6 D5.2 C5.4 G5.4 | F5.8 D5.8 | F5.4 A5.4 C6.4 A5.4 | G5.6 F5.2 E5.4 C5.4 | E5.4 A5.4 G5.4 E5.4 | D5.16';
  const B = 'F Dm C F Bb C A A7', HORNS = 'A5.4 G5.4 F5.4 C5.4 | D5.6 E5.2 F5.4 A5.4 | G5.6 F5.2 E5.4 C5.4 | F5.16 | Bb5.4 A5.4 F5.4 D5.4 | E5.4 G5.4 C6.8 | C#6.6 Bb5.2 A5.4 E5.4 | C#5.8 A5.8<';
  const HANDS = '9.6.75.69.6.75.6', RIDE = 'R..rR.r.R..rR.rr', hands = (n, v = 1) => [...drums(HANDS, 'taiko', 0, n, { v: 0.42 * v }), ...drums('9.......7.......', 'odaiko', 0, n, { v: 0.45 * v })], T = { riff: RIDE, fill: 1 };
  SONGS['fight-ash'] = E.song({
    title: 'FIGHT · THE ASH FLATS', name: 'Ash on the Wind', info: 'D minor, then E minor · 4/4 · 144 bpm · hand drums, one violin, then all the strings, horns, piano, low brass',
    bpm: 144, gain: 0.56,
    sections: [
      { name: 'ASH ON THE WIND', bars: 2, build: () => { const P = prog('Dm A'); return [...hands(2, 1.2), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f', attack: 0.2 }), ...H.riff(P, 0, 'R.......R.......|R...R...RRRRRRRR'), ...H.hammer(P, 0, '9...............|9...............', { v: 0.8 }), hit('timproll', 1, 1, 0, 'f')]; } },
      { name: 'THE FIDDLE', bars: 8, build: () => [...hands(8), ...E.round(A, FIDDLE, { ...T, rv: 0.8, brass: 0, bow: 0, crash: 'ff', who: 'svln*1.5 vla-1*1.2 vc-1' })] },
      { name: 'ALL OF THEM', bars: 8, build: () => [...hands(8), ...E.round(A, FIDDLE, { ...T, kit: 'drive', run: 'vlaspic:62', who: E.WHO.strings + ' horn-1 svln' })] },
      { name: 'THE HORNS', bars: 8, build: () => [...hands(8), ...E.round(B, HORNS, { ...T, kit: 'drive', weight: 1, wave: 62, crash: 'ff', who: 'horn-1*1.2 tpt-1 tbn-2*.9 vln' })] },
      { name: 'A BREATH', bars: 4, bpm: 88, slow: [48, 1.4], build: () => E.calm(prog('Dm Bb Gm A7'), 'F5.4 E5.4 D5.4 A4.4 | D5.4 F5.4 Bb5.8 | Bb5.6 A5.2 G5.8 | E5.8 C#5.8<') },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 4) },
      { name: 'ALL OF THEM, HIGHER', bars: 8, build: () => [...hands(8), ...E.round(A, FIDDLE, { ...T, tr: 2, kit: 'drive', weight: 1, organ: 1, crash: 'ff', run: 'vlaspic:64', who: E.WHO.all })] },
      { name: 'THE HORNS, HIGHER', bars: 8, build: () => [...hands(8), ...E.round(B, HORNS, { ...T, tr: 2, kit: 'drive', weight: 1, organ: 1, crash: 'ff', run: 'vlaspic:64', who: E.WHO.all })] },
    ],
  });
}

// ------------------------------------------------------------------ the Ember Smith
{
  const A = 'Gm Eb Cm D Gm Bb D Gm', WORK = 'G3.4 G3.2 Bb3.2 D4.8 | Bb3.4 G3.4 Eb3.8 | C4.4 Eb4.2 D4.2 C4.4 G3.4 | D4.8 F#3.4 A3.4 | G3.4 G3.2 Bb3.2 D4.8 | F4.4 D4.4 Bb3.8 | C4.4 A3.4 F#3.4 A3.4 | G3.16';
  const HEAT = 'Bb5.4 A5.4 G5.4 D5.4 | Eb5.6 F5.2 G5.4 Bb5.4 | C6.6 Bb5.2 G5.8 | F#5.16 | G5.4 Bb5.4 D6.8 | D6.6 C6.2 Bb5.4 F5.4 | A5.4 C6.4 D6.4 C6.4 | Bb5.16';
  const CREW = 'tbn*1.1 tuba-1 vc*1.2 bassoon*1.2 horn*1.1 cb-1 piano-1 piano*.9';
  // the anvil, with a bowl ringing in it: on two and four, or on every beat
  const anvil = (n, every, v = 1) => [...drums(every ? '9...9...9...9...' : '....9.......9...', 'wood', 0, n, { v: 0.6 * v }), ...drums(every ? '8...8...8...8...' : '....8.......8...', 'rin', 0, n, { v: 0.6 * v }), ...drums(every ? '7...7...7...7...' : '....7.......7...', 'glock', 0, n, { m: 'G6', v: 0.5 * v })];
  const song = (tr, o = {}) => { const P = prog(A, { tr }); return [...anvil(8, o.white), ...E.play(WORK, CREW, { tr }), ...H.hammer(P, 0, o.white ? '9...9...9...9...' : '9.......9.......', { v: o.hv || 0.7, mid: 68 }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.2 }),
    ...(o.kit ? H.kit(o.kit, 0, 8, { fill: 1, crash: o.crash }) : drums('9.......7.......', 'odaiko', 0, 8, { v: 0.5 })), ...(o.run ? H.run(P, 'vlaspic', 0, { mid: 62, dyn: 'f', v: 0.9 }) : []), ...(o.run ? H.riff(P, 0, 'R...r.r.R...r.rr', { v: 0.8 }) : []), ...(o.organ ? H.pad(P, 'organ', 0, { mid: 62, dyn: 'f', release: 0.2 }) : []),
    ...(o.top ? [...E.play(HEAT, o.top, { tr }), ...H.grand(HEAT, P, 0, { tr })] : [])]; };
  SONGS['elite-smith'] = E.song({
    title: 'ELITE · THE EMBER SMITH', name: 'Hammer Song', info: 'G minor, then B-flat minor · 4/4 · 120 bpm · an anvil, trombones and basses, then low strings, giant drums, violins, trumpets',
    bpm: 120, gain: 0.72, mix: { wood: 0.3, rin: 0.3, glock: 0.12 },
    sections: [
      { name: 'THE ANVIL', bars: 2, build: () => { const P = prog('Gm D'); return [...drums('9...9...9.......|................', 'wood', 0, 2, { v: 0.8 }), ...drums('9...9...9.......|................', 'rin', 0, 2, { v: 0.8 }), ...H.hammer(P, 0, '........9.......|9...............', { v: 1 }), ...H.riff(P, 0, '........R.......|R...R...R.R.RRRR'), ...H.low(P, 'tuba', 0, { lo: 30, dyn: 'f' }), hit('timproll', 1, 1, 0, 'f')]; } },
      { name: 'COLD', bars: 8, build: () => song(0) },
      { name: 'RED', bars: 8, build: () => song(0, { run: 1, kit: 'march', crash: 'f' }) },
      { name: 'WHITE', bars: 8, build: () => song(0, { run: 1, kit: 'drive', crash: 'ff', white: 1, top: 'vln vln+1*.6 vla-1*1.1 tpt-1 oboe*.6' }) },
      { name: 'IN THE WATER', bars: 4, bpm: 80, slow: [48, 1.4], build: () => E.calm(prog('Gm Eb Cm D7'), 'Bb5.4 A5.4 G5.4 D5.4 | G5.4 Bb5.4 Eb5.8 | Eb5.6 D5.2 C5.8 | F#5.8 A5.8<', { who: 'vc', oct: -1 }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 10) },
      { name: 'WHITE, HIGHER', bars: 8, build: () => song(3, { run: 1, kit: 'drive', crash: 'ff', white: 1, organ: 1, hv: 0.8, top: E.WHO.all }) },
    ],
  });
}
})();
