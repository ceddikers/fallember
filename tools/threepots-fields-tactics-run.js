'use strict';
// node tools/threepots-fields-tactics-run.js [deals] [seed] [workers] [league|open|starters|rebuild|value]
const assert=require('node:assert/strict');
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads');
const {random}=require('./threepots-fields-audit');
const {decks}=require('./threepots-fields-suit-lab');
const {makeGame,rules}=require('./threepots-fields-tactics');
const F=require('./threepots-fields').lab({archived:true});
const home='Open Hand', opponents=Object.keys(decks).filter(k=>k!==home);
const replacements={
  Travelers:{xInk:'xPlanter',xCook:'fScribe',xDealer:'c3',xTicket:'xLancer'},
  Refill:{xLodger:'lSwarm',xInk:'xSack',xCook:'fScribe',xDealer:'cOwl'}
};
const pool={...decks};
for (const [name,swap] of Object.entries(replacements)) {
  pool[name]=decks[home].map(id=>{
    const alt=swap[id]??id;
    assert.equal(F.cards[id].cost,F.cards[alt].cost);
    assert.deepEqual(F.cards[id].suits,F.cards[alt].suits);
    return alt;
  });
  assert(F.valid(pool[name]));
}
const values={low:{scoutValue:.4},high:{scoutValue:2.1},modest:{discoverValue:2.1},precise:{exactMana:true}};
function schedule(group) {
  if (group==='league'||group==='starters') {
    const names=Object.keys(group==='league'?decks:{...F.rosters,...F.featured});
    return names.flatMap((x,i)=>names.slice(i+1).map(y=>[x,y]));
  }
  assert(['open','rebuild','value'].includes(group));
  const pilots=group==='rebuild'?[home,...Object.keys(replacements)]:[home];
  return pilots.flatMap(x=>opponents.map(y=>[x,y]));
}
function play(G,pair,seed,first,row) {
  const rng=random(seed), rolls=[random(seed^0x3241657),random(seed^0x7316524)];
  const s=G.newGame(...pair.map(k=>pool[k]),first,rng);
  s.quiet=true;
  assert(G.open(s,G.redraw(s.players[0]),rng));
  let source,firstPot;
  for(let i=0;!s.over;i++) {
    if(i>=500) throw Error('Stall '+[pair,seed,first]);
    const w=s.turn, pl=s.players[w], a=G.cpu(s,rolls[w]), c=row.sides[w];
    const add=k=>c[k]=(c[k]||0)+1;
    if (a.t==='move'||a.t==='play') {
      const move=a.t==='move';
      const unit=move?s.pots[a.p].rows[w][a.i]:pl.hand[a.i];
      add(a.t);
      source={key:unit.key,move,repeat:!!unit.visited};
    }
    if (a.t==='fold') add('fold');
    if (a.t==='end') {
      add('end');
      if (!pl.hand.length) add('empty');
    }
    if (s.choice?.type==='discover') {
      const {items,p}=s.choice,k=items[a.i];
      assert(items.length===2||items.length===3);
      add('picks');
      if (source.repeat) add('repeat');
      if (source.move) add('crossing');
      if (items.length===2) add('short');
      for (const item of items) add('offer_'+item);
      add('pick_'+k);
      if (k==='barrier') {
        assert(G.act(s,a,rng));
        const unit=s.pots[p].rows[w].find(x=>x.key===source.key);
        if (unit?.shield&&!source.shield) add('self');
        continue;
      }
    }
    if (s.choice?.type==='scout') {
      add('filters');
      if (a.i===1) add('takeSecond');
    }
    if (!G.act(s,a,rng)) throw Error('Illegal action '+JSON.stringify({pair,seed,first,a}));
    if (s.choice?.type==='discover') {
      const unit=s.pots[s.choice.p].rows[w].find(x=>x.key===source.key);
      assert(unit);
      source.shield=unit.shield;
    }
    if (firstPot==null&&(a.t==='fold'||a.t==='hit')) firstPot=s.pots[a.p].owner;
  }
  const rounds=s.players[first].turn;
  row.rounds+=rounds;
  if (rounds<=6) row.early++;
  if (firstPot!=null) {row.captures++;if(s.winner===firstPot) row.converted++;}
  return s.winner??2;
}

const blank=pair=>({pair,scores:'',sides:[{},{}],rounds:0,early:0,captures:0,converted:0});
const variants=group=>group==='value'?['base','both',...Object.keys(values)]:rules;
function work({n,seed,workers,index,group}) {
  const pairs=schedule(group),names=variants(group);
  const games=names.map(k=>values[k]?makeGame('both',values[k]):makeGame(k));
  const rows=games.map(()=>pairs.map(blank));
  const stride=group==='rebuild'?opponents.length:pairs.length;
  for(let i=index;i<n*pairs.length;i+=workers) {
    const j=i%pairs.length;
    const deal=(seed+Math.imul(Math.floor(i/pairs.length)*stride+j%stride,0x9e3779b1))>>>0;
    for(let k=0;k<games.length;k++) {
      const row=rows[k][j];
      for (const first of [0,1]) row.scores+=play(games[k],pairs[j],deal,first,row);
    }
  }
  return rows;
}
async function run(n,seed,workers,group) {
  assert(Number.isSafeInteger(seed)&&Number.isSafeInteger(n)&&n>=2);
  assert(Number.isSafeInteger(workers)&&workers>=1&&workers<=24);
  const pairs=schedule(group);
  const parts=await Promise.all(Array.from({length:workers},(_,index)=>new Promise((ok,fail)=>{
    const w=new Worker(__filename,{workerData:{n,seed,workers,index,group}});
    w.once('message',ok);
    w.once('error',fail);
    w.once('exit',code=>{if(code) fail(Error('Worker exit '+code));});
  })));
  return variants(group).map((rule,k)=>{
    const rows=pairs.map((pair,j)=>{
      const row=blank(pair),at=parts.map(()=>0);
      for (const part of parts) {
        const chunk=part[k][j];
        for (const key of ['rounds','early','captures','converted']) row[key]+=chunk[key];
        for (const w of [0,1]) for(const [key,v] of Object.entries(chunk.sides[w]))
          row.sides[w][key]=(row.sides[w][key]||0)+v;
      }
      for(let i=0;i<n;i++) {
        const slot=(i*pairs.length+j)%workers;
        row.scores+=parts[slot][k][j].scores.slice(at[slot],at[slot]+2);
        at[slot]+=2;
      }
      assert.equal(row.scores.length,n*2);
      return row;
    });
    return {rule,n,seed,group,games:n*2*rows.length,rows};
  });
}
module.exports={schedule,pool,run,variants,values};
if(require.main===module) {
  if(!isMainThread) parentPort.postMessage(work(workerData));
  else {
    const [n='8',seed='193864',workers='5',group='league']=process.argv.slice(2);
    run(+n,+seed,+workers,group).then(batch=>{for(const b of batch)console.log(JSON.stringify(b));})
      .catch(e=>{console.error(e);process.exitCode=1;});
  }
}
