'use strict';
// AREA 4'S SONGS, WHAT THEY SHARE (2026-12-24). The parts are js/songs/epic.js's and js/songs/house.js's, and the rules docs/plan/09-music.md section 7's. An
// area 4 fight song goes: a few bars of what belongs to that one foe, its tune small, its tune with everybody, the answer (First Light's four notes are its
// first four), a slow bit, a climb, and both again higher. What makes each its own is the metre, who has the tune, and own(): a figure only they have.
// The boss songs start with one player alone and end, in the second half, with First Light played whole.
const A4Song = (() => {
const E = Epic, H = House, { prog } = H, down = who => (/^(horn|vc|bassoon)$/.test(who) ? -1 : 0);
// These tunes sit high, and the piano has them in octaves: where its top octave runs off the end of the recordings (B-flat 6 and up), it has the lower one instead
const hands = S => { for (const x of S.sections) { const b = x.build; x.build = () => b().map(e => (e.inst === 'piano' && e.m > 93 ? { ...e, m: e.m - (e.m > 105 ? 36 : 24) } : e)); } return S; };
// one of the short ones (the fights, the elites)
function short(id, o) {
  const bl = o.bl || 16, up = o.up == null ? 3 : o.up, B0 = { bl, fill: 1 }, own = (tr, n, v = 1) => (o.own ? o.own(prog(o.A, { tr, barLen: bl }), n, v, tr) : []);
  const a = (tr, q) => [...E.round(o.A, o.a, { ...B0, tr, riff: o.ra, brass: 0, timp: 0, keys: 0, crash: 'f', ...q }), ...own(tr, 8, q.ov)], b = (tr, q) => E.round(o.B, o.b, { ...B0, tr, riff: o.rb, weight: 1, kit: 'drive', crash: 'ff', ...q });
  SONGS[id] = hands(E.song({ title: o.title, name: o.name, info: o.info, bpm: o.bpm, barLen: bl, gain: o.gain || 0.7, mix: o.mix || {},
    sections: [
      { name: o.n[0], bars: o.in || 2, build: () => { const P = prog(o.intro, { barLen: bl }); return [...(o.own ? o.own(P, o.in || 2, 1.2, 0) : []), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'mf' }), ...(o.first ? E.play(o.first[0], o.first[1], { bl }) : [])]; } },
      { name: o.n[1], bars: 8, build: () => a(0, { who: o.solo, lh: 0, bow: o.bow || 0, rv: 0.65, soft: 1, kit: o.k0 || 'light', kv: 0.7 }) },
      { name: o.n[2], bars: 8, build: () => a(0, { who: o.all, rv: 0.85, timp: 1, brass: 0.7, kit: o.k1 || 'march', run: o.run1, ov: 0.8 }) },
      { name: o.n[3], bars: 8, build: () => b(0, { who: o.big || 'vln vln+1*.6 horn-1*1.1 tpt-1*.9 vc-1', run: 'vlaspic:63:.7', wave: o.wave }) },
      { name: o.n[4], bars: 4, bpm: Math.round(o.bpm * 0.64), slow: [3 * bl, 1.4], build: () => E.calm(prog(o.C, { barLen: bl }), o.c, { who: o.alone || 'oboe', heart: o.heart, oct: down(o.alone) }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', o.to, { bl }) },
      { name: o.n[2] + ', HIGHER', bars: 8, build: () => a(up, { who: o.all2 || 'vln vln-1*.8 vla-1*1.1 horn-1 tpt-1*.9 clar*.7', rv: 0.95, timp: 1, brass: 1, kit: 'drive', crash: 'ff', run: 'vlaspic:64:.7', ov: 0.7, keys: 1 }) },
      { name: o.n[3] + ', HIGHER', bars: 8, build: () => b(up, { who: E.WHO.all, run: ['vlaspic:64:.8', 'vlnspic:74:.5'], organ: o.organ, timp: 1 }) },
    ] }));
}
// a boss's two halves. A2, a2: his tune turned over, for the second; key: how far First Light is from E-flat at the end
function boss(id, o) {
  const bl = o.bl || 16, B0 = { bl, fill: 1 }, base = { lh: 0, brass: 0, timp: 0, rv: 0.6, soft: 1, bow: 0, keys: 0 }, own = (ch, tr, n, v = 1) => (o.own ? o.own(prog(ch, { tr, barLen: bl }), n, v, tr) : []);
  const a = (tr, q) => [...E.round(o.A, o.a, { ...B0, tr, riff: o.ra, crash: 'f', ...q }), ...own(o.A, tr, 8, q.ov)], b = (tr, q) => E.round(o.B, o.b, { ...B0, tr, riff: o.rb, weight: 1, kit: 'drive', crash: 'ff', ...q });
  const s = o.s || {}, x = (tr, q) => [...E.round(s.A || o.A, s.a || o.a, { ...B0, tr, riff: s.ra || o.ra, crash: 'ff', ...q }), ...own(s.A || o.A, tr, 8, q.ov)], L = E.LIGHT[bl];
  const light = (tr, who, q) => { const P = prog(L.TP, { tr, barLen: bl }); return [...E.bed(P, { ...B0, riff: s.rb || o.rb, weight: 1, kit: 'drive', crash: 'ff', timp: 1, run: ['vlaspic:64:.7', 'vlnspic:71:.5'], ...q }), ...E.play(L.T, who, { tr, bl }), ...H.grand(L.T, P, 0, { tr, v: 0.8 })]; };
  SONGS[id] = hands(E.song({ title: o.title, name: o.name, info: o.info, bpm: o.bpm, barLen: bl, gain: 0.76, cut: false, p2: id + '-2', mix: o.mix || {},
    sections: [
      { name: o.n[0], bars: 4, bpm: Math.round(o.bpm * 0.6), slow: [3 * bl, 1.3], build: () => E.calm(prog(o.P, { barLen: bl }), o.p, { who: o.alone, roll: 1, oct: down(o.alone) }) },
      { name: o.n[1], bars: 8, build: () => a(0, { ...base, who: o.solo, kit: 'pulse', kv: 0.6 }) },
      { name: o.n[2], bars: 8, build: () => a(0, { who: E.WHO.strings, rv: 0.85, brass: 0.6, timp: 1, kit: 'march', run: 'vlaspic:62:.6', ov: 0.8 }) },
      { name: o.n[3], bars: 8, build: () => b(0, { who: 'vln vln+1*.6 horn-1*1.1 tpt-1*.9 vc-1', run: 'vlaspic:63:.7', wave: 64 }) },
      { name: o.n[4], bars: 8, bpm: Math.round(o.bpm * 0.62), slow: [7 * bl, 1.4], build: () => E.calm(prog(L.TP, { tr: o.key, barLen: bl }), L.T, { who: o.alone2 || 'svln', tr: o.key, heart: 1, oct: down(o.alone2) }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', o.to, { bl }) },
      { name: o.n[2] + ', HIGHER', bars: 8, build: () => a(o.up, { who: 'vln vln+1*.6 vla-1*1.1 horn-1 tpt-1*.9', timp: 1, kit: 'drive', crash: 'ff', run: 'vlaspic:64:.7', ov: 0.7 }) },
      { name: o.n[3] + ', HIGHER', bars: 8, build: () => b(o.up, { who: E.WHO.all, run: ['vlaspic:64:.8', 'vlnspic:74:.5'], timp: 1 }) },
    ], loop: 1 }));
  SONGS[id + '-2'] = hands(E.song({ title: o.title + ', THE SECOND HALF', name: s.name, info: s.info, bpm: s.bpm, barLen: bl, gain: 0.76, cut: false, mix: o.mix || {},
    sections: [
      { name: s.n[0], bars: 4, build: () => E.climb('four', s.to0, { bl }) },
      { name: s.n[1], bars: 8, build: () => x(s.tr, { who: 'vln vln-1*.8 horn-1*1.1 vc-1 tpt-1*.8', timp: 1, brass: 1, kit: 'drive', run: 'vlaspic:63:.8', ov: 0.8 }) },
      { name: s.n[2], bars: 8, build: () => b(s.tr, { who: 'vln vln+1*.7 horn-1*1.1 tpt-1 vc-1', riff: s.rb || o.rb, run: ['vlaspic:63:.8'], timp: 1, wave: 65 }) },
      { name: s.n[3], bars: 4, bpm: Math.round(s.bpm * 0.55), slow: [3 * bl, 1.4], build: () => E.calm(prog(s.C, { barLen: bl }), s.c, { who: s.alone || o.alone, heart: 1, oct: down(s.alone || o.alone) }) },
      { name: 'THE CLIMB', bars: 4, build: () => E.climb('four', s.to, { bl }) },
      { name: s.n[1] + ', EVERYBODY', bars: 8, build: () => x(s.tr + (s.up || 2), { who: E.WHO.all, organ: 1, timp: 1, brass: 1, kit: 'drive', run: ['vlaspic:64:.8', 'vlnspic:74:.5'], ov: 0.7 }) },
      { name: 'FIRST LIGHT', bars: 8, build: () => light(s.key, 'horn-1*1.3 tpt-1 vc-1*1.1 vln vln+1*.6 flute+1*.6', { organ: 1 }) },
    ], loop: 1 }));
}
return { short, boss, hands };
})();
