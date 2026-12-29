'use strict';
// node tools/threepots-fields-suit-lab-check.js
// Identity shuffles and legal actions only. The responder keeps cheap starters.
const assert=require('node:assert/strict');
const F=require('./threepots-fields').lab({archived:true});
const originalCards=structuredClone(F.cards);
const {makeGame}=require('./threepots-fields-suit-lab');
const fixed=()=>.99999;
function setup(rule,leader,responder) {
  const g=makeGame(rule);
  function deck(ids) {
    const list=[...new Set([...ids.split(' '),...g.rosters.Crossroads])];
    return list.slice(0,g.SIZE);
  }
  const s=g.newGame(deck(leader),deck(responder),0,fixed);
  assert.ok(g.open(s,[],fixed));
  const row=(p=0,w=0)=>s.pots[p].rows[w];
  function act(a) {
    assert.ok(g.act(s,a,fixed),rule+' illegal action '+JSON.stringify(a));
  }
  function play(id,p=0) {
    const hand=s.players[s.turn].hand, i=hand.findIndex(c=>c.id===id), c=hand[i];
    assert.ok(c,rule+' missing '+id);
    act({t:'play',i,p});
    return c;
  }
  const move=(p,to,i=0)=>act({t:'move',p,to,i});
  const end=()=>act({t:'end'});
  const pass=()=>{end();end();};
  return {s,g,row,play,move,end,pass};
}
const stats=c=>[c.atk,c.hp,c.max];

// Stone is ineligible even with more HP. Ties use the leftmost eligible card.
// Shield absorbs a hit, then the next Blade deals one actual damage.
{
  const {play,end,pass}=setup('focus','b1 b2 c1 xPilot xFigure','s3 bCold xFigure');
  end();
  const stone=play('s3');
  end(); end();
  const shield=play('bCold'), leaf=play('xFigure');
  end();
  play('b1'); play('b2');
  assert.deepEqual([stone.hp,shield.shield,shield.hp,leaf.hp],[4,false,1,2]);
  pass();
  const high=play('xPilot',1), low=play('xFigure',1), cup=play('c1',1);
  assert.deepEqual([stats(high),stats(low),stats(cup)],[[1,3,3],[2,3,3],[1,2,2]]);
}
// A full-health enemy stops the suit, but Barber's printed volley still hits.
// The next Blade picks the damaged Gull over Pilot and its Farewell draws.
for (const rule of ['wounds','veterans']) {
  const {s,row,play,end}=setup(rule,'xBarber b2','xPilot xGull');
  end(); play('xPilot'); end();
  end(); const gull=play('xGull'); end();
  const count=s.players[1].hand.length;
  play('xBarber');
  assert.equal(gull.hp,2);
  play('b2');
  // Veterans checks the highest-HP enemy first, even if a weaker foe is wounded.
  const dies=rule==='wounds';
  assert.deepEqual(row(0,1).map(c=>c.hp),dies?[3]:[3,2]);
  assert.equal(s.players[1].hand.length,count+Number(dies));
}
// Only a wounded ally qualifies. A permanent +1/+1 preserves missing HP.
for (const rule of ['wounds','triage','veterans']) {
  const {play,move,end,pass}=setup(rule,'xPilot l3 fScribe','xPost');
  const pilot=play('xPilot'); end();
  play('xPost',1); move(1,0); end();
  const healthy=play('l3'); pass();
  const cup=play('fScribe');
  assert.deepEqual([stats(pilot),stats(healthy),stats(cup)],[[2,3,4],[2,1,1],[2,2,2]]);
}
// Support needs an ally for Blade. Cup must distinguish fresh and older allies.
{
  const {play,end,pass}=setup('support','b1 b2 xPilot l3 fScribe','xPilot');
  const ally=play('xPilot',1); end();
  const enemy=play('xPilot'); end(); pass();
  play('b1'); assert.equal(enemy.hp,3);
  play('b2'); assert.equal(enemy.hp,2);
  pass();
  const fresh=play('l3',1);
  play('fScribe',1);
  assert.deepEqual([stats(ally),stats(fresh)],[[2,4,4],[2,1,1]]);
}
// Crossing into a new pot grants a Cup trigger. Revisiting either pot does not.
{
  const {play,pass,move}=setup('focus','xPilot xFigure xSkiff','sCairn');
  const left=play('xPilot'); pass();
  const middle=play('xFigure',1); pass();
  const skiff=play('xSkiff');
  move(0,1,1); pass(); move(1,0,1); pass(); move(0,1,1);
  assert.deepEqual([left.atk,middle.atk,skiff.atk],[2,2,2]);
}
// Limit counters must be isolated from previews and sibling search branches.
// A miss leaves the Cup available. Next turn it buffs both other allies again.
{
  const {g,s,play,pass,move}=setup('limit','xSkiff c1 fScribe c2','sCairn');
  for (let i=0;i<5;i++) pass();
  const skiff=play('xSkiff');
  const view=g.search.visible(s), before=structuredClone(s);
  const i=s.players[0].hand.findIndex(c=>c.id==='c1');
  for (let n=0;n<2;n++) {
    const branch=g.search.branch(view,{t:'play',i,p:0});
    assert.equal(branch.pots[0].rows[0][0].atk,3);
  }
  assert.deepEqual(s,before);
  const moth=play('c1'), scribe=play('fScribe');
  assert.deepEqual([skiff.atk,moth.atk,scribe.atk],[3,1,2]);
  pass(); move(0,1);
  const gleaner=play('c2');
  assert.deepEqual([moth.atk,scribe.atk,gleaner.atk],[2,3,2]);
}
// Two Blades share one hit in a pot. Other pots and the opponent are independent.
{
  const {play,end,pass}=setup('limit','b1 b2 bCold xSack','xPilot xFigure xRing');
  end();
  const left=play('xPilot'), right=play('xFigure',2);
  end();
  for (let i=0;i<3;i++) pass();
  play('b1'); const jackal=play('b2'); play('bCold',2);
  assert.deepEqual([left.hp,right.hp],[2,1]);
  end(); play('xRing'); assert.equal(jackal.hp,1);
  end(); play('xSack'); assert.equal(left.hp,1);
}
// A three-mana Blade earns the larger hit. Contest checks numbers before entry.
for (const rule of ['price','contest']) {
  const {play,end,pass}=setup(rule,'b1 bCrawl','xPilot');
  end(); const target=play('xPilot'); end(); pass(); pass();
  play('b1'); assert.equal(target.hp,2);
  play('bCrawl');
  assert.equal(target.hp,rule==='price'?0:2);
}
// With no opponent here Contest waits. Price scales from one to both allies
// at three mana. Soft is the historical control with no Cup self-buff.
for (const [rule,id,opposed,expected] of [
  ['soft','fScribe',false,[2,2,2]], ['price','fScribe',false,[1,2,2]],
  ['price','xSkiff',false,[2,2,2]], ['contest','xSkiff',false,[1,1,2]],
  ['contest','xSkiff',true,[1,2,2]], ['off','xSkiff',true,[1,1,2]],
  ['triage','fScribe',true,[1,1,2]], ['duel','fScribe',false,[1,2,2]],
  ['rescue','fScribe',false,[1,1,2]], ['rescue','fScribe',true,[1,2,2]],
  ['veterans','fScribe',false,[1,1,2]], ['veterans','xSkiff',false,[1,2,2]]
]) {
  const {play,end,pass}=setup(rule,'xPilot xFigure '+id,'sCairn');
  const pilot=play('xPilot'); end();
  if (opposed) play('sCairn');
  end();
  const figure=play('xFigure'); pass();
  const cup=play(id);
  assert.deepEqual([pilot.atk,figure.atk,cup.atk],expected);
}
// Three cheap Blades face a 3-HP Pilot. Check each threshold, including
// whether a 1-HP survivor can be killed.
for (const [rule,hp] of Object.entries({
  off:[3,3,3], company:[3,2,1], triage:[2,1,1], rescue:[2,1,1],
  duel:[2,2,2], veterans:[3,3,3], lean:[2,1,0], tariff:[2,1,0]
})) {
  const {play,end,pass}=setup(rule,'b1 b2 xSack','xPilot');
  end(); const pilot=play('xPilot'); end();
  pass(); pass(); pass();
  assert.deepEqual(['b1','b2','xSack'].map(id=>{play(id);return pilot.hp;}),hp,rule);
}
{
  const {play,end,pass}=setup('veterans','xBarber b2 bCrawl','xPilot xFigure');
  end(); const pilot=play('xPilot'), figure=play('xFigure',2); end(); pass();
  play('xBarber'); assert.equal(pilot.hp,2);
  play('b2'); assert.equal(pilot.hp,1);
  pass(); play('bCrawl',2); assert.equal(figure.hp,0);
}
{
  const {play,pass}=setup('company','c1 l3 fScribe','sCairn');
  const moth=play('c1'); pass();
  const leaf=play('l3'); pass(); play('fScribe');
  assert.deepEqual([moth.atk,leaf.atk],[2,2]);
}
{
  const {s}=setup('lean','xBarber xBell b1 xFigure bCrawl','xPilot');
  assert.deepEqual(s.players[0].hand.map(c=>c.hp),[1,3,1,2,3]);
}
{
  const {g,s,play,pass}=setup('tariff','xBarber bCold','xPilot');
  const premium='xBarber xPainter bCold xBath xCook xBell xTamer xClimber'.split(' ');
  for (const d of Object.values(g.cards))
    assert.equal(d.cost,originalCards[d.id].cost+Number(premium.includes(d.id)),d.id);
  for (const id of ['xBarber','bCold']) {
    const i=s.players[0].hand.findIndex(c=>c.id===id);
    assert.ok(!g.options(s).some(a=>a.t==='play' && a.i===i));
    pass(); play(id); assert.equal(s.players[0].mana,0);
  }
}
// The suit alone sets up the kill. Printed damage and Mend still follow it.
for (const rule of ['triage','priced']) {
  const {play,end,row,s,g}=setup(rule,'xPilot c1 xFigure xCook','b2 xBarber');
  const pilot=play('xPilot'); end();
  play('b2'); assert.deepEqual(stats(pilot),[1,2,3]); end();
  play('c1'); assert.deepEqual(stats(pilot),[2,4,4]);
  play('xFigure',1); end(); play('xBarber',1);
  assert.equal(row(1).length,0);
  end();
  const extra='xPainter xBath xInk xCook xSignal'.split(' ');
  for (const d of Object.values(g.cards))
    assert.equal(d.cost,originalCards[d.id].cost+Number(rule==='priced'&&extra.includes(d.id)),d.id);
  play('xCook',2);
  assert.equal(s.players[0].mana,rule==='priced'?0:1);
}
// Isolate the secondary Coin experiment. Neither live nor ordinary triage
// loses the responding player's Coin, regardless of which side starts.
for (const rule of ['live','triage','noCoin']) for (const first of [0,1]) {
  const g=makeGame(rule), s=g.newGame(F.rosters.Crossroads,F.featured['Last Call'],first,fixed);
  assert.ok(g.open(s,[],fixed));
  assert.equal(s.players[first].coin,false);
  assert.equal(s.players[1-first].coin,rule!=='noCoin');
}
// Only the historical control gives Cup its own buff and Blade 2.
{
  const {g,play,end,pass}=setup('live','c1 fScribe b1','xPilot');
  assert.notEqual(g,F);
  const moth=play('c1'); end(); const target=play('xPilot',1); end();
  const scribe=play('fScribe'); pass(); play('b1',1);
  assert.deepEqual([stats(moth),stats(scribe),target.hp],[[3,4,4],[3,3,3],1]);
}
assert.deepEqual(F.cards,originalCards);
console.log('Suit lab passed. Legal arrivals, Stone, Shield, Farewell, movement, target selection, caps, isolated search and live defaults.');
