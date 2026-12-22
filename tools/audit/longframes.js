// What the slow frames were doing (2026-12-23). Reads the profiles `PROF=<folder> node tools/audit.js ...` leaves, cuts them into
// single calls of the game's frame(), and for each one over a limit prints the functions it spent its time in.
//   node tools/audit/longframes.js <folder> [ms=120] [how many=6]
const fs = require('fs'), path = require('path'), [dir, lim = '120', top = '6'] = process.argv.slice(2);
for (const f of fs.readdirSync(dir).filter(f => /^tab\d+\.json$/.test(f)).sort()) {
  const P = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), N = {}, par = {}; for (const n of P.nodes) N[n.id] = n; for (const n of P.nodes) for (const c of n.children || []) par[c] = n.id;
  const name = n => (n.callFrame.functionName || '(anon)') + ' ' + n.callFrame.url.split('/').pop().split('?')[0] + ':' + (n.callFrame.lineNumber + 1), stack = {};
  const up = id => stack[id] || (stack[id] = (() => { const o = []; for (let i = id; i; i = par[i]) o.push(i); return o; })());
  let seg = null, t = 0; const segs = [];
  P.samples.forEach((id, i) => { const dt = P.timeDeltas[i + 1] || 0, st = up(id), k = st.findIndex(q => N[q].callFrame.functionName === 'frame' && /main\.js/.test(N[q].callFrame.url)), gc = N[id].callFrame.functionName === '(garbage collector)'; if (k >= 0 || (gc && seg)) { if (!seg) segs.push(seg = { t, ms: 0, S: {} }); seg.ms += dt / 1000; if (gc) seg.S['(garbage collector)'] = (seg.S['(garbage collector)'] || 0) + dt / 1000; else { const seen = new Set(); for (const q of st.slice(0, k)) { const m = name(N[q]); if (!seen.has(m)) { seen.add(m); seg.S[m] = (seg.S[m] || 0) + dt / 1000; } } } } else seg = null; t += dt / 1000; });
  const long = segs.filter(s => s.ms > +lim).sort((a, b) => b.ms - a.ms).slice(0, +top); console.log('== ' + f + ': ' + segs.length + ' frames, ' + segs.filter(s => s.ms > +lim).length + ' over ' + lim + ' ms');
  for (const s of long) { const L = Object.entries(s.S).sort((a, b) => b[1] - a[1]).slice(0, 14); console.log('  ' + s.ms.toFixed(0) + ' ms at ' + (s.t / 1000).toFixed(1) + ' s: ' + L.map(q => q[0] + ' ' + q[1].toFixed(0)).join(' < ')); }
}
