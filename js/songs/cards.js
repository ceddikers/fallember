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
  bpm: 132, cut: false, hard: false, in: 0.6, gain: 0.8, mix: { wood: 0.35 },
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
