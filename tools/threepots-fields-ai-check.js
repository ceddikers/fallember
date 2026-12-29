'use strict';
// node tools/threepots-fields-ai-check.js
// Reach each puzzle through legal play. Identity shuffles and a fixed AI roll
// make the exact positions reproducible without replacing the engine's units.
const assert=require('node:assert/strict');
const F=require('./threepots-fields');
const fixed=()=>.9999;
function deck(five) {
  const cards=five.split(' ');
  assert.equal(cards.length,5);
  const rest=[...new Set([...F.rosters.Crossroads,...Object.keys(F.cards)])];
  // Keep the next six draws out of reach until turn seven or a Coin.
  const draws='s6 xHoard xAnchor xEight xAsOne xAdmirals'.split(' ');
  const filler=rest.filter(id=>!cards.includes(id)&&!draws.includes(id)&&id!=='l5x');
  return [...cards,...filler.slice(0,F.SIZE-5-draws.length),...draws];
}
function start(first,leader,follower) {
  const decks=[deck(leader),deck(follower)];
  if (first) decks.reverse();
  const s=F.newGame(...decks,first,fixed);
  assert.ok(F.open(s,[],fixed));
  return s;
}
function act(s,t,p,i=0,to) {
  const a={t,p,i,to,j:0};
  assert.ok(F.act(s,a,fixed),'Expected legal '+JSON.stringify(a));
}
const play=(s,id,p)=>act(s,'play',p,s.players[s.turn].hand.findIndex(c=>c.id===id));
const end=s=>act(s,'end');
// Prove each attack puzzle is solvable without prescribing the Dealer's line.
function finish(s,example) {
  const proof=structuredClone(s);
  example(proof);
  assert.equal(proof.winner,s.turn,'Expected a legal forced win in this position');
  return s;
}
function pilot(s) {
  const w=s.turn, actions=[];
  while (!s.over && s.turn===w) {
    assert.ok(actions.length<32,'stalled '+actions.join(' '));
    const snapshot=structuredClone(s);
    const a=F.cpu(s,()=>.5);
    assert.deepEqual(s,snapshot,'AI search modified the live position');
    if (!actions.length) {
      // A different top card or hidden enemy hand cannot change a plan.
      const hidden=structuredClone(s), enemy=hidden.players[1-w];
      for (const pl of hidden.players) pl.deck.reverse();
      const j=enemy.hand.findIndex(c=>!c.played);
      assert.ok(j>=0 && enemy.deck.length);
      [enemy.hand[j],enemy.deck[0]]=[enemy.deck[0],enemy.hand[j]];
      assert.deepEqual(F.cpu(hidden,()=>.5),a,'AI relied on hidden information');
    }
    const id=a.t==='play'?s.players[w].hand[a.i].id:s.pots[a.p]?.rows[w][a.i]?.id;
    actions.push([a.t,id,a.p,a.to].filter(x=>x!=null).join('.'));
    assert.ok(F.act(s,a,fixed),'Illegal action '+actions.join(' '));
  }
  return actions.join(' ');
}

// The Swarm can die either before or after Signalman's top-three choice.
// An unrevealed draw cannot be played in search, but a card still on top
// after an explicit choice is public for the rest of that branch.
function draws(first) {
  const s=start(first,'lSwarm xSignal c2 xRing sCairn','sCairn xFigure l3 c1 xRocket');
  play(s,'lSwarm',1); end(s);
  play(s,'sCairn',1); end(s);
  end(s); end(s);
  const {visible,branch}=F.search, attack={t:'attack',p:1,i:0,j:0};
  const unknown=branch(visible(s),attack), hand=unknown.players[first].hand;
  assert.ok(!hand.at(-1).id);
  const legal=F.options(unknown).filter(a=>a.t==='play');
  assert.ok(legal.every(a=>a.i!==hand.length-1));
  const signal=legal.find(a=>hand[a.i].id==='xSignal' && a.p===0);
  assert.ok(signal);
  assert.equal(branch(unknown,signal).choice.type,'deal');

  play(s,'xSignal',0);
  const view=visible(s), deck=view.players[first].deck, before=structuredClone(s);
  assert.ok(deck.length>3 && deck.slice(0,-3).every(c=>!c.id));
  assert.deepEqual(deck.slice(-3).map(c=>c.id),s.choice.items);
  const after=branch(branch(view,{t:'choose',i:0}),attack);
  assert.deepEqual(after.players[first].hand.slice(-2).map(c=>c.id),[s.choice.items[0],s.choice.items[2]]);
  assert.deepEqual(s,before);
}

// The audit's turn-six Cairn defense. Trade off the early Tusker to isolate
// the threat. In the second version Figurehead must move from a closed pot.
function defense(first,traveler) {
  const s=start(first,'l3 sCairn xRing xFigure xHunter','bCold c1 xBarber xRocket lRam');
  for (let t=1;t<=6;t++) {
    if (t===1) play(s,'l3',0);
    if (t>=2 && t<=4) act(s,'hit',0);
    if (t===4) act(s,'move',0,0,1);
    if (t===5) { play(s,'xRing',1); act(s,'attack',1); }
    if (t===6) play(s,traveler?'xFigure':'sCairn',traveler?2:0);
    end(s);
    if (t===1) act(s,'coin');
    if (t===4) play(s,'bCold',1);
    if (t!==6) end(s);
  }
  play(s,'lRam',2);
  act(s,'fold',2);
  play(s,'xBarber',1);
  play(s,'xRocket',1);
  assert.equal(s.players[s.turn].mana,1);
  assert.equal(s.pots[0].hp[s.turn],4);
  const pass=structuredClone(s);
  end(pass);
  const view=F.search.visible(s), snapshot=structuredClone(view);
  const next=F.search.forecast(view);
  assert.equal(next.turn,first);
  assert.deepEqual(next.pots,pass.pots,'Projected High Stakes must match a real dawn');
  assert.ok(!next.players[first].hand.some(c=>c.id));
  next.pots[1].rows[1-first][0].hp=0;
  assert.deepEqual(view,snapshot,'Forecast modified its parent');
  if (traveler) act(pass,'move',2,0,0);
  act(pass,'hit',0);
  assert.equal(pass.winner,first,'Unblocked dawn strike must end the match');
  return s;
}

// Two Crossing strikes clear the Guard. The second move costs a mana.
// Both attackers must get out of the captured pot with attacks still ready.
function route(first) {
  const s=start(first,'xHunter lRam s3 sShell sCairn','xFigure c1 xRocket l3 c2');
  for (let t=1;t<=5;t++) {
    if (t===2) play(s,'xHunter',0);
    if (t>=3) act(s,'hit',0);
    if (t===5) { act(s,'move',0,0,2); play(s,'lRam',2); }
    end(s);
    if (t===5) { act(s,'fold',2); play(s,'xFigure',0); }
    end(s);
  }
  assert.equal(s.pots[0].hp[1-first],4);
  return finish(s,x=>{
    act(x,'move',2,0,0);
    act(x,'move',2,0,0);
    act(x,'hit',0);
    act(x,'hit',0,1);
  });
}

// Barber is already on the board. Fold an undamaged pot and replay it
// for a fresh Blade cut, then printed Volley finishes the sole defender.
function fold(first) {
  const s=start(first,'xBarber b2 sCairn s3 sShell','xFigure c1 xRocket l3 c2');
  for (let t=1;t<=5;t++) {
    if (t===1) play(s,'xBarber',1);
    if (t===2) play(s,'b2',0);
    if (t>=3) act(s,'hit',0);
    end(s);
    if (t===5) { act(s,'fold',2); play(s,'xFigure',0); }
    end(s);
  }
  assert.equal(s.pots[0].hp[1-first],1);
  return finish(s,x=>{
    act(x,'fold',1);
    play(x,'xBarber',0);
    act(x,'hit',0);
  });
}

// Relay Knife needs a prior play elsewhere and a later Inspire here. The turn
// costs exactly seven including the Coin. The Knife can then kill the
// four-HP Stone Guard while Ash Jackal retains its attack for the pot.
function combo(first) {
  const s=start(first,'s3 c1 xRocket l3 c2','fKnife xPlanter xKeeper b2 sShell');
  for (let t=1;t<=6;t++) {
    if (t===6) { act(s,'fold',2); play(s,'s3',0); }
    end(s);
    if (t===2) play(s,'b2',0);
    if (t>=3 && t<=5) act(s,'hit',0);
    if (t!==6) end(s);
  }
  assert.equal(s.pots[0].hp[first],1);
  assert.ok(s.players[s.turn].coin);
  return finish(s,x=>{
    act(x,'coin');
    play(x,'xKeeper',1);
    play(x,'fKnife',0);
    play(x,'xPlanter',0);
    act(x,'attack',0,1);
    act(x,'hit',0);
  });
}

const cases=[
  ['High Stakes defense',w=>defense(w,false),true],
  ['Leaf defense',w=>defense(w,true),true],
  ['Crossing finish',route],
  ['Fold finish',fold],
  ['Relay finish',combo]
];
const misses=[];
for (const first of [0,1]) draws(first);
for (const [name,setup,block] of cases) for (const first of [0,1]) {
  const s=setup(first), w=s.turn;
  const line=pilot(s);
  // No prescribed order. A block must survive the full turn and leave no
  // exposed pot for the visible attacker. All other puzzles have lethal now.
  const solved=block?(!s.over && s.pots[0].rows[w].length>0):s.winner===w;
  if (!solved) misses.push(name+' seat '+w+': '+line);
}
assert.equal(misses.length,0,misses.join('\n'));
console.log('Passed '+cases.length+' tactical positions in both seats, hidden draws, known offers, dawn and search purity.');

// Run full games against read-only inputs. Hidden zones expose only their
// length, so even an unused peek at a hidden card fails at the point of access.
function freeze(value) {
  if (value && typeof value==='object') {
    for (const item of Object.values(value)) freeze(item);
    Object.freeze(value);
  }
  return value;
}
const hide=cards=>new Proxy(Array(cards.length),{
  get(target,key) {
    assert.equal(key,'length','Dealer read a hidden zone');
    return target.length;
  }
});
const decks=Object.values({...F.rosters,...F.featured});
let seed=2487965, decisions=0;
const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
for (let i=0;i<2*decks.length;i++) {
  const opponent=(i+2+Math.floor(i/decks.length))%decks.length;
  const s=F.newGame(decks[i%decks.length],decks[opponent],i%2,random);
  assert.ok(F.open(s,F.redraw(s.players[0]),random));
  for (let j=0;!s.over;j++) {
    assert.ok(j<500,'Stalled game '+i);
    const view=structuredClone(s);
    for (const [w,pl] of view.players.entries()) {
      pl.deck=hide(pl.deck);
      if (w!==view.turn) pl.hand=hide(pl.hand);
    }
    const action=F.cpu(freeze(view),random);
    assert.ok(F.act(s,action,random),'Illegal decision in game '+i);
    decisions++;
  }
}
console.log('Passed '+decisions+' decisions in '+(2*decks.length)+' games with frozen public positions and hidden-zone access checks.');
