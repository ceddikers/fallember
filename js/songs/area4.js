'use strict';
// AREA 4'S SONGS (docs/plan/75-area-4-enemies.md; 2026-12-24). The titles are stand-ins; the user names things. How they are put together: js/songs/a4parts.js.
//   act 1   fight-shore "Low Tide" · elite-figurehead "Bow First" · elite-captain "Never Leave Her" · elite-heron "On One Leg"
//   act 2   fight-town4 "Make Yourself at Home" · elite-nightclerk "Sign Here" · elite-bathhand "Too Hot" · elite-band "Any Requests?"
//   act 3   fight-pier "All Together, Pull" · elite-signalman "Can You See Me" · elite-stevedore "Mind Your Backs" · elite-swimmer "Cold Once You're Out"
//   bosses  boss-pilot "Mind Your Step", "Years Early" · boss-host "Dinner Is Served", "Not Before the Soup" · boss-harbourmaster "Not on the List",
//           "One Every Nine Years" · boss-tailor "One Piece", "Turn It Inside Out"
(() => {
const E = Epic, H = House, { drums, hit } = Mu, { prog } = H, S = A4Song;
// ================================================================ act 1
S.short('fight-shore', {
  title: 'FIGHT · THE DRY SEA', name: 'Low Tide', info: 'E minor with a raised sixth, then F-sharp minor · 4/4 · 138 bpm · flute and clarinet over a figure that comes in and goes out, then horns and all the strings',
  bpm: 138, up: 2, to: 6, n: ['NOBODY TOLD THE BOATS', 'LOW TIDE', 'LOW TIDE, FURTHER OUT', 'WHERE THE SEA WAS', 'A LIGHT ON THE SAND'], intro: 'Em A/C#', first: ['r.8 B4.4 E5.4 | G5.8 F#5.8<', 'flute*1.1 clar*.8'],
  A: 'Em A/C# C G/B Am Em/G F#dim7 B7', a: 'B4.6 E5.2 G5.4 F#5.4 | E5.8 C#5.4 A4.4 | C5.6 E5.2 G5.4 B5.4 | B5.8 G5.4 D5.4 | C5.4 E5.4 A5.6 G5.2 | G5.6 F#5.2 E5.8 | A5.4 C6.4 F#5.4 E5.4 | D#5.12 r.4',
  B: 'C G/B Am Em F C/E D B7', b: 'E5.6 D5.2 C5.4 G4.4 | D5.6 C5.2 B4.8 | C5.4 E5.4 A5.6 B5.2 | G5.12 E5.4 | A5.6 G5.2 F5.4 C5.4 | G5.6 F5.2 E5.8 | F#5.4 A5.4 D6.8 | D#6.8 B5.8<',
  C: 'Am Em/G F B7', c: 'C5.6 B4.2 A4.8 | B4.6 E5.2 G5.8 | A5.6 G5.2 F5.8 | F#5.8 D#5.8<', alone: 'flute', ra: 'R.....r.R...r...', rb: 'R..r..r.R..r.rr.', solo: 'flute*1.1 clar*1.1 svln*.9', all: 'vln vln+1*.5 vla-1*1.1 horn-1 flute+1*.5', wave: 66,
  // the tide: two bars in, two bars out
  own: (P, n, v) => [...H.wave(P, 0, { mid: 62, dyn: 'mf', v: 0.9 * v, pat: [0, 1, 2, 3, 4, 3, 2, 1] }), ...(n > 2 ? [hit('cym', 0, 1, 8, 'mp'), hit('cym', 0, 5, 8, 'mp')] : [])],
});
S.short('elite-figurehead', {
  title: 'ELITE · THE FIGUREHEAD', name: 'Bow First', info: 'D minor, then F minor · 6/8 · 126 bpm · horns leaning into every bar like a ship into a wave, then the whole string section over the top of it',
  bpm: 126, bl: 12, to: 5, n: ['STILL POINTING FORWARD', 'BOW FIRST', 'BOW FIRST, FULL SAIL', 'THROUGH IT', 'THE FIGURE ON THE FRONT'], intro: 'Dm A7', first: ['D4.6 A4.6 | C#5.6 A4.6', 'horn*1.2 vc*1.1'],
  A: 'Dm C/E F Gm Dm/F Bb Gm A7', a: 'D5.4 F5.2 A5.6 | G5.4 E5.2 C5.6 | F5.4 A5.2 C6.6 | Bb5.4 A5.2 G5.6 | A5.4 F5.2 D5.4 E5.2 | F5.4 D5.2 Bb4.4 D5.2 | G5.4 Bb5.2 D6.6 | C#6.6 A5.6<',
  B: 'Bb F/A Gm Dm Eb Bb/D C A7', b: 'D6.4 C6.2 Bb5.2 F5.4 | C6.4 A5.2 F5.6 | Bb5.4 A5.2 G5.2 D5.4 | A5.8 F5.4 | G5.4 Bb5.2 Eb6.6 | D6.4 Bb5.2 F5.6 | E5.4 G5.2 C6.6 | C#6.6 A5.6<',
  C: 'Gm Dm/F Eb A7', c: 'Bb5.6 A5.2 G5.4 | A5.4 F5.2 D5.6 | G5.6 F5.2 Eb5.4 | E5.6 C#5.6<', alone: 'horn', ra: 'R.....R.r.r.', rb: 'R..r.rR..r.r', solo: 'horn-1*1.3 vc-1*1.1', all: 'vln vln+1*.6 vla-1 horn-1*1.1 clar-1*.7', wave: 64,
  own: (P, n, v) => [...drums('9.....6.5.5.', 'odaiko', 0, n, { barLen: 12, v: 0.5 * v })],
});
S.short('elite-captain', {
  title: 'ELITE · THE CAPTAIN', name: 'Never Leave Her', info: 'G minor, then B-flat minor · 4/4 · 116 bpm · a stiff march for bassoon and low horns, a side drum, then all the brass going down with the ship',
  bpm: 116, to: 10, n: ['ALL HANDS', 'NEVER LEAVE HER', 'NEVER LEAVE HER, LOUDER', "I'M STILL ON IT", 'EVERYBODY ELSE GOT OFF'], intro: 'Gm D7', first: ['G4.3 A4.1 Bb4.4 D5.8 | C5.3 Bb4.1 A4.4 F#4.8', 'bassoon-1*1.4 horn-1'],
  A: 'Gm Gm D7/F# Gm Eb Bb/D Cm D7', a: 'G4.3 A4.1 Bb4.4 D5.6 C5.2 | Bb4.3 C5.1 D5.4 G5.8 | F#5.3 E5.1 D5.4 C5.6 A4.2 | Bb4.8 G4.8 | G5.3 F5.1 Eb5.4 Bb4.6 Eb5.2 | F5.6 D5.2 Bb4.8 | Eb5.4 G5.4 C6.6 Bb5.2 | A5.4 F#5.4 D5.8<',
  B: 'Eb Bb/D Cm Gm Ab Eb/G F D7', b: 'G5.6 F5.2 Eb5.4 Bb4.4 | F5.6 Eb5.2 D5.8 | Eb5.6 F5.2 G5.4 C6.4 | Bb5.12 G5.4 | C6.6 Bb5.2 Ab5.4 Eb5.4 | Bb5.6 Ab5.2 G5.8 | A5.6 G5.2 F5.4 C6.4 | C6.8 A5.4 F#5.4<',
  C: 'Cm Gm/Bb Ab D7', c: 'Eb5.6 D5.2 C5.4 G4.4 | D5.6 C5.2 Bb4.8 | C5.6 D5.2 Eb5.8 | D5.8 F#5.8<', alone: 'bassoon', ra: 'R...r...R...r.rr', rb: 'R...r.r.R.r.r.rr', solo: 'bassoon-1*1.4 horn-1*1.1 clar*.7', all: 'vln*.9 horn-1*1.1 tpt-1 tbn-2*1.1 vc-1', k0: 'march',
  own: (P, n, v) => drums('9...6.669...6.6.', 'wood', 0, n, { v: 0.3 * v }), mix: { wood: 0.3 },
});
S.short('elite-heron', {
  title: 'ELITE · THE HERON', name: 'On One Leg', info: 'B minor, then D minor · 5/4 · 138 bpm · an oboe that stops dead after its first note, then goes; five beats, and nobody can stand comfortably on five',
  bpm: 138, bl: 20, to: 2, n: ['IT HASN\'T MOVED', 'ON ONE LEG', 'ON ONE LEG, WATCHING YOU', 'AND THEN IT DOES', 'STILL WATER'], intro: 'Bm F#7', first: ['B4.2 r.18 | C#5.2 r.10 A#4.8', 'oboe*1.2 vcpizz-1*1.2'],
  A: 'Bm G D/F# A Em Bm/D G F#7', a: 'B4.2 r.2 F#4.4 B4.4 D5.8 | D5.6 B4.2 G4.12 | A4.2 r.2 F#4.4 A4.4 D5.8 | E5.6 C#5.2 A4.12 | G4.2 r.2 B4.4 E5.4 G5.8 | F#5.6 D5.2 B4.12 | G5.4 F#5.4 D5.4 B4.8 | C#5.8 A#4.12<',
  B: 'G D/F# Em Bm C G/B A F#7', b: 'B5.6 A5.2 G5.4 D5.8 | A5.6 G5.2 F#5.12 | G5.6 F#5.2 E5.4 B5.8 | F#5.14 D5.6 | E5.6 G5.2 C6.12 | B5.6 A5.2 G5.12 | C#6.6 B5.2 A5.12 | A#5.8 C#6.12<',
  C: 'Em Bm/D C F#7', c: 'G5.6 F#5.2 E5.12 | F#5.6 D5.2 B4.12 | E5.6 G5.2 C6.12 | C#6.8 A#5.12<', alone: 'oboe', ra: 'R...........R...r...', rb: 'R...r...r...R...r...', solo: 'oboe*1.3 clar*.7', all: 'vln+1 vln*.9 oboe*.9 vla*.9 vc*.9', all2: 'vln+1 vln tpt*.8 horn*.9 vla vc*.9',
});
// ================================================================ act 2
S.short('fight-town4', {
  title: 'FIGHT · THE HARBOUR TOWN', name: 'Make Yourself at Home', info: 'B-flat major, then C · 4/4 · 144 bpm · a clarinet, a piano and plucked strings that are very pleased to see you, and an answer in G minor that has locked the door',
  bpm: 144, up: 2, to: 0, n: ['COME IN, COME IN', 'MAKE YOURSELF AT HOME', 'MAKE YOURSELF AT HOME, WE INSIST', "YOU'VE ONLY JUST GOT HERE", 'THE KETTLE'], intro: 'Bb F7', first: ['Bb4.2 D5.2 F5.4 D5.2 F5.2 Bb5.4 | A5.4 G5.2 F5.2 Eb5.4 C5.4', 'clar*1.3'],
  A: 'Bb Gm Cm7 F7 Bb/D Eb C7 F7', a: 'D5.2 F5.2 Bb5.4 A5.2 Bb5.2 F5.4 | G5.2 F5.2 D5.4 Bb4.8 | Eb5.2 G5.2 C6.4 Bb5.2 C6.2 G5.4 | A5.2 G5.2 F5.4 C5.8 | D5.2 F5.2 Bb5.4 D6.4 Bb5.4 | G5.2 Bb5.2 Eb6.4 D6.4 Bb5.4 | E5.2 G5.2 C6.4 Bb5.4 G5.4 | A5.8 F5.8<',
  B: 'Gm D7/F# F C/E Eb Bb/D Cm D7', b: 'Bb5.6 A5.2 G5.4 D5.4 | C6.6 A5.2 F#5.8 | A5.6 G5.2 F5.4 C5.4 | G5.12 E5.4 | G5.6 F5.2 Eb5.4 Bb5.4 | F5.6 D5.2 Bb5.8 | Eb5.4 G5.4 C6.8 | C6.8 A5.4 F#5.4<',
  C: 'Eb Bb/D Cm F7', c: 'G5.6 F5.2 Eb5.4 Bb4.4 | F5.6 D5.2 Bb4.8 | Eb5.6 D5.2 C5.4 G5.4 | F5.8 A5.8<', alone: 'clar', ra: 'R...r...R...r...', rb: 'R..r..r.R..r..r.', solo: 'clar*1.3 svln*.8', all: 'vln vln+1*.5 clar vla-1 horn-1*.8', wave: 66,
  own: (P, n, v) => [...H.block(P, 'vcpizz', 0, '....7.......7...', { mid: 57, dyn: 'f', v: v }), ...H.block(P, 'piano', 0, '....6..5....6..5', { mid: 62, dyn: 'mf', v: v, attack: 0.002 })], mix: { vcpizz: 0.8 },
});
S.short('elite-nightclerk', {
  title: 'ELITE · THE NIGHT CLERK', name: 'Sign Here', info: 'A minor, then C minor · 4/4 · 122 bpm · a clock, a low clarinet that says each thing three times, and every light in the building coming on at once',
  bpm: 122, to: 0, n: ['PAST MIDNIGHT', 'SIGN HERE', 'SIGN HERE, AND HERE', 'YOUR KEY', 'THE LONG CORRIDOR'], intro: 'Am E7', first: ['A4.2 C5.2 E5.2 C5.2 A4.4 r.4 | G#4.2 B4.2 E5.2 B4.2 G#4.4 r.4', 'clar-1*1.4 bassoon-1'],
  A: 'Am Am/G F E7 Am/C Dm E7 Am', a: 'A4.2 C5.2 E5.2 C5.2 A4.4 r.4 | C5.2 E5.2 A5.2 E5.2 C5.4 r.4 | F5.2 E5.2 C5.2 A4.2 F5.4 r.4 | E5.2 D5.2 B4.2 G#4.2 E5.4 r.4 | C5.2 E5.2 A5.2 E5.2 C6.4 r.4 | D5.2 F5.2 A5.2 F5.2 D6.4 r.4 | B5.2 G#5.2 E5.2 D5.2 B4.4 G#4.4 | A4.12 r.4',
  B: 'F C/E Dm Am Bb F/A E7 E7', b: 'A5.6 G5.2 F5.4 C5.4 | G5.6 E5.2 C5.8 | F5.6 E5.2 D5.4 A5.4 | C6.12 A5.4 | D6.6 C6.2 Bb5.4 F5.4 | C6.6 A5.2 F5.8 | B5.6 A5.2 G#5.8 | E5.8 G#5.8<',
  C: 'Dm Am/C Bb E7', c: 'F5.6 E5.2 D5.8 | E5.6 C5.2 A4.8 | D5.6 F5.2 Bb5.8 | G#5.8 B5.8<', alone: 'clar', ra: 'R.......R.....r.', rb: 'R...r..rR...r.r.', solo: 'clar-1*1.4 bassoon-1*1.1 piano*.6', all: 'vln vla-1 clar horn-1*.8 vc-1 piano*.5',
  own: (P, n, v) => drums('9...5...7...5...', 'wood', 0, n, { v: 0.36 * v }), mix: { wood: 0.32 },
});
S.short('elite-bathhand', {
  title: 'ELITE · THE BATHS', name: 'Too Hot', info: 'F minor, then A-flat minor · 4/4 · 106 bpm · trombones and cellos coming up slowly like steam, big drums, then the lid coming off',
  bpm: 106, to: 8, n: ['RUNNING THE TAPS', 'TOO HOT', 'TOO HOT, STAY IN', 'THE LID COMES OFF', 'COLD TOWEL'], intro: 'Fm C7', first: ['F4.12 G4.4 | E4.8 G4.8', 'tbn-1*1.2 vc-1*1.2'],
  A: 'Fm Db Bbm C7 Fm/Ab Bbm C7 Fm', a: 'F4.8 Ab4.4 C5.4 | Db5.12 C5.4 | Bb4.6 C5.2 Db5.4 F5.4 | E5.12 C5.4 | Ab4.4 C5.4 F5.8 | F5.6 Eb5.2 Db5.4 Bb4.4 | C5.4 E5.4 G5.6 E5.2 | F5.12 r.4',
  B: 'Db Ab/C Bbm Fm Gb Db/F C7 C7', b: 'F5.6 Eb5.2 Db5.4 Ab4.4 | Eb5.6 C5.2 Ab5.8 | Db5.6 C5.2 Bb4.4 F5.4 | Ab5.12 F5.4 | Bb5.6 Ab5.2 Gb5.4 Db5.4 | Ab5.6 F5.2 Db6.8 | C6.6 Bb5.2 G5.8 | E5.8 G5.8<',
  C: 'Bbm Fm/Ab Gb C7', c: 'Db5.6 C5.2 Bb4.8 | C5.6 Ab4.2 F5.8 | Bb5.6 Ab5.2 Gb5.8 | G5.8 E5.8<', alone: 'horn', ra: 'R.....R.R.....r.', rb: 'R..r..R.R..r.rr.', solo: 'tbn-1*1.3 vc-1*1.2 horn-1', all: 'vln vln+1*.6 horn-1*1.1 vc-1 tbn-1', k0: 'half', k1: 'half', heart: 1,
  own: (P, n, v) => drums('9.....4.7.......', 'odaiko', 0, n, { v: 0.6 * v }),
});
// The House Band: a waltz at one speed all the way, because they are heard playing it (js/foes/band-fx.js: it follows the beat, and whoever is off the beat stops). Every note
// that is one of theirs says so (o.part), so when the drummer stops, the drum stops. The rest of the orchestra only comes in for the loud halves.
{
  const bl = 12, B = { barLen: bl }, part = (k, ev) => ev.map(e => ({ ...e, o: { ...(e.o || {}), part: k } }));
  const CH = 'Dm Dm Gm Dm Bb F/A Gm A7 Dm Dm Gm D7 Gm Dm/F A7 Dm', REEL = 'D5.4 A5.2 G5.2 F5.2 E5.2 | F5.4 D5.2 E5.2 F5.2 A5.2 | Bb5.4 G5.2 A5.2 Bb5.2 D6.2 | A5.8 F5.4 | D6.4 Bb5.2 C6.2 D6.2 Bb5.2 | C6.4 A5.2 F5.2 A5.2 C6.2 | Bb5.2 A5.2 G5.4 D5.4 | C#5.4 E5.4 A5.4 | '
    + 'D5.4 A5.2 G5.2 F5.2 E5.2 | F5.4 A5.2 G5.2 F5.2 A5.2 | Bb5.4 D6.2 C6.2 Bb5.2 G5.2 | A5.4 F#5.4 D5.4 | G5.2 A5.2 Bb5.4 D6.4 | F5.2 A5.2 D6.4 A5.4 | C#6.2 Bb5.2 A5.2 G5.2 E5.2 C#5.2 | D5.8 r.4';
  const CH2 = 'Bb F/A Eb Bb/D Gm Dm/F Eb A7', LADIES = 'F5.6 G5.2 F5.4 | A5.8 C6.4 | Bb5.6 G5.2 Eb5.4 | F5.8 D5.4 | G5.4 Bb5.4 D6.4 | D6.6 A5.2 F5.4 | G5.4 Bb5.4 Eb6.4 | E6.6 C#6.6<';
  const fiddle = (line, tr = 0, v = 1) => part('fiddle', [...E.play(line, 'svln*1.5', { tr, bl, v }), ...E.play(line, 'svln-1*.55', { tr, bl, v })]);
  const cello = (P, v = 1, bow = 0) => part('cello', [...H.drive(P, 'vcpizz', 0, 'R...o...o...', { lo: 38, dyn: 'f', v: 1.3 * v }), ...(bow ? H.low(P, 'vc', 0, { lo: 38, dyn: 'mf', v: 0.9 * v }) : [])]);
  const drum = (n, v = 1, k = 0) => part('drum', [...drums(['9...4...4.3.|9...4...4...', '9...5.3.6.4.|9..46...6.5.'][k], 'odaiko', 0, n, { ...B, v: 0.7 * v }), ...drums(['....6...6...', '..4.7.4.7.4.'][k], 'wood', 0, n, { ...B, v: 0.36 * v })]);
  const three = (ch, line, tr = 0, o = {}) => { const P = prog(ch, { tr, ...B }); return [...fiddle(line, tr, o.v), ...cello(P, o.v, o.bow), ...drum(P.bars, o.v, o.k)]; };
  const rest = (ch, line, tr, who, o = {}) => { const P = prog(ch, { tr, ...B }); return [...E.bed(P, { bl, lh: 0, riff: 'R.......r...', rv: 0.7, brass: 0, timp: 1, bow: 1, crash: 'f', ...o }), ...E.play(line, who, { tr, bl }), ...H.block(P, 'piano', 0, '....7...7...', { mid: 62, dyn: 'mf', attack: 0.002, gate: 0.8 })]; };
  SONGS['elite-band'] = E.song({
    title: 'ELITE · THE HOUSE BAND', name: 'Any Requests?', info: 'D minor, then F minor · 3/4 · 132 bpm all the way through · one fiddle, one cello and one drum; whoever loses the beat stops playing; the orchestra joins in for the loud halves',
    bpm: 132, barLen: bl, gain: 0.74, mix: { vcpizz: 0.85, wood: 0.34 },
    sections: [
      { name: 'ONE, TWO, THREE', bars: 4, build: () => { const P = prog('Dm Dm Bb A7', B); return [...drum(4), ...part('cello', H.drive(P, 'vcpizz', 0, 'R...o...o...', { lo: 38, dyn: 'f', v: 1.2 })), ...part('fiddle', E.play('r.12 | r.12 | r.4 D5.2 F5.2 Bb5.4 | A5.6 G5.2 E5.2 C#5.2', 'svln*1.4', { bl }))]; } },
      { name: 'ANY REQUESTS?', bars: 16, build: () => three(CH, REEL) },
      { name: 'ONE FOR THE LADIES', bars: 8, build: () => three(CH2, LADIES, 0, { bow: 1 }) },
      { name: 'ANY REQUESTS? LOUDER', bars: 16, build: () => [...three(CH, REEL, 0, { k: 1 }), ...rest(CH, REEL, 0, 'vln*.8 vla-1 horn-1*.8 clar*.6', { run: 'vlaspic:62:.5', kit: 'light' })] },
      { name: 'THE FIDDLE BY HIMSELF', bars: 8, build: () => { const P = prog('Gm Dm/F Bb F/A Eb Bb/D A7 A7', B); return [...fiddle('Bb5.6 A5.2 G5.4 | A5.8 F5.4 | D5.4 F5.4 Bb5.4 | A5.8 C6.4 | G5.6 Bb5.2 Eb6.4 | D6.8 Bb5.4 | A5.4 C#6.4 E6.4 | E6.6 A5.6<'), ...H.pad(P, 'vla', 0, { mid: 58, dyn: 'p', attack: 0.5, release: 0.9 }), ...cello(P, 0.6), hit('timproll', 0, 7, 0, 'mf', B)]; } },
      { name: 'EVERYBODY UP', bars: 16, build: () => [...three(CH, REEL, 3, { k: 1 }), ...rest(CH, REEL, 3, 'vln vln-1*.8 vla-1*1.1 horn-1 tpt-1*.8 clar*.7', { run: 'vlaspic:64:.7', kit: 'drive', crash: 'ff', weight: 1, brass: 0.8 })] },
      { name: 'ONE FOR THE LADIES, EVERYBODY', bars: 8, build: () => [...three(CH2, LADIES, 3, { bow: 1, k: 1 }), ...rest(CH2, LADIES, 3, E.WHO.all, { run: ['vlaspic:64:.7'], kit: 'drive', crash: 'ff', weight: 1, brass: 1, fill: 1 })] },
    ],
  });
}
// ================================================================ act 3
S.short('fight-pier', {
  title: 'FIGHT · THE LONG PIER', name: 'All Together, Pull', info: 'C minor with a raised sixth, then D minor · 6/8 · 122 bpm · a hauling song: one horn calls, everybody answers, and the weight is always on the first beat',
  bpm: 122, bl: 12, up: 2, to: 2, n: ['TAKE THE STRAIN', 'ALL TOGETHER, PULL', 'ALL TOGETHER, PULL HARDER', 'SOMETHING ON THE OTHER END', 'SLACK'], intro: 'Cm Bb', first: ['C4.4 Eb4.2 G4.6 | F4.4 D4.2 Bb3.6', 'horn*1.4 tbn'],
  A: 'Cm F/C Cm Bb Cm/Eb F Gm Cm', a: 'C5.4 Eb5.2 G5.6 | F5.2 A5.2 C6.2 A5.6 | G5.4 Eb5.2 C5.6 | D5.4 Bb4.2 F5.6 | G5.4 C6.2 Eb6.6 | C6.4 A5.2 F5.6 | D5.4 G5.2 Bb5.4 D5.2 | C5.12',
  B: 'Ab Eb/G Fm Cm Db Ab/C Bb G7', b: 'C6.4 Bb5.2 Ab5.2 Eb5.4 | Bb5.4 G5.2 Eb5.6 | Ab5.4 G5.2 F5.2 C6.4 | G5.8 Eb5.4 | F5.4 Ab5.2 Db6.6 | C6.4 Ab5.2 Eb5.6 | D5.4 F5.2 Bb5.6 | B5.6 D6.6<',
  C: 'Fm Cm/Eb Db G7', c: 'Ab5.6 G5.2 F5.4 | G5.4 Eb5.2 C5.6 | F5.6 Eb5.2 Db5.4 | D5.6 B4.6<', alone: 'horn', ra: 'R.....r.....', rb: 'R..r..R..r..', solo: 'horn-1*1.4 tbn-2', all: 'vln vln-1*.9 horn-1*1.1 vc-1 tbn-2', wave: 63,
  own: (P, n, v) => drums('9.......6...', 'odaiko', 0, n, { barLen: 12, v: 0.7 * v }),
});
S.short('elite-signalman', {
  title: 'ELITE · THE SIGNALMAN', name: 'Can You See Me', info: 'E minor, then G minor · 4/4 · 152 bpm · short, long, short: a trumpet sending one message over and over to somebody who can\'t see it',
  bpm: 152, to: 7, n: ['IS ANYBODY OUT THERE', 'CAN YOU SEE ME', 'CAN YOU SEE ME, BIGGER', 'I\'LL WAVE BOTH', 'NOTHING BACK'], intro: 'Em B7', first: ['E5.2 r.2 E5.2 r.2 E5.6 r.2 | D#5.2 r.2 D#5.2 r.2 F#5.6 r.2', 'tpt-1*1.2 clar*.7'],
  A: 'Em C Am B7 Em/G Am F#dim7 B7', a: 'E5.2 r.2 E5.2 r.2 G5.4 B5.4 | C6.2 r.2 G5.2 r.2 E5.8 | A5.2 r.2 E5.2 r.2 C6.4 A5.4 | B5.2 r.2 F#5.2 r.2 D#5.8 | G5.2 r.2 B5.2 r.2 E6.8 | C6.2 r.2 A5.2 r.2 E5.8 | A5.4 C6.4 D#6.4 C6.4 | B5.12 r.4',
  B: 'C G/B Am Em F C/E B7 B7', b: 'E6.6 D6.2 C6.4 G5.4 | D6.6 B5.2 G5.8 | C6.4 B5.4 A5.4 E5.4 | B5.12 G5.4 | A5.4 C6.4 F6.8 | E6.6 C6.2 G5.8 | D#6.6 C6.2 B5.8 | F#5.8 B5.8<',
  C: 'Am Em/G F B7', c: 'C5.6 B4.2 A4.8 | B4.6 E5.2 G5.8 | A5.6 G5.2 F5.8 | F#5.8 D#5.8<', alone: 'oboe', ra: 'R.r.R.......r...', rb: 'R..r..R.r..r..r.', solo: 'tpt-1*1.2 clar*.9', all: 'vln vln+1*.5 tpt-1 horn-1 vla-1', wave: 66,
});
S.short('elite-stevedore', {
  title: 'ELITE · THE STEVEDORE', name: 'Mind Your Backs', info: 'C minor, then E-flat minor · 4/4 · 98 bpm · tuba, trombones and cellos carrying something very heavy down a flight of stairs, and the drums are the stairs',
  bpm: 98, to: 3, n: ['TWO TO LIFT IT', 'MIND YOUR BACKS', 'MIND YOUR BACKS, COMING THROUGH', 'STACK IT HIGHER', 'TEA BREAK'], intro: 'Cm G7', first: ['C4.6 G3.2 C4.8 | B3.6 G3.2 D4.8', 'tuba-1*1.3 bassoon*1.1 tbn'],
  A: 'Cm Cm Ab G7 Cm/Eb Fm G7 Cm', a: 'C5.6 G4.2 C5.4 Eb5.4 | G5.6 F5.2 Eb5.4 C5.4 | Ab4.6 C5.2 Eb5.8 | D5.6 B4.2 G4.8 | Eb5.4 G5.4 C6.8 | Ab5.6 G5.2 F5.4 C5.4 | G5.4 F5.4 D5.4 B4.4 | C5.12 r.4',
  B: 'Ab Eb/G Fm Cm Db Ab/C G7 G7', b: 'C6.6 Bb5.2 Ab5.4 Eb5.4 | Bb5.6 G5.2 Eb5.8 | Ab5.6 G5.2 F5.4 C5.4 | G5.12 Eb5.4 | F5.6 Ab5.2 Db6.8 | C6.6 Ab5.2 Eb5.8 | D5.4 F5.4 B5.8 | G5.8 B5.8<',
  C: 'Fm Cm/Eb Db G7', c: 'Ab4.6 G4.2 F4.8 | G4.6 Eb4.2 C5.8 | F5.6 Eb5.2 Db5.8 | D5.8 B4.8<', alone: 'bassoon', ra: 'R...R...R...R.r.', rb: 'R...R.r.R...R.rr', solo: 'tuba-2*1.3 bassoon-1*1.2 tbn-1 vc-1', all: 'vln*.8 horn-1*1.1 tbn-1*1.1 tuba-2 vc-1', k0: 'half', k1: 'half',
  own: (P, n, v) => drums('9...7...9...7.5.', 'odaiko', 0, n, { v: 0.64 * v }),
});
S.short('elite-swimmer', {
  title: 'ELITE · THE SWIMMER', name: "Cold Once You're Out", info: 'B-flat minor, then D-flat minor · 4/4 · 134 bpm · long arms: every phrase reaches over the bar line and pulls, violins and horns taking it in turns, and the piano is the water',
  bpm: 134, to: 1, n: ['SHE FOLDS HER COAT', "COLD ONCE YOU'RE OUT", "COLD ONCE YOU'RE OUT, FASTER", 'ONE MORE LENGTH', 'FLOATING'], intro: 'Bbm F7', first: ['r.8 F4.4 Bb4.4 | A4.8 C5.8<', 'svln*1.3'],
  A: 'Bbm Gb Db/F Ab Ebm Bbm/Db Gb F7', a: 'F5.4 Bb5.6 Ab5.2 F5.4 | Gb5.6 F5.2 Db5.8 | F5.4 Ab5.6 Db6.2 Ab5.4 | C6.6 Bb5.2 Ab5.8 | Gb5.4 Bb5.6 Eb6.2 Bb5.4 | F5.4 Bb5.6 Db6.6 | Bb5.4 Gb5.4 Db5.4 Bb4.4 | A4.8 C5.4 F5.4',
  B: 'Gb Db/F Ebm Bbm B Gb/Bb F7 F7', b: 'Bb5.6 Ab5.2 Gb5.4 Db5.4 | Ab5.6 F5.2 Db5.8 | Gb5.6 F5.2 Eb5.4 Bb5.4 | Db6.12 Bb5.4 | Eb5.6 Gb5.2 B5.8 | Bb5.6 Gb5.2 Db5.8 | C6.6 A5.2 F5.8 | Eb5.8 A5.8<',
  C: 'Ebm Bbm/Db B F7', c: 'Gb5.6 F5.2 Eb5.8 | F5.6 Db5.2 Bb4.8 | Eb5.6 F#5.2 B4.8 | C5.8 A4.8<', alone: 'svln', ra: 'R.....r.....r...', rb: 'R..r..R...r..rr.', solo: 'svln*1.4', all: 'vln vln+1*.6 horn-1 vla-1 vc-1', wave: 65,
  own: (P, n, v) => H.roll(P, 'piano', 0, { lo: 34, dyn: 'mf', pat: [0, 1, 2, 3, 4, 3, 2, 1], hold: 3, release: 0.6, v: 0.9 * v }),
});
// ================================================================ the bosses
S.boss('boss-pilot', {
  title: 'BOSS · THE PILOT', name: 'Mind Your Step', info: 'D major, then F, First Light in D · 4/4 · 150 bpm · a flute walking on ahead with a lamp, plucked strings behind it putting their feet where it did, then everybody at a run',
  bpm: 150, key: -1, up: 3, to: 5, alone: 'flute', solo: 'flute*1.2 clar*.9', n: ['SOMEBODY WITH A LAMP', 'MIND YOUR STEP', 'MIND YOUR STEP, KEEP UP', 'SOFT IN THE MIDDLE', 'EVERY SINGLE NIGHT'], P: 'D A/C# G A7', p: 'A5.6 F#5.2 D5.8 | E5.6 C#5.2 A4.8 | B4.6 D5.2 G5.8 | E5.8 C#5.8<',
  A: 'D A/C# Bm G D/F# G Em7 A7', a: 'A5.2 F#5.2 D5.4 F#5.2 A5.6 | C#6.2 A5.2 E5.4 A5.8 | D6.2 B5.2 F#5.4 B5.2 D6.6 | B5.4 A5.4 G5.8 | A5.2 F#5.2 D5.4 A5.2 D6.6 | B5.2 G5.2 D5.4 B5.8 | G5.4 B5.4 E6.6 D6.2 | C#6.8 A5.8<',
  B: 'Bm F#m/A G D/F# Em Bm/D G A7', b: 'D6.6 C#6.2 B5.4 F#5.4 | C#6.6 B5.2 A5.8 | B5.6 A5.2 G5.4 D5.4 | A5.12 F#5.4 | G5.6 A5.2 B5.4 E6.4 | D6.6 B5.2 F#5.8 | G5.4 B5.4 D6.8 | E6.8 C#6.8<', ra: 'R..r..r.R..r..r.', rb: 'R..r..R.R..r.rr.',
  own: (P, n, v) => H.block(P, 'vcpizz', 0, '....7.......7.5.', { mid: 58, dyn: 'f', v }), mix: { vcpizz: 0.8 },
  s: { name: 'Years Early', info: 'D minor, then E minor, First Light in D · 4/4 · 164 bpm · the same tune gone minor because she has seen you breathing, and at the end the real thing, whole, in the horns', bpm: 164, tr: 0, up: 2, to0: 2, to: 4, key: -1, alone: 'flute', n: ["YOU'RE BREATHING", 'YEARS EARLY', 'BACK DOWN YOU GO', "I'M SO SORRY ABOUT THIS"],
    A: 'Dm A7/C# Bb Gm Dm/F Gm Gm/Bb A7', a: 'A5.2 F5.2 D5.4 F5.2 A5.6 | C#6.2 A5.2 E5.4 A5.8 | D6.2 Bb5.2 F5.4 Bb5.2 D6.6 | Bb5.4 A5.4 G5.8 | A5.2 F5.2 D5.4 A5.2 D6.6 | Bb5.2 G5.2 D5.4 Bb5.8 | G5.4 Bb5.4 D6.6 Bb5.2 | C#6.8 A5.8<', C: 'Gm Dm/F Bb A7', c: 'Bb5.6 A5.2 G5.8 | A5.6 F5.2 D5.8 | F5.6 D5.2 Bb5.8 | A5.8 C#6.8<' },
});
S.boss('boss-host', {
  title: 'BOSS · THE HOST', name: 'Dinner Is Served', info: 'F minor, then A-flat minor, First Light in D-flat · 3/4 · 156 bpm · a waltz for one violin and a piano with very good manners, and the whole orchestra when somebody asks to leave',
  bpm: 156, bl: 12, key: -2, up: 3, to: 8, alone: 'svln', solo: 'svln*1.3 clar*.5', n: ['SIXTY PLACES', 'DINNER IS SERVED', 'DINNER IS SERVED, SIT DOWN', 'MAY I TAKE YOUR COATS', 'NOBODY CAME'], P: 'Fm C7/E Db C7', p: 'C5.4 F5.4 Ab5.4 | G5.6 E5.6 | F5.4 Ab5.4 Db6.4 | C6.6 G5.6<',
  A: 'Fm C7/E Fm/Ab Db Bbm Fm/C C7 Fm', a: 'C5.4 F5.4 Ab5.4 | G5.6 E5.2 C5.4 | Ab5.4 C6.4 F6.4 | F6.6 Db6.2 Ab5.4 | Db6.4 Bb5.4 F5.4 | C6.4 Ab5.4 F5.4 | E5.4 G5.4 Bb5.4 | Ab5.8 r.4',
  B: 'Db Ab/C Bbm Fm Gb Db/F C7 C7', b: 'F5.4 Eb5.2 Db5.2 Ab4.4 | Eb5.4 C5.2 Ab5.6 | Db5.4 F5.2 Bb5.6 | Ab5.8 F5.4 | Bb5.4 Ab5.2 Gb5.2 Db5.4 | Ab5.4 F5.2 Db6.6 | C6.4 Bb5.2 G5.6 | E5.6 G5.6<', ra: 'R.......r...', rb: 'R...r...r.r.',
  own: (P, n, v) => H.block(P, 'piano', 0, '....7...6...', { mid: 62, dyn: 'mf', v: 1.1 * v, attack: 0.002, gate: 0.8 }),
  s: { name: 'Not Before the Soup', info: 'F-sharp minor, then A minor, First Light in D · 3/4 · 178 bpm · the same waltz, much too fast, with an organ in it; and at the end the tune he has been laying the table for', bpm: 178, tr: 1, up: 3, to0: 6, to: 9, key: -1, alone: 'svln', n: ['THE LIGHTS COME UP', 'NOT BEFORE THE SOUP', 'EVERYBODY ON THE FLOOR', "THE SOUP'S GONE COLD"], ra: 'R...r...r.r.', rb: 'R.r.r.r.r.r.', C: 'Bbm Fm/Ab Gb C7', c: 'Db5.4 F5.4 Bb5.4 | Ab5.6 F5.6 | Gb5.4 Bb5.4 Db6.4 | C6.6 E5.6<' },
});
S.boss('boss-harbourmaster', {
  title: 'BOSS · THE HARBOUR MASTER', name: 'Not on the List', info: 'G minor, then B-flat minor, First Light in E-flat · 4/4 · 128 bpm · a piano reading out a timetable, exactly on the beat, and brass to stamp it',
  bpm: 128, key: 0, up: 3, to: 10, alone: 'piano', alone2: 'vc', solo: 'piano*1.3 bassoon-1*1.1', n: ['CANCELLED', 'NOT ON THE LIST', 'NOT ON THE LIST, NEXT', 'OFF MY PIER', 'THE BOATS'], P: 'Gm D7/F# Eb D7', p: 'D5.4 G5.4 Bb5.8 | A5.6 F#5.2 D5.8 | G5.6 Bb5.2 Eb6.8 | D6.8 F#5.8<',
  A: 'Gm Cm/G D7/F# Gm Eb Cm A7 D7', a: 'D5.4 G5.4 Bb5.6 A5.2 | G5.6 Eb5.2 C5.8 | A5.6 F#5.2 D5.4 C6.4 | Bb5.12 G5.4 | G5.4 Bb5.4 Eb6.6 D6.2 | C6.6 G5.2 Eb5.8 | C#6.6 A5.2 E5.8 | D5.4 F#5.4 A5.8<',
  B: 'Eb Bb/D Cm Gm Ab Eb/G D7 D7', b: 'G5.6 F5.2 Eb5.4 Bb4.4 | F5.6 D5.2 Bb5.8 | Eb5.6 F5.2 G5.4 C6.4 | D6.12 Bb5.4 | C6.6 Bb5.2 Ab5.4 Eb5.4 | Bb5.6 G5.2 Eb6.8 | D6.6 C6.2 A5.8 | F#5.8 A5.8<', ra: 'R...r...R...r...', rb: 'R..r..r.R..r.rr.',
  own: (P, n, v) => drums('9...5...7...5...', 'wood', 0, n, { v: 0.3 * v }), mix: { wood: 0.3 },
  s: { name: 'One Every Nine Years', info: 'G minor, then A minor, First Light in E-flat · 4/4 · 104 bpm · the giant turns round: the same tune at the size he is, on the lowest brass there is, and First Light over it at the end', bpm: 104, tr: 0, up: 2, to0: 7, to: 9, key: 0, alone: 'horn', n: ['HE TURNS ROUND', 'ONE EVERY NINE YEARS', "HE'S DOING HIS BEST", 'WHAT HE HEARS'], ra: 'R.....r.R.....rr', rb: 'R...r.r.R...r.rr', C: 'Cm Gm/Bb Ab D7', c: 'Eb5.6 D5.2 C5.8 | D5.6 Bb4.2 G5.8 | C5.6 Eb5.2 Ab5.8 | A5.8 F#5.8<' },
});
S.boss('boss-tailor', {
  title: 'BOSS · THE TAILOR', name: 'One Piece', info: 'E minor, then G minor, First Light in C · 4/4 · 136 bpm · one line for one violin that never stops for breath, because it is all one thread; two short sounds, like scissors, that never quite cut it',
  bpm: 136, key: -3, up: 3, to: 7, alone: 'svln', solo: 'svln*1.4', n: ['THE THREAD', 'ONE PIECE', 'ONE PIECE, DOUBLED', 'HOLD STILL', 'WHAT IT WAS BEFORE'], P: 'Em B7/D# Em/D A7/C#', p: 'B5.6 G5.2 E5.8 | F#5.6 A5.2 B5.8 | B5.6 G5.2 E5.8 | C#5.4 E5.4 A5.8<',
  A: 'Em B7/D# Em/D A7/C# C G/B Am B7', a: 'B5.4 G5.2 E5.2 B5.4 E6.4 | D#6.4 B5.2 F#5.2 A5.8 | G5.4 E5.2 G5.2 B5.4 G5.4 | E5.4 G5.2 A5.2 C#6.8 | C6.4 G5.2 E5.2 C6.4 E6.4 | D6.4 B5.2 G5.2 D6.8 | C6.4 A5.2 E5.2 C6.4 A5.4 | B5.4 A5.2 F#5.2 D#5.8<',
  B: 'C G/B Am Em F C/E F#dim7 B7', b: 'E6.6 D6.2 C6.4 G5.4 | D6.6 C6.2 B5.8 | C6.6 B5.2 A5.4 E5.4 | G5.12 B5.4 | A5.6 C6.2 F6.8 | E6.6 C6.2 G5.8 | A5.4 C6.4 D#6.8 | D#6.8 B5.8<', ra: 'R.....r.r.......', rb: 'R..r..r.R..r.rr.',
  own: (P, n, v) => [...drums('......9.6.......', 'wood', 0, n, { v: 0.42 * v }), ...H.block(P, 'vcpizz', 0, '......7.6.......', { mid: 60, dyn: 'f', v })], mix: { wood: 0.32, vcpizz: 0.8 },
  s: { name: 'Turn It Inside Out', info: 'E minor, then F-sharp minor, First Light in E · 4/4 · 156 bpm · the thread pulled tight: the same line against itself, an organ, and First Light coming through where the seam gives', bpm: 156, tr: 0, up: 2, to0: 4, to: 6, key: 1, alone: 'svln', n: ['THE SEAM GOES', 'TURN IT INSIDE OUT', 'HOLD STILL, I SAID', 'ONE LOOSE END'], ra: 'R..r..r.R.r.r.r.', C: 'Am Em/G F B7', c: 'C6.6 B5.2 A5.8 | B5.6 G5.2 E5.8 | A5.6 G5.2 F5.8 | F#5.8 D#5.8<' },
});
})();
