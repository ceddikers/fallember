'use strict';
// BOSS · THE DEALER (plan 56, step 6, 2026-12-21). Two songs on one tune. A card room late at night: a clarinet that takes its time, plucked
// cellos walking underneath, wood blocks for the chips. The tune deals itself out, two short notes and a long one, and climbs a step each hand.
//   boss-dealer    "Cut the Deck"   the clarinet alone over the cellos, then the Showdown on the oboe, then everybody all in. First Light on the
//                                   piano between hands.
//   boss-dealer-2  "Full House"     from the turn he goes for Full House: a step up and faster, the walls of cards coming down, brass and choir.
// D minor, 4/4, 112 bpm; then E minor, 132 bpm.
(() => {
const E = Epic, H = House, { hit, impact } = Mu, { prog } = H, L = E.LIGHT[16];
// the hand: dealt out, short short long, and turned over at the end of each pair of bars
const CH = 'Dm A/C# Dm/C G/B Gm/Bb Dm/A Eb A Dm A/C# Dm/C G/B Bb Gm A A';
const TUNE = 'r.4 A4.2 D5.2 F5.4 A5.4 | G5.2 F5.2 E5.4 C#5.8 | r.4 C5.2 D5.2 F5.4 A5.4 | B5.6 A5.2 G5.8 | r.4 Bb4.2 D5.2 G5.4 Bb5.4 | A5.6 F5.2 D5.8 | Eb5.4 G5.4 Bb5.4 G5.4 | A5.12 C#5.4 | '
  + 'r.4 A5.2 D6.2 F6.4 D6.4 | E6.6 C#6.2 A5.8 | r.4 C6.2 D6.2 F6.4 A5.4 | B5.6 D6.2 G5.8 | F5.4 Bb5.4 D6.4 Bb5.4 | D6.6 Bb5.2 G5.8 | E5.4 G5.4 C#6.4 E6.4 | A5.16';
// the Showdown: three cards turned over, one after another, each a little higher
const CH2 = 'Bb F/A Gm Dm/F Eb Bb/D C A', ANS = 'D5.4 F5.4 Bb5.8 | A5.6 G5.2 F5.8 | G5.4 Bb5.4 D6.8 | A5.12 r.4 | G5.4 Bb5.4 Eb6.8 | D6.6 C6.2 Bb5.8 | C6.4 E6.4 G6.8 | E6.8 C#6.8<';
// a stroll to the table, the shuffle, and everything pushed into the middle
const STROLL = 'R...r...R...r...', SHUFFLE = 'R..r.rR.R..r.rR.', DRIVE = 'R.rrR.r.R.rrR.rr';
const hand = (tr, o) => E.round(CH, TUNE, { tr, oct: -1, ...o }), show = (tr, o) => E.round(CH2, ANS, { tr, oct: -1, ...o });
// chips: a few wood clicks pushed in on the off-beats
const chips = (bars, v = 0.7) => { const out = []; for (let b = 0; b < bars; b++) for (const s of [3, 6, 11, 14]) out.push(hit('wood', 0, b, s, 'mp')); return out.map(e => ({ ...e, v: e.v * v })); };
SONGS['boss-dealer'] = E.song({
  title: 'BOSS · THE DEALER', name: 'Cut the Deck', info: 'D minor, First Light in F · 4/4 · 112 bpm · a clarinet over plucked cellos and wood-block chips, the oboe at the Showdown, then everybody',
  bpm: 112, cut: false, gain: 0.8, mix: { wood: 0.35 }, p2: 'boss-dealer-2',
  sections: [
    { name: 'SHUFFLE', bars: 4, build: () => { const P = prog('Dm A/C# Dm/C G/B'); return [...E.bed(P, { riff: STROLL, brass: 0, timp: 0, rv: 0.7, soft: 1, lh: 0, kit: 'pulse', kv: 0.6, crash: 0 }), ...chips(4), ...E.play('r.16 | r.16 | r.8 A4.4 D5.4 | B4.10 G4.6<', 'clar', { dyn: 'mf' })]; } },
    { name: 'THE DEAL', bars: 16, build: () => [...hand(0, { who: 'clar*1.2 vc-1*.6', riff: STROLL, brass: 0, timp: 0, rv: 0.8, soft: 1, kit: 'light', kv: 0.7, crash: 0, keys: 0 }), ...chips(16, 0.5)] },
    { name: 'THE SHOWDOWN', bars: 8, build: () => show(0, { who: 'oboe-1*1.2 vln*.8 horn-1*.8', riff: SHUFFLE, brass: 0, wave: 62, kit: 'light', crash: 'mf', fill: true }) },
    { name: 'ALL IN', bars: 16, build: () => [...hand(0, { who: E.WHO.strings + ' horn-1 clar*.8', riff: DRIVE, brass: 0, weight: 1, kit: 'drive', crash: 'f', fill: true, run: 'vlaspic:62' }), hit('crash', 1, 8, 0, 'f')] },
    // between hands, the table cleared: First Light on the piano, in F
    { name: 'BETWEEN HANDS', bars: 8, bpm: 88, slow: [80, 1.4], build: () => E.calm(prog(L.TP.replace('Bb/D', 'Bb'), { tr: 2 }), L.T, { who: 'piano', tr: 2 }) },
    { name: 'THE SHOWDOWN, RAISED', bars: 8, build: () => show(0, { who: 'tpt-1 vln vln+1*.6', riff: SHUFFLE, weight: 1, wave: 63, kit: 'drive', crash: 'ff', fill: true }) },
  ], loop: 1,
});
SONGS['boss-dealer-2'] = E.song({
  title: 'BOSS · THE DEALER, FULL HOUSE', name: 'Full House', info: 'E minor, First Light in G · 4/4 · 132 bpm · the same hand with every card on the table: strings, horns, trumpets, organ, choir',
  bpm: 132, cut: false, gain: 0.8, rise: { bars: 2, build: () => Mu.rise('E2', 2) },
  sections: [
    { name: 'THE HOUSE GOES UP', bars: 4, build: () => { const P = prog('Dm Bb Gm A', { tr: 2 }); return [...impact('E2', 0, { v: 1 }), ...E.bed(P, { riff: DRIVE, weight: 1, kit: 'drive', crash: 'ff', fill: true, run: 'vlaspic:62' }), ...E.play('A5.4 D6.12 | D6.4 F6.12 | G6.8 D6.8 | E6.10 C#6.6<', 'horn-1*1.2 vln vln+1*.7', { tr: 2 })]; } },
    { name: 'EVERY CARD ON THE TABLE', bars: 16, build: () => [...hand(2, { who: E.WHO.strings + ' horn-1*1.1 tpt-1*.8', riff: DRIVE, weight: 1, kit: 'drive', crash: 'ff', fill: true, run: 'vlaspic:63' }), hit('crash', 1, 8, 0, 'f')] },
    { name: 'THE SHOWDOWN', bars: 8, build: () => show(2, { who: 'horn-1*1.3 tpt-1*1.2 tbn-2 vln*.9', riff: SHUFFLE, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true, run: 'vlnspic:71:.5' }) },
    { name: 'LAST HAND', bars: 8, build: () => { const P = prog(L.TP.replace('Bb/D', 'Bb'), { tr: 4 }); return [...E.bed(P, { riff: STROLL, brass: 0, wave: 64, weight: 1, kit: 'light', crash: 'ff', fill: true }), ...E.play(L.T, 'vln vln+1*.7 flute+1*.6 vla-1 horn-1 vc-1', { tr: 4 }), ...H.grand(L.T, P, 0, { tr: 4, oct: -1 })]; } },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 4) },
    { name: 'FULL HOUSE', bars: 16, build: () => [...hand(2, { who: E.WHO.all, riff: DRIVE, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true, run: ['vlaspic:64', 'vlnspic:74:.5'] }), hit('crash', 1, 8, 0, 'ff'),
      ...H.sing('ff A4.16 | A4.16 | A4.16 | B4.16 | Bb4.16 | A4.16 | G4.16 | A4.16 | A4.16 | A4.16 | A4.16 | B4.16 | Bb4.16 | Bb4.16 | A4.16 | A4.16', prog(CH, { tr: 2 }), 0, { tr: 2, parts: 2, vow: 'a' })] },
  ],
});
})();
