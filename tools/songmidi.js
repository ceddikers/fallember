// A song as a performance another orchestra can play (2026-12-22):   node tools/songmidi.js until            renders/until.mid and renders/until.score.json
// One track an instrument, everything at the time it really sounds (a tick is a thousandth of a second, so the speeding up and slowing down is in the notes).
// How loud a line is as it goes is written as controller 1 (dynamics, what sample libraries call the mod wheel). An instrument that has a tune and also held
// chords gets a track for each (vla, vla-pad, and vla-run for
// strings rocking under a tune), as each needs a loudness of its own. Where the violins play two notes at once the lower one goes to the second violins (vln2).
const fs = require('fs'), vm = require('vm'), path = require('path'), ROOT = path.join(__dirname, '..'), id = process.argv[2], OUT = path.join(ROOT, 'renders');
if (!id) { console.log('which song? node tools/songmidi.js until'); process.exit(1); }
const FILES = [...fs.readFileSync(ROOT + '/index.html', 'utf8').matchAll(/src="(js\/songs\/[\w-]+\.js)/g)].map(m => m[1]), own = `js/songs/${id}.js`;
if (!FILES.includes(own) && fs.existsSync(ROOT + '/' + own)) FILES.push(own);
const C = vm.createContext({ console, window: {}, document: {} });
vm.runInContext(['js/score.js', ...FILES].map(f => fs.readFileSync(ROOT + '/' + f, 'utf8').replace(/^'use strict';/, '')).join('\n;') + '\n;window.SONGS = SONGS; window.Score = Score;', C);
const { SONGS, Score } = C.window, S = SONGS[id]; if (!S) { console.log('no song', id); process.exit(1); }
const K = Score.compiled(id), sx = 15 / S.bpm, tracks = {};
for (const e of K.ev) {
  const key = e.inst + (e.m == null ? '' : e.o.under ? '-run' : e.soft ? '-pad' : e.inst === 'vln' && K.ev.some(q => q.inst === 'vln' && q.m > e.m && Math.abs(q.t - e.t) < 0.05) ? '2' : ''), v = e.v, a = e.o.arc, lv = a ? a.map(x => x * v) : e.swell > 0 ? [v * 0.35, v * 0.75, v] : e.swell < 0 ? [v, v * 0.7, v * 0.3] : [v, v, v];
  (tracks[key] = tracks[key] || []).push({ t: +(e.t * sx + (e.o.late || 0)).toFixed(4), len: +(e.len * sx).toFixed(4), m: e.m, k: e.k, rate: e.o.rate, v: +v.toFixed(3), lv: lv.map(x => +x.toFixed(3)), leg: e.o.leg != null });
}
const total = K.total * sx;
// the loudness of a track every twentieth of a second: the loudest note sounding then, and in a rest the way to the next one
function curve(list) {
  const out = []; let i = 0; const on = []; let last = 0;
  for (let t = 0; t <= total + 1; t += 0.05) {
    while (i < list.length && list[i].t <= t + 0.03) on.push(list[i++]);
    for (let j = on.length - 1; j >= 0; j--) if (on[j].t + on[j].len < t) on.splice(j, 1);
    let v = 0; for (const e of on) { const u = Math.min(1, Math.max(0, (t - e.t) / e.len)); v = Math.max(v, u < 0.5 ? e.lv[0] + (e.lv[1] - e.lv[0]) * u * 2 : e.lv[1] + (e.lv[2] - e.lv[1]) * (u * 2 - 1)); }
    if (!on.length) { const n = list[i]; v = n && n.t - t < 0.5 ? n.lv[0] : last; }
    last = last ? last + (v - last) * 0.45 : v; out.push(+last.toFixed(3));
  }
  return out;
}
const vlq = n => { const b = [n & 127]; while ((n >>= 7)) b.unshift((n & 127) | 128); return b; }, cc = v => Math.max(1, Math.min(127, Math.round(v / 1.3 * 118)));
const chunk = (tag, d) => Buffer.concat([Buffer.from(tag), Buffer.from([d.length >>> 24, d.length >>> 16 & 255, d.length >>> 8 & 255, d.length & 255]), Buffer.from(d)]);
const out = [], json = { id, name: S.name, total: +total.toFixed(3), sections: S.sections.map((s, i) => ({ name: s.name, t: +(K.starts[i] * sx).toFixed(3) })), tracks: {} };
out.push(chunk('MTrk', [0, 0xff, 0x51, 3, 0x0f, 0x42, 0x40, 0, 0xff, 0x2f, 0]));          // a beat a second, a thousand ticks a beat
for (const [key, list] of Object.entries(tracks)) {
  list.sort((a, b) => a.t - b.t); const dyn = curve(list), ev = []; json.tracks[key] = { notes: list, dyn };
  let was = -1; dyn.forEach((v, i) => { const c = cc(v); if (c !== was) ev.push([Math.round(i * 50), 0, [0xb0, 1, c]]); was = c; });
  for (const e of list) { const m = e.m ?? 36 + (e.k || 0), a = Math.max(0, Math.round(e.t * 1000)), z = a + Math.max(30, Math.round(e.len * 1000) - 4); ev.push([a, 2, [0x90, m, Math.max(1, Math.min(127, Math.round(e.v * 95)))]], [z, 1, [0x80, m, 0]]); }
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const d = [0, 0xff, 3, key.length, ...Buffer.from(key)]; let t = 0; for (const [at, , b] of ev) { d.push(...vlq(at - t), ...b); t = at; } d.push(0, 0xff, 0x2f, 0); out.push(chunk('MTrk', d));
}
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, id + '.mid'), Buffer.concat([chunk('MThd', [0, 1, 0, out.length, 1000 >> 8, 1000 & 255]), ...out])); fs.writeFileSync(path.join(OUT, id + '.score.json'), JSON.stringify(json));
console.log(`${id}: ${Object.keys(tracks).length} tracks, ${total.toFixed(1)} s`); for (const [k, l] of Object.entries(tracks)) { const m = l.map(e => e.m).filter(x => x != null); console.log(`  ${k.padEnd(12)} ${String(l.length).padStart(4)} notes${m.length ? `, ${Math.min(...m)} to ${Math.max(...m)}` : ''}`); }
