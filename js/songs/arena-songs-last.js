'use strict';
// THE LAST BOSS OF EACH ARENA TOURNAMENT, TWO SONGS EACH (2026-12-27). How they're put together: js/songs/arena-parts.js.
//   Stone  ar-mammoth "It Was Here First", "Hold On to the Fur"      Fire  ar-lion "The Lion and the Man", "Both of Them"
//   Sky    ar-spider "Don't Move", "Eight Steps"                    Salt  ar-ammonite "All the Way Down", "It Goes Around"
(() => {
const { drums } = Mu, H = House, { two, note, up, down } = ArSong;

// two steps to a bar, the heaviest thing in the orchestra. From the second half on it runs. Every fourth bar it calls, two horns a fifth apart, a long way up
two('ar-mammoth', {
  title: 'ARENA · THE OLD MAMMOTH', name: 'It Was Here First', info: 'C minor, then E-flat minor, First Light in E-flat · 4/4 · 100 bpm · two giant steps in every bar, low brass, one horn far away',
  bpm: 100, root: 'C2', min: 0, key: 0, P: 'Cm Ab Fm G', p: 'C5.8 D5.4 Eb5.4 | Eb5.12 D5.4 | C5.8 Ab5.8 | G5.12 D5.4<',
  A: 'Cm Ab Fm G Cm/Eb Ab Db G', a: 'C5.6 D5.2 Eb5.4 G5.4 | Ab5.8 G5.4 Eb5.4 | F5.6 G5.2 Ab5.4 C6.4 | B5.12 G5.4 | G5.6 Ab5.2 G5.4 Eb5.4 | C6.8 Bb5.4 Ab5.4 | Ab5.6 G5.2 F5.4 Db5.4 | D5.8 G5.8<',
  a2: 'G5.4 F5.2 G5.2 C6.8 | C6.4 Bb5.2 Ab5.2 Eb5.8 | Ab5.4 Bb5.2 C6.2 F5.8 | G5.4 A5.2 B5.2 D6.8 | Eb6.4 D6.2 C6.2 G5.8 | Ab5.4 Bb5.2 C6.2 Eb6.8 | Db6.4 Eb6.2 Db6.2 Ab5.8 | B5.8 D6.8<',
  B: 'Eb Bb/D Cm Gm Ab Eb/G Fm G', b: 'G5.6 F5.2 Eb5.4 Bb4.4 | F5.6 Eb5.2 D5.4 Bb4.4 | Eb5.6 F5.2 G5.4 C6.4 | Bb5.12 D5.4 | C6.6 Bb5.2 Ab5.4 Eb5.4 | Bb5.6 Ab5.2 G5.4 Eb5.4 | Ab5.4 G5.4 F5.4 C6.4 | B5.16<',
  C: 'Fm Cm/Eb Db G', c: 'Ab5.8 G5.4 F5.4 | G5.12 Eb5.4 | F5.8 Ab5.8 | G5.8 B4.8<', h: 'Cm Ab,G', hp: 'C5.3 G5.3 Ab5.2 G5.8 | Eb5.3 C5.3 Ab5.2 G5.4 B4.4', ra: 'R.......R.......', rb: 'R...r...R.r.r...',
  own: (P, n, v, tr, half) => [...drums(half ? '9..56..58..56..5' : '9.......8.......', 'odaiko', 0, n, { v: 0.95 * v }), ...drums(half ? '9.......9.......' : '9.......8.......', 'bdrum', 0, n, { v: 0.8 * v }), ...P.ch.flatMap((c, j) => (j % 4 === 3 ? up(c, 55, 3).filter((_, i) => i !== 1).map((m, i) => note(c.t + 4 + 2 * i, 'horn', m, 10, 0.55 * v, { attack: 0.12, release: 1.2 })) : []))],
  s: { name: 'Hold On to the Fur', info: 'C minor, then D minor, First Light in E-flat with the choir · 4/4 · 146 bpm · the same steps at a run', bpm: 146, gain: 0.7, ra: 'R..r..r.R..r..r.', rb: 'R.rrR.rrR.rrR.rr' },
}, [
  ['open', 'FAR AWAY', { who: 'horn' }], ['vamp', 'THE ROAD SHAKES', { bars: 4 }], ['a', 'IT WAS HERE FIRST', { lv: 0, who: 'horn-1*1.4 bassoon-1*.8 tbn-2*.8' }], ['a', 'IT WAS HERE FIRST, WITH EVERYBODY', { lv: 1 }], ['b', 'OVER THE ROOFS', {}],
  ['thrice', 'IT LIFTS ITS HEAD', { trs: [0, 3, 5] }], ['calm', 'FAR AWAY AGAIN', { who: 'horn' }], ['climb', 'THE CLIMB', { how: 'eight', into: 3 }], ['both', 'IT WAS HERE FIRST, HIGHER', { tr: 3, lv: 2 }], ['b', 'OVER THE ROOFS, HIGHER', { tr: 3, lv: 3 }]],
[ ['blow', 'YOUR FEET LEAVE THE GROUND', {}], ['a', 'HOLD ON TO THE FUR', { line: 'a2', lv: 1, who: 'vln vln-1*.8 horn-1*1.1 vc-1' }], ['both', 'HOLD ON, BOTH HANDS', { lv: 2 }], ['b', 'THE ROAD GOES BY', { lv: 2 }], ['quiet', 'ON TOP OF IT', { who: 'svln' }],
  ['climb', 'THE CLIMB', { how: 'half', into: 'light', choir: 1 }], ['light', 'FIRST LIGHT', {}], ['both', 'HOLD ON, HIGHER', { tr: 2, lv: 3, choir: 1 }]]);

// Two tunes that fit on top of each other. The lion's jumps and lands, the man's walks. First one, then the other, then both.
two('ar-lion', {
  title: 'ARENA · THE LION AND THE MAN', name: 'The Lion and the Man', info: 'D minor, then F minor, First Light in F · 4/4 · 134 bpm · the lion on trombones and horns, the man on one cello, then both tunes at once',
  bpm: 134, root: 'D2', min: 2, key: 2, P: 'Dm Bb Gm A', p: 'D5.4 E5.4 F5.8 | F5.4 G5.4 D5.8 | Bb4.4 D5.4 G5.6 F5.2 | E5.8 C#5.8<',
  A: 'Dm Bb Gm A Dm/F Bb Eb A7', a: 'D5.2 A5.2 D6.4 C6.2 A5.2 F5.4 | Bb5.6 A5.2 F5.4 D5.4 | G5.2 Bb5.2 D6.4 C6.2 Bb5.2 G5.4 | A5.12 E5.4 | F5.2 A5.2 D6.6 C6.2 A5.4 | Bb5.4 D6.4 C6.2 Bb5.2 F5.4 | Bb5.6 G5.2 Eb5.4 Bb5.4 | A5.8 C#6.8<',
  a2: 'D5.4 E5.4 F5.8 | F5.4 G5.4 D5.8 | Bb4.4 D5.4 G5.6 F5.2 | E5.8 C#5.8 | A5.4 G5.4 F5.8 | D5.4 F5.4 Bb5.8 | G5.6 F5.2 Eb5.8 | E5.8 C#5.4 A4.4<',
  B: 'F C/E Dm Am Bb F/A Gm A', b: 'A5.6 G5.2 F5.4 C5.4 | G5.6 F5.2 E5.4 C5.4 | F5.4 G5.2 A5.2 D6.8 | C6.12 A5.4 | D6.6 C6.2 Bb5.4 F5.4 | C6.6 Bb5.2 A5.4 F5.4 | Bb5.4 A5.4 G5.4 D6.4 | C#6.16<',
  C: 'Gm Dm/F Eb A', c: 'Bb5.8 A5.4 G5.4 | A5.12 F5.4 | G5.8 Bb5.8 | A5.8 C#5.8<', h: 'Dm Bb,A', hp: 'D5.3 A5.3 Bb5.2 A5.4 F5.4 | D5.3 F5.3 Bb5.2 A5.4 C#5.4', ra: 'R..rR...R..rR...', rb: 'R..r..r.R..r..rr',
  // four paws: soft, soft, soft, and down
  own: (P, n, v, tr, half) => drums(half ? '9.4.5.4.9.4.5.77' : '9.....3..4..6...', 'taiko', 0, n, { v: 0.7 * v }),
  s: { name: 'Both of Them', info: 'D minor, then E minor, First Light in F with the choir · 4/4 · 164 bpm · the two tunes at once from the first bar', bpm: 164, ra: 'R.rrR.r.R.rrR.r.', rb: 'R.rrR.rrR.rrR.rr' },
}, [
  ['open', 'THE MAN', { who: 'vc' }], ['vamp', 'THE GRASS MOVES', {}], ['a', 'THE LION', { lv: 1, who: 'tbn-2*1.4 horn-1*1.3 vc-1 bassoon-1*.6' }], ['a', 'THE MAN, WALKING', { line: 'a2', lv: 0, who: 'svln*1.05 clar*.6' }], ['both', 'THE LION AND THE MAN', { lv: 1, with: ['a2', 'vc*1.5 clar*1.0 vla*1.3'], who: 'horn-1*1.2 tpt-1*1.1 vln-1 vla-1' }],
  ['b', 'ACROSS THE GRASS', {}], ['calm', 'THEY SIT DOWN', { who: 'vc' }], ['climb', 'THE CLIMB', { how: 'eight', into: 3 }], ['both', 'THE LION AND THE MAN, HIGHER', { tr: 3, lv: 2 }], ['b', 'ACROSS THE GRASS, HIGHER', { tr: 3, lv: 3 }]],
[ ['blow', 'THE ROPE GOES TIGHT', {}], ['both', 'BOTH OF THEM', { lv: 2, who: 'horn-1*1.4 tpt-1*1.1 tbn-2', with: ['a2', 'vln vln+1*.7 vla*1.1 flute+1*.5'] }], ['thrice', 'ONE JUMP AFTER ANOTHER', {}], ['b', 'ACROSS THE GRASS, FAST', { lv: 2 }], ['quiet', 'THE MAN GETS UP', { who: 'vc' }],
  ['climb', 'THE CLIMB', { how: 'half', into: 'light', choir: 1 }], ['light', 'FIRST LIGHT', {}], ['both', 'BOTH OF THEM, HIGHER', { tr: 2, lv: 3 }]]);

// Eight steps in every bar, one of them always a half step off. The threads over it get higher by a half step a bar, until somebody cuts one
two('ar-spider', {
  title: 'ARENA · WHAT CAUGHT THE HILLS', name: "Don't Move", info: 'B-flat minor, then C-sharp minor, First Light in D-flat · 4/4 · 124 bpm · eight low steps to a bar and one long thin note over them that keeps getting higher',
  bpm: 124, root: 'Bb1', min: 10, key: -2, P: 'Bbm Gb Ebm F', p: 'F5.12 Db5.4 | Db5.12 Gb5.4 | Bb5.12 Gb5.4 | F5.8 A4.8<',
  A: 'Bbm Gb Ebm F Bbm/Db B Ebm F', a: 'Bb4.3 C5.3 Db5.2 F5.8 | Gb5.3 F5.3 Db5.2 Bb4.8 | Eb5.3 F5.3 Gb5.2 Bb5.8 | A5.6 G5.2 F5.8 | Db5.3 F5.3 Bb5.2 Db6.8 | B5.3 Bb5.3 Gb5.2 Eb5.8 | Gb5.3 F5.3 Eb5.2 Bb5.8 | A5.8 C6.8<',
  a2: 'F5.12 Db5.4 | Db5.12 Gb5.4 | Bb5.12 Gb5.4 | C5.8 A4.8 | Bb5.12 F5.4 | Eb5.12 B4.4 | Bb4.8 Eb5.8 | C5.8 F5.8<',
  B: 'Db Ab/C Bbm Fm Gb Db/F Ebm F', b: 'F5.6 Eb5.2 Db5.4 Ab4.4 | Eb5.6 Db5.2 C5.4 Ab4.4 | Db5.4 Eb5.2 F5.2 Bb5.8 | Ab5.12 C5.4 | Bb5.6 Ab5.2 Gb5.4 Db5.4 | Ab5.6 Gb5.2 F5.4 Db5.4 | Gb5.4 F5.4 Eb5.4 Bb5.4 | A5.16<',
  C: 'Ebm Bbm/Db B F', c: 'Gb5.8 F5.4 Eb5.4 | F5.12 Db5.4 | Eb5.8 Gb5.8 | F5.8 A4.8<', h: 'Bbm Gb,F', hp: 'Bb4.3 Db5.3 F5.2 Gb5.4 F5.4 | Bb5.3 Gb5.3 Db5.2 C5.4 A5.4', ra: 'R..R..R.R..R..R.', rb: 'R..r..R.R..r..R.',
  own: (P, n, v, tr, half) => { let hi = 77 + tr; return P.ch.flatMap((c, j) => { if (j % 8 === 0) hi = 77 + tr; hi = up(c, hi, 1)[0]; const b = down(c, 50, 1)[0], S = [0, 0, 1, 0, 0, 3, 0, 1], e = c.len / 8 > 1.5 ? 2 : 1, k = Math.floor(c.len / e); return [...Array.from({ length: k }, (_, i) => note(c.t + i * e, 'vcspic', b + S[(i + j * 3) % 8], 1.4, (i % 3 ? 0.42 : 0.7) * v)), ...(half ? [] : [note(c.t, 'gmtrem', hi, c.len, 0.26 * v * (1 + (j % 8) / 8), { attack: 0.4, release: 0.6, under: 1 })])]; }); }, mix: { gmtrem: 0.44 },
  s: { name: 'Eight Steps', info: 'B-flat minor, then C minor, First Light in D-flat with the choir · 4/4 · 156 bpm · the web is cut and everything runs', bpm: 156, ra: 'R.rR.rR.R.rR.rR.', rb: 'R.rrR.rrR.rrR.rr' },
}, [
  ['open', 'ONE THREAD', { who: 'svln' }], ['vamp', 'EIGHT STEPS, SLOWLY', { bars: 4 }], ['a', "DON'T MOVE", { lv: 0, who: 'vla-1*1.8 clar-1*1.2' }], ['a', "DON'T MOVE, IT HEARD YOU", { lv: 1 }], ['b', 'THE HILLS ARE STILL IN IT', {}], ['thrice', 'CLOSER', {}], ['calm', 'THE LIGHT IN THE THREADS', {}],
  ['climb', 'THE CLIMB', { how: 'half', into: 3 }], ['both', "DON'T MOVE, HIGHER", { tr: 3, lv: 2 }], ['b', 'THE HILLS, HIGHER', { tr: 3, lv: 3 }]],
[ ['blow', 'SOMEBODY CUT IT', {}], ['a', 'EIGHT STEPS', { lv: 2, who: 'vln vln-1*.8 vla-1 horn-1 tbn-2*.8' }], ['both', 'EIGHT STEPS, AND THE THREAD', { lv: 2 }], ['b', 'THE HILLS COME LOOSE', { lv: 2 }], ['quiet', 'ONE THREAD LEFT', {}],
  ['climb', 'THE CLIMB', { how: 'half', into: 'light', choir: 1 }], ['light', 'FIRST LIGHT', {}], ['both', 'EIGHT STEPS, HIGHER', { tr: 2, lv: 3 }]]);

// A round. Four chords that keep coming back, and three tunes over them that all fit: every time through one more of them has come in
const X = 'C#5.8 E5.4 | E5.8 C#5.4 | F#5.8 A5.4 | G#5.12', Y = 'G#5.4 F#5.4 E5.4 | C#6.4 B5.4 A5.4 | A5.4 F#5.4 C#5.4 | D#5.6 C5.6', Z = 'E5.4 D#5.2 C#5.6 | A5.4 G#5.2 E5.6 | C#6.4 B5.2 A5.6 | D#6.6 C6.6';
two('ar-ammonite', {
  title: 'ARENA · THE LAST AMMONITE', name: 'All the Way Down', info: 'C-sharp minor, then E minor, First Light in E · 3/4 · 104 bpm · a round: the same four chords every time, and one more tune over them each time they come back',
  bpm: 104, bl: 12, root: 'Db2', min: 1, key: 1, P: 'C#m A F#m G#7', p: X, A: 'C#m A F#m G#7 C#m A F#m G#7', a: X + ' | ' + Y, a2: Y + ' | ' + X, a3: Z + ' | ' + Z,
  B: 'E B/D# C#m G#m A E/G# F#m G#', b: 'G#5.6 F#5.2 E5.4 | F#5.6 E5.2 D#5.4 | E5.4 F#5.2 G#5.2 C#6.4 | B5.12 | C#6.6 B5.2 A5.4 | B5.6 A5.2 G#5.4 | A5.4 G#5.2 F#5.2 C#6.4 | C6.12<',
  C: 'F#m C#m/E D G#7', c: 'A5.6 G#5.2 F#5.4 | G#5.8 E5.4 | F#5.6 A5.6 | G#5.6 C5.6<', h: 'C#m A,G#', hp: 'C#5.3 G#5.3 A5.2 G#5.4 | E5.3 C#5.3 D#5.2 C5.4', ra: 'R.....r.....', rb: 'R.....r...r.',
  // the water: strings rocking, a note wider each time they come round
  own: (P, n, v, tr, half) => [...H.wave(P, 0, { mid: 56 + (half ? 4 : 0), dyn: 'mf', v: 1.1 * v, pat: [0, 1, 2, 3, 4, 3] }), ...H.tuned(P, 0, 'R...........|............|r...........|............', { v: 0.7 * v })],
  s: { name: 'It Goes Around', info: 'C-sharp minor, then D minor, First Light in E with the choir · 3/4 · 140 bpm · all three tunes at once', bpm: 140, ra: 'R...r...r.r.', rb: 'R..r..R.r.r.' },
}, [
  ['open', 'NO LIGHT', { who: 'vc' }], ['a', 'ALL THE WAY DOWN', { lv: 0, who: 'vc-1*1.8 bassoon-1*.7' }], ['both', 'SOMETHING ANSWERS', { lv: 1, with: ['a2', 'horn-1*1.4 clar*.8'] }], ['b', 'THE FIRST LIGHT COMES ON', {}], ['both', 'IT TURNS', { lv: 2, with: ['a3', 'horn-1*1.5 tpt-1*1.1'] }], ['calm', 'THE BOTTOM', { who: 'flute' }],
  ['climb', 'THE CLIMB', { how: 'eight', into: 3 }], ['both', 'ALL THE WAY DOWN, HIGHER', { tr: 3, lv: 2 }], ['b', 'EVERY LIGHT ON', { tr: 3, lv: 3 }]],
[ ['blow', 'IT OPENS', {}], ['both', 'IT GOES AROUND', { lv: 2 }], ['a', 'AROUND AGAIN', { lv: 2, line: 'a3', with: ['a', 'horn-1*1.4 vc-1*1.2 tbn-2'] }], ['b', 'EVERY LIGHT AT ONCE', { lv: 2 }], ['quiet', 'IT LOOKS AT YOU', { who: 'vc' }], ['climb', 'THE CLIMB', { how: 'half', into: 'light', choir: 1 }], ['light', 'FIRST LIGHT', {}],
  ['both', 'ALL THREE', { tr: 1, lv: 3, with: ['a3', 'flute+1*.7 vln+1*.6 horn-1*1.4 tpt-1'] }]]);
})();
