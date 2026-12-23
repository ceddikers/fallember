'use strict';
// BOSS · THE CLIMBER (plan 72, step 7, 2026-12-23). Two songs on one walking tune, in seven: step, step, and then a longer one, as somebody walks with
// far too much on their back. It never quite sits still.
//   boss-climber    "One More Time"        a clarinet and plucked strings, a wood block and a frame drum; then fiddles; then the horns. In the middle they
//                                          whistle First Light to themselves over a slow piano: it's what everybody on the stair has in their head.
//   boss-climber-2  "Nothing to Carry"     from the pack coming off: the same tune a step up and as fast again, with everybody on it.
// D major, 7/8, 132 bpm; E major, 7/8, 178 bpm.
(() => {
const E = Epic, H = House, { seq, hit, impact } = Mu, { prog } = H, L = E.LIGHT[14], B = { barLen: 14 };
const CH = 'D D/F# G A Bm G A A7 D D/F# G B7 Em A7 D D';
const TUNE = 'A4.4 D5.4 F#5.4 E5.2 | D5.4 A4.4 B4.2 A4.4 | B4.4 D5.4 G5.4 F#5.2 | E5.8 r.2 E5.2 F#5.2 | F#5.4 B5.4 A5.4 F#5.2 | G5.4 D5.4 E5.2 D5.4 | C#5.4 E5.4 A5.4 G5.2 | F#5.4 E5.6 C#5.4 | '
  + 'A4.4 D5.4 F#5.4 E5.2 | D5.4 A5.4 F#5.2 A5.4 | B5.4 G5.4 D5.4 G5.2 | F#5.4 D#5.4 B4.2 D#5.4 | E5.4 G5.4 B5.4 A5.2 | G5.4 E5.4 C#5.2 E5.4 | D5.8 A4.6 | D5.8 r.6';
// the answer: looking up at how much of it is left
const CH2 = 'Bm F#m G D/F# Em Bm/D G A', ANS = 'F#5.8 B5.6 | A5.8 C#5.6 | B4.4 D5.4 G5.6 | F#5.10 D5.4 | E5.8 G5.6 | F#5.8 D5.6 | B5.4 A5.4 G5.6 | A5.8 E5.6<';
// and then up it, a stair at a time
const CH3 = 'G A Bm C G/B A/C# D E7', UPS = 'B4.4 D5.4 G5.6 | C#5.4 E5.4 A5.6 | D5.4 F#5.4 B5.6 | E5.4 G5.4 C6.6 | G5.4 B5.4 D6.6 | A5.4 C#6.4 E6.6 | F#5.4 A5.4 D6.6 | G#5.4 B5.4 E6.6<';
const STEP = 'R...r...r.....|R...r...r...r.', TRUDGE = 'R..rr...R..r..', RUN2 = 'R.rrR.r.R.rr.r', soft = { brass: 0, timp: 0, rv: 0.6, soft: 1, bow: 0, crash: 0 };
// the feet: plucked low strings on the two steps, and the long one with a second hop in it
const feet = (P, v = 1) => [...H.drive(P, 'vcpizz', 0, 'R...5...R..5..', { lo: 38, dyn: 'f', v }), ...H.block(P, 'harp', 0, '..5...5...5.4.', { mid: 62, dyn: 'mf', v: 1.1 * v, attack: 0.002, gate: 0.6, release: 0.3 })];
const act = (ch, tune, tr, o) => { const P = prog(ch, { tr, barLen: 14 }); return [...E.bed(P, { lh: 0, ...o }), ...feet(P, o.wv || 1), ...E.play(tune, o.who, { tr, bl: 14, dyn: o.dyn }), ...(o.keys ? H.grand(tune, P, 0, { tr, oct: -1, v: 0.8 }) : [])]; };
SONGS['boss-climber'] = E.song({
  title: 'BOSS · THE CLIMBER', name: 'One More Time', info: 'D major, First Light in D · 7/8 · 132 bpm · clarinet and plucked strings, then fiddles, then horns, with First Light whistled in the middle',
  bpm: 132, barLen: 14, cut: false, gain: 0.8, p2: 'boss-climber-2',
  sections: [
    { name: 'ONE FOOT', bars: 4, build: () => { const P = prog('D D G A', B); return [...feet(P, 1.1), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mp' }), ...E.play('r.14 | r.10 A4.2 B4.2 | D5.4 B4.4 D5.4 E5.2 | F#5.4 E5.6 C#5.4', 'clar*1.3', { bl: 14, dyn: 'f' })]; } },
    { name: 'AND THEN THE OTHER', bars: 16, build: () => act(CH, TUNE, 0, { who: 'clar*1.5', riff: STEP, ...soft, kit: 'pulse', kv: 0.5, dyn: 'f' }) },
    { name: 'HOW MUCH IS LEFT', bars: 8, build: () => act(CH2, ANS, 0, { who: 'oboe*1.2 vln*.6 vla*.7', riff: STEP, ...soft, bow: 1, wave: 62, kit: 'light', kv: 0.7, dyn: 'f' }) },
    { name: 'COMPANY', bars: 16, build: () => [...act(CH, TUNE, 0, { who: E.WHO.strings + ' clar*.9 flute+1*.5', riff: TRUDGE, brass: 0, kit: 'drive', crash: 'f', fill: true, keys: 1 }), hit('crash', 1, 8, 0, 'f', B)] },
    { name: 'UP', bars: 8, build: () => act(CH3, UPS, 0, { who: 'horn-1*1.2 vln vla-1', riff: TRUDGE, weight: 1, wave: 62, kit: 'drive', crash: 'f', fill: true, keys: 1 }) },
    // a rest on the way: they whistle it to themselves
    { name: 'A REST ON THE WAY', bars: 8, bpm: 100, slow: [90, 1.4], build: () => { const P = prog(L.TP.replace('Bb/D', 'Bb'), { tr: -1, barLen: 14 }); return [...E.calm(P, L.T, { who: 'whistle', tr: -1, roll: 0 }), ...H.pad(P, 'vc', 0, { mid: 50, dyn: 'p', attack: 0.7, release: 1 }), hit('timproll', 0, 7, 0, 'mf', B)]; } },
    { name: 'ONE MORE TIME', bars: 16, build: () => [...act(CH, TUNE, 0, { who: 'horn-1*1.1 ' + E.WHO.strings + ' flute+1*.7', riff: TRUDGE, weight: 1, kit: 'drive', crash: 'ff', fill: true, keys: 1, run: 'vlaspic:62' }), hit('crash', 1, 8, 0, 'ff', B)] },
  ], loop: 1,
});
SONGS['boss-climber-2'] = E.song({
  title: 'BOSS · THE CLIMBER, PACK OFF', name: 'Nothing to Carry', info: 'E major, First Light in E · 7/8 · 178 bpm · the walking tune at a run, with the whole orchestra on it',
  bpm: 178, barLen: 14, cut: false, gain: 0.8, rise: { bars: 2, build: () => Mu.rise('E2', 2, B) },
  sections: [
    { name: 'DOWN IT GOES', bars: 4, build: () => { const P = prog('D C G/B A', { tr: 2, barLen: 14 }); return [...impact('E2', 0, { ...B, v: 1 }), ...E.bed(P, { lh: 0, riff: RUN2, weight: 1, kit: 'drive', crash: 'ff', fill: true, run: 'vlaspic:62' }), ...feet(P, 1.1), ...E.play('A5.8 F#5.6 | G5.8 E5.6 | B5.8 G5.6 | A5.4 B5.4 C#6.6<', 'vln vln+1*.6 horn-1', { tr: 2, bl: 14 })]; } },
    { name: 'AT A RUN', bars: 16, build: () => [...act(CH, TUNE, 2, { who: E.WHO.strings + ' horn-1 flute+1*.6', riff: RUN2, brass: 0, weight: 1, kit: 'drive', crash: 'ff', fill: true, keys: 1, run: 'vlaspic:63' }), hit('crash', 1, 8, 0, 'f', B)] },
    { name: 'THE LAST FLIGHT BUT ONE', bars: 8, build: () => act(CH2, ANS, 2, { who: 'tpt-1 horn-1*1.2 vln*.9 oboe*.6', riff: RUN2, weight: 1, wave: 64, kit: 'drive', crash: 'ff', fill: true, keys: 1 }) },
    { name: 'THREE AT A TIME', bars: 8, build: () => act(CH3, UPS, 2, { who: E.WHO.brass + ' vln vln-1*.7', riff: RUN2, weight: 1, kit: 'drive', crash: 'ff', fill: true, keys: 1, run: ['vlaspic:63', 'vlnspic:73:.5'] }) },
    // still whistling it, out of breath, with the feet going under it
    { name: 'STILL WHISTLING', bars: 8, bpm: 150, build: () => { const P = prog(L.TP.replace('Bb/D', 'Bb'), { tr: 1, barLen: 14 }); return [...seq('f ' + L.T, 'whistle', 0, { ...B, tr: 1, attack: 0.05, release: 0.5, vib: 8, v: 1.3 }), ...feet(P, 1), ...H.pad(P, 'vla', 0, { mid: 58, dyn: 'mp', attack: 0.5, release: 0.8 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mp' }), hit('timproll', 0, 6, 0, 'mf', B), hit('timproll', 0, 7, 0, 'f', B)]; } },
    { name: 'NOTHING TO CARRY', bars: 16, build: () => [...act(CH, TUNE, 2, { who: E.WHO.all, riff: RUN2, weight: 1, kit: 'drive', crash: 'ff', fill: true, keys: 1, run: ['vlaspic:64', 'vlnspic:74:.5'] }), hit('crash', 1, 8, 0, 'ff', B),
      ...H.sing('ff F#5.14 | F#5.14 | G5.14 | E5.14 | F#5.14 | D5.14 | E5.14 | E5.14 | F#5.14 | F#5.14 | G5.14 | F#5.14 | G5.14 | E5.14 | F#5.14 | F#5.14', prog(CH, { tr: 2, barLen: 14 }), 0, { tr: 2, barLen: 14, parts: 2, vow: 'a' })] },
  ],
});
})();
