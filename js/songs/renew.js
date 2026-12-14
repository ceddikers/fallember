'use strict';
// THE OLDER SONGS, ON THE BETTER INSTRUMENTS (2026-12-14). The user, on the soft and loud strings, the solo violin, the horns and the concert grand: "Can we
// download all of these please and redo all the important music with them". Every tune, chord and beat stays as its own file has it. What changes here:
//   - the cheap choir becomes the recorded one, joined up and breathing; harpsichord and harp runs in the fights become quick violas or the piano
//     ("too much plink plink plink");
//   - lines are shaped as phrases, sections get their second player, and it is mastered as the newer songs are (House.song);
//   - a song that came round every half minute goes round twice, the second time arranged anew: 'solo' gives the tune to one violin and the piano with the
//     drums and brass held back, 'full' gives it to everybody, 'strings' to the violins and violas in octaves.
// It is the last song file, and works on the songs as the others left them.
(() => {
const H = House, WOOD = /^(vln|svln|vla|vc|flute|oboe|clar|bassoon|horn|tpt|tbn|gmshaku|shaku|gmsham|gmkoto|gmchoir|gmoohs|marimba|gmmbox|glock)$/, BRASS = /^(horn|tpt|tbn|tuba)/;
const mean = l => l.reduce((a, e) => a + e.m, 0) / Math.max(1, l.length);
// notes of one instrument that sound together are an inner chord, not a tune
function chords(list) {
  const n = {}; for (const e of list) if (e.m != null) { const k = e.inst + Math.round(e.t * 8); n[k] = (n[k] || 0) + 1; }
  return list.map(e => e.m != null && !/^(piano|harp|gm|marimba|glock)/.test(e.inst) && n[e.inst + Math.round(e.t * 8)] > 1 ? { ...e, soft: 1 } : e);
}
// The old choir's part for the recorded one: a tune to the women (or the men, if it lies low) with the other half an octave away under it; a chord split
// between them by height, a voice to a singer
function choir(list, bl) {
  const out = list.filter(e => e.inst !== 'gmchoir' && e.inst !== 'gmoohs');
  for (const [inst, vow] of [['gmchoir', 'ao'], ['gmoohs', 'o']]) {
    const mine = list.filter(e => e.inst === inst).sort((a, b) => a.t - b.t || b.m - a.m); if (!mine.length) continue;
    const at = {}; for (const e of mine) (at[Math.round(e.t * 8)] || (at[Math.round(e.t * 8)] = [])).push(e);
    const groups = Object.values(at), poly = Math.max(...groups.map(g => g.length));
    if (poly === 1) {
      const c = mean(mine), up = c > 76 ? -12 : 0, women = c + up >= 63;
      const put = (side, d, k) => out.push(...H.breath(mine.map(e => ({ ...e, m: e.m + d, v: e.v * k })), 0, bl, vow, side));
      if (women) { put('w', up, 1); put('m', up - 12, 0.5); } else { put('m', up, 1); if (c + up >= 56) put('w', up + 12, 0.45); }
    } else for (let i = 0; i < poly; i++) {
      const v = groups.map(g => g[i]).filter(Boolean), side = mean(v) >= 60 ? 'w' : 'm';
      out.push(...H.breath(v, 0, bl, vow, side, i).map(e => ({ ...e, soft: 1 })));
    }
  }
  return out;
}
const same = (o, e) => ({ ...e, o });
const fit = (line, at) => 12 * Math.round((at - mean(line)) / 12);
// A new round of a section. tune: the instrument that has it there.
function again(list, tune, how, bl) {
  const line = list.filter(e => e.inst === tune && e.m != null && !e.soft).sort((a, b) => a.t - b.t || b.m - a.m).filter((e, i, l) => !i || e.t > l[i - 1].t + 1e-6); if (!line.length) return list;
  const key = e => Math.round(e.t * 8) + ':' + e.m % 12, keys = new Set(line.map(key)), dbl = e => e.m != null && !e.soft && WOOD.test(e.inst) && keys.has(key(e));
  const rest = list.filter(e => !dbl(e)), was = list.filter(dbl);
  const make = (inst, at, v, o) => { const d = fit(line, at), k = { release: 0.5, ...o }; return line.map(e => ({ t: e.t, inst, m: e.m + d, len: e.len, v: Math.min(1, Math.max(e.v, 0.74)) * v, swell: e.swell, o: k })); };
  const piano = (at, v) => [make('piano', at, v, { release: 0.8 }), make('piano', at - 12, v * 0.75, { release: 0.8 })].flat().map(e => ({ ...e, swell: 0, v: e.v * (e.t % bl < 1e-6 ? 1.08 : 0.94) }));
  if (how === 'solo') return [
    ...rest.map(e => (e.m == null ? { ...e, v: e.v * 0.62 } : BRASS.test(e.inst) ? { ...e, v: e.v * 0.6 } : /spic/.test(e.inst) ? { ...e, v: e.v * 0.8 } : e)),
    ...make('svln', 77, 1.05, { attack: 0.08, release: 0.7, vib: 14, vibRate: 5 }), ...piano(65, 0.62), ...make('vc', 53, 0.5, { attack: 0.1 })];
  if (how === 'strings') return [...rest, ...was.map(e => ({ ...e, v: e.v * 0.6 })), ...make('vln', 77, 1, { attack: 0.05, vib: 12 }), ...make('svln', 77, 0.5, { attack: 0.06, vib: 14 }), ...make('vla', 65, 0.95, { attack: 0.05 })];
  return [...rest.map(e => (e.m == null ? { ...e, v: e.v * 1.06 } : e)), ...was.filter(e => e.inst !== 'vln' && e.inst !== 'svln'),
    ...make('vln', 79, 1, { attack: 0.05, vib: 12 }), ...make('svln', 79, 0.55, { attack: 0.06, vib: 14 }), ...make('vla', 65, 0.9, { attack: 0.05 }), ...(was.some(e => e.inst === 'horn') ? [] : make('horn', 60, 0.85, { attack: 0.04, vib: 6 })), ...piano(77, 0.8)];
}
// what an old part is played on now, and how much louder or softer to be as loud as it was
const SWAP = { harpsi: ['gmharpsi', 'vlaspic', 2.3, {}], harp: ['harp', 'piano', 1.05, { release: 0.9 }] };
function renew(id, o = {}) {
  const S = SONGS[id]; if (!S) { console.warn('renew: no song', id); return; }
  const mix = { ...S.mix }, gm = mix.gmchoir ?? 0.3, oo = mix.gmoohs ?? 0.3, quiet = o.quiet;
  // the tune on a new instrument is as loud as the instrument that had it
  mix.choirwa = mix.choirma = gm; mix.choirwo = mix.choirmo = Math.max(oo * 1.2, S.mix.gmchoir ? gm : 0);
  const top = Math.max(mix.horn ?? 0, mix.vln ?? 0, mix.tpt ?? 0, mix.vc ?? 0, 0.34); mix.svln = o.svln ?? top * 1.05; mix.vln ??= top * 0.95; mix.vla ??= 0.26; mix.vc ??= 0.34; mix.horn ??= 0.3;
  for (const [k, [, to]] of Object.entries(SWAP)) if (o[k]) mix[to] ??= to === 'piano' ? 0.5 : 0.3;
  mix.piano = Math.max(mix.piano ?? 0, o.piano ?? (o.again || o.harp ? 0.5 : 0));
  const base = s => () => {
    const bl = s.barLen || S.barLen || 16; let l = s.build();
    for (const [k, [from, to, v, x]] of Object.entries(SWAP)) if (o[k]) { const r = new Map(); l = l.map(e => { if (e.inst !== from) return e; if (!r.has(e.o)) r.set(e.o, { ...e.o, ...x }); return { ...e, inst: to, v: e.v * v * (S.mix[from] ?? 0.3) / mix[to], len: to === 'piano' ? Math.max(e.len, 4) : e.len, o: r.get(e.o) }; }); }
    if (o.soft) l = l.map(e => (o.soft[e.inst] ? { ...e, v: e.v * o.soft[e.inst] } : e));
    // the old horn's two top notes were far louder than the rest, and these songs were balanced on them
    return chords(l).map(e => (e.inst === 'horn' ? { ...e, v: e.v * (e.soft ? 1.15 : 1.65) } : e));
  };
  const plain = S.sections.map(s => ({ ...s, build: () => choir(base(s)(), s.barLen || S.barLen || 16) })), more = [];
  for (const [i, tune, how] of o.again || []) { const s = S.sections[i], bl = s.barLen || S.barLen || 16; more.push({ ...s, name: s.name + ' · ' + { solo: 'ONE VIOLIN', full: 'EVERYBODY', strings: 'THE STRINGS' }[how], build: () => choir(again(base(s)(), tune, how, bl), bl) }); }
  const keep = S.sections.map(s => s.name);
  if (o.lead) for (const [i, tune, v] of o.lead) { const b = plain[i].build; plain[i].build = () => { const l = b(), k = { attack: 0.08, release: 0.7, vib: 14, vibRate: 5 }; return [...l, ...l.filter(e => e.inst === tune && !e.soft).map(e => ({ ...e, inst: 'svln', v: e.v * v, o: k }))]; }; }
  SONGS[id] = H.song({ ...S, big: quiet ? 0 : 1, gain: (S.gain || 1) * (o.gain || 1), mix, sections: [...plain, ...more] }); SONGS[id].renewed = keep.length;
}

// ---------------------------------------------------------------- the songs. again: [section, who has the tune, how], in the order they play after the first round
const ALL = {
  title: { quiet: 1, lead: [[2, 'vln', 0.6]], soft: { harp: 0.8 } },
  street: { quiet: 1, gain: 1.15, again: [[1, 'oboe', 'solo'], [2, 'clar', 'strings']], piano: 0.4 },
  road: { again: [[1, 'horn', 'solo'], [2, 'vln', 'full']] },
  menu: { quiet: 1 }, rest: { quiet: 1, gain: 1.2 }, camp: { quiet: 1, gain: 1.3 }, story: { quiet: 1, lead: [[2, 'vln', 0.8]], soft: { harp: 1.8 } }, ember: { quiet: 1 }, event: { quiet: 1 }, shop: { quiet: 1, gain: 1.2 }, fallen: { quiet: 1, gain: 1.2 },
  won: {}, yard: { quiet: 1, gain: 1.3, again: [[1, 'horn', 'solo']], piano: 0.4 },
  'boss-blacksun-dead': { quiet: 1, gain: 1.4 },
  'boss-trio': { harp: 1, soft: { flute: 1.25 } },
  'boss-trio-2': { harp: 1, again: [[1, 'horn', 'full'], [2, 'vln', 'full']] },
};
for (const [id, o] of Object.entries(ALL)) renew(id, o);
})();
