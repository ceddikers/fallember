'use strict';
// BOSS · THE SECRET BOSS (plan 51, step 8), 2026-12-14. Four songs, one for each form, in the house style (js/songs/house.js; docs/plan/09-music.md, section 7).
// HIS TUNE IS FIRST LIGHT, the game's own theme, on his own whistle (tools/mkwhistle.py). He shouldn't know it and nobody asks him. The notes stay the
// same in all four songs; what is put under them changes:
//   1 "Hands in His Pockets": nothing. The whistle, and a slow drum.
//   2 "One Hand": G minor under it. A bass, drums, the piano and the violins.
//   3 "Both Hands": C minor under the same notes. Horns, and the tune keeps changing instrument in the middle of itself, as the metal does.
//   4 "Everything": both of those, and in the end E flat, the key it was written in.
// HE NEVER PLAYS THE LAST NOTE. Every time the tune gets there everybody stops and there is a hole where it should be (HOLE). It lands once, at the end
// of FIRST LIGHT in the fourth song. Form 4's ending (js/foes/nobody4-end.js) stops a note early too.
// He has two tunes of his own over the same chords: STRUT (over song 2's) and HANDS (over song 3's). In song 4 the strut and First Light go at once.
(() => {
const { seq, drums, hit, impact } = Mu, H = House, { prog } = H;
const VLN = { attack: 0.05, release: 0.4, vib: 12 }, HRN = { attack: 0.05, release: 0.4, vib: 6 }, PNO = { release: 1.1 }, WH = { attack: 0.04, release: 0.22, vib: 11, vibRate: 5.2, solo: 1 };

// First Light, with a lean in its walk: threes and twos. The fourth bar is empty: the note he doesn't play
const LA = 'G5.3 F5.3 Eb5.2 Bb4.8 | F5.3 Eb5.3 D5.2 Bb4.8 | Eb5.3 D5.3 C5.2 G5.6 F5.2 | r.16';
const LB = 'Ab5.3 G5.3 F5.2 C5.8 | D5.3 Eb5.3 F5.2 Bb5.8 | G5.6 F5.2 Eb5.4 C5.4 | D5.10 r.6', LIT = LA + ' | ' + LB;
const G1 = 'Gm Bb Cm D', G2 = 'Ab Bb Cm D', GM = G1 + ' ' + G2;          // song 2's floor under it
const C1 = 'Cm Gm Ab G', C2 = 'Fm Bb Cm/Eb G', CM = C1 + ' ' + C2;         // song 3's
// his two tunes, about two notes a second
const STRUT = 'D5.6 Bb4.2 G4.8 | F5.6 D5.2 Bb5.8 | G5.8 Eb5.4 C5.4 | D5.6 F#5.6 A5.4 | C6.6 Ab5.6 Eb5.4 | D6.6 Bb5.6 F5.4 | Eb6.6 D6.2 C6.4 G5.4 | F#5.8 D5.8';
const STRUTL = 'Bb4.8 G4.8 | F4.8 D4.8 | Eb4.8 G4.8 | F#4.8 A4.8 | Ab4.8 C5.8 | Bb4.8 D5.8 | C5.8 Eb5.8 | D5.8 A4.8';
const HANDS = 'C6.8 Bb5.4 G5.4 | Bb5.6 G5.6 D5.4 | C5.6 Eb5.8 Ab5.2 | G5.8 B4.4 D5.4 | Ab5.6 F5.6 C6.4 | Bb5.6 D6.6 F5.4 | Eb6.6 D6.6 C6.4 | B5.8 G5.8';
const HANDSL = 'Eb4.8 G4.8 | D4.8 G4.8 | Ab4.8 C5.8 | B4.8 G4.8 | Ab4.8 C5.8 | D5.8 Bb4.8 | C5.8 G4.8 | B4.8 D5.8';
const LEAN = 'R..r..R.R..r..R.', STEP = '9..5..7.9..5..7.';
// everybody stops for the end of bar n (from 0): the hole where the note should be
const HOLE = (list, n, from = 0, len = 12) => [...H.hush(list, n * 16 + from, n * 16 + from + len)];

// his own tunes: violins in two octaves and the piano an octave under them (they go up to E flat, too high for a piano in octaves)
const tune = (line, P, tr = 0) => [...H.lead(line, P, 0, { tr, piano: 0 }), ...H.grand(line, P, 0, { tr, oct: -1 })];
// his step: the drum on one and three, a boot on the beats between
const walk = (bar, bars, v = 1) => [...drums('6.......4.......', 'odaiko', bar, bars, { v: 1.2 * v }), ...drums('5.......3.......', 'bdrum', bar, bars, { v: 1 * v }), ...drums('....2.......2...', 'taiko', bar, bars, { v: 0.9 * v })];
const whistle = (line, bar, o = {}) => seq('f ' + line, 'whistle', bar, { ...WH, ...o });

SONGS['boss-nobody'] = H.song({
  title: 'BOSS · THE SECRET BOSS', name: 'Hands in His Pockets', info: 'First Light, whistled · 4/4 · 88 bpm · a whistle and a slow drum, and nothing else',
  bpm: 88, loop: 1, hard: true, cut: true, mix: H.MIX, gain: 0.95,
  sections: [
    { name: 'HIS FEET', bars: 2, build: () => walk(0, 2) },
    { name: 'THE WHISTLE', bars: 10, build: () => [...HOLE(walk(0, 4), 3), ...walk(4, 6), ...whistle(LA, 0), ...whistle(LB, 5)] },
    { name: 'WALKING', bars: 3, build: () => walk(0, 3, 0.85) },
    // the first line again, and he gets bored half way along it
    { name: 'NEVER MIND', bars: 7, build: () => [...HOLE(walk(0, 7), 2, 4, 20), ...whistle('G5.3 F5.3 Eb5.2 Bb4.8 | F5.3 Eb5.9 r.4', 0), ...whistle('Eb5.3 D5.3 C5.2 G5.6/ F5.2', 4), hit('rin', 1, 5, 0, 'mp')] },
  ],
});

// the low end of songs 2 to 4. o.big: everybody
const floor = (P, o = {}) => [
  ...(o.big ? H.riff(P, 0, LEAN, { piano: 0 }) : [...H.drive(P, 'cbspic', 0, 'R.....r.R...r...', { lo: 28 }), ...H.drive(P, 'vcspic', 0, LEAN, { lo: 40, dyn: 'mf' })]), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mf' }),
  ...H.roll(P, 'piano', 0, { dyn: 'f', lo: 34, release: 0.5 }), ...H.run(P, 'vlaspic', 0, { dyn: o.big ? 'f' : 'mf', mid: 62 }), ...(o.big ? [...H.low(P, 'organped', 0, { dyn: 'f', lo: 28, release: 0.25 }), ...H.pad(P, 'organ', 0, { dyn: 'mf', mid: 62, release: 0.25 })] : []),
  ...H.kit(o.kit || 'drive', 0, P.bars, { fill: o.fill, crash: o.crash }),
];

SONGS['boss-nobody-2'] = H.song({
  title: 'BOSS · THE SECRET BOSS · ONE HAND', name: 'One Hand', info: 'G minor · 4/4 · 138 bpm · the whistle with a bass and drums under it, then piano and violins; it slows down once',
  bpm: 138, loop: 1, hard: true, cut: true, mix: H.MIX, gain: 0.85,
  sections: [
    { name: 'A BASS', bars: 4, build: () => { const P = prog('Gm Gm Gm D'); return HOLE([...H.drive(P, 'cbspic', 0, LEAN, { lo: 28 }), ...H.drive(P, 'vcspic', 0, LEAN, { lo: 40, dyn: 'mf' }), ...H.drive(P, 'piano', 0, LEAN, { lo: 28, dyn: 'mf', release: 0.35, hold: 1.6 }), ...H.kit('pulse', 0, 2, { crash: 0 }), ...H.kit('light', 2, 2, { crash: 'mf', fill: true })], 3, 12, 4); } },
    { name: 'THE WHISTLE', bars: 8, build: () => { const P = prog(GM); return HOLE([...whistle(LIT, 0), ...H.drive(P, 'cbspic', 0, LEAN, { lo: 28 }), ...H.drive(P, 'vcspic', 0, LEAN, { lo: 40, dyn: 'mf' }), ...H.drive(P, 'piano', 0, LEAN, { lo: 28, dyn: 'mf', release: 0.35, hold: 1.6 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mp' }), ...H.pad(P, 'vla', 0, { mid: 60, dyn: 'p', swell: 1 }).filter(e => e.t >= 64), ...H.kit('light', 0, 8, { fill: true, crash: 0 })], 3, 2, 12); } },
    // the piano takes it off him, in octaves, and the violins answer in the bars he leaves empty
    { name: 'THE PIANO TAKES IT', bars: 8, build: () => { const P = prog(GM); return HOLE([...H.grand(LIT, P, 0), ...seq('f ' + LIT, 'vla', 0, { ...VLN, oct: -1 }), ...floor(P, { kit: 'drive', fill: true, crash: 'f' }), ...seq('f r.16 | r.16 | r.16 | r.4 D5.4 F#5.4 A5.4 | C5.16 | F5.8 D5.8 | Eb5.8 G5.8 | F#5.8 A5.8<', 'vln', 0, VLN)], 3, 0, 4); } },
    { name: 'HIS STRUT', bars: 8, build: () => { const P = prog(GM); return [...tune(STRUT, P), ...seq('f ' + STRUTL, 'horn', 0, HRN), ...floor(P, { fill: true, crash: 'f' })]; } },
    // one phrase three times, each a minor third higher, with a beat missing in the middle: he looks at you, and goes on
    { name: 'THE OTHER STAYS IN', bars: 8, build: () => { const P = prog('Gm Gm Bbm Bbm Dbm Dbm Ab D'), CELL = 'G4.3 D5.3 C#5.2 r.4 D5.4 | Bb4.3 A4.3 F#4.2 G4.8', up = (q, o) => [0, 3, 6].flatMap((tr, k) => seq((k === 2 ? 'ff ' : 'f ') + CELL, q, 2 * k, { ...o, tr })).concat(seq('ff Ab4.4 C5.4 Eb5.4 C5.4 | A4.4 D5.4 F#5.8<', q, 6, o)); return [
      ...up('vln', VLN), ...up('horn', { ...HRN }), ...up('piano', { release: 0.5 }), ...up('vc', { ...VLN, oct: -1 }), ...up('vln', { ...VLN, oct: 1, v: 0.7 }).filter(e => e.t >= 32 && e.m <= 90),
      ...H.drive(P, 'cbspic', 0, 'R.r.R.r...r.R.r.', { lo: 28 }), ...H.drive(P, 'vcspic', 0, 'R.r.R.r...r.R.r.', { lo: 40 }), ...H.drive(P, 'piano', 0, 'R.r.R.r...r.R.r.', { lo: 28, release: 0.35 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mp' }), ...drums('9..9..9...9.9.5.', 'taiko', 0, 7, { v: 0.55 }), ...drums('9.........9.....', 'odaiko', 0, 7, { v: 0.55 }), ...H.kit('light', 7, 1, { fill: true, crash: 0 }), hit('crash', 1, 0, 0, 'f'), hit('crash', 1, 4, 0, 'f'),
    ]; } },
    // the piano by itself with the real tune in its real key, and one violin over it; they get to the last note and he isn't having it
    { name: 'HE KNOWS THIS ONE', bars: 8, bpm: 80, slow: [112, 1.5], build: () => { const P = prog('Eb Bb/D Cm Ab Fm7 Bb Cm D'); return HOLE([
      ...seq('f G5.4 F5.2 Eb5.2 Bb4.8 | F5.4 Eb5.2 D5.2 Bb4.8 | Eb5.4 D5.2 C5.2 G5.6 F5.2 | r.16 | Ab5.4 G5.2 F5.2 C5.8 | D5.4 Eb5.2 F5.2 Bb5.8 | G5.6 F5.2 Eb5.4 C5.4 | D5.16<', 'piano', 0, PNO), ...H.run(P, 'piano', 0, { every: 2, mid: 56, pat: [0, 1, 2, 3, 4, 3, 2, 1], dyn: 'mp', hold: 4, ...PNO }), ...H.low(P, 'piano', 0, { lo: 34, dyn: 'mf', ...PNO }),
      ...H.solo('mf r.16 | r.16 | r.16 | r.4 C6.4 Bb5.4 Ab5.4 | C6.16 | D6.8 F6.8 | Eb6.8 G5.8 | F#5.16<', 0), ...H.pad(P, 'vla', 0, { mid: 60, dyn: 'pp', swell: 1, attack: 0.6, release: 0.9 }).filter(e => e.t >= 64), ...seq('mp r.16 | r.16 | r.16 | r.16 | F3.8 Ab3.8 | Bb3.16 | C4.8 Eb4.8 | D4.16<', 'vc', 0, { attack: 0.2, release: 0.9, vib: 12 }), hit('timproll', 0, 7, 4, 'mf'), hit('cym', 0, 7, 8, 'mp'),
    ], 3, 0, 4); } },
    { name: 'UP', bars: 8, build: () => { const P = prog('Eb F Gm Ab Bb Cm D7sus D7'); return H.stairs(P, 'G4.6 Bb4.6 Eb5.4 | A4.6 C5.6 F5.4 | Bb4.6 D5.6 G5.4 | C5.6 Eb5.6 Ab5.4 | D5.6 F5.6 Bb5.4 | Eb5.6 G5.6 C6.4 | D6.8 C6.8 | F#5.8 A5.8<', { choir: 0 }); } },
    // his strut on the violins and First Light whistled on top of it, a minor third up; and the last chord turns it back down to the start
    { name: 'BOTH', bars: 8, build: () => { const P = prog('Gm Bb Cm D Ab Bb Cm B7', { tr: 3 }); return [...impact('Bb1', 0, { v: 1 }), ...tune(STRUT.replace('F#5.8 D5.8', 'F#5.8 D#5.8'), P, 3), ...seq('f ' + STRUTL.replace('D5.8 A4.8', 'D#5.8 A4.8'), 'tbn', 0, { ...HRN, tr: 3, oct: -1 }), ...whistle(LA, 0, { tr: 3, v: 1.15 }), ...seq('f ' + LA, 'horn', 0, { ...HRN, tr: 3, oct: -1 }), ...floor(P, { big: 1, fill: true, crash: 'ff' })]; } },
  ],
});

SONGS['boss-nobody-3'] = H.song({
  title: 'BOSS · THE SECRET BOSS · BOTH HANDS', name: 'Both Hands', info: 'C minor · 4/4 · 150 bpm · horns and low brass join; the tune keeps changing instrument half way through itself',
  bpm: 150, loop: 1, hard: true, cut: true, mix: H.MIX, gain: 0.78,
  sections: [
    { name: 'THE CLOTH COMES OFF', bars: 4, build: () => { const P = prog('Cm Cm Db G'); return H.hush([...impact('C2', 0, { v: 1.2 }), ...H.riff(P, 0, 'R..rR.R...R.R.hR|R..rR.R...R.R.hR|R..rR.R...R.R.lR|R.R.R.R.RRRR....'), ...H.run(P, 'vlaspic', 0, { dyn: 'f', mid: 62 }), ...H.hammer(prog('Db G'), 2, '9..9..9...9.9...|9.9.9.9.9999....'), ...seq('ff r.16 | r.16 | Db5.6 F5.10 | D5.4 G5.4 B5.4< r.4', 'horn', 0, { ...HRN, oct: -1 }), ...H.kit('march', 0, 4, { fill: true, crash: 0 })], 60); } },
    { name: 'THE HORNS HAVE IT', bars: 8, build: () => { const P = prog(CM); return HOLE([...seq('ff ' + LIT, 'horn', 0, { ...HRN, oct: -1 }), ...seq('f ' + LIT, 'tbn', 0, { ...HRN, oct: -2 }), ...seq('f ' + LIT, 'vln', 0, VLN), ...H.low(P, 'tuba', 0, { dyn: 'mf', lo: 34 }), ...floor(P, { kit: 'drive', fill: true, crash: 'f' }), ...H.riff(prog('G'), 3, 'R--R--R-R.R.RRRR')], 3, 0, 2); } },
    // the sword (brass), the sabre (one violin), the staff (piano and flute), the bow (strings on their toes), the bell. Each has the tune for a bar, and no more
    { name: 'NO SHAPE', bars: 10, build: () => { const P = prog('Cm Gm Ab G Cm Fm Bb Cm/Eb Ab G'), on = (n, f) => f.map(e => ({ ...e, t: e.t + n * 16 })); return [
      ...H.roll(P, 'piano', 0, { dyn: 'mf', lo: 34, release: 0.4 }), ...H.drive(P, 'cbspic', 0, LEAN, { lo: 28 }), ...H.drive(P, 'vcspic', 0, LEAN, { lo: 40, dyn: 'mf' }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mp' }),
      ...on(0, [...seq('ff G5.3 F5.3 Eb5.2 Bb4.8', 'tpt', 0, { ...HRN, oct: -1 }), ...seq('ff G5.3 F5.3 Eb5.2 Bb4.8', 'tbn', 0, { ...HRN, oct: -1 }), ...seq('ff G5.3 F5.3 Eb5.2 Bb4.8', 'horn', 0, { ...HRN, oct: -1 })]),
      ...on(1, H.solo('ff F5.1 G5.1 F5.1 Eb5.1 D5.2 Eb5.2 D5.2 Bb4.2 D5.2 G5.2', 0, { attack: 0.03, release: 0.3 })),
      ...on(2, [...H.grand('Eb5.3 D5.3 C5.2 G5.6 F5.2', prog('Ab'), 0, { oct: -1 }), ...seq('f Eb5.3 D5.3 C5.2 G5.6 F5.2', 'flute', 0, { oct: 1, breath: 0.08, vib: 12 })]),
      ...on(3, [...H.hammer(prog('G'), 0, '9.9.9...9.9.9...')]), ...on(4, [...seq('ff Eb5.16', 'gmtubes', 0, { release: 1.4, oct: -1 }), ...H.tutti('G4.16', 0, { by: '-flute -tpt -oboe', v: 0.7 }), hit('gong', 0, 0, 0, 'mf')]),
      ...on(5, [...H.grand('Ab5.3 G5.3 F5.2 C5.8', prog('Fm'), 0, { oct: -1 }), ...seq('f Ab5.3 G5.3 F5.2 C5.8', 'flute', 0, { oct: 1, breath: 0.08, vib: 12 })]), ...on(6, H.solo('ff D5.2 Eb5.2 F5.2 D5.2 F5.2 Bb5.2 A5.2 Bb5.2', 0, { attack: 0.03, release: 0.3 })),
      ...on(7, [...seq('ff G5.6 F5.2 Eb5.4 C5.4', 'tpt', 0, { ...HRN, oct: -1 }), ...seq('ff G5.6 F5.2 Eb5.4 C5.4', 'tbn', 0, { ...HRN, oct: -1 }), ...seq('ff G5.6 F5.2 Eb5.4 C5.4', 'horn', 0, { ...HRN, oct: -1 })]),
      ...on(8, tune('Eb5.6 Ab5.6 C6.4 | B5.4 D6.4 G5.8<', prog('Ab G'))), ...H.kit('march', 0, 10, { fill: true, crash: 0 }), hit('crash', 1, 0, 0, 'f'), hit('crash', 1, 4, 0, 'f'), hit('crash', 0, 8, 0, 'f'),
    ]; } },
    { name: 'BOTH HANDS', bars: 8, build: () => { const P = prog(CM); return [...tune(HANDS, P), ...seq('f ' + HANDSL, 'horn', 0, HRN), ...floor(P, { big: 1, fill: true, crash: 'ff' })]; } },
    // one cello has the whole tune in the minor over slow chords, the piano rocking under it
    { name: 'HE LOOKS AT IT', bars: 8, bpm: 84, slow: [112, 1.5], build: () => { const P = prog('Cm Gm/Bb Abmaj7 G Fm7 Bb Cm/Eb G7'); return [
      ...H.solo('f G4.4 F4.2 Eb4.2 Bb3.8 | F4.4 Eb4.2 D4.2 Bb3.8 | Eb4.4 D4.2 C4.2 G4.6 F4.2 | r.16 | Ab4.4 G4.2 F4.2 C4.8 | D4.4 Eb4.2 F4.2 Bb4.8 | G4.6 F4.2 Eb4.4 C4.4 | D4.16<', 0, { inst: 'vc', attack: 0.12 }), ...H.run(P, 'piano', 0, { every: 2, mid: 62, pat: [0, 1, 2, 3, 4, 3, 2, 1], dyn: 'mp', hold: 4, ...PNO }), ...H.low(P, 'piano', 0, { lo: 34, dyn: 'mf', ...PNO }),
      ...seq('p Eb5.16 | D5.16 | C5.16 | mp B4.8 D5.8 | C5.16 | D5.16 | mf Eb5.8 G5.8 | F5.8 B5.8<', 'vln', 0, { attack: 0.5, release: 0.9, vib: 14 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p', attack: 0.4 }), hit('timproll', 0, 7, 4, 'mf'), hit('cym', 0, 7, 8, 'mp'),
    ]; } },
    { name: 'UP', bars: 8, build: () => H.stairs(prog('Ab Bb Cm Db Eb Fm Bb7sus Bb7'), 'C5.6 Eb5.6 Ab5.4 | D5.6 F5.6 Bb5.4 | Eb5.6 G5.6 C6.4 | F5.6 Ab5.6 Db6.4 | G5.6 Bb5.6 Eb6.4 | Ab5.6 C6.6 F6.4 | Eb6.16 | D6.16<', { choir: 0 }) },
    // a minor third up: his tune in four octaves, First Light in the brass under it, and the last chord turns it home
    { name: 'BOTH HANDS, HIGHER', bars: 8, build: () => { const P = prog('Cm Gm Ab G Fm Bb Cm/Eb E7', { tr: 3 }), T = HANDS.replace('B5.8 G5.8', 'B5.8 G#5.8'); return [...H.tutti(T, 0, { tr: 3, by: '-tpt -tbn -horn -vc' }), ...H.grand(T, P, 0, { tr: 3, oct: -1 }), ...seq('ff ' + LA, 'horn', 0, { ...HRN, tr: 3, oct: -1 }), ...seq('ff ' + LA, 'tbn', 0, { ...HRN, tr: 3, oct: -2 }), ...seq('ff ' + HANDSL.replace('B4.8 D5.8', 'B4.8 D5.8'), 'vc', 0, { ...VLN, tr: 3, oct: -1 }).filter(e => e.t >= 64), ...floor(P, { big: 1, fill: true, crash: 'ff' }), ...H.low(P, 'tuba', 0, { dyn: 'f', lo: 34 }), hit('gong', 0, 0, 0, 'f')]; } },
  ],
});

const FALL = 'Gm Gm/F# Gm/F Eh7 Eb Cm D7sus D7';
SONGS['boss-nobody-4'] = H.song({
  title: 'BOSS · THE SECRET BOSS · EVERYTHING', name: 'Everything', info: 'G minor and C minor, then E-flat major, then A-flat minor · 4/4 · 162 bpm · everybody, the whistle over the top of them, and a choir of recorded singers in four places',
  bpm: 162, loop: 1, hard: true, cut: true, mix: H.MIX, gain: 0.7,
  sections: [
    // the choir once, on one chord; the whistle answers it, by itself; then everybody
    { name: 'EVERYTHING', bars: 4, bpm: 120, build: () => { const Q = prog('Ab D'); return H.hush([
      ...impact('G1', 0), ...H.sing('ff D5.16>', prog('Gm'), 0, { parts: 3, vow: 'a' }), ...H.hush([...H.low(prog('Gm'), 'organped', 0, { lo: 26, dyn: 'ff' }), ...H.block(prog('Gm'), 'organ', 0, '9---------......', { mid: 62 })], 10), ...whistle('G5.3 F5.3 Eb5.2 Bb4.6 r.2', 1),
      ...H.lead('C5.6 Eb5.6 Ab5.4 | A5.4 D5.4 F#5.8<', Q, 2), ...seq('ff C5.6 Eb5.6 Ab5.4 | A5.4 D5.4 F#5.8<', 'horn', 2, { ...HRN, oct: -1 }), ...H.hammer(Q, 2, '9--9--9-.9.9.9..|9.9.9.9.99999999'), ...H.riff(Q, 2, 'R--R--R-.R.R.R..|R.R.R.R.RRRRRRRR'), ...H.block(Q, 'organ', 2, '9--9--9-----....|9---------------', { mid: 64 }), ...H.low(prog('D'), 'organped', 3, { lo: 26, dyn: 'ff' }),
      ...drums('9..9..9..9.9.9..|9.9.9.9.99999999', 'odaiko', 2, 2, { v: 0.62 }), ...drums('3.3.4.4.55667789', 'snare', 3, 1, { v: 0.55 }), hit('crash', 1, 2, 0, 'ff'), hit('timproll', 1, 3, 0, 'ff'), hit('cym', 1, 3, 0, 'f'),
    ], 62); } },
    // the whole road is coming down, and he is whistling
    { name: 'HE IS STILL WHISTLING', bars: 8, build: () => { const P = prog(GM); return HOLE([...whistle(LIT, 0, { v: 1.3 }), ...seq('f ' + LIT, 'vln', 0, { ...VLN, oct: -1 }), ...H.riff(P, 0, LEAN), ...H.run(P, 'vlaspic', 0, { mid: 60, dyn: 'f' }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mf' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.25 }), ...H.kit('drive', 0, 8, { fill: true, crash: 'ff' })], 3, 2, 10); } },
    { name: 'HIS STRUT', bars: 8, build: () => { const P = prog(GM); return [...H.tutti(STRUT, 0, { by: '-tbn -horn' }), ...H.grand(STRUT, P, 0, { oct: -1 }), ...seq('ff ' + STRUTL, 'horn', 0, HRN), ...floor(P, { big: 1, fill: true, crash: 'ff' })]; } },
    { name: 'BOTH HANDS', bars: 8, build: () => { const P = prog(CM); return [...tune(HANDS, P), ...seq('ff ' + LA, 'horn', 0, { ...HRN, oct: -1 }), ...seq('ff ' + LA, 'tbn', 0, { ...HRN, oct: -2 }), ...H.run(P, 'vlnspic', 0, { mid: 73, dyn: 'mf' }), ...floor(P, { big: 1, fill: true, crash: 'ff' }), ...H.low(P, 'tuba', 0, { dyn: 'f', lo: 34 })]; } },
    // the bass comes down a half step at a time under long notes
    { name: 'THE WAY DOWN', bars: 8, build: () => { const P = prog(FALL), V = 'ff D5.16 | D5.8 F#5.8 | Bb5.16 | Bb5.8 A5.4 G5.4 | G5.16 | Eb5.8 G5.8 | G5.8 A5.8 | F#5.16<'; return [
      ...seq(V, 'vln', 0, { ...VLN, vib: 16 }), ...seq(V, 'horn', 0, { ...HRN, oct: -1 }), ...seq(V, 'vla', 0, { ...VLN, oct: -1, v: 1.3 }), ...H.run(prog('Gm Daug Gm Gm Eb Cm D7sus D7'), 'piano', 0, { mid: 74, pat: [5, 4, 3, 4, 3, 2, 3, 2, 1, 2, 1, 0, 1, 2, 3, 4], dyn: 'f', release: 0.8, hold: 2 }),
      ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'vc', 0, { lo: 36, dyn: 'f', vib: 8 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'tbn', 0, { lo: 46, dyn: 'mf' }), ...H.low(P, 'piano', 0, { lo: 24, dyn: 'f', release: 1 }), ...H.kit('half', 0, 7), ...drums('3.3.4.4.55667789', 'snare', 7, 1, { v: 0.5 }), ...drums('9...9...9.9.9.9.', 'odaiko', 7, 1, { v: 0.55 }), hit('timproll', 1, 7, 0, 'f'), hit('gong', 1, 0, 0, 'f'),
    ]; } },
    // slow, and nearly kind: one violin has the tune over rocking strings and the piano. It stops where he stops
    { name: 'ONE WING', bars: 8, bpm: 88, slow: [112, 1.4], build: () => { const P = prog('Eb Bb/D Cm Ab Fm7 Bb Cm Bb7sus,Bb7'); return [
      ...H.solo('f G5.4 F5.2 Eb5.2 Bb4.8 | F5.4 Eb5.2 D5.2 Bb4.8 | Eb5.4 D5.2 C5.2 G5.6 F5.2 | r.16 | Ab5.4 G5.2 F5.2 C5.8 | D5.4 Eb5.2 F5.2 Bb5.8 | G5.6 F5.2 Eb5.4 C5.4 | D5.16<', 0), ...H.wave(P, 0, { mid: 58, dyn: 'mp' }), ...seq('mp G4.8 Eb4.8 | D4.8 F4.8 | Eb4.8 G4.8 | mf C5.8 Ab4.4 Eb4.4 | Ab4.8 C5.8 | Bb4.16 | C5.8 G4.8 | F4.16<', 'vc', 0, { attack: 0.2, release: 0.9, vib: 14 }),
      ...H.run(P, 'piano', 0, { every: 2, mid: 68, pat: [0, 1, 2, 3, 4, 3, 2, 1], dyn: 'mp', hold: 4, ...PNO }), ...H.low(P, 'piano', 0, { lo: 34, dyn: 'mf', ...PNO }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p', attack: 0.3 }), hit('timproll', 0, 7, 0, 'mf'), hit('cym', 0, 7, 8, 'mp'),
    ]; } },
    { name: 'THE GROUND', bars: 8, build: () => H.stairs(prog('Ab Bb Cm Db Eb Fm Bb7sus Bb7'), 'C5.6 C5.6 Eb5.4 | D5.6 D5.6 F5.4 | Eb5.6 Eb5.6 G5.4 | F5.6 F5.6 Ab5.4 | G5.8 Bb5.8 | Ab5.8 F5.4 Ab5.4 | Eb5.8 Ab5.8 | D5.8 Bb5.8<') },
    // the one time it lands: E flat, the choir under it, and a last bar with the last note in it
    { name: 'FIRST LIGHT', bars: 8, build: () => { const P = prog('Eb Bb/D Cm Ab Fm Bb Eb/G,Bb Eb'), T = 'G5.4 F5.2 Eb5.2 Bb4.8 | F5.4 Eb5.2 D5.2 Bb4.8 | Eb5.4 D5.2 C5.2 G5.6 F5.2 | Eb5.16 | Ab5.4 G5.2 F5.2 C5.8 | D5.4 Eb5.2 F5.2 Bb5.8 | G5.8 F5.6 D5.2 | Eb5.16'; return [
      ...impact('Eb2', 0), ...H.tutti(T, 0, { by: '-tbn' }), ...H.grand(T, P, 0), ...H.sing('ff Bb4.16 | Bb4.16 | C5.8 Eb5.8 | C5.16 | C5.16 | D5.8 F5.8 | Eb5.8 D5.8 | Eb5.16', P, 0, { parts: 3, vow: 'ao' }), ...H.tuned(P, 0, 'R.......R...R.R.'),
      ...H.roll(P, 'piano', 0, { lo: 34, dyn: 'f', release: 0.5 }), ...H.run(P, 'vlaspic', 0, { mid: 65, dyn: 'f' }), ...H.low(P, 'tuba', 0, { lo: 34, dyn: 'f' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f' }), ...H.pad(P, 'organ', 0, { mid: 64, dyn: 'mf' }), ...H.pad(P, 'tbn', 0, { mid: 55, dyn: 'f' }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.kit('drive', 0, 7, { crash: 'ff', v: 0.9 }), hit('crash', 0, 4, 0, 'f'), hit('crash', 1, 7, 0, 'ff'), hit('gong', 1, 7, 0, 'ff'), hit('odaiko', 1, 7, 0, 'ff'), hit('bdrum', 0, 7, 0, 'ff'),
    ]; } },
    // and then he whistles, as if nothing had happened
    { name: 'AND HE WALKS ON', bars: 4, bpm: 100, build: () => [...walk(0, 3), ...whistle('F5.3 Eb5.3 D5.2 Bb4.8 | Eb5.3 D5.3 C5.2 G5.6/ F5.2', 0), ...seq('mp r.16 | r.16 | Ab3.16< | f Bb3.16<', 'vc', 0, { attack: 0.3, vib: 12 }), ...seq('mp r.16 | r.16 | Ab4.8 C5.8 | f Eb5.8 D5.8<', 'vln', 0, { attack: 0.2, vib: 14 }), hit('timproll', 1, 3, 0, 'f'), hit('cym', 1, 3, 0, 'f'), ...drums('3.3.4.4.55667789', 'snare', 3, 1, { v: 0.45 })] },
    // a half step up, everybody: the strut, First Light in the brass and the whistle, and the choir for the second half
    { name: 'ALL OF IT', bars: 8, build: () => { const P = prog(GM, { tr: 1 }); return [...impact('Ab1', 0, { v: 1.1 }), ...H.tutti(STRUT, 0, { tr: 1, by: '-tpt -tbn -horn' }), ...H.grand(STRUT, P, 0, { tr: 1, oct: -1 }), ...['horn', 'tpt'].flatMap(q => seq('ff ' + LA, q, 0, { ...HRN, tr: 1, oct: -1 })), ...seq('ff ' + LA, 'tbn', 0, { ...HRN, tr: 1, oct: -2 }), ...whistle(LA, 0, { tr: 1, v: 1.3 }), ...H.run(P, 'vlnspic', 0, { mid: 73, dyn: 'f' }), ...floor(P, { big: 1, crash: 'ff' })]; } },
    { name: 'ALL OF IT, TO THE END', bars: 8, build: () => { const P = prog(G1 + ' Ab Bb Cm Db7', { tr: 1 }), T = STRUT.replace('F#5.8 D5.8', 'F5.8 Db5.8'); return H.hush([...H.tutti(T, 0, { tr: 1, by: '-tpt -tbn' }), ...H.grand(T, P, 0, { tr: 1, oct: -1 }), ...H.sing('ff G4.16 | Bb4.8 D5.8 | C5.8 Eb5.8 | D5.16 | Eb5.8 C5.8 | F5.8 D5.8 | G5.8 Eb5.8 | F5.16', P, 0, { tr: 1, parts: 3, vow: 'ao' }), ...H.run(P, 'vlnspic', 0, { mid: 73, dyn: 'f' }), ...floor(P, { big: 1, fill: true, crash: 'ff' }), ...H.low(P, 'tuba', 0, { dyn: 'f', lo: 34 }), hit('crash', 1, 4, 0, 'ff')], 124); } },
  ],
});
})();
