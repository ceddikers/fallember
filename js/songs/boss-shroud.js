'use strict';
// BOSS · THE SHROUDED MAN (plan 48). Scored again from nothing on 2026-12-14 in the house style (js/songs/house.js; docs/plan/09-music.md,
// section 7): the piano carries it, the strings sing, the brass and the organ bring the weight, and a choir of real singers waits for his wing.
// HIS TUNE leans: two long notes and a short one in every bar (6, 6 and 4 sixteenths), climbing from the root to the ninth to the third. The
// chords under it go round C minor, A flat, E flat, B flat and never settle until the last two bars, where the G brings it home.
// First Light (the game's theme: 3, 2, 1, down to 5) is in three places: the piano alone at the start, the slow piano in the middle, and, in
// phase 2, the women's shout and then the whole choir in F major.
// Phase 1, "A Clear Night": C minor, 156. ALONE: a piano by itself, slow. DRAWN. HIS TUNE, twice through. THE LONG ROAD: horns in E flat.
// THE SWORD IN PIECES: brass, the same phrase three times, a minor third higher each time. STARS: slow piano and one cello. THE CLIMB. HIS TUNE, HIGHER.
// Phase 2, "One Wing": D minor, 160. THE WING: three blows, the choir on the first. THE LEFT HAND: violins low, over a hard rhythm in the piano. ONE WING: a second tune, over his chords. HIS TUNE, then both at once.
// THE FALL: the bass comes down by half steps. THE STAIRS: it goes back up, louder every bar, and
// stops dead. FIRST LIGHT. A BREATH. BOTH AT ONCE, HIGHER. NIGHT: the piano with nobody under it.
// Made bigger the same day: one rhythm for everybody low (H.riff), tunes in four octaves (H.tutti), and silences. The choir sings in four places only (the first chord, the top of THE STAIRS, FIRST LIGHT, the last time
// through); the piano and the violins carry the rest.
(() => {
const { seq, drums, hit, impact } = Mu, H = House, { prog } = H;
const VLN = { attack: 0.05, release: 0.4, vib: 12 }, HRN = { attack: 0.05, release: 0.4, vib: 6 }, PNO = { release: 1.1 };

const A1 = 'Cm Ab Eb Bb Fm Cm/Eb Abmaj7 Gsus,G', A2 = 'Cm Ab Eb/G Bb Fm Cm Db G';
const TUNE1 = 'C5.6 D5.6 Eb5.4 | Eb5.4 D5.2 C5.2 G5.8 | F5.6 Eb5.6 Bb4.4 | D5.8 F5.4 D5.4 | C5.6 Eb5.6 Ab5.4 | G5.8 F5.2 Eb5.2 C5.4 | Eb5.6 D5.6 C5.4 | D5.8 B4.8';
const TUNE2 = 'G5.6 F5.6 Eb5.4 | Eb5.4 F5.2 G5.2 C6.8 | Bb5.6 G5.6 Eb5.4 | F5.12 Eb5.2 F5.2 | Ab5.6 G5.6 F5.4 | Eb5.4 F5.2 Eb5.2 D5.4 C5.4 | Db5.6 F5.6 Ab5.4 | G5.16';
// the long notes under it, for the cellos and horns
const LINE1 = 'G4.16 | Eb4.8 C4.8 | Bb4.8 G4.8 | F4.8 Bb4.8 | Ab4.8 C5.8 | G4.16 | C5.8 G4.8 | C5.8 B4.8', LINE2 = 'Eb4.8 G4.8 | C5.8 Ab4.8 | G4.16 | D4.8 F4.8 | C5.8 Ab4.8 | G4.16 | F4.8 Ab4.8 | B4.8 G4.8';
// blows of the brass, his rhythm: three, three and two
const HIT = '9--6--9-........|9--6--9-....6-7-';

const ROAD = 'Ab Bb Gm Cm Ab Bb Eb G7';
const ROADT = 'C5.4 Bb4.2 Ab4.2 Eb5.8 | D5.4 C5.2 Bb4.2 F5.8 | D5.4 Eb5.2 F5.2 Bb5.8 | G5.12 F5.2 Eb5.2 | C6.4 Bb5.2 Ab5.2 Eb5.8 | F5.4 G5.2 Ab5.2 D5.8 | Eb5.6 F5.2 G5.8 | D5.4 F5.4 B4.8';
const ROADU = 'Eb4.16 | F4.8 D4.8 | G4.16 | Eb4.8 G4.8 | Ab4.8 C5.8 | Bb4.16 | G4.8 Bb4.8 | B4.8 G4.8<';

const PIECES = 'Cm Cm Ebm Ebm Gbm Gbm Db G';
const CELL = 'C5.3 G5.3 F#5.2 G5.2 Eb5.2 C5.4 | D5.3 Eb5.3 B4.2 C5.8';

const STARS = 'Abmaj7 Bb/Ab Gm7 Cm Fm7 Bb7 Ebmaj7 G7';
const START = 'G5.4 F5.2 Eb5.2 Bb4.8 | F5.4 Eb5.2 D5.2 Bb4.8 | D5.4 F5.2 G5.2 Bb5.8 | G5.12 r.4 | Ab5.4 G5.2 F5.2 C5.8 | D5.4 Eb5.2 F5.2 Ab5.8 | G5.8 D5.4 Eb5.4 | F5.4 D5.4 B4.8';
const CELLO = 'C4.16 | D4.16 | Bb3.8 D4.8 | Eb4.8 C4.8 | Ab3.8 C4.8 | F4.8 D4.8 | Eb4.8 Bb3.8 | B3.8 D4.8';

const CLIMB = 'Fm Gm Ab Bb Cm Db Bb7sus Bb7';
const CLIMBT = 'C5.6 F5.6 Ab5.4 | D5.6 G5.6 Bb5.4 | Eb5.6 Ab5.6 C6.4 | F5.6 Bb5.6 D6.4 | Eb6.8 D6.4 C6.4 | F5.6 Ab5.6 Db6.4 | Eb6.16 | D6.16<';

// the low rhythm: his six, six and four
const LEAN = 'R..r..R..r..R.rr';
// everybody playing one half of the tune. o.tr, o.who ('b': the brass have it too), o.kit
function half(chords, tune, line, o = {}) {
  const P = prog(chords, { tr: o.tr }), T = { tr: o.tr || 0 }, big = o.who === 'b';
  return [
    ...(big ? [...H.tutti(tune, 0, { ...T, by: '-vc -tbn' }), ...H.grand(tune, P, 0, T)] : seq('f ' + tune, 'vln', 0, { ...VLN, ...T })),
    ...seq('f ' + line, 'vc', 0, { ...T, oct: -1, attack: 0.08, release: 0.4, vib: 8 }), ...seq((big ? 'f ' : 'mf ') + line, big ? 'tbn' : 'horn', 0, { ...HRN, ...T, oct: big ? -1 : 0 }),
    ...H.roll(P, 'piano', 0, { dyn: 'f', lo: 34, release: 0.5 }), ...(big ? [] : H.run(P, 'piano', 0, { dyn: 'mf', mid: 74, release: 0.5, v: 0.8 })), ...H.run(P, 'vlaspic', 0, { dyn: big ? 'f' : 'mf', mid: 62 }),
    ...(big ? H.riff(P, 0, LEAN, { piano: 0 }) : H.drive(P, 'cbspic', 0, 'R.....r.R...r...', { lo: 28 })), ...H.low(P, 'cb', 0, { dyn: 'mp', lo: 28 }),
    ...(big ? [...H.low(P, 'tuba', 0, { dyn: 'mf', lo: 34 }), ...H.pad(P, 'organ', 0, { dyn: 'mf', mid: 64, release: 0.25 }), ...H.low(P, 'organped', 0, { dyn: 'f', lo: 28, release: 0.25 })] : []),
    ...H.kit(o.kit || 'drive', 0, 8, { fill: o.fill, crash: o.crash }),
  ];
}

SONGS['boss-shroud'] = H.song({
  title: 'BOSS · THE SHROUDED MAN', name: 'A Clear Night', info: 'C minor, then E-flat minor · 4/4 · 156 bpm, with a slow piano at the start and in the middle · piano, violins, horns, organ, brass, drums',
  bpm: 156, loop: 1, hard: true, cut: true, p2: 'boss-shroud-2', mix: H.MIX, gain: 0.87,
  sections: [
    // a piano by itself: First Light in the minor
    { name: 'ALONE', bars: 4, bpm: 80, slow: [52, 1.7], build: () => { const P = prog('Cmadd9 Abmaj7 Fm7 Gsus,G'); return [
      ...H.run(P, 'piano', 0, { every: 2, mid: 58, pat: [0, 1, 2, 3, 4, 3, 2, 1], dyn: 'mp', hold: 4, ...PNO }), ...H.low(P, 'piano', 0, { dyn: 'mf', lo: 36, ...PNO }),
      ...seq('f Eb5.4 D5.2 C5.2 G4.8 | C5.6 D5.2 Eb5.8 | Ab5.4 G5.2 F5.2 C5.8 | D5.8 B4.8', 'piano', 0, PNO), ...H.pad(prog('Cm Ab Fm G'), 'vla', 0, { dyn: 'pp', swell: 1, attack: 0.8 }).filter(e => e.t >= 32), hit('rin', 1, 0, 0, 'mp'), hit('timproll', 0, 3, 8, 'mf'),
    ]; } },
    { name: 'DRAWN', bars: 4, build: () => { const P = prog('Cm Cm Db G'); return H.hush([
      ...impact('C2', 0, { v: 1.2 }), ...H.riff(P, 0, 'R..rR..rR..rR.hR|R..rR..rR..rR.lR'), ...H.run(P, 'vlaspic', 0, { dyn: 'f', mid: 62 }), ...H.block(P, 'hornstac', 0, HIT, { mid: 62 }), ...H.block(P, 'tptstac', 2, '9--6--9-........', { mid: 66 }).filter(e => e.t < 64), ...H.low(P, 'cb', 0, { lo: 28 }), ...H.kit('drive', 0, 4, { fill: true }),
    ], 62); } },
    { name: 'HIS TUNE', bars: 8, build: () => half(A1, TUNE1, LINE1, { kit: 'light' }) },
    { name: 'HIS TUNE, HIGHER UP', bars: 8, build: () => [...half(A2, TUNE2, LINE2, { fill: true }), ...H.block(prog(A2), 'tbnstac', 0, '9--6--9-........', { mid: 55, v: 0.8 })] },
    { name: 'THE LONG ROAD', bars: 8, build: () => { const P = prog(ROAD); return [
      ...seq('f ' + ROADT, 'horn', 0, { ...HRN, oct: -1 }), ...seq('mf ' + ROADT, 'tpt', 0, { ...HRN, oct: -1 }), ...seq('mf ' + ROADT, 'vln', 0, VLN), ...seq('f ' + ROADU, 'vc', 0, { oct: -1, vib: 8, attack: 0.08 }), ...seq('mf ' + ROADU, 'vla', 0, VLN),
      ...H.roll(P, 'piano', 0, { dyn: 'f', lo: 34, release: 0.5 }), ...H.run(P, 'harp', 0, { every: 1, mid: 74, dyn: 'f', hold: 2 }), ...H.run(P, 'vlaspic', 0, { mid: 64 }), ...H.low(P, 'cb', 0, { lo: 28 }), ...H.drive(P, 'cbspic', 0, 'R.....r.R...r...', { lo: 28 }), ...H.low(P, 'tuba', 0, { dyn: 'mp', lo: 34 }),
      ...H.kit('drive', 0, 8, { fill: true, v: 0.85 }),
    ]; } },
    // one phrase three times, a minor third higher each time, over chords that all stay minor
    { name: 'THE SWORD IN PIECES', bars: 8, build: () => { const P = prog(PIECES), FIG = { every: 2, pat: [0, 0, 2, 0, 3, 2, 0, 2] }, lead = (i, o) => [0, 3, 6].flatMap((tr, k) => seq((k === 2 ? 'ff ' : 'f ') + CELL, i, 2 * k, { ...HRN, ...o, tr })).concat(seq('ff Db5.4 F5.4 Ab5.4 F5.4 | D5.4 G5.4 B5.8<', i, 6, { ...HRN, ...o })); return [
      ...lead('horn', { oct: -1 }), ...lead('tpt', { oct: -1 }), ...lead('tbn', { oct: -2, v: 0.9 }), ...H.run(P, 'vlnspic', 0, { mid: 76, dyn: 'f', pat: [0, 1, 2, 1] }).filter(e => e.t >= 32),
      ...H.roll(P, 'vcspic', 0, { ...FIG, lo: 36, dyn: 'f', hold: 1.4 }), ...H.roll(P, 'bassoon', 0, { ...FIG, lo: 36, dyn: 'f', hold: 1.4, release: 0.15 }), ...H.roll(P, 'piano', 0, { ...FIG, lo: 24, dyn: 'ff', hold: 2, release: 0.4 }), ...H.drive(P, 'cbspic', 0, 'R.r.R.r.R.r.R.r.', { lo: 28 }),
      ...H.pad(P, 'organ', 0, { mid: 60, dyn: 'f', release: 0.2 }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.2 }), ...H.low(P, 'tuba', 0, { lo: 34, dyn: 'f' }), ...H.kit('march', 0, 8, { fill: true }), hit('gong', 1, 0, 0, 'mf'), ...H.timps(0, 8, '8.....6.8...6...'),
    ]; } },
    { name: 'STARS', bars: 8, bpm: 88, slow: [112, 1.5], build: () => { const P = prog(STARS); return [
      ...seq('f ' + START, 'piano', 0, PNO), ...H.run(P, 'piano', 0, { every: 2, mid: 57, pat: [0, 1, 2, 3, 4, 3, 2, 1], dyn: 'mp', hold: 4, ...PNO }), ...H.low(P, 'piano', 0, { lo: 36, dyn: 'mf', ...PNO }),
      ...seq('mf ' + CELLO, 'vc', 0, { vib: 14, attack: 0.15, release: 0.8 }), ...H.pad(P, 'vla', 0, { mid: 62, dyn: 'pp', swell: 1, attack: 0.6, release: 0.9 }), ...seq('p G6.16 | F6.16 | D6.16 | Eb6.16 | C6.16 | D6.16 | Eb6.16 | D6.16<', 'vln', 0, { attack: 0.7, release: 1, vib: 8 }).filter(e => e.t >= 64),
      ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p', attack: 0.4 }), hit('gong', 0, 0, 0, 'mp'), hit('timproll', 0, 7, 4, 'mf'), hit('cym', 0, 7, 8, 'mp'),
    ]; } },
    { name: 'THE CLIMB', bars: 8, build: () => { const P = prog(CLIMB); return [...H.stairs(P, CLIMBT, { choir: 0 }), ...H.hush(H.run(P, 'piano', 0, { mid: 70, dyn: 'f', pat: [0, 1, 2, 3, 4, 5, 4, 3], release: 0.4 }), 124)]; } },
    { name: 'HIS TUNE, IN E FLAT', bars: 8, build: () => [...half(A1, TUNE1, LINE1, { tr: 3, who: 'b' }), hit('gong', 0, 0, 0, 'f')] },
    { name: 'TO THE END OF IT', bars: 8, build: () => [...half(A2, TUNE2, LINE2, { tr: 3, who: 'b', fill: true }), ...H.run(prog(A2, { tr: 3 }), 'vlnspic', 0, { mid: 78, dyn: 'mf' })] },
  ],
});

// ---------------------------------------------------------------- phase 2, in D: everything of his is two half steps up
const VOX1 = 'D5.12 A4.4 | Bb4.8 F5.8 | F5.8 C5.8 | E5.12 C5.4 | D5.8 G5.8 | F5.8 E5.4 D5.4 | D5.12 F5.4 | E5.8 C#5.8';
const VOX2 = 'F5.12 D5.4 | F5.8 D5.8 | C5.8 F5.8 | G5.12 E5.4 | G5.12 D5.4 | F5.8 D5.8 | Eb5.8 G5.8 | E5.8 C#5.8';
const D1 = prog(A1, { tr: 2 }), D2 = prog(A2, { tr: 2 });
// the band under the choir: no tune of its own. o.big: the fast violins and the organ as well
const bed = (P, o = {}) => [
  ...H.riff(P, 0, LEAN, { piano: 0 }), ...H.roll(P, 'piano', 0, { dyn: 'f', lo: 34, release: 0.4 }), ...H.run(P, 'vlaspic', 0, { mid: 64, dyn: 'f' }), ...(o.big ? [...H.run(P, 'vlnspic', 0, { mid: 76, dyn: 'f' }), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'f', release: 0.25 })] : H.bow(P, 0)),
  ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mf' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.25 }), ...H.block(P, 'hornstac', 0, HIT, { mid: 62 }), ...H.kit('drive', 0, P.bars, { fill: o.fill, crash: 'ff' }),
];
const his = (tune, o = {}) => H.tutti(tune, 0, { tr: 2, ...o });
const UP = 'Bb C C#dim7 Dm Eb Edim7 C7sus C7', UPT = 'Bb4.6 Bb4.6 D5.4 | C5.6 C5.6 E5.4 | C#5.6 E5.6 G5.4 | D5.6 F5.6 A5.4 | Eb5.8 G5.8 | E5.4 G5.4 Bb5.8 | F5.8 Bb5.8 | G5.16';

const FALL = 'Dm Dm/C# Dm/C Bh7 Bb Gm A7sus A7';
const FALLV = 'mf A4.16 | A4.8 C#5.8 | F5.16 | F5.8 E5.4 D5.4 | f D5.16 | Bb4.8 D5.8 | D5.8 E5.8 | C#5.16<';
const LIGHT = 'F C/E Dm Bb Gm C F/A A7';
const LIGHTT = 'A5.4 G5.2 F5.2 C5.8 | G5.4 F5.2 E5.2 C5.8 | F5.4 E5.2 D5.2 A5.6 G5.2 | F5.12 r.4 | Bb5.4 A5.2 G5.2 D5.8 | E5.4 F5.2 G5.2 C6.8 | A5.6 G5.2 F5.4 C5.4 | E5.8 C#5.8';
const LIGHTH = 'C5.16 | C5.16 | D5.8 F5.8 | D5.16 | D5.16 | E5.8 G5.8 | F5.16 | E5.16<';       // the women hold these over it

SONGS['boss-shroud-2'] = H.song({
  title: 'BOSS · THE SHROUDED MAN · PHASE 2', name: 'One Wing', info: 'D minor, then F major, then E-flat minor · 4/4 · 160 bpm · piano and violins in front, brass, organ, big drums, and a choir of recorded singers in four places',
  bpm: 160, loop: 1, hard: true, cut: true, mix: H.MIX, gain: 0.7,
  sections: [
    // the choir once, on one chord that dies away; the piano answers by itself; then everybody
    { name: 'THE WING', bars: 4, bpm: 116, build: () => { const P = prog('Dm Dm Eb A'), Q = prog('Eb A'); return H.hush([
      ...impact('D2', 0), ...H.sing('ff D5.16>', prog('Dm'), 0, { parts: 3, vow: 'a' }), ...H.hush([...H.low(prog('Dm'), 'organped', 0, { lo: 26, dyn: 'ff' }), ...H.block(prog('Dm'), 'organ', 0, '9---------......', { mid: 64 })], 10),
      ...H.grand('A3.8 Bb3.4 A3.4', P, 1, { fill: 0, v: 1.1 }), ...seq('mf A4.8 Bb4.4 A4.4', 'vln', 1, { ...VLN, vib: 16 }), hit('odaiko', 1, 1, 12, 'ff'), hit('bdrum', 0, 1, 12, 'ff'),
      ...H.lead('Eb5.6 G5.10 | E5.4 G5.4 A5.8<', Q, 2), ...seq('ff Eb5.6 G5.10 | E5.4 G5.4 A5.8<', 'horn', 2, { ...HRN, oct: -1 }), ...H.hammer(Q, 2, '9--9--9-.9.9.9..|9.9.9.9.99999999'), ...H.riff(Q, 2, 'R--R--R-.R.R.R..|R.R.R.R.RRRRRRRR'), ...H.block(Q, 'organ', 2, '9--9--9-----....|9---------------', { mid: 64 }), ...H.low(prog('A'), 'organped', 3, { lo: 26, dyn: 'ff' }), ...H.block(Q, 'tptstac', 2, '9--9--9-........|9---9---9---9-9-', { mid: 68 }),
      ...drums('9..9..9..9.9.9..|9.9.9.9.99999999', 'odaiko', 2, 2, { v: 0.62 }), ...drums('3.3.4.4.55667789', 'snare', 3, 1, { v: 0.55 }), hit('crash', 1, 2, 0, 'ff'), hit('timproll', 1, 3, 0, 'ff'), hit('cym', 1, 3, 0, 'f'),
    ], 62); } },
    // a low line on the violins' bottom string over a hard rhythm in the piano's left hand, then First Light's four notes
    { name: 'THE LEFT HAND', bars: 8, build: () => { const P = prog('Dm Dm Dm Dm Bb Gm Eb A'), Q = prog('Bb Gm Eb A'), OST = "D3.2' D3.1 D3.1 A3.2' D3.2' Bb3.2' A3.2' F3.2' E3.2'", deep = (q, o = {}) => seq('ff ' + [OST, OST, OST, OST].join(' '), q, 0, o).concat(H.roll(Q, q, 4, { ...o, oct: 0, lo: 36 + 12 * (o.oct || 0), pat: [0, 0, 2, 0, 3, 2, 0, 2], dyn: 'ff', hold: 1.2 })); return H.hush([
      ...impact('D2', 0, { v: 1.1 }), ...deep('vcspic'), ...deep('cbspic', { oct: -1 }), ...deep('piano', { oct: -1, release: 0.4, v: 0.85 }), ...deep('piano', { release: 0.4, v: 0.75 }), ...deep('bassoon', { release: 0.15 }), ...deep('tbnstac', { v: 0.9 }).filter(e => e.t < 64),
      ...['vln', 'vla', 'vc'].flatMap((q, i) => seq('ff A3.16 | Bb3.8 A3.8 | D4.8 F4.8 | E4.4 D4.4 A3.8', q, 0, { ...VLN, vib: 16, oct: i === 2 ? -1 : 0, v: i === 1 ? 1.4 : 1 })), ...H.lead('F5.3 E5.3 D5.2 Bb4.8 | D5.3 C5.3 Bb4.2 G4.8 | G5.3 F5.3 Eb5.2 Bb4.8 | E5.3 F5.3 G5.2 A5.8<', Q, 4), ...seq('ff F5.3 E5.3 D5.2 Bb4.8 | D5.3 C5.3 Bb4.2 G4.8 | G5.3 F5.3 Eb5.2 Bb4.8 | E5.3 F5.3 G5.2 A5.8<', 'horn', 4, { ...HRN, oct: -1 }),
      ...H.bow(Q, 4), ...H.block(Q, 'tbnstac', 4, '9-.9-.9---......', { mid: 56 }), ...H.block(Q, 'tubastac', 4, '9-.9-.9---..9-9-', { low: true, n: 1, lo: 36 }), ...H.block(Q, 'hornstac', 4, '9-.9-.9---......', { mid: 62 }), ...H.tuned(P, 0, 'R..R..R.R..R..RR'),
      ...H.pad(Q, 'organ', 4, { mid: 62, dyn: 'f', release: 0.2 }), ...H.low(P, 'organped', 0, { lo: 26, dyn: 'f', release: 0.2 }), ...H.kit('march', 0, 8, { fill: true, crash: 0 }), hit('crash', 1, 4, 0, 'ff'), hit('crash', 1, 6, 0, 'f'),
    ], 126); } },
    { name: 'ONE WING', bars: 8, build: () => [...bed(D1), ...H.lead(VOX1, D1, 0), hit('gong', 0, 0, 0, 'f'), ...seq('f r.8 A4.8 | r.8 D5.8 | r.8 A4.8 | r.8 G4.8 | r.8 Bb4.8 | r.8 A4.8 | r.8 Bb4.8 | r.8 E4.8', 'horn', 0, HRN)] },
    { name: 'ONE WING, LOUDER', bars: 8, build: () => [...bed(D2, { fill: true, big: 1 }), ...H.lead(VOX2, D2, 0), ...seq('ff ' + VOX2, 'tpt', 0, { ...HRN, oct: -1 }), ...seq('ff ' + VOX2, 'horn', 0, { ...HRN, oct: -1 }), ...seq('f D5.16 | Bb4.16 | A4.16 | C5.16 | G4.16 | D5.16 | Eb5.16 | A4.16', 'gmtubes', 0, { release: 1.4 })] },
    { name: 'HIS TUNE', bars: 8, build: () => [...bed(D1), ...his(TUNE1), ...H.grand(TUNE1, D1, 0, { tr: 2, v: 1.1 })] },
    { name: 'BOTH AT ONCE', bars: 8, build: () => [...bed(D2, { fill: true, big: 1 }), ...his(TUNE2, { by: '-tpt -vc -tbn' }), ...H.grand(TUNE2, D2, 0, { tr: 2 }), ...seq('ff ' + VOX2, 'tpt', 0, { ...HRN, oct: -1 }), ...seq('ff ' + VOX2, 'tbn', 0, { ...HRN, oct: -2 }), ...seq('f ' + VOX2, 'vc', 0, { ...VLN, oct: -1 })] },
    { name: 'THE FALL', bars: 8, build: () => { const P = prog(FALL), C = prog('Dm Faug Dm Dm Bb Gm A7sus A7'); return [
      ...seq(FALLV.replace('mf', 'ff').replace('f D5', 'ff D5'), 'vln', 0, { ...VLN, vib: 16 }), ...seq(FALLV, 'horn', 0, { ...HRN, oct: -1 }), ...seq(FALLV, 'vla', 0, { ...VLN, oct: -1, v: 1.3 }), ...H.run(C, 'piano', 0, { mid: 74, pat: [5, 4, 3, 4, 3, 2, 3, 2, 1, 2, 1, 0, 1, 2, 3, 4], dyn: 'f', release: 0.8, hold: 2 }),
      ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'vc', 0, { lo: 36, dyn: 'f', vib: 8 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'tbn', 0, { lo: 46, dyn: 'mf' }), ...H.low(P, 'piano', 0, { lo: 24, dyn: 'f', release: 1 }), ...seq('mp A5.16 | A5.16 | D6.16 | D6.16 | Bb5.16 | G5.8 Bb5.8 | A5.16 | A5.16<', 'vln', 0, { ...VLN, attack: 0.1 }),
      ...H.kit('half', 0, 7), ...drums('3.3.4.4.55667789', 'snare', 7, 1, { v: 0.5 }), ...drums('9...9...9.9.9.9.', 'odaiko', 7, 1, { v: 0.55 }), hit('timproll', 1, 7, 0, 'f'), hit('gong', 1, 0, 0, 'f'), ...H.run(C, 'vlaspic', 0, { mid: 64, dyn: 'f' }).filter(e => e.t >= 64),
    ]; } },
    { name: 'THE STAIRS', bars: 8, build: () => H.stairs(prog(UP), UPT) },
    { name: 'FIRST LIGHT', bars: 8, build: () => { const P = prog(LIGHT); return [
      ...impact('F2', 0), ...H.tutti(LIGHTT, 0, { by: '-tbn' }), ...H.grand(LIGHTT, P, 0), ...H.sing('ff ' + LIGHTH, P, 0, { parts: 3, vow: 'ao' }), ...H.tuned(P, 0, 'R.......R...R.R.'),
      ...H.roll(P, 'piano', 0, { lo: 34, dyn: 'f', release: 0.5 }), ...H.run(P, 'harp', 0, { mid: 76, dyn: 'f', hold: 2, pat: [0, 1, 2, 3, 4, 5, 4, 3] }), ...H.run(P, 'vlaspic', 0, { mid: 65, dyn: 'f' }), ...H.low(P, 'tuba', 0, { lo: 34, dyn: 'f' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f' }), ...H.pad(P, 'organ', 0, { mid: 64, dyn: 'mf' }), ...H.pad(P, 'tbn', 0, { mid: 55, dyn: 'f' }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }),
      ...H.kit('drive', 0, 8, { fill: true, crash: 'ff', v: 0.9 }), hit('crash', 0, 4, 0, 'f'), hit('gong', 0, 0, 0, 'f'), ...seq('f F4.16 | C5.16 | D5.16 | Bb4.16 | G4.16 | C5.16 | F4.16 | A4.16', 'gmtubes', 0, { release: 1.4 }),
    ]; } },
    { name: 'A BREATH', bars: 4, bpm: 92, slow: [48, 1.5], build: () => { const P = prog('Bbmaj7 Gm7 Ebm/Gb Bb7'); return [
      ...seq('mf F5.4 E5.2 D5.2 A4.8 | D5.4 C5.2 Bb4.2 F4.8 | Gb4.8 Bb4.8 | f Ab4.8 D5.8<', 'vln', 0, { attack: 0.12, release: 0.9, vib: 18 }), ...seq('mp D4.8 F4.8 | Bb3.8 D4.8 | Eb4.16 | F4.16<', 'vc', 0, { attack: 0.2, release: 0.9, vib: 12 }), ...H.run(P, 'piano', 0, { every: 2, mid: 58, pat: [0, 1, 2, 3, 4, 3, 2, 1], dyn: 'mp', hold: 4, ...PNO }), ...H.low(P, 'piano', 0, { lo: 34, dyn: 'mf', ...PNO }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p' }), hit('timproll', 0, 3, 0, 'mf'), hit('cym', 1, 3, 0, 'f'),
    ]; } },
    // the last time through, up a half step: both tunes, and the choir comes back for the second half
    { name: 'BOTH, HIGHER', bars: 8, build: () => { const P = prog(A1.replace('maj7', ''), { tr: 3 }); return [...impact('Eb2', 0, { v: 1.1 }), ...bed(P, { big: 1 }), ...his(TUNE1, { tr: 3, by: '-tpt -vc -tbn' }), ...H.grand(TUNE1, P, 0, { tr: 3 }), ...seq('ff ' + VOX1, 'tpt', 0, { ...HRN, tr: 1, oct: -1 }), ...seq('ff ' + VOX1, 'tbn', 0, { ...HRN, tr: 1, oct: -2 }), ...seq('f ' + VOX1, 'vc', 0, { ...VLN, tr: 1, oct: -1 })]; } },
    { name: 'BOTH, TO THE END', bars: 8, build: () => { const P = prog(A2, { tr: 3 }); return H.hush([...bed(P, { fill: true, big: 1 }), ...his(TUNE2, { tr: 3, by: '-tpt' }), ...H.grand(TUNE2, P, 0, { tr: 3 }), ...seq('ff ' + VOX2, 'tpt', 0, { ...HRN, tr: 1 }), ...H.sing('ff ' + VOX2, P, 0, { tr: 1, parts: 3 }), ...seq('f Eb5.16 | B4.16 | Bb4.16 | Db5.16 | Ab4.16 | Eb5.16 | E5.16 | Bb4.16', 'gmtubes', 0, { release: 1.4 }), hit('crash', 1, 4, 0, 'ff'), hit('crash', 1, 6, 0, 'f')], 126); } },
    // the piano with nobody under it, and then one long chord
    { name: 'NIGHT', bars: 4, build: () => { const P = prog('Bb Eb A A'), Q = prog('Bb Eb'), R = prog('A'); return H.hush([
      ...H.hush([...H.lead('D5.6 F5.10 | Eb5.6 G5.10', Q, 0), ...seq('ff D5.6 F5.10 | Eb5.6 G5.10', 'horn', 0, { ...HRN, oct: -1 }), ...H.hammer(Q, 0, '9--9--9.9.9.9.9.|9--9--9.9.9.9...'), ...H.riff(Q, 0, 'R--R--R.R.R.R.R.|R--R--R.R.R.R...'), ...H.block(Q, 'organ', 0, '9--9--9---------|9--9--9-------..', { mid: 64 }), ...H.low(Q, 'organped', 0, { lo: 26, dyn: 'ff' }), ...H.block(Q, 'hornstac', 0, '9--9--9---------', { mid: 62 }), ...drums('9..9..9.9.9.9.9.|9..9..9.9.9.9...', 'odaiko', 0, 2, { v: 0.6 })], 30),
      ...H.grand('A3.8 Bb3.4 A3.4', P, 2, { fill: 0, v: 1.1 }), ...seq('mf A4.8 Bb4.4 A4.4', 'vln', 2, { ...VLN, vib: 16 }), hit('bdrum', 0, 2, 12, 'ff'), hit('odaiko', 1, 2, 12, 'ff'),
      ...H.lead('C#5.6 E5.10<', R, 3), ...seq('ff C#5.6 E5.10<', 'horn', 3, { ...HRN, oct: -1 }), ...H.hammer(R, 3, '9.9.9.9.99999999'), ...H.riff(R, 3, 'R.R.R.R.RRRRRRRR'), ...H.pad(R, 'organ', 3, { mid: 64, dyn: 'ff' }), ...H.low(R, 'organped', 3, { lo: 26, dyn: 'ff' }), ...H.pad(R, 'tbn', 3, { mid: 56, dyn: 'f', swell: 1 }), ...drums('3.3.4.4.55667789', 'snare', 3, 1, { v: 0.55 }), ...drums('9.9.9.9.99999999', 'odaiko', 3, 1, { v: 0.6 }), hit('timproll', 1, 3, 0, 'ff'), hit('crash', 1, 0, 0, 'ff'), hit('crash', 1, 1, 0, 'f'), hit('crash', 1, 3, 0, 'f'),
    ], 62); } },
  ],
});
})();
