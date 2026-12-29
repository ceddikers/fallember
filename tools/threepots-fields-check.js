'use strict';
// node tools/threepots-fields-check.js [number of games]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const F = require('./threepots-fields'), {TP} = require('./threepots-lab-core');
const archived=F.lab({previousSuits:true});
const pics = JSON.parse(fs.readFileSync(__dirname+'/cardpics/index.js','utf8').split('const CARD_PICS = ')[1].split(';')[0]);
const ids = Object.keys(TP.DEFS).filter(id=>TP.DEFS[id].suit!=='blank');
const extra=['fKnife','fScribe','fFerry','fCrab'];
for (const card of Object.values(F.cards)) {
  assert.deepEqual(card.rules,card.ruleKeys.map(k=>F.effects[k]),card.id);
  assert.ok(card.rules.every(Boolean),card.id);
  assert.deepEqual([...card.traits].sort(),[...card.ruleKeys].sort(),card.id);
  const triggers=card.ruleKeys.filter(k=>F.arrivalTraits.has(k));
  assert.deepEqual(card.ruleKeys.slice(0,triggers.length),triggers,card.id);
  assert.deepEqual(card.suits,TP.DEFS[card.id] ? TP.parts.suitsOf(card.id) : [card.suit],card.id);
  assert.equal(card.leaf,card.suits.includes('leaf'),card.id);
  assert.ok(!card.ruleKeys.includes('leaf'),card.id);
}
assert.deepEqual(F.cards.fCrab.rules,['Guard.','The first time this loses Shield, gain +2 ATK.']);
assert.equal(F.cards.xReaper.rules[0],'Arrival: Sacrifice for +2/+1.');
const ravagers=Object.values(F.cards).filter(d=>d.traits.includes('ravage'));
assert.equal(ravagers.length,7);
for (const d of ravagers) assert.equal(d.rules.at(-1),'Ravage',d.id);
assert.ok(Object.values(F.effects).every(text=>!/\b(Once|On Play|On Move|Last Breath|Break Shield|Wounded)\b/i.test(text)));
for (const [k,text] of Object.entries(F.effects)) assert.equal(F.arrivalTraits.has(k),text.startsWith('Arrival: '),k);
assert.ok(F.farewells.has('draw') && F.farewells.has('gift') && F.farewells.has('revenge'));
assert.deepEqual(ids.concat(extra).sort(),Object.keys(F.cards).sort());
assert.deepEqual(ids.sort(),[...pics.drawn].sort());
assert.ok(fs.statSync(__dirname+'/cardpics/fields-quartet.png').size);
assert.ok(F.valid(F.featured['Last Call']) && extra.every(id=>F.featured['Last Call'].includes(id)));
for (const id of ids) {
  assert.ok(F.cards[id].cost>0 && F.cards[id].cost<=7);
  // Only Keg Runner and Quarry Ox have the pre-existing Fields surcharge.
  assert.equal(F.cards[id].cost,TP.parts.priceOf(id)+Number(id==='xKeg'||id==='xOx'),id);
  for (const suffix of ['','-s']) assert.ok(fs.statSync(__dirname+'/cardpics/'+id+suffix+'.webp').size);
}
assert.deepEqual(extra.map(id=>F.cards[id].cost),[2,2,3,3]);
for (const first of [0,1]) {
  const curve=w=>[1,2,3,4,5,6,7,8].map(n=>F.startMana({first},w,n));
  assert.deepEqual(curve(first),[1,2,3,4,5,6,7,7]);
  assert.deepEqual(curve(1-first),[2,2,3,4,5,6,7,7]);
  assert.equal(archived.startMana({first},1-first,2),3);
}
let seed = 5314;
const random = () => (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
const decks = Object.values(F.rosters);
const fresh = () => {
  const s = F.newGame(decks[0],decks[1],0,random);
  assert.ok(!F.open(s,[0,0]));
  assert.ok(F.open(s,[0,2],random));
  assert.equal(s.players[0].mana,1);
  assert.ok(s.players[1].coin);
  s.players[0].mana=7;
  return s;
};
function get(id) {
  const deck=[id,...ids.filter(k=>k!==id && !TP.DEFS[k].from).slice(0,F.SIZE-1)];
  const p = F.newGame(deck,deck,0,random).players[0];
  return p.hand.concat(p.deck).find(c=>c.id===id);
}
const doIt = (s,t,fields={})=>assert.ok(F.act(s,{t,p:0,i:0,j:0,...fields},random),t);
// The visual sequence follows the very same targets, without another roll.
// Capture live intermediate stats before the victim leaves and the boon arrives.
{
  const s=fresh(), p=s.pots[0], pl=s.players[0];
  const [gull,guard,reaper,victim]=['xGull','s3','xReaper','xKite'].map(get);
  p.rows=[[gull,guard],[victim]];
  pl.hand=[reaper];
  const events=[];
  const record=(event,source,target)=>events.push([event,source?.id,target?.id,gull.hp,reaper.atk,pl.hand.length]);
  F.observe(s,record,()=>doIt(s,'play'));
  assert.deepEqual(s.choice,{type:'offer',p:0,source:2,items:[0,1]});
  assert.deepEqual(events.map(e=>e[0]),['blade','arrival']);
  assert.equal(events[0][2],victim.id);
  assert.equal(victim.hp,victim.max-1);
  F.observe(s,record,()=>doIt(s,'choose'));
  assert.deepEqual(events.find(e=>e[0]==='sacrifice'),['sacrifice','xReaper','xGull',0,5,0]);
  assert.equal(events.find(e=>e[0]==='reward')[4],7);
  assert.equal(events.at(-1)[0],'farewell');
  assert.equal(events.at(-1)[5],1);
  assert.deepEqual(p.rows[0],[guard,reaper]);
  assert.equal(F.power(reaper),7);
  const n=events.length;
  pl.mana=7;pl.hand=[get('c1')];doIt(s,'play');
  assert.equal(events.length,n,'observer survived the action');
}
{
  const s=fresh(), p=s.pots[0], c=get('xAsOne');
  p.rows=[[get('xKeeper')],[get('s3'),get('xEel')]];
  p.rows[0][0].hp--;
  s.players[0].hand=[c];
  const events=[];
  F.observe(s,(event,source,target)=>events.push([event,target?.id]),()=>doIt(s,'play'));
  assert.deepEqual(events,[['cup',undefined],['blade','xEel']]);
}
// Suit passives come from the nameplate, including secondary suits and Fields originals.
{
  const s=fresh(), p=s.pots[0], c=get('xAsOne'), ally=get('c1'), second=get('s3');
  const stone=get('xKnight'), target=get('b4'), other=get('l2');
  stone.atk=7; target.shield=true; other.atk=8;
  ally.hp--; second.hp--; c.hp--; // The arriving Cup is never its own target.
  p.rows=[[ally,second],[stone,target,other]];
  const atk=[ally.atk,second.atk,c.atk,target.atk];
  const max=p.rows[0].concat(c).map(x=>x.max);
  s.players[0].hand=[c];
  const before=structuredClone(s);
  for (const preview of [F.suitTargets(c,p,0),F.entryPreview(c,p,0)]) {
    assert.equal(preview.target,target); assert.deepEqual(preview.allies,[ally]);
    assert.equal(preview.damage,1);
  }
  assert.deepEqual(s,before);
  F.cpu(s,random); assert.deepEqual(s,before);
  doIt(s,'play');
  assert.deepEqual(p.rows[0].map(x=>x.atk),[atk[0]+1,atk[1],atk[2]]);
  // As One's printed Tend then heals both existing allies but not itself.
  assert.deepEqual(p.rows[0].map(x=>x.hp),[max[0]+1,max[1],max[2]-1]);
  assert.deepEqual(p.rows[0].map(x=>x.max),[max[0]+1,max[1],max[2]]);
  assert.deepEqual(p.rows[1].map(x=>x.atk),[7,atk[3],8]);
  assert.ok(!target.shield && target.hp===target.max);
  doIt(s,'end'); doIt(s,'end');
  assert.equal(ally.atk,atk[0]+1); assert.equal(target.atk,atk[3]);
}
// Pick the highest-HP unhurt enemy. After each cut a different card is
// eligible. A taller wounded unit and an unhurt Stone never soak a cut.
for (const w of [0,1]) {
  const s=fresh(),p=s.pots[0],stone=get('fCrab'),tank=get('c4'),small=get('b2');
  if (w) doIt(s,'end');
  const pl=s.players[w]; pl.mana=7; pl.hand=[get('fKnife'),get('b1'),get('b2')];
  p.rows[1-w]=[small,stone,tank];
  for (const expected of [tank,small,null]) {
    const card=pl.hand[0],before=structuredClone(s),events=[];
    for(const plan of [F.suitTargets(card,p,w),F.entryPreview(card,p,w)]) {
      assert.equal(plan.target??null,expected);
      assert.equal(plan.damage,1);
    }
    assert.deepEqual(s,before);
    F.observe(s,(event,source,target)=>{if(event==='blade') events.push(target);},()=>doIt(s,'play'));
    assert.deepEqual(events,expected?[expected]:[]);
  }
  assert.equal(tank.hp,tank.max-1);
  assert.equal(small.hp,small.max-1);
  assert.equal(stone.hp,stone.max);
}
// Shield blocks one cut on a natural 1/1. It remains unhurt, so the next
// Blade kills it and triggers its Farewell. A wounded 1-HP unit is skipped.
{
  const s=fresh(),p=s.pots[0],weak=get('xSack'),wounded=get('c4');
  weak.shield=true; wounded.hp=1; wounded.shield=true;
  p.rows[1]=[wounded,weak]; s.players[0].hand=[get('fKnife'),get('b1'),get('b2')];
  const hand=s.players[1].hand.length;
  assert.equal(F.entryPreview(s.players[0].hand[0],p,0).target,weak);
  doIt(s,'play'); assert.equal(weak.hp,1); assert.ok(!weak.shield);
  assert.equal(s.players[1].hand.length,hand);
  doIt(s,'play'); assert.equal(weak.hp,0); assert.deepEqual(p.rows[1],[wounded]);
  assert.equal(s.players[1].hand.length,hand+1);
  assert.ok(!F.suitTargets(s.players[0].hand[0],p,0).target);
  doIt(s,'play'); assert.equal(wounded.hp,1); assert.ok(wounded.shield);
}
// Hunt sees the newly damaged enemy only when Shield didn't stop the cut.
for (const shield of [false,true]) {
  const s=fresh(), p=s.pots[0], c=get('xBath'), left=get('lToad'), right=get('b4');
  left.shield=shield;
  assert.equal(left.hp,right.hp);
  s.players[0].hand=[c]; p.rows[1]=[left,right];
  const before=structuredClone(s), plan=F.entryPreview(c,p,0);
  assert.equal(plan.target,left);
  assert.equal(plan.damaged,!shield);
  assert.equal(plan.randomTargets,shield?0:1);
  assert.deepEqual(s,before);
  let cut;
  F.observe(s,(e,source,target)=>{if(e==='blade')cut=target.hp;},()=>doIt(s,'play'));
  assert.equal(cut,shield?3:2);
  assert.deepEqual([left.hp,left.shield,right.hp],[shield?3:0,false,3]);
}
{
  const s=fresh(),p=s.pots[0],c=get('xBath'),foe=get('c4');
  foe.hp--; p.rows[1]=[foe]; s.players[0].hand=[c];
  const plan=F.entryPreview(c,p,0);
  assert.ok(!plan.target && plan.damaged);
  assert.equal(plan.randomTargets,1);
  doIt(s,'play');
  assert.equal(foe.hp,foe.max-3); // Hunt alone hits the wounded target.
}
// Chase checks the survivors after Blade. A lethal cut leaves no wound.
// An already damaged enemy enables Chase without taking another suit hit.
for (const [id,hurt,cut,rush] of [['xSack',false,true,false],['b4',false,true,true],['b4',true,false,true]]) {
  const s=fresh(),p=s.pots[0],c=get('xHeron'),foe=get(id);
  if (hurt) foe.hp--;
  p.rows[1]=[foe]; s.players[0].hand=[c];
  const hp=foe.hp, before=structuredClone(s),plan=F.entryPreview(c,p,0);
  assert.equal(!!plan.target,cut);
  assert.equal(plan.damaged,rush);
  assert.deepEqual(s,before);
  doIt(s,'play');
  assert.equal(foe.hp,hp-Number(cut));
  assert.equal(!!F.canRush(c),rush);
}
// Cup prioritizes current HP, then slot order, even when the arriving
// card is more badly wounded itself. Buffs preserve existing wounds.
for (const [a,b,slot] of [[2,2,0],[3,2,1],[4,6,-1]]) {
  const s=fresh(), p=s.pots[0], first=get('s3'), second=get('c4'), incoming=get('xDealer');
  first.hp=a; second.hp=b; incoming.hp=1;
  s.players[0].hand=[incoming]; p.rows[0]=[first,second];
  const before=structuredClone(s), target=p.rows[0][slot];
  assert.deepEqual(F.entryPreview(incoming,p,0).allies,target?[target]:[]);
  assert.deepEqual(s,before);
  const events=[];
  F.observe(s,e=>events.push(e),()=>doIt(s,'play'));
  assert.equal(events.includes('cup'),!!target);
  const originals=[...before.pots[0].rows[0],before.players[0].hand[0]];
  for (const [i,c] of p.rows[0].entries()) for(const key of ['hp','max','atk'])
    assert.equal(c[key],originals[i][key]+Number(i===slot));
}
{
  const s=fresh(), p=s.pots[0], c=get('xReaper'), thin=get('xSack'), sturdy=get('s3');
  s.players[0].hand=[c]; p.rows=[[thin,sturdy],[get('xRocket')]];
  // Rocketeer's Farewell kills Sackhead before the automatic sacrifice.
  const before=JSON.stringify(s), plan=F.entryPreview(c,p,0);
  assert.deepEqual(plan.sacrifices.map(x=>x.id),[sturdy.id]);
  assert.equal(JSON.stringify(s),before);
  // Keep the old cascade covered for archived audit replays.
  const old=structuredClone(s);
  assert.deepEqual(archived.entryPreview(c,p,0).sacrifices.map(x=>x.id),[sturdy.id]);
  assert.equal(JSON.stringify(s),before);
  assert.ok(archived.act(old,{t:'play',p:0,i:0},random));
  assert.equal(old.choice,null); assert.equal(old.pots[0].rows[0][0].atk,7);
  assert.deepEqual(old.pots[0].rows.map(row=>row.map(x=>x.id)),[[c.id],[]]);
  doIt(s,'play');
  assert.equal(s.choice,null);
  assert.equal(c.atk,7); assert.equal(thin.hp,0);
  assert.equal(sturdy.hp,0); assert.equal(s.players[0].hand.length,1);
  assert.deepEqual(p.rows,[[c],[]]);
}
{
  const s=fresh(), p=s.pots[0], c=get('xKeeper'), blade=get('xDrake'), enemy=get('c4');
  c.hp--; const old=c.hp; p.rows[0]=[c]; s.players[0].hand=[get('cOwl'),blade];
  doIt(s,'play'); doIt(s,'choose');
  assert.deepEqual([c.hp,c.max,c.shield],[old+1,old+2,false]);
  s.players[0].mana=7; doIt(s,'play'); s.pots[1].rows[1]=[enemy];
  doIt(s,'move',{i:2,to:1}); assert.equal(enemy.hp,enemy.max-2);
  doIt(s,'end'); doIt(s,'end'); doIt(s,'move',{p:1,to:0});
  doIt(s,'end'); doIt(s,'end'); doIt(s,'move',{i:2,to:1});
  assert.equal(enemy.hp,enemy.max-3); // Crossing repeats but Blade has already fired here.
}
{
  const s=fresh(), c=get('xSkiff'), pl=s.players[0];
  pl.hand=[c];
  for(const p of s.pots) { const c=get('b2'); c.hp--; p.rows[0]=[c]; }
  const count=()=>s.pots.map(p=>p.rows[0][0].atk-F.cards.b2.attack);
  doIt(s,'play'); doIt(s,'move',{p:0,i:1,to:1});
  assert.deepEqual(count(),[1,1,0]);
  doIt(s,'end'); doIt(s,'end'); doIt(s,'move',{p:1,i:1,to:0});
  assert.deepEqual(count(),[1,1,0]);
  doIt(s,'fold'); pl.mana=7; doIt(s,'play',{p:2,i:pl.hand.indexOf(c)});
  assert.equal(s.pots[2].rows[0][0].atk,F.cards.b2.attack+1);
}
{
  const s=fresh(), p=s.pots[1],pl=s.players[1],ally=get('fCrab'), enemy=get('c4');
  ally.hp--; p.rows=[[enemy],[ally]]; doIt(s,'end');
  pl.mana=7; pl.hand=[get('fScribe'),get('b1')];
  doIt(s,'play',{p:1}); doIt(s,'play',{p:1});
  assert.equal(ally.atk,F.cards.fCrab.attack+1);
  assert.equal(enemy.hp,enemy.max-1);
}
{
  const s=fresh(), pot=s.pots[0], [row,foe]=pot.rows;
  const c=get('b3'), e=get('s6');
  row.push(c); foe.push(get('c1'),e);
  assert.ok(!F.act(s,{t:'attack',p:0,i:0,j:1}));
  c.fresh=false;
  assert.ok(!F.act(s,{t:'attack',p:0,i:0,j:0}));
  assert.ok(!F.act(s,{t:'hit',p:0,i:0}));
  doIt(s,'attack',{j:1});
  assert.equal(pot.rows[0].length,0); assert.equal(e.hp,4); assert.equal(e.atk,5);
  assert.deepEqual(pot.hp,[10,10]);
}
{
  const s=fresh(), c=get('xReaper'), foe=get('s6');
  s.players[0].hand=[c]; s.pots[0].rows[0]=[get('c1')];
  doIt(s,'play');
  assert.deepEqual([c.atk,c.hp,c.max],[7,5,5]);
  assert.equal(F.clash(c,foe).strike,7);
  foe.hp--;
  assert.equal(F.clash(c,foe).strike,9);
  assert.equal(F.clash(foe,c).counter,7);
  assert.equal(F.power(c),7);
}
{
  const s=fresh(), c=get('xOutrider');
  s.players[0].hand=[c]; doIt(s,'play');
  assert.ok(!F.options(s).some(a=>a.t==='hit'));
  s.pots[0].rows[1].push(get('l2')); doIt(s,'attack');
  doIt(s,'move',{to:1});
  assert.equal(c.hp,1);
  assert.ok(!F.options(s).some(a=>['hit','move','attack'].includes(a.t)));
  doIt(s,'end'); doIt(s,'end');
  assert.ok(F.options(s).some(a=>a.t==='move'));
  s.pots[1].hp[1]=2;
  doIt(s,'hit',{p:1}); assert.equal(s.pots[1].owner,0);
  doIt(s,'move',{p:1,to:0});
  assert.ok(c.used);
  doIt(s,'end'); doIt(s,'fold'); assert.equal(s.winner,0);
}
{
  const s=fresh(), c=get('c2');
  s.pots[1].hp[0]=6;
  s.players[0].hand=[c]; doIt(s,'play');
  assert.equal(s.choice.items.length,3); doIt(s,'choose');
  assert.deepEqual(s.pots.map(p=>p.hp[0]),[8,8,10]);
  c.hp=1; doIt(s,'fold');
  assert.equal(s.players[0].hand[0].hp,1);
  doIt(s,'play',{p:2}); assert.equal(s.choice.type,'bridge');
  assert.deepEqual(s.choice.items,[{to:1,n:2},{to:1,n:1},null]);
  doIt(s,'choose'); assert.equal(c.visited,5);
  assert.ok(!F.options(s).some(a=>a.t==='move'));
  doIt(s,'fold',{p:2}); assert.equal(s.winner,1);
}
{
  const s=fresh(), c=get('xLodger'), pl=s.players[0];
  pl.hand=[c];
  const total=()=>c.atk+c.max, base=total();
  doIt(s,'play'); doIt(s,'move',{to:1});
  assert.equal(total(),base+2); assert.equal(pl.playedPots,1);
  doIt(s,'end'); doIt(s,'end'); doIt(s,'move',{p:1,to:0});
  assert.equal(total(),base+2);
  doIt(s,'fold'); doIt(s,'play',{p:1,i:pl.hand.indexOf(c)});
  assert.equal(total(),base+2);
  doIt(s,'end'); doIt(s,'end'); doIt(s,'move',{p:1,to:2});
  assert.equal(total(),base+3); assert.equal(c.visited,7);
}
{
  const s=fresh(), c=get('xKite'), foe=get('s6');
  s.players[0].hand=[c]; s.pots[0].rows[1]=[foe];
  doIt(s,'play'); assert.equal(foe.hp,foe.max);
  doIt(s,'move',{to:1}); doIt(s,'move',{p:1,to:0});
  assert.equal(foe.hp,foe.max-1);
}
{
  const s=fresh(), c=get('xWeather');
  const pick=()=>{doIt(s,'choose'); if (s.choice?.type==='scout') doIt(s,'choose');};
  s.players[0].hand=[c]; doIt(s,'play'); pick();
  doIt(s,'move',{to:1}); assert.equal(s.choice.type,'discover'); assert.equal(s.choice.p,1);
  pick(); doIt(s,'end'); doIt(s,'end');
  doIt(s,'move',{p:1,to:0}); assert.equal(s.choice,null);
}
{
  const s=fresh(), c=get('xSkiff');
  s.players[0].hand=[c];
  s.pots[0].hp[0]=2;
  s.pots[1].hp[0]=9;
  s.pots[2].owner=1;
  doIt(s,'play');
  assert.deepEqual(s.choice.items,[{to:1,n:1},null]);
  doIt(s,'choose');
  assert.deepEqual(s.pots.map(p=>p.hp[0]),[1,10,10]);
  doIt(s,'end');
  doIt(s,'coin');
  assert.equal(s.players[1].mana,3);
  assert.ok(!F.act(s,{t:'coin'}));
}
{
  const s=fresh(), c=get('b4'), foe=get('sMail');
  c.fresh=false; s.pots[0].rows=[[c],[foe]];
  assert.equal(F.clash(c,foe).counter,0);
  doIt(s,'attack');
  assert.equal(c.hp,c.max); assert.equal(foe.hp,foe.max);
  assert.ok(!foe.shield);
  assert.equal(F.clash(c,foe).counter,foe.atk);
  assert.ok(!F.act(s,{t:'attack',p:0,i:0,j:0}));
}
{
  const s=fresh(), c=get('l5');
  s.players[0].hand=[c]; doIt(s,'play'); doIt(s,'move',{to:2});
  assert.equal(c.id,'l5x'); assert.equal(c.hp,5); assert.equal(c.atk,4);
  assert.ok(!F.options(s).some(a=>a.t==='hit'));
}
for (const id of ids.filter(k=>!TP.DEFS[k].from).concat(extra)) {
  const s=fresh(); s.players[0].hand=[get(id)];
  s.pots[0].rows[1].push(get('s3')); doIt(s,'play');
  if (s.choice) doIt(s,'choose');
}
{
  const s=fresh();
  for (const pl of s.players) { pl.deck=[]; pl.turn=7; }
  s.pots[0].hp[1]=4;
  doIt(s,'end'); doIt(s,'end');
  assert.ok(s.over); assert.equal(s.winner,0);
}
assert.equal(F.SIZE,20);
for (const list of decks) {
  assert.ok(F.valid(list));
  assert.ok(!F.valid(list.slice(0,12)));
  assert.ok(!F.valid([...list.slice(0,19),list[0]]));
}
for (const first of [0,1]) {
  const s=F.newGame(decks[0],decks[1],first,random);
  F.open(s,[1,4],random);
  for (let i=0;i<11;i++) {
    const pl=s.players[s.turn], starter=s.turn===first;
    assert.equal(pl.mana,pl.turn+Number(!starter && pl.turn===1));
    assert.equal(pl.hand.length,5+pl.turn-Number(starter));
    assert.equal(pl.deck.length,20-pl.hand.length);
    assert.equal(pl.coin,!starter);
    doIt(s,'end');
  }
  const x=get('xOutrider'), y=get('s3');
  s.pots[0].rows[first].push(x);
  s.pots[1].rows[1-first].push(y);
  assert.equal(s.players[s.turn].turn,6);
  assert.equal(F.power(x),x.atk);
  doIt(s,'end');
  assert.equal(F.power(x),x.atk+3);
  assert.equal(F.power(y),y.atk);
  doIt(s,'move',{to:2});
  assert.equal(F.power(x),x.atk+3);
  const freshRush=get('b1');
  s.players[first].hand=[freshRush];
  doIt(s,'play');
  assert.equal(F.power(freshRush),freshRush.atk);
  doIt(s,'hit',{p:2});
  assert.equal(s.pots[2].hp[1-first],5);
  doIt(s,'end');
  assert.equal(F.power(x),x.atk);
  assert.equal(F.power(y),y.atk+3);
  doIt(s,'end');
  assert.equal(F.power(freshRush),freshRush.atk+3);
  assert.equal(F.power(x),x.atk+3);
  doIt(s,'fold',{p:2});
  assert.equal(F.power(x),x.atk);
  doIt(s,'play',{p:1});
  assert.equal(F.power(x),x.atk);
}
// Looking at a choice must never apply any of its options, including cascading deaths.
for (const items of [['barrier','training','stamina'],['spark','rally','bandage']]) {
  const s=fresh(), c=get('s4'), e=get('xRocket');
  s.pots[2].rows=[[c],[e]]; c.hp--;
  s.choice={type:'discover',p:2,items};
  const before=JSON.stringify(s);
  const a=F.cpu(s,()=>.4);
  assert.equal(a.t,'choose');
  assert.equal(JSON.stringify(s),before);
  assert.ok(F.act(s,a));
  if (items[0]==='barrier') assert.equal(Number(c.shield)+(c.atk-2)+(c.max-6),1);
}
{
  const s=fresh(), pl=s.players[0];
  pl.mana=0;
  s.pots[0].rows[0]=[get('xDancer'),get('l2')];
  doIt(s,'move',{to:2});
  assert.ok(pl.freeMove);
  doIt(s,'move',{to:1});
  assert.equal(pl.mana,0); assert.ok(!pl.freeMove);
  assert.ok(!F.options(s).some(a=>a.t==='move' && a.p===1));
  pl.mana=1; doIt(s,'move',{p:1,to:0}); assert.equal(pl.mana,0);
  doIt(s,'end'); assert.ok(s.players[1].freeMove);
  doIt(s,'end'); assert.ok(pl.freeMove);
  assert.ok(F.rosters['Wild leaves'].every(id=>F.cards[id].leaf));
  for (const id of ['xGull','xSurveyor','xAllIn','xFell']) assert.ok(F.rosters['Wild leaves'].includes(id));
}
{
  const s=fresh(), x=get('xDancer'), host=get('xPorter');
  s.pots[1].rows[0]=[host]; s.pots[0].rows[0]=[x,get('l2')];
  doIt(s,'move',{to:1}); assert.equal(x.atk,3);
  doIt(s,'move',{to:1}); assert.equal(s.pots[1].rows[0][2].atk,1);
  assert.ok(host.welcomed);
}
{
  const s=fresh(), x=get('xQuick'), e=get('s4'); e.hp--;
  s.pots[1].rows[1]=[e]; s.pots[0].rows[0]=[x];
  doIt(s,'move',{to:1}); assert.equal(x.boost,1);
  doIt(s,'end'); assert.equal(x.boost,0);
}
{
  const s=fresh(), x=get('xModel'), e=get('s4'), h=get('xHeron');
  s.players[0].hand=[x,h]; s.pots[0].rows=[[get('s3')],[e]];
  doIt(s,'play'); assert.equal(x.atk,2);
  e.hp--; doIt(s,'play'); assert.ok(F.canRush(h));
  doIt(s,'attack',{i:2}); assert.equal(e.atk,3);
  s.pots[0].rows[0][0].fresh=false;
  doIt(s,'attack'); assert.equal(e.atk,3);
}
{
  const s=fresh(), x=get('xKeeper');
  s.pots[0].rows[0]=[x]; s.players[0].hand=[get('c1'),get('xBell')];
  doIt(s,'play'); assert.ok(!x.shield);
  x.hp--; doIt(s,'play'); assert.ok(x.shield);
  x.shield=false; x.hp--; s.choice={type:'discover',p:0,items:['bandage']};
  doIt(s,'choose'); assert.ok(!x.shield);
}
// The Dealer should see a forced two-step finish, an urgent block and no hidden information.
{
  const s=fresh(), [pl]=s.players;
  s.pots[2].owner=0;
  s.pots[0].hp[1]=4;
  const hitter=get('b3'), breaker=get('s3');
  hitter.fresh=breaker.fresh=false;
  s.pots[0].rows=[[hitter,breaker],[get('b1')]];
  pl.hand=[]; pl.mana=0;
  const a=F.cpu(s,()=>.5);
  assert.equal(a.t,'attack'); assert.equal(a.i,1);
  assert.ok(F.act(s,a));
  assert.ok(F.act(s,F.cpu(s,()=>.5)));
  assert.equal(s.winner,0);
}
{
  const s=fresh(), [pl]=s.players;
  s.pots[1].owner=1;
  s.pots[2].hp[0]=2;
  s.pots[2].rows[1]=[get('b3')];
  pl.hand=[get('s3')];
  const before=JSON.stringify(s), a=F.cpu(s,()=>.2);
  assert.equal(JSON.stringify(s),before);
  assert.deepEqual(a,{t:'play',i:0,p:2});
  s.players[1].hand.fill(null);
  s.players.forEach(x=>x.deck.fill(null));
  assert.deepEqual(F.cpu(s,()=>.2),a);
}
{
  const s=fresh(), pl=s.players[0];
  pl.mana=1; pl.coin=true; pl.hand=[get('s3')];
  assert.equal(F.cpu(s,()=>.5).t,'coin');
  pl.hand=[get('s6')];
  assert.equal(F.cpu(s,()=>.5).t,'end');
}
{
  const old=F.lab({balanced:false}), prior=F.lab({archived:true});
  for(const [list,stat,delta] of [['xInk xCook xDealer xLamp xRival xSun','hp',-1],
    ['b1 xSweeper xLancer xSable','attack',-1],['sShell xBell xKeeper xPorter xPilot','hp',1]])
    for(const id of list.split(' ')) assert.equal(prior.cards[id][stat],old.cards[id][stat]+delta,id);
  for (const [id,c] of Object.entries(F.cards)) {
    assert.equal(c.cost,prior.cards[id].cost,id);
    assert.deepEqual(c.traits,prior.cards[id].traits,id);
    for (const stat of ['attack','hp']) {
      const limit=id==='xSack'&&stat==='attack'||id==='xSignal'&&stat==='hp'?2:1;
      assert(c[stat]>0 && Math.abs(c[stat]-prior.cards[id][stat])<=limit,id);
    }
  }
  for (const [id,a,h] of [['xSack',1,1],['xSignal',1,1],['bCold',2,1],['xBarber',1,1],['xPost',1,1],
    ['xRing',2,1],['s3',2,4],['fFerry',3,4],['xKeeper',3,5]]) {
    assert.deepEqual([F.cards[id].attack,F.cards[id].hp],[a,h],id);
  }
}
{
  const ids=Object.keys(F.cards).filter(id=>F.has({id},'offer'));
  assert.equal(ids.length,6);
  for (const id of ids) {
    const s=fresh(),pl=s.players[0],p=s.pots[0],a=get(id);
    pl.hand=[a]; doIt(s,'play');
    assert.ok(!a.offered && !s.choice,id);
    p.rows[0].push(get('c1')); assert.ok(!F.options(s).some(x=>x.t==='sacrifice'));
    doIt(s,'fold'); pl.mana=7;
    const ally=get('xSack'),before=a.atk+a.max;
    ally.shield=true; s.pots[1].rows[0]=[ally];
    doIt(s,'play',{p:1});
    assert.deepEqual(s.pots[1].rows[0],[a],id); assert.ok(a.offered && !s.choice,id);
    assert.equal(a.atk+a.max,before+3+Number(F.has(a,'lucky')),id);
    assert.equal(pl.hand.length,2,id); // Sackhead's Farewell still draws through Shield.
  }
}
{
  const s=fresh(),p=s.pots[0],a=get('b3'),b=get('xRocket'),pl=s.players[0];
  p.rows[0]=[b,get('lSwarm')]; b.shield=true; pl.hand=[a];
  p.rows[1]=[get('xRocket')];
  // Blade skips a previously buffed Rocketeer at 1/2 HP.
  // Sacrifice can still set off both Farewells after the player chooses.
  p.rows[1][0].max=2;
  const initial=JSON.stringify(s); F.cpu(s,random); assert.equal(JSON.stringify(s),initial);
  doIt(s,'play');
  assert.deepEqual(s.choice,{type:'offer',p:0,source:2,items:[0,1]});
  assert.deepEqual(F.options(s),[{t:'choose',i:0},{t:'choose',i:1}]);
  for(const act of [{t:'choose',i:2},{t:'end'},{t:'fold',p:0}]) assert.ok(!F.act(s,act));
  const before=JSON.stringify(s); assert.equal(F.cpu(s,random).t,'choose'); assert.equal(JSON.stringify(s),before);
  doIt(s,'choose');
  assert.equal(a.atk,6); assert.equal(a.max,4); assert.equal(a.hp,3);
  assert.equal(p.rows[1].length,0);assert.equal(p.rows[0].length,1);
  assert.ok(!F.options(s).some(x=>x.t==='sacrifice'));
  assert.ok(F.wakeReady(p,0) && !F.wakeReady(s.pots[1],0));
  pl.mana=7; pl.hand=[get('fScribe'),get('fKnife')];
  doIt(s,'play');assert.equal(pl.hand.length,2);
  assert.ok(!F.relayReady(pl,p));assert.ok(F.relayReady(pl,s.pots[1]));
  s.pots[1].rows[1]=[get('s6')];
  doIt(s,'play',{p:1});assert.ok(F.options(s).some(x=>x.t==='attack' && x.p===1));
  doIt(s,'end');doIt(s,'end');assert.ok(!F.relayReady(pl,s.pots[1]));
}
{
  const s=fresh(),p=s.pots[0],c=get('xGlass'),guard=get('s6');
  p.rows[0]=[c]; p.rows[1]=[get('b1'),guard];
  const legal=()=>F.options(s).filter(a=>a.t==='shatter');
  assert.equal(legal().length,0); c.fresh=false;
  assert.deepEqual(legal().map(x=>x.j),[1]); guard.shield=true;
  doIt(s,'shatter',{j:1});assert.ok(!guard.shield && !c.shield && !c.used);
  assert.equal(guard.hp,guard.max);c.shield=true;
  assert.equal(legal().length,0);assert.ok(F.options(s).some(x=>x.t==='attack'));
}
{
  const s=fresh(),p=s.pots[0],c=get('l2'),crab=get('fCrab'),other=get('c1');
  p.rows[0]=[c,crab,other]; assert.equal(F.leftBehind(p,0,c),null);
  crab.hp=2;doIt(s,'move',{to:1});assert.ok(crab.shield && c.covered);
  other.hp=1;s.pots[1].rows[0].push(other);p.rows[0].pop();
  assert.equal(F.leftBehind(s.pots[1],0,c),null);
  p.rows[1]=[get('b1')];crab.fresh=false;doIt(s,'attack');
  assert.equal(crab.atk,4);assert.equal(crab.hp,2);
  const ferry=get('fFerry');s.pots[2].rows[0]=[ferry];doIt(s,'move',{p:2,to:0});
  assert.equal(crab.hp,4);assert.ok(ferry.ferried);
  doIt(s,'fold');assert.ok(crab.used);doIt(s,'end');doIt(s,'end');
  assert.ok(crab.fired && !crab.used && ferry.ferried && !ferry.moved);
}
// A simultaneous trade must resolve the same way in either seat. The Quiet
// can save Gull only if its heal resolves before Rocketeer's damage.
for (const w of [0,1]) for (const healsFirst of [false,true]) {
  const deck=[...new Set(['xQuiet','xRocket','xGull',...F.rosters.Crossroads])].slice(0,F.SIZE);
  const s=F.newGame(deck,deck,1-w,()=>.999);
  F.open(s,[],()=>.999);
  doIt(s,'end'); // The active player is deliberately not the match starter.
  const side=healsFirst?w:1-w, p=s.pots[0];
  function wound(owner,id) {
    const hand=s.players[owner].hand;
    const i=hand.findIndex(x=>x.id===id);
    assert.notEqual(i,-1,id);
    const [c]=hand.splice(i,1);
    Object.assign(c,{hp:1,played:true,visited:1,fresh:false});
    p.rows[owner].push(c);
  }
  wound(side,'xQuiet'); wound(side,'xGull'); wound(1-side,'xRocket');
  const attack={t:'attack',p:0,i:0,j:0}, before=structuredClone(s);
  const preview=F.combatPreview(s,attack);
  assert.deepEqual([preview.attacker.max,preview.defender.max],[0,0]);
  assert.deepEqual(s,before);
  const order=[];
  F.observe(s,(event,c)=>{if(event==='farewell')order.push(c.id);},()=>doIt(s,'attack'));
  assert.deepEqual(order,healsFirst?['xQuiet','xRocket']:['xRocket','xQuiet','xGull']);
  assert.deepEqual(p.rows[side].map(c=>[c.id,c.hp]),healsFirst?[['xGull',2]]:[]);
  assert.equal(s.players[side].hand.length,before.players[side].hand.length+Number(!healsFirst));
  assert.deepEqual(p.rows[1-side],[]);
}
// Combat forecasts must leave real draws, randomness, Shield and other one-use effects intact.
{
  const savedSeed=seed;
  const attack={t:'attack',p:0,i:0,j:0};
  const setup=(id,...defenders)=>{
    const s=fresh(), c=get(id);
    c.fresh=false;
    s.pots[0].rows=[[c],defenders.map((id,i)=>({...get(id),key:100+i}))];
    return s;
  };
  const preview=(s,a=attack)=>{
    const before=structuredClone(s), report=F.combatPreview(s,a);
    assert.deepEqual(s,before);
    return report;
  };
  const moon=setup('xReaper','xWeather');
  moon.pots[0].hp[0]=6;
  moon.pots[0].rows[1][0].hp=1;
  const slay=preview(moon);
  assert.deepEqual([slay.strike,slay.ravage,slay.slay,slay.pot,slay.attacker.min,slay.defender.max],[7,2,1,true,1,0]);
  moon.pots[0].rows[0][0].hp=3;
  assert.equal(preview(moon).slay,undefined); // Both die.
  assert.equal(preview(setup('xLancer','xRocket')).attacker.min,3); // Heal capped at 4, then Farewell.
  assert.equal(preview(setup('b4','xSack')).counter,0);
  const block=setup('xGlass','xWeather','fCrab');
  block.pots[0].rows[1][1].shield=true;
  assert.equal(preview(block),null); // Guard stops the first target.
  const shatter=preview(block,{...attack,t:'shatter',j:1});
  assert.ok(shatter.blocked);
  assert.equal(shatter.defender.gain,2);
  assert.equal(shatter.defender.min,F.cards.fCrab.hp);
  const chain=setup('xSix','xRocket','xWeather','xLancer'), a={...attack,j:1};
  const report=preview(chain,a);
  assert.deepEqual(report.chain,[0,2]);
  assert.deepEqual([report.attacker.min,report.attacker.max],[1,2]);
  for (const roll of [0,.99]) {
    const copy=structuredClone(chain);
    assert.ok(F.act(copy,a,()=>roll));
    assert.equal(copy.combat.chain,roll ? 2:0);
    assert.equal(copy.pots[0].rows[0][0].hp,roll?report.attacker.max:report.attacker.min);
  }
  seed=savedSeed;
}
let turns=0, largest=0, first=0, draws=0, settled=0, actions={};
const count=+(process.argv[2] || 120);
for (let k=0;k<count;k++) {
  const s=F.newGame(decks[k%6],decks[(k%6+1+Math.floor(k/6)%5)%6],Math.floor(k/30)%2,random);
  F.open(s,F.redraw(s.players[0]),random);
  for (let j=0;!s.over;j++) {
    assert.ok(j<450,'stall in match '+k);
    const before=s.choice && JSON.stringify(s);
    const a=F.cpu(s,random);
    if (before) assert.equal(JSON.stringify(s),before);
    actions[a.t]=(actions[a.t]||0)+1;
    const fight=a.t==='attack' || a.t==='shatter';
    const forecast=fight && F.combatPreview(s,a);
    const pair=fight && [s.pots[a.p].rows[s.turn][a.i],s.pots[a.p].rows[1-s.turn][a.j]];
    assert.ok(F.act(s,a,random));
    if (fight) {
      const {attacker,defender,chain}=forecast;
      for (const [c,hp] of [[pair[0],attacker],[pair[1],defender]]) {
        assert.ok(c.hp>=hp.min && c.hp<=hp.max, c.id+' outside preview range');
      }
      assert.equal(s.combat.slay,forecast.slay);
      if (s.combat.chain!=null) assert.ok(chain.includes(s.combat.chain));
    }
    for (const p of s.pots) {
      assert.ok(p.hp.every(h=>h>=0 && h<=10));
      for (const r of p.rows) assert.ok(r.length<=3 && r.every(c=>c.hp>0 && c.hp<=c.max && c.atk>=0));
    }
  }
  const n=Math.max(...s.players.map(p=>p.turn));
  turns+=n; largest=Math.max(n,largest);
  if (s.first===s.winner) first++;
  if (s.winner===null) draws++;
  if (s.log[0].includes('passed')) settled++;
}
console.log({count,first,draws,settled,averageTurns:turns/count,largest,actions});
