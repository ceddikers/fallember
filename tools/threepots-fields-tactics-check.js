'use strict';
// node tools/threepots-fields-tactics-check.js
// Identity shuffles keep the hands and first offer deterministic in either seat.
const assert=require('node:assert/strict');
const F=require('./threepots-fields');
const originals=structuredClone([F.cards,F.tactics,F.rosters,F.featured]);
const archived=F.lab({archived:true});
const {makeGame}=require('./threepots-fields-tactics');
const fixed=()=>.99999;
const choose=i=>({t:'choose',i});
const ids=cards=>cards.map(c=>c.id);
function setup(G,w,left='xFigure') {
  const deck=[...new Set(['xAllIn','xWeather',left,'c1','bCold',...G.rosters.Crossroads])].slice(0,G.SIZE);
  const s=G.newGame(deck,deck,w,fixed);
  assert(G.open(s,[],fixed));
  const pl=s.players[w];
  const act=a=>assert(G.act(s,a,fixed),'Illegal action '+JSON.stringify(a));
  const pass=()=>{act({t:'end'});act({t:'end'});};
  const play=(id,p=0)=>act({t:'play',p,i:pl.hand.findIndex(c=>c.id===id)});
  const pick=t=>{
    assert.equal(s.choice?.type,'discover');
    assert(s.choice.items.includes(t),'Missing '+t+' in '+s.choice.items);
    act(choose(s.choice.items.indexOf(t)));
  };
  return {s,pl,act,pass,play,pick};
}

// A Discover offer cannot reveal future draws. After committing to Scout,
// the picker may know the top two IDs, never the rest of the deck.
function privateChoice(G,s) {
  const before=structuredClone(s), view=G.search.visible(s), w=s.turn;
  const visible=s.choice.type==='scout'?2:0;
  assert(view.players[w].deck.slice(0,s.players[w].deck.length-visible).every(c=>!c.id));
  if(visible) assert.deepEqual(ids(view.players[w].deck.slice(-visible)).reverse(),s.choice.items);
  assert(view.players[1-w].deck.every(c=>!c.id));
  assert(view.players[1-w].hand.every(c=>!c.id));
  const hidden=structuredClone(s);
  for(const [i,pl] of hidden.players.entries()) {
    const n=pl.deck.length-(i===w?visible:0);
    pl.deck.splice(0,n,...pl.deck.slice(0,n).reverse());
    if(i!==w) [pl.deck[0],pl.hand[0]]=[pl.hand[0],pl.deck[0]];
  }
  const a=G.cpu(s,fixed);
  assert(G.options(s).some(x=>x.t===a.t&&x.i===a.i));
  assert.deepEqual(G.cpu(hidden,fixed),a);
  const forbid={get(){throw Error('Read a hidden card while picking a tactic');}};
  for(const [i,pl] of hidden.players.entries()) {
    for(let j=0;j<pl.deck.length-(i===w?visible:0);j++) Object.defineProperty(pl.deck,j,forbid);
    if(i!==w) for(let j=0;j<pl.hand.length;j++) Object.defineProperty(pl.hand,j,forbid);
  }
  assert.deepEqual(G.cpu(hidden,fixed),a);
  const snapshot=structuredClone(view);
  for(const option of G.options(s)) G.search.branch(view,option);
  assert.deepEqual(view,snapshot);
  assert.deepEqual(s,before);
}

function scoutTest(G,w,changed,i) {
  const {s,pl,pass,play,pick,act}=setup(G,w);
  while(pl.mana<G.cards.xAllIn.cost) pass();
  play('xAllIn');
  privateChoice(G,s);
  const deck=pl.deck.slice(), hand=pl.hand.slice(), top=deck.at(-1), second=deck.at(-2);
  pick('scout');
  if(!changed) {
    assert.equal(s.choice,null);
    assert.deepEqual(pl.deck,deck.slice(0,-1));
    assert.deepEqual(pl.hand,[...hand,top]);
    return;
  }
  assert.equal(s.choice.type,'scout');
  assert.deepEqual(s.choice.items,[top.id,second.id]);
  assert.deepEqual(pl.deck,deck);
  assert.deepEqual(pl.hand,hand);
  assert.deepEqual(G.options(s),[choose(0),choose(1)]);
  const pending=structuredClone(s);
  for(const invalid of [choose(2),choose(-1),{t:'end'},{t:'choose'}]) {
    assert(!G.act(s,invalid,fixed));
    assert.deepEqual(s,pending);
  }
  privateChoice(G,s);
  act(choose(i));
  assert.equal(s.choice,null);
  const kept=i?second:top, bottom=i?top:second;
  assert.deepEqual(pl.deck,[bottom,...deck.slice(0,-2),kept]);
  assert.deepEqual(pl.hand,hand);
  const personal=G.search.visible(s).players[w];
  if(G===F) {
    assert.equal(pl.scouted,kept.id);
    assert.equal(personal.deck.at(-1).id,kept.id);
    assert(personal.deck.slice(0,-1).every(c=>!c.id));
  } else {
    assert(!pl.scouted);
    assert(personal.deck.every(c=>!c.id));
  }
  act({t:'end'});
  const other=G.search.visible(s).players[w];
  assert(!('scouted' in other));
  assert(other.deck.every(c=>!c.id));
  act({t:'end'});
  assert.equal(pl.hand.at(-1),kept);
  assert.equal(pl.deck[0],bottom);
  assert(!pl.scouted);
  assert(G.search.visible(s).players[w].deck.every(c=>!c.id));
}
function barrierTest(G,w,changed,left,second,target) {
  const {s,pass,play,pick,act}=setup(G,w,left);
  play(left,1);
  pass();
  play(second,1);
  pass();
  play('xAllIn');
  assert.equal(s.choice.items.includes('barrier'),!changed);
  pick('training');
  act({t:'move',p:0,i:0,to:1});
  const row=s.pots[1].rows[w];
  assert.deepEqual(ids(row),[left,second,'xAllIn']);
  assert.equal(s.choice.p,1);
  const option=choose(s.choice.items.indexOf('barrier'));
  const simulated=G.search.branch(G.search.visible(s),option);
  const shields=q=>q.pots[1].rows[w].map(c=>c.shield);
  const expected=[changed&&target===0,second==='bCold'||(changed&&target===1),!changed];
  assert.deepEqual(shields(simulated),expected);
  assert.deepEqual(shields(s),[false,second==='bCold',false]);
  pick('barrier');
  assert.deepEqual(shields(s),expected);
  pass();
  act({t:'move',p:1,i:2,to:0});
  assert.equal(s.choice,null,'Returning to a visited pot retriggered Discover');
  act({t:'fold',p:0});
  play('xAllIn',1);
  assert.equal(s.choice,null,'A folded replay reset the visit mask');
  pass();
  act({t:'move',p:1,i:2,to:2});
  assert.equal(s.choice?.type,'discover');
  assert.equal(s.pots[2].rows[w][0].visited,7);
}
for(const rule of ['base','scout','barrier','both']) {
  const G=makeGame(rule), scout=rule==='scout'||rule==='both', barrier=rule==='barrier'||rule==='both';
  for(const w of [0,1]) {
    for(const i of scout?[0,1]:[0]) scoutTest(G,w,scout,i);
    // In each case the traveler itself has the least HP.
    barrierTest(G,w,barrier,'xFigure','c1',0);   // Tied allies
    barrierTest(G,w,barrier,'sCairn','c1',1);    // Second ally has less HP
    barrierTest(G,w,barrier,'sCairn','bCold',0); // Weaker ally already shielded
    for(const remaining of [0,1,2]) {
      const {s,pl,pass,play}=setup(G,w);
      while(pl.deck.length>remaining) pass();
      play('xWeather');
      assert.equal(s.choice.items.includes('scout'),remaining>=(scout?2:1));
      assert.equal(s.choice.items.includes('barrier'),!barrier);
      assert.equal(s.choice.items.length,barrier&&remaining<(scout?2:1)?2:3);
      assert.equal(new Set(s.choice.items).size,s.choice.items.length);
    }
    const {s,pass,play}=setup(G,w);
    pass();
    play('bCold');
    pass();
    play('xWeather');
    assert.equal(s.choice.items.includes('barrier'),!barrier,'Only ally already shielded');
  }
  assert.deepEqual(G.cards,archived.cards);
  assert.deepEqual(G.rosters,archived.rosters);
  assert.deepEqual(G.featured,archived.featured);
}

// The live table keeps ordinary Barrier and one Discover per new pot. Its
// pilot remembers a kept top card until that card actually leaves the deck.
for(const w of [0,1]) {
  for(const i of [0,1]) scoutTest(F,w,true,i);
  for(const remaining of [0,1,2]) {
    const {s,pl,play,pass}=setup(F,w);
    while(pl.deck.length>remaining) pass();
    play('xWeather');
    assert.equal(s.choice.items.includes('scout'),remaining>=2);
    assert(s.choice.items.includes('barrier'));
  }
  const {s,pl,pass,play,pick,act}=setup(F,w);
  while(pl.mana<F.cards.xAllIn.cost) pass();
  play('xAllIn');
  pick('barrier');
  assert(s.pots[0].rows[w][0].shield,'Live Barrier must allow its own source');
  act({t:'move',p:0,i:0,to:1});
  pick('scout');
  act(choose(0));
  assert.equal(s.pots[1].rows[w][0].visited,3);
  pass();
  act({t:'move',p:1,i:0,to:0});
  assert.equal(s.choice,null);
  for(const takeTop of [true,false]) {
    const q=setup(F,w,'xSignal');
    while(q.pl.mana<F.cards.xAllIn.cost+F.cards.xSignal.cost) q.pass();
    q.play('xAllIn');
    q.pick('scout');
    q.act(choose(1));
    const kept=q.pl.scouted;
    q.play('xSignal');
    assert.equal(q.s.choice.type,'deal');
    const i=q.s.choice.items.findIndex(id=>(id===kept)===takeTop);
    q.act(choose(i));
    const view=F.search.visible(q.s).players[w];
    assert.equal(q.pl.scouted,takeTop?null:kept);
    assert.equal(view.deck.at(-1).id,takeTop?'':kept);
    assert(view.deck.slice(0,-1).every(c=>!c.id));
  }
}

// The control of the published study must use the archived v21 APIs.
function trace(G) {
  let seed=52613;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/2**32;
  const s=G.newGame(G.rosters['Lucky draw'],G.rosters['Wild leaves'],1,rng), actions=[];
  assert(G.open(s,[],rng));
  while(!s.over) {
    assert(actions.length<500);
    const a=G.cpu(s,rng);
    actions.push([s.choice?.type,s.choice?.items,a]);
    assert(G.act(s,a,rng));
  }
  assert(actions.some(([type])=>type==='discover'));
  return {actions,s};
}
assert.deepEqual(trace(makeGame('base')),trace(archived));
assert.deepEqual(trace(F),trace(F.lab({})));
assert.deepEqual([F.cards,F.tactics,F.rosters,F.featured],originals);
console.log('Scout and Barrier passed in both seats. Offers, order, visits, hidden information, live memory and v21 control agree.');
