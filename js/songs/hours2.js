'use strict';
// THE REST OF THE NEW FIGHTS' SONGS (docs/plan/82-area-5-acts-2-and-3.md, section 7; 2026-12-25). The titles are stand-ins. How they are put together: js/songs/a4parts.js.
//   fight-dark "Lamps Out" (act 2's fights, with the lamps out) · elite-marit "It Comes Back" · elite-whiterider "The Last Hundred Meters" · elite-iris "Seven"
(() => {
const E = Epic, H = House, { drums, hit } = Mu, S = A4Song;
const note = (t, inst, m, len, v, o = {}) => ({ t, inst, m, len, v, swell: 0, o });
S.short('fight-dark', {
  title: 'FIGHT · LAMPS OUT', name: 'Lamps Out', info: 'C-sharp minor, then D-sharp minor · 4/4 · 146 bpm · everything short and low, and a clock in it: something tall is coming down the jetty and it is keeping time',
  bpm: 146, up: 2, to: 3, n: ['THE LAMPS GO', 'LAMPS OUT', 'LAMPS OUT, ALL OF THEM', 'HER LIGHT', 'GONE PAST'], intro: 'C#m A', first: ['r.8 G#4.4 C#5.4 | E5.6 D#5.2 C#5.8<', 'vc*1.3'],
  A: 'C#m A F#m G#7 C#m E D#7 G#7', a: 'C#5.6 D#5.2 E5.4 G#5.4 | E5.6 C#5.2 A4.8 | F#5.4 A5.4 C#6.6 B5.2 | C6.8 G#5.8 | C#5.4 E5.4 G#5.6 F#5.2 | B5.6 G#5.2 E5.8 | A#5.4 G5.4 D#5.8 | G#5.8 C6.8<',
  B: 'A E/G# F#m C#m D A/C# F#m G#7', b: 'E5.6 F#5.2 A5.4 C#6.4 | B5.6 A5.2 G#5.8 | A5.6 G#5.2 F#5.4 C#5.4 | G#5.12 E5.4 | F#5.4 A5.4 D6.8 | C#6.6 B5.2 A5.8 | A5.6 C#6.2 F#5.8 | D#6.8 C6.8<',
  C: 'F#m C#m/E A G#7', c: 'A5.6 G#5.2 F#5.8 | G#5.6 E5.2 C#5.8 | E5.6 F#5.2 A5.8 | G#5.8 C5.8<', alone: 'svln', ra: 'R...r.r.R...r.r.', rb: 'R.rr..r.R.rr.r.r', solo: 'vc-1*1.2 horn-1*.9', all: 'vln vln+1*.5 vla-1 horn-1 tbn-2*.8',
  own: (P, n, v) => drums('8...5...7...5...', 'wood', 0, n, { v: 0.34 * v }), mix: { wood: 0.26 },
});
S.short('elite-marit', {
  title: 'ELITE · MARIT', name: 'It Comes Back', info: 'D minor, then F minor · 4/4 · 158 bpm · a tune that goes out on the trumpet and comes back two bars later on the violins, every time, so listen for it',
  bpm: 158, up: 3, to: 5, n: ['FOUR CLICKS', 'IT COMES BACK', 'IT COMES BACK, FASTER', 'OVER THE ROOFS', 'CATCH'], intro: 'Dm A7/C#', first: ['D5.2 F5.2 A5.4 D6.8 | C#6.4 A5.4 E5.8<', 'tpt-1*.9 svln*.8'],
  A: 'Dm Bb Dm C Gm Dm/F E7 A7', a: 'D5.2 F5.2 A5.4 D6.6 C6.2 | Bb5.6 A5.2 F5.8 | A5.2 G5.2 F5.4 D5.4 F5.4 | G5.6 E5.2 C5.8 | Bb5.4 D6.4 G5.6 A5.2 | A5.6 F5.2 D5.8 | G#5.4 B5.4 E5.8 | C#6.8 E5.8<',
  B: 'F C/E Dm Am Bb F/A Gm A7', b: 'A5.6 G5.2 F5.4 C5.4 | G5.6 F5.2 E5.8 | F5.6 G5.2 A5.4 D6.4 | C6.12 A5.4 | D6.6 C6.2 Bb5.4 F5.4 | C6.6 Bb5.2 A5.8 | Bb5.4 D6.4 G5.8 | E5.8 C#6.8<',
  C: 'Gm Dm/F Bb A7', c: 'Bb5.6 A5.2 G5.8 | A5.6 F5.2 D5.8 | D6.6 C6.2 Bb5.8 | A5.8 C#5.8<', alone: 'svln', ra: 'R..r..r.R..r..r.', rb: 'R.rr.r.rR.rr.r.r', solo: 'tpt-1*1.1 svln*.9', all: 'vln vln+1*.5 vla-1 tpt-1 horn-1*.8',
  // the star: round and round, out to one side and home
  own: (P, n, v) => P.ch.flatMap((c, j) => { const L = []; for (let m = 74; L.length < 4; m++) if (c.pcs.includes(m % 12)) L.push(m); return Array.from({ length: 8 }, (_, i) => note(c.t + i * 2, 'vlnspic', L[(i + j) % 4], 1.2, v * (0.18 + 0.26 * Math.abs(((j * 8 + i) % 16) - 8) / 8))); }),
});
S.short('elite-whiterider', {
  title: 'ELITE · THE WHITE RIDER', name: 'The Last Hundred Meters', info: 'F minor, then G minor · 6/8 · 156 bpm · a gallop, a long way off to start with, and four horns coming in over the top of it dead level',
  bpm: 156, bl: 12, up: 2, to: 7, n: ['A WHITE DOT', 'THE LAST HUNDRED METERS', 'THE LAST HUNDRED METERS, AGAIN', 'STAND YOUR GROUND', 'AT A WALK'], intro: 'Fm C7/E', first: ['F4.6 C5.6 | E5.6 G4.6<', 'horn*1.3'],
  A: 'Fm Db Ab Eb Bbm Fm/Ab G7 C7', a: 'F5.6 C5.6 | F5.4 Ab5.2 Db6.6 | C6.6 Ab5.4 Eb5.2 | Bb5.8 G5.4 | Db6.6 C6.2 Bb5.4 | C6.6 Ab5.6 | B5.4 D6.2 G5.6 | E5.6 G5.6<',
  B: 'Ab Eb/G Fm Cm Db Ab/C Bbm C7', b: 'C6.6 Bb5.2 Ab5.4 | Bb5.6 G5.6 | Ab5.4 Bb5.2 C6.6 | Eb6.8 G5.4 | F5.4 Ab5.2 Db6.6 | C6.6 Ab5.6 | Bb5.4 Db6.2 F5.6 | G5.6 E5.6<',
  C: 'Bbm Fm/Ab Db C7', c: 'Db6.6 C6.2 Bb5.4 | C6.6 Ab5.6 | F5.4 Ab5.2 Db6.6 | C6.6 E5.6<', alone: 'horn', ra: 'R..r.rR..r.r', rb: 'R.rr.rR.rr.r', solo: 'horn*1.3 horn-1*.8', all: 'vln vln+1*.5 horn*1.0 horn-1*.8 tbn-2 vla-1',
  own: (P, n, v) => [...drums('9..6.78..6.7', 'timp', 0, n, { barLen: 12, v: 0.0 }), ...drums('9..5.68..5.6', 'odaiko', 0, n, { barLen: 12, v: 0.5 * v }), ...drums('8..5.67..5.6', 'wood', 0, n, { barLen: 12, v: 0.24 * v })].filter(e => e.v > 0), mix: { wood: 0.22 },
});
S.short('elite-iris', {
  title: 'ELITE · IRIS', name: 'Seven', info: 'A minor, then C minor · 4/4 · 132 bpm · seven notes going up on glass, one for each color, and she always comes in on her own; the last bar has all of them',
  bpm: 132, up: 3, to: 0, n: ['WHITE', 'SEVEN', 'SEVEN, ALL AT ONCE', 'THROUGH THE GLASS', 'NOTHING LEFT'], intro: 'Am E7/G#', first: ['A5.8 C6.8 | B5.8 G#5.8<', 'svln*1.2 flute*.5'],
  A: 'Am F Dm E7 Am/C F B7 E7', a: 'A5.4 E5.4 C6.6 B5.2 | A5.6 G5.2 F5.8 | F5.4 A5.4 D6.8 | B5.8 G#5.8 | E5.4 A5.4 C6.6 D6.2 | C6.6 A5.2 F5.8 | A5.4 F#5.4 D#5.8 | E5.8 G#5.8<',
  B: 'C G/B Am Em F C/E Dm E7', b: 'E6.6 D6.2 C6.4 G5.4 | D6.6 C6.2 B5.8 | C6.6 B5.2 A5.4 E5.4 | G5.12 B5.4 | A5.6 G5.2 F5.4 C6.4 | G5.6 E5.2 C6.8 | A5.4 F5.4 D6.8 | B5.8 G#5.8<',
  C: 'Dm Am/C F E7', c: 'F5.6 E5.2 D5.8 | E5.6 C5.2 A5.8 | A5.6 G5.2 F5.8 | E5.8 G#5.8<', alone: 'svln', ra: 'R...r...R..r..r.', rb: 'R..r..r.R..r.rr.', solo: 'svln*1.4 flute*.6', all: 'vln vln+1*.6 flute+1*.4 vla-1 horn-1',
  own: (P, n, v) => P.ch.flatMap((c, j) => { const L = []; for (let m = 79; L.length < 7; m++) if (c.pcs.includes(m % 12)) L.push(m); const use = j % 4 === 3 ? [0, 1, 2, 3, 4, 5, 6] : [[0, 3, 5], [1, 2, 6], [0, 4, 6]][j % 4 % 3]; return use.map(k => note(c.t + k * 2, 'glock', L[k], 5, 0.26 * v, { release: 1.6 })); }), mix: { glock: 0.17 },
});
})();
