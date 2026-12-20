'use strict';
// THE LAST CLIMB'S SONGS (plan 54, section 8): the fights of area 3 act 1 and its three elites. Written 2026-12-19. The titles are stand-ins; the user names things.
//   fight-climb     "Thin Air"          D major, 6/8, 132: the stair over the clouds. The one bright fight song: harp, flute and quick violins up high, hardly anything low. OVER THE CLOUDS has First
//                                       Light's four notes in its third bar, and the last time round First Light itself is played whole, in the horns, with the violins running over it.
//   elite-sweeper   "Off My Stair"      E minor, 4/4, 144: the Sweeper. A cross little march for a clarinet and a bassoon on plucked strings, wood blocks for her feet. TOLD OFF is First Light's
//                                       four notes in C, wagged at you by everybody.
//   elite-ropedman  "On One Rope"       A minor, 7/8, 126: the Roped Man. The bar is one step short, so it's always being pulled on. In the middle a violin and a cello have the same tune a bar apart, tied.
//   elite-glutton   "Second Helping"    C minor, 3/4, 112: the Glutton. A waltz for tuba, trombones and bassoon that can hardly get up. THE WHOLE TABLE is First Light's four notes in A-flat.
(() => {
const E = Epic, H = House, { drums, hit, impact } = Mu, { prog } = H;

// ------------------------------------------------------------------ the climb's fights (6/8: twelve sixteenths a bar)
{
  const bl = 12, A = 'D A/C# Bm G D/F# Em7 A A7', UP = 'A4.2 D5.2 E5.2 F#5.6 | E5.4 D5.2 C#5.6 | D5.2 F#5.2 A5.2 B5.4 A5.2 | G5.8 F#5.2 E5.2 | F#5.4 A5.2 D6.6 | B5.4 A5.2 G5.6 | E5.2 F#5.2 G5.2 A5.4 C#6.2 | E5.12<';
  const B = 'Bm G D A G D/F# Em7 A', OVER = 'D6.6 C#6.2 B5.4 | B5.4 A5.2 G5.6 | F#5.4 E5.2 D5.2 A4.4 | E5.4 A5.2 C#6.6 | B5.6 D6.2 B5.4 | A5.4 F#5.2 D5.6 | G5.4 F#5.2 E5.4 B4.2 | C#5.6 E5.6<';
  const STEP = 'R..r.rR..r..', L = E.LIGHT[12], T = { bl, riff: STEP, brass: 0, rv: 0.65, timp: 0, fill: 1, weight: 0 };
  const light = tr => { const P = prog(L.TP, { tr: tr - 1, barLen: bl }); return [...E.bed(P, { ...T, riff: 'R.rR..R.rR..', rv: 0.9, timp: 1, weight: 1, kit: 'drive', crash: 'ff', run: ['vlnspic:76:.8', 'vlaspic:64:.6'] }), ...E.play(L.T, 'horn-1*1.3 vc-1*1.1 tpt-1*.8 vln vln+1*.5 flute+1*.6', { tr: tr - 1, bl })]; };
  SONGS['fight-climb'] = E.song({
    title: 'FIGHT · THE LAST CLIMB', name: 'Thin Air', info: 'D major, then E major · 6/8 · 132 bpm · harp, flute and quick violins up high, very little low · First Light in the horns the last time round',
    bpm: 132, barLen: bl, gain: 0.6,
    sections: [
      { name: 'ABOVE THE CLOUDS', bars: 2, build: () => { const P = prog('D A', { barLen: bl }); return [...H.run(P, 'vlnspic', 0, { mid: 76, dyn: 'mf', v: 0.8, pat: [0, 1, 2, 3, 2, 1] }), ...H.low(P, 'cb', 0, { lo: 36, dyn: 'mf' }), ...H.wave(P, 0, { mid: 72, dyn: 'f', v: 1, pat: [0, 1, 2, 3, 2, 1] }), hit('cym', 0, 1, 6, 'mf', { barLen: bl })]; } },
      { name: 'THE STAIR', bars: 8, build: () => E.round(A, UP, { ...T, bow: 0, lh: 0, wave: 70, kit: 'light', crash: 'f', run: 'vlnspic:76:.5', who: 'flute+1*.9 oboe*1.1 svln*1.3 vla-1' }) },
      { name: 'THE STAIR, ALL OF THEM', bars: 8, build: () => E.round(A, UP, { ...T, rv: 0.8, wave: 70, kit: 'drive', run: 'vlnspic:74:.6', who: 'vln vln+1*.6 vla-1*1.1 horn-1 flute+1*.6' }) },
      { name: 'OVER THE CLOUDS', bars: 8, build: () => E.round(B, OVER, { ...T, rv: 0.85, timp: 1, wave: 68, kit: 'drive', crash: 'ff', run: 'vlaspic:64:.7', who: 'vln vln-1*.8 horn-1*1.1 vc-1 flute*.7' }) },
      { name: "DON'T LOOK DOWN", bars: 4, bpm: 84, slow: [36, 1.4], build: () => E.calm(prog('G D/F# Em7 A', { barLen: bl }), 'B5.6 A5.2 G5.4 | F#5.4 E5.2 D5.2 A4.4 | G5.4 F#5.2 E5.6 | E5.6 C#5.6<', { who: 'flute' }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 4, { bl }) },
      { name: 'THE STAIR, HIGHER', bars: 8, build: () => E.round(A, UP, { ...T, tr: 2, rv: 0.9, timp: 1, wave: 72, kit: 'drive', crash: 'ff', run: ['vlaspic:66:.7', 'vlnspic:76:.5'], who: E.WHO.all }) },
      { name: 'FIRST LIGHT, FROM UP HERE', bars: 8, build: () => light(2) },
    ],
  });
}

// ------------------------------------------------------------------ the Sweeper
{
  const A = 'Em Em Am B7 Em C B7 Em', TUT = 'E5.2 F#5.2 G5.2 E5.2 B5.4 r.4 | G5.2 F#5.2 E5.2 D#5.2 E5.4 r.4 | C6.3 B5.1 A5.4 E5.2 A5.2 C6.4 | B5.2 A5.2 F#5.2 D#5.2 B4.4 r.4 | E5.2 F#5.2 G5.2 E5.2 B5.4 r.4 | C6.2 B5.2 G5.2 E5.2 C5.4 E5.4 | D#5.2 F#5.2 A5.2 F#5.2 B5.4 D#5.4 | E5.12 r.4';
  const B = 'C G/B Am Em F C/E B7 B7', TOLD = 'E5.6 D5.2 C5.4 G4.4 | D5.4 G5.4 B5.8 | C6.6 B5.2 A5.4 E5.4 | G5.12 E5.4 | A5.6 G5.2 F5.4 C5.4 | E5.4 G5.4 C6.8 | B5.6 A5.2 F#5.4 D#5.4 | B4.8 D#5.8<';
  // her feet, and the broom: two short strokes and a long one
  const feet = (n, v = 1) => [...drums('9...6...9.6.6...|9...6...9...6.6.', 'wood', 0, n, { v: 0.5 * v })];
  const march = (tr, o = {}) => { const P = prog(A, { tr }); return [...feet(8), ...H.low(P, 'vcpizz', 0, { lo: 36, dyn: 'f' }), ...H.block(P, 'vcpizz', 0, '....7.......7...', { mid: 57, dyn: 'f', v: 1.1 }), ...H.block(P, 'piano', 0, '....6.......6...', { mid: 60, dyn: 'mf', attack: 0.002 }), ...H.riff(P, 0, 'R.......R.......', { piano: 1, brass: o.brass || 0, timp: o.timp || 0, v: 0.7 }), ...E.play(TUT, o.who, { tr }), ...(o.kit ? H.kit(o.kit, 0, 8, { fill: 1, crash: 'f' }) : [])]; };
  SONGS['elite-sweeper'] = E.song({
    title: 'ELITE · THE SWEEPER', name: 'Off My Stair', info: 'E minor, then G minor · 4/4 · 144 bpm · clarinet and bassoon on plucked strings, wood blocks, then everybody telling you off',
    bpm: 144, gain: 0.72, mix: { wood: 0.34, vcpizz: 0.8 },
    sections: [
      { name: 'WHO LEFT THIS HERE', bars: 2, build: () => { const P = prog('Em B7'); return [...feet(2, 1.2), ...H.low(P, 'vcpizz', 0, { lo: 36, dyn: 'f' }), ...E.play('E5.2 F#5.2 G5.2 E5.2 B5.4 r.4 | D#5.2 F#5.2 A5.2 F#5.2 B5.4 r.4', 'bassoon-2*1.3')]; } },
      { name: 'OFF MY STAIR', bars: 8, build: () => march(0, { who: 'clar*1.3 bassoon-2*1.2 piano*.6' }) },
      { name: 'OFF MY STAIR, LOUDER', bars: 8, build: () => march(0, { who: 'vln vln+1*.5 clar horn-1*.9 vc-1 oboe*.8', kit: 'march', brass: 0.7, timp: 1 }) },
      { name: 'TOLD OFF', bars: 8, build: () => E.round(B, TOLD, { riff: 'R...r.r.R...r.rr', run: 'vlaspic:62', weight: 1, kit: 'drive', fill: 1, crash: 'ff', who: 'vln vln+1*.6 horn-1*1.1 tpt-1 vc-1' }) },
      { name: 'SHE STOPS FOR TEA', bars: 4, bpm: 88, slow: [48, 1.4], build: () => E.calm(prog('C G/B Am B7'), 'E5.6 D5.2 C5.4 G4.4 | D5.4 G5.4 B5.8 | C6.6 B5.2 A5.8 | F#5.8 D#5.8<', { who: 'clar' }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 7) },
      { name: 'OFF MY STAIR, HIGHER', bars: 8, build: () => [...march(3, { who: 'vln vln-1*.8 vla-1*1.1 clar*.9 horn-1 tpt-1*.8', kit: 'drive', brass: 1, timp: 1 }), ...H.run(prog(A, { tr: 3 }), 'vlaspic', 0, { mid: 64, dyn: 'f', v: 0.8 })] },
      { name: 'TOLD OFF, HIGHER', bars: 8, build: () => E.round(B, TOLD, { tr: 3, riff: 'R...r.r.R...r.rr', run: ['vlaspic:64', 'vlnspic:74:.5'], weight: 1, organ: 1, kit: 'drive', fill: 1, crash: 'ff', who: E.WHO.all }) },
    ],
  });
}

// ------------------------------------------------------------------ the Roped Man (7/8: fourteen sixteenths a bar)
{
  const bl = 14, A = 'Am F Dm E Am G F E7', HAUL = 'A4.4 C5.2 E5.2 D5.4 C5.2 | A4.4 C5.4 F5.6 | F5.4 E5.2 D5.2 A4.4 D5.2 | B4.6 G#4.8 | E5.4 A5.2 G5.2 E5.4 C5.2 | D5.4 G5.4 B5.6 | A5.4 G5.2 F5.2 C5.6 | B4.4 E5.4 G#5.6<';
  const B = 'F G Am Am/G Dm C/E E E7', TIED = 'A5.6 G5.2 F5.2 C5.4 | B5.4 A5.2 G5.4 D5.4 | C6.6 B5.2 A5.2 E5.4 | G5.4 E5.4 A5.6 | F5.4 A5.4 D6.6 | E5.4 G5.4 C6.6 | B5.6 A5.2 G#5.2 E5.4 | B5.14<';
  const PULL = 'R...r...R..r..', T = { bl, riff: PULL, fill: 1 };
  SONGS['elite-ropedman'] = E.song({
    title: 'ELITE · THE ROPED MAN', name: 'On One Rope', info: 'A minor, then C minor · 7/8 · 126 bpm · low strings hauling a bar that is one step short, horns · a violin and a cello tied together, a bar apart',
    bpm: 126, barLen: bl, gain: 0.72,
    sections: [
      { name: 'HAND OVER HAND', bars: 2, build: () => { const P = prog('Am E', { barLen: bl }); return [...H.riff(P, 0, 'R...r...R..r..|R...r...R.rRrR', { v: 1 }), ...drums('9...6...8..6..', 'odaiko', 0, 2, { barLen: bl, v: 0.6 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'mf' }), hit('timproll', 0, 1, 0, 'f', { barLen: bl })]; } },
      { name: 'ON ONE ROPE', bars: 8, build: () => E.round(A, HAUL, { ...T, rv: 0.9, bow: 0, kit: 'march', crash: 'ff', who: 'vla-1*1.4 vc-1*1.3 horn-1 clar-1*.7 svln*.9' }) },
      { name: 'ON ONE ROPE, ALL OF THEM', bars: 8, build: () => E.round(A, HAUL, { ...T, weight: 1, kit: 'drive', crash: 'f', run: 'vlaspic:62', who: 'vln vln+1*.65 vla-1 horn-1*1.1 tbn-2*.8' }) },
      { name: 'TIED', bars: 8, build: () => E.round(B, TIED, { ...T, weight: 1, kit: 'drive', crash: 'ff', run: 'vlaspic:63', wave: 63, who: 'horn-1*1.2 tpt-1 tbn-2*.9 vln' }) },
      { name: 'A LONG WAY DOWN', bars: 4, bpm: 84, slow: [42, 1.4], build: () => [...E.calm(prog('Am Am Dm E7', { barLen: bl }), 'E5.6 D5.2 C5.2 A4.4 | C5.4 E5.4 A5.6 | A5.6 F5.2 D5.6 | E5.6 G#5.8<'), ...H.solo('mf r.14 | E5.6 D5.2 C5.2 A4.4 | F4.6 A4.2 D5.6 | B4.6 G#4.8', 0, { barLen: bl, inst: 'vc', oct: -1, v: 1.5 })] },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 0, { bl }) },
      { name: 'ON ONE ROPE, HIGHER', bars: 8, build: () => E.round(A, HAUL, { ...T, tr: 3, weight: 1, organ: 1, kit: 'drive', crash: 'ff', run: ['vlaspic:64', 'vlnspic:74:.5'], who: E.WHO.all }) },
      { name: 'TIED, HIGHER', bars: 8, build: () => E.round(B, TIED, { ...T, tr: 3, weight: 1, organ: 1, kit: 'drive', crash: 'ff', run: 'vlaspic:64', who: E.WHO.all }) },
    ],
  });
}

// ------------------------------------------------------------------ the Glutton (3/4: twelve sixteenths a bar)
{
  const bl = 12, A = 'Cm Cm Fm G Cm Ab G G7', WALTZ = 'C3.4 Eb3.4 D3.4 | C3.8 G2.4 | F3.4 Ab3.4 G3.4 | D3.8 B2.4 | C3.4 Eb3.4 G3.4 | Ab3.8 Eb3.4 | D3.4 F3.4 D3.4 | G2.12';
  const OVER = 'Eb5.8 D5.4 | C5.12 | Ab5.8 G5.4 | F5.8 D5.4 | G5.8 Eb5.4 | C6.8 Ab5.4 | B5.4 D6.4 B5.4 | G5.12<', LOW = 'tuba*1.3 tbn*1.1 bassoon*1.3 bassoon+1 vc*1.2 piano-1';
  const B = 'Ab Eb/G Fm Cm Db Ab/C G G7', TABLE = 'C6.4 Bb5.2 Ab5.2 Eb5.4 | G5.4 Bb5.4 Eb6.4 | Ab5.6 G5.2 F5.4 | Eb5.4 G5.4 C6.4 | F5.4 Ab5.4 Db6.4 | C6.6 Bb5.2 Ab5.4 | B5.4 G5.4 D5.4 | F5.12<';
  const waltz = (tr, o = {}) => { const P = prog(A, { tr, barLen: bl }); return [...E.play(WALTZ, LOW, { tr, bl }), ...H.block(P, 'hornstac', 0, '....7...7...', { mid: 58, dyn: 'f', barLen: bl }), ...H.block(P, 'vlaspic', 0, '....7...7...', { mid: 62, dyn: 'f', barLen: bl }), ...drums('9...4...4...', 'odaiko', 0, 8, { barLen: bl, v: 0.55 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.2 }), ...(o.over ? [...E.play(OVER, o.over, { tr, bl }), ...H.grand(OVER, P, 0, { tr })] : []), ...(o.kit ? H.kit(o.kit, 0, 8, { barLen: bl, fill: 1, crash: 'ff' }) : []), ...(o.organ ? H.pad(P, 'organ', 0, { mid: 60, dyn: 'f', release: 0.2 }) : [])]; };
  const T = { bl, riff: 'R...r...r...', weight: 1, kit: 'drive', fill: 1, crash: 'ff' };
  SONGS['elite-glutton'] = E.song({
    title: 'ELITE · THE GLUTTON', name: 'Second Helping', info: 'C minor, then E-flat minor · 3/4 · 112 bpm · a waltz for tuba, trombones and bassoon that can hardly get up, then violins and horns',
    bpm: 112, barLen: bl, gain: 0.72,
    sections: [
      { name: 'IT SMELLS YOU', bars: 4, build: () => { const P = prog('Cm Cm G G', { barLen: bl }); return [...E.play('C3.4 Eb3.4 D3.4 | C3.12 | D3.4 F3.4 Eb3.4 | D3.12', 'tuba*1.3 bassoon*1.3', { bl }), ...drums('9...........', 'odaiko', 0, 4, { barLen: bl, v: 0.6 }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', attack: 0.3 }), hit('timproll', 0, 3, 0, 'f', { barLen: bl })]; } },
      { name: 'SECOND HELPING', bars: 8, build: () => waltz(0) },
      { name: 'SECOND HELPING, WITH VIOLINS', bars: 8, build: () => waltz(0, { over: 'vln vln-1*.8 vla-1*1.1 oboe*.8', kit: 'march' }) },
      { name: 'THE WHOLE TABLE', bars: 8, build: () => E.round(B, TABLE, { ...T, wave: 62, run: 'vlaspic:62', who: 'vln vln+1*.6 horn-1*1.1 vc-1 tpt-1*.9' }) },
      { name: 'IT USED TO BE A HOUND', bars: 4, bpm: 80, slow: [36, 1.4], build: () => E.calm(prog('Ab Eb/G Fm G', { barLen: bl }), 'C5.4 Bb4.2 Ab4.2 Eb4.4 | G4.4 Bb4.4 Eb5.4 | Ab4.6 G4.2 F4.4 | D5.6 B4.6<', { who: 'vc' }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 3, { bl }) },
      { name: 'SECOND HELPING, HIGHER', bars: 8, build: () => waltz(3, { over: 'vln vln-1*.8 vla-1*1.1 tpt-1*.9 flute*.7', kit: 'drive', organ: 1 }) },
      { name: 'THE WHOLE TABLE, HIGHER', bars: 8, build: () => E.round(B, TABLE, { ...T, tr: 3, organ: 1, run: 'vlaspic:64', who: E.WHO.all }) },
    ],
  });
}
})();
