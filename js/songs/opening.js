'use strict';
// THE TITLE SCREEN · "Before First Light" (2026-12-14). The user: "i want something akin to dearly beloved or to zanarkand for the opening theme song for
// the game to play on the title screen", then, of a first version in C minor: "a bit.. less depressing? and a bit higher quality? sounds like its
// underwater". So: E-flat major, First Light's own key, on a real concert grand (music/samples/grand, tools/mkgrand.py).
// From those two pieces it takes only the way of writing: one piano, a soft rocking figure that hardly changes, a tune of few notes that comes in after the
// beat, one long rise, and then quiet again. The tune is this game's own, with one nod the user said yes to: To Zanarkand opens by dropping an octave and
// climbing back up the chord. Here it does that in the major, over the opening bars and once more before the loop.
// ALONE, THE TUNE (its sixth bar is First Light: G F E flat, down to B flat), THE TUNE AGAIN with low strings, HIGHER, FIRST LIGHT whole with the violins,
// HOME. First Light itself (js/songs/title.js) still plays in the opening scene and when a run comes home.
(() => {
const { seq } = Mu, H = House, { prog } = H;
const arch = u => Math.sin(Math.PI * Math.pow(Math.min(1, Math.max(0, u)), 1.2));
const R = () => Math.random(), hand = e => ({ ...e, o: { release: 1.1, ...e.o } });

// The left hand, written out a chord at a time, wide at the bottom so it stays clear. ' / ' changes the pedal in the middle of a bar.
const FIG = {
  Eb: 'Eb2 Bb2 F3 G3 Bb3 G3 F3 Bb2', 'Bb/D': 'D2 Bb2 D3 F3 Bb3 F3 D3 Bb2', Cm7: 'C2 G2 Eb3 G3 Bb3 G3 Eb3 G2', Abmaj7: 'Ab2 Eb3 G3 C4 Eb4 C4 G3 Eb3', Ab: 'Ab2 Eb3 Ab3 C4 Eb4 C4 Ab3 Eb3',
  Fm7: 'F2 C3 Eb3 Ab3 C4 Ab3 Eb3 C3', 'Eb/G': 'G2 Eb3 G3 Bb3 Eb4 Bb3 G3 Eb3', Gm7: 'G2 D3 F3 Bb3 D4 Bb3 F3 D3', 'Bb/Ab': 'Ab2 F3 Bb3 D4 F4 D4 Bb3 F3', 'Bbsus,Bb': 'Bb2 F3 Bb3 Eb4 / Bb2 F3 Bb3 D4',
};
// every note rings on until the chord changes, as it does with the pedal down; the first one leads and the rest stay under the tune
function left(names, v, o = {}) {
  const out = []; names.split(' ').forEach((n, b) => {
    let t = b * 16; const parts = FIG[n].split(' / '), end = 16 / parts.length;
    for (const p of parts) { p.split(' ').forEach((x, i) => { if (o.open && i === 7) return; const m = Mu.midi(x), k = v * (i === 0 ? 1.15 : 0.7 + 0.14 * Math.sin(Math.PI * i / 8)); out.push({ t: t + i * 2, inst: 'grand', m, len: end - i * 2, v: k, swell: 0, o: { late: R() * 0.016 } }); }); t += end; }
  });
  return out.map(hand);
}
// The right hand, on the brighter recordings: louder toward the middle of every four bars, a little behind the left. o.oct8: the octave under it as well; o.third: a chord note under
// the long ones, rolled (the lower note first)
function right(line, names, v, o = {}) {
  const out = [], P = prog(names);
  for (const e of seq('f ' + line, 'grandf', 0)) {
    const k = v * (0.84 + 0.28 * arch((e.t % 64) / 64)) * (e.len >= 6 ? 1.06 : 0.95), x = { ...e, v: k, len: e.len + 1, o: { release: 1.3, late: 0.014 + R() * 0.016 + (o.third && e.len >= 4 ? 0.03 : 0) } };
    out.push(x);
    if (o.oct8) out.push({ ...x, m: x.m - 12, v: k * 0.7, o: { ...x.o, late: 0.008 } });
    if (o.third && e.len >= 4) {
      const c = P.ch.filter(q => q.t <= e.t + 1e-6).pop(); let m = e.m - 3; while (m > e.m - 10 && !c.pcs.includes(((m % 12) + 12) % 12)) m--;
      if (m > e.m - 10) out.push({ ...x, m, v: k * 0.52, o: { ...x.o, late: 0.008 } });
    }
  }
  return out.map(hand);
}
const strings = (names, dyn) => { const P = prog(names); return [...H.pad(P, 'vla', 0, { mid: 60, dyn, attack: 0.8, release: 1.4 }), ...H.low(P, 'vc', 0, { lo: 43, dyn, attack: 0.6, release: 1.4 }).map(e => ({ ...e, soft: 1 }))]; };
const violins = (line, dyn, o = {}) => seq(dyn + ' ' + line, 'vln', 0, { attack: 0.35, release: 0.9, vib: 14, join: 0.15, ...o });

const T = 'Eb Bb/D Cm7 Abmaj7 Fm7 Eb/G Abmaj7 Bbsus,Bb', UP = 'Abmaj7 Bb/Ab Gm7 Cm7 Fm7 Gm7 Abmaj7 Bbsus,Bb', FL = 'Eb Bb/D Cm7 Ab Fm7 Bbsus,Bb Eb/G Bbsus,Bb';
const NOD = 'r.16 | r.16 | Eb6.2 Eb5.2 G5.2 Bb5.2 Eb6.2 F6.6 | Eb6.6 C6.2 G5.8';
const A1 = 'r.2 Bb4.2 Eb5.4 G5.8 | r.2 F5.2 Bb5.4 F5.8 | r.2 Eb5.2 G5.4 Bb5.8 | G5.6 F5.2 Eb5.2 C5.6 | r.2 C5.2 Ab5.4 G5.2 F5.6 | G5.4 F5.2 Eb5.2 Bb4.8 | r.2 C5.2 Eb5.4 G5.8 | F5.6 Eb5.2 F5.8';
const A2 = 'r.2 Bb4.2 Eb5.4 G5.8 | r.2 F5.2 Bb5.4 F5.8 | r.2 Eb5.2 G5.4 Bb5.8 | C6.6 Bb5.2 G5.8 | r.2 C5.2 Ab5.4 G5.2 F5.6 | G5.4 F5.2 Eb5.2 Bb4.8 | r.2 Eb5.2 G5.4 C6.8 | Bb5.6 Ab5.2 F5.8';
const B = 'r.2 Eb5.2 G5.4 C6.8 | Bb5.6 Ab5.2 F5.8 | r.2 D5.2 F5.4 Bb5.8 | G5.6 F5.2 Eb5.8 | r.2 F5.2 Ab5.4 C6.8 | r.2 F5.2 Bb5.4 D6.8 | Eb6.6 D6.2 C6.4 G5.4 | Bb5.8 F5.4 Bb5.4';
const BV = 'G4.16 | F4.16 | Bb4.16 | Eb5.16 | Ab4.16 | Bb4.16 | C5.8 Eb5.8 | Eb5.8 D5.8<';
const FLT = 'G5.4 F5.2 Eb5.2 Bb4.8 | F5.4 Eb5.2 D5.2 Bb4.8 | Eb5.4 D5.2 C5.2 G5.6 F5.2 | Eb5.12 C5.4 | Ab5.4 G5.2 F5.2 C5.8 | Eb5.4 F5.4 D5.2 F5.2 Bb5.4 | G5.4 F5.2 Eb5.2 Bb5.8 | Bb5.6 Ab5.2 F5.8';
const HOME = 'G5.4 F5.2 Eb5.2 Bb4.8 | r.2 C5.2 Eb5.4 G5.8 | Eb6.2 Eb5.2 G5.2 Bb5.2 Eb6.2 F6.6 | Eb6.6 C6.2 G5.8';

SONGS.opening = H.song({
  title: 'TITLE SCREEN', name: 'Before First Light', info: 'E-flat major · 4/4 · 74 bpm · a concert grand, with strings under the second half',
  bpm: 74, loop: 1, big: 0, in: 0.4, out: 2.5, gain: 1.5,
  mix: { grand: 0.62, grandf: 0.62, vla: 0.2, vc: 0.26, vln: 0.5 },
  sections: [
    { name: 'ALONE', bars: 4, bpm: 70, build: () => [...left('Eb Abmaj7 Eb Abmaj7', 0.42, { open: 1 }), ...right(NOD, 'Eb Abmaj7 Eb Abmaj7', 0.5)] },
    { name: 'THE TUNE', bars: 8, slow: [120, 1.2], build: () => [...left(T, 0.42, { open: 1 }), ...right(A1, T, 0.62)] },
    { name: 'THE TUNE AGAIN', bars: 8, bpm: 76, build: () => [...left(T, 0.46), ...right(A2, T, 0.66, { third: 1 }), ...strings(T, 'pp')] },
    { name: 'HIGHER', bars: 8, bpm: 78, slow: [116, 1.35], build: () => [...left(UP, 0.5).map(e => ({ ...e, v: e.v * (0.9 + 0.35 * e.t / 128) })), ...right(B, UP, 0.74, { third: 1 }).map(e => ({ ...e, v: e.v * (0.88 + 0.3 * e.t / 128) })), ...strings(UP, 'p').map(e => ({ ...e, v: e.v * (0.7 + 0.8 * e.t / 128) })), ...violins(BV, 'p')] },
    { name: 'FIRST LIGHT', bars: 8, bpm: 76, slow: [116, 1.3], build: () => [...left(FL, 0.62), ...right(FLT, FL, 0.88, { oct8: 1, third: 1 }), ...strings(FL, 'mp'), ...violins(FLT, 'mf')] },
    { name: 'HOME', bars: 4, bpm: 70, slow: [44, 1.4], build: () => [...left('Eb Abmaj7 Eb Abmaj7', 0.42, { open: 1 }), ...right(HOME, 'Eb Abmaj7 Eb Abmaj7', 0.54)] },
  ],
});
})();
