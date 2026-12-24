'use strict';
// AREA 5'S SONGS (docs/plan/76-area-5.md, section 10; 2026-12-24). The titles are stand-ins; the user names things. How they are put together: js/songs/a4parts.js.
//   the road   road-sea "Keep It on Your Left" · road-raft "Everybody Knows a Different Verse" · road-tower "Four Hundred and Twelve"
//   act 1      fight-sea "Downhill" · elite-octopus "Put That Down" · elite-rocketeer "Still Here" · elite-theeight "In, Out"
//   act 2      fight-raft "Swaps Only" · elite-firechief "Where's the Fire?" · elite-shipwright "Measure Twice" · elite-kitefighter "A Mile of String"
//   act 3      fight-tower "Mind the Step" · elite-postman "Any Weather" · elite-shadowplayer "Both Hands" · elite-glassblower "Gather"
//   bosses     boss-whaler "Morning Throw", "The Big One" · boss-admirals "Whose Side", "On This We Agree" · boss-keeper "Four Hundred and Thirteen", "Lighting-Up Time"
//   the others boss-fairfoul "Make Up Your Mind" · boss-modeller "One to Seventy-Two", "In the Bottle" · boss-lodger "Nobody's Up There", "One More Before Bed" · boss-rival4 "All Three"
//   the story  both-dance "The Long Way Round" (scene 9) · one-turn "One Turn" (the end)
(() => {
const E = Epic, H = House, { drums, hit, DYN } = Mu, { prog } = H, S = A4Song;
const note = (t, inst, m, len, v, o = {}) => ({ t, inst, m, len, v, swell: 0, o });
// more for a song that is made already: f(section number, bars, steps to a bar) gives what to add to it
const more = (id, f) => SONGS[id].sections.forEach((x, i) => { const b = x.build, bl = SONGS[id].barLen; x.build = () => b().concat(f(i, x.bars, bl) || []); });
const less = (id, ...out) => SONGS[id].sections.forEach(x => { const b = x.build; x.build = () => b().filter(e => !out.includes(e.inst)); });
// the notes of each chord going up from a height, as fast as they're asked for
const rise = (P, inst, lo, n, every, v, o = {}) => P.ch.flatMap((c, j) => { if (o.odd != null && j % 2 !== o.odd) return []; const L = []; for (let m = lo; L.length < n; m++) if (c.pcs.includes(m % 12)) L.push(m); return L.map((m, i) => note(c.t + (o.at || 0) + i * every, inst, m, every * 1.3, v * (0.7 + 0.3 * i / n), o.x || {})); });
// ================================================================ act 1, the sea
S.short('fight-sea', {
  title: 'FIGHT · THE OPEN SEA', name: 'Downhill', info: 'A minor, then B minor · 6/8 · 132 bpm · the violas and cellos lean over one way and then the other, and the tune slides after them',
  bpm: 132, bl: 12, up: 2, to: 11, n: ['IT WAS LEVEL A MINUTE AGO', 'DOWNHILL', 'DOWNHILL, HOLDING ON', 'UP THE NEXT ONE', 'FLAT CALM'], intro: 'Am E7/G#', first: ['r.6 E5.6 | D5.4 C5.2 B4.6', 'clar*1.1 horn-1*.9'],
  A: 'Am G/B C F Dm Am/C E/G# E7', a: 'A4.4 C5.2 E5.6 | D5.4 B4.2 G4.6 | C5.4 E5.2 G5.4 E5.2 | F5.8 C5.4 | D5.4 F5.2 A5.6 | E5.4 C5.2 A5.6 | G#5.4 B5.2 E5.6 | E5.8 D5.2 B4.2<',
  B: 'C G/B Am Em F C/E Dm E7', b: 'E5.4 D5.2 C5.2 G4.4 | D5.4 C5.2 B4.6 | C5.4 D5.2 E5.2 A5.4 | G5.8 E5.4 | A5.4 G5.2 F5.2 C5.4 | G5.4 F5.2 E5.6 | F5.4 A5.2 D6.6 | B5.6 G#5.6<',
  C: 'Dm Am/C F E7', c: 'F5.6 E5.2 D5.4 | E5.6 C5.6 | F5.4 E5.2 C5.6 | B4.6 G#4.6<', alone: 'clar', ra: 'R.....r..R..', rb: 'R..r.rR..r.r', solo: 'clar*1.1 svln*.9', all: 'vln vln+1*.5 vla-1*1.1 horn-1 flute+1*.4', wave: 64,
  // two bars over one way, two bars back
  own: (P, n, v) => [...H.wave(P, 0, { mid: 58, dyn: 'mf', v: 0.95 * v, pat: [0, 1, 2, 3, 4, 3] }), ...(n > 2 ? [hit('cym', 0, 1, 6, 'mp', { barLen: 12 }), hit('cym', 0, 5, 6, 'mp', { barLen: 12 })] : [])],
});
S.short('elite-octopus', {
  title: 'ELITE · THE OCTOPUS', name: 'Put That Down', info: 'C-sharp minor, then D-sharp minor · 4/4 · 124 bpm · a bassoon on tiptoe, and a different player for every arm; nobody has the same note twice running',
  bpm: 124, up: 2, to: 3, n: ["SOMETHING'S UNDER THE TARP", 'PUT THAT DOWN', 'PUT THAT DOWN AS WELL', 'ALL EIGHT', "IT'S ONLY LOOKING"], intro: 'C#m G#7/C', first: ['C#5.2 r.2 E5.2 r.2 G#5.4 r.4 | F#5.2 r.2 D#5.2 r.2 C5.8', 'bassoon-1*1.5 clar-1*.7'],
  A: 'C#m G#7/C C#m A F#m C#m/E D#7 G#7', a: 'C#5.2 r.2 E5.2 r.2 G#5.4 F#5.2 G#5.2 | F#5.2 r.2 D#5.2 r.2 C5.8 | C#5.2 E5.2 G#5.2 C#6.2 B5.4 G#5.4 | A5.6 G#5.2 E5.8 | F#5.4 A5.2 C#6.2 A5.4 F#5.4 | G#5.4 E5.2 G#5.2 C#6.8 | D#6.4 C#6.4 A#5.4 G5.4 | G#5.8 C6.8<',
  B: 'E B/D# C#m G#m A E/G# F#m G#7', b: 'G#5.6 F#5.2 E5.4 B4.4 | F#5.6 E5.2 D#5.8 | E5.6 F#5.2 G#5.4 C#6.4 | B5.12 G#5.4 | C#6.6 B5.2 A5.4 E5.4 | B5.6 A5.2 G#5.8 | A5.6 C#6.2 F#5.8 | D#6.8 C6.8<',
  C: 'F#m C#m/E A G#7', c: 'A5.6 G#5.2 F#5.8 | G#5.6 E5.2 C#5.8 | A5.6 B5.2 C#6.8 | C6.8 G#5.8<', alone: 'bassoon', ra: 'R.....r...R.r...', rb: 'R..r..r.R..r.rr.', solo: 'bassoon-1*1.4 clar*.9', all: 'vln vln+1*.5 vla-1*1.1 bassoon-1*1.2 clar*.6',
  // an arm each: plucked cello, clarinet, horn, violas, bassoon, trombone, trumpet, and one that only knocks
  own: (P, n, v) => P.ch.flatMap((c, j) => { const W = [['vcpizz', 49, 6, 0.8], ['clar', 61, 14, 0.4], ['hornstac', 54, 10, 0.5], ['vlaspic', 61, 3, 0.6], ['bassoon', 45, 13, 0.55], ['tptstac', 66, 11, 0.32]]; return [0, 1].map(k => { const [q, lo, at, g] = W[(j * 5 + k * 3 + (j >> 1)) % 6]; let m = lo; while (!c.pcs.includes(m % 12)) m++; return note(c.t + at, q, m, 1.6, g * v); }); }),
});
S.short('elite-rocketeer', {
  title: 'ELITE · THE ROCKETEER', name: 'Still Here', info: 'G minor, then B-flat minor · 4/4 · 160 bpm · a line that goes up like a fuse every second bar, and trumpets where it goes off',
  bpm: 160, up: 3, to: 10, n: ['NINE YEARS OF THESE', 'STILL HERE', 'STILL HERE, OVER HERE', 'THE GOLD ONES', 'SMOKE'], intro: 'Gm D7/F#', first: ['r.8 D5.4 G5.4 | A5.6 F#5.2 D5.8<', 'tpt-1*.9 clar*.8'],
  A: 'Gm Eb F Bb Cm Gm/Bb A7 D7', a: 'D5.4 G5.4 Bb5.6 A5.2 | G5.4 Bb5.4 Eb6.8 | F5.4 A5.4 C6.6 Bb5.2 | D6.12 Bb5.4 | Eb6.6 D6.2 C6.4 G5.4 | Bb5.6 A5.2 G5.8 | E5.4 G5.4 C#6.8 | D6.8 F#5.8<',
  B: 'Bb F/A Gm Dm Eb Bb/D Cm D7', b: 'D6.6 C6.2 Bb5.4 F5.4 | C6.6 Bb5.2 A5.8 | Bb5.6 A5.2 G5.4 D5.4 | F5.12 A5.4 | G5.4 Bb5.4 Eb6.8 | D6.6 C6.2 Bb5.8 | C6.4 Eb6.4 G5.8 | F#5.8 A5.8<',
  C: 'Cm Gm/Bb Eb D7', c: 'Eb5.6 D5.2 C5.8 | D5.6 Bb4.2 G5.8 | G5.6 F5.2 Eb5.8 | D5.8 F#5.8<', alone: 'flute', ra: 'R...r...R..r..r.', rb: 'R..r..r.R..r.rr.', solo: 'tpt-1*1.0 clar*.9', all: 'vln vln+1*.5 vla-1 tpt-1 horn-1',
  own: (P, n, v) => [...rise(P, 'vlnspic', 55, 8, 1, 0.5 * v, { odd: 1, at: 8 }), ...Array.from({ length: Math.floor(n / 2) }, (_, i) => hit('cym', 0, i * 2 + (n > 2 ? 2 : 1), 0, 'mf')).filter(e => e.t < n * 16)],
});
S.short('elite-theeight', {
  title: 'ELITE · THE EIGHT', name: 'In, Out', info: 'A minor, then B minor · 4/4 · 120 bpm · a stroke on one and a stroke on three, all of them, horns and trombones together, and one very small trumpet shouting at them',
  bpm: 120, up: 2, to: 11, n: ['THE LITTLE ONE SAYS WHEN', 'IN, OUT', 'IN, OUT, HARDER', 'ONE MORE MILE', 'EASY ALL'], intro: 'Am E7', first: ['A4.6 r.2 C5.6 r.2 | B4.6 r.2 G#4.8', 'horn*1.2 vc*1.1'],
  A: 'Am Am F E7 Dm Am/C B7 E7', a: 'A4.6 B4.2 C5.4 E5.4 | D5.6 C5.2 A4.8 | F5.6 E5.2 C5.4 A5.4 | G#5.8 E5.8 | F5.6 E5.2 D5.4 A5.4 | C6.6 B5.2 A5.8 | A5.4 F#5.4 D#5.8 | E5.8 G#5.8<',
  B: 'C G/B Am Em F C/E Dm E7', b: 'E5.6 D5.2 C5.4 G4.4 | D5.6 E5.2 B4.8 | C5.6 D5.2 E5.4 A5.4 | G5.12 B5.4 | C6.6 B5.2 A5.4 F5.4 | G5.6 F5.2 E5.8 | F5.4 A5.4 D6.8 | B5.8 G#5.8<',
  C: 'Dm Am/C F E7', c: 'F5.6 E5.2 D5.8 | E5.6 C5.2 A4.8 | A5.6 G5.2 F5.8 | E5.8 G#5.8<', alone: 'horn', ra: 'R.....r.R.....r.', rb: 'R..r..r.R..r..rr', solo: 'horn-1*1.3 vc-1*1.1', all: 'vln horn-1*1.1 tbn-2*1.1 vc-1 vla-1',
  own: (P, n, v) => [...drums('9.......8.......', 'odaiko', 0, n, { v: 0.55 * v }), ...H.block(P, 'tptstac', 0, '......6.......65', { mid: 72, n: 1, dyn: 'mf', v: 0.5 * v })],
});
// ================================================================ act 2, the Raft
const REEL = { A: 'D C G/B D D C G A7', a: 'D5.2 F#5.2 A5.2 F#5.2 D5.2 F#5.2 A5.4 | C6.2 B5.2 A5.2 G5.2 E5.4 C5.4 | B4.2 D5.2 G5.2 B5.2 A5.2 G5.2 D5.4 | F#5.4 E5.2 F#5.2 D5.8 | D5.2 F#5.2 A5.2 F#5.2 D6.4 A5.4 | C6.2 B5.2 C6.2 G5.2 E5.4 G5.4 | B5.4 G5.2 B5.2 D6.4 B5.4 | A5.4 C#6.4 E5.4 A5.4<',
  B: 'G D/F# Em Bm C G/B A7 A7', b: 'B5.6 A5.2 G5.4 D5.4 | A5.6 G5.2 F#5.8 | G5.6 F#5.2 E5.4 B5.4 | D6.12 B5.4 | C6.6 B5.2 G5.4 E5.4 | B5.6 A5.2 G5.8 | A5.4 B5.4 C#6.8 | E5.8 C#6.8<' };
S.short('fight-raft', {
  title: 'FIGHT · THE RAFT', name: 'Swaps Only', info: 'D major with a flat seventh, then E · 4/4 · 150 bpm · a reel: fiddle, clarinets pushing on the off beats like a squeezebox, plucked basses, and everybody on the boat joining in',
  bpm: 150, ...REEL, up: 2, to: 4, n: ['SOMEBODY STARTS', 'SWAPS ONLY', 'SWAPS ONLY, THE WHOLE STREET', 'ROUND THE FLOOR', 'SITTING THIS ONE OUT'], intro: 'D A7', first: ['D5.2 F#5.2 A5.2 F#5.2 D5.4 A4.4 | C#5.4 E5.4 A5.8', 'svln*1.3'],
  C: 'Em Bm/D G A7', c: 'G5.6 F#5.2 E5.4 B4.4 | D5.6 F#5.2 B5.8 | B5.6 A5.2 G5.8 | E5.8 C#5.8<', alone: 'clar', ra: 'R...r...R...r.r.', rb: 'R.r.R.r.R.r.R.rr', solo: 'svln*1.4 clar*.5', all: 'vln vln+1*.5 svln*.8 flute*.8 vla-1',
  own: (P, n, v) => [...H.block(P, 'clar', 0, '..6...6...6...6.', { mid: 62, dyn: 'mf', v: 0.5 * v, gate: 0.6 }), ...H.block(P, 'vcpizz', 0, '8.......7.......', { mid: 50, n: 1, low: 1, lo: 38, dyn: 'f', v: 0.8 * v }), ...drums('......5.......5.', 'wood', 0, n, { v: 0.25 * v })], mix: { wood: 0.25, vcpizz: 0.6 },
});
S.short('elite-firechief', {
  title: 'ELITE · THE FIRE CHIEF', name: "Where's the Fire?", info: 'D minor, then F minor · 4/4 · 166 bpm · a two-note alarm that never stops for more than a bar, trumpets, side drum, everybody running',
  bpm: 166, to: 5, n: ['A BELL', "WHERE'S THE FIRE?", "WHERE'S THE FIRE? THERE!", 'UP THE LADDER', 'SMOKE, OR FOG'], intro: 'Dm A7/C#', first: ['D5.2 A5.2 D5.2 A5.2 D5.2 A5.2 D5.2 A5.2 | E5.8 C#5.8<', 'tpt*.8 horn-1'],
  A: 'Dm Dm/F Bb A7 Gm Dm/F E7 A7', a: 'A5.4 D5.2 A5.2 D6.4 A5.4 | F5.4 D5.2 F5.2 A5.8 | Bb5.4 F5.2 Bb5.2 D6.8 | E6.8 C#6.4 A5.4 | Bb5.4 D6.4 G5.8 | A5.6 G5.2 F5.4 D5.4 | E5.4 G#5.4 B5.8 | A5.8 C#6.8<',
  B: 'F C/E Dm Am Bb F/A G A7', b: 'A5.6 G5.2 F5.4 C5.4 | G5.6 F5.2 E5.8 | F5.6 G5.2 A5.4 D6.4 | C6.12 A5.4 | D6.6 C6.2 Bb5.4 F5.4 | C6.6 Bb5.2 A5.8 | B5.4 D6.4 G5.8 | C#6.8 A5.8<',
  C: 'Gm Dm/F Bb A7', c: 'Bb5.6 A5.2 G5.8 | A5.6 F5.2 D5.8 | F5.6 E5.2 D5.8 | C#5.8 E5.8<', alone: 'horn', ra: 'R...r.r.R...r.r.', rb: 'R..r..r.R.r.r.rr', solo: 'tpt-1*1.1 clar*.8', all: 'vln vln+1*.5 tpt-1*1.1 horn-1 vla-1', k0: 'march',
  // the alarm: root and fifth
  own: (P, n, v) => P.ch.flatMap((c, j) => (j % 4 === 3 ? [] : [0, 2, 4, 6].map(k => { let r = 62; while (r % 12 !== c.pcs[0]) r++; return note(c.t + 8 + k, 'hornstac', r - 12 + (k % 4 ? 7 : 0), 1.4, 0.42 * v); }))),
});
S.short('elite-shipwright', {
  title: 'ELITE · THE SHIPWRIGHT', name: 'Measure Twice', info: 'C minor, then D minor · 4/4 · 132 bpm · hammers on wood, one player and then another, with a hole left in every bar for the one she is lining up',
  bpm: 132, up: 2, to: 2, n: ['A PENCIL BEHIND EACH EAR', 'MEASURE TWICE', 'MEASURE TWICE, HIT ONCE', "SHE'S BUILT A WHOLE SHIP", 'SANDING IT DOWN'], intro: 'Cm G7/B', first: ['C5.3 D5.1 Eb5.4 G5.8 | F5.3 D5.1 B4.4 G4.8', 'bassoon-1*1.3 clar'],
  A: 'Cm Fm/C G7/B Cm Ab Fm D7 G7', a: 'C5.3 D5.1 Eb5.4 G5.6 F5.2 | Ab5.4 F5.4 C5.8 | D5.3 Eb5.1 F5.4 B5.6 Ab5.2 | G5.8 Eb5.8 | C6.6 Bb5.2 Ab5.4 Eb5.4 | F5.4 Ab5.4 C6.8 | F#5.4 A5.4 D6.4 C6.4 | B5.8 G5.8<',
  B: 'Eb Bb/D Cm Gm Ab Eb/G Fm G7', b: 'G5.6 F5.2 Eb5.4 Bb4.4 | F5.6 Eb5.2 D5.8 | Eb5.6 D5.2 C5.4 G5.4 | Bb5.12 D6.4 | C6.6 Bb5.2 Ab5.4 Eb5.4 | Bb5.6 Ab5.2 G5.8 | Ab5.4 C6.4 F5.8 | D6.8 B5.8<',
  C: 'Fm Cm/Eb Ab G7', c: 'Ab5.6 G5.2 F5.8 | G5.6 Eb5.2 C5.8 | C5.6 D5.2 Eb5.8 | D5.8 B4.8<', alone: 'clar', ra: 'R...r...R.r.....', rb: 'R..r..r.R.r.r.r.', solo: 'clar*1.1 bassoon-1*1.3', all: 'vln vln+1*.5 horn-1 vla-1 vc-1',
  own: (P, n, v) => [...drums('9..79...9.7.....|9..79...9.7.6.6.', 'wood', 0, n, { v: 0.42 * v }), ...drums('....8.......8...', 'taiko', 0, n, { v: 0.3 * v })], mix: { wood: 0.34 },
});
S.short('elite-kitefighter', {
  title: 'ELITE · THE KITE FIGHTER', name: 'A Mile of String', info: 'E minor, then G minor · 6/8 · 146 bpm · one long line for violins that swoops and is pulled up again, a flute over it, very little underneath',
  bpm: 146, bl: 12, to: 7, n: ['FORTY METERS OF PAPER', 'A MILE OF STRING', 'A MILE OF STRING, PULLED TIGHT', 'EVERY KITE IN TOWN', 'NO WIND'], intro: 'Em B7/D#', first: ['B5.4 G5.2 E5.6 | F#5.4 A5.2 B5.6', 'flute*1.1'],
  A: 'Em D/F# G C Am Em/G F#dim7 B7', a: 'B5.4 G5.2 E5.6 | D5.4 F#5.2 A5.6 | B5.4 D6.2 G5.6 | E6.8 C6.4 | C6.4 A5.2 E5.6 | B5.4 G5.2 B5.2 E6.4 | D#6.4 C6.2 A5.6 | B5.6 F#5.6<',
  B: 'G D/F# Em Bm C G/B Am B7', b: 'B5.4 A5.2 G5.2 D5.4 | A5.4 G5.2 F#5.6 | G5.4 F#5.2 E5.2 B5.4 | D6.8 F#5.4 | E6.4 D6.2 C6.2 G5.4 | D6.4 B5.2 G5.6 | C6.4 B5.2 A5.2 E5.4 | D#5.6 F#5.6<',
  C: 'Am Em/G C B7', c: 'C6.6 B5.2 A5.4 | B5.6 G5.6 | E5.4 G5.2 C6.6 | B5.6 F#5.6<', alone: 'flute', ra: 'R...........', rb: 'R..r..R..r.r', solo: 'svln*1.4 flute*.7', all: 'vln vln+1*.4 flute*.8 vla-1*1.1 vc-1', wave: 66,
  own: (P, n, v) => H.wave(P, 0, { mid: 68, dyn: 'mf', v: 0.75 * v, pat: [4, 3, 1, 0, 2, 3] }),
});
// ================================================================ act 3, the lighthouse
S.short('fight-tower', {
  title: 'FIGHT · THE LIGHTHOUSE', name: 'Mind the Step', info: 'C minor, then E-flat minor · 7/8 · 142 bpm · seven to a bar, because no two of the stairs are the same height; the bass goes up them one at a time',
  bpm: 142, bl: 14, to: 3, n: ['WIPE YOUR FEET', 'MIND THE STEP', 'MIND THE NEXT ONE', 'ROUND AND UP', 'A LANDING'], intro: 'Cm G7', first: ['C5.2 D5.2 Eb5.2 F5.2 G5.6 | F5.4 D5.4 B4.6', 'clar*1.1 bassoon-1'],
  A: 'Cm Ab/C Bb/D Eb Fm Cm/G D7 G7', a: 'G4.4 C5.4 Eb5.6 | Eb5.4 D5.2 C5.8 | D5.4 F5.4 Bb5.6 | G5.6 F5.2 Eb5.6 | F5.4 Ab5.4 C6.6 | G5.4 Eb5.2 C5.8 | F#5.4 A5.4 D5.6 | B4.6 D5.8<',
  B: 'Eb Bb/D Cm Gm Ab Eb/G D7 G7', b: 'G5.4 F5.2 Eb5.2 Bb4.6 | F5.4 Eb5.2 D5.8 | Eb5.4 D5.2 C5.2 G5.6 | Bb5.8 G5.6 | C6.4 Bb5.2 Ab5.2 Eb5.6 | Bb5.4 Ab5.2 G5.8 | A5.4 F#5.4 D6.6 | B5.8 G5.6<',
  C: 'Fm Cm/Eb Ab G7', c: 'Ab5.6 G5.2 F5.6 | G5.6 Eb5.2 C5.6 | C5.4 D5.4 Eb5.6 | D5.6 B4.8<', alone: 'clar', ra: 'R...r...R..r..', rb: 'R.r.R.r.R.rR.r', solo: 'clar*1.1 svln*.8', all: 'vln vln+1*.5 horn-1 vla-1*1.1 clar*.6',
  own: (P, n, v) => drums('8...5...7..5..', 'wood', 0, n, { barLen: 14, v: 0.3 * v }), mix: { wood: 0.28 },
});
S.short('elite-postman', {
  title: 'ELITE · THE POSTMAN', name: 'Any Weather', info: 'F-sharp minor, then A minor · 4/4 · 126 bpm · a small neat march for clarinet and side drum that keeps to its time whatever the rest of them are doing',
  bpm: 126, to: 9, n: ['A KNOCK', 'ANY WEATHER', 'ANY WEATHER, SIGN HERE', 'NINE YEARS OF IT', 'NOBODY IN'], intro: 'F#m C#7/F', first: ['F#5.3 G#5.1 A5.4 C#6.8 | B5.3 A5.1 G#5.4 F5.8', 'clar*1.1 bassoon-1'],
  A: 'F#m C#7/F F#m D Bm F#m/A G#7 C#7', a: 'F#5.3 G#5.1 A5.4 C#6.4 A5.4 | G#5.3 A5.1 B5.4 F5.8 | F#5.3 A5.1 C#6.4 F#5.4 A5.4 | F#5.8 D5.8 | B5.3 C#6.1 D6.4 F#5.4 B5.4 | A5.6 G#5.2 F#5.8 | D#5.4 F#5.4 C6.8 | C#6.8 F5.8<',
  B: 'A E/G# F#m C#m D A/C# Bm C#7', b: 'C#6.6 B5.2 A5.4 E5.4 | B5.6 A5.2 G#5.8 | A5.6 G#5.2 F#5.4 C#6.4 | E5.12 G#5.4 | D6.6 C#6.2 A5.4 F#5.4 | C#6.6 B5.2 A5.8 | B5.4 D6.4 F#5.8 | F5.8 G#5.8<',
  C: 'Bm F#m/A D C#7', c: 'D6.6 C#6.2 B5.8 | C#6.6 A5.2 F#5.8 | F#5.6 E5.2 D5.8 | C#5.8 F5.8<', alone: 'clar', ra: 'R...r...R...r.rr', rb: 'R..r..r.R..r.rrr', solo: 'clar*1.2 bassoon-1*1.2', all: 'vln vln+1*.5 clar*.8 horn-1 vla-1', k0: 'march',
  own: (P, n, v) => drums('7...4.447...4.4.', 'snare', 0, n, { v: 0.32 * v }),
});
S.short('elite-shadowplayer', {
  title: 'ELITE · THE SHADOW PLAYER', name: 'Both Hands', info: 'B-flat minor, then C minor · 3/4 · 150 bpm · a tune for one hand, clarinet, and the same thing a beat later and an octave down, in the basses, where the shadow is',
  bpm: 150, bl: 12, up: 2, to: 0, n: ['WATCH THE WALL', 'BOTH HANDS', 'BOTH HANDS, BIGGER', 'THE WOLF', 'JUST A HAND'], intro: 'Bbm F7/A', first: ['F5.4 r.2 Db5.2 Bb4.4 | C5.4 r.2 Eb5.2 A4.4', 'clar*1.2'],
  A: 'Bbm F7/A Bbm/Db Gb Ebm Bbm/F C7 F7', a: 'F5.4 r.2 Db5.2 Bb4.4 | C5.4 r.2 Eb5.2 A4.4 | Db5.4 F5.2 Bb5.6 | Bb5.4 Gb5.2 Db5.6 | Eb5.4 Gb5.2 Bb5.6 | F5.4 Db5.2 Bb4.6 | E5.4 G5.2 Bb5.6 | A5.6 C6.6<',
  B: 'Db Ab/C Bbm Fm Gb Db/F Ebm F7', b: 'F5.4 Eb5.2 Db5.2 Ab4.4 | Eb5.4 Db5.2 C5.6 | Db5.4 Eb5.2 F5.2 Bb5.4 | Ab5.8 C6.4 | Bb5.4 Ab5.2 Gb5.2 Db5.4 | Ab5.4 Gb5.2 F5.6 | Gb5.4 Bb5.2 Eb6.6 | C6.6 A5.6<',
  C: 'Ebm Bbm/Db Gb F7', c: 'Gb5.6 F5.2 Eb5.4 | F5.6 Db5.6 | Db6.4 C6.2 Bb5.6 | A5.6 C6.6<', alone: 'clar', ra: 'R.......r...', rb: 'R...r...r.r.', solo: 'clar*1.3', all: 'vln vln+1*.5 clar*.8 vla-1 horn-1',
  // the shadow: the chord's own notes, low, one beat behind
  own: (P, n, v) => P.ch.flatMap(c => { let r = 34; while (r % 12 !== c.pcs[0]) r++; return [note(c.t + 4, 'bassoon', r + 12, 1.8, 0.7 * v), note(c.t + 6, 'vcpizz', r + 12 + (c.pcs.includes((r + 3) % 12) ? 3 : 4), 1.8, 0.8 * v), note(c.t + 8, 'bassoon', r, 3.4, 0.8 * v)]; }),
});
S.short('elite-glassblower', {
  title: 'ELITE · THE GLASSBLOWER', name: 'Gather', info: 'E-flat minor, then F minor · 4/4 · 104 bpm · slow and heavy, brass poured out in long notes; and very high up, whenever something has gone cold, one small ring',
  bpm: 104, up: 2, to: 5, n: ['THE FURNACE', 'GATHER', 'GATHER, AND SWING', 'ONE PIECE OF GLASS', 'DON\'T TOUCH IT'], intro: 'Ebm Bb7/D', first: ['Eb5.6 F5.2 Gb5.8 | F5.8 D5.8', 'horn-1*1.3 vc-1*1.1'],
  A: 'Ebm B Ebm/Gb Bb7 Abm Ebm/Bb F7 Bb7', a: 'Eb5.6 F5.2 Gb5.4 Bb5.4 | B5.6 Bb5.2 Gb5.8 | Bb5.6 Ab5.2 Gb5.4 Eb5.4 | F5.8 D5.8 | Ab5.6 B5.2 Eb6.8 | Bb5.6 Ab5.2 Gb5.8 | A5.4 C6.4 Eb6.8 | D6.8 Bb5.8<',
  B: 'Gb Db/F Ebm Bbm B Gb/Bb Abm Bb7', b: 'Bb5.6 Ab5.2 Gb5.4 Db5.4 | Ab5.6 Gb5.2 F5.8 | Gb5.6 Ab5.2 Bb5.4 Eb6.4 | Db6.12 Bb5.4 | B5.6 Db6.2 Eb6.4 Gb5.4 | Db6.6 B5.2 Bb5.8 | B5.6 Ab5.2 Eb5.8 | F5.8 D6.8<',
  C: 'Abm Ebm/Gb B Bb7', c: 'B5.6 Bb5.2 Ab5.8 | Bb5.6 Gb5.2 Eb5.8 | Eb5.6 F5.2 Gb5.8 | F5.8 D5.8<', alone: 'oboe', ra: 'R...r.r.R.....rr', rb: 'R..r..r.R..r.rrr', solo: 'horn-1*1.3 vc-1*1.1', all: 'vln horn-1*1.2 tbn-2*1.1 vc-1 vla-1',
  own: (P, n, v) => P.ch.flatMap((c, j) => { if (j % 2 === 0) return []; let m = 84; while (!c.pcs.includes(m % 12)) m++; return [note(c.t + 12, 'glock', m, 6, 0.3 * v, { release: 1.6 })]; }), mix: { glock: 0.16 },
});
// ================================================================ the bosses
S.boss('boss-whaler', {
  title: 'BOSS · THE WHALER', name: 'Morning Throw', info: 'D minor, then E minor, First Light in D · 6/8 · 120 bpm · a sea song for one violin and one big drum, and then the whole boat',
  bpm: 120, bl: 12, key: -1, up: 2, to: 4, alone: 'svln', solo: 'svln*1.4 clar-1*.5', n: ['THAT IS MY WHALE', 'MORNING THROW', 'MORNING THROW, NINTH YEAR', 'LINE OUT', 'IT GIVES IT BACK'], P: 'Dm Am/C Bb A7', p: 'A5.4 F5.2 D5.6 | E5.4 C5.2 A5.6 | Bb5.4 A5.2 F5.6 | E5.6 C#5.6<',
  A: 'Dm C Dm Am Bb F/A Gm A7', a: 'D5.4 E5.2 F5.2 A5.4 | G5.4 E5.2 C5.6 | D5.4 F5.2 A5.2 D6.4 | C6.4 A5.2 E5.6 | D6.4 Bb5.2 F5.6 | C6.4 A5.2 F5.6 | Bb5.4 A5.2 G5.2 D5.4 | E5.6 C#5.6<',
  B: 'F C/E Dm Am Bb F/A G A7', b: 'A5.4 G5.2 F5.2 C5.4 | G5.4 F5.2 E5.6 | F5.4 G5.2 A5.2 D6.4 | C6.8 A5.4 | D6.4 C6.2 Bb5.2 F5.4 | C6.4 Bb5.2 A5.6 | B5.4 D6.2 G5.6 | C#6.6 E5.6<', ra: 'R.....R...r.', rb: 'R..r..R..r.r',
  own: (P, n, v) => drums('9.....7.....', 'bdrum', 0, n, { barLen: 12, v: 0.55 * v }),
  s: { name: 'The Big One', info: 'D minor, then E minor, First Light in D · 6/8 · 100 bpm · the same song at the size of what is under the boat; two cellos going down very slowly are the whale, and what it sings is First Light at a quarter of the speed', bpm: 100, tr: 0, up: 2, to0: 2, to: 4, key: -1, alone: 'vc', n: ['PALE GREEN', 'THE BIG ONE', 'THE BIG ONE, TOWING', 'UNDER US'], ra: 'R.....R.....', rb: 'R..r..R..r..', C: 'Gm Dm/F Bb A7', c: 'Bb5.6 A5.2 G5.4 | A5.6 F5.6 | D6.4 C6.2 Bb5.6 | A5.6 C#5.6<' },
});
// the whale: one note a bar, sliding down
{ const W = { A: [45, 43, 41, 40, 38, 36, 38, 37], B: [45, 43, 41, 40, 38, 36, 43, 45], L: [43, 41, 39, 36, 41, 38, 43, 41] };
  more('boss-whaler-2', (i, n, bl) => { const L = { 1: ['A', 0], 2: ['B', 0], 5: ['A', 2], 6: ['L', -1] }[i]; return L ? W[L[0]].flatMap((m, j) => [note(j * bl + (j ? 0 : 0.5), 'vc', m + L[1] + 12 * (m + L[1] < 36), bl * 0.98, 0.62, { attack: 0.5, release: 1.1, vib: 9 }), note(j * bl + 1, 'horn', m + L[1] + 12, bl * 0.9, 0.26, { attack: 0.7, release: 1.2 })]) : []; }); }
S.boss('boss-admirals', {
  title: 'BOSS · THE TWO ADMIRALS', name: 'Whose Side', info: 'F minor, then G minor, First Light in F · 4/4 · 126 bpm · two marches at once: the brass has one and the woodwinds have another, and neither will wait for the other to finish',
  bpm: 126, key: 2, up: 2, to: 7, alone: 'horn', alone2: 'clar', solo: 'horn-1*1.3 bassoon-1', n: ['TWO HATS', 'WHOSE SIDE', 'WHOSE SIDE, MINE', 'FIRE WHEN YOU LIKE', 'THE CABIN BOY'], P: 'Fm C7/E Db C7', p: 'F5.3 G5.1 Ab5.4 C6.8 | Bb5.3 Ab5.1 G5.4 E5.8 | F5.6 Ab5.2 Db6.8 | C6.8 E5.8<',
  A: 'Fm C7 Fm Eb Db Ab/C G7 C7', a: 'F5.3 G5.1 Ab5.4 C6.4 F5.4 | E5.3 F5.1 G5.4 Bb5.8 | Ab5.3 Bb5.1 C6.4 F5.4 C6.4 | Bb5.8 G5.8 | F5.6 Ab5.2 Db6.4 Ab5.4 | C6.6 Bb5.2 Ab5.8 | B5.4 D6.4 F5.8 | E5.8 G5.8<',
  B: 'Ab Eb/G Fm Cm Db Ab/C Bbm C7', b: 'C6.6 Bb5.2 Ab5.4 Eb5.4 | Bb5.6 Ab5.2 G5.8 | Ab5.6 G5.2 F5.4 C6.4 | Eb6.12 G5.4 | F5.6 Ab5.2 Db6.8 | Eb6.6 Db6.2 C6.8 | Db6.4 F5.4 Bb5.8 | G5.8 E5.8<', ra: 'R...r...R...r.rr', rb: 'R..r..r.R..r.rrr',
  // the other one's march: woodwinds, answering in the holes, always a beat and a half late
  own: (P, n, v) => [...drums('8...4.448...4.4.|8...4.448.6.4444', 'snare', 0, n, { v: 0.4 * v }), ...P.ch.flatMap((c, j) => { const L = []; for (let m = 72; L.length < 4; m++) if (c.pcs.includes(m % 12)) L.push(m); return (j % 2 ? [2, 1, 0, 1] : [0, 1, 2, 1]).map((k, i) => note(c.t + 6 + [0, 3, 4, 6][i], 'flute', L[k], [2.6, 0.9, 1.8, 3][i], 0.4 * v, { attack: 0.03, release: 0.2 })); })],
  s: { name: 'On This We Agree', info: 'G minor, then A minor, First Light in F · 4/4 · 144 bpm · the two of them turn out to fit; both marches together, and nobody is late', bpm: 144, tr: 2, up: 2, to0: 7, to: 9, key: 2, alone: 'horn', n: ['SHAKING HANDS', 'ON THIS WE AGREE', 'BOTH SIDES', 'ONE FLEET'], ra: 'R...r.r.R...r.rr', rb: 'R.r.r.r.R.r.rrrr', C: 'Bbm Fm/Ab Db C7', c: 'Db6.6 C6.2 Bb5.8 | C6.6 Ab5.2 F5.8 | Ab5.6 F5.2 Db5.8 | E5.8 G5.8<' },
});
S.boss('boss-keeper', {
  title: 'BOSS · THE KEEPER', name: 'Four Hundred and Thirteen', info: 'C minor, then E-flat minor, First Light in E-flat · 4/4 · 112 bpm · clockwork, and a piano going up the stairs five at a time and starting again at the bottom',
  bpm: 112, key: 0, up: 3, to: 3, alone: 'piano', alone2: 'svln', solo: 'piano*1.3 clar*.8', n: ['NOT LIT', 'FOUR HUNDRED AND THIRTEEN', 'FOUR HUNDRED AND THIRTEEN, TWICE A DAY', 'ROUND SHE GOES', 'THE STARS, EVERY NIGHT'], P: 'Cm G7/B Ab G7', p: 'C5.4 D5.4 Eb5.4 G5.4 | F5.4 D5.4 B4.8 | C5.4 Eb5.4 Ab5.8 | G5.8 B4.8<',
  A: 'Cm G/B Ab Eb/G Fm Cm/Eb D7 G7', a: 'C5.2 D5.2 Eb5.2 F5.2 G5.8 | D5.2 Eb5.2 F5.2 G5.2 B5.8 | Eb5.2 F5.2 G5.2 Ab5.2 C6.8 | Bb5.6 Ab5.2 G5.8 | F5.2 G5.2 Ab5.2 Bb5.2 C6.4 F5.4 | G5.2 F5.2 Eb5.2 D5.2 C5.8 | F#5.4 A5.4 D6.8 | B5.8 G5.8<',
  B: 'Eb Bb/D Cm Gm Ab Eb/G Fm G7', b: 'G5.6 F5.2 Eb5.4 Bb4.4 | F5.6 G5.2 D5.8 | Eb5.6 F5.2 G5.4 C6.4 | Bb5.12 D6.4 | C6.6 Bb5.2 Ab5.4 Eb5.4 | Bb5.6 G5.2 Eb6.8 | Ab5.4 C6.4 F5.8 | D6.8 B5.8<', ra: 'R...r...R...r...', rb: 'R..r..r.R..r.rr.',
  own: (P, n, v) => drums('8.4.6.4.8.4.6.4.', 'wood', 0, n, { v: 0.3 * v }), mix: { wood: 0.28 },
  s: { name: 'Lighting-Up Time', info: 'C minor, then D minor, First Light in E-flat · 4/4 · 132 bpm · the ticking stops. First Light with everything there is, then with only the strings, then with one violin, a little thinner every time as she is', bpm: 132, tr: 0, up: 2, to0: 0, to: 2, key: 0, alone: 'piano', n: ['SHE GETS IN', 'LIGHTING-UP TIME', 'THE COLOR OF MORNING', "IT'S MY SIZE"], ra: 'R..r..r.R..r..r.', C: 'Fm Cm/Eb Ab G7', c: 'C6.6 Bb5.2 Ab5.8 | G5.6 Eb5.2 C5.8 | Eb5.6 F5.2 Ab5.8 | G5.8 B4.8<' },
});
less('boss-keeper-2', 'wood');
{ const L = E.LIGHT[16], S2 = SONGS['boss-keeper-2'].sections; S2.push(
  { name: 'FIRST LIGHT, THE STRINGS', bars: 8, build: () => { const P = prog(L.TP); return [...E.bed(P, { soft: 1, lh: undefined, wave: 62, v: 0.8 }), ...E.play(L.T, 'vln*.9 vla-1*.8 vc-1*.7', {})]; } },
  { name: 'FIRST LIGHT, ONE VIOLIN', bars: 8, bpm: 100, slow: [7 * 16, 1.5], build: () => E.calm(prog(L.TP), L.T, { who: 'svln', roll: 0 }) }); }
S.boss('boss-modeller', {
  title: 'BOSS · THE MODEL MAKER', name: 'One to Seventy-Two', info: 'C-sharp minor, then E minor, First Light in E · 3/4 · 132 bpm · a music box, hers and nobody else\'s, and a tune small enough to fit on a table',
  bpm: 132, bl: 12, key: 1, up: 3, to: 4, alone: 'gmmbox', alone2: 'svln', solo: 'gmmbox*1.0 svln*.8', n: ['DON\'T BREATHE ON IT', 'ONE TO SEVENTY-TWO', 'ONE TO SEVENTY-TWO, FROM CLOSE UP', 'ONE TO ONE', 'THE BOATS IN THE WINDOW'], P: 'C#m G#7/C A G#7', p: 'G#5.4 E5.2 C#5.6 | F#5.4 D#5.2 C5.6 | E5.4 A5.2 C#6.6 | C6.6 D#5.6<',
  A: 'C#m G#7/C C#m/E A F#m C#m/G# D#7 G#7', a: 'C#5.4 E5.2 G#5.6 | F#5.4 D#5.2 C5.6 | E5.4 G#5.2 C#6.6 | C#6.4 A5.2 E5.6 | A5.4 F#5.2 C#5.6 | G#5.4 E5.2 C#6.6 | A#5.4 G5.2 D#5.6 | G#5.6 C6.6<',
  B: 'E B/D# C#m G#m A E/G# F#m G#7', b: 'G#5.4 F#5.2 E5.2 B4.4 | F#5.4 E5.2 D#5.6 | E5.4 F#5.2 G#5.2 C#6.4 | B5.8 G#5.4 | C#6.4 B5.2 A5.2 E5.4 | B5.4 A5.2 G#5.6 | A5.4 C#6.2 F#5.6 | D#5.6 C6.6<', ra: 'R...........', rb: 'R...r...r.r.',
  own: (P, n, v) => H.run(P, 'gmmbox', 0, { mid: 76, dyn: 'mp', v: 0.7 * v, every: 2, pat: [0, 2, 1, 2, 3, 2] }), mix: { gmmbox: 0.3 },
  s: { name: 'In the Bottle', info: 'C-sharp minor, then D-sharp minor, First Light in E · 3/4 · 156 bpm · the same tune with a real storm in it: cork in, whole orchestra, and the box still going somewhere underneath', bpm: 156, tr: 0, up: 2, to0: 1, to: 3, key: 1, alone: 'gmmbox', n: ['THE CORK', 'IN THE BOTTLE', 'A REAL SEA', 'VERY SMALL'], ra: 'R...r...r.r.', rb: 'R.r.r.r.r.r.', C: 'F#m C#m/E A G#7', c: 'C#6.6 B5.2 A5.4 | G#5.6 E5.6 | E5.4 F#5.2 A5.6 | G#5.6 C6.6<' },
});
S.boss('boss-lodger', {
  title: 'BOSS · THE LODGER', name: "Nobody's Up There", info: 'A minor, then C minor, First Light in C · 4/4 · 120 bpm · a tango for a piano, very late at night, and somebody dancing to it on the ceiling',
  bpm: 120, key: -3, up: 3, to: 0, alone: 'piano', alone2: 'svln', solo: 'piano*1.2 svln*.9', n: ['FOOTSTEPS', "NOBODY'S UP THERE", "NOBODY'S UP THERE, AND AGAIN", 'MAY I', 'WHO LIVES HERE'], P: 'Am E7/G# F E7', p: 'A5.6 G#5.2 A5.4 E5.4 | D5.6 C5.2 B4.8 | C5.6 F5.2 A5.8 | G#5.8 E5.8<',
  A: 'Am Dm/A E7/G# Am F Dm B7 E7', a: 'E5.3 D#5.1 E5.4 A5.6 E5.2 | F5.6 E5.2 D5.8 | D5.4 B4.2 D5.2 G#5.8 | A5.8 C6.4 E5.4 | F5.3 E5.1 F5.4 C6.6 A5.2 | D6.6 C6.2 A5.4 F5.4 | D#5.4 F#5.4 A5.8 | G#5.8 B5.8<',
  B: 'C G/B Am Em F C/E Dm E7', b: 'E5.6 D5.2 C5.4 G4.4 | D5.6 E5.2 B4.8 | C5.6 D5.2 E5.4 A5.4 | G5.12 B5.4 | C6.6 B5.2 A5.4 F5.4 | G5.6 A5.2 C6.8 | D6.6 C6.2 A5.4 F5.4 | B5.8 G#5.8<', ra: 'R.....r.R...r...', rb: 'R..r..r.R...r.rr',
  // the tango's own rhythm, on the piano
  own: (P, n, v) => H.block(P, 'piano', 0, '8.....6.8...6...', { mid: 57, dyn: 'mf', v: 0.95 * v, attack: 0.002, gate: 0.5 }),
  s: { name: 'One More Before Bed', info: 'A minor, then B minor, First Light in C · 4/4 · 138 bpm · the same tango with the lights on and the furniture moved back, and both of them dancing', bpm: 138, tr: 0, up: 2, to0: 9, to: 11, key: -3, alone: 'svln', n: ['THE LIGHT GOES ROUND', 'ONE MORE BEFORE BED', 'ROUND THE CEILING', 'YOU LEAD'], ra: 'R..r..r.R...r.r.', C: 'Dm Am/C F E7', c: 'F5.6 E5.2 D5.8 | E5.6 C5.2 A5.8 | A5.6 G5.2 F5.8 | E5.8 G#5.8<' },
});
S.short('boss-fairfoul', {
  title: 'BOSS · FAIR AND FOUL', name: 'Make Up Your Mind', info: 'E minor and G major, bar and bar about, then G minor · 4/4 · 144 bpm · one bar of rain, plucked, and one bar of sun, with a clarinet; and in the end both at once',
  bpm: 144, to: 7, gain: 0.74, n: ['RED SKY', 'MAKE UP YOUR MIND', 'MAKE UP YOUR MIND, ONE OR THE OTHER', 'BOTH', 'THE EYE OF IT'], intro: 'Em G', first: ['E5.4 G5.2 B5.2 E5.8 | D5.4 G5.4 B5.8', 'clar*1.1 oboe*.6'],
  A: 'Em G Bm D Am C F#7 B7', a: 'E5.4 G5.2 B5.2 E6.4 B5.4 | D6.6 B5.2 G5.8 | F#5.4 D5.2 F#5.2 B5.8 | A5.6 F#5.2 D5.8 | C6.4 A5.2 E5.2 A5.8 | G5.6 E5.2 C6.8 | A#5.4 C#6.4 E5.8 | D#5.8 F#5.8<',
  B: 'G D/F# Em Bm C G/B Am B7', b: 'B5.6 A5.2 G5.4 D5.4 | A5.6 G5.2 F#5.8 | G5.6 F#5.2 E5.4 B5.4 | D6.12 B5.4 | C6.6 D6.2 E5.8 | D6.6 C6.2 B5.8 | C6.4 A5.4 E5.8 | F#5.8 D#5.8<',
  C: 'Am Em/G C B7', c: 'C6.6 B5.2 A5.8 | G5.6 F#5.2 E5.8 | E5.6 G5.2 C6.8 | B5.8 D#5.8<', alone: 'clar', ra: 'R...r...R..r..r.', rb: 'R..r..r.R..r.rr.', solo: 'clar*1.2 svln*.9', all: 'vln vln+1*.5 vla-1 horn-1 clar*.7', wave: 65, organ: 1,
  // rain on the minor bars, sun on the others
  own: (P, n, v) => P.ch.flatMap((c, j) => { const wet = c.pcs.includes((c.pcs[0] + 3) % 12), L = []; for (let m = wet ? 55 : 67; L.length < 4; m++) if (c.pcs.includes(m % 12)) L.push(m); return wet ? [0, 2, 3, 6, 8, 11, 12, 14].map((s, i) => note(c.t + s, 'vcpizz', L[(i * 3) % 4], 1.4, 0.62 * v)) : [note(c.t, 'flute', L[2], 7.5, 0.4 * v, { attack: 0.1, release: 0.5, vib: 6 }), note(c.t + 8, 'flute', L[1], 7.5, 0.36 * v, { attack: 0.1, release: 0.5, vib: 6 })]; }),
});
// ---------------------------------------------------------------- duel 4: the three duels' songs (js/songs/boss-rival.js, boss-rival3.js), one after the other, a violin and a piano
{ const U = { A: 'Em C Am B7 Em C F B7', HIS: 'B4.6 G4.2 E4.8 | E4.4 G4.4 C5.8 | C5.6 B4.2 A4.4 E4.4 | D#5.12 F#4.4 | G5.6 F#5.2 E5.8 | E5.4 G5.4 B5.8 | A5.6 G5.2 F5.4 C5.4 | B4.12 D#5.4' },
    B = 'G D/F# Em Bm C G/B Am B7', BB = 'B5.6 A5.2 G5.4 D5.4 | A5.6 G5.2 F#5.8 | G5.6 F#5.2 E5.4 B5.4 | D6.12 B5.4 | C6.6 B5.2 G5.4 E5.4 | B5.6 A5.2 G5.8 | C6.4 A5.4 E5.8 | D#5.8 F#5.8<', L = E.LIGHT[16];
  const duo = (ch, line, q = {}) => { const P = prog(ch, { tr: q.tr || 0 }); return [...H.roll(P, 'piano', 0, { lo: 33, dyn: q.dyn || 'mf', hold: 4, release: 0.8 }), ...H.block(P, 'piano', 0, q.beat || '....6.......6...', { mid: 60, dyn: 'mp', attack: 0.002, gate: 0.8 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p' }), ...E.play(line, q.who || 'svln*1.5', { tr: q.tr || 0 }), ...(q.kit ? H.kit(q.kit, 0, P.bars, { v: 0.6, fill: 1 }) : []), ...(q.riff ? H.riff(P, 0, q.riff, { piano: 0, brass: 0, timp: 0, v: 0.7 }) : [])]; };
  SONGS['boss-rival4'] = S.hands(E.song({ title: 'THE RIVAL, THE FOURTH TIME', name: 'All Three', info: 'E minor, then G minor, then First Light in E-flat · 4/4 · 132 bpm · the songs of all three duels, one after another, on a violin and a piano, like two people humming on the way home', bpm: 132, barLen: 16, gain: 0.8, cut: false, mix: {},
    sections: [
      { name: 'DO YOU KNOW THIS ONE', bars: 4, bpm: 88, slow: [48, 1.3], build: () => E.calm(prog('Em C Am B7'), 'B4.6 G4.2 E5.8 | E5.4 G5.4 C6.8 | C6.6 B5.2 A5.4 E5.4 | D#5.12 F#5.4<', { who: 'svln' }) },
      { name: 'THE FIRST TIME', bars: 8, build: () => duo(U.A, U.HIS, { who: 'svln+1*1.5' }) },
      { name: 'THE SECOND TIME', bars: 8, build: () => duo(B, BB, { kit: 'light', riff: 'R.....r.R...r...' }) },
      { name: 'THE THIRD TIME', bars: 8, build: () => [...duo(U.A, U.HIS, { tr: 3, who: 'svln*1.4 vc*1.1', kit: 'march', riff: 'R...r...R..r..r.' }), ...H.wave(prog(U.A, { tr: 3 }), 0, { mid: 64, dyn: 'mf', v: 0.8 })] },
      { name: 'THIS TIME', bars: 8, build: () => [...duo(L.TP, L.T, { who: 'svln*1.4 vln*.7 flute+1*.4', kit: 'drive', riff: 'R..r..r.R..r.rr.' }), ...H.wave(prog(L.TP), 0, { mid: 63, dyn: 'mf', v: 0.9 })] },
      { name: 'THIS TIME, NOBODY COUNTING', bars: 8, build: () => [...duo(L.SP, L.S, { who: 'svln*1.4 vln*.7 vc-1*.8', kit: 'drive', riff: 'R..r..r.R..r.rr.' }), ...H.wave(prog(L.SP), 0, { mid: 63, dyn: 'mf', v: 0.9 })] },
    ], loop: 1 })); }
// ================================================================ the road: a quiet song for each act's map
const quiet = (id, o) => { SONGS[id] = S.hands(E.song({ title: o.title, name: o.name, info: o.info, bpm: o.bpm, barLen: o.bl, gain: o.gain || 0.95, cut: false, mix: o.mix || {}, sections: o.sections, loop: o.loop || 0 })); };
{ const bl = 12, A = 'Eb Cm Ab Bb Eb/G Ab Fm Bb', a = 'G5.6 r.6 | Eb5.4 F5.2 G5.6 | C6.6 Bb5.2 Ab5.4 | F5.8 r.4 | Bb5.6 G5.2 Eb5.4 | C5.4 Eb5.2 Ab5.6 | G5.4 F5.2 C5.6 | D5.8 r.4', L = E.LIGHT[12];
  const rock = (ch, dyn = 'mp', q = {}) => { const P = prog(ch, { barLen: bl }); return [...H.roll(P, 'piano', 0, { lo: 36, dyn, hold: 6, release: 1.2 }), ...H.pad(P, 'vla', 0, { mid: 57, dyn: 'pp', attack: 1, release: 1.4 }), ...(q.low ? H.low(P, 'cb', 0, { lo: 28, dyn: 'p', attack: 0.6, release: 1 }) : [])]; };
  quiet('road-sea', { title: 'THE OPEN SEA', name: 'Keep It on Your Left', info: 'E-flat major · 6/8 · 66 bpm · a piano rocking and one cello, with long gaps; First Light comes past in the middle, a long way off', bpm: 66, bl, gain: 1.15, sections: [
    { name: 'WATER', bars: 4, build: () => rock('Eb Ab/Eb Eb Ab/Eb', 'p') },
    { name: 'ONE CELLO', bars: 8, build: () => [...rock(A), ...E.play(a, 'vc-1*1.3', { bl, dyn: 'mf' })] },
    { name: 'THE STARS UNDER YOU', bars: 8, build: () => [...rock(L.TP, 'mp', { low: 1 }), ...E.play(L.T, 'svln*.95', { bl, dyn: 'mf' })] },
    { name: 'ONE CELLO, AND SOMEBODY ELSE', bars: 8, build: () => [...rock(A, 'mp', { low: 1 }), ...E.play(a, 'vc-1*1.2 clar*.45', { bl, dyn: 'mf' })] },
    { name: 'NOTHING FOR A WHILE', bars: 4, build: () => rock('Ab Eb/G Fm Bb', 'p') }] }); }
{ const bl = 12, A = 'G D/F# Em C G/B Am D7 G', a = 'D5.4 G5.2 B5.4 G5.2 | A5.4 F#5.2 D5.6 | E5.4 G5.2 B5.4 A5.2 | G5.6 E5.6 | D5.4 G5.2 B5.4 D6.2 | C6.4 B5.2 A5.6 | F#5.4 A5.2 C6.4 A5.2 | G5.10 r.2', B = 'G D Em Bm C G/B Am D7', b = 'B5.4 A5.2 G5.2 D5.4 | F#5.4 A5.2 D6.6 | B5.4 G5.2 E5.6 | F#5.6 D5.6 | E5.4 G5.2 C6.6 | B5.4 G5.2 D6.6 | C6.4 B5.2 A5.4 E5.2 | F#5.6 A5.6<';
  const box = (ch, v = 1, q = {}) => { const P = prog(ch, { barLen: bl }); return [...H.block(P, 'clar', 0, '....55....55', { mid: 62, dyn: 'mp', v: 0.62 * v, gate: 0.7 }), ...H.block(P, 'vcpizz', 0, '8.....7.....', { mid: 50, n: 1, low: 1, lo: 38, dyn: 'mf', v }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p' }), ...(q.pad ? H.pad(P, 'vla', 0, { mid: 60, dyn: 'p', attack: 0.4, release: 0.8 }) : []), ...(q.foot ? drums('6.....5..5..', 'bdrum', 0, P.bars, { barLen: bl, v: 0.35 }) : [])]; };
  quiet('road-raft', { title: 'THE RAFT', name: 'Everybody Knows a Different Verse', info: 'G major · 6/8 · 104 bpm · a shanty: clarinets breathing like a squeezebox, plucked basses, and the tune handed from one boat to the next', bpm: 104, bl, gain: 1, sections: [
    { name: 'A SQUEEZEBOX SOMEWHERE', bars: 2, build: () => box('G D7', 0.8) },
    { name: 'THE FIRST BOAT', bars: 8, build: () => [...box(A), ...E.play(a, 'svln*1.1', { bl, dyn: 'mf' })] },
    { name: 'THE ONE NEXT TO IT', bars: 8, build: () => [...box(A, 1, { foot: 1 }), ...E.play(a, 'flute*.9 bassoon-1*.7', { bl, dyn: 'mf' })] },
    { name: 'THE BIT THEY ALL KNOW', bars: 8, build: () => [...box(B, 1, { foot: 1, pad: 1 }), ...E.play(b, 'vln*.9 clar*.6 vc-1*.8', { bl, dyn: 'mf' })] },
    { name: 'THE LAST BOAT', bars: 8, build: () => [...box(A, 0.8, { pad: 1 }), ...E.play(a, 'oboe*1.0', { bl, dyn: 'mf' })] }], loop: 1 }); }
{ const A = 'Cm Bb/D Eb Fm Gm Ab Bb Bb7', a = 'G5.8 C5.8 | F5.12 r.4 | G5.4 F5.4 Bb5.8 | C6.12 r.4 | D6.8 Bb5.8 | C6.6 Bb5.2 Ab5.8 | F5.8 Bb5.8 | D5.12 r.4', L = E.LIGHT[16];
  const tick = n => drums('5...3...4...3...', 'wood', 0, n, { v: 0.28 });
  // the harp goes up one more step each bar, and at the top of the eighth it is back at the bottom
  const up = (ch, dyn = 'mp') => { const P = prog(ch); return [...P.ch.flatMap((c, j) => { const lo = 48 + j * 2, N = []; for (let m = lo; N.length < 6; m++) if (c.pcs.includes(m % 12)) N.push(m); return N.map((m, i) => note(c.t + i * 2, 'harp', m, 6, DYN[dyn] * (0.8 + 0.05 * i), { release: 1.2 })); }), ...H.low(P, 'piano', 0, { lo: 36, dyn: 'mp', release: 1.2 }), ...H.pad(P, 'vla', 0, { mid: 58, dyn: 'pp', attack: 0.8, release: 1.2 })]; };
  quiet('road-tower', { title: 'THE LIGHTHOUSE', name: 'Four Hundred and Twelve', info: 'C minor and E-flat · 4/4 · 80 bpm · a clock, and a harp going up one step at a time that never gets to the top one', bpm: 80, bl: 16, gain: 1.05, mix: { wood: 0.2 }, sections: [
    { name: 'A CLOCK', bars: 2, build: () => [...tick(2), ...up('Cm Bb/D', 'p')] },
    { name: 'UP', bars: 8, build: () => [...tick(8), ...up(A), ...E.play(a, 'clar*1.0', { dyn: 'mf' })] },
    { name: 'A WINDOW', bars: 8, build: () => [...tick(8), ...up(L.TP, 'p'), ...E.play(L.T, 'svln*.9', { dyn: 'mf' })] },
    { name: 'UP AGAIN', bars: 8, build: () => [...tick(8), ...up(A), ...E.play(a, 'vc-1*1.1 oboe*.5', { dyn: 'mf' })] }], loop: 1 }); }
// ================================================================ the story
// scene 9, the dance: one fiddle, then the floor, then what the two of them do in the middle of it
{ const L = E.LIGHT[16], push = (P, v = 1) => [...H.block(P, 'clar', 0, '..6...6...6...6.', { mid: 62, dyn: 'mf', v: 0.5 * v, gate: 0.6 }), ...H.block(P, 'vcpizz', 0, '8.......7.......', { n: 1, low: 1, lo: 38, dyn: 'f', v: 0.85 * v }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mp' }), ...drums('7...4...6...4.4.', 'bdrum', 0, P.bars, { v: 0.4 * v })];
  SONGS['both-dance'] = S.hands(E.song({ title: 'THE DANCE', name: 'The Long Way Round', info: 'D major · 4/4 · 144 bpm · a reel for one fiddle, then for the whole floor, and then it turns out to have been First Light the whole time', bpm: 144, barLen: 16, gain: 0.85, cut: false, mix: { vcpizz: 0.6 }, sections: [
    { name: 'ONE FIDDLE', bars: 8, build: () => [...H.low(prog(REEL.A), 'cb', 0, { lo: 28, dyn: 'p' }), ...E.play(REEL.a, 'svln*1.3', { dyn: 'mf' })] },
    { name: 'THE FLOOR', bars: 8, build: () => [...push(prog(REEL.A)), ...E.play(REEL.a, 'svln*1.2 flute*.6', {})] },
    { name: 'ROUND', bars: 8, build: () => [...push(prog(REEL.B)), ...H.wave(prog(REEL.B), 0, { mid: 64, dyn: 'mf', v: 0.8 }), ...E.play(REEL.b, 'vln*1 svln*.8 vc-1*.8', {})] },
    { name: 'BOTH OF THEM', bars: 8, build: () => { const P = prog(L.TP, { tr: -1 }); return [...push(P), ...H.wave(P, 0, { mid: 63, dyn: 'f', v: 0.9 }), ...H.kit('drive', 0, 8, { v: 0.6 }), ...E.play(L.T, 'vln vln+1*.6 svln*.8 horn-1*.9 vc-1', { tr: -1 }), ...H.grand(L.T, P, 0, { tr: -1, v: 0.7 })]; } },
    { name: 'EVERYBODY ELSE STOPPED', bars: 8, build: () => { const P = prog(L.SP, { tr: -1 }); return [...push(P), ...H.wave(P, 0, { mid: 63, dyn: 'f', v: 0.9 }), ...H.kit('drive', 0, 8, { v: 0.7, crash: 'f' }), ...E.play(L.S, 'vln vln+1*.6 horn-1 tpt-1*.8 vc-1 flute+1*.4', { tr: -1 }), ...H.grand(L.S, P, 0, { tr: -1, v: 0.7 })]; } }], loop: 1 })); }
// the end: one chord, held, getting brighter; and then all of it
{ const L = E.LIGHT[16], held = (n, w) => w.flatMap(([q, m, v]) => [{ t: 0, inst: q, m, len: n * 16 - 1, v, swell: 1, o: { attack: 3, release: 1.6, vib: 5 } }]);
  SONGS['one-turn'] = S.hands(E.song({ title: 'ONE TURN', name: 'One Turn', info: 'E-flat major · 4/4 · 84 bpm · one chord, held for as long as anyone can hold it, and then all of it', bpm: 84, barLen: 16, gain: 0.9, cut: false, sections: [
    { name: 'IT HUMS', bars: 4, build: () => held(4, [['vc', 39, 0.4], ['vla', 58, 0.35], ['vla', 63, 0.3], ['vln', 67, 0.3], ['clar', 70, 0.25]]) },
    { name: 'ONE VIOLIN', bars: 8, build: () => E.calm(prog(L.TP), L.T, { who: 'svln' }) },
    { name: 'THE LIGHT GOES ROUND', bars: 8, build: () => { const P = prog(L.TP); return [...E.bed(P, { bl: 16, wave: 63, weight: 1, kit: 'pulse', crash: 'ff', organ: 1, v: 0.9 }), ...E.play(L.T, 'vln vln+1*.7 horn-1*1.2 tpt-1*.9 vc-1 flute+1*.5', {}), ...H.grand(L.T, P, 0, { v: 0.9 })]; } },
    { name: 'ALL OF IT', bars: 8, build: () => { const P = prog(L.SP); return [...E.bed(P, { bl: 16, wave: 63, weight: 1, kit: 'pulse', crash: 'ff', organ: 1, timp: 1, riff: 'R...r...R..r..r.', v: 0.95 }), ...E.play(L.S, 'vln vln+1*.8 horn-1*1.3 tpt-1 tbn-2*.9 vc-1 flute+1*.6', {}), ...H.grand(L.S, P, 0, { v: 1 })]; } },
    { name: 'IT GOES DOWN, AND THEN IT GOES UP AGAIN', bars: 8, bpm: 72, slow: [7 * 16, 1.5], build: () => E.calm(prog(L.TP), L.T, { who: 'piano' }) }], loop: 1 })); }
})();
