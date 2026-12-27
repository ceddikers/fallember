'use strict';
// GLASS'S FIVE FIGHTERS, TWO SONGS EACH (2026-12-27). How they're put together: js/songs/arena-parts.js. Every one of them counts differently.
//   ar-gale "He Hasn't Landed Yet", "Up Here" (6/8)      ar-scald "Cold Fire", "Still Burning" (4/4)      ar-lode "It Comes Back", "Two Halves" (7/8)
//   ar-nadir "Down Is Down", "Down Is Up" (4/4, then the same at twice the speed)      ar-peacock "A Hundred Eyes", "All of Them Open" (5/4)
(() => {
const { drums, hit } = Mu, H = House, { two, note, up, down } = ArSong;

// The tune kicks off from a low note and lands on a high one, every bar. Around it one gust goes up and the next one down
two('ar-gale', {
  title: 'ARENA · GALE', name: "He Hasn't Landed Yet", info: 'F minor, then A-flat minor, First Light in A-flat · 6/8 · 132 bpm · a tune made of kicks: down low, and then up high, with the wind going round it',
  bpm: 132, bl: 12, root: 'F1', min: 5, key: 5, P: 'Fm Db Bbm C', p: 'C6.6 Ab5.6 | F5.4 Ab5.2 Db6.6 | Db6.6 Bb5.6 | C6.6 G5.6<',
  A: 'Fm Db Bbm C Fm/Ab Db Gb C', a: 'C5.2 F5.4 Ab5.2 C6.4 | Db6.6 Ab5.6 | Bb5.2 Db6.4 C6.2 Bb5.4 | G5.6 E5.6 | C5.2 F5.4 Ab5.2 C6.4 | Db6.6 F5.2 Ab5.4 | Bb5.2 Db6.4 Bb5.2 Gb5.4 | G5.6 C6.6<',
  a2: 'C6.6 Ab5.6 | F5.4 Ab5.2 Db6.6 | Db6.6 Bb5.6 | C6.4 Bb5.2 G5.6 | C6.6 Eb6.6 | Ab5.4 Bb5.2 Db6.6 | Bb5.4 Ab5.2 Gb5.6 | E5.4 G5.2 C6.6<',
  B: 'Ab Eb/G Fm Cm Db Ab/C Bbm C', b: 'C6.4 Bb5.2 Ab5.2 Eb5.4 | Bb5.4 Ab5.2 G5.2 Eb5.4 | Ab5.4 Bb5.2 C6.6 | G5.8 C6.4 | Db6.4 C6.2 Bb5.2 Ab5.4 | C6.4 Bb5.2 Ab5.6 | Bb5.4 Ab5.2 Bb5.2 Db6.4 | C6.12<',
  C: 'Bbm Fm/Ab Gb C', c: 'Db6.6 C6.2 Bb5.4 | C6.8 Ab5.4 | Bb5.6 Db6.6 | C6.6 E5.6<', h: 'Fm Db,C', hp: 'C5.2 F5.4 Ab5.2 C6.4 | Db6.4 Ab5.2 G5.4 E5.2', ra: 'R...r.R...r.', rb: 'R..r..R..r.r',
  own: (P, n, v, tr, half) => P.ch.flatMap((c, j) => { const U = up(c, 62 + Math.min(3, tr), 7), D = U.slice(1).reverse(), L = c.len < 12 ? U.slice(0, 6) : half ? [...U.slice(0, 6), ...D] : j % 2 ? D : U.slice(0, 6), k = L.length; return L.map((m, i) => note(c.t + c.len - k + i, m > 74 ? 'flute' : 'clar', m, 1.6, (0.5 + 0.025 * (m - 62)) * v)); }),
  s: { name: 'Up Here', info: 'F minor, then G minor, First Light in A-flat with the choir · 6/8 · 158 bpm · nobody has a floor any more, and the wind never stops', bpm: 158, ra: 'R.r.r.R.r.rr', rb: 'R.rr.rR.rr.r' },
}, [
  ['open', 'THE EDGE', { who: 'flute' }], ['vamp', 'IT PICKS UP', {}], ['a', "HE HASN'T LANDED YET", { lv: 0, who: 'svln*1.05 flute*.6' }], ['a', "HE HASN'T LANDED YET, AND HE WON'T", { lv: 1, swap: ['vln vln+1*.65 vla-1*1.2 vc-1*.9', 'horn-1*1.5 tpt-1*1.2 vla-1 tbn-2'] }], ['b', 'OVER THE BOWL', {}],
  ['thrice', 'THREE STEPS', { trs: [0, 3, 6] }], ['calm', 'THE AIR STOPS', { who: 'flute' }], ['climb', 'THE CLIMB', { how: 'half', into: 3 }], ['both', "HE HASN'T LANDED YET, HIGHER", { tr: 3, lv: 2 }], ['b', 'OVER THE BOWL, HIGHER', { tr: 3, lv: 3 }]],
[ ['blow', 'YOU GO UP', {}], ['a', 'UP HERE', { line: 'a2', lv: 2 }], ['both', 'UP HERE, AND SO IS HE', { lv: 2 }], ['thrice', 'ONE KICK AFTER ANOTHER', {}], ['b', 'THE WHOLE SKY', { lv: 2 }], ['quiet', 'NO WIND AT ALL', { who: 'flute' }], ['climb', 'THE CLIMB', { how: 'eight', into: 'light', choir: 1 }], ['light', 'FIRST LIGHT', {}], ['both', 'UP HERE, HIGHER', { tr: 2, lv: 3, choir: 1 }]]);

// Cold first: the strings shiver and sink. The heat is underneath, and it comes up at the end of every other bar. In the second song there's only heat
two('ar-scald', {
  title: 'ARENA · SCALD', name: 'Cold Fire', info: 'G minor, then B-flat minor, First Light in B-flat · 4/4 · 132 bpm · one thin violin over strings that shiver, and something hot that keeps coming up from below',
  bpm: 132, root: 'G1', min: 7, key: -5, P: 'Gm Eb Cm D', p: 'Bb5.8 A5.4 G5.4 | G5.12 Bb5.4 | C6.8 G5.8 | F#5.8 A5.8<',
  A: 'Gm Eb Cm D Gm/Bb Eb Ab D7', a: 'D5.4 Eb5.2 D5.2 G5.8 | Bb5.6 A5.2 G5.8 | C5.4 D5.2 C5.2 Eb5.4 G5.4 | F#5.6 G5.2 A5.8 | D5.4 Eb5.2 D5.2 Bb5.8 | Bb5.6 C6.2 Bb5.4 G5.4 | C6.6 Bb5.2 Ab5.4 Eb5.4 | D5.6 F#5.2 A5.4 C6.4<',
  a2: 'G5.2 Bb5.4 D6.4 C6.2 Bb5.4 | G5.2 Bb5.4 Eb6.4 D6.2 Bb5.4 | Eb5.2 G5.4 C6.4 Bb5.2 G5.4 | A5.6 D6.2 C6.4 A5.4 | G5.2 Bb5.4 D6.4 C6.2 D6.4 | G5.2 Bb5.4 Eb6.4 D6.2 C6.4 | C6.2 Eb6.4 C6.4 Bb5.2 Ab5.4 | A5.4 F#5.4 D5.4 F#5.4<',
  B: 'Bb F/A Gm Dm Eb Bb/D Cm D', b: 'D6.6 C6.2 Bb5.4 F5.4 | C6.6 Bb5.2 A5.4 F5.4 | Bb5.4 C6.2 D6.2 G5.8 | A5.12 D5.4 | Bb5.6 G5.2 Eb5.4 Bb5.4 | D6.6 C6.2 Bb5.8 | C6.4 Bb5.4 G5.4 Eb5.4 | D5.8 F#5.4 A5.4<',
  C: 'Cm Gm/Bb Ab D', c: 'Eb6.8 D6.4 C6.4 | D6.12 Bb5.4 | C6.8 Eb6.8 | D6.8 F#5.8<', h: 'Gm Eb,D', hp: 'D5.3 G5.3 Bb5.2 A5.4 G5.4 | G5.3 Bb5.3 G5.2 F#5.4 A5.4', ra: 'R..R..R...R..R..', rb: 'R..r..R.R..r..r.',
  own: (P, n, v, tr, half) => P.ch.flatMap((c, j) => { const D = down(c, 86 + Math.min(0, tr), 2), k = half ? 8 : 4, U = up(c, 43, k); return [...(half ? [] : D.map((m, i) => note(c.t + i * c.len / 2, 'gmtrem', m, c.len / 2, (0.34 - 0.08 * i) * v, { attack: 0.15, release: 0.5, under: 1 }))), ...(half || j % 2 ? U.map((m, i) => note(c.t + c.len - k + i, m > 62 ? 'vlaspic' : 'vcspic', m, 1.4, (0.4 + 0.55 * i / k) * v)) : [])]; }),
  mix: { gmtrem: 0.56 }, s: { name: 'Still Burning', info: 'G minor, then A minor, First Light in B-flat with the choir · 4/4 · 162 bpm · the ice is gone and it was never what hurt', bpm: 162, ra: 'R.rR.rR.r.R.rR.r', rb: 'R.rrR.rrR.rrR.rr' },
}, [
  ['open', 'IT LOOKS LIKE ICE', { who: 'svln' }], ['vamp', 'IT ISN\'T', {}], ['a', 'COLD FIRE', { lv: 0, who: 'svln*1.05 oboe*.6' }], ['a', 'COLD FIRE, CLOSER', { lv: 1, grow: ['vc-1*1.7 clar-1*.9', 'vla-1*1.4', 'vln*1.1 horn-1', 'vln+1*.7 tpt-1*.9'] }], ['b', 'THE SMOKE GOES DOWN', {}], ['thrice', 'HOTTER', {}], ['calm', 'BEHIND THE GLASS', { who: 'oboe' }],
  ['climb', 'THE CLIMB', { how: 'four', into: 3 }], ['both', 'COLD FIRE, HIGHER', { tr: 3, lv: 2 }], ['b', 'THE SMOKE GOES DOWN, HIGHER', { tr: 3, lv: 3 }]],
[ ['blow', 'IT CRACKS', {}], ['a', 'STILL BURNING', { line: 'a2', lv: 2, who: 'vln vln-1*.8 vla-1*1.1 horn-1*1.1 tpt-1*.8' }], ['both', 'STILL BURNING, BOTH HANDS', { lv: 2 }], ['b', 'NOTHING LEFT TO MELT', { lv: 2 }], ['quiet', 'ONE EMBER', { who: 'svln' }], ['climb', 'THE CLIMB', { how: 'half', into: 'light', choir: 1 }], ['light', 'FIRST LIGHT', {}], ['both', 'STILL BURNING, HIGHER', { tr: 2, lv: 3, choir: 1 }]]);

// A bar goes away and comes back. The basses walk up while the violins walk down, and they meet with a crack. The second tune is the first one the other way round
two('ar-lode', {
  title: 'ARENA · LODE', name: 'It Comes Back', info: 'B minor, then D minor, First Light in D · 7/8 · 150 bpm · low strings walk up, high strings walk down, and in every bar they run into each other',
  bpm: 150, bl: 14, root: 'B1', min: 11, key: -1, P: 'Bm G Em F#', p: 'D6.8 B5.6 | B5.8 G5.6 | G5.8 E5.6 | A#5.8 C#6.6<',
  A: 'Bm G Em F# Bm/D G C F#7', a: 'B4.4 F#5.4 E5.2 D5.4 | D5.4 B5.4 A5.2 G5.4 | E5.4 B5.4 A5.2 G5.4 | F#5.4 C#6.4 A#5.6 | D5.4 B5.4 A5.2 F#5.4 | G5.4 D6.4 C#6.2 B5.4 | G5.4 E5.4 G5.2 C6.4 | A#5.8 F#5.6<',
  a2: 'D6.4 B5.4 C#6.2 D6.4 | B5.4 G5.4 A5.2 B5.4 | G5.4 E5.4 F#5.2 G5.4 | A#5.4 F#5.4 C#6.6 | B5.4 F#5.4 C#6.2 D6.4 | D6.4 B5.4 A5.2 G5.4 | C6.4 G5.4 E5.2 G5.4 | E5.4 F#5.4 A#5.6<',
  B: 'D A/C# Bm F#m G D/F# Em F#', b: 'F#5.4 E5.2 D5.2 A4.6 | E5.4 D5.2 C#5.2 A4.6 | D5.4 E5.2 F#5.2 B5.6 | A5.8 C#5.6 | B5.4 A5.2 G5.2 D5.6 | A5.4 G5.2 F#5.2 D5.6 | G5.4 F#5.2 E5.2 B5.6 | A#5.14<',
  C: 'Em Bm/D C F#7', c: 'B5.8 G5.6 | F#5.8 D5.6 | E5.8 G5.6 | F#5.8 A#5.6<', h: 'Bm G,F#', hp: 'B4.4 F#5.4 D5.2 F#5.4 | B5.4 G5.3 F#5.3 C#5.4', ra: 'R..R..R.R..R..', rb: 'R..r..R.r.R.r.',
  own: (P, n, v, tr, half) => [...P.ch.flatMap(c => { const k = Math.min(6, Math.floor(c.len / 2)), U = up(c, 43, k), D = down(c, 88 + Math.min(0, tr), k); return U.flatMap((m, i) => [note(c.t + i * 2, 'vcspic', m, 1.6, (0.5 + 0.07 * i) * v), note(c.t + i * 2, 'vlnspic', D[i], 1.6, (0.4 + 0.06 * i) * v)]); }),
    ...drums(half ? '......7.....9.' : '............9.', 'shime', 0, n, { barLen: 14, v: 0.7 * v }), ...drums('............9.', 'timp', 0, n, { barLen: 14, v: 0.4 * v })], mix: { shime: 0.8, vcspic: 0.44, vlnspic: 0.46 },
  s: { name: 'Two Halves', info: 'B minor, then C-sharp minor, First Light in D with the choir · 7/8 · 178 bpm · both tunes, one the other way round, pulling at each other', bpm: 178, ra: 'R.rR.rR.R.rR.r', rb: 'R.rr.rR.rrR.rr' },
}, [
  ['open', 'IRON', { who: 'horn' }], ['vamp', 'IT STARTS TO PULL', { bars: 4 }], ['a', 'IT COMES BACK', { lv: 0, who: 'horn-1*1.5 bassoon-1*.8' }], ['a', 'IT COMES BACK, HARDER', { lv: 1, swap: ['horn-1*1.4 tpt-1*1.2 tbn-2 vla-1', 'vln vln+1*.65 vla-1*1.2 vc-1*.9'] }], ['b', 'THE RED SKY', {}], ['calm', 'NOTHING PULLS', { who: 'svln' }],
  ['climb', 'THE CLIMB', { how: 'four', into: 3 }], ['both', 'IT COMES BACK, HIGHER', { tr: 3, lv: 2 }], ['b', 'THE RED SKY, HIGHER', { tr: 3, lv: 3 }]],
[ ['blow', 'IT BREAKS IN TWO', {}], ['both', 'TWO HALVES', { lv: 2 }], ['a', 'THE OTHER HALF', { line: 'a2', lv: 2, swap: ['vln vln+1*.7 vla*1.1', 'horn-1*1.5 tpt-1*1.2 tbn-2'] }], ['thrice', 'CLOSER, AND CLOSER', {}], ['b', 'THE WHOLE SKY PULLS', { lv: 2 }], ['quiet', 'IT LETS GO', { who: 'horn' }], ['climb', 'THE CLIMB', { how: 'half', into: 'light', choir: 1 }], ['light', 'FIRST LIGHT', {}], ['both', 'TWO HALVES, HIGHER', { tr: 2, lv: 3, choir: 1 }]]);

// Everything in it falls: every bar of the tune goes from high to low. In the second song it's turned upside down, note for note, and it's twice as fast
two('ar-nadir', {
  title: 'ARENA · NADIR', name: 'Down Is Down', info: 'E minor, then F-sharp minor, First Light in G · 4/4 · 88 bpm · every bar falls, and the lowest string of the basses is waiting for it',
  bpm: 88, root: 'E2', min: 4, key: 4, P: 'Em C Am B', p: 'B5.8 E5.8 | G5.6 E5.2 C5.8 | A5.8 C5.8 | B4.8 D#5.8<',
  A: 'Em C Am B Em/G C F B7', a: 'B5.8 E5.8 | G5.6 E5.2 C5.8 | A5.8 C5.8 | B4.4 D#5.4 F#5.8 | B5.8 E5.4 G5.4 | C6.8 G5.4 E5.4 | A5.6 G5.2 F5.4 C5.4 | B4.4 D#5.4 F#5.4 A5.4<',
  a2: 'E5.8 B5.8 | C5.6 E5.2 G5.8 | C5.8 A5.8 | F#5.4 D#5.4 B4.8 | E5.8 B5.4 G5.4 | E5.8 G5.4 C6.4 | F5.6 G5.2 A5.4 C6.4 | A5.4 F#5.4 D#5.4 B4.4<',
  B: 'G D/F# Em Bm C G/B Am B', b: 'B5.6 A5.2 G5.4 D5.4 | A5.6 G5.2 F#5.4 D5.4 | G5.4 F#5.2 E5.2 B5.8 | D6.12 B5.4 | C6.6 B5.2 G5.4 E5.4 | B5.6 A5.2 G5.4 D5.4 | C6.4 B5.4 A5.4 E5.4 | D#5.8 F#5.8<',
  C: 'Am Em/G F B7', c: 'C6.8 B5.4 A5.4 | B5.12 G5.4 | A5.8 C6.8 | B5.8 D#5.8<', h: 'Em C,B', hp: 'B5.4 G5.4 E5.8 | C6.4 G5.4 F#5.4 D#5.4', ra: 'R.....r.R...r.r.', rb: 'R...r.r.R...r.r.',
  own: (P, n, v, tr, half) => [...(half ? P.ch.flatMap((c, j) => { const D = j % 2 ? up(c, 57, 8) : down(c, 86 + Math.min(0, tr), 8); return D.slice(0, Math.min(8, c.len)).map((m, i) => note(c.t + c.len - 8 + i, m > 70 ? 'vlnspic' : 'vlaspic', m, 1.4, (0.75 - 0.03 * i) * v)); })
    : P.ch.flatMap((c, j) => [note(c.t, 'gmtrem', up(c, 76 + tr, 1)[0], c.len, 0.22 * v, { attack: 0.5, release: 0.8, under: 1 }), ...down(c, 74 + tr, 6).map((m, i) => note(c.t + c.len - 6 + i, 'clar', m, 1.8, 0.34 * v))])),
    ...drums(half ? '9.......9.......' : '9...............', 'odaiko', 0, n, { v: 0.95 * v }), ...drums(half ? '9.......9.......' : '9...............', 'bdrum', 0, n, { v: 0.8 * v }), ...Array.from({ length: Math.ceil(n / 4) }, (_, i) => hit('gong', 1, i * 4, 0, 'mf'))], mix: { gmtrem: 0.55, vlnspic: 0.42 },
  s: { name: 'Down Is Up', info: 'E minor, then F-sharp minor, First Light in G with the choir · 4/4 · 168 bpm · the same tune upside down, and then both of them at once', bpm: 168, ra: 'R..r..r.R..r.rr.', rb: 'R.rrR.rrR.rrR.rr' },
}, [
  ['open', 'THE MOON', { who: 'vc' }], ['vamp', 'IT HANGS THERE', {}], ['a', 'DOWN IS DOWN', { lv: 0, who: 'vc-1*1.7 bassoon-1*.6' }], ['a', 'DOWN IS DOWN, FOR EVERYBODY', { lv: 2, who: 'vln vln-1*.8 vla-1*1.2 horn-1*1.1 tbn-2' }], ['b', 'THE SHADOW OVER THE GLASS', {}], ['calm', 'NOTHING WEIGHS ANYTHING', { who: 'svln' }], ['climb', 'THE CLIMB', { how: 'four', into: 2 }], ['b', 'THE SHADOW, HIGHER', { tr: 2, lv: 3 }]],
[ ['blow', 'LET GO OF THE FLOOR', {}], ['a', 'DOWN IS UP', { line: 'a2', lv: 2 }], ['both', 'TWO DOWNS', { lv: 2 }], ['thrice', 'FALLING', {}], ['b', 'THE MOON COMES DOWN', { lv: 2 }], ['quiet', 'BEFORE IT LANDS', { who: 'vc' }], ['climb', 'THE CLIMB', { how: 'half', into: 'light', choir: 1 }], ['light', 'FIRST LIGHT', {}], ['both', 'TWO DOWNS, HIGHER', { tr: 2, lv: 3, choir: 1 }]]);

// Five to a bar, a dance for somebody who's never danced with anybody. Under it a chord opens like a fan, one note after another, and every note stays
two('ar-peacock', {
  title: 'ARENA · THE BLACK PEACOCK', name: 'A Hundred Eyes', info: 'E-flat minor, then F-sharp minor, First Light in G-flat · 5/4 · 160 bpm · a proud dance in five, and under it chords that open like a fan',
  bpm: 160, bl: 20, root: 'Eb2', min: 3, key: 3, P: 'Ebm Cb Abm Bb', p: 'Gb5.12 Ab5.4 Bb5.4 | Cb6.12 Gb5.8 | Ab5.12 Cb6.8 | Bb5.12 D5.8<',
  A: 'Ebm Cb Abm Bb Ebm/Gb Cb Fb Bb7', a: 'Bb4.4 Eb5.4 Gb5.4 F5.4 Eb5.4 | Cb6.12 Bb5.4 Gb5.4 | Ab5.4 Bb5.4 Cb6.4 Ab5.4 Eb5.4 | F5.12 D5.8 | Eb5.4 Gb5.4 Bb5.4 Ab5.4 Gb5.4 | Cb6.12 Db6.4 Cb6.4 | Cb6.4 Ab5.4 Fb5.4 Ab5.8 | Bb5.12 D5.8<',
  a2: 'Gb5.12 Ab5.4 Bb5.4 | Eb5.4 Gb5.4 Eb6.4 Db6.4 Bb5.4 | Cb6.4 Db6.4 Eb6.4 Cb6.8 | D6.8 F5.4 Bb5.8 | Gb5.4 Bb5.4 Eb6.4 Db6.4 Bb5.4 | Gb5.8 Eb6.4 Bb5.4 Gb5.4 | Ab5.4 Fb5.4 Cb5.4 Cb6.8 | D5.4 F5.4 Ab5.4 Bb5.8<',
  B: 'Gb Db/F Ebm Bbm Cb Gb/Bb Abm Bb', b: 'Bb5.6 Ab5.2 Gb5.4 Db5.8 | Ab5.6 Gb5.2 F5.4 Db5.8 | Gb5.4 Ab5.4 Bb5.4 Eb5.8 | Db6.12 Bb5.8 | Cb6.6 Bb5.2 Ab5.4 Gb5.8 | Bb5.6 Ab5.2 Gb5.4 Db5.8 | Ab5.4 Bb5.4 Cb6.4 Ab5.8 | Bb5.12 D5.8<',
  C: 'Abm Ebm/Gb Fb Bb7', c: 'Cb6.12 Bb5.4 Ab5.4 | Bb5.12 Gb5.8 | Ab5.12 Cb6.8 | Bb5.12 D5.8<', h: 'Ebm Cb,Bb', hp: 'Bb4.4 Eb5.4 Gb5.4 F5.4 Eb5.4 | Cb6.4 Bb5.4 Gb5.2 F5.2 D5.8', ra: 'R.....r...R...r.r.', rb: 'R..r..r.R...R...r.r.',
  drums: [{ odaiko: '7...........5.......', taiko: '....3...4.......4.4.' }, { taiko: '9...5.5.6...9...6.6.', odaiko: '9...........9.......', snare: '....5...5.......7.55' }],
  own: (P, n, v, tr, half) => P.ch.flatMap(c => { const k = Math.min(5, Math.floor(c.len / 4)), e = half ? 2 : 4; return up(c, 54, k).map((m, i) => note(c.t + i * e, i % 2 ? 'clar' : 'gmtrem', m, c.len - i * e, (0.3 + 0.06 * i) * v, { attack: 0.06, release: 0.3, under: 1 })); }), mix: { gmtrem: 0.52 },
  s: { name: 'All of Them Open', info: 'E-flat minor, then F minor, First Light in G-flat with the choir · 5/4 · 188 bpm · the same dance, and now it knows where everybody is standing', bpm: 188, ra: 'R..r..r.R...R.r.r.r.', rb: 'R.rr..R.r.r.R.r.R.r.' },
}, [
  ['open', 'BLACK GLASS', { who: 'vc' }], ['vamp', 'ONE FEATHER', {}], ['a', 'A HUNDRED EYES', { lv: 0, who: 'horn-1*1.3 clar*1.2' }], ['a', 'A HUNDRED EYES, ALL ON YOU', { lv: 1, grow: ['horn-1*1.4 vc-1', 'vla-1*1.4', 'vln*1.1 tpt-1', 'vln+1*.7 flute+1*.6'] }], ['b', 'THE FAN', {}], ['calm', 'HE SHUTS THEM', { who: 'svln' }], ['climb', 'THE CLIMB', { how: 'eight', into: 3 }], ['both', 'A HUNDRED EYES, HIGHER', { tr: 3, lv: 2 }], ['b', 'THE FAN, HIGHER', { tr: 3, lv: 3 }]],
[ ['blow', 'THEY OPEN', {}], ['a', 'ALL OF THEM OPEN', { line: 'a2', lv: 2 }], ['both', 'ALL OF THEM OPEN, AT ONCE', { lv: 2 }], ['thrice', 'HE TURNS AROUND', {}], ['b', 'THE FAN, WITHOUT HIM', { lv: 2 }], ['quiet', 'ONE LEFT', { who: 'svln' }], ['climb', 'THE CLIMB', { how: 'half', into: 'light', choir: 1 }], ['light', 'FIRST LIGHT', {}], ['both', 'ALL OF THEM OPEN, HIGHER', { tr: 2, lv: 3, choir: 1 }]]);
void H;
})();
