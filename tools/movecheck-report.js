// Reads what tools/movecheck.js wrote: node tools/movecheck-report.js OUTDIR [flags|says] [who=kind,kind]
// flags (the default): what the measuring found, one kind of trouble at a time. says: each move, what its file says it is
// (the notes at the top of js/foes/*-moves.js), and what it did when it was played.
const fs = require('fs'), path = require('path'), ROOT = path.resolve(__dirname, '..');
const [dir, mode = 'flags', w = ''] = process.argv.slice(2), who = w.replace('who=', '').split(',').filter(Boolean);
const M = JSON.parse(fs.readFileSync(path.join(dir, 'moves.json'), 'utf8')).filter(o => !who.length || who.includes(o.who)), ids = new Set(M.map(o => o.id)), note = {};
for (const d of ['js', 'js/foes', 'js/plus']) for (const n of fs.readdirSync(path.join(ROOT, d))) if (n.endsWith('.js')) {
  let cur = null, col = 0;
  for (const l of fs.readFileSync(path.join(ROOT, d, n), 'utf8').split(/\r?\n/)) {
    const m = /^\s*\/\/\s+(\w+)(:|\s{1,})\s*(\S.*)$/.exec(l);
    if (m && ids.has(m[1])) { cur = m[1]; if (!note[cur]) note[cur] = m[3]; else cur = null; col = l.indexOf(m[1]); }
    else if (cur && /^\s*\/\/\s{12,}\S/.test(l)) note[cur] += ' ' + l.replace(/^\s*\/\/\s+/, ''); else cur = null;
  }
}
if (mode === 'says') { for (const o of M) console.log(`${o.who}/${o.id} "${o.name}"${o.pair ? ' +' + o.pair : ''}: ${(note[o.id] || o.says || '-').slice(0, 420)}\n    did: ${Object.entries(o.does || {}).filter(([k]) => !/^(act|actEnd|turn)/.test(k)).map(([k, n]) => k + (n > 1 ? ' x' + n : '')).join('; ').slice(0, 400)}`); return; }
const say = (t, L) => { console.log(`\n== ${t}: ${L.length}`); for (const l of L) console.log('  ' + l); };
const is = (k, f) => M.filter(o => o[k]).map(o => `${o.who}/${o.id}: ${f(o[k], o)}`);
say('did not play', is('fail', x => x)); say('hidden errors', is('errs', x => x.join(' | '))); say('never ended', is('stuck', x => x)); say('poses that do not exist', is('badPose', x => x.join(' '))); say('not numbers', is('nan', x => Object.entries(x).map(([k, v]) => `${k} from ${v[0]} s, ${v[1]} frames`).join('; ')));
say('moved nothing', is('still', () => '')); say('invisible at the hit', is('unseen', () => '')); say('the one hit is off the picture', is('lost', L => L.map(q => `${q[2]} ${q[1]} s (${q[3] < 0 ? 'cut by the edge' : q[3] + ' px out'})`).join(', '))); say('out of shot', is('cam', c => `${Math.round(c.share * 100)}% of the move, ${c.off} px out at ${c.t}`));
const life = {}, had = {}; for (const o of M) for (const k in o.home || {}) { const c = (/pose (\w+)/.exec(o.home[k]) || [])[1]; if (c) { life[k + c] = (life[k + c] || 0) + 1; } } for (const o of M) had[o.who] = (had[o.who] || 0) + 1;
const calm = (k, v) => v.split(', ').filter(q => { const c = (/^pose (\w+)/.exec(q) || [])[1]; return !c || (!/^(breath|look|hyaw|ear\w?)$/.test(c) && life[k + c] < Math.max(3, 0.3 * (had[k] || 9))); }).join(', ');
say('did not settle', M.map(o => [o, Object.entries(o.home || {}).map(([k, v]) => [k, calm(k, v)]).filter(q => q[1])]).filter(q => q[1].length).map(([o, h]) => `${o.who}/${o.id}: ${h.map(q => q.join(' ')).join('; ')}`)); say('jumps across the stage', is('leap', h => Object.entries(h).map(([k, v]) => k + ' ' + v.map(q => q[1] + 'px@' + q[0]).join(' ')).join('; ')));
say('pops', is('pop', h => Object.entries(h).map(([k, v]) => k + ' ' + v.slice(0, 5).join(' ') + (v.length > 5 ? ' +' + (v.length - 5) : '')).join('; '))); say('effects left over', is('left', x => x.join(', ')));
say('no effects', M.filter(o => o.fx && !o.fx.length).map(o => o.who + '/' + o.id)); say('hits nobody', M.filter(o => o.L && o.L.some(l => l[1]) && !Object.keys(o.does || {}).some(k => /hurts|heals|splash|raised/.test(k))).map(o => o.who + '/' + o.id + ' ' + JSON.stringify(o.does).slice(0, 160)));
