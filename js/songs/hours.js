'use strict';
// THE SMALL HOURS' SONGS (docs/plan/82-area-5-acts-2-and-3.md, section 7; 2026-12-25). The titles are stand-ins; the user names things. How they are put together: js/songs/a4parts.js.
//   act 2  boss-brack "Two O'Clock", "Nothing Left to Drink" · boss-odile "From the Top", "The Second Half" (secret)
//   act 3  boss-nell "Four O'Clock", "Hold This" · boss-otto "I Did Write", "Excuse Me" (secret)
//   area 6's first boss  boss-hester "Six O'Clock", "What She Saw"
// A bell strikes their hour at the top of each: once, twice, three times, four.
(() => {
const E = Epic, H = House, { drums, hit } = Mu, S = A4Song;
const note = (t, inst, m, len, v, o = {}) => ({ t, inst, m, len, v, swell: 0, o });
const more = (id, f) => SONGS[id].sections.forEach((x, i) => { const b = x.build, bl = SONGS[id].barLen; x.build = () => b().concat(f(i, x.bars, bl) || []); });
const up = (c, lo, n) => { const L = []; for (let m = lo; L.length < n; m++) if (c.pcs.includes(m % 12)) L.push(m); return L; }, down = (c, hi, n) => { const L = []; for (let m = hi; L.length < n; m--) if (c.pcs.includes(m % 12)) L.push(m); return L; };
// the hour: n strokes on a low bell under the first bars
const strike = (id, n, m, gap) => more(id, (i, bars, bl) => (i ? [] : Array.from({ length: n }, (_, k) => note(k * gap, 'gmtubes', m + 12, bl * 1.4, 0.7, { release: 3 })).filter(e => e.t < bars * bl)));

S.boss('boss-brack', {
  title: 'BOSS · BRACK', name: "Two O'Clock", info: 'E minor with a flat second, then G minor, First Light in G · 4/4 · 100 bpm · very little of it: a cello that never hurries, low brass on one and four, and something dry being knocked together',
  bpm: 100, key: 4, up: 3, to: 7, alone: 'vc', alone2: 'svln', solo: 'vc-1*1.4 horn-1*.7', n: ['TWO STROKES', "TWO O'CLOCK", "TWO O'CLOCK, CLOSER", 'WHITE WATER', 'FORTY PEOPLE'], P: 'Em F Am B7', p: 'E5.8 F5.4 E5.4 | C5.8 A4.8 | E5.6 D5.2 C5.8 | B4.8 D#5.8<',
  A: 'Em F Em Dm C Am F#7 B7', a: 'E5.6 F5.2 E5.4 B4.4 | C5.6 A4.2 F4.8 | E5.4 G5.4 B5.6 A5.2 | F5.6 E5.2 D5.8 | E5.4 G5.4 C6.8 | B5.6 A5.2 E5.8 | A#4.4 C#5.4 F#5.8 | D#5.8 B4.8<',
  B: 'G D/F# Em Bm C G/B Am B7', b: 'B5.6 A5.2 G5.4 D5.4 | A5.6 G5.2 F#5.8 | G5.6 F#5.2 E5.4 B4.4 | D5.12 F#5.4 | E5.6 G5.2 C6.8 | B5.6 A5.2 G5.8 | C6.4 A5.4 E5.8 | D#5.8 F#5.8<', ra: 'R.....r.....r...', rb: 'R.....r.R...r.r.',
  own: (P, n, v) => [...drums('9......5....7...|9......5..4.7.4.', 'wood', 0, n, { v: 0.42 * v }), ...drums('9...............', 'odaiko', 0, n, { v: 0.6 * v })], mix: { wood: 0.3 },
  s: { name: 'Nothing Left to Drink', info: 'E minor, then F-sharp minor, First Light in G · 4/4 · 138 bpm · the sea goes out. The same tune at a run, with the strings gone to salt under it: short, dry, sixteenth after sixteenth', bpm: 138, tr: 0, up: 2, to0: 4, to: 6, key: 4, alone: 'vc', n: ['THE SEA GOES OUT', 'NOTHING LEFT TO DRINK', 'ALL THE WAY DOWN', 'ONE CUP'], ra: 'R..r..r.R..r..r.', rb: 'R.rr..r.R.rr.rrr', C: 'Am Em/G F B7', c: 'C6.6 B5.2 A5.8 | G5.6 F#5.2 E5.8 | F5.6 A5.2 C6.8 | B5.8 D#5.8<' },
});
strike('boss-brack', 2, 40, 16);
// salt: bows bounced on the string, never the same two notes
more('boss-brack-2', (i, n, bl) => ([1, 2, 5].includes(i) ? Array.from({ length: n * 8 }, (_, k) => (k % 8 === 0 ? null : note(k * bl / 8 + 1, 'vlnspic', [76, 77, 83, 76, 79, 77, 71, 76][(k * 5 + (k >> 3)) % 8], 1, 0.16 + 0.05 * (k % 3)))).filter(Boolean) : []));

S.boss('boss-nell', {
  title: 'BOSS · NELL', name: "Four O'Clock", info: 'B minor, then D minor, First Light in D · 3/4 · 116 bpm · a lullaby on a music box, for a very small person, and on every first beat the heaviest thing in the orchestra, put down as gently as it can be',
  bpm: 116, bl: 12, key: -1, up: 3, to: 2, alone: 'gmmbox', alone2: 'svln', solo: 'gmmbox*.8 clar*1.0', n: ['FOUR STROKES', "FOUR O'CLOCK", "FOUR O'CLOCK, MIND THE FLOOR", 'EVERYTHING SLIDES', 'SHE HAD A CAT'], P: 'Bm F#7/A# G F#7', p: 'F#5.4 D5.2 B4.6 | E5.4 C#5.2 A#4.6 | D5.4 G5.2 B5.6 | A#5.6 C#5.6<',
  A: 'Bm F#7/A# Bm/D G Em Bm/F# C#7 F#7', a: 'F#5.4 D5.2 B4.6 | E5.4 C#5.2 A#4.6 | F#5.4 B5.2 D6.6 | D6.4 B5.2 G5.6 | G5.4 E5.2 B4.6 | F#5.4 D5.2 B5.6 | G#5.4 F5.2 C#5.6 | F#5.6 A#5.6<',
  B: 'D A/C# Bm F#m G D/F# Em F#7', b: 'F#5.4 E5.2 D5.2 A4.4 | E5.4 D5.2 C#5.6 | D5.4 E5.2 F#5.2 B5.4 | A5.8 F#5.4 | B5.4 A5.2 G5.2 D5.4 | A5.4 G5.2 F#5.6 | G5.4 B5.2 E5.6 | C#5.6 A#5.6<', ra: 'R...........', rb: 'R.....r...r.',
  own: (P, n, v) => [...drums('9...........', 'odaiko', 0, n, { barLen: 12, v: 0.85 * v }), ...drums('8...........', 'bdrum', 0, n, { barLen: 12, v: 0.6 * v }), ...H.run(P, 'gmmbox', 0, { mid: 78, dyn: 'mp', v: 0.45 * v, every: 2, pat: [0, 1, 2, 3, 2, 1] }), ...P.ch.flatMap((c, j) => (j % 2 ? up(c, 47, 5).map((m, i) => note(c.t + 2 + i * 2, 'horn', m, 2.6, (0.2 + 0.05 * i) * v, { attack: 0.02, release: 0.2 })) : []))], mix: { gmmbox: 0.26 },          // (the horns, every other bar, picking something up)
  s: { name: 'Hold This', info: 'B minor, then C-sharp minor, First Light in D · 3/4 · 160 bpm · the lullaby with the whole tower tipping: brass and drums on every first beat, and the horns going up and up with something enormous in their arms', bpm: 160, tr: 0, up: 2, to0: 11, to: 1, key: -1, alone: 'gmmbox', n: ['IT LEANS', 'HOLD THIS', 'BOTH HANDS', 'PUT IT BACK'], ra: 'R...r...r.r.', rb: 'R..r..R.r.r.', C: 'Em Bm/D G F#7', c: 'B5.6 A5.2 G5.4 | F#5.6 D5.6 | D5.4 E5.2 G5.6 | F#5.6 A#5.6<' },
});
strike('boss-nell', 4, 47, 12);

S.boss('boss-odile', {
  title: 'BOSS · ODILE', name: 'From the Top', info: 'G minor, then B-flat minor, First Light in B-flat · 3/4 · 176 bpm · a waltz for one violin, with a plucked orchestra stepping exactly where it is told to',
  bpm: 176, bl: 12, key: -5, up: 3, to: 10, alone: 'svln', alone2: 'piano', solo: 'svln*1.5 oboe*.5', n: ['ONE STROKE', 'FROM THE TOP', 'FROM THE TOP, AND IN TIME', 'WATCH THE PUPPET', 'NOBODY CLAPS'], P: 'Gm D7/F# Eb D7', p: 'D5.4 Bb4.2 G4.6 | C5.4 A4.2 F#4.6 | G4.4 Bb4.2 Eb5.6 | D5.6 F#5.6<',
  A: 'Gm D7/F# Gm Eb Cm Gm/D A7 D7', a: 'D5.4 Bb4.2 G4.6 | C5.4 A4.2 F#4.6 | G4.4 Bb4.2 D5.2 G5.4 | G5.8 Eb5.4 | Eb5.4 D5.2 C5.2 G4.4 | D5.4 Bb4.2 G5.6 | E5.4 C#5.2 A4.6 | D5.6 F#5.6<',
  B: 'Bb F/A Gm Dm Eb Bb/D Cm D7', b: 'D6.4 C6.2 Bb5.2 F5.4 | C6.4 Bb5.2 A5.6 | Bb5.4 A5.2 G5.2 D5.4 | F5.8 A5.4 | G5.4 Bb5.2 Eb6.6 | D6.4 C6.2 Bb5.6 | C6.4 Eb6.2 G5.6 | F#5.6 A5.6<', ra: 'R.......r...', rb: 'R...r...r...',
  own: (P, n, v) => P.ch.flatMap((c, j) => { const L = up(c, 55, 4); return [note(c.t, 'vcpizz', down(c, 50, 1)[0], 2, 0.8 * v), note(c.t + 4, 'vcpizz', L[1 + j % 2], 1.6, 0.46 * v), note(c.t + 8, 'vcpizz', L[2 + j % 2], 1.6, 0.46 * v), ...(j % 4 === 3 ? [hit('cym', 0, j, 8, 'p', { barLen: 12 })] : [])]; }), mix: { vcpizz: 0.6 },
  s: { name: 'The Second Half', info: 'G minor, then A minor, First Light in B-flat · 3/4 · 200 bpm · she comes down. The same waltz with everybody dancing whether they meant to or not, and the violin never once stopping for breath', bpm: 200, tr: 0, up: 2, to0: 7, to: 9, key: -5, alone: 'svln', n: ['SHE COMES DOWN', 'THE SECOND HALF', 'EVERYBODY ON', 'THE ONLY BOW'], ra: 'R...r...r...', rb: 'R...r.r.R.r.', C: 'Cm Gm/Bb Eb D7', c: 'Eb5.6 D5.2 C5.4 | D5.6 Bb4.6 | G5.6 F5.2 Eb5.4 | D5.6 F#5.6<' },
});
strike('boss-odile', 1, 43, 12);

S.boss('boss-otto', {
  title: 'BOSS · OTTO', name: 'I Did Write', info: 'E-flat minor, then F-sharp minor, First Light in G-flat · 4/4 · 120 bpm · a polite tune on a piano, and under it, a moment late and upside down, the same tune on a cello',
  bpm: 120, key: 3, up: 3, to: 6, alone: 'piano', alone2: 'vc', solo: 'piano*1.2 clar*.7', n: ['THREE STROKES', 'I DID WRITE', 'I DID WRITE, TWICE', 'HE KNOCKS', 'THE ICE'], P: 'Ebm Bb7/D B Bb7', p: 'Eb5.4 Gb5.4 Bb5.8 | F5.4 D5.4 Bb4.8 | Eb5.4 Gb5.4 B5.8 | Bb5.8 D5.8<',
  A: 'Ebm Bb7/D Ebm/Gb B Abm Ebm/Bb F7 Bb7', a: 'Eb5.4 Gb5.4 Bb5.6 Ab5.2 | F5.6 D5.2 Bb4.8 | Gb5.4 Bb5.4 Eb6.8 | Eb6.4 B5.4 Gb5.8 | Ab5.4 B5.4 Eb6.4 B5.4 | Bb5.6 Ab5.2 Gb5.8 | A5.4 C6.4 Eb5.8 | D5.8 F5.8<',
  B: 'Gb Db/F Ebm Bbm B Gb/Bb Abm Bb7', b: 'Bb5.6 Ab5.2 Gb5.4 Db5.4 | Ab5.6 Gb5.2 F5.8 | Gb5.6 F5.2 Eb5.4 Bb5.4 | Db6.12 Bb5.4 | B5.6 Bb5.2 Gb5.4 Eb5.4 | Bb5.6 Ab5.2 Gb5.8 | B5.4 Ab5.4 Eb5.8 | D5.8 F5.8<', ra: 'R...r...R...r...', rb: 'R..r..r.R..r..rr',
  // up in the piano, and down in the cello, out from the middle, and the cello's a moment late
  own: (P, n, v) => P.ch.flatMap(c => { const U = up(c, 63, 5), D = down(c, 57, 5); return [0, 1, 2, 3, 4, 3, 2, 1].flatMap((k, i) => [note(c.t + i * 2, 'piano', U[k], 2.4, 0.34 * v), ...(i < 7 ? [note(c.t + i * 2 + 1, 'vcpizz', D[k], 1.6, 0.4 * v)] : [])]); }),
  s: { name: 'Excuse Me', info: 'E-flat minor, then F minor, First Light in G-flat · 4/4 · 152 bpm · turned over: the tune is in the basses and the thunder is in the violins', bpm: 152, tr: 0, up: 2, to0: 3, to: 5, key: 3, alone: 'vc', n: ['TURN OVER', 'EXCUSE ME', 'THE ONE UNDERNEATH', 'WHICH ONE ARE YOU'], ra: 'R..r..r.R..r.rr.', rb: 'R.rr..r.R.rr.rrr', C: 'Abm Ebm/Gb B Bb7', c: 'B5.6 Bb5.2 Ab5.8 | Bb5.6 Gb5.2 Eb5.8 | Eb5.6 F5.2 Gb5.8 | F5.8 D5.8<' },
});
strike('boss-otto', 3, 39, 16);
more('boss-otto-2', (i, n, bl) => ([1, 2, 5].includes(i) ? Array.from({ length: n }, (_, k) => [...drums(k % 2 ? '9..6..6.8..6.66.' : '9.....6.8...6...', 'odaiko', k, 1, { v: 0.5 }), hit('cym', 0, k, k % 2 ? 12 : 4, 'mp')]).flat() : []));
// Hester, at the start of area 6 (docs/plan/83-area-6-again.md, section 5). There's no music at all while she shows you the sum (js/foes/hester-hooks.js)
S.boss('boss-hester', {
  title: 'BOSS · HESTER', name: "Six O'Clock", info: 'C minor, then E-flat minor, First Light in E-flat · 4/4 · 84 bpm · the calmest of them: one piano, soft strings, and a clock you can hear between the notes. Nobody in it is in a hurry',
  bpm: 84, key: 0, up: 3, to: 3, alone: 'piano', alone2: 'svln', solo: 'piano*1.0 flute*.4', n: ['SIX STROKES', "SIX O'CLOCK", "SIX O'CLOCK, NEARER", 'I ONLY WANT TO SHOW YOU', 'WAS THAT IT?'], P: 'Cm Ab Fm G7', p: 'G5.6 F5.2 Eb5.8 | C6.8 Ab5.8 | Ab5.6 G5.2 F5.8 | D5.8 B4.8<',
  A: 'Cm Ab Eb Bb Fm Cm/Eb D7 G7', a: 'G5.6 F5.2 Eb5.4 G5.4 | C6.8 Ab5.8 | Bb5.6 Ab5.2 G5.4 Eb5.4 | F5.12 D5.4 | Ab5.6 G5.2 F5.4 C5.4 | G5.8 Eb5.8 | F#5.4 A5.4 C6.8 | B5.8 G5.8<',
  B: 'Eb Bb/D Cm Gm Ab Eb/G Fm G7', b: 'G5.6 F5.2 Eb5.4 Bb4.4 | F5.8 D5.4 Bb4.4 | Eb5.6 F5.2 G5.4 C6.4 | Bb5.12 G5.4 | C6.6 Bb5.2 Ab5.4 Eb5.4 | Bb5.6 F5.2 G5.8 | Ab5.4 C6.4 F5.8 | D5.8 B5.8<', ra: 'R.......r.......', rb: 'R.....r.R.....r.',
  own: (P, n, v) => drums('6...3...5...3...', 'wood', 0, n, { v: 0.4 * v }), mix: { wood: 0.26 },
  s: { name: 'What She Saw', info: 'C minor, then D minor, First Light in E-flat · 4/4 · 132 bpm · the same tune with everybody in it at once. Strings running up and up and never getting to the top', bpm: 132, tr: 0, up: 2, to0: 0, to: 2, key: 0, alone: 'svln', n: ['HER OTHER HAND', 'WHAT SHE SAW', 'ALL OF IT', 'SHE SAT DOWN'], ra: 'R..r..r.R..r..r.', rb: 'R.rr..r.R.rr.r.r', C: 'Fm Cm/Eb Ab G7', c: 'Ab5.6 G5.2 F5.8 | G5.6 Eb5.2 C5.8 | C6.6 Bb5.2 Ab5.8 | G5.8 B5.8<' },
});
strike('boss-hester', 6, 48, 8);
// going up, eight notes at a time, and starting again one step higher
more('boss-hester-2', (i, n, bl) => ([1, 2, 5].includes(i) ? Array.from({ length: n * 8 }, (_, k) => note(k * bl / 8 + 1, 'vlnspic', [72, 74, 75, 77, 79, 80, 82, 84][k % 8], 1, 0.1 + 0.022 * (k % 8))) : []));

})();
