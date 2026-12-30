// every script of the page as one: node onebig.js  (a const that another file has as a const or a function is found here, whatever way it's written)
const fs = require('fs'), cp = require('child_process'), path = require('path'); process.chdir(path.join(__dirname, '..', '..'));
const L = [...fs.readFileSync('index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(f => fs.existsSync(f)); let n = 1; const at = []; let S = '';
for (const f of L) { const s = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').replace(/^'use strict';/, ''); at.push([n, f]); S += s + '\n;\n'; n += s.split('\n').length + 1; }
const o = path.join(require('os').tmpdir(), 'onebig-all.js'); fs.writeFileSync(o, S); const r = cp.spawnSync(process.execPath, ['--check', o], { encoding: 'utf8' }); if (!r.status) { console.log('all ' + L.length + ' scripts load together'); process.exit(0); }
const m = r.stderr.match(/onebig-all\.js:(\d+)/), l = m ? +m[1] : 0; let w = ''; for (const [a, f] of at) if (a <= l) w = f + ':' + (l - a + 1); console.log('CLASH at ' + w + '  ' + (r.stderr.match(/SyntaxError.*/) || [''])[0]); process.exit(1);
