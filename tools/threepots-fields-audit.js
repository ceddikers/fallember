'use strict';
// node tools/threepots-fields-audit.js [deals] [comma-separated modes] [seed] [workers]
// JSON on stdout. Each deal runs twice, changing only initiative. See threepots-fields-audit.md.
// Set FIELDS_RULES=v20 to replay the pre-Option A studies with either Dealer.
const {Worker, isMainThread, parentPort, workerData} = require('node:worker_threads');
const F = require('./threepots-fields');
const {TP} = require('./threepots-lab-core');
const policy=process.env.FIELDS_DEALER||'live';
if (!['live','v19'].includes(policy)) throw Error('Expected FIELDS_DEALER=live or v19');
const rules=process.env.FIELDS_RULES||(policy==='v19'?'v20':'current');
if (!['v20','current'].includes(rules)) throw Error('Expected FIELDS_RULES=current or v20');
const tableGame=rules==='v20'?F.lab({previousSuits:true}):F;
const previous=new WeakMap();
function dealer(game) {
  if (policy==='live') return game.cpu;
  if (!previous.has(game)) previous.set(game,require('./threepots-fields-dealer-old')(game));
  return previous.get(game);
}
const starters = {...tableGame.rosters,...tableGame.featured};
const pool = Object.keys(F.cards).filter(id=>!TP.DEFS[id]?.from);
const tests = {
  'Wake Guard':'xRocket lSwarm xPilot xFigure xQuiet xSack xOcto xBell fScribe xKeg bCrawl xCollector b3 xShroud xRoof xAshMother xDiver c4 xSix xAnchor',
  'Harbour Watch':'sCairn xFigure xBarber c1 xRoped xModel xTamer xCook c2 xHands xSteve xKeeper xMagistrate xSleeper xChain xMason xClerk xHoard xAdmirals xKnight',
  'Lantern Fleet':'c1 xFigure xPilot xPost xTamer xDrummer xShadow xSignal xAllIn cFire xSwim xStilt xSkiff xGull xDrake xRod xHaru xWash xEight xAsOne',
  'Full cups':'c1 cLamp xCook xBell xSignal xTamer c2 fScribe xSkiff xClimber cOwl xDealer cFire xKeeper xPorter xBand xGlass xPilgrim xSaint xTwo',
  'Wounded prey':'xBarber b1 xRocket xPost xSawyers xNetter xBath xPainter xPlanter xQuick bCold xRing xGrinder xHeron l4 xDrake xChief bPick xTailor xSable',
  'Blade and Cup':'c1 cLamp xBarber xRocket xFigure xCook xBell xSignal xTamer c2 fScribe xClimber xSkiff xDrake xRing bCold xPainter xShroud xGlass xTwo',
  'Stone and Cup':'c1 cLamp sCairn xModel xBell xTamer c2 xClimber fScribe xRoped xSkiff cFire xKeeper xPorter sShell fCrab xGlass xTwo xBand xHands'
};
const lists = {...starters,...Object.fromEntries(Object.entries(tests).map(([k,v])=>[k,v.split(' ')]))};
for (const [name,ids] of Object.entries(lists)) if (!F.valid(ids)) throw Error('Invalid list '+name);

function random(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed>>>15, 1|seed);
    t = t+Math.imul(t^t>>>7,61|t)^t;
    return ((t^t>>>14)>>>0)/4294967296;
  };
}
function sample(rng) {
  const ids=pool.slice();
  for (let i=0;i<F.SIZE;i++) {
    const j=i+Math.floor(rng()*(ids.length-i));
    [ids[i],ids[j]]=[ids[j],ids[i]];
  }
  return ids.slice(0,F.SIZE);
}
const experiments = {
  plain:{suitEffects:false}, cut:{bladeDamage:1}, support:{cupSelf:false},
  soft:{bladeDamage:1,cupSelf:false}, calm:{stakes:1},
  mixedSoft:{bladeDamage:1,cupSelf:false}, mixedPlain:{suitEffects:false},
  softDelay:{bladeDamage:1,cupSelf:false}
};
function pairs(mode) {
  const names=Object.keys(starters);
  if (['mixed','mixedSoft','mixedPlain'].includes(mode))
    return names.concat(Object.keys(tests).filter(k=>k!=='Blade and Cup')).map(b=>['Blade and Cup',b]);
  if (mode==='pool') return [['Pool','Pool']];
  if (mode==='challenge') return Object.keys(tests).flatMap(a=>names.map(b=>[a,b]));
  if (mode==='duels') return Object.keys(tests).flatMap((a,i,t)=>t.slice(i+1).map(b=>[a,b]));
  if (['mirror','fish','keep'].includes(mode)) return names.map(a=>[a,a]);
  if (!['live','delay','coin2','coin3','late','noCoin'].includes(mode) && !Object.hasOwn(experiments,mode))
    throw Error('Unknown mode '+mode);
  return names.flatMap((a,i)=>names.slice(i+1).map(b=>[a,b]));
}
const row=(table,key)=>table[key]??={};
function add(o,k,n=1) { o[k]=(o[k]||0)+n; }
function result(o,win) {
  add(o,'n');
  add(o,'wins',+(win===1));
  add(o,'draws',+(win===.5));
}
function measure(G,mode,names,decks,first,seed,out,trace) {
  const cpu=dealer(G);
  const rng=random(seed), ai=[random(seed^0x3241657),random(seed^0x7316524)];
  const s=G.newGame(...decks,first,rng);
  const game=row(out,'game'), D=row(out,'deck'), C=row(out,'card');
  const stats=names.map(name=>row(D,name));
  const start=s.players.map(pl=>pl.hand.map(c=>c.id));
  // Keep and fish are one-sided interventions. Seat 1 always runs the live algorithm.
  let toss=G.redraw(s.players[0]);
  if (mode==='keep') toss=[];
  if (mode==='fish' && first===0 && !start[0].some(id=>G.cards[id].cost===1)) {
    toss=[0,1,2,3,4].sort((i,j)=>G.cards[start[0][j]].cost-G.cards[start[0][i]].cost).slice(0,2);
  }
  if (!G.open(s,toss,rng)) throw Error('Invalid redraw');
  if (['coin2','coin3','noCoin'].includes(mode)) s.players[1-first].coin=false;
  const final=s.players.map(pl=>pl.hand.slice(0,5).map(c=>c.id));
  if (trace) trace.push({names,first,seed,start,final});
  const seen=[new Set(),new Set()], legal=[new Set(),new Set()], played=[new Set(),new Set()];
  const origin=s.players.flatMap(pl=>[...pl.hand,...pl.deck]).reduce((a,c)=>(a[c.key]=c.id,a),[]);
  const pressure=[], pots=new Set(), disputed=new Set(), capture=[];
  let turns=0, steps=0, firstMiss=false, firstSkip=false, folds=0;
  const mark=(id,what)=>add(row(C,id),what);
  while (!s.over) {
    const w=s.turn, pl=s.players[w], other=1-w, t=pl.turn, d=stats[w];
    const phase=row(row(out,'turn'),(w===first?'first':'second')+Math.min(t,8));
    if (['delay','softDelay'].includes(mode) && w!==first) pl.mana+=t===2?-1:t===4?1:0;
    if (mode==='late' && w!==first) pl.mana+=t===1?-1:t===3?1:0;
    if (w!==first && ((mode==='coin2' && t===2) || (mode==='coin3' && t===3))) pl.coin=true;
    const mana=pl.mana;
    const opts=G.options(s), choices=new Set(opts.filter(a=>a.t==='play').map(a=>a.i));
    turns++;
    add(phase,'n'); add(phase,'hand',pl.hand.length); add(phase,'choices',choices.size);
    add(phase,'multi',+(choices.size>=2)); add(phase,'noPlay',+!choices.size);
    add(phase,'empty',+!pl.hand.length);
    add(phase,'forced',+!opts.some(a=>!['fold','end','coin'].includes(a.t)));
    if (w===first && t===1) firstMiss=!choices.size;
    if (w===first && (t===4 || t===7)) {
      const lanes=s.pots.filter(p=>p.owner===null);
      const diff=lanes.reduce((z,p)=>z+p.rows[0].length-p.rows[1].length,0);
      pressure.push({t,diff,contested:lanes.filter(p=>p.rows.every(r=>r.length)).length});
    }
    let actions=0, plays=0, coin=0;
    while (!s.over && s.turn===w) {
      if (++steps>500) throw Error('Stall '+[mode,names,seed,first]);
      const before=G.options(s);
      for (const a of before) if (a.t==='play') legal[w].add(origin[pl.hand[a.i].key]);
      const a=cpu(s,ai[w]), p=s.pots[a.p??s.choice?.p], q=s.pots[a.to]||p;
      const c=a.t==='play'?pl.hand[a.i]:a.t==='choose'?undefined:p?.rows[w][a.i], id=c && origin[c.key];
      const target=a.t==='attack'||a.t==='shatter'?p.rows[other][a.j]:null;
      const v=s.choice?.items[a.i], choice=s.choice?.type;
      const entry=(a.t==='play'||a.t==='move') && G.arrives(c,q);
      const ferried=c?.ferried, bonus=c?.chasing||c?.drew;
      const state=trace && {t,w,a,id:c?.id,target:target?.id,choice,v,mana:pl.mana,hand:pl.hand.map(x=>x.id)};
      if (a.t!=='end') {
        actions++; add(d,a.t); add(game,a.t);
      }
      if (a.t==='play') {
        plays++; pots.add(p.i);
        if (!played[w].has(id)) add(row(C,id),'firstTurn',t);
        played[w].add(id);
        if (c.played) add(d,'replays');
      }
      if (a.t==='coin') { coin++;add(d,'coin'+t); }
      if (a.t==='fold') { folds++;add(d,'returned',p.rows[w].length); }
      if (a.t==='move') {
        pots.add(q.i); mark(id,'moves');
        if (G.moveCost(pl,c)) add(d,'paid');
        if (p.owner!==null) add(d,'escape');
        if (entry) add(d,'newArrival');
        if (G.leftBehind(p,w,c)) add(d,'cover');
      }
      if (entry) {
        const suit=G.suitTargets(c,q,w);
        if (G.cards[c.id].suits.includes('cup')) {
          add(d,'cups'); add(d,'otherBuffs',suit?.allies.length||0);
        }
        if (G.cards[c.id].suits.includes('blade')) {
          add(d,'blades');
          if (suit?.target) {
            add(d,'cuts');
            if (suit.target.shield) add(d,'blocked');
            else if (suit.target.hp<=suit.damage) add(d,'cutKills');
          }
        }
      }
      if (a.t==='hit') add(row(C,id),'potDamage',Math.min(p.hp[other],G.power(c)));
      if (a.t==='attack') {
        mark(id,'attacks');
        if (c.fresh) add(d,'rushAttacks');
      }
      if (choice==='discover') add(row(out,'tactics'),v);
      if (choice==='bridge') add(d,v?'sent':'declined');
      if (choice) add(d,'choice_'+choice);
      const allies=p?.rows[w];
      if (!G.act(s,a,rng)) throw Error('Illegal '+JSON.stringify({names,seed,first,a}));
      if (s.sacrificed!=null) {
        add(d,'sacrifices');
        const victim=allies.find(x=>x.key===s.sacrificed);
        if (G.cards[victim.id].traits.some(k=>G.farewells.has(k))) add(d,'farewell');
      }
      if (a.t==='play'||a.t==='move') {
        if (q.rows.every(r=>r.length)) disputed.add(q.i);
        if (a.t==='play' && !bonus && (c.chasing||c.drew)) mark(id,'bonus');
        if (a.t==='move' && c.ferried && !ferried) mark(id,'ferryMoves');
      }
      if ((a.t==='hit'||a.t==='fold') && p.owner!==null) capture.push({t,w:p.owner,turns,fold:a.t==='fold'});
      if (trace) trace.push({...state,owner:s.pots.map(p=>p.owner),hp:s.pots.map(p=>p.hp.slice()),
        rows:s.pots.map(p=>p.rows.map(r=>r.map(x=>x.id+' '+G.power(x)+'/'+x.hp+(x.shield?'*':''))))});
    }
    for (const obj of [phase,d]) {
      add(obj,'mana',mana+coin); add(obj,'spent',mana+coin-pl.mana);
      add(obj,'idle',+!actions); add(obj,'noDeploy',+!plays); add(obj,'actions',actions);
    }
    if (w===first && t===1) firstSkip=!plays;
  }
  const rounds=s.players[first].turn, win=w=>s.winner===null?.5:+(s.winner===w);
  result(game,win(first));
  result(row(out,'side0'),win(0));
  result(row(out,'side0'+(first?'Reply':'Lead')),win(0));
  add(game,'rounds',rounds); add(game,'turns',turns); add(game,'settled',+s.log[0].includes('passed'));
  add(game,'foldGames',+(folds>0)); add(game,'allThree',+(pots.size===3)); add(game,'foughtThree',+(disputed.size===3));
  add(row(out,'length'),rounds);
  if (capture.length) {
    const lead=capture[0];
    result(row(out,'firstPot'),win(lead.w));
    if (lead.fold) result(row(out,'firstFold'),win(1-lead.w));
    add(row(out,'capture'),lead.t);
    if (capture[1]?.w===lead.w && capture[1].turns===lead.turns) add(game,'double');
    if (capture[1] && capture[1].w!==lead.w) add(game,'split');
  }
  for (const {t,diff,contested} of pressure) {
    add(row(out,'contested'+t),contested);
    if (diff) result(row(out,'board'+t+'by'+Math.min(2,Math.abs(diff))),win(+(diff<0)));
  }
  result(row(out,firstMiss?'miss':'canPlay'),win(first));
  result(row(out,firstSkip?'skip':'deployed'),win(first));
  for (const w of [0,1]) {
    const d=stats[w], name=names[w], points=win(w), pl=s.players[w];
    const redraws=start[w].filter(id=>!final[w].includes(id)).length;
    result(d,points); result(row(d,w===first?'first':'second'),points);
    result(row(row(d,'vs'),names[1-w]),points);
    result(row(out,(w===first?'lead':'reply')+redraws),points);
    add(d,'rounds',rounds); add(d,'turns',pl.turn);
    if (w===first && firstMiss) add(d,'miss');
    for (const id of decks[w]) if (!pl.deck.some(x=>x.id===id)) seen[w].add(id);
    for (const id of decks[w]) {
      const info=row(C,id);
      for (const [key,yes] of [['included',true],['initial',start[w].includes(id)],['opening',final[w].includes(id)],
          ['seen',seen[w].has(id)],['legal',legal[w].has(id)],['played',played[w].has(id)]]) {
        if (yes) { add(info,key); add(info,key+'Score',points); }
      }
      if (start[w].includes(id) && !final[w].includes(id)) add(info,'mull');
    }
  }
  if (trace) trace.push({winner:s.winner,rounds});
  return {first:win(first),a:win(0)};
}

function merge(target,src) {
  for (const [key,value] of Object.entries(src)) {
    if (typeof value==='number') add(target,key,value);
    else merge(row(target,key),value);
  }
}
function run({mode,seed,deals,index,workers},trace) {
  const G=experiments[mode]?F.lab({...(rules==='v20'?{previousSuits:true}:{}),...experiments[mode]}):tableGame;
  const table=pairs(mode), out={};
  for (let i=index;i<deals*table.length;i+=workers) {
    const names=table[i%table.length], deal=(seed+Math.imul(i,0x9e3779b1))>>>0;
    const rng=random(deal^0x1342534);
    const decks=names.map(name=>mode==='pool'?sample(rng):lists[name]);
    const scores=[0,1].map(first=>measure(G,mode,names,decks,first,deal,out,trace));
    const first=(scores[0].first+scores[1].first)/2;
    add(out.game,'pairSquares',first*first);
    add(out.game,'sweep',+(scores[0].a===scores[1].a && scores[0].a!==.5));
    for (const [w,name] of names.entries()) {
      const avg=(scores[0].a+scores[1].a)/2;
      add(out.deck[name],'pairSquares',(w?1-avg:avg)**2);
    }
  }
  return out;
}
function replay(index,first,seed=611277) {
  if (!Number.isSafeInteger(index)||index<0||![0,1].includes(first)||!Number.isSafeInteger(seed))
    throw Error('Expected a nonnegative deal index, starter 0 or 1 and an optional seed');
  const trace=[], names=pairs('live')[index%pairs('live').length];
  const deal=(seed+Math.imul(index,0x9e3779b1))>>>0;
  measure(tableGame,'live',names,names.map(n=>lists[n]),first,deal,{},trace);
  return trace;
}
if (require.main===module && !isMainThread) parentPort.postMessage(run(workerData));
else if (require.main===module && process.argv[2]==='trace') {
  for (const state of replay(...process.argv.slice(3).map(Number))) console.log(JSON.stringify(state));
}
else if (require.main===module) {
  const deals=Number(process.argv[2]||10), modes=(process.argv[3]||'live').split(',');
  const seed=Number(process.argv[4]||207761);
  const workers=Number(process.argv[5]||Math.min(6,require('node:os').availableParallelism()));
  if (![deals,workers,seed].every(Number.isSafeInteger) || deals<1 || workers<1 || workers>32) throw Error('Invalid batch parameters');
  async function batch(mode) {
    const out={};
    const results=await Promise.all(Array.from({length:workers},(_,index)=>new Promise((resolve,reject)=>{
      const worker=new Worker(__filename,{workerData:{mode,deals,seed,index,workers}});
      worker.once('message',resolve);
      worker.once('error',reject);
      worker.once('exit',code=>{if (code) reject(Error('Worker exit '+code));});
    })));
    for (const data of results) merge(out,data);
    if (out.game.n!==2*deals*pairs(mode).length) throw Error('Incomplete batch');
    console.log(JSON.stringify({mode,deals,seed,policy,rules,...out}));
  }
  (async()=>{for (const mode of modes) await batch(mode);})().catch(e=>{console.error(e);process.exitCode=1;});
}
module.exports={lists,pairs,run,measure,pool,sample,random,replay,tableGame};
