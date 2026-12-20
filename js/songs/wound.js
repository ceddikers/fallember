'use strict';
// THE SONGS INSIDE THE WOUND (plan 54, section 8): the fights of area 3 act 3 and its three elites. Written 2026-12-20. The titles are stand-ins; the user names things.
//   fight-wound       "Nobody's Talking"  C-sharp minor, 4/4, 112: nearly all of it is one piano and a low drum, with long gaps. STILL HERE is E major, First Light's four notes with a
//                                         few strings under them. The last time round First Light is played whole, by the piano, with nobody else in the room for the first half.
//   elite-sleeper     "Don't"             F major, 6/8, 96: the Sleeper asleep. A lullaby for clarinet, plucked strings and piano. It never gets loud.
//   elite-sleeper-2   "You Woke It"       F minor, 4/4, 152: the Sleeper awake. The same tune, with everybody. It plays until it lies back down.
//   elite-onefell     "Every Other Time"  C minor, 4/4, 150: the One Who Fell. First Light with every note turned to the minor. AGAIN has it the right way up, in E-flat.
//   elite-twostayed   "One More"          D minor, 3/4, 156: the Two Who Stayed. A waltz for a cello (him) and a violin (her): first him, then her, then both. STAY is the four notes in F.
(() => {
const E = Epic, H = House, { drums, hit } = Mu, { prog } = H;

// ------------------------------------------------------------------ the act's fights
{
  const A = 'C#m C#m A G#m C#m F#m A G#', ALONE = 'G#5.6 r.2 E5.4 r.4 | C#5.4 D#5.4 E5.8 | C#6.6 r.2 B5.4 A5.4 | G#5.12 r.4 | G#5.6 r.2 E5.4 C#5.4 | A5.4 G#5.4 F#5.8 | E5.4 F#5.2 E5.2 C#5.8 | D#5.8 B#4.8<';
  const B = 'E B/D# C#m A F#m B E/G# G#', HERE = 'G#5.4 F#5.2 E5.2 B4.8 | F#5.4 E5.2 D#5.2 B5.8 | E5.4 D#5.2 C#5.2 G#5.8 | A5.6 G#5.2 E5.8 | C#6.6 B5.2 A5.8 | B5.6 A5.2 F#5.8 | G#5.4 B5.4 E6.8 | D#6.8 B#5.8<';
  const heart = (n, v = 1) => drums('9..6............', 'odaiko', 0, n, { v: 0.5 * v }), left = P => H.roll(P, 'piano', 0, { lo: 31, dyn: 'mf', pat: [0, 1, 2, 1, 3, 1, 2, 1], hold: 3, release: 1 });
  const alone = (tr, o = {}) => { const P = prog(A, { tr }); return [...heart(8), ...left(P), ...E.play(ALONE, o.who || 'piano*1.3', { tr }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p', attack: 0.3, release: 0.8 }), ...(o.more || (() => []))(P)]; }, L = E.LIGHT[16];
  SONGS['fight-wound'] = E.song({
    title: 'FIGHT · INSIDE THE WOUND', name: "Nobody's Talking", info: 'C-sharp minor, then E minor · 4/4 · 112 bpm · a piano with long gaps and one low drum, a violin and a few strings that come and go · First Light on the piano at the end',
    bpm: 112, gain: 0.95,
    sections: [
      { name: 'ONE HAND', bars: 2, build: () => [...heart(2), ...left(prog('C#m G#')), ...E.play('r.8 G#5.4 r.4 | r.8 D#5.4 r.4', 'piano*1.2')] },
      { name: "NOBODY'S TALKING", bars: 8, build: () => alone(0) },
      { name: "NOBODY'S TALKING, AND SOMEBODY HEARS", bars: 8, build: () => alone(0, { who: 'piano*1.2 svln*.9', more: P => [...H.block(P, 'vlaspic', 0, 'r.......5.......'.replace('r', '.'), { mid: 60, dyn: 'mp', v: 0.8 }), ...H.kit('light', 0, 8, { v: 0.7 })] }) },
      { name: 'STILL HERE', bars: 8, build: () => E.round(B, HERE, { soft: 1, riff: 'R.......r.......', brass: 0, timp: 0, bow: 0, run: 'vlaspic:60:.45', kit: 'half', kv: 0.8, who: 'piano*1.1 vla-1*1.1 vc-1 horn-1*.7' }) },
      { name: 'NOTHING', bars: 4, bpm: 72, slow: [60, 1.4], build: () => E.calm(prog('A G#m F#m G#'), 'r.8 E5.4 C#5.4 | D#5.12 r.4 | r.8 C#5.4 A4.4 | B#4.16<', { who: 'piano', roll: 0 }) },
      { name: "NOBODY'S TALKING, HIGHER", bars: 8, build: () => alone(3, { who: 'piano*1.2 vln*.8 vc-1*.9', more: P => [...H.run(P, 'vlaspic', 0, { mid: 62, dyn: 'mf', v: 0.6 }), ...H.kit('half', 0, 8, { fill: 1, crash: 'mf' })] }) },
      { name: 'STILL HERE, HIGHER', bars: 8, build: () => E.round(B, HERE, { tr: 3, riff: 'R.....r.R.......', brass: 0.5, run: 'vlaspic:63:.6', kit: 'march', fill: 1, crash: 'f', who: 'vln*.9 piano vc-1 horn-1*.9 flute*.5' }) },
      { name: 'FIRST LIGHT, TO AN EMPTY ROOM', bars: 8, build: () => { const P = prog(L.TP, { tr: 1 }); return [...left(P), ...E.play(L.T, 'piano*1.3', { tr: 1 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p' }), ...H.pad(P, 'vla', 0, { mid: 58, dyn: 'p', attack: 0.7, release: 1 }).filter(e => e.t >= 64), ...E.play(L.T, 'svln*.8', { tr: 1 }).filter(e => e.t >= 64)]; } },
    ],
  });
}

// ------------------------------------------------------------------ the Sleeper, asleep (6/8) and awake
{
  const bl = 12, A = 'F C/E Dm Bb F Gm C F', LULL = 'A5.4 G5.2 F5.2 C5.4 | G5.4 E5.2 C5.6 | F5.4 A5.2 D5.6 | D5.4 F5.2 Bb5.6 | A5.4 G5.2 F5.2 C5.4 | Bb5.4 A5.2 G5.2 D5.4 | E5.4 G5.2 C5.6 | F5.12<', B = 'Bb C/Bb Am Dm Gm C F C', DREAM = 'D6.6 Bb5.6 | C6.6 G5.6 | A5.4 C6.2 E5.6 | F5.6 A5.6 | Bb5.4 A5.2 G5.6 | E5.4 F5.2 G5.6 | A5.8 F5.4 | G5.6 E5.6<';
  const bed = (cs, n, o = {}) => { const P = prog(cs, { barLen: bl }); return [...H.low(P, 'vcpizz', 0, { lo: 36, dyn: 'mf' }), ...H.block(P, 'vlaspic', 0, '....3.....3.', { mid: 60, dyn: 'p', v: 0.8 }), ...H.roll(P, 'piano', 0, { lo: 41, dyn: 'mp', pat: [0, 1, 2, 3, 2, 1], hold: 3, release: 1 }), ...(o.pad ? H.pad(P, 'vla', 0, { mid: 58, dyn: 'p', attack: 0.6, release: 0.8 }) : [])]; };
  SONGS['elite-sleeper'] = E.song({
    title: 'ELITE · THE SLEEPER', name: "Don't", info: 'F major · 6/8 · 96 bpm · a lullaby for clarinet, plucked strings and piano, as quiet as it can be',
    bpm: 96, barLen: bl, gain: 1.05,
    sections: [
      { name: 'SHH', bars: 2, build: () => bed('F C', 2) },
      { name: "DON'T", bars: 8, build: () => [...bed(A, 8), ...E.play(LULL, 'clar-1*1.1', { bl })] },
      { name: 'STILL ASLEEP', bars: 8, build: () => [...bed(B, 8, { pad: 1 }), ...E.play(DREAM, 'flute*.8 clar-1*.8', { bl })] },
      { name: "DON'T, ON YOUR TOES", bars: 8, build: () => [...bed(A, 8, { pad: 1 }), ...E.play(LULL, 'vcpizz-1*1.1 glock+1*.35 oboe*.7', { bl })] },
      { name: 'WHAT WAS THAT', bars: 4, build: () => [...bed('Bb Bbm F C', 4, { pad: 1 }), ...E.play('D5.6 F5.6 | Db5.6 F5.6 | C5.12 | E5.6 r.6', 'bassoon-1*1.1 clar-1*.8', { bl }), hit('timproll', 0, 3, 0, 'p', { barLen: bl })] },
    ],
  });
  const M = 'Fm C/E Db Bbm Fm Gb C Fm', WOKE = 'Ab5.4 G5.2 F5.2 C5.8 | G5.4 E5.2 C5.2 Bb5.8 | F5.4 Ab5.2 Db6.10 | Db6.4 C6.2 Bb5.2 F5.8 | Ab5.4 G5.2 F5.2 C6.8 | Bb5.4 Ab5.2 Gb5.2 Db6.8 | E5.4 G5.4 C6.4 E6.4 | F6.12 r.4', N = 'Db Eb Fm Ab/C Db Bbm C C7', LOOM = 'F6.8 Db6.8 | Eb6.8 Bb5.8 | C6.6 Db6.2 C6.4 Ab5.4 | Eb6.12 C6.4 | Db6.6 C6.2 Ab5.4 F5.4 | Bb5.6 C6.2 Db6.4 F6.4 | E6.8 C6.8 | G5.4 Bb5.4 E6.8<';
  SONGS['elite-sleeper-2'] = E.song({
    title: 'ELITE · THE SLEEPER, AWAKE', name: 'You Woke It', info: 'F minor, then A-flat minor · 4/4 · 152 bpm · the lullaby in the minor with everybody on it, big drums and low brass',
    bpm: 152, gain: 0.68,
    sections: [
      { name: 'EARS UP', bars: 2, build: () => { const P = prog('Fm C'); return [...H.riff(P, 0, 'R..R..R.R..R..rr', { v: 1 }), ...H.low(P, 'tuba', 0, { lo: 34, dyn: 'f' }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...drums('9..9..9.9..9..99', 'odaiko', 0, 2, { v: 0.6 }), hit('gong', 1, 0, 0, 'f'), hit('timproll', 0, 1, 0, 'f')]; } },
      { name: 'YOU WOKE IT', bars: 8, build: () => E.round(M, WOKE, { riff: 'R..r..R.R..r..rr', weight: 1, kit: 'drive', fill: 1, crash: 'ff', run: 'vlaspic:62', who: 'vln vla-1*1.1 horn-1*1.1 vc-1 clar*.5' }) },
      { name: 'IT IS NOT SMALL', bars: 8, build: () => E.round(N, LOOM, { riff: 'R...R..rR...R.rr', weight: 1, kit: 'drive', fill: 1, crash: 'ff', run: 'vlaspic:63', wave: 64, who: 'vln vln+1*.5 tpt-1 horn-1*1.1 tbn-2*.9' }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 8) },
      { name: 'YOU WOKE IT, AND IT KNOWS WHO', bars: 8, build: () => E.round(M, WOKE, { tr: 3, riff: 'R..r..R.R..r..rr', weight: 1, organ: 1, kit: 'drive', fill: 1, crash: 'ff', run: ['vlaspic:64', 'vlnspic:74:.5'], who: E.WHO.all }) },
    ],
  });
}

// ------------------------------------------------------------------ the One Who Fell
{
  const A = 'Cm Gm/Bb Ab Fm Cm Fm Ddim G', TURN = 'Eb5.4 D5.2 C5.2 G4.4 C5.4 | D5.4 C5.2 Bb4.2 G5.8 | C5.4 Bb4.2 Ab4.2 Eb5.4 Ab5.4 | Ab5.6 G5.2 F5.4 C5.4 | Eb5.4 D5.2 C5.2 G5.4 C6.4 | C6.4 Bb5.2 Ab5.2 F5.8 | F5.4 Ab5.2 D6.2 C6.4 Ab5.4 | B5.8 G5.4 D5.4<';
  const L = E.LIGHT[16], FELL = 'R.r.R..rR.r.R.rr', last = (tr, o) => { const P = prog(L.TP, { tr }); return [...E.bed(P, { riff: FELL, weight: 1, fill: 1, kit: 'drive', crash: 'ff', run: 'vlaspic:63', ...o }), ...E.play(L.T, o.who, { tr })]; };
  SONGS['elite-onefell'] = E.song({
    title: 'ELITE · THE ONE WHO FELL', name: 'Every Other Time', info: 'C minor, then E-flat minor · 4/4 · 150 bpm · First Light turned to the minor on strings and horn, and then the right way up',
    bpm: 150, gain: 0.68,
    sections: [
      { name: 'HE KNOWS THIS ONE', bars: 4, build: () => { const P = prog('Cm Gm/Bb Ab G'); return [...H.roll(P, 'piano', 0, { lo: 31, dyn: 'f', pat: [0, 1, 2, 1, 3, 1, 2, 1], hold: 3, release: 0.6 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mf' }), ...E.play('Eb5.4 D5.2 C5.2 G4.8 | D5.4 C5.2 Bb4.2 G4.8 | C5.4 Bb4.2 Ab4.2 Eb5.8 | D5.8 B4.8', 'piano*1.2 svln*.9'), hit('timproll', 0, 3, 0, 'f'), hit('cym', 0, 3, 8, 'f')]; } },
      { name: 'EVERY OTHER TIME', bars: 8, build: () => E.round(A, TURN, { riff: FELL, rv: 0.8, brass: 0.6, kit: 'march', fill: 1, crash: 'f', run: 'vlaspic:62', who: E.WHO.strings }) },
      { name: 'EVERY OTHER TIME, ON HIS FEET', bars: 8, build: () => E.round(A, TURN, { riff: FELL, weight: 1, kit: 'drive', fill: 1, crash: 'ff', run: 'vlaspic:63', wave: 63, who: 'vln vln+1*.7 horn-1*1.2 tpt-1*.9 vc-1' }) },
      { name: 'AGAIN', bars: 8, build: () => last(0, { who: 'vln vln+1*.6 horn-1*1.2 tpt-1 vc-1 flute*.5' }) },
      { name: 'DOWN ON ONE KNEE', bars: 4, bpm: 76, slow: [48, 1.4], build: () => E.calm(prog('Ab Eb/G Fm G'), 'C5.4 Eb5.4 G5.8 | Bb5.6 G5.2 Eb5.8 | Ab5.6 G5.2 F5.8 | D5.8 B4.8<', { who: 'vc', oct: -1, heart: 1 }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 3) },
      { name: 'NOT THIS TIME', bars: 8, build: () => E.round(A, TURN, { tr: 3, riff: FELL, weight: 1, organ: 1, kit: 'drive', fill: 1, crash: 'ff', run: ['vlaspic:64', 'vlnspic:74:.5'], who: E.WHO.all }) },
      { name: 'AGAIN, HIGHER', bars: 8, build: () => last(3, { organ: 1, run: ['vlaspic:64', 'vlnspic:74:.5'], who: E.WHO.all }) },
    ],
  });
}

// ------------------------------------------------------------------ the Two Who Stayed (a waltz: twelve sixteenths, three in a bar)
{
  const bl = 12, A = 'Dm Gm/D A/C# Dm Bb Gm Edim7 A', HIM = 'A5.8 F5.4 | Bb5.8 G5.4 | A5.4 G5.4 E5.4 | F5.8 D5.4 | D6.8 Bb5.4 | Bb5.4 A5.4 G5.4 | G5.4 Bb5.4 E5.4 | C#5.12<', HER = 'D6.12 | D6.8 Bb5.4 | C#6.8 A5.4 | A5.12 | F6.12 | D6.8 G6.4 | E6.8 D6.4 | E6.12<';
  const B = 'F C/E Dm Bb Gm F/A C A', STAY = 'A5.6 G5.2 F5.4 | C6.8 G5.4 | F5.6 A5.2 D6.4 | D6.8 Bb5.4 | Bb5.6 A5.2 G5.4 | A5.4 C6.4 F6.4 | E6.8 D6.4 | C#6.12<';
  const T = { bl, riff: 'R...r...r...', fill: 1 }, oom = P => [...H.low(P, 'vcpizz', 0, { lo: 36, dyn: 'f' }), ...H.block(P, 'vlaspic', 0, '....5...5...', { mid: 60, dyn: 'mf', v: 0.9 }), ...H.block(P, 'piano', 0, '....5...5...', { mid: 58, dyn: 'mf', v: 0.9, attack: 0.002, release: 0.4 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mf' })];
  const dance = (tr, who, o = {}) => { const P = prog(A, { tr, barLen: bl }); return [...oom(P), ...who(tr), ...(o.kit ? H.kit(o.kit, 0, 8, { barLen: bl, fill: 1, crash: o.crash || 'f' }) : []), ...(o.more ? o.more(P) : [])]; }, him = (w, v) => tr => E.play(HIM, w, { tr, bl, v }), her = (w, v) => tr => E.play(HER, w, { tr, bl, v }), both = (a, b) => tr => [...a(tr), ...b(tr)];
  SONGS['elite-twostayed'] = E.song({
    title: 'ELITE · THE TWO WHO STAYED', name: 'One More', info: 'D minor, then F minor · 3/4 · 156 bpm · a waltz: a cello for him, a violin for her, then both at once, then the whole room',
    bpm: 156, barLen: bl, gain: 0.74, mix: { vcpizz: 0.8 },
    sections: [
      { name: 'THEY NEVER STOPPED', bars: 4, build: () => [...oom(prog('Dm Dm A A', { barLen: bl })), hit('cym', 0, 3, 4, 'mf', { barLen: bl })] },
      { name: 'HIM', bars: 8, build: () => dance(0, him('vc-1*1.7 clar-1*.8')) },
      { name: 'HER', bars: 8, build: () => dance(0, both(her('svln*1.2 flute*.6'), him('vc-1*.9')), { kit: 'light' }) },
      { name: 'BOTH', bars: 8, build: () => dance(0, both(him('horn-1*1.2 vc-1*1.3 vla-1'), her('vln vln-1*.7')), { kit: 'drive', crash: 'ff', more: P => [...H.riff(P, 0, 'R...r...r...', { v: 0.8 }), ...H.run(P, 'vlaspic', 0, { mid: 62, dyn: 'f', v: 0.7, pat: [0, 1, 2, 3, 2, 1] }), ...H.pad(P, 'tbn', 0, { mid: 54, dyn: 'mf' })] }) },
      { name: 'STAY', bars: 8, build: () => E.round(B, STAY, { ...T, weight: 1, kit: 'drive', crash: 'ff', run: 'vlaspic:63', wave: 64, who: 'vln vln+1*.6 horn-1*1.1 vc-1 tpt-1*.8' }) },
      { name: 'FOREHEAD TO FOREHEAD', bars: 4, bpm: 88, slow: [36, 1.4], build: () => E.calm(prog('Bb F/A Gm A', { barLen: bl }), 'D5.8 F5.4 | C5.12 | Bb4.8 D5.4 | C#5.12<', { who: 'svln', under: ['F4.12 | A4.12 | G4.12 | E4.12', 'vc', 0] }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 5, { bl }) },
      { name: 'BOTH, ONCE MORE', bars: 8, build: () => dance(3, both(him('horn-1*1.2 vc-1*1.2 tpt-1*.8'), her('vln vln-1*.7 flute*.7')), { kit: 'drive', crash: 'ff', more: P => [...H.riff(P, 0, 'R...r...r.r.', { v: 0.9 }), ...H.run(P, 'vlaspic', 0, { mid: 64, dyn: 'f', v: 0.8, pat: [0, 1, 2, 3, 2, 1] }), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'f', release: 0.25 }), ...H.pad(P, 'tbn', 0, { mid: 54, dyn: 'mf' })] }) },
      { name: 'STAY, HIGHER', bars: 8, build: () => E.round(B, STAY, { ...T, tr: 3, weight: 1, organ: 1, kit: 'drive', crash: 'ff', run: ['vlaspic:64', 'vlnspic:74:.5'], who: E.WHO.all }) },
    ],
  });
}
})();
