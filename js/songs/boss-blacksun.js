'use strict';
// BOSS · THE BLACK SUN (plan 25 section 3.3). Written again 2026-12-14 from the same two ideas. His fire is the hero's fire gone wrong, so his tune is First Light (js/songs/title.js) upside down: hers falls
// three steps and drops, his climbs three steps and leaps. And he carries seven swords, so he counts in seven: 7/8, two and two and three, until his last stage.
// Four songs, and js/music.js moves between them with the fight (docs/plan/09-music.md):
//   boss-blacksun       "Seven Swords"            on the ground. B-flat minor, 7/8, 152; the last time in C minor.
//   boss-blacksun-sky   "Over the Hills"          from Takes the Sky. E-flat minor, 7/8, 160; the last time in F minor.
//   boss-blacksun-dead  "Not a Sound"             while he lies there. Everything stops. A heart, very slow, and his tune without its last note. (As it was.)
//   boss-blacksun-2     "The Hundred-Year Flame"  from the moment he moves. B minor, 4/4, 160. The two tunes trade blows, then for four bars there's no light at all, then First Light comes back in D major with
//                                                 everybody. It climbs, and both tunes play at once in C-sharp minor.
(() => {
const E = Epic, H = House, { seq, arp, pads, drums, hit, impact, rise } = Mu, { prog } = H, L = E.LIGHT[16], L7 = E.LIGHT[14], S7 = { barLen: 14 };
const p7 = (s, tr = 0) => prog(s, { tr, barLen: 14 });
// HIS TUNE, sixteen bars. Bars 13 and 14 are First Light the right way up, for a moment
const A = 'Gb/Bb Bbm Gb F Gb/Bb Bbm Ebm F Gb Ab Bbm Ebm Cb Cb F F7';
const TUNE = 'Bb4.4 C5.2 Db5.2 Gb5.6 | F5.10 Db5.4 | Db5.4 Eb5.2 F5.2 Bb5.6 | A5.8 F5.6 | Bb4.4 C5.2 Db5.2 Gb5.6 | F5.4 Gb5.2 Ab5.2 Db6.6 | C6.2 Bb5.2 Gb5.4 Eb5.6 | F5.4 A5.4 C6.6 | '
  + 'Db6.8 Bb5.6 | C6.4 Ab5.4 Eb6.6 | Db6.8 C6.2 Bb5.4 | Gb5.4 Bb5.4 Eb6.6 | Eb6.4 Db6.2 Cb6.2 Gb5.6 | Eb6.4 Db6.2 Cb6.2 Gb5.6 | F5.8 C6.6 | A5.4 C6.4 Eb6.6^';
const ABOVE = 'Bb5.14 | Bb5.14 | Bb5.14 | A5.14 | Bb5.14 | F5.14 | Gb5.14 | A5.14 | Bb5.14 | Ab5.14 | F5.14 | Gb5.14 | Gb5.14 | Gb5.14 | A5.14 | C6.14';
const SEVEN = 'R...R...R.r.r.', SWORDS = 'R.r.R.r.R.r.rr';
const him = (tr, o) => { const P = p7(A, tr); return [...E.bed(P, { riff: SEVEN, run: 'vlaspic:62', kit: 'drive', fill: true, ...o }), ...E.play(TUNE, o.who, { tr, bl: 14 }), ...(o.keys === 0 ? [] : H.grand(TUNE, P, 0, { tr, oct: o.oct || 0, v: 0.9 })), hit('crash', 1, 8, 0, 'ff', S7)]; };
// SCALES: the length of him going by, sixteenth after sixteenth
const B = 'Bbm Bbm Cb Cb Bbm Gb Ebm F';
const WIND = { Bbm: 'Bb3 C4 Db4 C4 Db4 Eb4 F4 Eb4 F4 Gb4 F4 Eb4 Db4 C4', Cb: 'Cb4 Db4 Eb4 Db4 Eb4 Gb4 Ab4 Gb4 Eb4 Gb4 Ab4 Gb4 Eb4 Db4', Gb: 'Db4 Eb4 F4 Eb4 F4 Gb4 Bb4 Gb4 F4 Gb4 Ab4 Gb4 F4 Eb4',
  Ebm: 'Eb4 F4 Gb4 F4 Gb4 Ab4 Bb4 Ab4 Gb4 Ab4 Bb4 Ab4 Gb4 F4', F: 'F4 Gb4 A4 Gb4 A4 Bb4 C5 Bb4 A4 Bb4 C5 Db5 C5 A4' };
const coil = B.split(' ').map(c => WIND[c].split(' ').map((n, i) => n + '.1' + (i === 0 || i === 4 || i === 8 ? '^' : '')).join(' ')).join(' | ');
const MOAN = 'F5.14 | Bb5.8 F5.6 | Gb5.14 | Eb5.8 Gb5.6 | F5.8 Bb5.6 | Db6.14 | Bb5.8 Gb5.6 | A5.8 C6.6';
const scales = (tr, o = {}) => { const P = p7(B, tr); return [...E.bed(P, { riff: SWORDS, lh: 0, bow: 0, weight: 1, kit: 'drive', fill: true, ...o }), ...E.play(coil, 'vlaspic vcspic-1 vlnspic+1*.75 piano*.6', { tr, bl: 14, dyn: 'f' }), ...H.hammer(P, 0, '9...9...9.....', { v: 0.75 }), ...E.play(MOAN, 'horn-1*1.2 tpt-1 tbn-2 vln*.8', { tr, bl: 14 })]; };
SONGS['boss-blacksun'] = E.song({
  title: 'BOSS · THE BLACK SUN', name: 'Seven Swords', info: 'B-flat minor, then C minor · 7/8 · 152 bpm · horns and trombones, running strings, piano, organ, giant drums · First Light upside down · then: Over the Hills',
  bpm: 152, barLen: 14, p2: 'boss-blacksun-sky', gain: 0.82,
  sections: [
    // the swords come into the ring one at a time, and there are seven; then he says his name
    { name: 'THE RING', bars: 4, build: () => { const P = p7('Bbm Bbm Gb/Bb F'); return H.hush([...H.hammer(P, 0, '9...9...9...9.|..9...9...9...|9.............|9.9.9.9.9.9...', { v: 0.95 }), ...drums('9...9...9...9.|..9...9...9...', 'odaiko', 0, 2, { ...S7, v: 0.6 }), ...E.play('r.14 | r.14 | Bb4.4 C5.2 Db5.2 Gb5.6 | F5.14', 'horn-1*1.3 tpt-1 tbn-2*1.2 vc-2 tuba-3', { bl: 14 }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f' }), ...H.riff(P, 0, '..............|..............|R...R...R.r.r.|RRRRRRRRRRR...'), hit('gong', 1, 2, 0, 'f', S7), hit('timproll', 1, 3, 0, 'f', S7)], 53); } },
    { name: 'SEVEN SWORDS', bars: 16, build: () => him(0, { who: 'horn-1*1.2 tbn-2*1.1 tpt-1*.7 vla-1*1.2', brass: 0, keys: 0, crash: 'ff' }).concat(E.play(TUNE.split(' | ').slice(8).join(' | '), 'vln vln+1*.6', { bl: 14, bar: 8 })) },
    { name: 'SCALES', bars: 8, build: () => scales(0) },
    // whose swords they were
    { name: 'THE SEVEN BEFORE', bars: 8, bpm: 112, slow: [98, 1.4], build: () => E.calm(p7('Eb Bb/D Cm Ab Fm Bb Eb/G G7', -2), L7.T.replace('D5.14<', 'D5.8 B4.6').replace('Eb5.14>', 'Eb5.14'), { tr: -2, who: 'vc', under: ['r.14 | r.14 | r.14 | r.14 | Ab5.14 | Bb5.14 | Bb5.8 Eb6.6 | D6.14<', 'svln', 0] }) },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 0, { bl: 14 }) },
    { name: 'ALL OF HIM', bars: 16, build: () => him(2, { who: E.WHO.all, riff: SWORDS, weight: 1, organ: 1, crash: 'ff', run: ['vlaspic:64', 'vlnspic:74:.5'] }) },
  ],
});

// ---------------------------------------------------------------- in the air: the drums are his body beating, and the violins are over everybody
const D = 'Bbm Bbm Gb Gb Ebm Ebm F F';
// down the scale from a height, two bars at a time, and something lands
const fall = (bar, hi) => { const sc = [0, 2, 3, 5, 7, 8, 11], out = []; for (let i = 0; i < 26; i++) { const k = 27 - i; out.push({ t: bar * 14 + i, inst: i < 12 ? 'vlnspic' : i < 20 ? 'vlaspic' : 'vcspic', m: hi - 48 + 12 * Math.floor(k / 7) + sc[k % 7], len: 1.4, v: 0.7 + 0.45 * i / 26, swell: 0, o: {} }); } return out; };
const hills = (tr, o) => [...him(tr, { ...o, riff: SEVEN, weight: 1, oct: 1 }), ...E.play(ABOVE, 'vln+1 flute+1*.6', { tr, bl: 14, dyn: 'f' })];
SONGS['boss-blacksun-sky'] = E.song({
  title: 'BOSS · THE BLACK SUN · IN THE AIR', name: 'Over the Hills', info: 'E-flat minor, then F minor · 7/8 · 160 bpm · violins high up, horns, running strings, organ, his body beating on the drums · then: Not a Sound, and The Hundred-Year Flame',
  bpm: 160, barLen: 14, cut: false, p2: 'boss-blacksun-2', gain: 0.84, rise: { bars: 2, build: () => rise('Eb2', 2, S7) },
  sections: [
    { name: 'OFF THE GROUND', bars: 1, build: () => { const P = p7('Bbm', 5); return [...impact('Eb2', 0, { ...S7, v: 1.1 }), ...H.sing('ff F4.14', P, 0, { tr: 5, parts: 3, vow: 'a' }), ...H.riff(P, 0, 'R...R.r.RRRRRR'), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'ff' })]; } },
    { name: 'OVER THE HILLS', bars: 16, build: () => hills(-7, { who: 'horn*1.1 tbn-1 tpt*.9 vla*1.2', crash: 'ff' }) },
    // each of these is something coming down
    { name: 'LOOK UP', bars: 8, build: () => { const P = p7(D, 5), hi = Mu.midi('Bb5') + 5; return [...[0, 2, 4, 6].flatMap((b, i) => [...fall(b, hi - [0, 4, 7, 5][i]), hit('timproll', 1, b, 0, 'f', S7)]), ...E.bed(P, { riff: SWORDS, lh: 0, bow: 0, weight: 1, organ: 1, kit: 'drive', fill: true, crash: 'ff' }), ...H.hammer(P, 0, '9...9...9.....|9.............', { v: 0.85 }), ...E.play('Bb4.14 | F5.14 | Bb4.14 | Gb5.14 | Gb4.14 | Bb5.14 | A4.14 | C6.14', 'horn-1*1.2 tbn-2 tpt-1 vln*.9 vla*1.1', { tr: 5, bl: 14 }), ...[2, 4, 6].flatMap(b => [hit('crash', 0, b, 0, 'ff', S7), hit('gong', 0, b, 0, 'mf', S7)])]; } },
    // and the party under him, looking up
    { name: 'STILL STANDING', bars: 8, build: () => { const P = p7(L7.TP, -9 + 12); return [...E.bed(P, { riff: SEVEN, brass: 0, wave: 64, weight: 1, kit: 'half', fill: true, crash: 'ff' }), ...E.play(L7.T, 'horn-1*1.1 tpt-1*.9 vln vla-1*1.2 flute*.8 vc-1', { tr: 3, bl: 14 }), ...H.grand(L7.T, P, 0, { tr: 3, oct: -1 })]; } },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('half', 5, { bl: 14 }) },
    { name: 'OVER THE HILLS, HIGHER', bars: 16, build: () => hills(-5, { who: 'horn*1.1 tbn-1 tpt vla*1.2 oboe', organ: 1, crash: 'ff', run: ['vlaspic:64', 'vlnspic:74:.6'] }) },
  ],
});

// ---------------------------------------------------------------- lying there. Bars of one beat, so he can get up on any of them
const ONE = { barLen: 4 };
SONGS['boss-blacksun-dead'] = {
  title: 'BOSS · THE BLACK SUN · LYING THERE', name: 'Not a Sound', info: 'B minor · 56 bpm · a slow heart, a low breath, three notes on a harp where his tune has four · then: The Hundred-Year Flame',
  bpm: 56, barLen: 4, loop: 0, hard: true, cut: true, out: 0.6, p2: 'boss-blacksun-2', mix: { cb: 0.34, bdrum: 0.5, harp: 0.34, gmoohs: 0.26, vctrem: 0.18, organped: 0.24, gmtubes: 0.2 }, gain: 1.7,
  sections: [
    { name: 'NOT A SOUND', bars: 32, build: () => [
      ...drums('7..4|....|....|....', 'bdrum', 0, 32, { ...ONE, v: 0.7 }),
      ...[0, 32, 64, 96].flatMap(t => seq('pp B1+F#2.14< B1+F#2.16>', 'cb', 0, { ...ONE, oct: 1, attack: 1, release: 1.2 }).map(e => ({ ...e, t: e.t + t }))), ...seq('pp B1.128', 'organped', 0, { ...ONE, attack: 2, release: 2 }),
      // (his three steps up, and no fourth)
      ...seq('r.20 mp B3.4 C#4.2 D4.6 r.32 B3.4 C#4.2 D4.6 r.24 D4.4 E4.2 F#4.18', 'harp', 0, { ...ONE, release: 2.5 }),
      ...seq('r.64 ppp B3+D4.30< r.2 C4+E4.30>', 'gmoohs', 0, { ...ONE, attack: 1.5, release: 2 }), ...seq('r.104 pp F#3+G3.24<', 'vctrem', 0, { ...ONE, attack: 1 }), ...seq('r.56 pp B3.8', 'gmtubes', 0, { ...ONE, release: 3 }),
    ] },
  ],
};

// ---------------------------------------------------------------- the last stage: straight fours, and nothing held back
const E1 = 'G/B Bm G F# G/B A/C# Em/G F#7', FLAME = 'B4.4 C#5.2 D5.2 G5.8 | F#5.10 D5.6 | D5.4 E5.2 F#5.2 B5.8 | A#5.8 F#5.4 C#5.4 | B4.4 C#5.2 D5.2 G5.8 | E5.4 C#5.4 E5.4 A5.4 | B5.4 G5.4 E5.8 | F#5.4 A#5.4 C#6.8^';
const WAR = 'R.rrR.r.R.rrR.rr';
const flame = (tr, o) => { const P = prog(E1, { tr }); return [...E.bed(P, { riff: WAR, run: 'vlaspic:62', weight: 1, organ: 1, kit: 'drive', fill: true, ...o }), ...E.play(FLAME, o.who, { tr }), ...H.grand(FLAME, P, 0, { tr, oct: o.oct || 0 })]; };
// his, then ours; then half a bar each; then both at once, and neither gives way
const E2 = 'G/B Bm G D/F# G/B C G F#', HIS = 'B4.4 C#5.2 D5.2 G5.8 | r.16 | D5.4 E5.2 F#5.2 B5.8 | r.16 | B4.2 C#5.1 D5.1 G5.4 r.8 | E5.2 F#5.1 G5.1 C6.4 r.8 | B4.4 C#5.2 D5.2 G5.8 | A#4.4 C#5.4 F#5.8';
const OURS = 'r.16 | D6.4 C#6.2 B5.2 F#5.8 | r.16 | F#5.4 E5.2 D5.2 A5.8 | r.8 D6.2 C#6.1 B5.1 G5.4 | r.8 E6.2 D6.1 C6.1 G5.4 | D6.4 C#6.2 B5.2 G5.8 | C#6.8 A#5.8';
const two = (tr, o = {}) => { const P = prog(E2, { tr }); return [...E.bed(P, { riff: 'R...r...R..R..r.', run: 'vlaspic:62', weight: 1, kit: 'drive', fill: true, crash: 'ff', ...o }), ...H.hammer(P, 0, '9...............|9...............|9...............|9...............|9.......9.......', { v: 0.8 }), ...E.play(HIS, 'horn-1*1.1 tbn-2*1.3 tuba-3*1.1 vc-2 piano-2 piano-1*.8', { tr }), ...E.play(OURS, 'vln*1.1 vln-1*.8 tpt-1*1.2 flute*.8 oboe-1*.6 piano', { tr })]; };
// both at once, all the way: his is the bass's and the brass's, First Light is on top
const HOME = 'F#5.4 E5.2 D5.2 A5.8 | F#5.8 D5.8 | D6.4 C#6.2 B5.2 F#5.8 | C#6.8 A#5.8 | F#5.4 E5.2 D5.2 B5.8 | C#6.4 D6.2 E6.2 A5.8 | G5.8 B5.8 | C#6.16<';
SONGS['boss-blacksun-2'] = E.song({
  title: 'BOSS · THE BLACK SUN · THE LAST STAGE', name: 'The Hundred-Year Flame', info: 'B minor, D major, then C-sharp minor · 4/4 · 160 bpm · all the brass, running strings, organ, piano, giant drums, choir in three places · his tune and First Light against each other',
  bpm: 160, cut: false, gain: 0.68, rise: { bars: 2, build: () => rise('B1', 2) },
  sections: [
    { name: 'HE WAS AWAKE', bars: 2, build: () => { const P = prog('Bm C,F#'); return H.hush([...impact('B1', 0, { v: 1.2 }), ...H.sing('ff D5.16 | E5.8 C#5.8', P, 0, { parts: 3, vow: 'a' }), ...H.riff(P, 0, 'R...............|R..R..R.RRRRRRRR'), ...H.low(P, 'organped', 0, { lo: 26, dyn: 'ff' }), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'ff', release: 0.2 }), hit('timproll', 1, 1, 0, 'ff')], 30); } },
    { name: 'HUNDRED-YEAR FLAME', bars: 8, build: () => flame(0, { who: E.WHO.brass + ' tuba-3 vla-1*1.2 vln*.9', crash: 'ff', oct: -1 }) },
    { name: 'TWO FIRES', bars: 8, build: () => two(0) },
    { name: 'HUNDRED-YEAR FLAME, ALL OF IT', bars: 8, build: () => flame(0, { who: E.WHO.strings + ' horn-1 tbn-2*.9 tpt-1', crash: 'ff', run: ['vlaspic:62', 'vlnspic:73:.6'] }) },
    // and for a moment there is no light at all
    { name: 'ECLIPSE', bars: 4, bpm: 84, slow: [48, 1.6], build: () => { const P = prog('Bm G Em F#'); return [...H.low(P, 'organped', 0, { lo: 26, dyn: 'f', attack: 0.3 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mf', attack: 0.3 }), ...H.pad(P, 'vctrem', 0, { mid: 50, dyn: 'p', swell: 1, attack: 0.6 }), ...H.solo('f F#5.4 E5.2 D5.2 A4.8 | r.16 | G5.4 F#5.2 E5.2 B4.8 | C#5.16<', 0), ...drums('9..6............', 'odaiko', 0, 4, { v: 0.5 }), hit('gong', 0, 0, 0, 'f'), hit('timproll', 1, 3, 0, 'f'), hit('cym', 1, 3, 0, 'f')]; } },
    { name: 'FIRST LIGHT', bars: 8, build: () => { const P = prog(L.TP, { tr: -1 }); return [...impact('D2', 0, { v: 1 }), ...E.bed(P, { riff: 'R..r..R.R..r..r.', brass: 0, wave: 65, weight: 1, organ: 1, kit: 'drive', fill: true, crash: 'ff' }), ...E.play(L.T, E.WHO.all, { tr: -1 }), ...H.grand(L.T, P, 0, { tr: -1 }), ...H.sing('ff ' + L.T, P, 0, { tr: -1, parts: 2, vow: 'ao' })]; } },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('half', 1) },
    { name: 'BOTH FIRES', bars: 8, build: () => [...flame(2, { who: E.WHO.brass + ' horn-1 vc-1 tuba-3', crash: 'ff', oct: -1 }), ...E.play(HOME, 'vln*1.1 vln-1 flute*.9 oboe-1*.8 piano', { tr: 2 }), ...H.sing('ff B4.16 | B4.16 | B4.8 D5.8 | C#5.16 | B4.8 D5.8 | C#5.8 E5.8 | E5.16 | F#5.8 E5.8', prog(E1, { tr: 2 }), 0, { tr: 2, parts: 2, vow: 'ao' }), hit('gong', 1, 0, 0, 'f')] },
    { name: 'TWO FIRES, HIGHER', bars: 8, build: () => two(2, { organ: 1 }) },
  ],
});
})();
