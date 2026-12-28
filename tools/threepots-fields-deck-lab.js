'use strict';
// node tools/threepots-fields-deck-lab.js [deals per matchup] [comma-separated variants] [seed]
// Example: node tools/threepots-fields-deck-lab.js 70 current,control,discover,cove 612768
// Named packages test the whole table. Individual variants and table* keys reproduce
// earlier card lists, now with isolated Discover choices. Swap seats on identical deals.
const {Worker,isMainThread,workerData,parentPort}=require('node:worker_threads');
const fields=require('./threepots-fields');
function random(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t=Math.imul(seed ^ seed>>>15, 1|seed);
    t=t+Math.imul(t^t>>>7,61|t)^t;
    return ((t^t>>>14)>>>0)/4294967296;
  };
}

const variants={
  noScout:{omit:['scout']}, noBarrier:{omit:['barrier']}, noBoth:{omit:['scout','barrier']},
  tax:{tax:2}, taxAll:{tax:7}, cheapLuck:{convert:2}, midLuck:{convert:3},
  swapThree:{swap:{xAllIn:'xQuick',xCook:'xBell',xInk:'xPainter'}},
  swapFive:{swap:{xAllIn:'xQuick',xCook:'xBell',xInk:'xPainter',xDealer:'xPorter',xWeather:'xFell'}},
  firstFree:{leaf:true,freeFirstMove:true}, firstFreeHP:{leaf:true,freeFirstMove:true,sturdy:true},
  firstFreeSmall:{leaf:true,freeFirstMove:true,small:true}, fragileShield:{leaf:true,add:'veil',fragile:true},
  firstFreeRefill:{leaf:true,freeFirstMove:true,swap:{xNetter:'xSurveyor',l3:'xAllIn',lToad:'xGull',xQuick:'xFell'}},
  lucky:{}, noDiscover:{remove:'discover'}, noSelection:{remove:'deal'}, noLuck:{remove:'lucky'},
  randomBuff:{remove:'discover',add:'lucky'}, noDrawTools:{remove:'deal draw discover'},
  leaves:{leaf:true}, rooted:{leaf:true,rooted:true}, free:{leaf:true,add:'breeze'},
  sturdy:{leaf:true,sturdy:true}, strike:{leaf:true,add:'strike'}, veil:{leaf:true,add:'veil'},
  routes:{leaf:true,add:'route'}, reinforce:{leaf:true,swap:{xNetter:'xSwim',l3:'xFell',lToad:'xStilt',xQuick:'xGull'}},
  refill:{leaf:true,swap:{xNetter:'xSurveyor',l3:'xAllIn',lToad:'xGull',xQuick:'xFell'}},
  scouts:{leaf:true,swap:{xNetter:'xSurveyor',l3:'xAllIn',lToad:'xGull',xQuick:'xFell',xDrummer:'xDealer',xPilot:'xCook'}}
};
// Only the simulator changes costs and base stats. Each package builds on the
// 20-card, free-first-move rules. The control omits the 24 conditional text changes.
const packages={
  rescue:{interactions:[2,2,'rescue','active']},
  plainDraft:{interactions:[0,0,false,'active'],special:true},
  biteDraft:{interactions:[2,0,false,'active'],special:true},
  guardDraft:{interactions:[0,2,false,'active'],special:true},
  runDraft:{interactions:[0,0,'relay','active'],special:true},
  duoDraft:{interactions:[2,2,false,'active'],special:true},
  callA:{interactions:[2,2,'relay','active'],special:true,swap:{xLodger:'xNetter',xKeg:'xHunter',xStilt:'xSwim',xModel:'xQuiet',xOx:'c2'}},
  callB:{interactions:[2,2,'relay','active'],special:true,swap:{xLodger:'xNetter',xKeg:'l4',xStilt:'xSwim',xModel:'xQuiet',bCold:'xBell',xOcto:'xClimber',xSack:'xRoped'}},
  callC:{interactions:[2,2,'relay','active'],special:true,swap:{xLodger:'xNetter',xKeg:'l4',xStilt:'xSwim',xOx:'c2',bCold:'xBell',xOcto:'xClimber',xSack:'xRoped',xRocket:'l3',xDiver:'xPorter'}},
  relay:{interactions:[2,2,'relay','active']}, draft:{interactions:[2,2,'relay','active'],special:true},
  timid:{interactions:[1,2,'relay','active'],special:true}, seven:{live:true,special:true},
  soft:{interactions:[2,1,'relay','active'],special:true}, wide:{interactions:[2,2,'limited','active'],special:true},
  active:{interactions:[2,0,false,'active']}, one:{interactions:[1,2,'wounded','active']},
  two:{interactions:[2,2,'wounded','active']}, three:{interactions:[3,2,'wounded','active']},
  split:{interactions:[2,1,'wounded','active']}, limited:{interactions:[2,2,'limited','active']},
  light:{interactions:[1,2,'limited','active']}, held:{interactions:[2,2,false,'active']},
  stats:{interactions:[0,0,false]}, offers:{interactions:[2,0,false]},
  shields:{interactions:[0,2,false]}, leaving:{interactions:[0,0,true]},
  combined:{interactions:[2,2,true]}, small:{interactions:[1,1,true]},
  sharp:{interactions:[1,2,true]}, gentle:{interactions:[2,1,true]},
  release:{live:true},
  reserve:{steel:16,stone:3,wind:1,light:7,pilot:true,unlock:2},
  stash:{steel:16,stone:3,wind:1,light:7,pilot:true,unlock:3},
  save:{steel:16,stone:3,wind:1,light:7,pilot:true,unlock:4},
  third:{steel:16,stone:3,wind:1,light:7,pilot:true,payout:3},
  fourth:{steel:16,stone:3,wind:1,light:7,pilot:true,payout:4},
  cove:{steel:16,stone:3,wind:1,light:7,pilot:true},
  bay:{steel:16,stone:3,wind:1,light:7,pilot:true,draw:true},
  jetty:{steel:16,stone:3,wind:1,light:7,pilot:true,late:true},
  dock:{steel:16,stone:3,wind:1,light:7,pilot:true,opening:true},
  sand:{steel:16,stone:3,wind:1,light:7,pilot:true,slow:true},
  isle:{steel:16,stone:3,wind:1,light:7,pilot:true,delay:true},
  river:{steel:5,stone:3,wind:1,light:2,pilot:true},
  harbor:{steel:14,stone:3,wind:1,light:2,pilot:true},
  hearth:{steel:15,stone:3,wind:1,light:2,pilot:true},
  ridge:{steel:14,stone:4,wind:1,light:2,pilot:true},
  quay:{steel:14,stone:3,wind:1,light:2,pilot:true,opening:true},
  bank:{steel:5,stone:3,wind:1,light:2,pilot:true,opening:true},
  S:{steel:9,stone:1,wind:1,light:2}, T:{steel:9,stone:1,wind:1,light:6},
  U:{steel:10,stone:1,wind:1,light:2}, V:{steel:10,stone:1,wind:1,light:2,pilot:true},
  W:{steel:5,stone:1,wind:1,light:2,pilot:true}, X:{steel:10,stone:1,wind:1,light:7,pilot:true},
  Y:{steel:10,stone:1,wind:1,light:7}, Z:{steel:11,stone:1,wind:1,light:7,pilot:true},
  ward:{steel:9,stone:1,wind:1,light:7,pilot:true}, dash:{steel:9,stone:1,wind:1,light:2,pilot:true},
  kiln:{steel:12,stone:1,wind:1,light:2,pilot:true}, forge:{steel:13,stone:1,wind:1,light:2,pilot:true},
  rush4:{steel:4}, rush5:{steel:5}, rush6:{steel:6}, rush7:{steel:7}, rush8:{steel:8}, rush9:{steel:9},
  G:{steel:4,stone:1,wind:1}, H:{steel:5,stone:1,wind:1}, I:{steel:6,stone:1,wind:1},
  J:{steel:7,stone:1,wind:1}, K:{steel:8,stone:1,wind:1}, L:{steel:9,stone:1,wind:1},
  M:{steel:5,stone:1,wind:1,light:1}, N:{steel:5,stone:1,wind:1,light:2}, O:{steel:5,stone:1,wind:1,light:3},
  P:{steel:5,stone:1,wind:1,light:4}, Q:{steel:5,stone:1,wind:1,light:5}, R:{steel:5,stone:1,wind:1,light:6},
  control:{before:true}, current:{}, discover:{d:true},
  edge:{d:true,steel:1}, pressure:{d:true,steel:2}, tempo:{d:true,steel:3},
  bastion:{d:true,stone:1,wind:1},
  A:{d:true,steel:1,stone:1,wind:1}, B:{d:true,steel:2,stone:1,wind:1},
  C:{d:true,steel:3,stone:1,wind:1}, D:{d:true,steel:1,stone:2,wind:2},
  E:{d:true,steel:2,stone:2,wind:2}, F:{d:true,steel:3,stone:2,wind:2}
};
function tune(game,v) {
  if (v.d) for (const c of Object.values(game.cards)) if(c.traits.includes('discover')) {
    if (c.cost<=3) c.hp=Math.max(1,c.hp-1);
    c.cost=Math.min(7,c.cost+1);
  }
  const change=(ids,stat,amount)=>{for(const id of ids.split(' '))game.cards[id][stat]+=amount;};
  if(v.steel===10) {change('b1 xRing xSweeper xSable xLancer','attack',-1); change('xGrinder xSun xRival','hp',-1);}
  if(v.steel===11) {change('b1 xRing xSweeper xSable xLancer','cost',1); change('xGrinder xSun xRival','hp',-1);}
  if(v.steel===12) {change('xGrinder xWhaler xCaptain xSun xRival','cost',1); change('xSweeper xLancer xSable','attack',-1);}
  if(v.steel===13) {change('b1 xSweeper xLancer xSable','attack',-1); change('xRival xSun xGrinder xCaptain','hp',-1);}
  if(v.steel===14) {change('b1 xSweeper xLancer xSable','attack',-1); change('xRival xSun xWhaler','hp',-1);}
  if(v.steel===15) {change('xRing xSweeper xLancer xSable','attack',-1); change('xSun xWhaler xCaptain','hp',-1);}
  if(v.steel===16) {change('b1 xSweeper xLancer xSable','attack',-1); change('xRival xSun','hp',-1);}
  if(v.stone===3) change('sShell','hp',1);
  if(v.stone===4) change('xRoped','hp',1);
  if(v.pilot) change('xPilot','hp',1);
  if(v.light===7) change('xInk xCook xDealer xLamp','hp',-1);
  if(v.steel===4) change('b1 xRing xSweeper xLancer xSable','attack',-1);
  if(v.steel===5) {change('xRing xSweeper xLancer xSable','attack',-1); change('xRival xSun xGrinder','hp',-1);}
  if(v.steel===6) change('b1 xRing xSweeper xSable xLancer','cost',1);
  if(v.steel===7) {change('xSweeper xSable','attack',-1); change('xBarber xRing xGrinder xSun','hp',-1);}
  if(v.steel===8) {change('xWhaler xRival xSun xCaptain','attack',-1); change('xRing xGrinder','hp',-1);}
  if(v.steel===9) {change('b1 xRing xSweeper xSable xLancer','attack',-1); change('xGrinder xSun xCaptain xRival xWhaler','hp',-1);}
  if(v.light===1) change('xCook xDealer','cost',1);
  if(v.light===2) change('xCook xDealer xInk','hp',-1);
  if(v.light===3) change('xCook','hp',-1);
  if(v.light===4) change('xTicket xInk','attack',-1);
  if(v.light===5) change('xCook xInk xDealer xLamp','cost',1);
  if(v.light===6) change('xInk xCook xDealer xWeather xLamp','hp',-1);
  if(v.steel===1) change('xRing xSweeper xLancer','attack',-1);
  if(v.steel===2) change('xGrinder xSun xRival','cost',1);
  if(v.steel===3) {change('xSweeper xSable','attack',-1); change('xGrinder xSun','hp',-1);}
  if(v.stone===1) change('xRoped sShell','hp',1);
  if(v.stone===2) change('xRoped xHands','attack',1);
  if(v.wind===1) change('xBell xKeeper xPorter','hp',1);
  if(v.wind===2) change('xKeeper xBand','cost',-1);
}

const draftList='l2 xRocket lSwarm sCairn xLodger bCold xKeg xModel xOcto xSack xOx xGull sShell b3 xStilt xDiver xAshMother xGlass xReaper xGlutton'.split(' ');
const finalList=fields.featured['Last Call'];
// Stack the cheapest Shield and movement cards, then replay identical deals before and after tuning.
const blitz='xGull xLodger xKeg xStilt l2 bCold sShell xModel xTamer xOx xGlass xRod fCrab xPilot xHunter xDrake xCaptain xRival xRocket b3'.split(' ');
for (const [key,trial] of Object.entries({stress:draftList,blitz})) {
  packages[key]={live:true,trial,target:true};
  packages[key+'Before']={interactions:[2,2,'rescue','active'],trial,target:true};
  packages[key+'Base']={interactions:[0,0,false],trial,target:true};
}
packages.noAbilities={interactions:[0,0,false],tuned:true,trial:finalList};
packages.beforeSeven={interactions:[2,2,'rescue','active'],trial:finalList};
packages.topHeavy={live:true,target:true,trial:finalList.map(id=>id==='xSack'?'xRod':id)};
// Whole table comparison. Distinct deck matchups only, with sides reversed.
function table(key,cycles,seed) {
  const pack=packages[key];
  if (!pack && !['tableLive','tableMoves','tableHP','tableCheap','tableAtk','tableBoth','tableCost','tableCostHP','tableCostSmall'].includes(key)) throw Error(key);
  const args=pack?.interactions;
  const game=pack?.live ? fields : args ? fields.lab({tuned:!!pack.tuned,offering:args[0],shatter:args[1],cover:args[2],offerTiming:args[3]||'entry'})
    : pack ? fields.lab({redesign:!pack.before,balanced:false}) : fields.lab({original:true,freeFirstMove:key!=='tableLive'});
  if (pack) tune(game,pack);
  const decks=Object.values(game.rosters).map(a=>a.slice());
  if(pack?.trial) decks.push(pack.trial);
  if(pack?.special) decks.push((pack.live?finalList:draftList).map(id=>pack.swap?.[id]||id));
  if(!pack && key!=='tableLive') decks[1]=decks[1].map(id=>variants.refill.swap[id]||id);
  if(!decks.every(game.valid))throw Error('Invalid deck');
  for (const c of Object.values(game.cards)) {
    if (!c.traits.includes('discover')) continue;
    if (['tableHP','tableCheap','tableBoth','tableCostHP'].includes(key) && (key!=='tableCheap'||c.cost<=3))
      c.hp=Math.max(1,c.hp-1);
    if (key==='tableBoth' || key==='tableAtk') c.attack=Math.max(1,c.attack-1);
    if (key==='tableCostSmall' && c.cost<=3) c.hp=Math.max(1,c.hp-1);
    if (key.startsWith('tableCost')) c.cost=Math.min(7,c.cost+1);
  }
  const rows=decks.map(()=>({wins:0,draws:0,n:0,moves:0,vs:Array(decks.length).fill(0)}));
  const events={offered:0,sacrificed:0,breaths:0,shattered:0,covered:0};
  const seen=new Set();
  let n=0,rounds=0,long=0,firstWins=0,settled=0;
  for(let k=0;k<cycles;k++)for(let a=0;a<decks.length;a++)for(let b=a+1;b<decks.length;b++) for(const first of [0,1]){
    if(pack?.target && b!==6) continue;
    const deal=seed+k*827+a*43+b*7, rng=random(deal), roll=[random(deal^375),random(deal^791)];
    const s=game.newGame(decks[a],decks[b],first,rng);
    seen.clear();
    game.open(s,game.redraw(s.players[0]),rng);
    if (pack?.draw) s.players[first].hand.push(s.players[first].deck.pop());
    if (pack?.unlock) s.players[1-first].coin=false;
    for(let steps=0;!s.over;steps++){
      if(steps>=500)throw Error('Stall '+deal);
      const act=game.cpu(s,roll[s.turn]);
      if(act.t==='move') {
        rows[s.turn?b:a].moves++;
        const p=s.pots[act.p];
        if(game.leftBehind(p,s.turn,p.rows[s.turn][act.i])) events.covered++;
      }
      if(act.t==='shatter') events.shattered++;
      // A Blade hit and the resulting Farewells can change the set of legal sacrifices.
      const row=s.pots[act.p ?? s.choice?.p]?.rows[s.turn];
      if(act.t==='choose' && s.choice.type==='offer') events.offered++;
      if(!game.act(s,act,rng))throw Error('Illegal action');
      if(s.sacrificed!=null) {
        if(act.t==='play') events.offered++;
        const ally=row.find(x=>x.key===s.sacrificed);
        events.sacrificed++;
        if(game.cards[ally.id].traits.some(t=>game.farewells.has(t))) events.breaths++;
      }
      if(decks.length>6 && b===6) for(const pot of s.pots) for(const c of pot.rows[1]) {
        if(!c.id.startsWith('f')) continue;
        for(const k of [c.id,...(c.chasing||c.drew||c.ferried||c.fired?[c.id+'Bonus']:[])]) {
          if(!seen.has(k)) {seen.add(k);events[k]=(events[k]||0)+1;}
        }
      }
      if (pack && act.t==='end' && s.turn!==first) {
        const pl=s.players[s.turn];
        if (pack.unlock===pl.turn) pl.coin=true;
        if (pack.payout && pl.turn===2) pl.mana--;
        if (pack.payout===pl.turn) pl.mana++;
        if (pack.opening && pl.turn===2 || pack.slow && pl.turn===1) pl.mana--;
        if (pack.late && pl.turn===1) pl.deck.push(pl.hand.pop());
        if (pack.delay && pl.turn===2) pl.deck.push(pl.hand.pop());
      }
    }
    n++; rounds+=s.players[first].turn;
    if(s.players[first].turn>15)long++;
    if(s.log[0].includes('passed'))settled++;
    if(s.winner===first)firstWins++;
    rows[a].n++;rows[b].n++;
    if(s.winner===null){rows[a].draws++;rows[b].draws++;}
    else {
      const row=rows[s.winner?b:a];
      row.wins++;row.vs[s.winner?a:b]++;
    }
  }
  return {key,n,firstWins,long,avg:+(rounds/n).toFixed(2),settled,rows,events};
}
function run(key,cycles,seed) {
  if (key.startsWith('table') || Object.hasOwn(packages,key)) return table(key,cycles,seed);
  const v=variants[key];
  if (!v) throw Error(key);
  const game=fields.lab({original:true,freeFirstMove:v.freeFirstMove});
  // Movement pricing and the pool of Discover offers are table rules for both sides.
  for (const tactic of v.omit||[]) delete game.tactics[tactic];
  const decks=Object.values(game.rosters), target=v.leaf?1:5;
  const list=decks[target].map(id=>v.swap?.[id]||id);
  if (!game.valid(list)) throw Error('Invalid '+key);
  // Alias only the test player's cards after shuffling. Opponents retain unchanged
  // stats and card text, including on cards shared by the two decks.
  for (const id of list) {
    const d=game.cards[id], traits=d.traits.slice(), remove=v.remove?.split(' ')||[];
    if (v.add && (!v.fragile || d.hp<=2) && (!v.remove || traits.some(t=>remove.includes(t))) && !traits.includes(v.add)) traits.push(v.add);
    const tax=traits.includes('discover') && d.cost<=v.tax ? 1 : 0;
    if (d.cost<=v.convert && traits.includes('discover')) traits[traits.indexOf('discover')]='lucky';
    game.cards['test_'+id]={...d,id:'test_'+id,cost:Math.min(7,d.cost+tax),leaf:d.leaf&&!v.rooted,traits:traits.filter(t=>!remove.includes(t))};
  }
  let n=0,wins=0,draws=0,rounds=0,long=0,settled=0,firstWins=0;
  const vs=[], choices={}, measure=()=>({plays:0,moves:0,paidMoves:0,discover:0,deal:0,hits:0,attacks:0,extraCards:0});
  const stats=[measure(),measure()], dawn=[{board:0,hand:0,hp:0},{board:0,hand:0,hp:0}];
  let seventh=0;
  for (let b=0;b<6;b++) {
    if (b===target) {vs.push(null);continue;}
    let won=0;
    for (let i=0;i<cycles;i++) for (const first of [0,1]) {
      const deal=seed+i*827+b*53;
      const rng=random(deal), roll=[random(deal^375),random(deal^791)];
      const s=game.newGame(list,decks[b],first,rng);
      for (const c of [...s.players[0].hand,...s.players[0].deck]) {
        c.id='test_'+c.id;
        if ((v.sturdy && c.hp<=2) || (v.small && c.hp===1)) {c.hp++; c.max++;}
      }
      game.open(s,game.redraw(s.players[0]),rng);
      let seen=false;
      for(let steps=0;!s.over;steps++) {
        if (steps>=500) throw Error('Stall '+key+' '+deal);
        if (!seen && s.players[first].turn===7) {
          seventh++; seen=true;
          for(const w of [0,1]) {
            const line=s.pots.filter(p=>p.owner===null).flatMap(p=>p.rows[w]);
            dawn[w].board+=line.length;
            dawn[w].hp+=line.reduce((z,c)=>z+c.hp,0);
            dawn[w].hand+=s.players[w].hand.length;
          }
        }
        const w=s.turn,a=game.cpu(s,roll[w]), m=stats[w];
        if (a.t==='play') m.plays++;
        if (a.t==='attack') m.attacks++;
        if (a.t==='hit') m.hits++;
        if (a.t==='move') {
          m.moves++;
          if (!s.players[w].freeMove && !game.has(s.pots[a.p].rows[w][a.i],'breeze')) m.paidMoves++;
        }
        if (a.t==='choose' && s.choice.type==='deal') m.deal++;
        if (a.t==='choose' && s.choice.type==='discover') {
          m.discover++;
          const item=s.choice.items[a.i];
          if (!w) choices[item]=(choices[item]||0)+1;
        }
        const before=s.players.map(p=>p.deck.length);
        if (!game.act(s,a,rng)) throw Error('Illegal action');
        if (a.t!=='end') for(const j of [0,1]) stats[j].extraCards+=before[j]-s.players[j].deck.length;
      }
      n++; rounds+=s.players[first].turn;
      if (s.players[first].turn>15) long++;
      if (s.log[0].includes('passed')) settled++;
      if (s.winner===0) {wins++; won++; if (!first) firstWins++;}
      if (s.winner===null) draws++;
    }
    vs.push(won);
  }
  const mean=(obj,count)=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,+(v/count).toFixed(2)]));
  return {key,n,wins,draws,firstWins,winPct:+(100*wins/n).toFixed(1),vs,avg:+(rounds/n).toFixed(2),long,settled,
    stats:stats.map(x=>mean(x,n)),seventh,dawn:dawn.map(x=>mean(x,seventh)),choices};
}
if (isMainThread) {
  const cycles=Number(process.argv[2]||30), keys=process.argv[3]?.split(',')||Object.keys(variants);
  const seed=Number(process.argv[4]||820271);
  function next() {
    const key=keys.shift();
    if(!key)return;
    const w=new Worker(__filename,{workerData:[key,cycles,seed]});
    w.once('message',x=>console.log(JSON.stringify(x)));
    w.once('exit',code=>{if(code)process.exitCode=1;else next();});
  }
  for(let i=0;i<Math.min(6,require('os').availableParallelism());i++)next();
} else parentPort.postMessage(run(...workerData));
