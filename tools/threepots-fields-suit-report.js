'use strict';
// node tools/threepots-fields-suit-report.js main.jsonl stress.jsonl [more matched batches...]
// One table set per input. Each file contains all the variants on the same deals.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {schedule,names,decks}=require('./threepots-fields-suit-lab');
const F=require('./threepots-fields');
const starters=Object.keys({...F.rosters,...F.featured});
const pct=(x,n=1)=>n?(100*x/n).toFixed(1)+'%':'—';
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
function read(file) {
  const raw=fs.readFileSync(file);
  const trials=raw.toString(raw[0]===255?'utf16le':'utf8').trim().split(/\r?\n/).map(JSON.parse);
  const {group,n,seed}=trials[0], matchups=schedule(group);
  assert(Number.isSafeInteger(n)&&n>1&&Number.isSafeInteger(seed));
  assert.equal(new Set(trials.map(t=>t.rule)).size,trials.length);
  for (const t of trials) {
    assert(names.includes(t.rule)&&t.seed===seed&&t.group===group&&t.n===n);
    assert.equal(t.games,2*n*matchups.length);
    assert.deepEqual(t.rows.map(x=>x.pair),matchups);
    for (const {scores,counts:c} of t.rows) {
      assert.equal(scores.length,2*n);
      assert(/^[012]+$/.test(scores)&&Object.values(c).every(v=>Number.isSafeInteger(v)&&v>=0));
      assert(c.kills+c.blocked<=c.cuts&&c.cuts<=c.blade&&c.pours<=c.cup&&c.pours<=c.buffs);
      assert(c.rounds>=2*n&&c.split<=c.firstPot&&c.firstWins<=c.firstPot&&c.firstPot<=2*n);
      assert(c.moveProcs<=c.mobileSuits&&c.mobileSuits<=c.arrivals&&c.arrivals<=c.moves);
    }
  }
  return trials;
}
function rate(rows,name) {
  const matches=rows.filter(x=>x.pair.includes(name));
  const deals=[];
  let starts=0,reply=0,wins=0,draws=0;
  for (const {pair,scores} of matches) {
    const side=pair.indexOf(name);
    const scoresByDeal=[];
    for(let i=0;i<scores.length;i+=2) {
      const a=Number(+scores[i+side]===side),b=Number(+scores[i+1-side]===side);
      starts+=a;reply+=b;wins+=a+b;
      draws+=Number(scores[i]==='2')+Number(scores[i+1]==='2');
      scoresByDeal.push((a+b)/2);
    }
    deals.push(scoresByDeal);
  }
  const n=2*deals.flat().length;
  return {n,starts,reply,wins,draws,wr:wins/n,deals};
}
// A fixed, equally weighted field. Pair the two starting orders within each
// deal. Estimate the variance separately within each matchup before averaging.
function margin(d,base) {
  let variance=0;
  const offsets=d.deals.map((a,i)=>{
    const v=a.map((z,j)=>z-(base?.deals[i][j]??0)), avg=mean(v);
    variance+=mean(v.map(x=>(x-avg)**2))/(v.length-1);
    return avg;
  });
  return {value:100*mean(offsets),half:196*Math.sqrt(variance)/offsets.length};
}
function totals(rows) {
  const c={n:0,first:0,draw:0};
  for(const row of rows) {
    c.n+=row.scores.length;
    [...row.scores].forEach((s,i)=>{if(+s===i%2)c.first++;if(s==='2')c.draw++;});
    for(const [k,v] of Object.entries(row.counts)) c[k]=(c[k]||0)+v;
  }
  return c;
}
function report(files) {
  const out=[],write=s=>out.push(s.trimEnd(),'');
  function table(head,rows) {
    const row=a=>'| '+a.join(' | ')+' |';
    write([row(head),row(head.map((_,i)=>i?'---:':'---')),...rows.map(row)].join('\n'));
  }
  write('# Three Fields · Blade and Cup trial results');
  write('Archived comparison. The tables call the former v20 rules `live`. Both projects now use Option A (`triage`) with an updated threat forecast.');
  write('[Rules, interpretation and commands](threepots-fields-suit-study.md) · Dealer v20 for both players throughout. Outright wins, with draws included in the denominator. All changes and approximate 95% margins are in percentage points. Two starting orders share a shuffle. Opponents are equally weighted. Each batch uses the listed seed. Small exploratory samples are for screening only.');
  const batches=files.map(read);
  let total=0;
  for(const trials of batches) {
    const {group,n,seed,games}=trials[0], main=group==='main';
    total+=games*trials.length;
    const primary=main?'Blade and Cup':'Open Hand';
    const rowsOf=t=>main?t.rows.slice(0,21):t.rows;
    const gauntlet=t=>main?t.rows.slice(21):t.rows;
    const ref=trials.find(t=>t.rule==='live');
    write('## '+({main:'Starters and Blade and Cup',stress:'Open Hand challenge',custom:'Other custom decks'})[group]+' · '+seed);
    write(games.toLocaleString('en-US')+' games per rule, '+2*n+' per matchup. '+(main?'The starter league and the Blade and Cup challenge use different opponents and are counted separately.':''));
    if(trials.some(t=>t.rule==='noCoin')) write('The noCoin row is a separate initiative test with the triage rules and the responder’s Coin removed. All other rows keep the live starting bonuses.');
    if (group!=='custom') {
      const base=ref&&rate(gauntlet(ref),primary);
      const label=v=>v.value.toFixed(1)+' ± '+v.half.toFixed(1);
      table([primary,'Wins / games','Draws','Win rate ± margin','Change vs live ± margin','Starts','Goes second','Rounds'],trials.map(t=>{
        const rows=gauntlet(t), stats=rate(rows,primary);
        return [t.rule,stats.wins+' / '+stats.n,stats.draws,label(margin(stats)),base&&ref!==t?label(margin(stats,base)):'—',
          pct(stats.starts,stats.n/2),pct(stats.reply,stats.n/2),(totals(rows).rounds/stats.n).toFixed(2)];
      }));
      table(['Opponent',...trials.map(t=>t.rule)],gauntlet(trials[0]).map(({pair},i)=>
        [pair[1],...trials.map(t=>pct(rate([gauntlet(t)[i]],primary).wr))]));
    }
    if(main) {
      write('### Starter league');
      table(['Rule',...starters,'Spread','Mean distance from 50%'],trials.map(t=>{
        const rows=rowsOf(t), rates=starters.map(name=>rate(rows,name).wr);
        const gaps=rows.map(row=>Math.abs(rate([row],row.pair[0]).wr-.5));
        return [t.rule,...rates.map(x=>pct(x)),(100*(Math.max(...rates)-Math.min(...rates))).toFixed(1),(100*mean(gaps)).toFixed(1)];
      }));
    }
    if(group==='custom') write('These games complete the field by matching the other six custom lists against each other and the starters. See the full league below when all three batches are available.');
    write('### '+(main?'Starter league indicators':'Match indicators'));
    table(['Rule','Games','First wins','Rounds','By round 6','First pot converts','Split pots','Moves per game'],trials.map(t=>{
      const c=totals(rowsOf(t));
      return [t.rule,c.n,pct(c.first,c.n),(c.rounds/c.n).toFixed(2),pct(c.early,c.n),pct(c.firstWins,c.firstPot),pct(c.split,c.n),(c.moves/c.n).toFixed(2)];
    }));
    write('Counts cover new-pot Arrivals. Shield absorbs a hit. Kills count only direct Blade suit kills. Cup recipients include the arriving card only under live rules. The last column counts moving Blade or Cup Arrivals with a suit effect. With suits disabled only cards with printed Arrivals enter the counts.');
    table(['Rule','Blades','Hits','Kills','Cups','Buffing Cups','Recipients','Moving effects / chances'],trials.map(t=>{
      const c=totals(rowsOf(t));
      return [t.rule,c.blade,c.cuts,c.kills,c.cup,c.pours,c.buffs,c.moveProcs+' / '+c.mobileSuits];
    }));
  }
  // All three schedules form a complete round robin on 15 decks. Only join
  // equally sized batches, and verify that no pairing is missing or duplicated.
  const all=batches.flat(), league=[];
  for(const t of all.filter(x=>x.group==='custom')) {
    const parts=['main','stress','custom'].map(group=>all.filter(b=>b.group===group&&b.n===t.n&&b.rule===t.rule));
    if (!parts.every(p=>p.length===1)) continue;
    const rows=parts.flat().flatMap(b=>b.rows);
    const matchups=new Set(rows.map(row=>[...row.pair].sort().join('/')));
    const keys=Object.keys(decks);
    assert.equal(matchups.size,rows.length);
    assert.equal(rows.length,keys.length*(keys.length-1)/2);
    for(const deck of keys) assert.equal(rate(rows,deck).n,2*t.n*(keys.length-1));
    league.push({rule:t.rule,rows,n:t.n});
  }
  if(league.length) {
    write('## Full league');
    write('Each deck plays all 14 others equally often. These are the same games as the corresponding batches above. Each cell shows wins and win percentage.');
    table(['Deck',...league.map(t=>t.rule+' · '+(28*t.n)+' games')],Object.keys(decks).map(deck=>
      [deck,...league.map(t=>{const x=rate(t.rows,deck);return x.wins+' · '+pct(x.wr);})]));
  }
  write('Total games across these batches · '+total.toLocaleString('en-US'));
  return out.join('\n').trimEnd()+'\n';
}
if(require.main===module) process.stdout.write(report(process.argv.slice(2)));
module.exports={read,rate,totals,margin,report};
