'use strict';
// AREA 6'S SONGS (docs/plan/78-area-6.md section 10, 81 and 83; 2026-12-28). The titles are stand-ins; the user names things. How they are put together: js/songs/a4parts.js. What plays when, and the lines that stop: js/area6-music.js.
//   the road   road-fleet "Every Boat There Is" · road-beach6 "What the Tide Left" · road-dunes "One Violin and the Wind"
//   act 1      fight-fleet "Regatta" · elite-siren "Come Here" · elite-drownedarmor "All Hands" · elite-banner "Colors" · elite-horizon "Level"
//   act 2      fight-beach6 "Mind the Glass" · elite-duneshand "One Arm" · elite-ninefaces "Whose Is It" · elite-swift "First" · elite-colossus "Nobody's Seen It"
//   act 3      fight-dunes "A Line Each" · elite-shades "A Turn Behind" · elite-ringer "Changes" · elite-olddusk "Still Up There" · elite-thunderhead "Count"
//   bosses     boss-hester (js/songs/hours.js) · boss-gate "Three and One", "It Isn't Today" · boss-last "Three Days", "They Said Yes", "Nobody Will Swing"
//   the others boss-gunnar "Five O'Clock", "The Same Wave" · boss-smuggler "No Questions", "No Moon" · boss-champion, one tune at four ages and then all of them backward · last-spar "The Spinny One"
//   the story  all-of-us "All of Us" (the last camp) · she-goes "A Really Good Apple" · the-jump "Hold On to Somebody"
// A note can carry o.a6by (a fighter's: it's only played while they're standing), o.a6six (one of the six swords': until it's caught) or o.a6face (one of nine players, and one at a time).
(() => {
const E = Epic, H = House, { drums, hit, DYN } = Mu, { prog } = H, S = A4Song, L16 = E.LIGHT[16], L12 = E.LIGHT[12];
const note = (t, inst, m, len, v, o = {}) => ({ t, inst, m, len, v, swell: 0, o });
const more = (id, f) => SONGS[id].sections.forEach((x, i) => { const b = x.build, bl = SONGS[id].barLen; x.build = () => b().concat(f(i, x.bars, bl) || []); });
const keep = (id, f) => SONGS[id].sections.forEach((x, i) => { const b = x.build; x.build = () => b().filter(e => f(e, i)); });
const each = (id, f) => SONGS[id].sections.forEach((x, i) => { const b = x.build; x.build = () => b().map(e => f(e, i)); });
const up = (c, lo, n) => { const L = []; for (let m = lo; L.length < n; m++) if (c.pcs.includes(m % 12)) L.push(m); return L; }, down = (c, hi, n) => { const L = []; for (let m = hi; L.length < n; m--) if (c.pcs.includes(m % 12)) L.push(m); return L; };
const tag = (list, o) => list.map(e => ({ ...e, o: { ...e.o, ...o } }));
const quiet = (id, o) => { SONGS[id] = S.hands(E.song({ title: o.title, name: o.name, info: o.info, bpm: o.bpm, barLen: o.bl, gain: o.gain || 0.95, cut: false, mix: o.mix || {}, sections: o.sections, loop: o.loop || 0, ...(o.amb ? { amb: o.amb } : {}) })); };

// ================================================================ the road
// act 1: the three maps of area 5, one boat after another, and then all at once. They were always over the same chords
{ const bl = 12, A = 'Eb Cm Ab Bb Eb/G Ab Fm Bb',
    sea = 'G5.6 r.6 | Eb5.4 F5.2 G5.6 | C6.6 Bb5.2 Ab5.4 | F5.8 r.4 | Bb5.6 G5.2 Eb5.4 | C5.4 Eb5.2 Ab5.6 | G5.4 F5.2 C5.6 | D5.8 r.4',
    raft = 'Bb4.4 Eb5.2 G5.4 Eb5.2 | G5.4 Eb5.2 C5.6 | C5.4 Eb5.2 Ab5.4 Eb5.2 | F5.6 D5.6 | Bb4.4 Eb5.2 G5.4 Bb5.2 | C6.4 Ab5.2 Eb5.6 | F5.4 Ab5.2 C6.4 Ab5.2 | Bb5.10 r.2',
    tower = 'G5.12 | G5.6 C6.6 | Eb6.12 | D6.6 Bb5.6 | Bb5.12 | C6.6 Eb6.6 | C6.6 Ab5.6 | D6.10 r.2';
  const oars = (ch, q = {}) => { const P = prog(ch, { barLen: bl }); return [...H.roll(P, 'piano', 0, { lo: 36, dyn: q.dyn || 'mp', hold: 6, release: 1.2 }), ...H.pad(P, 'vla', 0, { mid: 57, dyn: 'pp', attack: 1, release: 1.4 }), ...(q.low ? H.low(P, 'cb', 0, { lo: 28, dyn: 'p', attack: 0.6, release: 1 }) : []), ...drums('5.....3.....', 'wood', 0, P.bars, { barLen: bl, v: 0.22 })]; };
  const box = v => { const P = prog(A, { barLen: bl }); return [...H.block(P, 'clar', 0, '....55....55', { mid: 62, dyn: 'mp', v: 0.44 * v, gate: 0.7 }), ...H.block(P, 'vcpizz', 0, '8.....7.....', { n: 1, low: 1, lo: 38, dyn: 'mf', v: 0.9 * v })]; };
  const harp = v => prog(A, { barLen: bl }).ch.flatMap((c, j) => up(c, 48 + j * 2, 6).map((m, i) => note(c.t + i * 2, 'harp', m, 6, DYN.mp * v * (0.8 + 0.05 * i), { release: 1.2 })));
  quiet('road-fleet', { title: 'THE FLEET', name: 'Every Boat There Is', info: 'E-flat major · 6/8 · 72 bpm · the open sea\'s cello, the Raft\'s squeezebox and the lighthouse\'s harp, from one boat and then the next, and then all of them together, and they fit', bpm: 72, bl, gain: 1.1, mix: { wood: 0.2 }, sections: [
    { name: 'OARS', bars: 2, build: () => oars('Eb Ab/Eb', { dyn: 'p' }) },
    { name: 'THE FIRST BOAT', bars: 8, build: () => [...oars(A), ...E.play(sea, 'vc-1*1.3', { bl, dyn: 'mf' })] },
    { name: 'THE ONE NEXT TO IT', bars: 8, build: () => [...oars(A), ...box(1), ...E.play(raft, 'svln*1.0', { bl, dyn: 'mf' })] },
    { name: 'THE ONE WITH THE LAMP', bars: 8, build: () => [...oars(A, { low: 1 }), ...harp(1), ...E.play(tower, 'oboe*1.0', { bl, dyn: 'mf' })] },
    { name: 'ALL OF THEM', bars: 8, build: () => [...oars(A, { low: 1 }), ...box(0.8), ...harp(0.8), ...E.play(sea, 'vc-1*1.3', { bl, dyn: 'mf' }), ...E.play(raft, 'svln*.95', { bl, dyn: 'mf' }), ...E.play(tower, 'flute*.7', { bl, dyn: 'mf' })] },
    { name: 'AND ONE MORE', bars: 8, build: () => [...oars(L12.TP, { low: 1 }), ...E.play(L12.T, 'vln*.8 vc-1*.8', { bl, dyn: 'mf' })] }], loop: 1 }); }
// act 2: a waltz for two clarinets, one of them a hair flat
{ const bl = 12, A = 'F Dm Gm C7 F/A Dm Gm/Bb C7', a = 'A5.6 G5.2 F5.4 | D5.8 r.4 | Bb5.6 A5.2 G5.4 | E5.8 r.4 | C5.4 F5.4 A5.4 | D6.8 A5.4 | Bb5.4 G5.4 D5.4 | E5.8 r.4',
    B = 'Bb F/A Gm Dm Bb F/A Gm7 C7', b = 'D6.8 Bb5.4 | C6.8 A5.4 | Bb5.4 A5.4 G5.4 | F5.8 r.4 | D5.4 F5.4 Bb5.4 | A5.8 F5.4 | G5.4 Bb5.4 D6.4 | C6.8 r.4';
  const turn = (ch, tr = 0, v = 1) => { const P = prog(ch, { barLen: bl, tr }); return [...H.low(P, 'vcpizz', 0, { lo: 38, dyn: 'mf', v: 0.9 * v }), ...H.block(P, 'piano', 0, '....5...4...', { mid: 60, dyn: 'mp', gate: 0.8, release: 0.6, v }), ...H.pad(P, 'vla', 0, { mid: 57, dyn: 'pp', attack: 1, release: 1.4, v: 0.8 })]; };
  const two = (line, tr = 0) => E.play(line, 'clar*1.05', { bl, dyn: 'mf', tr }).flatMap(e => [e, { ...e, t: e.t + 0.25, m: e.m - 0.16, v: e.v * 0.6, o: { ...e.o, under: 1 } }]);
  quiet('road-beach6', { title: 'THE LAST BEACH', name: 'What the Tide Left', info: 'F major · 3/4 · 92 bpm · a waltz on two old clarinets that have been in the water, with a lot of air in it. Now and then something small and glass', bpm: 92, bl, gain: 1.1, sections: [
    { name: 'NOBODY ABOUT', bars: 4, build: () => turn('F Dm F Dm', 0, 0.8) },
    { name: 'A CLARINET, OR TWO', bars: 8, build: () => [...turn(A), ...two(a)] },
    { name: 'SOMETHING IN THE SAND', bars: 8, build: () => { const P = prog(B, { barLen: bl }); return [...turn(B), ...E.play(b, 'svln*.95', { bl, dyn: 'mf' }), ...P.ch.flatMap((c, j) => (j % 2 ? [note(c.t + 4, 'glock', up(c, 84, 2)[0], 4, 0.22, { release: 1.6 }), note(c.t + 8, 'glock', up(c, 84, 2)[1], 4, 0.18, { release: 1.6 })] : []))]; } },
    { name: 'A CLARINET, OR TWO, AGAIN', bars: 8, build: () => [...turn(A), ...two(a), ...E.play('F4.12 | A4.12 | G4.12 | E4.12 | F4.12 | A4.12 | G4.12 | G4.12', 'vc', { bl, dyn: 'mp' })] },
    { name: 'FIRST LIGHT, A LONG WAY OUT', bars: 8, build: () => [...turn(L12.TP, 2, 0.8), ...E.play(L12.T, 'svln*.8', { bl, tr: 2, dyn: 'mp' })] }], loop: 1 }); }
// act 3: there's nobody up here
{ const bl = 16, A = 'Bm G D A Em Bm/D G A', a = 'F#6.12 E6.4 | D6.12 B5.4 | A5.8 D6.8 | C#6.12 r.4 | B5.8 E6.8 | F#6.12 D6.4 | B5.8 D6.8 | E6.12 r.4', V = 'B3+F#4 B3+G4 A3+F#4 A3+E4 B3+G4 B3+F#4 B3+D4 A3+E4'.split(' '), N = { C: 0, 'C#': 1, D: 2, E: 4, F: 5, 'F#': 6, G: 7, A: 9, B: 11 }, at = s => { const m = /^([A-G]#?)(\d)$/.exec(s); return N[m[1]] + 12 * (+m[2] + 1); };
  const air = (ch, v = 1) => prog(ch).ch.flatMap((c, j) => V[j % 8].split('+').map((s, k) => note(c.t, k ? 'vln' : 'vla', at(s) + (k ? 12 : 0), 15.6, (k ? 0.13 : 0.2) * v, { attack: 1.4, release: 1.8, vib: 4, under: 1 })));
  // the wind: a cymbal that never gets to anything
  const wind = n => Array.from({ length: Math.ceil(n / 2) }, (_, i) => hit('cym', 0, i * 2, i % 2 ? 6 : 0, i % 3 ? 'pp' : 'p'));
  quiet('road-dunes', { title: 'THE DUNES', name: 'One Violin and the Wind', info: 'B minor and D major · 4/4 · 60 bpm · one violin, very high up, a few notes held under it, and the wind', bpm: 60, bl, gain: 1.2, sections: [
    { name: 'WIND', bars: 2, build: () => [...wind(2), ...air('Bm G')] },
    { name: 'ONE VIOLIN', bars: 8, build: () => [...wind(8), ...air(A), ...E.play(a, 'svln*.9', { dyn: 'mf' })] },
    { name: 'NOTHING', bars: 2, build: () => [...wind(2), ...air('Bm G', 0.7)] },
    { name: 'FIRST LIGHT, FROM UP HERE', bars: 8, build: () => { const P = prog(L16.TP, { tr: -1 }); return [...wind(8), ...H.pad(P, 'vla', 0, { mid: 57, dyn: 'pp', attack: 1.4, release: 1.8 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'pp', attack: 1, release: 1.4 }), ...E.play(L16.T, 'svln+1*.75', { tr: -1, dyn: 'mf' })]; } }] }); }

// ================================================================ act 1, the Fleet
S.short('fight-fleet', {
  title: 'FIGHT · THE FLEET', name: 'Regatta', info: 'B minor, then D minor · 6/8 · 144 bpm · everybody out on the water at once and all of them racing: running strings, horns calling from one side and trumpets answering from the other',
  bpm: 144, bl: 12, up: 3, to: 2, n: ['A GUN GOES OFF', 'REGATTA', 'REGATTA, NECK AND NECK', 'ROUND THE BUOY', 'BECALMED'], intro: 'Bm F#7/A#', first: ['F#5.6 B5.6 | A#5.6 C#6.6<', 'horn-1*1.2'],
  A: 'Bm G D A Em Bm/D C#7 F#7', a: 'B4.4 D5.2 F#5.6 | G5.4 F#5.2 D5.6 | F#5.4 A5.2 D6.6 | C#6.6 A5.4 E5.2 | G5.4 B5.2 E6.6 | D6.4 C#6.2 B5.6 | G#5.4 B5.2 F5.6 | F#5.6 A#5.6<',
  B: 'D A/C# Bm F#m G D/F# Em F#7', b: 'F#5.4 E5.2 D5.2 A5.4 | E5.4 C#5.2 A5.6 | D6.4 C#6.2 B5.6 | A5.8 C#6.4 | B5.4 D6.2 G5.6 | A5.4 F#5.2 D6.6 | E6.4 B5.2 G5.6 | C#6.6 A#5.6<',
  C: 'Em Bm/D G F#7', c: 'G5.6 F#5.2 E5.4 | F#5.6 D5.6 | B5.4 A5.2 G5.6 | F#5.6 A#5.6<', alone: 'horn', ra: 'R..r..R..r.r', rb: 'R..r.rR..r.r', solo: 'horn-1*1.3 clar*.7', all: 'vln vln+1*.5 horn-1*1.1 vla-1*1.1', wave: 64,
  // running strings, and one side calling to the other
  own: (P, n, v) => [...H.run(P, 'vlaspic', 0, { mid: 62, dyn: 'mf', v: 0.62 * v, pat: [0, 1, 2, 1, 2, 3] }), ...P.ch.flatMap((c, j) => { const L = up(c, j % 2 ? 66 : 57, 2), q = j % 2 ? 'tptstac' : 'hornstac'; return [note(c.t + 6, q, L[0], 1.6, 0.4 * v), note(c.t + 9, q, L[0], 1.6, 0.36 * v), note(c.t + 10, q, L[1], 1.8, 0.44 * v)]; })],
});
// one singer and a cello. The band only gets a word in when she breathes
{ const a = 'C#5.12 F#5.4 | A5.6 G#5.2 F#5.8 | E5.12 A5.4 | G#5.8 E5.4 r.4 | F#5.12 A5.4 | D6.6 C#6.2 B5.8 | C6.8 D#5.8 | C#6.8 F5.4 r.4', A = 'F#m D A E D Bm G#7 C#7', c2 = 'F#3.8 C#4.8 | D3.8 F#3.8 | A3.8 E4.8 | E3.8 G#3.8 | D3.8 A3.8 | B3.8 F#3.8 | G#3.8 F#3.8 | C#4.8 G#3.8';
  S.short('elite-siren', {
    title: 'ELITE · THE SIREN', name: 'Come Here', info: 'F-sharp minor, then G-sharp minor · 4/4 · 96 bpm · one singer and a cello. Everybody else waits, and comes in when she breathes',
    bpm: 96, up: 2, to: 8, n: ['ACROSS THE WATER', 'COME HERE', 'COME HERE, CLOSER', 'YOU CAME', 'SHE ISN\'T SINGING NOW'], intro: 'F#m C#7', first: ['r.8 F#3.8 | C#4.8 F3.8<', 'vc*1.3'],
    A, a, B: 'A E/G# F#m C#m D A/C# Bm C#7', b: 'C#6.6 B5.2 A5.4 E5.4 | B5.8 G#5.8 | A5.6 B5.2 C#6.4 F#5.4 | E5.12 G#5.4 | F#5.6 A5.2 D6.8 | C#6.6 B5.2 A5.8 | D6.6 C#6.2 B5.8 | G#5.8 F5.8<',
    C: 'Bm F#m/A D C#7', c: 'D6.6 C#6.2 B5.8 | A5.12 F#5.4 | F#5.6 A5.2 D6.8 | C#6.8 F5.8<', alone: 'vc', ra: 'R.......r...r...', rb: 'R...r...R..r..r.', solo: 'flute*.5', all: 'vln vla-1*1.1 horn-1 vc-1', k0: 'pulse', k1: 'half' });
  // the first time it's only the two of them, but for half a bar at the end of each line
  keep('elite-siren', (e, i) => i !== 1 || (e.t % 64 >= 58 && e.inst !== 'flute'));
  more('elite-siren', i => (i === 1 || i === 2 ? [...H.sing((i === 1 ? 'mf ' : 'f ') + a, prog(A), 0, { oct: -1, parts: 1, men: 0, vow: 'o' }), ...(i === 1 ? E.play(c2, 'vc*1.1', { dyn: 'mf' }) : [])] : [])); }
S.short('elite-drownedarmor', {
  title: 'ELITE · THE DROWNED ARMOR', name: 'All Hands', info: 'C minor, then D minor · 4/4 · 92 bpm · trombones, tuba and basses, all on one line, and a drum on every fourth beat with nothing in between',
  bpm: 92, up: 2, to: 2, gain: 0.74, n: ['SIXTY PAIRS OF BOOTS', 'ALL HANDS', 'ALL HANDS, ON DECK', 'WATER OUT OF THE SLEEVES', 'AT EASE'], intro: 'Cm G7/B', first: ['C5.8 Eb5.4 D5.4 | B4.8 G4.8<', 'tbn-2*1.2 vc-1'],
  A: 'Cm Cm/Eb Fm G7 Ab Cm/G D7 G7', a: 'C5.8 Eb5.4 D5.4 | G5.12 Eb5.4 | F5.8 Ab5.4 G5.4 | D5.8 B4.8 | C5.8 Eb5.4 Ab5.4 | G5.12 Eb5.4 | F#5.8 A5.4 D5.4 | G5.8 B4.8<',
  B: 'Eb Bb/D Cm Gm Ab Eb/G Fm G7', b: 'G5.6 F5.2 Eb5.4 Bb4.4 | F5.8 D5.8 | Eb5.6 D5.2 C5.4 G5.4 | D5.12 Bb4.4 | C5.4 Eb5.4 Ab5.8 | Bb5.8 G5.8 | Ab5.6 G5.2 F5.8 | D5.8 B5.8<',
  C: 'Fm Cm/Eb Ab G7', c: 'Ab5.8 F5.8 | G5.12 Eb5.4 | C5.8 Eb5.8 | D5.8 B4.8<', alone: 'bassoon', ra: 'R.......r.......', rb: 'R.......R...r...', solo: 'tbn-2*1.3 bassoon-1*1.2', all: 'horn-1*1.1 tbn-2*1.2 vc-1 vla-1', big: 'horn-1*1.2 tpt-1 tbn-2 vln vc-1', k0: 'pulse', k1: 'half',
  own: (P, n, v) => [...drums('............9...', 'odaiko', 0, n, { v: 0.95 * v }), ...drums('............8...', 'bdrum', 0, n, { v: 0.7 * v }), ...H.low(P, 'tuba', 0, { lo: 34, dyn: 'mf', v: 0.8 * v })],
});
// the first time through nobody keeps the beat but him
keep('elite-drownedarmor', (e, i) => i !== 1 || !/^(taiko|snare)$/.test(e.inst) && !(e.inst === 'odaiko' && e.t % 16 !== 12));
S.short('elite-banner', {
  title: 'ELITE · THE BANNER', name: 'Colors', info: 'D minor, then E minor · 4/4 · 116 bpm · strings that hold perfectly still, one snare drum, and a horn call; everyone who ever stood under it is standing under it',
  bpm: 116, up: 2, to: 4, n: ['ONE SNARE', 'COLORS', 'COLORS, AND EVERYONE UNDER THEM', 'STAND', 'HALF MAST'], intro: 'Dm A7/C#', first: ['r.4 A4.2 A4.2 D5.8 | E5.8 C#5.8<', 'horn*1.3'],
  A: 'Dm Bb F C Gm Dm/F E7 A7', a: 'D5.6 A5.2 A5.8 | Bb5.8 F5.8 | A5.6 G5.2 F5.4 C5.4 | G5.12 E5.4 | Bb5.6 A5.2 G5.4 D5.4 | A5.8 F5.8 | G#5.4 B5.4 E5.8 | C#6.8 A5.8<',
  B: 'F C/E Dm Am Bb F/A Gm A7', b: 'A5.6 G5.2 F5.4 C5.4 | G5.12 E5.4 | F5.6 A5.2 D6.8 | C6.12 A5.4 | D6.8 Bb5.4 F5.4 | C6.8 A5.8 | Bb5.6 D6.2 G5.8 | E5.8 C#6.8<',
  C: 'Gm Dm/F Bb A7', c: 'Bb5.8 G5.8 | A5.12 F5.4 | D6.6 C6.2 Bb5.8 | A5.8 C#5.8<', alone: 'horn', ra: 'R...............', rb: 'R...r...R..r..r.', solo: 'horn*1.3', all: 'horn-1*1.1 tpt-1*.9 vln vla-1 tbn-2', k0: 'pulse', k1: 'half',
  own: (P, n, v) => [...drums('7.....557...5.5.|7.....557.557777', 'snare', 0, n, { v: 0.42 * v }), ...H.pad(P, 'vln', 0, { mid: 74, dyn: 'mp', attack: 0.5, release: 0.6, v: 0.36 * v })],
});
// the line never moves: one G, all the way along the top. Every chord under it has to have a G in it
S.short('elite-horizon', {
  title: 'ELITE · THE HORIZON', name: 'Level', info: 'C minor, then E-flat minor · 4/4 · 132 bpm · one note, held from one side to the other the whole time her tune is playing. It\'s everything else that moves',
  bpm: 132, up: 3, to: 3, n: ['A STRAIGHT LINE', 'LEVEL', 'LEVEL, AND NEARER', 'IT TILTS', 'LEVEL AGAIN'], intro: 'Cm G7', first: ['C5.8 Eb5.8 | D5.8 B4.8<', 'vc*1.2'],
  A: 'Cm Eb C7 Eb/Bb Cm/Eb G7 Cm/G G7', a: 'C5.4 D5.4 Eb5.6 F5.2 | G5.12 Eb5.4 | E5.4 G5.4 Bb5.8 | G5.6 F5.2 Eb5.8 | Eb5.4 G5.4 C6.6 Bb5.2 | B5.8 G5.8 | C6.6 B5.2 C6.4 Eb5.4 | D5.8 B5.8<',
  B: 'Eb Bb/D Cm Gm Ab Eb/G Fm G7', b: 'G5.6 F5.2 Eb5.4 Bb5.4 | F5.6 Bb5.2 D6.8 | C6.6 Bb5.2 G5.8 | D6.12 Bb5.4 | C6.4 Eb6.4 Ab5.8 | Bb5.6 Ab5.2 G5.8 | F5.4 Ab5.4 C6.8 | B5.8 D6.8<',
  C: 'Fm Cm/Eb Ab G7', c: 'C6.8 Ab5.8 | G5.12 Eb5.4 | Eb5.6 F5.2 Ab5.8 | G5.8 B4.8<', alone: 'clar', ra: 'R..r..r.R...r...', rb: 'R..r..r.R..r.rr.', solo: 'vc-1*1.2 clar-1*.9', all: 'horn-1*1.1 vla-1*1.2 vc-1 tpt-1*.8 vln',
  own: (P, n, v, tr) => Array.from({ length: n }, (_, b) => note(b * 16, 'vln', 79 + tr, 16.4, 0.3 * v, { attack: b ? 0.3 : 0.9, release: 0.7, vib: 3, under: 1 })),
});

// ================================================================ act 2, the last beach
S.short('fight-beach6', {
  title: 'FIGHT · THE LAST BEACH', name: 'Mind the Glass', info: 'G minor, then A minor · 7/8 · 138 bpm · plucked strings and a small set of bells, and every bar is one step short, so it keeps nearly falling over',
  bpm: 138, bl: 14, up: 2, to: 9, n: ['SOMETHING UNDER YOUR FOOT', 'MIND THE GLASS', 'MIND THE GLASS, AND THE ROPE', 'THE TIDE\'S OUT', 'A SHELL'], intro: 'Gm D7/F#', first: ['D5.4 G5.4 Bb5.6 | A5.4 F#5.4 D5.6<', 'clar*1.2'],
  A: 'Gm Cm D7/F# Gm Eb Cm/Eb A7 D7', a: 'G5.4 D5.4 Bb5.4 A5.2 | G5.4 Eb5.4 C5.6 | A5.4 F#5.4 C6.6 | Bb5.8 G5.6 | Bb5.4 G5.4 Eb6.4 D6.2 | C6.4 G5.4 Eb5.6 | C#6.4 A5.4 E5.6 | D5.8 F#5.6<',
  B: 'Bb F/A Gm Dm Eb Bb/D Cm D7', b: 'D6.4 C6.2 Bb5.2 F5.6 | C6.4 Bb5.2 A5.8 | Bb5.4 A5.2 G5.2 D6.6 | F5.8 A5.6 | G5.4 Bb5.4 Eb6.6 | D6.4 Bb5.4 F5.6 | Eb6.4 C6.4 G5.6 | F#5.8 A5.6<',
  C: 'Cm Gm/Bb Eb D7', c: 'Eb5.6 D5.2 C5.6 | D5.8 Bb4.6 | G5.6 F5.2 Eb5.6 | D5.8 F#5.6<', alone: 'clar', ra: 'R...r...R.r...', rb: 'R..r..r.R.r.r.', solo: 'clar*1.2 vcpizz-1*1.1', all: 'vln vln+1*.4 clar*.7 vla-1 horn-1*.9',
  own: (P, n, v) => P.ch.flatMap((c, j) => { const L = up(c, 55, 5), G = up(c, 84, 3); return [...[0, 2, 1, 3, 2, 4, 3].map((k, i) => note(c.t + i * 2, 'vcpizz', L[k], 1.5, (i % 2 ? 0.36 : 0.5) * v)), ...(j % 2 ? [note(c.t + 8, 'glock', G[1], 3, 0.24 * v, { release: 1.2 }), note(c.t + 10, 'glock', G[2], 3, 0.2 * v, { release: 1.2 }), note(c.t + 12, 'glock', G[0], 3, 0.24 * v, { release: 1.2 })] : [])]; }), mix: { glock: 0.16, vcpizz: 0.56 },
});
S.short('elite-duneshand', {
  title: "ELITE · THE DUNE'S HAND", name: 'One Arm', info: 'E minor with a flat second, then F-sharp minor · 4/4 · 112 bpm · hand drums, and one low flute that never says where the rest of it is',
  bpm: 112, up: 2, to: 6, n: ['THE SAND MOVES', 'ONE ARM', 'ONE ARM, UP TO THE SHOULDER', 'IT TURNS OVER', 'FLAT SAND'], intro: 'Em F', first: ['B4.6 C5.2 B4.8 | A4.6 G4.2 F4.8', 'gmshaku*1.1'],
  A: 'Em F Em Dm C Am F#7 B7', a: 'E5.6 F5.2 E5.4 B4.4 | C5.6 A4.2 F5.8 | G5.6 F5.2 E5.4 B4.4 | D5.12 A4.4 | E5.6 G5.2 C6.8 | B5.6 A5.2 E5.8 | E5.4 C#5.4 A#4.8 | B4.8 D#5.8<',
  B: 'G D/F# Em Bm C G/B Am B7', b: 'B5.6 A5.2 G5.4 D5.4 | F#5.4 A5.4 D6.8 | B5.6 A5.2 G5.4 E5.4 | F#5.12 D5.4 | E5.4 G5.4 C6.8 | D6.6 C6.2 B5.8 | A5.6 C6.2 E5.8 | F#5.8 D#5.8<',
  C: 'Am Em/G C B7', c: 'A5.6 G5.2 E5.8 | G5.12 E5.4 | E5.6 F#5.2 G5.8 | F#5.8 D#5.8<', alone: 'flute', ra: 'R.....r.R.......', rb: 'R..r..r.R...r.r.', solo: 'gmshaku*1.3 flute*.4', all: 'vla*1.2 clar*.8 horn-1 vc-1 vln-1', k0: 'pulse', k1: 'light',
  own: (P, n, v) => [...drums('8..56.4.7.65..4.|8..56.4.7.6.5566', 'shime', 0, n, { v: 0.36 * v }), ...drums('9......6..8.....|9......6..8...5.', 'taiko', 0, n, { v: 0.42 * v })], mix: { gmshaku: 0.5, shime: 0.5 },
});
// one tune, nine players, one at a time: whichever face it's got on (js/area6-music.js says which). By itself it's a new one every bar
{ const A = 'Am Dm/A E7/G# Am F Dm B7 E7', a = 'A5.4 E5.4 C6.6 B5.2 | A5.6 G5.2 F5.8 | E5.4 G#5.4 B5.6 D6.2 | C6.8 A5.8 | C6.6 Bb5.2 A5.4 F5.4 | D5.4 F5.4 A5.8 | B5.6 A5.2 F#5.4 D#5.4 | E5.8 G#5.8<',
    WHO9 = ['gmkoto*1.5', 'tpt-1*1.5', 'gmmbox*1.2', 'flute*1.2', 'marimba*1.4', 'bassoon-1*1.8', 'oboe*1.5', 'gmharpsi*1.6', 'svln*1.4'];          // in the order of its masks: mantis, bull, child, crane, child, old man, butcher, bull, mantis
  S.short('elite-ninefaces', {
    title: 'ELITE · NINE FACES', name: 'Whose Is It', info: 'A minor, then C minor · 4/4 · 126 bpm · one tune, played nine ways: a koto, a trumpet, a music box, a flute, a marimba, a bassoon, an oboe, a harpsichord, a fiddle. It changes when the mask does',
    bpm: 126, up: 3, to: 0, n: ['WHO\'S THIS', 'WHOSE IS IT', 'WHOSE IS IT, AND WHOSE WAS IT', 'UNDER THIS ONE', 'NOBODY'], intro: 'Am E7/G#', first: ['E5.8 A5.8 | G#5.8 B5.8<', 'clar*1.1'],
    A, a, B: 'C G/B Am Em F C/E Dm E7', b: 'E5.6 D5.2 C5.4 G5.4 | D5.4 G5.4 B5.8 | C6.6 B5.2 A5.4 E5.4 | G5.12 B5.4 | A5.6 G5.2 F5.4 C6.4 | E6.6 D6.2 C6.8 | F5.4 A5.4 D6.8 | B5.8 G#5.8<',
    C: 'Dm Am/C F E7', c: 'F5.6 E5.2 D5.8 | E5.6 C5.2 A4.8 | A5.6 G5.2 F5.8 | E5.8 G#5.8<', alone: 'clar', ra: 'R...r...R..r..r.', rb: 'R..r..r.R..r.rr.', solo: 'clar*.4', all: 'vla-1*1.2 vc-1*1.0 horn-1*.8', mix: { gmkoto: 0.34 } });
  more('elite-ninefaces', i => (i === 1 || i === 2 || i === 6 ? WHO9.flatMap((w, k) => tag(E.play(a, w, { tr: i === 6 ? 3 : 0, dyn: 'f' }), { a6face: k })) : [])); }
S.short('elite-swift', {
  title: 'ELITE · THE SWIFT', name: 'First', info: 'E minor, then F-sharp minor · 4/4 · 176 bpm · strings, very fast, all the way through, and no rests at all. Even the slow part has somebody running in it',
  bpm: 176, up: 2, to: 6, n: ['GONE', 'FIRST', 'FIRST, BY A LONG WAY', 'LOOK UP', 'WAITING FOR YOU'], intro: 'Em B7/D#', first: ['E5.8 B5.8 | A5.8 F#5.8<', 'svln*1.3'],
  A: 'Em C Am B7 Em/G C F#7 B7', a: 'E5.4 B5.4 G5.6 F#5.2 | E5.4 G5.4 C6.8 | A5.4 C6.4 E6.6 C6.2 | B5.8 F#5.8 | G5.4 B5.4 E6.6 D6.2 | C6.6 B5.2 G5.8 | A#5.4 C#6.4 E5.8 | D#5.8 B5.8<',
  B: 'G D/F# Em Bm C G/B Am B7', b: 'B5.6 A5.2 G5.4 D6.4 | A5.4 D6.4 F#6.8 | E6.6 D6.2 B5.8 | D6.12 F#5.4 | G5.4 C6.4 E6.8 | D6.6 B5.2 G5.8 | C6.4 E6.4 A5.8 | B5.8 D#6.8<',
  C: 'Am Em/G C B7', c: 'C6.8 A5.8 | B5.12 G5.4 | G5.6 A5.2 C6.8 | B5.8 D#5.8<', alone: 'svln', ra: 'R...r...R...r...', rb: 'R.r.r.r.R.r.r.r.', solo: 'svln*1.3 flute*.6', all: 'vln vln+1*.5 flute*.6 vla-1 horn-1*.8',
});
// a semiquaver on every step there is, top to bottom, the calm bit too
more('elite-swift', (i, n, bl) => { const C = { 1: ['Em C Am B7 Em/G C F#7 B7', 0], 2: ['Em C Am B7 Em/G C F#7 B7', 0], 4: ['Am Em/G C B7', 0], 6: ['Em C Am B7 Em/G C F#7 B7', 2] }[i]; if (!C) return []; const P = prog(C[0], { tr: C[1] }), soft = i === 4 ? 0.5 : 1; return P.ch.flatMap((c, j) => { const L = up(c, j % 2 ? 60 : 64, 7), F = j % 2 ? [6, 5, 4, 3, 5, 4, 3, 2, 4, 3, 2, 1, 3, 2, 1, 0] : [0, 1, 2, 3, 1, 2, 3, 4, 2, 3, 4, 5, 3, 4, 5, 6]; return F.map((k, s) => note(c.t + s, 'vlnspic', L[k], 1.1, (s % 4 ? 0.3 : 0.44) * soft)); }); });
S.short('elite-colossus', {
  title: "ELITE · THE COLOSSUS NOBODY'S SEEN", name: "Nobody's Seen It", info: 'B-flat minor, then C minor · 4/4 · 84 bpm · a footstep, and a long time, and another footstep. The tune is far off behind it, on horns, and most of it is missing',
  bpm: 84, up: 2, to: 0, gain: 0.78, n: ['A FOOTPRINT', "NOBODY'S SEEN IT", "NOBODY'S SEEN IT, BUT IT'S HERE", 'LOOK HOW HIGH', 'IT\'S STOPPED'], intro: 'Bbm F7/A', first: ['r.8 F4.8 | r.8 Eb4.8<', 'horn*1.1'],
  A: 'Bbm Gb Db Ab Ebm Bbm/Db C7 F7', a: 'Bb4.12 F5.4 | Gb5.12 Db5.4 | F5.12 Ab5.4 | Eb5.12 C5.4 | Gb5.12 Bb5.4 | F5.12 Db5.4 | E5.8 G5.8 | F5.8 A4.8<',
  B: 'Db Ab/C Bbm Fm Gb Db/F Ebm F7', b: 'F5.6 Eb5.2 Db5.4 Ab4.4 | Eb5.12 C5.4 | Db5.6 F5.2 Bb5.8 | Ab5.12 C6.4 | Bb5.8 Gb5.8 | Ab5.8 F5.8 | Gb5.6 F5.2 Eb5.8 | C5.8 A5.8<',
  C: 'Ebm Bbm/Db Gb F7', c: 'Gb5.8 Eb5.8 | F5.12 Db5.4 | Bb4.8 Db5.8 | C5.8 A4.8<', alone: 'horn', ra: 'R...............', rb: 'R.......r...r...', solo: 'horn-1*1.3', all: 'horn-1*1.2 tbn-2*1.1 vc-1 vla-1*1.1', big: 'horn-1*1.2 tpt-1 vln vc-1 tbn-2*.8', k0: 'pulse', k1: 'pulse',
  // the steps: one a bar and a half away from the last
  own: (P, n, v) => [0, 24, 48, 72, 96, 120].filter(t => t < n * 16).flatMap(t => [hit('odaiko', 1, 0, t, 'ff'), hit('bdrum', 1, 0, t, 'ff'), hit('gong', 1, 0, t, 'mp')]).map(e => ({ ...e, v: e.v * 0.9 * v })),
});
keep('elite-colossus', (e, i) => i !== 1 || !/^(taiko|snare)$/.test(e.inst) && !(e.inst === 'odaiko' && e.t % 24));

// ================================================================ act 3, the dunes
// a line each. When somebody's down theirs stops, and comes back when they do
{ const A = 'Dm Bb F C Gm Dm/F E7 A7', a = 'D5.4 F5.4 A5.6 G5.2 | F5.6 D5.2 Bb5.8 | A5.4 C6.4 F5.8 | G5.6 E5.2 C5.8 | Bb5.4 D6.4 G5.8 | A5.6 F5.2 D5.8 | B5.4 G#5.4 E5.8 | E5.8 C#6.8<';
  const five = (tr, v) => { const P = prog(A, { tr }); return [
    ...tag(E.play(a, 'horn-1*1.25', { tr, dyn: 'f', v }), { a6by: 'hero' }),
    ...tag(P.ch.flatMap((c, j) => { const L = up(c, 70 + tr, 5); return (j % 2 ? [4, 3, 2, 1] : [0, 1, 2, 3]).map((k, i) => note(c.t + i * 2 + 8, 'flute', L[k], 2.2, 0.34 * v, { attack: 0.03, release: 0.3 })); }), { a6by: 'mage' }),
    ...tag(P.ch.flatMap((c, j) => { const L = up(c, 62 + tr, 4); return [0, 3, 6, 8, 11, 14].map((s, i) => note(c.t + s, 'svln', L[(i * 2 + j) % 4] + (i % 3 ? 0 : 12), 1.6, 0.36 * v, { attack: 0.02, release: 0.2 })); }), { a6by: 'duelist' }),
    ...tag(P.ch.flatMap(c => { const L = up(c, 57 + tr, 3); return [0, 4, 8, 12].map((s, i) => note(c.t + s + 2, 'clar', L[i % 3], 1.8, 0.34 * v, { attack: 0.02, release: 0.2 })); }), { a6by: 'archer' }),
    ...tag(P.ch.flatMap(c => up(c, 60 + tr, 8).map((m, i) => note(c.t + i * 2, 'harp', m, 5, (0.3 + 0.02 * i) * v, { release: 1 }))), { a6by: 'healer' })]; };
  S.short('fight-dunes', {
    title: 'FIGHT · THE DUNES', name: 'A Line Each', info: 'D minor, then F minor · 4/4 · 138 bpm · five lines: a horn, a flute, a fiddle, a clarinet and a harp. If somebody goes down, theirs stops',
    bpm: 138, up: 3, to: 5, n: ['UP', 'A LINE EACH', 'A LINE EACH, ALL FIVE', 'SAND IN EVERYTHING', 'COUNT US'], intro: 'Dm A7/C#', first: ['A4.8 D5.8 | C#5.8 E5.8<', 'vc-1*1.2'],
    A, a, B: 'F C/E Dm Am Bb F/A Gm A7', b: 'A5.6 G5.2 F5.4 C6.4 | G5.4 C6.4 E6.8 | D6.6 C6.2 A5.8 | C6.12 E5.4 | F5.4 Bb5.4 D6.8 | C6.6 A5.2 F5.8 | G5.4 Bb5.4 D6.8 | C#6.8 E6.8<',
    C: 'Gm Dm/F Bb A7', c: 'Bb5.6 A5.2 G5.8 | A5.12 F5.4 | D6.6 C6.2 Bb5.8 | A5.8 C#5.8<', alone: 'oboe', ra: 'R...r...R..r..r.', rb: 'R..r..r.R..r.rr.', solo: 'vc-1*.7', all: 'vln vla-1*1.1 vc-1*.8' });
  more('fight-dunes', i => (i === 1 ? five(0, 1.1) : i === 2 ? five(0, 0.95) : i === 6 ? five(3, 0.8) : [])); }
// it says everything again one bar later, an octave down. Each pair of bars has the one chord, or something they both can stand
{ const A = 'Fm Fm/Ab Db Db/F Bbm Bbm/Db Bbm/F C7', a = 'F5.4 Ab5.4 C6.8 | Ab5.8 F5.8 | F5.4 Ab5.4 Db6.8 | Db6.6 Bb5.2 F5.8 | Bb5.8 Db6.8 | F5.4 Db5.4 Bb5.8 | Bb5.12 G5.4 | C6.8 E5.8<', b2 = 'r.16 | F5.4 Ab5.4 C6.8 | Ab5.8 F5.8 | F5.4 Ab5.4 Db6.8 | Db6.8 F5.8 | Bb5.8 Db6.8 | F5.4 Db5.4 Bb5.8 | Bb5.12 G5.4';
  S.short('elite-shades', {
    title: 'ELITE · YOUR OWN SHADOWS', name: 'A Turn Behind', info: 'F minor, then G minor · 4/4 · 120 bpm · a violin, and the same thing again a bar later and an octave down, on a cello. It never catches up and it never gets it wrong',
    bpm: 120, up: 2, to: 7, n: ['THE LIGHT\'S BEHIND YOU', 'A TURN BEHIND', 'A TURN BEHIND, IN STEP', 'WHICH OF YOU WENT FIRST', 'NOON'], intro: 'Fm C7/E', first: ['F5.4 Ab5.4 C6.8 | r.8 E5.8<', 'svln*1.2'],
    A, a, B: 'Ab Eb/G Fm Cm Db Ab/C Bbm C7', b: 'C6.6 Bb5.2 Ab5.4 Eb5.4 | Bb5.6 Ab5.2 G5.8 | Ab5.6 C6.2 F6.8 | Eb6.12 G5.4 | F5.4 Ab5.4 Db6.8 | C6.6 Bb5.2 Ab5.8 | Db6.6 F5.2 Bb5.8 | G5.8 E5.8<',
    C: 'Bbm Fm/Ab Db C7', c: 'Db6.6 C6.2 Bb5.8 | C6.12 Ab5.4 | F5.6 Eb5.2 Db5.8 | E5.8 G5.8<', alone: 'svln', ra: 'R...r...R...r...', rb: 'R..r..r.R..r.rr.', solo: 'svln*1.4', all: 'vln vln+1*.5 oboe*.6 vla*.8' });
  more('elite-shades', i => (i === 1 || i === 2 || i === 6 ? E.play(b2, i === 1 ? 'vc-1*1.5' : 'vc-1*1.4 horn-1*.9', { tr: i === 6 ? 2 : 0, dyn: i === 1 ? 'mf' : 'f' }) : [])); }
// six bells, rung in changes: every bar each one swaps with whoever's next to it
{ const plain = () => { let r = [0, 1, 2, 3, 4, 5]; const out = []; for (let i = 0; i < 12; i++) { out.push(r); r = r.slice(); for (let k = i % 2; k + 1 < 6; k += 2) [r[k], r[k + 1]] = [r[k + 1], r[k]]; } return out; }, ROWS = plain();
  S.short('elite-ringer', {
    title: 'ELITE · THE RINGER', name: 'Changes', info: 'D minor, then E minor · 3/4 · 132 bpm · six bells rung in changes, a new order every bar, the way they do it in a tower; and the strings have to find their way round them',
    bpm: 132, bl: 12, up: 2, to: 4, n: ['ROUNDS', 'CHANGES', 'CHANGES, ALL SIX', 'THE BIG ONE', 'STAND'], intro: 'Dm A7', first: ['r.12 | r.12', 'clar'],
    A: 'Dm Bb F C Gm Dm/F E7 A7', a: 'D5.4 A5.8 | F5.4 Bb5.8 | C6.4 A5.8 | G5.8 E5.4 | D6.4 Bb5.8 | A5.8 F5.4 | G#5.4 B5.4 E5.4 | C#6.8 A5.4<',
    B: 'F C/E Dm Am Bb F/A Gm A7', b: 'A5.4 G5.2 F5.2 C5.4 | G5.4 C6.4 E6.4 | D6.4 C6.2 A5.6 | C6.8 E5.4 | D6.4 F5.2 Bb5.6 | C6.4 A5.2 F5.6 | Bb5.4 D6.2 G5.6 | E5.6 C#6.6<',
    C: 'Gm Dm/F Bb A7', c: 'Bb5.6 A5.2 G5.4 | A5.8 F5.4 | D6.6 C6.2 Bb5.4 | A5.6 C#5.6<', alone: 'oboe', ra: 'R.......r...', rb: 'R...r...r.r.', solo: 'vc-1*1.2 clar*.8', all: 'vln vln+1*.4 vla-1*1.1 horn-1',
    own: (P, n, v) => P.ch.flatMap((c, j) => { const B6 = up(c, 60, 6).reverse(); return ROWS[j % 12].map((k, i) => note(c.t + i * 2, 'gmtubes', B6[k], 7, (i ? 0.42 : 0.54) * v, { release: 2 })); }), mix: { gmtubes: 0.24 } }); }
// the first big thing they ever fought, and its tune (js/songs/boss-duskwing.js), a good deal older and nearer the ground
S.short('elite-olddusk', {
  title: 'ELITE · THE OLD DUSKWING', name: 'Still Up There', info: 'G minor, then A minor · 3/4 · 116 bpm · the Duskwing\'s tune, slower, on cellos and violas. It doesn\'t swoop any more. It doesn\'t need to',
  bpm: 116, bl: 12, up: 2, to: 9, n: ['A SHADOW, AGAIN', 'STILL UP THERE', 'STILL UP THERE, AND YOU\'RE STILL DOWN HERE', 'IT REMEMBERS YOU', 'GLIDING'], intro: 'Gm D7/F#', first: ['D5.4 G5.8 | F#5.12<', 'vc-1*1.3 horn-1*.8'],
  A: 'Gm Gm/F Eb Bb/D Cm Gm/D D7 Gm', a: 'D5.4 G5.8 | A5.4 Bb5.4 D6.4 | Eb6.12 | F6.4 D6.4 Bb5.4 | C6.8 Eb6.4 | D6.8 Bb5.4 | A5.4 C6.4 F#5.4 | G5.12<',
  B: 'Bb F/A Gm Eb Cm Gm/Bb Eb D7', b: 'D6.4 C6.2 Bb5.2 F5.4 | C6.4 Bb5.2 A5.6 | Bb5.4 D6.4 G5.4 | G5.8 Bb5.4 | Eb6.4 D6.4 C6.4 | D6.8 Bb5.4 | G5.4 Bb5.4 Eb6.4 | D6.6 F#5.6<',
  C: 'Bb F/A Gm Eb', c: 'D5.4 C5.2 Bb4.2 F4.4 | C5.4 Bb4.2 A4.2 F4.4 | Bb4.4 A4.2 G4.2 D5.4 | C5.4 Bb4.8>', alone: 'svln', ra: 'R.....r...r.', rb: 'R...r.r.R.r.', solo: 'vc-1*1.3 vla-1*1.2', all: 'vc-1*1.1 vla-1*1.2 horn-1*1.1 tbn-2*.9 vln-1', big: 'vln horn-1*1.1 vc-1 tpt-1*.8',
  // the wings: two slow beats, down and up, low in the strings
  own: (P, n, v) => P.ch.flatMap((c, j) => { const L = up(c, 43, 6), F = j % 2 ? [5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5]; return F.map((k, i) => note(c.t + i * 2, 'vcspic', L[k], 2, (0.3 + 0.05 * (j % 2 ? 5 - i : i)) * v)); }),
});
// you see it, and you count. A cymbal and something bright, and then the drum: six beats after, then five, then four
S.short('elite-thunderhead', {
  title: 'ELITE · THE THUNDERHEAD', name: 'Count', info: 'C-sharp minor, then E minor · 4/4 · 144 bpm · a flash, high up, and then you count until the drum. Each time it\'s sooner',
  bpm: 144, up: 3, to: 4, n: ['A LONG WAY OFF', 'COUNT', 'COUNT, FASTER', 'RIGHT OVERHEAD', 'BETWEEN TWO OF THEM'], intro: 'C#m G#7/C', first: ['C#5.6 E5.2 G#5.8 | F#5.6 D#5.2 C5.8<', 'horn-1*1.2 vc-1'],
  A: 'C#m A F#m G#7 C#m/E A D#7 G#7', a: 'C#5.6 E5.2 G#5.8 | A5.6 G#5.2 E5.8 | F#5.4 A5.4 C#6.8 | C6.8 G#5.8 | E5.4 G#5.4 C#6.6 D#6.2 | E6.6 C#6.2 A5.8 | G5.4 A#5.4 D#6.8 | C6.8 D#5.8<',
  B: 'E B/D# C#m G#m A E/G# F#m G#7', b: 'G#5.6 F#5.2 E5.4 B5.4 | F#5.4 B5.4 D#6.8 | C#6.6 B5.2 G#5.8 | B5.12 D#6.4 | C#6.4 E6.4 A5.8 | B5.6 A5.2 G#5.8 | A5.4 C#6.4 F#5.8 | D#6.8 C6.8<',
  C: 'F#m C#m/E A G#7', c: 'A5.6 G#5.2 F#5.8 | G#5.12 E5.4 | C#6.6 B5.2 A5.8 | G#5.8 C5.8<', alone: 'clar', ra: 'R..r..r.R...r.r.', rb: 'R.rr..r.R.rr.r.r', solo: 'horn-1*1.2 vc-1', all: 'vln vln+1*.5 horn-1 vla-1 tbn-2*.8', organ: 1,
  own: (P, n, v) => (n < 8 ? [hit('timproll', 0, 0, 0, 'mp')] : [[0, 24], [40, 60], [72, 88], [100, 112]].flatMap(([f, b]) => { const c = P.ch[Math.floor(f / 16)]; return [...up(c, 79, 4).reverse().map((m, i) => note(f + i, 'glock', m, 3, (0.34 - 0.04 * i) * v, { release: 1.4 })), hit('cym', 1, 0, f, 'mf'), hit('odaiko', 1, 0, b, 'ff'), hit('bdrum', 1, 0, b, 'ff'), hit('timproll', 0, 0, b, 'mf')]; })), mix: { glock: 0.16 },
});

// ================================================================ the three at the gate
// three drums, each keeping its own time, and all of them back together on every fourth bar. The violin goes from one side to the other
S.boss('boss-gate', {
  title: 'BOSS · THE THREE AT THE GATE', name: 'Three and One', info: 'F-sharp minor, then A minor, First Light in A · 4/4 · 108 bpm · three drums in three different times that come together on every fourth bar, and one violin, going from one side to the other',
  bpm: 108, key: -6, up: 3, to: 9, alone: 'svln', alone2: 'vc', solo: 'svln*1.6', n: ['A GATE, AND NO WALL', 'THREE AND ONE', 'THREE AND ONE, NOT YET', 'YOU WAITED', 'WHAT\'S BEHIND IT'], P: 'F#m C#7/F D C#7', p: 'C#5.6 F#5.2 A5.8 | G#5.6 F5.2 C#5.8 | F#5.6 A5.2 D6.8 | C#6.8 F5.8<',
  A: 'F#m D Bm C#7 F#m/A D G#7 C#7', a: 'F#5.6 G#5.2 A5.4 C#6.4 | A5.6 F#5.2 D5.8 | B5.6 C#6.2 D6.4 F#5.4 | F5.8 G#5.8 | C#6.6 B5.2 A5.4 F#5.4 | D6.6 C#6.2 A5.8 | F#5.4 G#5.4 C6.8 | C#6.8 F5.8<',
  B: 'A E/G# F#m C#m D A/C# Bm C#7', b: 'C#6.6 B5.2 A5.4 E5.4 | B5.4 G#5.4 E6.8 | C#6.6 B5.2 A5.8 | E5.4 G#5.4 C#6.8 | D6.6 F#5.2 A5.8 | E6.6 C#6.2 A5.8 | D6.4 B5.4 F#5.8 | G#5.8 C#6.8<', ra: 'R...............', rb: 'R..r..r.R..r.rr.', mix: { wood: 0.3 },
  s: { name: "It Isn't Today", info: 'F-sharp minor, then G-sharp minor, First Light in A · 4/4 · 132 bpm · the three drums are one drum, all the way through', bpm: 132, tr: 0, up: 2, to0: 6, to: 8, key: 6, alone: 'svln', n: ['THE GATE SHUTS', "IT ISN'T TODAY", 'ALL THREE', 'KNOCK'], ra: 'R..r..r.R..r..r.', rb: 'R.rr..r.R.rr.rr.', C: 'Bm F#m/A D C#7', c: 'D6.6 C#6.2 B5.8 | A5.12 F#5.4 | F#5.6 A5.2 D6.8 | C#6.8 F5.8<' },
});
{ const three = (n, v) => { const out = []; for (let g = 0; g * 4 < n; g++) { const T = g * 64; for (const [q, k, step, w] of [['odaiko', 1, 12, 0.62], ['taiko', 1, 10, 0.5], ['wood', 0, 7, 0.4]]) { for (let t = 0; t < 46; t += step) out.push({ ...hit(q, k, 0, T + t, 'f'), v: w * v }); for (const t of [48, 56, 60]) out.push({ ...hit(q, k, 0, T + t, 'ff'), v: w * 1.5 * v }); } } return out.filter(e => e.t < n * 16); };
  keep('boss-gate', (e, i) => !(i === 1 && /^(taiko|odaiko|snare|bdrum)$/.test(e.inst)));
  more('boss-gate', (i, n) => (i === 1 ? three(n, 1.1) : i === 2 || i === 6 ? three(n, 0.7) : []));
  // over there, and back
  each('boss-gate', (e, i) => (i === 1 && e.inst === 'svln' && Math.floor(e.t / 16) % 2 ? { ...e, o: { ...e.o, solo: 1, wide: 2 } } : e));
  more('boss-gate-2', (i, n) => ([1, 2, 5].includes(i) ? ['odaiko', 'taiko', 'wood'].flatMap((q, k) => drums('9.....9.9...9...|9.....9.9..9.99.', q, 0, n, { v: [0.62, 0.5, 0.34][k] })) : [])); }

// ================================================================ the Stranger, the last time. His waltz (js/songs/boss-stranger.js), and he's rowing to it
const HIS = { A: 'Fm Ab/C Bbm C7 Fm Db Gb C7', a: 'Ab5.6 G5.2 F5.4 | C5.4 B4.4 C5.4 | Db5.6 C5.2 Bb4.4 | E5.8 C5.4 | F5.4 Ab5.4 C6.4 | Db6.6 C6.2 Ab5.4 | Gb5.6 F5.2 Db5.4 | E5.6 G5.2 Bb5.4' };
{ const bl = 12, B = { barLen: bl };
  // the oar: in, and all the way through, and the water running off it
  const oar = (P, v = 1) => [...drums('9...........|7.....4.....', 'odaiko', 0, P.bars, { ...B, v: 0.62 * v }), ...P.ch.flatMap(c => { const L = up(c, 41, 4); return [note(c.t, 'cbspic', down(c, 40, 1)[0], 2, 0.8 * v), ...L.map((m, i) => note(c.t + 4 + i * 2, 'vcpizz', m, 2, (0.34 - 0.04 * i) * v))]; })];
  const bar4 = 'Ab Eb/G Fm Db', row = (tr, who, q = {}) => { const P = prog(HIS.A, { tr, barLen: bl }); return [...E.bed(P, { bl, fill: 1, riff: 'R.....r.....', soft: 1, ...q }), ...oar(P, q.oar || 1), ...E.play(HIS.a, who, { tr, bl }), ...(q.keys ? H.grand(HIS.a, P, 0, { tr, v: 0.8 }) : [])]; };
  const answer = (tr, who, q = {}) => { const P = prog(L12.TP, { tr: tr + 5, barLen: bl }); return [...E.bed(P, { bl, fill: 1, riff: 'R...r.r.R.r.', weight: 1, kit: 'drive', crash: 'ff', wave: 64, ...q }), ...E.play(L12.T, who, { tr: tr + 5, bl }), ...H.grand(L12.T, P, 0, { tr: tr + 5, v: 0.8 })]; };
  SONGS['boss-last'] = S.hands(E.song({ title: 'THE STRANGER, THE LAST TIME', name: 'Three Days', info: 'F minor, then A-flat minor · 3/4 · 120 bpm, then 138, then 156 · his own waltz on one cello, at the speed of an oar, and it gets quicker when he does', bpm: 120, barLen: bl, gain: 0.8, cut: false, mix: {}, sections: [
    { name: 'ONE CELLO', bars: 8, bpm: 92, slow: [7 * bl, 1.4], build: () => [...E.calm(prog(HIS.A, B), HIS.a, { who: 'vc', oct: -1, roll: 0 }), ...oar(prog(HIS.A, B), 0.6)] },
    { name: 'THREE DAYS', bars: 8, build: () => row(0, 'vc-1*1.5 vla-1*1.2', { lh: 0, brass: 0, timp: 0, bow: 0, kit: 'pulse', kv: 0.5 }) },
    { name: 'THREE DAYS, AND THE HILL', bars: 8, bpm: 126, build: () => row(0, 'vln vln-1*.8 vla-1*1.1 horn-1', { kit: 'light', run: 'vlaspic:62:.6', soft: 0, brass: 0.7 }) },
    { name: 'A LIGHT ON IT', bars: 8, bpm: 132, build: () => answer(0, 'vln vln+1*.6 horn-1*1.1 tpt-1*.9 vc-1') },
    { name: 'HE LETS IT TRAIL', bars: 4, bpm: 88, slow: [3 * bl, 1.4], build: () => E.calm(prog(bar4, B), 'C6.6 Bb5.2 Ab5.4 | Bb5.8 G5.4 | Ab5.6 G5.2 F5.4 | Db5.4 F5.8<', { who: 'piano' }) },
    { name: 'THE CLIMB', bars: 4, bpm: 138, build: () => E.climb('four', 8, { bl }) },
    { name: 'THREE DAYS, FASTER', bars: 8, bpm: 148, build: () => row(3, 'vln vln+1*.6 vla-1*1.1 horn-1 tpt-1*.9 vc-1', { riff: 'R...r.r.R.r.', kit: 'drive', crash: 'ff', run: ['vlaspic:64:.8', 'vlnspic:73:.45'], soft: 0, timp: 1, keys: 1, weight: 1 }) },
    { name: 'THE WHOLE HILL', bars: 8, bpm: 156, build: () => answer(3, E.WHO.all, { run: ['vlaspic:64:.8'], timp: 1, organ: 1 }) }], loop: 1 }));
  // six swords, six players, all at once. As each is caught its line stops, until there's only the ground they were standing on
  const six = (tr, v) => { const P = prog(HIS.A, { tr, barLen: bl }) ; return [
    ...tag(E.play(HIS.a, 'horn-1*1.2', { tr, bl, v }), { a6six: 'hook' }),
    ...tag(P.ch.flatMap((c, j) => { const L = up(c, 74 + tr, 6), F = j % 2 ? [5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5]; return F.map((k, i) => note(c.t + i * 2, 'flute', L[k], 2.2, 0.36 * v, { attack: 0.02, release: 0.3 })); }), { a6six: 'frost' }),
    ...tag(P.ch.flatMap(c => { const L = up(c, 65 + tr, 4); return [0, 3, 6, 9].map((s, i) => note(c.t + s, 'svln', L[[0, 2, 1, 3][i]], 2.6, 0.46 * v, { attack: 0.02, release: 0.25 })); }), { a6six: 'pair' }),
    ...tag(P.ch.flatMap(c => { const L = up(c, 58 + tr, 3); return [2, 4, 8, 10].map((s, i) => note(c.t + s, 'clar', L[i % 3], 1.8, 0.4 * v, { attack: 0.02, release: 0.2 })); }), { a6six: 'long' }),
    ...tag(P.ch.flatMap(c => up(c, 50 + tr, 12).map((m, i) => note(c.t + i, 'harp', m, 4, (0.28 + 0.015 * i) * v, { release: 1 }))), { a6six: 'heavy' }),
    ...tag(P.ch.flatMap(c => { const L = up(c, 53 + tr, 3); return [note(c.t, 'tpt', L[1], 5, 0.34 * v, { attack: 0.03, release: 0.3 }), note(c.t + 6, 'tpt', L[2], 5, 0.38 * v, { attack: 0.03, release: 0.3 })]; }), { a6six: 'thin' })]; };
  const under = (tr, q = {}) => E.bed(prog(HIS.A, { tr, barLen: bl }), { bl, fill: 1, riff: 'R...r.r.R...', kit: 'drive', crash: 'f', brass: 0.6, ...q });
  SONGS['boss-last-2'] = S.hands(E.song({ title: 'THE STRANGER, THE LAST TIME, THE SIX', name: 'They Said Yes', info: 'F minor, then G minor · 3/4 · 160 bpm · six players, one for each sword: a horn, a flute, a violin, a clarinet, a harp and a trumpet. As each one is caught, its line stops', bpm: 160, barLen: bl, gain: 0.8, cut: false, mix: {}, sections: [
    { name: 'SIX PEOPLE', bars: 4, build: () => E.climb('four', 5, { bl }) },
    { name: 'THEY SAID YES', bars: 8, build: () => [...under(0), ...six(0, 1.05)] },
    { name: 'THEY SAID YES, ALL OF THEM', bars: 8, build: () => [...under(0, { run: 'vlaspic:63:.7', timp: 1 }), ...six(0, 1.05), ...E.play(HIS.a, 'vln*.8 vc-1*.8', { bl })] },
    { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 7, { bl }) },
    { name: 'THEY SAID YES, HIGHER', bars: 8, build: () => [...under(2, { run: 'vlaspic:64:.8', timp: 1, weight: 1, crash: 'ff' }), ...six(2, 1), ...E.play(HIS.a, 'vln vln-1*.7 vc-1', { tr: 2, bl })] },
    { name: 'WHAT THEY WERE CARRYING', bars: 8, build: () => answer(0, 'vln vln+1*.6 horn-1*1.2 tpt-1 vc-1 flute+1*.6', { timp: 1, organ: 1 }) }], loop: 1 }));
  // nobody wants to hit him. A piano and one violin, and it stays there
  const lamp = (ch, tr = 0, v = 1) => { const P = prog(ch, { tr, barLen: bl }); return [...H.roll(P, 'piano', 0, { lo: 36, dyn: 'mp', hold: 6, release: 1.2, v }), ...H.pad(P, 'vla', 0, { mid: 57, dyn: 'pp', attack: 1, release: 1.4, v }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p', attack: 0.5, release: 1, v })]; };
  SONGS['boss-last-3'] = S.hands(E.song({ title: 'THE STRANGER, THE LAST TIME, THE LAMP', name: 'Nobody Will Swing', info: 'F minor and A-flat major · 3/4 · 96 bpm · a piano and one violin, nearly quiet. First Light comes round every time he turns the lamp to you', bpm: 96, barLen: bl, gain: 1.05, cut: false, mix: {}, sections: [
    { name: 'A PIANO', bars: 4, build: () => lamp('Fm Db Bbm C7') },
    { name: 'NOBODY WILL SWING', bars: 8, build: () => [...lamp(HIS.A), ...E.play(HIS.a, 'svln*1.0', { bl, dyn: 'mf' })] },
    { name: 'THE LAMP', bars: 8, build: () => [...lamp(L12.TP, 5), ...E.play(L12.T, 'svln*.95', { bl, tr: 5, dyn: 'mf' }), ...H.wave(prog(L12.TP, { tr: 5, barLen: bl }), 0, { mid: 62, dyn: 'p', v: 0.6 })] },
    { name: 'NOBODY WILL SWING, EITHER WAY', bars: 8, build: () => [...lamp(HIS.A, 0, 1.1), ...E.play(HIS.a, 'vc-1*1.2 svln*.5', { bl, dyn: 'mf' }), ...drums('5...........', 'odaiko', 0, 8, { ...B, v: 0.3 })] },
    { name: 'THE LAMP, LOWER', bars: 8, build: () => [...lamp(L12.TP, 5), ...H.grand(L12.T, prog(L12.TP, { tr: 5, barLen: bl }), 0, { tr: 5, v: 0.6 })] }], loop: 1 })); }

// ================================================================ the ones nobody told you about
// one drum and men's voices with no words. The drum's him, hitting it
{ const A = 'C#m A F#m G#7 C#m/E A D#7 G#7', a = 'C#5.8 E5.4 D#5.4 | C#5.12 A4.4 | F#5.8 A5.4 G#5.4 | D#5.8 C5.8 | E5.8 G#5.4 F#5.4 | E5.12 C#5.4 | D#5.8 A#4.4 G5.4 | G#5.8 C5.8<';
  S.boss('boss-gunnar', {
    title: 'BOSS · GUNNAR', name: "Five O'Clock", info: 'C-sharp minor, then E minor, First Light in E · 4/4 · 92 bpm · one drum, and low men\'s voices with no words, and the sea behind them',
    bpm: 92, key: 1, up: 3, to: 4, alone: 'vc', alone2: 'horn', solo: 'vc-1*1.2 bassoon-1', n: ['HE\'S DOWN THERE AGAIN', "FIVE O'CLOCK", "FIVE O'CLOCK, NINE YEARS", 'IT GAVE HIM BACK', 'A SMALL BOAT'], P: 'C#m G#7/C A G#7', p: 'G#4.8 C#5.8 | D#5.8 C5.8 | C#5.8 E5.8 | D#5.8 C5.8<',
    A, a, B: 'E B/D# C#m G#m A E/G# F#m G#7', b: 'G#5.6 F#5.2 E5.4 B4.4 | F#5.8 D#5.8 | E5.6 F#5.2 G#5.8 | B5.12 G#5.4 | C#6.8 A5.8 | B5.6 A5.2 G#5.8 | A5.8 F#5.8 | D#5.8 C6.8<', ra: 'R.......R.......', rb: 'R.......R..r..r.',
    s: { name: 'The Same Wave', info: 'C-sharp minor, then D-sharp minor, First Light in E · 4/4 · 126 bpm · the same drum and it isn\'t on the beat any more. Everybody else is', bpm: 126, tr: 0, up: 2, to0: 1, to: 3, key: 1, alone: 'horn', n: ['HE TAKES HIS COAT OFF', 'THE SAME WAVE', 'NINE YEARS', 'THEN I\'LL HIT IT'], ra: 'R..r..r.R..r..r.', rb: 'R.rr..r.R.rr.r.r', C: 'F#m C#m/E A G#7', c: 'A5.8 F#5.8 | G#5.12 E5.4 | C#5.8 E5.8 | D#5.8 C5.8<' } });
  const men = (tr, dyn) => H.sing(dyn + ' ' + a, prog(A, { tr }), 0, { tr, women: 0, men: 'bass', vow: 'o' });
  keep('boss-gunnar', (e, i) => !(i === 1 && /^(taiko|snare|bdrum|odaiko)$/.test(e.inst)));
  more('boss-gunnar', (i, n) => (i === 1 ? [...men(0, 'f'), ...drums('9.......8.......', 'odaiko', 0, n, { v: 0.95 }), ...drums('8...............', 'bdrum', 0, n, { v: 0.6 })] : i === 2 ? [...men(0, 'f'), ...drums('9.......8.......', 'odaiko', 0, n, { v: 0.6 })] : i === 6 ? men(3, 'f') : []));
  // off it by three, then by five, then by one
  more('boss-gunnar-2', (i, n) => ([1, 2, 5].includes(i) ? [...drums('...9.......9....|.....9.......9..|.9.........9....|......9....9..9.', 'odaiko', 0, n, { v: 0.85 }), ...(i === 5 ? men(2, 'ff') : i === 1 ? men(0, 'f') : [])] : [])); }
// plucked, and low, and there are holes in the tune. That's where she's walking
S.boss('boss-smuggler', {
  title: 'BOSS · THE SMUGGLER', name: 'No Questions', info: 'B-flat minor, then C minor, First Light in D-flat · 4/4 · 104 bpm · low plucked strings and one very low clarinet, and a tune with holes in it where her steps go',
  bpm: 104, key: -2, up: 2, to: 0, alone: 'clar', alone2: 'svln', solo: 'clar-1*1.8', n: ['NOBODY ON IT', 'NO QUESTIONS', 'NO QUESTIONS, AND NO LIGHT', 'ROOM FOR TWO', 'SOMEBODY SAW HER'], P: 'Bbm F7/A Gb F7', p: 'F5.4 r.4 Db5.4 r.4 | C5.4 r.4 Eb5.8 | Db5.4 r.4 Bb4.4 Gb4.4 | A4.8 F4.8<',
  A: 'Bbm F7/A Bbm/Db Gb Ebm Bbm/F C7 F7', a: 'Bb5.3 r.3 F5.2 Db5.3 r.5 | C5.3 r.3 Eb5.2 A5.4 r.4 | Bb5.3 r.3 Db6.2 F5.4 r.4 | Gb5.6 r.2 Db5.4 r.4 | Gb5.3 r.3 Bb5.2 Eb6.4 r.4 | Db6.3 r.3 Bb5.2 F5.4 r.4 | E5.4 r.4 G5.4 Bb5.4 | A5.6 r.2 C6.8<',
  B: 'Db Ab/C Bbm Fm Gb Db/F Ebm F7', b: 'F5.6 Eb5.2 Db5.4 Ab5.4 | Eb5.4 Ab5.4 C6.8 | Db6.6 C6.2 Bb5.8 | Ab5.12 C6.4 | Bb5.4 Db6.4 Gb5.8 | Ab5.6 F5.2 Db6.8 | Eb6.6 Bb5.2 Gb5.8 | C6.8 A5.8<', ra: 'R.....r...R.....', rb: 'R..r..r.R..r.r..',
  // her steps, in the holes: one, and one, a bit quicker, and then nothing
  own: (P, n, v) => [...P.ch.flatMap((c, j) => { const L = up(c, 38, 4); return [[0, 0], [6, 1], [8, 2], [14, 1]].map(([s, k]) => note(c.t + s, 'vcpizz', L[(k + j) % 4], 1.7, (s ? 0.46 : 0.74) * v)); }), ...drums('....5......6..5.|....5......6....', 'wood', 0, n, { v: 0.34 * v })], mix: { wood: 0.26, vcpizz: 0.6 },
  s: { name: 'No Moon', info: 'B-flat minor, then C minor, First Light in D-flat · 4/4 · 138 bpm · somebody\'s put the last light out. The same steps, from all the way round', bpm: 138, tr: 0, up: 2, to0: 10, to: 0, key: -2, alone: 'clar', n: ['THE LAMP GOES OUT', 'NO MOON', 'SOMEBODY HAS TO STAY', 'COUNT'], ra: 'R..r..r...R..r..', rb: 'R.rr..r.R.rr.r..', C: 'Ebm Bbm/Db Gb F7', c: 'Gb5.4 r.4 Eb5.8 | F5.4 r.4 Db5.8 | Bb5.4 r.4 Gb5.8 | F5.8 A5.8<' },
});
// one tune, four times: a viola and a chair, a brass march, full strings, a fiddle reel. And then all four of her, the other way round
{ const A = 'Dm C Dm Am F C Gm A7', CH = 'Bb F/A Gm Dm Bb F C A7', a = 'D5.6 E5.2 F5.4 A5.4 | G5.6 E5.2 C5.8 | D5.6 F5.2 A5.4 D6.4 | C6.8 A5.8 | A5.6 G5.2 F5.4 C6.4 | E6.4 D6.4 C6.4 G5.4 | Bb5.4 A5.4 G5.4 D5.4 | E5.8 C#6.8<', b = 'F5.6 Eb5.2 D5.4 Bb5.4 | A5.8 C6.8 | Bb5.6 A5.2 G5.4 D6.4 | F5.12 A5.4 | D6.4 Bb5.4 F5.8 | C6.6 A5.2 F5.8 | E5.4 G5.4 C6.8 | C#6.8 A5.8<',
    R = 'D5.2 E5.1 F5.1 D5.2 A5.2 F5.2 E5.2 F5.2 A5.2 | G5.2 A5.1 G5.1 E5.2 C5.2 G5.2 E5.2 C5.4 | D5.2 F5.2 A5.2 F5.2 D6.2 A5.2 F5.2 A5.2 | C6.2 B5.2 A5.2 E5.2 C5.2 E5.2 A5.4 | A5.2 F5.2 C6.2 A5.2 F5.2 A5.2 C6.4 | E6.2 D6.2 C6.2 G5.2 E5.2 G5.2 C6.4 | Bb5.2 A5.2 G5.2 D5.2 G5.2 Bb5.2 D6.4 | C#6.2 A5.2 E5.2 A5.2 C#6.4 E6.4<';
  const old = (n8, v = 1) => { const P = prog(A.split(' ').slice(0, n8).join(' ')); return [...H.low(P, 'vcpizz', 0, { lo: 38, dyn: 'mf', v: 0.8 * v }), ...H.pad(P, 'vc', 0, { mid: 50, n: 2, dyn: 'pp', attack: 0.8, release: 1.2, v }), ...E.play(a.split('|').slice(0, n8).join('|'), 'vla-1*2.2', { dyn: 'mf', v })]; };
  const march = (line, ch, n8, q = {}) => { const P = prog(ch.split(' ').slice(0, n8).join(' ')); return [...E.bed(P, { riff: 'R...r...R...r.rr', kit: 'march', fill: n8 > 4, timp: 1, lh: 0, ...q }), ...E.play(line.split('|').slice(0, n8).join('|'), 'horn-1*1.3 tpt-1*1.2 tbn-2*1.1', {})]; };
  const full = (line, ch, n8, tr = 0, q = {}) => { const P = prog(ch.split(' ').slice(0, n8).join(' '), { tr }), l = line.split('|').slice(0, n8).join('|'); return [...E.bed(P, { riff: 'R..r..r.R..r..r.', kit: 'drive', fill: n8 > 4, timp: 1, weight: 1, run: ['vlaspic:63:.8'], wave: 64, crash: 'ff', ...q }), ...E.play(l, 'vln vln+1*.7 vla-1*1.2 vc-1 horn-1*.9', { tr }), ...H.grand(l, P, 0, { tr, v: 0.7 })]; };
  const reel = (n8, tr = 0, q = {}) => { const P = prog(A.split(' ').slice(0, n8).join(' '), { tr }); return [...H.block(P, 'clar', 0, '..6...6...6...6.', { mid: 62, dyn: 'mf', v: 0.45, gate: 0.6 }), ...H.block(P, 'vcpizz', 0, '8.......7...6...', { n: 1, low: 1, lo: 38, dyn: 'f', v: 0.85 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mp' }), ...drums('8..5..6.8.5.6.5.', 'taiko', 0, n8, { v: 0.4 }), ...E.play(R.split('|').slice(0, n8).join('|'), 'svln*1.5' + (q.all ? ' vln*.7 flute*.7' : ''), { tr }), ...(q.all ? H.wave(P, 0, { mid: 64, dyn: 'mf', v: 0.8 }) : []), ...(q.kit ? H.kit(q.kit, 0, n8, { v: 0.6, fill: 1 }) : [])]; };
  const light = (who, q) => { const P = prog(L16.TP, { tr: 2 }); return [...E.bed(P, q), ...E.play(L16.T, who, { tr: 2 })]; };
  const age = (id, o) => { SONGS[id] = S.hands(E.song({ title: o.title, name: o.name, info: o.info, bpm: o.bpm, barLen: 16, gain: o.gain || 0.8, cut: false, mix: { vcpizz: 0.6, ...o.mix }, sections: o.sections, loop: o.loop ?? 0 })); };
  age('boss-champion', { title: 'BOSS · THE CHAMPION, AT NINETY-ONE', name: 'Four Hundred and One', info: 'D minor · 4/4 · 76 bpm · one viola, and somebody plucking a cello to keep it company. She\'s sitting down', bpm: 76, gain: 1.05, sections: [
    { name: 'A CHAIR', bars: 2, build: () => old(2, 0.8).filter(e => e.inst !== 'vla') }, { name: 'NINETY-ONE', bars: 8, build: () => old(8) }, { name: 'SHE WAS PROMISED', bars: 8, build: () => { const P = prog(CH); return [...H.roll(P, 'piano', 0, { lo: 36, dyn: 'mp', hold: 4, release: 1 }), ...H.pad(P, 'vc', 0, { mid: 50, n: 2, dyn: 'pp', attack: 0.8, release: 1.2 }), ...E.play(b, 'vla-1*2.0', { dyn: 'mf' })]; } },
    { name: 'FIRST LIGHT, FROM THE CHAIR', bars: 8, build: () => E.calm(prog(L16.TP, { tr: 2 }), L16.T, { who: 'piano', tr: 2, roll: 0 }) }], loop: 1 });
  age('boss-champion-2', { title: 'BOSS · THE CHAMPION, AT SIXTY', name: 'Four Hundred and One, at Sixty', info: 'D minor · 4/4 · 104 bpm · the same tune on horns and trombones, a march, with both hands on it', bpm: 104, gain: 0.8, sections: [
    { name: 'SIXTY', bars: 8, build: () => march(a, A, 8) }, { name: 'YOUR ELBOW', bars: 8, build: () => march(b, CH, 8, { weight: 1, crash: 'ff', run: 'vlaspic:62:.6' }) }, { name: 'SIXTY, AGAIN', bars: 8, build: () => [...march(a, A, 8, { weight: 1, run: 'vlaspic:62:.6' }), ...E.play(a, 'vln*.8 vc-1*.8', {})] }, { name: 'FIRST LIGHT, IN STEP', bars: 8, build: () => light('horn-1*1.3 tpt-1*1.1 tbn-2 vc-1', { riff: 'R...r...R...r.rr', kit: 'march', fill: 1, timp: 1, weight: 1, crash: 'ff' }) }] });
  age('boss-champion-3', { title: 'BOSS · THE CHAMPION, AT THIRTY-FIVE', name: 'Four Hundred and One, at Thirty-Five', info: 'D minor, then F minor · 4/4 · 138 bpm · the same tune on all the strings there are, and nobody better anywhere', bpm: 138, gain: 0.76, sections: [
    { name: 'THIRTY-FIVE', bars: 8, build: () => full(a, A, 8) }, { name: 'NOBODY BETTER', bars: 8, build: () => full(b, CH, 8, 0, { organ: 1 }) }, { name: 'THIRTY-FIVE, HIGHER', bars: 8, build: () => full(a, A, 8, 3, { run: ['vlaspic:64:.8', 'vlnspic:74:.5'] }) }, { name: 'FIRST LIGHT, IN F', bars: 8, build: () => light(E.WHO.all, { riff: 'R..r..r.R..r.rr.', kit: 'drive', fill: 1, timp: 1, weight: 1, crash: 'ff', run: ['vlaspic:64:.7'], organ: 1 }) }] });
  age('boss-champion-4', { title: 'BOSS · THE CHAMPION, AT NINETEEN', name: 'Four Hundred and One, at Nineteen', info: 'D minor, then E minor · 4/4 · 168 bpm · the same tune as a reel, on one fiddle, and she\'s showing off', bpm: 168, gain: 0.86, sections: [
    { name: 'NINETEEN', bars: 8, build: () => reel(8) }, { name: 'NINETEEN, AND EVERYBODY WATCHING', bars: 8, build: () => reel(8, 0, { all: 1, kit: 'light' }) }, { name: 'NINETEEN, FASTER', bars: 8, build: () => reel(8, 2, { all: 1, kit: 'drive' }) }, { name: 'FIRST LIGHT, FOR A DARE', bars: 8, build: () => light('svln*1.4 vln*.8 flute+1*.6 vc-1', { riff: 'R..r..r.R..r.rr.', kit: 'drive', fill: 1, timp: 1, crash: 'ff', wave: 64 }) }] });
  // NINETY-ONE lasts about fourteen seconds: nineteen from 5.2, thirty-seven from 6.5, sixty-four from 9.4, and one last cut at 13.9 (js/foes/champion2-moves.js). The music's out of the way for the first 4.6 (js/foes/champion2-fx.js)
  age('boss-champion-5', { title: 'BOSS · THE CHAMPION, ALL OF THEM', name: 'Four Hundred and One, Backward', info: 'D minor · the reel, the strings, the march, and one viola again', bpm: 168, gain: 0.84, loop: 5, sections: [
    { name: 'A BREATH', bars: 3, bpm: 158, build: () => [hit('timproll', 0, 1, 0, 'mp'), hit('cym', 0, 2, 0, 'mf')] }, { name: 'NINETEEN', bars: 1, build: () => reel(1, 0, { all: 1 }) }, { name: 'THIRTY-FIVE', bars: 2, bpm: 160, build: () => full(a, A, 2) }, { name: 'SIXTY', bars: 2, bpm: 138, build: () => march(a, A, 2) }, { name: 'AND', bars: 1, bpm: 80, build: () => [] },
    { name: 'NINETY-ONE', bars: 8, bpm: 72, build: () => old(8) }, { name: 'A GOOD ONE TO FINISH ON', bars: 8, bpm: 72, build: () => E.calm(prog(L16.TP, { tr: 2 }), L16.T, { who: 'piano', tr: 2, roll: 0 }) }] }); }
// the last spar: First Light at a sprint, two violins, and neither of them will let the other get to the end first
{ const go = (tr, one, two, q = {}) => { const P = prog(L16.TP, { tr }); return [...H.roll(P, 'piano', 0, { lo: 33, dyn: 'mf', hold: 3, release: 0.5 }), ...H.block(P, 'vcpizz', 0, '8...6...8...6.6.', { n: 1, low: 1, lo: 38, dyn: 'f', v: 0.8 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mp' }), ...(q.kit ? H.kit(q.kit, 0, 8, { v: 0.6, fill: 1, crash: q.crash }) : []), ...(q.wave ? H.wave(P, 0, { mid: 63, dyn: 'mf', v: 0.8 }) : []), ...(one ? E.play(L16.T, one, { tr }) : []), ...(two || (() => []))(P)]; };
  // the other one: a bar of getting in front, a bar of being caught up
  const race = lead => P => P.ch.flatMap((c, j) => { const L = up(c, 67, 7), F = (j + lead) % 2 ? [6, 5, 4, 5, 3, 4, 2, 3, 1, 2, 3, 4] : [0, 1, 2, 3, 1, 2, 3, 4, 2, 3, 4, 5, 3, 4, 5, 6]; return F.map((k, i) => ({ ...note(c.t + i * (F.length === 16 ? 1 : 4 / 3), 'svln', L[k], 1.2, i % 4 ? 0.36 : 0.5, { attack: 0.01, release: 0.12, solo: 1, wide: 2 }) })); });
  const second = (tr, v) => () => E.play('Bb5.4 Ab5.2 G5.2 Eb5.8 | Ab5.4 G5.2 F5.2 D5.8 | G5.4 F5.2 Eb5.2 C6.6 Ab5.2 | C6.12 r.4 | C6.4 Bb5.2 Ab5.2 F5.8 | F5.4 G5.2 Ab5.2 D6.8 | Bb5.6 Ab5.2 G5.4 Eb5.4 | F5.16<', 'svln*' + v, { tr }).map(e => ({ ...e, o: { ...e.o, solo: 1, wide: 2 } }));
  SONGS['last-spar'] = S.hands(E.song({ title: 'THE LAST SPAR', name: 'The Spinny One', info: 'E-flat major, then F · 4/4 · 184 bpm · First Light, fast, on two violins, and each of them is trying to get to the end of it first', bpm: 184, barLen: 16, gain: 0.86, cut: false, mix: { vcpizz: 0.6 }, sections: [
    { name: 'GO ON, THEN', bars: 8, build: () => go(0, 'svln*1.3', null) },
    { name: 'BOTH AT ONCE', bars: 8, build: () => go(0, 'svln*1.2', second(0, 1.1), { kit: 'light' }) },
    { name: 'SHE\'S IN FRONT', bars: 8, build: () => go(0, 'vln*1.0 vc-1*.8', race(0), { kit: 'light', wave: 1 }) },
    { name: 'NO SHE ISN\'T', bars: 8, build: () => { const P = prog(L16.SP); return [...E.bed(P, { riff: 'R..r..r.R..r.rr.', kit: 'drive', fill: 1, wave: 63, crash: 'f' }), ...E.play(L16.S, 'svln*1.2 vln*.8 vc-1*.8', {}), ...race(1)(P)]; } },
    { name: 'BOTH AT ONCE, HIGHER', bars: 8, build: () => go(2, 'svln*1.2 vln*.7 flute+1*.4', second(2, 1.1), { kit: 'drive', wave: 1, crash: 'f' }) },
    { name: 'IT WAS A DRAW', bars: 4, bpm: 120, build: () => E.calm(prog('Ab Bb Fm Bb'), 'C6.6 Bb5.2 Ab5.8 | D6.6 C6.2 Bb5.8 | Ab5.4 C6.4 F5.8 | Bb5.8 D5.8<', { who: 'svln', roll: 0 }) }], loop: 1 })); }

// ================================================================ the story
// the last camp. They're working it out: one line, then two, then five
{ const A = L16.TP, P0 = () => prog(A), warm = (v = 1) => [...H.roll(P0(), 'piano', 0, { lo: 36, dyn: 'mp', hold: 4, release: 1, v }), ...H.low(P0(), 'cb', 0, { lo: 28, dyn: 'p', attack: 0.5, release: 1 })];
  const two = 'Eb5.8 G4.8 | Bb4.8 F4.8 | C5.8 Eb5.8 | C5.12 r.4 | F5.8 Ab4.8 | F5.8 D5.8 | Bb4.8 Eb5.8 | F5.16', low = 'Eb3.8 Bb3.8 | D3.8 Bb3.8 | C3.8 G3.8 | Ab3.12 r.4 | F3.8 C4.8 | Bb3.8 F3.8 | G3.8 Bb3.8 | Bb3.16';
  const hum = () => P0().ch.flatMap(c => up(c, 63, 4).map((m, i) => note(c.t + 2 + i * 4, 'harp', m, 6, 0.3, { release: 1.2 }))), stick = () => drums('5...3...4...3.3.', 'wood', 0, 8, { v: 0.24 });
  quiet('all-of-us', { title: 'THE LAST CAMP', name: 'All of Us', info: 'E-flat major · 4/4 · 76 bpm · somebody hums a line, and somebody knows what goes under it, and by the end there are five of them', bpm: 76, bl: 16, gain: 1.05, mix: { wood: 0.2 }, sections: [
    { name: 'ONE', bars: 8, build: () => E.play(L16.T, 'clar*1.1', { dyn: 'mf' }) },
    { name: 'TWO', bars: 8, build: () => [...E.play(L16.T, 'clar*1.0', { dyn: 'mf' }), ...E.play(two, 'vla*2.0', { dyn: 'mp' }), ...H.low(P0(), 'vcpizz', 0, { lo: 38, dyn: 'mf' })] },
    { name: 'THREE', bars: 8, build: () => [...warm(0.8), ...E.play(L16.T, 'flute*.9', { dyn: 'mf' }), ...E.play(two, 'vla*1.8', { dyn: 'mp' }), ...E.play(low, 'vc*1.0', { dyn: 'mp' })] },
    { name: 'ALL OF US', bars: 8, build: () => [...warm(), ...hum(), ...stick(), ...E.play(L16.T, 'svln*1.0 flute*.5', { dyn: 'mf' }), ...E.play(two, 'clar*.6 vla*1.4', { dyn: 'mp' }), ...E.play(low, 'vc*1.1', { dyn: 'mf' })] },
    { name: 'NOBODY WANTS TO STOP', bars: 8, build: () => { const P = prog(L16.SP.replace(/G7$/, 'Bb')); return [...H.roll(P, 'piano', 0, { lo: 36, dyn: 'mp', hold: 4, release: 1 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p' }), ...H.pad(P, 'vla', 0, { mid: 58, dyn: 'p', attack: 0.6, release: 1 }), ...stick(), ...E.play(L16.S.replace('D6.8 B5.8', 'D6.8 Bb5.8'), 'svln*1.0 vc-1*.9', { dyn: 'mf' })]; } }], loop: 1 }); }
// she goes: First Light on its own piano, and then everyone who's ever played it
{ const T = L16.T, P = () => prog(L16.TP);
  quiet('she-goes', { title: 'SHE GOES', name: 'A Really Good Apple', info: 'E-flat major · 4/4 · 72 bpm · First Light on its own piano. Then a violin, a flute, a cello, horns, all of the strings. Then the piano', bpm: 72, bl: 16, gain: 1, loop: 0, sections: [
    { name: 'ITS OWN PIANO', bars: 8, build: () => E.calm(P(), T, { who: 'piano', roll: 0 }).filter(e => e.inst === 'piano') },
    { name: 'A VIOLIN, AND A CELLO', bars: 8, build: () => [...E.calm(P(), T, { who: 'svln', roll: 0 }), ...E.play('Eb5.16 | Bb4.16 | C5.16 | C5.16 | F5.16 | F5.16 | Eb5.16 | F5.16', 'vc-1*.9', { dyn: 'mp' })] },
    { name: 'EVERYONE WHO EVER PLAYED IT', bars: 8, build: () => [...E.bed(P(), { wave: 63, soft: 1, kit: 'pulse', kv: 0.5, crash: 'mf' }), ...E.play(T, 'vln vln+1*.5 svln*.7 flute+1*.5 oboe*.5 horn-1*1.1 vc-1', {}), ...H.grand(T, P(), 0, { v: 0.8 })] },
    { name: 'BACKWARD, SO SHE CAN KEEP LOOKING', bars: 8, build: () => { const Q = prog(L16.SP); return [...E.bed(Q, { wave: 63, weight: 1, kit: 'half', crash: 'ff', organ: 1, fill: 1 }), ...E.play(L16.S, 'vln vln+1*.7 horn-1*1.2 tpt-1*.9 vc-1 flute+1*.5', {}), ...H.grand(L16.S, Q, 0, { v: 0.9 })]; } },
    { name: 'ITS OWN PIANO, AGAIN', bars: 8, bpm: 62, slow: [7 * 16, 1.5], build: () => E.calm(P(), T, { who: 'piano', roll: 0 }).filter(e => e.inst === 'piano') }] }); }
// the jump: the ember's own song (js/songs/story.js), turned over, so that where it went down it goes up
{ const A = 'Eb Cm Ab Bb Eb Gm Ab Bb', a = 'Eb5.8 F5.4 G5.4 | C6.16 | Eb5.4 Ab5.4 C6.8 | Bb5.8 D6.8 | G5.6 Bb5.2 Eb6.8 | D6.8 Bb5.4 D6.4 | C6.6 Eb6.2 Ab5.8 | Bb5.16<';
  const fall = (P, v = 1) => P.ch.flatMap((c, j) => up(c, 55 + (j % 4) * 3, 8).map((m, i) => note(c.t + i * 2, 'harp', m, 5, (0.26 + 0.03 * i) * v, { release: 1.2 })));
  quiet('the-jump', { title: 'THE JUMP', name: 'Hold On to Somebody', info: 'E-flat major · 4/4 · 100 bpm · the first ember song, the one the sword sang when he found it, turned upside down, so that it goes up', bpm: 100, bl: 16, gain: 0.95, loop: 1, sections: [
    { name: 'THE EDGE', bars: 2, bpm: 72, build: () => [...fall(prog('Eb Eb'), 0.7), ...H.pad(prog('Eb Eb'), 'vla', 0, { mid: 58, dyn: 'pp', attack: 1, release: 1 })] },
    { name: 'IT GOES UP', bars: 8, build: () => { const P = prog(A); return [...fall(P), ...H.roll(P, 'piano', 0, { lo: 33, dyn: 'mf', hold: 4, release: 0.9 }), ...H.pad(P, 'vla', 0, { mid: 58, dyn: 'p', attack: 0.6, release: 1 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mp' }), ...E.play(a, 'svln*1.1', { dyn: 'f' })]; } },
    { name: 'ALL THE WAY UP', bars: 8, build: () => { const P = prog(A); return [...fall(P, 0.8), ...E.bed(P, { wave: 64, weight: 1, kit: 'half', crash: 'ff', fill: 1 }), ...E.play(a, 'vln vln+1*.6 horn-1*1.2 tpt-1*.9 vc-1 flute+1*.5', {}), ...H.grand(a, P, 0, { v: 0.9 })]; } },
    { name: 'EMBERS', bars: 8, build: () => { const P = prog(L16.TP); return [...fall(P, 0.9), ...E.bed(P, { wave: 64, soft: 1, kit: 'pulse', kv: 0.6, crash: 'mf' }), ...E.play(L16.T, 'vln svln*.7 vc-1*1.0 horn-1*.9', {})]; } }] }); }
  // (the four that came out a little louder than the rest, measured)
  for (const [id, k] of [['elite-ninefaces', 0.88], ['boss-gate-2', 0.93], ['boss-last', 0.95], ['boss-gunnar-2', 0.97]]) SONGS[id].gain = (SONGS[id].gain || 1) * k;
})();
