'use strict';
// THE LAST TOURNAMENT'S OWN SONGS (2026-12-27). How they're put together: js/songs/arena-parts.js. The Ink Master and the Shrouded Man play what they play on the road.
//   ar-knight  "Not a Sound", "Two Halves of a Sword"        ar-nobody  "Empty Hands" (his last form, with nothing in them)        ar-lights  "Four Lights", "It Was Never Night"
(() => {
const { drums, hit, impact, seq } = Mu, H = House, { prog } = H, { two, note, up, down } = ArSong;

// He's been dead a long time and he doesn't make a sound, so the orchestra does it for him: a slow march of low brass, and ash coming down through it on a harp. At half the sword breaks and it's the same march at twice the speed, with two drums that answer each other
two('ar-knight', {
  title: 'ARENA · THE ASH KNIGHT', name: 'Not a Sound', info: 'D minor, then F minor, First Light in F · 4/4 · 78 bpm · a slow march for low brass, and ash coming down through it on a harp',
  bpm: 78, root: 'D2', min: 2, key: 2, P: 'Dm Gm Bb A', p: 'A4.8 F4.8 | G4.6 A4.2 Bb4.8 | D5.8 C5.4 Bb4.4 | A4.12 C#5.4<',
  A: 'Dm Gm Bb A Dm Gm/Bb Eb A', a: 'D5.6 E5.2 F5.4 D5.4 | G5.8 F5.4 D5.4 | D5.6 F5.2 Bb5.4 A5.4 | A5.12 C#5.4 | D6.6 C6.2 Bb5.4 A5.4 | G5.6 A5.2 Bb5.4 G5.4 | Bb5.6 G5.2 Eb5.4 G5.4 | A5.8 C#6.8<',
  a2: 'A5.8 F5.8 | Bb5.8 G5.4 Bb5.4 | F5.8 D5.4 F5.4 | E5.12 A5.4 | F5.8 D5.4 F5.4 | Bb5.4 A5.4 G5.4 D5.4 | G5.4 Bb5.4 G5.8 | E5.8 A5.8<',
  B: 'F C/E Dm F/C Bb F/A Gm A', b: 'A5.6 G5.2 F5.4 C5.4 | E5.6 F5.2 G5.4 C5.4 | D5.6 E5.2 F5.4 A5.4 | C6.12 A5.4 | Bb5.6 A5.2 F5.4 D6.4 | C6.8 A5.4 F5.4 | G5.6 A5.2 Bb5.4 D6.4 | C#6.16<',
  C: 'Bb F/A Gm A', c: 'D6.8 C6.4 Bb5.4 | A5.12 F5.4 | Bb5.8 G5.8 | A5.8 C#5.8<', h: 'Dm Bb,A', hp: 'D5.4 F5.4 A5.8 | Bb5.4 A5.4 G5.4 E5.4', ra: 'R.......R...r...', rb: 'R...r...R...r.r.',
  // slow: a drum as deep as they come, and ash. Fast: two drums, a sword each. One asks, the other one answers half a bar later
  own: (P, n, v, tr, half) => half ? [...drums('9..7.9..........', 'taiko', 0, n, { v: 0.75 * v }), ...drums('........9..7.99.', 'odaiko', 0, n, { v: 0.85 * v }), ...drums('5.4.5.445.4.5.44', 'snare', 0, n, { v: 0.36 * v })]
    : [...drums('9...............', 'odaiko', 0, n, { v: 1.05 * v }), ...drums('9.......4.......', 'bdrum', 0, n, { v: 0.9 * v }), ...drums('....5.44....5...', 'snare', 0, n, { v: 0.3 * v }), ...P.ch.flatMap((c, j) => down(c, (j % 2 ? 84 : 88) + Math.min(0, tr), 4).map((m, i) => note(c.t + 2 + 3 * i + (j % 2), 'harp', m, 6, 0.34 * v, { release: 1.6 })))],
  mix: { harp: 1.9 },
  s: { name: 'Two Halves of a Sword', info: 'D minor, then E minor, First Light in F with the choir · 4/4 · 156 bpm · the same march at twice the speed, and two drums that answer each other', bpm: 156, ra: 'R...r.r.R...r.r.', rb: 'R..rr.r.R..rr.r.' },
}, [
  ['open', 'ASH', { who: 'vc' }], ['vamp', 'HE LIFTS THE SWORD', {}], ['a', 'NOT A SOUND', { lv: 0, who: 'tbn-2*1.3 bassoon-1*.8 vc-1*1.2' }], ['a', 'NOT A SOUND, WITH EVERYBODY', { lv: 1, who: 'horn-1*1.4 tbn-2*1.1 vla-1 vln-1*.8' }], ['b', 'WHAT HE WAS FIGHTING FOR', {}],
  ['calm', 'BEFORE THE FIRE', { who: 'svln' }], ['climb', 'THE CLIMB', { how: 'four', into: 3 }], ['both', 'NOT A SOUND, HIGHER', { tr: 3, lv: 2 }], ['b', 'WHAT HE WAS FIGHTING FOR, HIGHER', { tr: 3, lv: 3 }]],
[ ['blow', 'THE SWORD BREAKS', {}], ['a', 'ONE IN EACH HAND', { lv: 2, who: 'vln vln-1*.8 horn-1*1.2 tbn-2' }], ['both', 'LEFT AND RIGHT', { lv: 2 }], ['thrice', 'FURTHER INTO THE ASH', {}], ['b', 'WHAT HE WAS FIGHTING FOR', { lv: 2 }], ['quiet', 'HE PUTS IT DOWN', { who: 'vc' }],
  ['climb', 'THE CLIMB', { how: 'half', into: 'light', choir: 1 }], ['light', 'FIRST LIGHT', {}], ['both', 'LEFT AND RIGHT, HIGHER', { tr: 2, lv: 3, choir: 1 }]]);

// A machine that walks on four lights. They're First Light's first four notes, G, F, E-flat and B-flat, one to a bar, so far apart and with such dark chords under them that nobody would know it. When the legs go out and it's morning, you hear all of it, both halves, for the only time in the game with everybody playing
two('ar-lights', {
  title: 'ARENA · THE FOUR LIGHTS', name: 'Four Lights', info: 'C minor, then E-flat minor, First Light in E-flat · 4/4 · 132 bpm · an engine, and four long notes over it: the first four of First Light, one to a bar',
  bpm: 132, root: 'C2', min: 0, key: 0, P: 'Cm Fm Ab Gm', p: 'G5.16 | F5.16 | Eb5.16 | Bb4.16<',
  A: 'Cm Fm Ab Gm Cm/Eb Db Fm G', a: 'G5.16 | F5.16 | Eb5.16 | Bb4.12 D5.4 | G5.8 C6.8 | F5.8 Ab5.8 | C6.8 Bb5.4 Ab5.4 | G5.8 B5.8<',
  a2: 'C5.4 Eb5.4 G5.6 F5.2 | Ab5.6 G5.2 F5.4 C5.4 | Eb5.4 F5.2 G5.2 C6.8 | D6.6 C6.2 Bb5.4 G5.4 | C6.6 Bb5.2 G5.4 Eb5.4 | Db5.4 F5.4 Ab5.8 | Ab5.4 G5.2 F5.2 C6.8 | B5.8 D6.8<',
  B: 'Ab Eb/G Fm Cm Db Ab/C Bbm G', b: 'C6.8 Bb5.4 Ab5.4 | Bb5.8 G5.4 Eb5.4 | Ab5.6 G5.2 F5.4 C5.4 | Eb5.8 G5.8 | F5.6 Ab5.2 Db6.4 C6.4 | C6.6 Bb5.2 Ab5.4 Eb5.4 | F5.4 Db5.4 Bb5.4 Ab5.4 | G5.8 B5.8<',
  C: 'Fm Cm/Eb Db G', c: 'Ab5.8 G5.4 F5.4 | G5.12 Eb5.4 | F5.8 Ab5.8 | G5.8 B4.8<', h: 'Cm Ab,G', hp: 'G5.4 F5.4 Eb5.8 | C6.4 Bb5.4 B5.8', ra: 'R.r.r.r.R.r.r.r.', rb: 'R.r.R.r.R.r.R.r.',
  // a leg comes down at the start of every bar, and at the end of it a hip turns: four grinding steps up to where the next one lands. In the second half the four are one, and it's the pull before a cut
  own: (P, n, v, tr, half) => [...drums(half ? '9.....7.9...4.77' : '9...............', 'odaiko', 0, n, { v: 1.0 * v }), ...drums(half ? '9.......9.......' : '9.............44', 'bdrum', 0, n, { v: 0.85 * v }), ...(half ? [] : drums('....3.......3...', 'taiko', 0, n, { v: 0.6 * v })),
    ...P.ch.flatMap((c, j) => { const N = P.ch[(j + 1) % P.ch.length], b = up(N, 40, 1)[0]; return [4, 3, 2, 1].map((d, i) => note(c.t + c.len - (half ? 4 : 8) + i * (half ? 1 : 2), 'vcspic', b - d, half ? 1 : 1.6, (0.5 + 0.09 * i) * v)); }),
    ...(half ? [] : P.ch.map(c => note(c.t, 'gmtrem', up(c, 77 + tr, 1)[0], c.len - 1, 0.24 * v, { attack: 0.02, release: 0.3, under: 1 })))], mix: { gmtrem: 0.5, vcspic: 0.6 },
  s: { name: 'It Was Never Night', info: 'E-flat, C minor, then D minor · 4/4 · 150 bpm · First Light from the first note to the last, with the choir. Then the engine again, in daylight', bpm: 150, ra: 'R..rr.r.R..rr.r.', rb: 'R.rrR.r.R.rrR.r.' },
}, [
  ['open', 'FOUR NOTES', { who: 'horn' }], ['vamp', 'IT TAKES A STEP', { bars: 4 }], ['a', 'FOUR LIGHTS', { lv: 1, who: 'tbn-2*1.3 horn-1*1.3 vc-1' }], ['both', 'WHAT IS UP THERE', { lv: 1 }], ['b', 'THERE IS NO END TO IT', { lv: 2 }], ['quiet', 'ONE OF THEM GOES OUT', { who: 'vc' }],
  ['thrice', 'IT FEELS FOR THE GROUND', { trs: [0, 3, 6] }], ['climb', 'THE CLIMB', { how: 'eight', into: 3 }], ['both', 'FOUR LIGHTS, HIGHER', { tr: 3, lv: 2 }], ['b', 'THERE IS NO END TO IT, HIGHER', { tr: 3, lv: 3 }]],
[ ['calm', 'IT WAS NEVER NIGHT', { who: 'svln' }], ['climb', 'THE CLIMB', { how: 'half', into: 'light', choir: 1 }], ['whole', 'FIRST LIGHT', {}], ['blow', 'FOUR OF THEM MAKE A SWORD', { choir: 0 }], ['a', 'IN DAYLIGHT', { line: 'a2', lv: 2 }], ['both', 'FOUR LIGHTS, IN DAYLIGHT', { lv: 2 }], ['b', 'THERE IS AN END TO IT', { lv: 2 }], ['quiet', 'THE SUN THROUGH ITS RIBS', { who: 'svln' }],
  ['climb', 'THE CLIMB', { how: 'eight', into: 2 }], ['both', 'IN DAYLIGHT, HIGHER', { tr: 2, lv: 3, choir: 1 }]]);

// ---------------------------------------------------------------- ???, with nothing in his hands. One piano and nobody else. First Light again (he shouldn't know it), and again he leaves out the last note: everything stops where it should be.
// The left hand has what his hands do in the third form of his own fight, big octaves, and every eight bars it gets further apart
{
  const T = 'G5.3 F5.3 Eb5.2 Bb4.8 | F5.3 Eb5.3 D5.2 Bb4.8 | Eb5.3 D5.3 C5.2 G5.6 F5.2 | r.16', T2 = 'Ab5.3 G5.3 F5.2 C5.8 | D5.3 Eb5.3 F5.2 Bb5.8 | G5.6 F5.2 Eb5.4 C5.4 | D5.10 r.6', F1 = 'C6.6 G5.2 Eb5.8 | Ab5.6 F5.2 C6.8 | Bb5.6 G5.2 Eb6.6 D6.2 | B5.8 G5.4 D5.4 | C6.4 D6.4 Eb6.8 | C6.6 Ab5.2 F5.8 | Eb5.4 G5.4 C6.6 Eb6.2 | D6.8 B5.8<';
  const G1 = 'Cm Gm Ab G', G2 = 'Fm Bb Cm/Eb G', FM = 'Cm Fm Eb/G G Cm Ab Cm/G G', p = (t, m, len, v, o = {}) => note(t, 'piano', m, len, v, { release: 0.9, ...o }), say = (line, bar, v, o = {}) => seq('f ' + line, 'piano', bar, { release: 1.1, ...o }).map(e => ({ ...e, v: e.v * v }));
  // the left hand: 0 a note a bar, 1 octaves that walk, 2 octaves on every beat with the chord thrown in between, 3 the same, running
  const left = (P, q, v = 1) => P.ch.flatMap((c, j) => { const lo = up(c, 24, 12).filter(m => m % 12 === ((c.bass ?? c.root ?? up(c, 24, 1)[0]) % 12))[0] ?? up(c, 24, 1)[0], C = up(c, lo + 19, 3), n = c.len, L = [];
    if (q === 0) return [p(c.t, lo + 12, n, 0.5 * v), p(c.t + 6, C[0], 4, 0.26 * v), p(c.t + 8, C[1], 6, 0.24 * v)];
    if (q === 1) return [p(c.t, lo, 6, 0.8 * v), p(c.t, lo + 12, 6, 0.75 * v), ...[3, 6, 8, 11, 14].filter(i => i < n).flatMap((i, k) => [p(c.t + i, C[k % 3], 2, (0.36 + 0.05 * (k % 2)) * v), ...(i === 8 ? [p(c.t + i, lo + 12, 4, 0.6 * v)] : [])])];
    for (let i = 0; i < n; i += q === 2 ? 4 : 2) { const b = i % 8 === 0; if (b || q === 3 && i % 4 === 0) L.push(p(c.t + i, lo + (i % 16 === 8 ? 0 : 0), 3, 0.92 * v), p(c.t + i, lo + 12, 3, 0.86 * v)); else L.push(...C.map(m => p(c.t + i, m, 1.6, (q === 3 ? 0.4 : 0.5) * v))); } if (j % 4 === 3) [5, 4, 3, 2].forEach((d, i) => L.push(p(c.t + n - 4 + i, lo + 12 + 7 - d, 1.4, (0.5 + 0.08 * i) * v))); return L; });
  const oct = (line, bar, v) => [...say(line, bar, v), ...say(line, bar, v * 0.75, { oct: 1 }).filter(e => e.m <= 94)], gap = (E, bar, from = 0, len = 14) => H.hush(E, bar * 16 + from, bar * 16 + from + len);
  SONGS['ar-nobody'] = Epic.song({ title: 'ARENA · ???, WITH EMPTY HANDS', name: 'Empty Hands', info: 'C minor, and once E-flat · 4/4 · 138 bpm · one piano and nobody else. He leaves the last note out', bpm: 138, gain: 0.9, cut: false, mix: { piano: 1.7 }, sections: [
    { name: 'HE TAKES HIS HANDS OUT', bars: 4, build: () => gap(say(T, 0, 0.8), 3) },
    { name: 'ONE PUNCH AT A TIME', bars: 8, build: () => { const P = prog(G1 + ' ' + G2); return gap([...say(T + ' | ' + T2, 0, 1), ...left(P, 1, 0.8)], 3); } },
    { name: 'BOTH OF THEM', bars: 8, build: () => { const P = prog(FM); return [...oct(F1, 0, 1), ...left(P, 1, 1)]; } },
    { name: 'THE HILLS GO', bars: 8, build: () => { const P = prog(G1 + ' ' + G2); return gap([...oct(T + ' | ' + T2, 0, 1.15), ...left(P, 2, 0.95)], 3); } },
    { name: 'NOTHING LEFT TO BREAK', bars: 8, bpm: 92, build: () => { const X = Epic.LIGHT[16], P = prog(X.TP); return [...say(X.T, 0, 0.75), ...left(P, 0, 0.9)]; } },
    { name: 'BOTH OF THEM, FASTER', bars: 8, build: () => { const P = prog(FM); return [...oct(F1, 0, 1.2), ...left(P, 3, 1)]; } },
    { name: 'THE LAST NOTE', bars: 8, build: () => { const P = prog('Eb Bb/D Cm Bb Ab Bb Cm/Eb G'); return gap(gap([...oct(T + ' | ' + T2, 0, 1.25), ...left(P, 3, 1)], 3), 7, 8, 8); } },
  ], loop: 1 });
}
})();
