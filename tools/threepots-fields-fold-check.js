'use strict';
// node tools/threepots-fields-fold-check.js
// Build each position entirely by legal play, then hand the turn to the Dealer.
const assert=require('node:assert/strict');
const F=require('./threepots-fields');
const high=()=>.999; // Identity shuffle, including any automatic redraw.
function deck(front,back=[]) {
  const fill=F.rosters.Crossroads.filter(id=>!front.includes(id)&&!back.includes(id));
  const ids=front.concat(fill.slice(0,F.SIZE-front.length-back.length),back);
  assert(F.valid(ids));
  return ids;
}
function match(first,lead,reply) {
  const s=F.newGame(first?reply:lead,first?lead:reply,first,high);
  assert(F.open(s,[],high));
  return s;
}
function act(s,t,p=0,i=0,to) {
  if (t==='play') i=s.players[s.turn].hand.findIndex(c=>c.id===i);
  assert(F.act(s,{t,p,i,j:0,to},high),JSON.stringify({turn:s.players[s.turn].turn,t,p,i,to}));
}
function finish(w,cross) {
  // Keep every remaining hand card above the six mana available. A spent
  // Barber can still trigger Blade and Volley in an unvisited pot.
  const big=Object.keys(F.cards).filter(id=>F.cards[id].cost===7);
  const front=cross?['xBarber','b2','xPost']:['xBarber','b2'];
  const lead=deck(front.concat(big.slice(0,5-front.length)),big.slice(3,8));
  const s=match(w,lead,deck(['xFigure','xPost']));
  for (let t=1;t<=5;t++) {
    if (t===1) act(s,'play',0,'xBarber');
    if (t===2) act(s,'play',1,'b2');
    if (cross && t===5) act(s,'play',0,'xPost');
    if (t>1) act(s,'hit',0);
    if (t>2) act(s,'hit',1);
    act(s,'end');
    if (t===5) {
      act(s,'fold',2);
      act(s,'play',1,'xFigure');
      if (cross) act(s,'play',1,'xPost');
    }
    act(s,'end');
  }
  act(s,'hit',0);
  if (cross) act(s,'hit',0,1);
  assert.equal(s.pots[0].hp[w],F.MAX);
  assert.equal(s.pots[1].hp[1-w],1);
  assert.equal(s.pots[2].owner,w);
  return s;
}

// Check the winning line independently of the policy, including all shorter
// alternatives. Against two defenders, Volley alone cannot replace Crossing.
function wins(s,depth) {
  if (s.over) return s.winner===s.turn?[[]]:[];
  if (!depth) return [];
  const lines=[];
  for (const a of F.options(s)) {
    if (a.t==='end') continue;
    const next=structuredClone(s);
    assert(F.act(next,a,high));
    for (const suffix of wins(next,depth-1)) lines.push([a.t,...suffix]);
  }
  return lines;
}

function hold(w) {
  // Figurehead deals 1+1+1+4, leaves the lane and is removed by Black Sun.
  // Rockjaw and The Eight are enormous but both attacks are needed just to
  // get through Hollow Mail. Folding would concede a pot for no tempo.
  const s=match(1-w,deck(['xFigure'],['xEight','s6','c1','c2','c3','b1','b2']),deck(['xSun'],['sMail']));
  for (let t=1;t<=8;t++) {
    if (t===1) act(s,'fold',2);
    if (t===3) act(s,'play',0,'xFigure');
    if (t>=4 && t<=7) act(s,'hit',0);
    if (t===7) act(s,'play',0,'s6');
    if (t===8) {
      act(s,'move',0,0,1);
      act(s,'play',0,'xEight');
    }
    act(s,'end');
    if (t===1) act(s,'coin');
    if (t<8) act(s,'end');
  }
  act(s,'play',0,'sMail');
  act(s,'play',1,'xSun');
  assert.equal(s.players[w].mana,0);
  assert.equal(s.pots[0].hp[w],3);
  const line=structuredClone(s);
  act(line,'end');
  act(line,'attack',0,0);
  act(line,'attack',0,1);
  assert.equal(line.pots[0].rows[w].length,0);
  assert.equal(line.pots[0].owner,null);
  assert(!F.options(line).some(a=>a.t==='hit'));
  return s;
}

function decide(s) {
  const snapshot=structuredClone(s);
  const a=F.cpu(s,()=>.5);
  assert.deepEqual(s,snapshot,'AI must not mutate the live board');
  assert(F.act(s,a,high));
  return a.t;
}
for (const w of [0,1]) {
  for (const cross of [false,true]) {
    const s=finish(w,cross);
    const line=['fold','play','hit'];
    // Crossing wounds Figurehead first. Blade must skip it at 1 of 2 HP
    // and kill the unhurt 1/1 Postman, leaving Volley a single target.
    if (cross) {
      line.unshift('move');
      const proof=structuredClone(s);
      const pot=proof.pots[1];
      assert.equal(F.suitTargets(proof.pots[0].rows[w][0],pot,w).target,pot.rows[1-w][0]);
      act(proof,'move',0,1,1);
      act(proof,'fold',0);
      const barber=proof.players[w].hand.find(c=>c.id==='xBarber');
      assert.deepEqual(pot.rows[1-w].map(c=>[c.hp,c.max]),[[1,2],[1,1]]);
      assert.equal(F.suitTargets(barber,pot,w).target,pot.rows[1-w][1]);
    }
    assert.deepEqual(wins(s,line.length),[line]);
    const actions=[];
    while (!s.over && s.turn===w && actions.length<line.length) actions.push(decide(s));
    assert.equal(s.winner,w,'Expected '+line.join(' → ')+', got '+actions.join(' → '));
  }
  assert.equal(decide(hold(w)),'end','Keep the Shield Guard blocking both attackers');
}

// Recreate the audit's Last Call deal 1139 with the original policy through
// round five. The v19 Dealer spends all six mana playing Gull twice with
// no benefit. Leave the new policy free to use a different line entirely.
{
  const archived=F.lab({previousSuits:true});
  const previous=require('./threepots-fields-dealer-old')(archived);
  const {random}=require('./threepots-fields-audit');
  const seed=4040933968, rng=random(seed), rolls=[random(seed^0x3241657),random(seed^0x7316524)];
  const s=archived.newGame(archived.rosters.Crossroads,archived.featured['Last Call'],1,rng);
  assert(archived.open(s,archived.redraw(s.players[0]),rng));
  for (let n=0;s.players[1].turn<6;n++) {
    assert(n<100 && !s.over);
    assert(archived.act(s,previous(s,rolls[s.turn]),rng));
  }
  assert.equal(s.pots[2].hp[1],3);
  assert(s.players[1].hand.some(c=>c.id==='xGull'));
  function gullPlays(game,cpu) {
    const turn=structuredClone(s);
    let plays=0;
    for (let n=0;!turn.over && turn.turn===1;n++) {
      assert(n<24);
      const a=cpu(turn,()=>.5);
      if (a.t==='play' && turn.players[1].hand[a.i].id==='xGull') plays++;
      assert(game.act(turn,a,high));
    }
    return plays;
  }
  assert.equal(gullPlays(archived,previous),2);
  // Keep both policies on the rules and card stats that produced the deal.
  assert(gullPlays(archived,archived.cpu)<=1,'Gull was immediately folded and played again');
}
console.log('Both seats passed the winning folds and Shield defense. No wasted Gull replay on deal 1139.');
