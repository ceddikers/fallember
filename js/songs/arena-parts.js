'use strict';
// THE ARENA'S SONGS, WHAT THEY SHARE (2026-12-27, docs/plan/86-arena.md section 9). The parts are js/songs/epic.js's and js/songs/house.js's, and the rules docs/plan/09-music.md section 7's.
// Every Arena boss has one tune, a second one over the same chords (so that both can go at once), a broad one that starts with First Light's four notes, and a figure nobody else has (own).
//   ArSong.two(id, T, [first song's parts], [second song's parts])          makes SONGS[id] and SONGS[id + '-2'] (from its second half on)
// T   bl how long a bar is · bpm · root the low note it all falls on · min its key (C 0 .. B 11) · key how far First Light is from E-flat · drums its own drum lines for each level, or none
//     P p how it starts, alone · A a a2 the tune and the second one · B b the broad one · C c a slow bit · h hp one phrase of two bars, said again higher each time
//     ra rb the low rhythm under the tune and under the broad one · own(P, n, v, tr, half, lv) what only this one has · s { name, info, bpm, ra, rb }
// A part: [what, its name, { tr how much higher, lv 0 one player .. 3 everybody, who, line 'a2' for the second tune, with [line, who] another tune on top, choir }]
//   open  slow, one player and a piano (P p)    vamp  the figure and the low rhythm    blow  everybody on one note, then nothing    a b both    thrice    calm  First Light, slow    quiet  C c
//   grow: [who, who, who, who] one more joins every two bars    swap: [who, who] a bar each    climb  into: how much higher what comes next is, or 'light'    light  First Light with everybody    whole  both halves of it, 16 bars
// Tunes stay at or under D6 (E-flat 6 if they never go up three), or the violins run out of notes when it's said again higher.
const ArSong = (() => {
const E = Epic, H = House, { drums, hit, impact, rise, midi } = Mu, { prog } = H, NM = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const oct = who => (/^(horn|vc|bassoon|tbn)$/.test(who) ? -1 : 0), note = (t, inst, m, len, v, o = {}) => ({ t, inst, m, len, v, swell: 0, o }), name = m => NM[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
const deep = m => name(34 + (((m - 34) % 12) + 12) % 12);          // the lowest one the tuba has
const top = line => Math.max(...line.split(/\s+/).map(q => /^([A-G][#b]?\d)\./.exec(q)).filter(Boolean).map(m => midi(m[1]))), low = (line, tr) => (top(line) + tr > 82 ? -1 : 0);          // the choir sings it an octave down when it gets too high for them
const LV = [{ lh: 0, brass: 0, timp: 0, rv: 0.6, soft: 1, bow: 0, keys: 0, kit: 'pulse', kv: 0.6 }, { rv: 0.85, brass: 0.6, timp: 1, kit: 'march', run: 'vlaspic:62:.6', crash: 'f' },
  { timp: 1, brass: 1, kit: 'drive', crash: 'ff', run: 'vlaspic:64:.7', weight: 1 }, { timp: 1, brass: 1, kit: 'drive', crash: 'ff', run: ['vlaspic:64:.8', 'vlnspic:74:.5'], weight: 1, organ: 1 }];
const WHO = ['svln*1.05', E.WHO.strings, 'vln vln+1*.6 vla-1*1.1 horn-1 tpt-1*.9', E.WHO.all], OV = [1, 0.85, 0.75, 0.7];
// two tunes at once: the strings and winds have one, the brass the other
const TWO = [['vln*1.1 vla-1*1.1', 'horn-1*1.3'], ['vln vln+1*.6 vla*1.1', 'horn-1*1.5 clar-1*.9'], ['vln vln+1*.7 vla*1.1 flute+1*.5', 'horn-1*1.6 tpt-1*1.1 clar-1*.9'], ['vln vln+1*.8 flute+1*.7 oboe*.7 vla*1.2', 'horn-1*1.6 tpt-1*1.2 tbn-2*1.1 vc-1']];
const HM = { 16: '9..9..9.9..9..9.', 12: '9..9..9.9.9.', 14: '9..9.9.9..9.9.', 18: '9.....9.....9..9..', 20: '9...9...9...9.9.9.9.' }, HR = bl => HM[bl].replace(/9/g, 'R');
const KV = { taiko: 0.55, odaiko: 0.55, snare: 0.5, bdrum: 0.5, shime: 0.4, wood: 0.4 };
// the drums: the house's, or its own
function beat(T, q, n, o) {
  const D = T.drums && T.drums[q], bl = T.bl; if (!D) return [];
  return [...Object.entries(D).flatMap(([i, s]) => drums(s, i, 0, Math.max(1, n - 1), { barLen: bl, v: (KV[i] || 0.5) * (o.kv || 1) })), ...(n > 1 ? H.kit('drive', n - 1, 1, { barLen: bl, fill: 1, crash: 0, v: o.kv || 1 }) : []), ...(q ? [hit('crash', 1, 0, 0, q > 1 ? 'ff' : 'f', { barLen: bl })] : [])];
}
// a tune once through, with the figure and whatever goes on top of it
function tune(T, o, ch, line, rf) {
  const bl = T.bl, tr = o.tr || 0, q = o.lv ?? 1, P = prog(ch, { tr, barLen: bl }), x = { tr, bl }, L = { ...LV[q], ...o }, who = o.who || WHO[q];
  return [...E.bed(P, { bl, fill: 1, riff: rf, ...L, kit: T.drums && T.drums[q] ? 0 : L.kit }), ...beat(T, q, P.bars, L),
    ...(o.grow ? o.grow.flatMap((w, i) => E.play(line, w, x).filter(e => e.t >= i * 2 * bl - 0.01)) : o.swap ? o.swap.flatMap((w, i) => E.play(line, w, x).filter(e => Math.floor(e.t / bl + 1e-6) % 2 === i)) : E.play(line, who, x)),
    ...(L.keys === 0 ? [] : H.grand(line, P, 0, { tr, v: 0.9 })), ...(T.own && o.ov !== 0 ? T.own(P, P.bars, (o.ov || 1) * OV[q], tr, o.half, q) : []),
    ...(o.with ? E.play(T[o.with[0]], o.with[1], x) : []), ...(o.choir ? H.sing('ff ' + line, P, 0, { tr, oct: low(line, tr), parts: 2, vow: 'ao' }) : [])];
}
// a slow bit; a horn or a wind alone needs more than a violin does to stand over the piano
const alone = (P, l, x) => E.calm(P, l, x).map(e => (e.inst === x.who && !/^(svln|vc|piano)$/.test(x.who) && !e.soft ? { ...e, v: e.v * 1.5 } : e));
const K = {
  open: (T, o) => ({ bars: 4, k: o.k || 0.62, last: 1.3, build: () => alone(prog(T.P, { barLen: T.bl }), T.p, { who: o.who, roll: 1, oct: oct(o.who), heart: o.heart }) }),
  vamp: (T, o) => ({ bars: o.bars || 2, build: () => { const n = o.bars || 2, P = prog(Array(n).fill(T.A.split(' ')[0]).join(' '), { tr: o.tr || 0, barLen: T.bl }); return [...(T.own ? T.own(P, n, 1.15, o.tr || 0, o.half, 1) : []), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mf', attack: 0.2 }), ...H.pad(P, 'vctrem', 0, { mid: 53, dyn: 'mp', swell: 1 }), ...H.riff(P, 0, o.half ? T.s.ra || T.ra : T.ra, { v: 0.8, brass: o.lv ? 1 : 0 }), hit('timproll', o.lv ? 1 : 0, n - 1, 0, 'f', { barLen: T.bl })]; } }),
  blow: (T, o) => ({ bars: 2, build: () => { const bl = T.bl, P = prog(T.V || T.h, { tr: o.tr || 0, barLen: bl }), V = H.voices(P, { mid: 69 }), sung = P.ch.map((c, i) => name(V[i][2]) + '.' + c.len).join(' ');
    return H.hush([...impact(deep(midi(T.root) + (o.tr || 0)), 0, { barLen: bl, v: 1.5 }), ...(o.choir === 0 ? [] : H.sing('ff ' + sung, P, 0, { oct: low(sung, 0), parts: 3, vow: 'a' })), ...H.riff(P, 0, HR(bl)), ...H.hammer(P, 0, HM[bl], { v: 0.7 }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'ff' }), ...H.pad(P, 'organ', 0, { mid: 62, dyn: 'ff', release: 0.2 }), hit('timproll', 1, 1, 0, 'ff', { barLen: bl })], 2 * bl - (bl % 4 ? 2 : 4)); } }),
  a: (T, o) => ({ bars: 8, build: () => tune(T, o, T.A, T[o.line || 'a'], o.riff || (o.half ? T.s.ra || T.ra : T.ra)) }),
  both: (T, o) => K.a(T, { who: TWO[o.lv ?? 1][0], ...o, with: [(o.with || ['a2'])[0], (o.with || [])[1] || TWO[o.lv ?? 1][1]] }),
  b: (T, o) => ({ bars: 8, build: () => tune(T, { lv: 2, who: o.lv === 3 ? WHO[3] : 'vln vln+1*.6 horn-1*1.1 tpt-1*.9 vc-1', wave: o.lv === 3 ? 0 : 64, ov: 0, ...o }, T.B, T.b, o.riff || (o.half ? T.s.rb || T.rb : T.rb)) }),
  thrice: (T, o) => ({ bars: 2 * (o.trs || [0, 3, 6, 9]).length, build: () => { const bl = T.bl, X = E.thrice(T.h, T.hp, (o.trs || [0, 3, 6, 9]).map(x => x + (o.tr || 0)), (l, tr, bar) => E.play(l, 'vln*.84 vln-1*.65 vla-1*1.2 horn-1 tpt-1 tbn-2', { tr: tr > 5 ? tr - 12 : tr, bar, bl }), bl);
    return H.hush([...X.tune, ...H.hammer(X.P, 0, HM[bl], { v: 0.75 }), ...H.riff(X.P, 0, HR(bl)), ...H.low(X.P, 'organped', 0, { lo: 28, dyn: 'f' }), ...H.kit(bl === 20 ? 'drive' : 'march', 0, X.n, { barLen: bl, crash: 'f' }), ...X.tune.filter(e => e.inst === 'vln').map(e => ({ ...e, inst: 'piano', o: { release: 0.7 } }))], X.n * bl - (bl % 4 ? 2 : 4)); } }),
  calm: (T, o) => ({ bars: 8, k: o.k || 0.62, last: 1.4, build: () => { const L = E.LIGHT[T.bl]; return alone(prog(L.TP, { tr: T.key, barLen: T.bl }), L.T, { who: o.who || 'svln', tr: T.key, heart: 1, oct: oct(o.who), under: o.under }); } }),
  quiet: (T, o) => ({ bars: 4, k: o.k || 0.58, last: 1.4, build: () => alone(prog(T.C, { barLen: T.bl }), T.c, { who: o.who || 'svln', heart: 1, oct: oct(o.who) }) }),
  climb: (T, o) => ({ bars: (o.how || 'four') === 'four' ? 4 : 8, build: () => { const how = o.how || 'four', to = ((o.into === 'light' ? 3 + T.key + (o.up || 0) : T.min + (o.into || 0)) + 24) % 12, x = { bl: T.bl };
    return [...E.climb(how, to, x), ...(o.choir ? E.climb(how, to > (o.oct ?? 2) ? to - 12 : to, { ...x, choir: 1 }).filter(e => /^choir/.test(e.inst)) : [])]; } }),
  // First Light from the first note to the last, both halves of it
  whole: (T, o) => ({ bars: 16, build: () => { const L = E.LIGHT[T.bl], tr = T.key + (o.up || 0), line = L.T + ' | ' + L.S, P = prog(L.TP + ' ' + L.SP, { tr, barLen: T.bl }); return [...impact(deep(3 + tr + 24), 0, { barLen: T.bl, v: 0.7 }), ...impact(deep(3 + tr + 29), 8, { barLen: T.bl, v: 0.6 }), ...E.bed(P, { bl: T.bl, fill: 1, riff: o.half ? T.s.rb || T.rb : T.rb, ...LV[3], run: ['vlaspic:64:.7', 'vlnspic:71:.5'], kit: 'drive' }),
    ...E.play(line, o.who || 'horn-1*1.3 tpt-1 vc-1*1.1 vln vln+1*.5 flute+1*.5', { tr, bl: T.bl }).filter(e => !(e.inst === 'vln' && e.m > 95)), ...H.grand(line, P, 0, { tr, v: 0.8 }), ...H.sing('ff ' + L.T, P, 0, { tr, oct: low(L.T, tr), parts: 2, vow: 'ao' }), ...H.sing('ff ' + L.S, prog(L.SP, { tr, barLen: T.bl }), 8, { tr, oct: low(L.S, tr), parts: 2, vow: 'ao' })]; } }),
  light: (T, o) => ({ bars: 8, build: () => { const L = E.LIGHT[T.bl], tr = T.key + (o.up || 0), P = prog(L.TP, { tr, barLen: T.bl }); return [...impact(deep(3 + tr + 24), 0, { barLen: T.bl, v: 0.7 }), ...E.bed(P, { bl: T.bl, fill: 1, riff: o.half ? T.s.rb || T.rb : T.rb, ...LV[3], run: ['vlaspic:64:.7', 'vlnspic:71:.5'], kit: T.drums && T.drums[3] ? 0 : 'drive' }), ...beat(T, 3, 8, {}),
    ...E.play(L.T, o.who || 'horn-1*1.3 tpt-1 vc-1*1.1 vln vln+1*.6 flute+1*.6', { tr, bl: T.bl }), ...H.grand(L.T, P, 0, { tr, v: 0.8 }), ...(o.choir === 0 ? [] : H.sing('ff ' + L.T, P, 0, { tr, oct: low(L.T, tr), parts: 2, vow: 'ao' }))]; } }),
};
function two(id, T, one, second) {
  T.bl = T.bl || 16; const s = T.s;
  const put = (L, bpm, half) => L.map(([k, nm, o = {}]) => { const S = K[k](T, { ...o, half }), r = { name: nm, bars: S.bars, build: S.build }; if (S.k) { r.bpm = Math.round(bpm * S.k); r.slow = [(S.bars - 1) * T.bl, S.last]; } return r; }), at = L => Math.max(0, L.findIndex(q => !['open', 'vamp', 'blow'].includes(q[0])));
  SONGS[id] = A4Song.hands(E.song({ title: T.title, name: T.name, info: T.info, bpm: T.bpm, barLen: T.bl, gain: T.gain || 0.76, cut: false, ...(second ? { p2: id + '-2' } : {}), mix: T.mix || {}, sections: put(one, T.bpm, 0), loop: at(one) }));
  if (second) SONGS[id + '-2'] = A4Song.hands(E.song({ title: T.title + ', THE SECOND HALF', name: s.name, info: s.info, bpm: s.bpm, barLen: T.bl, gain: s.gain || T.gain || 0.74, cut: false, mix: T.mix || {}, rise: { bars: 2, build: () => rise(deep(midi(T.root)), 2, { barLen: T.bl }) }, sections: put(second, s.bpm, 1), loop: at(second) }));
}
const has = (c, m) => c.pcs.includes(((m % 12) + 12) % 12), up = (c, lo, n) => { const L = []; for (let m = lo; L.length < n; m++) if (has(c, m)) L.push(m); return L; }, down = (c, hi, n) => { const L = []; for (let m = hi; L.length < n; m--) if (has(c, m)) L.push(m); return L; };
return { two, note, up, down };
})();
