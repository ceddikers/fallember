'use strict';
// BOSS · THE STRANGER, fight 2 (plan 54, section 3): area 3, act 3. Written 2026-12-22. The titles are stand-ins; the user names things.
// His tune (js/songs/boss-stranger.js) is First Light with its third and its sixth a half step flat. In Her Song, Wrong he rings one of Celestia's songs with one note a half step
// flat. So the whole fight is about one note: when she sings it right, his tune in the major is First Light again.
//   boss-stranger2       "Carefully"          His waltz again, F minor then G minor, 3/4, 138. Strings and low drums and nobody else: no piano, no bells, no brass. One violin has the tune, low, then high,
//                        then all of them. The basses walk under it the whole time. First Light whole, in A flat, on the one violin in the slow part.
//   boss-stranger2-all   "Every One of Them"  From his own sword coming out of the floor. C minor then D minor, 4/4, 152: the waltz isn't a dance any more, but its threes are still in the low rhythm (BLADES).
//                        ONE AFTER ANOTHER: seven bars, seven players, a chord higher each. First Light on the piano, back in three, in the slow part.
//   boss-stranger2-sung  "The Right Note"     From her answer. D major (the key her lantern rings in) then E major. HIS is his tune with the notes put right; HERS is her songs: Vigil's five notes (1 3 5 3 8),
//                        Benediction's four (8 5 3 5), Mending Light's three (1 3 5), each on the chord it stands over. She moves where he holds, so both are played whole. Then First Light with the choir, and her over it.
//   truth                "Her Voice"          The scene after. First Light on the concert grand, E-flat, 58, a phrase and then a bar of nothing. Strings from the seventeenth bar.
// Between them: each waits for the bar line, then one bar of rise (a bar of three into the second song, so the blow comes 1.3 to 2.6 s after the sword is out: before the first of the seven lands).
// The slow parts are a whole number of the song's own bars long, so that bar lines stay where js/score.js looks for them.
(() => {
const E = Epic, H = House, { midi, seq, drums, hit, impact } = Mu, { prog } = H, L = E.LIGHT[16], L3 = E.LIGHT[12], B = { barLen: 12 };

// ---------------------------------------------------------------- 1, the waltz on strings
const A = 'Fm Ab/C Bbm C7 Fm Db Gb C7', W = 'Ab5.6 G5.2 F5.4 | C5.4 B4.4 C5.4 | Db5.6 C5.2 Bb4.4 | E5.8 C5.4 | F5.4 Ab5.4 C6.4 | Db6.6 C6.2 Ab5.4 | Gb5.6 F5.2 Db5.4 | E5.6 G5.2 Bb5.4';
const M = 'Db Eb/Db Bbm Fm/C Gb Db/F C7sus C7', MT = 'Ab5.12 | G5.8 F5.4 | F5.12 | C5.12 | Db5.12 | F5.8 Ab5.4 | G5.12 | E5.6 C6.6';
const M2 = M.replace('C7sus C7', 'Bb7sus Bb7'), MT2 = MT.replace('G5.12 | E5.6 C6.6', 'F5.12 | D5.6 Bb5.6');          // (the last time, a step up: its end is the door back to F minor)
// what goes against the tune: long notes, coming down
const SLIDE = 'C5.12 | Eb5.12 | Db5.6 F5.6 | Bb4.12 | Ab4.12 | Ab4.6 F4.6 | Bb4.12 | G4.6 E4.6';
const strings = list => list.filter(e => !/^(piano|horn|hornstac|tpt|tptstac|tbn|tbnstac|tuba|tubastac|organ|organped|flute)$/.test(e.inst));
const WALK = 'R.....r...r.', TURN = 'R...r.r.R.r.';
// two short bows from everybody at the end of a line: the steel under the good manners
const touch = (P, v) => H.hammer(P, 0, '............|............|............|9..6........', { v });
const waltz = (tr, who, o = {}) => { const P = prog(A, { tr, ...B }); return strings([
  ...E.bed(P, { riff: WALK, rv: 1.9, brass: 0, timp: 0, lh: 0, bow: 0, wave: 60, kit: 'pulse', kv: 2.4, crash: 0, ...o }), ...who(P), ...E.play(SLIDE, o.slide || 'vc-1*1.8', { tr, bl: 12, dyn: 'f' }), ...touch(P, o.touch || 0.5),
]); };
const held = (tr, o = {}) => { const P = prog(o.end ? M2 : M, { tr, ...B }), t = o.end ? MT2 : MT; return strings([
  ...E.bed(P, { riff: TURN, rv: 1.5, brass: 0, lh: 0, run: 'vlaspic:62:1.5', kit: 'light', kv: 1.5, fill: true, crash: 'mf', ...o }), ...E.play(t, 'vln vln+1*.6 vla-1*1.2 vc-1*1.1', { tr, bl: 12 }), ...H.solo('ff ' + t, 0, { ...B, tr, v: 0.8 }),
]); };
SONGS['boss-stranger2'] = E.song({
  title: 'BOSS · THE STRANGER · FIGHT 2', name: 'Carefully', info: 'F minor, then G minor · 3/4 · 138 bpm · his waltz on one violin and the strings, with low drums under it · then: Every One of Them',
  bpm: 138, barLen: 12, p2: 'boss-stranger2-all', gain: 0.7,
  sections: [
    { name: 'HE THANKS THEM', bars: 4, bpm: 92, slow: [24, 5 / 3], build: () => { const P = prog('Fm Db Bbm C7', B); return H.hush([...H.solo('f Ab4.6 G4.2 F4.4 | C5.12 | Db5.6 C5.2 Bb4.4 | G4.6 E5.6<', 0, { ...B, v: 1.4 }), ...H.pad(P, 'vla', 0, { mid: 55, dyn: 'p', attack: 0.6, release: 0.9 }).filter(e => e.t >= 12), ...H.low(P, 'vc', 0, { lo: 36, dyn: 'mp', attack: 0.5 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mp', attack: 0.5 }), hit('timproll', 0, 3, 0, 'mp', B), hit('cym', 0, 3, 0, 'mp', B)], 46); } },
    { name: 'CAREFULLY', bars: 8, build: () => waltz(0, () => H.solo('ff ' + W, 0, { ...B, oct: -1, v: 1.25 })) },
    { name: 'THE SAME, HIGHER UP', bars: 8, build: () => waltz(0, () => H.solo('ff ' + W, 0, { ...B, v: 1.15 }), { kit: 'light', kv: 1.8, fill: true, run: 'vlaspic:60:1.6', rv: 2 }) },
    { name: 'ALL THE STRINGS', bars: 8, build: () => waltz(0, () => [...E.play(W, 'vln vln-1*.8 vla-1*1.2', { bl: 12 }), ...H.solo('f ' + SLIDE, 0, { ...B, oct: 1, v: 0.9 })], { kit: 'drive', kv: 1.3, crash: 'f', timp: 1, rv: 1.6, run: 'vlaspic:62:1.6', wave: 0, bow: 1, touch: 0.8 }) },
    { name: 'THE MOTIF, HELD', bars: 8, build: () => held(0) },
    // First Light, whole, on the one violin. The cello comes up to meet it
    { name: 'NOBODY ELSE', bars: 8, bpm: 92, slow: [72, 5 / 3], build: () => { const P = prog('Eb Bb Cm Ab Fm Bb Eb/G G7', { tr: 5, ...B }); return [
      ...H.solo('f ' + L3.T.replace('D5.12<', 'D5.6 B4.6'), 0, { ...B, tr: 5, v: 1.3 }), ...H.solo('mf Eb5.12 | F5.12 | Eb5.12 | C5.12 | C5.12 | F5.12 | Eb5.12 | F5.12', 0, { ...B, tr: 5, oct: -2, inst: 'vc', v: 1.4 }), ...H.wave(P, 0, { mid: 56, dyn: 'p', pat: [0, 1, 2, 3, 2, 1], v: 1.1 }),
      ...H.pad(P, 'vln', 0, { mid: 64, dyn: 'pp', attack: 0.7, release: 1 }).filter(e => e.t >= 48), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mp', attack: 0.5, release: 1 }), ...drums('9..6........', 'odaiko', 0, 8, { ...B, v: 0.4 }), hit('timproll', 0, 7, 0, 'mf', B)]; } },
    { name: 'THE CLIMB', bars: 8, build: () => strings(E.climb('eight', 7, { bl: 12 })) },
    { name: 'ALL THE STRINGS, HIGHER', bars: 8, build: () => waltz(2, () => [...E.play(W, 'vln vln-1*.9 vla-1*1.3', { tr: 2, bl: 12 }), ...H.solo('ff ' + SLIDE, 0, { ...B, tr: 2, oct: 1, v: 1 })], { kit: 'drive', kv: 1.3, crash: 'ff', timp: 1, rv: 1.5, riff: TURN, run: ['vlaspic:63:1.5', 'vlnspic:72:.8'], wave: 0, bow: 1, touch: 0.9 }) },
    { name: 'THE MOTIF, HELD, HIGHER', bars: 8, build: () => held(2, { end: 1, kit: 'drive', kv: 1.2, crash: 'f' }) },
  ],
});

// ---------------------------------------------------------------- 2, all seven
const C2 = 'Cm Eb/G Fm G7 Cm Ab Db G7', HIS2 = 'Eb5.6 D5.2 C5.8 | G4.4 F#4.4 G4.8 | Ab5.6 G5.2 F5.4 C5.4 | B4.12 D5.4 | C5.4 Eb5.4 G5.8 | Ab5.6 G5.2 Eb5.4 C6.4 | Db6.6 C6.2 Ab5.4 F5.4 | G5.8 B5.8';
const LONG = 'G4.16 | Bb4.16 | C5.8 Ab4.8 | F4.8 G4.8 | G4.8 Eb4.8 | Eb4.8 Ab4.8 | F4.16 | D4.8 F4.8';
const HC = 'Ab Bb/Ab Fm Cm/G Db Ab/C G7sus G7', HT = 'Eb5.16 | D5.12 C5.4 | C5.12 Ab4.4 | G4.16 | Ab4.12 Db5.4 | C5.8 Eb5.8 | D5.12 C5.4 | B4.8 G5.8';
const HCE = HC.replace('G7sus G7', 'F7sus F7'), HTE = HT.replace('D5.12 C5.4 | B4.8 G5.8', 'Eb5.12 C5.4 | A4.8 F5.8');          // (in D minor: ends on G7, back to C minor)
const BLADES = 'R..r..R..r..R.r.', DEEP = '9.....9.....9...';          // threes, four of them, and a beat to turn round in
const his = (tr, who, o = {}) => { const P = prog(C2, { tr }); return [...E.bed(P, { riff: BLADES, lh: 0, run: ['piano:62:.7'], kit: 'drive', crash: 'f', ...o }), ...E.play(HIS2, who, { tr }), ...drums(DEEP, 'odaiko', 0, 8, { v: 0.45 }), ...(o.low ? E.play(HIS2.replace('G4.4 F#4.4 G4.8', 'G4.16'), 'tbn-2', { tr }) : []), ...(o.long ? E.play(LONG, o.long, { tr, dyn: 'f' }) : [])]; };
const hold = (tr, who, o = {}) => { const c = o.end ? HCE : HC, t = o.end ? HTE : HT, P = prog(c, { tr }); return [...E.bed(P, { riff: BLADES, lh: 0, run: ['piano:64:.7', 'vlaspic:62'], weight: 1, kit: 'drive', fill: true, crash: 'ff', ...o }), ...E.play(t, who, { tr }), ...H.grand(t, P, 0, { tr, oct: -1 }), ...drums(DEEP, 'odaiko', 0, 8, { v: 0.45 })]; };
// seven bars, a sword to a bar, each player taking First Light's four notes on a chord higher than the last; and in the eighth all of them
const SEVEN = 'Cm Db Eb Fm Gm Ab Bdim7 G7', CALLS = ['Eb5.4 D5.2 C5.2 G4.8', 'F5.4 Eb5.2 Db5.2 Ab4.8', 'G5.4 F5.2 Eb5.2 Bb4.8', 'Ab5.4 G5.2 F5.2 C5.8', 'Bb5.4 A5.2 G5.2 D5.8', 'C6.4 Bb5.2 Ab5.2 Eb5.8', 'D6.4 C6.2 B5.2 F5.8'];
const TAKES = ['vc-1*1.3 cb-2 bassoon-1', 'tbn-1*1.1 tuba-2', 'vla-1*1.6 clar-1*.8', 'horn-1*1.3', 'tpt-1*1.4', 'vln*1.1 oboe*.8', 'vln-1 vln*1.1 flute*.8 horn-1 tpt-1 tbn-2'];
const oneByOne = () => { const P = prog(SEVEN); return H.hush([
  ...E.bed(P, { riff: BLADES, lh: 0, bow: 0, run: ['piano:62:.7', 'vlaspic:62:.7'], kit: 'march', crash: 'f' }), ...CALLS.flatMap((c, i) => E.play(c, TAKES[i], { bar: i })), ...E.play('G5.16', 'vln vln-1 horn-1 tpt-1 tbn-2 vc-1', { bar: 7 }),
  ...H.hammer(P, 0, '9...............', { v: 0.8 }).filter(e => e.t < 112), ...H.hammer(prog('G7'), 7, '9..9..9..9..9.9.', { v: 0.85 }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f' }).filter(e => e.t >= 64), ...drums('4.4.5.5.66778899', 'snare', 7, 1, { v: 0.5 }), hit('timproll', 1, 7, 0, 'f'),
], 126); };
SONGS['boss-stranger2-all'] = E.song({
  title: 'BOSS · THE STRANGER · FIGHT 2 · FROM THE HALF', name: 'Every One of Them', info: 'C minor, then D minor · 4/4 · 152 bpm · his tune opened up, the whole orchestra on one low rhythm, piano, organ, choir in three places · then: The Right Note',
  bpm: 152, cut: false, p2: 'boss-stranger2-sung', gain: 0.7,
  rise: { bars: 1, barLen: 12, build: () => [...Mu.rise('C2', 1, B), ...drums('9..9..9.9999', 'odaiko', 0, 1, { ...B, v: 0.6 }), hit('timproll', 1, 0, 0, 'f', B)] },
  sections: [
    { name: 'EVERY ONE OF THEM', bars: 4, build: () => { const P = prog('Cm Cm/G Db G7'), N = 'Eb5.8 D5.8 | C5.8 G4.8 | F5.8 Ab5.8 | G5.8 B5.8<'; return H.hush([...impact('C2', 0, { v: 1.2 }), ...H.sing('ff G5.16 | G5.16', prog('Cm Cm'), 0, { parts: 3, vow: 'a' }), ...E.bed(P, { riff: BLADES, lh: 0, weight: 1, organ: 1, run: ['piano:62:.7', 'vlaspic:62'], kit: 'march', fill: true, crash: 'ff' }),
      ...E.play(N, 'vln vln-1 vla-1*1.2 horn-1*1.1 tpt-1 vc-1 tbn-2'), ...H.hammer(P, 0, '9.....9.....9...', { v: 0.85 })], 60); } },
    { name: 'HIS TUNE', bars: 8, build: () => his(0, 'horn-1*1.3 tpt-1*1.2 vla-1*1.4 vc-1*1.2 vln-1', { low: 1, run: ['piano:62:.7', 'vlaspic:62:.8'], weight: 1 }) },
    { name: 'HIS TUNE, OPENED UP', bars: 8, build: () => [...his(0, 'vln*1.1 vln-1*.8 flute*.7 oboe*.6', { long: 'horn*1.1 vc-1 tbn-1*.7', run: ['piano:62:.6', 'vlaspic:62'], fill: true }), ...H.grand(HIS2, prog(C2), 0, { oct: -1, v: 0.9 })] },
    { name: 'ONE AFTER ANOTHER', bars: 8, build: oneByOne },
    { name: 'THE MOTIF, HELD', bars: 8, build: () => hold(0, 'vln vln+1*.8 vla-1*1.1 horn-1*1.1 tpt-1*.8 vc-1') },
    // three beats again, for as long as nobody is hurt: First Light on the piano, and his violin comes in over the end of it
    { name: 'THE WALTZ, BY ITSELF', bars: 8, barLen: 12, bpm: 95, slow: [80, 1.5], build: () => [...E.calm(prog(L3.TP, B), L3.T, { who: 'piano', heart: 1, under: ['Eb5.12 | D5.12 | Eb5.12 | C5.12 | C5.12 | D5.12 | Eb5.12 | D5.12', 'vc', -1] }), ...H.solo('mf C6.8 Ab5.4 | Bb5.12 | Bb5.8 Eb6.4 | D6.12<', 4, { ...B, v: 1.1 })] },
    { name: 'THE CLIMB', bars: 8, build: () => [...E.climb('eight', 2), ...H.sing('ff G5.8 Bb5.8 | A5.8 C6.8 | B5.12< r.4', prog('Eb F G', { tr: 2 }), 5, { tr: 2, oct: -1, parts: 2, vow: 'a' })] },
    { name: 'HIS TUNE, IN D MINOR', bars: 8, build: () => [...impact('D2', 0, { v: 0.9 }), ...his(2, 'vln*1.1 vln-1*.8 flute*.8 oboe*.7 vla-1*1.2 horn-1*1.1 tpt-1 vc-1', { low: 1, weight: 1, organ: 1, crash: 'ff', run: ['piano:64:.7', 'vlaspic:63'] }), ...H.grand(HIS2, prog(C2, { tr: 2 }), 0, { tr: 2, oct: -1 })] },
    { name: 'THE MOTIF, SHOUTED', bars: 8, build: () => [...hold(2, 'vln vln+1*.8 flute+1*.6 oboe*.7 vla-1*1.2 horn-1*1.1 tpt-1 tbn-2 vc-1', { end: 1, organ: 1 }), ...H.sing('ff ' + HTE, prog(HCE, { tr: 2 }), 0, { tr: 2, parts: 2, vow: 'ao' }), hit('gong', 1, 0, 0, 'f')] },
  ],
});

// ---------------------------------------------------------------- 3, both songs
// written in C. HIS: his tune with the third and the sixth put right. HERS: her songs
const C3 = 'C Em F G Am7 F Dm7 G7', HIS = 'E5.6 D5.2 C5.8 | G4.4 F#4.4 G4.8 | A5.6 G5.2 F5.4 C5.4 | B4.12 D5.4 | C5.4 E5.4 G5.8 | A5.6 G5.2 E5.4 C6.4 | D6.6 C6.2 A5.4 F5.4 | G5.8 B5.8';
const HERS = 'C5.4 E5.4 G5.2 E5.2 C6.4 | B5.8 G5.2 E5.2 G5.4 | A5.4 C6.8 A5.4 | G5.4 B5.4 D6.8 | C6.2 G5.2 E5.4 G5.4 C5.4 | F5.4 A5.4 C6.8 | F5.4 A5.4 D6.8 | G5.4 B5.4 D6.8';
const HC3 = 'F G/F Em Am Dm C/E G7sus G7', HT3 = 'E5.16 | D5.12 C5.4 | B4.12 D5.4 | C5.16 | A4.12 D5.4 | C5.8 E5.8 | D5.12 C5.4 | B4.8 G5.8';
const HERS3 = 'C6.6 A5.2 C6.8 | D6.6 B5.2 D6.8 | G5.4 B5.4 D6.8 | E5.4 A5.4 C6.8 | D6.4 A5.2 F5.2 A5.8 | C6.4 G5.2 E5.2 G5.8 | C6.8 D6.8 | D6.4 B5.2 G5.2 D6.8<';
// over First Light (written in E-flat, as it is in Epic.LIGHT)
const HERSL = 'Bb5.8 G5.2 Bb5.2 Eb6.4 | D6.8 Bb5.2 F5.2 Bb5.4 | C6.4 D6.4 Eb6.8 | C6.4 Ab5.4 C6.4 Eb6.4 | C6.8 F5.2 Ab5.2 C6.4 | Bb5.8 F5.2 Bb5.2 D6.4 | Eb6.8 Bb5.2 G5.2 Bb5.4 | F5.4 Bb5.4 D6.8<';
const TPE = L.TP.replace(/Bb$/, 'Ab7'), TE = L.T.replace('D5.16<', 'C5.16<'), HERSE = HERSL.replace('F5.4 Bb5.4 D6.8<', 'Eb5.4 Ab5.4 C6.8<');          // (in E: ends on A7, back to D)
// her line: the violins and one violin in front of them. Not through E.play, which would leave out its top note in E
const she = (line, tr, o = {}) => [...seq('ff ' + line, 'vln', 0, { ...E.STR, tr, v: o.v || 0.95 }), ...H.solo('ff ' + line, 0, { tr, v: o.solo || 0.9 }), ...E.play(line, o.with || 'flute*.8', { tr })];
const LOW = 'horn-1*1.6 vc-1*1.8 vla-1*2 tbn-2*1.1 bassoon-1*1.2';
const both = (tr, o = {}) => { const P = prog(C3, { tr }); return [...E.bed(P, { riff: BLADES, lh: 0, run: ['piano:62:.65', 'vlaspic:62:.8'], kit: 'drive', fill: true, crash: 'ff', ...o }), ...E.play(HIS, o.who || LOW, { tr }), ...H.grand(HIS, P, 0, { tr, oct: -2, v: 1 }), ...she(HERS, tr, o)]; };
const light = (tr, o = {}) => { const P = prog(o.end ? TPE : L.TP, { tr }), t = o.end ? TE : L.T; return [...E.bed(P, { riff: 'R..r..R.R..r..r.', lh: 0, brass: 0, wave: 62, run: ['piano:62:.65'], weight: 1, organ: 1, kit: 'drive', fill: true, crash: 'ff', ...o }),
  ...E.play(t, 'tpt*.8 tpt-1 horn-1*1.2 tbn-2 vla-1*1.2 vc-1 oboe*.7 vln-1', { tr }), ...H.grand(t, P, 0, { tr, oct: -1 }), ...she(o.end ? HERSE : HERSL, tr, { with: 'flute*.9', v: 1 }), ...H.sing('ff ' + t.replace('F5.2 Bb5.8', 'F5.2 F5.8'), P, 0, { tr, parts: 2, vow: 'ao' })]; };
SONGS['boss-stranger2-sung'] = E.song({
  title: 'BOSS · THE STRANGER · FIGHT 2 · SING IT BACK', name: 'The Right Note', info: 'D major, then E major · 4/4 · 152 bpm · his tune with the notes put right, Celestia\'s song on the violins over it, First Light with the choir',
  bpm: 152, cut: false, gain: 0.63,
  // the five of D, and her violin going up it
  rise: { bars: 1, build: () => [...seq('p A2+E3.16<', 'tbn', 0, { attack: 0.2 }), ...seq('p A1+A2.16<', 'tuba', 0, { attack: 0.2 }), ...seq('mp E4+G4+C#5.16<', 'vla', 0, { attack: 0.2 }), ...seq('mp A2+A3.16<', 'vc', 0, { attack: 0.2 }), ...H.solo('ff A4.4 C#5.4 E5.4 A5.4', 0, { v: 1.3 }), ...seq('f A4.4 C#5.4 E5.4 A5.4', 'vln', 0, { ...E.STR }),
    ...drums('3...4...5.6.7.8.', 'odaiko', 0, 1, { v: 0.55 }), ...drums('1122334455667788', 'snare', 0, 1, { v: 0.4 }), hit('timproll', 1, 0, 0, 'mf'), hit('cym', 1, 0, 0, 'f')] },
  sections: [
    { name: 'THE RIGHT NOTE', bars: 4, build: () => { const P = prog('C F Dm7 G7', { tr: 2 }), N = 'C5.4 E5.4 G5.2 E5.2 C6.4 | C6.16 | A5.4 C6.4 D6.8 | D6.6 C6.2 B5.4 r.4'; return H.hush([...impact('D2', 0, { v: 1.1 }), ...E.bed(P, { riff: BLADES, brass: 0, wave: 62, weight: 1, organ: 1, run: ['piano:62:.7'], lh: 0, kit: 'half', crash: 'ff' }), ...she(N, 2, { v: 1.2, with: 'flute oboe*.8' }), ...E.play(N, 'vln-1 horn-1 tpt-1', { tr: 2 }), ...H.grand(N, P, 0, { tr: 2, oct: -1 }),
      hit('timproll', 1, 3, 0, 'f'), hit('cym', 1, 3, 0, 'f')], 61); } },
    { name: 'TWO SONGS', bars: 8, build: () => both(2) },
    { name: 'FIRST LIGHT', bars: 8, build: () => [...impact('D2', 0, { v: 0.8 }), ...light(-1)] },
    { name: 'THE LONG NOTES', bars: 8, build: () => { const P = prog(HC3, { tr: 2 }); return [...E.bed(P, { riff: BLADES, lh: 0, run: ['piano:62:.65', 'vlaspic:62'], weight: 1, kit: 'drive', fill: true, crash: 'f' }), ...E.play(HT3, LOW + ' tpt-1*.8', { tr: 2 }), ...H.grand(HT3, P, 0, { tr: 2, oct: -1, v: 0.85 }), ...she(HERS3, 2)]; } },
    // both whole, one violin and one cello
    { name: 'NOBODY FIGHTING', bars: 8, bpm: 76, slow: [96, 1.5], build: () => [...E.calm(prog(C3, { tr: 2 }), HERS, { tr: 2, heart: 1 }), ...H.solo('f ' + HIS, 0, { tr: 2, oct: -1, inst: 'vc', v: 1.4 })] },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 4) },
    { name: 'TWO SONGS, HIGHER', bars: 8, build: () => [...impact('E2', 0, { v: 1 }), ...both(4, { who: LOW + ' tpt-1', weight: 1, organ: 1, with: 'flute*.9 oboe*.8', v: 1.05 })] },
    { name: 'FIRST LIGHT, HIGHER', bars: 8, build: () => [...light(1, { end: 1 }), hit('gong', 1, 0, 0, 'f'), hit('crash', 1, 4, 0, 'f')] },
  ],
});

// ---------------------------------------------------------------- the scene after
// Two hands on the concert grand. low: a bass note and what rings over it, one chord a bar ('.' leaves the bar to the last one)
const R = () => Math.random(), HAND = { Eb: 'Eb2 Bb2 G3 Bb3', 'Bb/D': 'D2 Bb2 F3 Bb3', Cm7: 'C2 G2 Eb3 Bb3', Ab: 'Ab2 Eb3 C4 Eb4', Fm7: 'F2 C3 Ab3 Eb4', 'Eb/G': 'G2 Eb3 Bb3 Eb4', Bbs: 'Bb2 F3 Bb3 Eb4', Bb: 'Bb2 F3 Bb3 D4', Gm7: 'G2 D3 Bb3 F4' };
const low = (names, v, step) => { const N = names.split(' '); return N.flatMap((n, b) => { if (n === '.') return []; let len = 16; for (let k = b + 1; N[k] === '.'; k++) len += 16; return HAND[n].split(' ').map((x, i) => ({ t: b * 16 + i * step, inst: 'grand', m: midi(x), len: len - i * step, v: v * [1.1, 0.75, 0.8, 0.85][i], swell: 0, o: { release: 1.4, late: R() * 0.016 } })); }); };
const top = (line, v, o = {}) => seq('f ' + line, 'grandf', 0).flatMap(e => { const x = { ...e, len: e.len + 1.5, v: v * (e.len >= 6 ? 1.05 : 0.93), o: { release: 1.6, late: 0.014 + R() * 0.016 } }; return o.eight ? [x, { ...x, m: x.m - 12, v: x.v * 0.6 }] : [x]; });
const under = (names, dyn, from = 0) => { const P = prog(names); return [...H.pad(P, 'vla', 0, { mid: 58, dyn, attack: 1.1, release: 1.6 }), ...H.low(P, 'vc', 0, { lo: 43, dyn, attack: 1, release: 1.6 }).map(e => ({ ...e, soft: 1 }))].filter(e => e.t >= from * 16); };
SONGS.truth = H.song({
  title: 'THE SWORD SPEAKS', name: 'Her Voice', info: 'E-flat major · 4/4 · 58 bpm · First Light on a concert grand, a phrase and then a bar of quiet · strings from halfway',
  bpm: 58, loop: 0, big: 0, in: 0.6, out: 2.5, gain: 1.7, mix: { grand: 0.62, grandf: 0.62, vla: 0.2, vc: 0.26, vln: 0.5, svln: 0.4 },
  sections: [
    { name: 'A PHRASE, AND A BAR OF QUIET', bars: 8, build: () => [...low('Eb . Bb/D . Cm7 Ab Bbs .', 0.4, 2), ...top('G5.4 F5.2 Eb5.2 Bb4.8 | r.16 | F5.4 Eb5.2 D5.2 Bb4.8 | r.16 | Eb5.4 D5.2 C5.2 G5.8 | r.4 F5.4 Eb5.8 | r.4 F5.4 G5.4 C5.4 | Bb4.8 r.8', 0.56)] },
    { name: 'ALL OF IT', bars: 8, build: () => [...low('Eb Bb/D Cm7 Ab Fm7 Bb Eb/G Bbs', 0.42, 4), ...top(L.T.replace('D5.16<', 'F5.8 r.8'), 0.6)] },
    { name: 'AND SOMEBODY WITH HER', bars: 8, build: () => { const N = 'Ab Bb Gm7 Cm7 Fm7 Bb Ab Bb'; return [...low(N, 0.44, 4), ...top('r.4 Eb5.4 Ab5.4 C6.4 | Bb5.8 F5.8 | r.4 D5.4 F5.4 Bb5.4 | G5.12 r.4 | r.4 F5.4 Ab5.4 C6.4 | D6.8 Bb5.8 | C6.6 Bb5.2 Ab5.4 Eb5.4 | F5.12 r.4', 0.62), ...under(N, 'pp')]; } },
    { name: 'FIRST LIGHT', bars: 8, bpm: 60, slow: [112, 1.3], build: () => { const N = 'Eb Bb/D Cm7 Ab Fm7 Bb Eb/G Bbsus,Bb'; return [...low(N.replace('Bbsus,Bb', 'Bbs'), 0.46, 2), ...top(L.T.replace('D5.16<', 'Eb5.8 D5.8'), 0.66, { eight: 1 }), ...under(N, 'p'), ...seq('p G4.16 | F4.16 | Eb4.8 G4.8 | Ab4.16 | mp C5.16 | D5.8 F5.8 | Eb5.16 | Eb5.8 D5.8>', 'vln', 0, { attack: 0.6, release: 1.3, vib: 12, v: 0.55 })]; } },
    { name: 'QUIET', bars: 4, slow: [40, 1.3], build: () => [...low('Eb Ab Eb .', 0.36, 4), ...top('G5.4 F5.2 Eb5.2 Bb4.8 | r.8 C5.4 Eb5.4 | Eb5.16 | r.16', 0.48), ...under('Eb Ab Eb', 'pp')] },
  ],
});
})();
