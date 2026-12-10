// Reads tools/humanrun-drive.js results and prints how each player got on, and the blows they miss most.
// node tools/humanrun-report.js casual.json average.json skilled.json
const fs = require('fs');
for (const f of process.argv.slice(2)) {
  const H = JSON.parse(fs.readFileSync(f, 'utf8'));
  console.log(`\n=== ${H.who}: ${H.runs.length} runs, ${H.end || 'still going'}`);
  let a1 = null, a2 = null;
  H.runs.forEach((r, i) => {
    if (a1 === null && r.cleared && r.cleared.cleared1) a1 = i + 1;
    if (a2 === null && r.cleared && r.cleared.cleared2) a2 = i + 1;
    const lost = r.fights.filter(q => q.over !== 'won').map(q => q.name);
    const P = r.fights.reduce((s, q) => { const [c, g, m] = (q.presses || '0/0/0').split('/').map(Number); return [s[0] + c, s[1] + g, s[2] + m]; }, [0, 0, 0]);
    const n = P[0] + P[1] + P[2] || 1;
    console.log(`run ${String(i + 1).padStart(2)}: area ${r.act > 3 ? 2 : 1} act ${r.act > 3 ? r.act - 3 : r.act}, ${r.result}${lost.length ? ' (lost: ' + lost.join(', ') + ')' : ''}, levels ${Object.values(r.lv || {}).join('/')}, ${r.fights.length} fights, presses ${Math.round(100 * P[0] / n)}% clean ${Math.round(100 * P[1] / n)}% good ${Math.round(100 * P[2] / n)}% missed${r.stuck && r.stuck.filter(s => !s.startsWith('slow')).length ? ' STUCK ' + r.stuck.join(';') : ''}${r.errs && r.errs.length ? ' ERR ' + r.errs[0] : ''}`);
  });
  console.log(`area 1 cleared on run ${a1 || '-'}, area 2 cleared on run ${a2 || '-'}`);
  const T = Object.entries(H.tally).filter(([, v]) => v.side === 'enemy' && v.n >= 3).map(([k, v]) => [k, v, v.miss / v.n]).sort((a, b) => b[2] - a[2]).slice(0, 15);
  console.log('enemy blows missed most (blocked or dodged neither clean nor good):');
  for (const [k, v, m] of T) console.log(`  ${k.padEnd(42)} ${Math.round(100 * m)}% of ${v.n}, timed from ${Object.entries(v.cues).sort((a, b) => b[1] - a[1]).map(c => c[0]).slice(0, 2).join(', ')} ${Math.round(1000 * v.lead / Math.max(1, v.offN))} ms ahead${v.reacted ? ', reacted late ' + v.reacted + 'x' : ''}`);
}
