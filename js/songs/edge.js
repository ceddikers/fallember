'use strict';
// THE TORN EDGE'S SONGS (plan 54, section 8): the fights of area 3 act 2 and its three elites. Written 2026-12-20. The titles are stand-ins; the user names things.
//   fight-edge      "Hold On to Something"  B minor, 5/4, 168: three steps and two, so the floor is never quite where you left it, and quick strings that keep sliding up. UP YOU GO is D major,
//                                           with First Light's four notes at the top of it, and the last time round First Light is played whole, in five.
//   elite-skiffman  "High Water"            G minor, 6/8, 126: the Skiff Man. A boat song for clarinet and cello over a rocking piano, then the horns take it. THE RIVER'S UP THERE has the four
//                                           notes in B-flat.
//   elite-surveyor  "Not on the Plan"       F minor, 4/4, 138: the Surveyor. Every note dead on the beat, with a wood block ticking. WRITE THAT DOWN is the four notes in A-flat, held a bit too long,
//                                           which she'd hate.
//   elite-diver     "Forty Fathoms"         D minor, 4/4, 100: the Diver. Two notes, like something breathing down a hose, and the lowest brass there is. DAYLIGHT is the four notes in F.
(() => {
const E = Epic, H = House, { drums, hit, impact } = Mu, { prog } = H;

// ------------------------------------------------------------------ the act's fights (5/4: twenty sixteenths a bar, twelve and eight)
{
  const bl = 20, A = 'Bm Bm G A Bm Em F#m F#', LEAN = 'B4.4 C#5.2 D5.6 F#5.8 | E5.4 D5.2 C#5.6 B4.8 | D5.4 E5.2 G5.6 B5.8 | A5.6 G5.2 E5.4 C#5.8 | F#5.4 G5.2 F#5.6 D5.8 | G5.4 F#5.2 E5.6 B5.8 | A5.6 G5.2 F#5.4 C#5.8 | A#4.4 C#5.4 F#5.4 A#5.8<';
  const B = 'D A/C# Bm G D/F# G Em F#', UP = 'F#5.4 E5.4 D5.4 A4.8 | C#5.4 E5.4 A5.4 E5.8 | D5.4 F#5.4 B5.4 F#5.8 | G5.6 A5.2 B5.4 D6.8 | A5.4 F#5.4 D5.4 A5.8 | B5.6 A5.2 G5.4 D5.8 | E5.4 G5.4 B5.4 E6.8 | C#6.6 B5.2 A#5.4 F#5.8<';
  const STEP = 'R...r.R...r.R...r.r.', L = E.LIGHT[20], T = { bl, riff: STEP, brass: 0.8, rv: 0.85, fill: 1 };
  // the pull: a run that starts low in the bar and ends at the top of it
  const lift = (n, v = 1, tr = 0) => { const P = prog(A, { tr, barLen: bl }); return H.run(P, 'vlnspic', 0, { mid: 64, dyn: 'f', v: 0.6 * v, pat: [0, 1, 0, 1, 2, 1, 2, 3, 2, 3, 4, 3, 4, 5, 4, 5, 6, 5, 6, 7] }).filter(e => e.t < n * bl); };
  SONGS['fight-edge'] = E.song({
    title: 'FIGHT · THE TORN EDGE', name: 'Hold On to Something', info: 'B minor, then C-sharp minor · 5/4 · 168 bpm · a bar of three and two, strings that keep sliding upward, horns · First Light in five the last time round',
    bpm: 168, barLen: bl, gain: 0.62,
    sections: [
      { name: 'THE FLOOR MOVES', bars: 2, build: () => { const P = prog('Bm F#', { barLen: bl }); return [...H.riff(P, 0, STEP, { v: 0.9 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.run(P, 'vlaspic', 0, { mid: 60, dyn: 'f', v: 0.8, pat: [0, 1, 0, 1, 2, 1, 2, 3, 2, 3, 4, 3, 4, 5, 4, 5, 6, 5, 6, 7] }), hit('timproll', 0, 1, 0, 'f', { barLen: bl })]; } },
      { name: 'HOLD ON', bars: 8, build: () => [...E.round(A, LEAN, { ...T, bow: 0, brass: 0, kit: 'light', crash: 'f', who: 'vla-1*1.3 vc-1*1.1 clar-1*.8 svln*1.1' }), ...lift(8, 0.8)] },
      { name: 'HOLD ON, ALL OF THEM', bars: 8, build: () => [...E.round(A, LEAN, { ...T, weight: 1, kit: 'drive', who: 'vln vln+1*.6 vla-1 horn-1*1.1 oboe*.6' }), ...lift(8)] },
      { name: 'UP YOU GO', bars: 8, build: () => E.round(B, UP, { ...T, weight: 1, kit: 'drive', crash: 'ff', run: 'vlaspic:63:.7', wave: 64, who: 'vln horn-1*1.2 tpt-1*.9 vc-1 flute*.6' }) },
      { name: 'HANGING THERE', bars: 4, bpm: 104, slow: [60, 1.4], build: () => E.calm(prog('G A Bm F#', { barLen: bl }), 'B5.8 A5.4 G5.8 | E5.8 C#5.4 A5.8 | F#5.8 E5.4 D5.8 | C#5.12 A#4.8<', { who: 'flute' }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 2, { bl }) },
      { name: 'HOLD ON, HIGHER', bars: 8, build: () => [...E.round(A, LEAN, { ...T, tr: 2, weight: 1, organ: 1, kit: 'drive', crash: 'ff', run: 'vlaspic:64:.6', who: E.WHO.all }), ...lift(8, 0.9, 2)] },
      { name: 'FIRST LIGHT, IN FIVE', bars: 8, build: () => { const P = prog(L.TP, { tr: 1, barLen: bl }); return [...E.bed(P, { ...T, rv: 0.95, weight: 1, kit: 'drive', crash: 'ff', run: ['vlaspic:64:.7', 'vlnspic:76:.4'] }), ...E.play(L.T, 'horn-1*1.3 vc-1*1.1 tpt-1*.8 vln vln+1*.5 flute+1*.5', { tr: 1, bl })]; } },
    ],
  });
}

// ------------------------------------------------------------------ the Skiff Man (6/8: twelve sixteenths a bar)
{
  const bl = 12, A = 'Gm Gm/F Eb D Gm Cm D Gm', BOAT = 'D5.4 C5.2 Bb4.6 | A4.4 Bb4.2 D5.6 | G5.4 F5.2 Eb5.4 G4.2 | F#4.6 A4.6 | Bb4.4 D5.2 G5.6 | Eb5.4 D5.2 C5.4 Eb5.2 | D5.4 C5.2 A4.4 F#4.2 | G4.12<';
  const B = 'Bb F/A Gm Eb Cm F D/F# D7', RIV = 'D6.4 C6.2 Bb5.2 F5.4 | C6.4 A5.2 F5.6 | Bb5.4 D6.2 G5.6 | G5.4 Bb5.2 Eb6.6 | Eb6.4 D6.2 C6.2 G5.4 | A5.4 C6.2 F6.6 | D6.4 C6.2 A5.6 | F#5.6 A5.6<';
  const T = { bl, riff: 'R.....r..r..', fill: 1 }, oar = n => drums('8.....4.....', 'odaiko', 0, n, { barLen: bl, v: 0.5 });
  SONGS['elite-skiffman'] = E.song({
    title: 'ELITE · THE SKIFF MAN', name: 'High Water', info: 'G minor, then B-flat minor · 6/8 · 126 bpm · a boat song for clarinet and cello over a rocking piano, then horns and full strings',
    bpm: 126, barLen: bl, gain: 0.7,
    sections: [
      { name: 'CASTING OFF', bars: 2, build: () => { const P = prog('Gm D', { barLen: bl }); return [...H.roll(P, 'piano', 0, { lo: 31, dyn: 'f', pat: [0, 1, 2, 3, 2, 1], hold: 3, release: 0.6 }), ...oar(2), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), hit('cym', 0, 1, 6, 'mf', { barLen: bl })]; } },
      { name: 'HIGH WATER', bars: 8, build: () => [...E.round(A, BOAT, { ...T, rv: 0.6, brass: 0, timp: 0, bow: 0, keys: 0, wave: 60, kit: 'light', crash: 'f', who: 'clar*1.4 vc-1*1.4 vla*.8' }), ...oar(8)] },
      { name: 'HIGH WATER, RISING', bars: 8, build: () => E.round(A, BOAT, { ...T, weight: 1, kit: 'march', crash: 'f', run: 'vlaspic:62', who: 'vln vln+1*.65 horn-1*1.1 vc-1 clar*.7' }) },
      { name: "THE RIVER'S UP THERE", bars: 8, build: () => E.round(B, RIV, { ...T, riff: 'R..r..R.R...', weight: 1, kit: 'drive', crash: 'ff', run: 'vlaspic:63', wave: 65, who: 'vln horn-1*1.2 tpt-1 tbn-2*.8 flute*.6' }) },
      { name: 'FLAT CALM', bars: 4, bpm: 80, slow: [36, 1.4], build: () => E.calm(prog('Eb Bb/D Cm D', { barLen: bl }), 'G5.4 F5.2 Eb5.2 Bb4.4 | F5.4 D5.2 Bb4.6 | Eb5.4 D5.2 C5.6 | D5.6 F#4.6<', { who: 'vc' }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 10, { bl }) },
      { name: 'HIGH WATER, HIGHER', bars: 8, build: () => E.round(A, BOAT, { ...T, tr: 3, riff: 'R..r..R..r..', weight: 1, organ: 1, kit: 'drive', crash: 'ff', run: ['vlaspic:64', 'vlnspic:74:.5'], who: E.WHO.all }) },
      { name: "THE RIVER'S UP THERE, HIGHER", bars: 8, build: () => E.round(B, RIV, { ...T, tr: 3, riff: 'R..r..R.R...', weight: 1, organ: 1, kit: 'drive', crash: 'ff', run: 'vlaspic:64', who: E.WHO.all }) },
    ],
  });
}

// ------------------------------------------------------------------ the Surveyor
{
  const A = 'Fm Fm Bbm C Fm Db C Fm', PLAN = 'F5.2 C5.2 F5.2 G5.2 Ab5.4 C5.4 | Ab5.2 G5.2 F5.2 E5.2 F5.4 C5.4 | Bb5.2 F5.2 Bb5.2 C6.2 Db6.4 F5.4 | C6.2 Bb5.2 G5.2 E5.2 C5.4 G5.4 | F5.2 C5.2 F5.2 G5.2 Ab5.4 C6.4 | Db6.2 C6.2 Ab5.2 F5.2 Db5.4 Ab5.4 | G5.2 E5.2 C5.2 E5.2 G5.4 Bb5.4 | Ab5.4 C5.4 F5.4 r.4';
  const B = 'Ab Eb/G Fm Db Bbm Eb C/E C7', DOWN = 'C6.4 Bb5.4 Ab5.4 Eb5.4 | Bb5.4 G5.4 Eb5.8 | Ab5.4 G5.4 F5.4 C6.4 | Db6.12 Ab5.4 | Db6.4 C6.4 Bb5.4 F5.4 | G5.4 Bb5.4 Eb6.8 | E5.4 G5.4 C6.4 Bb5.4 | G5.8 E5.8<';
  const tick = (n, v = 1) => drums('9...5...7...5...', 'wood', 0, n, { v: 0.5 * v });
  const page = (tr, o = {}) => { const P = prog(A, { tr }); return [...tick(8), ...H.low(P, 'vcpizz', 0, { lo: 36, dyn: 'f' }), ...H.block(P, 'vlaspic', 0, '..5...5...5...5.', { mid: 62, dyn: 'f', v: 0.9 }), ...H.riff(P, 0, 'R...r...R...r...', { piano: 1, brass: o.brass || 0, timp: o.timp || 0, v: 0.75 }), ...E.play(PLAN, o.who, { tr }), ...(o.kit ? H.kit(o.kit, 0, 8, { fill: 1, crash: 'f' }) : [])]; };
  SONGS['elite-surveyor'] = E.song({
    title: 'ELITE · THE SURVEYOR', name: 'Not on the Plan', info: 'F minor, then A-flat minor · 4/4 · 138 bpm · a wood block ticking, piano and plucked strings with every note on the beat, then the whole orchestra in step',
    bpm: 138, gain: 0.72, mix: { wood: 0.3, vcpizz: 0.8 },
    sections: [
      { name: 'ONE, TWO, THREE, FOUR', bars: 2, build: () => { const P = prog('Fm C'); return [...tick(2, 1.3), ...H.low(P, 'vcpizz', 0, { lo: 36, dyn: 'f' }), ...E.play('F5.2 C5.2 F5.2 G5.2 Ab5.4 C5.4 | G5.2 E5.2 C5.2 E5.2 G5.4 C5.4', 'piano*1.1')]; } },
      { name: 'NOT ON THE PLAN', bars: 8, build: () => page(0, { who: 'piano*1.1 oboe*1.1 clar-1*1.1' }) },
      { name: 'NOT ON THE PLAN, UNDERLINED', bars: 8, build: () => page(0, { who: 'vln vln-1*.8 piano*.8 horn-1 flute*.7', kit: 'march', brass: 0.7, timp: 1 }) },
      { name: 'WRITE THAT DOWN', bars: 8, build: () => E.round(B, DOWN, { riff: 'R...R...R...R.rr', run: 'vlaspic:63', weight: 1, kit: 'drive', fill: 1, crash: 'ff', who: 'vln vln+1*.6 horn-1*1.1 tpt-1 vc-1' }) },
      { name: 'SHE CHECKS HER NOTES', bars: 4, bpm: 88, slow: [48, 1.4], build: () => E.calm(prog('Db Ab/C Bbm C'), 'F5.4 Ab5.4 Db6.8 | C6.6 Bb5.2 Ab5.8 | Bb5.6 Ab5.2 F5.8 | G5.8 E5.8<', { who: 'oboe' }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 8) },
      { name: 'NOT ON THE PLAN, RED INK', bars: 8, build: () => [...page(3, { who: 'vln vln-1*.8 vla-1*1.1 tpt-1*.9 horn-1 piano*.6', kit: 'drive', brass: 1, timp: 1 }), ...H.run(prog(A, { tr: 3 }), 'vlaspic', 0, { mid: 64, dyn: 'f', v: 0.6 })] },
      { name: 'WRITE THAT DOWN, RED INK', bars: 8, build: () => E.round(B, DOWN, { tr: 3, riff: 'R...R...R...R.rr', run: ['vlaspic:64', 'vlnspic:74:.5'], weight: 1, organ: 1, kit: 'drive', fill: 1, crash: 'ff', who: E.WHO.all }) },
    ],
  });
}

// ------------------------------------------------------------------ the Diver
{
  const A = 'Dm Dm Bb A Dm Gm A Dm', BREATH = 'D3.12 Eb3.4 | D3.8 A2.8 | Bb2.8 D3.4 F3.4 | E3.12 C#3.4 | D3.12 F3.4 | G3.8 Bb3.8 | A3.8 G3.4 E3.4 | D3.16<', OVER = 'A5.8 F5.8 | D6.12 C6.4 | Bb5.8 F5.8 | E5.8 A5.8 | D6.8 A5.8 | Bb5.12 D6.4 | C#6.8 A5.8 | D6.16<';
  const B = 'F C/E Dm Bb Gm F/A C A', DAY = 'A5.6 G5.2 F5.2 C5.6 | G5.6 E5.2 C5.8 | F5.6 A5.2 D6.8 | D6.6 C6.2 Bb5.8 | Bb5.6 A5.2 G5.4 D5.4 | A5.6 C6.2 F6.8 | E6.6 D6.2 C6.8 | C#6.8 A5.8<';
  const LOW = 'tuba*1.3 tbn*1.2 vc*1.3 bassoon*1.1 cb', PUMP = 'R.....r.R.....rr';
  const deep = (tr, o = {}) => { const P = prog(A, { tr }); return [...E.play(BREATH, LOW, { tr }), ...H.riff(P, 0, PUMP, { brass: 0, v: 0.8 }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.3 }), ...H.pad(P, 'vla', 0, { mid: 57, dyn: 'mf', swell: 0.3 }), hit('gong', 0, 0, 0, 'mf'), ...(o.over ? [...E.play(OVER, o.over, { tr }), ...H.grand(OVER, P, 0, { tr })] : []), ...(o.run ? H.run(P, 'vlaspic', 0, { mid: 62, dyn: 'f', v: 0.8 }) : []), ...(o.organ ? H.pad(P, 'organ', 0, { mid: 60, dyn: 'f', release: 0.2 }) : []), ...H.kit(o.kit || 'half', 0, 8, { fill: 1, crash: o.over ? 'ff' : 'f' })]; };
  SONGS['elite-diver'] = E.song({
    title: 'ELITE · THE DIVER', name: 'Forty Fathoms', info: 'D minor, then F minor · 4/4 · 100 bpm · the lowest brass and strings on two notes that breathe in and out, a gong, then horns and violins coming up for air',
    bpm: 100, gain: 0.72,
    sections: [
      { name: 'GOING DOWN', bars: 4, build: () => { const P = prog('Dm Dm Bb A'); return [...E.play('D3.12 Eb3.4 | D3.16 | D3.12 F3.4 | E3.16', 'tuba*1.2 cb vc*1.1'), ...H.riff(P, 0, 'R.....r.........', { brass: 0, v: 0.8 }), ...drums('9.....5.........', 'odaiko', 0, 4, { v: 0.55 }), hit('gong', 1, 0, 0, 'mf'), hit('timproll', 0, 3, 0, 'f')]; } },
      { name: 'FORTY FATHOMS', bars: 8, build: () => deep(0) },
      { name: 'FORTY FATHOMS, UNDER LOAD', bars: 8, build: () => deep(0, { over: 'vln vln-1*.8 horn-1*1.1 oboe*.6', run: 1, kit: 'drive' }) },
      { name: 'DAYLIGHT', bars: 8, build: () => E.round(B, DAY, { riff: 'R..r..R.R..r..r.', run: 'vlaspic:63', wave: 63, weight: 1, kit: 'drive', fill: 1, crash: 'ff', who: 'vln vln+1*.6 horn-1*1.2 vc-1 tpt-1*.9' }) },
      { name: 'NOBODY AT THE PUMP', bars: 4, bpm: 72, slow: [48, 1.4], build: () => E.calm(prog('Gm Dm/F Bb A'), 'D5.6 Bb4.2 G4.8 | A4.6 F4.2 D5.8 | F5.6 D5.2 Bb4.8 | A4.8 C#5.8<', { who: 'horn', heart: 1 }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 5) },
      { name: 'FORTY FATHOMS, AND THE HOSE GIVES', bars: 8, build: () => deep(3, { over: 'vln vln+1*.6 vla-1*1.1 horn-1 tpt-1*.9', run: 1, organ: 1, kit: 'drive' }) },
      { name: 'DAYLIGHT, HIGHER', bars: 8, build: () => E.round(B, DAY, { tr: 3, riff: 'R..r..R.R..r..r.', run: ['vlaspic:64', 'vlnspic:74:.5'], weight: 1, organ: 1, kit: 'drive', fill: 1, crash: 'ff', who: E.WHO.all }) },
    ],
  });
}
})();
