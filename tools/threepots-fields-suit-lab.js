'use strict';
// Node-only proposals for Three Fields. Never loaded by either table.
// node tools/threepots-fields-suit-lab.js 12 live,soft,focus,limit,wounds,support,price,contest 821971 6 main
const assert=require('node:assert/strict');
const {Worker,isMainThread,workerData,parentPort}=require('node:worker_threads');
const F=require('./threepots-fields');
const {lists,pairs,random}=require('./threepots-fields-audit');
const names=['live','soft','focus','limit','wounds','support','price','contest',
  'off','company','triage','veterans','lean','tariff','duel','rescue','priced','noCoin'];
// Printed-card price experiments affect only the freshly constructed test API.
const premium='xBarber xPainter bCold xBath xCook xBell xTamer xClimber'.split(' ');
const stacked='xPainter xBath xInk xCook xSignal'.split(' ');
const stress='xLodger xBarber xFigure cLamp xPost xAllIn xInk xCook xSignal xClimber bCold xBath xPainter xTamer xDealer xWeather xSkiff xDrake xGlass xTicket'.split(' ');
const archived=F.lab({archived:true});
const decks={...lists,...archived.rosters,...archived.featured,'Open Hand':stress};
assert(F.valid(stress));
const charge='Blade and Cup';
const wounded=x=>x.hp<x.max;
const lowest=row=>row.length?[row.reduce((a,b)=>a.hp<=b.hp?a:b)]:[];
// The official engine chooses the highest-HP eligible Blade target, resolves
// Shield and casualties and then runs printed text. Only change the suit payload.
// A preview runs before the new card is in the row. An actual entry runs after.
function targets(rule,cards,c,p,w,base) {
  if (!base) return null;
  const d=cards[c.id], other=p.rows[w].filter(x=>x!==c), foe=p.rows[1-w];
  const cup=d.suits.includes('cup'), blade=d.suits.includes('blade');
  let target=base.target, allies=cup?lowest(other):[], damage=1;
  switch (rule) {
    case 'focus': case 'lean': case 'tariff': break;
    case 'company':
      if (!other.some(x=>cards[x.id].suits.includes('blade'))) target=null;
      allies=cup?lowest(other.filter(x=>cards[x.id].suits.includes('cup'))):[];
      break;
    case 'veterans':
      if (d.cost<=2) {
        if (target&&!wounded(target)) target=null;
        allies=cup?lowest(other.filter(wounded)):[];
      } else damage=2;
      break;
    case 'duel':
      if (target&&target.hp<3) target=null;
      allies=cup?lowest(other.filter(x=>x.hp<=2)):[];
      break;
    case 'rescue':
      if (target&&target.hp<=1) target=null;
      if (!foe.length) allies=[];
      break;
    case 'limit':
      if (p.suitUsed&1) target=null;
      allies=cup && !(p.suitUsed&2)?other:[];
      break;
    case 'wounds':
      target=blade && foe.filter(x=>wounded(x)&&x.hp>0&&!cards[x.id].suits.includes('stone'))
        .reduce((a,b)=>!a||b.hp>a.hp?b:a,null);
      damage=2;
      allies=cup?lowest(other.filter(wounded)):[];
      break;
    case 'support':
      if (!other.length) target=null;
      allies=cup?lowest(other.filter(x=>!x.fresh)):[];
      break;
    case 'price':
      if (d.cost>=3) { damage=2; allies=cup?other:[]; }
      break;
    case 'contest':
      if (other.length>=foe.length) target=null;
      if (!foe.length) allies=[];
      break;
    default: throw Error('Unknown suit trial '+rule);
  }
  return {target,allies,damage};
}

// The published study named its pre-Option A control "live". Freeze that
// meaning, including the v20 threat estimate, when reproducing the study.
const oldTable=F.lab({previousSuits:true});
function makeGame(rule) {
  assert(names.includes(rule),'Unknown suit trial '+rule);
  if (rule==='live') return oldTable;
  if (rule==='soft') return F.lab({bladeDamage:1,cupSelf:false});
  if (rule==='off') return F.lab({suitEffects:false,previousForecast:true});
  // Follow-up sensitivity check, never part of the suit comparison itself.
  if (rule==='noCoin') {
    const game=makeGame('triage'), open=game.open;
    game.open=(s,...args)=>{
      if (!open(s,...args)) return false;
      s.players[1-s.first].coin=false;
      return true;
    };
    return game;
  }
  const trial={targets:targets.bind(null,rule)};
  if (rule==='limit') {
    trial.reset=p=>{p.suitUsed=0;};
    trial.applied=(p,suit)=>{p.suitUsed|=(suit.target?1:0)|(suit.allies.length?2:0);};
  }
  const game=rule==='triage'||rule==='priced' ? F.lab({previousForecast:true}) :
    F.lab({previousSuits:true,cupSelf:false,suitTrial:trial});
  if (rule==='tariff') for(const id of premium) game.cards[id].cost++;
  if (rule==='priced') for(const id of stacked) game.cards[id].cost++;
  if (rule==='lean') for(const d of Object.values(game.cards))
    if(d.cost<=2 && d.hp>1 && (d.suits.includes('blade')||d.suits.includes('cup'))) d.hp--;
  return game;
}
module.exports={makeGame,names,decks};

// Duels from the same match have the same shuffle and the same per-seat
// streams for all candidates. Cards are sampled and played by the real CPU.
function schedule(group) {
  if (group==='main') return [...pairs('live'),...pairs('mixed')];
  if (group==='stress') return Object.keys(lists).map(name=>['Open Hand',name]);
  if (group==='custom') return pairs('duels').filter(p=>!p.includes(charge))
    .concat(pairs('challenge').filter(p=>!p.includes(charge)));
  throw Error('Expected main, stress or custom');
}
function counters() {
  return {moves:0,arrivals:0,folds:0,blade:0,cuts:0,kills:0,blocked:0,cup:0,pours:0,buffs:0,
    moveProcs:0,mobileSuits:0,firstPot:0,firstWins:0,split:0,rounds:0,early:0};
}
function play(G,pair,seed,first,counts) {
  const rng=random(seed), rolls=[random(seed^0x3241657),random(seed^0x7316524)];
  const s=G.newGame(decks[pair[0]],decks[pair[1]],first,rng);
  s.quiet=true;
  assert(G.open(s,G.redraw(s.players[0]),rng));
  const captured=[];
  for (let i=0;!s.over;i++) {
    if (i>=500) throw Error('Stall '+[pair,seed,first]);
    const w=s.turn, a=G.cpu(s,rolls[w]), pl=s.players[w], dest=s.pots[a.to??a.p];
    if (a.t==='fold') counts.folds++;
    if (a.t==='move'||a.t==='play') {
      const move=a.t==='move', c=move?s.pots[a.p].rows[w][a.i]:pl.hand[a.i];
      if (move) counts.moves++;
      if (G.arrives(c,dest)) {
        const suits=G.cards[c.id].suits, b=suits.includes('blade'), u=suits.includes('cup');
        const effect=G.suitTargets(c,dest,w);
        const buffs=u&&effect?effect.allies.length+Number(G===oldTable):0;
        counts.blade+=+b;
        counts.cup+=+u;
        if (effect?.target) {
          counts.cuts++;
          if (effect.target.shield) counts.blocked++;
          else if (effect.target.hp<=effect.damage) counts.kills++;
        }
        if (buffs) {counts.pours++;counts.buffs+=buffs;}
        if (move) {
          counts.arrivals++;
          if (b||u) counts.mobileSuits++;
          if (effect?.target||buffs) counts.moveProcs++;
        }
      }
    }
    if (!G.act(s,a,rng)) throw Error('Illegal move '+JSON.stringify({seed,first,pair,a}));
    if ((a.t==='fold'||a.t==='hit')&&dest.owner!==null) captured.push(dest.owner);
  }
  const rounds=s.players[first].turn;
  counts.rounds+=rounds;
  if (rounds<=6) counts.early++;
  if (captured.length) {
    counts.firstPot++;
    if (captured[0]===s.winner) counts.firstWins++;
    if (captured.length>1&&captured[0]!==captured[1]) counts.split++;
  }
  return s.winner??2;
}
function work({rules,n,seed,group,index,workers}) {
  const table=schedule(group), games=rules.map(makeGame);
  const results=games.map(()=>table.map(()=>({counts:counters(),scores:''})));
  for(let t=index;t<n*table.length;t+=workers) {
    const p=t%table.length, deal=(seed+Math.imul(t,0x9e3779b1))>>>0;
    for(let j=0;j<games.length;j++) {
      const row=results[j][p];
      for(const first of [0,1]) row.scores+=play(games[j],table[p],deal,first,row.counts);
    }
  }
  return results;
}
async function batch(n,rules,seed,workers,group) {
  const table=schedule(group);
  assert(Number.isSafeInteger(seed)&&Number.isSafeInteger(n)&&n>0);
  assert(Number.isSafeInteger(workers)&&workers>0&&workers<=24);
  assert(rules.every(x=>names.includes(x))&&new Set(rules).size===rules.length);
  const parts=await Promise.all(Array.from({length:workers},(_,index)=>new Promise((ok,fail)=>{
    const w=new Worker(__filename,{workerData:{rules,n,seed,group,index,workers}});
    w.once('message',ok);
    w.once('error',fail);
    w.once('exit',code=>{if(code) fail(Error('Worker exit '+code));});
  })));
  return rules.map((rule,j)=>{
    const rows=table.map((pair,p)=>{
      const counts=counters(), at=parts.map(()=>0);
      for(const part of parts) for(const k of Object.keys(counts)) counts[k]+=part[j][p].counts[k];
      let scores='';
      for(let d=0;d<n;d++) {
        const i=(d*table.length+p)%workers;
        scores+=parts[i][j][p].scores.slice(at[i],at[i]+2);
        at[i]+=2;
      }
      assert.equal(scores.length,2*n);
      return {pair,counts,scores};
    });
    return {group,rule,n,seed,games:2*n*rows.length,rows};
  });
}
module.exports.batch=batch;
module.exports.schedule=schedule;
if (require.main===module) {
  if (!isMainThread) parentPort.postMessage(work(workerData));
  else {
    const [n='12',rules=names.join(','),seed='821971',workers='6',group='main']=process.argv.slice(2);
    batch(+n,rules.split(','),+seed,+workers,group)
      .then(data=>{for(const row of data)console.log(JSON.stringify(row));})
      .catch(e=>{console.error(e);process.exitCode=1;});
  }
}
