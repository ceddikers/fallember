'use strict';
// BIG FIGHT SONGS, THE PARTS (2026-12-14). The user, on the Shrouded Man's, the Saint's and the fused boss's songs and the better orchestra: "use the study today to
// remake boss and important fight themes to be more epic". js/songs/house.js has the instruments' figures; this has the pieces a whole fight song is put together from.
// The tunes, keys, rhythms and shapes are in the songs (fight.js, elite.js, elites.js, places.js, area2.js, boss*.js). The rules are in docs/plan/09-music.md, section 7.
//   play    a line on a list of players: 'vln vln+1*.7 horn-1' is the violins, the violins an octave up at .7, the horns an octave down
//   bed     what goes on under a tune: the low rhythm, the piano's left hand, quick strings, held strings, brass, organ, drums
//   round   a tune once through: its bed, who has it (o.who), and the piano on it (o.keys 0: not)
//   calm    the slow part: one player and a piano
//   climb   the bass going up a step a bar into a return; 'four' bars, 'eight' bars, or eight by 'half' steps. tr: the key it leads to (C is 0)
//   thrice  one phrase, said again higher each time
//   LIGHT   First Light, its theme (T) and its swell (S) with their chords (TP, SP), in E-flat, for each length of bar
//   song    House.song with the house's levels
const Epic = (() => {
const { seq, drums, hit, impact } = Mu, H = House, { prog } = H;
const RANGE = { vln: [55, 89], svln: [55, 91], vla: [48, 86], vc: [36, 74], cb: [28, 55], horn: [41, 77], tpt: [52, 82], tbn: [36, 70], tuba: [26, 56], flute: [60, 98], oboe: [58, 87], clar: [50, 89], bassoon: [34, 69], organ: [36, 96], organped: [24, 60], piano: [21, 103], vlnspic: [55, 98], vlaspic: [48, 88], vcspic: [36, 76], cbspic: [28, 55], tptstac: [52, 82], tbnstac: [36, 72], tubastac: [26, 56], hornstac: [41, 77] };
const STR = { attack: 0.05, release: 0.4, vib: 12 }, WND = { attack: 0.05, release: 0.4, vib: 6 }, KEYS = { release: 0.8 };
const kind = q => (/^(vln|svln|vla|vc|cb)$/.test(q) ? STR : /^(piano|glock|harp)$/.test(q) ? KEYS : /spic$|stac$|pizz$/.test(q) ? {} : WND);
function play(line, who, o = {}) {
  return who.split(/\s+/).flatMap(w => {
    const m = /^([a-z]+)([+-]\d)?(?:\*([\d.]+))?$/.exec(w); if (!m) throw new Error('who? ' + w);
    const R = RANGE[m[1]];
    return seq((o.dyn || 'ff') + ' ' + line, m[1], o.bar || 0, { ...kind(m[1]), ...o.x, barLen: o.bl || 16, tr: o.tr || 0, oct: +(m[2] || 0), v: +(m[3] || 1) * (o.v || 1) }).filter(e => !R || e.m == null || (e.m >= R[0] && e.m <= R[1]));
  });
}
// Who plays a tune written in the fifth octave. strings: how a song says its tune first; brass: the answer; all: everybody, for the last time round
const WHO = { strings: 'vln vln+1*.65 vla-1*1.2 vc-1*.9', brass: 'horn-1 tpt-1 tbn-2*.9', all: 'vln vln+1*.8 flute+1*.7 oboe*.7 vla*1.2 horn-1 tpt-1 vc-1 tbn-2*.9',
  low: 'vla-1*1.4 vc-1*1.1 horn-1*.9 clar-1*.6' };
const LH = { 16: [0, 1, 2, 1, 3, 1, 2, 1], 12: [0, 1, 2, 3, 2, 1], 14: [0, 1, 2, 3, 2, 1, 2], 18: [0, 1, 2, 3, 4, 3, 2, 3, 2], 20: [0, 1, 2, 3, 2, 1, 0, 2, 3, 2] };
const RUN = { 16: [0, 1, 2, 3, 4, 3, 2, 1], 12: [0, 1, 2, 3, 2, 1], 14: [0, 1, 2, 3, 2, 1, 2, 3, 4, 3, 2, 1, 2, 1], 18: [0, 1, 2, 3, 4, 3, 2, 1, 2, 3, 4, 3, 2, 1, 2, 3, 2, 1], 20: [0, 1, 2, 3, 2, 1, 2, 3, 4, 3, 2, 1, 0, 1, 2, 3, 4, 3, 2, 1] };
function cat(...Ps) { let t = 0; const ch = []; for (const P of Ps) { for (const c of P.ch) ch.push({ ...c, t: c.t + t }); t += P.bars * P.bl; } return { bl: Ps[0].bl, bars: t / Ps[0].bl, ch, tr: 0 }; }
// o: riff (the low rhythm; brass 0, timp 0 leave those out), lh (the piano's left hand; 0 none), run ('vlaspic' and where, or a list), wave, bow (0 none), weight (trombones and tuba held),
// organ, kit, fill, crash, v
function bed(P, o = {}) {
  const bl = P.bl, v = o.v || 1, runs = [].concat(o.run || []), out = [...H.low(P, 'cb', 0, { lo: 28, dyn: o.soft ? 'mp' : 'f', v })];
  if (o.riff) out.push(...H.riff(P, 0, o.riff, { piano: o.lh === 0 ? 1 : 0, brass: o.brass ?? 1, timp: o.timp ?? 1, v: (o.rv || 1) * v }));
  if (o.lh !== 0) out.push(...H.roll(P, 'piano', 0, { lo: 31, dyn: o.soft ? 'mf' : 'f', pat: o.lh || LH[bl], hold: 3, release: 0.5, v }));
  for (const r of runs) { const [q, mid, vv] = r.split(':'); out.push(...H.run(P, q, 0, { mid: +mid || 62, dyn: 'f', v: (+vv || 0.85) * v, pat: o.pat || RUN[bl], every: o.every || 1, acc: bl === 18 || bl === 14 || bl === 20 ? 4 : undefined })); }
  if (o.wave) out.push(...H.wave(P, 0, { mid: o.wave, dyn: 'f', v: 1.1 * v, pat: bl === 16 ? undefined : LH[bl] }));
  if (o.bow !== 0) out.push(...H.bow(P, 0, { v: 0.75 * v }));
  if (o.weight) out.push(...H.pad(P, 'tbn', 0, { mid: 54, dyn: 'mf', v }), ...H.low(P, 'tuba', 0, { lo: 34, dyn: 'mf', v }));
  if (o.organ) out.push(...H.pad(P, 'organ', 0, { mid: 62, dyn: 'f', release: 0.25, v }), ...H.low(P, 'organped', 0, { lo: 28, dyn: 'f', release: 0.25, v }));
  if (o.kit) out.push(...H.kit(o.kit, 0, P.bars, { barLen: bl, fill: o.fill, crash: o.crash, v: (o.kv || 1) }));
  return out;
}
const round = (chords, line, o = {}) => { const bl = o.bl || 16, tr = o.tr || 0, P = prog(chords, { tr, barLen: bl }); return [...bed(P, o), ...play(line, o.who, { tr, bl }), ...(o.keys === 0 ? [] : H.grand(line, P, 0, { tr, oct: o.oct || 0, v: 0.9 }))]; };
// o.who: who has the tune (svln, vc, horn, flute, oboe, or 'piano'); o.under: a second line and who has it; o.heart: a drum under it
function calm(P, line, o = {}) {
  const bl = P.bl, who = o.who || 'svln', k = 1.35, T = { tr: o.tr || 0, barLen: bl }, beat = { 16: '....5-------4---', 12: '....4---3---', 14: '....4---3-----', 18: '....4---3---4-----', 20: '....4---3---4---3---' }[bl];
  const out = [...H.low(P, 'piano', 0, { lo: 31, dyn: 'mf', release: 1.1, v: k }), ...H.block(P, 'piano', 0, beat, { mid: o.mid || 58, dyn: 'mp', v: k, attack: 0.002, gate: 1.3, release: 1.1 }), ...H.pad(P, 'vla', 0, { mid: 58, dyn: 'p', attack: 0.7, release: 1 }), ...H.low(P, 'cb', 0, { lo: 28, dyn: 'p', attack: 0.5, release: 1 })];
  if (who === 'piano') { const l = seq('f ' + line, 'piano', 0, { ...T, release: 1.1, oct: o.oct || 0 }); out.push(...l, ...l.filter(e => e.t % bl < 1e-6 || e.len >= bl / 4).map(e => ({ ...e, m: e.m - 12, v: e.v * 0.6 }))); }
  else if (/^(svln|vc)$/.test(who)) out.push(...H.solo('f ' + line, 0, { ...T, oct: o.oct || 0, ...(who === 'vc' ? { inst: 'vc', v: 1.7 } : {}) }));
  else out.push(...seq('f ' + line, who, 0, { ...T, oct: o.oct || 0, attack: 0.08, release: 0.9, vib: 10, v: 1.2 }));
  if (o.under) out.push(...seq('mp ' + o.under[0], o.under[1], 0, { ...T, oct: o.under[2] || 0, attack: 0.25, release: 0.9, vib: 8 }));
  if (o.heart) out.push(...drums(('9..6' + '.'.repeat(bl)).slice(0, bl), 'odaiko', 0, P.bars, { barLen: bl, v: 0.42 }));
  if (o.roll !== 0) out.push(hit('timproll', 0, P.bars - 1, 0, 'mf', T), hit('cym', 0, P.bars - 1, bl / 2, 'mp', T));
  return out;
}
// two notes to a bar, split as the bar splits
const two = (str, bl) => { const a = { 16: [8, 8], 12: [6, 6], 14: [8, 6], 18: [10, 8], 20: [12, 8] }[bl]; return str.split('|').map(b => { const n = b.trim().split(' '); return n.length === 1 ? n[0] + '.' + bl + '<' : n.map((x, i) => x + '.' + a[i]).join(' '); }).join(' | '); };
const UP = {
  eight: ['Ab Bb Bdim7 Cm Ddim Eb F G', 'C5 Eb5 | D5 F5 | D5 Ab5 | Eb5 G5 | F5 Ab5 | G5 Bb5 | A5 C6 | B5'],
  half: ['Cm Db Ddim7 Eb Edim7 F F#dim7 G', 'G4 C5 | Ab4 Db5 | Ab4 D5 | Bb4 Eb5 | Bb4 E5 | C5 F5 | C5 F#5 | D5'],
  four: ['Fm Gm Ab G', 'C5 F5 | D5 G5 | Eb5 Ab5 | G5'],
};
const HITS = { 14: '9.9.9.9.9.9.9.', 18: '9...9...9...9.9.9.', 20: '9...9...9...9...9.9.' };
function climb(k, tr, o = {}) { const bl = o.bl || 16, u = UP[k], up = tr > { eight: 5, half: 11, four: 8 }[k] ? -12 : 0; return H.stairs(prog(u[0], { tr, barLen: bl }), two(u[1], bl), { tr: tr + up, choir: 0, hit: HITS[bl], ...o }); }
function thrice(chords, phrase, trs, fn, bl = 16) {
  const Ps = trs.map(t => prog(chords, { tr: t, barLen: bl })), n = Ps[0].bars;
  return { P: cat(...Ps), tune: trs.flatMap((t, i) => fn(phrase, t, i * n)), n: n * trs.length };
}
const LIGHT = {
  16: { TP: 'Eb Bb/D Cm Ab Fm Bb Eb/G Bb', T: 'G5.4 F5.2 Eb5.2 Bb4.8 | F5.4 Eb5.2 D5.2 Bb4.8 | Eb5.4 D5.2 C5.2 G5.6 F5.2 | Eb5.12> r.4 | Ab5.4 G5.2 F5.2 C5.8 | D5.4 Eb5.2 F5.2 Bb5.8 | G5.6 F5.2 Eb5.4 Bb4.4 | D5.16<',
    SP: 'Ab Bb Gm Cm Fm Bb Eb G7', S: 'C6.6 Bb5.2 Ab5.4 Eb5.4 | D6.6 C6.2 Bb5.4 F5.4 | Bb5.4 G5.4 D6.8< | Eb6.8 D6.4 C6.4 | Ab5.4 C6.4 F6.8< | F6.6 Eb6.2 D6.4 Bb5.4 | Eb6.12 D6.4 | D6.8 B5.8' },
  12: { TP: 'Eb Bb/D Cm Ab Fm Bb Eb/G Bb', T: 'G5.4 F5.2 Eb5.2 Bb4.4 | F5.4 Eb5.2 D5.2 Bb4.4 | Eb5.4 D5.2 C5.2 G5.4 | F5.4 Eb5.8> | Ab5.4 G5.2 F5.2 C5.4 | D5.4 Eb5.2 F5.2 Bb5.4 | G5.4 F5.2 Eb5.2 Bb4.4 | D5.12<',
    SP: 'Ab Bb Gm Cm Fm Bb Eb G7', S: 'C6.6 Bb5.2 Ab5.4 | D6.6 C6.2 Bb5.4 | Bb5.4 G5.2 D6.6 | Eb6.6 D6.2 C6.4 | Ab5.4 C6.2 F6.6 | F6.6 Eb6.2 D6.4 | Eb6.8 D6.4 | D6.6 B5.6' },
  20: { TP: 'Eb Bb/D Cm Ab Fm Bb Eb/G Bb', T: 'G5.6 F5.2 Eb5.4 Bb4.8 | F5.6 Eb5.2 D5.4 Bb4.8 | Eb5.6 D5.2 C5.4 G5.8 | F5.4 Eb5.16> | Ab5.6 G5.2 F5.4 C5.8 | D5.6 Eb5.2 F5.4 Bb5.8 | G5.6 F5.2 Eb5.4 Bb4.8 | D5.20<' },          // (2026-12-20, the torn edge: five beats, three and two)
  14: { TP: 'Eb Bb/D Cm Ab Fm Bb Eb/G Bb', T: 'G5.4 F5.2 Eb5.2 Bb4.6 | F5.4 Eb5.2 D5.2 Bb4.6 | Eb5.4 D5.2 C5.2 G5.4 F5.2 | Eb5.14> | Ab5.4 G5.2 F5.2 C5.6 | D5.4 Eb5.2 F5.2 Bb5.6 | G5.6 F5.2 Eb5.2 Bb4.4 | D5.14<' },
  18: { TP: 'Eb Bb/D Cm Gm Ab Eb/G Fm G7', T: 'G5.6 F5.2 Eb5.4 Bb4.6 | D5.4 Eb5.2 F5.2 D5.4 Bb4.6 | Eb5.6 D5.2 C5.4 G5.6 | D5.18 | Ab5.6 G5.2 Eb5.4 C5.6 | G5.4 F5.2 Eb5.2 Bb4.4 Eb5.6 | C5.4 Eb5.2 F5.2 Ab5.4 C6.6 | B5.18<' },
};
const song = S => H.song({ loop: 1, hard: true, cut: true, gain: 0.85, ...S, mix: { ...H.MIX, ...S.mix } });
return { play, bed, round, calm, climb, thrice, cat, two, LIGHT, WHO, song, STR, WND };
})();
