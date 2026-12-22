'use strict';
// THREE POTS (2026-12-21): the card game's own song, "All In". The user, on the beta: "have an epic song like queens blood in ff7r has". Nothing of that
// song is here; what is taken is the idea that a card table gets fight music. In the house style (docs/plan/09-music.md, section 7): the piano runs all the
// way through, violins have the tune, brass is the weight, no choir.
//   (Second go, the same day: "make the music more catchy too, fun but epic and cool". The first tune wandered. This one is a hook: three quick knocks and a
//   long note, the same knocks again with the long note a step higher each bar, and the strings rapping the knocks back in the gap. It is said many times.)
//   The low rhythm is 3 + 3 + 2 all the way, the hook's own rhythm; wood clicks are the chips going in.
//   THE ANTE (heard once)  the stride alone, chips, the hook low on a clarinet (the Dealer's own instrument, js/songs/boss-dealer.js)
//   THE HOOK, twice        violins and piano; then with horns, and the strings answering
//   THE RAISE              the long tune over it, a lift before the hook comes back
//   ALL IN                 the hook with everybody
//   BETWEEN HANDS          slow: First Light on the piano, in E-flat
//   THE CLIMB, LAST HAND   up the stairs, and the hook and the raise a half step higher with the organ and all the brass
// C minor, First Light in E-flat, 4/4, 138 bpm. Not in index.html yet: tools/threepots.html loads it, and the build hooks it to the card game's screens.
(() => {
const E = Epic, H = House, { hit } = Mu, { prog } = H, L = E.LIGHT[16];
const CH = 'Cm Ab Eb G7 Cm Ab Fm G7';
const HOOK = 'C5.3 C5.3 Eb5.2 G5.8 | C5.3 C5.3 Eb5.2 Ab5.8 | Eb5.3 Eb5.3 G5.2 Bb5.8 | G5.4 F5.4 D5.8 | C5.3 C5.3 Eb5.2 G5.8 | C5.3 C5.3 Eb5.2 Ab5.8 | F5.3 F5.3 Ab5.2 C6.8 | D6.6 B5.2 G5.8<';
// the raise: long notes over the same stride, coming down from the top each time
const CH2 = 'Ab Bb Cm Cm Ab Bb G7sus G7', ANS = 'Eb6.6 D6.2 C6.8 | D6.6 C6.2 Bb5.8 | Eb6.6 D6.2 C6.4 G5.4 | G5.12 r.4 | Eb6.6 D6.2 C6.8 | D6.6 C6.2 Bb5.4 F5.4 | C6.8 D6.8 | D6.8 B5.8<';
const STRIDE = 'R..r..r.R..r..r.', PUSH = 'R..R..R.R..R..Rr', KNOCK = '..........9.9.9.';
const hook = (tr, o) => E.round(CH, HOOK, { tr, oct: -1, ...o }), raise = (tr, o) => E.round(CH2, ANS, { tr, oct: -1, ...o });
// the strings rap the three knocks back in the gap the long note leaves
const knock = (tr, v = 0.6) => H.hammer(prog(CH, { tr }), 0, KNOCK, { v, mid: 72 });
// chips: wood clicks pushed in between the beats of the stride
const chips = (bars, v = 0.7) => { const out = []; for (let b = 0; b < bars; b++) for (const s of [4, 10, 13]) out.push(hit('wood', 0, b, s, 'mp')); return out.map(e => ({ ...e, v: e.v * v })); };
SONGS['cards-allin'] = E.song({
  title: 'THREE POTS', name: 'All In', info: 'C minor, First Light in E-flat · 4/4 · 132 bpm · a hook of three knocks and a long note over a 3 + 3 + 2 stride, the strings knocking back; piano all through; then everybody, a half step up',
  bpm: 132, cut: false, hard: false, in: 0.6, gain: 0.62, mix: { wood: 0.35 },
  sections: [
    { name: 'THE ANTE', bars: 4, build: () => { const P = prog('Cm Ab Eb G7'); return [...E.bed(P, { riff: STRIDE, brass: 0, timp: 0, rv: 0.85, soft: 1, kit: 'pulse', kv: 0.7, crash: 0 }), ...chips(4), ...E.play('r.16 | r.16 | Eb5.3 Eb5.3 G5.2 Bb5.8 | G5.4 F5.4 D5.8<', 'clar-1', { dyn: 'mf' })]; } },
    { name: 'THE HOOK', bars: 8, build: () => [...hook(0, { who: 'vln vla-1*1.1 clar*.5', riff: STRIDE, brass: 0, timp: 0, rv: 0.9, kit: 'light', kv: 0.9, crash: 'mf' }), ...chips(8, 0.5)] },
    { name: 'THE HOOK, ANSWERED', bars: 8, build: () => [...hook(0, { who: 'vln vln+1*.5 horn-1*.9 vla-1', riff: PUSH, brass: 0, kit: 'drive', kv: 0.85, crash: 'f', fill: true }), ...knock(0), ...chips(8, 0.5)] },
    { name: 'THE RAISE', bars: 8, build: () => raise(0, { who: 'vln vla-1 horn-1*.8 oboe*.6', riff: STRIDE, brass: 0, wave: 62, kit: 'light', crash: 'mf', fill: true }) },
    { name: 'ALL IN', bars: 8, build: () => [...hook(0, { who: E.WHO.strings + ' horn-1 tpt-1*.8', riff: PUSH, weight: 1, kit: 'drive', crash: 'f', fill: true, run: 'vlaspic:62' }), ...knock(0, 0.7)] },
    // between hands, the table cleared: First Light on the piano, in its own key
    { name: 'BETWEEN HANDS', bars: 8, bpm: 96, slow: [96, 1.3], build: () => E.calm(prog(L.TP), L.T, { who: 'piano' }) },
    { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 1) },
    { name: 'LAST HAND', bars: 8, build: () => [...hook(1, { who: E.WHO.all, riff: PUSH, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true, run: ['vlaspic:63', 'vlnspic:73:.5'] }), ...knock(1, 0.75)] },
    { name: 'THE RAISE, CALLED', bars: 8, build: () => raise(1, { who: 'tpt-1 horn-1 vln vln+1*.6', riff: PUSH, weight: 1, wave: 63, kit: 'drive', crash: 'ff', fill: true }) },
    { name: 'THE HOOK, ONCE MORE', bars: 8, build: () => [...hook(1, { who: E.WHO.all, riff: PUSH, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true, run: 'vlaspic:63' }), ...knock(1, 0.75)] },
  ], loop: 1,
});
})();

// LOW STAKES (2026-12-21). The user: "song could also be a bit different, like a bit more mellow but cool". All In (above) stays, as SONGS['cards-allin'],
// for the cup's last round if it is wanted there; this is the table's song now. A card room late at night: a slow shuffle (four beats to the bar, each beat
// split in three, the long-short swing in the tune), F minor with sevenths in every chord, the clarinet (the Dealer's own instrument) on a lazy tune that
// leans on the swing, the piano comping on the off-beats, a low bowed bass walking, brushes and the chips' wood clicks. No brass and no climb: nothing here
// is a fight. Then the cello has the tune, the room warms into A-flat with the violins, First Light on the piano alone, and the clarinet again with a violin
// an octave over it. About two notes a second at the most (rule 14).
// F minor, A-flat in the middle, First Light in E-flat · 4/4 in a shuffle (bars of 12) · 57 (a beat of three steps at 76)
(() => {
const E = Epic, H = House, { drums, hit } = Mu, { prog } = H, L = E.LIGHT[12], BL = 12;
const A = 'Fm7 Dbmaj7 Bbm7 C7 Fm7 Dbmaj7 Gh7 C7';
const TUNE = 'C5.3 Eb5.2 F5.1 Ab5.6 | F5.2 Eb5.1 C5.3 Ab4.6 | Bb4.3 Db5.2 F5.1 Ab5.6 | G5.4 E5.2 C5.6 | C5.3 Eb5.2 F5.1 Ab5.3 C6.3 | C6.2 Ab5.1 F5.3 Eb5.6 | Db5.2 F5.1 Bb5.3 G5.3 F5.3 | E5.9 C5.3';
const B = 'Dbmaj7 Eb7 Cm7 Fm7 Bbm7 Eb7 Abmaj7 C7';
const WARM = 'F5.6 Ab5.6 | G5.9 Eb5.3 | G5.6 Bb5.6 | Ab5.12 | F5.6 Db6.6 | C6.6 Bb5.6 | C6.12 | Bb5.6 G5.3 E5.3';
const COMP = '5-.3..4-.3..', WALK = 'R..r..f..r..';
// the room: bowed bass walking, the piano's chords on the off-beats, violas holding the chords very softly, brushes, the chips
const room = (P, o = {}) => {
  const v = o.v || 1, bars = P.bars, out = [
    ...H.drive(P, 'cb', 0, WALK, { lo: 28, dyn: 'mf', hold: 2.6, attack: 0.04, release: 0.35, v: 0.9 * v }),
    ...H.block(P, 'piano', 0, COMP, { mid: 60, dyn: 'mf', v: 1 * v, gate: 0.8, release: 0.6 }),
    ...H.low(P, 'piano', 0, { lo: 31, dyn: 'p', release: 1, v: 0.6 * v }),
    ...(o.pad === 0 ? [] : H.pad(P, 'vla', 0, { mid: 58, dyn: 'pp', attack: 0.8, release: 1, v: 0.8 * v }))];
  if (o.brush !== 0) out.push(...drums('......3.....', 'snare', 0, bars, { barLen: BL, v: 0.32 * v }), ...drums('7...........', 'odaiko', 0, bars, { barLen: BL, v: 0.35 * v }),
    ...drums('..2..2..2..3', 'taiko', 0, bars, { barLen: BL, v: 0.22 * v }));
  if (o.chips !== 0) for (let b = 0; b < bars; b++) for (const st of [5, 11]) out.push({ ...hit('wood', 0, b, st, 'p', { barLen: BL }), v: 0.25 * v });
  return out;
};
const line = (str, who, o = {}) => E.play(str, who, { dyn: o.dyn || 'mf', bl: BL, tr: o.tr || 0, x: { attack: 0.08, release: 0.7, vib: 7 } });
SONGS.cards = E.song({
  title: 'THREE POTS', name: 'Low Stakes', info: 'F minor, A-flat in the middle, First Light in E-flat · a slow shuffle, 4 beats of 3 · 57 · the clarinet on a lazy tune over walking bass, off-beat piano and brushes; the cello; the violins; First Light on the piano; the clarinet again',
  bpm: 57, barLen: BL, cut: false, hard: false, in: 1.2, gain: 0.9, mix: { wood: 0.3 },
  sections: [
    { name: 'THE DEAL', bars: 2, build: () => room(prog('Fm7 C7', { barLen: BL }), { brush: 0, v: 0.8 }) },
    { name: 'LOW STAKES', bars: 8, build: () => { const P = prog(A, { barLen: BL }); return [...room(P), ...line(TUNE, 'clar', { dyn: 'f' })]; } },
    { name: 'THE CELLO HAS IT', bars: 8, build: () => { const P = prog(A, { barLen: BL }); return [...room(P, { pad: 0 }), ...line(TUNE, 'vc-1*1.15', { dyn: 'f' }), ...H.pad(prog('Fm Db Bbm C Fm Db Gdim C', { barLen: BL }), 'clar', 0, { mid: 64, dyn: 'p', attack: 0.5, release: 0.8, v: 0.6 })]; } },
    { name: 'THE ROOM WARMS', bars: 8, build: () => { const P = prog(B, { barLen: BL }); return [...room(P, { chips: 0, pad: 0 }), ...H.wave(P, 0, { mid: 60, dyn: 'mp', v: 0.7 }), ...line(WARM, 'vln vla-1*.7', { dyn: 'mf' })]; } },
    { name: 'FIRST LIGHT, LOW', bars: 8, build: () => E.calm(prog(L.TP, { barLen: BL }), L.T, { who: 'piano', roll: 0 }) },
    { name: 'LOW STAKES, LATE', bars: 8, build: () => { const P = prog(A, { barLen: BL }); return [...room(P), ...line(TUNE, 'clar vln+1*.45', { dyn: 'f' })]; } },
  ], loop: 1,
});
})();

// HIGH STAKES (2026-12-23). The user, on Low Stakes: "i like the song but i want, when choosing to start a fight, the song to turn into a more dramatic,
// battle-esque version of itself that flows seamlessly in and out based on if you're in a duel or not". So this is Low Stakes with its coat off: the same tune,
// note for note, the same chords in the same key and the same shuffle, a half faster. The walk in the bass becomes a gallop (the shuffle's own long-short, dug
// in), the off-beat piano becomes the running piano, the clarinet's tune goes to the violins and then the horns, and First Light is swung.
//   HIGH STAKES            violins and piano on the tune over the gallop
//   THE TABLE ANSWERS      horns and trumpets have it, all the strings hammering in the gaps
//   THE BLUFF              the tune's first four notes, low, climbing (the flat second under them)
//   THE ROOM BURNS         the warm part, wide open
//   FIRST LIGHT, HELD      the quiet part: the piano and one violin, the gallop still going underneath
//   THE CLIMB, ALL IN      up the stairs, and the tune with everybody
// HOW IT TURNS (js/score.js, turnTo). S.turn[the song before it] is a bar or two played between the two songs. It starts on the next half bar, at the old song's
// speed, on the chord that pulls back to the tune (C7), and gets faster (or slower) until it is at the new song's speed exactly as the new song starts.
// F minor, First Light in E-flat · 4/4 in a shuffle (bars of 12) · 84 (a beat of three steps at 112)
(() => {
const E = Epic, H = House, { seq, drums, hit, DYN } = Mu, { prog } = H, BL = 12, SLOW = 57, FAST = 84, B12 = { barLen: BL };
const A = 'Fm Db Bbm C7 Fm Db Gh7 C7';
const TUNE = 'C5.3 Eb5.2 F5.1 Ab5.6 | F5.2 Eb5.1 C5.3 Ab4.6 | Bb4.3 Db5.2 F5.1 Ab5.6 | G5.4 E5.2 C5.6 | C5.3 Eb5.2 F5.1 Ab5.3 C6.3 | C6.2 Ab5.1 F5.3 Eb5.6 | Db5.2 F5.1 Bb5.3 G5.3 F5.3 | E5.9 C5.3';
const B = 'Db Eb Cm Fm Bbm Eb Ab C7';
const WARM = 'F5.6 Ab5.6 | G5.9 Eb5.3 | G5.6 Bb5.6 | Ab5.12 | F5.6 Db6.6 | C6.6 Bb5.6 | C6.12 | Bb5.6 G5.3 E5.3';
const C = 'Fm Gb Fm Gb Bbm Db Gh7 C7';
const BLUFF = 'C4.3 Eb4.2 F4.1 Ab4.6 | Db4.3 Gb4.2 Ab4.1 Bb4.6 | C4.3 F4.2 Ab4.1 C5.6 | Bb4.3 Ab4.2 Gb4.1 Db4.6 | Db4.3 F4.2 Bb4.1 Db5.6 | F4.3 Ab4.2 Db5.1 F5.6 | G4.3 Bb4.2 Db5.1 F5.6 | E5.3 G5.2 Bb5.1 C6.6<';
// First Light, in the shuffle's long and short
const LIGHT = 'G5.3 F5.2 Eb5.1 Bb4.6 | F5.3 Eb5.2 D5.1 Bb4.6 | Eb5.3 D5.2 C5.1 G5.6 | F5.3 Eb5.9> | Ab5.3 G5.2 F5.1 C5.6 | D5.3 Eb5.2 F5.1 Bb5.6 | G5.3 F5.3 Eb5.3 Bb4.3 | D5.12<';
const GALLOP = 'R.rR.rR.rR.r', STEP = 'R..r.rR..r.r', HAMMER = '......9..9.9';
const LEFT = [0, 2, 3, 4, 3, 2, 1, 2, 3, 5, 4, 3], ROCK = [0, 1, 2, 3, 2, 1];
const KIT = {
  light: { taiko: '7..5.47..5.4', odaiko: '8.....6.....', snare: '...5.....5..' },
  drive: { taiko: '9.59.59.59.5', odaiko: '9.....9..7..', snare: '...8.....8.3', bdrum: '9..6..8..6..' },
  heart: { odaiko: '8..4..7..4..', bdrum: '7.....6.....' },
}, LOUD = { taiko: 0.55, odaiko: 0.55, snare: 0.5, bdrum: 0.5 };
// the shuffle's own drums (House's twelve-step kits are in twos and threes of four)
const kit = (kind, bars, o = {}) => {
  const n = o.fill ? bars - 1 : bars, v = o.v || 1, out = Object.entries(KIT[kind]).flatMap(([q, s]) => drums(s, q, 0, n, { ...B12, v: LOUD[q] * v }));
  if (o.fill) out.push(...drums('9.59.5778899', 'taiko', n, 1, { ...B12, v: 0.55 * v }), ...drums('...333556789', 'snare', n, 1, { ...B12, v: 0.5 * v }), ...drums('9.....9..9..', 'odaiko', n, 1, { ...B12, v: 0.55 * v }), hit('timproll', 0, n, 0, 'f', B12));
  if (o.crash) out.push(hit('crash', 1, 0, 0, o.crash, B12));
  return out;
};
// what runs under a tune. o.riff the low rhythm (o.brass 0 no trombones), o.left the piano's left hand, o.run quick strings ('vlaspic:62:.8'), o.wave, o.weight, o.organ
const bed = (P, o = {}) => {
  const v = o.v || 1, out = [...H.low(P, 'cb', 0, { lo: 28, dyn: o.soft ? 'mp' : 'f', v }), ...H.riff(P, 0, o.riff || GALLOP, { piano: 0, brass: o.brass ?? 1, timp: o.timp ?? 1, v: (o.rv || 1) * v })];
  if (o.left !== 0) out.push(...H.roll(P, 'piano', 0, { lo: 31, dyn: o.soft ? 'mf' : 'f', every: 1, pat: LEFT, hold: 2.4, release: 0.45, v: 0.85 * v }));
  for (const r of [].concat(o.run || [])) { const [q, mid, k] = r.split(':'); out.push(...H.run(P, q, 0, { mid: +mid, dyn: 'f', every: 0.5, pat: ROCK, acc: 3, v: (+k || 0.8) * v })); }
  if (o.wave) out.push(...H.wave(P, 0, { mid: o.wave, dyn: 'f', every: 1, hold: 1.1, pat: ROCK, v: 1.05 * v }));
  if (o.bow !== 0) out.push(...H.bow(P, 0, { v: 0.75 * v }));
  if (o.weight) out.push(...H.pad(P, 'tbn', 0, { mid: 54, dyn: 'mf', v }), ...H.low(P, 'tuba', 0, { lo: 34, dyn: 'mf', v }));
  if (o.organ) out.push(...H.pad(P, 'organ', 0, { mid: 62, dyn: 'f', release: 0.25, v }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.25, v }));
  return out;
};
const line = (str, who, o = {}) => E.play(str, who, { bl: BL, ...o }), keys = (str, P, v = 0.85) => H.grand(str, P, 0, { v, oct: 0 }).filter(e => e.m <= 92);
const grow = (list, len, a, z) => list.map(e => ({ ...e, v: e.v * (a + (z - a) * Math.min(1, e.t / len)) }));

// ---- between the two songs
// The table as it was a moment ago: the bass walking and the piano off the beat, on the chord that leads home
const table = (P, v = 1) => [...H.drive(P, 'cb', 0, 'R..r..f..r..', { lo: 28, dyn: 'mf', hold: 2.6, attack: 0.04, release: 0.35, v: 0.9 * v }), ...H.block(P, 'piano', 0, '5-.3..4-.3..', { mid: 60, dyn: 'mf', v, gate: 0.8, release: 0.6 })];
// Up: the strings climb the scale, the low brass and the rolls swell under them, and everybody stops for a blink before the tune lands. bars of C7 (tr: from C)
const lift = (bars = 1, tr = 0) => {
  const P = prog('C7 '.repeat(bars), { tr, barLen: BL }), len = bars * BL, x = { ...B12, tr }, scale = [0, 1, 4, 5, 7, 8, 10], n = len * 2, up = [];
  for (let i = 0; i < n; i++) { const k = Math.round(i * 13 / (n - 1)), m = 48 + tr + scale[k % 7] + 12 * Math.floor(k / 7), v = 0.3 + 0.7 * i / n; if (i % 2 === 0 || i >= n / 2) { up.push({ t: i / 2, inst: 'vlaspic', m, len: 1, v, swell: 0, o: {} }); if (i >= n / 3) up.push({ t: i / 2, inst: 'vlnspic', m: m + 12, len: 1, v: v * 0.9, swell: 0, o: {} }); } }
  // (the table as loud as it was in Low Stakes, whose own level is higher)
  return H.hush([...table(P, 1.35), ...[...up,
    ...seq(`mp C3+G3.${len}<`, 'horn', 0, { ...x, attack: 0.25 }), ...seq(`mp C3+Bb3.${len}<`, 'tbn', 0, { ...x, attack: 0.3 }), ...seq(`p C2.${len}<`, 'tuba', 0, { ...x, attack: 0.3 }), ...seq(`p C3+E3.${len}<`, 'vctrem', 0, { ...x, attack: 0.2 }), ...seq(`mp E5+G5.${len}<`, 'vln', 0, { ...x, attack: 0.3, v: 0.55 }),
    hit('timproll', 0, 0, 0, 'mp', B12), hit('timproll', 1, bars - 1, 6, 'f', B12), hit('cym', 1, bars - 1, 0, 'mf', B12),
    ...grow(drums('6.....6..7.8', 'odaiko', bars - 1, 1, { ...B12, v: 0.6 }), len, 0.7, 1), ...drums('......445678', 'snare', bars - 1, 1, { ...B12, v: 0.45 })].map(e => ({ ...e, v: e.v * 1.2 }))], len - 0.8);
};
// Down: one last blow that rings, the violins come off the top and hand the line to the clarinet, and the bass is walking again
const ebb = () => {
  const P = prog('C7', B12), W = { ...B12, release: 0.8 };
  return [hit('odaiko', 1, 0, 0, 'f', B12), hit('timp', 2, 0, 0, 'f', B12), hit('cym', 0, 0, 0, 'mp', B12), ...seq('f C2.6>', 'tuba', 0, { ...W, release: 1.2 }), ...seq('mf C3+G3.7>', 'horn', 0, { ...W, release: 1.2 }), ...seq('mf C3.8>', 'vc', 0, { ...W, release: 1 }),
    ...seq('f C6.3 Bb5.2 Ab5.1 G5.3> r.3', 'vln', 0, { ...W, attack: 0.05, vib: 10 }), ...seq('r.6 f G5.2 F5.1 E5.3', 'clar', 0, { ...W, attack: 0.08, vib: 7 }),
    ...table(P, 0.85).filter(e => (e.inst === 'cb' ? true : e.t >= 3)), { ...hit('wood', 0, 0, 5, 'p', B12), v: 0.12 }, { ...hit('wood', 0, 0, 11, 'p', B12), v: 0.12 }];
};
// from a beat of `a` seconds' speed to the song's own: the section starts at bpm a and ends k times slower
const between = (bars, a, z, build) => ({ bars, barLen: BL, bpm: a, slow: [0, a / z], build });

SONGS['cards-duel'] = E.song({
  title: 'THREE POTS', name: 'High Stakes', info: 'F minor, First Light in E-flat · the shuffle at 84, 4 beats of 3 · Low Stakes as a fight: the same tune over a gallop, violins and piano, then horns and trumpets; the bluff; the warm part wide open; First Light swung; up the stairs; everybody',
  bpm: FAST, barLen: BL, cut: false, hard: false, in: 0.6, gain: 0.62, mix: { wood: 0.3 },
  sections: [
    { name: 'THE STAKES GO UP', bars: 1, build: () => lift() },
    { name: 'HIGH STAKES', bars: 8, build: () => { const P = prog(A, B12); return [...bed(P, { riff: GALLOP, run: 'vlaspic:60:1', rv: 1.15 }), ...kit('light', 8, { crash: 'ff', fill: true, v: 1.3 }), hit('gong', 1, 0, 0, 'mf', B12), hit('bdrum', 0, 0, 0, 'f', B12), ...line(TUNE, 'vln*.74 vln+1*.36 vc-1*.85 clar*.5'), ...keys(TUNE, P)]; } },
    { name: 'THE TABLE ANSWERS', bars: 8, build: () => { const P = prog(A, B12); return [...bed(P, { riff: GALLOP, run: 'vlaspic:62:1', rv: 1.15 }), ...kit('drive', 8, { crash: 'ff', fill: true, v: 1.15 }), ...line(TUNE, 'horn-1*1.45 tpt-1*1.4 vln*.72 vln+1*.3 vc-1*.9'), ...H.hammer(P, 0, HAMMER, { v: 0.6, mid: 76 }), ...keys(TUNE, P, 0.75)]; } },
    { name: 'THE BLUFF', bars: 8, build: () => { const P = prog(C, B12); return [...bed(P, { riff: GALLOP, run: 'vlaspic:62:1', brass: 0, bow: 0, rv: 1.15 }), ...kit('light', 8, { crash: 'mf', fill: true, v: 1.3 }), ...grow([...line(BLUFF, 'vc*1.1 tbn-1*1.3 horn*1.15 vla*1.1').filter(e => e.inst !== 'tbn' || e.m <= 67), ...line(BLUFF, 'vln*.7').filter(e => e.t >= 4 * BL)], 7 * BL, 0.85, 1.1), ...H.hammer(P, 0, '......7..8..', { v: 0.6, mid: 74 })]; } },
    { name: 'THE ROOM BURNS', bars: 8, build: () => { const P = prog(B, B12); return [...bed(P, { riff: STEP, brass: 0, wave: 62, weight: 1, rv: 1.15 }), ...kit('drive', 8, { crash: 'ff', fill: true, v: 1.1 }), ...line(WARM, 'vln*.8 vln+1*.5 horn-1*1.2 vla-1*1.1 oboe*.5'), ...keys(WARM, P, 0.8)]; } },
    { name: 'FIRST LIGHT, HELD', bars: 8, build: () => { const P = prog('Eb Bb/D Cm Ab Fm Bb Eb/G Bb', B12), l = seq('f ' + LIGHT, 'piano', 0, { ...B12, release: 1 }); return [...bed(P, { riff: STEP, brass: 0, timp: 0, soft: 1, left: 0, bow: 0, rv: 0.6 }), ...H.wave(P, 0, { mid: 60, dyn: 'mp', every: 1, hold: 1.1, pat: ROCK, v: 0.8 }), ...kit('heart', 8, { v: 0.8 }), ...l, ...l.map(e => ({ ...e, m: e.m - 12, v: e.v * 0.7 })), ...H.solo('f ' + LIGHT, 0, B12).filter(e => e.t >= 4 * BL), ...H.block(P, 'piano', 0, '4--...3--...', { mid: 55, dyn: 'mp', gate: 1.3, release: 0.9 }), hit('timproll', 0, 7, 0, 'mf', B12), hit('cym', 1, 7, 0, 'mf', B12)]; } },
    { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', 5, { bl: BL }) },
    { name: 'HIGH STAKES, ALL IN', bars: 8, build: () => { const P = prog(A, B12); return [...bed(P, { riff: GALLOP, run: ['vlaspic:62:1', 'vlnspic:72:.6'], weight: 1, organ: 1, rv: 1.2 }), ...kit('drive', 8, { crash: 'ff', fill: true, v: 1.25 }), hit('gong', 0, 0, 0, 'f', B12), ...line(TUNE, 'vln*.85 vln+1*.7 flute+1*.7 oboe*.7 vla*1.1 horn-1*1.2 tpt-1*1.3 vc-1 tbn-2*1.1'), ...H.hammer(P, 0, HAMMER, { v: 0.75, mid: 77 }), ...keys(TUNE, P)]; } },
  ], loop: 1,
  turn: { cards: { ...between(1, SLOW, FAST, () => lift()), to: 1 } },
});
// the Dealer's second game has a song of its own, All In: the same way in (two bars of G7, up to a beat of 132) and the same way out
const beat3 = bpm => bpm * 3 / 4;          // a beat of three steps as fast as a beat of four at this speed
SONGS['cards-allin'].turn = { cards: { ...between(2, SLOW, beat3(132), () => lift(2, 7).map(e => (e.m != null && e.m > 90 ? { ...e, m: e.m - 12 } : e))), to: 1 } };
// back at the table: it goes on from the part after the one it left, so the start isn't all you ever hear
SONGS.cards.turn = { 'cards-duel': { ...between(1, FAST, SLOW, ebb), to: [1, 2, 3, 5] }, 'cards-allin': { ...between(1, beat3(132), SLOW, ebb), to: [1, 2, 3, 5] } };
SONGS.cards.next = ['cards-duel', 'cards-allin'];          // fetched while this one plays, so a duel never waits for its song
})();
