'use strict';
// BOSS · THE GIANT'S HANDS (plan 54, 2026-12-19): area 3, act 2. Two tunes over the same eight chords, one for each hand.
//   RIGHT   the one that strikes: low, for trombones, horns and cellos.        LEFT   the one that writes: high, for violins and piano.
//   boss-hands    "Right and Left"   each alone, then a bar each in turn, and only at the end both at once. First Light on one violin in the slow part.
//   boss-hands-2  "Both Hands"       from half health, or one hand down: a step up and faster, the two tunes together, First Light in F with the choir.
// C minor, 132; then D minor and E minor, 156. (The titles are stand-ins; the user names things.)
(() => {
const E = Epic, H = House, { drums, hit, impact } = Mu, { prog } = H, L = E.LIGHT[16];
const CH = 'Cm Ab Fm G Cm Eb Ab,G Cm';
const RIGHT = 'C5.6 G4.2 C5.4 D5.4 | Eb5.8 C5.8 | F5.6 C5.2 Ab4.8 | G4.12 r.4 | C5.6 G4.2 C5.4 D5.4 | Eb5.6 F5.2 G5.8 | Ab5.4 C5.4 B4.4 D5.4 | C5.12 r.4';
const LEFT = 'G5.6 F5.2 Eb5.4 G5.4 | C6.6 Bb5.2 Ab5.8 | Ab5.4 G5.4 F5.8 | D6.6 C6.2 B5.8 | Eb6.6 D6.2 C6.4 G5.4 | Bb5.4 G5.4 Eb5.8 | C6.4 Eb6.4 D6.4 B5.4 | C6.16<';
const turns = (line, odd) => line.split(' | ').map((b, i) => (i % 2 === odd ? b : 'r.16')).join(' | ');
const LOW = 'horn-1 tbn-2*1.1 vc-1*1.1 vla-1*.9', HIGH = 'vln vln+1*.45 flute*.5 oboe*.5';
// five blows and a gap, like fingers coming down one at a time
const TREAD = 'R..R..R..R..R...', WALK = 'R.......R..r..r.', FIST = '9..9..9..9..9...';

const right = (tr, o = {}) => { const P = prog(CH, { tr }); return [...E.bed(P, { riff: TREAD, kit: 'drive', ...o }), ...E.play(RIGHT, o.who || LOW, { tr }), ...H.grand(RIGHT, P, 0, { tr, oct: -1, v: 0.85 }), ...drums(FIST, 'odaiko', 0, 8, { v: o.loud ? 0.6 : 0.45 })]; };
const left = (tr, o = {}) => { const P = prog(CH, { tr }); return [...E.bed(P, { riff: WALK, brass: 0, timp: 0, rv: 0.7, lh: 0, bow: 0, run: ['piano:60:.75'], wave: 60, kit: 'light', fill: true, ...o }), ...E.play(LEFT, o.who || HIGH, { tr }), ...E.play(LEFT, 'svln*.7', { tr })]; };
const both = (tr, o = {}) => { const P = prog(CH, { tr }); return [...E.bed(P, { riff: TREAD, weight: 1, kit: 'drive', fill: true, crash: 'ff', lh: 0, run: ['piano:62:.7'], ...o }), ...E.play(RIGHT, LOW + ' tpt-1*.8', { tr }), ...E.play(LEFT, HIGH + ' svln*.6', { tr }), ...H.grand(RIGHT, P, 0, { tr, oct: -2, v: 0.8 }), ...drums(FIST, 'odaiko', 0, 8, { v: 0.6 })]; };
// a bar for one, a bar for the other
const inTurn = (tr, o = {}) => {
  const P = prog(CH, { tr }), R = turns(RIGHT, 0), T = turns(LEFT, 1);
  return [...E.bed(P, { riff: TREAD, kit: 'march', fill: true, crash: 'f', lh: 0, bow: 0, ...o }), ...E.play(R, LOW + ' tpt-1*.7', { tr }), ...E.play(T, HIGH, { tr }), ...H.grand(T, P, 0, { tr, oct: -1, v: 0.9 }),
    ...[0, 2, 4, 6].flatMap(b => H.hammer(prog(CH, { tr }), 0, '9..9..9..9..9...|................', { v: 0.7 }).filter(e => e.t >= b * 16 && e.t < b * 16 + 16))];
};

SONGS['boss-hands'] = E.song({
  title: "BOSS · THE GIANT'S HANDS", name: 'Right and Left', info: 'C minor · 4/4 · 132 bpm · a low tune on horns, trombones and cellos, a high one on violins and piano, in turn and then together',
  bpm: 132, p2: 'boss-hands-2', gain: 0.82,
  sections: [
    { name: 'OVER THE EDGE', bars: 4, build: () => { const P = prog('Cm Ab Fm G'); return H.hush([...drums('9...............|9..9............|9..9..9.........|9..9..9..9..9...', 'odaiko', 0, 4, { v: 0.7 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'f', attack: 0.3 }), ...H.low(P, 'piano', 0, { lo: 28, dyn: 'f', release: 1.2 }), ...H.solo('f G5.16 | C6.8 Ab5.8 | F5.16 | D5.8 B4.8>', 0, { v: 1.1 }), hit('timproll', 1, 3, 0, 'f')], 62); } },
    { name: 'THE RIGHT HAND', bars: 8, build: () => right(0, { crash: 'f' }) },
    { name: 'THE LEFT HAND', bars: 8, build: () => left(0) },
    { name: 'EACH IN TURN', bars: 8, build: () => inTurn(0) },
    { name: 'WHAT THEY WERE HOLDING', bars: 8, bpm: 80, slow: [100, 1.5], build: () => E.calm(prog(L.TP), L.T, { heart: 1 }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 0) },
    { name: 'TOGETHER', bars: 8, build: () => both(0) },
  ],
});
SONGS['boss-hands-2'] = E.song({
  title: "BOSS · THE GIANT'S HANDS · PART 2", name: 'Both Hands', info: 'D minor, F major, then E minor · 4/4 · 156 bpm · the two tunes at once, the whole orchestra, organ, and the choir in First Light and at the end',
  bpm: 156, cut: false, gain: 0.72, rise: { bars: 2, build: () => [...Mu.rise('D2', 2), ...drums('9..9..9..9..9...|9.9.9.9.99999999', 'odaiko', 0, 2, { v: 0.6 })] },
  sections: [
    { name: 'SHUT', bars: 8, build: () => [...impact('D2', 0, { v: 1 }), ...right(2, { who: LOW + ' tpt-1', weight: 1, crash: 'ff', loud: 1 })] },
    { name: 'BOTH HANDS', bars: 8, build: () => both(2, { run: ['piano:62:.7', 'vlaspic:62:.8'] }) },
    { name: 'EACH IN TURN, FASTER', bars: 8, build: () => inTurn(2, { weight: 1, organ: 1, kit: 'drive', crash: 'ff' }) },
    { name: 'FIRST LIGHT', bars: 8, build: () => { const P = prog(L.TP, { tr: 2 }); return [...impact('F2', 0, { v: 0.8 }), ...E.bed(P, { riff: 'R..r..R.R..r..r.', brass: 0, wave: 62, weight: 1, organ: 1, kit: 'drive', fill: true, crash: 'ff' }), ...E.play(L.T, E.WHO.all.replace('tpt-1', 'tpt'), { tr: 2 }), ...H.grand(L.T, P, 0, { tr: 2, oct: -1 }), ...H.sing('ff ' + L.T, P, 0, { tr: 2, oct: -1, parts: 2, vow: 'ao' })]; } },
    { name: 'A BREATH', bars: 4, bpm: 84, slow: [60, 1.4], build: () => E.calm(prog('Dm Bb Gm A'), 'A5.6 G5.2 F5.4 A5.4 | D6.6 C6.2 Bb5.8 | Bb5.4 A5.4 G5.8 | C#6.16<', { who: 'piano', heart: 1 }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('half', 4) },
    { name: 'BOTH HANDS, HIGHER', bars: 8, build: () => { const P = prog(CH, { tr: 4 }); return [...impact('E2', 0, { v: 1 }), ...both(4, { organ: 1, run: ['piano:64:.7', 'vlaspic:63:.8'] }), ...H.sing('ff G4.16 | Ab4.16 | Ab4.16 | G4.16 | G4.16 | Bb4.16 | Ab4.8 G4.8 | G4.16<', P, 0, { tr: 4, parts: 2, vow: 'a' })]; } },
  ],
});
})();
