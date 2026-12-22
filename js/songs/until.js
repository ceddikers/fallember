'use strict';
// "UNTIL FIRST LIGHT" (2026-12-22). The user: "i wanna see your take on the theme of the game using the tools we have". Claude's own piece on First Light.
// Not in the game yet: index.html doesn't load it. Hear it with  node tools/rendersong.js until
//
// Three ideas, all of them from the tune itself:
//   1. THE HOME CHORD IS HELD BACK. First Light is in E-flat, and an E-flat chord isn't played until the sun comes up (bar 31). Before that the tune is the
//      same, note for note, over chords that never settle: over A-flat, over D-flat, over C minor, and once in the minor.
//   2. ITS TWO HALVES FIT TOGETHER. The flute's half and the violins' half (js/songs/title.js) have only ever been played one after the other. Over the
//      violins' chords both can go at once, note for note, and in BOTH HALVES they do.
//   3. THE TUNE FALLS, AND AT THE END IT RISES. Its first four notes are G F E-flat, down to B-flat. Backwards they climb: B-flat E-flat F G. The violins
//      climb them to reach the sunrise, the horns call them, and the piano ends on them. (docs/plan/12-story.md: when the wound closes the embers rise,
//      and "until then they have only ever fallen".)
// It stays in one key, because coming home is the event. No drum kit; the choir sings in five bars and holds the last chord.
(() => {
const { seq, hit, midi } = Mu, H = House, { prog } = H, R = Math.random;
const arch = u => Math.sin(Math.PI * Math.pow(Math.min(1, Math.max(0, u)), 1.2));
const at = (bar, list) => list.map(e => ({ ...e, t: e.t + bar * 16 }));
// louder (or softer) from a to z between two bars
const grow = (list, a, z, b0, b1) => list.map(e => ({ ...e, v: e.v * (a + (z - a) * Math.min(1, Math.max(0, (e.t - b0 * 16) / ((b1 - b0) * 16)))) }));

// Time, as a player keeps it: each phrase leans on its start, moves through its middle and settles at its end. phrases: how many bars each one has
function breathe(list, phrases, d) {
  const ends = []; let s = 0; for (const n of phrases) { ends.push([s, n * 16]); s += n * 16; }
  const w = t => { const p = ends.find(([a, L]) => t < a + L - 1e-9); if (!p) return t; const u = (t - p[0]) / p[1]; return p[0] + p[1] * (u + d * Math.sin(2 * Math.PI * u) / (2 * Math.PI)); };
  return list.map(e => { const t = w(e.t); return { ...e, t, len: w(e.t + e.len) - t }; });
}
// The piano's left hand, a bar to a string, a note each eighth (o.every: sixteenths). '_' nothing, '+' notes rolled up from the bottom, '/' a new pedal.
// Everything rings until the pedal changes.
function left(bars, v, o = {}) {
  const st = o.every || 2, out = [];
  bars.forEach((s, b) => {
    let i = 0; const ns = [], up = [];
    for (const x of s.split(' ')) { if (x === '/') { up.push(i * st); continue; } if (x !== '_') x.split('+').forEach((n, k) => ns.push([i * st, midi(n), k])); i++; }
    up.push(16); let ped = -1;
    for (const [t, m, k] of ns) {
      const end = up.find(q => q > t), first = end !== ped; ped = end;
      out.push({ t: b * 16 + t, inst: o.inst || 'grand', m, len: end - t, v: v * (first ? 1.14 : 0.7 + 0.14 * arch(t / 16)), swell: 0, o: { release: 1.1, late: k * 0.055 + R() * 0.014 } });
    }
  });
  return out;
}
// The piano's right hand: the tune, shaped over every four bars and a hair behind the left. o.oct: in octaves
function right(line, v, o = {}) {
  return seq('f ' + line, o.inst || 'grandf', 0).flatMap(e => {
    const k = v * (0.84 + 0.26 * arch((e.t % 64) / 64)) * (e.len >= 6 ? 1.06 : e.len <= 2 ? 0.9 : 1), x = { ...e, v: k, len: e.len + 1, o: { release: 1.3, late: 0.014 + R() * 0.016 } };
    return o.oct ? [x, { ...x, m: x.m - 12, v: k * 0.7, o: { ...x.o, late: 0.006 } }] : [x];
  });
}
const low = (P, dyn, o = {}) => [...H.low(P, 'cb', 0, { lo: 29, dyn, attack: 0.3, release: 1, ...o }), ...(o.vc === 0 ? [] : H.low(P, 'vc', 0, { lo: 40, dyn, attack: 0.3, release: 1, ...o }).map(e => ({ ...e, soft: 1 })))];

// ---------------------------------------------------------------- the tune, its two halves
const FLUTE = 'G5.4 F5.2 Eb5.2 Bb4.8 | F5.4 Eb5.2 D5.2 Bb4.8 | Eb5.4 D5.2 C5.2 G5.6 F5.2 | Eb5.12 r.4 | Ab5.4 G5.2 F5.2 C5.8 | D5.4 Eb5.2 F5.2 Bb5.8 | G5.6 F5.2 Eb5.4 C5.4 | D5.12 r.4';
const VIOLINS = 'C6.6 Bb5.2 Ab5.4 Eb5.4 | D6.6 C6.2 Bb5.4 F5.4 | Bb5.4 G5.4 D6.8< | Eb6.8 D6.4 C6.4 | Ab5.4 C6.4 F6.8< | F6.6 Eb6.2 D6.4 Bb5.4 | Eb6.16';
const loud = (list, k) => list.map(e => ({ ...e, v: e.v * k }));
const down = s => s.replace(/([A-G][b#]?)(\d)/g, (_, n, o) => n + (o - 1));

// ---------------------------------------------------------------- 1. a piano, low and alone. The first two chords come in late, under the last note of the tune
const L1 = [
  '_ _ _ _ Ab1+Eb2+C3+G3 _ _ _', '_ _ _ _ G1+D2+F3 _ _ _', 'F1 C2 Ab2 Eb3 Ab3 C4 Ab3 Eb3', 'C2 G2 Eb3 G3 Bb3 G3 Eb3 G2',
  'Db2 Ab2 C3 F3 Ab3 F3 C3 Ab2', 'D2 Bb2 F3 Ab3 D4 Ab3 F3 Bb2', 'C2 G2 Eb3 Bb3 / A1 G2 C3 Eb3', 'Ab1 F2 Bb2 F3 Ab3 F3 Bb2 F2',
];
const dark = () => breathe([...left(L1, 0.46), ...right(down(FLUTE), 0.66), ...at(3, right('r.8 G4.2 Bb4.2 C5.4', 0.46))], [2, 2, 2, 2], 0.13);

// ---------------------------------------------------------------- 2. one violin on its lowest string, then up the octave; the piano answers in its long notes
const L2 = [
  'Ab1 Eb2 C3 G3 C4 G3 C3 Eb2', 'Ab1 F2 D3 F3 Bb3 F3 D3 F2', 'G1 D2 Bb2 F3 Bb3 F3 Bb2 D2', 'C2 G2 Eb3 G3 Bb3 G3 / E2 Bb2',
  'F2 C3 Eb3 Ab3 C4 Ab3 Eb3 C3', 'D2 Bb2 F3 Ab3 D4 Ab3 F3 Bb2', 'Db2 Ab2 F3 Ab3 C4 Ab3 F3 Ab2', 'C2 G2 Bb2 F3 / C2 G2 Bb2 E3',
];
const P2 = 'Abmaj7 Bb/Ab Gm7 Cm7,Cm7,Cm7,C7/E Fm7 Bb7/D Dbmaj7 C7sus,C7';
const violin = () => {
  const P = prog(P2), late = l => l.filter(e => e.t >= 64 - 1e-6);
  return breathe([
    ...left(L2, 0.4),
    ...H.solo('mf G4.4 F4.2 Eb4.2 Bb3.8 | F4.4 Eb4.2 D4.2 Bb3.8 | Eb4.4 D4.2 C4.2 G4.6 F4.2 | Eb4.8 G4.2 C5.2 E5.2 G5.2 | f Ab5.4 G5.2 F5.2 C5.8 | D5.4 Eb5.2 F5.2 Bb5.8 | G5.6 F5.2 Eb5.4 C5.4 | mf D5.12> r.4', 0),
    ...right('r.10 Eb5.2 G5.2 C6.2 | Bb5.8 r.2 D5.2 F5.2 Ab5.2 | G5.6 F5.2 D5.8 | r.16 | r.16 | r.16 | r.16 | r.8 G5.2 Bb5.2 C6.4', 0.5),
    ...late([...H.pad(P, 'vla', 0, { mid: 60, dyn: 'pp', attack: 0.7, release: 1.2 }), ...low(P, 'pp')]),
  ], [2, 2, 2, 2], 0.1);
};

// ---------------------------------------------------------------- 3. the violins' half on the cellos, over a bass that climbs a half step or a step a bar, F to C.
// Over it the violins come down to meet it: G F E-flat D C, First Light's first bars with a bar to a note. It arrives, and it's the wrong place (C minor)
const L3 = ['F1 C2 Ab2 Eb3 Ab3 Eb3 Ab2 C2', 'G1 D2 Bb2 F3 Bb3 F3 Bb2 D2', 'Ab1 Eb2 C3 G3 C4 G3 C3 Eb2', 'A1 G2 C3 Eb3 G3 Eb3 C3 G2'];
const L3B = ['Bb1 F2 Ab2 Eb3 F3 Ab3 C4 Eb4 F4 Eb4 C4 Ab3 F3 Eb3 Ab2 F2', 'B1 G2 B2 D3 F3 G3 B3 D4 F4 D4 B3 G3 F3 D3 B2 G2', 'C2 G2 C3 Eb3 G3 C4 Eb4 G4 C5 G4 Eb4 C4 G3 Eb3 C3 G2', 'C2 G2 Eb3 G3 _ _ _ _ _ _ _ _ _ _ _ _'];
const climb = () => {
  const P = prog('Fm7 Gm7 Abmaj7 Ah7 Bb7sus G7/B Cm Cm'), S = { attack: 0.09, release: 0.6, vib: 13 };
  return breathe([
    ...grow([...left(L3, 0.46), ...at(4, left(L3B, 0.5, { every: 1 }))], 0.92, 1.28, 0, 6).map(e => (e.t >= 112 ? { ...e, v: e.v * 0.55 } : e)),
    ...seq('mf C4.6 Bb3.2 Ab3.4 Eb3.4 | D4.6 C4.2 Bb3.4 F3.4 | Bb3.4 G3.4 D4.8< | f Eb4.8 D4.4 C4.4 | Ab3.4 C4.4 F4.8< | F4.6 Eb4.2 D4.4 B3.4 | ff Eb4.16> | r.16', 'vc', 0, { ...S, v: 1.3 }),
    ...seq('p G5.16 | F5.16 | Eb5.8 D5.8 | C5.16', 'vln', 0, { ...S, attack: 0.5, v: 0.85 }), ...seq('mp G5.16 | F5.16 | Eb5.8 D5.8 | C5.16>', 'flute', 0, { attack: 0.2, release: 0.8, vib: 12, v: 0.7 }),
    ...seq('r.64 | mf Ab4.4 C5.4 F5.8< | f F5.6 Eb5.2 D5.4 B4.4 | ff Eb5.32>', 'vln', 0, { ...S, attack: 0.1, release: 1.6, v: 0.62 }),
    ...grow(H.wave(P, 0, { dyn: 'mp', mid: 60 }).filter(e => e.t < 112), 0.8, 1.35, 0, 6),
    ...grow(low(P, 'mp', { vc: 0, v: 1.2 }).filter(e => e.t < 112), 0.9, 1.5, 0, 6),
    ...seq('r.64 | mp F4.8 Eb4.8 | mf G3.8 F4.8 | f G4.4 F4.2 Eb4.2 C4.8> | r.16', 'horn', 0, { attack: 0.1, release: 1, vib: 5 }),
    ...seq('r.64 | mp Bb2.16< | mf B2.16< | f C3.16>', 'tbn', 0, { attack: 0.15, release: 0.9 }),
    hit('timproll', 0, 5, 0, 'p'), ...H.tuned(P, 0, '................|................|................|................|................|................|R...............', { dyn: 'mf' }), hit('cym', 1, 5, 0, 'p'),
  ], [2, 2, 4], 0.07);
};

// ---------------------------------------------------------------- 4. the violins' E-flat holds and the chord changes under it: the tune in the minor. Then B-flat, E-flat, F
const L4 = ['B1 Gb2 Eb3 Gb3 Bb3 Gb3 Eb3 Gb2', 'Db2 Ab2 Eb3 F3 Ab3 F3 Eb3 Ab2', 'Ab1 Eb2 B2 Gb3 B3 Gb3 B2 Eb2', 'Ab1 Eb2 B2 Eb3 Bb3 Eb3 B2 Eb2'];
const L4B = ['B1 Gb2 B2 Eb3 Gb3 Bb3 Eb4 Gb4 Bb4 Gb4 Eb4 Bb3 Gb3 Eb3 B2 Gb2', 'Db2 Ab2 Db3 F3 Ab3 Db4 F4 Ab4 Db5 Ab4 F4 Db4 Ab3 F3 Db3 Ab2'];
const almost = () => {
  const P = prog('B Db Abm7 Abm B Db'), S = { attack: 0.5, release: 0.3, vib: 13 }, in4 = l => l.filter(e => e.t >= 48 - 1e-6);
  return H.hush([
    ...breathe([...left(L4, 0.34), ...right('Gb5.4 F5.2 Eb5.2 Bb4.8 | F5.4 Eb5.2 Db5.2 Ab4.8 | Eb5.4 Db5.2 B4.2 Gb5.6 F5.2 | Eb5.12 r.4', 0.46)], [2, 2, 2], 0.12),
    ...seq('pp Eb5.16>', 'vln', 0, { attack: 0.6, release: 1.5, vib: 13, v: 0.8 }),
    ...at(4, left(L4B, 0.5, { every: 1 }).map(e => ({ ...e, v: e.v * (0.8 + 0.42 * e.t / 32) }))),
    ...seq('r.48 | pp Bb4.16< | mp Eb5.16< | mf F5.16<', 'vln', 0, S), ...seq('r.48 | r.16 | p Eb6.16< | mp F6.16<', 'vln', 0, { ...S, v: 0.8 }),
    ...grow(in4([...H.pad(P, 'vla', 0, { mid: 62, dyn: 'mf', attack: 0.4, release: 0.3 }), ...low(P, 'mf', { release: 0.3 })]), 0.45, 1.15, 3, 6),
    ...seq('r.64 | mp Gb4.16< | f Ab4.16<', 'horn', 0, { attack: 0.25, release: 0.3, vib: 5 }), ...seq('r.64 | mp B2+Gb3.16< | f Db3+Ab3.16<', 'tbn', 0, { attack: 0.3, release: 0.3 }),
    hit('timproll', 0, 4, 0, 'p'), hit('timproll', 1, 5, 0, 'f'), hit('cym', 1, 5, 0, 'mf'),
  ], 94);
};

// ---------------------------------------------------------------- 5. the first E-flat chord
const P5 = 'Eb Bb/D Cm7 Ab Fm7 Bb7 Eb/G,Cm7 Bb,Bb/Ab';
const L5 = ['Eb2 Bb2 G3 Bb3 Eb4 Bb3 G3 Bb2', 'D2 Bb2 F3 Bb3 D4 Bb3 F3 Bb2', 'C2 G2 Eb3 G3 Bb3 G3 Eb3 G2', 'Ab1 Eb2 C3 Eb3 Ab3 Eb3 C3 Eb2', 'F1 C2 Ab2 Eb3 Ab3 Eb3 C3 C2', 'Bb1 F2 D3 F3 Bb3 F3 D3 F2', 'G1 Eb2 Bb2 G3 / C2 G2 Eb3 Bb3', 'Bb1 F2 D3 F3 / Ab1 F2 D3 F3'];
const dawn = () => {
  const P = prog(P5);
  return breathe(loud([
    ...H.lead(FLUTE, P, 0, { v: 0.92 }).map(e => (e.inst === 'vln' ? { ...e, v: e.v * 0.74 } : e.inst === 'piano' ? { ...e, v: e.v * 1.15 } : e)), ...left(L5, 0.62, { inst: 'grandf' }),
    ...H.run(P, 'harp', 0, { every: 2, hold: 3, mid: 62, dyn: 'mf', pat: [0, 1, 2, 3, 4, 5, 4, 3] }),
    ...H.pad(P, 'vla', 0, { mid: 60, dyn: 'mf', attack: 0.2, release: 0.8 }), ...low(P, 'f'), ...H.low(P, 'organped', 0, { lo: 24, dyn: 'mp', attack: 0.3, release: 1 }),
    ...seq('f G3.8 Bb3.4 Eb4.4 | F4.12 D4.4 | C4.8 Eb4.4 G4.4 | Ab4.4 G4.4 Eb4.4 C4.4 | C4.8 F4.4 Ab4.4 | F4.8 D4.4 F4.4 | G4.8 Eb4.8 | F4.4 G4.4 Ab4.4 Bb4.4<', 'horn', 0, { attack: 0.09, release: 0.7, vib: 5, v: 1.35 }),
    ...grow(H.pad(P, 'tbn', 0, { mid: 53, dyn: 'mp', attack: 0.15, release: 0.6 }), 0.8, 1.2, 0, 8),
    ...H.sing('f G4.16 | F4.16>', prog('Eb Bb/D'), 0, { parts: 3, men: 'bass', vow: 'a' }),
    ...H.tuned(P, 0, 'R...............|................|r...............|................|R...............|................|r.......r.......|R.......r.r.r.r.', { dyn: 'mf' }),
    hit('crash', 0, 0, 0, 'f'), hit('gong', 1, 0, 0, 'mf'), hit('bdrum', 0, 0, 0, 'mf'), hit('bdrum', 1, 4, 0, 'mf'), hit('timproll', 0, 7, 0, 'mf'), hit('cym', 1, 7, 0, 'mf'),
  ], 1.12), [2, 2, 2, 2], 0.05);
};

// ---------------------------------------------------------------- 6. the two halves at once: the violins' on top, the flute's under it on horns, trumpets, violas and the piano.
// Then the four notes backwards, on the horns
const P6 = 'Ab Bb/Ab Gm7 Cm7 Fm7 Bb7 Cm7,Ah7 Abmaj7,Bb Eb B,Db Eb Eb';
const L6 = ['Ab1 Eb2 C3 Eb3 Ab3 Eb3 C3 Eb2', 'Ab1 F2 D3 F3 Bb3 F3 D3 F2', 'G1 D2 Bb2 D3 G3 D3 Bb2 D2', 'C2 G2 Eb3 G3 Bb3 G3 Eb3 G2', 'F1 C2 Ab2 C3 F3 C3 Ab2 C2', 'Bb1 F2 D3 F3 Ab3 F3 D3 F2', 'C2 G2 Eb3 G3 / A1 G2 C3 Eb3', 'Ab1 Eb2 C3 G3 / Bb1 F2 D3 F3',
  'Eb2 Bb2 G3 Bb3 Eb4 Bb3 G3 Bb2', 'B1 Gb2 Eb3 Gb3 / Db2 Ab2 F3 Ab3', 'Eb1 Eb2 Bb2 G3 Bb3 G3 Bb2 Eb2', 'Eb2 Bb2 G3 _ _ _ _ _'];
const both = () => {
  const P = prog(P6), W = { attack: 0.05, release: 0.6, vib: 6 }, S = { attack: 0.06, release: 0.7, vib: 14 };
  const top = VIOLINS + ' | C6.8 D6.4 F6.4<', under = down(FLUTE) + ' | Bb3.8 Eb4.2 F4.2 G4.4 | Eb4.8 F4.8< | G4.16 | r.16', fade = l => grow(l, 1, 0.5, 10.6, 12);
  return breathe(fade([
    ...seq('ff ' + top + ' | G5+Eb6.16 | Eb6.8 F6.8< | G5+Bb5+Eb6.16 | mf G5+Bb5.16>', 'vln', 0, { ...S, v: 0.68 }), ...seq('f ' + down(top) + ' | G5.16 | Eb5.8 F5.8< | G5.16 | r.16', 'vln', 0, { ...S, v: 0.5 }),
    ...seq('ff ' + top + ' | G6.16 | Eb6.8 F6.8< | G6.16> | r.16', 'flute', 0, { ...S, v: 0.85 }), ...seq('f ' + down(top) + ' | Bb4.16 | r.16 | Bb4.16> | r.16', 'oboe', 0, { ...W, v: 0.8 }),
    ...seq('ff ' + under, 'horn', 0, { ...W, v: 1.7 }), ...seq('ff ' + under, 'tpt', 0, { ...W, v: 1.15 }), ...seq('ff ' + under, 'vla', 0, { ...S, v: 1.6 }), ...seq('ff ' + under, 'vc', 0, { ...S, v: 1.35 }),
    ...H.grand(under.replace(' | r.16', ''), P, 0, { v: 1.15, fill: 0 }), ...left(L6, 0.66, { inst: 'grandf' }),
    ...H.wave(P, 0, { dyn: 'mf', mid: 64, v: 0.9 }).filter(e => e.t < 176), ...H.run(P, 'harp', 0, { every: 2, hold: 3, mid: 64, dyn: 'mf', pat: [0, 1, 2, 3, 4, 5, 4, 3] }).filter(e => e.t < 176),
    ...low(P, 'ff', { vc: 0 }), ...H.low(P, 'organped', 0, { lo: 24, dyn: 'mf', attack: 0.3, release: 1.2 }), ...H.pad(prog(P6.replace('Abmaj7,', 'Ab,')), 'tbn', 0, { mid: 53, dyn: 'f', attack: 0.1, release: 0.7 }), ...H.low(P, 'tuba', 0, { lo: 34, dyn: 'mf', release: 0.7 }),
    ...at(6, H.sing('f Eb5.8 Eb5.8 | C5.8 D5.8', prog('Cm,Ah7 Ab,Bb'), 0, { parts: 3, men: 'bass', vow: 'ao' })), ...at(10, H.sing('f Eb5.32>', prog('Eb Eb'), 0, { parts: 3, men: 'bass', vow: 'a' })), ...at(5, H.sing('mf D5.16<', prog('Bb7'), 0, { parts: 2, men: 'bass', vow: 'o' })),
    ...H.tuned(P, 0, 'R.......r.......|r...............|R.......r.......|r.........r.r...|R.......r.......|R.......r.r.r.r.|R.......R.......|R.......R.r.r.r.|R.......r.......|R.......R.r.r.r.|R...............|................', { dyn: 'f' }),
    hit('timproll', 1, 7, 0, 'mf'), hit('timproll', 1, 9, 0, 'f'), hit('timproll', 0, 10, 4, 'mf'), hit('cym', 1, 3, 0, 'mf'), hit('cym', 1, 7, 0, 'mf'), hit('cym', 1, 9, 0, 'f'),
    hit('crash', 0, 0, 0, 'f'), hit('crash', 0, 4, 0, 'f'), hit('crash', 1, 8, 0, 'f'), hit('crash', 1, 10, 0, 'ff'), hit('gong', 1, 10, 0, 'mf'), ...[0, 4, 8, 10].map(b => hit('bdrum', 0, b, 0, 'f')),
  ]), [2, 2, 2, 2, 4], 0.05);
};

// ---------------------------------------------------------------- 7. the piano by itself, as it began, with the right chords this time. The minor four once. Then the four notes, going up
const L7 = ['_ _ _ _ Eb2+Bb2+G3 _ _ _', '_ _ _ _ D2+Bb2+F3 _ _ _', 'Ab1 Eb2 C3 G3 C4 G3 C3 Eb2', 'Ab1 Eb2 B2 F3 Ab3 F3 B2 _', 'Eb1 Bb1 Eb2 Bb2 G3 _ _ _', 'Ab1 Eb2 C3 G3 _ _ _ _', 'Eb1+Eb2+Bb2+G3 _ _ _ _ _ _ _', '_ _ _ _ _ _ _ _'];
const home = () => {
  const l7 = left(L7, 0.46).map(e => (e.t >= 96 ? { ...e, len: 160 - e.t } : e)), S = { attack: 1, release: 2.2, vib: 10, v: 0.55 };
  return breathe([
    ...l7, ...right('G4.4 F4.2 Eb4.2 Bb3.8 | F4.4 Eb4.2 D4.2 Bb3.8 | Eb4.4 D4.2 C4.2 G4.6 F4.2 | Eb4.12 r.4 | Bb3.8 Eb4.2 F4.2 G4.4 | Bb4.8 Eb5.2 F5.2 G5.4 | Bb5.4 Eb6.28', 0.62),
    ...seq('r.64 | ppp Eb3+Bb3.16< | pp Eb3+C4.16 | pp Eb3+Bb3.24>', 'vla', 0, S).map(e => ({ ...e, m: Math.max(48, e.m), soft: 1 })), ...seq('r.64 | pp G4.16< | p G4.16 | pp G4.24>', 'vln', 0, S).map(e => ({ ...e, soft: 1 })),
  ], [2, 2, 2, 2], 0.12);
};

SONGS.until = H.song({
  title: "CLAUDE'S TAKE", name: 'Until First Light', info: 'E-flat major · 4/4 · about 66 bpm, moving · piano, one violin, then the whole orchestra',
  bpm: 66, loop: 0, once: 1, in: 0.05, out: 3, gain: 1,
  mix: { ...H.MIX, grand: 1.02, grandf: 1.0, harp: 0.4, horn: 0.8, tpt: 0.24, organped: 0.26, svln: 1.05 },
  sections: [
    { name: 'IN THE DARK', bars: 8, bpm: 58, slow: [116, 1.35], build: dark },
    { name: 'ONE VIOLIN', bars: 8, bpm: 66, slow: [118, 1.25], build: violin },
    { name: 'THE CLIMB', bars: 8, bpm: 74, slow: [98, 1.3], build: climb },
    { name: 'ALMOST', bars: 6, bpm: 62, slow: [80, 1.3], build: almost },
    { name: 'FIRST LIGHT', bars: 8, bpm: 74, slow: [118, 1.12], build: dawn },
    { name: 'BOTH HALVES', bars: 12, bpm: 76, slow: [144, 1.45], build: both },
    { name: 'HOME', bars: 8, bpm: 58, slow: [72, 1.5], build: home },
  ],
});
})();
