'use strict';
module.exports = function summarize(rows, n) {
  const groups = new Map(), ref = new Map();
  for (const row of rows) {
    const key = [row.area,row.act,row.build].join('/');
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(row);
    if (row.build==='Reference') ref.set(row.seed,row);
  }
  if (!ref.size) throw Error('No reference rows');
  const round = x => +x.toFixed(2);
  const result=[];
  for (const trials of groups.values()) {
    trials.sort((a,b)=>a.seed-b.seed);
    if (trials.length!==n || new Set(trials.map(r=>r.seed)).size!==n) throw Error('Incomplete comparisons');
    const {build,area,act,boss,timing,level,bill}=trials[0];
    const sum = key => trials.reduce((v,r)=>v+r[key],0);
    const mean = (key,m=1) => round(sum(key)*m/n);
    for (const r of trials) {
      const b=ref.get(r.seed);
      if (!b || b.area!==area || b.act!==act || b.boss!==boss || r.bill!==bill ||
        (!build.endsWith('draft') && b.boons.join('|')!==r.boons.join('|'))) throw Error('Unmatched trial');
    }
    const gained=trials.filter(r=>r.won && !ref.get(r.seed).won).length;
    const lost=trials.filter(r=>!r.won && ref.get(r.seed).won).length;
    const both=trials.filter(r=>r.won && ref.get(r.seed).won);
    const ratios=both.map(r=>100*r.seconds/ref.get(r.seed).seconds).sort((x,y)=>x-y);
    const m=ratios.length, wins=sum('won');
    const pairedTimePct=m?round((ratios[Math.floor((m-1)/2)]+ratios[Math.floor(m/2)])/2):null;
    result.push({build,area,act,boss,timing,level,attempts:n,wins,winPct:mean('won',100),gained,lost,
      hpLeftPct:mean('hp',100),seconds:mean('seconds'),partyActions:mean('partyActions'),enemyActions:mean('enemyActions'),
      koPct:mean('ko',100),sharedWins:m,pairedTimePct,followUps:mean('follow'),preferredBoons:mean('preferred'),
      celestiaActions:mean('healTurns'),temperEmbers:bill,enemyHp:mean('enemies'),partyHp:mean('maxHp')});
  }
  return result.sort((a,b)=>a.area-b.area || a.act-b.act || a.build.localeCompare(b.build,'en'));
};
