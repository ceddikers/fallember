'use strict';
// THE THREE WHO NEVER HAD A SONG, TWO EACH (2026-12-27). How they're put together: js/songs/arena-parts.js.
//   ar-golem "Again", "No More Lessons"      ar-eel "Here It Comes", "On Its Back"      ar-haru "After You", "In Full Bloom"
(() => {
const { drums, hit } = Mu, { two, note, up, down } = ArSong;

// It taught everybody how to block, so the tune says every note twice and the drums count: one, two, three and four
two('ar-golem', {
  title: 'ARENA · THE GOLEM, AWAKE', name: 'Again', info: 'A minor, then C minor, First Light in C · 4/4 · 116 bpm · a drill: every note twice, and the whole orchestra counting to four',
  bpm: 116, root: 'A1', min: 9, key: -3, P: 'Am F Dm E', p: 'A5.8 E5.8 | F5.6 E5.2 C5.8 | D5.8 A5.8 | G#5.8 E5.8<',
  A: 'Am F Dm E Am/C F Bb E', a: 'A4.4 A4.4 C5.4 E5.4 | F5.6 E5.2 C5.8 | D5.4 D5.4 F5.4 A5.4 | G#5.6 F#5.2 E5.8 | A5.4 A5.4 G5.4 E5.4 | F5.6 A5.2 C6.8 | Bb5.4 Bb5.4 D6.4 Bb5.4 | G#5.8 B5.8<',
  a2: 'C6.6 B5.2 A5.4 C6.4 | A5.4 C6.4 A5.4 F5.4 | D6.6 C6.2 A5.4 F5.4 | B5.8 G#5.8 | E5.4 A5.4 B5.4 C6.4 | C6.6 A5.2 F5.4 A5.4 | D6.4 Bb5.4 F5.4 D5.4 | E5.4 G#5.4 D6.8<',
  B: 'C G/B Am Em F C/E Dm E', b: 'E5.6 D5.2 C5.4 G4.4 | D5.6 C5.2 B4.4 G4.4 | C5.4 D5.2 E5.2 A5.8 | G5.12 E5.4 | A5.6 G5.2 F5.4 C5.4 | G5.6 F5.2 E5.4 C5.4 | F5.4 E5.4 D5.4 A5.4 | G#5.16<',
  C: 'Dm Am/C Bb E', c: 'F5.8 E5.4 D5.4 | E5.12 C5.4 | D5.8 F5.8 | E5.8 G#5.8<', h: 'Am F,E', hp: 'A4.3 E5.3 F5.2 E5.4 C5.4 | F5.3 A5.3 F5.2 E5.4 G#5.4', ra: 'R...R...R.R.R...', rb: 'R...r.r.R.r.r.r.',
  own: (P, n, v, tr, half) => [...drums(half ? '9.6.9.6.9.9.9.66' : '9...9...9.9.9...', 'wood', 0, n, { v: 0.75 * v }), ...drums('9...9...9.9.9...', 'odaiko', 0, n, { v: 0.62 * v }), ...drums(half ? '9.5.9.5.9.9.9.5.' : '9...9...9.9.9...', 'timp', 0, n, { v: 0.4 * v })], mix: { wood: 0.6 },
  s: { name: 'No More Lessons', info: 'A minor, then B minor, First Light in C with the choir · 4/4 · 150 bpm · the same count, and now it isn\'t waiting for you', bpm: 150, ra: 'R.r.R.r.R.R.R.rr', rb: 'R.rrR.rrR.rrR.rr' },
}, [
  ['open', 'THE YARD, EARLY', { who: 'horn' }], ['vamp', 'ONE, TWO, THREE AND FOUR', {}], ['a', 'AGAIN', { lv: 0, who: 'bassoon-1*1.4 vc-1*1.1 clar-1*.6' }], ['a', 'AGAIN, HARDER', { lv: 1, swap: ['horn-1*1.4 tpt-1*1.2 tbn-2 vla-1', 'vln vln+1*.65 vla-1*1.2 vc-1*.9'] }], ['b', 'BLOCK, AND BLOCK', {}], ['calm', 'SIT DOWN FOR A MINUTE', { who: 'clar' }],
  ['climb', 'THE CLIMB', { how: 'four', into: 3 }], ['both', 'AGAIN, HIGHER', { tr: 3, lv: 2 }], ['b', 'BLOCK, HIGHER', { tr: 3, lv: 3 }]],
[ ['blow', 'IT STANDS UP', {}], ['a', 'NO MORE LESSONS', { lv: 2, who: 'horn-1*1.4 tpt-1*1.1 tbn-2 vln vla-1' }], ['both', 'NO MORE LESSONS, ALL OF IT', { lv: 2 }], ['thrice', 'FASTER', {}], ['b', 'YOU KNOW THIS ONE', { lv: 2 }], ['quiet', 'DUST', { who: 'horn' }], ['climb', 'THE CLIMB', { how: 'half', into: 'light', choir: 1 }], ['light', 'FIRST LIGHT', {}], ['both', 'NO MORE LESSONS, HIGHER', { tr: 2, lv: 3, choir: 1 }]]);

// Nine to a bar and never the same length twice, like something that long going past. Every other bar a light comes running down it at you, and it hits on the one
two('ar-eel', {
  title: 'ARENA · THE CLOUD EEL', name: 'Here It Comes', info: 'A-flat minor, then B minor, First Light in B · 9/8 (2 + 2 + 2 + 3) · 132 bpm · a tune in coils, and every other bar something runs down it, louder and louder, until it gets to you',
  bpm: 132, bl: 18, root: 'Ab1', min: 8, key: -4, P: 'Abm Fb Dbm Eb', p: 'Cb6.8 Ab5.4 Db6.2 Cb6.4 | Ab5.8 Cb6.4 Fb5.6 | Fb5.4 Ab5.4 Cb6.4 Ab5.6 | Bb5.12 G5.6<',
  A: 'Abm Fb Dbm Eb Abm/Cb Fb A Eb7', a: 'Eb5.4 Ab5.4 Cb6.4 Bb5.2 Ab5.4 | Cb6.6 Ab5.2 Fb5.4 Ab5.6 | Db6.4 Cb6.4 Ab5.4 Fb5.6 | G5.8 Bb5.4 Eb5.6 | Eb5.4 Ab5.4 Cb6.4 Bb5.2 Cb6.4 | Db6.6 Cb6.2 Ab5.4 Fb5.6 | Db6.4 A5.4 E5.4 A5.6 | G5.4 Bb5.4 Db6.4 Eb5.6<',
  a2: 'Cb6.8 Ab5.4 Db6.2 Cb6.4 | Ab5.8 Cb6.4 Fb5.6 | Fb5.4 Ab5.4 Cb6.4 Ab5.6 | Bb5.8 G5.4 Bb5.6 | Ab5.4 Cb6.4 Ab5.4 Db6.2 Ab5.4 | Fb5.6 Ab5.2 Cb6.4 Ab5.6 | E5.4 Db5.4 A5.4 Db6.6 | Eb5.4 G5.4 Bb5.4 Db6.6<',
  B: 'B F#/A# G#m D#m E B/D# C#m D#', b: 'D#5.6 C#5.2 B4.4 F#4.6 | C#5.6 B4.2 A#4.4 F#4.6 | B4.4 C#5.4 D#5.4 G#5.6 | F#5.12 A#4.6 | G#5.6 F#5.2 E5.4 B4.6 | F#5.6 E5.2 D#5.4 B4.6 | E5.4 D#5.4 C#5.4 G#5.6 | G5.18<',
  C: 'Dbm Abm/Cb A Eb', c: 'Fb5.8 Eb5.4 Db5.6 | Eb5.12 Cb5.6 | Db5.8 Fb5.4 A5.6 | G5.12 Bb5.6<', h: 'Abm Fb,Eb', hp: 'Eb5.4 Ab5.4 Cb6.2 Bb5.4 Ab5.4 | Cb6.4 Ab5.5 G5.4 Bb5.5', ra: 'R...r...R...r.r.r.', rb: 'R.r.R.r.R.r.R.r.r.',
  own: (P, n, v, tr, half) => P.ch.flatMap((c, j) => { if (!half && j % 2 === 0) return []; const k = Math.min(half ? 14 : 12, c.len), D = down(c, 88 + Math.min(0, tr), k); return [...D.map((m, i) => note(c.t + c.len - k + i, m > 70 ? 'vlnspic' : m > 52 ? 'vlaspic' : 'vcspic', m, 1.4, (0.3 + 0.75 * i / k) * v)), ...(c.t + c.len < P.bars * P.bl ? [{ ...hit('taiko', 1, 0, 0, 'f', { barLen: P.bl }), t: c.t + c.len, v: 0.55 * v }] : [])]; }), mix: { vlnspic: 0.46, vlaspic: 0.46 },
  s: { name: 'On Its Back', info: 'A-flat minor, then B-flat minor, First Light in B with the choir · 9/8 · 166 bpm · you\'re standing on it, and it knows', bpm: 166, ra: 'R.rrR.rrR.rrR.rrrr', rb: 'R.rrR.rrR.rrR.r.r.' },
}, [
  ['open', 'IN THE CLOUDS', { who: 'flute' }], ['vamp', 'SOMETHING LONG GOES PAST', {}], ['a', 'HERE IT COMES', { lv: 0, who: 'clar*1.2 vla-1*1.4' }], ['a', 'HERE IT COMES, CLOSER', { lv: 1 }], ['b', 'OVER THE STORM', {}], ['thrice', 'ROUND AND ROUND', { trs: [0, 3, 6] }], ['calm', 'THE EYE OF IT', { who: 'flute' }],
  ['climb', 'THE CLIMB', { how: 'four', into: 3 }], ['both', 'HERE IT COMES, HIGHER', { tr: 3, lv: 2 }], ['b', 'OVER THE STORM, HIGHER', { tr: 3, lv: 3 }]],
[ ['blow', 'JUMP', {}], ['a', 'ON ITS BACK', { line: 'a2', lv: 2 }], ['both', 'ON ITS BACK, HOLDING ON', { lv: 2 }], ['b', 'THE WHOLE STORM', { lv: 2 }], ['quiet', 'IT TURNS OVER', { who: 'flute' }], ['climb', 'THE CLIMB', { how: 'half', into: 'light', choir: 1 }], ['light', 'FIRST LIGHT', {}], ['both', 'ON ITS BACK, HIGHER', { tr: 2, lv: 3, choir: 1 }]]);

// Slow and very polite. Every fourth bar nobody plays for one beat, and that's when he cuts. In the second song the petals don't stop coming down
two('ar-haru', {
  title: 'ARENA · LORD HARU', name: 'After You', info: 'F-sharp minor, then A minor, First Light in A · 4/4 · 108 bpm · one flute with very good manners, a beat of nothing, and a cut',
  bpm: 108, root: 'F#1', min: 6, key: -6, P: 'F#m D Bm C#', p: 'C#6.8 A5.4 F#5.4 | A5.12 F#5.4 | B5.8 D6.8 | C#6.8 G#5.8<',
  A: 'F#m D Bm C# F#m/A D G C#7', a: 'C#6.6 B5.2 A5.4 F#5.4 | A5.6 B5.2 F#5.8 | F#5.4 B5.4 D6.6 C#6.2 | C#6.8 G#5.4 F5.4 | C#6.6 B5.2 A5.4 C#6.4 | D6.6 C#6.2 A5.4 F#5.4 | B5.6 A5.2 G5.4 D5.4 | C#5.4 F5.4 G#5.4 B5.4<',
  a2: 'F#5.4 A5.4 C#6.8 | D6.8 A5.4 D6.4 | D6.4 F#5.4 B5.4 F#5.4 | F5.4 G#5.4 C#6.8 | A5.4 F#5.4 C#6.4 A5.4 | F#5.6 A5.2 D6.8 | D6.8 B5.4 G5.4 | G#5.4 B5.4 F5.4 C#6.4<',
  B: 'A E/G# F#m C#m D A/C# Bm C#', b: 'C#6.6 B5.2 A5.4 E5.4 | B5.6 A5.2 G#5.4 E5.4 | A5.4 B5.2 C#6.2 F#5.8 | G#5.12 C#6.4 | D6.6 C#6.2 A5.4 F#5.4 | C#6.6 B5.2 A5.8 | B5.4 A5.4 F#5.4 D6.4 | C#6.16<',
  C: 'Bm F#m/A G C#', c: 'D6.8 C#6.4 B5.4 | C#6.12 A5.4 | B5.8 D6.8 | C#6.8 F5.8<', h: 'F#m D,C#', hp: 'F#5.3 A5.3 C#6.2 B5.4 A5.4 | F#5.3 A5.3 D6.2 C#6.4 G#5.4', ra: 'R.....r.R.....r.', rb: 'R..r..r.R..r..r.',
  own: (P, n, v, tr, half) => P.ch.flatMap((c, j) => { const D = down(c, 90 + Math.min(0, tr), 8), cut = (c.t + c.len) % (4 * P.bl) === 0; return [...(half ? D.concat(D).slice(0, c.len).map((m, i) => note(c.t + i, 'vlnspic', m, 1.4, (0.7 - 0.03 * (i % 8)) * v)) : j % 2 ? [] : D.slice(0, 5).map((m, i) => note(c.t + 6 + i * 2, 'flute', m, 2.4, (0.42 - 0.04 * i) * v, { attack: 0.04, release: 0.5 }))),
    ...(cut ? [{ ...hit('shime', 1, 0, 0, 'ff'), t: c.t + c.len - 2, v: 0.8 * v }, ...up(c, 78, 3).map(m => note(c.t + c.len - 2, 'vlnspic', m, 1, 0.9 * v))] : [])]; }), mix: { shime: 1.2, vlnspic: 0.42 },
  s: { name: 'In Full Bloom', info: 'F-sharp minor, then G-sharp minor, First Light in A with the choir · 4/4 · 156 bpm · he stops being polite, and the petals don\'t stop at all', bpm: 156, ra: 'R..r..r.R..r.rr.', rb: 'R.rrR.rrR.rrR.rr' },
}, [
  ['open', 'UNDER THE TREE', { who: 'flute' }], ['vamp', 'HE BOWS', {}], ['a', 'AFTER YOU', { lv: 0, who: 'flute*1.5 svln*.5' }], ['a', 'AFTER YOU, HE INSISTS', { lv: 1 }], ['b', 'THE WHOLE ROAD IS PINK', {}], ['calm', 'TEA', { who: 'svln' }], ['climb', 'THE CLIMB', { how: 'eight', into: 3 }], ['both', 'AFTER YOU, HIGHER', { tr: 3, lv: 2 }], ['b', 'THE WHOLE ROAD, HIGHER', { tr: 3, lv: 3 }]],
[ ['blow', 'BLOOM', {}], ['a', 'IN FULL BLOOM', { line: 'a2', lv: 2, who: 'vln vln-1*.8 vla-1*1.1 horn-1*1.1 tpt-1*.8' }], ['both', 'IN FULL BLOOM, FROM BOTH SIDES', { lv: 2 }], ['thrice', 'SEVEN STEPS', {}], ['b', 'IT\'S SNOWING PETALS', { lv: 2 }], ['quiet', 'ONE OF YOU, PLEASE', { who: 'flute' }], ['climb', 'THE CLIMB', { how: 'half', into: 'light', choir: 1 }], ['light', 'FIRST LIGHT', {}], ['both', 'IN FULL BLOOM, HIGHER', { tr: 2, lv: 3, choir: 1 }]]);
})();
