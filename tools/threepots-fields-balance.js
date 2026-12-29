'use strict';
// Matched, two-start tests. One output record per rule and deck pairing.
// node tools/threepots-fields-balance.js screen 8 761845 6
const assert=require('node:assert/strict');
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads');
const F=require('./threepots-fields');
const {random}=require('./threepots-fields-audit');
const {pool}=require('./threepots-fields-tactics-run');
const previous=()=>F.lab({archived:true,scoutDraw:false,rememberScout:true});
const focus=['Steel rush','Wounded prey','Refill'];
const starters=Object.keys({...F.rosters,...F.featured});
const challenge=[...starters,'Wounded prey','Refill','Open Hand','Blade and Cup','Stone and Cup'];
const league=[...Object.keys(pool).filter(k=>k!=='Travelers')];
const identities={'Crossroads':'dealer','Wild leaves':'spar','Steel rush':'smith','Stone circle':'gate',
  'Second wind':'scholar','Lucky draw':'charm','Last Call':'judge'};
const field=['Crossroads','Wild leaves','Stone circle','Lucky draw','Second wind','Last Call','Blade and Cup','Open Hand'];
const pairs=names=>names.flatMap((x,i)=>names.slice(i+1).map(y=>[x,y]));
const trials={scout:()=>previous(),settled:()=>F.lab({freshBlade:false}),live:()=>F};
// Use the suit lab's override hook with the live stat pool, Cup, opening
// curve and Dealer. The hook receives the old rules' highest living target,
// including 1-HP cards. All decisions go through the same game API.
function bladeTrial(rule) {
  const settled=trials.settled();
  return F.lab({previousSuits:true,previousForecast:false,archived:false,suitTrial:{
    targets(cards,c,p,w,base) {
      const plan=settled.suitTargets(c,p,w);
      if (!cards[c.id].suits.includes('blade')) return plan;
      let target=base.target,damage=1;
      if (rule==='wounded') {
        target=p.rows[1-w].filter(x=>x.hp>0&&x.hp<x.max&&!cards[x.id].suits.includes('stone'))
          .reduce((best,x)=>!best||x.hp>best.hp?x:best,null);
        damage=2;
      } else if (rule==='heavy') {
        if (target?.hp<3) target=null;
        damage=2;
      } else if (rule==='floor') {
        target=plan.target;
        damage=target?.hp>2?2:1;
      } else assert.equal(rule,'lethal');
      return {...plan,target,damage};
    }
  }});
}
for (const rule of ['wounded','heavy','floor','lethal']) trials[rule]=()=>bladeTrial(rule);
function tune({atk='',hp='',price='',attackUp='',healthUp='',discount='',config={}}={}) {
  const G=F.lab({archived:true,scoutDraw:false,rememberScout:true,...config});
  for(const [group,stat,delta] of [[atk,'attack',-1],[hp,'hp',-1],[price,'cost',1],
      [attackUp,'attack',1],[healthUp,'hp',1],[discount,'cost',-1]]) {
    for (const id of group.split(' ').filter(Boolean)) {
      G.cards[id][stat]+=delta;
      assert(G.cards[id][stat]>0&&G.cards[id].cost<=G.CAP,id);
    }
  }
  return G;
}
const trim={hp:'xBarber xPost xBath xGrinder xPainter bCold xSignal',atk:'xRing xSack xTamer'};
const tax={price:'xSack lSwarm xPost xRing xBarber xGrinder xBath xPainter xSignal bCold'};
const mix={price:'xSack lSwarm xPost xRing',hp:'xBarber xPainter xBath xGrinder bCold xSignal xSkiff',atk:'xTamer xClimber'};
const support={discount:'fCrab fFerry xKeeper xGull xMason',healthUp:'fKnife xOcto xHunter',attackUp:'sCairn lToad'};
const curve={...support,price:'xSack lSwarm xPost xSignal xPainter xBath xAllIn xNetter bCold',hp:'xRing xBarber',atk:'xGrinder xQuick xClimber'};
const bodies={...support,hp:'xRing xBarber bCold xPost xPainter xGrinder xBath xSignal xSkiff',atk:'xSack xQuick xClimber xAllIn xWeather xTamer xNetter xPainter'};
const shift={...support,price:'xSack lSwarm xSignal xPainter xBath xPost cLamp xClimber',hp:'xBarber xGrinder xRing',atk:'xNetter bCold xQuick'};
for(const [key,p] of Object.entries({trim,tax,mix,curve,bodies,shift}))trials[key]=()=>tune(p);
const guard={...bodies,atk:'xSack xQuick xClimber xAllIn xTamer xNetter xPainter',
  attackUp:'s3 lToad xShadow xPorter',healthUp:'fKnife xOcto xHunter xDrummer xKeeper'};
const steady={hp:'xRing xBarber bCold xPost xPainter xGrinder xBath xSignal xSkiff fScribe',
  atk:'xSack xQuick xClimber xAllIn xTamer xNetter xPainter',
  attackUp:'s3 lToad xShadow xKeeper xGull fCrab fFerry',healthUp:'fKnife xOcto xHunter xDrummer fFerry xHands xBell'};
for(const [key,p] of Object.entries({guard,steady,early:steady,level:steady}))trials[key]=()=>tune({...p,
  config:{bonusTurns:key==='level'?0:key==='early'?1:2}});
const reach={
  hp:'xRing xBarber bCold xPost xPainter xGrinder xBath xSignal fScribe cOwl',
  atk:'xSack xSack xQuick xClimber xAllIn xTamer xNetter xPainter cOwl xBath',
  attackUp:'s3 xShadow xKeeper xGull fFerry xHarbour xPilgrim xDrummer xCook xOx',
  healthUp:'fKnife xOcto fFerry xBand xSwim xHunter xPorter xDancer xSteve xBead xStilt',
  config:{bonusTurns:1}};
const value={...reach,price:'xSack lSwarm',atk:'xQuick xClimber xAllIn xTamer xNetter xPainter',
  hp:'xRing xBarber bCold xPost xPainter xGrinder xBath xSignal fScribe'};
const narrow={...reach,atk:'xSack xSack xQuick xClimber xAllIn xTamer xNetter xPainter cOwl xBath',
  attackUp:'xShadow xGull fFerry xHarbour xPilgrim xDrummer xCook xOx sMail xBand',
  healthUp:'fKnife xOcto xSwim xStilt xSteve xBead'};
for(const [key,p] of Object.entries({reach,value,narrow}))trials[key]=()=>tune(p);
const anchor={...reach,hp:reach.hp+' xSkiff cLamp xClimber xSignal',attackUp:reach.attackUp+' sMail xAshMother xRoped xSteve xStilt',healthUp:'fKnife xOcto fFerry xSwim xBead xDiver fCrab'};
const hold={...anchor,hp:reach.hp+' xSkiff cLamp xClimber',atk:reach.atk.replace('xSack xSack','xSack'),
  healthUp:'fKnife xOcto fFerry xSwim xBead xDiver fCrab xPorter',config:{bonusTurns:1,stakes:2}};
const trade={...anchor,atk:reach.atk.replace('xSack xSack','xSack'),hp:reach.hp+' xSkiff cLamp xClimber',attackUp:reach.attackUp+' sMail xAshMother xSteve xStilt xDiver'};
for(const [key,p] of Object.entries({anchor,hold,trade}))trials[key]=()=>tune(p);
const rally={...anchor,atk:anchor.atk+' xSable',attackUp:anchor.attackUp+' xSurveyor xPorter xBand xMagistrate',
  healthUp:anchor.healthUp+' xDancer xInk xBell xSaint'};
const shelter={...trade,atk:trade.atk+' xSable',attackUp:trade.attackUp+' xSurveyor xBand xMagistrate cFire',
  healthUp:trade.healthUp+' xDancer xInk xBell xSaint',hp:trade.hp+' xWhaler'};
for(const [key,p] of Object.entries({rally,shelter}))trials[key]=()=>tune(p);
const bench={...trade,atk:shelter.atk,attackUp:rally.attackUp+' cFire xTwo',healthUp:rally.healthUp};
const mend={...bench,atk:rally.atk,hp:rally.hp,attackUp:bench.attackUp+' c1 xWash xHost',healthUp:bench.healthUp+' xPilot c2'};
const rest={...bench,hp:rally.hp+' xTicket',attackUp:bench.attackUp+' c2 xWash xHost',healthUp:bench.healthUp+' xStilt c1'};
const guardrail={...bench,hp:rally.hp+' xDrake',attackUp:bench.attackUp+' c1 xRod xHost',healthUp:bench.healthUp+' xStilt xPilot c2'};
for(const [key,p] of Object.entries({bench,mend,rest,guardrail}))trials[key]=()=>tune(p);
function screen(pilot) {
  // Change one card's cost in the pilot's deck only. Keep opponent copies
  // intact. No change is made to any printed card in the real game.
  const G=previous(),list=pool[pilot];
  return ['control',...list.filter(k=>G.cards[k].cost<=2)].map(key=>{
    const ids=list.map(id=>{
      if (key!==id) return id;
      const alt='test_'+id;
      G.cards[alt]={...G.cards[id],id:alt,cost:G.cards[id].cost+1};
      return alt;
    });
    assert(G.valid(ids));
    return {key,G,ids};
  });
}
// Attribute the effect to the changed bodies at unchanged prices. Give just
// the pilot the selected current cards, holding the opponent at Scout-only.
const groups={
  'Steel rush':{rush:'xRing xGrinder bCold',fuel:'xTamer xSack',barber:'xBarber'},
  'Wounded prey':{rush:'xRing xGrinder bCold',finish:'xBarber xPainter xBath',leaves:'xPost xQuick xNetter'},
  Refill:{fuel:'xSack xSignal cOwl fScribe',finish:'xBarber xPainter xBath',support:'xPost xAllIn cLamp xClimber xTamer bCold'}
};
function packages(pilot) {
  const G=previous(),list=pool[pilot];
  return Object.entries({control:'',...groups[pilot],all:list.join(' ')}).map(([key,s])=>{
    const slots=s.split(' ').filter(Boolean);
    assert(slots.every(k=>list.includes(k)));
    const ids=list.map(id=>{
      if(!slots.includes(id))return id;
      const alt='test_'+id;
      assert.equal(F.cards[id].cost,G.cards[id].cost);
      assert.deepEqual(F.cards[id].traits,G.cards[id].traits);
      G.cards[alt]={...F.cards[id],id:alt};
      return alt;
    });
    assert(G.valid(ids));
    return {key,G,ids};
  });
}
function play(G,ids,first,deal,counts,actors) {
  const rng=random(deal),rolls=[random(deal^0x3241657),random(deal^0x7316524)];
  const s=G.newGame(ids[0],ids[1],first,rng);
  s.quiet=true;
  assert(G.open(s,G.redraw(s.players[0]),rng));
  for(let i=0;!s.over;i++) {
    if(i>=500) throw Error('Stall '+[first,deal]);
    const w=s.turn,a=(actors?actors[w]:G.cpu)(s,rolls[w]);
    if(a.t==='move') counts.moves++;
    if (counts.blades!=null && (a.t==='play'||a.t==='move')) {
      const moved=a.t==='move',p=s.pots[moved?a.to:a.p];
      const c=moved?s.pots[a.p].rows[w][a.i]:s.players[w].hand[a.i];
      if (G.cards[c.id].suits.includes('blade')&&G.arrives(c,p)) {
        counts.blades++;
        if (p.rows[1-w].length) counts.contested++;
        const {target,damage}=G.suitTargets(c,p,w);
        if (target) {
          counts.cuts++;
          if (target.shield) counts.blocked++;
          else {
            counts.hpLost+=Math.min(target.hp,damage);
            if (target.hp<=damage) counts.kills++;
          }
        }
      }
    }
    if(a.t==='fold') counts.folds++;
    if (!G.act(s,a,rng)) throw Error('Illegal action '+JSON.stringify({first,deal,a}));
  }
  counts.rounds+=s.players[first].turn;
  return s.winner??2;
}
function games(mode,keys) {
  // Stress the two largest healing-deck losses. Try building in two
  // ordinary Stone guards, or changing only the opposing player's policy.
  if(mode==='counters') {
    const old=require('./threepots-fields-dealer-old')(F);
    return ['Second wind','Full cups'].flatMap(name=>['Wounded prey','Steel rush','Stone circle'].map(foe=>{
      const ids=[pool[name],pool[foe]];
      const protectedDeck=ids[0].map(k=>k==='xClimber'?'s3':k==='xSkiff'?'sCairn':k);
      assert(F.valid(protectedDeck)&&protectedDeck.filter(k=>!ids[0].includes(k)).length===2);
      return {pair:[name,foe],runs:[
        {key:'equal',ids,G:F},{key:'guards',ids:[protectedDeck,ids[1]],G:F},
        {key:'skill',ids,G:F,actors:[F.cpu,old]}
      ]};
    }));
  }
  if(mode==='screen'||mode==='packages')return focus.flatMap(pilot=>{
    const probes=mode==='screen'?screen(pilot):packages(pilot);
    return field.map(other=>({pair:[pilot,other],runs:probes.map(t=>({...t,ids:[t.ids,pool[other]]}))}));
  });
  if(mode==='areas'||mode==='campaign') {
    const X=require('./threepots-fields-unlocks');
    const {AREA}=require('./threepots-lab-core').TP.parts;
    const contexts=mode==='areas'?{start:{host:{area:1}},middle:{host:{area:3}},complete:{host:null,wins:Object.values(identities)}}:
      Object.fromEntries([1,2,3,4,5].map(area=>['area'+area,{host:{area}}]).concat(
        [2,3,4,5].map(area=>['after'+(area-1),{host:{area,met:Object.keys(AREA).filter(id=>AREA[id]<area)}}]),
        [['complete',{host:null,wins:Object.values(identities)}]]));
    return pairs(starters).map(pair=>({pair,runs:Object.entries(contexts).map(([key,context])=>({
      key,G:F,ids:pair.map(k=>X.deck(F.rosters[k]||F.featured[k],identities[k],context))
    }))}));
  }
  const variants=keys.map(key=>({key,G:trials[key]()}));
  return pairs(mode==='starters'?starters:mode==='all'?league:challenge).map(pair=>({pair,runs:variants.map(t=>({
    ...t,ids:pair.map(k=>t.G.rosters[k]||t.G.featured[k]||pool[k])
  }))}));
}
function work({n,seed,index,workers,mode,keys}) {
  const schedule=games(mode,keys),result=[];
  for(let i=index;i<n*schedule.length;i+=workers) {
    const j=i%schedule.length,{pair,runs}=schedule[j],deal=(seed+Math.imul(i,0x9e3779b1))>>>0;
    const rows=runs.map(({key,G,ids,actors})=>{
      const counts={rounds:0,moves:0,folds:0};
      if (mode==='all') Object.assign(counts,{blades:0,contested:0,cuts:0,blocked:0,hpLost:0,kills:0});
      const scores=[0,1].map(first=>play(G,ids,first,deal,counts,actors)).join('');
      return {key,scores,...counts};
    });
    result.push({i,j,pair,rows});
  }
  return result;
}
async function run(mode,n,seed,workers,keys) {
  assert(['screen','packages','starters','league','all','areas','campaign','counters'].includes(mode));
  assert(Number.isInteger(n)&&n>=2&&Number.isInteger(seed)&&Number.isInteger(workers)&&workers>0&&workers<=24);
  const parts=await Promise.all(Array.from({length:workers},(_,index)=>new Promise((ok,fail)=>{
    const w=new Worker(__filename,{workerData:{mode,n,seed,workers,index,keys}});
    w.once('message',ok);w.once('error',fail);w.once('exit',code=>{if(code)fail(Error('Worker exit '+code));});
  })));
  const output=new Map();
  parts.flat().sort((a,b)=>a.i-b.i).forEach(({i,j,pair,rows},k)=>{
    assert.equal(i,k);
    for(const {key,scores,...counts} of rows) {
      const label=key+'_'+j;
      if(!output.has(label))output.set(label,{mode,n,seed,pair,key,scores:'',moves:0,folds:0,rounds:0});
      const t=output.get(label);
      t.scores+=scores;
      for (const [k,v] of Object.entries(counts)) t[k]=(t[k]||0)+v;
    }
  });
  for(const row of output.values())assert.equal(row.scores.length,n*2);
  return [...output.values()];
}
module.exports={run,focus,starters,challenge,trials,previous,play};
if(require.main===module) {
  if(!isMainThread)parentPort.postMessage(work(workerData));
  else {
    const [mode='screen',n='8',seed='761845',workers='6',keys='scout,live']=process.argv.slice(2);
    run(mode,+n,+seed,+workers,keys.split(',')).then(v=>{for(const row of v)console.log(JSON.stringify(row));})
      .catch(e=>{console.error(e);process.exitCode=1;});
  }
}
