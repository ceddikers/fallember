'use strict';
// node tools/threepots-fields-open-hand.js [deals per opponent] [seed] [workers] [comma-separated groups]
// Compare legal replacements by default. Pass comma-separated keys from
// isolate or probes below to test just those plus the control. JSON on stdout.
const assert=require('node:assert/strict');
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads');
// Freeze the original v21 study, including Scout's immediate draw.
const {lab}=require('./threepots-fields');
const F=lab({archived:true});
const {random}=require('./threepots-fields-audit');
const {decks}=require('./threepots-fields-suit-lab');
const {rate,margin}=require('./threepots-fields-suit-report');
const home='Open Hand', base=decks[home], opponents=Object.keys(decks).filter(k=>k!==home);

// Replacements stay in the same slot for shuffling and redraws. Each package
// preserves the mana and suit of every card, including the two mobile Discover
// slots. The new bodies and printed abilities are real deckbuilding tradeoffs.
const mobile={xAllIn:'xDancer',xWeather:'xStilt'};
const stationary={xInk:'xPlanter',xCook:'fScribe',xDealer:'c3',xTicket:'xLancer'};
const discover={...mobile,...stationary}, signal={xSignal:'c2'};
const swaps={
  base:{}, mobile, stationary, discover, signal, choices:{...discover,...signal},
  removal:{xBarber:'b1',xBath:'xPlanter',xPainter:'b2'},
  shields:{bCold:'xRing',xTamer:'fScribe',xGlass:'c4'}
};
const card=id=>{
  const {name,cost,suits,attack,hp,traits}=F.cards[id];
  return {id,name,cost,suits,attack,hp,traits};
};
const versions={};
for(const [name,replace] of Object.entries(swaps)) {
  for (const [old,id] of Object.entries(replace)) {
    assert(base.includes(old)&&!base.includes(id));
    assert.equal(F.cards[id].cost,F.cards[old].cost);
    assert.deepEqual(F.cards[id].suits,F.cards[old].suits);
  }
  const deck=base.map(id=>replace[id]??id);
  assert(F.valid(deck),name);
  versions[name]=deck;
}
// Diagnostic copies exist only in a private engine. Give them distinct IDs so
// an opponent using the very same collectible still has every ability.
const isolate={
  textDiscover:['discover'],textMobile:['discover'],textStationary:['discover'],
  textSignal:['deal'],textChoices:['discover','deal'],textShield:['shield','fortify','breakShield'],
  textDamage:['volley','hunt','chase'],textStrikes:['strike'],textMovement:[],textSuits:[],
  textAll:['discover','deal','shield','fortify','breakShield','volley','hunt','chase','strike'],
  textAllIn:['discover'],textFair:['discover'],textMobileLeaf:[]
};
const probes=['once','onceAllIn','onceFair','skipBarrier','skipScout','skipBoth',
  'moveSkipBarrier','moveSkipScout','moveSkipBoth','playSkipBoth'];
const single={textAllIn:'xAllIn',textFair:'xWeather',onceAllIn:'xAllIn',onceFair:'xWeather'};
function isolated(name) {
  const G=lab({archived:true}), muted=isolate[name];
  const ids=base.map(id=>{
    const d=G.cards[id];
    if (single[name] && single[name]!==id) return id;
    if ((name==='textMobile'&&!d.leaf)||(name==='textStationary'&&d.leaf)) return id;
    const traits=d.traits.filter(t=>!muted.includes(t));
    const suits=name==='textSuits'?d.suits.filter(k=>k!=='cup'&&k!=='blade'):d.suits;
    const leaf=name==='textMovement'||(name==='textMobileLeaf'&&d.traits.includes('discover'))?false:d.leaf;
    if (traits.length===d.traits.length && suits.length===d.suits.length && leaf===d.leaf) return id;
    const key='test_'+id;
    const arrival=traits.some(k=>G.arrivalTraits.has(k))||suits.includes('blade')||suits.includes('cup');
    G.cards[key]={...d,id:key,traits,suits,leaf,arrival};
    return key;
  });
  assert(G.valid(ids));
  assert.deepEqual(base.map(id=>G.cards[id]),base.map(id=>F.cards[id]));
  for(let i=0;i<ids.length;i++) for(const k of ['cost','hp','attack'])
    assert.equal(G.cards[ids[i]][k],F.cards[base[i]][k]);
  return {G,ids};
}
for(const [name,traits] of Object.entries({
  discover:['discover'],choices:['discover','deal'],removal:['hunt','volley'],shields:['shield','fortify']
})) {
  assert(!versions[name].some(id=>F.cards[id].traits.some(t=>traits.includes(t))),name);
}

function play(name,opponent,seed,first,experiment,counts) {
  const {G,ids}=experiment;
  const rng=random(seed), rolls=[random(seed^0x3241657),random(seed^0x7316524)];
  const s=G.newGame(ids,decks[opponent],first,rng);
  s.quiet=true;
  assert(G.open(s,G.redraw(s.players[0]),rng));
  const add=k=>counts[k]=(counts[k]||0)+1;
  let fromMove=false;
  for(let steps=0;!s.over;steps++) {
    if (steps>=500) throw Error('Stall '+[name,opponent,seed,first]);
    // Keep the actual offer, random stream and opponent's choices intact.
    // Never reroll a declined tactic. Only the pilot's available picks change.
    let view=s,indices;
    if (!s.turn&&s.choice?.type==='discover'&&(name.startsWith('skip')||
        name.startsWith(fromMove?'moveSkip':'playSkip'))) {
      const items=s.choice.items;
      indices=items.map((_,i)=>i).filter(i=>
        (items[i]!=='barrier'||name.endsWith('Scout'))&&(items[i]!=='scout'||name.endsWith('Barrier')));
      assert(indices.length);
      view={...s,choice:{...s.choice,items:indices.map(i=>items[i])}};
    }
    let move=G.cpu(view,rolls[s.turn]);
    if (indices) move={...move,i:indices[move.i]};
    let spent;
    if (!s.turn) {
      if (s.choice?.type==='discover') {
        const which=s.choice.items[move.i];
        add('discover');add('pick_'+which);
        add((fromMove?'crossing_':'played_')+which);
        for (const k of s.choice.items) add('offer_'+k);
      }
      if (move.t==='move'||move.t==='play') {
        const c=move.t==='move'?s.pots[move.p].rows[0][move.i]:s.players[0].hand[move.i];
        const p=s.pots[move.to??move.p];
        add(move.t);
        if(G.has(c,'discover')&&G.arrives(c,p)) {
          add('source_'+c.id);
          if(c.visited) add('repeat');
          if(move.t==='move') add('moveDiscover');
          // These two Leaves have no other Arrival or Blade/Cup effect.
          // Mark the remaining pots spent after their first real Discover.
          if(name.startsWith('once')&&G.cards[c.id].leaf&&(!single[name]||single[name]===c.id)) spent=c;
        }
      }
    }
    if (!G.act(s,move,rng)) throw Error('Illegal move '+JSON.stringify({name,opponent,seed,first,move}));
    fromMove=move.t==='move'&&s.choice?.type==='discover';
    if (spent) spent.visited=(1<<s.pots.length)-1;
  }
  return s.winner??2;
}
function work({n,seed,workers,index,groups}) {
  const deals=[],counts=groups.map(()=>({}));
  const games=groups.map(k=>Object.hasOwn(isolate,k)?isolated(k):{G:F,ids:probes.includes(k)?base:versions[k]});
  for(let i=index;i<n*opponents.length;i+=workers) {
    const opponent=opponents[i%opponents.length];
    const deal=(seed+Math.imul(i,0x9e3779b1))>>>0;
    const outcomes=groups.map((k,j)=>[0,1].map(first=>play(k,opponent,deal,first,games[j],counts[j])).join(''));
    deals.push({i,outcomes});
  }
  return {deals,counts};
}

async function run(n=12,seed=729183,workers=4,groups=Object.keys(swaps)) {
  assert(Number.isSafeInteger(n)&&n>=2,'Use at least two deals per opponent');
  assert(Number.isSafeInteger(seed)&&Number.isSafeInteger(workers)&&workers>0&&workers<=32);
  groups=[...new Set(['base',...groups])];
  assert(groups.every(k=>Object.hasOwn(swaps,k)||Object.hasOwn(isolate,k)||probes.includes(k)),'Unknown treatment');
  const parts=await Promise.all(Array.from({length:workers},(_,index)=>new Promise((resolve,reject)=>{
    const w=new Worker(__filename,{workerData:{n,seed,workers,index,groups}});
    w.once('message',resolve);
    w.once('error',reject);
    w.once('exit',code=>{if(code)reject(Error('Worker exit '+code));});
  })));
  const results=parts.flatMap(p=>p.deals).sort((a,b)=>a.i-b.i);
  assert.equal(results.length,n*opponents.length);
  const rows=groups.map(()=>opponents.map(key=>({pair:[home,key],scores:''})));
  results.forEach(({i,outcomes},j)=>{
    assert.equal(i,j);
    outcomes.forEach((value,k)=>{rows[k][i%opponents.length].scores+=value;});
  });
  const control=rate(rows[0],home);
  const treatments=groups.map((name,k)=>{
    const records=rows[k], data=rate(records,home);
    const delta=margin(data,control);
    assert.equal(data.n,2*n*opponents.length);
    const replacements=Object.entries(swaps[name]||{}).map(([old,id])=>({out:card(old),in:card(id)}));
    const counts={};
    for(const p of parts) for(const [key,v] of Object.entries(p.counts[k]))counts[key]=(counts[key]||0)+v;
    const matchups=records.map(row=>{
      assert.equal(row.scores.length,2*n);
      const {n:games,wins,draws,starts,reply}=rate([row],home);
      return {opponent:row.pair[1],games,wins,draws,starts,reply,scores:row.scores};
    });
    return {name,counts,games:data.n,wins:data.wins,draws:data.draws,starts:data.starts,reply:data.reply,
      winPct:100*data.wr,deltaPP:delta.value,margin95PP:delta.half,replacements,matchups};
  });
  return {seed,dealsPerOpponent:n,games:control.n*groups.length,base,
    notes:[
      'Scores are 0 for Open Hand, 1 for opponent, 2 for draw. Open Hand starts each first game and replies in the second.',
      'Outright win changes versus base. Approximate 95% margins pair both starts per deal and average opponents equally.',
      'Deck swaps preserve costs and suits but change stats and keywords. Wake Scribe can still draw after an ally dies.',
      'The legal removal swaps leave the two Crossing strikers in place.',
      'text* treatments are private rule probes on Open Hand only. Bodies, mana, opposing lists and starting shuffles stay intact.',
      'once* marks the remaining visits spent after a real mobile Discover. skip* forbids specified picks without replacing them.',
      'moveSkip* limits only choices from movement. playSkip* limits only choices from playing a card, including replays.',
      'Shield swaps remove printed Shield and Fortify. Barrier remains available through Discover.'
    ],treatments};
}
module.exports={swaps,isolate,isolated,run};
if (require.main===module) {
  if (!isMainThread) parentPort.postMessage(work(workerData));
  else {
    const [n='12',seed='729183',workers='4',groups]=process.argv.slice(2);
    run(+n,+seed,+workers,groups?.split(','))
      .then(data=>console.log(JSON.stringify(data)))
      .catch(e=>{console.error(e);process.exitCode=1;});
  }
}
