'use strict';
// Gives the pages that play the whole game (autorun, humanrun, filmrun) exactly index.html's scripts, in its order.
// Run it whenever index.html gains a script: node tools/syncpages.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), want = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/<script src="js\/[^"]+"><\/script>/g).map(x => x.replace('src="js/', 'src="../js/'));
// (2026-12-23) how much there is to load, for the loading screen's bar
{ const p = path.join(root, 'index.html'), s = fs.readFileSync(p, 'utf8'), kb = Math.round(want.reduce((a, x) => a + fs.statSync(path.join(root, 'js', x.match(/js\/([^"?]+)/)[1])).size, 0) / 1024), o = s.replace(/data-kb="\d+"/, `data-kb="${kb}"`); if (o !== s) { fs.writeFileSync(p, o); console.log('index: ' + kb + ' KB to load'); } }
for (const t of ['autorun', 'humanrun', 'filmrun', 'motion62', 'playroad', 'roomfilm', 'squarefilm', 'area5story']) {
  const p = path.join(__dirname, t + '.html'), s = fs.readFileSync(p, 'utf8'), nl = s.includes('\r\n') ? '\r\n' : '\n', L = s.split(/\r?\n/);
  const is = l => /^(<script src="\.\.\/js\/[^"]+"><\/script>\s*)+$/.test(l.trim()), first = L.findIndex(is), n = L.filter(is).join('').split('<script ').length - 1;
  const out = L.filter(l => !is(l)); out.splice(first, 0, ...want);
  if (out.join(nl) !== s) { fs.writeFileSync(p, out.join(nl)); console.log(t + ': ' + n + ' scripts, now ' + want.length); } else console.log(t + ': already the same');
}
