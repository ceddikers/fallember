'use strict';
// BOSS · THE DUSKWING, for the Hunter's fights. Written again 2026-12-14 from the same tune. Three beats to a bar, and every bar is one beat of her wings: the weight falls on the first and the
// strings lift on the other two. The horns climb as something does that is gaining height, and the second half takes it up an octave and lands. SWOOPS: the violins race down and up the scale.
// Phase 1, "Wings at Dusk", G minor, 168. GLIDING: a horn by itself with First Light in B flat, the strings rocking under it. Then B-flat minor with everybody.
// Phase 2, "Into the Storm", A-flat minor, 180: the wings beat on every beat. THE EYE is quiet; First Light in B major has the choir; the end is in A minor.
(() => {
const E = Epic, H = House, { seq, drums, hit, impact, rise } = Mu, { prog } = H, L = E.LIGHT[12], B = { barLen: 12 };
const W = 'Gm Gm/F Eb Eb/G Cm D7 Gm D Gm Gm/F Eb Bb/D Cm Gm/D D7 Gm';
const WING = 'D5.4 G5.8 | A5.4 Bb5.4 D6.4 | Eb6.12 | D6.4 C6.4 Bb5.4 | C6.8 Eb6.4 | D6.8 C6.2 A5.2 | Bb5.4 A5.4 G5.4 | F#5.12 | D5.4 G5.8 | A5.4 Bb5.4 D6.4 | Eb6.12 | F6.4 D6.4 Bb5.4 | C6.8 Eb6.4 | D6.8 Bb5.4 | A5.4 C6.4 F#5.4 | G5.12';
const HELD = 'Bb4.12 | D5.12 | G4.12 | Bb4.12 | G4.12 | F#4.12 | D5.12 | A4.12 | Bb4.12 | D5.12 | G4.12 | Bb4.12 | Eb5.12 | D5.12 | C5.12 | Bb4.12';
const S = 'Eb F D/F# Gm Eb F D D7', HIGH = 'G5.8 F5.4 | F5.4 A5.4 C6.4 | A5.12 | G5.4 Bb5.4 D6.4 | Eb6.4 D6.4 Bb5.4 | C6.8 A5.4 | F#5.8 A5.4 | C6.12<';
const BEAT = 'R.....r...r.|R.....r.r.r.', STORM = 'R.rrR.rrR.rr';
// down for a bar, up for a bar
const SC = [0, 2, 3, 5, 7, 8, 11, 12, 14, 15, 17, 19], swoops = (tr, n, v = 1) => { const out = []; for (let b = 0; b < n; b++) for (let i = 0; i < 12; i++) out.push({ t: b * 12 + i, inst: 'vlnspic', m: 67 + tr + SC[b % 2 ? i : 11 - i], len: 1.3, v: (0.55 + 0.03 * i) * v, swell: 0, o: {} }); return out; };
const wings = (tr, o) => { const P = prog(W, { tr, barLen: 12 }); return [...E.bed(P, { riff: BEAT, wave: 62, kit: 'drive', ...o }), ...E.play(WING, o.who, { tr, bl: 12 }), ...E.play(HELD, o.under || 'vla*1.1 vc-1', { tr, bl: 12, dyn: 'f' }), ...(o.keys === 0 ? [] : H.grand(WING, P, 0, { tr, oct: -1, v: 0.85 }))]; };
const dive = (tr, o) => { const P = prog(S, { tr, barLen: 12 }); return [...E.bed(P, { riff: STORM, kit: 'drive', fill: true, weight: 1, bow: 0, ...o }), ...swoops(tr, 8), ...swoops(tr, 8, 0.8).map(e => ({ ...e, inst: 'vlaspic', m: e.m - 12 })), ...E.play(HIGH, o.who, { tr, bl: 12 }), hit('crash', 1, 4, 0, 'f', B)]; };
const BRR = 'horn-1*1.35 tpt-1*1.4 tbn-2*1.2 vln*.9 oboe*.7';
const VLNS = 'vln-1 vln*.75 vla-1*1.1', BR = 'horn-1 tpt-1*.9 tbn-2*.9';
SONGS['boss-duskwing'] = E.song({
  title: 'BOSS · THE DUSKWING', name: 'Wings at Dusk', info: 'G minor, then B-flat minor · 3/4 · 168 bpm · horns, swooping violins, piano, rocking strings, giant drums · phase 2: Into the Storm',
  bpm: 168, barLen: 12, p2: 'boss-duskwing-2', gain: 0.85,
  sections: [
    { name: 'A SHADOW OVERHEAD', bars: 4, build: () => { const P = prog('Gm Gm Eb D', { barLen: 12 }); return H.hush([...H.low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f' }), ...H.pad(P, 'vctrem', 0, { mid: 55, dyn: 'mf', swell: 1 }), ...swoops(0, 4, 0.8), ...E.play('D5.4 G5.8 | r.12 | D5.4 G5.8 | A5.12<', 'horn-1 tbn-2', { bl: 12 }), ...H.riff(P, 0, 'R...........|R.....R.....|R...........|R.R.R.RRRRRR'), ...drums('9...........|9.....7.....|9...........|9.8.9.8.9999', 'odaiko', 0, 4, { ...B, v: 0.6 }), hit('crash', 1, 0, 0, 'f', B), hit('timproll', 1, 3, 0, 'f', B)], 46); } },
    { name: 'WINGS AT DUSK', bars: 16, build: () => wings(0, { who: 'horn-1*1.1 vc-2 ' + VLNS, brass: 0, crash: 'ff', fill: true }) },
    { name: 'SWOOPS', bars: 8, build: () => dive(0, { who: 'horn-1*1.4 tpt-1*1.5 vln*.8', rv: 0.85 }) },
    { name: 'GLIDING', bars: 8, bpm: 120, slow: [84, 1.4], build: () => { const P = prog('Eb Bb/D Cm Ab Fm Bb Eb/G G7', { tr: 7, barLen: 12 }); return [...E.calm(P, L.T.replace('D5.12<', 'D5.6 B4.6'), { who: 'horn', tr: -5, under: ['Eb5.12 | Bb5.12 | G5.12 | Ab5.12 | C6.12 | D6.12 | Bb5.12 | B5.12<', 'vln', 0] }), ...H.wave(P, 0, { mid: 62, dyn: 'mf', pat: [0, 1, 2, 3, 2, 1] })]; } },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('eight', 10, { bl: 12 }) },
    { name: 'WINGS, HIGHER', bars: 16, build: () => wings(3, { who: VLNS + ' flute*.8 oboe-1*.7 ' + BR, under: 'vc-1', weight: 1, organ: 1, crash: 'ff', fill: true, run: 'vlaspic:64' }) },
    { name: 'SWOOPS, HIGHER', bars: 8, build: () => dive(3, { who: BRR, rv: 0.85, organ: 1, crash: 'ff' }) },
  ],
});
SONGS['boss-duskwing-2'] = E.song({
  title: 'BOSS · THE DUSKWING · PHASE 2', name: 'Into the Storm', info: 'A-flat minor, B major, then A minor · 3/4 · 180 bpm · all the brass, swooping violins, organ, piano, choir in three places',
  bpm: 180, barLen: 12, cut: false, gain: 0.7, rise: { bars: 4, build: () => rise('Ab2', 4, B) },
  sections: [
    { name: 'IMPACT', bars: 2, build: () => { const P = prog('Abm A,Eb', { barLen: 12 }); return H.hush([...impact('Ab1', 0, { ...B, v: 1.1 }), ...H.sing('ff Eb5.12 | E5.6 G5.6', P, 0, { parts: 3, vow: 'a' }), ...swoops(1, 2), ...H.riff(P, 0, 'R.....R.R.R.|R.R.R.RRRRRR'), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'ff' }), hit('timproll', 1, 1, 0, 'ff', B)], 22); } },
    { name: 'INTO THE STORM', bars: 16, build: () => wings(1, { who: BR + ' vla-1*1.2 vln-1', riff: STORM, weight: 1, crash: 'ff', run: 'vlaspic:63', fill: true }) },
    { name: 'THE DIVE', bars: 8, build: () => dive(1, { who: BRR, rv: 0.85, organ: 1, crash: 'ff' }) },
    { name: 'THE EYE', bars: 8, bpm: 126, slow: [84, 1.4], build: () => E.calm(prog('Gm Gm/F Eb Bb/D Cm Gm/D D7sus D7', { tr: 1, barLen: 12 }), 'D5.4 G5.8 | A5.4 Bb5.4 D6.4 | Eb6.12 | D6.4 C6.4 Bb5.4 | C6.8 G5.4 | Bb5.12 | G5.8 A5.4 | F#5.12<', { tr: 1, heart: 1 }) },
    { name: 'FIRST LIGHT', bars: 8, build: () => { const P = prog(L.TP, { tr: -4, barLen: 12 }); return [...impact('B1', 0, { ...B, v: 0.8 }), ...E.bed(P, { riff: BEAT, brass: 0, wave: 65, weight: 1, organ: 1, kit: 'drive', crash: 'ff', fill: true }), ...E.play(L.T, 'vln vln+1*.8 flute+1*.7 oboe*.7 vla*1.1 horn tpt*.9 vc-1 tbn-1*.8', { tr: -4, bl: 12 }), ...H.grand(L.T, P, 0, { tr: -4 }), ...H.sing('ff ' + L.T, P, 0, { tr: -4, parts: 2, vow: 'ao' })]; } },
    { name: 'THE CLIMB', bars: 8, build: () => E.climb('half', 9, { bl: 12 }) },
    { name: 'ABOVE THE STORM', bars: 16, build: () => [...wings(2, { who: VLNS + ' flute*.8 oboe-1*.7 ' + BR, under: 'vc-1', riff: STORM, weight: 1, organ: 1, crash: 'ff', fill: true, run: ['vlaspic:64', 'vlnspic:74:.5'] }), ...H.sing('ff Bb4.12 | A4.12 | G4.12 | Bb4.12 | Eb5.12 | D5.12 | F#5.12 | G5.12', prog('Gm Gm/F Eb Bb/D Cm Gm/D D7 Gm', { tr: 2, barLen: 12 }), 8, { tr: 2, parts: 2, vow: 'ao' }), hit('crash', 1, 8, 0, 'ff', B)] },
    { name: 'THE DIVE, HIGHER', bars: 8, build: () => dive(2, { who: BRR + ' vln+1*.6', rv: 0.85, organ: 1, crash: 'ff' }) },
  ],
});
})();
