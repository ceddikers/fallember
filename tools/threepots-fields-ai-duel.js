'use strict';
// node tools/threepots-fields-ai-duel.js [deals per matchup] [seed] [workers] [control]
// Each deal is four games. Outcomes are from the live AI's perspective.
// 'control' plays the frozen AI against itself and must score exactly 50%.
const {Worker, isMainThread, parentPort, workerData}=require('node:worker_threads');
const {performance}=require('node:perf_hooks');
const assert=require('node:assert/strict');
const {random,tableGame:F}=require('./threepots-fields-audit');
const decks={...F.rosters,...F.featured};
const names=Object.keys(decks);
const pairs=names.flatMap((a,i)=>names.slice(i).map(b=>[a,b]));
const labels=['live','old'];
const rounded=n=>+n.toFixed(4);
function counters() {
  return {moves:0,paidMoves:0,closedPotMoves:0,movingArrivals:0,sacrifices:0,shatters:0,
    folds:0,foldGames:0,foldWins:0,foldDraws:0,returned:0,replayed:0,replayedSameTurn:0};
}

function play(pair,seed,first,liveSide,agents,counts,times) {
  // Seeds belong to physical seats, not policies. Later random rolls can diverge.
  const rng=random(seed), rolls=[random(seed^0x3241657),random(seed^0x7316524)];
  const s=F.newGame(decks[pair[0]],decks[pair[1]],first,rng);
  assert(F.open(s,F.redraw(s.players[0]),rng));
  const folded=[false,false], saved=new Map();
  const context=()=>JSON.stringify({pair,seed,first,liveSide,steps});
  let steps=0;
  while (!s.over) {
    if (++steps>500) throw Error('Stalled game '+context());
    const w=s.turn, k=+(w!==liveSide), stats=counts[k], pl=s.players[w];
    const begin=performance.now();
    const a=agents[k](s,rolls[w]);
    times[k].push(performance.now()-begin);
    if (!a) throw Error('Missing action '+context());
    const p=s.pots[a.p];
    if (a.t==='fold') {
      folded[k]=true;
      stats.folds++;
      stats.returned+=p.rows[w].length;
      for (const c of p.rows[w]) saved.set(c.key,pl.turn);
    } else if (a.t==='play') {
      const c=pl.hand[a.i];
      if (saved.has(c.key)) {
        stats.replayed++;
        if (saved.get(c.key)===pl.turn) stats.replayedSameTurn++;
        saved.delete(c.key);
      }
    } else if (a.t==='move') {
      const c=p.rows[w][a.i];
      stats.moves++;
      if (F.moveCost(pl,c)) stats.paidMoves++;
      if (p.owner!==null) stats.closedPotMoves++;
      if (F.arrives(c,s.pots[a.to])) stats.movingArrivals++;
    } else if (a.t==='shatter') stats.shatters++;
    if (!F.act(s,a,rng)) throw Error('Illegal action '+JSON.stringify(a)+' '+context());
    if (s.sacrificed!=null) stats.sacrifices++;
  }
  const score=s.winner===null ? .5 : +(s.winner===liveSide);
  for (const k of [0,1]) if (folded[k]) {
    counts[k].foldGames++;
    if (score===.5) counts[k].foldDraws++;
    else if (score===1-k) counts[k].foldWins++;
  }
  return {score,rounds:s.players[first].turn,steps,settled:+s.log[0].includes('passed')};
}

function run({deals,seed,index,workers,control}) {
  const old=require('./threepots-fields-dealer-old')(F);
  const agents=[control?old:F.cpu,old], counts=[counters(),counters()], times=[[],[]], records=[];
  for (let i=index;i<deals*pairs.length;i+=workers) {
    const pair=i%pairs.length, deal=(seed+Math.imul(i,0x9e3779b1))>>>0, games=[];
    // Preserve the decks on each side. Either policy must play either deck
    // both with and without initiative, even in a mirror match.
    for (const first of [0,1]) for (const liveSide of [0,1]) {
      games.push(play(pairs[pair],deal,first,liveSide,agents,counts,times));
    }
    if (control) for (const j of [0,2]) assert.equal(games[j].score+games[j+1].score,1);
    records.push({pair,games});
  }
  const samples=times.map(t=>Float64Array.from(t));
  parentPort.postMessage({records,counts,samples},samples.map(s=>s.buffer));
}

// One cluster per independently shuffled deal. A deck contributes four scores
// in its mirror, two elsewhere. Account for this weighting in the score error.
function result() {
  return {n:0,deals:0,wins:0,draws:0,points2:0,cross:0,n2:0};
}
function record(row,scores) {
  const n=scores.length;
  const points=scores.reduce((sum,x)=>sum+x,0);
  row.n+=n;
  row.deals++;
  row.wins+=scores.filter(x=>x===1).length;
  row.draws+=scores.filter(x=>x===.5).length;
  row.points2+=points*points;
  row.cross+=n*points;
  row.n2+=n*n;
}
function finish(row) {
  const {n,deals,wins,draws,points2,cross,n2}=row, score=(wins+.5*draws)/n;
  const sumSq=Math.max(0,points2-2*score*cross+score*score*n2);
  const margin=deals>1 ? rounded(196*Math.sqrt(sumSq*deals/(deals-1))/n) : null;
  return {n,deals,wins,losses:n-wins-draws,draws,scorePct:rounded(100*score),margin95pp:margin};
}
function timing(parts,k) {
  // All decisions, including End and cold calls. Wall time in a worker
  // includes contention and GC. Run with one worker for a latency sample.
  const n=parts.reduce((total,p)=>total+p.samples[k].length,0), times=new Float64Array(n);
  let offset=0;
  for (const p of parts) {
    times.set(p.samples[k],offset);
    offset+=p.samples[k].length;
  }
  times.sort();
  const q=fraction=>rounded(times[Math.ceil(n*fraction)-1]);
  return {decisions:n,meanMs:rounded(times.reduce((v,x)=>v+x,0)/n),p50Ms:q(.5),p95Ms:q(.95),
    p99Ms:q(.99),maxMs:q(1),over16ms:times.reduce((v,x)=>v+(x>16),0),over50ms:times.reduce((v,x)=>v+(x>50),0)};
}
function summarize(parts,config) {
  const {deals,seed,workers,control}=config;
  const overall=result(), first=result(), second=result(), mirrors=result(), distinct=result();
  const byDeck=Object.fromEntries(names.map(name=>[name,[result(),result(),result()]]));
  const byPair=pairs.map(result), duration=[], counts=[counters(),counters()];
  let steps=0, settled=0;
  for (const part of parts) {
    for (const k of [0,1]) for (const key of Object.keys(counts[k])) counts[k][key]+=part.counts[k][key];
    for (const {pair,games} of part.records) {
      const [a,b]=pairs[pair], scores=games.map(g=>g.score);
      const [aa,ab,ba,bb]=scores;
      record(overall,scores);
      record(byPair[pair],scores);
      record(a===b?mirrors:distinct,scores);
      record(first,[aa,bb]);
      record(second,[ab,ba]);
      if (a===b) {
        record(byDeck[a][0],scores);
        record(byDeck[a][1],[aa,bb]);
        record(byDeck[a][2],[ab,ba]);
      } else {
        record(byDeck[a][0],[aa,ba]);
        record(byDeck[a][1],[aa]);
        record(byDeck[a][2],[ba]);
        record(byDeck[b][0],[ab,bb]);
        record(byDeck[b][1],[bb]);
        record(byDeck[b][2],[ab]);
      }
      for (const g of games) { duration.push(g.rounds);steps+=g.steps;settled+=g.settled; }
    }
  }
  assert.equal(overall.n,4*deals*pairs.length);
  assert.equal(first.n,second.n);
  assert.equal(first.wins+second.wins,overall.wins);
  for (const row of byPair) assert.equal(row.n,4*deals);
  for (const name of names) {
    const [all,lead,reply]=byDeck[name];
    assert.equal(all.n,2*(names.length+1)*deals);
    assert.equal(lead.n,reply.n);
    assert.equal(lead.wins+reply.wins,all.wins);
    byDeck[name]={...finish(all),first:finish(lead),second:finish(reply)};
  }
  duration.sort((a,b)=>a-b);
  const policies={}, timings={};
  for (const [k,label] of labels.entries()) {
    const c=counts[k];
    policies[label]={...c,foldLosses:c.foldGames-c.foldWins-c.foldDraws};
    timings[label]=timing(parts,k);
  }
  assert.equal(timings.live.decisions+timings.old.decisions,steps);
  return {dealsPerPair:deals,seed,workers,control,games:overall.n,deals:overall.deals,stalls:0,
    overall:finish(overall),bySeat:{first:finish(first),second:finish(second)},
    mirrors:finish(mirrors),distinct:finish(distinct),policies,timing:timings,
    duration:{meanRounds:rounded(duration.reduce((v,x)=>v+x,0)/overall.n),
      medianRounds:duration[Math.ceil(overall.n/2)-1],p90Rounds:duration[Math.ceil(overall.n*.9)-1],
      maxRounds:duration.at(-1),meanSteps:rounded(steps/overall.n),settled},
    byDeck,byPair:Object.fromEntries(pairs.map((names,i)=>[names.join(' / '),finish(byPair[i])]))};
}
async function main() {
  const [n='5',s='621591',w=String(Math.min(6,require('node:os').availableParallelism())),mode='duel']=process.argv.slice(2);
  const deals=Number(n), seed=Number(s), workers=Number(w);
  if (![deals,seed,workers].every(Number.isSafeInteger) || deals<1 || deals*pairs.length>2**32 ||
      workers<1 || workers>32 || !['duel','control'].includes(mode)) throw Error('Invalid duel parameters');
  const config={deals,seed,workers,control:mode==='control'};
  const start=performance.now(), active=[];
  try {
    const parts=await Promise.all(Array.from({length:Math.min(workers,deals*pairs.length)},(_,index)=>
      new Promise((resolve,reject)=>{
        const worker=new Worker(__filename,{workerData:{...config,index}});
        active.push(worker);
        let result;
        worker.once('message',data=>{result=data;});
        worker.once('error',reject);
        worker.once('exit',code=>{
          if (code || !result) reject(Error('Worker failed or returned no results, code '+code));
          else resolve(result);
        });
      })));
    const out=summarize(parts,config);
    out.wallSeconds=rounded((performance.now()-start)/1000);
    console.log(JSON.stringify(out));
  } catch (err) {
    await Promise.all(active.map(w=>w.terminate()));
    throw err;
  }
}
if (require.main===module) {
  if (isMainThread) main().catch(err=>{console.error(err);process.exitCode=1;});
  else run(workerData);
}
