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
SONGS.cards = E.song({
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
