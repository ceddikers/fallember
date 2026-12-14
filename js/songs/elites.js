'use strict';
// THE ELITES' OWN THEMES (docs/plan/09-music.md 3c). Written again 2026-12-14, each from its own tune. One song each and no second phase; each has First Light's four notes once, in its own key, and each goes
// up a minor third for the last time round.
//   elite-ogre     "The Nailed Club"         D minor, 4/4, 126: the Road Ogre. His tune is in every low instrument, over footsteps, and the club lands on one. STANDING UP TO HIM: the violins and the horns.
//   elite-stag     "The Frost Crown"         B minor, 6/8, 132: the White Stag. Hooves in the low strings, a flute, and then everybody. THE HOLLOW HERD: horns, with C major in it for the cold.
//   elite-roof     "Out of Reach"            C-sharp minor, 4/4, 112: the Thing on the Roof. A low tune creeping about under one high held note; then BROUGHT DOWN, when it crashes and they all go at it.
//   elite-wardens  "Two Bells, One Rhythm"   F minor, 4/4, 132: the Bell Wardens. The great bell and the horns call in the first half of each bar, and the violins answer in the second. IN TUNE: both together, with the
//                                            choir the last time, for the healer they raised.
(() => {
const E = Epic, H = House, { seq, drums, hit, impact } = Mu, { prog } = H;
const LOW = 'tuba-1 tbn*1.1 vc*1.2 cb-1 bassoon horn+1*.8 piano-1 piano*.9';

// ------------------------------------------------------------------ the Road Ogre
{
  const A = 'Dm Eb Dm A Dm Bb Gm A7', TUNE = 'D3.4 D3.2 F3.2 A3.8 | Eb3.6 D3.2 Eb3.4 G3.4 | F3.4 E3.2 D3.2 A2.8 | C#3.4 E3.4 A3.8 | D3.4 D3.2 F3.2 A3.8 | Bb3.6 A3.2 F3.4 D3.4 | G3.4 Bb3.4 D4.8 | A3.8 E3.4 C#3.4';
  const OVER = 'F5.8 A5.8 | G5.8 Bb5.8 | A5.16 | E5.8 C#5.8 | F5.8 A5.8 | D6.8 Bb5.8 | Bb5.8 D6.8 | C#6.16<', FEET = '9.......7.......', CLUB = 'R.......r...r...|R.......r...r.r.';
  const B = 'Bb F Gm Dm Bb C A A7', HORNS = 'F5.6 E5.2 D5.4 A4.4 | C5.4 F5.4 A5.8 | Bb5.6 A5.2 G5.4 D5.4 | F5.16 | D6.6 C6.2 Bb5.4 F5.4 | E5.4 G5.4 C6.8 | C#6.6 D6.2 C#6.4 A5.4 | A5.8 C#6.8<';
  const ogre = (tr, o = {}) => { const P = prog(A, { tr }); return [...E.play(TUNE, LOW, { tr }), ...E.play(TUNE, 'vcspic cbspic tubastac-1 tbnstac', { tr, v: 0.9 }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.2 }), ...H.hammer(P, 0, '9...............|9.......9.......', { v: 0.9, mid: 70 }), ...drums(FEET, 'odaiko', 0, 8, { v: 0.6 }), ...H.kit(o.kit || 'march', 0, 8, { fill: 1, crash: 'ff' }),
    ...(o.over ? [...E.play(OVER, o.over, { tr }), ...H.run(P, 'vlaspic', 0, { mid: 63, dyn: 'f', v: 0.85 })] : []), ...(o.organ ? H.pad(P, 'organ', 0, { mid: 60, dyn: 'f', release: 0.2 }) : [])]; };
  SONGS['elite-ogre'] = E.song({
    title: 'ELITE · THE ROAD OGRE', name: 'The Nailed Club', info: 'D minor, then F minor · 4/4 · 126 bpm · every low instrument on the tune, footsteps on giant drums, horns and violins, piano, organ',
    bpm: 126, gain: 0.72,
    sections: [
      { name: 'FOOTSTEPS', bars: 2, build: () => { const P = prog('Dm Eb,A'); return H.hush([...drums('9.......9.......|9...9...9.9.9.9.', 'odaiko', 0, 2, { v: 0.7 }), ...H.hammer(P, 0, '9.......9.......|9...9...9.......', { v: 0.9, mid: 66 }), ...H.riff(P, 0, 'R.......R.......|R...R...RRRRRR..'), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), hit('timproll', 1, 1, 0, 'f')], 30); } },
      { name: 'THE NAILED CLUB', bars: 8, build: () => ogre(0) },
      { name: 'THE NAILED CLUB, WITH VIOLINS', bars: 8, build: () => ogre(0, { over: 'vln vln-1*.8 vla-1*1.1 tpt-1*.8' }) },
      { name: 'STANDING UP TO HIM', bars: 8, build: () => E.round(B, HORNS, { riff: CLUB, run: 'vlaspic:63', wave: 62, weight: 1, kit: 'drive', fill: 1, crash: 'ff', who: 'vln vln+1*.6 horn-1*1.1 vc-1 oboe*.7' }) },
      { name: 'A BREATH', bars: 4, bpm: 84, slow: [48, 1.4], build: () => E.calm(prog('Bb F/A Gm A7'), 'F5.6 E5.2 D5.8 | C5.4 F5.4 A5.8 | Bb5.6 A5.2 G5.4 D5.4 | E5.8 C#5.8<', { who: 'horn', oct: -1 }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 5) },
      { name: 'THE NAILED CLUB, HIGHER', bars: 8, build: () => ogre(3, { over: 'vln vln-1*.8 vla-1*1.1 tpt-1 flute*.8', organ: 1, kit: 'drive' }) },
      { name: 'STANDING UP TO HIM, HIGHER', bars: 8, build: () => E.round(B, HORNS, { tr: 3, riff: CLUB, run: 'vlaspic:65', weight: 1, organ: 1, kit: 'drive', fill: 1, crash: 'ff', who: E.WHO.all }) },
    ],
  });
}

// ------------------------------------------------------------------ the White Stag (6/8: twelve sixteenths a bar)
{
  const A = 'Bm G Em F# Bm G F# F#7', MIST = 'F#5.6 B5.6 | G5.6 F#5.6 | E5.6 G5.6 | F#5.12 | D6.4 C#6.2 B5.6 | G5.6 B5.6 | A#5.6 C#6.6 | F#5.12';
  const B = 'G A Bm Bm/A C C/E F# F#7', HERD = 'B5.6 A5.3 G5.3 | A5.6 C#6.6 | D6.4 C#6.2 B5.6 | F#5.12 | C6.6 B5.3 A5.3 | G5.6 C6.6 | C#6.6 B5.3 A#5.3 | F#5.6 A#5.6<';
  const HOOF = 'R.rR..R.rR..', T = { bl: 12, riff: HOOF, kit: 'drive', fill: 1 };
  SONGS['elite-stag'] = E.song({
    title: 'ELITE · THE WHITE STAG', name: 'The Frost Crown', info: 'B minor, then D minor · 6/8 · 132 bpm · hooves in the low strings, flute, violins, horns, piano, giant drums',
    bpm: 132, barLen: 12, gain: 0.72,
    sections: [
      { name: 'IN THE MIST', bars: 4, build: () => { const P = prog('Bm Bm C F#', { barLen: 12 }); return H.hush([...H.low(P, 'cb', 0, { lo: 28, dyn: 'f', attack: 0.2 }), ...H.pad(P, 'vctrem', 0, { mid: 54, dyn: 'mf', swell: 1 }), ...E.play('D5.4 C#5.2 B4.6 | F#4.12 | D5.4 C#5.2 B4.6 | F#5.12<', 'flute+1*1.5 flute*1.2 horn*.8', { bl: 12, dyn: 'f' }), ...H.riff(P, 0, '............|R.....R.....|R.rR..R.rR..|R.rR.rRRRRRR'), hit('timproll', 1, 3, 0, 'f', { barLen: 12 }), ...drums('............|9.....9.....|9.69..9.69..|9.69.6999999', 'odaiko', 0, 4, { barLen: 12, v: 0.5 })], 46); } },
      { name: 'THE FROST CROWN', bars: 8, build: () => E.round(A, MIST, { ...T, brass: 0, crash: 'ff', run: 'vlnspic:72:.5', who: 'flute*1.4 flute+1*.8 vln-1*1.1 vla-1*1.3 vc-1' }) },
      { name: 'THE FROST CROWN, WITH HORNS', bars: 8, build: () => E.round(A, MIST, { ...T, weight: 1, run: 'vlaspic:62', who: 'vln vln+1*.65 vla-1*1.1 horn-1*1.1 tbn-2*.8' }) },
      { name: 'THE HOLLOW HERD', bars: 8, build: () => E.round(B, HERD, { ...T, weight: 1, wave: 63, crash: 'ff', who: 'horn-1*1.2 tpt-1 tbn-2*.9 vln' }) },
      { name: 'A BREATH', bars: 4, bpm: 96, slow: [36, 1.4], build: () => E.calm(prog('Bm G Em F#', { barLen: 12 }), 'D5.4 C#5.2 B4.6 | D5.6 B4.6 | E5.6 G5.6 | F#5.12<', { who: 'flute', oct: 1 }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 2, { bl: 12 }) },
      { name: 'THE FROST CROWN, HIGHER', bars: 8, build: () => E.round(A, MIST, { ...T, tr: 3, weight: 1, organ: 1, crash: 'ff', run: ['vlaspic:64', 'vlnspic:74:.5'], who: E.WHO.all }) },
      { name: 'THE HOLLOW HERD, HIGHER', bars: 8, build: () => E.round(B, HERD, { ...T, tr: 3, weight: 1, organ: 1, crash: 'ff', run: 'vlaspic:64', who: E.WHO.all }) },
    ],
  });
}

// ------------------------------------------------------------------ the Thing on the Roof
{
  const A = 'C#m C#m A G# C#m D G# G#7', CREEP = 'E3.6 D#3.2 C#3.4 G#2.4 | r.4 C#3.4 E3.4 G#3.4 | E3.6 F#3.2 E3.4 C#3.4 | B#2.16 | E3.6 D#3.2 C#3.4 G#2.4 | D3.8 F#3.4 A3.4 | G#3.6 F#3.2 E3.4 D#3.4 | B#2.8 D#3.8<';
  const B = 'F#m G# C#m A D E G# G#7', DOWN = 'A5.6 G#5.2 F#5.4 C#5.4 | D#5.4 G#5.4 B#5.8 | G#5.6 F#5.2 E5.4 C#5.4 | E5.4 C#5.4 A5.8 | F#5.6 E5.2 D5.4 A5.4 | G#5.4 E5.4 B5.8 | B#5.6 A5.2 G#5.4 D#5.4 | F#5.8 B#5.8<';
  const CREPT = 'R.....r...r.....|....r...R.....r.', T = { riff: 'R..rR.r.R..rR.rr', weight: 1, kit: 'drive', fill: 1, crash: 'ff' };
  const creep = (o = {}) => { const P = prog(A); return [...E.play(CREEP, 'vc*1.4 bassoon*1.2 clar*.8 piano-1*1.1 piano*.8', { dyn: 'f' }), ...(o.more ? E.play(CREEP, 'tbn horn+1*.8 vla+1*1.2 vln+2*.8') : []), ...H.riff(P, 0, CREPT, { v: o.more ? 0.95 : 0.7, piano: 1 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'mf' }), ...H.pad(P, 'vctrem', 0, { mid: 54, dyn: 'mp', swell: 1 }),
    // six eyes a long way up
    ...E.play('G#5.80 A5.16 G#5.32', 'vln*.55', { dyn: 'mf', x: { attack: 0.8, release: 1 } }), ...H.kit(o.more ? 'march' : 'light', 0, 8, { fill: 1, crash: o.more ? 'f' : 'mf' }), ...H.hammer(P, 0, '................|................|................|9.......9.......', { v: 0.8 })]; };
  SONGS['elite-roof'] = E.song({
    title: 'ELITE · THE THING ON THE ROOF', name: 'Out of Reach', info: 'C-sharp minor, then E minor · 4/4 · 112 bpm · low strings and bassoon creeping under one high violin note, then horns, violins, piano, giant drums',
    bpm: 112, gain: 0.72,
    sections: [
      { name: 'THE DARK ABOVE', bars: 2, build: () => { const P = prog('C#m C#m'); return [...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', attack: 0.5 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f', attack: 0.4 }), ...E.play('G#5.16 | A5.16', 'vln*.6', { dyn: 'mf', x: { attack: 0.8 } }), ...drums('9...............|........6...7.89', 'odaiko', 0, 2, { v: 0.6 }), hit('gong', 0, 0, 0, 'f'), hit('timproll', 0, 1, 0, 'f')]; } },
      { name: 'OUT OF REACH', bars: 8, build: () => creep() },
      { name: 'OUT OF REACH, NEARER', bars: 8, build: () => creep({ more: 1 }) },
      { name: 'BROUGHT DOWN', bars: 8, build: () => [...impact('F#1', 0, { v: 0.9 }), ...E.round(B, DOWN, { ...T, run: 'vlaspic:62', who: 'horn-1*1.1 tpt-1 tbn-2*.9 vln vln+1*.6' })] },
      { name: 'A BREATH', bars: 4, bpm: 80, slow: [48, 1.4], build: () => E.calm(prog('C#m A F#m G#7'), 'E5.6 D#5.2 C#5.4 G#4.4 | C#5.4 E5.4 A5.8 | A5.6 G#5.2 F#5.8 | D#5.8 B#4.8<') },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 9) },
      { name: 'BROUGHT DOWN, HIGHER', bars: 8, build: () => [...impact('A1', 0, { v: 0.9 }), ...E.round(B, DOWN, { ...T, tr: 3, organ: 1, run: ['vlaspic:64', 'vlnspic:73:.5'], who: E.WHO.all })] },
    ],
  });
}

// ------------------------------------------------------------------ the Bell Wardens
{
  const A = 'Fm Ab Bbm C Fm Gb Ab C7', CALL = 'Ab4.3 G4.1 F4.4 r.8 | Ab4.3 Bb4.1 C5.4 r.8 | Db5.3 C5.1 Bb4.4 r.8 | G4.3 F4.1 E4.4 r.8 | Ab4.3 G4.1 F4.4 r.8 | Gb4.3 Ab4.1 Bb4.4 r.8 | C5.3 Bb4.1 Ab4.4 r.8 | G4.8 r.8';
  const ANSWER = 'r.8 C5.3 Ab5.1 F5.4 | r.8 Eb5.3 C6.1 Ab5.4 | r.8 F5.3 Db6.1 Bb5.4 | r.8 E5.3 G5.1 C6.4 | r.8 C5.3 Ab5.1 F5.4 | r.8 Db5.3 Bb5.1 Gb5.4 | r.8 Eb5.3 C6.1 Ab5.4 | r.8 E5.4 C6.4';
  const B = 'Db Eb Fm Fm/Eb Bbm C Fm C7', DUET = 'F5.6 Eb5.2 Db5.4 Ab4.4 | G4.4 Bb4.4 Eb5.8 | Ab5.6 G5.2 F5.4 C5.4 | F5.16 | Db6.6 C6.2 Bb5.4 F5.4 | E5.4 G5.4 C6.8 | Ab5.6 G5.2 F5.4 Ab5.4 | G5.16<';
  const toll = (str, tr, dyn = 'f') => prog(str, { tr }).ch.filter(c => c.t % 16 === 0).map(c => { let m = 53; while (m % 12 !== ((c.bass % 12) + 12) % 12) m++; return { t: c.t, inst: 'gmtubes', m, len: 14, v: Mu.DYN[dyn], swell: 0, o: {} }; });
  const call = (tr, o) => { const P = prog(A, { tr }); return [...toll(A, tr), ...E.bed(P, { riff: 'R...r...R.r.r.r.', run: 'vlaspic:61', bow: 0, kit: 'march', fill: 1, crash: 'ff', ...o }), ...E.play(CALL, 'horn*1.3 tbn-1*1.1 tpt*.8 vc-1 piano piano-1', { tr }), ...E.play(ANSWER, 'vln vln+1*.6 vla-1*1.2 oboe*.8 piano piano+1*.6', { tr }), ...H.hammer(P, 0, '9.......7.......', { v: 0.7 })]; };
  const T = { riff: 'R..r..R.R..r..r.', wave: 63, weight: 1, kit: 'drive', fill: 1, crash: 'ff' };
  SONGS['elite-wardens'] = E.song({
    title: 'ELITE · THE BELL WARDENS', name: 'Two Bells, One Rhythm', info: 'F minor, then A-flat minor · 4/4 · 132 bpm · tubular bells and horns call, violins answer · together: everybody, organ, choir the last time',
    bpm: 132, gain: 0.72, mix: { gmtubes: 0.26 },
    sections: [
      { name: 'TWO BELLS', bars: 2, build: () => { const P = prog('Fm C'); return [...toll('Fm C', 0, 'ff'), ...H.hammer(P, 0, '9.......7.......|9.......7.......', { v: 0.9 }), ...H.riff(P, 0, 'R.......r.......|R.......RRRRRRRR'), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f' }), hit('timproll', 1, 1, 0, 'f')]; } },
      { name: 'CALL AND ANSWER', bars: 8, build: () => call(0) },
      { name: 'CALL AND ANSWER, LOUDER', bars: 8, build: () => call(0, { weight: 1, kit: 'drive' }) },
      { name: 'IN TUNE', bars: 8, build: () => [...toll(B, 0), ...E.round(B, DUET, { ...T, who: E.WHO.strings + ' horn-1' })] },
      { name: 'ONE BELL', bars: 4, bpm: 84, slow: [48, 1.4], build: () => [...toll('Fm', 0, 'mp'), ...E.calm(prog('Fm Db Bbm C7'), 'Ab5.6 G5.2 F5.4 C5.4 | F5.4 Ab5.4 Db6.8 | Db6.6 C6.2 Bb5.8 | G5.8 E5.8<')] },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 8) },
      { name: 'CALL AND ANSWER, HIGHER', bars: 8, build: () => call(3, { weight: 1, organ: 1, kit: 'drive' }) },
      { name: 'IN TUNE, WITH THE CHOIR', bars: 8, build: () => [...toll(B, 3), ...E.round(B, DUET, { ...T, tr: 3, organ: 1, who: E.WHO.all }), ...H.sing('ff ' + DUET, prog(B, { tr: 3 }), 0, { tr: 3, oct: -1, parts: 2, vow: 'ao' })] },
    ],
  });
}
})();
