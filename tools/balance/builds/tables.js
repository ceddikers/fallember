// node tools/balance/builds/tables.js [filename]
// Recompute comparisons from compact per-boss results.
'use strict';
const path = require('node:path'), fs = require('node:fs');
const data = path.join(__dirname, '../../../docs/balance/builds');
const read = f => JSON.parse(fs.readFileSync(path.join(data,f),'utf8'));
const rows = read(process.argv[2] || 'builds.json');
const key = r => [r.area,r.act].join('.');
const ref = new Map(rows.filter(r=>r.build==='Reference').map(r=>[key(r),r]));
const sum = (a,k) => a.reduce((s,r)=>s+r[k],0);
const avg = (a,k) => a.reduce((s,r)=>s+r[k]*r.attempts,0)/sum(a,'attempts');
const median = l => {
  l.sort((x,y)=>x-y);
  return l.length ? (l[Math.floor(l.length/2)] + l[Math.floor((l.length-1)/2)])/2 : NaN;
};
console.log('| Build | Wins | Reference | Gained | Lost | Any KO % | HP left % | Paired time % | Picks |');
console.log('|---|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const build of new Set(rows.map(r=>r.build))) {
  const a=rows.filter(r=>r.build===build);
  const matched=a.map(r=>ref.get(key(r)));
  if (sum(a,'attempts')!==sum(matched,'attempts') ||
      sum(a,'wins')-sum(matched,'wins')!==sum(a,'gained')-sum(a,'lost')) throw Error('Mismatched trials for '+build);
  const ratio = median(a.map(r=>r.pairedTimePct).filter(v=>v!=null));
  const values = [build, sum(a,'wins')+'/'+sum(a,'attempts'), sum(matched,'wins'),sum(a,'gained'),sum(a,'lost'),
    avg(a,'koPct').toFixed(1), avg(a,'hpLeftPct').toFixed(1), isNaN(ratio)?'—':ratio.toFixed(1),
    build.endsWith('draft') ? avg(a,'preferredBoons').toFixed(1) : '—'];
  console.log('| '+values.join(' | ')+' |');
}
for (const r of ref.values()) {
  const group = rows.filter(x=>key(x)===key(r));
  const pick = name => group.find(x=>x.build===name)?.wins ?? '—';
  console.log('| '+[key(r),r.boss,r.level,pick('Level -2'),r.wins,pick('Level +2'),
    pick('Earlier gear'),pick('Crafted +2'),pick('Temper +5'),r.temperEmbers].join(' | ')+' |');
}
for (const demand of [2,1]) {
  const series = read('economy.json').filter(r=>r.demand===demand);
  const stats = {};
  for (const k of Object.keys(series[0]).slice(2)) stats[k]=sum(series,k);
  console.log(demand,JSON.stringify(stats));
}
