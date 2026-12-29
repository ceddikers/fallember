'use strict';
// node tools/threepots-fields-tactics-report.js league.jsonl open.jsonl rebuild.jsonl value.jsonl starters.jsonl
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {variants,pool,schedule}=require('./threepots-fields-tactics-run');
const {decks}=require('./threepots-fields-suit-lab');
const {rate,margin}=require('./threepots-fields-suit-report');
const F=require('./threepots-fields').lab({archived:true});
const home='Open Hand', names=Object.keys(decks);
const starters=Object.keys({...F.rosters,...F.featured});
const count=name=>pool[name].filter(id=>F.cards[id].traits.includes('discover')).length;
const within=(rows,names)=>rows.filter(r=>r.pair.every(k=>names.includes(k)));
function read(file,group) {
  const raw=fs.readFileSync(file);
  const batch=raw.toString(raw[0]===255?'utf16le':'utf8').trim().split(/\r?\n/).map(JSON.parse);
  const {n,seed}=batch[0];
  assert(Number.isSafeInteger(n)&&n>1&&Number.isSafeInteger(seed));
  assert.deepEqual(batch.map(x=>x.rule),variants(group));
  const pairs=schedule(group);
  for(const b of batch) {
    assert(b.group===group&&b.seed===seed&&b.n===n&&b.games===2*n*pairs.length);
    assert.deepEqual(b.rows.map(x=>x.pair),pairs);
    b.rows.forEach((r,i)=>{
      assert(/^[012]+$/.test(r.scores)&&r.scores.length===2*n);
      assert(r.sides.length===2&&r.rounds>=2*n&&r.early<=2*n&&r.converted<=r.captures&&r.captures<=2*n);
      if(!r.pair.some(count)) assert.deepEqual(r,batch[0].rows[i]);
      r.sides.forEach((c,w)=>{
        assert(Object.values(c).every(v=>Number.isSafeInteger(v)&&v>=0));
        const sum=prefix=>Object.keys(c).reduce((a,k)=>a+(k.startsWith(prefix)?c[k]:0),0);
        const picks=c.picks||0;
        if(!count(r.pair[w])) assert.equal(picks,0);
        assert.equal(sum('pick_'),picks);
        assert.equal(sum('offer_'),3*picks-(c.short||0));
        for(const key of Object.keys(F.tactics))assert((c['pick_'+key]||0)<=(c['offer_'+key]||0));
        assert((c.crossing||0)<=(c.repeat||0)&&(c.repeat||0)<=picks&&(c.empty||0)<=(c.end||0));
        assert.equal(c.filters||0,['base','barrier'].includes(b.rule)?0:(c.pick_scout||0));
        if (!['base','scout'].includes(b.rule)) assert(!c.self);
      });
    });
  }
  return batch;
}
function stats(rows,name) {
  const counts={};
  for(const r of rows) {
    const w=r.pair.indexOf(name);
    if(w>=0) for(const [key,v] of Object.entries(r.sides[w])) counts[key]=(counts[key]||0)+v;
  }
  return {...rate(rows,name),counts};
}
// Put Open Hand first, reversing the starting order and mapping the winner
// codes too. Pool both batches within each opponent before calculating margins.
function together(main,fresh) {
  return fresh.map(row=>{
    const other=main.find(r=>r.pair.includes(home)&&r.pair.includes(row.pair[1]));
    assert(other&&row.pair[0]===home);
    const w=other.pair.indexOf(home);
    const scores=w?other.scores.replace(/../g,([a,b])=>'102'[b]+'102'[a]):other.scores;
    const sides=row.sides.map((c,j)=>{
      const d={...c};
      for(const [k,v] of Object.entries(other.sides[j^w]))d[k]=(d[k]||0)+v;
      return d;
    });
    return {pair:row.pair,scores:scores+row.scores,sides};
  });
}
function extendStarters(original,fresh) {
  return fresh.map((r,i)=>{
    const first=original[i];
    assert.deepEqual(first.pair,r.pair);
    const row={...r,scores:first.scores+r.scores,sides:r.sides.map(c=>({...c}))};
    for(const key of ['rounds','early','captures','converted']) row[key]+=first[key];
    for(const w of [0,1]) for(const [k,v] of Object.entries(first.sides[w]))row.sides[w][k]=(row.sides[w][k]||0)+v;
    return row;
  });
}
const pct=(n,d=1)=>(100*n/d).toFixed(1)+'%';
const signed=x=>(x>=0?'+':'−')+Math.abs(x).toFixed(1);
const change=(d,ref)=>{
  const {value,half}=margin(d,ref);
  return signed(value)+' ± '+half.toFixed(1);
};
const table=(header,rows)=>[header,header.map((_,i)=>i?'---:':'---'),...rows]
  .map(row=>'| '+row.join(' | ')+' |').join('\n');
function compare(batches,players) {
  return table(['Deck','Discover cards','Current','Scout','Barrier','Both','Both Δ ± margin'],players.map(k=>{
    const v=batches.map(rows=>stats(rows,k));
    return [k,count(k),...v.map(x=>pct(x.wr)),change(v[3],v[0])];
  }));
}
function indicators(rows) {
  const d=rows.map(r=>r.scores).join('');
  const sum=key=>rows.reduce((s,r)=>s+r[key],0);
  const starts=[...d].filter((x,i)=>Number(x)===i%2).length;
  const user=starters.map(k=>stats(rows,k).wr);
  return [pct(starts,d.length),pct(sum('early'),d.length),(sum('rounds')/d.length).toFixed(2),
    pct(sum('converted'),sum('captures')),(100*(Math.max(...user)-Math.min(...user))).toFixed(1)];
}
function report(files) {
  const inputs=['league','open','rebuild','value','starters'].map((g,i)=>read(files[i],g));
  assert.equal(new Set(inputs.map(b=>b[0].seed)).size,inputs.length);
  const out=[],write=s=>out.push(s);
  const [main,extra,rebuild,value,confirmation]=inputs.map(b=>b.map(x=>x.rows));
  const merged=main.map((r,i)=>together(r,extra[i]));
  const seven=main.map((r,i)=>extendStarters(within(r,starters),confirmation[i]));
  const others=main.map(r=>r.filter(m=>!m.pair.includes(home)));
  const labels=['Current','Scout','Barrier','Both'];
  const overall=inputs.flat().reduce((a,b)=>a+b.games,0);
  write('# Three Fields · Scout and Barrier trial results');
  write('[Findings and method](threepots-fields-tactics-study.md) · '+overall.toLocaleString('en-US')+
    ' simulated games. Percentages are outright wins with draws in the denominator. Changes and approximate 95% margins are in percentage points. Both starting orders share one shuffle. Each opponent receives equal weight.');
  write(table(['Schedule','Seed','Deals per pair','Pairs','Conditions','Games'],inputs.map(b=>
    [b[0].group,b[0].seed,b[0].n,b[0].rows.length,b.length,b.length*b[0].games])));
  write('## Open Hand against 14 opponents');
  const v=merged.map(rows=>stats(rows,home));
  v.forEach((d,i)=>{
    const each=[main[i],extra[i]].map(r=>stats(r,home));
    for(const key of ['n','wins','starts','reply','draws']) assert.equal(d[key],each[0][key]+each[1][key]);
  });
  write(table(['Rules','Wins / games','Draws','League','Fresh','Combined','Change','Starts','Replies'],
    v.map((d,i)=>[labels[i],d.wins+' / '+d.n,d.draws,pct(stats(main[i],home).wr),
      pct(stats(extra[i],home).wr),pct(d.wr),i?change(d,v[0]):'—',pct(d.starts,d.n/2),pct(d.reply,d.n/2)])));
  write(table(['Additional change','Δ ± margin'],[
    ['Add Barrier to Scout',change(v[3],v[1])],['Add Scout to Barrier',change(v[3],v[2])]]));
  write(table(['Opponent','Current','Scout','Barrier','Both','Both Δ ± margin'],
    merged[0].map(({pair},j)=>{
      const d=merged.map(rows=>stats([rows[j]],home));
      return [pair[1],...d.map(x=>pct(x.wr)),change(d[3],d[0])];
    })));
  write('## What Open Hand did');
  write('Moves, Discover choices, repeat choices, choices from moves, Scout picks and Barrier picks are per game. Empty measures the share of turns ended with no cards in hand. Two offers measures the share of choices with only two eligible tactics.');
  write(table(['Rules','Moves','Discovers','Repeats','From moves','Scout','Barrier','Empty','Two offers'],
    v.map(({n,counts:c},i)=>[labels[i],...['move','picks','repeat','crossing','pick_scout','pick_barrier'].map(k=>((c[k]||0)/n).toFixed(2)),pct(c.empty||0,c.end),pct(c.short||0,c.picks)])));
  write(table(['Rules','Scout offered','Scout chosen','Second to top','Barrier offered','Barrier chosen','Shielded self','Training','Stamina','Spark'],
    v.map(({counts:c},i)=>[labels[i],...['offer_scout','pick_scout','takeSecond','offer_barrier','pick_barrier','self','pick_training','pick_stamina','pick_spark'].map(k=>c[k]||0)])));
  write('## All 15 decks');
  write('Each deck played '+stats(main[0],home).n+' games per condition. These results use only the round robin.');
  write(compare(main,names));
  write('## Excluding Open Hand');
  write('Each deck played '+stats(others[0],names[0]).n+' games per condition. This isolates effects beyond changes in the Open Hand matchup.');
  write(compare(others,names.filter(k=>k!==home)));
  write('## Seven starters against one another');
  write('Each starter played '+stats(seven[0],starters[0]).n+' games per condition. These results combine the starter matchups from the full league with the separate starter confirmation batch.');
  write(compare(seven,starters));
  write('Paired changes for each starter relative to current rules. The last column isolates the effect of adding the new Barrier to the new Scout.');
  write(table(['Deck','Scout Δ ± margin','Barrier Δ ± margin','Both Δ ± margin','Both vs Scout'],starters.map(name=>{
    const d=seven.map(r=>stats(r,name));
    return [name,...d.slice(1).map(x=>change(x,d[0])),change(d[3],d[1])];
  })));
  write(table(['Rules','First player wins','Over by round 6','Mean rounds','First pot converts','Spread (pp)'],
    seven.map((r,i)=>[labels[i],...indicators(r)])));
  write('First pot converts measures how often the side that took the first pot won the match, excluding games without a pot claimed by attack or fold. Spread is the strongest starter win rate minus the weakest.');
  write('## Alternative builds on new deals');
  write('Each list played '+stats(rebuild[0],home).n+' games per condition against the same 14 opponents. The alternatives replace four cards each at matching mana and suits.');
  write(compare(rebuild,[home,'Travelers','Refill']));
  write('Refill compared with the original list on the same deals. Empty measures turns ended with no cards in hand.');
  write(table(['Rules','Refill Δ ± margin','Original empty','Refill empty','Original picks/game','Refill picks/game'],
    rebuild.map((r,i)=>{
      const a=stats(r,home),b=stats(r,'Refill');
      return [labels[i],change(b,a),...[a,b].map(x=>pct(x.counts.empty,x.counts.end)),
        ...[a,b].map(x=>(x.counts.picks/x.n).toFixed(2))];
    })));
  write('## How much the AI valuation matters');
  write('Each row uses the same fresh deals for the original Open Hand. The last four rows use both proposals with different planning assumptions. The comparison is relative to the standard Dealer using both proposals.');
  const tests=value.map(rows=>stats(rows,home));
  write(table(['Rules','Wins / games','Win rate','Δ vs both','Scout per game','Repeats per game'],tests.map(({wins,n,wr,counts:c},i)=>
    [['Current','Both','Both with low Scout value','Both with high Scout value','Both with lower future Discover value','Both with exact next-turn mana'][i],
      wins+' / '+n,pct(wr),i===1?'—':change(tests[i],tests[1]),((c.pick_scout||0)/n).toFixed(2),((c.repeat||0)/n).toFixed(2)])));
  return out.join('\n\n')+'\n';
}
module.exports={read,stats,report,together,extendStarters,compare};
if(require.main===module) process.stdout.write(report(process.argv.slice(2)));
