'use strict';
// THE HOUSE STYLE (2026-12-14). "i want this to be what the game does moving forward ... so please find that blend!" The user
// asked for music between Final Fantasy's and Kingdom Hearts'. The style is written down in docs/plan/09-music.md, section 7; these
// are the tools for it, shared by every song written that way. Nothing here is a tune. The tunes are in the songs.
//   prog('Cm Ab Eb/G G7sus,G7')  chords, one a bar; a comma splits the bar evenly. Everything below reads its notes from them.
//   roll    the piano's left hand, going up the chord from the bass and back
//   run     quick broken chords around a height (piano, violas, cellos, organ)
//   pad     held chords, each voice moving as little as it can
//   low     the bass held; drive: the bass in a rhythm ('R' hard, 'r' light, 'o' an octave up, 'f' the fifth)
//   block   chords struck in a rhythm ('9..9..9.' with '-' to hold)
//   sing    the recorded choir on a line: women on it with chord notes under them, men an octave down or on the bass. Always
//           joined up (breath, below): no short notes for the choir in this game
//   kit     the drums
// Added the same day after reading full scores ("look up way more scores please and study them"):
//   riff    one rhythm for everybody low: basses, cellos, piano, trombones, tuba and tuned timpani, in octaves
//   unison  the choir on one long line in octaves, all of them on one breath; bow: strings held under them
//   grand   the piano with a tune in octaves; lead: violins in two octaves with the piano on it. These carry the songs; the choir is for a few places
//   wave    strings rocking in joined-up bows, for a slow tune; solo: one violin or cello by itself
//   tutti   a tune in four octaves, by every family that can play it
//   hammer  all the strings on one chord in a rhythm
//   hush    everybody stops
//   stairs  the bass goes up a step a bar with the tune on top of it, louder each bar, then a held chord, then nothing
const House = (() => {
const { midi, DYN, seq, drums, hit } = Mu;
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const QUAL = {
  '': [0, 4, 7], m: [0, 3, 7], 5: [0, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], add9: [0, 2, 4, 7], madd9: [0, 2, 3, 7], sus: [0, 5, 7], sus2: [0, 2, 7],
  '7sus': [0, 5, 7, 10], dim: [0, 3, 6], dim7: [0, 3, 6, 9], h7: [0, 3, 6, 10], aug: [0, 4, 8], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9],
};
const pc = s => (NOTE[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12) % 12;
function prog(str, o = {}) {
  const bl = o.barLen || 16, tr = o.tr || 0, ch = [], bars = str.trim().split(/\s+/);
  bars.forEach((b, i) => b.split(',').forEach((c, j, all) => {
    const m = /^([A-G][#b]?)([a-z0-9]*)(?:\/([A-G][#b]?))?$/.exec(c); if (!m || !QUAL[m[2]]) throw new Error('bad chord ' + c);
    const r = pc(m[1]) + tr, pcs = QUAL[m[2]].map(x => (r + x + 24) % 12);
    ch.push({ t: i * bl + j * bl / all.length, len: bl / all.length, bass: (m[3] ? pc(m[3]) + tr + 24 : r + 24) % 12, pcs, name: c });
  }));
  return { bl, bars: bars.length, ch, tr };
}
const over = (x, p) => { let m = Math.ceil(x); while (((m % 12) + 12) % 12 !== p) m++; return m; };
// the notes of a chord from its bass up, without the thick third at the very bottom
function ladder(c, lo, n = 12) { const out = [over(lo, c.bass)]; for (let m = out[0] + 1; out.length < n; m++) if (c.pcs.includes(m % 12) && !(out.length === 1 && m - out[0] < 5 && out[0] < 52)) out.push(m); return out; }
// close chords near a height, each the shortest way from the last
function voices(P, o = {}) {
  const n = o.n || 3, mid = o.mid ?? 60; let prev = null;
  return P.ch.map(c => {
    let pcs = c.pcs; if (pcs.length > n) pcs = n === 3 ? pcs.filter((_, i) => i !== 2) : pcs.slice(0, n);
    let best = null, cost = 1e9;
    for (let s = mid - 12; s <= mid + 8; s++) {
      if (!pcs.includes(s % 12)) continue; const v = [s]; for (let m = s + 1; v.length < n; m++) if (pcs.includes(m % 12)) v.push(m);
      if (v.some((x, i) => i && x - v[i - 1] === 1)) continue;       // no two notes a half step apart inside a chord
      const av = v.reduce((a, b) => a + b, 0) / n, k = Math.abs(av - mid) * (prev ? 0.6 : 2) + (prev ? v.reduce((a, b, i) => a + Math.abs(b - prev[i]), 0) : 0);
      if (k < cost) { cost = k; best = v; }
    }
    return (prev = best);
  });
}
const ev = (P, bar, t, inst, m, len, v, o, swell = 0) => ({ t: bar * P.bl + t, inst, m: m + 12 * (o.oct || 0), len, v: v * (o.v || 1), swell, o });
const FIG = { 16: [0, 2, 3, 4, 5, 4, 3, 2], 12: [0, 2, 3, 4, 3, 2], 14: [0, 2, 3, 0, 2, 4, 3] };
function roll(P, inst, bar, o = {}) {
  const e = o.every || 2, v = DYN[o.dyn || 'mf'], pat = o.pat || FIG[P.bl], out = [];
  for (const c of P.ch) { const L = ladder(c, o.lo ?? 36, 20); for (let s = 0, i = 0; s < c.len - 1e-6; s += e, i++) { const k = pat[i % pat.length]; if (k >= 0) out.push(ev(P, bar, c.t + s, inst, L[k], o.hold || e * 1.6, v * (i % pat.length ? 0.82 : 1.1), o)); } }
  return out;
}
function run(P, inst, bar, o = {}) {
  const e = o.every || 1, v = DYN[o.dyn || 'mf'], pat = o.pat || (P.bl === 12 ? [0, 1, 2, 3, 2, 1] : [0, 1, 2, 3, 4, 3, 2, 1]), V = voices(P, o), out = [], acc = o.acc || (P.bl === 12 ? 6 : 4);
  P.ch.forEach((c, j) => { for (let s = 0, i = 0; s < c.len - 1e-6; s += e, i++) { const k = pat[i % pat.length], q = V[j], n = q.length; if (k >= 0) out.push(ev(P, bar, c.t + s, inst, q[k % n] + 12 * Math.floor(k / n), o.hold || e * 1.2, v * (Math.round(s * 1000) % (acc * 1000) ? 0.78 : 1.05), o)); } });
  return out;
}
function pad(P, inst, bar, o = {}) { const V = voices(P, o), v = DYN[o.dyn || 'mp']; return P.ch.flatMap((c, j) => V[j].map(m => ev(P, bar, c.t, inst, m, c.len, v, { attack: 0.12, release: 0.5, ...o }, o.swell || 0))).map(e => ({ ...e, soft: 1 })); }
function low(P, inst, bar, o = {}) { const v = DYN[o.dyn || 'mf']; return P.ch.flatMap(c => { const b = over(o.lo ?? 36, c.bass); return (o.fifth ? [b, b + 7] : [b]).map(m => ev(P, bar, c.t, inst, m, c.len, v, { attack: 0.06, release: 0.4, ...o }, o.swell || 0)); }); }
const chordAt = (P, t) => { let c = P.ch[0]; for (const x of P.ch) if (x.t <= t + 1e-6) c = x; return c; };
function steps(P, str) { const bars = str.split('|'), out = []; for (let b = 0; b < P.bars; b++) { const p = bars[b % bars.length]; for (let i = 0; i < p.length; i++) if (p[i] !== '.' && p[i] !== '-') { let n = 1; while (p[i + n] === '-') n++; out.push({ t: b * P.bl + i * P.bl / p.length, c: p[i], len: n * P.bl / p.length }); } } return out; }
function drive(P, inst, bar, str, o = {}) {
  const v = DYN[o.dyn || 'f'];
  return steps(P, str).map(s => { const c = chordAt(P, s.t), b = over(o.lo ?? 36, c.bass), five = c.pcs.includes((b + 7) % 12) ? 7 : 12; return ev(P, bar, s.t, inst, b + ({ o: 12, f: five, h: 1, l: -1 }[s.c] || 0), Math.max(s.len, o.hold || 1), v * (s.c === 'R' ? 1.15 : 0.8), o); });
}
// low: a chord from the bass up (root, fifth, octave) and not a close one
function block(P, inst, bar, str, o = {}) {
  const V = o.low ? P.ch.map(c => { const b = over(o.lo ?? 48, c.bass), f = c.pcs.includes((b + 7) % 12) ? 7 : c.pcs.includes((b + 8) % 12) ? 8 : 12; return o.n === 1 ? [b] : o.n === 3 ? [b, b + f, b + 12] : [b, b + f]; }) : voices(P, o), v = DYN[o.dyn || 'f'];
  return steps(P, str).flatMap(s => V[P.ch.indexOf(chordAt(P, s.t))].map(m => ev(P, bar, s.t, inst, m, s.len * (o.gate || 0.9), v * (0.45 + 0.6 * +s.c / 9), { attack: 0.01, release: 0.25, ...o })));
}
// The one big rhythm. 'R' hard and 'r' light on the bass note, 'o' an octave up, 'f' the fifth, 'h' and 'l' a half step over and under it.
// o.brass 0 leaves out the trombones and tuba, o.timp 0 the timpani, o.piano 0 the piano.
function riff(P, bar, str, o = {}) {
  const x = { dyn: o.dyn || 'ff', v: o.v || 1 }, hard = str.replace(/r/g, '.');
  return [
    ...drive(P, 'cbspic', bar, str, { ...x, lo: 28 }), ...drive(P, 'vcspic', bar, str, { ...x, lo: 40 }), ...(o.piano === 0 ? [] : [28, 40].flatMap(lo => drive(P, 'piano', bar, str, { ...x, lo, release: 0.35, hold: 1.6, v: x.v * 0.6 }))),
    ...(o.brass === 0 ? [] : [...drive(P, 'tbnstac', bar, hard, { ...x, lo: 40 }), ...drive(P, 'tubastac', bar, hard, { ...x, lo: 34 })]), ...(o.timp === 0 ? [] : tuned(P, bar, hard, x)),
  ];
}
// Timpani on the bass note itself: the F drum's recording, played faster or slower
function tuned(P, bar, str, o = {}) {
  return steps(P, str).map(s => { const c = chordAt(P, s.t), five = c.pcs.includes((c.bass + 7) % 12) ? 7 : 12; let m = over(36, c.bass) + ({ f: five, h: 1, l: -1 }[s.c] || 0); if (m > 48) m -= 12; return { t: bar * P.bl + s.t, inst: 'timp', k: 0, m: null, len: 3, v: DYN[o.dyn || 'f'] * (s.c === 'R' ? 2.2 : 1.7) * (o.v || 1), swell: 0, o: { barLen: P.bl, rate: Math.pow(2, (m - 41.5) / 12) } }; });
}
// How loud a line is as it goes. A phrase is four bars or up to a rest: it starts held back, grows to past its middle, and eases; higher notes lean a
// little louder; a long note swells by itself. at: where the phrases start. Gives each note o.arc = [start, middle, end].
const arch = u => Math.sin(Math.PI * Math.pow(Math.min(1, Math.max(0, u)), 1.25));
function shapeLine(ph, deep, sxBar) {
  if (!ph.length) return; const t0 = ph[0].t, T = Math.max(1, ph[ph.length - 1].t + ph[ph.length - 1].len - t0), mean = ph.reduce((a, e) => a + e.m, 0) / ph.length;
  for (const e of ph) {
    const lean = 1 + 0.012 * Math.max(-8, Math.min(8, e.m - mean)), L = t => (1 - deep + deep * arch((t - t0) / T)) * lean, long = e.len >= sxBar * 0.35, up = e.swell > 0, dn = e.swell < 0;
    e.o = { ...e.o, arc: [L(e.t) * (up ? 0.8 : 1), L(e.t + e.len / 2) * (long ? 1.12 : 1), L(e.t + e.len) * (up ? 1.25 : dn ? 0.45 : long ? 0.9 : 1)].map(x => Math.min(1.2, x)) };
  }
}
// One voice of the choir. A note said twice is held; notes that touch melt into each other; the vowel changes with the phrase. Women breathe every
// four bars and men two bars later, so the sound never stops all at once, and nobody changes note at quite the same moment.
// "its like when it sings a note it just holds that note and transitions to the next note jarringly ... like a robot switching pitches"
function breath(line, bar, bl, vow, side, part = 0) {
  const out = [], off = side === 'm' ? 2 : 0; let last = null, ph = [], phN = null;
  const close = () => { shapeLine(ph, 0.6, bl); ph = []; };
  for (const e of [...line].sort((a, b) => a.t - b.t)) {
    const n = Math.floor((e.t - bar * bl + off * bl) / (4 * bl) + 1e-6), near = last && e.t - last.t - last.len < 0.6 && n === phN;
    if (near && last.m === e.m) { last.len = e.t + e.len - last.t; last.swell = e.swell || last.swell; continue; }
    if (!near) { if (last && e.t - last.t - last.len < 0.6) last.len -= Math.min(1, last.len * 0.2); close(); phN = n; }
    const x = { ...e, inst: 'choir' + side + vow[Math.max(0, n) % vow.length], o: { ...e.o, slur: 0.3, attack: 0.22, release: 0.8, late: (Math.random() - 0.4) * 0.05 + part * 0.012, ...(near ? { leg: e.m - last.m } : {}) } };
    if (near) { last.len = e.t - last.t; last.o.join = 0.16; }
    out.push(last = x); ph.push(x);
  }
  close(); return out;
}
// The same for a tune on strings, horns or winds (every line made by seq in a song gets it, in H.song): milder, and without the choir's melting
const LINES = /^(whistle|vln|svln|vla|vc|flute|oboe|clar|horn|tpt|tbn)$/;
function phrase(list, bl) {
  const by = new Map(); for (const e of list) if (e.m != null && !e.soft && !e.o.arc && LINES.test(e.inst)) { const k = by.get(e.o) || new Map(); by.set(e.o, k); const l = k.get(e.inst) || []; k.set(e.inst, l); l.push(e); }
  const put = new Map();
  for (const k of by.values()) for (const l of k.values()) {
    l.sort((a, b) => a.t - b.t); let ph = [], phN = null, last = null;
    for (const e of l) {
      const x = { ...e, o: { ...e.o } }, n = Math.floor(e.t / (4 * bl) + 1e-6), near = last && e.t > last.t && Math.abs(e.t - last.t - last.len) < 0.1 && n === phN; put.set(e, x);
      if (!near) { shapeLine(ph, 0.24, bl); ph = []; phN = n; } else if (last.m !== x.m && !last.fall) { last.o.join = 0.05; x.o.leg = x.m - last.m; }
      ph.push(x); last = x;
    }
    shapeLine(ph, 0.24, bl);
  }
  return list.map(e => put.get(e) || e);
}
// The choir on one line in octaves, long notes. o.women / o.men 0: only the others. o.low 1: the men an octave further down as well
function unison(str, bar, o = {}) {
  const line = seq(str, 'x', bar, { ...VOICE, ...o }), bl = o.barLen || 16, at = (side, up, v) => breath(line.map(e => ({ ...e, m: e.m + up, v: e.v * v })).filter(e => side === 'm' ? e.m >= 44 && e.m <= 69 : e.m >= 55 && e.m <= 82), bar, bl, o.vow || 'ao', side);
  return [...(o.women === 0 ? [] : at('w', 0, 1)), ...(o.men === 0 ? [] : [...at('m', -12, 1), ...(o.low ? at('m', -24, 0.9) : [])])];
}
// Strings held under a choir that has the tune
const bow = (P, bar, o = {}) => [...pad(P, 'vla', bar, { mid: 66, dyn: 'mf', v: 0.7, ...o }), ...pad(P, 'vc', bar, { mid: 52, n: 2, dyn: 'mf', ...o })];
// The tune in four octaves. o.by leaves instruments out ('-tpt -oboe'); o.tpt: the trumpets' octave (under the violins unless told)
function tutti(line, bar, o = {}) {
  const no = o.by || '', S = { attack: 0.05, release: 0.4, vib: 12 }, W = { attack: 0.05, release: 0.4, vib: 6 }, all = [['vln', 0, 1, S], ['vla', 0, 1, S], ['flute', 1, 0.9, S], ['oboe', 0, 0.8, W], ['clar', 0, 0.5, W], ['horn', -1, 1.05, W], ['tpt', o.tpt ?? -1, 0.95, W], ['vc', -1, 1, S], ['tbn', -2, 0.95, W]];
  return all.filter(([q]) => !no.includes('-' + q)).flatMap(([q, oct, v, x]) => seq('ff ' + line, q, bar, { ...x, barLen: o.barLen, tr: o.tr || 0, oct, v: v * (o.v || 1) }).map(e => (q === 'flute' && e.m > 100 ? { ...e, m: e.m - 12 } : e)));
}
// The piano with the tune, as a pianist plays a big one: in octaves, with the chord filled in under the long notes, leaning on the beat
function grand(line, P, bar, o = {}) {
  const top = seq('ff ' + line, 'piano', bar, { release: 0.7, barLen: P.bl, ...o }), out = [];
  for (const e of top) {
    const s = e.t - bar * P.bl, beat = Math.abs(s / 4 - Math.round(s / 4)) < 1e-6, v = e.v * (s % P.bl < 1e-6 ? 1.08 : beat ? 1 : 0.86); out.push({ ...e, v }, { ...e, m: e.m + 12, v: v * 0.92 });
    if (e.len >= 4 && o.fill !== 0) for (const k of [1, 2]) out.push({ ...under([e], P, bar, k)[0], v: v * 0.6 });
  }
  return out;
}
// The violins with the tune, in two octaves, the violas and cellos under them, and the piano on it (o.piano 0: not). What carries these songs.
function lead(line, P, bar, o = {}) {
  const x = { barLen: P.bl, tr: o.tr || 0, attack: 0.06, release: 0.5, vib: 15 }, v = o.v || 1;
  return [...seq('ff ' + line, 'vln', bar, { ...x, v }), ...seq('ff ' + line, 'vln', bar, { ...x, oct: 1, v: v * 0.7 }).filter(e => e.m <= 88), ...seq('f ' + line, 'vla', bar, { ...x, oct: -1, v: v * 1.2 }).filter(e => e.m >= 48), ...seq('f ' + line, 'vc', bar, { ...x, oct: -1, v: v * 0.9 }), ...(o.piano === 0 ? [] : grand(line, P, bar, { tr: o.tr || 0, v: v * 0.95 }))];
}
// Strings rocking up and down the chord in joined-up bows, like water: what runs under a slow tune when nothing should tick or pluck
const wave = (P, bar, o = {}) => run(P, o.inst || 'vla', bar, { every: 2, hold: 2, mid: 60, dyn: 'mf', attack: 0.05, release: 0.3, pat: [0, 1, 2, 3, 2, 1, 2, 1], under: 1, ...o });
// One player and not a section: a real one since the solo violin came (svln; its own vibrato, so only a little is added)
const solo = (line, bar, o = {}) => seq(line, o.inst || 'svln', bar, { attack: 0.1, release: 0.8, vib: o.inst ? 22 : 7, vibRate: 5, solo: 1, ...o });
// All the strings on the chord together, short: violins, violas, cellos in octaves with the horns over them
function hammer(P, bar, str, o = {}) {
  const x = { dyn: o.dyn || 'ff', v: o.v || 1, gate: 0.6, release: 0.12 };
  return [...block(P, 'vlnspic', bar, str, { ...x, mid: o.mid || 76 }), ...block(P, 'vlnspic', bar, str, { ...x, mid: (o.mid || 76) - 10 }), ...block(P, 'vlaspic', bar, str, { ...x, mid: (o.mid || 76) - 14 }), ...block(P, 'vcspic', bar, str, { ...x, low: true, n: 2, lo: 40 })];
}
// Silence from one time to another (sixteenths from the section's start): nothing starts there, and what is held is let go
const hush = (list, from, to = 1e9) => list.filter(e => e.t < from - 1e-6 || e.t >= to - 1e-6).map(e => e.t < from && e.m != null && e.t + e.len > from ? { ...e, len: Math.max(0.5, from - e.t), o: { ...e.o, release: /^choir/.test(e.inst) ? 0.6 : Math.min(0.25, e.o.release ?? 0.25) } } : e);
// Up the stairs. P: a chord a bar, its bass going up by steps; line: the top, the same steps. Two bars of strings, then horns, then the choir,
// then everybody; the last bar is one held chord with the strings hammering on it, and its last beat is silent.
// o.choir: 0 for a song whose choir has not come in yet; o.hit: the hammers' rhythm
function stairs(P, line, o = {}) {
  const bl = P.bl, n = P.bars, last = (n - 1) * bl, T = { tr: o.tr || 0, barLen: bl }, H1 = o.hit || (bl === 12 ? '9..9..9.9.9.' : '9..9..9.9..9..9.'), from = (list, b) => list.filter(e => e.t >= b * bl - 1e-6);
  const grow = (list, a, z) => list.map(e => ({ ...e, v: e.v * (a + (z - a) * Math.min(1, e.t / last)) })), W = { attack: 0.06, release: 0.35, vib: 6, ...T };
  const ch = o.choir === 0 ? [] : [...from(sing('ff ' + line, P, 0, { ...T, parts: 1, men: 'line', vow: 'a' }).filter(e => !e.soft), n - 3), ...from(sing('ff ' + line, P, 0, { ...T, parts: 3, men: 'bass', vow: 'a' }).filter(e => e.soft), n - 3)];
  return hush([
    ...grow([...ch, ...seq('ff ' + line, 'vln', 0, { ...W, vib: 12 }), ...seq('ff ' + line, 'vla', 0, { ...W, v: 1.4 }), ...from(seq('ff ' + line, 'horn', 0, { ...W, oct: -1 }), 1), ...from(seq('ff ' + line, 'tpt', 0, { ...W, oct: -1 }), n >> 1), ...from(seq('ff ' + line, 'flute', 0, { ...W, oct: 1 }), n >> 1).map(e => (e.m > 100 ? { ...e, m: e.m - 12 } : e)), ...hammer(P, 0, H1, { v: 0.9 }), ...riff(P, 0, H1.replace(/9/g, 'R'), { v: 0.95 }),
      ...low(P, 'organped', 0, { lo: 28, dyn: 'ff' }), ...low(P, 'cb', 0, { lo: 28, dyn: 'f' }), ...from(low(P, 'tuba', 0, { lo: 34, dyn: 'f' }), 2), ...from(pad(P, 'tbn', 0, { mid: 55, dyn: 'f' }), 2), ...from(pad(P, 'organ', 0, { mid: 64, dyn: 'f', release: 0.2 }), n >> 1),
      ...drums(bl === 12 ? '7.....7.....' : head('7.......7.......', bl), 'odaiko', 0, n - 3, { barLen: bl, v: 0.6 }), ...drums(bl === 12 ? '8..8..8.8.8.' : bl !== 16 ? H1.replace(/9/g, '8') : '8..8..8.8..8..8.', 'odaiko', n - 3, 3, { barLen: bl, v: 0.62 }), ...drums('3456'.repeat(5).slice(0, bl).replace(/[35]/g, '3'), 'snare', n - 4, 2, { barLen: bl, v: 0.42 }), ...drums(tail('3344556677889999', bl), 'snare', n - 2, 2, { barLen: bl, v: 0.5 })], 0.6, 1.08),
    hit('timproll', 0, n - 3, 0, 'mf', T), hit('timproll', 1, n - 2, 0, 'f', T), hit('timproll', 1, n - 1, 0, 'ff', T), hit('cym', 1, n - 1, 0, 'f', T), hit('crash', 1, n - 1, 0, 'ff', T), hit('gong', 1, 0, 0, 'mf', T),
  ], last + bl - (bl === 12 ? 3 : 4));
}
// chord notes under a line: the k-th chord note at least a third below it
function under(line, P, bar, k = 1) {
  return line.map(e => { const c = chordAt(P, e.t - bar * P.bl); let m = e.m - 2, n = 0; while (n < k) { m--; if (c.pcs.includes(((m % 12) + 12) % 12)) n++; } return { ...e, m, v: e.v * 0.85, soft: 1 }; });
}
// o.vow: the vowels, in turn ('a' loud ah, 'o' rounder oh, 'e' bright eh); o.parts: how many women's parts (1 to 3); o.men: 'line' (an octave
// under the women), 'bass' (the chord's bass and the note over it) or 0
const VOICE = { attack: 0.1, release: 0.6 };
function sing(str, P, bar, o = {}) {
  const top = seq(str, 'x', bar, { ...VOICE, barLen: P.bl, ...o, oct: o.oct || 0 }), vow = o.vow || 'aoe', out = [];
  let part = 0; const put = (line, side) => out.push(...breath(line, bar, P.bl, vow, side, part++));
  if (o.women !== 0) { put(top, 'w'); for (let k = 1; k < (o.parts || 2); k++) put(under(top, P, bar, k), 'w'); }
  const men = o.men ?? 'bass';
  if (men === 'line') { const l = top.map(e => ({ ...e, m: e.m - 12 })); put(l, 'm'); put(under(l, P, bar, 1), 'm'); }
  if (men === 'bass') {
    // the men change note with the chord
    for (const j of [0, 1]) put(top.map(e => { const c = chordAt(P, e.t - bar * P.bl), b = over(o.lo ?? 46, c.bass), f = c.pcs.includes((b + 7) % 12) ? 7 : c.pcs.includes((b + 8) % 12) ? 8 : c.pcs.includes((b + 9) % 12) ? 9 : 12; return { ...e, m: b + (j ? f : 0), v: e.v * 0.95, soft: 1 }; }), 'm');
  }
  return out;
}
// The inner notes of held chords give way to a tune: one that would sit a half step over or under a tune's note is left out.
const LEAD = /^(whistle|vln|svln|horn|tpt|tbn|flute|vc|choir..)$/;
function clean(list, sx) {
  const tunes = list.filter(e => e.m != null && !e.soft && LEAD.test(e.inst));
  return list.filter(e => !(e.soft || e.o.under) || !tunes.some(q => Math.abs(q.m - e.m) % 12 === 1 && (Math.min(q.t + q.len, e.t + e.len) - Math.max(q.t, e.t)) * sx > 0.19));
}
const WIDE = /^(vln|horn|tpt|vc|choir..)$/;       // the instruments that get a second player (js/score.js, o.wide)
const song = S => ({ big: 1, ...S, sections: S.sections.map(s => ({ ...s, build: () => phrase(clean(s.build(), 15 / (s.bpm || S.bpm)), s.barLen || S.barLen || 16).map(e => ({ ...e, o: { ...(/spic$|stac$/.test(e.inst) ? { release: 0.5 } : {}), ...e.o, quick: 1, even: 1, ...(WIDE.test(e.inst) && !e.soft && !e.o.solo ? { wide: 1 } : {}) } })) })) });
const KIT = {
  16: {
    drive: { taiko: '9..5..7.9.5.7.55', odaiko: '9.......9.......|9.......9.....7.', snare: '....8.......8..3', bdrum: '8..8..8.........' },
    light: { taiko: '7..4..5.6..4..4.', snare: '....5.......5...', odaiko: '7...............' },
    march: { taiko: '9..9..9.9..9..99', odaiko: '9.......9.......', snare: '6.336.336.336666', bdrum: '9.......9.......' },
    half: { odaiko: '9.........7.....', bdrum: '9...............', snare: '........9.......', taiko: '....3...4...5.5.' },
    pulse: { odaiko: '7.......5.......', taiko: '....3.......3.4.' },
    heart: { odaiko: '9..5....8..5....', bdrum: '9..6....8..5....' },                                                                  // asleep: two a bar
    beat: { odaiko: '9..5....8..5....', bdrum: '9..6....8..5....', taiko: '........4.....4.|........4...3.45', snare: '........7.......' },      // the same with a fight going on over it
    race: { odaiko: '9..6....9..6....', bdrum: '9..6..8.9..6..8.', taiko: '9..69..69..69.66', snare: '....8.......8..4' },                     // awake
  },
  12: {
    drive: { taiko: '9.5.6.8.5.67', odaiko: '9.....8.....', snare: '......8...3.', bdrum: '8.....6.....' },
    light: { taiko: '7...4.6...4.', snare: '......5.....', odaiko: '7...........' },
    march: { taiko: '9...9...9...', odaiko: '9.....9.....', snare: '6.6.6.6.6666', bdrum: '9...........' },
    half: { odaiko: '9...........|......7.....', bdrum: '9...........|............', snare: '............|9...........', taiko: '......4...5.' },
    pulse: { odaiko: '7...........', taiko: '......3...4.' },
  },
  18: {
    drive: { taiko: '9.5.7.5.9.5.8.7.7.', odaiko: '9.......8...7.....', snare: '....8.......8.6.7.', bdrum: '9.......8.........' },
    light: { taiko: '7...4...6...5.4.4.', snare: '....5.......5.....', odaiko: '7.................' },
    march: { taiko: '9...9...9...9.9.9.', odaiko: '9.......9.........', snare: '6.6.6.6.6.6.6.6666', bdrum: '9.......9.........' },
    half: { odaiko: '9...........7.....', bdrum: '9.................', snare: '........9.........', taiko: '....3.......5.5.5.' },
    pulse: { odaiko: '7.......5.........', taiko: '............3.4.4.' },
  },
  20: {          // (2026-12-20) five beats, three and two (js/songs/edge.js)
    drive: { taiko: '9.5.7.5.9.5.9.5.7.5.', odaiko: '9...........9.......', snare: '....8.......8...8.3.', bdrum: '9.....8.....9.......' },
    light: { taiko: '7...4...5...6...4.4.', snare: '....5...........5...', odaiko: '7...........5.......' },
  },
  14: { light: { taiko: '7...4...6..4..', snare: '........5.....', odaiko: '7.............' }, half: { odaiko: '9.......7.....', bdrum: '9.............', snare: '........9.....', taiko: '....4.....5.5.' }, pulse: { odaiko: '7.......5.....', taiko: '....3.....3.4.' }, drive: { taiko: '9.5.7.9.5.7.55', odaiko: '9.....9...7...', snare: '......8.....8.', bdrum: '9.....8.......' }, march: { taiko: '9.5.7.9.5.7.55', odaiko: '9.....9...7...', snare: '6.6.6.8.6.6.66', bdrum: '9.....8.......' } },
};
// the last bl steps of a bar of sixteen, or sixteen with more put in front
const tail = (s, bl) => (bl <= 16 ? s.slice(16 - bl) : '.'.repeat(bl - 16) + s), head = (s, bl) => s.padEnd(bl, '.').slice(0, bl);
const KITV = { taiko: 0.55, odaiko: 0.55, snare: 0.5, bdrum: 0.5 };
// o.fill: the last bar runs into the next section; o.crash: a cymbal on the first beat
function kit(kind, bar, bars, o = {}) {
  const bl = o.barLen || 16, K = KIT[bl][kind], v = o.v || 1, n = o.fill ? bars - 1 : bars, out = [];
  for (const q in K) if (n > 0) out.push(...drums(K[q], q, bar, n, { barLen: bl, v: KITV[q] * v }));
  if (o.fill) out.push(...drums(tail('9.5.5.7.7.7.8899', bl), 'taiko', bar + n, 1, { barLen: bl, v: 0.55 * v }), ...drums(tail('3344556677889999', bl), 'snare', bar + n, 1, { barLen: bl, v: 0.5 * v }), hit('timproll', 0, bar + n, 0, 'f', { barLen: bl }));
  if (o.crash !== 0) out.push(hit('crash', 1, bar, 0, o.crash || 'f', { barLen: bl }));
  return out;
}
// the timpani on the bass: their five drums are fixed, so only an accent
const timps = (bar, bars, str, o = {}) => drums(str, 'timp', bar, bars, o);
// Set by ear's stand-in: every recording's loudness, weighted the way ears weigh it, times how often it plays. A tune sits about 4 dB over
// whatever is next to it, and the choir over everybody when it has the tune.
const MIX = {
  choirwa: 0.46, choirwo: 0.5, choirwe: 0.4, choirma: 0.4, choirmo: 0.42, choirme: 0.34,
  piano: 0.9, harp: 0.66, gmmbox: 0.6, glock: 0.2, gmharpsi: 0.3, gmtubes: 0.3, organ: 0.19, organped: 0.34, marimba: 0.4,
  vln: 1.25, svln: 1.0, vla: 0.42, vc: 0.62, cb: 0.8, vctrem: 0.24, vcpizz: 0.6, vlnspic: 0.34, vlaspic: 0.36, vcspic: 0.36, cbspic: 0.8, gmtrem: 0.2,
  whistle: 0.5, flute: 0.6, oboe: 0.4, clar: 0.6, bassoon: 0.26, horn: 0.85, hornstac: 0.6, tbn: 0.4, tbnstac: 0.6, tpt: 0.28, tptstac: 0.6, tuba: 0.5, tubastac: 0.34,
  taiko: 0.9, odaiko: 1.25, bdrum: 1.2, snare: 0.52, timp: 0.8, timproll: 0.8, gong: 0.6, crash: 0.6, cym: 1.0, rin: 0.5, shime: 0.7,
};
return { breath, phrase, prog, ladder, voices, roll, run, pad, low, drive, block, under, sing, song, kit, timps, riff, tuned, unison, bow, grand, lead, wave, solo, tutti, hammer, hush, stairs, MIX, VOICE };
})();
