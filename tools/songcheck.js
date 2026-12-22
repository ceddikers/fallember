// Reads songs as notes and looks for what an ear would catch (2026-12-14):  node tools/songcheck.js boss-shroud boss-shroud-2 ...
//   notes starting outside their section, notes far outside an instrument's recordings, and two held parts a half step apart, or a half
//   step and some octaves, with the higher one on top (lasting a fifth of a second or more). A major seventh is a colour and is left alone.
const fs = require('fs'), vm = require('vm'), path = require('path'), ROOT = path.join(__dirname, '..');
const C = vm.createContext({ console, window: {}, document: {} });
let src = fs.readFileSync(ROOT + '/js/score.js', 'utf8');
// in the order the game loads them, then the ones it doesn't load yet
const FILES = [...fs.readFileSync(ROOT + '/index.html', 'utf8').matchAll(/src="(js\/songs\/[\w-]+\.js)/g)].map(m => m[1]);
for (const f of fs.readdirSync(ROOT + '/js/songs')) if (f.endsWith('.js') && !FILES.includes('js/songs/' + f)) FILES.push('js/songs/' + f);
for (const f of FILES) src += '\n;' + fs.readFileSync(ROOT + '/' + f, 'utf8').replace(/^'use strict';/, '');
vm.runInContext(src + '\n;window.SONGS = SONGS; window.Score = Score; window.Mu = Mu;', C);
const { SONGS, Score, Mu } = C.window, INDEX = JSON.parse(fs.readFileSync(ROOT + '/music/samples/index.json', 'utf8'));
const NAME = m => ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'][m % 12] + (Math.floor(m / 12) - 1);
let bad = 0;
for (const id of process.argv.slice(2)) {
  const S = SONGS[id], K = Score.compiled(id), sx = 15 / S.bpm, all = {};
  console.log(`${id}: ${S.sections.reduce((a, s) => a + s.bars, 0)} bars, ${(K.total * sx).toFixed(1)} s, loops back to ${(K.loopAt * sx).toFixed(1)} s, ${K.ev.length} notes, ${K.insts.length} instruments`);
  for (const i of K.insts) { if (!INDEX[i]) { console.log('  NO INSTRUMENT', i); bad++; } if (S.mix[i] == null) { console.log('  no level for', i); bad++; } }
  [...S.sections, ...Object.entries(S.turn || {}).map(([from, t]) => ({ name: 'THE TURN FROM ' + from, ...t }))].forEach((sec, n) => {
    const bl = sec.barLen || S.barLen || 16, end = sec.bars * bl, ev = sec.build(), out = {}, clash = {};
    for (const e of ev) {
      if (!isFinite(e.t) || !isFinite(e.len) || e.t < 0 || e.t > end - 0.4) out[`starts outside the section: ${e.inst} at ${e.t}`] = 1;
      if (e.m == null) continue; const ms = INDEX[e.inst].notes.map(x => x.m), lo = Math.min(...ms), hi = Math.max(...ms), d = e.m > hi ? e.m - hi : e.m < lo ? e.m - lo : 0;
      if (Math.abs(d) > 4) { const k = `${e.inst} out of its range`; (out[k] = out[k] || new Set()).add(NAME(e.m)); }
    }
    const sus = ev.filter(e => e.m != null && INDEX[e.inst].kind === 'sus' && e.len * 15 / (sec.bpm || S.bpm) > 0.18).sort((a, b) => a.t - b.t);
    for (let i = 0; i < sus.length; i++) for (let j = i + 1; j < sus.length && sus[j].t < sus[i].t + sus[i].len; j++) {
      const a = sus[i], b = sus[j], d = Math.abs(a.m - b.m); if (d % 12 !== 1 && !(d === 11 && process.env.ALL)) continue;
      const len = (Math.min(a.t + a.len, b.t + b.len) - b.t) * 15 / (sec.bpm || S.bpm); if (len < 0.2) continue;
      const k = `bar ${Math.floor(b.t / bl) + 1} step ${+(b.t % bl).toFixed(1)}`; (clash[k] = clash[k] || { n: new Set(), len: 0, d: 99 }).n.add(`${a.inst} ${NAME(a.m)}/${b.inst} ${NAME(b.m)}`); clash[k].len = Math.max(clash[k].len, len); clash[k].d = Math.min(clash[k].d, d);
    }
    const head = `  ${n + 1}. ${sec.name}`; let said = false; const say = t => { if (!said) { console.log(head); said = true; } console.log('     ' + t); };
    for (const k in out) { say(k + (out[k] instanceof Set ? ': ' + [...out[k]].join(' ') : '')); bad++; }
    for (const k in clash) { const c = clash[k]; say(`half step, ${k}, ${c.len.toFixed(2)} s: ${[...c.n].slice(0, 3).join(', ')}${c.n.size > 3 ? ` and ${c.n.size - 3} more` : ''}`); }
  });
}
process.exitCode = bad ? 1 : 0;
