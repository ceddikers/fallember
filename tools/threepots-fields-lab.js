'use strict';
// node tools/threepots-fields-lab.js [cycles of 42 paired games] [12,16,20,...] [seed]
// Set FIELDS_BASELINE to a previous Fields module to compare the two Dealers.
const {Worker, isMainThread, workerData, parentPort} = require('node:worker_threads');
const F = require('./threepots-fields');
const old = process.env.FIELDS_BASELINE && require(process.env.FIELDS_BASELINE);
const names=Object.keys(F.rosters);
function random(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t=Math.imul(seed ^ seed>>>15, 1|seed);
    t=t+Math.imul(t^t>>>7,61|t)^t;
    return ((t^t>>>14)>>>0)/4294967296;
  };
}
const variables = {
  live:{}, plain:{}, skip:{skip:true}, bonus:{bonus:true}, extra:{extra:true},
  second:{second:true}, duel:{duel:true},
  pace:{pace:2}, push:{pace:1}, surge:{pace:3},
  tempo:{skip:true,pace:2}, tempo1:{skip:true,pace:1}, tempo3:{skip:true,pace:3},
  boost:{second:true,pace:2}, opener:{bonus:true,pace:2}, both:{skip:true,bonus:true,pace:2},
  catchup:{skip:true,bonus:true}, free:{extra:true,pace:2},
  reply:{pace:2,early:true}, replySkip:{pace:2,early:true,skip:true},
  ramp:{pace:2,ramp:true}, double:{pace:2,skip:true,second:true,bonus:true},
  split:{pace:2,skip:true,extra:true}, start:{pace:2,skip:true,second:true},
  back:{pace:2,skip:true,extra:true,bonus:true}, jump:{pace:2,ramp:true,noCoin:true},
  race:{pace:2,early:true,bonus:true}, charge:{pace:3,early:true,skip:true},
  quick:{pace:2,bonus:true,second:true}, quick3:{pace:3,bonus:true,second:true},
  pairs:{pace:2,bonus:true,second:true,noCoin:true},
  double3:{pace:3,skip:true,bonus:true,second:true}, both3:{pace:3,skip:true,bonus:true}
};
function run(key,cycles,seed) {
  const [size,hp=10,rule='plain']=key.split('-'), v=variables[rule];
  if (!v || (v.duel && !old)) throw Error('Unknown variant or missing FIELDS_BASELINE: '+key);
  // Reproduce the earlier opening and pace experiments without stacking the live bonuses.
  const game=rule==='live'?F:F.lab({SIZE:+size,MAX:+hp,legacy:true});
  if (rule==='live' && (+size!==F.SIZE || +hp!==F.MAX)) throw Error('Live size and HP must match the game');
  const decks=names.map(n=>game.rosters[n]);
  if (!decks.every(game.valid)) throw Error('Invalid decks '+key);
  let firstWins=0,draws=0,settled=0,bothEmpty=0,dry=0,actions=0,newWins=0,stalls=0;
  const rounds=[], pairs=[], records=names.map(()=>[0,0,0]);
  function play(a,b,first,deal,original) {
    const rng=random(deal), roll=[random(deal^375),random(deal^791)];
    const s=game.newGame(decks[a],decks[b],first,rng);
    game.open(s,game.redraw(s.players[0]),rng);
    const leader=s.players[first], follower=s.players[1-first];
    if (v.noCoin) follower.coin=false;
    if (v.skip) leader.deck.push(leader.hand.pop());
    if (v.extra) follower.hand.push(follower.deck.pop());
    let steps=0, missed=false;
    while (!s.over && steps++<500) {
      const w=s.turn;
      const agent=w===original ? old : game;
      const act=agent.cpu(s,roll[w]);
      if (act.t==='end') {
        const other=s.players[1-w];
        if (!other.deck.length) missed=true;
      } else actions++;
      if (!game.act(s,act,rng)) throw Error('Illegal action '+JSON.stringify(act));
      // Temporary attack for units already on the board. The regular engine
      // removes this at end of turn. Early variants give seat two a head start.
      if (!s.over && v.pace && act.t==='end' && s.players[s.turn].turn>=(v.early && s.turn!==first?6:7)) {
        for (const pot of s.pots) for (const c of pot.rows[s.turn]) c.boost+=v.pace;
      }
      if (!s.over && act.t==='end' && s.turn!==first &&
          ((v.bonus && follower.turn===1) || (v.second && follower.turn===2) || (v.ramp && follower.turn<7))) follower.mana++;
    }
    if (!s.over) {stalls++; return 0;}
    rounds.push(leader.turn);
    if (s.winner===null) draws++;
    else if (s.winner===first) firstWins++;
    if (s.winner!==null && s.winner!==original) newWins++;
    records[a][s.winner===null?2:s.winner]++;
    records[b][s.winner===null?2:1-s.winner]++;
    if (s.log[0].includes('passed')) settled++;
    if (!leader.deck.length && !follower.deck.length) bothEmpty++;
    if (missed) dry++;
    return s.winner===null ? .5 : +(s.winner===first);
  }
  for (let k=0;k<cycles;k++) {
    let deal=seed+k*827;
    for (let a=0;a<6;a++) for (let b=a;b<6;b++) {
      deal+=7;
      for (const original of v.duel ? [0,1] : [-1]) {
        const x=play(a,b,0,deal,original), y=play(a,b,1,deal,original);
        pairs.push((x+y)/2);
      }
    }
  }
  rounds.sort((a,b)=>a-b);
  const n=rounds.length, pct=x=>+(100*x/n).toFixed(1), avg=x=>+(x/n).toFixed(1);
  const score=(firstWins+.5*draws)/n;
  const error=1.96*Math.sqrt(pairs.reduce((z,x)=>z+(x-score)**2,0)/(pairs.length-1)/pairs.length);
  return {key,n,firstWins,draws,settled,bothEmpty,stalls,firstPct:pct(firstWins),secondPct:pct(n-firstWins-draws),
    tiePct:pct(draws),scorePct:pct(firstWins+.5*draws),margin:+(100*error).toFixed(1),
    settlementPct:pct(settled),emptyPct:pct(bothEmpty),missedPct:pct(dry),
    avg:avg(rounds.reduce((a,b)=>a+b,0)),p90:rounds[Math.ceil(.9*n)-1],longPct:pct(rounds.filter(r=>r>15).length),
    max:rounds[n-1],actions:avg(actions),newWins:v.duel?newWins:undefined,records};
}
if (!isMainThread) parentPort.postMessage(run(...workerData));
else {
  const cycles=Number(process.argv[2]||10), keys=(process.argv[3]||'20-10-live').split(',');
  const seed=Number(process.argv[4]||4921);
  function dispatch() {
    const key=keys.shift();
    if (!key) return;
    const worker=new Worker(__filename,{workerData:[key,cycles,seed]});
    worker.once('message',v=>{console.log(JSON.stringify(v)); if (v.stalls) process.exitCode=1;});
    worker.once('exit',code=>{ if (code) process.exitCode=1; else dispatch(); });
  }
  for(let i=0;i<Math.min(6,require('os').availableParallelism());i++) dispatch();
}
