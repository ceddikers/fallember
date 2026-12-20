'use strict';
// BOSS · THE RIVAL, duel 3 (plan 54, sections 1 and 6): the bridge at the top of the stair. Written 2026-12-19. The titles are stand-ins; the user names things.
//   boss-rival-c    "Turn Round" (stand-in). Round 1. His tune from Crossed Blades (js/songs/boss-rival.js), slower, in C minor, 126: on the piano alone, then on one violin.
//                   First Light is under it the whole time, in the cellos, in E-flat, its own key, and it never changes speed. He isn't showing off, so no brass and no organ.
//                   ACROSS THE BLADES is his call and answer for one violin and the piano, over First Light's four notes on every chord. HE WON'T SAY WHY is slow: the violin
//                   has his line and a cello has First Light whole, in the minor. Then the same a step up, in D minor.
//   boss-rival-c-2  "Through the Clouds" (stand-in). Rounds 2 and 3, E minor (the key duel 1 started in), 176. Its rise is the bridge falling; the first beat is the landing.
//                   His tune with everybody; TWO VIOLINS: the violins have his tune and one violin over them has First Light, both whole, at once; his call and answer;
//                   LOCKED; First Light in G with the choir; a breath; a climb; then both tunes with the whole orchestra in F-sharp minor, twice.
//   rival-rest      "Small Fire" (stand-in). After One Cut, which has no music. First Light, eight bars, one piano, once. It stops on the fourth chord and not on home.
// How the two tunes fit: over the chords in K his tune and First Light can both be played whole. Only his seventh bar changes: there he goes with First Light, a third under it.
(() => {
const E = Epic, H = House, { seq, arp, drums, hit, impact, rise } = Mu, { prog } = H, L = E.LIGHT[16];
// from js/songs/boss-rival.js: his chords, his tune, the call and the answer, the two low rhythms
const A = 'Em C Am B7 Em C F B7', HIS = 'B4.6 G4.2 E4.8 | E4.4 G4.4 C5.8 | C5.6 B4.2 A4.4 E4.4 | D#5.12 F#4.4 | G5.6 F#5.2 E5.8 | E5.4 G5.4 B5.8 | A5.6 G5.2 F5.4 C5.4 | B4.12 D#5.4';
const B = 'Am B7 Em C Am B7 C B7';
const CALL = 'A5.2 B5.2 C6.4 r.8 | B5.2 C6.2 D#6.4 r.8 | E6.2 D6.2 B5.4 r.8 | C6.2 B5.2 G5.4 r.8 | A5.2 B5.2 C6.4 r.8 | D#6.2 E6.2 F#6.4 r.8 | G5.4 F#5.4 E5.8 | D#5.16';
const BACK = 'r.8 E5.2 F#5.2 A5.4 | r.8 F#5.2 B4.2 D#5.4 | r.8 G5.2 F#5.2 E5.4 | r.8 E5.2 D5.2 C5.4 | r.8 C5.2 E5.2 A5.4 | r.8 B5.2 A5.2 F#5.4 | r.8 C6.4 B5.4 | B4.16';
const STEEL = 'R..rR..rR..rR.rr', BLOWS = 'R...r...R..R..r.|R...r...R..R.rrr';
// new here. K: the chords both tunes fit (written in E minor, with First Light in G). WITH: his tune as he plays it against First Light
const K = 'Em7 Cadd9 Am7 Baug Am7 Dadd9,G/D Cmaj7,Em/B B7';
const WITH = HIS.replace('A5.6 G5.2 F5.4 C5.4', 'G5.6 F#5.2 E5.4 B4.4');
const light = (who, tr, o = {}) => E.play(o.line || L.T, who, { tr: tr + 4, dyn: o.dyn || 'ff' });
// First Light's four notes on each chord of the call and answer, for the cellos
const EMB = 'C4.4 B3.2 A3.2 E3.8 | D#4.4 C4.2 B3.2 F#3.8 | G3.4 F#3.2 E3.2 B2.8 | E4.4 D4.2 C4.2 G3.8 | C4.4 B3.2 A3.2 E3.8 | D#4.4 C4.2 B3.2 F#3.8 | E4.4 D4.2 C4.2 G3.8 | F#3.16';
const COLD = 'R.....r.R.....r.', STEADY = 'R..r..r.R..r..r.';

// ---------------------------------------------------------------- part 1, on the bridge
// his tune over First Light. o.tune(P): who has his tune; o.under: who has First Light
const bridge = (tr, o) => { const P = prog(K, { tr }); return [
  ...E.bed(P, { riff: o.riff || COLD, rv: o.rv || 0.6, brass: 0, timp: o.timp || 0, lh: 0, bow: 0, wave: o.wave, run: o.run, kit: o.kit || 'pulse', crash: o.crash || 0, fill: o.fill, soft: 1 }),
  ...light(o.under || 'vc-2*1.6', tr, { dyn: 'f' }), ...o.tune(P),
]; };
// blades locked: the violin calls, the piano answers. end: the last bar turns for home
const locks = (tr, o = {}) => {
  const P = prog(o.end ? B.replace(/B7$/, 'B7,A7') : B, { tr }), c = o.end ? CALL.replace('D#5.16', 'D#5.8 C#5.8') : CALL, b = o.end ? BACK.replace('B4.16', 'B4.8 A4.8') : BACK, e = o.end ? EMB.replace('F#3.16', 'F#3.8 E3.8') : EMB;
  return [
    ...E.bed(P, { riff: STEADY, rv: o.rv || 0.7, brass: 0, timp: o.timp || 0, lh: 0, bow: 0, wave: 61, kit: o.kit || 'light', crash: o.crash || 0, fill: true, soft: 1 }),
    ...H.solo('ff ' + c, 0, { tr, v: 1.3 }), ...(o.more ? E.play(c, 'vln*.55 flute*.5', { tr }) : []),
    ...H.grand(b, P, 0, { tr, oct: -1, v: 0.9 }), ...E.play(b, o.more ? 'horn-1*.8 vla-1' : 'horn-1*.5', { tr }), ...E.play(e, 'vc*1.5', { tr, dyn: 'f' }),
  ];
};
const SLOW = 'Cm Gm/Bb Ab Fm Dh7 Gm Cm/Eb G7';
// First Light in C minor, whole, and the line he plays over it
const DARK = 'Eb5.4 D5.2 C5.2 G4.8 | D5.4 C5.2 Bb4.2 G4.8 | C5.4 Bb4.2 Ab4.2 Eb5.6 D5.2 | C5.12> r.4 | F5.4 Eb5.2 D5.2 Ab4.8 | Bb4.4 C5.2 D5.2 G5.8 | Eb5.6 D5.2 C5.4 G4.4 | B4.16<';
const OVER = 'G5.6 Eb5.2 C5.8 | G4.4 Bb4.4 D5.8 | Eb5.6 D5.2 C5.4 Ab4.4 | Ab4.12 C5.4 | C5.6 Ab4.2 F4.8 | D5.4 Bb4.4 D5.8 | G5.6 F5.2 Eb5.4 C5.4 | G4.12 D5.4';
SONGS['boss-rival-c'] = E.song({
  title: 'BOSS · THE RIVAL · DUEL 3', name: 'Turn Round', info: 'C minor, then D minor · 4/4 · 126 bpm · a piano and one violin with his tune, First Light in the cellos under all of it, no brass · part 2: Through the Clouds',
  bpm: 126, p2: 'boss-rival-c-2', gain: 0.85,
  sections: [
    { name: 'THE LAST BRIDGE', bars: 4, bpm: 76, slow: [52, 1.6], build: () => { const P = prog('Cm Cm/Bb Fm G7'); return H.hush([
      ...seq('mf G4+G3.6 Eb4+Eb3.2 C4+C3.8', 'piano', 0, { release: 1.4 }), ...H.solo('f Eb4.4 D4.2 C4.2 G3.8', 1, { inst: 'vc', v: 1.7 }), ...H.solo('f Ab5.6 G5.2 F5.4 C5.4 | B4.16>', 2),
      ...H.solo('mf D4.4 C4.2 B3.2 G3.8', 3, { inst: 'vc', v: 1.5 }), ...H.low(P, 'piano', 0, { lo: 28, dyn: 'mf', release: 1.2 }).filter(e => e.t >= 16), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p', attack: 0.5 }),
      hit('timproll', 0, 2, 8, 'mp'), hit('cym', 0, 3, 0, 'mp')], 60); } },
    { name: 'TURN ROUND', bars: 8, build: () => bridge(-4, { wave: 60, tune: P => H.grand(WITH, P, 0, { tr: -4, v: 0.85 }) }) },
    { name: 'ONE VIOLIN', bars: 8, build: () => bridge(-4, { riff: STEADY, kit: 'light', fill: true, run: ['piano:62:.6'], under: 'vc-2*1.6 vla-1', tune: () => H.solo('ff ' + WITH, 0, { tr: -4, oct: 1, v: 1.25 }) }) },
    { name: 'ACROSS THE BLADES', bars: 8, build: () => locks(-4) },
    { name: "HE WON'T SAY WHY", bars: 8, bpm: 76, slow: [112, 1.5], build: () => E.calm(prog(SLOW), OVER, { under: [DARK, 'vc', -1], heart: 1 }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 2).filter(e => !/^(tpt|tbn|tuba|organ|organped|tbnstac|tubastac)$/.test(e.inst)) },
    { name: 'TURN ROUND, IN D MINOR', bars: 8, build: () => bridge(-2, { riff: STEADY, rv: 0.9, timp: 1, kit: 'drive', crash: 'f', run: ['vlaspic:62:.7'], under: 'vc-2*1.6 vla-1 horn-2*.6',
      tune: P => [...E.play(WITH, 'svln*1.3 vln+1*.5', { tr: -2 }), ...H.grand(WITH, P, 0, { tr: -2, v: 0.9 })] }) },
    { name: 'ACROSS THE BLADES, HIGHER', bars: 8, build: () => locks(-2, { end: 1, more: 1, rv: 0.9, timp: 1, kit: 'drive', crash: 'f' }) },
  ],
});

// ---------------------------------------------------------------- part 2, inside the storm
const his = (tr, o) => { const P = prog(A, { tr }); return [...E.bed(P, { riff: STEEL, lh: 0, run: ['piano:65:.75'], kit: 'drive', ...o }), ...E.play(HIS, o.who, { tr })]; };
const trade = (tr, o = {}) => { const P = prog(B, { tr }); return [
  ...E.bed(P, { riff: BLOWS, run: ['piano:65:.75'], lh: 0, bow: 0, weight: o.organ, kit: 'drive', fill: true, ...o }), ...E.play(CALL, 'vln-1 vln*.8 vla-1*1.2 flute*.7', { tr }), ...E.play(BACK, 'horn-1 tpt-1*.9 tbn-2*.9 vc-2', { tr }), ...E.play(CALL, 'piano piano-1*.8', { tr }), ...E.play(BACK, 'piano-1 piano-2*.8', { tr }),
  ...H.hammer(P, 0, '9.......9.......', { v: 0.7 }), hit('crash', 1, 4, 0, 'f'),
]; };
// both tunes, whole, with everybody: his is the brass's, the cellos' and the piano's left hand; First Light is the violins'. end: the last bar turns for E minor
const against = (tr, o = {}) => {
  const P = prog(o.end ? K.replace(/B7$/, 'B7,A7') : K, { tr }), h = o.end ? WITH.replace('B4.12 D#5.4', 'B4.8 C#5.8') : WITH, l = o.end ? L.T.replace('D5.16<', 'D5.8 Eb5.8<') : L.T;
  return [
    ...E.bed(P, { riff: STEEL, lh: 0, weight: 1, organ: 1, kit: 'drive', crash: 'ff', run: ['piano:66:.7', 'vlaspic:63'], ...o }),
    ...E.play(h, 'horn-1*1.1 tpt-1 tbn-2*.9 vc-1 vla-1*1.2', { tr }), ...H.grand(h, P, 0, { tr, oct: -1 }),
    ...light('vln*1.1 vln+1*.75 flute+1*.6 oboe*.7', tr, { line: l }), hit('crash', 1, 4, 0, 'f'),
  ];
};
// the bridge coming down: the violins fall three octaves while everything under them rises
const FALL = (() => { const out = []; let m = 88; while (m >= 55) { if ([4, 6, 7, 9, 11, 0, 2].includes(m % 12)) out.push(m); m--; } return out; })();
SONGS['boss-rival-c-2'] = E.song({
  title: 'BOSS · THE RIVAL · DUEL 3 · PART 2', name: 'Through the Clouds', info: 'E minor, G major, then F-sharp minor · 4/4 · 176 bpm · his tune and First Light against each other: two violins, then the whole orchestra · choir in three places',
  bpm: 176, cut: false, gain: 0.68,
  rise: { bars: 2, build: () => [...rise('E2', 2), ...Array.from({ length: 32 }, (_, i) => ({ t: i, inst: 'vlnspic', m: FALL[Math.floor(i * FALL.length / 32)], len: 1, v: 0.5 + 0.5 * i / 32, swell: 0, o: {} })),
    ...seq('f B4.6 G4.2 E4.8 | mf B3.16<', 'horn', 0, { attack: 0.05, release: 0.4 }), hit('timproll', 1, 1, 0, 'ff')] },
  sections: [
    { name: 'THE LANDING', bars: 2, build: () => { const P = prog('Em F,B'); return H.hush([...impact('E1', 0, { v: 1.2 }), ...H.sing('ff G5.16 | F5.8 F#5.8', P, 0, { parts: 3, vow: 'a' }), ...H.run(prog('Em Em'), 'piano', 0, { mid: 66, dyn: 'ff' }), ...H.hammer(P, 0, '9...............|9..9..9.99999999', { v: 0.9 }), ...H.riff(P, 0, 'R.......R..R..R.|R..R..R.RRRRRRRR'), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'ff' }), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'ff', release: 0.2 }), hit('timproll', 1, 1, 0, 'ff')], 30); } },
    { name: 'INSIDE THE STORM', bars: 8, build: () => [...his(0, { who: E.WHO.brass + ' vla-1*1.2 vln-1 vc-1', weight: 1, crash: 'ff' }), ...H.grand(HIS, prog(A), 0, { oct: -1 }), ...H.hammer(prog(A), 0, '9...............|................', { v: 0.8 })] },
    { name: 'TWO VIOLINS', bars: 8, build: () => { const P = prog(K); return [...E.bed(P, { riff: STEEL, lh: 0, run: ['piano:60:.7'], kit: 'drive', fill: true, crash: 'f' }), ...E.play(WITH, 'vln*.8 vc-1*.9', {}), ...H.solo('ff ' + L.T, 0, { tr: 4, v: 1.5 }), ...E.play(L.T, 'flute*.45', { tr: 4 })]; } },
    { name: 'NO QUARTER', bars: 8, build: () => trade(0, { organ: 1 }) },
    // blades locked, pushed up a step at a time, and the last chord is the door to G
    { name: 'LOCKED', bars: 4, build: () => { const P = prog('Bb B C D7'), N = 'D5.16 | D#5.16 | E5.16 | F#5.16<'; return H.hush([...E.play(N, 'vln vln+1*.6 vla-1*1.3 horn-1 tpt-1 tbn-2'), ...H.hammer(P, 0, '9..9..9..9..9.9.|9..9..9..9..9.9.|9.9.9.9.9.9.9.9.|9.9.9.9.99999999', { v: 0.9 }), ...H.riff(P, 0, 'R..R..R..R..R.R.|R..R..R..R..R.R.|R.R.R.R.R.R.R.R.|R.R.R.R.RRRRRRRR'), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'ff' }), ...H.kit('march', 0, 4, { fill: true }), hit('timproll', 1, 2, 0, 'ff')], 60); } },
    { name: 'FIRST LIGHT', bars: 8, build: () => { const P = prog(L.TP, { tr: 4 }); return [...impact('G1', 0, { v: 0.8 }), ...E.bed(P, { riff: 'R..r..R.R..r..r.', brass: 0, wave: 64, weight: 1, organ: 1, kit: 'drive', fill: true, crash: 'ff' }), ...E.play(L.T, E.WHO.all.replace('horn-1', 'horn').replace('tpt-1', 'tpt'), { tr: 4 }), ...H.grand(L.T, P, 0, { tr: 4 }), ...H.sing('ff ' + L.T, P, 0, { tr: 4, oct: -1, parts: 2, vow: 'ao' })]; } },
    { name: 'A BREATH', bars: 4, bpm: 92, slow: [48, 1.4], build: () => E.calm(prog('Em C Am B7'), 'B4.6 G4.2 E4.8 | E5.4 G5.4 C5.8 | C5.6 B4.2 A4.8 | D#5.16<', { who: 'piano', heart: 1, under: ['G3.4 F#3.2 E3.2 B2.8 | E3.4 D3.2 C3.2 G2.8 | A3.8 C4.8 | F#3.8 B3.8<', 'vc', 0] }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('half', 6) },
    { name: 'AGAINST EACH OTHER', bars: 8, build: () => against(2) },
    { name: 'TO THE LAST CUT', bars: 8, build: () => [...against(2, { end: 1, fill: true, run: ['piano:66:.7', 'vlaspic:63', 'vlnspic:74:.5'] }), ...H.sing('ff G4.16 | G4.8 E4.8 | E4.16 | D#4.16 | E4.8 G4.8 | F#4.8 G4.8 | G4.8 G4.8 | F#4.8 E4.8<', prog(K.replace(/B7$/, 'B7,A7'), { tr: 2 }), 0, { tr: 2, oct: 1, parts: 2, vow: 'ao' }), hit('gong', 1, 0, 0, 'f')] },
  ],
});

// ---------------------------------------------------------------- the two embers in one sword (js/rival3-rest.js): both tunes at once, home in G, once
SONGS['rival-catch'] = E.song({
  title: 'HIS SWORD', name: 'Both of Them', info: 'E minor into G major · 4/4 · 176 bpm · the rival\'s tune and First Light together, whole orchestra · plays once, as the sword lights',
  bpm: 176, gain: 0.72, loop: 0, once: true, cut: true, hard: true, out: 2,
  sections: [
    { name: 'BOTH OF THEM', bars: 8, build: () => [...impact('E2', 0, { v: 1 }), ...against(0)] },
    { name: 'HOME', bars: 4, build: () => { const P = prog('G G G G'); return H.hush([...impact('G1', 0, { v: 1 }), ...E.play('G5.16 | G5.16 | G5.16>', 'vln vln+1*.6 vla-1 horn-1 tpt-1 tbn-2'), ...H.sing('ff G5.16 | G5.16>', P, 0, { parts: 3, vow: 'a' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f' }).filter(e => e.t < 32), hit('crash', 1, 0, 0, 'ff'), hit('timproll', 0, 0, 0, 'f')], 44); } },
  ],
});

// ---------------------------------------------------------------- after One Cut
const REST = ['Eb2 Bb2 Eb3 G3 Bb3', 'D2 Bb2 D3 F3 Bb3', 'C2 G2 Eb3 G3 Bb3', 'Ab2 Eb3 Ab3 C4 Eb4', 'F2 C3 F3 Ab3 C4', 'Bb2 F3 Bb3 D4 F4', 'G2 Eb3 G3 Bb3 Eb4'];
const hand = (e, i) => ({ ...e, o: { ...e.o, release: 1.4, late: 0.012 + Math.random() * 0.016 } });
SONGS['rival-rest'] = H.song({
  title: 'AFTER THE DUEL', name: 'Small Fire', info: 'E-flat major · 4/4 · 58 bpm · First Light on one piano, eight bars · plays once and stops on the fourth chord',
  bpm: 58, loop: 0, once: true, big: 0, in: 0.4, out: 3, gain: 1.5,
  mix: { grand: 0.62, grandf: 0.62 },
  sections: [
    { name: 'SMALL FIRE', bars: 8, slow: [96, 1.7], build: () => [
      ...arp(REST, [0, 1, 2, 3, 4, 3, 2, 1], 'grand', 0, { every: 2, dyn: 'p', hold: 5, acc: [1.2, 0.8, 0.85, 0.9, 0.95, 0.9, 0.85, 0.8], release: 1.2 }),
      ...seq('p Ab2.16 Eb3.14 Bb3.12 C4.10', 'grand', 7, { release: 3 }).map((e, i) => ({ ...e, t: 7 * 16 + i * 2, len: 16 - i * 2 })),
      ...seq('mp G5.4 F5.2 Eb5.2 Bb4.8 | F5.4 Eb5.2 D5.2 Bb4.8 | mf Eb5.4 D5.2 C5.2 G5.6 F5.2 | Eb5.12> r.4 | mf Ab5.4 G5.2 F5.2 C5.8 | D5.4 Eb5.2 F5.2 Bb5.8 | mp G5.6 F5.2 Eb5.4 Bb4.4 | p C5.16>', 'grandf', 0, { release: 1.6 }).map(hand),
    ] },
  ],
});
})();
